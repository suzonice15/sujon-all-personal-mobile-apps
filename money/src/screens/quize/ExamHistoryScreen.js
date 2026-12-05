import React, { useCallback, useState } from 'react';
import { FlatList, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useTheme } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import AdBanner from '../../components/ads/AdBanner';
import { readExams } from '../../db/exams';
import { toBn } from '../../utils/helper';

const when = (time) => {
  const date = new Date(time);
  const pad = (n) => String(n).padStart(2, '0');
  return toBn(`${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()} · ${date.getHours() % 12 || 12}:${pad(date.getMinutes())}`)
    + (date.getHours() < 12 ? ' AM' : ' PM');
};

export default function ExamHistoryScreen({ navigation }) {
  const { colors } = useTheme();
  const s = styles(colors);
  const [exams, setExams] = useState(null);

  useFocusEffect(useCallback(() => {
    let focused = true;
    readExams()
      .then((list) => { if (focused) setExams(list); })
      .catch((error) => {
        console.log('Exam history load failed:', error?.message);
        if (focused) setExams([]);
      });
    return () => { focused = false; };
  }, []));

  return (
    <SafeAreaView style={s.container}>
      <FlatList
        data={exams || []}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={s.list}
        ListEmptyComponent={exams ? <Text style={s.empty}>এখনো কোনো পরীক্ষা দেননি</Text> : null}
        renderItem={({ item }) => (
          <TouchableOpacity style={s.card} onPress={() => navigation.navigate('ExamResult', { examId: item.id })} activeOpacity={0.75}>
            <View style={s.score}>
              <Text style={s.scoreText}>{toBn(item.right)}/{toBn(item.total)}</Text>
            </View>
            <View style={s.body}>
              <Text style={s.title} numberOfLines={1}>{item.categories.join(', ')}</Text>
              <Text style={s.small}>{when(item.takenAt)}</Text>
              <Text style={s.small}>ভুল {toBn(item.wrong)} · উত্তর দেননি {toBn(item.skipped)}</Text>
            </View>
            <MaterialIcons name="chevron-right" size={22} color={colors.onSurfaceVariant} />
          </TouchableOpacity>
        )}
      />
      <AdBanner />
    </SafeAreaView>
  );
}

const styles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  list: { padding: 10 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.surface, borderRadius: 14, padding: 10, marginBottom: 8 },
  score: { minWidth: 58, alignItems: 'center', backgroundColor: '#F973161F', borderRadius: 12, paddingVertical: 10, paddingHorizontal: 6 },
  scoreText: { fontSize: 15, fontWeight: '800', color: '#F97316' },
  body: { flex: 1 },
  title: { fontSize: 13, fontWeight: '700', color: colors.onSurface },
  small: { fontSize: 11, color: colors.onSurfaceVariant },
  empty: { textAlign: 'center', marginTop: 40, fontSize: 13, color: colors.onSurfaceVariant },
});
