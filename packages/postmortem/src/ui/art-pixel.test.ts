import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { LOGO, MIN_DENSITY } from '../assets/manifest';
import {
  artPixel,
  LARGEST_CELL,
  boardPixel,
  largestArt,
  logoPixel,
  onArtGrid,
  skipHintPixel,
  snapOffset,
  topRow,
  wideRoom,
} from './art-pixel';

describe('artPixel', () => {
  it('is the stage pixel where its art pixels are whole already: the wide board on a 2x screen', () => {
    // 3 CSS, 6 device pixels a stage pixel: 3 for each of 2 art pixels
    assert.equal(
      artPixel({ space: 24, art: 24, scale: 3, dpr: 2, density: 2 }),
      3,
    );
  });

  it('snaps down to whole device pixels an art pixel: the tall board on a 402-wide phone', () => {
    // 48 stage pixels at 1.25625 hold 24 of 2.5 CSS, 7.5 device pixels:
    // 3 device pixels for each of 2 art pixels
    assert.equal(
      artPixel({ space: 48, art: 24, scale: 1.25625, dpr: 3, density: 2 }),
      2,
    );
  });

  it('keeps the fraction on a 1x screen, so the board keeps its size', () => {
    // 3 CSS pixels a stage pixel: art pixels of 1.5 device pixels, not 1
    assert.equal(
      artPixel({ space: 24, art: 24, scale: 3, dpr: 1, density: 2 }),
      3,
    );
    assert.equal(
      artPixel({ space: 30.2, art: 24, scale: 1, dpr: 1, density: 2 }),
      30.2 / 24,
    );
  });

  it('fits art larger than its frame: a 24-pixel face in the 20-pixel frame', () => {
    assert.equal(
      artPixel({ space: 20, art: 24, scale: 3, dpr: 2, density: 2 }),
      2,
    );
  });

  it('rounds up where the frame cuts off no more than `crop`: a face in the phone’s small frame', () => {
    // 30.2 CSS pixels at 3x hold 48 art pixels of 1.89 device pixels: 2
    // each cut 5.4 device pixels of 96, under a sixteenth
    const face = { space: 30.2, art: 24, scale: 1, dpr: 3, density: 2 };
    assert.equal(artPixel(face), 2 / 3);
    assert.equal(artPixel({ ...face, crop: 1 / 16 }), 4 / 3);
    assert.equal(artPixel({ ...face, space: 28, crop: 1 / 16 }), 2 / 3);
  });

  it('takes a step more where `crop` allows it, though the one below just fits', () => {
    // 71.5 CSS pixels at 2x hold 48 art pixels of 2.98 device pixels
    const face = { space: 71.5, art: 24, scale: 1, dpr: 2, density: 2 };
    assert.equal(artPixel({ ...face, crop: 0.25 }), 3);
    assert.equal(artPixel({ ...face, crop: 0.26 }), 4);
  });

  it('is never under one device pixel an art pixel', () => {
    assert.equal(
      artPixel({ space: 4, art: 24, scale: 1, dpr: 2, density: 2 }),
      1,
    );
  });
});

describe('largestArt', () => {
  const at = (dpr: number) =>
    largestArt({ cell: 24, dpr, density: MIN_DENSITY });

  it('is the same on a 1x and a 2x screen', () => {
    assert.equal(at(1) * 24, LARGEST_CELL);
    assert.equal(at(2) * 24, LARGEST_CELL);
  });

  it('stays under it on whole device pixels where a zoom has none at it', () => {
    for (const dpr of [1.1, 1.75, 2.2, 2.625]) {
      const devices = (at(dpr) * dpr) / MIN_DENSITY;
      assert.ok(Math.abs(devices - Math.round(devices)) < 1e-9);
      assert.ok(at(dpr) * 24 <= LARGEST_CELL && at(dpr) * 24 > 160);
    }
  });
});

