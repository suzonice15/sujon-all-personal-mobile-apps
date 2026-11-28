import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, ActivityIndicator, RefreshControl } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useTheme } from 'react-native-paper';
import AdBanner from '../../components/ads/AdBanner';
import useMyOrders from '../../hooks/useMyOrders';
import { orderStates, stateOf } from '../../utils/orderStatus';
import { formatDate, toBn } from '../competition/formatDate';

const statusFlow = ['processing', 'courier', 'delivered'];

function InfoRow({ s, icon, label, value }) {
  return (
    <View style={s.detailRow}>
      <MaterialIcons name={icon} size={14} color="#6B7280" />
      <Text style={s.detailLabel}>{label}</Text>
      <Text style={s.detailValue}>{value}</Text>
    </View>
  );
}

function MoneyRow({ s, label, value, bold }) {
  return (
    <View style={s.moneyRow}>
      <Text style={[s.moneyLabel, bold && s.moneyLabelBold]}>{label}</Text>
      <Text style={bold ? s.detailValueBold : s.moneyValue}>{value}</Text>
    </View>
  );
}

export default function OrderDetailScreen({ route }) {
  const invoiceId = route.params?.invoiceId;
  const { colors } = useTheme();
  const s = styles(colors);
  const { orders, stale, refreshing, refresh } = useMyOrders();
  const order = orders?.find((o) => o.invoice_id === invoiceId);

  if (!order) {
    return (
      <SafeAreaView style={s.container}>
        {orders === null ? <ActivityIndicator style={s.loading} color={colors.primary} /> : <Text style={s.missing}>অর্ডারটি পাওয়া যায়নি</Text>}
      </SafeAreaView>
    );
  }

  const st = stateOf(order);
  const productTotal = order.items.reduce((sum, item) => sum + item.total, 0);
  const used = order.coin_used > 0 ? `${toBn(order.coin_used)} কয়েন` : order.point_used > 0 ? `${toBn(order.point_used)} পয়েন্ট` : '';

  return (
    <SafeAreaView style={s.container}>
      <View style={s.fill}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={s.content}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.primary]} />}
        >
          {stale && <Text style={s.stale}>নতুন অবস্থা আনা যায়নি, আগের তথ্য দেখানো হচ্ছে</Text>}
          <View style={s.headerCard}>
            <View style={s.headerTop}>
              <Text style={s.orderId}>#{order.invoice_id}</Text>
              <View style={[s.badge, { backgroundColor: st.bg }]}>
                <MaterialIcons name={st.icon} size={14} color={st.color} />
                <Text style={[s.badgeText, { color: st.color }]}>{st.label}</Text>
              </View>
            </View>
            <Text style={s.orderDate}>{formatDate(order.created_at)}</Text>
          </View>

          {/* a returned or cancelled order is not on its way, so it has no tracker */}
          {statusFlow.includes(order.state) && (
            <View style={s.tracker}>
              <Text style={s.sectionTitle}>স্ট্যাটাস ট্র্যাকার</Text>
              <View style={s.trackerRow}>
                {statusFlow.map((key, i) => {
                  const step = orderStates[key];
                  const done = statusFlow.indexOf(order.state) >= i;
                  const isLast = i === statusFlow.length - 1;
                  return (
                    <View key={key} style={s.stepWrap}>
                      <View style={[s.stepDot, { backgroundColor: done ? step.color : '#E5E7EB' }]}>
                        {done && <MaterialIcons name="check" size={10} color="#fff" />}
                      </View>
                      {!isLast && <View style={[s.stepLine, { backgroundColor: done ? step.color : '#E5E7EB' }]} />}
                      <Text style={[s.stepLabel, done && { color: step.color }]}>{step.label}</Text>
                    </View>
                  );
                })}
              </View>
            </View>
          )}

          <View style={s.detailCard}>
            <Text style={s.sectionTitle}>গ্রাহকের তথ্য</Text>
            <InfoRow s={s} icon="person" label="নাম" value={order.name} />
            <View style={s.detailDivider} />
            <InfoRow s={s} icon="phone" label="ফোন" value={order.phone} />
            <View style={s.detailDivider} />
            <InfoRow s={s} icon="location-on" label="ঠিকানা" value={order.address} />
            {!!order.note && (
              <>
                <View style={s.detailDivider} />
                <InfoRow s={s} icon="edit-note" label="নোট" value={order.note} />
              </>
            )}
          </View>

          <View style={s.detailCard}>
            <Text style={s.sectionTitle}>অর্ডার বিবরণ</Text>
            {order.items.map((item, i) => (
              <View key={`${i}-${item.name}`} style={s.itemRow}>
                <Text style={s.itemName}>{item.name} × {toBn(item.qty)}</Text>
                <Text style={s.moneyValue}>৳{toBn(item.total)}</Text>
              </View>
            ))}
            <View style={s.detailDivider} />
            <MoneyRow s={s} label="পণ্যের দাম" value={`৳${toBn(productTotal)}`} />
            <MoneyRow s={s} label="ডেলিভারি চার্জ" value={order.delivery_charge > 0 ? `৳${toBn(order.delivery_charge)}` : 'ফ্রি'} />
            {order.discount > 0 && <MoneyRow s={s} label={used ? `ছাড় (${used})` : 'ছাড়'} value={`−৳${toBn(order.discount)}`} />}
            {order.advance > 0 && <MoneyRow s={s} label="অগ্রিম দেওয়া" value={`−৳${toBn(order.advance)}`} />}
            <View style={s.detailDivider} />
            <MoneyRow s={s} bold label="ক্যাশে দিতে হবে" value={`৳${toBn(order.cash_amount)}`} />
          </View>
        </ScrollView>
        <AdBanner />
      </View>
    </SafeAreaView>
  );
}

