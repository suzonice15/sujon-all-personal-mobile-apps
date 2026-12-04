import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from 'react-native-paper';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { getLoggedInUser } from '../../db/auth';
import useEarnings from '../../hooks/useEarnings';
import { subscribe } from '../../utils/events';
import EarningBoxes from './EarningBoxes';
import WithdrawProgress from './WithdrawProgress';

// The top of the home page: who is using the app and the four earning amounts
export default function WelcomeCard({ navigation }) {
  const { colors } = useTheme();
  const s = styles(colors);
  const [user, setUser] = useState(null);
  const { summary, withdrawable, goal } = useEarnings();

  const loadUser = useCallback(() => {
    getLoggedInUser().then(setUser).catch((error) => console.log('User read failed:', error?.message));
  }, []);
  // logging out from the side menu does not leave this page, so it is also told
  useEffect(() => subscribe('authChanged', loadUser), [loadUser]);
  useFocusEffect(loadUser);

  return (
    <View style={s.section}>
      <View style={s.welcome}>
        <View style={s.avatar}>
          {user?.name ? <Text style={s.avatarText}>{user.name.charAt(0).toUpperCase()}</Text>
            : <MaterialIcons name="person" size={19} color="#fff" />}
        </View>
        <Text style={s.name} numberOfLines={1}>স্বাগতম, {user?.name || 'অতিথি'}</Text>
        {!user ? (
          <TouchableOpacity style={s.pill} onPress={() => navigation.navigate('Profile')} activeOpacity={0.8}>
            <Text style={s.pillText}>লগইন</Text>
          </TouchableOpacity>
        ) : withdrawable > 0 && (
          <TouchableOpacity
            style={s.pill}
            onPress={() => navigation.navigate('History', { screen: 'WithdrawRequest', initial: false })}
            activeOpacity={0.8}
          >
            <Text style={s.pillText}>উইথড্র করুন</Text>
          </TouchableOpacity>
        )}
      </View>

      <EarningBoxes summary={summary} navigation={navigation} />

      <WithdrawProgress goal={goal} navigation={navigation} />
    </View>
  );
}

const styles = (colors) => StyleSheet.create({
  section: { marginBottom: 12 },
  welcome: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 2, marginBottom: 10 },
  avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#0F766E', alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
  name: { flex: 1, fontSize: 17, fontWeight: '800', color: colors.onSurface },
  pill: { backgroundColor: '#0F766E', borderRadius: 14, paddingHorizontal: 13, paddingVertical: 6 },
  pillText: { color: '#fff', fontSize: 12, fontWeight: '800' },
});
