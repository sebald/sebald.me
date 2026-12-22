import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { GHOST } from '../assets/manifest';
import { restingSpot, spotBeside } from './ghost-spot';
import { INCIDENTS } from './incidents';
import { area, personBoxes } from './room-signs';

const FIGURE = 20 * 33;

describe('where the ghost floats', () => {
  for (const incident of INCIDENTS) {
    const { size } = incident.board;
    const people = [...incident.solution.values()];

    it(`${incident.id}: it waits where it covers nobody, or hardly`, () => {
      const box = { ...restingSpot(size, people), ...GHOST };
      for (const at of people)
        assert.ok(
          area(box, personBoxes(at).figure) <= FIGURE * 0.1,
          `covers ${at}`,
        );
    });

    it(`${incident.id}: it points at everyone without covering them`, () => {
      for (const at of people) {
        const box = { ...spotBeside(size, at, people), ...GHOST };
        assert.ok(
          area(box, personBoxes(at).figure) <= FIGURE * 0.2,
          `covers ${at}`,
        );
      }
    });
  }

  it('waits in the same place whoever is right: it knows the places only', () => {
    const { board, solution } = INCIDENTS[1]!;
    const people = [...solution.values()];
    assert.deepEqual(
      restingSpot(board.size, people),
      restingSpot(board.size, people.toReversed()),
    );
  });
});
