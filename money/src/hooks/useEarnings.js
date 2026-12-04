import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { useCoins } from '../context/CoinsContext';
import { usePoints } from '../context/PointsContext';
import { getPendingWithdraw, getTotalWithdraw } from '../db/withdraw';
import { getSavedCheckoutSettings } from '../api/productApi';
import { runWhenDue } from '../db/apiTimes';
import { DEFAULT_RULES, getEarningSummary, getWithdrawGoal, getWithdrawable, readWithdrawRules, syncWithdrawRules } from '../db/withdrawRules';

// The earning amounts of the home page and the dashboard, read again each time the page is opened
export default function useEarnings() {
  const { total: coins, refreshCoins } = useCoins();
  const { total: points, refreshPoints } = usePoints();
  const [rules, setRules] = useState(DEFAULT_RULES);
  const [withdraws, setWithdraws] = useState({ approved: 0, pending: 0 });
  const [pointRate, setPointRate] = useState(null);

  useFocusEffect(useCallback(() => {
    refreshCoins();
    refreshPoints();
    Promise.all([getTotalWithdraw(), getPendingWithdraw()])
      .then(([approved, pending]) => setWithdraws({ approved, pending }))
      .catch((error) => console.log('Withdraw totals read failed:', error?.message));
    // both rates are kept on the phone and asked again only when due
    getSavedCheckoutSettings()
      .then((settings) => setPointRate(settings.pointRate))
      .catch((error) => console.log('Point rate load failed:', error?.message));
    readWithdrawRules()
      .then(setRules)
      .then(() => runWhenDue('coin_rate', syncWithdrawRules))
      .then(readWithdrawRules)
      .then(setRules)
      // without internet the saved rules stay
      .catch((error) => console.log('Withdraw rules load failed:', error?.message));
  }, [refreshCoins, refreshPoints]));

  return {
    withdrawable: getWithdrawable(coins, rules).withdrawable,
    goal: getWithdrawGoal(coins, rules),
    summary: getEarningSummary({ coins, points, ...withdraws, coinRate: rules.coinRate, pointRate }),
  };
}
