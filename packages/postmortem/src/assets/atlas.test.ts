import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { FURNITURE, ROOM_KINDS } from '../lib/board';
import { PEOPLE } from '../lib/cast';
import { ATLAS_BOXES, type AtlasSprite } from './atlas';
import { MIN_DENSITY, sizeOf, TOKEN_POSES, type WallPiece } from './manifest';

const sharp = createRequire(
  createRequire(import.meta.url).resolve('next/package.json'),
)('sharp') as (path: string) => {
  metadata: () => Promise<{ width?: number; height?: number }>;
};

const WALLS: WallPiece[] = ['wall', 'door', 'window', 'entrance'];

const EXPECTED: AtlasSprite[] = [
  ...(Object.keys(FURNITURE) as (keyof typeof FURNITURE)[]).map(
    type => `furniture/${type}` as const,
  ),
  'furniture/meetingTable-upright',
  ...ROOM_KINDS.map(kind => `floor/${kind}` as const),
  ...WALLS.map(piece => `wall/${piece}` as const),
  ...PEOPLE.flatMap(id =>
    TOKEN_POSES.map(pose => `token/${id}/${pose}` as const),
  ),
];

describe('atlases', () => {
  it('has a box for every furniture, floor, wall and token name, and no other', () => {
    const names = Object.values(ATLAS_BOXES).flatMap(boxes =>
      Object.keys(boxes),
    );
    assert.deepEqual([...names].sort(), [...EXPECTED].sort());
  });

  for (const [sheet, boxes] of Object.entries(ATLAS_BOXES)) {
    it(`keeps every ${sheet} box inside its atlas, at least MIN_DENSITY per stage pixel`, async () => {
      const path = fileURLToPath(
        new URL(`atlas/${sheet}.webp`, import.meta.url),
      );
      const { width = 0, height = 0 } = await sharp(path).metadata();
      for (const [name, box] of Object.entries(boxes)) {
        const size = sizeOf(name as AtlasSprite);
        assert.ok(box.x >= 0 && box.y >= 0, name);
        assert.ok(box.x + box.width <= width, name);
        assert.ok(box.y + box.height <= height, name);
        assert.ok(box.width >= size.width * MIN_DENSITY, name);
        assert.equal(box.width * size.height, box.height * size.width, name);
      }
    });
  }
});
