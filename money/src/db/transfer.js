import { getDB } from './db';
import { getServerSession } from './auth';
import { getDeviceId } from './earnings';
import { api } from '../api/client';
import { apps_slug } from '../config/url';

// Brings the coins and points of the same person's other apps into this one (the app that pays out).
// The server sends them, they are saved here, then the server is told. A lost answer just means they are
// sent again, and `transferred` makes sure a row is never added twice.

const save = async (coins, points) => {
  const db = await getDB();
  await db.executeSql('CREATE TABLE IF NOT EXISTS transferred (key TEXT PRIMARY KEY)');
  const deviceId = await getDeviceId();
  const added = { coins: 0, points: 0 };
  const statements = [];

  const take = async (kind, row, insert, args) => {
    const key = `${kind}:${row.id}`;
    const [res] = await db.executeSql('SELECT key FROM transferred WHERE key = ?', [key]);
    if (res.rows.length) return;
    statements.push([insert, args], ['INSERT INTO transferred (key) VALUES (?)', [key]]);
    added[kind] += row.value;
  };

  // type 'transfer' with synced = 1: never uploaded again, and not folded into the monthly sums
  for (const row of coins) {
    await take('coins', row,
      "INSERT INTO coin_history (device_id, name, email, amount, reason, type, earned_at, synced) VALUES (?, '', '', ?, ?, 'transfer', ?, 1)",
      [deviceId, row.value, `${row.app}: ${row.label}`, row.earned_at]);
  }
  for (const row of points) {
    await take('points', row,
      "INSERT INTO earning_history (device_id, content_id, content_title, points, type, earned_at, synced) VALUES (?, -4, ?, ?, 'transfer', ?, 1)",
      [deviceId, `${row.app}: ${row.label}`, row.value, row.earned_at]);
  }
  // all or nothing
  if (statements.length) await db.sqlBatch(statements);
  return added;
};

/**
 * Gives { status: 'login' } when there is no server login, else { status: 'done', coins, points,
 * needPassword: [app names], wrongPassword }. Throws without internet.
 */
export const transferFromOtherApps = async (password) => {
  const { token } = await getServerSession();
  if (!token) return { status: 'login' };
  const config = { headers: { Authorization: `Bearer ${token}` } };
  const base = { slug: apps_slug, device_id: await getDeviceId() };

  let res;
  try {
    res = await api.post('/v1/transfer/fetch', { ...base, password: password || null }, config);
  } catch (error) {
    if (error?.response?.status === 401) return { status: 'login' };
    throw error;
  }
  const data = res?.data;
  if (!res?.success || !Array.isArray(data?.coins) || !Array.isArray(data?.points)) throw new Error('Bad transfer answer');

  const added = await save(data.coins, data.points);

  if (data.coins.length || data.points.length) {
    await api.post('/v1/transfer/confirm', {
      ...base,
      coin_ids: data.coins.map((row) => row.id),
      point_ids: data.points.map((row) => row.id),
    }, config).catch((error) => console.log('Transfer confirm failed, next sync tries again:', error?.message));
  }
  return { status: 'done', ...added, needPassword: data.need_password || [], wrongPassword: !!data.wrong_password };
};
