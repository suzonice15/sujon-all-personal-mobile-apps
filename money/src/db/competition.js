import { getDB } from './db';

// Local time, not UTC: toISOString() gives yesterday's date between 12am and 6am in Bangladesh
export const todayStr = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
export const monthStr = () => todayStr().slice(0, 7);

export const getTodaySubmission = async () => {
  const db = await getDB();
  const [res] = await db.executeSql(
    'SELECT * FROM competition_quiz_submissions WHERE date = ?',
    [todayStr()]
  );
  return res.rows.length > 0 ? res.rows.item(0) : null;
};

export const getSubmissionByDate = async (date) => {
  const db = await getDB();
  const [res] = await db.executeSql('SELECT * FROM competition_quiz_submissions WHERE date = ?', [date]);
  return res.rows.length > 0 ? res.rows.item(0) : null;
};

export const saveSubmission = async (score, total, answers, date = todayStr()) => {
  const db = await getDB();
  await db.executeSql(
    `INSERT OR REPLACE INTO competition_quiz_submissions (date, score, total, answers_json)
     VALUES (?, ?, ?, ?)`,
    [date, score, total, JSON.stringify(answers)]
  );
};

export const getMonthlyProgress = async () => {
  const db = await getDB();
  const prefix = monthStr();
  const [res] = await db.executeSql(
    `SELECT date, score, total FROM competition_quiz_submissions
     WHERE date LIKE ? ORDER BY date ASC`,
    [`${prefix}%`]
  );
  const rows = [];
  for (let i = 0; i < res.rows.length; i++) rows.push(res.rows.item(i));
  return rows;
};

export const getAllHistory = async (limit = 30) => {
  const db = await getDB();
  const [res] = await db.executeSql(
    'SELECT date, score, total FROM competition_quiz_submissions ORDER BY date DESC LIMIT ?',
    [limit]
  );
  const rows = [];
  for (let i = 0; i < res.rows.length; i++) rows.push(res.rows.item(i));
  return rows;
};
