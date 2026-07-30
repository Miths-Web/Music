import React, { useEffect, useState, useCallback } from "react";
import {
  View, Text, StyleSheet, ScrollView, ActivityIndicator,
  FlatList, RefreshControl, Platform, Modal, TextInput, Animated
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BlurView } from "expo-blur";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { api, AlbumLike, Song, TrendingResponse } from "@/src/services/api";
import { usePlayerStore } from "@/src/store/playerStore";
import AlbumCard from "@/src/components/AlbumCard";
import { spacing, type } from "@/src/theme/tokens";
import { useTheme } from "@/src/theme/ThemeProvider";
import AnimatedPressable from "@/src/components/AnimatedPressable";

// Simple Skeleton Component
const SkeletonItem = ({ width, height, borderRadius, theme }: any) => {
  return (
    <View style={{ width, height, borderRadius, backgroundColor: theme.surfaceElevated, marginRight: spacing.md }} />
  );
};

export default function Home() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { theme, isDark } = useTheme();
  const [data, setData] = useState<TrendingResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [userName, setUserName] = useState<string | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [inputName, setInputName] = useState("");
  const playQueue = usePlayerStore((s) => s.playQueue);

  const hour = new Date().getHours();
  let greeting = "Hello";
  if (hour >= 5 && hour < 12) greeting = "Good Morning";
  else if (hour >= 12 && hour < 17) greeting = "Good Afternoon";
  else if (hour >= 17 && hour < 22) greeting = "Good Evening";
  else greeting = "Night Owl 🦉";

  const load = useCallback(async (isLoadMore = false) => {
    if (isLoadMore && (!data || loadingMore)) return;
    
    try {
      if (!isLoadMore) {
        setError(null);
        const onboardingDone = await AsyncStorage.getItem("music_hub_onboarding_done");
        const savedName = await AsyncStorage.getItem("music_hub_username");
        if (savedName) setUserName(savedName);
        if (!onboardingDone && !savedName) setShowOnboarding(true);
      } else {
        setLoadingMore(true);
      }

      const nextPage = isLoadMore ? page + 1 : 1;
      const d = await api.trending(nextPage);

      if (isLoadMore && data) {
        setData({
          ...data,
          trending_songs: [...data.trending_songs, ...d.trending_songs],
        });
        setPage(nextPage);
      } else {
        setData(d);
        setPage(1);
      }
    } catch (e: any) {
      if (!isLoadMore) setError(e?.message || "Failed to load");
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  }, [data, page, loadingMore]);

  useEffect(() => { load(); }, []);

  const saveName = async () => {
    if (inputName.trim().length > 0) {
      await AsyncStorage.setItem("music_hub_username", inputName.trim());
      await AsyncStorage.setItem("music_hub_onboarding_done", "1");
      setUserName(inputName.trim());
      setShowOnboarding(false);
    }
  };

  const skipOnboarding = async () => {
    await AsyncStorage.setItem("music_hub_onboarding_done", "1");
    setShowOnboarding(false);
  };

  const openPlaylist = (item: AlbumLike) => {
    if (item.type === "album") router.push(`/album/${item.id}` as any);
    else router.push(`/playlist/${item.id}` as any);
  };

  const playSong = (song: Song, list: Song[]) => {
    const idx = list.findIndex((s) => s.id === song.id);
    playQueue(list, idx >= 0 ? idx : 0);
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <View style={{ flex: 1, paddingTop: insets.top }}>
        <ScrollView
          testID="home-scroll"
          contentContainerStyle={{ paddingBottom: 160 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={theme.accent} />}
        >
          <View style={styles.header}>
            <Text style={[styles.heroLabel, { color: theme.textSecondary }]}>{greeting}, {userName || "Guest"}</Text>
            <Text style={[styles.hero, { color: theme.textPrimary }]}>Music Hub</Text>
          </View>

          {error && (
            <View style={[styles.errorBox, { borderColor: theme.border, backgroundColor: theme.surface }]}>
              <Text style={[styles.errorText, { color: theme.textPrimary }]}>We couldn't connect to the music servers. They might be waking up!</Text>
              <AnimatedPressable onPress={() => load()} style={[styles.retryBtn, { backgroundColor: theme.textPrimary }]}>
                <Text style={[styles.retryText, { color: theme.background }]}>Try Again</Text>
              </AnimatedPressable>
            </View>
          )}

          {/* SKELETON LOADER STATE */}
          {(loading || (!data && !error)) && (
            <View style={{ paddingHorizontal: spacing.lg, marginTop: spacing.xl }}>
              <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Loading Hits...</Text>
              <View style={{ flexDirection: "row", marginTop: spacing.md }}>
                <SkeletonItem width={160} height={200} borderRadius={16} theme={theme} />
                <SkeletonItem width={160} height={200} borderRadius={16} theme={theme} />
                <SkeletonItem width={160} height={200} borderRadius={16} theme={theme} />
              </View>
              
              <Text style={[styles.sectionTitle, { color: theme.textPrimary, marginTop: spacing.xxl }]}>Curating Playlists...</Text>
              <View style={{ flexDirection: "row", marginTop: spacing.md }}>
                <SkeletonItem width={140} height={140} borderRadius={12} theme={theme} />
                <SkeletonItem width={140} height={140} borderRadius={12} theme={theme} />
                <SkeletonItem width={140} height={140} borderRadius={12} theme={theme} />
              </View>
            </View>
          )}

          {/* REAL DATA */}
          {data && (
            <>
              {data.trending_songs?.length > 0 && (
                <Section title="Trending Now" theme={theme}>
                  <FlatList
                    data={data.trending_songs}
                    keyExtractor={(s, index) => s.id + index}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.hRow}
                    onEndReached={() => load(true)}
                    onEndReachedThreshold={0.5}
                    ListFooterComponent={loadingMore ? <ActivityIndicator color={theme.accent} style={{ marginLeft: 20 }} /> : null}
                    renderItem={({ item }) => (
                      <AnimatedPressable
                        onPress={() => playSong(item, data.trending_songs)}
                        style={{ width: 160 }}
                      >
                        <AlbumCard
                          item={{ id: item.id, title: item.title, subtitle: item.artist, image: item.image, type: "song" }}
                          onPress={() => playSong(item, data.trending_songs)}
                        />
                      </AnimatedPressable>
                    )}
                  />
                </Section>
              )}

              {data.new_albums?.length > 0 && (
                <Section title="New Releases" theme={theme}>
                  <FlatList
                    data={data.new_albums}
                    keyExtractor={(a) => a.id + a.title}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.hRow}
                    renderItem={({ item }) => (
                      <AnimatedPressable onPress={() => openPlaylist(item)}>
                        <AlbumCard item={item} onPress={() => openPlaylist(item)} />
                      </AnimatedPressable>
                    )}
                  />
                </Section>
              )}

              {data.top_playlists?.length > 0 && (
                <Section title="Curated For You" theme={theme}>
                  <FlatList
                    data={data.top_playlists}
                    keyExtractor={(a) => a.id + a.title}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.hRow}
                    renderItem={({ item }) => (
                      <AnimatedPressable onPress={() => openPlaylist(item)}>
                        <AlbumCard item={item} onPress={() => openPlaylist(item)} size={180} />
                      </AnimatedPressable>
                    )}
                  />
                </Section>
              )}

              {data.charts?.length > 0 && (
                <Section title="Top Charts" theme={theme}>
                  <FlatList
                    data={data.charts}
                    keyExtractor={(a) => a.id + a.title}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.hRow}
                    renderItem={({ item }) => (
                      <AnimatedPressable onPress={() => openPlaylist(item)}>
                        <AlbumCard item={item} onPress={() => openPlaylist(item)} />
                      </AnimatedPressable>
                    )}
                  />
                </Section>
              )}
            </>
          )}
        </ScrollView>
      </View>

      <Modal visible={showOnboarding} animationType="fade" transparent>
        <BlurView intensity={90} tint={isDark ? "dark" : "light"} style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>Welcome</Text>
            <Text style={[styles.modalSub, { color: theme.textSecondary }]}>What's your name?</Text>
            <TextInput
              style={[styles.modalInput, { backgroundColor: theme.background, color: theme.textPrimary, borderColor: theme.border }]}
              placeholder="Your Name"
              placeholderTextColor={theme.textSecondary}
              value={inputName}
              onChangeText={setInputName}
              autoFocus
            />
            <AnimatedPressable style={[styles.modalBtn, { backgroundColor: theme.textPrimary }]} onPress={saveName}>
              <Text style={[styles.modalBtnText, { color: theme.background }]}>Let's Go</Text>
            </AnimatedPressable>
            <AnimatedPressable onPress={skipOnboarding} style={styles.skipBtn}>
              <Text style={[styles.skipBtnText, { color: theme.textSecondary }]}>Skip for now</Text>
            </AnimatedPressable>
          </View>
        </BlurView>
      </Modal>
    </View>
  );
}

