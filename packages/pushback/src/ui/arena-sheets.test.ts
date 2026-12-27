import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { describe, it } from 'node:test';

const ARENA = new URL('../assets/arena/', import.meta.url);

describe('the arena’s pictures', () => {
  // A fifth smaller than as PNG, 77 KB of what loads while the title waits.
  // The cutting tools write PNG: `cwebp -lossless -exact -z 9`
  it('are lossless WebP, every pixel as it was cut', () => {
    const pictures = readdirSync(ARENA).filter(name => !name.endsWith('.json'));
    assert.ok(pictures.length > 0);
    for (const name of pictures) {
      assert.match(name, /\.webp$/);
      const head = readFileSync(new URL(name, ARENA)).toString('latin1', 0, 64);
      assert.ok(head.includes('VP8L'), `${name} is not lossless`);
    }
  });
});
