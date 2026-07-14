# open-lyric-sync

> Real-time lyric synchronization for any audio stream — browser, Node.js, mobile.  
> Echtzeit-Lyrik-Synchronisation für jeden Audio-Stream — Browser, Node.js, Mobile.

[![CI](https://github.com/KoMMb0t/open-lyric-sync/actions/workflows/ci.yml/badge.svg)](https://github.com/KoMMb0t/open-lyric-sync/actions)
[![npm](https://img.shields.io/npm/v/open-lyric-sync)](https://www.npmjs.com/package/open-lyric-sync)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

---

## What it does

`open-lyric-sync` takes an audio stream and a lyrics file (LRC, SRT, plain text) and emits the correct lyric line in real time — with sub-100ms accuracy. It works entirely offline, needs no API key, and runs in any JavaScript environment.

```typescript
import { LyricSync } from 'open-lyric-sync';

const sync = new LyricSync({
  lrcContent: '[00:12.00]Hello world\n[00:15.50]This is a test',
  audioElement: document.querySelector('audio'),
});

sync.on('line', (line) => {
  console.log(`[${line.timestamp}ms] ${line.text}`);
});

sync.start();
```

---

## Features

| Feature | Status |
|---|---|
| LRC file parsing (standard + enhanced) | ✅ |
| SRT subtitle parsing | ✅ |
| Plain text with timestamps | ✅ |
| Web Audio API integration | ✅ |
| Node.js stream support | ✅ |
| Offline-first (no API required) | ✅ |
| Word-level sync (enhanced LRC) | ✅ |
| Karaoke highlighting | ✅ |
| Auto-scroll support | ✅ |
| TypeScript-first | ✅ |

---

## Installation

```bash
npm install open-lyric-sync
# or
pnpm add open-lyric-sync
```

---

## Usage

### Browser — Basic

```typescript
import { LyricSync } from 'open-lyric-sync';

const audio = document.getElementById('player') as HTMLAudioElement;
const lrc = await fetch('/song.lrc').then(r => r.text());

const sync = new LyricSync({ lrcContent: lrc, audioElement: audio });

sync.on('line', ({ text, index, timestamp }) => {
  document.getElementById('lyrics').textContent = text;
});

sync.start();
```

### Node.js — File-based

```typescript
import { LyricSync, parseLRC } from 'open-lyric-sync';
import { readFileSync } from 'fs';

const lrc = readFileSync('./song.lrc', 'utf-8');
const lines = parseLRC(lrc);

console.log(`Parsed ${lines.length} lyric lines`);
lines.forEach(line => {
  console.log(`${line.timestamp}ms: ${line.text}`);
});
```

### Karaoke Mode (Word-level)

```typescript
const sync = new LyricSync({
  lrcContent: enhancedLrc, // Enhanced LRC with word timestamps
  audioElement: audio,
  mode: 'karaoke',
});

sync.on('word', ({ word, startMs, endMs, lineIndex }) => {
  highlightWord(word, startMs, endMs);
});
```

---

## LRC Format Support

```
# Standard LRC
[00:12.00]First line of lyrics
[00:15.50]Second line

# Enhanced LRC (word-level)
[00:12.00]<00:12.00>Hello <00:12.50>world <00:13.00>this <00:13.40>is

# Metadata
[ti:Song Title]
[ar:Artist Name]
[al:Album Name]
[length:3:45]
```

---

## API Reference

### `LyricSync`

```typescript
const sync = new LyricSync(options: LyricSyncOptions);

// Events
sync.on('line', (line: LyricLine) => void)
sync.on('word', (word: LyricWord) => void)    // Enhanced LRC only
sync.on('end', () => void)
sync.on('error', (error: Error) => void)

// Control
sync.start(): void
sync.pause(): void
sync.resume(): void
sync.seek(timestampMs: number): void
sync.destroy(): void

// State
sync.currentLine: LyricLine | null
sync.currentIndex: number
sync.isPlaying: boolean
```

### `parseLRC(content: string): LyricLine[]`

Parses an LRC string and returns an array of lyric lines with timestamps.

### `parseSRT(content: string): LyricLine[]`

Parses an SRT subtitle file and returns lyric lines.

---

## Contributing

Contributions welcome! See [CONTRIBUTING.md](CONTRIBUTING.md).

```bash
git clone https://github.com/KoMMb0t/open-lyric-sync.git
cd open-lyric-sync
pnpm install
pnpm test
```

---

## License

MIT © KoMMb0t
