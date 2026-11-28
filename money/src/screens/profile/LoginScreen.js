import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ToastAndroid, ActivityIndicator, KeyboardAvoidingView, ScrollView,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useTheme } from 'react-native-paper';
import { loginUser } from '../../db/auth';
import AdBanner from '../../components/ads/AdBanner';
import AdNative from '../../components/ads/AdNative';
import useAdInterstitial from '../../components/ads/AdInterstitial';
import { apps_title } from '../../config/url';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const { colors } = useTheme();
  const s = styles(colors);
  const { showAd } = useAdInterstitial();

  useEffect(() => { showAd(); }, []);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      ToastAndroid.show('সব তথ্য পূরণ করুন', ToastAndroid.SHORT); return;
    }
    setLoading(true);
    try {
      const res = await loginUser(email.trim(), password);
      if (!res.success) ToastAndroid.show(res.message, ToastAndroid.SHORT);
    } catch {
      ToastAndroid.show('সংযোগে সমস্যা হয়েছে', ToastAndroid.SHORT);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={s.root}  behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={s.root}>
        <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

          {/* Header */}
          <View style={s.header}>
            <View style={s.avatarCircle}>
              <MaterialIcons name="account-circle" size={56} color={colors.primary} />
            </View>
            <Text style={s.appName}>{apps_title}</Text>
            <Text style={s.welcome}>আপনার অ্যাকাউন্টে লগইন করুন</Text>
          </View>

          {/* Form Card */}
          <View style={s.card}>
            <Text style={s.cardTitle}>লগইন</Text>

            <Text style={s.label}>ইমেইল</Text>
            <View style={s.inputRow}>
              <MaterialIcons name="email" size={20} color={colors.primary} style={s.inputIcon} />
              <TextInput
                style={s.input}
                placeholder="আপনার ইমেইল লিখুন"
                placeholderTextColor={colors.onSurface + '55'}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <Text style={s.label}>পাসওয়ার্ড</Text>
            <View style={s.inputRow}>
              <MaterialIcons name="lock" size={20} color={colors.primary} style={s.inputIcon} />
              <TextInput
                style={[s.input, { flex: 1 }]}
                placeholder="আপনার পাসওয়ার্ড লিখুন"
                placeholderTextColor={colors.onSurface + '55'}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPass}
              />
              <TouchableOpacity onPress={() => setShowPass(p => !p)} style={s.eyeBtn}>
                <MaterialIcons name={showPass ? 'visibility-off' : 'visibility'} size={20} color={colors.onSurface + '66'} />
              </TouchableOpacity>
            </View>

            <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')} style={s.forgotWrap}>
              <Text style={s.forgotText}>পাসওয়ার্ড ভুলে গেছেন?</Text>
            </TouchableOpacity>

            <TouchableOpacity style={s.btn} onPress={handleLogin} disabled={loading} activeOpacity={0.85}>
              {loading
                ? <ActivityIndicator color="#fff" />
                : (
                  <View style={s.btnInner}>
                    <MaterialIcons name="login" size={20} color="#fff" />
                    <Text style={s.btnText}>লগইন করুন</Text>
                  </View>
                )}
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <View style={s.footer}>
            <Text style={s.footerText}>অ্যাকাউন্ট নেই? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={s.footerLink}>নিবন্ধন করুন</Text>
            </TouchableOpacity>
          </View>

          <AdNative style={{ marginTop: 10 }} />
        </ScrollView>
        <AdBanner />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = (colors) => StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1, padding: 20, paddingTop: 30 },

  header: { alignItems: 'center', marginBottom: 24 },
  avatarCircle: {
    width: 88, height: 88, borderRadius: 44,
    backgroundColor: colors.primary + '15',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 12,
  },
  appName: { fontSize: 20, fontWeight: '800', color: colors.primary, marginBottom: 4 },
  welcome: { fontSize: 13, color: colors.onSurface, opacity: 0.55, textAlign: 'center' },

  card: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  cardTitle: { fontSize: 18, fontWeight: '700', color: colors.onSurface, marginBottom: 20 },

  label: { fontSize: 13, fontWeight: '600', color: colors.onSurface, opacity: 0.65, marginBottom: 6, marginTop: 2 },
  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: 12, borderWidth: 1, borderColor: colors.onSurface + '15',
    paddingHorizontal: 12, marginBottom: 14, minHeight: 50,
  },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, fontSize: 14, color: colors.onSurface, paddingVertical: 10 },
  eyeBtn: { paddingLeft: 8 },

  forgotWrap: { alignItems: 'flex-end', marginTop: -4, marginBottom: 20 },
  forgotText: { fontSize: 13, color: colors.primary, fontWeight: '600' },

  btn: {
    backgroundColor: colors.primary, borderRadius: 14,
    paddingVertical: 14, alignItems: 'center',
  },
  btnInner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700' },

  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 4 },
  footerText: { fontSize: 14, color: colors.onSurface, opacity: 0.6 },
  footerLink: { fontSize: 14, color: colors.primary, fontWeight: '700' },
});
