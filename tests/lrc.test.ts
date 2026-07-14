import { describe, it, expect } from 'vitest';
import { parseLRC } from '../src/parser/lrc.js';

const SAMPLE_LRC = `
[ti:Test Song]
[ar:Test Artist]
[00:12.00]First line
[00:15.50]Second line
[01:02.00]Third line
`;

describe('parseLRC', () => {
  it('parst Standard-LRC korrekt', () => {
    const { lines, metadata } = parseLRC(SAMPLE_LRC);
    expect(lines).toHaveLength(3);
    expect(lines[0]?.timestamp).toBe(12_000);
    expect(lines[0]?.text).toBe('First line');
    expect(lines[1]?.timestamp).toBe(15_500);
    expect(lines[2]?.timestamp).toBe(62_000);
  });

  it('parst Metadaten korrekt', () => {
    const { metadata } = parseLRC(SAMPLE_LRC);
    expect(metadata.title).toBe('Test Song');
    expect(metadata.artist).toBe('Test Artist');
  });

  it('sortiert Zeilen nach Timestamp', () => {
    const lrc = '[00:30.00]Late\n[00:10.00]Early\n[00:20.00]Middle';
    const { lines } = parseLRC(lrc);
    expect(lines[0]?.text).toBe('Early');
    expect(lines[1]?.text).toBe('Middle');
    expect(lines[2]?.text).toBe('Late');
  });

  it('ignoriert leere Zeilen', () => {
    const { lines } = parseLRC('\n\n[00:01.00]Only line\n\n');
    expect(lines).toHaveLength(1);
  });

  it('behandelt mehrere Timestamps pro Zeile', () => {
    const lrc = '[00:10.00][00:20.00]Repeated line';
    const { lines } = parseLRC(lrc);
    expect(lines).toHaveLength(2);
    expect(lines[0]?.text).toBe('Repeated line');
    expect(lines[1]?.text).toBe('Repeated line');
  });
});
