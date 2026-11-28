import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ToastAndroid, ActivityIndicator, KeyboardAvoidingView, ScrollView } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useTheme } from 'react-native-paper';
import { forgotPassword, verifyOtp } from '../../api/userApi';
import { resetPasswordAndLogin } from '../../db/auth';
import AdBanner from '../../components/ads/AdBanner';
import AdNative from '../../components/ads/AdNative';
import useAdInterstitial from '../../components/ads/AdInterstitial';

const OTP_LENGTH = 4;
const MIN_PASSWORD = 4;

const STEPS = [
  { label: 'ইমেইল', icon: 'lock-reset', title: 'পাসওয়ার্ড ভুলে গেছেন?', subtitle: 'চিন্তা নেই। আপনার নিবন্ধিত ইমেইল লিখুন, আমরা একটি OTP পাঠাবো।' },
  { label: 'OTP', icon: 'mark-email-read', title: 'OTP যাচাই করুন', subtitle: 'নিচের ইমেইলে পাঠানো ৪ ডিজিটের কোডটি লিখুন' },
  { label: 'পাসওয়ার্ড', icon: 'vpn-key', title: 'নতুন পাসওয়ার্ড দিন', subtitle: 'মনে রাখতে পারবেন এমন একটি নিরাপদ পাসওয়ার্ড দিন' },
];

function StepBar({ step, s, colors }) {
  return (
    <View style={s.stepBar}>
      {STEPS.map((item, i) => {
        const number = i + 1;
        const done = number < step;
        const active = number === step;
        return (
          <View key={item.label} style={s.stepItem}>
            {i > 0 && <View style={[s.stepLine, (done || active) && { backgroundColor: colors.primary }]} />}
            <View style={[s.stepDot, (done || active) && { backgroundColor: colors.primary, borderColor: colors.primary }]}>
              {done
                ? <MaterialIcons name="check" size={16} color="#fff" />
                : <Text style={[s.stepNumber, active && { color: '#fff', opacity: 1 }]}>{['১', '২', '৩'][i]}</Text>}
            </View>
            <Text style={[s.stepLabel, active && { color: colors.primary, opacity: 1, fontWeight: '700' }]}>{item.label}</Text>
          </View>
        );
      })}
    </View>
  );
}

