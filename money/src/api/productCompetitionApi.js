import { api } from './client';
import { apps_slug } from '../config/url';

// each kind of competition has its own end points
const BASE = {
  leadership: '/v1/product-competition',
  monthly: '/v1/monthly-sales-competition',
};

const post = async (type, path, body = {}) => {
  try {
    return await api.post(`${BASE[type]}/${path}`, { slug: apps_slug, ...body });
  } catch (e) {
    return { success: false, message: 'সার্ভারের সাথে সংযোগ করা যাচ্ছে না। ইন্টারনেট চেক করে আবার চেষ্টা করুন।' };
  }
};

export const getProductCompetitionInfo = (type = 'leadership') => post(type, 'info');
// Without an id the server returns the current competition
export const getProductLeaderboard = (competitionId, type = 'leadership') => post(type, 'leaderboard', { competition_id: competitionId });
export const getProductHistory = (type = 'leadership') => post(type, 'history');
