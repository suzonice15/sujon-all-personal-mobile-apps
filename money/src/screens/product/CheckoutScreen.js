import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Alert, StyleSheet, ActivityIndicator, KeyboardAvoidingView, Keyboard } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useHeaderHeight } from '@react-navigation/elements';
import { useCart } from '../../context/CartContext';
import { getCheckoutSettings, readProducts, syncProducts } from '../../api/productApi';
import { refreshCart } from '../../utils/cartLine';
import { getPayment } from '../../utils/orderPayment';
import { getTotalCoins } from '../../db/coins';
import { getDeviceId, getTotalPoints } from '../../db/earnings';
import { clearPendingOrder, readPendingOrder, recordOrder, savePendingOrder } from '../../db/orders';
import { buildOrderRequest, isSurelyNotPlaced, sendOrder } from '../../api/orderApi';
import useOnlineStatus from '../competition/useOnlineStatus';
import { useCoins } from '../../context/CoinsContext';
import { usePoints } from '../../context/PointsContext';
import { BALANCE_PAYMENT_ENABLED } from '../../config/url';
import ProductImage from '../../components/product/ProductImage';
import AdBanner from '../../components/ads/AdBanner';
import { toBn } from '../competition/formatDate';

const bnDigits = '০১২৩৪৫৬৭৮৯';
// accepts Bangla digits, spaces, dashes and +88 in front
const cleanPhone = (value) => value
  .replace(/[০-৯]/g, (d) => bnDigits.indexOf(d))
  .replace(/[\s-]/g, '')
  .replace(/^\+?88/, '');

function Section({ icon, title, children }) {
  return (
    <View style={s.section}>
      <View style={s.sectionHeader}>
        <View style={s.sectionIcon}>
          <MaterialIcons name={icon} size={17} color="#4F46E5" />
        </View>
        <Text style={s.sectionTitle}>{title}</Text>
      </View>
      {children}
    </View>
  );
}

function Field({ icon, error, multiline, ...props }) {
  return (
    <View style={s.field}>
      <View style={[s.inputBox, multiline && s.inputBoxArea, error && s.inputError]}>
        <MaterialIcons name={icon} size={19} color="#9CA3AF" style={multiline && s.areaIcon} />
        <TextInput style={[s.input, multiline && s.inputArea]} placeholderTextColor="#9CA3AF" multiline={multiline} {...props} />
      </View>
      {!!error && <Text style={s.errorText}>{error}</Text>}
    </View>
  );
}

// accepts Bangla and English digits
const toNumber = (value) => Number(value.replace(/[০-৯]/g, (d) => bnDigits.indexOf(d)).replace(/\D/g, '')) || 0;

// Coins or points, one of the two: choose it, then say how many to use
function BalancePay({ label, icon, unit, note, usable, on, onToggle, value, onChangeValue, max, used, taka }) {
  const active = on && usable;
  return (
    <View style={[s.payment, active && s.areaActive, !usable && s.paymentOff]}>
      <TouchableOpacity style={s.paymentHead} onPress={onToggle} disabled={!usable} activeOpacity={0.8}>
        <MaterialIcons name={active ? 'radio-button-checked' : 'radio-button-unchecked'} size={21} color={active ? '#4F46E5' : '#C4C9D4'} />
        <View style={s.lineBody}>
          <Text style={s.paymentTitle}>{label}</Text>
          <Text style={s.paymentNote}>{note}</Text>
        </View>
        <MaterialIcons name={icon} size={22} color={usable ? '#4F46E5' : '#9CA3AF'} />
      </TouchableOpacity>
      {active && (
        <>
          <View style={s.amountRow}>
            <TextInput
              style={s.amountInput}
              value={value}
              onChangeText={onChangeValue}
              keyboardType="number-pad"
              maxLength={10}
              placeholder={`কত ${unit} দেবেন`}
              placeholderTextColor="#9CA3AF"
              selectTextOnFocus
            />
            <TouchableOpacity style={s.maxBtn} onPress={() => onChangeValue(String(max))}>
              <Text style={s.maxText}>সর্বোচ্চ</Text>
            </TouchableOpacity>
          </View>
          <Text style={s.amountNote}>
            ব্যবহার হবে {toBn(used)} {unit} = ৳{toBn(taka)}
            {toNumber(value) > max ? ` • সর্বোচ্চ ${toBn(max)}` : toNumber(value) > used ? ' • পূর্ণ টাকায় হিসাব হয়' : ''}
          </Text>
        </>
      )}
    </View>
  );
}

