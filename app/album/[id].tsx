import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { api, Song } from '@/src/services/api';
import { usePlayerStore } from '@/src/store/playerStore';
import TrackItem from '@/src/components/TrackItem';
import { spacing, radius, type } from '@/src/theme/tokens';

export default function AlbumScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [album, setAlbum] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const playQueue = usePlayerStore((s) => s.playQueue);

  useEffect(() => {
    if (!id) return;
    api.album(id as string).then(setAlbum).catch(console.error).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <View style={styles.center}><ActivityIndicator color="#fff" /></View>;
  if (!album) return <View style={styles.center}><Text style={{ color: '#fff' }}>Album not found</Text></View>;

  return (
    <View style={styles.root}>
      <Image source={{ uri: album.image }} style={StyleSheet.absoluteFill as any} blurRadius={40} />
      <BlurView intensity={80} tint="dark" style={StyleSheet.absoluteFill as any} />
      
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={28} color="#fff" />
        </Pressable>
        
        <View style={styles.header}>
          <Image source={{ uri: album.image }} style={styles.art} contentFit="cover" />
          <Text style={styles.title}>{album.title}</Text>
          <Text style={styles.artist}>{album.artist}</Text>
          <Pressable style={styles.playBtn} onPress={() => playQueue(album.songs, 0)}>
            <Ionicons name="play" size={24} color="#000" />
            <Text style={styles.playText}>Play All</Text>
          </Pressable>
        </View>

        <View style={styles.trackList}>
          {album.songs.map((song: Song, idx: number) => (
            <TrackItem key={song.id} song={song} index={idx} onPress={() => playQueue(album.songs, idx)} />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#111' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#111' },
  backBtn: { marginTop: 50, marginLeft: spacing.lg, padding: spacing.sm },
  header: { alignItems: 'center', padding: spacing.xl },
  art: { width: 250, height: 250, borderRadius: radius.lg, marginBottom: spacing.lg },
  title: { color: '#fff', fontSize: type.xxl, fontWeight: '700', textAlign: 'center' },
  artist: { color: 'rgba(255,255,255,0.7)', fontSize: type.lg, marginTop: spacing.xs, textAlign: 'center' },
  playBtn: { flexDirection: 'row', backgroundColor: '#fff', paddingVertical: spacing.md, paddingHorizontal: spacing.xl, borderRadius: 99, alignItems: 'center', gap: spacing.sm, marginTop: spacing.xl },
  playText: { color: '#000', fontSize: type.lg, fontWeight: '600' },
  trackList: { paddingHorizontal: spacing.sm },
});
