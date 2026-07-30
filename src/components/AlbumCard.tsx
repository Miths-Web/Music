import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Image } from "expo-image";
import { spacing, radius, type } from "@/src/theme/tokens";
import { AlbumLike } from "@/src/services/api";

type Props = {
  item: AlbumLike;
  onPress: () => void;
  size?: number;
  testID?: string;
};

export default function AlbumCard({ item, onPress, size = 160, testID }: Props) {
  return (
    <Pressable testID={testID || `album-${item.id}`} onPress={onPress} style={[styles.wrap, { width: size }]}>
      <Image source={{ uri: item.image }} style={{ width: size, height: size, borderRadius: radius.md, backgroundColor: "rgba(255,255,255,0.1)" }} contentFit="cover" transition={200} />
      <Text numberOfLines={1} style={styles.title}>{item.title}</Text>
      {(item.artist || item.subtitle) ? (
        <Text numberOfLines={1} style={styles.subtitle}>{item.artist || item.subtitle}</Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs },
  title: { fontSize: type.base, fontWeight: "500", color: "#fff", marginTop: spacing.sm },
  subtitle: { fontSize: type.sm, color: "rgba(255,255,255,0.6)" },
});
