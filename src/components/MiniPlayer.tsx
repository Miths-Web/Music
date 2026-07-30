import React from "react";
import { View, Text, Pressable, StyleSheet, Platform } from "react-native";
import { Image } from "expo-image";
import { BlurView } from "expo-blur";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { usePlayerStore } from "@/src/store/playerStore";
import { spacing, radius, type } from "@/src/theme/tokens";

export default function MiniPlayer({ tabBarHeight }: { tabBarHeight: number }) {
  const router = useRouter();
  const current = usePlayerStore((s) => s.currentSong);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const position = usePlayerStore((s) => s.position);
  const duration = usePlayerStore((s) => s.duration);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const next = usePlayerStore((s) => s.next);
  const prev = usePlayerStore((s) => s.prev);

  if (!current) return null;

  const pct = duration > 0 ? Math.min(1, position / duration) : 0;

  return (
    <View testID="mini-player" style={[styles.wrap, { bottom: tabBarHeight }]}>
      <BlurView intensity={80} tint="dark" style={styles.blur}>
        <Pressable
          testID="mini-player-open"
          style={styles.row}
          onPress={() => router.push("/player")}
        >
          <Image source={{ uri: current.image }} style={styles.art} contentFit="cover" transition={200} />
          <View style={styles.meta}>
            <Text numberOfLines={1} style={styles.title}>{current.title}</Text>
            <Text numberOfLines={1} style={styles.artist}>{current.artist}</Text>
          </View>
          <Pressable testID="mini-player-prev" hitSlop={12} onPress={prev} style={styles.btn}>
            <Ionicons name="play-skip-back" size={20} color="#fff" />
          </Pressable>
          <Pressable testID="mini-player-play" hitSlop={12} onPress={togglePlay} style={styles.btn}>
            <Ionicons name={isPlaying ? "pause" : "play"} size={22} color="#fff" />
          </Pressable>
          <Pressable testID="mini-player-next" hitSlop={12} onPress={next} style={styles.btn}>
            <Ionicons name="play-skip-forward" size={20} color="#fff" />
          </Pressable>
        </Pressable>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${pct * 100}%` }]} />
        </View>
      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    left: spacing.sm,
    right: spacing.sm,
    borderRadius: radius.lg,
    overflow: "hidden",
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOpacity: 0.15, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
      android: { elevation: 8 },
      default: {},
    }),
  },
  blur: {
    backgroundColor: Platform.OS === "android" ? "rgba(255,255,255,0.85)" : "rgba(255,255,255,0.6)",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    gap: spacing.md,
  },
  art: { width: 44, height: 44, borderRadius: radius.sm, backgroundColor: "rgba(255,255,255,0.1)" },
  meta: { flex: 1, minWidth: 0 },
  title: { fontSize: type.base, fontWeight: "500", color: "#fff" },
  artist: { fontSize: type.sm, color: "rgba(255,255,255,0.6)", marginTop: 2 },
  btn: { padding: spacing.xs },
  progressTrack: {
    height: 2,
    backgroundColor: "rgba(0,0,0,0.08)",
  },
  progressFill: { height: 2, backgroundColor: "#1DB954" },
});
