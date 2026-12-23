import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { INCIDENTS } from './incidents';
import {
  ANSWER_AT,
  cueAt,
  HOP,
  idleCandidates,
  lightsAt,
  raisedOver,
  SQUASH,
  WAVE_SOUNDS_AT,
  WAVE_STEPS,
  waveRise,
} from './late-wave';

const steps = Array.from({ length: WAVE_STEPS }, (_, step) => step);

describe('the late wave', () => {
  it('passes every column at the same pace, each as high as the other', () => {
    for (const size of [4, 6, 9]) {
      const rises = Array.from({ length: size }, (_, i) =>
        waveRise(i + 1, size),
      );
      const pace = rises[1]!.at - rises[0]!.at;
      assert.ok(pace > 0);
      for (const [i, { at, height }] of rises.entries()) {
        assert.ok(Math.abs(at - rises[0]!.at - i * pace) < 1e-9, `${size}`);
        assert.equal(height, 10);
      }
    }
  });

  it('is over before the culprit hops, in the light of their room alone', () => {
    for (const size of [4, 6, 9]) {
      const { at, lasts } = waveRise(size, size);
      assert.equal(lightsAt(Math.ceil(at + lasts + SQUASH) - 1), 'all');
    }
    assert.equal(lightsAt(HOP.at), 'room');
    assert.ok(HOP.at + HOP.lasts + SQUASH < ANSWER_AT);
  });

  it('draws the board again only when something but its place changes', () => {
    const drawn = new Set(steps.map(cueAt));
    for (const step of steps)
      assert.equal(lightsAt(cueAt(step)), lightsAt(step));
    for (const step of Object.values(WAVE_SOUNDS_AT))
      assert.ok(drawn.has(step));
    assert.equal([...drawn].filter(step => step < ANSWER_AT).length, 4);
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
