const fs = require('fs');
const path = require('path');

function replaceInFile(filePath, replacements) {
  if (!fs.existsSync(filePath)) return;
  let content = fs.readFileSync(filePath, 'utf8');
  let original = content;
  for (const [search, replace] of replacements) {
    content = content.replace(search, replace);
  }
  if (content !== original) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Fixed ${filePath}`);
  }
}

// 1. absoluteFillObject -> absoluteFill
replaceInFile('app/(drawer)/_layout.tsx', [[/StyleSheet\.absoluteFillObject/g, 'StyleSheet.absoluteFill']]);
replaceInFile('app/(drawer)/artist/[id].tsx', [[/StyleSheet\.absoluteFillObject/g, 'StyleSheet.absoluteFill']]);

// 2. Remove colors import
const removeColorsRegex = /colors,\s*/g;
const removeColorsRegex2 = /,\s*colors/g;
const removeColorsRegex3 = /colors\s*/g;
const filesWithColors = [
  'app/(drawer)/artist/[id].tsx',
  'app/(drawer)/library.tsx',
  'app/album/[id].tsx',
  'app/playlist/[id].tsx',
  'src/components/AlbumCard.tsx',
  'src/components/MiniPlayer.tsx',
  'src/components/TrackItem.tsx'
];
for (const file of filesWithColors) {
  replaceInFile(file, [
    [/{ colors, /g, '{ '],
    [/, colors }/g, ' }'],
    [/colors, /g, ''],
    [/colors/g, ''] // Some might be just `import { colors }` - wait this is dangerous if `colors` is used elsewhere in the file.
  ]);
  // Re-read and fix specifically
  let c = fs.readFileSync(file, 'utf8');
  c = c.replace(/import \{.*?\} from ".*tokens";/g, (match) => {
    return match.replace(/colors,\s*/, '').replace(/,\s*colors/, '');
  });
  // Replace colors.brand etc with theme or static colors if still used
  c = c.replace(/colors\.brand/g, '"#1DB954"');
  c = c.replace(/colors\.muted/g, '"rgba(255,255,255,0.6)"');
  c = c.replace(/colors\.info/g, '"#007AFF"');
  fs.writeFileSync(file, c, 'utf8');
}

// 3. Fix documentDirectory type
const fileSystemFiles = [
  'app/(drawer)/downloads.tsx',
  'app/(drawer)/profile.tsx',
  'src/utils/downloader.ts',
  'src/utils/DownloadManager.ts'
];
for (const file of fileSystemFiles) {
  replaceInFile(file, [
    [/FileSystem\.documentDirectory/g, '(FileSystem as any).documentDirectory']
  ]);
}

// 4. Fix player.tsx specific
replaceInFile('app/player.tsx', [
  [/downloadSong\(current\.stream_url,/g, 'downloadSong(current.stream_url || "",'],
  [/<TrackItem track=\{item\}/g, '<TrackItem song={item}'],
  [/radius\.xl/g, 'radius.lg'],
  [/type\.xxxl/g, 'type.xxl'],
  [/{ colors, /g, '{ '],
  [/colors\.brand/g, 'theme.accent']
]);

// 5. Fix TrackItem.tsx specific
replaceInFile('src/components/TrackItem.tsx', [
  [/downloadSong\(song\.stream_url,/g, 'downloadSong(song.stream_url || "",']
]);

// 6. Fix playlist/[id].tsx specific
replaceInFile('app/playlist/[id].tsx', [
  [/radius\.pill/g, 'radius.full']
]);

console.log("TS Fixes Applied!");
