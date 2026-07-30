import { create } from "zustand";
import TrackPlayer, {
  AppKilledPlaybackBehavior,
  Capability,
  RepeatMode,
  Event,
  State as TPState,
  Track
} from "react-native-track-player";
import { Song } from "../services/api";

type RepeatState = "off" | "all" | "one";

export type PlayerState = {
  queue: Song[];
  currentIndex: number;
  currentSong: Song | null;
  isPlaying: boolean;
  isLoading: boolean;
  position: number;
  duration: number;
  shuffle: boolean;
  repeat: RepeatState;

  initPlayer: () => Promise<void>;
  playQueue: (songs: Song[], startIndex?: number) => Promise<void>;
  play: () => Promise<void>;
  pause: () => Promise<void>;
  togglePlay: () => Promise<void>;
  next: () => Promise<void>;
  prev: () => Promise<void>;
  seekTo: (ms: number) => Promise<void>;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  updateProgress: (pos: number, dur: number) => void;
  setPlayingState: (playing: boolean) => void;
  setCurrentSong: (song: Song | null, index: number) => void;
};

let isInitialized = false;

export const usePlayerStore = create<PlayerState>((set, get) => ({
  queue: [],
  currentIndex: -1,
  currentSong: null,
  isPlaying: false,
  isLoading: false,
  position: 0,
  duration: 0,
  shuffle: false,
  repeat: "off",

  initPlayer: async () => {
    if (isInitialized) return;
    try {
      await TrackPlayer.setupPlayer({
        autoHandleInterruptions: true,
      });
      await TrackPlayer.updateOptions({
        android: {
          appKilledPlaybackBehavior: AppKilledPlaybackBehavior.StopPlaybackAndRemoveNotification,
        },
        capabilities: [
          Capability.Play,
          Capability.Pause,
          Capability.SkipToNext,
          Capability.SkipToPrevious,
          Capability.SeekTo,
          Capability.Stop,
        ],
        compactCapabilities: [Capability.Play, Capability.Pause, Capability.SkipToNext],
      });
      isInitialized = true;
    } catch (e) {
      console.warn("TrackPlayer Init Error:", e);
    }
  },

  playQueue: async (songs, startIndex = 0) => {
    const { initPlayer, shuffle } = get();
    await initPlayer();

    let list = [...songs];
    let startIdx = startIndex;

    if (shuffle) {
      const first = list.splice(startIndex, 1)[0];
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
      list.unshift(first);
      startIdx = 0;
    }

    set({ queue: list, currentIndex: startIdx, currentSong: list[startIdx], isPlaying: true });

    const tracks: Track[] = list.map((s) => ({
      id: s.id,
      url: s.stream_url || "",
      title: s.title,
      artist: s.artist,
      artwork: s.image,
      duration: s.duration,
    }));

    await TrackPlayer.reset();
    await TrackPlayer.add(tracks);
    await TrackPlayer.skip(startIdx);
    await TrackPlayer.play();
  },

  play: async () => {
    await TrackPlayer.play();
    set({ isPlaying: true });
  },

  pause: async () => {
    await TrackPlayer.pause();
    set({ isPlaying: false });
  },

  togglePlay: async () => {
    const { isPlaying, play, pause } = get();
    if (isPlaying) await pause();
    else await play();
  },

  next: async () => {
    await TrackPlayer.skipToNext();
  },

  prev: async () => {
    await TrackPlayer.skipToPrevious();
  },

  seekTo: async (ms) => {
    await TrackPlayer.seekTo(ms / 1000);
    set({ position: ms });
  },

  toggleShuffle: () => set((s) => ({ shuffle: !s.shuffle })),

  cycleRepeat: () => {
    const nextR = get().repeat === "off" ? "all" : get().repeat === "all" ? "one" : "off";
    set({ repeat: nextR });
    
    let tpRepeat = RepeatMode.Off;
    if (nextR === "all") tpRepeat = RepeatMode.Queue;
    if (nextR === "one") tpRepeat = RepeatMode.Track;
    TrackPlayer.setRepeatMode(tpRepeat).catch(() => {});
  },

  updateProgress: (pos, dur) => set({ position: pos * 1000, duration: dur * 1000 }),
  setPlayingState: (playing) => set({ isPlaying: playing }),
  setCurrentSong: (song, index) => set({ currentSong: song, currentIndex: index }),
}));

// Global Event Listeners for TrackPlayer
TrackPlayer.addEventListener(Event.PlaybackState, (event) => {
  const isPlaying = event.state === TPState.Playing || event.state === TPState.Buffering;
  usePlayerStore.getState().setPlayingState(isPlaying);
});

TrackPlayer.addEventListener(Event.PlaybackTrackChanged, async (event) => {
  if (event.nextTrack !== undefined && event.nextTrack !== null) {
    const track = await TrackPlayer.getTrack(event.nextTrack);
    const queue = usePlayerStore.getState().queue;
    if (track) {
      const song = queue.find((s) => s.id === track.id);
      if (song) {
        usePlayerStore.getState().setCurrentSong(song, event.nextTrack);
      }
    }
  }
});

TrackPlayer.addEventListener(Event.PlaybackProgressUpdated, (event) => {
  usePlayerStore.getState().updateProgress(event.position, event.duration);
});
