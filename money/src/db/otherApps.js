import { getDB } from './db';
import { getLoggedInUser } from './auth';
import { api } from '../api/client';
import { apps_slug } from '../config/url';

// Our other apps are kept on the phone, and the server is asked once a day (again when the login email
// changes, as "installed" belongs to an email). A failed call does not use up the day.
const RETRY_MS = 10 * 60 * 1000;
let failedAt = 0;
let asking = null;

const today = () => {
  const now = new Date();
  return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
};

const open = async () => {
  const db = await getDB();
  await db.executeSql('CREATE TABLE IF NOT EXISTS other_apps (id INTEGER PRIMARY KEY, body TEXT NOT NULL, email TEXT NOT NULL, fetched_day TEXT NOT NULL)');
  const [res] = await db.executeSql('SELECT body, email, fetched_day FROM other_apps WHERE id = 1');
  const email = String((await getLoggedInUser())?.email || '').trim().toLowerCase();
  const row = res.rows.length ? res.rows.item(0) : null;
  const list = row ? JSON.parse(row.body) : [];
  // another account's "installed" marks are not shown
  const saved = row && row.email !== email ? list.map((app) => ({ ...app, installed: false })) : list;
  return { db, row, email, saved };
};

// What is on the phone, and whether someone is logged in
export const readOtherApps = async () => {
  const { saved, email } = await open();
  return { apps: saved, loggedIn: !!email };
};

const ask = async () => {
  const { db, row, email, saved } = await open();
  const done = row && row.fetched_day === today() && row.email === email;
  if (done || Date.now() - failedAt < RETRY_MS) return { apps: saved, loggedIn: !!email };
  try {
    const res = await api.post('/v1/other-apps', { slug: apps_slug, email: email || null });
    if (!res?.success || !Array.isArray(res.data)) throw new Error('Bad other apps answer');
    await db.executeSql('INSERT OR REPLACE INTO other_apps (id, body, email, fetched_day) VALUES (1, ?, ?, ?)', [JSON.stringify(res.data), email, today()]);
    return { apps: res.data, loggedIn: !!email };
  } catch (error) {
    failedAt = Date.now();
    throw error;
  }
};

export const refreshOtherApps = () => {
  if (!asking) asking = ask().finally(() => { asking = null; });
  return asking;
};
