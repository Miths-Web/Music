import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, FlatList, ActivityIndicator, Pressable, ScrollView } from "react-native";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { api, Song, ArtistProfile } from "@/src/services/api";
import { usePlayerStore } from "@/src/store/playerStore";
import TrackItem from "@/src/components/TrackItem";
import AlbumCard from "@/src/components/AlbumCard";
import { spacing, type } from "@/src/theme/tokens";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

export default function ArtistScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [artist, setArtist] = useState<ArtistProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const playQueue = usePlayerStore((s) => s.playQueue);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    api.artist(id)
      .then(d => setArtist(d))
      .catch(() => setError("Failed to load artist profile"))
      .finally(() => setLoading(false));
  }, [id]);

  const playSong = (song: Song) => {
    const songs = artist?.top_songs ?? [];
    if (!songs.length) return;
    const idx = songs.findIndex((s: Song) => s.id === song.id);
    playQueue(songs, idx >= 0 ? idx : 0);
  };

  const playAll = () => {
    const songs = artist?.top_songs ?? [];
    if (!songs.length) return;
    playQueue(songs, 0);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#fff" size="large" />
      </View>
    );
  }

  if (error || !artist) {
    return (
      <View style={styles.center}>
        <Text style={{ color: "rgba(255,255,255,0.6)" }}>{error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={{ paddingBottom: 160 }} showsVerticalScrollIndicator={false}>
        
        {/* Header Cover Image */}
        <View style={styles.coverWrap}>
          <Image source={{ uri: artist.image }} style={styles.coverImg} contentFit="cover" />
          <LinearGradient colors={["transparent", "rgba(0,0,0,0.8)", "#000"]} style={StyleSheet.absoluteFill} />
          
          <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={12}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </Pressable>

          <View style={styles.titleWrap}>
            <Text style={styles.title} numberOfLines={2}>{artist.name}</Text>
            {artist.follower_count && artist.follower_count !== "0" && (
              <Text style={styles.followers}>{parseInt(artist.follower_count).toLocaleString()} Followers</Text>
            )}
            <Pressable onPress={playAll} style={styles.playBtn}>
              <Ionicons name="play" size={28} color="#000" />
            </Pressable>
          </View>
        </View>

        {/* Top Songs */}
        {artist.top_songs?.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Popular Hits</Text>
            {artist.top_songs.map((song: Song, index: number) => (
              <TrackItem key={song.id + index} song={song} onPress={() => playSong(song)} />
            ))}
          </View>
        )}

        {/* Top Albums */}
        {artist.top_albums?.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Discography</Text>
            <FlatList
              data={artist.top_albums}
              keyExtractor={(a) => a.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: spacing.lg, gap: spacing.md }}
              renderItem={({ item }) => (
                <AlbumCard item={item} onPress={() => router.push(`/album/${item.id}`)} />
              )}
            />
          </View>
        )}

        {/* Bio */}
        {artist.bio && (
          <View style={[styles.section, { paddingHorizontal: spacing.lg }]}>
            <Text style={styles.sectionTitle}>About</Text>
            <Text style={styles.bio}>{artist.bio}</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#000" },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#000" },
  coverWrap: { width: "100%", height: 350, justifyContent: "flex-end" },
  coverImg: { ...StyleSheet.absoluteFill },
  backBtn: { position: "absolute", top: 50, left: spacing.lg, width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(0,0,0,0.4)", alignItems: "center", justifyContent: "center" },
  titleWrap: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
  title: { fontSize: 48, fontWeight: "800", color: "#fff", letterSpacing: -1, marginBottom: 4 },
  followers: { fontSize: type.base, color: "rgba(255,255,255,0.7)", fontWeight: "500", marginBottom: spacing.lg },
  playBtn: { width: 64, height: 64, borderRadius: 32, backgroundColor: "#1DB954", alignItems: "center", justifyContent: "center", position: "absolute", bottom: -20, right: spacing.lg, elevation: 8 },
  section: { marginTop: spacing.xl },
  sectionTitle: { fontSize: type.xl, fontWeight: "700", color: "#fff", paddingHorizontal: spacing.lg, marginBottom: spacing.md },
  bio: { fontSize: type.base, color: "rgba(255,255,255,0.7)", lineHeight: 24 }
});
