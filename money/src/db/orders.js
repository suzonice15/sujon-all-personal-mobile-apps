import { getDB } from './db';
import { getDeviceId } from './earnings';

// The phone's side of orders: the one being sent, the coins or points taken off after the server saved it,
// and the customer's own orders, which the order history shows

let ready = null;

const prepare = async () => {
  const db = await getDB();
  if (!ready) {
    ready = (async () => {
      await db.executeSql('CREATE TABLE IF NOT EXISTS pending_order (id INTEGER PRIMARY KEY, body TEXT NOT NULL)');
      await db.executeSql('CREATE TABLE IF NOT EXISTS my_orders (invoice_id TEXT PRIMARY KEY, state TEXT NOT NULL, body TEXT NOT NULL, created_at TEXT NOT NULL)');
      // the invoice of the order a coin or point row paid for; adding a column that exists fails, which is fine
      for (const table of ['coin_history', 'earning_history']) {
        await db.executeSql(`ALTER TABLE ${table} ADD COLUMN invoice_id TEXT`).catch(() => {});
      }
    })().catch((error) => {
      ready = null;
      throw error;
    });
  }
  await ready;
  return db;
};

// An order is saved here before it is sent. It stays until the server says clearly what happened to it.
export const savePendingOrder = async (order) => {
  const db = await prepare();
  await db.executeSql('INSERT OR REPLACE INTO pending_order (id, body) VALUES (1, ?)', [JSON.stringify(order)]);
};

export const readPendingOrder = async () => {
  const db = await prepare();
  const [res] = await db.executeSql('SELECT body FROM pending_order WHERE id = 1');
  return res.rows.length ? JSON.parse(res.rows.item(0).body) : null;
};

export const clearPendingOrder = async () => {
  const db = await prepare();
  await db.executeSql('DELETE FROM pending_order');
};

const localNow = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

/**
 * Saves a placed order for the history, takes the used coins or points off the balance, pointing at its invoice,
 * and forgets the pending order. All in one transaction, and a second call for the same order changes nothing.
 * `sent` is the pending order: what was sent and what the cart showed.
 * The rows are of type 'withdraw': the sync sends only 'income', as the server already has its own rows.
 */
export const recordOrder = async (result, sent) => {
  const db = await prepare();
  const deviceId = await getDeviceId();
  const now = localNow();
  const reason = `পণ্য অর্ডার #${result.invoice_id}`;
  const request = sent?.request || {};
  const body = {
    name: request.name || '',
    phone: request.phone || '',
    address: request.address || '',
    note: request.note || '',
    items: sent?.items || [],
    delivery_charge: result.delivery_charge || 0,
    discount: (result.total || 0) - (result.cash_amount || 0),
    advance: 0,
    cash_amount: result.cash_amount || 0,
    coin_used: result.coin_used || 0,
    point_used: result.point_used || 0,
  };
  const statements = [[
    "INSERT OR IGNORE INTO my_orders (invoice_id, state, body, created_at) VALUES (?, 'processing', ?, ?)",
    [result.invoice_id, JSON.stringify(body), now],
  ]];

  if (result.coin_used > 0) {
    statements.push([
      `INSERT INTO coin_history (device_id, name, email, amount, reason, type, earned_at, invoice_id)
       SELECT ?, '', '', ?, ?, 'withdraw', ?, ? WHERE NOT EXISTS (SELECT 1 FROM coin_history WHERE invoice_id = ?)`,
      [deviceId, -result.coin_used, reason, now, result.invoice_id, result.invoice_id],
    ]);
  }
  if (result.point_used > 0) {
    statements.push([
      `INSERT INTO earning_history (device_id, content_id, content_title, points, type, earned_at, invoice_id)
       SELECT ?, -2, ?, ?, 'withdraw', ?, ? WHERE NOT EXISTS (SELECT 1 FROM earning_history WHERE invoice_id = ?)`,
      [deviceId, reason, -result.point_used, now, result.invoice_id, result.invoice_id],
    ]);
  }
  statements.push('DELETE FROM pending_order');
  await db.sqlBatch(statements);
};

const toOrder = (row) => ({ ...JSON.parse(row.body), invoice_id: row.invoice_id, state: row.state, created_at: row.created_at });

// the customer's orders, newest first
export const readOrders = async () => {
  const db = await prepare();
  const [res] = await db.executeSql('SELECT * FROM my_orders ORDER BY created_at DESC, rowid DESC');
  return Array.from({ length: res.rows.length }, (_, i) => toOrder(res.rows.item(i)));
};

// what the server may still change: a cancelled or returned order is finished
export const readOpenInvoices = async () => {
  const db = await prepare();
  const [res] = await db.executeSql("SELECT invoice_id FROM my_orders WHERE state NOT IN ('cancelled', 'returned') ORDER BY created_at DESC");
  return Array.from({ length: res.rows.length }, (_, i) => res.rows.item(i).invoice_id);
};

// what the server may change on an order; the coins and points it used stay as the phone took them
const SERVER_FIELDS = ['name', 'phone', 'address', 'items', 'delivery_charge', 'discount', 'advance', 'cash_amount'];

// Writes the server's view over the saved orders. Returns how many really changed.
export const applyServerOrders = async (list) => {
  const db = await prepare();
  const statements = [];
  for (const fresh of list) {
    const [res] = await db.executeSql('SELECT * FROM my_orders WHERE invoice_id = ?', [fresh.invoice_id]);
    if (!res.rows.length) continue;
    const row = res.rows.item(0);
    const body = JSON.parse(row.body);
    const next = { ...body };
    SERVER_FIELDS.forEach((field) => {
      const value = fresh[field];
      // an empty text or list is a gap in the answer, not a change
      if (value === undefined || value === null || value === '' || (Array.isArray(value) && !value.length)) return;
      next[field] = value;
    });
    const text = JSON.stringify(next);
    const state = fresh.state || row.state;
    if (text !== row.body || state !== row.state) {
      statements.push(['UPDATE my_orders SET state = ?, body = ? WHERE invoice_id = ?', [state, text, fresh.invoice_id]]);
    }
  }
  if (statements.length) await db.sqlBatch(statements);
  return statements.length;
};
