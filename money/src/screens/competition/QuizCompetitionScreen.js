import React, { useEffect, useState } from 'react';
import { ActivityIndicator, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from 'react-native-paper';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AdBanner from '../../components/ads/AdBanner';
import CompetitionRulesModal from './CompetitionRulesModal';
import { getCompetitionInfo } from '../../api/quizCompetitionApi';
import { getTodaySubmission, getMonthlyProgress } from '../../db/competition';

export default function QuizCompetitionScreen({ navigation }) {
  const { colors } = useTheme();
  const s = styles(colors);
  const [loading, setLoading] = useState(true);
  const [todayDone, setTodayDone] = useState(false);
  const [monthDays, setMonthDays] = useState(0);
  const [showRules, setShowRules] = useState(false);
  const [totalQuestions, setTotalQuestions] = useState(null);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadStatus);
    return unsubscribe;
  }, [navigation]);

  const loadStatus = async () => {
    setLoading(true);
    const [sub, monthly] = await Promise.all([getTodaySubmission(), getMonthlyProgress()]);
    setTodayDone(!!sub);
    setMonthDays(monthly.length);
    setLoading(false);

    // Fetched after the screen is shown, so a slow network doesn't hold it back
    const info = await getCompetitionInfo();
    if (info.success) setTotalQuestions(info.competition?.total_questions ?? null);
  };

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <SafeAreaView style={s.root}>
      <ScrollView style={s.scroll} contentContainerStyle={s.body}>
        {/* Stats */}
        <View style={s.statsRow}>
          <View style={[s.statBox, { backgroundColor: colors.surface }]}>
            <MaterialIcons name="calendar-month" size={24} color="#8B5CF6" />
            <Text style={[s.statNum, { color: colors.onSurface }]}>{monthDays}</Text>
            <Text style={[s.statLabel, { color: colors.onSurface }]}>এই মাসে খেলেছেন (দিন)</Text>
          </View>
          <View style={[s.statBox, { backgroundColor: colors.surface }]}>
            <MaterialIcons name="today" size={24} color={todayDone ? '#22C55E' : '#F59E0B'} />
            <Text style={[s.statNum, { color: todayDone ? '#22C55E' : '#F59E0B' }]}>{todayDone ? '✓' : '✗'}</Text>
            <Text style={[s.statLabel, { color: colors.onSurface }]}>আজকের খেলা</Text>
          </View>
        </View>

        {/* Info card */}
        <View style={[s.infoCard, { backgroundColor: colors.surface }]}>
          <MaterialIcons name="info-outline" size={18} color={colors.primary} style={{ marginRight: 8 }} />
          <Text style={[s.infoText, { color: colors.onSurface }]}>
            {totalQuestions ? `প্রতিদিন ${totalQuestions.toLocaleString('bn-BD')}টি প্রশ্নের উত্তর দিন।` : 'প্রতিদিন কুইজে অংশ নিন।'} যেদিন আপনি খেলবেন, সেদিন যতজন রেফারেল খেলবেন তত Point পাবেন।
          </Text>
        </View>

        {/* Buttons */}
        <View style={s.btnWrap}>
          {todayDone ? (
            <View style={[s.doneBox, { backgroundColor: '#F0FDF4', borderColor: '#86EFAC' }]}>
              <MaterialIcons name="check-circle" size={28} color="#16A34A" />
              <Text style={s.doneText}>আজকের প্রতিযোগিতা সম্পন্ন হয়েছে</Text>
            </View>
          ) : (
            <TouchableOpacity
              style={[s.primaryBtn, { backgroundColor: colors.primary }]}
              onPress={() => navigation.navigate('QuizCompetitionPlay')}
              activeOpacity={0.85}
            >
              <MaterialIcons name="play-arrow" size={22} color="#fff" />
              <Text style={s.primaryBtnText}>প্রতিযোগিতায় অংশগ্রহণ করুন</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[s.secondaryBtn, { borderColor: '#8B5CF6' }]}
            onPress={() => setShowRules(true)}
            activeOpacity={0.85}
          >
            <MaterialIcons name="menu-book" size={20} color="#8B5CF6" />
            <Text style={[s.secondaryBtnText, { color: '#8B5CF6' }]}>নিয়ম ও পুরস্কার</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[s.secondaryBtn, { borderColor: '#F59E0B' }]}
            onPress={() => navigation.navigate('QuizLeaderboard')}
            activeOpacity={0.85}
          >
            <MaterialIcons name="emoji-events" size={20} color="#D97706" />
            <Text style={[s.secondaryBtnText, { color: '#D97706' }]}>সবার র‍্যাঙ্কিং</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[s.secondaryBtn, { borderColor: colors.primary }]}
            onPress={() => navigation.navigate('QuizCompetitionResult')}
            activeOpacity={0.85}
          >
            <MaterialIcons name="leaderboard" size={20} color={colors.primary} />
            <Text style={[s.secondaryBtnText, { color: colors.primary }]}>আমার ফলাফল</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[s.secondaryBtn, { borderColor: '#0D9488' }]}
            onPress={() => navigation.navigate('QuizHistory')}
            activeOpacity={0.85}
          >
            <MaterialIcons name="history" size={20} color="#0D9488" />
            <Text style={[s.secondaryBtnText, { color: '#0D9488' }]}>আগের প্রতিযোগিতার ফলাফল</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
      <AdBanner />
      <CompetitionRulesModal visible={showRules} onClose={() => setShowRules(false)} />
    </SafeAreaView>
  );
}

const styles = (colors) => StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  body: { padding: 16 },

  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 14 },
  statBox: { flex: 1, borderRadius: 16, padding: 16, alignItems: 'center', gap: 4 },
  statNum: { fontSize: 26, fontWeight: '800' },
  statLabel: { fontSize: 12, opacity: 0.55 },

  infoCard: { flexDirection: 'row', alignItems: 'flex-start', borderRadius: 14, padding: 14, marginBottom: 24 },
  infoText: { flex: 1, fontSize: 13, lineHeight: 20, opacity: 0.7 },

  btnWrap: { gap: 12 },
  primaryBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 14, paddingVertical: 16 },
  primaryBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  secondaryBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 14, paddingVertical: 14, borderWidth: 2 },
  secondaryBtnText: { fontSize: 15, fontWeight: '700' },
  doneBox: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 14, padding: 16, borderWidth: 1 },
  doneText: { fontSize: 14, fontWeight: '600', color: '#16A34A' },
});
