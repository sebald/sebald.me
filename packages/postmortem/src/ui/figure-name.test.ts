import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { ATLAS_BOXES } from '../assets/atlas';
import { BASELINE, MIN_DENSITY } from '../assets/manifest';
import { readPicture } from '../assets/read-picture';
import { headOf } from './figure-name';

const picturesOf = async (atlas: 'pixel-figures' | 'pixel-objects') => {
  const { data, width } = await readPicture(`atlas/${atlas}.webp`);
  /** How high something is drawn in its box, in stage pixels */
  const heightOf = (box: {
    x: number;
    y: number;
    width: number;
    height: number;
  }) => {
    for (let y = 0; y < box.height; y++)
      for (let x = 0; x < box.width; x++)
        if (data[((box.y + y) * width + box.x + x) * 4 + 3]! > 40)
          return (box.height - y) / MIN_DENSITY;
    return 0;
  };
  return Object.entries(ATLAS_BOXES[atlas]).map(
    ([name, box]) => [name, heightOf(box)] as const,
  );
};

describe('headOf', () => {
  it('is over Leni as she is drawn, standing and on a chair', async () => {
    const drawn = new Map(await picturesOf('pixel-figures'));
    const over = (pose: string) =>
      BASELINE + drawn.get(`token/leni/${pose}` as never)!;
    assert.ok(headOf('leni', null) >= over('standing'));
    assert.ok(headOf('leni', 'officeChair') >= over('sitting'));
  });

  it('is over every object', async () => {
    const objects = (await picturesOf('pixel-objects')).filter(([name]) =>
      name.startsWith('object/'),
    );
    assert.ok(objects.length > 0);
    for (const [name, height] of objects)
      assert.ok(headOf('yoghurt', null) >= BASELINE + height, name);
  });
});
