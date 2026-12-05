import React, { useState } from 'react';
import { FlatList, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useTheme } from 'react-native-paper';
import AdBanner from '../../components/ads/AdBanner';
import { QUIZ_CATEGORIES, QUIZ_MODES } from '../../data/quizCatalog';
import { QUIZ_QUESTIONS } from '../../data/quizQuestions';
import { toBn } from '../../utils/helper';

const ACCENT = '#F97316';
const COUNTS = [10, 20, 30, 50];
const SECONDS_EACH = QUIZ_MODES.find((mode) => mode.id === 'exam').secondsPerQuestion;

const AVAILABLE = QUIZ_QUESTIONS.reduce((totals, question) => {
  totals[question.category] = (totals[question.category] || 0) + 1;
  return totals;
}, {});

// What the exam will be about, and how long it will be
export default function ExamSetupScreen({ navigation }) {
  const { colors } = useTheme();
  const s = styles(colors);
  const [chosen, setChosen] = useState([]);
  const [count, setCount] = useState(COUNTS[0]);

  const toggle = (title) => setChosen((list) => (
    list.includes(title) ? list.filter((item) => item !== title) : [...list, title]
  ));
  const available = chosen.reduce((sum, title) => sum + (AVAILABLE[title] || 0), 0);
  const asked = Math.min(count, available);
  const allChosen = chosen.length === QUIZ_CATEGORIES.length;
  const minutes = Math.ceil((asked * SECONDS_EACH) / 60);

  return (
    <SafeAreaView style={s.container}>
      <FlatList
        data={QUIZ_CATEGORIES}
        keyExtractor={(item) => item.id}
        numColumns={2}
        extraData={chosen}
        columnWrapperStyle={s.row}
        contentContainerStyle={s.list}
        ListHeaderComponent={(
          <View>
            <TouchableOpacity style={s.historyBtn} onPress={() => navigation.navigate('ExamHistory')} accessibilityRole="button">
              <MaterialIcons name="history" size={18} color={ACCENT} />
              <Text style={s.historyText}>আগের পরীক্ষার ফলাফল</Text>
              <MaterialIcons name="chevron-right" size={18} color={ACCENT} />
            </TouchableOpacity>
            <View style={s.headingRow}>
              <Text style={s.heading}>বিষয় বেছে নিন (একাধিক নেওয়া যায়)</Text>
              <Text style={s.link} onPress={() => setChosen(allChosen ? [] : QUIZ_CATEGORIES.map((item) => item.title))}>
                {allChosen ? 'সব বাদ দিন' : 'সব নিন'}
              </Text>
            </View>
          </View>
        )}
        renderItem={({ item }) => {
          const on = chosen.includes(item.title);
          return (
            <TouchableOpacity
              style={[s.category, on && s.categoryOn]}
              onPress={() => toggle(item.title)}
              activeOpacity={0.75}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
            >
              <MaterialIcons name={on ? 'check-circle' : item.icon} size={20} color={on ? ACCENT : colors.onSurfaceVariant} />
              <View style={s.categoryText}>
                <Text style={s.categoryTitle} numberOfLines={2}>{item.title}</Text>
                <Text style={s.categoryCount}>{toBn(AVAILABLE[item.title] || 0)}টি প্রশ্ন</Text>
              </View>
            </TouchableOpacity>
          );
        }}
      />

      <View style={s.panel}>
        <Text style={s.heading}>কতটি প্রশ্ন?</Text>
        <View style={s.counts}>
          {COUNTS.map((value) => (
            <TouchableOpacity
              key={value}
              style={[s.count, count === value && s.countOn]}
              onPress={() => setCount(value)}
              accessibilityRole="radio"
              accessibilityState={{ checked: count === value }}
            >
              <Text style={[s.countText, count === value && s.countTextOn]}>{toBn(value)}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={s.summary}>
          {chosen.length
            ? `${toBn(chosen.length)}টি বিষয় · ${toBn(asked)}টি প্রশ্ন · সময় ${toBn(minutes)} মিনিট`
            : 'অন্তত একটি বিষয় বেছে নিন'}
        </Text>
        <TouchableOpacity
          style={[s.start, !asked && s.startOff]}
          disabled={!asked}
          onPress={() => navigation.navigate('ExamPlay', { categories: chosen, count: asked })}
          accessibilityRole="button"
        >
          <MaterialIcons name="play-arrow" size={20} color={ACCENT} />
          <Text style={s.startText}>পরীক্ষা শুরু করুন</Text>
        </TouchableOpacity>
      </View>
      <AdBanner />
    </SafeAreaView>
  );
}

const styles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  list: { padding: 10 },
  historyBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: `${ACCENT}1A`, borderRadius: 12, padding: 11, marginBottom: 10 },
  historyText: { flex: 1, fontSize: 13, fontWeight: '700', color: ACCENT },
  headingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  heading: { fontSize: 13, fontWeight: '700', color: colors.onSurface },
  link: { fontSize: 12, fontWeight: '700', color: ACCENT, padding: 4 },
  row: { gap: 8 },
  category: { flex: 1, maxWidth: '49%', flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.surface, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 8, marginBottom: 8 },
  categoryOn: { backgroundColor: `${ACCENT}22` },
  categoryText: { flex: 1 },
  categoryTitle: { fontSize: 12, fontWeight: '700', color: colors.onSurface },
  categoryCount: { fontSize: 10, color: colors.onSurfaceVariant },
  panel: { backgroundColor: colors.surface, paddingHorizontal: 12, paddingVertical: 10 },
  counts: { flexDirection: 'row', gap: 8, marginTop: 6 },
  count: { flex: 1, alignItems: 'center', borderRadius: 10, paddingVertical: 7, backgroundColor: colors.background },
  countOn: { backgroundColor: `${ACCENT}2E` },
  countText: { fontSize: 14, fontWeight: '700', color: colors.onSurface },
  countTextOn: { color: ACCENT },
  summary: { fontSize: 11, color: colors.onSurfaceVariant, textAlign: 'center', marginVertical: 6 },
  start: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: `${ACCENT}2E`, borderRadius: 12, paddingVertical: 11 },
  startOff: { opacity: 0.45 },
  startText: { fontSize: 14, fontWeight: '800', color: ACCENT },
});
