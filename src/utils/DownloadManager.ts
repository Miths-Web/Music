import * as FileSystem from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import { Platform } from 'react-native';
import { Song, api } from '../services/api';

/**
 * Handles downloading of high-quality MP3s and Synced Lyrics (.lrc)
 * directly to the user's device storage.
 */
export class DownloadManager {
  static async downloadSong(song: Song, onProgress?: (progress: number) => void) {
    try {
      if (!song.stream_url) throw new Error("No stream URL available for this song.");

      // Request media library permissions
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        throw new Error("Storage permissions are required to download songs.");
      }

      const safeTitle = `${song.title.replace(/[^a-zA-Z0-9 -]/g, '')} - ${song.artist.replace(/[^a-zA-Z0-9 -]/g, '')}`;
      
      // Setup local paths in the app's document directory first
      const audioLocalUri = `${(FileSystem as any).documentDirectory}${safeTitle}.mp3`;
      const lyricsLocalUri = `${(FileSystem as any).documentDirectory}${safeTitle}.lrc`;

      // 1. Download MP3
      const downloadResumable = FileSystem.createDownloadResumable(
        song.stream_url,
        audioLocalUri,
        {},
        (downloadProgress) => {
          const progress = downloadProgress.totalBytesWritten / downloadProgress.totalBytesExpectedToWrite;
          if (onProgress) onProgress(progress);
        }
      );

      const downloadResult = await downloadResumable.downloadAsync();
      if (!downloadResult?.uri) throw new Error("Failed to download audio file.");

      // Save MP3 to public Media Library (Music folder)
      const audioAsset = await MediaLibrary.createAssetAsync(downloadResult.uri);
      let album = await MediaLibrary.getAlbumAsync("Music Hub");
      if (!album) {
        album = await MediaLibrary.createAlbumAsync("Music Hub", audioAsset, false);
      } else {
        await MediaLibrary.addAssetsToAlbumAsync([audioAsset], album, false);
      }

      // 2. Fetch and Download Lyrics (.lrc)
      try {
        const lyricsData = await api.lyrics(song);
        if (lyricsData.synced || lyricsData.plain) {
          const lrcContent = lyricsData.synced || lyricsData.plain || "";
          await FileSystem.writeAsStringAsync(lyricsLocalUri, lrcContent);
          
          // Note: MediaLibrary only officially supports Audio/Video/Images, 
          // so .lrc files might not show up in the Gallery app, but they will exist in the file system.
          if (Platform.OS === 'android') {
            const lrcAsset = await MediaLibrary.createAssetAsync(lyricsLocalUri);
            await MediaLibrary.addAssetsToAlbumAsync([lrcAsset], album, false);
          }
        }
      } catch (lyricsError) {
        console.warn("Could not download lyrics:", lyricsError);
      }

      return { success: true, message: `Saved ${song.title} to Music Hub folder!` };
    } catch (error: any) {
      console.error("DownloadManager error:", error);
      return { success: false, message: error.message || "Failed to download." };
    }
  }
}
