import { getDB } from './db';

// The পরীক্ষা results, kept only on this phone
const open = async () => {
  const db = await getDB();
  await db.executeSql(`
    CREATE TABLE IF NOT EXISTS exam_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      categories TEXT NOT NULL,
      total INTEGER NOT NULL,
      right_count INTEGER NOT NULL,
      wrong_count INTEGER NOT NULL,
      skipped_count INTEGER NOT NULL,
      seconds INTEGER NOT NULL DEFAULT 0,
      answers TEXT NOT NULL,
      taken_at INTEGER NOT NULL
    )
  `);
  return db;
};

const toExam = (row) => ({
  id: row.id,
  categories: JSON.parse(row.categories),
  total: row.total,
  right: row.right_count,
  wrong: row.wrong_count,
  skipped: row.skipped_count,
  seconds: row.seconds,
  takenAt: row.taken_at,
});

export const saveExam = async ({ categories, total, right, wrong, skipped, seconds, answers }) => {
  const db = await open();
  const [res] = await db.executeSql(
    `INSERT INTO exam_history (categories, total, right_count, wrong_count, skipped_count, seconds, answers, taken_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [JSON.stringify(categories), total, right, wrong, skipped, seconds, JSON.stringify(answers), Date.now()],
  );
  return res.insertId;
};

// the list does not need the answers, which are long
export const readExams = async () => {
  const db = await open();
  const [res] = await db.executeSql(
    `SELECT id, categories, total, right_count, wrong_count, skipped_count, seconds, taken_at
     FROM exam_history ORDER BY id DESC LIMIT 100`,
  );
  return Array.from({ length: res.rows.length }, (_, i) => toExam(res.rows.item(i)));
};

export const readExam = async (id) => {
  const db = await open();
  const [res] = await db.executeSql('SELECT * FROM exam_history WHERE id = ?', [id]);
  if (!res.rows.length) return null;
  const row = res.rows.item(0);
  return { ...toExam(row), answers: JSON.parse(row.answers) };
};
