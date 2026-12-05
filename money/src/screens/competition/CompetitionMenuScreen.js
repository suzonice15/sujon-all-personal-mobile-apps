import React from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from 'react-native-paper';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AdBanner from '../../components/ads/AdBanner';
import AdNative from '../../components/ads/AdNative';

const items = [
  {
    key: 'quiz',
    tag: 'প্রতিদিন',
    title: 'কুইজ প্রতিযোগিতা',
    subtitle: 'প্রতিদিন কুইজ দিন · পুরস্কার জিতুন',
    icon: 'emoji-events',
    color: '#D97706',
    screen: 'QuizCompetition',
  },
  {
    key: 'product',
    tag: 'লিডারশিপ',
    title: 'পণ্য বিক্রির লিডারশিপ প্রতিযোগিতা',
    subtitle: 'নিজে বিক্রি করুন, রেফারেলকেও বিক্রি করান',
    icon: 'groups',
    color: '#DB2777',
    screen: 'ProductCompetition',
    params: { type: 'leadership' },
  },
  {
    key: 'monthly',
    tag: 'মাসিক',
    title: 'মাসিক পণ্য বিক্রির প্রতিযোগিতা',
    subtitle: 'মাসে সবচেয়ে বেশি বিক্রি করে পুরস্কার জিতুন',
    icon: 'storefront',
    color: '#0D9488',
    screen: 'ProductCompetition',
    params: { type: 'monthly' },
  },
];

export default function CompetitionMenuScreen({ navigation }) {
  const { colors } = useTheme();
  const s = styles(colors);

  return (
    <SafeAreaView style={s.root}>
      <ScrollView contentContainerStyle={s.body}>
        {items.map((item) => (
          <TouchableOpacity
            key={item.key}
            style={[s.card, { backgroundColor: `${item.color}14` }]}
            onPress={() => navigation.navigate(item.screen, item.params)}
            activeOpacity={0.75}
            accessibilityRole="button"
          >
            {/* faint copy of the icon behind the text */}
            <MaterialIcons name={item.icon} size={96} color={`${item.color}14`} style={s.watermark} />
            <View style={[s.iconBox, { backgroundColor: `${item.color}26` }]}>
              <MaterialIcons name={item.icon} size={28} color={item.color} />
            </View>
            <View style={s.textWrap}>
              <Text style={[s.tag, { color: item.color, backgroundColor: `${item.color}1F` }]}>{item.tag}</Text>
              <Text style={s.title}>{item.title}</Text>
              <Text style={s.subtitle}>{item.subtitle}</Text>
            </View>
            <View style={[s.arrow, { backgroundColor: `${item.color}26` }]}>
              <MaterialIcons name="arrow-forward" size={18} color={item.color} />
            </View>
          </TouchableOpacity>
        ))}
        <AdNative style={s.nativeAd} always />
      </ScrollView>
      <AdBanner />
    </SafeAreaView>
  );
}

const styles = (colors) => StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  body: { padding: 12, gap: 10 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 18, padding: 12, overflow: 'hidden' },
  nativeAd: { marginTop: 8 },
  watermark: { position: 'absolute', right: 28, bottom: -22 },
  iconBox: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  textWrap: { flex: 1 },
  tag: { alignSelf: 'flex-start', fontSize: 10, fontWeight: '800', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 1, marginBottom: 4 },
  title: { fontSize: 15, fontWeight: '800', color: colors.onSurface, lineHeight: 21 },
  subtitle: { fontSize: 11.5, color: colors.onSurfaceVariant, lineHeight: 17, marginTop: 1 },
  arrow: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
});
