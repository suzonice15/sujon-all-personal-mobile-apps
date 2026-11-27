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

function SocialTile({ item, styles }) {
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
      onPress={() => Linking.openURL(item.url)}
      style={styles.tile}
      activeOpacity={0.75}
    >
      <Animated.View
        style={[
          styles.iconBox,
          { backgroundColor: item.color, transform: [{ scale: pulse }] },
        ]}
      >
        {item.iconSet === 'brand' ? (
          <FontAwesome5 name={item.icon} size={22} color="#fff" brand />
        ) : (
          <MaterialIcons name={item.icon} size={24} color="#fff" />
        )}
      </Animated.View>
    </TouchableOpacity>
  );
}

export default function SocialLinks() {
  const { colors } = useTheme();
  const s = styles(colors);

  return (
    <View style={s.section}>
      <View style={s.header}>
        <View style={s.headerIcon}>
          <MaterialIcons name="diversity-3" size={22} color={colors.primary} />
        </View>
        <View style={s.headerText}>
          <Text style={s.title}>আমাদের সাথে যুক্ত থাকুন</Text>
          <Text style={s.subtitle}>আপডেট পেতে আমাদের সোশ্যাল গ্রুপে যোগ দিন।</Text>
        </View>
      </View>

      <View style={s.row}>
        {SOCIAL_LINKS.map((item) => (
          <SocialTile key={item.key} item={item} styles={s} />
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
