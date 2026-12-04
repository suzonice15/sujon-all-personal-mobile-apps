import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity, ScrollView, TextInput, ActivityIndicator, RefreshControl } from 'react-native';
import { useTheme } from 'react-native-paper';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AdBanner from '../../components/ads/AdBanner';
import ProductCard from '../../components/product/ProductCard';
import useProducts from '../../hooks/useProducts';
import { toBn } from '../competition/formatDate';

// how many products the hot section shows
const HOT_COUNT = 4;

// Colours given to the category buttons in turn
const catColors = ['#8B5CF6', '#3B82F6', '#EC4899', '#F59E0B', '#059669', '#EF4444'];

export default function ProductListScreen({ navigation }) {
  const { colors } = useTheme();
  const s = styles(colors);
  const [selectedCat, setSelectedCat] = useState('all');
  const [search, setSearch] = useState('');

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

  // the highest commission for the price comes first; a bigger amount wins a tie
  const hot = useMemo(() => products
    .filter((p) => p.inStock && p.price > 0 && p.commission > 0)
    .sort((a, b) => b.commission / b.price - a.commission / a.price || b.commission - a.commission)
    .slice(0, HOT_COUNT), [products]);
  // it would be in the way of someone looking through a category or searching
  const showHot = activeCat.id === 'all' && !query && hot.length > 0;

  const openProduct = (product) => navigation.navigate('ProductDetail', { product });

  const renderItem = ({ item }) => <ProductCard product={item} onPress={() => openProduct(item)} />;

  return (
    <SafeAreaView style={s.container}>
      <View style={{ flex: 1 }}>
        {/* outside the list, so the categories stay at the top while it scrolls */}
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
      <FlatList
        ListHeaderComponent={
          <>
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

            {showHot && (
              <>
                <View style={s.sectionHeader}>
                  <Text style={s.sectionTitle}>🔥 হট প্রোডাক্ট</Text>
                  <Text style={s.sectionCount}>বেশি লাভের পণ্য</Text>
                </View>
                <View style={s.hotGrid}>
                  {hot.map((item) => <ProductCard key={item.id} product={item} onPress={() => openProduct(item)} />)}
                </View>
              </>
            )}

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
  hotGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', paddingHorizontal: 16 },

  empty: { justifyContent: 'center', alignItems: 'center', paddingVertical: 60 },
  emptyText: { fontSize: 14, color: '#999', marginTop: 12 },
});