describe('onArtGrid', () => {
  it('takes pixel art at the density and whole multiples of it', () => {
    assert.equal(onArtGrid(0.5, 2), true);
    assert.equal(onArtGrid(1, 2), true);
    assert.equal(onArtGrid(16 / 32, 2), true);
  });

  it('leaves painted art, with more image pixels, smooth', () => {
    assert.equal(onArtGrid(0.25, 2), false);
    assert.equal(onArtGrid(16 / 70, 2), false);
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

describe('logoPixel', () => {
  const art = LOGO.width * MIN_DENSITY;
  const wide = (scale: number, dpr: number) =>
    logoPixel({ art, target: 104, room: 304, scale, dpr }) * dpr;
  const tall = (scale: number, dpr: number) =>
    logoPixel({ art, target: 270, room: 304, scale, dpr }) * dpr;

  it('takes the nearest whole number of device pixels, on a 1x screen too', () => {
    assert.equal(wide(3, 2), 3);
    assert.equal(wide(3, 1), 2);
    assert.equal(wide(2.25, 2), 2);
    // iPhone SE, 390 and 430 wide phones, Pixel 7
    assert.equal(tall(375 / 320, 2), 3);
    assert.equal(tall(390 / 320, 3), 5);
    assert.equal(tall(430 / 320, 3), 5);
    assert.equal(tall(412 / 320, 2.625), 4);
  });

  it('stays in its room rather than grow a step past it', () => {
    // 1.5 device pixels would round up to 2, 416 of a 375 wide screen
    assert.equal(tall(375 / 320, 1), 1);
  });

  it('is never less than a device pixel', () => {
    assert.equal(tall(0.5, 1), 1);
  });
});

describe('boardPixel', () => {
  const cellOn = (width: number, height: number, whole = 2) =>
    boardPixel({ whole, cell: 24, width, height }) * 24;

  it('gives a phone from 390 pixels on cells of 54', () => {
    assert.equal(cellOn(390, 664), 54);
    assert.equal(cellOn(402, 714), 54);
  });

  it('leaves a smaller or lower phone its even art pixels', () => {
    assert.equal(cellOn(375, 667), 48);
    assert.equal(cellOn(390, 553), 48);
  });

  it('gives a stage as wide as a 412 pixel phone at least 54, at every density', () => {
    for (const dpr of [2, 2.55, 2.625, 2.75, 3, 3.5, 4]) {
      const scale = 412 / 320;
      const whole = artPixel({ space: 48, art: 24, scale, dpr, density: 2 });
      assert.ok(cellOn(412, 700, whole) >= 54, `${dpr}`);
    }
  });

  it('never makes a cell smaller than whole device pixels do', () => {
    assert.equal(cellOn(430, 932, 8 / 3), 64);
  });
});

describe('skipHintPixel', () => {
  it('is two thirds of a wide stage’s pixel', () => {
    assert.equal(skipHintPixel({ tall: false, scale: 3, dpr: 1 }), 2);
    assert.equal(skipHintPixel({ tall: false, scale: 6, dpr: 2 }), 4);
  });

  it('is never under 2 CSS pixels in a small wide window', () => {
    for (const dpr of [1, 1.25, 1.5, 2, 3])
      assert.ok(skipHintPixel({ tall: false, scale: 2, dpr }) >= 2, `${dpr}`);
  });

  it('is whole device pixels on every screen', () => {
    for (const tall of [true, false])
      for (const scale of [1.125, 1.21875, 2, 3, 4])
        for (const dpr of [1, 1.25, 2, 2.625, 3]) {
          const devices = skipHintPixel({ tall, scale, dpr }) * dpr;
          assert.ok(Math.abs(devices - Math.round(devices)) < 1e-9);
        }
  });
});

describe('wideRoom', () => {
  it('leaves the column its width, and more with a larger cast', () => {
    const stage = { columns: 411, rows: 257, top: 0 };
    assert.deepEqual(wideRoom(stage, 6), { width: 227, height: 241 });
    assert.deepEqual(wideRoom(stage, 10), { width: 167, height: 241 });
  });

  it('takes the row across the top off the height', () => {
    assert.deepEqual(wideRoom({ columns: 411, rows: 257, top: 14 }, 6), {
      width: 227,
      height: 227,
    });
  });
});

describe('topRow', () => {
  it('takes the same share of the stage while the text grows with it', () => {
    const at = (scale: number) => topRow({ font: (16 * scale) / 3, scale });
    assert.ok(Math.abs(at(3) - at(6)) < 1e-9);
  });

  it('is higher where the text keeps its least size on a small stage', () => {
    assert.ok(
      topRow({ font: 14, scale: 2 }) > topRow({ font: 16, scale: 3 }) + 2,
    );
  });
});
