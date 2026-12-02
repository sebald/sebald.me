import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { movesOn } from './notification';

describe('the player moving on from a notification', () => {
  const key = (key: string, timeStamp: number) => ({
    type: 'keydown',
    key,
    timeStamp,
  });

  it('is their next key: the cursor moving, an answer', () => {
    assert.equal(movesOn(key('ArrowDown', 200), 100), true);
    assert.equal(movesOn(key('Enter', 200), 100), true);
    assert.equal(movesOn(key('Escape', 200), 100), true);
  });

  it('is their next tap', () => {
    assert.equal(movesOn({ type: 'pointerdown', timeStamp: 200 }, 100), true);
  });

  it('is not the press that brought the notification', () => {
    assert.equal(movesOn(key('Enter', 100), 100), false);
    assert.equal(movesOn(key('Enter', 90), 100), false);
  });

  it('is not a modifier alone, nor F6, which Base UI would take the focus with', () => {
    for (const name of ['Shift', 'Control', 'Alt', 'Meta', 'F6'])
      assert.equal(movesOn(key(name, 200), 100), false, name);
  });

  it('is not a key up or a pointer moving', () => {
    assert.equal(movesOn({ ...key('Enter', 200), type: 'keyup' }, 100), false);
    assert.equal(movesOn({ type: 'pointermove', timeStamp: 200 }, 100), false);
  });
});
