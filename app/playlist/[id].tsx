import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Pressable } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { api, Song } from "@/src/services/api";
import { usePlayerStore } from "@/src/store/playerStore";
import TrackItem from "@/src/components/TrackItem";
import { spacing, radius, type } from "@/src/theme/tokens";

export default function PlaylistScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [data, setData] = useState<{ title: string; image: string; songs: Song[] } | null>(null);
  const [loading, setLoading] = useState(true);
  const playQueue = usePlayerStore((s) => s.playQueue);

  useEffect(() => {
    (async () => {
      try {
        const d = await api.playlist(id as string);
        setData({ title: d.title, image: d.image, songs: d.songs });
      } catch {}
      setLoading(false);
    })();
  }, [id]);

  if (loading) return <SafeAreaView style={styles.center}><ActivityIndicator color={"#1DB954"} /></SafeAreaView>;
  if (!data) return <SafeAreaView style={styles.center}><Text>Playlist not found</Text></SafeAreaView>;

  return (
    <View style={styles.root}>
      <SafeAreaView edges={["top"]} style={{ zIndex: 2 }}>
        <Pressable testID="playlist-back" onPress={() => router.back()} hitSlop={16} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={26} color="#fff" />
        </Pressable>
      </SafeAreaView>

      <ScrollView contentContainerStyle={{ paddingBottom: 200 }} style={styles.scroll}>
        <View style={styles.hero}>
          <Image source={{ uri: data.image }} style={StyleSheet.absoluteFill as any} contentFit="cover" blurRadius={30} />
          <LinearGradient colors={["rgba(0,0,0,0.3)", "rgba(0,0,0,0.9)"]} style={StyleSheet.absoluteFill as any} />
          <View style={styles.heroContent}>
            <Image source={{ uri: data.image }} style={styles.cover} contentFit="cover" />
            <Text style={styles.title} numberOfLines={2}>{data.title}</Text>
            <Pressable
              testID="playlist-play-all"
              onPress={() => data.songs.length > 0 && playQueue(data.songs, 0)}
              style={styles.playAll}
            >
              <Ionicons name="play" size={20} color="#000" />
              <Text style={styles.playAllText}>Play</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.list}>
          {data.songs.map((s, i) => (
            <TrackItem
              key={s.id + i}
              song={s}
              index={i}
              onPress={() => playQueue(data.songs, i)}
              testID={`playlist-track-${s.id}`}
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#1C1C1E" },
  scroll: { flex: 1, marginTop: -60 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#1C1C1E" },
  backBtn: { padding: spacing.md, position: "absolute", top: spacing.sm, left: spacing.sm, zIndex: 10 },
  hero: { height: 380, position: "relative" },
  heroContent: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.lg, gap: spacing.sm },
  cover: { width: 200, height: 200, borderRadius: radius.md, backgroundColor: "#333", marginBottom: spacing.md },
  title: { color: "#fff", fontSize: type.xxl, fontWeight: "500", textAlign: "center" },
  playAll: {
    flexDirection: "row", alignItems: "center", gap: spacing.xs,
    backgroundColor: "#fff", paddingHorizontal: spacing.xl, paddingVertical: spacing.sm,
    borderRadius: radius.full, marginTop: spacing.sm,
  },
  playAllText: { color: "#000", fontSize: type.base, fontWeight: "500" },
  list: { paddingTop: spacing.md, backgroundColor: "#1C1C1E" },
});
