import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTheme } from 'react-native-paper';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { SOCIAL_LINKS } from '../../config/url';

function SocialTile({ item, styles, compact, onPress }) {
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.08,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();

    return () => animation.stop();
  }, [pulse]);

  return (
    <TouchableOpacity
      accessibilityRole="link"
      onPress={onPress || (() => Linking.openURL(item.url))}
      style={styles.tile}
      activeOpacity={0.75}
    >
      <Animated.View
        style={[
          styles.iconBox,
          compact && styles.iconBoxSmall,
          // a light wash of the brand colour behind the icon in that colour
          { backgroundColor: `${item.color}22`, transform: [{ scale: pulse }] },
        ]}
      >
        {item.iconSet === 'brand' ? (
          <FontAwesome5 name={item.icon} size={22} color={item.color} brand />
        ) : (
          <MaterialIcons name={item.icon} size={24} color={item.color} />
        )}
      </Animated.View>
    </TouchableOpacity>
  );
}

export default function SocialLinks({ compact = false, actions = {} }) {
  const { colors } = useTheme();
  const s = styles(colors);

  return (
    <View style={[s.section, compact && s.sectionSmall]}>
      {compact ? (
        <Text style={s.titleSmall}>আমাদের সাথে যুক্ত থাকুন</Text>
      ) : (
        <View style={s.header}>
          <View style={s.headerIcon}>
            <MaterialIcons name="diversity-3" size={22} color={colors.primary} />
          </View>
          <View style={s.headerText}>
            <Text style={s.title}>আমাদের সাথে যুক্ত থাকুন</Text>
            <Text style={s.subtitle}>আপডেট পেতে আমাদের সোশ্যাল গ্রুপে যোগ দিন।</Text>
          </View>
        </View>
      )}

      <View style={s.row}>
        {SOCIAL_LINKS.map((item) => (
          <SocialTile key={item.key} item={item} styles={s} compact={compact} onPress={actions[item.key]} />
        ))}
      </View>
    </View>
  );
}

const styles = (colors) => StyleSheet.create({
  section: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 14,
    marginBottom: 12,
  },
  sectionSmall: { borderRadius: 16, padding: 10, marginBottom: 0 },
  titleSmall: { color: colors.onSurface, fontSize: 14, fontWeight: '700', marginLeft: 4, marginBottom: 2 },
  iconBoxSmall: { width: 42, height: 42, borderRadius: 13 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  headerIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: `${colors.primary}18`,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },
  headerText: {
    flex: 1,
  },
  title: {
    color: colors.onSurface,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 3,
  },
  subtitle: {
    color: colors.onSurface,
    fontSize: 11,
    lineHeight: 16,
    opacity: 0.65,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  tile: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  iconBox: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
