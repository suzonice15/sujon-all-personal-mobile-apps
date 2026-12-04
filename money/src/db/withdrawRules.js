import { getDB } from './db';
import { getMobileCoinRate } from '../api/homeApi';

// How coins turn into money: set on the server, kept on the phone so it is known without internet.
// The defaults are the ones the withdraw page uses.
export const DEFAULT_RULES = { coinRate: 100, minTk: 100, feeTk: 5 };

const prepare = async () => {
  const db = await getDB();
  await db.executeSql('CREATE TABLE IF NOT EXISTS withdraw_rules (id INTEGER PRIMARY KEY, body TEXT NOT NULL)');
  return db;
};

export const readWithdrawRules = async () => {
  const db = await prepare();
  const [res] = await db.executeSql('SELECT body FROM withdraw_rules WHERE id = 1');
  return res.rows.length ? JSON.parse(res.rows.item(0).body) : DEFAULT_RULES;
};

// asks the server and keeps the answer; throws without internet
export const syncWithdrawRules = async () => {
  const res = await getMobileCoinRate();
  if (!res?.success || !res.data) throw new Error('Bad coin rate answer');
  const rules = {
    coinRate: Number(res.data.coin_rate) || DEFAULT_RULES.coinRate,
    minTk: Number(res.data.withdraw_minimum_amount) || DEFAULT_RULES.minTk,
    feeTk: Number(res.data.withdraw_minimum_fee) || DEFAULT_RULES.feeTk,
  };
  const db = await prepare();
  await db.executeSql('INSERT OR REPLACE INTO withdraw_rules (id, body) VALUES (1, ?)', [JSON.stringify(rules)]);
  return rules;
};

/**
 * What a coin balance is worth. `withdrawable` is the most the withdraw page accepts: the fee is taken first,
 * and nothing can be withdrawn below the minimum. `needed` is how many more coins reach the minimum.
 */
export const getWithdrawable = (coins, { coinRate, minTk, feeTk }) => {
  const worth = Math.max(0, Math.floor(coins / coinRate));
  const afterFee = worth - feeTk;
  return {
    worth,
    withdrawable: afterFee >= minTk ? afterFee : 0,
    needed: Math.max(0, (minTk + feeTk) * coinRate - coins),
  };
};

/**
 * How far a coin balance is from the first withdraw: `target` is the minimum with its fee in taka,
 * `remaining` the taka still to earn (0 when it can be withdrawn) and `ratio` how full the bar is, 0 to 1.
 */
export const getWithdrawGoal = (coins, rules) => {
  const { coinRate, minTk, feeTk } = rules;
  const target = minTk + feeTk;
  return {
    target,
    remaining: Math.ceil(getWithdrawable(coins, rules).needed / coinRate),
    ratio: Math.min(1, Math.max(0, coins / (target * coinRate))),
  };
};

/**
 * The four amounts on the home page, in taka. Lifetime earning is what was withdrawn (or is waiting to be)
 * plus what the coins are worth now. `bonus` is null while the point rate is not known, and 0 when points
 * have no value (rate 0).
 */
export const getEarningSummary = ({ coins, points, approved, pending, coinRate, pointRate }) => {
  const toTaka = (amount, rate) => (rate > 0 ? Math.max(0, Math.floor(amount / rate)) : 0);
  const earning = toTaka(coins, coinRate);
  return {
    earning,
    withdrawn: approved,
    lifetime: approved + pending + earning,
    bonus: pointRate === null ? null : toTaka(points, pointRate),
  };
};
