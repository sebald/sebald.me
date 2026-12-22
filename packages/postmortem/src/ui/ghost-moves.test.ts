import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { GHOST_NO } from '../assets/manifest';
import { FLIGHT_MS, frameAt, type GhostMove, STEP_MS } from './ghost-moves';

const rest = { x: 50, y: 0 };
const to = { x: 10, y: 80, pose: 'left' } as const;

const poses = (move: GhostMove, from: number, count: number) =>
  Array.from({ length: count }, (_, i) => frameAt(move, from + i, rest)?.pose);

describe('the ghost over the board', () => {
  it('comes in, turns its head and rests facing us', () => {
    const doubt: GhostMove = { kind: 'doubt', rest };
    assert.deepEqual(poses(doubt, 4, 8), [...GHOST_NO]);
    assert.deepEqual(frameAt(doubt, 99, null), { ...rest, pose: 'no-front' });
  });

  it('lets the lights go down first, then looks both ways', () => {
    const ask: GhostMove = { kind: 'ask', rest };
    assert.equal(frameAt(ask, 2, null), null);
    assert.deepEqual(poses(ask, 7, 6), [
      'left',
      'left',
      'left',
      'right',
      'right',
      'right',
    ]);
  });

  it('is beside whoever was named, pointing, as the answer comes', () => {
    const last = FLIGHT_MS / STEP_MS - 1;
    assert.deepEqual(frameAt({ kind: 'point', rest, to }, last, rest), to);
    assert.deepEqual(frameAt({ kind: 'found', to }, 0, to), to);
  });

  it('says no beside them and goes back to wait', () => {
    const deny: GhostMove = { kind: 'deny', rest, to };
    assert.deepEqual(poses(deny, 0, 8), [...GHOST_NO]);
    assert.equal(frameAt(deny, 0, to)?.x, to.x);
    assert.equal(frameAt(deny, 10, to)?.x, rest.x);
  });

  it('stands still with reduced motion, the head turned for a no', () => {
    assert.deepEqual(frameAt({ kind: 'deny', rest, to }, 0, null, true), {
      ...to,
      pose: 'no-left',
    });
    assert.deepEqual(frameAt({ kind: 'ask', rest }, 0, null, true), {
      ...rest,
      pose: 'hover-1',
    });
  });
});
