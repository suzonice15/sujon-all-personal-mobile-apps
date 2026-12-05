import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from 'react-native-paper';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AdBanner from '../../components/ads/AdBanner';
import { getCompetitionHistory } from '../../api/quizCompetitionApi';
import { formatDate } from './formatDate';

const ACCENTS = ['#7C3AED', '#2563EB', '#DB2777', '#D97706', '#0D9488'];

function CompetitionBox({ item, accent, onPress }) {
  const { colors } = useTheme();
  return (
    <TouchableOpacity style={[s.box, { backgroundColor: colors.surface, borderColor: `${accent}55` }]} onPress={onPress} activeOpacity={0.8}>
      <View style={s.top}>
        <View style={[s.iconBox, { backgroundColor: accent }]}>
          <MaterialIcons name="emoji-events" size={24} color="#fff" />
        </View>
        <View style={s.flex}>
          <Text style={[s.title, { color: colors.onSurface }]} numberOfLines={2}>{item.title || 'প্রতিযোগিতা'}</Text>
          <Text style={[s.date, { color: colors.onSurface }]}>{formatDate(item.start_date)} – {formatDate(item.end_date)}</Text>
        </View>
        <MaterialIcons name="chevron-right" size={24} color={accent} />
      </View>
    </TouchableOpacity>
  );
}

export default function QuizHistoryScreen({ navigation }) {
  return <HistoryView navigation={navigation} fetchHistory={getCompetitionHistory} boardRoute="QuizLeaderboard" />;
}

export function HistoryView({ navigation, fetchHistory, boardRoute, boardParams }) {
  const { colors } = useTheme();
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState(null);

  const load = async () => {
    setLoading(true);
    setResult(await fetchHistory());
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  if (!result || !result.success) {
    return (
      <View style={[s.center, { backgroundColor: colors.background }]}>
        {loading || !result ? (
          <ActivityIndicator size="large" color={colors.primary} />
        ) : (
          <>
            <Text style={[s.message, { color: colors.onSurface }]}>{result.message}</Text>
            <TouchableOpacity onPress={load}>
              <Text style={[s.retry, { color: colors.primary }]}>আবার চেষ্টা করুন</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    );
  }

  return (
    <SafeAreaView style={[s.flex, { backgroundColor: colors.background }]}>
      <FlatList
        data={result.data}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={s.list}
        refreshing={loading}
        onRefresh={load}
        ListEmptyComponent={<Text style={[s.message, s.empty, { color: colors.onSurface }]}>এখনো আগের কোনো প্রতিযোগিতার ফলাফল নেই</Text>}
        renderItem={({ item, index }) => (
          <CompetitionBox
            item={item}
            accent={ACCENTS[index % ACCENTS.length]}
            onPress={() => navigation.push(boardRoute, { ...boardParams, competitionId: item.id })}
          />
        )}
      />
      <AdBanner />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  message: { fontSize: 14, textAlign: 'center', opacity: 0.7 },
  retry: { fontSize: 14, fontWeight: '700', marginTop: 14 },
  empty: { paddingVertical: 40 },
  list: { padding: 12, paddingBottom: 24 },
  box: { borderRadius: 18, borderWidth: 1, marginBottom: 12, overflow: 'hidden' },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  iconBox: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 15, fontWeight: '800' },
  date: { fontSize: 12, opacity: 0.55, marginTop: 3 },
});
