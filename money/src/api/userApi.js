import { api } from './client';
import { apps_slug, api_url } from '../config/url';
import { getLoggedInUser } from '../db/auth';

export const registerUser = async (userData) => {
  try {
    const res = await fetch(`${api_url}/v2/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...userData, apps: apps_slug }),
    });
    return await res.json();
  } catch (e) {
    return { success: false, message: e.message };
  }
};

export const loginUser = async (email, password, deviceId = '') => {
  try {
    const res = await fetch(`${api_url}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, apps: apps_slug, device_id: deviceId }),
    });
    return await res.json();
  } catch (e) {
    return { success: false, message: e.message };
  }
};

export const getReferralInfo = async (deviceId) => {
  // the server finds the account by email; sent in the body so it is not written into URL logs
  const user = await getLoggedInUser();
  if (!user?.email) return { success: false };
  return api.post('/v1/referral/info', { device_id: deviceId, slug: apps_slug, email: user.email });
};

export const getReferralHistory = async (deviceId) => {
  return api.post('/v1/referral/history', { device_id: deviceId, slug: apps_slug });
};

export const updateProfile = async (data) => {
  try {
    const res = await fetch(`${api_url}/user/update`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return await res.json();
  } catch (e) {
    return { success: false, message: e.message };
  }
};

export const forgotPassword = async (email) => {
  try {
    const res = await fetch(`${api_url}/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, apps: apps_slug }),
    });
    return await res.json();
  } catch (e) {
    return { success: false, message: e.message };
  }
};

export const verifyOtp = async (email, otp) => {
  try {
    const res = await fetch(`${api_url}/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp, apps: apps_slug }),
    });
    return await res.json();
  } catch (e) {
    return { success: false, message: e.message };
  }
};

export const resetPassword = async (email, otp, password, deviceId) => {
  try {
    const res = await fetch(`${api_url}/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp, password, device_id: deviceId, apps: apps_slug }),
    });
    return await res.json();
  } catch (e) {
    return { success: false, message: e.message };
  }
};

// POST, so the email is not written into URL logs; api/client adds it next to the device id
export const getRefCode = async (deviceId) => {
  try {
    return await api.post('/ref_code', { device_id: deviceId, slug: apps_slug });
  } catch (e) {
    return { success: false, message: e.message };
  }
};

export const getLeaderboard = async () => {
  return api.post('/v1/referral/leaderboard', { slug: apps_slug });
};

export const getReferralCommissions = async (deviceId) => {
  const user = await getLoggedInUser();
  if (!user?.email) return { success: false };
  return api.post('/v1/referral/commissions', { device_id: deviceId, slug: apps_slug, email: user.email });
};

export const markCommissionsMoved = async (deviceId, records) => {
  const user = await getLoggedInUser();
  if (!user?.email) return { success: false };
  return api.post('/v1/referral/mark-commissions-moved', { device_id: deviceId, slug: apps_slug, email: user.email, records });
};