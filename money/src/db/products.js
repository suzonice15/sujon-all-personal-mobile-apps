import { getDB } from './db';

// Products from the API are kept here, and the screens show them from here.
// `source` is the server and app they came from: rows from another one are not shown.

// Android cannot read back a SQLite row of about 2 MB or more, so a longer description is not saved
const MAX_DESCRIPTION_LENGTH = 500000;

let tablesReady = null;

const createTables = (db) => db.sqlBatch([
  `CREATE TABLE IF NOT EXISTS product_items (
    list TEXT NOT NULL,
    sku TEXT NOT NULL,
    position INTEGER NOT NULL,
    data TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    PRIMARY KEY (list, sku)
  )`,
  `CREATE TABLE IF NOT EXISTS product_sync (
    list TEXT PRIMARY KEY,
    source TEXT NOT NULL,
    expires_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS delivery_charge (
    source TEXT PRIMARY KEY,
    data TEXT NOT NULL,
    expires_at INTEGER NOT NULL
  )`,
]);

const getTables = async () => {
  const db = await getDB();
  if (!tablesReady) {
    tablesReady = createTables(db).catch((error) => {
      tablesReady = null;
      throw error;
    });
  }
  await tablesReady;
  return db;
};

/** When the saved list has to be loaded again, or 0 when nothing is saved. */
export const readExpiry = async (list, source) => {
  const db = await getTables();
  const [res] = await db.executeSql('SELECT expires_at FROM product_sync WHERE list = ? AND source = ?', [list, source]);
  return res.rows.length ? res.rows.item(0).expires_at : 0;
};

export const readItems = async (list, source) => {
  const db = await getTables();
  const [res] = await db.executeSql(
    'SELECT i.data FROM product_items i JOIN product_sync s ON s.list = i.list WHERE i.list = ? AND s.source = ? ORDER BY i.position',
    [list, source]
  );
  const items = [];
  for (let i = 0; i < res.rows.length; i++) items.push(JSON.parse(res.rows.item(i).data));
  return items;
};

/** The saved delivery charges, as { data, expiresAt }, or null. */
export const readDelivery = async (source) => {
  const db = await getTables();
  const [res] = await db.executeSql('SELECT data, expires_at FROM delivery_charge WHERE source = ?', [source]);
  if (!res.rows.length) return null;
  const row = res.rows.item(0);
  return { data: JSON.parse(row.data), expiresAt: row.expires_at };
};

export const saveDelivery = async (source, data, expiresAt) => {
  const db = await getTables();
  await db.executeSql('INSERT OR REPLACE INTO delivery_charge (source, data, expires_at) VALUES (?, ?, ?)', [source, JSON.stringify(data), expiresAt]);
};

// A product can be in both lists, so either one may hold its description
export const readDescription = async (sku, source) => {
  const db = await getTables();
  const [res] = await db.executeSql(
    "SELECT i.description FROM product_items i JOIN product_sync s ON s.list = i.list WHERE i.sku = ? AND s.source = ? AND i.description != '' LIMIT 1",
    [sku, source]
  );
  return res.rows.length ? res.rows.item(0).description : '';
};

// Replaces a whole list in one transaction, so a failure leaves the old rows as they were
export const replaceList = async (list, source, items, expiresAt) => {
  const db = await getTables();
  await db.sqlBatch([
    ['DELETE FROM product_items WHERE list = ?', [list]],
    ...items.map(({ description, short_description: short, ...data }, position) => {
      const text = description || short || '';
      return [
        'INSERT OR REPLACE INTO product_items (list, sku, position, data, description) VALUES (?, ?, ?, ?, ?)',
        [list, data.sku, position, JSON.stringify(data), text.length > MAX_DESCRIPTION_LENGTH ? '' : text],
      ];
    }),
    ['INSERT OR REPLACE INTO product_sync (list, source, expires_at) VALUES (?, ?, ?)', [list, source, expiresAt]],
  ]);
};
