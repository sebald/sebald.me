import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import inc000 from './fixtures/four-by-four.json' with { type: 'json' };
import { parseIncident } from './incident';
import { allCells, culpritRuleStatus, roomAt } from './rules';

describe('culpritRuleStatus', () => {
  it('is broken by a second suspect beside the target, whoever is still to come', () => {
    const result = parseIncident(inc000);
    assert.ok(result.ok);
    const { incident } = result;
    const { board, target, suspects } = incident;
    const room = board.rooms.find(({ cells }) => cells.length >= 3)!;
    const cells = allCells(board).filter(
      cell => roomAt(board, cell) === room.id,
    );
    const inRoom = (count: number) =>
      new Map(
        [target, ...suspects.map(({ id }) => id)]
          .slice(0, count + 1)
          .map((id, i) => [id, cells[i]!]),
      );
    assert.ok(inRoom(2).size < incident.cast.length);
    assert.equal(culpritRuleStatus(incident, inRoom(1)), 'open');
    assert.equal(culpritRuleStatus(incident, inRoom(2)), 'broken');
  });
});
