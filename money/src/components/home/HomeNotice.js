import React, { useCallback, useState } from 'react';
import { Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from 'react-native-paper';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { readNotice, refreshNotice } from '../../db/notices';

// where each link chosen in the admin panel leads
const LINKS = {
  quiz: ['Quize'],
  competition: ['CompetitionTab'],
  products: ['ProductList'],
  referral: ['Profile', { screen: 'Referral', initial: false }],
  other_apps: ['OtherApps'],
};

const SHORT_LETTERS = 100;

// The first letters of a long text, cut between words so no word or vowel sign is broken
const shorten = (letters) => {
  const head = letters.slice(0, SHORT_LETTERS).join('');
  const space = Math.max(head.lastIndexOf(' '), head.lastIndexOf('\n'));
  return `${(space > 0 ? head.slice(0, space) : head).trimEnd()}…`;
};

// The notice switched on in the admin panel. With none it takes no room.
export default function HomeNotice({ navigation }) {
  const { colors } = useTheme();
  const s = styles(colors);
  const [notice, setNotice] = useState(null);
  const [open, setOpen] = useState(false);

  // what is saved is shown at once; the server is asked only once a day
  useFocusEffect(useCallback(() => {
    let focused = true;
    const show = (saved) => { if (focused) setNotice(saved); };
    readNotice()
      .then(show)
      .then(refreshNotice)
      .then(show)
      .catch((error) => console.log('Notice load failed:', error?.message));
    return () => { focused = false; };
  }, []));

  if (!notice) return null;
  // a web link comes before a page of the app
  const url = /^https?:\/\//i.test(notice.url || '') ? notice.url : '';
  const target = LINKS[notice.link];
  const letters = Array.from(notice.message);
  const isLong = letters.length > SHORT_LETTERS;
  const press = () => {
    if (url) Linking.openURL(url).catch((error) => console.log('Notice link failed:', error?.message));
    else navigation.navigate(...target);
  };

  return (
    <TouchableOpacity
      style={s.notice}
      onPress={press}
      disabled={!url && !target}
      activeOpacity={0.8}
    >
      <MaterialIcons name="campaign" size={20} color="#D97706" />
      <View style={s.body}>
        <Text style={s.text}>{isLong && !open ? shorten(letters) : notice.message}</Text>
        {isLong && (
          <Text style={s.more} onPress={() => setOpen((was) => !was)} suppressHighlighting>
            {open ? 'কম দেখুন' : 'আরও পড়ুন'}
          </Text>
        )}
      </View>
      {!!(url || target) && <MaterialIcons name={url ? 'open-in-new' : 'chevron-right'} size={20} color="#D97706" />}
    </TouchableOpacity>
  );
}

const styles = (colors) => StyleSheet.create({
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    // a light amber wash, which suits the dark theme too
    backgroundColor: '#F59E0B1F',
    borderColor: '#F59E0B55',
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 11,
    paddingVertical: 8,
    marginBottom: 12,
  },
  body: { flex: 1 },
  text: { fontSize: 13, fontWeight: '600', color: colors.onSurface },
  more: { fontSize: 12, fontWeight: '700', color: '#D97706', paddingTop: 4 },
});
