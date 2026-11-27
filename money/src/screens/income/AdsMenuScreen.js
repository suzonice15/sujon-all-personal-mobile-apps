import React from 'react';
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from 'react-native-paper';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AdBanner from '../../components/ads/AdBanner';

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
];

export default function AdsMenuScreen({ navigation }) {
  const { colors } = useTheme();
  const s = styles(colors);

  return (
    <SafeAreaView style={s.root}>
      <View style={s.body}>
        <View style={s.card}>
          {adItems.map((item, index) => (
            <TouchableOpacity
              key={item.screen}
              style={[
                s.row,
                index < adItems.length - 1 && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.outlineVariant },
              ]}
              onPress={() => navigation.navigate(item.screen)}
              activeOpacity={0.75}
            >
              <View style={[s.iconBox, { backgroundColor: `${item.color}18` }]}>
                <MaterialIcons name={item.icon} size={24} color={item.color} />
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
  card: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    margin: 16,
    paddingHorizontal: 14,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  textWrap: { flex: 1 },
  title: { fontSize: 14, fontWeight: '700', marginBottom: 3 },
  subtitle: { fontSize: 12, opacity: 0.5 },
});