const styles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  headerCard: {
    backgroundColor: '#fff', borderRadius: 14, padding: 16, marginBottom: 12,
    elevation: 0, shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 3,
  },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  orderId: { fontSize: 16, fontWeight: '700', color: '#1F2937' },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText: { fontSize: 11, fontWeight: '600' },
  orderDate: { fontSize: 12, color: '#9CA3AF' },
  tracker: {
    backgroundColor: '#fff', borderRadius: 14, padding: 16, marginBottom: 12,
    elevation: 0, shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 3,
  },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: '#1F2937', marginBottom: 14 },
  trackerRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  stepWrap: { alignItems: 'center', flex: 1, position: 'relative' },
  stepDot: {
    width: 20, height: 20, borderRadius: 10,
    justifyContent: 'center', alignItems: 'center', marginBottom: 6,
  },
  stepLine: { position: 'absolute', top: 10, left: '60%', right: '-40%', height: 2 },
  stepLabel: { fontSize: 9, color: '#9CA3AF', textAlign: 'center', fontWeight: '500' },
  detailCard: {
    backgroundColor: '#fff', borderRadius: 14, padding: 16, marginBottom: 12,
    elevation: 0, shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 3,
  },
  detailRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6, gap: 6 },
  detailLabel: { fontSize: 12, color: '#6B7280', width: 50 },
  detailValue: { fontSize: 12, color: '#1F2937', fontWeight: '500', flex: 1, textAlign: 'right' },
  detailValueBold: { fontSize: 14, fontWeight: 'bold', color: colors.primary },
  detailDivider: { height: 0.5, backgroundColor: '#F0F0F0' },
  fill: { flex: 1 },
  content: { padding: 16, flexGrow: 1 },
  loading: { marginTop: 40 },
  missing: { textAlign: 'center', marginTop: 40, fontSize: 13, color: '#9CA3AF' },
  stale: { fontSize: 12, color: '#92400E', backgroundColor: '#FEF3C7', borderRadius: 10, padding: 10, marginBottom: 12 },
  itemRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 5 },
  itemName: { flex: 1, fontSize: 12, color: '#1F2937' },
  moneyRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 5, gap: 10 },
  moneyLabel: { fontSize: 12, color: '#6B7280', flexShrink: 1 },
  moneyLabelBold: { color: '#1F2937', fontWeight: '700' },
  moneyValue: { fontSize: 12, color: '#1F2937', fontWeight: '500' },
});
