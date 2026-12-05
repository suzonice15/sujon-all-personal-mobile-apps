import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme } from 'react-native-paper';
import QuizeScreen from '../screens/quize/QuizeScreen';
import QuizStart from '../screens/quize/QuizStartScreen';
import QuizeData from '../screens/quize/QuizeData';
import QuizStudy from '../screens/quize/QuizStudyScreen';
import QuizCategory from '../screens/quize/QuizCategoryScreen';
import ExamSetup from '../screens/quize/ExamSetupScreen';
import ExamPlay from '../screens/quize/ExamPlayScreen';
import ExamResult from '../screens/quize/ExamResultScreen';
import ExamHistory from '../screens/quize/ExamHistoryScreen';
import { getHeaderOptions } from './headerOptions';

const Stack = createNativeStackNavigator();

export default function QuizeStack({ navigation }) {
  const { colors } = useTheme();
  const headerOpts = getHeaderOptions(colors, { showMenu: true, navigation });

  return (
    <Stack.Navigator screenOptions={{ ...headerOpts, headerShown: true }}>
      <Stack.Screen name="QuizeMain" component={QuizeScreen} options={{ title: 'কুইজ' }} />
      <Stack.Screen name="QuizCategory" component={QuizCategory} options={{ title: 'কুইজ' }} />
      <Stack.Screen name="QuizeData" component={QuizeData} options={{ title: 'কুইজ' }} />
      <Stack.Screen name="QuizStart" component={QuizStart} options={{ title: 'কুইজ শুরু' }} />
      <Stack.Screen name="QuizStudy" component={QuizStudy} options={{ title: 'পড়াশোনা' }} />
      <Stack.Screen name="ExamSetup" component={ExamSetup} options={{ title: 'পরীক্ষা' }} />
      <Stack.Screen name="ExamPlay" component={ExamPlay} options={{ title: 'পরীক্ষা চলছে', gestureEnabled: false }} />
      <Stack.Screen name="ExamResult" component={ExamResult} options={{ title: 'পরীক্ষার ফলাফল' }} />
      <Stack.Screen name="ExamHistory" component={ExamHistory} options={{ title: 'আগের পরীক্ষা' }} />
    </Stack.Navigator>
  );
}
