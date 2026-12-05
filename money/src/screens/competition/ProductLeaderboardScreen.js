import React from 'react';
import { LeaderboardView } from './QuizLeaderboardScreen';
import { getProductLeaderboard } from '../../api/productCompetitionApi';

const SHARED = {
  score: { key: 'orders', label: 'Order', icon: 'shopping-bag' },
  keepGoing: 'বেশি বিক্রি করুন, পুরস্কারের তালিকায় উঠে আসুন',
  empty: 'এখনো কেউ বিক্রি করেননি',
};

const BOARDS = {
  leadership: {
    ...SHARED,
    fetch: (id) => getProductLeaderboard(id, 'leadership'),
    defaultTitle: 'পণ্য বিক্রির লিডারশিপ প্রতিযোগিতা',
    info: 'Total Point = Total Order + Point (প্রতিযোগিতার সময়ের মধ্যে আপনার যতজন রেফারেল বিক্রি করেছেন)',
  },
  monthly: {
    ...SHARED,
    fetch: (id) => getProductLeaderboard(id, 'monthly'),
    defaultTitle: 'মাসিক পণ্য বিক্রির প্রতিযোগিতা',
    info: 'যার মোট অর্ডার (Total) যত বেশি, তিনি তালিকায় তত উপরে।',
    noPoint: true,
  },
};

export default function ProductLeaderboardScreen({ route }) {
  return <LeaderboardView board={BOARDS[route.params?.type || 'leadership']} competitionId={route.params?.competitionId} />;
}
