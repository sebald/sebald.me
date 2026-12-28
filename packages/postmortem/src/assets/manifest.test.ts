import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { FURNITURE } from '../lib/board';
import { PEOPLE } from '../lib/cast';
import { REVEAL_SCENES } from '../lib/incident';
import {
  BASELINE,
  CELL,
  CELL_HEIGHT,
  MARKER_HEIGHTS,
  sizeOf,
  type SpriteName,
  TOKEN,
  TURN_PHONE_POSES,
} from './manifest';

/** `atlas.test.ts` holds the size of every sprite in an atlas against its picture */
const NOT_IN_AN_ATLAS: SpriteName[] = [
  ...REVEAL_SCENES.map(scene => `scene/${scene}` as const),
  ...PEOPLE.map(id => `reveal/${id}` as const),
  'logo',
  'title/wide',
  'title/tall',
  'title/tall-photos',
  'title/wide-lit',
  'closing/wide',
  'closing/tall',
  ...TURN_PHONE_POSES.map(pose => `turn-phone/${pose}` as const),
];

describe('sizeOf', () => {
  it('has a size for every sprite outside the atlases', () => {
    for (const name of NOT_IN_AN_ATLAS) {
      const { width, height } = sizeOf(name);
      assert.ok(width > 0 && height > 0, name);
    }
  });

  it('has a marker height for what each wall leaves of a floor', () => {
    assert.deepEqual([...MARKER_HEIGHTS], [22, 13, 10]);
  });

  it('keeps furniture inside its cells from side to side', () => {
    for (const [type, { cells }] of Object.entries(FURNITURE))
      assert.ok(
        sizeOf(`furniture/${type as keyof typeof FURNITURE}`).width <=
          CELL * cells,
        type,
      );
    assert.ok(sizeOf('furniture/meetingTable-upright').width <= CELL);
  });

  it('lets nothing on the baseline reach past 0.6 of the cell above', () => {
    const boxes = [
      ...Object.keys(FURNITURE).map(type =>
        sizeOf(`furniture/${type as keyof typeof FURNITURE}`),
      ),
      TOKEN,
    ];
    for (const { height } of boxes)
      assert.ok(height + BASELINE <= CELL_HEIGHT * 1.6);
    assert.ok(
      sizeOf('furniture/meetingTable-upright').height + BASELINE <=
        CELL_HEIGHT * 2,
    );
  });
});
