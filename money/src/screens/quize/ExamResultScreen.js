import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useTheme } from 'react-native-paper';
import AdBanner from '../../components/ads/AdBanner';
import AdNative from '../../components/ads/AdNative';
import ExamRewardButton from '../../components/quiz/ExamRewardButton';
import { readExam } from '../../db/exams';
import { toBn } from '../../utils/helper';

const GREEN = '#16A34A';
const RED = '#DC2626';
const GREY = '#6B7280';

// The marked paper. `fresh` is true right after handing in, which is the only time a reward can be taken.
export default function ExamResultScreen({ route }) {
  const { examId, fresh = false } = route.params || {};
  const { colors } = useTheme();
  const s = styles(colors);
  const [exam, setExam] = useState(undefined);

  useEffect(() => {
    let mounted = true;
    readExam(examId)
      .then((saved) => { if (mounted) setExam(saved); })
      .catch((error) => {
        console.log('Exam load failed:', error?.message);
        if (mounted) setExam(null);
      });
    return () => { mounted = false; };
  }, [examId]);

  if (!exam) {
    return (
      <View style={[s.container, s.center]}>
        {exam === undefined ? <ActivityIndicator size="large" color="#F97316" /> : <Text style={s.small}>ফলাফল পাওয়া যায়নি</Text>}
      </View>
    );
  }

  const counts = [
    { label: 'সঠিক', value: exam.right, color: GREEN },
    { label: 'ভুল', value: exam.wrong, color: RED },
    { label: 'উত্তর দেননি', value: exam.skipped, color: GREY },
  ];

  // the ad sits between two questions, halfway down the paper
  const adAfter = Math.ceil(exam.answers.length / 2) - 1;

  return (
    <SafeAreaView style={s.container}>
      <FlatList
        data={exam.answers}
        keyExtractor={(_, i) => String(i)}
        contentContainerStyle={s.list}
        ListHeaderComponent={(
          <View>
            <View style={s.summary}>
              <Text style={s.small}>{exam.categories.join(', ')}</Text>
              <Text style={s.score}>{toBn(exam.right)}<Text style={s.total}> / {toBn(exam.total)}</Text></Text>
              <Text style={s.small}>
                শতকরা {toBn(Math.round((exam.right / exam.total) * 100))} ভাগ · সময় লেগেছে {toBn(Math.floor(exam.seconds / 60))} মিনিট {toBn(exam.seconds % 60)} সেকেন্ড
              </Text>
              <View style={s.counts}>
                {counts.map((item) => (
                  <View key={item.label} style={[s.count, { backgroundColor: `${item.color}1A` }]}>
                    <Text style={[s.countValue, { color: item.color }]}>{toBn(item.value)}</Text>
                    <Text style={s.small}>{item.label}</Text>
                  </View>
                ))}
              </View>
            </View>
            {fresh && <ExamRewardButton right={exam.right} title={exam.categories[0]} />}
            <Text style={s.heading}>উত্তরপত্র</Text>
          </View>
        )}
        renderItem={({ item, index }) => (
          <>
            <View style={s.card}>
              <Text style={s.question}>{toBn(index + 1)}. {item.question}</Text>
              {item.options.map((option) => {
                const right = option === item.correct;
                const mine = option === item.selected;
                const color = right ? GREEN : mine ? RED : null;
                return (
                  <View key={option} style={[s.option, color && { backgroundColor: `${color}1F` }]}>
                    <MaterialIcons name={right ? 'check-circle' : mine ? 'cancel' : 'radio-button-unchecked'} size={17} color={color || '#94A3B8'} />
                    <Text style={s.optionText}>{option}</Text>
                    {mine && <Text style={[s.mine, { color }]}>আপনার উত্তর</Text>}
                  </View>
                );
              })}
              {item.selected === null && <Text style={s.skipped}>উত্তর দেননি</Text>}
            </View>
            {index === adAfter && <AdNative style={s.nativeAd} always />}
          </>
        )}
      />
      <AdBanner />
    </SafeAreaView>
  );
}

const styles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { alignItems: 'center', justifyContent: 'center' },
  list: { padding: 10 },
  summary: { backgroundColor: colors.surface, borderRadius: 16, padding: 12, alignItems: 'center', marginBottom: 10 },
  small: { fontSize: 11, color: colors.onSurfaceVariant, textAlign: 'center' },
  score: { fontSize: 36, fontWeight: '800', color: '#F97316' },
  total: { fontSize: 18, color: colors.onSurfaceVariant },
  counts: { flexDirection: 'row', gap: 8, marginTop: 10 },
  count: { flex: 1, alignItems: 'center', borderRadius: 10, paddingVertical: 6 },
  countValue: { fontSize: 18, fontWeight: '800' },
  nativeAd: { marginBottom: 10 },
  heading: { fontSize: 14, fontWeight: '800', color: colors.onSurface, marginBottom: 8 },
  card: { backgroundColor: colors.surface, borderRadius: 14, padding: 10, marginBottom: 10 },
  question: { fontSize: 14, fontWeight: '700', color: colors.onSurface, marginBottom: 6 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 6, marginTop: 3 },
  optionText: { flex: 1, fontSize: 13, color: colors.onSurface },
  mine: { fontSize: 10, fontWeight: '700' },
  skipped: { fontSize: 11, fontWeight: '700', color: GREY, marginTop: 4 },
});
