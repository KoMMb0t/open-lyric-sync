/**
 * open-lyric-sync — Public API
 * Real-time lyric synchronization for any audio stream
 * @license MIT
 */

export { LyricSync } from './sync/LyricSync.js';
export { parseLRC } from './parser/lrc.js';
export type { LyricLine, LyricWord, LyricMetadata, LyricSyncOptions, SyncMode } from './types.js';
