/**
 * LRC Parser — Standard and Enhanced LRC format
 * Supports: [mm:ss.xx] timestamps, <mm:ss.xx> word timestamps, metadata tags
 * @license MIT
 */

import type { LyricLine, LyricWord, LyricMetadata } from '../types.js';

// [mm:ss.xx] or [mm:ss.xxx]
const LINE_TIMESTAMP_RE = /\[(\d{2}):(\d{2})\.(\d{2,3})\]/g;
// <mm:ss.xx> word-level timestamp
const WORD_TIMESTAMP_RE = /<(\d{2}):(\d{2})\.(\d{2,3})>/g;
// Metadata tags: [ti:Title], [ar:Artist], etc.
const META_RE = /^\[(\w+):(.+)\]$/;

function parseTimestamp(min: string, sec: string, ms: string): number {
  const msNorm = ms.length === 2 ? parseInt(ms) * 10 : parseInt(ms);
  return parseInt(min) * 60_000 + parseInt(sec) * 1_000 + msNorm;
}

export function parseLRC(content: string): {
  lines: LyricLine[];
  metadata: LyricMetadata;
} {
  const rawLines = content.split('\n');
  const lines: LyricLine[] = [];
  const metadata: LyricMetadata = {};

  for (const raw of rawLines) {
    const trimmed = raw.trim();
    if (!trimmed) continue;

    // Metadata
    const metaMatch = META_RE.exec(trimmed);
    if (metaMatch) {
      const [, key, value] = metaMatch;
      switch (key.toLowerCase()) {
        case 'ti': metadata.title = value.trim(); break;
        case 'ar': metadata.artist = value.trim(); break;
        case 'al': metadata.album = value.trim(); break;
        case 'offset': metadata.offset = parseInt(value.trim()); break;
      }
      continue;
    }

    // Lyric lines — extract all timestamps from one line
    const timestamps: number[] = [];
    let match: RegExpExecArray | null;
    LINE_TIMESTAMP_RE.lastIndex = 0;

    while ((match = LINE_TIMESTAMP_RE.exec(trimmed)) !== null) {
      timestamps.push(parseTimestamp(match[1], match[2], match[3]));
    }

    if (timestamps.length === 0) continue;

    // Text after all timestamps
    const text = trimmed.replace(LINE_TIMESTAMP_RE, '').trim();
    if (!text) continue;

    // Parse word-level timestamps if present (Enhanced LRC)
    const words = parseWords(text, timestamps[0]);

    for (const ts of timestamps) {
      lines.push({
        timestamp: ts,
        text: text.replace(WORD_TIMESTAMP_RE, '').trim(),
        index: lines.length,
        words: words.length > 0 ? words : undefined,
      });
    }
  }

  // Sort by timestamp
  lines.sort((a, b) => a.timestamp - b.timestamp);

  // Re-index after sort
  lines.forEach((line, i) => { line.index = i; });

  return { lines, metadata };
}

function parseWords(text: string, lineTimestamp: number): LyricWord[] {
  if (!text.includes('<')) return [];

  const words: LyricWord[] = [];
  const parts = text.split(WORD_TIMESTAMP_RE);

  // Enhanced LRC: <ts>word <ts>word ...
  // After split: ['', mm, ss, ms, 'word ', mm, ss, ms, 'word', ...]
  let i = 0;
  while (i < parts.length - 3) {
    if (/^\d{2}$/.test(parts[i + 1] ?? '')) {
      const startMs = parseTimestamp(parts[i + 1]!, parts[i + 2]!, parts[i + 3]!);
      const wordText = (parts[i + 4] ?? '').replace(WORD_TIMESTAMP_RE, '').trim();

      // End = next word's start (or line end)
      let endMs = startMs + 500; // default
      if (i + 5 < parts.length && /^\d{2}$/.test(parts[i + 5] ?? '')) {
        endMs = parseTimestamp(parts[i + 5]!, parts[i + 6]!, parts[i + 7]!);
      }

      if (wordText) {
        words.push({ word: wordText, startMs, endMs, lineIndex: 0 });
      }
      i += 4;
    } else {
      i++;
    }
  }

  return words;
}
