import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View, Text, StyleSheet, ScrollView, Dimensions,
  ActivityIndicator, Platform, FlatList, NativeSyntheticEvent, NativeScrollEvent
} from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { usePlayerStore } from "@/src/store/playerStore";
import { api, Song } from "@/src/services/api";
import { spacing, radius, type } from "@/src/theme/tokens";
import { useTheme } from "@/src/theme/ThemeProvider";
import { BlurView } from "expo-blur";
import { formatMs, parseLrc, LrcLine } from "@/src/utils/lrc";
import TrackItem from "@/src/components/TrackItem";
import { downloadSong } from "@/src/utils/downloader";
import AnimatedPressable from "@/src/components/AnimatedPressable";

const { width } = Dimensions.get("window");
const ART_SIZE = Math.min(width - 64, 360);

export default function PlayerScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const current = usePlayerStore((s) => s.current);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const isLoading = usePlayerStore((s) => s.isLoading);
  const position = usePlayerStore((s) => s.position);
  const duration = usePlayerStore((s) => s.duration);
  const shuffle = usePlayerStore((s) => s.shuffle);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const next = usePlayerStore((s) => s.next);
  const prev = usePlayerStore((s) => s.prev);
  const toggleShuffle = usePlayerStore((s) => s.toggleShuffle);
  const repeat = usePlayerStore((s) => s.repeat);
  const cycleRepeat = usePlayerStore((s) => s.cycleRepeat);
  const playQueue = usePlayerStore((s) => s.playQueue);

  const [lyricsRaw, setLyricsRaw] = useState<{ synced: string | null; plain: string | null } | null>(null);
  const [lyricsLoading, setLyricsLoading] = useState(false);
  const [isFav, setIsFav] = useState(false);
  const [similarSongs, setSimilarSongs] = useState<Song[]>([]);
  const [similarLoading, setSimilarLoading] = useState(false);
  const [activePage, setActivePage] = useState(0);

  const lyrics: LrcLine[] = useMemo(() => {
    if (lyricsRaw?.synced) return parseLrc(lyricsRaw.synced);
    if (lyricsRaw?.plain) return lyricsRaw.plain.split(/\r?\n/).filter(Boolean).map((text) => ({ t: -1, text }));
    return [];
  }, [lyricsRaw]);

  const activeIdx = useMemo(() => {
    if (!lyrics.length || lyrics[0].t < 0) return -1;
    let a = -1;
    for (let i = 0; i < lyrics.length; i++) {
      if (position >= lyrics[i].t) a = i; else break;
    }
    return a;
  }, [lyrics, position]);

  const scrollRef = useRef<ScrollView | null>(null);
  useEffect(() => {
    if (activeIdx < 0) return;
    scrollRef.current?.scrollTo({ y: Math.max(0, activeIdx * 44 - 120), animated: true });
  }, [activeIdx]);

  useEffect(() => {
    setLyricsRaw(null);
    if (!current) return;
    
    // Load favorites
    api.favorites().then(favs => setIsFav(!!favs.find((f: any) => f.id === current.id))).catch(() => {});
    
    // Load Lyrics
    setLyricsLoading(true);
    api.lyrics(current).then(d => setLyricsRaw({ synced: d.synced, plain: d.plain })).catch(() => {}).finally(() => setLyricsLoading(false));

    // Load Similar Songs (Radio)
    setSimilarLoading(true);
    api.recommendations(current.id).then(d => setSimilarSongs(d.songs)).catch(() => {}).finally(() => setSimilarLoading(false));
  }, [current?.id]);

  const toggleFav = async () => {
    if (!current) return;
    if (isFav) { await api.removeFavorite(current.id); setIsFav(false); }
    else { await api.addFavorite(current); setIsFav(true); }
  };

  const playSimilar = (song: Song) => {
    const idx = similarSongs.findIndex(s => s.id === song.id);
    playQueue(similarSongs, idx >= 0 ? idx : 0);
  };

  const onPagerMomentumEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const page = Math.round(event.nativeEvent.contentOffset.x / width);
    setActivePage(Math.max(0, Math.min(2, page)));
  };

  if (!current) {
    return (
      <SafeAreaView style={styles.root}>
        <Text style={{ color: "#fff", textAlign: "center", marginTop: 100 }}>Nothing playing</Text>
      </SafeAreaView>
    );
  }

  const pct = duration > 0 ? position / duration : 0;

  return (
    <View style={styles.root}>
      {/* Apple Music Style Frosted Glass Background */}
      <Image source={{ uri: current.image }} style={StyleSheet.absoluteFill as any} contentFit="cover" blurRadius={Platform.OS === "android" ? 10 : 40} />
      <BlurView intensity={80} tint="dark" style={StyleSheet.absoluteFill as any} />
      <LinearGradient colors={["rgba(0,0,0,0.1)", "rgba(0,0,0,0.6)", "rgba(0,0,0,0.9)"]} style={StyleSheet.absoluteFill as any} />

      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
        {/* Top bar */}
        <View style={styles.topBar}>
          <AnimatedPressable testID="player-close" onPress={() => router.back()} hitSlop={12} style={styles.iconBtn}>
            <Ionicons name="chevron-down" size={28} color="#fff" />
          </AnimatedPressable>
          <View style={{ alignItems: "center" }}>
            <Text style={styles.playingFrom}>NOW PLAYING</Text>
            <Text style={styles.playingAlbum} numberOfLines={1}>{current.album || current.artist}</Text>
          </View>
          <View style={{ flexDirection: "row" }}>
            <AnimatedPressable testID="player-download" onPress={() => downloadSong(current.stream_url || "", current.title, current.artist)} hitSlop={12} style={styles.iconBtn}>
              <Ionicons name="download-outline" size={26} color="#fff" />
            </AnimatedPressable>
            <AnimatedPressable testID="player-fav" onPress={toggleFav} hitSlop={12} style={styles.iconBtn}>
              <Ionicons name={isFav ? "heart" : "heart-outline"} size={26} color={isFav ? theme.accent : "#fff"} />
            </AnimatedPressable>
          </View>
        </View>

        {/* SWIPEABLE PAGER (3 PAGES) */}
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          style={{ flex: 1 }}
          onMomentumScrollEnd={onPagerMomentumEnd}
        >
          {/* PAGE 1: ARTWORK */}
          <View style={{ width, flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: spacing.xl }}>
            <Image source={{ uri: current.image }} style={styles.art} contentFit="cover" transition={300} />
            <View style={styles.metaBlock}>
              <Text style={styles.songTitle} numberOfLines={2}>{current.title}</Text>
              <Text style={styles.songArtist} numberOfLines={1}>{current.artist}</Text>
            </View>
          </View>

          {/* PAGE 2: LYRICS */}
          <View style={{ width, flex: 1, paddingHorizontal: spacing.xl }}>
            <Text style={styles.pageTitle}>Lyrics</Text>
            {lyricsLoading ? (
              <ActivityIndicator color="#fff" style={{ marginTop: 40 }} />
            ) : lyrics.length === 0 ? (
              <Text style={styles.noLyrics}>Lyrics unavailable for this song.</Text>
            ) : (
              <ScrollView ref={scrollRef} contentContainerStyle={{ paddingBottom: 160 }} showsVerticalScrollIndicator={false}>
                {lyrics.map((l, i) => (
                  <Text key={i} style={[styles.lyricLine, i === activeIdx && styles.lyricActive, activeIdx >= 0 && i < activeIdx && styles.lyricPast]}>
                    {l.text}
                  </Text>
                ))}
              </ScrollView>
            )}
          </View>

          {/* PAGE 3: SIMILAR SONGS (RADIO) */}
          <View style={{ width, flex: 1, paddingHorizontal: spacing.lg }}>
            <Text style={[styles.pageTitle, { paddingHorizontal: spacing.sm }]}>Up Next: Radio</Text>
            {similarLoading ? (
              <ActivityIndicator color="#fff" style={{ marginTop: 40 }} />
            ) : similarSongs.length === 0 ? (
              <Text style={styles.noLyrics}>No recommendations found.</Text>
            ) : (
              <FlatList
                data={similarSongs}
                keyExtractor={s => s.id}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 120 }}
                renderItem={({ item }) => (
                  <AnimatedPressable onPress={() => playSimilar(item)}>
                    <TrackItem song={item} onPress={() => playSimilar(item)} />
                  </AnimatedPressable>
                )}
              />
            )}
          </View>
        </ScrollView>

        {/* PROGRESS & CONTROLS (ALWAYS VISIBLE AT BOTTOM) */}
        <View style={[styles.bottom, { paddingBottom: insets.bottom + spacing.md }]}>
          {/* Swipe Indicator Dots */}
          <View style={styles.dotsRow}>
            <View style={[styles.dot, activePage === 0 && styles.dotActive]} />
            <View style={[styles.dot, activePage === 1 && styles.dotActive]} />
            <View style={[styles.dot, activePage === 2 && styles.dotActive]} />
          </View>

          <View style={styles.progressWrap}>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${pct * 100}%` }]} />
            </View>
            <View style={styles.timeRow}>
              <Text style={styles.time}>{formatMs(position)}</Text>
              <Text style={styles.time}>{formatMs(duration)}</Text>
            </View>
          </View>

          <View style={styles.controlsRow}>
            <AnimatedPressable onPress={toggleShuffle} style={styles.controlIcon}>
              <Ionicons name="shuffle" size={24} color={shuffle ? theme.accent : "#fff"} />
            </AnimatedPressable>
            <AnimatedPressable onPress={prev} style={styles.controlIcon}>
              <Ionicons name="play-skip-back" size={32} color="#fff" />
            </AnimatedPressable>
            <AnimatedPressable onPress={togglePlay} style={styles.playPauseBtn}>
              {isLoading ? <ActivityIndicator color="#000" /> : <Ionicons name={isPlaying ? "pause" : "play"} size={40} color="#000" />}
            </AnimatedPressable>
            <AnimatedPressable onPress={next} style={styles.controlIcon}>
              <Ionicons name="play-skip-forward" size={32} color="#fff" />
            </AnimatedPressable>
            <AnimatedPressable onPress={cycleRepeat} style={styles.controlIcon}>
              <Ionicons name={repeat === "one" ? "repeat-outline" : "repeat"} size={24} color={repeat === "off" ? "#fff" : theme.accent} />
            </AnimatedPressable>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#000" },
  safe: { flex: 1 },
  topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
  iconBtn: { padding: spacing.xs, width: 40, alignItems: "center" },
  playingFrom: { color: "rgba(255,255,255,0.7)", fontSize: 10, letterSpacing: 1.2, fontWeight: "600" },
  playingAlbum: { color: "#fff", fontSize: type.base, fontWeight: "600", maxWidth: 220 },
  art: { width: ART_SIZE, height: ART_SIZE, borderRadius: radius.lg, backgroundColor: "#222", ...Platform.select({ ios: { shadowColor: "#000", shadowOpacity: 0.5, shadowRadius: 30, shadowOffset: { width: 0, height: 12 } }, android: { elevation: 12 }, default: {} }) },
  metaBlock: { marginTop: spacing.xl, width: "100%" },
  songTitle: { color: "#fff", fontSize: type.xxl, fontWeight: "700", textAlign: "left" },
  songArtist: { color: "rgba(255,255,255,0.7)", fontSize: type.lg, marginTop: 4, fontWeight: "500" },
  pageTitle: { color: "#fff", fontSize: type.xxl, fontWeight: "700", marginBottom: spacing.lg, marginTop: spacing.md },
  bottom: { paddingHorizontal: spacing.xl, gap: spacing.lg, paddingTop: spacing.md },
  progressWrap: { gap: spacing.xs },
  progressTrack: { height: 4, backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 2, overflow: "hidden" },
  progressFill: { height: 4, backgroundColor: "#fff", borderRadius: 2 },
  timeRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 4 },
  time: { color: "rgba(255,255,255,0.7)", fontSize: type.xs, fontWeight: "600" },
  controlsRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: spacing.xs },
  controlIcon: { padding: spacing.sm },
  playPauseBtn: { width: 72, height: 72, borderRadius: 999, backgroundColor: "#fff", alignItems: "center", justifyContent: "center" },
  dotsRow: { flexDirection: "row", justifyContent: "center", gap: 6, marginBottom: spacing.sm },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "rgba(255,255,255,0.3)" },
  dotActive: { backgroundColor: "#fff", width: 12 },
  noLyrics: { color: "rgba(255,255,255,0.6)", fontSize: type.lg, marginTop: spacing.xxl, textAlign: "center" },
  lyricLine: { fontSize: 24, color: "rgba(255,255,255,0.4)", fontWeight: "700", lineHeight: 36, marginBottom: spacing.lg },
  lyricActive: { color: "#fff", fontSize: 28, textShadowColor: "rgba(0,0,0,0.5)", textShadowOffset: { width: 0, height: 4 }, textShadowRadius: 12 },
  lyricPast: { color: "rgba(255,255,255,0.15)" },
});