// Four boxes drawn over one invisible input, so typing, pasting and delete work as normal
function OtpInput({ value, onChange, s, colors }) {
  const inputRef = useRef(null);
  const [focused, setFocused] = useState(false);
  return (
    <TouchableOpacity
      activeOpacity={1}
      style={s.otpRow}
      onPress={() => { inputRef.current?.blur(); inputRef.current?.focus(); }}
    >
      {Array.from({ length: OTP_LENGTH }, (_, i) => {
        const current = focused && i === Math.min(value.length, OTP_LENGTH - 1);
        return (
          <View key={i} style={[s.otpBox, !!value[i] && { borderColor: colors.primary }, current && s.otpBoxCurrent]}>
            <Text style={s.otpDigit}>{value[i] || ''}</Text>
          </View>
        );
      })}
      <TextInput
        ref={inputRef}
        style={s.otpHidden}
        value={value}
        onChangeText={(text) => onChange(text.replace(/[^0-9]/g, ''))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        keyboardType="number-pad"
        maxLength={OTP_LENGTH}
        autoFocus
        caretHidden
      />
    </TouchableOpacity>
  );
}

function PrimaryButton({ label, icon, onPress, loading, s }) {
  return (
    <TouchableOpacity style={[s.btn, loading && { opacity: 0.7 }]} onPress={onPress} disabled={loading} activeOpacity={0.85}>
      {loading ? <ActivityIndicator color="#fff" /> : (
        <View style={s.btnInner}>
          <MaterialIcons name={icon} size={20} color="#fff" />
          <Text style={s.btnText}>{label}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

export default function ForgotPasswordScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1=email, 2=otp, 3=password
  const [timer, setTimer] = useState(0);
  const intervalRef = useRef(null);
  const { colors } = useTheme();
  const s = styles(colors);
  const { showAd } = useAdInterstitial();

  useEffect(() => { showAd(); }, []);

  useEffect(() => {
    if (timer > 0) {
      intervalRef.current = setInterval(() => {
        setTimer(prev => {
          if (prev <= 1) {
            clearInterval(intervalRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(intervalRef.current);
    }
  }, [timer]);

  const handleSendOtp = async () => {
    if (!email.trim()) {
      ToastAndroid.show('ইমেইল লিখুন', ToastAndroid.SHORT);
      return;
    }
    setLoading(true);
    const res = await forgotPassword(email.trim());
    setLoading(false);
    if (res.success) {
      setOtp('');
      setStep(2);
      setTimer(300);
      ToastAndroid.show('OTP পাঠানো হয়েছে', ToastAndroid.SHORT);
    } else {
      ToastAndroid.show(res.message || 'ব্যর্থ হয়েছে', ToastAndroid.SHORT);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp.trim() || otp.length !== OTP_LENGTH) {
      ToastAndroid.show('৪ ডিজিটের OTP লিখুন', ToastAndroid.SHORT);
      return;
    }
    setLoading(true);
    const res = await verifyOtp(email.trim(), otp.trim());
    setLoading(false);
    if (res.success) {
      setStep(3);
      ToastAndroid.show('OTP সঠিক হয়েছে', ToastAndroid.SHORT);
    } else {
      ToastAndroid.show(res.message || 'ভুল OTP', ToastAndroid.SHORT);
    }
  };

  const handleResetPassword = async () => {
    if (!password.trim() || password.length < MIN_PASSWORD) {
      ToastAndroid.show('নতুন পাসওয়ার্ড কমপক্ষে ৪ ক্যারেক্টার দিন', ToastAndroid.SHORT);
      return;
    }
    setLoading(true);
    const res = await resetPasswordAndLogin(email.trim(), otp.trim(), password.trim());
    setLoading(false);
    if (res.success) {
      ToastAndroid.show('পাসওয়ার্ড রিসেট হয়েছে', ToastAndroid.SHORT);
    } else {
      ToastAndroid.show(res.message || 'ব্যর্থ হয়েছে', ToastAndroid.SHORT);
    }
  };

  const changeEmail = () => {
    setOtp('');
    setTimer(0);
    setStep(1);
  };

  const formatTime = sec => {
    const m = Math.floor(sec / 60);
    const rest = sec % 60;
    return `${m}:${rest.toString().padStart(2, '0')}`;
  };

  const current = STEPS[step - 1];

  return (
    <KeyboardAvoidingView style={s.container} behavior="padding">
      <View style={s.flex}>
        <ScrollView contentContainerStyle={s.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

          <View style={s.header}>
            <View style={s.iconOuter}>
              <View style={s.iconInner}>
                <MaterialIcons name={current.icon} size={42} color={colors.primary} />
              </View>
            </View>
            <Text style={s.title}>{current.title}</Text>
            <Text style={s.subtitle}>{current.subtitle}</Text>
          </View>

          <StepBar step={step} s={s} colors={colors} />

          <View style={s.card}>
            {step === 1 && (
              <>
                <Text style={s.label}>ইমেইল</Text>
                <View style={s.inputRow}>
                  <MaterialIcons name="email" size={20} color={colors.primary} style={s.inputIcon} />
                  <TextInput
                    style={s.input}
                    placeholder="আপনার নিবন্ধিত ইমেইল"
                    placeholderTextColor={colors.onSurface + '55'}
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>
                <PrimaryButton label="OTP পাঠান" icon="send" onPress={handleSendOtp} loading={loading} s={s} />
              </>
            )}

            {step === 2 && (
              <>
                <View style={s.emailChip}>
                  <MaterialIcons name="email" size={16} color={colors.primary} />
                  <Text style={s.emailText} numberOfLines={1}>{email.trim()}</Text>
                  <TouchableOpacity onPress={changeEmail} disabled={loading} hitSlop={10}>
                    <Text style={s.emailChange}>বদলান</Text>
                  </TouchableOpacity>
                </View>

                <OtpInput value={otp} onChange={setOtp} s={s} colors={colors} />

                <PrimaryButton label="যাচাই করুন" icon="verified" onPress={handleVerifyOtp} loading={loading} s={s} />

                {timer > 0 ? (
                  <View style={s.timerRow}>
                    <MaterialIcons name="schedule" size={16} color={colors.onSurface} style={{ opacity: 0.5 }} />
                    <Text style={s.timerText}>
                      আবার পাঠাতে পারবেন <Text style={s.timerValue}>{formatTime(timer)}</Text> পরে
                    </Text>
                  </View>
                ) : (
                  <TouchableOpacity style={s.resendBtn} onPress={handleSendOtp} disabled={loading}>
                    <MaterialIcons name="refresh" size={18} color={colors.primary} />
                    <Text style={s.resendText}>পুনরায় OTP পাঠান</Text>
                  </TouchableOpacity>
                )}
              </>
            )}

            {step === 3 && (
              <>
                <Text style={s.label}>নতুন পাসওয়ার্ড</Text>
                <View style={s.inputRow}>
                  <MaterialIcons name="lock" size={20} color={colors.primary} style={s.inputIcon} />
                  <TextInput
                    style={s.input}
                    placeholder="নতুন পাসওয়ার্ড লিখুন"
                    placeholderTextColor={colors.onSurface + '55'}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)} hitSlop={10}>
                    <MaterialIcons name={showPassword ? 'visibility-off' : 'visibility'} size={20} color={colors.onSurface + '66'} />
                  </TouchableOpacity>
                </View>
                <View style={s.ruleRow}>
                  <MaterialIcons
                    name={password.length >= MIN_PASSWORD ? 'check-circle' : 'radio-button-unchecked'}
                    size={15}
                    color={password.length >= MIN_PASSWORD ? '#16A34A' : colors.onSurface + '66'}
                  />
                  <Text style={[s.ruleText, password.length >= MIN_PASSWORD && { color: '#16A34A', opacity: 1 }]}>
                    কমপক্ষে ৪ অক্ষর
                  </Text>
                </View>
                <PrimaryButton label="রিসেট করে লগইন করুন" icon="login" onPress={handleResetPassword} loading={loading} s={s} />
              </>
            )}
          </View>

          <TouchableOpacity style={s.backRow} onPress={() => navigation.goBack()}>
            <MaterialIcons name="arrow-back" size={18} color={colors.primary} />
            <Text style={s.backText}>লগইনে ফিরে যান</Text>
          </TouchableOpacity>

          <AdNative style={s.nativeAd} />
        </ScrollView>
        <AdBanner />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = (colors) => StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1, backgroundColor: colors.background },
  scrollContent: { padding: 20, flexGrow: 1, justifyContent: 'center' },

  header: { alignItems: 'center', marginBottom: 20 },
  iconOuter: { width: 108, height: 108, borderRadius: 54, backgroundColor: colors.primary + '0D', alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  iconInner: { width: 82, height: 82, borderRadius: 41, backgroundColor: colors.primary + '1A', alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 21, fontWeight: '800', color: colors.onSurface, textAlign: 'center', marginBottom: 6 },
  subtitle: { fontSize: 13, color: colors.onSurface, textAlign: 'center', opacity: 0.6, lineHeight: 20, paddingHorizontal: 12 },

  stepBar: { flexDirection: 'row', marginBottom: 18 },
  stepItem: { flex: 1, alignItems: 'center' },
  // runs from the middle of the previous step to the middle of this one, behind the dots
  stepLine: { position: 'absolute', top: 14, left: '-50%', right: '50%', marginHorizontal: 20, height: 2, backgroundColor: colors.onSurface + '22' },
  stepDot: { width: 30, height: 30, borderRadius: 15, borderWidth: 2, borderColor: colors.onSurface + '33', alignItems: 'center', justifyContent: 'center' },
  stepNumber: { fontSize: 13, fontWeight: '700', color: colors.onSurface, opacity: 0.6 },
  stepLabel: { fontSize: 11, color: colors.onSurface, opacity: 0.5, marginTop: 5 },

  card: {
    backgroundColor: colors.surface, borderRadius: 20, padding: 20, marginBottom: 16,
    elevation: 2, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 2 },
  },
  label: { fontSize: 13, fontWeight: '600', color: colors.onSurface, opacity: 0.65, marginBottom: 8 },
  inputRow: {
    flexDirection: 'row', alignItems: 'center', minHeight: 52, paddingHorizontal: 12, marginBottom: 14,
    backgroundColor: colors.background, borderRadius: 12, borderWidth: 1, borderColor: colors.onSurface + '15',
  },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, fontSize: 14, color: colors.onSurface, paddingVertical: 10 },

  btn: { backgroundColor: colors.primary, borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  btnInner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700' },

  emailChip: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'center', maxWidth: '100%', backgroundColor: colors.primary + '12', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7, marginBottom: 18 },
  emailText: { flexShrink: 1, fontSize: 13, color: colors.onSurface },
  emailChange: { fontSize: 12, fontWeight: '800', color: colors.primary },

  otpRow: { flexDirection: 'row', justifyContent: 'center', gap: 12, marginBottom: 20 },
  otpBox: { width: 54, height: 60, borderRadius: 14, borderWidth: 1.5, borderColor: colors.onSurface + '22', backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },
  otpBoxCurrent: { borderColor: colors.primary, borderWidth: 2.5 },
  otpDigit: { fontSize: 24, fontWeight: '800', color: colors.onSurface },
  otpHidden: { position: 'absolute', width: '100%', height: '100%', opacity: 0 },

  timerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 14 },
  timerText: { fontSize: 13, color: colors.onSurface, opacity: 0.75 },
  timerValue: { fontWeight: '800', color: '#EF4444' },
  resendBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 14, paddingVertical: 4 },
  resendText: { fontSize: 14, fontWeight: '700', color: colors.primary },

  ruleRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: -4, marginBottom: 16 },
  ruleText: { fontSize: 12, color: colors.onSurface, opacity: 0.55 },

  backRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 8 },
  backText: { fontSize: 14, fontWeight: '700', color: colors.primary },
  // kept well away from the buttons so the ad isn't tapped by accident
  nativeAd: { marginTop: 18, marginBottom: 5 },
});
