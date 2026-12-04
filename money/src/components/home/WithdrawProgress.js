import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from 'react-native-paper';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { toBn } from '../../screens/competition/formatDate';

// How close the coins are to the first withdraw (getWithdrawGoal). Opens the withdraw page.
export default function WithdrawProgress({ goal, navigation }) {
  const { colors } = useTheme();
  const s = styles(colors);
  const ready = goal.remaining === 0;

  return (
    <TouchableOpacity
      style={s.card}
      onPress={() => navigation.navigate('History', { screen: 'WithdrawRequest', initial: false })}
      activeOpacity={0.8}
    >
      <View style={s.row}>
        <MaterialIcons name={ready ? 'check-circle' : 'flag'} size={18} color="#059669" />
        <Text style={s.text} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
          {ready ? 'আপনি এখন উইথড্র করতে পারবেন' : `আর ৳${toBn(goal.remaining)} আয় হলেই উইথড্র করতে পারবেন`}
        </Text>
        <MaterialIcons name="chevron-right" size={18} color="#059669" />
      </View>
      <View style={s.track}>
        <View style={[s.fill, { width: `${goal.ratio * 100}%` }]} />
      </View>
    </TouchableOpacity>
  );
}

const styles = (colors) => StyleSheet.create({
  card: {
    marginTop: 10,
    backgroundColor: colors.surface,
    borderRadius: 14,
    paddingHorizontal: 11,
    paddingVertical: 9,
    gap: 7,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  text: { flex: 1, fontSize: 13, fontWeight: '700', color: colors.onSurface },
  track: { height: 7, borderRadius: 4, backgroundColor: '#05966945', overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4, backgroundColor: '#059669' },
});
