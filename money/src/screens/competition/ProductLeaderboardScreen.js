import React from 'react';
import { LeaderboardView } from './QuizLeaderboardScreen';
import { getProductLeaderboard } from '../../api/productCompetitionApi';

const PRODUCT_BOARD = {
  fetch: getProductLeaderboard,
  defaultTitle: 'পণ্য বিক্রির প্রতিযোগিতা',
  score: { key: 'orders', label: 'Order', icon: 'shopping-bag' },
  info: 'Total Point = Total Order + Point (প্রতিযোগিতার সময়ের মধ্যে আপনার যতজন রেফারেল বিক্রি করেছেন)',
  keepGoing: 'বেশি বিক্রি করুন, পুরস্কারের তালিকায় উঠে আসুন',
  empty: 'এখনো কেউ বিক্রি করেননি',
};

export default function ProductLeaderboardScreen({ route }) {
  return <LeaderboardView board={PRODUCT_BOARD} competitionId={route.params?.competitionId} />;
}
