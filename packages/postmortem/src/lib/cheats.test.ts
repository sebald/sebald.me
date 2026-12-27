import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { CHEAT_CODE, solutionAt, typeCheat } from './cheats';
import inc000 from './fixtures/four-by-four.json' with { type: 'json' };
import { parseIncident } from './incident';

const parsed = parseIncident(inc000);
if (!parsed.ok) throw new Error(parsed.errors.join('\n'));
const incident = parsed.incident;

const type = (keys: readonly string[]) =>
  keys.reduce<{ typed: string; done: boolean[] }>(
    ({ typed, done }, key) => {
      const next = typeCheat(typed, key);
      return { typed: next.typed, done: [...done, next.done] };
    },
    { typed: '', done: [] },
  ).done;

describe('typeCheat', () => {
  it('is done on the code’s last letter, and only there', () => {
    assert.deepEqual(type([...CHEAT_CODE]), [false, false, false, true]);
  });

  it('takes the code after other keys, in capitals too', () => {
    assert.deepEqual(type(['x', 'p', 'P', 'E', 'e', 'K']).at(-1), true);
  });

  it('ignores keys that are no letter, and starts over after the code', () => {
    assert.deepEqual(type(['p', 'e', 'Shift', 'e', 'k']).at(-1), true);
    assert.deepEqual(type([...CHEAT_CODE, 'k']).at(-1), false);
  });

  it('shares no letter with a board shortcut', () => {
    for (const key of 'xnurshaglm0123456789')
      assert.equal(CHEAT_CODE.includes(key), false, key);
  });
});

describe('solutionAt', () => {
  it('names who the solution puts in a cell, and nobody elsewhere', () => {
    for (const [member, position] of incident.solution)
      assert.equal(solutionAt(incident, position)?.id, member);
    const taken = [...incident.solution.values()].map(([r, c]) => `${r},${c}`);
    const free = incident.board.cells
      .flatMap((row, r) => row.map((_, c) => [r + 1, c + 1] as const))
      .find(([r, c]) => !taken.includes(`${r},${c}`))!;
    assert.equal(solutionAt(incident, free), undefined);
  });
});
