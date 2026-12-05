import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, Share } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import Clipboard from '@react-native-clipboard/clipboard';
import { useTheme as usePaperTheme } from 'react-native-paper';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import NotificationBell from '../../components/NotificationBell';
import { useTheme } from '../../context/ThemeContext';
import { getReferralCache } from '../../db/referral';
import { refreshReferralInfo } from '../../db/referralSync';
import { readMyReferralCode } from '../../utils/myReferral';
import { apps_title, published_app_slug } from '../../config/url';
import { toBn } from '../../utils/helper';
import AdBanner from '../../components/ads/AdBanner';
import AdNative from '../../components/ads/AdNative';

export default function ReferralScreen({ navigation }) {
  const { colors } = usePaperTheme();
  const { isDark, toggleTheme } = useTheme();
  const insets = useSafeAreaInsets();
  // one colour for the whole page, lighter on the dark theme so it can be read
  const accent = isDark ? '#2DD4BF' : '#0F766E';
  const s = styles(colors, accent);
  const [copied, setCopied] = useState(false);
  const [refCode, setRefCode] = useState('-----');
  const [stats, setStats] = useState({
    total_referrals: 0, month_referrals: 0,
    today_earned: 0, month_earned: 0, total_earned: 0,
    month_point_earned: 0,
    active_users: 0, inactive_users: 0,
  });
  const [referredBy, setReferredBy] = useState(null);
  const [loading, setLoading] = useState(true);

  const menus = [
    { screen: 'ReferralHistory', title: 'রেফারেল ইতিহাস', icon: 'history' },
    { screen: 'TopReferrers', title: 'শীর্ষ রেফারার', icon: 'group-add' },
    { screen: 'TopEarners', title: 'শীর্ষ আয়কারী', icon: 'emoji-events' },
  ];

  // what is saved is shown at once, then the server is asked again
  const loadReferralData = useCallback(async () => {
    const show = async () => {
      const cached = await getReferralCache('referral_info');
      if (cached?.stats) setStats(cached.stats);
      setReferredBy(cached?.referred_by || null);
      setRefCode((await readMyReferralCode()) || '-----');
    };
    try {
      await show();
      setLoading(false);
      await refreshReferralInfo();
      await show();
    } catch (error) {
      console.log('Referral load failed:', error?.message);
    }
    setLoading(false);
  }, []);
  useFocusEffect(useCallback(() => { loadReferralData(); }, [loadReferralData]));

  const hasCode = refCode !== '-----';

  const handleCopy = () => {
    if (!hasCode) return;
    Clipboard.setString(refCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `${apps_title}
অ্যাপটি ডাউনলোড করুন:
https://play.google.com/store/apps/details?id=${published_app_slug}${
          refCode && refCode !== '-----'
            ? `\n\nরেফারেল কোড: ${refCode}`
            : ""
        }`,
      });
    } catch (e) {}
  };

  const go = (screen) => navigation.navigate(screen);

  // what was earned from referrals, under the total
  const earnings = [
    { value: stats.today_earned, label: 'আজ (কয়েন)' },
    { value: stats.month_earned, label: 'এই মাসে (কয়েন)' },
    { value: stats.month_point_earned, label: 'এই মাসে (পয়েন্ট)' },
  ];
  const people = [
    { value: stats.total_referrals, label: 'মোট' },
    { value: stats.month_referrals, label: 'এই মাসে' },
    { value: stats.active_users, label: 'সক্রিয়' },
    { value: stats.inactive_users, label: 'নিষ্ক্রিয়' },
  ];

  // numbers side by side with a thin line between them
  const columns = (list) => (
    <View style={s.columns}>
      {list.map((item, i) => (
        <View key={item.label} style={[s.column, i > 0 && s.divided]}>
          <Text style={s.columnValue} numberOfLines={1} adjustsFontSizeToFit>{toBn(item.value)}</Text>
          <Text style={s.columnLabel} numberOfLines={1} adjustsFontSizeToFit>{item.label}</Text>
        </View>
      ))}
    </View>
  );

  return (
    <SafeAreaView style={s.container}>
      <View style={[s.header, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
          <MaterialIcons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={s.headerTitle}>রেফারেল</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <NotificationBell color="#fff" />
          <TouchableOpacity onPress={() => toggleTheme(!isDark)} style={{ marginLeft: 4 }}>
            <MaterialIcons name={isDark ? 'light-mode' : 'dark-mode'} size={22} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}>
          <View style={s.hero}>
            <Text style={s.heroLabel}>রেফারেল থেকে মোট আয়</Text>
            <Text style={s.heroValue}>{toBn(stats.total_earned)} <Text style={s.heroUnit}>কয়েন</Text></Text>
            <View style={s.heroStrip}>{columns(earnings)}</View>
          </View>

          <View style={s.card}>
            <Text style={s.cardTitle}>আপনার রেফারেল কোড</Text>
            <TouchableOpacity style={s.codeBox} onPress={handleCopy} activeOpacity={0.7}>
              <Text style={s.codeText}>{loading ? '-----' : refCode}</Text>
              <View style={s.copyChip}>
                <MaterialIcons name={copied ? 'check' : 'content-copy'} size={14} color={accent} />
                <Text style={s.copyText}>{copied ? 'কপি হয়েছে' : 'কপি'}</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity style={s.shareBtn} onPress={handleShare} activeOpacity={0.7}>
              <MaterialIcons name="share" size={17} color={accent} />
              <Text style={s.shareText}>বন্ধুদের সাথে শেয়ার করুন</Text>
            </TouchableOpacity>
            {!loading && !hasCode && (
              <Text style={s.noCode}>রেফারেল কোড পেতে লগইন বা নিবন্ধন করুন, আর ইন্টারনেট চালু রাখুন।</Text>
            )}
          </View>

          <View style={s.card}>
            <Text style={s.cardTitle}>আপনার রেফারেল</Text>
            {columns(people)}
            {referredBy && (
              <View style={s.referrer}>
                <MaterialIcons name="person" size={15} color={accent} />
                <Text style={s.referrerLabel}>আপনাকে রেফার করেছেন</Text>
                <Text style={s.referrerName} numberOfLines={1}>{referredBy.name}</Text>
              </View>
            )}
          </View>

          <View style={s.buttons}>
            {menus.map((m) => (
              <TouchableOpacity key={m.screen} style={s.button} onPress={() => go(m.screen)} activeOpacity={0.7} accessibilityRole="button">
                <MaterialIcons name={m.icon} size={22} color={accent} />
                <Text style={s.buttonText} numberOfLines={1} adjustsFontSizeToFit>{m.title}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <AdNative style={s.nativeAd} />
        </ScrollView>
        <AdBanner />
      </View>
    </SafeAreaView>
  );
}

const styles = (colors, accent) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: colors.headerBackground || colors.primary, paddingHorizontal: 12, paddingVertical: 12 },
  backBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 17, fontWeight: 'bold', color: colors.headerColor || '#fff' },
  hero: { marginHorizontal: 10, marginTop: 10, borderRadius: 18, padding: 10, alignItems: 'center', backgroundColor: `${accent}1A` },
  heroLabel: { fontSize: 12, fontWeight: '600', color: colors.onSurface, opacity: 0.7 },
  heroValue: { fontSize: 28, fontWeight: 'bold', color: accent },
  heroUnit: { fontSize: 13, fontWeight: '600' },
  heroStrip: { alignSelf: 'stretch', backgroundColor: colors.surface, borderRadius: 12, paddingVertical: 8, marginTop: 6 },
  columns: { flexDirection: 'row' },
  column: { flex: 1, alignItems: 'center', paddingHorizontal: 4 },
  divided: { borderLeftWidth: 1, borderLeftColor: `${accent}26` },
  columnValue: { fontSize: 17, fontWeight: 'bold', color: colors.onSurface },
  columnLabel: { fontSize: 11, color: colors.onSurface, opacity: 0.6 },
  card: { backgroundColor: colors.surface, marginHorizontal: 10, marginTop: 10, borderRadius: 16, padding: 12 },
  cardTitle: { fontSize: 13, fontWeight: '700', color: colors.onSurface, marginBottom: 8 },
  codeBox: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: 12, backgroundColor: `${accent}12`, paddingLeft: 16, paddingRight: 8, paddingVertical: 6 },
  codeText: { fontSize: 22, fontWeight: 'bold', color: accent, letterSpacing: 3 },
  copyChip: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 9, backgroundColor: `${accent}1F`, paddingHorizontal: 12, paddingVertical: 6 },
  copyText: { fontSize: 12, fontWeight: '700', color: accent },
  shareBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: 12, backgroundColor: `${accent}1F`, paddingVertical: 9, marginTop: 8 },
  shareText: { fontSize: 13, fontWeight: '700', color: accent },
  noCode: { fontSize: 12, color: '#B45309', textAlign: 'center', marginTop: 8 },
  referrer: { flexDirection: 'row', alignItems: 'center', gap: 6, borderTopWidth: 1, borderTopColor: `${accent}26`, marginTop: 10, paddingTop: 8 },
  referrerLabel: { fontSize: 12, color: colors.onSurface, opacity: 0.6 },
  referrerName: { flex: 1, fontSize: 12, fontWeight: '700', color: accent },
  nativeAd: { width: 'auto', marginHorizontal: 10, marginTop: 10 },
  buttons: { flexDirection: 'row', gap: 8, marginHorizontal: 10, marginTop: 10 },
  button: { flex: 1, alignItems: 'center', gap: 4, borderRadius: 14, backgroundColor: `${accent}1F`, paddingVertical: 10, paddingHorizontal: 4 },
  buttonText: { fontSize: 12, fontWeight: '700', color: accent },
});
