import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useTheme } from 'react-native-paper';

// Asks for the password of the other apps' accounts, once. Open while `apps` is a list of app names.
export default function TransferPasswordModal({ apps, error, busy, onSubmit, onClose }) {
  const { colors } = useTheme();
  const s = styles(colors);
  const [password, setPassword] = useState('');
  useEffect(() => { if (!apps) setPassword(''); }, [apps]);

  return (
    <Modal visible={!!apps} transparent animationType="fade" onRequestClose={onClose}>
      <View style={s.shade}>
        <View style={s.box}>
          <Text style={s.title}>অন্য অ্যাপের কয়েন আনুন</Text>
          <Text style={s.text}>
            {apps?.join(', ')} অ্যাপে আপনার এই ইমেইলের অ্যাকাউন্ট আছে। কয়েন আনতে সেই অ্যাপের পাসওয়ার্ড দিন।
          </Text>
          <Text style={s.warn}>একবার আনলে সেই অ্যাপ থেকে আর উইথড্র করা যাবে না।</Text>
          <TextInput
            style={s.input}
            value={password}
            onChangeText={setPassword}
            placeholder="পাসওয়ার্ড"
            placeholderTextColor="#999"
            secureTextEntry
            autoCapitalize="none"
          />
          {!!error && <Text style={s.error}>{error}</Text>}
          <View style={s.row}>
            <TouchableOpacity style={s.later} onPress={onClose} disabled={busy}>
              <Text style={s.laterText}>পরে</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[s.send, (!password || busy) && s.off]} onPress={() => onSubmit(password)} disabled={!password || busy}>
              {busy ? <ActivityIndicator size="small" color="#fff" /> : <Text style={s.sendText}>কয়েন আনুন</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = (colors) => StyleSheet.create({
  shade: { flex: 1, backgroundColor: '#00000088', justifyContent: 'center', padding: 24 },
  box: { backgroundColor: colors.background, borderRadius: 18, padding: 18, gap: 10 },
  title: { fontSize: 17, fontWeight: '800', color: colors.onSurface },
  text: { fontSize: 13, color: colors.onSurface, lineHeight: 20 },
  warn: { fontSize: 12, fontWeight: '700', color: '#D97706' },
  input: { borderWidth: 1, borderColor: '#9CA3AF66', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, color: colors.onSurface, fontSize: 14 },
  error: { fontSize: 12, color: '#DC2626' },
  row: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 12 },
  later: { paddingHorizontal: 12, paddingVertical: 9 },
  laterText: { fontSize: 14, fontWeight: '700', color: colors.onSurface, opacity: 0.6 },
  send: { backgroundColor: '#0F766E', borderRadius: 12, paddingHorizontal: 18, paddingVertical: 10, minWidth: 110, alignItems: 'center' },
  sendText: { fontSize: 14, fontWeight: '800', color: '#fff' },
  off: { opacity: 0.5 },
});
