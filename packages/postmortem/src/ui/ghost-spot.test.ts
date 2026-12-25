import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { GHOST } from '../assets/manifest';
import { spotBeside } from './ghost-spot';
import { INCIDENTS } from './incidents';
import { area, personBoxes } from './room-signs';

const FIGURE = 20 * 33;

describe('where the ghost floats', () => {
  for (const incident of INCIDENTS) {
    const { size } = incident.board;
    const people = [...incident.solution.values()];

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
});
