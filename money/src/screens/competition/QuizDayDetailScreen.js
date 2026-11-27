import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { useTheme } from 'react-native-paper';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AdBanner from '../../components/ads/AdBanner';
import { QUIZ_QUESTIONS } from '../../data/quizQuestions';
import { getSubmissionByDate } from '../../db/competition';
import { formatDate, toBn } from './formatDate';

const GREEN = '#16A34A';
const RED = '#DC2626';

// Answers saved before the question text was stored are looked up by id
const questionText = (answer) => answer.question
  || QUIZ_QUESTIONS.find((q) => q.id === answer.id)?.name
  || 'প্রশ্নটি আর পাওয়া যাচ্ছে না';

function AnswerLine({ icon, color, label, value }) {
  const { colors } = useTheme();
  return (
    <View style={[s.line, { backgroundColor: `${color}14` }]}>
      <MaterialIcons name={icon} size={17} color={color} />
      <Text style={[s.lineText, { color: colors.onSurface }]}>
        <Text style={{ color, fontWeight: '700' }}>{label}: </Text>
        {value}
      </Text>
    </View>
  );
}

function AnswerCard({ answer, number }) {
  const { colors } = useTheme();
  const right = answer.selected === answer.correct;
  return (
    <View style={[s.card, { backgroundColor: colors.surface, borderLeftColor: right ? GREEN : RED }]}>
      <Text style={[s.question, { color: colors.onSurface }]}>{toBn(number)}. {questionText(answer)}</Text>
      <AnswerLine
        icon={right ? 'check-circle' : 'cancel'}
        color={right ? GREEN : RED}
        label="আপনার উত্তর"
        value={answer.selected || 'উত্তর দেননি'}
      />
      {!right && <AnswerLine icon="check-circle" color={GREEN} label="সঠিক উত্তর" value={answer.correct} />}
    </View>
  );
}

export default function QuizDayDetailScreen({ route }) {
  const { colors } = useTheme();
  const { date } = route.params;
  const [state, setState] = useState(null);

  useEffect(() => {
    (async () => {
      const submission = await getSubmissionByDate(date);
      let answers = [];
      try {
        answers = JSON.parse(submission?.answers_json || '[]');
      } catch (e) {}
      setState({ submission, answers });
    })();
  }, [date]);

  if (!state) {
    return (
      <View style={[s.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const { submission, answers } = state;

  return (
    <SafeAreaView style={[s.flex, { backgroundColor: colors.background }]}>
      <FlatList
        data={answers}
        keyExtractor={(item, index) => `${item.id}-${index}`}
        contentContainerStyle={s.list}
        ListHeaderComponent={
          <View style={[s.header, { backgroundColor: colors.primary }]}>
            <Text style={s.headerDate}>{formatDate(date)}</Text>
            {submission && (
              <Text style={s.headerScore}>
                সঠিক {toBn(submission.score)} · ভুল {toBn(submission.total - submission.score)} · মোট {toBn(submission.total)}
              </Text>
            )}
          </View>
        }
        ListEmptyComponent={
          <Text style={[s.empty, { color: colors.onSurface }]}>
            এই দিনের উত্তরগুলো এই ফোনে সংরক্ষিত নেই। অন্য ফোনে বা অ্যাপ নতুন করে ইনস্টল করার আগে দিলে উত্তর এখানে দেখা যায় না।
          </Text>
        }
        renderItem={({ item, index }) => <AnswerCard answer={item} number={index + 1} />}
      />
      <AdBanner />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list: { padding: 12, paddingBottom: 24 },
  header: { borderRadius: 16, padding: 14, alignItems: 'center', marginBottom: 12 },
  headerDate: { color: '#fff', fontSize: 16, fontWeight: '800' },
  headerScore: { color: 'rgba(255,255,255,0.9)', fontSize: 13, marginTop: 4 },
  empty: { textAlign: 'center', fontSize: 13, lineHeight: 21, opacity: 0.65, padding: 24 },
  card: { borderRadius: 14, borderLeftWidth: 4, padding: 12, marginBottom: 10, gap: 8 },
  question: { fontSize: 14, fontWeight: '700', lineHeight: 22 },
  line: { flexDirection: 'row', alignItems: 'flex-start', gap: 7, borderRadius: 10, padding: 8 },
  lineText: { flex: 1, fontSize: 13, lineHeight: 19 },
});
