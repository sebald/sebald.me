import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { FURNITURE, ROOM_KINDS } from '../lib/board';
import { MIN_DENSITY, sizeOf, type WallPiece } from './manifest';
import { TILE_BOXES, type TileName } from './tiles';

const sharp = createRequire(
  createRequire(import.meta.url).resolve('next/package.json'),
)('sharp') as (path: string) => {
  metadata: () => Promise<{ width?: number; height?: number }>;
};

const WALLS: WallPiece[] = ['wall', 'door', 'window', 'entrance'];

const EXPECTED: TileName[] = [
  ...(Object.keys(FURNITURE) as (keyof typeof FURNITURE)[]).map(
    type => `furniture/${type}` as const,
  ),
  ...ROOM_KINDS.map(kind => `floor/${kind}` as const),
  ...WALLS.map(piece => `wall/${piece}` as const),
];

describe('tiles', () => {
  it('has a box for every furniture, floor and wall name, and no other', () => {
    const names = Object.values(TILE_BOXES).flatMap(boxes =>
      Object.keys(boxes),
    );
    assert.deepEqual([...names].sort(), [...EXPECTED].sort());
  });

  for (const [sheet, boxes] of Object.entries(TILE_BOXES)) {
    it(`keeps every ${sheet} box inside its atlas, at least MIN_DENSITY per stage pixel`, async () => {
      const path = fileURLToPath(
        new URL(`tiles/${sheet}.webp`, import.meta.url),
      );
      const { width = 0, height = 0 } = await sharp(path).metadata();
      for (const [name, box] of Object.entries(boxes)) {
        const size = sizeOf(name as TileName);
        assert.ok(box.x >= 0 && box.y >= 0, name);
        assert.ok(box.x + box.width <= width, name);
        assert.ok(box.y + box.height <= height, name);
        assert.ok(box.width >= size.width * MIN_DENSITY, name);
        assert.equal(box.width * size.height, box.height * size.width, name);
      }
    });
  }
});
