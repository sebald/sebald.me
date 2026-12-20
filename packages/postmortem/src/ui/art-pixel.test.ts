import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { artPixel, snapOffset } from './art-pixel';

describe('artPixel', () => {
  it('is the stage pixel where that is whole already: the wide board on a 2x screen', () => {
    assert.equal(artPixel({ space: 24, art: 24, scale: 3, dpr: 2 }), 3);
  });

  it('snaps down to whole device pixels: the tall board on a 402-wide phone', () => {
    // 48 stage pixels at 1.25 hold 24 art pixels of 2.5 CSS, 7.5 device pixels
    assert.equal(artPixel({ space: 48, art: 24, scale: 1.25, dpr: 3 }), 7 / 3);
  });

  it('fits art larger than its frame: a 24-pixel face in the 20-pixel frame', () => {
    assert.equal(artPixel({ space: 20, art: 24, scale: 3, dpr: 2 }), 2.5);
  });

  it('keeps the fraction on a 1x screen, as the stage does', () => {
    assert.equal(artPixel({ space: 24, art: 24, scale: 2.5, dpr: 1 }), 2.5);
  });

  it('is never under one device pixel', () => {
    assert.equal(artPixel({ space: 4, art: 24, scale: 1, dpr: 2 }), 0.5);
  });
});

describe('snapOffset', () => {
  it('moves a box to the nearest device pixel', () => {
    const onGrid = (position: number, dpr: number) =>
      (position + snapOffset(position, dpr)) * dpr;
    assert.ok(Math.abs(onGrid(10.26, 3) - 31) < 1e-9);
    assert.ok(Math.abs(onGrid(10.1, 2) - 20) < 1e-9);
  });

  it('leaves a box already on the grid', () => {
    assert.equal(snapOffset(10 + 1 / 3, 3), 0);
  });
});
