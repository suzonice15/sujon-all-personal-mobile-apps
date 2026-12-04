import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ToastAndroid, ActivityIndicator, KeyboardAvoidingView, ScrollView, Modal, FlatList,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useTheme } from 'react-native-paper';
import { registerUser, getUserByDeviceId } from '../../db/auth';
import { fetchDistricts } from '../../data/districts';
import AdBanner from '../../components/ads/AdBanner';
import useAdInterstitial from '../../components/ads/AdInterstitial';
import { apps_title } from '../../config/url';
import { readMyReferralCode } from '../../utils/myReferral';

const GENDERS = [
  { label: 'পুরুষ', value: 'male', icon: 'man' },
  { label: 'মহিলা', value: 'female', icon: 'woman' },
  { label: 'অন্যান্য', value: 'other', icon: 'person' },
];

function InputField({ label, icon, error, children, style }) {
  const { colors } = useTheme();
  const s = fieldStyles(colors);
  return (
    <View style={[s.wrap, style]}>
      {label ? <Text style={s.label}>{label}</Text> : null}
      <View style={[s.row, error && s.rowError]}>
        {icon ? <MaterialIcons name={icon} size={20} color={error ? '#e53935' : colors.primary} style={s.icon} /> : null}
        {children}
      </View>
    </View>
  );
}

const fieldStyles = (colors) => StyleSheet.create({
  wrap: { marginBottom: 5 },
  label: { fontSize: 13, fontWeight: '600', color: colors.onSurface, opacity: 0.65, marginBottom: 6 },
  row: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: 12, borderWidth: 1, borderColor: colors.onSurface + '15',
    paddingHorizontal: 12, minHeight: 50,
  },
  rowError: { borderColor: '#e53935' },
  icon: { marginRight: 10 },
});

