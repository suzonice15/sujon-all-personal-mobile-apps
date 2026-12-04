import { getDB } from './db';
import { runWhenDue } from './apiTimes';
import { api } from '../api/client';
import { apps_slug } from '../config/url';

// The "how to use" videos of this app, set in the admin panel and kept on the phone
const open = async () => {
  const db = await getDB();
  await db.executeSql('CREATE TABLE IF NOT EXISTS app_videos (id INTEGER PRIMARY KEY, body TEXT NOT NULL)');
  return db;
};

export const readVideos = async () => {
  const db = await open();
  const [res] = await db.executeSql('SELECT body FROM app_videos WHERE id = 1');
  return res.rows.length ? JSON.parse(res.rows.item(0).body) : [];
};

const download = async () => {
  const res = await api.post('/v1/videos', { slug: apps_slug });
  if (!res?.success || !Array.isArray(res.data)) throw new Error('Bad video answer');
  const db = await open();
  await db.executeSql('INSERT OR REPLACE INTO app_videos (id, body) VALUES (1, ?)', [JSON.stringify(res.data)]);
};

// Asks the server when due (see apiTimes), or at once with `force`; gives what is saved. Throws without internet.
export const refreshVideos = async ({ force = false } = {}) => {
  await runWhenDue('videos', download, { force });
  return readVideos();
};
