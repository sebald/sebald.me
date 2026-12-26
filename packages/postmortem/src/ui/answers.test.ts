import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import type { Rect } from '../assets/art';
import { ATLAS_BOXES } from '../assets/atlas';
import { ANSWERS, answerOf } from './answers';
import { INCIDENTS } from './incidents';
import { ANSWER_AT, WAVE_STEPS } from './late-wave';

const sharp = createRequire(
  createRequire(import.meta.url).resolve('next/package.json'),
)('sharp') as (path: string) => {
  extract: (box: {
    left: number;
    top: number;
    width: number;
    height: number;
  }) => {
    ensureAlpha: () => { raw: () => { toBuffer: () => Promise<Buffer> } };
  };
};

/** The pictures the answers were drawn for, by their pixels */
const DRAWN_FOR: Record<string, string> = {
  'agile-coach': '7c76ba35fcc2',
  'birthday-cake': 'efb8b2ec731a',
  'coffee-pot': '0d7eaf4613ec',
  'designer-ines': '3c6dc4a180ce',
  'designer-rosa': 'bf291564425a',
  'designer-theo': '9a8a77a4a5f5',
  'dev-bo': '3e5a3b91a786',
  'dev-lena': '01af3ce51970',
  'dev-sam': 'ea544acc5565',
  'farewell-card': '4068b7960504',
  'fruit-bowl': '036d5290ae84',
  'label-maker': '7fac7b3a438c',
  'main-branch': '2e2c0ce27282',
  'pm-jo': '2e0b543b71dc',
  'pm-nadia': '7eb710c4d674',
  'pm-piet': '97dfd07a941b',
  'press-release': '93f97bbff8eb',
  'rubber-duck': '27d14cefd59c',
  'suggestion-box': '1b8f60fa4885',
  't-shirt': '693bcffab2ad',
  'web-address': '50840fabafc6',
  assistant: 'e309662d2abb',
  boss: 'e5f88b2037c3',
  budget: 'c9b15e676e54',
  clock: '0b4c809ab784',
  inbox: '9b1d6886dbc0',
  intern: '716f1104e628',
  it: 'fdfb6a8f7774',
  laptop: '8c364b0eaeb7',
  marker: '2de3fdd3afc5',
  mug: '812c69289caa',
  note: 'd615c04f591c',
  parcel: 'ed83224ec638',
  production: '8a739fc68bce',
  remote: '3a7cfd1aaf96',
  roadmap: '140cdd4659ec',
  scissors: '4aeb5026414e',
  toaster: 'e10d21442d53',
  umbrella: 'a4c4f5cfbbc1',
  yoghurt: 'a246b5b15b0d',
};

/** A canvas that only takes note of what is copied where from */
const recorded = () => {
  const from: Rect[] = [];
  const g = {
    fillRect: () => {},
    getTransform: () => ({ e: 0, f: 0 }),
    getImageData: () => ({ data: new Uint8ClampedArray(0) }),
    putImageData: () => {},
  } as unknown as CanvasRenderingContext2D;
  return { from, g };
};

describe('what the target does once its culprit is named', () => {
  it('has an answer for the target of every incident', () => {
    for (const { cast, target, id } of INCIDENTS)
      assert.ok(answerOf(cast.find(who => who.id === target)!.character), id);
  });

  it('copies only from the target’s own picture, wherever that is in its atlas', () => {
    // As the atlas gives it, its place there included
    const size = { x: 300, y: 200, width: 40, height: 64 };
    for (const [target, { at }] of Object.entries(ANSWERS))
      for (let step = 0; step < WAVE_STEPS - ANSWER_AT; step++) {
        const { from, g } = recorded();
        at(step, 1).paint({ g, size, copy: rect => from.push(rect) });
        assert.ok(from.length > 0, target);
        for (const { x, y, width, height } of from)
          assert.ok(
            x >= 0 && y >= 0 && x + width <= 40 && y + height <= 64,
            `${target}, step ${step}: ${x} ${y}`,
          );
      }
  });

  // Screens, lids and letters are moved by where they are in the picture
  it('was looked at with the picture its target has now', async () => {
    const now: Record<string, string> = {};
    for (const [sheet, boxes] of Object.entries(ATLAS_BOXES))
      for (const [name, { x, y, width, height }] of Object.entries(boxes)) {
        const [kind, target = ''] = name.split('/');
        if (!(kind === 'target' || kind === 'object') || !(target in ANSWERS))
          continue;
        const path = new URL(`../assets/atlas/${sheet}.webp`, import.meta.url);
        const pixels = await sharp(fileURLToPath(path))
          .extract({ left: x, top: y, width, height })
          .ensureAlpha()
          .raw()
          .toBuffer();
        now[target] = createHash('sha256')
          .update(pixels)
          .digest('hex')
          .slice(0, 12);
      }
    assert.deepEqual(
      now,
      DRAWN_FOR,
      'A target has a new picture: check in answers.ts that its answer still moves the right pixels, look at it in the game, then note the picture here',
    );
  });
});