export default function RegisterScreen({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [gender, setGender] = useState('female');
  const [referralCode, setReferralCode] = useState('');
  const [districtId, setDistrictId] = useState(0);
  const [districts, setDistricts] = useState([]);
  const [address, setAddress] = useState('');
  const [showDistricts, setShowDistricts] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [districtSearch, setDistrictSearch] = useState('');
  const [existingUser, setExistingUser] = useState(null);
  const [myCode, setMyCode] = useState('');
  const [checking, setChecking] = useState(true);
  const [errors, setErrors] = useState({});
  const [registered, setRegistered] = useState(null);
  const { colors } = useTheme();
  const s = styles(colors);
  const { showAd } = useAdInterstitial();

  useEffect(() => { showAd(); }, []);

  useEffect(() => {
    fetchDistricts().then(setDistricts);
    checkExistingRegistration();
  }, []);

  const checkExistingRegistration = async () => {
    const user = await getUserByDeviceId();
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
      setPhone(user.phone || '');
      setGender(user.gender || 'female');
      setDistrictId(user.district_id || 0);
      setAddress(user.address || '');
      setReferralCode('');
      setExistingUser(user);
      readMyReferralCode().then(setMyCode).catch(() => {});
    }
    setChecking(false);
  };

  const selectedDistrict = districts.find((d) => d.data_id === districtId);
  const filteredDistricts = districts.filter((d) => {
    const search = districtSearch.toLowerCase();
    return d.name.toLowerCase().includes(search) || (d.name_en && d.name_en.toLowerCase().includes(search));
  });

  const handleRegister = async () => {
    const newErrors = {};
    if (!name.trim()) newErrors.name = true;
    if (!email.trim()) newErrors.email = true;
    if (!phone.trim()) newErrors.phone = true;
    if (!password.trim() || password.length < 6) newErrors.password = true;
    if (!districtId) newErrors.district = true;
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      ToastAndroid.show('সব তথ্য সঠিকভাবে পূরণ করুন', ToastAndroid.SHORT); return;
    }
    setLoading(true);
    const res = await registerUser(name.trim(), email.trim(), password, phone.trim(), gender, districtId, address.trim(), referralCode.trim());
    setLoading(false);
    if (res.success) {
      setRegistered({ name: res.user?.name, referral_code: res.referral_code });
    } else {
      ToastAndroid.show(res.message, ToastAndroid.SHORT);
    }
  };

  if (checking) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
        <AdBanner />
      </View>
    );
  }

  if (registered) {
    return (
      <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior="padding">
        <ScrollView contentContainerStyle={s.centerContent} keyboardShouldPersistTaps="handled">
          <View style={s.successCircle}>
            <MaterialIcons name="celebration" size={48} color="#16A34A" />
          </View>
          <Text style={s.successTitle}>নিবন্ধন সফল!</Text>
          <Text style={s.successSub}>স্বাগতম, {registered.name} 🎉</Text>

          {registered.referral_code ? (
            <View style={s.refBox}>
              <Text style={s.refLabel}>আপনার রেফারেল কোড</Text>
              <Text style={s.refCode}>{registered.referral_code}</Text>
              <Text style={s.refHint}>এই কোড শেয়ার করুন, বোনাস উপার্জন করুন</Text>
            </View>
          ) : null}

          <TouchableOpacity style={s.btn} onPress={() => navigation.replace('Dashboard')}>
            <View style={s.btnInner}>
              <MaterialIcons name="dashboard" size={20} color="#fff" />
              <Text style={s.btnText}>ড্যাশবোর্ডে যান</Text>
            </View>
          </TouchableOpacity>
        </ScrollView>
        <AdBanner />
      </KeyboardAvoidingView>
    );
  }

  if (existingUser) {
    return (
      <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior="padding">
        <ScrollView contentContainerStyle={s.centerContent} keyboardShouldPersistTaps="handled">
          <View style={[s.successCircle, { backgroundColor: colors.primary + '18' }]}>
            <MaterialIcons name="verified-user" size={48} color={colors.primary} />
          </View>
          <Text style={s.successTitle}>ইতিমধ্যে নিবন্ধিত</Text>
          <Text style={s.successSub}>আপনার তথ্য নিচে দেখানো হচ্ছে</Text>

          <View style={s.infoCard}>
            {[
              { label: 'নাম', value: existingUser.name, icon: 'person' },
              { label: 'ইমেইল', value: existingUser.email, icon: 'email' },
              { label: 'ফোন', value: existingUser.phone, icon: 'phone' },
              { label: 'লিঙ্গ', value: GENDERS.find(g => g.value === existingUser.gender)?.label || existingUser.gender, icon: 'wc' },
              { label: 'জেলা', value: selectedDistrict?.name || '–', icon: 'location-on' },
              { label: 'ঠিকানা', value: existingUser.address || '–', icon: 'home' },
              myCode ? { label: 'রেফারেল কোড', value: myCode, icon: 'card-giftcard' } : null,
            ].filter(Boolean).map((row, i) => (
              <View key={i} style={[s.infoRow, i > 0 && s.infoRowBorder]}>
                <MaterialIcons name={row.icon} size={18} color={colors.primary} style={{ marginRight: 10, opacity: 0.8 }} />
                <View>
                  <Text style={s.infoLabel}>{row.label}</Text>
                  <Text style={s.infoValue}>{row.value}</Text>
                </View>
              </View>
            ))}
          </View>

          <TouchableOpacity style={s.btn} onPress={() => navigation.replace('Dashboard')}>
            <View style={s.btnInner}>
              <MaterialIcons name="dashboard" size={20} color="#fff" />
              <Text style={s.btnText}>ড্যাশবোর্ডে যান</Text>
            </View>
          </TouchableOpacity>
        </ScrollView>
        <AdBanner />
      </KeyboardAvoidingView>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior="padding">
      <View style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

          {/* Header */}
          <View style={s.header}>
            <View style={s.avatarCircle}>
              <MaterialIcons name="person-add" size={48} color={colors.primary} />
            </View>
            <Text style={s.appName}>{apps_title}</Text>
            <Text style={s.welcome}>নতুন অ্যাকাউন্ট তৈরি করুন</Text>
          </View>

          {/* Form Card */}
          <View style={s.card}>          

            <InputField label="পূর্ণ নাম" icon="person" error={errors.name}>
              <TextInput
                style={s.textInput}
                placeholder="আপনার নাম লিখুন"
                placeholderTextColor={colors.onSurface + '55'}
                value={name}
                onChangeText={t => { setName(t); if (errors.name) setErrors(p => ({ ...p, name: !t.trim() })); }}
              />
            </InputField>

            <InputField label="ইমেইল" icon="email" error={errors.email}>
              <TextInput
                style={s.textInput}
                placeholder="আপনার ইমেইল লিখুন"
                placeholderTextColor={colors.onSurface + '55'}
                value={email}
                onChangeText={t => { setEmail(t); if (errors.email) setErrors(p => ({ ...p, email: !t.trim() })); }}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </InputField>

            <InputField label="WhatsApp/ফোন নম্বর" icon="phone" error={errors.phone}>
              <TextInput
                style={s.textInput}
                placeholder="01XXXXXXXXX"
                placeholderTextColor={colors.onSurface + '55'}
                value={phone}
                onChangeText={t => { setPhone(t); if (errors.phone) setErrors(p => ({ ...p, phone: !t.trim() })); }}
                keyboardType="phone-pad"
              />
            </InputField>

            {/* Gender */}
            <Text style={s.sectionLabel}>লিঙ্গ</Text>
            <View style={s.genderRow}>
              {GENDERS.map((g) => (
                <TouchableOpacity
                  key={g.value}
                  style={[s.genderBtn, gender === g.value && s.genderActive]}
                  onPress={() => setGender(g.value)}
                  activeOpacity={0.75}
                >
                  <MaterialIcons name={g.icon} size={20} color={gender === g.value ? colors.primary : colors.onSurface} style={{ opacity: gender === g.value ? 1 : 0.4 }} />
                  <Text style={[s.genderText, gender === g.value && s.genderTextActive]}>{g.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* District */}
            <Text style={s.sectionLabel}>জেলা</Text>
            <TouchableOpacity
              style={[s.districtBtn, errors.district && s.districtBtnError]}
              onPress={() => setShowDistricts(true)}
              activeOpacity={0.7}
            >
              <MaterialIcons name="location-on" size={20} color={errors.district ? '#e53935' : colors.primary} style={{ marginRight: 10 }} />
              <Text style={[s.districtText, !selectedDistrict && s.districtPlaceholder]}>
                {selectedDistrict ? selectedDistrict.name : 'জেলা নির্বাচন করুন'}
              </Text>
              <MaterialIcons name="keyboard-arrow-down" size={22} color={colors.onSurface + '66'} />
            </TouchableOpacity>

            <InputField label="ঠিকানা (ঐচ্ছিক)" icon="home">
              <TextInput
                style={s.textInput}
                placeholder="আপনার বিস্তারিত ঠিকানা"
                placeholderTextColor={colors.onSurface + '55'}
                value={address}
                onChangeText={setAddress}
              />
            </InputField>

            <InputField label="রেফারেল কোড (ঐচ্ছিক)" icon="card-giftcard">
              <TextInput
                style={s.textInput}
                placeholder="বন্ধুর রেফারেল কোড"
                placeholderTextColor={colors.onSurface + '55'}
                value={referralCode}
                onChangeText={setReferralCode}
                autoCapitalize="characters"
              />
            </InputField>

            <InputField label="পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)" icon="lock" error={errors.password}>
              <TextInput
                style={[s.textInput, { flex: 1 }]}
                placeholder="নিরাপদ পাসওয়ার্ড দিন"
                placeholderTextColor={colors.onSurface + '55'}
                value={password}
                onChangeText={t => { setPassword(t); if (errors.password) setErrors(p => ({ ...p, password: !t.trim() || t.length < 6 })); }}
                secureTextEntry={!showPass}
              />
              <TouchableOpacity onPress={() => setShowPass(p => !p)} style={{ paddingLeft: 8 }}>
                <MaterialIcons name={showPass ? 'visibility-off' : 'visibility'} size={20} color={colors.onSurface + '66'} />
              </TouchableOpacity>
            </InputField>

            <TouchableOpacity style={[s.btn, { marginTop: 8 }]} onPress={handleRegister} disabled={loading} activeOpacity={0.85}>
              {loading
                ? <ActivityIndicator color="#fff" />
                : (
                  <View style={s.btnInner}>
                    <MaterialIcons name="how-to-reg" size={20} color="#fff" />
                    <Text style={s.btnText}>নিবন্ধন করুন</Text>
                  </View>
                )}
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <View style={s.footer}>
            <Text style={s.footerText}>আগেই অ্যাকাউন্ট আছে? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={s.footerLink}>লগইন করুন</Text>
            </TouchableOpacity>
          </View>

        </ScrollView>
        <AdBanner />
      </View>

      {/* District Modal */}
      <Modal visible={showDistricts} transparent animationType="slide" onRequestClose={() => setShowDistricts(false)} onShow={() => setDistrictSearch('')}>
        <View style={s.modalOverlay}>
          <View style={s.modalSheet}>
            <View style={s.modalHandle} />
            <View style={s.modalHeader}>
              <Text style={s.modalTitle}>জেলা নির্বাচন করুন</Text>
              <TouchableOpacity onPress={() => setShowDistricts(false)} style={s.modalClose}>
                <MaterialIcons name="close" size={22} color={colors.onSurface} />
              </TouchableOpacity>
            </View>
            <View style={s.searchRow}>
              <MaterialIcons name="search" size={20} color={colors.onSurface + '66'} style={{ marginRight: 8 }} />
              <TextInput
                style={s.searchInput}
                placeholder="জেলা খুঁজুন..."
                placeholderTextColor={colors.onSurface + '55'}
                value={districtSearch}
                onChangeText={setDistrictSearch}
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
            <FlatList
              data={filteredDistricts}
              keyExtractor={(item) => String(item.data_id)}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[s.modalItem, item.data_id === districtId && s.modalItemActive]}
                  onPress={() => { setDistrictId(item.data_id); setShowDistricts(false); setErrors(p => ({ ...p, district: false })); }}
                >
                  <Text style={[s.modalItemText, item.data_id === districtId && s.modalItemTextActive]}>
                    {item.name}{item.name_en ? ` (${item.name_en})` : ''}
                  </Text>
                  {item.data_id === districtId && <MaterialIcons name="check-circle" size={20} color={colors.primary} />}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = (colors) => StyleSheet.create({
  scroll: { flexGrow: 1, padding: 20, paddingTop: 30 },
  centerContent: { flexGrow: 1, padding: 20, paddingTop: 40 },

  header: { alignItems: 'center', marginBottom: 24 },
  avatarCircle: {
    width: 88, height: 88, borderRadius: 44,
    backgroundColor: colors.primary + '15',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 12,
  },
  appName: { fontSize: 20, fontWeight: '800', color: colors.primary, marginBottom: 4 },
  welcome: { fontSize: 13, color: colors.onSurface, opacity: 0.55 },

  card: {
    backgroundColor: colors.surface, borderRadius: 20, padding: 20, marginBottom: 16,
    elevation: 2, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 2 },
  },
  cardTitle: { fontSize: 18, fontWeight: '700', color: colors.onSurface, marginBottom: 20 },

  textInput: { flex: 1, fontSize: 14, color: colors.onSurface, paddingVertical: 10 },

  sectionLabel: { fontSize: 13, fontWeight: '600', color: colors.onSurface, opacity: 0.65, marginBottom: 8 },

  genderRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  genderBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, paddingVertical: 10, borderRadius: 12,
    backgroundColor: colors.background, borderWidth: 1, borderColor: colors.onSurface + '15',
  },
  genderActive: { borderColor: colors.primary, backgroundColor: colors.primary + '12' },
  genderText: { fontSize: 13, color: colors.onSurface, opacity: 0.5 },
  genderTextActive: { color: colors.primary, fontWeight: '700', opacity: 1 },

  districtBtn: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: 12, borderWidth: 1, borderColor: colors.onSurface + '15',
    paddingHorizontal: 12, minHeight: 50, marginBottom: 12,
  },
  districtBtnError: { borderColor: '#e53935' },
  districtText: { flex: 1, fontSize: 14, color: colors.onSurface },
  districtPlaceholder: { color: colors.onSurface + '55' },

  btn: { backgroundColor: colors.primary, borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  btnInner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700' },

  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  footerText: { fontSize: 14, color: colors.onSurface, opacity: 0.6 },
  footerLink: { fontSize: 14, color: colors.primary, fontWeight: '700' },

  // Success / existing user
  successCircle: {
    width: 96, height: 96, borderRadius: 48,
    backgroundColor: '#F0FDF4', alignItems: 'center', justifyContent: 'center',
    alignSelf: 'center', marginBottom: 16,
  },
  successTitle: { fontSize: 22, fontWeight: '800', color: colors.onSurface, textAlign: 'center', marginBottom: 6 },
  successSub: { fontSize: 14, color: colors.onSurface, opacity: 0.6, textAlign: 'center', marginBottom: 24 },

  refBox: {
    backgroundColor: '#F0FDF4', borderRadius: 16, padding: 20,
    borderWidth: 1, borderColor: '#86EFAC', alignItems: 'center', marginBottom: 24,
  },
  refLabel: { fontSize: 13, color: '#166534', marginBottom: 8 },
  refCode: { fontSize: 28, fontWeight: '800', color: '#16A34A', letterSpacing: 3 },
  refHint: { fontSize: 12, color: '#166534', marginTop: 8, textAlign: 'center', opacity: 0.75 },

  infoCard: {
    backgroundColor: colors.surface, borderRadius: 16, marginBottom: 24,
    overflow: 'hidden',
  },
  infoRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 16 },
  infoRowBorder: { borderTopWidth: 1, borderTopColor: colors.onSurface + '10' },
  infoLabel: { fontSize: 11, color: colors.onSurface, opacity: 0.5, marginBottom: 2 },
  infoValue: { fontSize: 14, color: colors.onSurface, fontWeight: '600' },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: colors.background, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    maxHeight: '65%', paddingBottom: 30,
  },
  modalHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: colors.onSurface + '30', alignSelf: 'center', marginTop: 10 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14 },
  modalTitle: { fontSize: 17, fontWeight: '700', color: colors.onSurface },
  modalClose: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  searchRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.surface, borderRadius: 12,
    paddingHorizontal: 14, marginHorizontal: 16, marginBottom: 8, minHeight: 46,
  },
  searchInput: { flex: 1, fontSize: 14, color: colors.onSurface, paddingVertical: 8 },
  modalItem: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: 13, paddingHorizontal: 20,
    borderBottomWidth: 0.5, borderBottomColor: colors.onSurface + '12',
  },
  modalItemActive: { backgroundColor: colors.primary + '10' },
  modalItemText: { fontSize: 15, color: colors.onSurface },
  modalItemTextActive: { color: colors.primary, fontWeight: '700' },
});
