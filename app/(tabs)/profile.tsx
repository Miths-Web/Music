import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTheme } from "@/src/theme/ThemeProvider";
import AnimatedPressable from "@/src/components/AnimatedPressable";
import { spacing, type, radius } from "@/src/theme/tokens";
import { usePlayerStore } from "@/src/store/playerStore";
import * as FileSystem from "expo-file-system";

export default function ProfileScreen() {
  const { theme, mode, setMode, isDark } = useTheme();
  const [name, setName] = useState("Music Lover");
  const [stats, setStats] = useState({ likes: 0, downloads: 0 });
  const insets = useSafeAreaInsets();

  useEffect(() => {
    AsyncStorage.getItem("music_hub_username").then(n => { if (n) setName(n); });
    
    // Simulate getting stats (in a real app, count from SQLite or Favorites API)
    const getStats = async () => {
      try {
        if (!(FileSystem as any).documentDirectory) return;
        const dirContents = await FileSystem.readDirectoryAsync((FileSystem as any).documentDirectory);
        const audioFiles = dirContents.filter(f => f.endsWith(".mp3") || f.endsWith(".m4a"));
        setStats(prev => ({ ...prev, downloads: audioFiles.length }));
      } catch (e) {}
    };
    getStats();
  }, []);

  const themes = [
    { id: "light", label: "Light Mode", icon: "sunny-outline" },
    { id: "dark", label: "Dark Mode", icon: "moon-outline" },
    { id: "amoled", label: "AMOLED Black", icon: "contrast-outline" },
    { id: "system", label: "System Default", icon: "settings-outline" },
  ] as const;

  const bottomPad = insets.bottom + 56 + 76 + spacing.md;

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: theme.background }]} edges={["top"]}>
      <ScrollView contentContainerStyle={{ paddingBottom: bottomPad }}>
        
        {/* Header Profile */}
        <View style={styles.header}>
          <View style={[styles.avatar, { backgroundColor: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.05)" }]}>
            <Ionicons name="person" size={48} color={theme.textPrimary} />
          </View>
          <Text style={[styles.name, { color: theme.textPrimary }]}>{name}</Text>
          <Text style={[styles.badge, { color: theme.accent }]}>Premium Member</Text>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={[styles.statBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Ionicons name="heart" size={28} color={theme.accent} />
            <Text style={[styles.statNum, { color: theme.textPrimary }]}>{stats.likes > 0 ? stats.likes : "0"}</Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Liked Songs</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Ionicons name="download" size={28} color="#5856D6" />
            <Text style={[styles.statNum, { color: theme.textPrimary }]}>{stats.downloads}</Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Downloads</Text>
          </View>
        </View>

        {/* Theme Settings */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Appearance</Text>
          <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            {themes.map((t, idx) => (
              <AnimatedPressable
                key={t.id}
                onPress={() => setMode(t.id as any)}
                style={[styles.row, idx < themes.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.border }]}
              >
                <View style={styles.rowLeft}>
                  <Ionicons name={t.icon as any} size={24} color={theme.textPrimary} />
                  <Text style={[styles.rowText, { color: theme.textPrimary }]}>{t.label}</Text>
                </View>
                {mode === t.id && <Ionicons name="checkmark-circle" size={24} color={theme.accent} />}
              </AnimatedPressable>
            ))}
          </View>
        </View>

        {/* Advanced Settings */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Advanced</Text>
          <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <AnimatedPressable style={styles.row}>
              <View style={styles.rowLeft}>
                <Ionicons name="trash-outline" size={24} color={theme.textPrimary} />
                <Text style={[styles.rowText, { color: theme.textPrimary }]}>Clear Cache</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={theme.textSecondary} />
            </AnimatedPressable>
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { alignItems: "center", paddingTop: spacing.md, paddingBottom: spacing.lg },
  avatar: { width: 100, height: 100, borderRadius: 50, alignItems: "center", justifyContent: "center", marginBottom: spacing.md },
  name: { fontSize: type.xl, fontWeight: "800", marginBottom: spacing.xs },
  badge: { fontSize: type.sm, fontWeight: "600", textTransform: "uppercase", letterSpacing: 1 },
  
  statsGrid: { flexDirection: "row", paddingHorizontal: spacing.lg, gap: spacing.md, marginBottom: spacing.xxl },
  statBox: { flex: 1, padding: spacing.lg, borderRadius: radius.lg, borderWidth: 1, alignItems: "center" },
  statNum: { fontSize: type.xxl, fontWeight: "800", marginTop: spacing.sm, marginBottom: 2 },
  statLabel: { fontSize: type.xs, textTransform: "uppercase", fontWeight: "600", letterSpacing: 0.5 },

  section: { paddingHorizontal: spacing.lg, marginBottom: spacing.xxl },
  sectionTitle: { fontSize: type.lg, fontWeight: "700", marginBottom: spacing.md },
  card: { borderRadius: radius.lg, borderWidth: 1, overflow: "hidden" },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: spacing.lg },
  rowLeft: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  rowText: { fontSize: type.base, fontWeight: "500" }
});
