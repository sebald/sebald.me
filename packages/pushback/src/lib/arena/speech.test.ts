import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { PAIRS } from '../lines';
import { TYPING_SPEED, typingDuration } from '../stage';
import { TICKS } from './cast';
import { LEAD, LENGTHS, speechFor } from './speech';

const LINES = PAIRS.flatMap(pair => [pair.phrase, pair.counter]);

describe('speechFor', () => {
  it('opens at least once, however short the line', () => {
    for (const line of ['', 'No.', ...LINES])
      assert.equal(speechFor(line)[0]![0], 'open', line);
  });

  it('never changes faster than a quarter of a second', () => {
    for (const line of LINES)
      for (const [mouth, ticks] of speechFor(line))
        assert.ok(ticks >= TICKS / 4, `${line}: ${mouth} ${ticks}`);
  });

  it('opens and shuts in turn, and starts no opening the end would cut short', () => {
    for (const line of LINES) {
      const end = (typingDuration(line) / 1000) * TICKS;
      let at = LEAD;
      speechFor(line).forEach(([mouth, ticks], i) => {
        assert.equal(mouth === 'shut', i % 2 === 1, line);
        if (mouth !== 'shut' && i > 0)
          assert.ok(at + LENGTHS.open[0] <= end + 1, line);
        at += ticks;
      });
    }
  });

  it('moves the same way for the same line, and differently for others', () => {
    const [a, b] = LINES as [string, string];
    assert.deepEqual(speechFor(a), speechFor(a));
    assert.notDeepEqual(speechFor(a), speechFor(b));
    const openings = LINES.flatMap(line =>
      speechFor(line)
        .filter(([mouth]) => mouth !== 'shut')
        .map(([, ticks]) => ticks),
    );
    assert.ok(new Set(openings).size > 6);
  });

  it('pauses at a comma, once a short opening before it is done', () => {
    const line = 'I had a long look at it, and it is not on the roadmap.';
    const comma = (line.indexOf(',') / TYPING_SPEED) * TICKS;
    let at = 0;
    const pauses = speechFor(line).filter(([mouth, ticks]) => {
      const start = at;
      at += ticks;
      return (
        mouth === 'shut' &&
        ticks >= LENGTHS.pause[0] &&
        start >= comma - 1 &&
        start <= comma + LENGTHS.open[0]
      );
    });
    assert.equal(pauses.length, 1);
  });
});
