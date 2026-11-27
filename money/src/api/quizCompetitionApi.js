import { api } from './client';
import { apps_slug } from '../config/url';
import { getServerSession } from '../db/auth';

const post = async (path, body = {}) => {
  try {
    const { userId, token } = await getServerSession();
    return await api.post(
      `/v1/quiz-competition/${path}`,
      { slug: apps_slug, user_id: userId, ...body },
      token ? { headers: { Authorization: `Bearer ${token}` } } : {},
    );
  } catch (e) {
    return { success: false, code: 'network', message: 'সার্ভারের সাথে সংযোগ করা যাচ্ছে না। ইন্টারনেট চেক করে আবার চেষ্টা করুন।' };
  }
};

export const getCompetitionInfo = () => post('info');
export const submitCompetitionQuiz = (answers) => post('submit', { answers });
// Without an id the server returns the current competition
export const getCompetitionLeaderboard = (competitionId) => post('leaderboard', { competition_id: competitionId });
export const getCompetitionHistory = () => post('history');
