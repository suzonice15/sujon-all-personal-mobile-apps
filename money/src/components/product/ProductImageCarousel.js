import React, { useEffect, useRef } from 'react';
import { Dimensions, FlatList, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import ProductImage from './ProductImage';
import { toBn } from '../../screens/competition/formatDate';

const { width } = Dimensions.get('window');

// The photos of one product: swipe, or press a small photo. `index` is the photo being shown.
export default function ProductImageCarousel({ images, index, onChange }) {
  const slider = useRef(null);
  // the photo the slider is on, so a swipe does not make it scroll a second time
  const shown = useRef(0);
  const many = images.length > 1;

  useEffect(() => {
    if (index !== shown.current) {
      shown.current = index;
      slider.current?.scrollToOffset({ offset: index * width, animated: true });
    }
  }, [index]);

  // Followed while scrolling: Android does not always report the end of a scroll
  const onScroll = (event) => {
    const next = Math.round(event.nativeEvent.contentOffset.x / width);
    if (next !== shown.current && next >= 0 && next < images.length) {
      shown.current = next;
      onChange(next);
    }
  };

  if (!images.length) return <ProductImage style={styles.slide} iconSize={72} />;

  return (
    <View style={styles.gallery}>
      <View>
        <FlatList
          ref={slider}
          data={images}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(uri) => uri}
          getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
          onScroll={onScroll}
          scrollEventThrottle={16}
          renderItem={({ item }) => <ProductImage uri={item} style={styles.slide} iconSize={72} />}
        />
        {many && (
          <>
            <View style={styles.counter}>
              <Text style={styles.counterText}>{toBn(index + 1)}/{toBn(images.length)}</Text>
            </View>
            <View style={styles.dots}>
              {images.map((uri, i) => <View key={uri} style={[styles.dot, i === index && styles.dotActive]} />)}
            </View>
          </>
        )}
      </View>
      {many && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.thumbs}>
          {images.map((uri, i) => (
            <TouchableOpacity key={uri} onPress={() => onChange(i)} activeOpacity={0.7}>
              <ProductImage uri={uri} style={[styles.thumb, i === index && styles.thumbActive]} iconSize={20} />
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  gallery: { backgroundColor: '#F9FAFB' },
  // square, as product photos are, so nothing is cut off
  slide: { width, height: width },
  counter: {
    position: 'absolute', top: 12, right: 12,
    backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: 12,
    paddingHorizontal: 10, paddingVertical: 3,
  },
  counterText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  dots: {
    position: 'absolute', bottom: 10, alignSelf: 'center',
    flexDirection: 'row', gap: 6,
    backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 10,
    paddingHorizontal: 8, paddingVertical: 5,
  },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.55)' },
  dotActive: { width: 18, backgroundColor: '#fff' },
  thumbs: { flexGrow: 1, justifyContent: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 10 },
  thumb: { width: 56, height: 56, borderRadius: 8, borderWidth: 2, borderColor: 'transparent' },
  thumbActive: { borderColor: '#4F46E5' },
});
