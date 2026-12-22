import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { before, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { ATLAS_BOXES } from '../assets/atlas';
import { MIN_DENSITY } from '../assets/manifest';

const sharp = createRequire(
  createRequire(import.meta.url).resolve('next/package.json'),
)('sharp') as (path: string) => {
  ensureAlpha: () => {
    raw: () => {
      toBuffer: (options: {
        resolveWithObject: true;
      }) => Promise<{ data: Buffer; info: { width: number } }>;
    };
  };
};

/** What is painted in a sprite's box, in stage pixels: the box may be larger */
interface Drawn {
  height: number;
  /** Empty rows between the drawing and the bottom of its box */
  floats: number;
  /** How far its middle is from the box's, either way */
  aside: number;
}

const drawn = new Map<string, Drawn>();

before(async () => {
  for (const [sheet, boxes] of Object.entries(ATLAS_BOXES)) {
    const wanted = Object.entries(boxes).filter(([name]) =>
      /^(token|target|object|furniture)\//.test(name),
    );
    if (wanted.length === 0) continue;
    const { data, info } = await sharp(
      fileURLToPath(new URL(`../assets/atlas/${sheet}.webp`, import.meta.url)),
    )
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    for (const [name, box] of wanted) {
      const xs: number[] = [];
      const ys: number[] = [];
      for (let y = 0; y < box.height; y++)
        for (let x = 0; x < box.width; x++)
          if (data[((box.y + y) * info.width + box.x + x) * 4 + 3]! > 24) {
            xs.push(x);
            ys.push(y);
          }
      const [left, right] = [Math.min(...xs), Math.max(...xs) + 1];
      const [top, bottom] = [Math.min(...ys), Math.max(...ys) + 1];
      drawn.set(name, {
        height: (bottom - top) / MIN_DENSITY,
        floats: (box.height - bottom) / MIN_DENSITY,
        aside: Math.abs(left + right - box.width) / 2 / MIN_DENSITY,
      });
    }
  }
});

const standing = () =>
  [...drawn].filter(
    ([name]) => /^token\/.*\/standing$/.test(name) && !name.includes('leni'),
  );

/** The ruler of the spec's "One scale" */
const ADULT = 28;

const heightOf = (type: string) => drawn.get(`furniture/${type}`)!.height;

describe('what is drawn in a sprite’s box', () => {
  it('stands on the floor in the middle of its cell', () => {
    for (const [name, { floats, aside }] of drawn) {
      assert.ok(floats <= 0.5, `${name} floats ${floats} above the floor`);
      assert.ok(aside <= 0.5, `${name} is ${aside} off the middle`);
    }
  });

  it('keeps every standing adult about as tall as the ruler', () => {
    for (const [name, { height }] of standing())
      assert.ok(
        height >= ADULT * 0.85 && height <= ADULT * 1.15,
        `${name} is ${height} high, an adult is about ${ADULT}`,
      );
  });

  it('keeps furniture to the scale of the people: a seat under the chest, a desk under the chin, a fridge at the head', () => {
    const heights = standing()
      .map(([, { height }]) => height)
      .sort((a, b) => a - b);
    const adult = heights[Math.floor(heights.length / 2)]!;
    const limits = [
      ...['chair', 'officeChair', 'sofa', 'beanbag'].map(
        type => [type, 0, 2 / 3] as const,
      ),
      // Its screen included
      ['desk', 0.6, 0.85],
      ['fridge', 0.9, 1.1],
    ] as const;
    for (const [type, least, most] of limits) {
      const share = heightOf(type) / adult;
      assert.ok(
        share >= least && share <= most,
        `${type} is ${share.toFixed(2)} of an adult's height, not ${least.toFixed(2)} to ${most.toFixed(2)}`,
      );
    }
  });
});
