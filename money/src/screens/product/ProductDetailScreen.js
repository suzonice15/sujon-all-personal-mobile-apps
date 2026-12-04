import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, Dimensions, Platform, ToastAndroid, ActivityIndicator, Share, Alert } from 'react-native';
import { useTheme } from 'react-native-paper';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import RenderHtml from 'react-native-render-html';
import ProductCard from '../../components/product/ProductCard';
import ProductImageCarousel from '../../components/product/ProductImageCarousel';
import { readProducts, getProductDescription } from '../../api/productApi';
import { toBn } from '../competition/formatDate';
import { buildLine, getGroups, pickOptions } from '../../utils/cartLine';
import { useCart } from '../../context/CartContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AdBanner from '../../components/ads/AdBanner';
import { readMyReferralCode } from '../../utils/myReferral';
import { affiliateLink, shareMessage } from '../../utils/shareProduct';

const { width } = Dimensions.get('window');

export default function ProductDetailScreen({ route, navigation }) {
  const { product } = route.params;
  const { colors } = useTheme();
  const s = styles(colors);
  const { addItem, setItem, count } = useCart();
  const insets = useSafeAreaInsets();
  const [qty, setQty] = useState(1);
  const [selectedImg, setSelectedImg] = useState(0);
  const [chosen, setChosen] = useState({});
  const [description, setDescription] = useState(null);
  const [related, setRelated] = useState([]);

  const groups = useMemo(() => getGroups(product), [product]);
  const picked = pickOptions(groups, chosen);
  const cartProduct = buildLine(product, picked);
  const pack = picked.find((p) => p.key === 'pack')?.option;
  const priceNum = cartProduct.price;

  // all photos of the product, followed by those of its options
  const images = [...new Set([product.image, ...product.images, ...(product.variants || []).map((v) => v.image)].filter(Boolean))];

  useEffect(() => {
    let active = true;
    setDescription(null);
    getProductDescription(product.sku)
      // the HTML renderer drops <font> together with its text, so those become <span>
      .then((html) => { if (active) setDescription(html.replace(/<(\/?)font\b/gi, '<$1span')); })
      .catch(() => { if (active) setDescription(''); });
    readProducts('all')
      .then((all) => {
        const mine = new Set((product.categories || []).map((c) => c.id));
        if (active) setRelated(all.filter((p) => p.sku !== product.sku && p.categories.some((c) => mine.has(c.id))).slice(0, 6));
      })
      .catch(() => {});
    return () => { active = false; };
  }, [product]);

  // a package is always one
  const amount = pack ? 1 : qty;
  const freeDelivery = cartProduct.freeDeliveryLine;

  const share = (code) => {
    Share.share({ message: shareMessage(product.title, toBn(priceNum), affiliateLink(product.url, code)) })
      .catch((error) => console.log('Share failed:', error?.message));
  };

  // the link carries the user's referral id; without one the sale cannot be counted as theirs
  const handleShare = async () => {
    const code = await readMyReferralCode().catch(() => '');
    if (code) {
      share(code);
      return;
    }
    Alert.alert('রেফারেল আইডি নেই', 'লগইন করলে আপনার আইডিসহ লিংক শেয়ার হবে, তখন বিক্রি আপনার নামে ধরা যাবে।', [
      { text: 'আইডি ছাড়াই শেয়ার', onPress: () => share('') },
      { text: 'লগইন', onPress: () => navigation.navigate('Profile') },
    ], { cancelable: true });
  };

  const handleAddToCart = () => {
    addItem(cartProduct, amount);
    if (Platform.OS === 'android') ToastAndroid.show('কার্টে যোগ করা হয়েছে!', ToastAndroid.SHORT);
  };

  // puts this product in the cart and goes to checkout with everything in it
  const handleBuy = () => {
    setItem(cartProduct, amount);
    navigation.navigate('Checkout');
  };

  return (
    <SafeAreaView style={s.container}>
      <View style={{ flex: 1 }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }}>
        <ProductImageCarousel images={images} index={selectedImg} onChange={setSelectedImg} />

        <View style={s.body}>
          <Text style={s.title}>{product.title}</Text>
          <View style={s.codeRow}>
            {/* selectable, so a customer can copy it when asking about the product */}
            <Text style={s.code} selectable>প্রোডাক্ট কোড: <Text style={s.codeValue}>{product.sku}</Text></Text>
            {!!product.url && (
              <TouchableOpacity style={s.shareBtn} onPress={handleShare} activeOpacity={0.75} accessibilityLabel="প্রোডাক্ট শেয়ার করুন">
                <MaterialIcons name="share" size={16} color="#4F46E5" />
                <Text style={s.shareText}>শেয়ার</Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={s.priceSection}>
            <View style={s.priceMain}>
              <Text style={s.priceLabel}>মূল্য</Text>
              <Text style={s.priceValue}>৳{toBn(priceNum)}</Text>
              {priceNum === product.price && product.discount > 0 && (
                <>
                  <Text style={s.oldPrice}>৳{toBn(product.regularPrice)}</Text>
                  <View style={s.discountBadge}>
                    <Text style={s.discountText}>-{toBn(product.discount)}%</Text>
                  </View>
                </>
              )}
            </View>
            {freeDelivery && (
              <View style={s.freeBadge}>
                <MaterialIcons name="local-shipping" size={16} color="#fff" />
                <Text style={s.freeBadgeText}>ডেলিভারি ফ্রি</Text>
              </View>
            )}
            {product.commission > 0 && (
              <View style={s.commissionRow}>
                <MaterialIcons name="card-giftcard" size={16} color="#059669" />
                <Text style={s.commissionText}>কমিশন ৳{toBn(product.commission)}</Text>
              </View>
            )}
          </View>

          {groups.map((group) => (
            <View key={group.key} style={s.variantGroup}>
              <Text style={s.qtyLabel}>{group.label}</Text>
              <View style={s.variantRow}>
                {group.options.map((v) => {
                  const active = picked.find((p) => p.key === group.key).option.id === v.id;
                  return (
                    <TouchableOpacity
                      key={v.id}
                      style={[s.variantChip, active && s.variantChipActive]}
                      onPress={() => {
                        setChosen((old) => ({ ...old, [group.key]: v.id }));
                        const photo = images.indexOf(v.image);
                        if (photo >= 0) setSelectedImg(photo);
                      }}
                      activeOpacity={0.8}
                    >
                      <Text style={[s.variantText, active && s.variantTextActive]}>
                        {v.name || v.title}
                        {group.key === 'pack' ? ` — ৳${toBn(v.price)}` : ''}
                      </Text>
                      {v.free_delivery && <Text style={s.variantFree}>ডেলিভারি ফ্রি</Text>}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          ))}

          {!pack && (
            <View style={s.qtySection}>
              <Text style={s.qtyLabel}>পরিমাণ</Text>
              <View style={s.qtyControls}>
                <TouchableOpacity style={s.qtyBtn} onPress={() => setQty(Math.max(1, qty - 1))}>
                  <MaterialIcons name="remove" size={18} color="#1F2937" />
                </TouchableOpacity>
                <Text style={s.qtyText}>{toBn(qty)}</Text>
                <TouchableOpacity style={s.qtyBtn} onPress={() => setQty(qty + 1)}>
                  <MaterialIcons name="add" size={18} color="#1F2937" />
                </TouchableOpacity>
              </View>
            </View>
          )}

          <View style={s.divider} />

          <View>
            <Text style={s.sectionTitle}>প্রোডাক্ট বিবরণ</Text>
            {description === null ? (
              <ActivityIndicator color="#4F46E5" />
            ) : description ? (
              <RenderHtml contentWidth={width - 32} source={{ html: description }} baseStyle={s.infoText} ignoredDomTags={['svg', 'iframe', 'video']} />
            ) : (
              <Text style={s.infoText}>বিবরণ পাওয়া যায়নি।</Text>
            )}
          </View>

          <AdBanner style={s.ad} />

          {related.length > 0 && (
            <>
              <View style={s.divider} />
              <View>
                <Text style={s.sectionTitle}>সম্পর্কিত প্রোডাক্ট</Text>
                <View style={s.relatedGrid}>
                  {related.map((item) => (
                    <ProductCard key={item.id} product={item} onPress={() => navigation.push('ProductDetail', { product: item })} />
                  ))}
                </View>
              </View>
            </>
          )}
        </View>
      </ScrollView>
      </View>

      <View style={[s.bottomBar, { paddingBottom: insets.bottom + 10 }]}>
        <View style={s.totalRow}>
          <Text style={s.totalLabel}>
            মোট <Text style={s.totalPrice}>৳{toBn(priceNum * amount)}</Text>
          </Text>
          {freeDelivery && <Text style={s.totalFree}>ডেলিভারি ফ্রি</Text>}
        </View>
        <View style={s.buttonRow}>
          <TouchableOpacity style={s.cartIconBtn} onPress={() => navigation.navigate('Cart')} activeOpacity={0.7} accessibilityLabel="কার্ট দেখুন">
            <MaterialIcons name="shopping-cart" size={24} color="#4F46E5" />
            {count > 0 && (
              <View style={s.cartCount}>
                <Text style={s.cartCountText}>{toBn(count)}</Text>
              </View>
            )}
          </TouchableOpacity>
          <TouchableOpacity style={[s.addBtn, !product.inStock && s.disabled]} disabled={!product.inStock} onPress={handleAddToCart} activeOpacity={0.7}>
            <MaterialIcons name="add-shopping-cart" size={19} color="#4F46E5" />
            <Text style={s.addBtnText}>কার্টে রাখুন</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[s.buyBtn, !product.inStock && s.disabled]} disabled={!product.inStock} onPress={handleBuy} activeOpacity={0.85}>
            <MaterialIcons name="flash-on" size={19} color="#fff" />
            <Text style={s.buyBtnText}>{product.inStock ? 'এখনই কিনুন' : 'স্টক নেই'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },

  body: { padding: 16 },

  title: { fontSize: 20, fontWeight: 'bold', color: '#1F2937', lineHeight: 28 },
  codeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  shareBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#EEF2FF', borderRadius: 16, paddingHorizontal: 14, paddingVertical: 7 },
  shareText: { fontSize: 13, fontWeight: '800', color: '#4F46E5' },
  code: {
    fontSize: 12, color: '#6B7280',
    backgroundColor: '#F3F4F6', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4,
  },
  codeValue: { fontWeight: '800', color: '#111827' },
  priceSection: {
    backgroundColor: '#F5F3FF', borderRadius: 14,
    padding: 16, marginTop: 14,
  },
  priceMain: { flexDirection: 'row', alignItems: 'center' },
  priceLabel: { fontSize: 12, color: '#666', marginRight: 10 },
  priceValue: { fontSize: 26, fontWeight: 'bold', color: '#4F46E5' },
  discountBadge: {
    backgroundColor: '#FEF2F2', borderRadius: 6,
    paddingHorizontal: 8, paddingVertical: 2, marginLeft: 10,
  },
  discountText: { fontSize: 12, fontWeight: '700', color: '#EF4444' },
  commissionRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  commissionText: { fontSize: 14, fontWeight: '700', color: '#059669', marginLeft: 6 },

  qtySection: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginTop: 16,
  },
  qtyLabel: { fontSize: 14, fontWeight: '600', color: '#1F2937' },
  qtyControls: { flexDirection: 'row', alignItems: 'center' },
  qtyBtn: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center', alignItems: 'center',
  },
  qtyText: { fontSize: 16, fontWeight: '600', color: '#1F2937', marginHorizontal: 16 },

  bottomBar: {
    paddingHorizontal: 14, paddingTop: 10,
    backgroundColor: '#fff',
    borderTopWidth: 1, borderTopColor: '#EBEDF0',
  },
  totalRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, paddingHorizontal: 2 },
  totalLabel: { fontSize: 13, color: '#6B7280' },
  totalPrice: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
  totalFree: { fontSize: 12, fontWeight: '800', color: '#059669' },
  buttonRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  cartIconBtn: {
    width: 50, height: 50, borderRadius: 14,
    backgroundColor: '#EEF2FF', alignItems: 'center', justifyContent: 'center',
  },
  cartCount: {
    position: 'absolute', top: -5, right: -5,
    minWidth: 20, height: 20, borderRadius: 10, paddingHorizontal: 4,
    backgroundColor: '#EF4444', alignItems: 'center', justifyContent: 'center',
  },
  cartCountText: { color: '#fff', fontSize: 11, fontWeight: '800' },
  addBtn: {
    flex: 1, height: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    borderRadius: 14, borderWidth: 1.5, borderColor: '#4F46E5', backgroundColor: '#fff',
  },
  addBtnText: { color: '#4F46E5', fontSize: 14, fontWeight: '800' },
  buyBtn: {
    flex: 1, height: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    borderRadius: 14, backgroundColor: '#4F46E5',
  },
  buyBtnText: { color: '#fff', fontSize: 14, fontWeight: '800' },

  freeBadge: {
    flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 6,
    backgroundColor: '#059669', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5, marginTop: 10,
  },
  freeBadgeText: { color: '#fff', fontSize: 13, fontWeight: '800' },
  variantFree: { fontSize: 10, fontWeight: '800', color: '#059669', marginTop: 2, textAlign: 'center' },
  ad: { marginVertical: 16 },

  divider: { height: 1, backgroundColor: '#F0F0F0', marginVertical: 16 },

  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#1F2937', marginBottom: 12 },
  infoText: { fontSize: 13, color: '#666', lineHeight: 20 },
  relatedGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  oldPrice: { fontSize: 14, color: '#999', textDecorationLine: 'line-through', marginLeft: 8 },
  variantGroup: { marginTop: 16 },
  variantRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  variantChip: { borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 },
  variantChipActive: { borderColor: '#4F46E5', backgroundColor: '#EEF2FF' },
  variantText: { fontSize: 13, color: '#4B5563' },
  variantTextActive: { color: '#4F46E5', fontWeight: '700' },
  disabled: { opacity: 0.45 },
});
