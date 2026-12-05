import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from 'react-native-paper';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AdBanner from '../../components/ads/AdBanner';
import { getCompetitionLeaderboard } from '../../api/quizCompetitionApi';
import { formatDate, toBn } from './formatDate';
import GenderAvatar from './GenderAvatar';
import WinnersPodium from './WinnersPodium';

const GREEN = '#16A34A';
const MEDALS = ['#F59E0B', '#94A3B8', '#C2713A'];

function Hero({ competition, isFinal, winners, defaultTitle }) {
  return (
    <View style={s.hero}>
      <View style={[s.bubble, s.bubbleTop]} />
      <View style={[s.bubble, s.bubbleSide]} />

      <Text style={s.heroTitle}>{competition.title || defaultTitle}</Text>
      <View style={s.dateRow}>
        <MaterialIcons name="event" size={13} color="#C7D2FE" />
        <Text style={s.dateText}>{formatDate(competition.start_date)} – {formatDate(competition.end_date)}</Text>
      </View>
      <View style={[s.status, { backgroundColor: isFinal ? '#16A34A' : 'rgba(251,191,36,0.18)' }]}>
        <MaterialIcons name={isFinal ? 'verified' : 'hourglass-top'} size={13} color={isFinal ? '#fff' : '#FCD34D'} />
        <Text style={[s.statusText, { color: isFinal ? '#fff' : '#FCD34D' }]}>
          {isFinal ? 'চূড়ান্ত ফলাফল' : 'চলমান · ফলাফল বদলাতে পারে'}
        </Text>
      </View>

      {winners.length > 0 && <WinnersPodium winners={winners} />}
    </View>
  );
}

function MyRank({ me, winnerCount, count, isFinal, keepGoing }) {
  const { colors } = useTheme();
  const winning = me.sl <= winnerCount;
  const note = isFinal
    ? (winning ? 'অভিনন্দন! আপনি পুরস্কার জিতেছেন' : 'পরের প্রতিযোগিতায় আবার চেষ্টা করুন')
    : (winning ? 'অভিনন্দন! আপনি এখন পুরস্কারের তালিকায় আছেন' : keepGoing);
  return (
    <View style={[s.myCard, { backgroundColor: colors.primary }]}>
      <View style={s.myRankCircle}>
        <Text style={[s.myRank, { color: colors.primary }]}>{toBn(me.sl)}</Text>
      </View>
      <View style={s.flex}>
        <Text style={s.myTitle}>আপনার অবস্থান ({toBn(count)} জনের মধ্যে)</Text>
        <Text style={s.mySub}>{note}</Text>
      </View>
      <View style={s.myTotalBox}>
        <Text style={s.myTotal}>{toBn(me.total)}</Text>
        <Text style={s.myTotalLabel}>Total</Text>
      </View>
    </View>
  );
}

function Stat({ icon, color, label, value }) {
  const { colors } = useTheme();
  return (
    <View style={[s.chip, { backgroundColor: `${color}1A` }]}>
      <MaterialIcons name={icon} size={11} color={color} />
      <Text style={[s.chipText, { color: colors.onSurface }]}>{label} {toBn(value)}</Text>
    </View>
  );
}

// Prize winners get a green card; everyone else a plain one
function RankCard({ item, winning, score, noPoint }) {
  const { colors } = useTheme();
  const medal = item.sl <= 3 ? MEDALS[item.sl - 1] : null;
  return (
    <View
      style={[
        s.rankCard,
        { backgroundColor: winning ? 'rgba(22,163,74,0.11)' : colors.surface, borderColor: winning ? 'rgba(22,163,74,0.45)' : 'rgba(148,163,184,0.25)' },
        item.is_me && { borderColor: colors.primary, borderWidth: 2 },
      ]}
    >
      <View style={[s.badge, { backgroundColor: winning ? medal || GREEN : 'rgba(148,163,184,0.18)' }]}>
        <Text style={[s.badgeText, { color: winning ? '#fff' : colors.onSurface }]}>{toBn(item.sl)}</Text>
      </View>

      <GenderAvatar gender={item.gender} size={40} />

      <View style={s.flex}>
        <View style={s.nameRow}>
          <Text style={[s.name, { color: colors.onSurface }]} numberOfLines={1}>
            {item.name}{item.is_me ? ' (আপনি)' : ''}
          </Text>
          {winning && <MaterialIcons name="card-giftcard" size={15} color={GREEN} />}
        </View>
        <View style={s.chips}>
          <Stat icon={score.icon} color="#2563EB" label={score.label} value={item[score.key]} />
          {!noPoint && <Stat icon="group" color="#D97706" label="Point" value={item.point} />}
        </View>
      </View>

      <View style={s.totalBox}>
        <Text style={[s.total, { color: winning ? GREEN : colors.onSurface }]}>{toBn(item.total)}</Text>
        <Text style={[s.totalLabel, { color: colors.onSurface }]}>Total</Text>
      </View>
    </View>
  );
}

const QUIZ_BOARD = {
  fetch: getCompetitionLeaderboard,
  defaultTitle: 'কুইজ প্রতিযোগিতা',
  score: { key: 'marks', label: 'Marks', icon: 'check-circle' },
  info: 'Total = Marks (সব দিনের সঠিক উত্তর) + Point (আপনি যেদিন খেলেছেন, সেদিন যতজন রেফারেল খেলেছেন)',
  keepGoing: 'প্রতিদিন খেলুন, পুরস্কারের তালিকায় উঠে আসুন',
  empty: 'এখনো কেউ অংশগ্রহণ করেননি',
};

