import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { FURNITURE, ROOM_KINDS } from '../lib/board';
import { OBJECTS, PEOPLE } from '../lib/cast';
import { ATLAS_BOXES, type AtlasSprite } from './atlas';
import { MIN_DENSITY, sizeOf, TOKEN_POSES, type WallPiece } from './manifest';

const sharp = createRequire(
  createRequire(import.meta.url).resolve('next/package.json'),
)('sharp') as (path: string) => {
  metadata: () => Promise<{ width?: number; height?: number }>;
  ensureAlpha: () => {
    raw: () => {
      toBuffer: (options: {
        resolveWithObject: true;
      }) => Promise<{ data: Buffer; info: { width: number } }>;
    };
  };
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
  ...[...PEOPLE, 'ghost' as const].map(id => `portrait/${id}` as const),
  ...OBJECTS.map(id => `object/${id}` as const),
];

describe('atlases', () => {
  it('has a box for every furniture, floor, wall, token, portrait and object name, and no other', () => {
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

    it(`paints something in every ${sheet} box, and no box overlaps another`, async () => {
      const path = fileURLToPath(
        new URL(`atlas/${sheet}.webp`, import.meta.url),
      );
      const { data, info } = await sharp(path)
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });
      const list = Object.entries(boxes);
      for (const [index, [name, box]] of list.entries()) {
        let opaque = 0;
        for (let y = box.y; y < box.y + box.height; y++) {
          for (let x = box.x; x < box.x + box.width; x++) {
            if (data[(y * info.width + x) * 4 + 3] > 24) opaque++;
          }
        }
        assert.ok(opaque > (box.width * box.height) / 10, `${name} is blank`);
        for (const [other, rect] of list.slice(index + 1)) {
          const apart =
            box.x + box.width <= rect.x ||
            rect.x + rect.width <= box.x ||
            box.y + box.height <= rect.y ||
            rect.y + rect.height <= box.y;
          assert.ok(apart, `${name} overlaps ${other}`);
        }
      }
    });
  }

  it('keeps a figure in one atlas, standing above sitting', () => {
    const atlasOf = (name: AtlasSprite) =>
      Object.entries(ATLAS_BOXES).find(([, boxes]) => name in boxes)?.[0];
    for (const id of PEOPLE) {
      const standing = `token/${id}/standing` as const;
      const sitting = `token/${id}/sitting` as const;
      const atlas = atlasOf(standing);
      assert.equal(atlasOf(sitting), atlas, id);
      const boxes = ATLAS_BOXES[atlas as keyof typeof ATLAS_BOXES];
      assert.ok(boxes[standing]!.y < boxes[sitting]!.y, id);
      assert.equal(boxes[standing]!.x, boxes[sitting]!.x, id);
    }
  });
});
