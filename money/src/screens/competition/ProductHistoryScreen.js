import React from 'react';
import { HistoryView } from './QuizHistoryScreen';
import { getProductHistory } from '../../api/productCompetitionApi';

export default function ProductHistoryScreen({ route, navigation }) {
  const type = route.params?.type || 'leadership';
  return (
    <HistoryView
      navigation={navigation}
      fetchHistory={() => getProductHistory(type)}
      boardRoute="ProductLeaderboard"
      boardParams={{ type }}
    />
  );
}
