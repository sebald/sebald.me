import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  BACKING,
  MIN_SCALE,
  backingFor,
  crisp,
  crispScale,
  fitFor,
  fontSizeFor,
  fitsScreen,
  grownFor,
  minScaleFor,
  scaleFor,
  snapOffset,
  scrollToShow,
  smallTallFor,
  tallFor,
  wholeWindowFor,
} from './scale';

describe('scaleFor', () => {
  it('is 3x wherever the stage fits at 960 by 642', () => {
    assert.equal(scaleFor(960, 642), 3);
    assert.equal(scaleFor(1920, 1080), 3);
    assert.equal(scaleFor(2560, 1440), 3);
  });

  it('shrinks with the narrower side below that', () => {
    assert.equal(scaleFor(640, 600), 2);
    assert.equal(scaleFor(960, 428), 2);
    assert.equal(scaleFor(360, 800), 1.125);
    assert.ok(scaleFor(300, 800) < MIN_SCALE);
  });

  it('takes a larger cap for the workbench', () => {
    assert.equal(scaleFor(1920, 1080, 4), 4);
  });

  it('crops the ceiling of a short window before shrinking', () => {
    assert.deepEqual(fitFor(1200, 700), { scale: 3, crop: 0 });
    // 642 tall at 3x, 600 of room: 14 rows go
    assert.deepEqual(fitFor(1200, 600), { scale: 3, crop: 14 });
    // Past 60 rows the stage shrinks to fit 154 rows
    const short = fitFor(1200, 400);
    assert.equal(short.crop, 60);
    assert.ok(Math.abs(short.scale - 400 / 154) < 1e-9);
  });

  it('fills an upright window: the width sets the scale, the height the rows', () => {
    // iPhone 17 in Safari: 402 by 714, no whole thirds above the minimum
    const phone = tallFor(402, 714, 3, 3);
    assert.ok(Math.abs(phone.scale - 402 / 320) < 1e-9);
    assert.equal(phone.rows, Math.floor(714 / (402 / 320)));
    // 17 Pro Max: 440 wide snaps to 4/3
    assert.equal(tallFor(440, 796, 3, 3).scale, 4 / 3);
    assert.equal(tallFor(440, 796, 3, 3).rows, 597);
    // Never above the maximum, never fewer rows than the stage
    assert.equal(tallFor(1200, 1600).scale, 3);
    assert.equal(tallFor(400, 200).rows, 214);
  });

  it('grows past 3x in whole device pixels, while width and height fit', () => {
    assert.equal(grownFor(1872, 1032, 4), 4);
    assert.equal(grownFor(1392, 852, 4, 2), 3.5);
    // 3.98 on a 1x screen is no whole step past 3
    assert.equal(grownFor(1392, 852, 4), null);
    assert.equal(grownFor(1232, 672, 4), null);
    assert.equal(grownFor(2512, 1392, 6), 6);
    assert.equal(grownFor(2512, 1392, 3), null);
    // A maximum between two steps is the one under it
    assert.equal(grownFor(2512, 1392, 3.5), null);
    assert.equal(grownFor(2512, 1392, 3.9, 2), 3.5);
    assert.equal(grownFor(2512, 1392, Number.NaN), null);
  });

  it('fills the width of a phone it would leave a margin on', () => {
    assert.equal(tallFor(412, 839, 3, 2.625).scale, 3 / 2.625);
    const filled = tallFor(412, 839, 3, 2.625, undefined, true);
    assert.equal(filled.scale, 412 / 320);
    assert.equal(filled.rows, Math.floor(839 / (412 / 320)));
  });

  it('keeps tall text at 17 px or more', () => {
    assert.equal(fontSizeFor(1.25), 14);
    assert.equal(fontSizeFor(1.25, true), 17);
    assert.equal(fontSizeFor(3, true), 17);
  });

  it('never goes above the maximum', () => {
    assert.equal(scaleFor(10_000, 10_000, 5), 5);
  });

  it('snaps to the device pixels on a dense screen, not on a 1x one', () => {
    assert.equal(crispScale(2.9, 2), 2.5);
    assert.equal(crispScale(2.9, 3), 2 + 2 / 3);
    assert.equal(crispScale(2.9, 1), 2.9);
    assert.equal(crispScale(3, 2), 3);
    // Never under the minimum: the fraction stays
    assert.equal(crispScale(2.4, 2), 2.4);
    assert.equal(crispScale(2.6, 2), 2.5);
    assert.deepEqual(fitFor(900, 1000, 3, 2), { scale: 2.5, crop: 0 });
    const short = fitFor(1200, 400, 3, 2);
    assert.equal(short.scale, 2.5);
    assert.equal(short.crop, 60);
  });

  it('draws the canvas at the device pixels when they are whole', () => {
    assert.equal(crisp(2.5, 2), true);
    assert.equal(crisp(2.5, 1), false);
    assert.equal(backingFor(2.5, 2), 5);
    assert.equal(backingFor(3, 3), 9);
    assert.equal(backingFor(2, 1), 2);
    assert.equal(backingFor(2.7, 1), BACKING);
    // An iPhone held upright: drawn at 4 and shown at 3.77, never enlarged
    assert.equal(backingFor(402 / 320, 3), 4);
    assert.equal(backingFor(1.172, 2), BACKING);
  });
});

