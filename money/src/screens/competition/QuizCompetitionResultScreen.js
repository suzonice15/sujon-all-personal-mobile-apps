import React, { useEffect, useState } from 'react';
import { ActivityIndicator, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from 'react-native-paper';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AdBanner from '../../components/ads/AdBanner';
import { getTodaySubmission, getMonthlyProgress, getAllHistory, monthStr } from '../../db/competition';

const PASS_PERCENT = 60;

function ScoreRing({ score, total, colors }) {
  const pct = Math.round((score / total) * 100);
  const passed = pct >= PASS_PERCENT;
  return (
    <View style={ringStyles.wrap}>
      <View style={[ringStyles.ring, { borderColor: passed ? '#22C55E' : '#EF4444' }]}>
        <Text style={[ringStyles.pct, { color: passed ? '#22C55E' : '#EF4444' }]}>{pct}%</Text>
        <Text style={ringStyles.fraction}>{score}/{total}</Text>
      </View>
      <View style={[ringStyles.badge, { backgroundColor: passed ? '#F0FDF4' : '#FEF2F2', borderColor: passed ? '#86EFAC' : '#FCA5A5' }]}>
        <MaterialIcons name={passed ? 'emoji-events' : 'refresh'} size={16} color={passed ? '#16A34A' : '#DC2626'} />
        <Text style={{ color: passed ? '#16A34A' : '#DC2626', fontWeight: '700', fontSize: 13 }}>
          {passed ? 'পাস' : 'ফেল'}
        </Text>
      </View>
    </View>
  );
}

const ringStyles = StyleSheet.create({
  wrap: { alignItems: 'center', marginBottom: 24 },
  ring: { width: 130, height: 130, borderRadius: 65, borderWidth: 6, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  pct: { fontSize: 32, fontWeight: '800' },
  fraction: { fontSize: 13, opacity: 0.5, marginTop: 2 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6, borderWidth: 1 },
});

function MonthCalendar({ days, colors }) {
  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const doneDates = new Set(days.map(d => d.date));
  const cells = Array.from({ length: daysInMonth }, (_, i) => {
    const day = i + 1;
    const dateStr = `${monthStr()}-${String(day).padStart(2, '0')}`;
    const isToday = day === now.getDate();
    const done = doneDates.has(dateStr);
    return { day, done, isToday };
  });

  return (
    <View style={calStyles.wrap}>
      <View style={calStyles.row}>
        {cells.map(({ day, done, isToday }) => (
          <View
            key={day}
            style={[
              calStyles.cell,
              done && { backgroundColor: '#22C55E' },
              isToday && !done && { borderWidth: 2, borderColor: colors.primary },
            ]}
          >
            <Text style={[calStyles.dayText, done && { color: '#fff' }, isToday && !done && { color: colors.primary, fontWeight: '800' }]}>
              {day}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const calStyles = StyleSheet.create({
  wrap: { marginTop: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  cell: { width: 34, height: 34, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F3F4F6' },
  dayText: { fontSize: 12, fontWeight: '600', color: '#6B7280' },
});

export default function QuizCompetitionResultScreen({ navigation }) {
  const { colors } = useTheme();
  const s = styles(colors);
  const [loading, setLoading] = useState(true);
  const [todaySub, setTodaySub] = useState(null);
  const [monthDays, setMonthDays] = useState([]);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    (async () => {
      const [sub, monthly, hist] = await Promise.all([
        getTodaySubmission(),
        getMonthlyProgress(),
        getAllHistory(10),
      ]);
      setTodaySub(sub);
      setMonthDays(monthly);
      setHistory(hist);
      setLoading(false);
    })();
  }, []);

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const monthAvgScore = monthDays.length > 0
    ? Math.round(monthDays.reduce((sum, d) => sum + (d.score / d.total) * 100, 0) / monthDays.length)
    : 0;

  return (
    <SafeAreaView style={s.root}>
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>

        {/* Today result */}
        {todaySub ? (
          <View style={[s.card, { backgroundColor: colors.surface }]}>
            <Text style={[s.sectionTitle, { color: colors.onSurface }]}>আজকের ফলাফল</Text>
            <ScoreRing score={todaySub.score} total={todaySub.total} colors={colors} />
            <View style={s.statRow}>
              <View style={s.statItem}>
                <MaterialIcons name="check-circle" size={20} color="#22C55E" />
                <Text style={[s.statVal, { color: colors.onSurface }]}>{todaySub.score}</Text>
                <Text style={[s.statLbl, { color: colors.onSurface }]}>সঠিক</Text>
              </View>
              <View style={[s.statDivider, { backgroundColor: colors.outlineVariant }]} />
              <View style={s.statItem}>
                <MaterialIcons name="cancel" size={20} color="#EF4444" />
                <Text style={[s.statVal, { color: colors.onSurface }]}>{todaySub.total - todaySub.score}</Text>
                <Text style={[s.statLbl, { color: colors.onSurface }]}>ভুল</Text>
              </View>
              <View style={[s.statDivider, { backgroundColor: colors.outlineVariant }]} />
              <View style={s.statItem}>
                <MaterialIcons name="percent" size={20} color={colors.primary} />
                <Text style={[s.statVal, { color: colors.onSurface }]}>{Math.round((todaySub.score / todaySub.total) * 100)}%</Text>
                <Text style={[s.statLbl, { color: colors.onSurface }]}>স্কোর</Text>
              </View>
            </View>
          </View>
        ) : (
          <View style={[s.card, s.noDataCard, { backgroundColor: colors.surface }]}>
            <MaterialIcons name="info-outline" size={32} color={colors.onSurface} style={{ opacity: 0.3 }} />
            <Text style={[s.noDataText, { color: colors.onSurface }]}>আজ এখনো অংশগ্রহণ করেননি</Text>
          </View>
        )}

        {/* Monthly progress */}
        <View style={[s.card, { backgroundColor: colors.surface }]}>
          <Text style={[s.sectionTitle, { color: colors.onSurface }]}>এই মাসের হিসাব</Text>

          <View style={s.monthStats}>
            <View style={s.mStatItem}>
              <Text style={[s.mStatVal, { color: colors.onSurface }]}>{monthAvgScore}%</Text>
              <Text style={[s.mStatLbl, { color: colors.onSurface }]}>গড় স্কোর</Text>
            </View>
            <View style={[s.statDivider, { backgroundColor: colors.outlineVariant }]} />
            <View style={s.mStatItem}>
              <Text style={[s.mStatVal, { color: colors.onSurface }]}>{monthDays.length}</Text>
              <Text style={[s.mStatLbl, { color: colors.onSurface }]}>খেলেছেন (দিন)</Text>
            </View>
          </View>

          <MonthCalendar days={monthDays} colors={colors} />
        </View>

        {/* History */}
        {history.length > 0 && (
          <View style={[s.card, { backgroundColor: colors.surface }]}>
            <Text style={[s.sectionTitle, { color: colors.onSurface }]}>সাম্প্রতিক ইতিহাস (উত্তর দেখতে চাপুন)</Text>
            {history.map((h, i) => {
              const pct = Math.round((h.score / h.total) * 100);
              const passed = pct >= PASS_PERCENT;
              return (
                <TouchableOpacity key={h.date} onPress={() => navigation.navigate('QuizDayDetail', { date: h.date })} style={[s.histRow, i < history.length - 1 && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.outlineVariant }]}>
                  <MaterialIcons name={passed ? 'check-circle' : 'cancel'} size={18} color={passed ? '#22C55E' : '#EF4444'} />
                  <Text style={[s.histDate, { color: colors.onSurface }]}>{h.date}</Text>
                  <Text style={[s.histScore, { color: passed ? '#22C55E' : '#EF4444' }]}>{h.score}/{h.total} ({pct}%)</Text>
                  <MaterialIcons name="chevron-right" size={20} color={colors.onSurface} style={{ opacity: 0.4 }} />
                </TouchableOpacity>
              );
            })}
          </View>
        )}

      </ScrollView>
      <AdBanner />
    </SafeAreaView>
  );
}

const styles = (colors) => StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: 16, paddingBottom: 24 },

  card: { borderRadius: 20, padding: 18, marginBottom: 14 },
  noDataCard: { alignItems: 'center', paddingVertical: 32, gap: 10 },
  noDataText: { fontSize: 14, opacity: 0.5 },

  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 16 },

  statRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around' },
  statItem: { alignItems: 'center', gap: 4 },
  statVal: { fontSize: 20, fontWeight: '800' },
  statLbl: { fontSize: 11, opacity: 0.5 },
  statDivider: { width: 1, height: 40 },

  monthStats: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', marginBottom: 16 },
  mStatItem: { alignItems: 'center', gap: 2 },
  mStatVal: { fontSize: 22, fontWeight: '800' },
  mStatLbl: { fontSize: 11, opacity: 0.5 },

  histRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, gap: 10 },
  histDate: { flex: 1, fontSize: 13 },
  histScore: { fontSize: 13, fontWeight: '700' },
});