function Section({ title, children, theme }: { title: string; children: React.ReactNode; theme: any }) {
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>{title}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.xl, paddingBottom: spacing.sm },
  heroLabel: { fontSize: type.sm, fontWeight: "600", letterSpacing: 1, textTransform: "uppercase" },
  hero: { fontSize: type.hero, fontWeight: "700", marginTop: 4, letterSpacing: -1 },
  section: { marginTop: spacing.xl },
  sectionTitle: { fontSize: type.xl, fontWeight: "700", paddingHorizontal: spacing.lg, marginBottom: spacing.md },
  hRow: { paddingHorizontal: spacing.lg, gap: spacing.md },
  errorBox: { margin: spacing.lg, padding: spacing.xl, borderRadius: 16, borderWidth: 1 },
  errorText: { fontSize: type.md, lineHeight: 24 },
  retryBtn: { marginTop: spacing.lg, alignSelf: "flex-start", paddingHorizontal: spacing.xl, paddingVertical: spacing.md, borderRadius: 999 },
  retryText: { fontWeight: "700" },
  
  modalOverlay: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "rgba(0,0,0,0.6)" },
  modalCard: { width: "85%", padding: spacing.xl, borderRadius: 24, alignItems: "center", borderWidth: 1 },
  modalTitle: { fontSize: type.xxl, fontWeight: "700", marginBottom: spacing.xs },
  modalSub: { fontSize: type.base, marginBottom: spacing.xl },
  modalInput: { width: "100%", fontSize: type.lg, padding: spacing.md, borderRadius: 12, marginBottom: spacing.xl, textAlign: "center", borderWidth: 1 },
  modalBtn: { paddingVertical: spacing.md, paddingHorizontal: spacing.xxl, borderRadius: 99 },
  modalBtnText: { fontSize: type.lg, fontWeight: "700" },
  skipBtn: { marginTop: spacing.md },
  skipBtnText: { fontSize: type.base, fontWeight: "600" }
});
