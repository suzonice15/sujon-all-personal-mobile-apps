import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useTheme } from 'react-native-paper';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useFocusEffect } from '@react-navigation/native';
import { getAllTransactions } from '../../api/homeApi';
import { getDeviceId } from '../../db/earnings';
import { apps_slug } from '../../config/url';
import { isOnline, toBn } from '../../utils/helper';
import AdBanner from '../../components/ads/AdBanner';
import useAdInterstitial from '../../components/ads/AdInterstitial';

const TEAL = '#0F766E';
const SUCCESS = '#15803D';
// the most the server sends
const SERVER_LIMIT = 200;

// one is chosen at a time, so "সব" always shows everything
const tabs = [
  { id: 'all', label: 'সব' },
  { id: 'today', label: 'আজকের' },
  { id: 'withdraw', label: 'উইথড্র' },
  { id: 'recharge', label: 'রিচার্জ' },
];

const statusConfig = {
  pending: { label: 'প্রক্রিয়াধীন', color: '#D97706' },
  approved: { label: 'সফল', color: SUCCESS },
  rejected: { label: 'ব্যর্থ', color: '#DC2626' },
};

// the same colours, lighter, so they can be read on the dark theme
const ON_DARK = {
  '#15803D': '#4ADE80', '#D97706': '#FBBF24', '#DC2626': '#F87171', '#2563EB': '#60A5FA',
  '#E2136E': '#F472B6', '#EA580C': '#FB923C', '#7C3AED': '#A78BFA', '#0F766E': '#2DD4BF',
};

const METHODS = {
  bkash: { label: 'বিকাশ', color: '#E2136E' },
  nagad: { label: 'নগদ', color: '#EA580C' },
  rocket: { label: 'রকেট', color: '#7C3AED' },
};

const SIMS = { grameenphone: 'গ্রামীণফোন', robl: 'রবি', banglalink: 'বাংলালিংক', teletalk: 'টেলিটক' };

const MONTHS = ['জানু', 'ফেব্রু', 'মার্চ', 'এপ্রি', 'মে', 'জুন', 'জুলা', 'আগ', 'সেপ্ট', 'অক্টো', 'নভে', 'ডিসে'];

// the server sends "2026-08-11T16:03:00.000000Z"; the phone's own date and time are shown
const toDate = (value) => {
  const date = new Date(String(value || '').replace(' ', 'T'));
  return isNaN(date.getTime()) ? null : date;
};

const isToday = (value) => toDate(value)?.toDateString() === new Date().toDateString();

const formatDateTime = (value) => {
  const date = toDate(value);
  if (!date) return '';
  const time = `${date.getHours() % 12 || 12}:${String(date.getMinutes()).padStart(2, '0')}`;
  return `${toBn(date.getDate())} ${MONTHS[date.getMonth()]} ${toBn(date.getFullYear())}, ${toBn(time)} ${date.getHours() >= 12 ? 'PM' : 'AM'}`;
};

// the server already hides the middle of a number; this keeps it hidden with an older server too
const maskAccount = (acc) => {
  if (!acc) return '';
  if (acc.length <= 4) return acc;
  const prefix = acc.slice(0, 3);
  const suffix = acc.slice(-4);
  const mid = '*'.repeat(Math.max(0, Math.min(acc.length - 7, 5)));
  return `${prefix}${mid}${suffix}`;
};

const describe = (item) => {
  if (item.type === 'recharge') {
    return { icon: 'sim-card', color: '#2563EB', label: `${SIMS[item.method] || item.method || 'মোবাইল'} রিচার্জ` };
  }
  const method = METHODS[item.method];
  const name = method?.label || item.method;
  return { icon: 'account-balance-wallet', color: method?.color || TEAL, label: name ? `${name} উইথড্র` : 'উইথড্র' };
};

const sumOf = (records, status) => records.reduce((sum, r) => sum + (r.status === status ? Number(r.amount) || 0 : 0), 0);

