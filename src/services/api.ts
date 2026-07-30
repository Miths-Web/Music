/**
 * Base URL for the backend API.
 * In development, uses the EXPO_PUBLIC_BACKEND_URL environment variable.
 */
const BASE = process.env.EXPO_PUBLIC_BACKEND_URL || "http://localhost:8000";

/**
 * Standardized Song schema matching the backend models.
 */
export type Song = {
  id: string;
  title: string;
  artist: string;
  album: string;
  album_id: string;
  image: string;
  duration: number;
  year: string;
  language: string;
  stream_url: string | null;
  has_lyrics: boolean;
};

/**
 * Common schema for Albums, Playlists, and Charts.
 */
export type AlbumLike = {
  id: string;
  title: string;
  artist?: string;
  subtitle?: string;
  image: string;
  year?: string;
  type: string;
};

export type TrendingResponse = {
  trending_songs: Song[];
  new_albums: AlbumLike[];
  top_playlists: AlbumLike[];
  charts: AlbumLike[];
};

/**
 * Generic fetch wrapper with error handling.
 * @param path The API endpoint path.
 * @returns The JSON response.
 */
async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}/api${path}`);
  if (!res.ok) throw new Error(`HTTP Error: ${res.status}`);
  return res.json();
}

/**
 * Music Hub API Client.
 * Provides typed methods to interact with the backend MVC routes.
 */
export const api = {
  /** Fetch trending songs, new albums, and top playlists. */
  trending: (page: number = 1) => get<TrendingResponse>(`/trending?page=${page}`),
  
  /** Search for songs by query string. */
  search: (q: string, page: number = 1) => get<{ songs: Song[] }>(`/search?q=${encodeURIComponent(q)}&page=${page}`),
  
  /** Search for albums by query string. */
  searchAlbums: (q: string) => get<{ albums: AlbumLike[] }>(`/search/albums?q=${encodeURIComponent(q)}`),
  
  /** Universal search for top result, songs, and artists. */
  searchAll: (q: string) => get<any>(`/search/all?q=${encodeURIComponent(q)}`),
  
  /** Fetch curated playlists/charts for a specific language. */
  charts: (language: string) => get<{ charts: AlbumLike[] }>(`/charts/${language}`),
  
  /** Fetch artist details and top songs. */
  artist: (id: string, page: number = 1) => get<any>(`/artist/${id}?page=${page}`),

  /** Fetch detailed info for a specific song. */
  song: (id: string) => get<Song>(`/song/${id}`),
  
  /** Fetch an album and all its associated tracks. */
  album: (id: string, page: number = 1) => get<{ id: string; title: string; artist: string; image: string; songs: Song[] }>(`/album/${id}?page=${page}`),
  
  /** Fetch a curated playlist and all its tracks. */
  playlist: (id: string, page: number = 1) => get<{ id: string; title: string; image: string; songs: Song[] }>(`/playlist/${id}?page=${page}`),
  
  /** Fetch similar songs based on a seed song (Spotify Auto-Play feature). */
  recommendations: (songId: string) => get<{ songs: Song[] }>(`/recommendations?song_id=${songId}`),
  
  /** Fetch synced or plain lyrics from LRCLIB. */
  lyrics: (song: Song) => {
    // Sanitize title to improve LRCLIB match rate (remove brackets/parentheses content)
    let cleanTitle = song.title.replace(/\[.*?\]|\(.*?\)|\{.*?\}/g, "").trim();
    if (cleanTitle.includes("-")) {
      cleanTitle = cleanTitle.split("-")[0].trim();
    }
    
    const p = new URLSearchParams({
      title: cleanTitle,
      artist: song.artist.split(",")[0].trim(),
      album: song.album,
      duration: String(song.duration || 0),
    });
    return get<{ synced: string | null; plain: string | null; source: string | null }>(`/lyrics?${p.toString()}`);
  },
  
  /** Fetch user's favorite songs from MongoDB. */
  favorites: () => get<Song[]>(`/favorites`),
  
  /** Add a song to favorites in MongoDB. */
  addFavorite: async (s: Song) => {
    const res = await fetch(`${BASE}/api/favorites`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: s.id, title: s.title, artist: s.artist, image: s.image,
        stream_url: s.stream_url, duration: s.duration, album: s.album,
      }),
    });
    if (!res.ok) throw new Error("Failed to add favorite");
    return res.json();
  },
  
  /** Remove a song from favorites. */
  removeFavorite: async (id: string) => {
    const res = await fetch(`${BASE}/api/favorites/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to remove favorite");
    return res.json();
  },
};
