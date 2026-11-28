import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useTheme } from 'react-native-paper';
import AdBanner from '../../components/ads/AdBanner';
import useMyOrders from '../../hooks/useMyOrders';
import { stateOf } from '../../utils/orderStatus';
import { formatDate, toBn } from '../competition/formatDate';

const tabs = [
  { key: 'all', label: 'সব', icon: 'list' },
  { key: 'processing', label: 'প্রক্রিয়াধীন', icon: 'sync' },
  { key: 'courier', label: 'কুরিয়ারে', icon: 'local-shipping' },
  { key: 'delivered', label: 'ডেলিভারি', icon: 'check-circle' },
  { key: 'returned', label: 'রিটার্ন', icon: 'assignment-return' },
  { key: 'cancelled', label: 'বাতিল', icon: 'cancel' },
];

export default function OrderHistoryScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState('all');
  const { colors } = useTheme();
  const s = styles(colors);
  const { orders, stale, refreshing, refresh } = useMyOrders();
  const all = orders || [];

  const counts = tabs.reduce((acc, t) => {
    acc[t.key] = t.key === 'all' ? all.length : all.filter((o) => o.state === t.key).length;
    return acc;
  }, {});

  const filteredOrders = activeTab === 'all' ? all : all.filter((o) => o.state === activeTab);

  return (
    <SafeAreaView style={s.container}>
      <View style={{ flex: 1 }}>
        <View style={s.tabRow}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 12, gap: 6 }}>
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            const cnt = counts[tab.key];
            return (
              <TouchableOpacity
                key={tab.key}
                style={[s.tab, isActive && s.tabActive]}
                onPress={() => setActiveTab(tab.key)}
              >
                <MaterialIcons name={tab.icon} size={16} color={isActive ? '#fff' : '#6B7280'} />
                <Text style={[s.tabLabel, isActive && s.tabLabelActive]}>{tab.label}</Text>
                <View style={[s.tabCount, isActive && s.tabCountActive]}>
                  <Text style={[s.tabCountText, isActive && s.tabCountTextActive]}>{toBn(cnt)}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {stale && all.length > 0 && <Text style={s.stale}>নতুন অবস্থা আনা যায়নি, আগের তথ্য দেখানো হচ্ছে। নিচে টেনে আবার চেষ্টা করুন।</Text>}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={['#EF4444']} />}
      >
        {orders === null ? (
          <ActivityIndicator style={s.loading} color="#EF4444" />
        ) : filteredOrders.length === 0 ? (
          <View style={s.emptyBox}>
            <MaterialIcons name="inventory-2" size={40} color="#DDD" />
            <Text style={s.emptyText}>কোনো অর্ডার নেই</Text>
          </View>
        ) : (
          filteredOrders.map((order) => {
            const st = stateOf(order);
            return (
              <TouchableOpacity key={order.invoice_id} style={s.card} onPress={() => navigation.navigate('OrderDetail', { invoiceId: order.invoice_id })} activeOpacity={0.7}>
                <View style={s.left}>
                  <View style={[s.dotIndicator, { backgroundColor: st.color }]} />
                </View>
                <View style={s.body}>
                  <View style={s.row1}>
                    <Text style={s.id}>#{order.invoice_id}</Text>
                    <View style={[s.pill, { backgroundColor: st.bg }]}>
                      <Text style={[s.pillText, { color: st.color }]}>{st.label}</Text>
                    </View>
                  </View>
                  <View style={s.row2}>
                    <MaterialIcons name="calendar-today" size={9} color="#9CA3AF" />
                    <Text style={s.date}>{formatDate(order.created_at)}</Text>
                    <Text style={s.dotSep}>·</Text>
                    <Text style={s.items} numberOfLines={1}>{order.items.map((item) => item.name).join(', ')}</Text>
                  </View>
                  <View style={s.row3}>
                    <Text style={s.totalLabel}>ক্যাশ</Text>
                    <Text style={s.total}>৳{toBn(order.cash_amount)}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
        )}
        </ScrollView>
        <AdBanner />
      </View>
    </SafeAreaView>
  );
}

const styles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  tabRow: {
    backgroundColor: '#fff', paddingVertical: 6,
    borderBottomWidth: 0.5, borderBottomColor: '#E5E7EB',
  },
  tab: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    paddingHorizontal: 12, paddingVertical: 7, borderRadius: 14,
    backgroundColor: '#F3F4F6',
  },
  tabActive: { backgroundColor: '#EF4444' },
  tabLabel: { fontSize: 13, fontWeight: '600', color: '#6B7280' },
  tabLabelActive: { color: '#fff' },
  tabCount: {
    minWidth: 15, height: 15, borderRadius: 8,
    backgroundColor: '#E5E7EB', justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: 3,
  },
  tabCountActive: { backgroundColor: 'rgba(255,255,255,0.25)' },
  tabCountText: { fontSize: 11, fontWeight: '700', color: '#6B7280' },
  tabCountTextActive: { color: '#fff' },
  card: {
    flexDirection: 'row', backgroundColor: '#fff',
    borderRadius: 12, marginBottom: 8,
    elevation: 0, shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 3,
    overflow: 'hidden',
  },
  left: { width: 4 },
  dotIndicator: { flex: 1 },
  body: { flex: 1, padding: 10 },
  row1: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  id: { fontSize: 14, fontWeight: '700', color: '#1F2937' },
  pill: { borderRadius: 8, paddingHorizontal: 7, paddingVertical: 2 },
  pillText: { fontSize: 12, fontWeight: '600' },
  row2: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 4 },
  date: { fontSize: 12, color: '#9CA3AF' },
  dotSep: { fontSize: 12, color: '#D1D5DB' },
  items: { fontSize: 13, color: '#6B7280', flex: 1 },
  row3: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  totalLabel: { fontSize: 12, color: '#9CA3AF' },
  total: { fontSize: 15, fontWeight: 'bold', color: colors.primary },
  emptyBox: { alignItems: 'center', paddingVertical: 40 },
  emptyText: { fontSize: 13, color: '#9CA3AF', marginTop: 6 },
  list: { padding: 12, flexGrow: 1 },
  loading: { marginTop: 40 },
  stale: { fontSize: 12, color: '#92400E', backgroundColor: '#FEF3C7', paddingHorizontal: 12, paddingVertical: 6 },
});
