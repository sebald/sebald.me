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
    assert.equal(faceRoom({ width: 226, faces: 7 }), 26);
  });

  it('shrinks in a narrow column, never below what it was', () => {
    assert.equal(faceRoom({ width: 170.5, faces: 7 }), 23);
    assert.equal(faceRoom({ width: 160, faces: 10 }), 21);
  });
});
