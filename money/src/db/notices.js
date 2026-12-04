import { getDB } from './db';
import { api } from '../api/client';
import { apps_slug } from '../config/url';

// The home page notice is kept on the phone, and the server is asked for it once a day.
// A failed call does not use up the day: it is tried again, but not sooner than this.
const RETRY_MS = 10 * 60 * 1000;
let failedAt = 0;
let asking = null;

const today = () => {
  const now = new Date();
  return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
};

const readRow = async () => {
  const db = await getDB();
  await db.executeSql('CREATE TABLE IF NOT EXISTS home_notice (id INTEGER PRIMARY KEY, body TEXT NOT NULL, fetched_day TEXT NOT NULL)');
  const [res] = await db.executeSql('SELECT body, fetched_day FROM home_notice WHERE id = 1');
  return { db, row: res.rows.length ? res.rows.item(0) : null };
};

// The saved notice, or null when there is none
export const readNotice = async () => {
  const { row } = await readRow();
  return row ? JSON.parse(row.body) : null;
};

const ask = async () => {
  const { db, row } = await readRow();
  const saved = row ? JSON.parse(row.body) : null;
  if (row?.fetched_day === today() || Date.now() - failedAt < RETRY_MS) return saved;
  try {
    const res = await api.post('/v1/notices', { slug: apps_slug });
    if (!res?.success || !(res.data === null || res.data?.message)) throw new Error('Bad notice answer');
    // "no notice" is an answer too
    await db.executeSql('INSERT OR REPLACE INTO home_notice (id, body, fetched_day) VALUES (1, ?, ?)', [JSON.stringify(res.data), today()]);
    return res.data;
  } catch (error) {
    failedAt = Date.now();
    throw error;
  }
};

// Calls the server if it has not answered today; otherwise gives what is saved. Two callers share one call.
export const refreshNotice = () => {
  if (!asking) asking = ask().finally(() => { asking = null; });
  return asking;
};
