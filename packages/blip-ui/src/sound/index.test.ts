import {
  CHIP,
  PATTERNS,
  type Piece,
  compile,
  fitsChip,
} from '@sebald/blip-ui/sound';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));

/** Every module `@sebald/blip-ui/sound` loads, followed through its relative imports */
const reached = (entry: string, seen = new Set<string>()) => {
  if (seen.has(entry)) return seen;
  seen.add(entry);
  const source = readFileSync(entry, 'utf8');
  for (const [, path] of source.matchAll(/from '(\.[^']+)'/g))
    reached(resolve(dirname(entry), `${path}.ts`), seen);
  return seen;
};

describe('@sebald/blip-ui/sound', () => {
  it('compiles and checks a piece', () => {
    const piece: Piece = {
      name: 'test',
      bpm: 96,
      chords: ['Cm', 'Ab'],
      tracks: [
        { chip: 'fm', voice: 'bass', layer: 0, pattern: PATTERNS.eighths(36) },
        { chip: 'psg', voice: 'lead', layer: 1, line: 'C5 - Eb5 - G5 - - -' },
      ],
    };
    assert.equal(fitsChip(compile(piece)), true);
    assert.equal(CHIP.psg, 3);
  });

  it('loads nothing that renders', () => {
    const files = [...reached(resolve(here, 'index.ts'))];
    for (const file of files) {
      assert.ok(file.endsWith('.ts'), file);
      assert.doesNotMatch(readFileSync(file, 'utf8'), /from 'react'/, file);
    }
  });
});
