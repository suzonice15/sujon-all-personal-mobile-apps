import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from 'react-native-paper';
import HistoryScreen from '../screens/history/HistoryScreen';
import CoinHistoryScreen from '../screens/history/CoinHistoryScreen';
import PointHistoryScreen from '../screens/history/PointHistoryScreen';
import WithdrawHistoryScreen from '../screens/history/WithdrawHistoryScreen';
import WithdrawRequestScreen from '../screens/history/WithdrawRequestScreen';
import MobileRechargeScreen from '../screens/history/MobileRechargeScreen';
import StoryDetail from '../screens/home/StoryDetail';
import OrderHistoryScreen from '../screens/history/OrderHistoryScreen';
import OrderDetailScreen from '../screens/history/OrderDetailScreen';
import AllTransactionHistoryScreen from '../screens/history/AllTransactionHistoryScreen';
import { getHeaderOptions } from './headerOptions';

const Stack = createNativeStackNavigator();

export default function HistoryStack() {
  const navigation = useNavigation();
  const { colors } = useTheme();
  const headerOpts = getHeaderOptions(colors, { showMenu: true, navigation });

  return (
    <Stack.Navigator screenOptions={headerOpts}>
      <Stack.Screen name="HistoryMain" component={HistoryScreen} options={{ title: 'হিস্টোরি' }} />
      <Stack.Screen name="CoinHistory" component={CoinHistoryScreen} options={{ title: 'কয়েন হিস্টোরি' }} />
      <Stack.Screen name="PointHistory" component={PointHistoryScreen} options={{ title: 'পয়েন্ট হিস্টোরি' }} />
      <Stack.Screen name="WithdrawHistory" component={WithdrawHistoryScreen} options={{ title: 'উইথড্র হিস্টোরি' }} />
      <Stack.Screen name="WithdrawRequest" component={WithdrawRequestScreen} options={{ title: 'বিকাশ উইথড্র' }} />
      <Stack.Screen name="MobileRecharge" component={MobileRechargeScreen} options={{ title: 'মোবাইল রিচার্জ' }} />
      <Stack.Screen name="OrderHistory" component={OrderHistoryScreen} options={{ title: 'অর্ডার হিস্টোরি' }} />
      <Stack.Screen name="OrderDetail" component={OrderDetailScreen} options={{ title: 'অর্ডার ডিটেইল' }} />
      <Stack.Screen name="AllTransactionHistory" component={AllTransactionHistoryScreen} options={{ title: 'সবার পেমেন্ট' }} />
      <Stack.Screen name="StoryDetail" component={StoryDetail} />
    </Stack.Navigator>
  );
}
