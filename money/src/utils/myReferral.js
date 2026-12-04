import { getReferralCache } from '../db/referral';
import { getLoggedInUser } from '../db/auth';

/**
 * The user's own referral code, '' when none is known. The server's answer for this phone comes first, as the
 * commission it earns is what the phone receives. Before there is one, the logged-in account's number is the code.
 *
 * Note: users.referral_code is not this. It holds the code the user typed at registration, the inviter's.
 */
export const readMyReferralCode = async () => {
  const cached = await getReferralCache('referral_info').catch(() => null);
  if (cached?.referral_code) return String(cached.referral_code);
  const user = await getLoggedInUser().catch(() => null);
  return user?.server_id ? String(user.server_id) : '';
};
