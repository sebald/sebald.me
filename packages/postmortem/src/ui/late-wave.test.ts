import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { INCIDENTS } from './incidents';
import {
  ANSWER_AT,
  hopLands,
  hopLift,
  idleCandidates,
  lightsAt,
  raisedOver,
  WAVE_STEPS,
  waveLift,
} from './late-wave';

const steps = Array.from({ length: WAVE_STEPS }, (_, step) => step);

describe('the late wave', () => {
  it('runs from the left column to the right one, each as high as the other', () => {
    for (const size of [4, 6, 9]) {
      const peaks = Array.from({ length: size }, (_, i) =>
        steps.findIndex(step => waveLift(step, i + 1, size) === 10),
      );
      assert.ok(!peaks.includes(-1), `${size}: ${peaks}`);
      assert.deepEqual(
        peaks,
        peaks.toSorted((a, b) => a - b),
      );
      assert.ok(peaks[0]! < peaks.at(-1)!);
    }
  });

  it('is over before the culprit hops, in the light of their room alone', () => {
    const hops = steps.filter(step => hopLift(step) > 0);
    for (const step of hops) {
      assert.equal(lightsAt(step), 'room');
      for (const size of [4, 6, 9])
        for (let column = 1; column <= size; column++)
          assert.equal(waveLift(step, column, size), 0);
    }
    assert.ok(hopLands(hops.at(-1)! + 1));
    assert.ok(hops.at(-1)! + 1 < ANSWER_AT);
  });

  it('raises an answer over tall furniture, on every cell of every board', () => {
    for (const { board, id } of INCIDENTS)
      for (const { position } of board.cells.flat()) {
        const raised = raisedOver(board, position, 1);
        assert.ok(raised >= 0 && raised <= 12, `${id} ${position}`);
        assert.equal(raisedOver(board, position, 6), 0);
      }
  });

  it('leaves someone beside the culprit out of it, never the target', () => {
    for (const { culprit, ...incident } of INCIDENTS) {
      const idle = idleCandidates(incident, culprit);
      assert.ok(idle.length > 0, incident.id);
      assert.ok(!idle.includes(culprit) && !idle.includes(incident.target));
    }
  });
});
