import React, { useEffect, useState, useCallback } from "react";
import { View, Text, StyleSheet, FlatList } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import * as FileSystem from "expo-file-system";
import { spacing, type } from "@/src/theme/tokens";
import { useTheme } from "@/src/theme/ThemeProvider";
import AnimatedPressable from "@/src/components/AnimatedPressable";
import { usePlayerStore } from "@/src/store/playerStore";

export default function Downloads() {
  const [files, setFiles] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const playLocal = usePlayerStore((s) => s.playQueue); // Assuming we can play local

  const loadDownloads = async () => {
    try {
      if (!(FileSystem as any).documentDirectory) return;
      const dirContents = await FileSystem.readDirectoryAsync((FileSystem as any).documentDirectory);
      const audioFiles = dirContents.filter(f => f.endsWith(".mp3") || f.endsWith(".m4a"));
      setFiles(audioFiles);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadDownloads();
    }, [])
  );

  const bottomPad = insets.bottom + 56 + 76 + spacing.md;

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: theme.background }]} edges={["top"]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.textPrimary }]}>Downloads</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>Saved to App Storage</Text>
      </View>

      {files.length === 0 && !loading ? (
        <View style={styles.center}>
          <Ionicons name="download-outline" size={64} color={theme.accent} />
          <Text style={[styles.emptyText, { color: theme.textPrimary }]}>No downloads yet</Text>
          <Text style={[styles.emptySub, { color: theme.textSecondary }]}>Download songs to listen offline.</Text>
        </View>
      ) : (
        <FlatList
          data={files}
          keyExtractor={(f) => f}
          contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: bottomPad }}
          renderItem={({ item }) => (
            <AnimatedPressable style={[styles.row, { borderBottomColor: theme.border }]}>
              <Ionicons name="musical-notes" size={24} color={theme.textPrimary} style={{ marginRight: spacing.md }} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: theme.textPrimary, fontSize: type.base, fontWeight: "500" }} numberOfLines={1}>
                  {item.replace(".mp3", "")}
                </Text>
                <Text style={{ color: theme.textSecondary, fontSize: type.sm, marginTop: 2 }}>Local File</Text>
              </View>
            </AnimatedPressable>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.md },
  title: { fontSize: type.hero, fontWeight: "bold", letterSpacing: -1 },
  subtitle: { fontSize: type.base, marginTop: 4 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.xl, gap: spacing.sm },
  emptyText: { fontSize: type.lg, marginTop: spacing.md, fontWeight: "600" },
  emptySub: { fontSize: type.base, textAlign: "center" },
  row: { flexDirection: "row", alignItems: "center", paddingVertical: spacing.md, borderBottomWidth: 1 },
});
