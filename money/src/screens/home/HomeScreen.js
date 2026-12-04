import React from 'react';
import { Dimensions, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme as usePaperTheme } from 'react-native-paper';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AdBanner from '../../components/ads/AdBanner';
import SocialLinks from '../../components/common/SocialLinks';
import FeaturedProductsCarousel from '../../components/common/FeaturedProductsCarousel';
import WelcomeCard from '../../components/home/WelcomeCard';
import HomeNotice from '../../components/home/HomeNotice';

const { width: SCREEN_W } = Dimensions.get('window');

// Responsive font scale — base 375px wide screen
// capped, so a wide screen does not blow everything up
const fs = (size) => Math.round(size * Math.min(SCREEN_W / 375, 1.15));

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
    key: 'referral',
    title: 'রেফারেল',
    icon: 'people-alt',
    color: '#0EA5E9',
    tab: 'Profile',
    // initial: false keeps the dashboard underneath, so the page's back button works
    params: { screen: 'Referral', initial: false },
  },
  {
    key: 'competition',
    title: 'প্রতিযোগিতা',
    icon: 'emoji-events',
    color: '#F59E0B',
    tab: 'CompetitionTab',
  },
];

const COLS = 5;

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
    else navigation.navigate(item.tab, item.params);
  };

  const rows = chunk(mainMenuItems, COLS);

  return (
    <SafeAreaView style={s.container}>
      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>

        <WelcomeCard navigation={navigation} />

        <HomeNotice navigation={navigation} />

        <View style={s.card}>
          <Text style={[s.cardTitle, { color: colors.onSurface }]}>ইনকাম করুন</Text>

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
                  <View style={[s.boxIcon, { backgroundColor: `${item.color}22` }]}>
                    <MaterialIcons name={item.icon} size={fs(24)} color={item.color} />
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

        <FeaturedProductsCarousel navigation={navigation} />

        {/* on the home page YouTube opens the videos about using the app */}
        <SocialLinks compact actions={{ youtube: () => navigation.navigate('HelpVideos') }} />
      </ScrollView>
      <AdBanner />
    </SafeAreaView>
  );
}

const styles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: fs(12), paddingBottom: fs(16) },

  card: {
    backgroundColor: colors.surface,
    borderRadius: fs(16),
    paddingHorizontal: fs(10),
    paddingTop: fs(10),
    paddingBottom: fs(6),
    marginBottom: fs(12),
  },
  cardTitle: {
    fontSize: fs(14),
    fontWeight: '700',
    marginBottom: fs(8),
    marginLeft: fs(4),
  },

  row: { flexDirection: 'row', gap: fs(4) },
  rowGap: { marginBottom: fs(10) },

  box: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: fs(4),
    gap: fs(5),
  },
  boxIcon: {
    width: fs(44),
    height: fs(44),
    borderRadius: fs(13),
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxTitle: {
    fontSize: fs(11),
    fontWeight: '700',
    textAlign: 'center',
  },
});
