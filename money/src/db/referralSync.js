import { getReferralInfo } from '../api/userApi';
import { saveReferralCache } from './referral';
import { getDeviceId } from './earnings';

// Asks the server for this phone's referral code and numbers, and keeps them. Throws without internet,
// and when the server knows no user for this phone.
export const refreshReferralInfo = async () => {
  const res = await getReferralInfo(await getDeviceId());
  if (!res?.success || !res.data?.referral_code) throw new Error('Bad referral answer');
  await saveReferralCache('referral_info', res.data);
  return res.data;
};
