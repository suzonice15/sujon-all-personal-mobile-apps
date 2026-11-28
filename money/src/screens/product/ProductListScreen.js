import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity, ScrollView, TextInput, Dimensions, ActivityIndicator, RefreshControl } from 'react-native';
import { useTheme } from 'react-native-paper';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AdBanner from '../../components/ads/AdBanner';
import ProductCard from '../../components/product/ProductCard';
import useProducts from '../../hooks/useProducts';
import { toBn } from '../competition/formatDate';

const { width } = Dimensions.get('window');

const banners = [
  { id: '1', color: '#4F46E5', title: 'নতুন প্রোডাক্ট এসেছে', sub: 'সকল প্রোডাক্টে বিশেষ ছাড়', emoji: '🔥' },
  { id: '2', color: '#EF4444', title: 'বিক্রি করুন আপনার প্রোডাক্ট', sub: 'এখনই পোস্ট করুন, ফ্রি লিস্টিং', emoji: '🚀' },
  { id: '3', color: '#059669', title: 'কয়েন দিয়ে কিনুন', sub: 'পয়েন্ট ব্যবহার করে ডিসকাউন্ট', emoji: '⭐' },
];

// Colours given to the category buttons in turn
const catColors = ['#8B5CF6', '#3B82F6', '#EC4899', '#F59E0B', '#059669', '#EF4444'];

