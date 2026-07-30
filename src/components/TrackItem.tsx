import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { spacing, radius, type } from "@/src/theme/tokens";
import { Song } from "@/src/services/api";
import { downloadSong } from "@/src/utils/downloader";

type Props = {
  song: Song;
  onPress: () => void;
  index?: number;
  testID?: string;
};

export default function TrackItem({ song, onPress, index, testID }: Props) {
  return (
    <Pressable testID={testID || `track-${song.id}`} onPress={onPress} style={styles.wrap}>
      {typeof index === "number" ? (
        <Text style={styles.index}>{index + 1}</Text>
      ) : (
        <Image source={{ uri: song.image }} style={styles.art} contentFit="cover" transition={200} />
      )}
      <View style={styles.meta}>
        <Text numberOfLines={1} style={styles.title}>{song.title}</Text>
        <Text numberOfLines={1} style={styles.artist}>{song.artist}</Text>
      </View>
      <Pressable
        onPress={(e) => {
          e.stopPropagation();
          downloadSong(song.stream_url || "", song.title, song.artist);
        }}
        hitSlop={10}
        style={{ padding: spacing.sm }}
      >
        <Ionicons name="download-outline" size={20} color={"rgba(255,255,255,0.6)"} />
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  index: { width: 24, textAlign: "center", color: "rgba(255,255,255,0.6)", fontSize: type.base },
  art: { width: 48, height: 48, borderRadius: radius.sm, backgroundColor: "rgba(255,255,255,0.1)" },
  meta: { flex: 1, minWidth: 0 },
  title: { fontSize: type.lg, fontWeight: "500", color: "#fff" },
  artist: { fontSize: type.sm, color: "rgba(255,255,255,0.6)", marginTop: 2 },
});
