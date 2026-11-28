import React from 'react';
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import ProductImage from './ProductImage';
import { toBn } from '../../screens/competition/formatDate';

// two cards in a row, with 16 at both sides and between them
export const CARD_WIDTH = (Dimensions.get('window').width - 48) / 2;

// A product in a two column grid: the shop page and the related products
export default function ProductCard({ product, onPress }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.imageWrap}>
        <ProductImage uri={product.image} style={styles.image} />
        {product.discount > 0 && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>-{toBn(product.discount)}%</Text>
          </View>
        )}
      </View>
      <Text style={styles.title} numberOfLines={2}>{product.title}</Text>
      <View style={styles.priceRow}>
        <Text style={styles.price}>৳{toBn(product.price)}</Text>
        {product.commission > 0 && (
          <View style={styles.commissionChip}>
            <Text style={styles.commission} numberOfLines={1}>কমিশন ৳{toBn(product.commission)}</Text>
          </View>
        )}
      </View>
      <View style={[styles.button, !product.inStock && styles.buttonOff]}>
        <MaterialIcons name="shopping-cart" size={14} color="#fff" />
        <Text style={styles.buttonText}>{product.inStock ? 'অর্ডার' : 'স্টক নেই'}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#EBEDF0',
    marginBottom: 14,
    overflow: 'hidden',
  },
  imageWrap: { aspectRatio: 1, backgroundColor: '#F1F2F4' },
  image: { width: '100%', height: '100%' },
  discountBadge: {
    position: 'absolute', top: 8, left: 8,
    backgroundColor: '#EF4444', borderRadius: 6,
    paddingHorizontal: 6, paddingVertical: 2,
  },
  discountText: { fontSize: 10, fontWeight: '700', color: '#fff' },
  title: {
    fontSize: 13, fontWeight: '700', color: '#1F2937',
    lineHeight: 18,
    // always two lines high, so prices and buttons stay level in a row
    height: 36,
    marginHorizontal: 9, marginTop: 8,
  },
  priceRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 9, marginTop: 6, gap: 4,
    minHeight: 22,
  },
  price: { fontSize: 15, fontWeight: 'bold', color: '#4F46E5' },
  commissionChip: {
    flexShrink: 1,
    backgroundColor: '#E6F6F0', borderRadius: 8,
    paddingHorizontal: 5, paddingVertical: 2,
  },
  commission: { fontSize: 10, fontWeight: '800', color: '#047857' },
  button: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#4F46E5', borderRadius: 8,
    margin: 9, marginTop: 8, paddingVertical: 8,
  },
  buttonOff: { backgroundColor: '#9CA3AF' },
  buttonText: { color: '#fff', fontSize: 12, fontWeight: '700', marginLeft: 4 },
});
