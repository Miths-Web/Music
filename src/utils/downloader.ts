import * as FileSystem from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import { Alert, Platform } from 'react-native';

export async function downloadSong(url: string, title: string, artist: string) {
  if (!url) {
    Alert.alert('Error', 'Stream URL not available for download.');
    return;
  }

  try {
    // 1. Request Media Library Permissions (so we can save it to the public Music folder/Gallery)
    const { status } = await MediaLibrary.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'We need permission to save the song to your device.');
      return;
    }

    Alert.alert('Downloading...', 'Your song is downloading in the background.');

    // 2. Format the filename
    const safeTitle = title.replace(/[^a-zA-Z0-9 -]/g, '').trim();
    const safeArtist = artist.replace(/[^a-zA-Z0-9 -]/g, '').trim();
    const fileName = `${safeTitle} - ${safeArtist}.mp3`;
    const localUri = `${(FileSystem as any).documentDirectory}${fileName}`;

    // 3. Download the file to the app's internal storage first
    const { uri } = await FileSystem.downloadAsync(url, localUri);

    // 4. Copy the file to the external user-facing media library (Music/Audio)
    if (Platform.OS === 'android') {
      try {
        const asset = await MediaLibrary.createAssetAsync(uri);
        // Check if album already exists to avoid createAlbumAsync throwing
        const existingAlbum = await MediaLibrary.getAlbumAsync('Music Hub');
        if (existingAlbum) {
          await MediaLibrary.addAssetsToAlbumAsync([asset], existingAlbum, false);
        } else {
          await MediaLibrary.createAlbumAsync('Music Hub', asset, false);
        }
        Alert.alert('Download Complete', 'Song saved to your Music folder!');
      } catch (e) {
        console.error('MediaLibrary Error:', e);
        Alert.alert('Download Complete', 'Song downloaded, but failed to move to gallery.');
      }
    } else {
      // iOS
      await MediaLibrary.createAssetAsync(uri);
      Alert.alert('Download Complete', 'Song saved to your media library.');
    }

  } catch (e) {
    console.error('Download Error:', e);
    Alert.alert('Download Failed', 'Could not download the song. Try again later.');
  }
}
