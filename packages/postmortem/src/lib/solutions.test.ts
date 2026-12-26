import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import inc000 from './fixtures/four-by-four.json' with { type: 'json' };
import { type Incident, parseIncident } from './incident';
import { findSolutions, spareClues } from './solutions';

const parsed = parseIncident(inc000);
assert.ok(parsed.ok);
const { incident } = parsed;

/** Spare statements taken out one by one, until each that is left is needed */
const bare = (from: Incident): Incident => {
  const [spare] = spareClues(from);
  if (!spare) return from;
  return bare({ ...from, clues: from.clues.filter(clue => clue !== spare) });
};

describe('spareClues', () => {
  it('finds none where every statement is needed for the one solution', () => {
    const { clues } = bare(incident);
    assert.ok(clues.length > 0);
    for (const clue of clues) {
      const without = clues.filter(other => other !== clue);
      assert.equal(findSolutions({ ...incident, clues: without }, 2).length, 2);
    }
  });

  it('finds both of two statements that say the same', () => {
    const needed = bare(incident);
    const [first, ...others] = needed.clues;
    const again = { ...first! };
    const spare = spareClues({
      ...needed,
      clues: [first!, again, ...others],
    });
    assert.deepEqual(spare, [first, again]);
  });
});