export default function ProductListScreen({ navigation }) {
  const { colors } = useTheme();
  const s = styles(colors);
  const [selectedCat, setSelectedCat] = useState('all');
  const [search, setSearch] = useState('');
  const [currentSlide, setCurrentSlide] = useState(0);
  const bannerRef = useRef(null);

  const { products, loading, refreshing, failed, reload } = useProducts('all');

  // Only the categories that the loaded products belong to
  const categories = useMemo(() => {
    const found = new Map();
    products.forEach((p) => p.categories.forEach((c) => found.set(c.id, c.name)));
    return [
      { id: 'all', label: 'সব', color: '#6366F1' },
      ...Array.from(found, ([id, label], i) => ({ id, label, color: catColors[i % catColors.length] })),
    ];
  }, [products]);
  // a refresh can remove the chosen category
  const activeCat = categories.find((c) => c.id === selectedCat) || categories[0];

  const query = search.trim().toLowerCase();
  const filtered = products.filter((p) => {
    const matchCat = activeCat.id === 'all' || p.categories.some((c) => c.id === activeCat.id);
    const matchSearch = p.title.toLowerCase().includes(query) || p.sku.toLowerCase().includes(query);
    return matchCat && matchSearch;
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % banners.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    bannerRef.current?.scrollToIndex({ index: currentSlide, animated: true });
  }, [currentSlide]);

  const onMomentumEnd = useCallback((e) => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / width);
    setCurrentSlide(idx);
  }, []);

  const renderBanner = ({ item }) => (
    <View style={[s.bannerCard, { backgroundColor: item.color }]}>
      <Text style={s.bannerEmoji}>{item.emoji}</Text>
      <Text style={s.bannerTitle}>{item.title}</Text>
      <Text style={s.bannerSub}>{item.sub}</Text>
      <View style={s.bannerOverlay} />
    </View>
  );

  const openProduct = (product) => navigation.navigate('ProductDetail', { product });

  const renderItem = ({ item }) => <ProductCard product={item} onPress={() => openProduct(item)} />;

  return (
    <SafeAreaView style={s.container}>
      <View style={{ flex: 1 }}>
      <FlatList
        ListHeaderComponent={
          <>
            <View style={s.bannerSection}>
              <FlatList
                ref={bannerRef}
                data={banners}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                snapToInterval={width}
                decelerationRate="fast"
                keyExtractor={(item) => item.id}
                renderItem={renderBanner}
                onMomentumScrollEnd={onMomentumEnd}
              />
              <View style={s.dots}>
                {banners.map((_, i) => (
                  <View key={i} style={[s.dot, i === currentSlide && s.dotActive]} />
                ))}
              </View>
            </View>

            <View style={s.catSection}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 10 }}>
                {categories.map((c) => {
                  const active = activeCat.id === c.id;
                  return (
                    <TouchableOpacity
                      key={c.id}
                      onPress={() => setSelectedCat(c.id)}
                      activeOpacity={0.8}
                      style={[s.catPill, active && { backgroundColor: c.color }]}
                    >
                      <Text style={[s.catLabel, active && { color: '#fff' }]}>{c.label}</Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>

            <View style={s.searchRow}>
              <View style={s.searchBox}>
                <MaterialIcons name="search" size={18} color="#999" />
                <TextInput
                  style={s.searchInput}
                  placeholder="প্রোডাক্ট খুঁজুন..."
                  placeholderTextColor="#999"
                  value={search}
                  onChangeText={setSearch}
                />
                {search ? (
                  <TouchableOpacity onPress={() => setSearch('')}>
                    <MaterialIcons name="close" size={18} color="#999" />
                  </TouchableOpacity>
                ) : null}
              </View>
            </View>

            <View style={s.sectionHeader}>
              <Text style={s.sectionTitle}>
                {activeCat.id === 'all' ? 'সকল প্রোডাক্ট' : activeCat.label}
              </Text>
              <Text style={s.sectionCount}>{toBn(filtered.length)}টি প্রোডাক্ট</Text>
            </View>
          </>
        }
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        numColumns={2}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={reload} />}
        columnWrapperStyle={{ justifyContent: 'space-between', paddingHorizontal: 16 }}
        contentContainerStyle={{ paddingBottom: 30 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          loading && !products.length ? (
            <ActivityIndicator size="large" color="#4F46E5" style={s.empty} />
          ) : failed && !products.length ? (
            <TouchableOpacity style={s.empty} onPress={reload}>
              <MaterialIcons name="cloud-off" size={48} color="#999" />
              <Text style={s.emptyText}>প্রোডাক্ট আনা যায়নি। আবার চেষ্টা করতে চাপুন</Text>
            </TouchableOpacity>
          ) : (
            <View style={s.empty}>
              <MaterialIcons name="search-off" size={48} color="#999" />
              <Text style={s.emptyText}>কোনো প্রোডাক্ট পাওয়া যায়নি</Text>
            </View>
          )
        }
      />
      <AdBanner />
      </View>
    </SafeAreaView>
  );
}

const styles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },

  searchRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8,
    backgroundColor: '#fff',
  },
  searchBox: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F5F5F5', borderRadius: 12,
    paddingHorizontal: 14, height: 42,
  },
  searchInput: {
    flex: 1, fontSize: 14, color: '#1F2937',
    marginLeft: 8, paddingVertical: 0,
  },

  bannerSection: { backgroundColor: '#fff', paddingBottom: 12 },
  bannerCard: {
    width, height: 170,
    padding: 24, justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  bannerEmoji: { fontSize: 36, marginBottom: 8 },
  bannerTitle: { fontSize: 20, fontWeight: 'bold', color: '#fff', marginBottom: 4 },
  bannerSub: { fontSize: 14, color: 'rgba(255,255,255,0.9)' },
  bannerOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.15)' },
  dots: { flexDirection: 'row', justifyContent: 'center', marginTop: 8 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#D1D5DB', marginHorizontal: 3 },
  dotActive: { backgroundColor: '#4F46E5', width: 20 },

  catSection: {
    backgroundColor: '#fff', paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: '#F0F0F0',
  },
  catPill: {
    paddingHorizontal: 20, paddingVertical: 8,
    borderRadius: 20, backgroundColor: '#F3F4F6',
  },
  catLabel: { fontSize: 14, color: '#6B7280', fontWeight: '600' },

  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingHorizontal: 16,
    marginTop: 16, marginBottom: 12,
  },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: '#1F2937' },
  sectionCount: { fontSize: 12, color: '#999' },

  empty: { justifyContent: 'center', alignItems: 'center', paddingVertical: 60 },
  emptyText: { fontSize: 14, color: '#999', marginTop: 12 },
});
