import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from 'react-native-paper';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { getCompetitionInfo } from '../../api/quizCompetitionApi';
import { formatDate } from './formatDate';

export default function CompetitionRulesModal({ visible, onClose, fetchInfo = getCompetitionInfo }) {
  const { colors } = useTheme();
  const [loading, setLoading] = useState(false);
  const [info, setInfo] = useState(null);

  const load = async () => {
    setLoading(true);
    setInfo(await fetchInfo());
    setLoading(false);
  };

  useEffect(() => {
    if (visible) load();
  }, [visible]);

  const competition = info?.competition;

  let body;
  if (loading || !info) {
    body = <ActivityIndicator size="large" color={colors.primary} style={s.state} />;
  } else if (!info.success) {
    body = (
      <View style={s.state}>
        <Text style={[s.message, { color: colors.onSurface }]}>{info.message}</Text>
        <TouchableOpacity onPress={load}>
          <Text style={[s.retry, { color: colors.primary }]}>আবার চেষ্টা করুন</Text>
        </TouchableOpacity>
      </View>
    );
  } else if (!competition) {
    body = <Text style={[s.message, s.state, { color: colors.onSurface }]}>এখনো কোনো প্রতিযোগিতা ঘোষণা করা হয়নি</Text>;
  } else {
    body = (
      <ScrollView showsVerticalScrollIndicator={false}>
        {!!competition.title && <Text style={[s.compTitle, { color: colors.onSurface }]}>{competition.title}</Text>}
        <View style={s.dateRow}>
          {[['শুরু', competition.start_date], ['শেষ', competition.end_date]].map(([label, date]) => (
            <View key={label} style={[s.dateBox, { backgroundColor: `${colors.primary}14` }]}>
              <Text style={[s.dateLabel, { color: colors.onSurface }]}>{label}</Text>
              <Text style={[s.dateValue, { color: colors.primary }]}>{formatDate(date)}</Text>
            </View>
          ))}
        </View>
        {competition.total_questions > 0 && (
          <Text style={[s.compTitle, { color: colors.primary }]}>প্রতিদিনের প্রশ্ন: {Number(competition.total_questions).toLocaleString('bn-BD')}টি</Text>
        )}
        <Text style={[s.description, { color: colors.onSurface }]}>{competition.description}</Text>
      </ScrollView>
    );
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={s.backdrop}>
        <View style={[s.sheet, { backgroundColor: colors.surface }]}>
          <View style={s.header}>
            <Text style={[s.heading, { color: colors.onSurface }]}>নিয়ম ও পুরস্কার</Text>
            <TouchableOpacity onPress={onClose} hitSlop={12}>
              <MaterialIcons name="close" size={24} color={colors.onSurface} />
            </TouchableOpacity>
          </View>
          {body}
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet: { maxHeight: '80%', borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 18, paddingBottom: 28 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  heading: { fontSize: 17, fontWeight: '800', flex: 1 },
  state: { paddingVertical: 32, alignItems: 'center' },
  message: { fontSize: 14, textAlign: 'center', opacity: 0.7 },
  retry: { fontSize: 14, fontWeight: '700', marginTop: 12 },
  compTitle: { fontSize: 15, fontWeight: '700', marginBottom: 10 },
  dateRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  dateBox: { flex: 1, borderRadius: 12, padding: 10, alignItems: 'center' },
  dateLabel: { fontSize: 11, opacity: 0.6 },
  dateValue: { fontSize: 14, fontWeight: '700', marginTop: 2 },
  description: { fontSize: 14, lineHeight: 23 },
});
