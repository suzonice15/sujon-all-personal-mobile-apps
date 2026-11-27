import React from 'react';
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from 'react-native-paper';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AdBanner from '../../components/ads/AdBanner';

const items = [
  {
    key: 'quiz',
    title: 'কুইজ প্রতিযোগিতা',
    subtitle: 'প্রতিদিন কুইজ দিন · পুরস্কার জিতুন',
    icon: 'emoji-events',
    color: '#F59E0B',
    screen: 'QuizCompetition',
  },
  {
    key: 'product',
    title: 'পণ্য বিক্রির প্রতিযোগিতা',
    subtitle: 'সর্বোচ্চ বিক্রয়কারী হয়ে পুরস্কার জিতুন',
    icon: 'storefront',
    color: '#EC4899',
    screen: 'ProductCompetition',
  },
];

export default function CompetitionMenuScreen({ navigation }) {
  const { colors } = useTheme();
  const s = styles(colors);

  return (
    <SafeAreaView style={s.root}>
      <View style={s.body}>
        <View style={s.card}>
          {items.map((item, index) => (
            <TouchableOpacity
              key={item.key}
              style={[s.row, index < items.length - 1 && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.outlineVariant }]}
              onPress={() => navigation.navigate(item.screen)}
              activeOpacity={0.75}
            >
              <View style={[s.iconBox, { backgroundColor: `${item.color}18` }]}>
                <MaterialIcons name={item.icon} size={26} color={item.color} />
              </View>
              <View style={s.textWrap}>
                <Text style={[s.title, { color: colors.onSurface }]}>{item.title}</Text>
                <Text style={[s.subtitle, { color: colors.onSurface }]}>{item.subtitle}</Text>
              </View>
              <MaterialIcons name="chevron-right" size={22} color={colors.onSurfaceVariant} />
            </TouchableOpacity>
          ))}
        </View>
      </View>
      <AdBanner />
    </SafeAreaView>
  );
}

const styles = (colors) => StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  body: { flex: 1 },
  card: { backgroundColor: colors.surface, borderRadius: 20, margin: 16, paddingHorizontal: 14 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16 },
  iconBox: { width: 50, height: 50, borderRadius: 15, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  textWrap: { flex: 1 },
  title: { fontSize: 15, fontWeight: '700', marginBottom: 3 },
  subtitle: { fontSize: 12, opacity: 0.5, lineHeight: 17 },
});
