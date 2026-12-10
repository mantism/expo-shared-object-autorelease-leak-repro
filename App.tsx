import { StatusBar } from 'expo-status-bar';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect, useRef, useState, type RefObject } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

const CLIPS = [
  'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
  'https://download.samplelib.com/mp4/sample-5s.mp4',
  'https://media.w3.org/2010/05/sintel/trailer.mp4',
  'https://media.w3.org/2010/05/bunny/trailer.mp4',
];

const TILES = 6;
// Each tile remounts after a random lifetime, so every mount creates a player and
// every unmount leaves one for the garbage collector to free.
const MIN_LIFE_MS = 300;
const MAX_LIFE_MS = 1500;

function Slot({ index, created }: { index: number; created: RefObject<number> }) {
  const [generation, setGeneration] = useState(0);

  useEffect(() => {
    const life = MIN_LIFE_MS + Math.random() * (MAX_LIFE_MS - MIN_LIFE_MS);
    const timer = setTimeout(() => setGeneration((g) => g + 1), life);
    return () => clearTimeout(timer);
  }, [generation]);

  return <Tile key={generation} source={CLIPS[(index + generation) % CLIPS.length]} created={created} />;
}

function Tile({ source, created }: { source: string; created: RefObject<number> }) {
  const player = useVideoPlayer(source, (p) => {
    p.muted = true;
    p.loop = true;
    p.play();
  });

  useEffect(() => {
    created.current += 1;
  }, [created]);

  const width = (useWindowDimensions().width - 12) / 2;
  return <VideoView player={player} style={{ width, height: (width * 9) / 16 }} nativeControls={false} />;
}

export default function App() {
  const created = useRef(0);
  const [started] = useState(() => Date.now());
  const [, setTick] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <Text style={styles.counter}>
        {Math.round((Date.now() - started) / 1000)}s · {created.current} players created
      </Text>
      <View style={styles.grid}>
        {Array.from({ length: TILES }, (_, i) => (
          <Slot key={i} index={i} created={created} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fff', paddingTop: 64 },
  counter: { padding: 16, fontSize: 16 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, paddingHorizontal: 4 },
});