function SummaryRow({ label, value, green }) {
  return (
    <View style={s.summaryRow}>
      <Text style={s.summaryLabel}>{label}</Text>
      <Text style={[s.summaryValue, green && s.green]}>{value}</Text>
    </View>
  );
}

export default function CheckoutScreen({ navigation }) {
  const { items, removeItem, refreshItems } = useCart();
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const lines = items;

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [orderNote, setOrderNote] = useState('');
  const [errors, setErrors] = useState({});
  const [charges, setCharges] = useState(null);
  const [chargeFailed, setChargeFailed] = useState(false);
  const [area, setArea] = useState(null);

  // 'coin', 'point' or null for cash only: never both
  const [payWith, setPayWith] = useState(null);
  const [coinText, setCoinText] = useState('');
  const [pointText, setPointText] = useState('');
  const [balance, setBalance] = useState({ coins: 0, points: 0 });
  const placing = useRef(false);
  const { refreshCoins } = useCoins();
  const { refreshPoints } = usePoints();

  const loadCharges = useCallback(() => {
    setChargeFailed(false);
    getCheckoutSettings()
      .then((result) => {
        setCharges(result);
        setArea((chosen) => chosen || result.defaultArea);
      })
      .catch((error) => {
        console.log('Delivery charge load failed:', error?.message);
        setChargeFailed(true);
      });
  }, []);
  useEffect(() => { loadCharges(); }, [loadCharges]);

  const [typing, setTyping] = useState(false);
  useEffect(() => {
    const shown = Keyboard.addListener('keyboardDidShow', () => setTyping(true));
    const hidden = Keyboard.addListener('keyboardDidHide', () => setTyping(false));
    return () => { shown.remove(); hidden.remove(); };
  }, []);

  // The cart keeps what a product looked like when it was added. Here it is made again from the latest data.
  const [checking, setChecking] = useState(true);
  const [priceNotice, setPriceNotice] = useState(false);
  const cartNow = useRef(items);
  cartNow.current = items;
  const [priceRound, setPriceRound] = useState(0);

  useEffect(() => {
    let active = true;
    setChecking(true);
    (async () => {
      const lists = ['all', 'home'];
      const results = await Promise.allSettled(lists.map((list) => syncProducts(list, true)));
      // without any new answer the cart stays as it is
      if (results.every((r) => r.status === 'rejected')) return;
      const products = [];
      // a list that was just loaded wins over one that could not be
      for (const i of [0, 1].sort((a, b) => (results[a].status === 'fulfilled') - (results[b].status === 'fulfilled'))) {
        products.push(...await readProducts(lists[i]));
      }
      if (!active) return;
      setPriceNotice(refreshCart(cartNow.current, products).priceChanged);
      refreshItems(products);
    })()
      .catch((error) => console.log('Cart refresh failed:', error?.message))
      .finally(() => { if (active) setChecking(false); });
    return () => { active = false; };
  }, [refreshItems, priceRound]);

  // an order needs the internet: it is saved on the server before anything is taken from the balance
  const { online, check } = useOnlineStatus(true);
  // an order that was sent without learning what happened to it. undefined until read.
  const [pending, setPending] = useState(undefined);
  const [sending, setSending] = useState(false);
  useEffect(() => {
    readPendingOrder()
      .then(setPending)
      .catch((error) => console.log('Pending order read failed:', error?.message));
  }, []);

  // while an order is on its way the page is kept: back does nothing, and a tab press does not reset it
  useEffect(() => navigation.addListener('beforeRemove', (event) => {
    if (placing.current) event.preventDefault();
  }), [navigation]);
  useEffect(() => { navigation.setParams({ inProgress: sending }); }, [navigation, sending]);

  const readBalance = useCallback(async () => {
    const [coins, points] = await Promise.all([getTotalCoins(), getTotalPoints()]);
    return { coins, points };
  }, []);
  useEffect(() => {
    readBalance().then(setBalance).catch((error) => console.log('Balance read failed:', error?.message));
  }, [readBalance]);

  const subtotal = lines.reduce((sum, item) => sum + item.price * item.qty, 0);
  const commission = lines.reduce((sum, item) => sum + (item.commission || 0) * item.qty, 0);
  const pointLimit = lines.reduce((sum, item) => sum + (item.pointMax || 0) * item.qty, 0);
  // as on the website: one product with free delivery makes the delivery of the whole order free
  const free = lines.some((item) => item.freeDeliveryLine);
  const charge = free ? 0 : charges && area ? Math.round(area === 'inside' ? charges.insideDhaka : charges.outsideDhaka) : null;
  const total = subtotal + (charge || 0);

  const outdated = lines.some((item) => item.changed);
  const ready = charge !== null && !checking && !outdated;
  const wanted = {
    wantCoins: BALANCE_PAYMENT_ENABLED && payWith === 'coin' ? toNumber(coinText) : 0,
    wantPoints: BALANCE_PAYMENT_ENABLED && payWith === 'point' ? toNumber(pointText) : 0,
  };
  const paymentFor = (money, want = wanted) => getPayment({
    total,
    coinRate: charges?.coinRate || 0,
    pointRate: charges?.pointRate || 0,
    pointLimit,
    coinBalance: money.coins,
    pointBalance: money.points,
    ...want,
  });
  const pay = paymentFor(balance);
  // the most of each that this order allows
  const limits = paymentFor(balance, {});
  const canPoint = BALANCE_PAYMENT_ENABLED && ready && limits.maxPoints > 0;
  const canCoin = BALANCE_PAYMENT_ENABLED && ready && limits.maxCoins > 0;

  // choosing one drops the other and starts with the most that can be used; pressing it again goes back to cash
  const choose = (key) => {
    if (payWith === key) {
      setPayWith(null);
      return;
    }
    if (key === 'coin') setCoinText(String(limits.maxCoins));
    else setPointText(String(limits.maxPoints));
    setPayWith(key);
  };

  // the line under coins or points: what is there, or why it cannot be used
  const balanceNote = (key) => {
    const have = key === 'coin' ? balance.coins : balance.points;
    const unit = key === 'coin' ? 'কয়েন' : 'পয়েন্ট';
    const rate = key === 'coin' ? charges?.coinRate : charges?.pointRate;
    if (!BALANCE_PAYMENT_ENABLED) return 'শীঘ্রই আসছে';
    if (!charges || !ready) return 'হিসাব আনা হচ্ছে';
    if (!rate) return 'এখনো চালু হয়নি';
    if (key === 'point' && pointLimit <= 0) return 'এই পণ্যে পয়েন্ট ব্যবহার করা যায় না';
    if (have < rate) return `আছে ${toBn(have)} ${unit} • কমপক্ষে ${toBn(rate)} লাগে`;
    return `আছে ${toBn(have)} ${unit} • ${toBn(rate)} ${unit} = ৳১`;
  };

  const areas = [
    { key: 'inside', label: 'ঢাকার ভিতরে', price: charges?.insideDhaka },
    { key: 'outside', label: 'ঢাকার বাইরে', price: charges?.outsideDhaka },
  ];

  // Sends an order that is saved as pending. Coins or points are taken off only after the server has saved it.
  const submit = async (order, isRetry) => {
    placing.current = true;
    setSending(true);
    try {
      const result = await sendOrder(order.request);
      await recordOrder(result, order);
      refreshCoins();
      refreshPoints();
      const parts = [
        result.point_used > 0 && `পয়েন্ট ${toBn(result.point_used)}`,
        result.coin_used > 0 && `কয়েন ${toBn(result.coin_used)}`,
        result.cash_amount > 0 && 'ক্যাশ',
      ].filter(Boolean);
      const success = {
        invoice: result.invoice_id,
        total: result.cash_amount,
        count: order.lineIds.length,
        payment: parts.join(' + '),
        address: order.request.address,
        note: order.request.note,
      };
      placing.current = false;
      setPending(null);
      // only what was ordered leaves the cart; something added meanwhile stays
      order.lineIds.forEach(removeItem);
      navigation.replace('OrderSuccess', success);
    } catch (error) {
      console.log('Order failed:', error?.code, error?.message);
      placing.current = false;
      setSending(false);
      if (isSurelyNotPlaced(error.code, isRetry)) {
        await clearPendingOrder().catch(() => {});
        setPending(null);
      } else {
        setPending(order);
      }
      if (error.code === 'price_changed') {
        setPriceRound((round) => round + 1);
        loadCharges();
      }
      Alert.alert(error.code === 'unknown' ? 'যাচাই করা যায়নি' : 'অর্ডার হয়নি', error.code ? error.message : 'ফোনে হিসাব সংরক্ষণ করা যায়নি, আবার চেষ্টা করুন');
    }
  };

  const retryPending = async () => {
    if (placing.current || !pending) return;
    if (!(await check())) {
      Alert.alert('ইন্টারনেট নেই', 'ইন্টারনেট সংযোগ চালু করে আবার চেষ্টা করুন');
      return;
    }
    submit(pending, true);
  };

  const handleOrder = async () => {
    if (placing.current) return;
    const found = {};
    if (!name.trim()) found.name = 'আপনার নাম লিখুন';
    if (!/^01[3-9]\d{8}$/.test(cleanPhone(phone))) found.phone = '১১ সংখ্যার সঠিক মোবাইল নম্বর লিখুন';
    if (!address.trim()) found.address = 'পুরো ঠিকানা লিখুন';
    setErrors(found);
    if (Object.keys(found).length) {
      Alert.alert('তথ্য দিন', Object.values(found).join('\n'));
      return;
    }

    placing.current = true;
    setSending(true);
    const stop = (title, message) => {
      placing.current = false;
      setSending(false);
      Alert.alert(title, message);
    };
    try {
      if (!(await check())) {
        stop('ইন্টারনেট নেই', 'অর্ডার করতে ইন্টারনেট সংযোগ লাগবে');
        return;
      }
      // the balance is read again, as it may have changed since the page opened
      const latest = await readBalance();
      const final = paymentFor(latest);
      if (final.coins !== pay.coins || final.points !== pay.points) {
        setBalance(latest);
        stop('ব্যালেন্স বদলেছে', 'নতুন হিসাব দেখে আবার কনফার্ম করুন');
        return;
      }
      const order = {
        request: buildOrderRequest({
          deviceId: await getDeviceId(),
          name: name.trim(),
          phone: cleanPhone(phone),
          address: address.trim(),
          note: orderNote.trim(),
          area,
          lines,
          pay: final,
        }),
        lineIds: lines.map((line) => line.id),
        // for the order history, as the customer saw it
        items: lines.map((line) => ({ name: line.title, qty: line.qty, total: line.price * line.qty })),
      };
      // saved first: if the app closes now, the order can still be finished
      await savePendingOrder(order);
      await submit(order, false);
    } catch (error) {
      console.log('Order could not be prepared:', error?.message);
      stop('সমস্যা হয়েছে', 'অর্ডার পাঠানো যায়নি, আবার চেষ্টা করুন');
    }
  };

  const pendingCard = pending ? (
    <View style={s.pendingCard}>
      <Text style={s.pendingTitle}>আগের একটি অর্ডার যাচাই করা বাকি</Text>
      <Text style={s.pendingText}>সেটি হয়েছে কিনা নিশ্চিত হওয়া যায়নি। যাচাই না করা পর্যন্ত নতুন অর্ডার করা যাবে না। এতে একই অর্ডার দুবার হবে না।</Text>
      <TouchableOpacity style={[s.pendingBtn, (sending || !online) && s.orderBtnOff]} disabled={sending || !online} onPress={retryPending}>
        <Text style={s.orderBtnText}>{sending ? 'যাচাই করা হচ্ছে…' : online ? 'যাচাই করুন' : 'ইন্টারনেট সংযোগ নেই'}</Text>
      </TouchableOpacity>
    </View>
  ) : null;

  if (!lines.length) {
    return (
      <View style={[s.container, s.empty]}>
        {pendingCard}
        <MaterialIcons name="shopping-cart" size={64} color="#D1D5DB" />
        <Text style={s.emptyText}>কার্টে কোনো প্রোডাক্ট নেই</Text>
      </View>
    );
  }

  // nothing new is ordered while an earlier order is still open
  const canOrder = ready && online && !sending && pending === null;
  const buttonText = !online
    ? 'ইন্টারনেট সংযোগ নেই'
    : sending
      ? 'অর্ডার পাঠানো হচ্ছে…'
      : checking
        ? 'দাম যাচাই করা হচ্ছে…'
        : `অর্ডার কনফার্ম করুন${ready ? ` • ক্যাশ ৳${toBn(pay.payable)}` : ''}`;

  // The keyboard padding works only while typing: on Android it can stay behind after the keyboard closes,
  // leaving the confirm button hanging above the bottom
  return (
    <KeyboardAvoidingView style={s.container} behavior="padding" enabled={typing} keyboardVerticalOffset={headerHeight}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        {pendingCard}
        {priceNotice && <Text style={s.notice}>কিছু পণ্যের দাম বদলেছে। নতুন দাম দেখে অর্ডার করুন।</Text>}
        <Section icon="shopping-bag" title={`আপনার অর্ডার (${toBn(lines.length)}টি)`}>
          {lines.map((item, index) => (
            <View key={item.id} style={[s.line, index > 0 && s.lineBorder]}>
              <ProductImage uri={item.image} style={s.lineImage} iconSize={22} />
              <View style={s.lineBody}>
                <Text style={s.lineTitle} numberOfLines={2}>{item.title}</Text>
                <Text style={s.lineMeta}>
                  ৳{toBn(item.price)}{item.fixedQty ? ' • প্যাকেজ' : ` × ${toBn(item.qty)}`}
                </Text>
                {item.freeDeliveryLine && <Text style={s.lineFree}>ডেলিভারি ফ্রি</Text>}
                {item.changed && <Text style={s.errorText}>পণ্যটি বদলেছে। কার্ট থেকে সরিয়ে আবার যোগ করুন।</Text>}
              </View>
              <Text style={s.lineTotal}>৳{toBn(item.price * item.qty)}</Text>
            </View>
          ))}
        </Section>

        <Section icon="location-on" title="ডেলিভারি ঠিকানা">
          <Field icon="person" placeholder="আপনার নাম" value={name} onChangeText={setName} maxLength={100} error={errors.name} />
          <Field icon="phone" placeholder="মোবাইল নম্বর (01XXXXXXXXX)" value={phone} onChangeText={setPhone} keyboardType="phone-pad" maxLength={16} error={errors.phone} />
          <Field icon="home" placeholder="পুরো ঠিকানা (গ্রাম/রাস্তা, থানা, জেলা)" value={address} onChangeText={setAddress} maxLength={255} multiline error={errors.address} />
          <Field icon="edit-note" placeholder="অর্ডার সম্পর্কে নোট (ঐচ্ছিক)" value={orderNote} onChangeText={setOrderNote} maxLength={120} multiline />
        </Section>

        {free ? (
          <View style={s.freeNote}>
            <MaterialIcons name="local-shipping" size={20} color="#047857" />
            <Text style={s.freeNoteText}>এই অর্ডারে ডেলিভারি ফ্রি</Text>
          </View>
        ) : (
          <Section icon="local-shipping" title="ডেলিভারি এলাকা">
            <View style={s.areaRow}>
              {areas.map((option) => {
                const active = area === option.key;
                return (
                  <TouchableOpacity key={option.key} style={[s.areaCard, active && s.areaActive]} onPress={() => setArea(option.key)} activeOpacity={0.8}>
                    <MaterialIcons name={active ? 'radio-button-checked' : 'radio-button-unchecked'} size={18} color={active ? '#4F46E5' : '#C4C9D4'} />
                    <View>
                      <Text style={[s.areaLabel, active && s.areaLabelActive]}>{option.label}</Text>
                      <Text style={s.areaPrice}>{charges ? `৳${toBn(option.price)}` : '—'}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Section>
        )}
        {!charges && (
          chargeFailed ? (
            <TouchableOpacity style={s.retry} onPress={loadCharges}>
              <Text style={s.errorText}>ডেলিভারি চার্জ ও পেমেন্টের হিসাব আনা যায়নি। আবার চেষ্টা করতে চাপুন</Text>
            </TouchableOpacity>
          ) : <ActivityIndicator color="#4F46E5" style={s.retry} />
        )}

        <Section icon="account-balance-wallet" title="পেমেন্ট">
          <Text style={s.payHint}>কয়েন বা পয়েন্ট, যেকোনো একটি ব্যবহার করা যাবে</Text>
          <View style={[s.payment, s.cashRow]}>
            <MaterialIcons name="payments" size={21} color="#047857" />
            <View style={s.lineBody}>
              <Text style={s.paymentTitle}>ক্যাশ অন ডেলিভারি</Text>
              <Text style={s.paymentNote}>বাকি টাকা পণ্য হাতে পেয়ে দিন</Text>
            </View>
            <Text style={s.cashValue}>{ready ? `৳${toBn(pay.payable)}` : '—'}</Text>
          </View>
          <BalancePay
            label="কয়েন দিয়ে কিনুন"
            icon="monetization-on"
            unit="কয়েন"
            note={balanceNote('coin')}
            usable={canCoin}
            on={payWith === 'coin'}
            onToggle={() => choose('coin')}
            value={coinText}
            onChangeValue={setCoinText}
            max={limits.maxCoins}
            used={pay.coins}
            taka={pay.coinTaka}
          />
          <BalancePay
            label="পয়েন্ট দিয়ে কিনুন"
            icon="stars"
            unit="পয়েন্ট"
            note={balanceNote('point')}
            usable={canPoint}
            on={payWith === 'point'}
            onToggle={() => choose('point')}
            value={pointText}
            onChangeValue={setPointText}
            max={limits.maxPoints}
            used={pay.points}
            taka={pay.pointTaka}
          />
        </Section>

        <Section icon="receipt-long" title="হিসাব">
          <SummaryRow label="পণ্যের দাম" value={`৳${toBn(subtotal)}`} />
          <SummaryRow label="ডেলিভারি চার্জ" value={free ? 'ফ্রি' : ready ? `৳${toBn(charge)}` : '—'} green={free} />
          {ready && (pay.points > 0 || pay.coins > 0) && (
            <>
              <SummaryRow label="মোট" value={`৳${toBn(total)}`} />
              {pay.points > 0 && <SummaryRow label={`পয়েন্ট (${toBn(pay.points)})`} value={`-৳${toBn(pay.pointTaka)}`} green />}
              {pay.coins > 0 && <SummaryRow label={`কয়েন (${toBn(pay.coins)})`} value={`-৳${toBn(pay.coinTaka)}`} green />}
            </>
          )}
          <View style={s.divider} />
          <View style={s.summaryRow}>
            <Text style={s.grandLabel}>{pay.points > 0 || pay.coins > 0 ? 'ক্যাশে দিতে হবে' : 'সর্বমোট'}</Text>
            <Text style={s.grandValue}>৳{toBn(ready ? pay.payable : total)}</Text>
          </View>
          {commission > 0 && (
            <View style={s.commissionRow}>
              <MaterialIcons name="card-giftcard" size={16} color="#047857" />
              <Text style={s.commissionText}>কমিশন ৳{toBn(commission)}</Text>
            </View>
          )}
        </Section>

        <AdBanner style={s.ad} />
      </ScrollView>

      {/* hidden with the keyboard open, or it would ride up on top of it and cover the form */}
      {!typing && (
        <View style={[s.bottomBar, { paddingBottom: insets.bottom + 10 }]}>
          <TouchableOpacity style={[s.orderBtn, !canOrder && s.orderBtnOff]} disabled={!canOrder} onPress={handleOrder} activeOpacity={0.85}>
            {sending ? <ActivityIndicator color="#fff" /> : <MaterialIcons name={online ? 'check-circle' : 'wifi-off'} size={21} color="#fff" />}
            <Text style={s.orderBtnText}>
              {buttonText}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F8' },
  content: { padding: 14, paddingBottom: 4 },
  empty: { alignItems: 'center', justifyContent: 'center' },
  emptyText: { fontSize: 15, color: '#9CA3AF', marginTop: 12 },

  section: { backgroundColor: '#fff', borderRadius: 16, padding: 14, marginBottom: 12 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 9 },
  sectionIcon: { width: 30, height: 30, borderRadius: 10, backgroundColor: '#EEF2FF', alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: '#111827' },

  line: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  lineBorder: { borderTopWidth: 1, borderTopColor: '#F1F2F4' },
  lineImage: { width: 58, height: 58, borderRadius: 10 },
  lineBody: { flex: 1, marginHorizontal: 10 },
  lineTitle: { fontSize: 13, fontWeight: '700', color: '#1F2937' },
  lineMeta: { fontSize: 12, color: '#6B7280', marginTop: 3 },
  lineFree: { fontSize: 11, fontWeight: '800', color: '#047857', marginTop: 2 },
  lineTotal: { fontSize: 14, fontWeight: '800', color: '#111827' },

  field: { marginBottom: 10 },
  inputBox: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12,
    backgroundColor: '#F9FAFB', paddingHorizontal: 12, minHeight: 48,
  },
  inputBoxArea: { alignItems: 'flex-start' },
  inputError: { borderColor: '#EF4444' },
  areaIcon: { marginTop: 14 },
  input: { flex: 1, marginLeft: 9, paddingVertical: 10, fontSize: 14, color: '#111827' },
  inputArea: { minHeight: 76, textAlignVertical: 'top', paddingTop: 13 },
  errorText: { fontSize: 12, color: '#DC2626', marginTop: 4 },

  notice: { fontSize: 13, fontWeight: '700', color: '#92400E', backgroundColor: '#FEF3C7', borderRadius: 12, padding: 10, marginBottom: 12 },
  pendingCard: { backgroundColor: '#FEF3C7', borderRadius: 14, padding: 13, marginBottom: 12 },
  pendingTitle: { fontSize: 14, fontWeight: '800', color: '#92400E' },
  pendingText: { fontSize: 12, color: '#92400E', marginTop: 4, lineHeight: 18 },
  pendingBtn: { marginTop: 10, borderRadius: 10, backgroundColor: '#B45309', alignItems: 'center', paddingVertical: 11 },
  freeNote: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#E6F6F0', borderRadius: 14, paddingVertical: 11, marginBottom: 12 },
  freeNoteText: { fontSize: 14, fontWeight: '800', color: '#047857' },
  areaRow: { flexDirection: 'row', gap: 8 },
  areaCard: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 7, borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: 12, paddingVertical: 7, paddingHorizontal: 9 },
  areaActive: { borderColor: '#4F46E5', backgroundColor: '#F5F3FF' },
  areaLabel: { fontSize: 12, color: '#4B5563' },
  areaLabelActive: { color: '#312E81', fontWeight: '700' },
  areaPrice: { fontSize: 14, fontWeight: '800', color: '#111827' },
  retry: { alignItems: 'center', marginBottom: 12 },

  payHint: { fontSize: 12, color: '#6B7280', marginTop: -4, marginBottom: 9 },
  payment: { borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: 12, paddingVertical: 9, paddingHorizontal: 11, marginBottom: 8 },
  paymentHead: { flexDirection: 'row', alignItems: 'center' },
  paymentOff: { opacity: 0.55 },
  paymentTitle: { fontSize: 14, fontWeight: '700', color: '#1F2937' },
  paymentNote: { fontSize: 11, color: '#6B7280', marginTop: 1 },
  amountRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  amountInput: { flex: 1, height: 42, borderWidth: 1, borderColor: '#C7D2FE', borderRadius: 10, backgroundColor: '#fff', paddingHorizontal: 12, paddingVertical: 0, fontSize: 15, fontWeight: '700', color: '#111827' },
  maxBtn: { height: 42, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 10, backgroundColor: '#4F46E5' },
  maxText: { color: '#fff', fontSize: 12, fontWeight: '800' },
  amountNote: { fontSize: 12, color: '#047857', fontWeight: '700', marginTop: 6 },
  cashRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F0FAF6', borderColor: '#CDEBDD' },
  cashValue: { fontSize: 16, fontWeight: '800', color: '#047857' },

  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 7 },
  summaryLabel: { fontSize: 13, color: '#6B7280' },
  summaryValue: { fontSize: 14, fontWeight: '700', color: '#1F2937' },
  green: { color: '#047857' },
  divider: { height: 1, backgroundColor: '#EEF0F3', marginVertical: 6 },
  grandLabel: { fontSize: 15, fontWeight: '800', color: '#111827' },
  grandValue: { fontSize: 21, fontWeight: '800', color: '#4F46E5' },
  commissionRow: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#E6F6F0', borderRadius: 10, padding: 9, marginTop: 4 },
  commissionText: { fontSize: 13, fontWeight: '800', color: '#047857' },
  ad: { marginVertical: 8 },

  bottomBar: { backgroundColor: '#fff', paddingHorizontal: 14, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#EBEDF0' },
  orderBtn: { height: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 14, backgroundColor: '#059669' },
  orderBtnOff: { backgroundColor: '#9CA3AF' },
  orderBtnText: { color: '#fff', fontSize: 15, fontWeight: '800' },
});
