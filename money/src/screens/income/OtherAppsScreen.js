import React, { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Image, Linking, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from 'react-native-paper';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AdBanner from '../../components/ads/AdBanner';
import { readOtherApps, refreshOtherApps } from '../../db/otherApps';
import { toBn } from '../../utils/helper';

const TINTS = ['#0EA5E9', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981'];

// Our other apps on Play Store
export default function OtherAppsScreen() {
  const { colors } = useTheme();
  const s = styles(colors);
  const [state, setState] = useState(null);
  const [loading, setLoading] = useState(true);

  // what is saved is shown at once; the server is asked only once a day
  useFocusEffect(useCallback(() => {
    let focused = true;
    const show = (next) => { if (focused) setState(next); };
    readOtherApps()
      .then(show)
      .then(refreshOtherApps)
      .then(show)
      .catch((error) => console.log('Other apps load failed:', error?.message))
      .finally(() => { if (focused) setLoading(false); });
    return () => { focused = false; };
  }, []));

  const openStore = (link) => {
    Linking.openURL(link).catch((error) => console.log('Store link failed:', error?.message));
  };

  const apps = state?.apps || [];
  const have = apps.filter((app) => app.installed).length;

  const renderItem = ({ item, index }) => {
    // each app gets its own light colour
    const color = TINTS[index % TINTS.length];
    return (
      <TouchableOpacity
        style={[s.card, { backgroundColor: `${color}12`, borderColor: `${color}33` }]}
        onPress={() => openStore(item.link)}
        activeOpacity={0.8}
        accessibilityRole="link"
      >
        {item.image ? <Image source={{ uri: item.image }} style={s.image} /> : (
          <View style={[s.image, s.noImage, { backgroundColor: `${color}22` }]}>
            <MaterialIcons name="android" size={30} color={color} />
          </View>
        )}
        <View style={s.middle}>
          <Text style={s.title} numberOfLines={2}>{item.title}</Text>
          <View style={s.storeRow}>
            <MaterialIcons name="shop" size={12} color={color} />
            <Text style={s.store}>Google Play Store</Text>
          </View>
        </View>
        {item.installed ? (
          <View style={[s.pill, s.done]}>
            <MaterialIcons name="check-circle" size={15} color="#15803D" />
            <Text style={s.doneText}>ইনস্টল করা</Text>
          </View>
        ) : (
          <View style={[s.pill, { backgroundColor: `${color}22` }]}>
            <MaterialIcons name="file-download" size={15} color={color} />
            <Text style={[s.installText, { color }]}>ইনস্টল</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const header = apps.length > 0 ? (
    <View style={s.banner}>
      <MaterialIcons name="apps" size={78} color="#0EA5E91F" style={s.watermark} />
      <Text style={s.bannerTitle}>আমাদের আরও অ্যাপ ব্যবহার করুন</Text>
      <Text style={s.bannerNote}>
        {state.loggedIn
          ? `${toBn(apps.length)}টি অ্যাপের মধ্যে আপনার আছে ${toBn(have)}টি`
          : 'কোন অ্যাপ আপনার ইনস্টল করা আছে দেখতে লগইন করুন।'}
      </Text>
    </View>
  ) : null;

  return (
    <SafeAreaView style={s.root}>
      <FlatList
        style={s.body}
        contentContainerStyle={s.list}
        data={apps}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        ListHeaderComponent={header}
        ListEmptyComponent={loading ? <ActivityIndicator style={s.empty} size="large" color="#0EA5E9" /> : (
          <View style={s.empty}>
            <MaterialIcons name="apps" size={44} color="#0EA5E9" />
            <Text style={s.hint}>এখন কোনো অ্যাপ নেই। ইন্টারনেট চালু রেখে পরে আবার দেখুন।</Text>
          </View>
        )}
      />
      <AdBanner />
    </SafeAreaView>
  );
}

const styles = (colors) => StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  body: { flex: 1 },
  list: { padding: 14 },
  banner: { backgroundColor: '#0EA5E914', borderWidth: 1, borderColor: '#0EA5E933', borderRadius: 18, paddingHorizontal: 16, paddingVertical: 14, marginBottom: 12, overflow: 'hidden' },
  watermark: { position: 'absolute', right: 6, top: -4 },
  bannerTitle: { fontSize: 16, fontWeight: '800', color: colors.onSurface, marginRight: 60 },
  bannerNote: { fontSize: 12, color: colors.onSurface, opacity: 0.65, marginTop: 3, marginRight: 60 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderRadius: 18, padding: 11, marginBottom: 9 },
  image: { width: 54, height: 54, borderRadius: 14 },
  noImage: { alignItems: 'center', justifyContent: 'center' },
  middle: { flex: 1, gap: 3 },
  title: { fontSize: 14, fontWeight: '800', color: colors.onSurface },
  storeRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  store: { fontSize: 11, color: colors.onSurface, opacity: 0.6 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 16, paddingHorizontal: 11, paddingVertical: 7 },
  installText: { fontSize: 12, fontWeight: '800' },
  done: { backgroundColor: '#15803D1F' },
  doneText: { fontSize: 12, fontWeight: '800', color: '#15803D' },
  empty: { alignItems: 'center', gap: 10, marginTop: 40 },
  hint: { fontSize: 12, color: colors.onSurface, opacity: 0.65, textAlign: 'center' },
});
