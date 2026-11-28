import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCart } from '../../context/CartContext';
import { ADMOB_ENABLED } from '../../config/url';
import AdBanner from '../../components/ads/AdBanner';
import AdNative from '../../components/ads/AdNative';
import useAdInterstitial from '../../components/ads/AdInterstitial';
import ProductImage from '../../components/product/ProductImage';
import { toBn } from '../competition/formatDate';

function CartItem({ item, onChange, onRemove }) {
  const atOne = item.qty <= 1;
  return (
    <View style={s.card}>
      <ProductImage uri={item.image} style={s.image} iconSize={28} />
      <View style={s.body}>
        <View style={s.titleRow}>
          <Text style={s.title} numberOfLines={2}>{item.title}</Text>
          <TouchableOpacity style={s.remove} onPress={onRemove} hitSlop={8} accessibilityLabel="কার্ট থেকে সরান">
            <MaterialIcons name="delete-outline" size={20} color="#EF4444" />
          </TouchableOpacity>
        </View>

        {/* a package's price is for the whole package, shown below */}
        {!item.fixedQty && <Text style={s.unitPrice}>প্রতিটি ৳{toBn(item.price)}</Text>}

        {(item.freeDeliveryLine || item.commission > 0) && (
          <View style={s.tags}>
            {item.freeDeliveryLine && (
              <View style={s.freeTag}>
                <MaterialIcons name="local-shipping" size={11} color="#fff" />
                <Text style={s.freeTagText}>ডেলিভারি ফ্রি</Text>
              </View>
            )}
            {item.commission > 0 && (
              <View style={s.commissionTag}>
                <Text style={s.commissionTagText}>কমিশন ৳{toBn(item.commission * item.qty)}</Text>
              </View>
            )}
          </View>
        )}

        <View style={s.footerRow}>
          {item.fixedQty ? (
            <View style={s.packChip}>
              <MaterialIcons name="inventory-2" size={13} color="#4F46E5" />
              <Text style={s.packText}>প্যাকেজ</Text>
            </View>
          ) : (
            <View style={s.stepper}>
              <TouchableOpacity style={s.stepBtn} onPress={() => onChange(-1)} disabled={atOne} accessibilityLabel="পরিমাণ কমান">
                <MaterialIcons name="remove" size={17} color={atOne ? '#C4C9D4' : '#4F46E5'} />
              </TouchableOpacity>
              <Text style={s.qty}>{toBn(item.qty)}</Text>
              <TouchableOpacity style={s.stepBtn} onPress={() => onChange(1)} accessibilityLabel="পরিমাণ বাড়ান">
                <MaterialIcons name="add" size={17} color="#4F46E5" />
              </TouchableOpacity>
            </View>
          )}
          <Text style={s.lineTotal}>৳{toBn(item.price * item.qty)}</Text>
        </View>
      </View>
    </View>
  );
}

