import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  BUDDY_STEPS,
  BUDDY_WINDOW_MS,
  GHOST_THERE,
  GHOST_WAY_MS,
  buddyLine,
  buddyRuledOut,
  buddyStep,
  ghostKeeps,
  ghostPart,
} from './buddy';
import { BUDDY_BARKS } from './lines';

describe('buddyStep', () => {
  it('dims in three steps across the silence limit', () => {
    assert.equal(buddyStep(0, 8000), 0);
    assert.equal(buddyStep(3999, 8000), 0);
    assert.equal(buddyStep(4000, 8000), 1);
    assert.equal(buddyStep(5600, 8000), 2);
    assert.equal(buddyStep(7040, 8000), BUDDY_STEPS);
    assert.equal(buddyStep(8000, 8000), BUDDY_STEPS);
  });

  it('shows nothing before the momentum cutoff is near', () => {
    // Fast counters (before half the limit) earn momentum; the first
    // step lands just before that, so a player who waits for the
    // whisper gives momentum up.
    assert.equal(buddyStep(8000 * 0.49, 8000), 0);
    assert.equal(buddyStep(8000 * 0.5, 8000), 1);
  });

  it('paces itself without a silence bar', () => {
    assert.equal(buddyStep(0, null), 0);
    assert.equal(buddyStep(BUDDY_WINDOW_MS * 0.5, null), 1);
    assert.equal(buddyStep(BUDDY_WINDOW_MS, null), BUDDY_STEPS);
  });
});

describe('buddyRuledOut', () => {
  it('rules out in steps from nothing to all, and clamps', () => {
    assert.equal(buddyRuledOut(0), 0);
    assert.ok(buddyRuledOut(1) > 0 && buddyRuledOut(2) > buddyRuledOut(1));
    assert.equal(buddyRuledOut(BUDDY_STEPS), 1);
    assert.equal(buddyRuledOut(99), 1);
    assert.equal(buddyRuledOut(-1), 0);
  });
});

describe('buddyLine', () => {
  it('uses every line before repeating one, from a seed-set start', () => {
    const lines = BUDDY_BARKS.map((_, i) => buddyLine(i, 7));
    assert.equal(new Set(lines).size, BUDDY_BARKS.length);
    assert.equal(buddyLine(BUDDY_BARKS.length, 7), buddyLine(0, 7));
    assert.notEqual(buddyLine(0, 0), buddyLine(0, 1));
  });
});

describe('ghostPart', () => {
  // A way out as a player sees it: how much is there, `ms` after it began
  const leaving = (ms: number) => ghostPart(GHOST_WAY_MS - ms, true);
  const coming = (ms: number) => ghostPart(ms, false);

  it('leaves in four steps of 50 ms, then its face alone for 80 ms', () => {
    assert.deepEqual(
      [0, 49, 50, 100, 150, 199].map(leaving),
      [5, 5, 4, 3, 2, 2],
    );
    assert.deepEqual([200, 279].map(leaving), [1, 1]);
    assert.equal(leaving(280), 0);
  });

  it('is gone in under 300 ms', () => {
    assert.ok(GHOST_WAY_MS < 300, String(GHOST_WAY_MS));
  });

  it('comes the same way backwards, face first, and is whole at the end', () => {
    assert.deepEqual(
      [1, 80, 81, 131, 181, 231].map(coming),
      [1, 1, 2, 3, 4, 5],
    );
    assert.equal(coming(GHOST_WAY_MS - 1), 5);
    assert.equal(coming(GHOST_WAY_MS), GHOST_THERE);
  });
});

describe('ghostKeeps', () => {
  const kept = (part: number, up: number) => {
    let count = 0;
    for (let y = 0; y < 4; y++)
      for (let x = 0; x < 4; x++) if (ghostKeeps(part, up, x, y)) count++;
    return count;
  };

  it('goes from the tail up', () => {
    for (let part = 2; part < GHOST_THERE; part++)
      for (let up = 0.1; up < 1; up += 0.1)
        assert.ok(kept(part, up) >= kept(part, up - 0.1), `${part} ${up}`);
    assert.equal(kept(5, 0.5), 16);
    assert.equal(kept(4, 0.05), 0);
  });

  it('has less of it left with every step, all at first and none at last', () => {
    const all = (part: number) =>
      Array.from({ length: 20 }, (_, i) => kept(part, i / 20)).reduce(
        (sum, n) => sum + n,
      );
    for (let part = 1; part <= GHOST_THERE; part++)
      assert.ok(all(part) > all(part - 1) || part === 1, String(part));
    assert.equal(all(GHOST_THERE), 320);
    assert.equal(all(1), 0);
  });
});
