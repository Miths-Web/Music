import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from "expo-audio";
import { Song } from "@/src/services/api";

type State = {
  queue: Song[];
  currentIndex: number;
  currentSong: Song | null;
  isPlaying: boolean;
  isLoading: boolean;
  position: number;
  duration: number;
  shuffle: boolean;
  repeat: "off" | "one" | "all";
  isOfflineMode: boolean;
};

type Actions = {
  playQueue: (songs: Song[], startIndex?: number) => Promise<void>;
  togglePlay: () => Promise<void>;
  next: () => Promise<void>;
  prev: () => Promise<void>;
  seek: (ms: number) => Promise<void>;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
};

// Module-level singleton player instance
let player: AudioPlayer | null = null;
let progressInterval: ReturnType<typeof setInterval> | null = null;
let isAudioModeSet = false;

function getPlayer(): AudioPlayer {
  if (!isAudioModeSet) {
    setAudioModeAsync({
      shouldPlayInBackground: true,
      playsInSilentMode: true,
    }).catch(console.error);
    isAudioModeSet = true;
  }
  if (!player) {
    player = createAudioPlayer();
  }
  return player;
}

function startProgressTracking(set: (s: Partial<State>) => void, get: () => State & Actions) {
  if (progressInterval) clearInterval(progressInterval);
  progressInterval = setInterval(() => {
    const p = getPlayer();
    try {
      const posMs = (p.currentTime ?? 0) * 1000;
      const durMs = (p.duration ?? 0) * 1000;
      // Detect natural end of song
      const { repeat, queue, currentIndex, next } = get();
      if (durMs > 0 && posMs >= durMs - 500) {
        if (repeat === "one") {
          p.seekTo(0);
          p.play();
        } else {
          next();
        }
      } else {
        set({ position: posMs, duration: durMs });
      }
    } catch (_) {}
  }, 500);
}

function stopProgressTracking() {
  if (progressInterval) {
    clearInterval(progressInterval);
    progressInterval = null;
  }
}

export const usePlayerStore = create<State & Actions>()(
  persist(
    (set, get) => ({
      queue: [],
      currentIndex: 0,
      currentSong: null,
      isPlaying: false,
      isLoading: false,
      position: 0,
      duration: 0,
      shuffle: false,
      repeat: "off",
      isOfflineMode: false,

      playQueue: async (songs, startIndex = 0) => {
        if (!songs.length) return;
        const song = songs[startIndex];
        const url = song.stream_url || "";
        if (!url) return;

        set({ isLoading: true, queue: songs, currentIndex: startIndex, currentSong: song, isPlaying: false, position: 0, duration: 0 });
        stopProgressTracking();

        try {
          const p = getPlayer();
          // Replace source and play
          p.replace({ uri: url });
          p.play();

          set({ isLoading: false, isPlaying: true });
          startProgressTracking(set, get);
        } catch (e) {
          console.error("playQueue error:", e);
          set({ isLoading: false });
        }
      },

      togglePlay: async () => {
        const p = getPlayer();
        const { isPlaying } = get();
        try {
          if (isPlaying) {
            p.pause();
            set({ isPlaying: false });
          } else {
            p.play();
            set({ isPlaying: true });
          }
        } catch (e) {
          console.error("togglePlay error:", e);
        }
      },

      next: async () => {
        const { queue, currentIndex, repeat, shuffle } = get();
        if (!queue.length) return;
        let nextIndex: number;
        if (shuffle) {
          nextIndex = Math.floor(Math.random() * queue.length);
        } else if (currentIndex < queue.length - 1) {
          nextIndex = currentIndex + 1;
        } else if (repeat === "all") {
          nextIndex = 0;
        } else {
          return;
        }
        await get().playQueue(queue, nextIndex);
      },

      prev: async () => {
        const { queue, currentIndex, position } = get();
        if (!queue.length) return;
        // If >3s in, restart current song; otherwise go prev
        if (position > 3000 && currentIndex >= 0) {
          const p = getPlayer();
          p.seekTo(0);
          set({ position: 0 });
          return;
        }
        const prevIndex = currentIndex > 0 ? currentIndex - 1 : 0;
        await get().playQueue(queue, prevIndex);
      },

      seek: async (ms: number) => {
        try {
          const p = getPlayer();
          p.seekTo(ms / 1000);
          set({ position: ms });
        } catch (e) {
          console.error("seek error:", e);
        }
      },

      toggleShuffle: () => {
        set({ shuffle: !get().shuffle });
      },

      cycleRepeat: () => {
        const next = get().repeat === "off" ? "all" : get().repeat === "all" ? "one" : "off";
        set({ repeat: next });
      },
    }),
    {
      name: "music-hub-player",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        repeat: state.repeat,
        shuffle: state.shuffle,
        isOfflineMode: state.isOfflineMode,
      }),
    }
  )
);
