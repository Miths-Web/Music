import React, { useCallback, useEffect, useState } from "react";
import { View, Text, StyleSheet, FlatList, ActivityIndicator, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import { api, Song } from "@/src/services/api";
import { usePlayerStore } from "@/src/store/playerStore";
import TrackItem from "@/src/components/TrackItem";
import { spacing, type } from "@/src/theme/tokens";

export default function Library() {
  const [items, setItems] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);
  const playQueue = usePlayerStore((s) => s.playQueue);

  const load = useCallback(async () => {
    try {
      const d = await api.favorites();
      setItems(d as unknown as Song[]);
    } catch {}
    setLoading(false);
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const removeItem = async (id: string) => {
    await api.removeFavorite(id);
    setItems((arr) => arr.filter((x) => x.id !== id));
  };

  return (
    <SafeAreaView style={styles.root} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.title}>Library</Text>
        <Text style={styles.subtitle}>Your saved songs</Text>
      </View>

      {loading ? (
        <View style={styles.center}><ActivityIndicator color={"#1DB954"} testID="library-loading" /></View>
      ) : items.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="heart-outline" size={64} color={"#007AFF"} />
          <Text testID="library-empty" style={styles.emptyText}>Your library is empty</Text>
          <Text style={styles.emptySub}>Tap the heart on any song to save it here.</Text>
        </View>
      ) : (
        <FlatList
          testID="library-list"
          data={items}
          keyExtractor={(s) => s.id}
          contentContainerStyle={{ paddingBottom: 200 }}
          renderItem={({ item }) => (
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <TrackItem song={item} onPress={() => {
                  const idx = items.findIndex((x) => x.id === item.id);
                  playQueue(items, idx);
                }} testID={`lib-track-${item.id}`} />
              </View>
              <Pressable
                testID={`lib-remove-${item.id}`}
                hitSlop={12}
                onPress={() => removeItem(item.id)}
                style={styles.rmBtn}
              >
                <Ionicons name="close" size={18} color={"rgba(255,255,255,0.6)"} />
              </Pressable>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#1C1C1E" },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.md },
  title: { fontSize: type.hero, color: "#fff", fontWeight: "500" },
  subtitle: { fontSize: type.base, color: "rgba(255,255,255,0.6)", marginTop: 4 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.xl, gap: spacing.sm },
  emptyText: { fontSize: type.lg, color: "#fff", marginTop: spacing.md },
  emptySub: { fontSize: type.base, color: "rgba(255,255,255,0.6)", textAlign: "center" },
  row: { flexDirection: "row", alignItems: "center", paddingRight: spacing.lg },
  rmBtn: { padding: spacing.sm },
});
