/**
 * LyricSync — Real-time lyric synchronization engine
 * Works in browser (Web Audio API) and Node.js
 * @license MIT
 */

import type { LyricLine, LyricWord, LyricSyncOptions, LyricEventMap } from '../types.js';
import { parseLRC } from '../parser/lrc.js';

type EventListener<T> = (data: T) => void;

export class LyricSync {
  private lines: LyricLine[] = [];
  private options: Required<LyricSyncOptions>;
  private currentIndex = -1;
  private intervalId?: ReturnType<typeof setInterval>;
  private listeners: Partial<{ [K in keyof LyricEventMap]: EventListener<LyricEventMap[K]>[] }> = {};

  constructor(options: LyricSyncOptions) {
    this.options = {
      lrcContent: options.lrcContent ?? '',
      srtContent: options.srtContent ?? '',
      audioElement: options.audioElement as HTMLAudioElement,
      mode: options.mode ?? 'line',
      offsetMs: options.offsetMs ?? 0,
      pollIntervalMs: options.pollIntervalMs ?? 50,
    };

    if (this.options.lrcContent) {
      const { lines } = parseLRC(this.options.lrcContent);
      this.lines = lines;
    }
  }

  // ─── Event System ─────────────────────────────────────────────────────────

  on<K extends keyof LyricEventMap>(event: K, listener: EventListener<LyricEventMap[K]>): this {
    if (!this.listeners[event]) this.listeners[event] = [] as any;
    (this.listeners[event] as EventListener<LyricEventMap[K]>[]).push(listener);
    return this;
  }

  off<K extends keyof LyricEventMap>(event: K, listener: EventListener<LyricEventMap[K]>): this {
    const arr = this.listeners[event] as EventListener<LyricEventMap[K]>[] | undefined;
    if (arr) {
      const idx = arr.indexOf(listener);
      if (idx !== -1) arr.splice(idx, 1);
    }
    return this;
  }

  private emit<K extends keyof LyricEventMap>(event: K, data: LyricEventMap[K]): void {
    const arr = this.listeners[event] as EventListener<LyricEventMap[K]>[] | undefined;
    arr?.forEach(fn => fn(data));
  }

  // ─── Control ──────────────────────────────────────────────────────────────

  start(): void {
    if (this.intervalId) return;
    this.currentIndex = -1;

    this.intervalId = setInterval(() => {
      this.tick();
    }, this.options.pollIntervalMs);
  }

  pause(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = undefined;
    }
  }

  resume(): void {
    if (!this.intervalId) this.start();
  }

  seek(timestampMs: number): void {
    // Find the correct index for the given timestamp
    this.currentIndex = this.findIndex(timestampMs) - 1;
  }

  destroy(): void {
    this.pause();
    this.listeners = {};
    this.lines = [];
  }

  // ─── State ────────────────────────────────────────────────────────────────

  get currentLine(): LyricLine | null {
    return this.lines[this.currentIndex] ?? null;
  }

  get isPlaying(): boolean {
    return !!this.intervalId;
  }

  get allLines(): LyricLine[] {
    return [...this.lines];
  }

  // ─── Internal ─────────────────────────────────────────────────────────────

  private tick(): void {
    const posMs = this.getCurrentPositionMs();
    if (posMs === null) return;

    const adjustedMs = posMs - this.options.offsetMs;
    const newIndex = this.findIndex(adjustedMs);

    if (newIndex !== this.currentIndex && newIndex >= 0) {
      this.currentIndex = newIndex;
      const line = this.lines[newIndex];
      if (line) {
        this.emit('line', line);

        // Karaoke mode: emit word events
        if (this.options.mode === 'karaoke' && line.words?.length) {
          this.scheduleWords(line.words, adjustedMs);
        }
      }
    }

    // Check for end
    if (this.currentIndex === this.lines.length - 1) {
      const lastLine = this.lines[this.currentIndex];
      if (lastLine && adjustedMs > lastLine.timestamp + 3000) {
        this.emit('end', undefined as void);
        this.pause();
      }
    }
  }

  private getCurrentPositionMs(): number | null {
    if (this.options.audioElement) {
      return this.options.audioElement.currentTime * 1000;
    }
    return null;
  }

  private findIndex(posMs: number): number {
    let result = -1;
    for (let i = 0; i < this.lines.length; i++) {
      if ((this.lines[i]?.timestamp ?? Infinity) <= posMs) {
        result = i;
      } else {
        break;
      }
    }
    return result;
  }

  private scheduleWords(words: LyricWord[], currentMs: number): void {
    for (const word of words) {
      const delay = word.startMs - currentMs;
      if (delay >= 0) {
        setTimeout(() => this.emit('word', word), delay);
      }
    }
  }
}
