import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { airFor, faceRoom } from './air';

describe('airFor', () => {
  it('is all of it where the roomy column fits', () => {
    assert.equal(airFor({ spare: 90, lacking: 0 }), 1);
    assert.equal(airFor({ spare: 90, lacking: -30 }), 1);
  });

  it('is none where even the closest one does not', () => {
    assert.equal(airFor({ spare: -5, lacking: 100 }), 0);
  });

  it('is the share that fills the room between', () => {
    assert.equal(airFor({ spare: 30, lacking: 90 }), 0.25);
  });
});

describe('faceRoom', () => {
  it('is 26 stage pixels with room for it', () => {
    assert.equal(faceRoom({ width: 226, faces: 7, scale: 4 }), 26);
  });

  it('shrinks in a narrow column, down to 19', () => {
    assert.equal(faceRoom({ width: 176, faces: 7, scale: 4 }), 21.5);
    assert.equal(faceRoom({ width: 160, faces: 10, scale: 4 }), 19);
  });

  it('leaves a gap between the borders, the X a little further apart', () => {
    const [width, faces, scale] = [173, 7, 3.5];
    const bordered = faceRoom({ width, faces, scale }) + 2;
    const gaps = width - faces * bordered;
    assert.ok(gaps / (faces - 1) > 1 + 2 / scale);
  });
});
