import React, { useEffect, useRef, useState } from "react";
import {
  View, Text, StyleSheet, TextInput, FlatList,
  ActivityIndicator, Keyboard, KeyboardAvoidingView, Platform, ScrollView, Dimensions,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { api, Song } from "@/src/services/api";
import { usePlayerStore } from "@/src/store/playerStore";
import TrackItem from "@/src/components/TrackItem";
import { spacing, radius, type } from "@/src/theme/tokens";
import { useTheme } from "@/src/theme/ThemeProvider";
import AnimatedPressable from "@/src/components/AnimatedPressable";

const CATEGORIES = [
  { key: "hindi", label: "Hindi", color: "#FF375F", icon: "🎵" },
  { key: "punjabi", label: "Punjabi", color: "#FF9500", icon: "🥁" },
  { key: "english", label: "English", color: "#5856D6", icon: "🎸" },
  { key: "tamil", label: "Tamil", color: "#34C759", icon: "🎶" },
  { key: "telugu", label: "Telugu", color: "#FF2D55", icon: "🎤" },
  { key: "bhojpuri", label: "Bhojpuri", color: "#AF52DE", icon: "🎺" },
];

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_GAP = 12;
const CARD_WIDTH = (SCREEN_WIDTH - spacing.lg * 2 - CARD_GAP) / 2;

export default function Search() {
  const router = useRouter();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const [q, setQ] = useState("");
  const [results, setResults] = useState<any>(null);
  const [charts, setCharts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const debounceRef = useRef<any>(null);
  const playQueue = usePlayerStore((s) => s.playQueue);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (q.trim().length < 2) {
      setResults(null);
      setError(null);
      setCharts([]);
      return;
    }
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const d = await api.searchAll(q.trim());
        setResults(d);
      } catch (e: any) {
        setError(e?.message || "Search failed");
      } finally {
        setLoading(false);
      }
    }, 500);
    return () => debounceRef.current && clearTimeout(debounceRef.current);
  }, [q]);

  const play = (song: Song) => {
    const list = results?.songs || [];
    const idx = list.findIndex((r: Song) => r.id === song.id);
    playQueue(list, idx >= 0 ? idx : 0);
    Keyboard.dismiss();
  };

  const pickCategory = async (lang: string) => {
    setLoading(true);
    setError(null);
    try {
      const d = await api.charts(lang.toLowerCase());
      setCharts(d.charts);
    } catch (e: any) {
      setError("Failed to load language charts");
    } finally {
      setLoading(false);
    }
  };

  const bottomPad = insets.bottom + 56 + 76 + spacing.md;

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: theme.background }]} edges={["top"]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.textPrimary }]}>Search</Text>
          <View style={[styles.searchBar, { backgroundColor: theme.surfaceElevated }]}>
            <Ionicons name="search" size={18} color={theme.textSecondary} />
            <TextInput
              testID="search-input"
              value={q}
              onChangeText={setQ}
              placeholder="Songs, Artists, Albums"
              placeholderTextColor={theme.textSecondary}
              style={[styles.input, { color: theme.textPrimary }]}
              returnKeyType="search"
              autoCapitalize="none"
              autoCorrect={false}
            />
            {q.length > 0 && (
              <AnimatedPressable testID="search-clear" onPress={() => setQ("")} hitSlop={12}>
                <Ionicons name="close-circle" size={18} color={theme.textSecondary} />
              </AnimatedPressable>
            )}
          </View>
        </View>

        {loading ? (
          <View style={styles.center}><ActivityIndicator color={theme.accent} size="large" /></View>
        ) : error ? (
          <View style={styles.center}><Text style={{ color: theme.textSecondary }}>{error}</Text></View>
        ) : q.trim().length < 2 && charts.length === 0 ? (
          <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: bottomPad }}>
            <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Browse Languages</Text>
            <View style={styles.grid}>
              {CATEGORIES.map((c) => (
                <AnimatedPressable
                  key={c.key}
                  onPress={() => pickCategory(c.label)}
                  style={[styles.catCard, { backgroundColor: c.color, width: CARD_WIDTH }]}
                >
                  <Text style={styles.catIcon}>{c.icon}</Text>
                  <Text style={styles.catText}>{c.label}</Text>
                </AnimatedPressable>
              ))}
            </View>
          </ScrollView>
        ) : charts.length > 0 ? (
          <FlatList
            data={charts}
            keyExtractor={(a) => a.id}
            contentContainerStyle={{ padding: spacing.lg, paddingBottom: bottomPad }}
            ListHeaderComponent={<Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Curated Playlists</Text>}
            renderItem={({ item }) => (
              <AnimatedPressable style={styles.row} onPress={() => router.push(`/playlist/${item.id}`)}>
                <Image source={{ uri: item.image }} style={styles.listImg} />
                <View style={{ flex: 1, marginLeft: spacing.md }}>
                  <Text style={[styles.rowTitle, { color: theme.textPrimary }]}>{item.title}</Text>
                  <Text style={[styles.rowSub, { color: theme.textSecondary }]}>{item.subtitle || "Playlist"}</Text>
                </View>
              </AnimatedPressable>
            )}
          />
        ) : results ? (
          <ScrollView contentContainerStyle={{ paddingBottom: bottomPad }} keyboardShouldPersistTaps="handled">
            
            {/* Top Result / Artists */}
            {results.artists?.length > 0 && (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Top Artist</Text>
                <AnimatedPressable 
                  style={[styles.artistCard, { backgroundColor: theme.surfaceElevated }]} 
                  onPress={() => router.push(`/artist/${results.artists[0].id}`)}
                >
                  <Image source={{ uri: results.artists[0].image }} style={styles.artistImg} />
                  <View style={{ flex: 1, marginLeft: spacing.md }}>
                    <Text style={[styles.rowTitle, { color: theme.textPrimary }]}>{results.artists[0].title}</Text>
                    <Text style={[styles.rowSub, { color: theme.textSecondary }]}>Artist</Text>
                  </View>
                </AnimatedPressable>
              </View>
            )}

            {/* Songs */}
            {results.songs?.length > 0 && (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Songs</Text>
                {results.songs.map((song: Song) => (
                  <TrackItem key={song.id} song={song} onPress={() => play(song)} />
                ))}
              </View>
            )}

            {/* Albums */}
            {results.albums?.length > 0 && (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Albums</Text>
                {results.albums.map((album: any) => (
                  <AnimatedPressable key={album.id} style={styles.row} onPress={() => router.push(`/album/${album.id}`)}>
                    <Image source={{ uri: album.image }} style={styles.listImg} />
                    <View style={{ flex: 1, marginLeft: spacing.md }}>
                      <Text style={[styles.rowTitle, { color: theme.textPrimary }]}>{album.title}</Text>
                      <Text style={[styles.rowSub, { color: theme.textSecondary }]}>Album • {album.artist}</Text>
                    </View>
                  </AnimatedPressable>
                ))}
              </View>
            )}
          </ScrollView>
        ) : (
          <View style={styles.center}><Text style={{ color: theme.textSecondary }}>No results</Text></View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.md, gap: spacing.md },
  title: { fontSize: type.hero, fontWeight: "700" },
  searchBar: {
    flexDirection: "row", alignItems: "center", gap: spacing.sm,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md, height: 44,
  },
  input: { flex: 1, fontSize: type.lg, paddingVertical: 0 },
  sectionTitle: { fontSize: type.xl, fontWeight: "700", marginBottom: spacing.md, paddingHorizontal: spacing.lg },
  section: { marginTop: spacing.xl },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: CARD_GAP },
  catCard: {
    height: 100, borderRadius: radius.md,
    padding: spacing.md, justifyContent: "flex-end",
  },
  catIcon: { fontSize: 28, marginBottom: 4 },
  catText: { color: "#fff", fontSize: type.xl, fontWeight: "700" },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  row: { flexDirection: "row", alignItems: "center", paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  listImg: { width: 60, height: 60, borderRadius: 8, backgroundColor: "rgba(128,128,128,0.2)" },
  rowTitle: { fontSize: type.lg, fontWeight: "600", marginBottom: 2 },
  rowSub: { fontSize: type.sm },
  artistCard: { flexDirection: "row", alignItems: "center", paddingHorizontal: spacing.lg, paddingVertical: spacing.md, borderRadius: 12, marginHorizontal: spacing.lg },
  artistImg: { width: 80, height: 80, borderRadius: 40, backgroundColor: "rgba(128,128,128,0.2)" }
});
