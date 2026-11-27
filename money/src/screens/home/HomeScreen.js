import React from 'react';
import { Dimensions, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme as usePaperTheme } from 'react-native-paper';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AdBanner from '../../components/ads/AdBanner';
import SocialLinks from '../../components/common/SocialLinks';
import FeaturedProductsCarousel from '../../components/common/FeaturedProductsCarousel';

const { width: SCREEN_W } = Dimensions.get('window');

// Responsive font scale — base 375px wide screen
const fs = (size) => Math.round(size * (SCREEN_W / 375));

const mainMenuItems = [
  {
    key: 'ads',
    title: 'বিজ্ঞাপন',
    icon: 'ondemand-video',
    color: '#EF4444',
    screen: 'AdsMenu',
  },
  {
    key: 'quiz',
    title: 'কুইজ',
    icon: 'quiz',
    color: '#8B5CF6',
    tab: 'Quize',
  },
  {
    key: 'sell',
    title: 'পণ্য বিক্রি',
    icon: 'storefront',
    color: '#EC4899',
    tab: 'ProductList',
  },
  {
    key: 'competition',
    title: 'প্রতিযোগিতা',
    icon: 'emoji-events',
    color: '#F59E0B',
    screen: 'Competition',
  },
];

const COLS = 4;

function chunk(arr, size) {
  const rows = [];
  for (let i = 0; i < arr.length; i += size) rows.push(arr.slice(i, i + size));
  return rows;
}

export default function HomeScreen({ navigation }) {
  const { colors } = usePaperTheme();
  const s = styles(colors);

  const handlePress = (item) => {
    if (item.screen) navigation.navigate(item.screen);
    else navigation.navigate(item.tab);
  };

  const rows = chunk(mainMenuItems, COLS);

  return (
    <SafeAreaView style={s.container}>
      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>

        <FeaturedProductsCarousel navigation={navigation} />

        <View style={s.card}>
          {/* Card header */}
          <View style={s.cardHeader}>
            <View style={[s.cardHeaderIcon, { backgroundColor: `${colors.primary}18` }]}>
              <MaterialIcons name="monetization-on" size={fs(22)} color={colors.primary} />
            </View>
            <View>
              <Text style={[s.cardTitle, { color: colors.onSurface }]}>ইনকাম করুন</Text>
              <Text style={[s.cardSubtitle, { color: colors.onSurface }]}>আপনার পছন্দের উপায়ে আয় শুরু করুন</Text>
            </View>
          </View>

          {/* Grid rows */}
          {rows.map((row, rowIndex) => (
            <View key={rowIndex} style={[s.row, rowIndex < rows.length - 1 && s.rowGap]}>
              {row.map((item) => (
                <TouchableOpacity
                  key={item.key}
                  style={s.box}
                  onPress={() => handlePress(item)}
                  activeOpacity={0.75}
                >
                  <View style={[s.boxIcon, { backgroundColor: item.color }]}>
                    <MaterialIcons name={item.icon} size={fs(24)} color="#fff" />
                  </View>
                  <Text style={[s.boxTitle, { color: colors.onSurface }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>
                    {item.title}
                  </Text>
                </TouchableOpacity>
              ))}
              {row.length < COLS && Array(COLS - row.length).fill(null).map((_, i) => (
                <View key={`empty-${i}`} style={s.box} />
              ))}
            </View>
          ))}
        </View>

        <SocialLinks />
      </ScrollView>
      <AdBanner />
    </SafeAreaView>
  );
}

const styles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: fs(16), paddingTop: fs(10), paddingBottom: fs(24) },

  card: {
    backgroundColor: colors.surface,
    borderRadius: fs(20),
    paddingHorizontal: fs(14),
    paddingTop: fs(12),
    paddingBottom: fs(8),
    marginBottom: fs(12),
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: fs(10),
    gap: fs(10),
  },
  cardHeaderIcon: {
    width: fs(44),
    height: fs(44),
    borderRadius: fs(13),
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: fs(16),
    fontWeight: '700',
    lineHeight: fs(22),
  },
  cardSubtitle: {
    fontSize: fs(11),
    opacity: 0.5,
    marginTop: 1,
  },

  row: { flexDirection: 'row', gap: fs(10) },
  rowGap: { marginBottom: fs(10) },

  box: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: fs(4),
    paddingHorizontal: fs(2),
    gap: fs(5),
  },
  boxIcon: {
    width: fs(46),
    height: fs(46),
    borderRadius: fs(13),
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxTitle: {
    fontSize: fs(12),
    fontWeight: '700',
    textAlign: 'center',
  },
});
