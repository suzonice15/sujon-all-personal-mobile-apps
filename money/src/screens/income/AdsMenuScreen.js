import React, { useCallback, useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from 'react-native-paper';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AdBanner from '../../components/ads/AdBanner';
import { getTodayCoins } from '../../db/coins';
import { getPendingCount } from '../../db/claims';
import { toBn } from '../../utils/helper';

const adItems = [
  {
    screen: 'Claim',
    title: 'অর্জিত কয়েন গ্রহণ করুন',
    subtitle: 'জমানো কয়েন আপনার একাউন্টে নিন',
    icon: 'card-giftcard',
    color: '#F59E0B',
  },
  {
    screen: 'AdEarn',
    title: 'বিজ্ঞাপন দেখে কয়েন সংগ্রহ করুন',
    subtitle: 'ভিডিও বিজ্ঞাপন দেখে কয়েন আয় করুন',
    icon: 'play-circle-outline',
    color: '#EF4444',
  },
  {
    screen: 'DailyCoin',
    title: 'দৈনিক কয়েন সংগ্রহ করুন',
    subtitle: 'প্রতিদিন বিনামূল্যে কয়েন নিন',
    icon: 'today',
    color: '#22C55E',
  },
  {
    screen: 'OtherApps',
    title: 'আমাদের অন্যান্য অ্যাপ ইনস্টল করুন',
    subtitle: 'আমাদের বাকি অ্যাপগুলো দেখুন',
    icon: 'apps',
    color: '#0EA5E9',
  },
];

export default function AdsMenuScreen({ navigation }) {
  const { colors } = useTheme();
  const s = styles(colors);
  const [today, setToday] = useState(0);
  const [pending, setPending] = useState(0);

  // read again on every visit, as claiming changes both
  useFocusEffect(useCallback(() => {
    let focused = true;
    Promise.all([getTodayCoins(), getPendingCount()])
      .then(([coins, waiting]) => {
        if (!focused) return;
        setToday(coins);
        setPending(waiting);
      })
      .catch((error) => console.log('Ads menu numbers failed:', error?.message));
    return () => { focused = false; };
  }, []));

  return (
    <SafeAreaView style={s.root}>
      <ScrollView style={s.body} contentContainerStyle={s.list} showsVerticalScrollIndicator={false}>
        <View style={s.banner}>
          <MaterialIcons name="monetization-on" size={92} color="#F59E0B26" style={s.watermark} />
          <Text style={s.bannerLabel}>আজকের কয়েন</Text>
          <Text style={s.bannerValue}>{toBn(today)}</Text>
          <Text style={s.bannerNote}>
            {pending > 0 ? `${toBn(pending)}টি পুরস্কার গ্রহণের অপেক্ষায় আছে` : 'নিচের যেকোনো উপায়ে কয়েন সংগ্রহ করুন'}
          </Text>
        </View>

        {adItems.map((item) => (
          <TouchableOpacity
            key={item.screen}
            style={[s.card, { backgroundColor: `${item.color}12`, borderColor: `${item.color}33` }]}
            onPress={() => navigation.navigate(item.screen)}
            activeOpacity={0.75}
          >
            <View style={[s.iconBox, { backgroundColor: `${item.color}22` }]}>
              <MaterialIcons name={item.icon} size={28} color={item.color} />
            </View>
            <View style={s.textWrap}>
              <Text style={s.title}>{item.title}</Text>
              <Text style={s.subtitle}>{item.subtitle}</Text>
            </View>
            {item.screen === 'Claim' && pending > 0 && (
              <Text style={[s.count, { backgroundColor: item.color }]}>{toBn(pending)}</Text>
            )}
            <View style={[s.arrow, { backgroundColor: `${item.color}22` }]}>
              <MaterialIcons name="chevron-right" size={20} color={item.color} />
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
      <AdBanner />
    </SafeAreaView>
  );
}

const styles = (colors) => StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  body: { flex: 1 },
  list: { padding: 14 },
  banner: {
    backgroundColor: '#F59E0B14',
    borderWidth: 1,
    borderColor: '#F59E0B33',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 12,
    overflow: 'hidden',
  },
  watermark: { position: 'absolute', right: 8, top: 4 },
  bannerLabel: { fontSize: 12, fontWeight: '700', color: '#D97706' },
  bannerValue: { fontSize: 30, fontWeight: '800', color: colors.onSurface },
  bannerNote: { fontSize: 12, color: colors.onSurface, opacity: 0.65 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 13,
    marginBottom: 10,
  },
  iconBox: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  textWrap: { flex: 1, gap: 3 },
  title: { fontSize: 14, fontWeight: '800', color: colors.onSurface },
  subtitle: { fontSize: 12, color: colors.onSurface, opacity: 0.6 },
  count: { minWidth: 22, textAlign: 'center', fontSize: 12, fontWeight: '800', color: '#fff', borderRadius: 11, overflow: 'hidden', paddingHorizontal: 6, paddingVertical: 2 },
  arrow: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
});
