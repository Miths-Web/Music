import React, { useCallback, useEffect, useState } from "react";
import { View, Text, StyleSheet, FlatList, ActivityIndicator, Pressable } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import { api, Song } from "@/src/services/api";
import { usePlayerStore } from "@/src/store/playerStore";
import TrackItem from "@/src/components/TrackItem";
import { spacing, type } from "@/src/theme/tokens";
import { useTheme } from "@/src/theme/ThemeProvider";

export default function Library() {
  const [items, setItems] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);
  const playQueue = usePlayerStore((s) => s.playQueue);
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();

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

  const bottomPad = insets.bottom + 56 + 76 + spacing.md;

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: theme.background }]} edges={["top"]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.textPrimary }]}>Library</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>Your saved songs</Text>
      </View>

      {loading ? (
        <View style={styles.center}><ActivityIndicator color={theme.accent} testID="library-loading" /></View>
      ) : items.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="heart-outline" size={64} color={theme.accent} />
          <Text testID="library-empty" style={[styles.emptyText, { color: theme.textPrimary }]}>Your library is empty</Text>
          <Text style={[styles.emptySub, { color: theme.textSecondary }]}>Tap the heart on any song to save it here.</Text>
        </View>
      ) : (
        <FlatList
          testID="library-list"
          data={items}
          keyExtractor={(s) => s.id}
          contentContainerStyle={{ paddingBottom: bottomPad }}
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
                <Ionicons name="close" size={18} color={theme.textSecondary} />
              </Pressable>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.md },
  title: { fontSize: type.hero, fontWeight: "500", letterSpacing: -1 },
  subtitle: { fontSize: type.base, marginTop: 4 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.xl, gap: spacing.sm },
  emptyText: { fontSize: type.lg, marginTop: spacing.md },
  emptySub: { fontSize: type.base, textAlign: "center" },
  row: { flexDirection: "row", alignItems: "center", paddingRight: spacing.lg },
  rmBtn: { padding: spacing.sm },
});
