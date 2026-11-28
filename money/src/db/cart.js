import { getDB } from './db';

// The cart is kept here, so closing the app does not empty it

let tableReady = null;

const getTable = async () => {
  const db = await getDB();
  if (!tableReady) {
    tableReady = db.executeSql(
      'CREATE TABLE IF NOT EXISTS cart_items (id TEXT PRIMARY KEY, position INTEGER NOT NULL, data TEXT NOT NULL)'
    ).catch((error) => {
      tableReady = null;
      throw error;
    });
  }
  await tableReady;
  return db;
};

export const readCart = async () => {
  const db = await getTable();
  const [res] = await db.executeSql('SELECT data FROM cart_items ORDER BY position');
  const items = [];
  for (let i = 0; i < res.rows.length; i++) items.push(JSON.parse(res.rows.item(i).data));
  return items;
};

export const saveCart = async (items) => {
  const db = await getTable();
  await db.sqlBatch([
    'DELETE FROM cart_items',
    ...items.map((item, position) => [
      'INSERT OR REPLACE INTO cart_items (id, position, data) VALUES (?, ?, ?)',
      [String(item.id), position, JSON.stringify(item)],
    ]),
  ]);
};