export default function QuizLeaderboardScreen({ route }) {
  // competitionId is set when opened from the old results list
  return <LeaderboardView board={QUIZ_BOARD} competitionId={route.params?.competitionId} />;
}

export function LeaderboardView({ board, competitionId }) {
  const { colors } = useTheme();
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState(null);

  const load = async () => {
    setLoading(true);
    setResult(await board.fetch(competitionId));
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const competition = result?.competition;

  if (!result || !result.success || !competition) {
    return (
      <View style={[s.center, { backgroundColor: colors.background }]}>
        {loading || !result ? (
          <ActivityIndicator size="large" color={colors.primary} />
        ) : (
          <>
            <Text style={[s.message, { color: colors.onSurface }]}>
              {result.success ? 'এখনো কোনো প্রতিযোগিতা ঘোষণা করা হয়নি' : result.message}
            </Text>
            <TouchableOpacity onPress={load}>
              <Text style={[s.retry, { color: colors.primary }]}>আবার চেষ্টা করুন</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    );
  }

  const winnerCount = competition.winner_count ?? 0;
  const list = result.data;
  const me = list.find((item) => item.is_me);

  const header = (
    <>
      <Hero defaultTitle={board.defaultTitle} competition={competition} isFinal={result.is_final} winners={list.slice(0, Math.min(3, winnerCount))} />
      {me && <MyRank keepGoing={board.keepGoing} me={me} winnerCount={winnerCount} count={list.length} isFinal={result.is_final} />}

      <View style={[s.infoBox, { backgroundColor: colors.surface }]}>
        <MaterialIcons name="info-outline" size={16} color={colors.primary} />
        <Text style={[s.infoText, { color: colors.onSurface }]}>
          {board.info}
        </Text>
      </View>

      <View style={s.sectionRow}>
        <Text style={[s.sectionTitle, { color: colors.onSurface }]}>সবার ফলাফল</Text>
        <View style={s.prizePill}>
          <MaterialIcons name="card-giftcard" size={13} color={GREEN} />
          <Text style={s.prizeText}>{result.is_final ? 'পুরস্কার পেয়েছেন' : 'পুরস্কার পাবেন'} {toBn(winnerCount)} জন</Text>
        </View>
      </View>
    </>
  );

  return (
    <SafeAreaView style={[s.flex, { backgroundColor: colors.background }]}>
      <FlatList
        data={list}
        keyExtractor={(item) => String(item.sl)}
        contentContainerStyle={s.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={header}
        ListEmptyComponent={<Text style={[s.message, s.empty, { color: colors.onSurface }]}>{board.empty}</Text>}
        refreshing={loading}
        onRefresh={load}
        renderItem={({ item }) => <RankCard score={board.score} noPoint={board.noPoint} item={item} winning={item.sl <= winnerCount} />}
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
  empty: { paddingVertical: 32 },
  list: { padding: 12, paddingBottom: 24 },

  hero: { backgroundColor: '#1E1B4B', borderRadius: 22, paddingHorizontal: 12, paddingTop: 16, overflow: 'hidden', marginBottom: 12, alignItems: 'stretch' },
  bubble: { position: 'absolute', borderRadius: 200, backgroundColor: 'rgba(129,140,248,0.18)' },
  bubbleTop: { width: 220, height: 220, top: -110, right: -60 },
  bubbleSide: { width: 150, height: 150, top: 90, left: -80 },
  heroTitle: { color: '#fff', fontSize: 19, fontWeight: '900', textAlign: 'center' },
  dateRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, marginTop: 4 },
  dateText: { color: '#C7D2FE', fontSize: 12 },
  status: { flexDirection: 'row', alignSelf: 'center', alignItems: 'center', gap: 5, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4, marginTop: 8, marginBottom: 4 },
  statusText: { fontSize: 11, fontWeight: '700' },

  myCard: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 18, padding: 12, marginBottom: 12 },
  myRankCircle: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  myRank: { fontSize: 18, fontWeight: '900' },
  myTitle: { color: '#fff', fontSize: 13, fontWeight: '800' },
  mySub: { color: 'rgba(255,255,255,0.82)', fontSize: 11, marginTop: 2 },
  myTotalBox: { alignItems: 'center' },
  myTotal: { color: '#fff', fontSize: 22, fontWeight: '900' },
  myTotalLabel: { color: 'rgba(255,255,255,0.75)', fontSize: 10 },

  infoBox: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, borderRadius: 12, padding: 10, marginBottom: 14 },
  infoText: { flex: 1, fontSize: 11, lineHeight: 17, opacity: 0.7 },

  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  sectionTitle: { fontSize: 16, fontWeight: '800' },
  prizePill: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(22,163,74,0.12)', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  prizeText: { color: GREEN, fontSize: 11, fontWeight: '700' },

  rankCard: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 16, borderWidth: 1, paddingVertical: 10, paddingHorizontal: 10, marginBottom: 8 },
  badge: { width: 28, height: 28, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontSize: 13, fontWeight: '900' },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  name: { flexShrink: 1, fontSize: 14, fontWeight: '700' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 5 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 3, borderRadius: 8, paddingHorizontal: 7, paddingVertical: 2 },
  chipText: { fontSize: 11 },
  totalBox: { alignItems: 'center', minWidth: 44 },
  total: { fontSize: 20, fontWeight: '900' },
  totalLabel: { fontSize: 10, opacity: 0.5 },
});
