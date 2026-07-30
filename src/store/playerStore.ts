import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import TrackPlayer, { State as TPState, Event, Capability, AppKilledPlaybackBehavior } from "react-native-track-player";
import { Song } from "@/src/services/api";

type State = {
  queue: Song[];
  index: number;
  current: Song | null;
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
  _setupPlayer: () => Promise<void>;
};

let isSetup = false;

export const usePlayerStore = create<State & Actions>()(
  persist(
    (set, get) => ({
      queue: [],
      index: 0,
      current: null,
      isPlaying: false,
      isLoading: false,
      position: 0,
      duration: 0,
      shuffle: false,
      repeat: "off",
      isOfflineMode: false,

      _setupPlayer: async () => {
        if (isSetup) return;
        try {
          await TrackPlayer.setupPlayer();
          await TrackPlayer.updateOptions({
            android: {
              appKilledPlaybackBehavior: AppKilledPlaybackBehavior.StopPlaybackAndRemoveNotification,
            },
            capabilities: [
              Capability.Play,
              Capability.Pause,
              Capability.SkipToNext,
              Capability.SkipToPrevious,
              Capability.Stop,
              Capability.SeekTo,
            ],
            compactCapabilities: [Capability.Play, Capability.Pause, Capability.SkipToNext],
          });
          isSetup = true;

          // Event Listeners
          TrackPlayer.addEventListener(Event.PlaybackState, (event) => {
            set({ isPlaying: event.state === TPState.Playing, isLoading: event.state === TPState.Buffering });
          });
          TrackPlayer.addEventListener(Event.PlaybackTrackChanged, async (event) => {
            if (event.nextTrack != null) {
              const track = await TrackPlayer.getTrack(event.nextTrack);
              if (track) set({ current: track as any, index: event.nextTrack });
            }
          });
          TrackPlayer.addEventListener(Event.PlaybackProgressUpdated, (event) => {
            set({ position: event.position * 1000, duration: event.duration * 1000 });
          });
        } catch (e) {
          console.log("TrackPlayer setup error:", e);
        }
      },

      playQueue: async (songs, startIndex = 0) => {
        await get()._setupPlayer();
        const tracks = songs.map(s => ({
          id: s.id,
          url: s.stream_url || "",
          title: s.title,
          artist: s.artist,
          artwork: s.image,
          duration: s.duration,
        }));
        
        await TrackPlayer.reset();
        await TrackPlayer.add(tracks);
        await TrackPlayer.skip(startIndex);
        await TrackPlayer.play();
        set({ queue: songs, current: songs[startIndex], index: startIndex });
      },

      togglePlay: async () => {
        const { isPlaying } = get();
        if (isPlaying) await TrackPlayer.pause();
        else await TrackPlayer.play();
      },

      next: async () => {
        await TrackPlayer.skipToNext();
      },

      prev: async () => {
        await TrackPlayer.skipToPrevious();
      },

      seek: async (ms) => {
        await TrackPlayer.seekTo(ms / 1000);
      },

      toggleShuffle: () => {
        set({ shuffle: !get().shuffle });
      },

      cycleRepeat: () => {
        const next = get().repeat === "off" ? "all" : get().repeat === "all" ? "one" : "off";
        set({ repeat: next });
      }
    }),
    {
      name: "music-hub-player",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ repeat: state.repeat, shuffle: state.shuffle, isOfflineMode: state.isOfflineMode }),
    }
  )
);