describe('snapOffset', () => {
  const near = (actual: number, expected: number) =>
    assert.ok(
      Math.abs(actual - expected) < 1e-9,
      `${actual} is not ${expected}`,
    );

  it('moves a box onto the nearest device pixel', () => {
    // 143 CSS px at 1.25 is 178.75 device px: on to 179
    near(snapOffset(143, 1.25), 0.2);
    // 115 at 1.5 is 172.5: on to 173, a third of a CSS pixel
    near(snapOffset(115, 1.5), 1 / 3);
    // 60.785 device px at 2.625: back to 61
    near(snapOffset(60.785 / 2.625, 2.625), 0.215 / 2.625);
    near(snapOffset(10.1, 2), -0.1);
  });

  it('is never more than half a device pixel', () => {
    for (const dpr of [1, 1.25, 1.5, 2, 2.625, 3])
      for (let p = 0; p < 50; p += 0.37)
        assert.ok(Math.abs(snapOffset(p, dpr) * dpr) <= 0.5 + 1e-9);
  });

  it('leaves a whole position alone at any ratio', () => {
    for (const dpr of [1, 1.25, 1.5, 2, 2.625, 3]) {
      assert.equal(snapOffset(0, dpr), 0);
      assert.equal(snapOffset(8 / dpr, dpr), 0);
    }
    // A scale of 4 / 1.5 is stored a hair off: still whole
    assert.equal(snapOffset(1280 / 1.5 + 1e-9, 1.5), 0);
  });

  it('moves half a pixel at 1x', () => {
    assert.equal(Math.abs(snapOffset(160.5, 1)), 0.5);
  });
});

describe('fontSizeFor', () => {
  it('is 16 px at 3x with a 14 px floor', () => {
    assert.equal(fontSizeFor(1), 14);
    assert.equal(fontSizeFor(3), 16);
    assert.equal(fontSizeFor(4.5), 24);
  });
});

describe('native size', () => {
  it('takes the stage size as a parameter', () => {
    const native = { width: 160, height: 100 };
    assert.equal(scaleFor(480, 300, 3, native), 3);
    assert.equal(scaleFor(240, 300, 3, native), 1.5);
    assert.deepEqual(tallFor(480, 700, 3, 1, native), { scale: 3, rows: 233 });
    assert.equal(tallFor(480, 100, 3, 1, native).rows, 100);
    assert.deepEqual(fitFor(480, 270, 3, 1, native), { scale: 3, crop: 10 });
  });
});

describe('minScaleFor', () => {
  it('is reached in a window 720 wide, however many columns share it', () => {
    assert.equal(minScaleFor({ width: 320, height: 214 }), MIN_SCALE);
    assert.equal(minScaleFor({ width: 400, height: 214 }), 1.8);
  });

  it('is never more than for the usual stage', () => {
    assert.equal(minScaleFor({ width: 160, height: 100 }), MIN_SCALE);
  });

  it('lets a wider stage snap to whole device pixels down to there', () => {
    const native = { width: 400, height: 214 };
    const min = minScaleFor(native);
    assert.equal(fitFor(880, 700, 3, 2, native, 60, min).scale, 2);
    // 1.5 is too small: at a fraction instead
    assert.equal(fitFor(780, 700, 3, 2, native, 60, min).scale, 1.95);
  });
});

describe('fitsScreen', () => {
  const wide = { width: 400, height: 214 };

  it('is true on a desktop, false on a phone on its side', () => {
    for (const native of [undefined, wide]) {
      assert.equal(fitsScreen(1280, 800, native), true);
      assert.equal(fitsScreen(844, 390, native), false);
      assert.equal(fitsScreen(932, 430, native), false);
      assert.equal(fitsScreen(720, 482, native), true);
      assert.equal(fitsScreen(719, 482, native), false);
    }
  });
});

describe('smallTallFor', () => {
  it('is a phone’s size in a laptop’s window zoomed to 200%', () => {
    assert.deepEqual(smallTallFor(640, 400, 2), {
      scale: 1.25,
      rows: 640,
    });
  });
});

describe('smallTallFor, held upright', () => {
  it('shrinks until a phone’s rows fit, where the window has the height', () => {
    const { scale, rows } = smallTallFor(900, 1400);
    assert.equal(rows, 640);
    assert.ok(scale * rows <= 1400 && scale > 2);
  });
});

describe('scrollToShow', () => {
  it('leaves what shows with room around it where it is', () => {
    assert.equal(scrollToShow({ top: 150, bottom: 200 }, 400), 0);
  });

  it('brings in what is above, below or too near an edge', () => {
    assert.equal(scrollToShow({ top: -50, bottom: 0 }, 400), -150);
    assert.equal(scrollToShow({ top: 500, bottom: 550 }, 400), 250);
    assert.equal(scrollToShow({ top: 360, bottom: 400 }, 400), 100);
  });

  it('shows the top of what is higher than the window', () => {
    assert.equal(scrollToShow({ top: 90, bottom: 700 }, 400), 90);
  });
});

describe('wholeWindowFor', () => {
  it('is the whole stage pixels a window holds', () => {
    assert.deepEqual(wholeWindowFor(1440, 900, 3.5), {
      columns: 411,
      rows: 257,
    });
    assert.deepEqual(wholeWindowFor(1920, 1080, 4), {
      columns: 480,
      rows: 270,
    });
  });

  it('is never less than the native size', () => {
    assert.deepEqual(wholeWindowFor(1280, 600, 3), { columns: 426, rows: 214 });
    assert.deepEqual(wholeWindowFor(700, 1000, 2.25), {
      columns: 320,
      rows: 444,
    });
    assert.deepEqual(wholeWindowFor(100, 100, 1, { width: 160, height: 120 }), {
      columns: 160,
      rows: 120,
    });
  });
});
