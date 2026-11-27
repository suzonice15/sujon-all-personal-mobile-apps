import { api } from './client';
import { apps_slug } from '../config/url';

const post = async (path, body = {}) => {
  try {
    return await api.post(`/v1/product-competition/${path}`, { slug: apps_slug, ...body });
  } catch (e) {
    return { success: false, message: 'সার্ভারের সাথে সংযোগ করা যাচ্ছে না। ইন্টারনেট চেক করে আবার চেষ্টা করুন।' };
  }
};

export const getProductCompetitionInfo = () => post('info');
// Without an id the server returns the current competition
export const getProductLeaderboard = (competitionId) => post('leaderboard', { competition_id: competitionId });
export const getProductHistory = () => post('history');
