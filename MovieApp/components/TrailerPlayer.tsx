import { WebView } from 'react-native-webview';

export default function TrailerPlayer({ trailerUrl }: { trailerUrl: string }) {
  return (
    <WebView
      source={{ uri: trailerUrl }}
      style={{ flex: 1, borderRadius: 12 }}
      allowsFullscreenVideo
    />
  );
}
