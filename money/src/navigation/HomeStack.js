import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from 'react-native-paper';
import { apps_title } from '../config/url';
import { getHeaderOptions } from './headerOptions';

import HomeScreen from '../screens/home/HomeScreen';
import DataScreen from '../screens/home/DataScreen';
import StoryDetail from '../screens/home/StoryDetail';
import AboutAppsScreen from '../screens/settings/AboutAppsScreen';
import AboutDeveloperScreen from '../screens/settings/AboutDeveloperScreen';
import DonationScreen from '../screens/settings/DonationScreen';
import PrivacyScreen from '../screens/settings/PrivacyScreen';
import FeedbackScreen from '../screens/settings/FeedbackScreen';
import AdEarnScreen from '../screens/income/AdEarnScreen';
import AdsMenuScreen from '../screens/income/AdsMenuScreen';
import CompetitionMenuScreen from '../screens/competition/CompetitionMenuScreen';
import QuizCompetitionScreen from '../screens/competition/QuizCompetitionScreen';
import QuizCompetitionPlayScreen from '../screens/competition/QuizCompetitionPlayScreen';
import QuizCompetitionResultScreen from '../screens/competition/QuizCompetitionResultScreen';
import ProductCompetitionScreen from '../screens/competition/ProductCompetitionScreen';
import QuizLeaderboardScreen from '../screens/competition/QuizLeaderboardScreen';
import QuizHistoryScreen from '../screens/competition/QuizHistoryScreen';
import ProductLeaderboardScreen from '../screens/competition/ProductLeaderboardScreen';
import ProductHistoryScreen from '../screens/competition/ProductHistoryScreen';
import QuizDayDetailScreen from '../screens/competition/QuizDayDetailScreen';
import DailyCoinScreen from '../screens/income/DailyCoinScreen';
import ClaimScreen from '../screens/income/ClaimScreen';
import SettingsScreen from '../screens/settings/SettingsScreen';
import ContactUsScreen from '../screens/settings/ContactUsScreen';

const Stack = createNativeStackNavigator();

export default function HomeStack() {
  const navigation = useNavigation();
  const { colors } = useTheme();
  const headerOpts = getHeaderOptions(colors, { showMenu: true, navigation });

  return (
    <Stack.Navigator screenOptions={{ ...headerOpts, headerShown: true }}>
      <Stack.Screen name="HomeScreen" component={HomeScreen} options={{ title: apps_title }} />
      <Stack.Screen name="DataScreen" component={DataScreen} />
      <Stack.Screen name="StoryDetail" component={StoryDetail} />
      <Stack.Screen name="AboutApps" component={AboutAppsScreen} options={{ title: 'অ্যাপ সম্পর্কে' }} />
      <Stack.Screen name="Donation" component={DonationScreen} options={{ title: 'সহযোগিতা করুন' }} />
      <Stack.Screen name="AboutDeveloper" component={AboutDeveloperScreen} options={{ title: 'ডেভেলপার সম্পর্কে' }} />
      <Stack.Screen name="Privacy" component={PrivacyScreen} options={{ title: 'প্রাইভেসি পলিসি' }} />
      <Stack.Screen name="Feedback" component={FeedbackScreen} options={{ title: 'মতামত দিন' }} />
      <Stack.Screen name="SettingInfo" component={SettingsScreen} options={{ title: 'সেটিংস' }} />
      <Stack.Screen name="ContactUs" component={ContactUsScreen} options={{ title: 'যোগাযোগ করুন' }} />
      <Stack.Screen name="AdsMenu" component={AdsMenuScreen} options={{ title: 'বিজ্ঞাপন থেকে আয়' }} />
      <Stack.Screen name="Competition" component={CompetitionMenuScreen} options={{ title: 'প্রতিযোগিতা' }} />
      <Stack.Screen name="QuizCompetition" component={QuizCompetitionScreen} options={{ title: 'কুইজ প্রতিযোগিতা' }} />
      <Stack.Screen name="QuizCompetitionPlay" component={QuizCompetitionPlayScreen} options={{ title: 'প্রতিযোগিতা চলছে', gestureEnabled: false }} />
      <Stack.Screen name="QuizCompetitionResult" component={QuizCompetitionResultScreen} options={{ title: 'আমার ফলাফল' }} />
      <Stack.Screen name="QuizLeaderboard" component={QuizLeaderboardScreen} options={{ title: 'সবার র‍্যাঙ্কিং' }} />
      <Stack.Screen name="QuizDayDetail" component={QuizDayDetailScreen} options={{ title: 'আমার উত্তর' }} />
      <Stack.Screen name="ProductLeaderboard" component={ProductLeaderboardScreen} options={{ title: 'সবার র‍্যাঙ্কিং' }} />
      <Stack.Screen name="ProductHistory" component={ProductHistoryScreen} options={{ title: 'আগের প্রতিযোগিতার ফলাফল' }} />
      <Stack.Screen name="QuizHistory" component={QuizHistoryScreen} options={{ title: 'আগের প্রতিযোগিতার ফলাফল' }} />
      <Stack.Screen name="ProductCompetition"component={ProductCompetitionScreen} options={{ title: 'পণ্য বিক্রির প্রতিযোগিতা' }} />
      <Stack.Screen name="AdEarn" component={AdEarnScreen} options={{ title: 'বিজ্ঞাপন দেখে কয়েন সংগ্রহ করুন' }} />
      <Stack.Screen name="DailyCoin" component={DailyCoinScreen} options={{ title: 'দৈনিক কয়েন সংগ্রহ করুন' }} />
      <Stack.Screen name="Claim" component={ClaimScreen} options={{ title: 'অর্জিত কয়েন গ্রহণ করুন' }} />
    </Stack.Navigator>
  );
}
