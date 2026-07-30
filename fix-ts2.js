const fs = require('fs');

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

const allFiles = [
  'app/(drawer)/artist/[id].tsx',
  'app/(drawer)/library.tsx',
  'app/album/[id].tsx',
  'app/playlist/[id].tsx',
  'src/components/AlbumCard.tsx',
  'src/components/MiniPlayer.tsx',
  'src/components/TrackItem.tsx',
  'app/player.tsx'
];

for (const file of allFiles) {
  replaceInFile(file, [
    [/\.brand/g, '"#1DB954"'],
    [/\.muted/g, '"rgba(255,255,255,0.6)"'],
    [/\.info/g, '"#007AFF"'],
    [/\.surfaceElevated/g, '"#2C2C2E"'],
    [/\.surfaceTertiary/g, '"rgba(255,255,255,0.1)"'],
    [/\.onSurface/g, '"#fff"'],
  ]);
}

console.log("Fixes applied");
