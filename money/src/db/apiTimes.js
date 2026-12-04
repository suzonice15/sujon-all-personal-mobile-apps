import { getDB } from './db';
import { getAppSettingInt } from './appSettings';

// How often the server is asked for data that is kept on the phone. The minutes come from the admin panel
// ("Main API Call Time"), which arrives with app_info. Without it: once a day.
const DEFAULT_MINUTES = 1440;
// a failed call is not repeated sooner than this
const RETRY_MS = 60 * 1000;
const failedAt = {};
const running = {};

const run = async (name, task, force) => {
  const db = await getDB();
  await db.executeSql('CREATE TABLE IF NOT EXISTS api_calls (name TEXT PRIMARY KEY, called_at INTEGER NOT NULL)');
  if (!force) {
    if (Date.now() - (failedAt[name] || 0) < RETRY_MS) return false;
    const [res] = await db.executeSql('SELECT called_at FROM api_calls WHERE name = ?', [name]);
    if (res.rows.length) {
      const set = await getAppSettingInt('main_api_call_time_minute', DEFAULT_MINUTES);
      const minutes = set > 0 ? set : DEFAULT_MINUTES;
      const passed = Date.now() - res.rows.item(0).called_at;
      // less than zero means the phone clock was moved back
      if (passed >= 0 && passed < minutes * 60000) return false;
    }
  }
  try {
    await task();
  } catch (error) {
    failedAt[name] = Date.now();
    throw error;
  }
  delete failedAt[name];
  await db.executeSql('INSERT OR REPLACE INTO api_calls (name, called_at) VALUES (?, ?)', [name, Date.now()]);
  return true;
};

/**
 * Runs `task` (a server call that saves its answer) when it is due, or always with `force`. `task` must throw
 * when it failed, so that it stays due. Gives true when it ran. Callers asking at the same time share one run.
 */
export const runWhenDue = (name, task, { force = false } = {}) => {
  if (!running[name]) running[name] = run(name, task, force).finally(() => { delete running[name]; });
  return running[name];
};