export default function CartScreen({ navigation }) {
  const { items, count, updateQty, removeItem } = useCart();
  const insets = useSafeAreaInsets();
  const entryShown = useRef(false);

  const { showAd: showInterstitial, isLoaded } = useAdInterstitial();

  useEffect(() => {
    if (ADMOB_ENABLED && isLoaded && !entryShown.current) {
      entryShown.current = true;
      showInterstitial();
    }
  }, [isLoaded, showInterstitial]);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const commission = items.reduce((sum, item) => sum + (item.commission || 0) * item.qty, 0);
  // one product with free delivery makes the delivery of the whole order free, as at checkout
  const free = items.some((item) => item.freeDeliveryLine);

  if (!items.length) {
    return (
      <View style={[s.container, s.empty]}>
        <View style={s.emptyCircle}>
          <MaterialIcons name="shopping-cart" size={54} color="#4F46E5" />
        </View>
        <Text style={s.emptyTitle}>আপনার কার্ট খালি</Text>
        <Text style={s.emptySub}>পছন্দের পণ্য কার্টে রাখলে এখানে দেখতে পাবেন</Text>
        <TouchableOpacity style={s.shopBtn} onPress={() => navigation.popToTop()} activeOpacity={0.85}>
          <MaterialIcons name="storefront" size={19} color="#fff" />
          <Text style={s.shopBtnText}>কেনাকাটা করুন</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={s.container}>
      <FlatList
        data={items}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <CartItem item={item} onChange={(delta) => updateQty(item.id, delta)} onRemove={() => removeItem(item.id)} />
        )}
        contentContainerStyle={s.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={<Text style={s.heading}>কার্টে {toBn(count)}টি পণ্য</Text>}
        // the ads scroll with the list, away from the checkout button
        ListFooterComponent={
          <View style={s.ads}>
            <AdNative style={s.nativeAd} />
            <AdBanner />
          </View>
        }
      />

      <View style={[s.summary, { paddingBottom: insets.bottom + 10 }]}>
        <View style={s.summaryRow}>
          <Text style={s.summaryLabel}>পণ্যের দাম</Text>
          <Text style={s.summaryValue}>৳{toBn(subtotal)}</Text>
        </View>
        <View style={s.summaryRow}>
          <Text style={s.summaryLabel}>ডেলিভারি চার্জ</Text>
          <Text style={free ? s.summaryFree : s.summaryLater}>{free ? 'ফ্রি' : 'চেকআউটে যোগ হবে'}</Text>
        </View>
        {commission > 0 && (
          <View style={s.summaryRow}>
            <Text style={s.summaryLabel}>মোট কমিশন</Text>
            <Text style={s.summaryFree}>৳{toBn(commission)}</Text>
          </View>
        )}
        <TouchableOpacity style={s.checkoutBtn} onPress={() => navigation.navigate('Checkout')} activeOpacity={0.85}>
          <Text style={s.checkoutText}>চেকআউট • ৳{toBn(subtotal)}</Text>
          <MaterialIcons name="arrow-forward" size={20} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F8' },
  list: { padding: 14, paddingBottom: 6 },
  heading: { fontSize: 14, fontWeight: '700', color: '#4B5563', marginBottom: 10 },

  card: {
    flexDirection: 'row', backgroundColor: '#fff',
    borderRadius: 16, padding: 10, marginBottom: 10,
    borderWidth: 1, borderColor: '#EBEDF0',
  },
  image: { width: 92, height: 92, borderRadius: 12 },
  body: { flex: 1, marginLeft: 11 },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start' },
  title: { flex: 1, fontSize: 14, fontWeight: '700', color: '#111827', lineHeight: 19 },
  remove: { marginLeft: 6, width: 30, height: 30, borderRadius: 10, backgroundColor: '#FEF2F2', alignItems: 'center', justifyContent: 'center' },
  unitPrice: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 },
  freeTag: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#059669', borderRadius: 7, paddingHorizontal: 7, paddingVertical: 2 },
  freeTagText: { fontSize: 10, fontWeight: '800', color: '#fff' },
  commissionTag: { backgroundColor: '#E6F6F0', borderRadius: 7, paddingHorizontal: 7, paddingVertical: 2 },
  commissionTagText: { fontSize: 10, fontWeight: '800', color: '#047857' },
  footerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 9 },
  stepper: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#E0E3EA', borderRadius: 11 },
  stepBtn: { width: 34, height: 32, alignItems: 'center', justifyContent: 'center' },
  qty: { minWidth: 28, textAlign: 'center', fontSize: 15, fontWeight: '800', color: '#111827' },
  packChip: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#EEF2FF', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6 },
  packText: { fontSize: 12, fontWeight: '700', color: '#4F46E5' },
  lineTotal: { fontSize: 17, fontWeight: '800', color: '#4F46E5' },

  ads: { marginTop: 6, marginBottom: 14 },
  nativeAd: { marginBottom: 8 },

  summary: {
    backgroundColor: '#fff', paddingHorizontal: 16, paddingTop: 12,
    borderTopLeftRadius: 20, borderTopRightRadius: 20,
    borderWidth: 1, borderBottomWidth: 0, borderColor: '#E7E9EF',
  },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  summaryLabel: { fontSize: 13, color: '#6B7280' },
  summaryValue: { fontSize: 15, fontWeight: '800', color: '#111827' },
  summaryFree: { fontSize: 14, fontWeight: '800', color: '#047857' },
  summaryLater: { fontSize: 12, color: '#9CA3AF' },
  checkoutBtn: {
    height: 52, marginTop: 6, borderRadius: 14, backgroundColor: '#4F46E5',
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  checkoutText: { color: '#fff', fontSize: 16, fontWeight: '800' },

  empty: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 30 },
  emptyCircle: { width: 110, height: 110, borderRadius: 55, backgroundColor: '#EEF2FF', alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontSize: 19, fontWeight: '800', color: '#111827', marginTop: 18 },
  emptySub: { fontSize: 13, color: '#6B7280', textAlign: 'center', marginTop: 6 },
  shopBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 22, backgroundColor: '#4F46E5', borderRadius: 14, paddingHorizontal: 26, paddingVertical: 13 },
  shopBtnText: { color: '#fff', fontSize: 15, fontWeight: '800' },
});