export default function AllTransactionHistoryScreen() {
  const { colors, dark } = useTheme();
  // teal reads well on white; on the dark theme a lighter one is needed
  const accent = dark ? '#2DD4BF' : TEAL;
  const tone = (color) => (dark ? ON_DARK[color] || color : color);
  const s = styles(colors, accent);
  const [allRecords, setAllRecords] = useState([]);
  const [capped, setCapped] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { showAd } = useAdInterstitial();

  useFocusEffect(useCallback(() => {
    fetchTransactions();
    showAd();
  }, []));

  const fetchTransactions = async () => {
    const online = await isOnline();
    if (!online) {
      setLoading(false);
      return;
    }
    try {
      const deviceId = await getDeviceId();
      const res = await getAllTransactions({ device_id: deviceId, slug: apps_slug });
      if (res?.success && res?.data) {
        setCapped(res.data.length >= SERVER_LIMIT);
        // coins spent on product orders are not withdrawals
        setAllRecords(res.data.filter((item) => item.type !== 'order'));
      }
    } catch (e) {
      console.log('Fetch transactions failed:', e.message);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchTransactions();
    setRefreshing(false);
  }, []);

  const matches = {
    all: () => true,
    today: (r) => isToday(r.created_at),
    withdraw: (r) => r.type === 'withdraw',
    recharge: (r) => r.type === 'recharge',
  };
  const filteredData = allRecords.filter(matches[activeTab]);

  const paid = sumOf(filteredData, 'approved');
  const paidCount = filteredData.filter((r) => r.status === 'approved').length;

  const renderItem = ({ item }) => {
    const found = statusConfig[item.status] || statusConfig.pending;
    const status = { ...found, color: tone(found.color) };
    const what = describe(item);
    const kind = { ...what, color: tone(what.color) };
    return (
      <View style={s.card}>
        <View style={[s.kindIcon, { backgroundColor: `${kind.color}1F` }]}>
          <MaterialIcons name={kind.icon} size={19} color={kind.color} />
        </View>
        <View style={s.middle}>
          <Text style={s.name} numberOfLines={1}>{item.name || item.user_name || 'অজানা'}</Text>
          <Text style={s.detail} numberOfLines={1}>
            <Text style={{ color: kind.color }}>{kind.label}</Text>  {maskAccount(item.account)}
          </Text>
          <Text style={s.small} numberOfLines={1}>{formatDateTime(item.created_at)}</Text>
          {!!item.transaction_id && <Text style={s.small} numberOfLines={1}>TrxID: {item.transaction_id}</Text>}
        </View>
        <View style={s.right}>
          <Text style={[s.amount, { color: status.color }]}>৳{toBn(item.amount)}</Text>
          <Text style={[s.badge, { color: status.color, backgroundColor: `${status.color}1A` }]}>{status.label}</Text>
        </View>
      </View>
    );
  };

  const header = (
    <>
      <View style={s.summary}>
        <MaterialIcons name="verified" size={84} color={`${accent}1F`} style={s.watermark} />
        <Text style={s.summaryLabel}>{activeTab === 'today' ? 'আজকের সফল পেমেন্ট' : 'সফল পেমেন্ট'}</Text>
        <Text style={s.summaryValue}>৳{toBn(paid)}</Text>
        <Text style={s.summaryNote}>
          {toBn(paidCount)}টি লেনদেন{capped ? ` · শেষ ${toBn(SERVER_LIMIT)}টির হিসাব` : ''}
        </Text>
        <View style={s.summaryRow}>
          {['pending', 'rejected'].map((key) => (
            <Text key={key} style={[s.chip, { color: tone(statusConfig[key].color), backgroundColor: `${tone(statusConfig[key].color)}1A` }]}>
              {statusConfig[key].label}: ৳{toBn(sumOf(filteredData, key))}
            </Text>
          ))}
        </View>
      </View>

      <View style={s.tabRow}>
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              style={[s.tab, active && s.tabActive]}
              onPress={() => setActiveTab(tab.id)}
              activeOpacity={0.7}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
            >
              <Text style={[s.tabLabel, active && s.tabLabelActive]} numberOfLines={1}>{tab.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </>
  );

  return (
    <SafeAreaView style={s.container}>
      <View style={s.fill}>
        <FlatList
          data={filteredData}
          keyExtractor={(item, index) => String(item?.id ?? index)}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={s.list}
          refreshing={refreshing}
          onRefresh={onRefresh}
          ListHeaderComponent={header}
          ListEmptyComponent={
            loading ? (
              <View style={s.empty}>
                <ActivityIndicator size="large" color={accent} />
                <Text style={s.emptyText}>লোড হচ্ছে...</Text>
              </View>
            ) : (
              <View style={s.empty}>
                <MaterialIcons name="receipt-long" size={36} color={accent} />
                <Text style={s.emptyText}>
                  {activeTab === 'today' ? 'আজ ' : ''}কোনো {activeTab === 'withdraw' ? 'উইথড্র' : activeTab === 'recharge' ? 'রিচার্জ' : 'লেনদেন'} নেই
                </Text>
              </View>
            )
          }
        />
        <AdBanner />
      </View>
    </SafeAreaView>
  );
}

const styles = (colors, accent) => {
  // the theme has no muted colour: the text colour, faded
  const muted = `${colors.onSurface}99`;
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    fill: { flex: 1 },
    list: { paddingHorizontal: 14, paddingTop: 12, paddingBottom: 20 },
    // light washes with coloured text, like the boxes on the home page
    summary: { backgroundColor: `${accent}14`, borderWidth: 1, borderColor: `${accent}33`, borderRadius: 18, paddingHorizontal: 16, paddingVertical: 12, overflow: 'hidden' },
    summaryLabel: { fontSize: 12, fontWeight: '700', color: accent },
    summaryValue: { fontSize: 28, fontWeight: '800', color: colors.onSurface },
    summaryNote: { fontSize: 11, color: muted },
    summaryRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
    chip: { fontSize: 12, fontWeight: '700', borderRadius: 9, overflow: 'hidden', paddingHorizontal: 9, paddingVertical: 3 },
    watermark: { position: 'absolute', right: 8, top: 8 },
    tabRow: { flexDirection: 'row', gap: 7, marginVertical: 10 },
    tab: { flex: 1, alignItems: 'center', paddingVertical: 7, borderRadius: 18, backgroundColor: colors.surface, borderWidth: 1, borderColor: 'transparent' },
    tabActive: { backgroundColor: `${accent}1F`, borderColor: `${accent}55` },
    tabLabel: { fontSize: 12, fontWeight: '700', color: muted },
    tabLabelActive: { color: accent },
    card: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.surface, borderRadius: 14, paddingHorizontal: 11, paddingVertical: 8, marginBottom: 7 },
    kindIcon: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
    middle: { flex: 1 },
    name: { fontSize: 14, fontWeight: '700', color: colors.onSurface },
    detail: { fontSize: 12, color: muted },
    small: { fontSize: 10.5, color: muted },
    right: { alignItems: 'flex-end', gap: 3 },
    amount: { fontSize: 18, fontWeight: '800' },
    badge: { fontSize: 10, fontWeight: '700', borderRadius: 6, overflow: 'hidden', paddingHorizontal: 7, paddingVertical: 1 },
    empty: { alignItems: 'center', paddingVertical: 40, gap: 8 },
    emptyText: { fontSize: 13, color: muted },
  });
};
