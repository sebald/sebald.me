import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import inc001 from '../incidents/inc-001.json' with { type: 'json' };
import type { FurnitureType, Position } from '../lib/board';
import { type Clue, parseIncident } from '../lib/incident';
import { hasCell } from '../lib/position';
import { clueCells } from '../lib/press';
import { lightOf, lightsOf } from './statement-light';

const parsed = parseIncident(inc001);
assert.ok(parsed.ok);
const { incident } = parsed;
const [subject, other] = incident.cast.map(({ id }) => id);

const about = (
  type: 'besideFurniture' | 'notBesideFurniture' | 'onFurniture',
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
    const { cells, furniture } = about('besideFurniture', 'meetingTable');
    const table: Position[] = [
      [1, 5],
      [1, 6],
    ];
    assert.deepEqual(furniture, table);
    assert.deepEqual(cells, [...table, [2, 5], [2, 6]]);
  });

  it('never goes through a wall', () => {
    const { cells } = about('besideFurniture', 'desk');
    assert.ok(hasCell(cells, [3, 1]));
    assert.ok(hasCell(cells, [4, 1]));
    assert.ok(!hasCell(cells, [2, 1]));
  });

  it('marks the furniture alone when someone was not beside it, or on it', () => {
    for (const { cells, furniture } of [
      about('notBesideFurniture', 'meetingTable'),
      about('onFurniture', 'officeChair'),
    ])
      assert.deepEqual(cells, furniture);
  });

  it('gives a room, a line or the windows no furniture', () => {
    for (const clue of incident.clues) {
      if (clue.type.endsWith('Furniture')) continue;
      const light = lightOf(incident, clue);
      if (!light) continue;
      assert.deepEqual(light.cells, clueCells(incident, clue));
      assert.deepEqual(light.furniture, []);
    }
  });
});

describe('lightsOf', () => {
  it('has all that any statement marks', () => {
    const all = lightsOf(incident);
    for (const clue of incident.clues) {
      const light = lightOf(incident, clue);
      assert.ok(light?.cells.every(at => hasCell(all.cells, at)) ?? true);
      assert.ok(
        light?.furniture.every(at => hasCell(all.furniture, at)) ?? true,
      );
    }
  });
});
