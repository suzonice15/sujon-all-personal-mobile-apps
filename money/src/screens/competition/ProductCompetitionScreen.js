import React, { useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from 'react-native-paper';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AdBanner from '../../components/ads/AdBanner';
import CompetitionRulesModal from './CompetitionRulesModal';
import { getProductCompetitionInfo } from '../../api/productCompetitionApi';

function MenuButton({ icon, color, label, onPress }) {
  return (
    <TouchableOpacity style={[s.button, { borderColor: color }]} onPress={onPress} activeOpacity={0.85}>
      <MaterialIcons name={icon} size={20} color={color} />
      <Text style={[s.buttonText, { color }]}>{label}</Text>
    </TouchableOpacity>
  );
}

export default function ProductCompetitionScreen({ navigation }) {
  const { colors } = useTheme();
  const [showRules, setShowRules] = useState(false);

  return (
    <SafeAreaView style={[s.flex, { backgroundColor: colors.background }]}>
      <ScrollView style={s.flex} contentContainerStyle={s.body}>
        <View style={[s.infoCard, { backgroundColor: colors.surface }]}>
          <MaterialIcons name="info-outline" size={18} color={colors.primary} />
          <Text style={[s.infoText, { color: colors.onSurface }]}>
            পণ্য বিক্রি করুন। আপনার মোট অর্ডার আর বিক্রি করা রেফারেলের সংখ্যা মিলে Total Point হবে।
          </Text>
        </View>

        <TouchableOpacity
          style={[s.primary, { backgroundColor: colors.primary }]}
          onPress={() => navigation.navigate('ProductList')}
          activeOpacity={0.85}
        >
          <MaterialIcons name="storefront" size={22} color="#fff" />
          <Text style={s.primaryText}>পণ্য বিক্রি করুন</Text>
        </TouchableOpacity>

        <MenuButton icon="menu-book" color="#8B5CF6" label="নিয়ম ও পুরস্কার" onPress={() => setShowRules(true)} />
        <MenuButton icon="emoji-events" color="#D97706" label="সবার র‍্যাঙ্কিং" onPress={() => navigation.navigate('ProductLeaderboard')} />
        <MenuButton icon="history" color="#0D9488" label="আগের প্রতিযোগিতার ফলাফল" onPress={() => navigation.navigate('ProductHistory')} />
      </ScrollView>
      <AdBanner />
      <CompetitionRulesModal visible={showRules} onClose={() => setShowRules(false)} fetchInfo={getProductCompetitionInfo} />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  body: { padding: 16, gap: 12 },
  infoCard: { flexDirection: 'row', gap: 8, borderRadius: 14, padding: 14, marginBottom: 12 },
  infoText: { flex: 1, fontSize: 13, lineHeight: 20, opacity: 0.7 },
  primary: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 14, paddingVertical: 16 },
  primaryText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  button: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 14, paddingVertical: 14, borderWidth: 2 },
  buttonText: { fontSize: 15, fontWeight: '700' },
});
