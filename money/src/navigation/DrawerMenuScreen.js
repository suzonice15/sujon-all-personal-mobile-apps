import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Share, Linking, Alert, ToastAndroid } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useTheme } from 'react-native-paper';
import { getLoggedInUser, logoutUser } from '../db/auth';
import { subscribe } from '../utils/events';
import historyMenu from './historyMenu';
import { readMyReferralCode } from '../utils/myReferral';
import { apps_title, developer_name, published_app_slug } from '../config/url';

const menu = [
  { title: 'অ্যাপ সম্পর্কে', icon: 'info-outline', screen: 'AboutApps', tab: 'Home' },
  // { title: 'সহযোগিতা করুন', icon: 'volunteer-activism', screen: 'Donation', tab: 'Home' },
  { title: 'ডেভেলপার সম্পর্কে', icon: 'person-outline', screen: 'AboutDeveloper', tab: 'Home' },
  { title: 'অ্যাপ শেয়ার করুন', icon: 'share', action: 'share' },
  { title: 'অ্যাপ রেটিং দিন', icon: 'star-border', action: 'rate' },
  { title: 'যোগাযোগ করুন', icon: 'feedback', screen: 'Feedback', tab: 'Home' },
  { title: 'প্রাইভেসি পলিসি', icon: 'lock-outline', screen: 'Privacy', tab: 'Home' },
  { title: 'আরো অ্যাপ', icon: 'apps', action: 'moreApps' },
  { title: 'সেটিংস', icon: 'settings', screen: 'SettingInfo', tab: 'Home' },
];

export default function DrawerMenuScreen({ navigation }) {
  const [user, setUser] = useState(null);
  const { colors } = useTheme();
  const s = styles(colors);

  useEffect(() => {
    let mounted = true;
    const load = () => getLoggedInUser().then((u) => { if (mounted) setUser(u); }).catch(() => {});
    load();
    const unsub = subscribe('authChanged', load);
    return () => { mounted = false; unsub(); };
  }, []);

  const openHistory = (item) => {
    navigation.closeDrawer();
    // initial: false keeps the tab's first page underneath, so back goes there
    navigation.navigate('Main', { screen: item.tab || 'History', params: { screen: item.screen, initial: false } });
  };

  // the page with all the histories and balances
  const openHistoryHome = () => {
    navigation.closeDrawer();
    navigation.navigate('Main', { screen: 'History', params: { screen: 'HistoryMain', pop: true } });
  };

  const handlePress = async (item) => {
    if (item.screen) {
      navigation.closeDrawer();
      const params = item.tab
        ? { screen: item.tab, params: { screen: item.screen } }
        : { screen: item.screen };
      navigation.navigate('Main', params);
    } else if (item.action === 'share') {
      const code = await readMyReferralCode();
      await Share.share({
  message: `${apps_title}
অ্যাপটি ডাউনলোড করুন:
https://play.google.com/store/apps/details?id=${published_app_slug}${
    code
      ? `\n\nরেফারেল কোড: ${code}`
      : ""
  }`,
});
    } else if (item.action === 'rate') {
      Linking.openURL(`market://details?id=${published_app_slug}`);
    } else if (item.action === 'moreApps') {
      // a search by publisher shows only the apps, without the developer page
      const query = `q=${encodeURIComponent(`pub:${developer_name}`)}&c=apps`;
      Linking.openURL(`market://search?${query}`)
        .catch(() => Linking.openURL(`https://play.google.com/store/search?${query}`));
    }
  };

  const handleLogout = () => {
    Alert.alert('লগআউট', 'আপনি কি লগআউট করতে চান?', [
      { text: 'না', style: 'cancel' },
      { text: 'হ্যাঁ', onPress: async () => { await logoutUser(); setUser(null); ToastAndroid.show('লগআউট সফল হয়েছে', ToastAndroid.SHORT); } },
    ]);
  };

  return (
    <ScrollView style={s.container} showsVerticalScrollIndicator={false}>
      <View style={s.header}>
        <View style={s.avatarBox}>
          {user ? <Text style={s.avatarText}>{user.name?.charAt(0).toUpperCase()}</Text>
            : <MaterialIcons name="person" size={28} color={colors.primary} />}
        </View>
        <Text style={s.userName}>{user ? user.name : 'অতিথি ব্যবহারকারী'}</Text>
        <Text style={s.userEmail}>{user ? user.email : 'লগইন করুন'}</Text>
      </View>

      <View style={s.menuContainer}>
        <Text style={s.sectionTitle}>হিস্টোরি</Text>
        {historyMenu.map((item) => (
          <TouchableOpacity key={item.id} style={s.menuItem} onPress={() => openHistory(item)}>
            <MaterialIcons name={item.icon} size={20} color={item.color} />
            <Text style={s.menuText}>{item.title}</Text>
          </TouchableOpacity>
        ))}

        <TouchableOpacity style={s.menuItem} onPress={openHistoryHome}>
          <MaterialIcons name="history" size={20} color={colors.text} />
          <Text style={s.menuText}>হিস্টোরি</Text>
        </TouchableOpacity>

        <Text style={[s.sectionTitle, s.sectionGap]}>অন্যান্য</Text>
        {menu.map((item, index) => (
          <TouchableOpacity key={index} style={s.menuItem} onPress={() => handlePress(item)}>
            <MaterialIcons name={item.icon} size={20} color={colors.text} />
            <Text style={s.menuText}>{item.title}</Text>
          </TouchableOpacity>
        ))}

        <TouchableOpacity style={s.menuItem} onPress={user ? handleLogout : () => navigation.navigate('Main', { screen: 'Profile' })}>
          <MaterialIcons name={user ? 'logout' : 'login'} size={20} color={user ? colors.danger : colors.text} />
          <Text style={[s.menuText, { color: user ? colors.danger : colors.text }]}>
            {user ? 'লগআউট' : 'লগইন / নিবন্ধন'}
          </Text>
        </TouchableOpacity>
      </View>


    </ScrollView>
  );
}

const styles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    paddingTop: 60, paddingBottom: 30, alignItems: 'center',
    backgroundColor: colors.headerBackground,
    borderBottomLeftRadius: 24, borderBottomRightRadius: 24,
  },
  avatarBox: {
    width: 60, height: 60, borderRadius: 30, backgroundColor: colors.background,
    justifyContent: 'center', alignItems: 'center', marginBottom: 12,
  },
  avatarText: { fontSize: 24, fontWeight: 'bold', color: colors.primary },
  userName: { fontSize: 17, fontWeight: '700', color: colors.headerColor },
  userEmail: { fontSize: 12, color: colors.headerColor, marginTop: 2 },
  menuContainer: { paddingHorizontal: 20, paddingTop: 15, paddingBottom: 24 },
  sectionTitle: { fontSize: 12, fontWeight: '700', color: colors.text, opacity: 0.5, marginBottom: 2 },
  sectionGap: { marginTop: 14 },
  menuItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 0.5, borderBottomColor: colors.surface,
  },
  menuText: { marginLeft: 16, fontSize: 14, color: colors.text, fontWeight: '500' },
  footer: { textAlign: 'center', color: colors.text, fontSize: 11, marginVertical: 20, opacity: 0.4 },
});
