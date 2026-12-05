import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, FlatList, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useTheme } from 'react-native-paper';
import { usePreventRemove } from '@react-navigation/native';
import AdBanner from '../../components/ads/AdBanner';
import { saveExam } from '../../db/exams';
import { shuffleOptions } from '../../db/quizeContents';
import { QUIZ_MODES } from '../../data/quizCatalog';
import { QUIZ_QUESTIONS } from '../../data/quizQuestions';
import { markPaper, pickQuestions } from '../../utils/exam';
import { toBn } from '../../utils/helper';

const ACCENT = '#F97316';
const SECONDS_EACH = QUIZ_MODES.find((mode) => mode.id === 'exam').secondsPerQuestion;
const OPTION_KEYS = ['option_a', 'option_b', 'option_c', 'option_d'];

const clock = (seconds) => toBn(`${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`);

// The whole paper on one page. Nothing says right or wrong until it is handed in.
export default function ExamPlayScreen({ route, navigation }) {
  const { categories = [], count = 10 } = route.params || {};
  const { colors } = useTheme();
  const s = styles(colors);
  const [questions] = useState(() => pickQuestions(QUIZ_QUESTIONS, categories, count).map(shuffleOptions));
  const [chosen, setChosen] = useState({});
  const [startedAt] = useState(() => Date.now());
  const [endsAt] = useState(() => Date.now() + questions.length * SECONDS_EACH * 1000);
  const [left, setLeft] = useState(questions.length * SECONDS_EACH);
  const [examId, setExamId] = useState(null);
  const handing = useRef(false);
  const chosenRef = useRef(chosen);
  chosenRef.current = chosen;

  const handIn = useCallback(async () => {
    if (handing.current) return;
    handing.current = true;
    try {
      const paper = markPaper(questions, chosenRef.current);
      const seconds = Math.round((Math.min(Date.now(), endsAt) - startedAt) / 1000);
      setExamId(await saveExam({ ...paper, categories, seconds }));
    } catch (error) {
      handing.current = false;
      console.log('Exam save failed:', error?.message);
      Alert.alert('দুঃখিত', 'ফলাফল রাখা যায়নি, আবার জমা দিন।');
    }
  }, [categories, endsAt, questions, startedAt]);

  // the result takes the place of the paper, so going back does not open it again
  useEffect(() => {
    if (examId !== null) navigation.replace('ExamResult', { examId, fresh: true });
  }, [examId, navigation]);

  // counted from the clock, so time away from the app counts too
  useEffect(() => {
    const timer = setInterval(() => {
      const seconds = Math.max(0, Math.round((endsAt - Date.now()) / 1000));
      setLeft(seconds);
      if (seconds === 0) {
        clearInterval(timer);
        handIn();
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [endsAt, handIn]);

  usePreventRemove(examId === null && questions.length > 0, ({ data }) => {
    Alert.alert('পরীক্ষা বাদ দেবেন?', 'এখন বের হলে এই পরীক্ষার ফলাফল থাকবে না।', [
      { text: 'না', style: 'cancel' },
      { text: 'হ্যাঁ, বের হব', style: 'destructive', onPress: () => navigation.dispatch(data.action) },
    ]);
  });

  const answered = Object.keys(chosen).length;

  const submit = () => {
    const rest = questions.length - answered;
    Alert.alert('উত্তরপত্র জমা দেবেন?', rest ? `${toBn(rest)}টি প্রশ্নের উত্তর দেওয়া হয়নি।` : 'সব প্রশ্নের উত্তর দেওয়া হয়েছে।', [
      { text: 'আরেকটু দেখি', style: 'cancel' },
      { text: 'জমা দিন', onPress: handIn },
    ]);
  };

  return (
    <SafeAreaView style={s.container}>
      <View style={s.bar}>
        <Text style={s.barText}>উত্তর দিয়েছেন {toBn(answered)}/{toBn(questions.length)}</Text>
        <View style={s.timer}>
          <MaterialIcons name="timer" size={16} color={left <= 30 ? '#EF4444' : ACCENT} />
          <Text style={[s.timerText, left <= 30 && s.urgent]}>{clock(left)}</Text>
        </View>
      </View>

      <FlatList
        data={questions}
        keyExtractor={(item, i) => `${item.id}-${i}`}
        extraData={chosen}
        contentContainerStyle={s.list}
        renderItem={({ item, index }) => (
          <View style={s.card}>
            <Text style={s.question}>{toBn(index + 1)}. {item.name}</Text>
            {OPTION_KEYS.map((key) => {
              const on = chosen[index] === item[key];
              return (
                <TouchableOpacity
                  key={key}
                  style={[s.option, on && s.optionOn]}
                  onPress={() => setChosen((was) => ({ ...was, [index]: item[key] }))}
                  activeOpacity={0.7}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                >
                  <MaterialIcons name={on ? 'radio-button-checked' : 'radio-button-unchecked'} size={19} color={on ? ACCENT : '#94A3B8'} />
                  <Text style={s.optionText}>{item[key]}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
        ListFooterComponent={(
          <TouchableOpacity style={s.submit} onPress={submit} accessibilityRole="button">
            <MaterialIcons name="check" size={20} color={ACCENT} />
            <Text style={s.submitText}>উত্তরপত্র জমা দিন</Text>
          </TouchableOpacity>
        )}
      />
      <AdBanner />
    </SafeAreaView>
  );
}

const styles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: colors.surface, paddingHorizontal: 14, paddingVertical: 8 },
  barText: { fontSize: 13, fontWeight: '700', color: colors.onSurface },
  timer: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  timerText: { fontSize: 15, fontWeight: '800', color: ACCENT },
  urgent: { color: '#EF4444' },
  list: { padding: 10 },
  card: { backgroundColor: colors.surface, borderRadius: 14, padding: 10, marginBottom: 10 },
  question: { fontSize: 15, fontWeight: '700', color: colors.onSurface, marginBottom: 8 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.background, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 8, marginTop: 5 },
  optionOn: { backgroundColor: `${ACCENT}22` },
  optionText: { flex: 1, fontSize: 14, color: colors.onSurface },
  submit: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: `${ACCENT}2E`, borderRadius: 12, paddingVertical: 13, marginBottom: 10 },
  submitText: { fontSize: 15, fontWeight: '800', color: ACCENT },
});
