import React from 'react';
import { Linking, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';
import { published_app_slug } from '../../config/url';

// YouTube wants to know who is embedding it; an app says so with its package name as the address
const ORIGIN = `https://${published_app_slug}`;

// `id` comes from youtubeId, so it holds only letters, digits, - and _
const page = (id) => `<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>html,body,#player{margin:0;width:100%;height:100%;background:#000}</style>
<div id="player"></div>
<script src="https://www.youtube.com/iframe_api"></script>
<script>
  var send = function (message) { window.ReactNativeWebView.postMessage(message); };
  function onYouTubeIframeAPIReady() {
    new YT.Player('player', {
      videoId: '${id}',
      // rel: 0 keeps suggestions to the same channel
      playerVars: { autoplay: 1, playsinline: 1, rel: 0, iv_load_policy: 3, origin: '${ORIGIN}' },
      events: {
        onStateChange: function (e) { if (e.data === YT.PlayerState.ENDED) send('ended'); },
        onError: function () { send('error'); },
      },
    });
  }
</script>`;

// Plays one video inside the app. `onEnd` is called when it finishes, before YouTube can list other videos.
export default function YouTubePlayer({ id, onEnd, onError }) {
  return (
    <WebView
      style={styles.player}
      source={{ html: page(id), baseUrl: ORIGIN }}
      originWhitelist={['*']}
      javaScriptEnabled
      domStorageEnabled
      allowsFullscreenVideo
      allowsInlineMediaPlayback
      mediaPlaybackRequiresUserAction={false}
      // a link pressed inside the player opens outside, not in this small box
      onShouldStartLoadWithRequest={(request) => {
        if (request.isTopFrame === false || request.url === 'about:blank' || request.url.startsWith(ORIGIN) || request.url.startsWith('data:')) return true;
        Linking.openURL(request.url).catch((error) => console.log('Link failed:', error?.message));
        return false;
      }}
      onMessage={(event) => (event.nativeEvent.data === 'ended' ? onEnd?.() : onError?.())}
    />
  );
}

const styles = StyleSheet.create({
  player: { flex: 1, backgroundColor: '#000' },
});
