import React, { useEffect, useState, useCallback } from "react";
import { View, Text, StyleSheet, ActivityIndicator, Pressable, FlatList } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { api, Song } from "@/src/services/api";
import { usePlayerStore } from "@/src/store/playerStore";
import TrackItem from "@/src/components/TrackItem";
import { spacing, radius, type } from "@/src/theme/tokens";
import { useTheme } from "@/src/theme/ThemeProvider";

export default function AlbumScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const [data, setData] = useState<{ title: string; artist: string; image: string; songs: Song[] } | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const playQueue = usePlayerStore((s) => s.playQueue);

  const loadData = useCallback(async (isLoadMore = false) => {
    if (isLoadMore && loadingMore) return;
    if (isLoadMore) setLoadingMore(true);
    try {
      const nextPage = isLoadMore ? page + 1 : 1;
      const d = await api.album(id as string, nextPage);
      if (isLoadMore && data) {
        if (d.songs.length > 0) {
          setData({ ...data, songs: [...data.songs, ...d.songs] });
          setPage(nextPage);
        }
      } else {
        setData({ title: d.title, artist: d.artist, image: d.image, songs: d.songs });
        setPage(1);
      }
    } catch {}
    setLoading(false);
    setLoadingMore(false);
  }, [id, data, page, loadingMore]);

  useEffect(() => { loadData(); }, [id]);

  if (loading) return <SafeAreaView style={[styles.center, { backgroundColor: theme.background }]}><ActivityIndicator color={theme.accent} /></SafeAreaView>;
  if (!data) return <SafeAreaView style={[styles.center, { backgroundColor: theme.background }]}><Text style={{ color: theme.textSecondary }}>Album not found</Text></SafeAreaView>;

  const bottomPad = insets.bottom + 56 + 76 + spacing.md;

  const header = (
    <View style={styles.hero}>
      <Image source={{ uri: data.image }} style={StyleSheet.absoluteFill as any} contentFit="cover" blurRadius={30} />
      <LinearGradient colors={["rgba(0,0,0,0.3)", theme.background]} style={StyleSheet.absoluteFill as any} />
      <View style={styles.heroContent}>
        <Image source={{ uri: data.image }} style={styles.cover} contentFit="cover" />
        <Text style={[styles.title, { color: theme.textPrimary }]} numberOfLines={2}>{data.title}</Text>
        <Text style={[styles.artist, { color: theme.textSecondary }]}>{data.artist}</Text>
        <Pressable
          testID="album-play-all"
          onPress={() => data.songs.length > 0 && playQueue(data.songs, 0)}
          style={styles.playAll}
        >
          <Ionicons name="play" size={20} color="#000" />
          <Text style={styles.playAllText}>Play</Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <SafeAreaView edges={["top"]} style={{ zIndex: 2, position: "absolute", top: 0, left: 0 }}>
        <Pressable testID="album-back" onPress={() => router.back()} hitSlop={16} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={26} color="#fff" />
        </Pressable>
      </SafeAreaView>

      <FlatList
        data={data.songs}
        keyExtractor={(s, i) => s.id + i}
        contentContainerStyle={{ paddingBottom: bottomPad }}
        ListHeaderComponent={header}
        onEndReached={() => loadData(true)}
        onEndReachedThreshold={0.5}
        ListFooterComponent={loadingMore ? <ActivityIndicator color={theme.accent} style={{ margin: spacing.md }} /> : null}
        renderItem={({ item, index }) => (
          <TrackItem
            song={item}
            index={index}
            onPress={() => playQueue(data.songs, index)}
            testID={`album-track-${item.id}`}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  backBtn: { padding: spacing.md, marginLeft: spacing.sm },
  hero: { height: 400, position: "relative" },
  heroContent: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.lg, gap: spacing.sm, paddingTop: 60 },
  cover: { width: 220, height: 220, borderRadius: radius.lg, backgroundColor: "#333", marginBottom: spacing.md },
  title: { fontSize: type.xxl, fontWeight: "600", textAlign: "center" },
  artist: { fontSize: type.lg, textAlign: "center" },
  playAll: {
    flexDirection: "row", alignItems: "center", gap: spacing.xs,
    backgroundColor: "#fff", paddingHorizontal: spacing.xl, paddingVertical: spacing.sm,
    borderRadius: radius.full, marginTop: spacing.md,
  },
  playAllText: { color: "#000", fontSize: type.base, fontWeight: "500" },
});
