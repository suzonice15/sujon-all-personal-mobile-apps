// How an order is paid. Rates are coins or points for one taka. The customer uses points or coins, never both,
// says how many, and pays the rest in cash.
// - points pay at most `pointLimit` taka (20% of the profit, worked out by the server)
// - coins can pay the whole order, delivery included
// Both are used in whole taka, except coins that finish off the whole amount.
// If both are asked for, only the points are used.
export function getPayment({ total, coinRate, pointRate, pointLimit, coinBalance, pointBalance, wantCoins = 0, wantPoints = 0 }) {
  const maxPointTaka = pointRate > 0
    ? Math.max(0, Math.min(Math.floor(pointLimit), Math.floor(pointBalance / pointRate), Math.floor(total)))
    : 0;
  const pointTaka = maxPointTaka ? Math.max(0, Math.min(maxPointTaka, Math.floor(wantPoints / pointRate))) : 0;
  const coinsForTotal = coinRate > 0 ? Math.ceil(total * coinRate) : 0;
  let maxCoins = 0;
  if (coinRate > 0 && coinsForTotal > 0) {
    maxCoins = coinBalance >= coinsForTotal ? coinsForTotal : Math.max(0, Math.floor(coinBalance / coinRate) * coinRate);
  }
  let coins = pointTaka > 0 ? 0 : Math.max(0, Math.min(maxCoins, Math.floor(wantCoins)));
  const paysAll = coins > 0 && coins === coinsForTotal;
  if (!paysAll && coins > 0) coins = Math.floor(coins / coinRate) * coinRate;
  const coinTaka = paysAll ? total : coins > 0 ? coins / coinRate : 0;

  return {
    maxPoints: maxPointTaka * pointRate,
    points: pointTaka * pointRate,
    pointTaka,
    maxCoins,
    coins,
    coinTaka,
    payable: Math.round((total - pointTaka - coinTaka) * 100) / 100,
  };
}
