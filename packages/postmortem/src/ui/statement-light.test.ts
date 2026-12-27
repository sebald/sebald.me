import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import inc001 from '../incidents/inc-001.json' with { type: 'json' };
import type { FurnitureType } from '../lib/board';
import { type Clue, parseIncident } from '../lib/incident';
import { hasCell } from '../lib/position';
import { clueCells } from '../lib/press';
import { lightOf, lightsOf } from './statement-light';

const parsed = parseIncident(inc001);
assert.ok(parsed.ok);
const { incident } = parsed;
const [subject, other] = incident.cast.map(({ id }) => id);

const about = (
  type: 'besideFurniture' | 'notBesideFurniture',
  furniture: FurnitureType,
) => lightOf(incident, { type, subject, furniture, text: '' } as Clue)!;

describe('lightOf', () => {
  it('is null for a statement that names no place', () => {
    assert.equal(
      lightOf(incident, {
        type: 'sameRoomAs',
        subject: subject!,
        other: other!,
        text: '',
      }),
      null,
    );
  });

  it('marks a table on two cells and those beside it, but not the whiteboard there', () => {
    assert.deepEqual(about('besideFurniture', 'meetingTable'), [
      [1, 5],
      [1, 6],
      [2, 5],
      [2, 6],
    ]);
  });

  it('never goes through a wall', () => {
    const cells = about('besideFurniture', 'desk');
    assert.ok(hasCell(cells, [3, 1]));
    assert.ok(hasCell(cells, [4, 1]));
    assert.ok(!hasCell(cells, [2, 1]));
  });

  it('marks the furniture alone when someone was not beside it', () => {
    assert.deepEqual(about('notBesideFurniture', 'meetingTable'), [
      [1, 5],
      [1, 6],
    ]);
  });

  it('marks what every other statement names, no more', () => {
    for (const clue of incident.clues) {
      const light = lightOf(incident, clue);
      if (light && clue.type !== 'besideFurniture')
        assert.deepEqual(light, clueCells(incident, clue));
    }
  });
});

describe('lightsOf', () => {
  it('has all that any statement marks', () => {
    const all = lightsOf(incident);
    for (const clue of incident.clues)
      for (const at of lightOf(incident, clue) ?? [])
        assert.ok(hasCell(all, at));
  });
});
