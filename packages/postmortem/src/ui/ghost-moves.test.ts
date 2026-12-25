import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { GHOST_NO } from '../assets/manifest';
import {
  COMES_MS,
  FLIGHT_MS,
  frameAt,
  type GhostMove,
  ghostRise,
  SAYS_MS,
  STEP_MS,
} from './ghost-moves';
import { waveRise } from './late-wave';

const rest = { x: 50, y: 0 };
const to = { x: 10, y: 80, pose: 'left' } as const;

const poses = (move: GhostMove, from: number, count: number) =>
  Array.from({ length: count }, (_, i) => frameAt(move, from + i).pose);

describe('the ghost over the board', () => {
  it('comes in, turns its head and rests facing us', () => {
    const doubt: GhostMove = { kind: 'doubt', rest };
    assert.deepEqual(poses(doubt, 6, 8), [...GHOST_NO]);
    assert.deepEqual(frameAt(doubt, 99), { ...rest, pose: 'no-front' });
  });

  it('lets the lights go down first, then looks both ways', () => {
    const ask: GhostMove = { kind: 'ask', rest };
    assert.ok(COMES_MS.ask > 0);
    assert.deepEqual(poses(ask, 9, 6), [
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
    const { glides, ...there } = frameAt({ kind: 'point', rest, to }, last);
    assert.deepEqual(there, to);
    assert.ok(glides! <= last * STEP_MS);
    const found: GhostMove = { kind: 'found', to, off: rest, size: 6 };
    assert.equal(frameAt(found, 0).pose, to.pose);
  });

  it('rides the wave between the columns it hovers over', () => {
    const { at } = ghostRise({ kind: 'found', to, off: rest, size: 6 })!;
    assert.ok(at >= waveRise(1, 6).at && at <= waveRise(6, 6).at);
    assert.equal(ghostRise({ kind: 'point', rest, to }), null);
  });

  it('is out of the target’s way as that answers', () => {
    const found: GhostMove = { kind: 'found', to, off: rest, size: 6 };
    assert.equal(frameAt(found, 20).x, to.x);
    const { x, y } = frameAt(found, 27);
    assert.deepEqual({ x, y }, rest);
  });

  it('says no beside them and goes back to wait', () => {
    const deny: GhostMove = { kind: 'deny', rest, to };
    assert.deepEqual(poses(deny, 0, 8), [...GHOST_NO]);
    assert.equal(frameAt(deny, 0).x, to.x);
    assert.equal(frameAt(deny, 10).x, rest.x);
  });

  it('is back beside its words before they open', () => {
    const back = frameAt({ kind: 'deny', rest, to }, 10).glides!;
    assert.equal(SAYS_MS.deny, GHOST_NO.length * STEP_MS + back);
  });

  it('stands still with reduced motion, the head turned for a no', () => {
    assert.deepEqual(frameAt({ kind: 'deny', rest, to }, 0, true), {
      ...to,
      pose: 'no-left',
    });
    assert.deepEqual(frameAt({ kind: 'ask', rest }, 0, true), {
      ...rest,
      pose: 'hover-1',
    });
  });
});
