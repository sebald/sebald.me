import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { lastLine } from '../lib/ending';
import { STEP_MS } from './ghost-moves';
import { INCIDENTS } from './incidents';
import {
  FEET_ROW,
  PART_STEPS,
  type RevealPart,
  coveringPixel,
  feetAt,
  inTwoLines,
  partAfter,
  pressedAt,
} from './reveal-parts';

const follow = (next: (part: RevealPart) => RevealPart | null) => {
  const parts: RevealPart[] = [];
  for (let part: RevealPart | null = 'dark'; part; part = next(part))
    parts.push(part);
  return parts;
};

describe('the reveal scene', () => {
  it('goes from the dark to the card by itself', () => {
    assert.deepEqual(follow(partAfter), [
      'dark',
      'half',
      'calm',
      'talk',
      'rest',
      'flash',
      'fading',
    ]);
  });

  it('is over after four presses, each finishing what is running', () => {
    assert.deepEqual(follow(pressedAt), ['dark', 'talk', 'rest', 'flash']);
  });

  it('leaves the whole line to read for three seconds at both paces', () => {
    for (const pace of ['full', 'short'] as const)
      assert.ok(PART_STEPS[pace].rest * STEP_MS >= 3000, pace);
  });
});

describe('the line', () => {
  it('is split where its halves are most alike', () => {
    assert.deepEqual(inTwoLines('“One two three. Four five six.”'), [
      '“One two three.',
      'Four five six.”',
    ]);
    assert.deepEqual(inTwoLines('Word'), ['Word', '']);
  });

  it('is short enough for the bubble in every incident', () => {
    for (const incident of INCIDENTS)
      for (const half of inTwoLines(lastLine(incident)))
        assert.ok(half.length <= 34, incident.id);
  });
});

describe('the room', () => {
  it('covers every window in whole device pixels', () => {
    for (const dpr of [1, 1.5, 2, 3])
      for (const [columns, rows] of [
        [365, 228],
        [480, 270],
        [860, 360],
        [400, 420],
      ] as const) {
        const scale = 3.5;
        const art = coveringPixel({
          width: columns / 480,
          height: rows / 270,
          scale,
          dpr,
        });
        assert.ok(480 * art >= columns * scale - 1e-6);
        assert.ok(270 * art >= rows * scale - 1e-6);
        assert.ok(art >= scale);
        assert.ok(Math.abs(art * dpr - Math.round(art * dpr)) < 1e-9);
      }
  });

  it('keeps floor under their feet in a low window', () => {
    assert.equal(feetAt(270), FEET_ROW);
    assert.equal(feetAt(200), 194);
  });
});
