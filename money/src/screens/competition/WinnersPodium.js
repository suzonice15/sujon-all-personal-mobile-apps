import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import GenderAvatar from './GenderAvatar';
import { toBn } from './formatDate';

// Colors are chosen for the dark hero card behind the podium
const PLACES = [
  { color: '#FDE047', face: '#EAA805', avatar: 70, step: 74 },
  { color: '#CBD5E1', face: '#475569', avatar: 56, step: 52 },
  { color: '#F0A875', face: '#9A4A1B', avatar: 56, step: 38 },
];

function Winner({ winner, rank }) {
  const place = PLACES[rank];
  const first = rank === 0;
  return (
    <View style={s.column}>
      {first && <MaterialIcons name="emoji-events" size={34} color={place.color} style={s.trophy} />}

      <View style={[s.halo, { backgroundColor: `${place.color}33` }]}>
        <GenderAvatar gender={winner.gender} size={place.avatar} borderColor={place.color} />
      </View>
      <View style={[s.medal, { backgroundColor: place.color }]}>
        <Text style={s.medalText}>{toBn(rank + 1)}</Text>
      </View>

      <Text style={s.name} numberOfLines={1}>{winner.name}</Text>
      {winner.is_me && <Text style={[s.me, { color: place.color }]}>(আপনি)</Text>}
      <View style={[s.totalPill, { borderColor: place.color }]}>
        <Text style={[s.total, { color: place.color }, first && s.totalFirst]}>{toBn(winner.total)}</Text>
      </View>

      <View style={[s.stepTop, { backgroundColor: place.color }]} />
      <View style={[s.step, { height: place.step, backgroundColor: place.face }]}>
        <Text style={[s.stepNumber, first && s.stepNumberFirst]}>{toBn(rank + 1)}</Text>
      </View>
    </View>
  );
}

// Shown as 2nd, 1st, 3rd so the winner stands in the middle
export default function WinnersPodium({ winners }) {
  return (
    <View style={s.row}>
      {[1, 0, 2].map((rank) => (
        winners[rank]
          ? <Winner key={rank} winner={winners[rank]} rank={rank} />
          : <View key={rank} style={s.column} />
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: 6, marginTop: 14 },
  column: { flex: 1, alignItems: 'center' },
  trophy: { marginBottom: 2 },
  halo: { borderRadius: 100, padding: 5 },
  medal: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginTop: -13 },
  medalText: { color: '#1E1B4B', fontSize: 12, fontWeight: '900' },
  name: { color: '#fff', fontSize: 12, fontWeight: '700', textAlign: 'center', marginTop: 6, paddingHorizontal: 2 },
  me: { fontSize: 10, fontWeight: '700' },
  totalPill: { borderWidth: 1, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 1, marginTop: 5, marginBottom: 10, backgroundColor: 'rgba(255,255,255,0.08)' },
  total: { fontSize: 15, fontWeight: '800' },
  totalFirst: { fontSize: 19 },
  stepTop: { alignSelf: 'stretch', height: 7, borderTopLeftRadius: 10, borderTopRightRadius: 10 },
  step: { alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
  stepNumber: { color: 'rgba(255,255,255,0.85)', fontSize: 22, fontWeight: '900' },
  stepNumberFirst: { fontSize: 32 },
});
