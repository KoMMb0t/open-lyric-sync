/**
 * open-lyric-sync — Type Definitions
 * @license MIT
 */

export interface LyricLine {
  /** Timestamp in milliseconds */
  timestamp: number;
  /** Lyric text */
  text: string;
  /** Line index in the original file */
  index: number;
  /** Word-level data (Enhanced LRC only) */
  words?: LyricWord[];
}

export interface LyricWord {
  word: string;
  startMs: number;
  endMs: number;
  lineIndex: number;
}

export interface LyricMetadata {
  title?: string;
  artist?: string;
  album?: string;
  lengthMs?: number;
  offset?: number; // Global timing offset in ms
}

export type SyncMode = 'line' | 'karaoke';

export interface LyricSyncOptions {
  /** LRC file content */
  lrcContent?: string;
  /** SRT file content */
  srtContent?: string;
  /** HTML Audio element (browser) */
  audioElement?: HTMLAudioElement;
  /** Sync mode: 'line' (default) or 'karaoke' (word-level) */
  mode?: SyncMode;
  /** Global timing offset in ms (positive = delay lyrics) */
  offsetMs?: number;
  /** How often to check position in ms (default: 50) */
  pollIntervalMs?: number;
}

export type LyricEventMap = {
  line: LyricLine;
  word: LyricWord;
  end: void;
  error: Error;
};
