import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from 'react-native-paper';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { toBn } from '../../screens/competition/formatDate';

const BOXES = [
  { key: 'lifetime', label: 'সর্বমোট আয়', icon: 'trending-up', color: '#4F46E5', screen: 'CoinHistory' },
  { key: 'withdrawn', label: 'মোট উইথড্র', icon: 'account-balance-wallet', color: '#EA580C', screen: 'WithdrawHistory' },
  { key: 'earning', label: 'আয় ব্যালেন্স', icon: 'monetization-on', color: '#059669', screen: 'CoinHistory' },
  { key: 'bonus', label: 'বোনাস ব্যালেন্স', icon: 'card-giftcard', color: '#DB2777', screen: 'PointHistory' },
];

// The four amounts of useEarnings, two in a row. Each opens its history.
export default function EarningBoxes({ summary, navigation }) {
  const { colors } = useTheme();
  const s = styles(colors);

  return (
    <View style={s.grid}>
      {BOXES.map((box) => (
        <TouchableOpacity
          key={box.key}
          style={s.box}
          onPress={() => navigation.navigate('History', { screen: box.screen, initial: false })}
          activeOpacity={0.8}
        >
          <View style={[s.tint, { backgroundColor: `${box.color}14`, borderColor: `${box.color}33` }]}>
            {/* a large faded icon in the corner */}
            <MaterialIcons name={box.icon} size={68} color={`${box.color}1F`} style={s.watermark} />
            <View style={[s.boxIcon, { backgroundColor: box.color }]}>
              <MaterialIcons name={box.icon} size={20} color="#fff" />
            </View>
            <View style={s.boxText}>
              <Text style={s.boxValue} numberOfLines={1} adjustsFontSizeToFit>
                {summary[box.key] === null ? '—' : `৳${toBn(summary[box.key])}`}
              </Text>
              <Text style={[s.boxLabel, { color: box.color }]} numberOfLines={1} adjustsFontSizeToFit>{box.label}</Text>
            </View>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = (colors) => StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 },
  // the surface colour under a light wash of the box's colour, so it suits the dark theme too
  box: { width: '48.5%', borderRadius: 18, backgroundColor: colors.surface, overflow: 'hidden' },
  tint: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 18, borderWidth: 1, paddingHorizontal: 11, paddingVertical: 8 },
  watermark: { position: 'absolute', right: -12, bottom: -16 },
  boxIcon: { width: 38, height: 38, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  boxText: { flex: 1 },
  boxValue: { fontSize: 20, fontWeight: '800', color: colors.onSurface },
  boxLabel: { fontSize: 12, fontWeight: '700' },
});
