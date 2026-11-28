import React, { useEffect } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from 'react-native-paper';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { syncProducts } from '../../api/productApi';
import useProducts from '../../hooks/useProducts';
import ProductImage from '../product/ProductImage';
import { toBn } from '../../screens/competition/formatDate';

export default function FeaturedProductsCarousel({ navigation }) {
  const { colors } = useTheme();
  const s = styles(colors);
  const { products, loading, failed, reload } = useProducts('home');

  // saves the shop page's products too, so that page works without internet even before it was ever opened
  useEffect(() => {
    syncProducts('all').catch((error) => console.log('Products sync failed:', error?.message));
  }, []);

  const openProduct = (product) => {
    navigation.navigate('ProductList', {
      screen: 'ProductDetail',
      params: { product },
      // keeps the product list underneath, even if this tab was never opened
      initial: false,
    });
  };

  return (
    <View style={s.section}>
      {/* <View style={s.header}>
        <View>
          <Text style={s.title}>নতুন পণ্য</Text>
          <Text style={s.subtitle}>পছন্দের পণ্যটি দেখে নিন</Text>
        </View>
        <TouchableOpacity
          accessibilityRole="button"
          onPress={() => navigation.navigate('ProductList')}
          style={s.viewAll}
          activeOpacity={0.7}
        >
          <Text style={s.viewAllText}>সব দেখুন</Text>
          <MaterialIcons name="arrow-forward" size={16} color={colors.primary} />
        </TouchableOpacity>
      </View> */}

      {!products.length && loading && <ActivityIndicator color={colors.primary} style={s.status} />}
      {!products.length && !loading && failed && (
        <TouchableOpacity style={s.status} onPress={reload}>
          <Text style={s.statusText}>পণ্য আনা যায়নি। আবার চেষ্টা করতে চাপুন</Text>
        </TouchableOpacity>
      )}
      <FlatList
        horizontal
        data={products}
        keyExtractor={(item) => item.id}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.list}
        renderItem={({ item }) => (
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => openProduct(item)}
            style={s.productCard}
            activeOpacity={0.8}
          >
            <View style={s.imageFrame}>
              <View style={s.imageWrap}>
                <ProductImage uri={item.image} style={s.image} />
                {item.discount > 0 && (
                  <View style={s.discountBadge}>
                    <Text style={s.discountText}>{toBn(item.discount)}% ছাড়</Text>
                  </View>
                )}
              </View>
            </View>
            <View style={s.details}>
              <Text numberOfLines={2} style={s.productName}>{item.title}</Text>
              
              <View style={s.priceRow}>
                <Text style={s.price}>৳{toBn(item.price)}</Text>
                {item.commission > 0 && (
                  <View style={s.commissionChip}>
                    <Text style={s.commission}>কমিশন ৳{toBn(item.commission)}</Text>
                  </View>
                )}
              </View>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = (colors) => StyleSheet.create({
  section: {
    marginBottom: 20,
    marginTop: 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingHorizontal: 2,
  },
  title: {
    color: colors.onSurface,
    fontSize: 18,
    fontWeight: '700',
  },
  subtitle: {
    color: colors.onSurface,
    fontSize: 12,
    marginTop: 3,
    opacity: 0.65,
  },
  viewAll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 7,
    paddingLeft: 10,
  },
  viewAllText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '600',
  },
  status: {
    paddingVertical: 24,
    alignItems: 'center',
  },
  statusText: {
    color: colors.onSurface,
    fontSize: 13,
    opacity: 0.7,
  },
  list: {
    paddingVertical: 3,
    paddingRight: 4,
    gap: 12,
  },
  productCard: {
    width: 180,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(120,120,140,0.16)',
  },
  imageFrame: {
    padding: 6,
    paddingBottom: 0,
  },
  imageWrap: {
    aspectRatio: 1,
    borderRadius: 13,
    overflow: 'hidden',
    backgroundColor: '#F1F2F4',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  discountBadge: {
    position: 'absolute',
    top: 0,
    left: 0,
    backgroundColor: '#E11D48',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderBottomRightRadius: 13,
  },
  discountText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '800',
  },
  details: {
    paddingHorizontal: 11,
    paddingTop: 10,
    paddingBottom: 12,
  },
  productName: {
    color: colors.onSurface,
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 20,
    // room for two lines even when the title is short, so all cards are equally tall
    height: 40,
  },
  seller: {
    color: colors.onSurface,
    fontSize: 11,
    marginTop: 3,
    opacity: 0.55,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  price: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '800',
  },
  commissionChip: {
    backgroundColor: 'rgba(5,150,105,0.12)',
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  commission: {
    color: '#059669',
    fontSize: 11,
    fontWeight: '800',
  },
});
