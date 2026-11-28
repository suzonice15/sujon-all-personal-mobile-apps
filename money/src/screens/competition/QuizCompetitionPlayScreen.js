import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator, SafeAreaView, ScrollView, StyleSheet,
  Text, TouchableOpacity, View, BackHandler, Alert, Modal,
} from 'react-native';
import { useTheme } from 'react-native-paper';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { QUIZ_QUESTIONS } from '../../data/quizQuestions';
import { saveSubmission, getTodaySubmission } from '../../db/competition';
import { getCompetitionInfo, submitCompetitionQuiz } from '../../api/quizCompetitionApi';
import useAdInterstitial from '../../components/ads/AdInterstitial';
import { ADMOB_ENABLED } from '../../config/url';
import { shuffleOptions } from '../../db/quizeContents';
import useOnlineStatus from './useOnlineStatus';

const AD_EVERY = 5;
// How long the quiz waits for an ad before going on without it
const AD_WAIT_MS = 12000;

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function QuizCompetitionPlayScreen({ navigation }) {
  const { colors } = useTheme();
  const s = styles(colors);
  const { showAd, isLoaded } = useAdInterstitial();
  // Non-null while the quiz is paused for an ad; "then" runs afterwards
  const [adGate, setAdGate] = useState(null);

  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [answered, setAnswered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [alreadyDone, setAlreadyDone] = useState(false);
  const [blocked, setBlocked] = useState(null);

  // Check with the server before starting, so nobody finishes the quiz and then can't submit
  const prepare = async () => {
    setLoading(true);
    setBlocked(null);
    if (await getTodaySubmission()) { setAlreadyDone(true); setLoading(false); return; }

    const info = await getCompetitionInfo();
    if (!info.success) {
      setBlocked({ code: 'network', message: info.message });
    } else if (!info.registered) {
      setBlocked({ code: 'not_registered', message: 'প্রতিযোগিতায় অংশ নিতে লগইন করুন। অ্যাকাউন্ট না থাকলে নিবন্ধন করুন। আগে থেকে লগইন থাকলে লগআউট করে আবার লগইন করুন।' });
    } else if (info.today) {
      await saveSubmission(Number(info.today.score), Number(info.today.total), [], info.today.quiz_date);
      setAlreadyDone(true);
    } else if (!(info.competition?.total_questions > 0)) {
      setBlocked({ code: 'no_competition', message: 'এখন কোনো কুইজ প্রতিযোগিতা নেই' });
    } else {
      setQuestions(shuffle(QUIZ_QUESTIONS).slice(0, info.competition.total_questions).map(shuffleOptions));
    }
    setLoading(false);
  };

  useEffect(() => {
    prepare();
  }, []);

  useEffect(() => {
    const handler = BackHandler.addEventListener('hardwareBackPress', () => {
      Alert.alert('বের হবেন?', 'এখন বের হলে অগ্রগতি হারিয়ে যাবে।', [
        { text: 'থাকুন', style: 'cancel' },
        { text: 'বের হন', style: 'destructive', onPress: () => navigation.goBack() },
      ]);
      return true;
    });
    return () => handler.remove();
  }, [navigation]);

  // The connection is required for as long as the quiz is running
  const playing = !loading && !blocked && !alreadyDone && questions.length > 0;
  const { online, check } = useOnlineStatus(playing);

  // Read by the bottom tabs, so a stray tab press doesn't discard a running quiz
  useEffect(() => {
    navigation.setParams({ inProgress: playing });
  }, [playing]);

  const closeAdGate = () => {
    const then = adGate?.then;
    setAdGate(null);
    then?.();
  };

  useEffect(() => {
    if (!adGate) return undefined;
    if (isLoaded) {
      showAd(true);
      closeAdGate();
      return undefined;
    }
    const timer = setTimeout(closeAdGate, AD_WAIT_MS);
    return () => clearTimeout(timer);
  }, [adGate, isLoaded]);

  // Pauses for an interstitial after every AD_EVERY answered questions
  const afterAnswered = (count, then) => {
    if (ADMOB_ENABLED && count % AD_EVERY === 0) setAdGate({ then });
    else then?.();
  };

  const toAnswer = (q) => {
    const value = q[selected];
    return { id: q.id, question: q.name, selected: value, correct: q.answer, isCorrect: value === q.answer };
  };

  const OPTIONS = ['option_a', 'option_b', 'option_c', 'option_d'];
  const OPTION_LABELS = ['ক', 'খ', 'গ', 'ঘ'];

  const handleSelect = (optKey) => {
    if (selected !== null) return;
    setSelected(optKey);
  };

  const handleNext = () => {
    setAnswered([...answered, toAnswer(questions[current])]);
    setSelected(null);

    const nextIndex = current + 1;
    if (nextIndex < questions.length) {
      setCurrent(nextIndex);
      afterAnswered(nextIndex);
    }
  };

  const handleSubmit = async () => {
    if (selected === null) return;
    const finalAnswered = [...answered, toAnswer(questions[current])];

    setSubmitting(true);
    const res = await submitCompetitionQuiz(finalAnswered);
    const saved = res.success || res.code === 'already_submitted' ? res.data : null;
    if (!saved) {
      setSubmitting(false);
      // Answers stay on screen so the user can press submit again
      Alert.alert('জমা হয়নি', res.message || 'সার্ভারে সমস্যা হয়েছে, আবার চেষ্টা করুন।');
      return;
    }
    await saveSubmission(Number(saved.score), Number(saved.total), finalAnswered, saved.quiz_date);
    afterAnswered(finalAnswered.length, () => navigation.replace('QuizCompetitionResult'));
  };

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (blocked) {
    const needsRegister = blocked.code === 'not_registered';
    return (
      <SafeAreaView style={s.root}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
          <MaterialIcons name={needsRegister ? 'person-add' : blocked.code === 'network' ? 'wifi-off' : 'event-busy'} size={64} color={colors.primary} />
          <Text style={[s.doneSubText, { color: colors.onSurface, marginTop: 16, textAlign: 'center' }]}>{blocked.message}</Text>
          <TouchableOpacity
            style={[s.goResultBtn, { backgroundColor: colors.primary }]}
            onPress={needsRegister ? () => navigation.navigate('Profile') : prepare}
          >
            <Text style={{ color: '#fff', fontWeight: '700', fontSize: 15 }}>{needsRegister ? 'প্রোফাইলে যান' : 'আবার চেষ্টা করুন'}</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (alreadyDone) {
    return (
      <SafeAreaView style={s.root}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
          <MaterialIcons name="check-circle" size={64} color="#22C55E" />
          <Text style={[s.doneBigText, { color: colors.onSurface }]}>আজকের প্রতিযোগিতা শেষ</Text>
          <Text style={[s.doneSubText, { color: colors.onSurface }]}>আগামীকাল আবার অংশগ্রহণ করুন</Text>
          <TouchableOpacity style={[s.goResultBtn, { backgroundColor: colors.primary }]} onPress={() => navigation.replace('QuizCompetitionResult')}>
            <Text style={{ color: '#fff', fontWeight: '700', fontSize: 15 }}>ফলাফল দেখুন</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const q = questions[current];
  const isLast = current === questions.length - 1;
  const progress = ((current + 1) / questions.length) * 100;

  return (
    <SafeAreaView style={s.root}>
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>

        {/* Progress bar */}
        <View style={s.progressWrap}>
          <View style={s.progressBg}>
            <View style={[s.progressFill, { width: `${progress}%`, backgroundColor: colors.primary }]} />
          </View>
          <Text style={[s.progressText, { color: colors.onSurface }]}>{current + 1}/{questions.length}</Text>
        </View>

        {/* Category badge */}
        <View style={[s.badge, { backgroundColor: `${colors.primary}18` }]}>
          <Text style={[s.badgeText, { color: colors.primary }]}>{q.sub_category}</Text>
        </View>

        {/* Question */}
        <View style={[s.questionCard, { backgroundColor: colors.surface }]}>
          <Text style={[s.questionText, { color: colors.onSurface }]}>{q.name}</Text>
        </View>

        {/* Options */}
        <View style={s.optionsWrap}>
          {OPTIONS.map((opt, i) => {
            const val = q[opt];
            if (!val) return null;
            const isSelected = selected === opt;
            const isCorrect = val === q.answer;
            let bg = colors.surface;
            let border = colors.outlineVariant;
            let textColor = colors.onSurface;

            if (selected !== null) {
              if (isSelected && isCorrect) { bg = '#F0FDF4'; border = '#22C55E'; textColor = '#16A34A'; }
              else if (isSelected && !isCorrect) { bg = '#FEF2F2'; border = '#EF4444'; textColor = '#DC2626'; }
              else if (isCorrect) { bg = '#F0FDF4'; border = '#22C55E'; textColor = '#16A34A'; }
            } else if (isSelected) {
              bg = `${colors.primary}18`; border = colors.primary;
            }

            return (
              <TouchableOpacity
                key={opt}
                style={[s.optionRow, { backgroundColor: bg, borderColor: border }]}
                onPress={() => handleSelect(opt)}
                activeOpacity={selected !== null ? 1 : 0.75}
              >
                <View style={[s.optionLabel, { backgroundColor: border }]}>
                  <Text style={s.optionLabelText}>{OPTION_LABELS[i]}</Text>
                </View>
                <Text style={[s.optionText, { color: textColor }]}>{val}</Text>
                {selected !== null && isCorrect && <MaterialIcons name="check-circle" size={20} color="#22C55E" />}
                {selected !== null && isSelected && !isCorrect && <MaterialIcons name="cancel" size={20} color="#EF4444" />}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Next / Submit */}
        {selected !== null && (
          <TouchableOpacity
            style={[s.nextBtn, { backgroundColor: isLast ? '#22C55E' : colors.primary }]}
            onPress={isLast ? handleSubmit : handleNext}
            disabled={submitting}
            activeOpacity={0.85}
          >
            {submitting
              ? <ActivityIndicator color="#fff" />
              : (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={s.nextBtnText}>{isLast ? 'জমা দিন' : 'পরবর্তী'}</Text>
                  <MaterialIcons name={isLast ? 'check' : 'arrow-forward'} size={20} color="#fff" />
                </View>
              )}
          </TouchableOpacity>
        )}
      </ScrollView>

      <Modal visible={!online || !!adGate} transparent animationType="fade" onRequestClose={() => navigation.goBack()}>
        <View style={s.overlay}>
          <View style={[s.overlayCard, { backgroundColor: colors.surface }]}>
            {!online ? (
              <>
                <MaterialIcons name="wifi-off" size={52} color="#EF4444" />
                <Text style={[s.overlayTitle, { color: colors.onSurface }]}>ইন্টারনেট সংযোগ নেই</Text>
                <Text style={[s.overlayText, { color: colors.onSurface }]}>কুইজ চালিয়ে যেতে ইন্টারনেট চালু করুন। সংযোগ ফিরলে কুইজ যেখানে ছিল সেখান থেকেই চলবে।</Text>
                <TouchableOpacity style={[s.overlayBtn, { backgroundColor: colors.primary }]} onPress={check}>
                  <Text style={s.nextBtnText}>আবার চেষ্টা করুন</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                  <Text style={[s.overlayLink, { color: colors.onSurface }]}>কুইজ থেকে বের হন</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={[s.overlayText, { color: colors.onSurface }]}>বিজ্ঞাপন আসছে, একটু অপেক্ষা করুন…</Text>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = (colors) => StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: 16, paddingBottom: 32 },

  progressWrap: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 },
  progressBg: { flex: 1, height: 8, borderRadius: 4, backgroundColor: colors.surface, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 4 },
  progressText: { fontSize: 13, fontWeight: '700', minWidth: 42, textAlign: 'right', opacity: 0.6 },

  badge: { alignSelf: 'flex-start', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5, marginBottom: 12 },
  badgeText: { fontSize: 12, fontWeight: '700' },

  questionCard: { borderRadius: 16, padding: 18, marginBottom: 20 },
  questionText: { fontSize: 16, fontWeight: '600', lineHeight: 26 },

  optionsWrap: { gap: 10, marginBottom: 20 },
  optionRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    borderRadius: 14, padding: 14, borderWidth: 1.5,
  },
  optionLabel: { width: 28, height: 28, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  optionLabelText: { color: '#fff', fontWeight: '800', fontSize: 13 },
  optionText: { flex: 1, fontSize: 14, lineHeight: 20 },

  nextBtn: { borderRadius: 14, paddingVertical: 16, alignItems: 'center' },
  nextBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },

  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center', padding: 28 },
  overlayCard: { alignSelf: 'stretch', borderRadius: 20, padding: 24, alignItems: 'center', gap: 12 },
  overlayTitle: { fontSize: 18, fontWeight: '800' },
  overlayText: { fontSize: 13, lineHeight: 20, textAlign: 'center', opacity: 0.75 },
  overlayBtn: { alignSelf: 'stretch', borderRadius: 12, paddingVertical: 13, alignItems: 'center' },
  overlayLink: { fontSize: 13, opacity: 0.6, paddingVertical: 4 },

  doneBigText: { fontSize: 22, fontWeight: '800', marginTop: 20, marginBottom: 8 },
  doneSubText: { fontSize: 14, opacity: 0.6, marginBottom: 32 },
  goResultBtn: { borderRadius: 14, paddingVertical: 14, paddingHorizontal: 32 },
});
