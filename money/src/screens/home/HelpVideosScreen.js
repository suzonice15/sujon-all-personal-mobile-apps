import React, { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Image, Linking, RefreshControl, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from 'react-native-paper';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AdBanner from '../../components/ads/AdBanner';
import YouTubePlayer from '../../components/home/YouTubePlayer';
import { readVideos, refreshVideos } from '../../db/videos';
import { isShort, thumbnailOf, youtubeId } from '../../utils/youtube';

const open = (url) => {
  Linking.openURL(url).catch((error) => console.log('Video link failed:', error?.message));
};

// How to use the app, in short videos. A press plays the video here, one at a time.
export default function HelpVideosScreen() {
  const { colors } = useTheme();
  const s = styles(colors);
  const [playing, setPlaying] = useState(null);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // what is saved is shown at once, then the server is asked if it is due; leaving the page stops the video
  useFocusEffect(useCallback(() => {
    let focused = true;
    const show = (list) => { if (focused) setVideos(list); };
    readVideos()
      .then(show)
      .then(() => refreshVideos())
      .then(show)
      .catch((error) => console.log('Videos load failed:', error?.message))
      .finally(() => { if (focused) setLoading(false); });
    return () => {
      focused = false;
      setPlaying(null);
    };
  }, []));

  // pulling down asks the server now
  const pull = () => {
    setRefreshing(true);
    refreshVideos({ force: true })
      .then(setVideos)
      .catch((error) => console.log('Videos load failed:', error?.message))
      .finally(() => setRefreshing(false));
  };

  // a video that cannot be played inside the app is opened in YouTube
  const failed = (url) => {
    setPlaying(null);
    open(url);
  };

  const renderItem = ({ item }) => {
    const id = youtubeId(item.url);
    const live = !!id && playing === item.id;
    return (
      <View style={s.card}>
        {live ? (
          // a Short is tall
          <View style={isShort(item.url) ? s.tall : s.wide}>
            <YouTubePlayer id={id} onEnd={() => setPlaying(null)} onError={() => failed(item.url)} />
          </View>
        ) : (
          <TouchableOpacity style={s.thumb} onPress={() => setPlaying(item.id)} disabled={!id} activeOpacity={0.85} accessibilityLabel={`${item.title} চালান`}>
            {!!id && <Image source={{ uri: thumbnailOf(id) }} style={StyleSheet.absoluteFill} resizeMode="cover" />}
            <View style={[s.play, !id && s.playOff]}>
              <MaterialIcons name="play-arrow" size={32} color="#fff" />
            </View>
          </TouchableOpacity>
        )}
        <View style={s.info}>
          <Text style={s.title} numberOfLines={2}>{item.title}</Text>
          {!id && <Text style={s.soon}>ভিডিও শিগগিরই আসছে</Text>}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={s.root}>
      <FlatList
        style={s.body}
        contentContainerStyle={s.list}
        data={videos}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={pull} />}
        ListEmptyComponent={loading ? <ActivityIndicator style={s.empty} size="large" color="#0F766E" /> : (
          <Text style={[s.soon, s.empty]}>এখনো কোনো ভিডিও নেই। নিচের দিকে টেনে আবার দেখুন।</Text>
        )}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        extraData={playing}
      />
      <AdBanner />
    </SafeAreaView>
  );
}

const styles = (colors) => StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  body: { flex: 1 },
  list: { padding: 14 },
  card: { backgroundColor: colors.surface, borderRadius: 16, overflow: 'hidden', marginBottom: 12 },
  thumb: { width: '100%', aspectRatio: 16 / 9, backgroundColor: '#0F766E1A', alignItems: 'center', justifyContent: 'center' },
  play: { width: 54, height: 54, borderRadius: 27, backgroundColor: '#0F766EE6', alignItems: 'center', justifyContent: 'center' },
  playOff: { backgroundColor: '#0F766E66' },
  wide: { width: '100%', aspectRatio: 16 / 9 },
  tall: { width: '100%', height: 480 },
  info: { paddingHorizontal: 12, paddingVertical: 10 },
  title: { fontSize: 14, fontWeight: '700', color: colors.onSurface },
  soon: { fontSize: 11, color: colors.onSurface, opacity: 0.55, marginTop: 2 },
  empty: { marginTop: 40, textAlign: 'center', fontSize: 13 },
});
