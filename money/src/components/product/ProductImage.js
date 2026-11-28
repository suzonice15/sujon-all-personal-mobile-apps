import React, { useEffect, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

// A product photo, with an icon when there is no photo or it cannot be loaded
export default function ProductImage({ uri, style, iconSize = 36 }) {
  const [broken, setBroken] = useState(false);
  useEffect(() => { setBroken(false); }, [uri]);

  if (!uri || broken) {
    return (
      <View style={[style, styles.placeholder]}>
        <MaterialIcons name="shopping-bag" size={iconSize} color="#C4C4C4" />
      </View>
    );
  }
  return <Image source={{ uri }} style={style} resizeMode="cover" onError={() => setBroken(true)} />;
}

const styles = StyleSheet.create({
  placeholder: { backgroundColor: '#F1F2F4', alignItems: 'center', justifyContent: 'center' },
});
