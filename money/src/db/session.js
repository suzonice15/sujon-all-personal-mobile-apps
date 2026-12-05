import { getDB } from './db';

// The logged-in account's email, '' without a login. Kept apart from auth.js so the API client can use it.
export const getLoggedInEmail = async () => {
  try {
    const db = await getDB();
    const [res] = await db.executeSql(
      'SELECT users.email FROM auth_session JOIN users ON users.id = auth_session.user_id WHERE auth_session.id = 1'
    );
    return res.rows.length ? res.rows.item(0).email || '' : '';
  } catch (error) {
    console.log('Email read failed:', error?.message);
    return '';
  }
};
