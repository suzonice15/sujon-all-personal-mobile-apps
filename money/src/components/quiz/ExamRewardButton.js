import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, ToastAndroid, TouchableOpacity } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import ConfirmWatchAdModal from '../ConfirmWatchAdModal';
import useAdRewarded from '../ads/AdRewarded';
import { useCoins } from '../../context/CoinsContext';
import { addCoins } from '../../db/coins';
import { addEarning } from '../../db/earnings';
import { getCooldown, getLastClaimTime, setCooldown, setLastClaimTime } from '../../db/settings';
import { ADMOB_ENABLED, story_detail_per_box } from '../../config/url';
import { toBn } from '../../utils/helper';

// The same reward as the other quizzes: points for the right answers, coins after a video ad
export default function ExamRewardButton({ right, title }) {
  const { refreshCoins } = useCoins();
  const [claimed, setClaimed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0);
  const [asking, setAsking] = useState(false);
  const cooldown = useRef(60);
  const pointsAdded = useRef(false);
  const points = right * 10;

  const giveCoins = async () => {
    await addCoins(story_detail_per_box, 'কুইজ পুরস্কার');
    await refreshCoins();
    await setCooldown(cooldown.current);
    await setLastClaimTime();
    setClaimed(true);
    setBusy(false);
    ToastAndroid.show(`${story_detail_per_box} কয়েন ও ${points} পয়েন্ট পেয়েছেন!`, ToastAndroid.SHORT);
  };

  const { showAd } = useAdRewarded(giveCoins);

  useEffect(() => {
    (async () => {
      cooldown.current = await getCooldown();
      const last = await getLastClaimTime();
      if (last > 0) setWait(Math.max(0, cooldown.current - Math.floor((Date.now() - last) / 1000)));
    })();
  }, []);

  useEffect(() => {
    if (wait <= 0) return undefined;
    const timer = setTimeout(() => setWait((was) => was - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const claim = async () => {
    setAsking(false);
    if (!pointsAdded.current) {
      pointsAdded.current = true;
      await addEarning(title, 'কুইজ পরীক্ষা', points);
    }
    setBusy(true);
    if (!showAd()) {
      setBusy(false);
      if (!ADMOB_ENABLED) giveCoins();
      else ToastAndroid.show('বিজ্ঞাপন লোড হচ্ছে, আবার চেষ্টা করুন', ToastAndroid.SHORT);
    }
  };

  if (!right) return null;
  const off = claimed || busy || wait > 0;
  const reward = `${toBn(points)} পয়েন্ট + ${toBn(story_detail_per_box)} কয়েন`;

  return (
    <>
      <TouchableOpacity style={[s.button, off && s.off]} disabled={off} onPress={() => setAsking(true)} accessibilityRole="button">
        <MaterialIcons name="monetization-on" size={20} color="#059669" />
        <Text style={s.text}>
          {busy ? 'লোড হচ্ছে...' : claimed ? `পেয়েছেন ${reward}` : wait > 0 ? `অপেক্ষা করুন ${toBn(wait)} সেকেন্ড` : `পুরস্কার নিন (${reward})`}
        </Text>
      </TouchableOpacity>
      <ConfirmWatchAdModal
        visible={asking}
        onClose={() => setAsking(false)}
        onConfirm={claim}
        title="ভিডিও দেখে পুরস্কার সংগ্রহ করবেন?"
        amountText={`+${reward}`}
        subtitle="একটি ভিডিও বিজ্ঞাপন দেখে পুরস্কার সংগ্রহ করুন"
      />
    </>
  );
}

const s = StyleSheet.create({
  button: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: '#05966922', borderRadius: 12, paddingVertical: 12, marginBottom: 10 },
  off: { opacity: 0.55 },
  text: { fontSize: 14, fontWeight: '800', color: '#059669' },
});
