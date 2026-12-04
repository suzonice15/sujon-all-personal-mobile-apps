import React, { useCallback, useState } from 'react';
import { Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from 'react-native-paper';
import Clipboard from '@react-native-clipboard/clipboard';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { refreshReferralInfo } from '../../db/referralSync';
import { readMyReferralCode } from '../../utils/myReferral';
import { apps_title, published_app_slug } from '../../config/url';

// One line with the user's own referral code, to copy or share. With no code yet it takes no room.
export default function ReferralCodeCard() {
  const { colors } = useTheme();
  const s = styles(colors);
  const [code, setCode] = useState('');
  const [copied, setCopied] = useState(false);

  // the saved code is shown at once, then the server is asked again
  useFocusEffect(useCallback(() => {
    let focused = true;
    const show = async () => {
      const mine = await readMyReferralCode();
      if (focused) setCode(String(mine));
    };
    setCopied(false);
    show()
      .then(refreshReferralInfo)
      .then(show)
      .catch((error) => console.log('Referral load failed:', error?.message));
    return () => { focused = false; };
  }, []));

  if (!code) return null;

  const copy = () => {
    Clipboard.setString(code);
    setCopied(true);
  };
  const share = () => {
    Share.share({
      message: `${apps_title}\nঅ্যাপটি ডাউনলোড করুন:\nhttps://play.google.com/store/apps/details?id=${published_app_slug}\n\nরেফারেল কোড: ${code}`,
    }).catch((error) => console.log('Share failed:', error?.message));
  };

  return (
    <View style={s.card}>
      <MaterialIcons name="people-alt" size={20} color="#0EA5E9" />
      <Text style={s.label} numberOfLines={1}>
        আপনার কোড: <Text style={s.code}>{code}</Text>
      </Text>
      <TouchableOpacity style={s.button} onPress={copy} accessibilityLabel="কোড কপি করুন" activeOpacity={0.7}>
        <MaterialIcons name={copied ? 'check' : 'content-copy'} size={18} color="#0EA5E9" />
      </TouchableOpacity>
      <TouchableOpacity style={s.button} onPress={share} accessibilityLabel="কোড শেয়ার করুন" activeOpacity={0.7}>
        <MaterialIcons name="share" size={18} color="#0EA5E9" />
      </TouchableOpacity>
    </View>
  );
}

const styles = (colors) => StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface,
    borderRadius: 14,
    paddingHorizontal: 11,
    paddingVertical: 7,
    marginTop: 10,
    marginBottom: 2,
  },
  label: { flex: 1, fontSize: 13, fontWeight: '600', color: colors.onSurface },
  code: { fontSize: 15, fontWeight: '800', color: '#0EA5E9' },
  button: { width: 34, height: 34, borderRadius: 10, backgroundColor: '#0EA5E922', alignItems: 'center', justifyContent: 'center' },
});
