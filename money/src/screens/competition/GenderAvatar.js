import React from 'react';
import { View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

const GENDER_STYLES = {
  male: { icon: 'man', color: '#2563EB' },
  female: { icon: 'woman', color: '#DB2777' },
  other: { icon: 'person', color: '#6B7280' },
};

export default function GenderAvatar({ gender, size = 40, borderColor }) {
  const { icon, color } = GENDER_STYLES[gender] || GENDER_STYLES.other;
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: borderColor ? 3 : 0,
        borderColor,
      }}
    >
      <MaterialIcons name={icon} size={size * 0.62} color="#fff" />
    </View>
  );
}
