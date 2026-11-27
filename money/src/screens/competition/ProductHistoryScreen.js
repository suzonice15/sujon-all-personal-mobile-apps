import React from 'react';
import { HistoryView } from './QuizHistoryScreen';
import { getProductHistory } from '../../api/productCompetitionApi';

export default function ProductHistoryScreen({ navigation }) {
  return <HistoryView navigation={navigation} fetchHistory={getProductHistory} boardRoute="ProductLeaderboard" />;
}
