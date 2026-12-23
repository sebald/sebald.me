import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { FURNITURE, ROOM_KINDS } from '../lib/board';
import { OBJECTS, PEOPLE } from '../lib/cast';
import { REVEAL_SCENES } from '../lib/incident';
import {
  BASELINE,
  CELL,
  CELL_HEIGHT,
  GHOST_POSES,
  MARKER_HEIGHTS,
  MARKERS,
  sizeOf,
  type SpriteName,
  TARGET_POSES,
  TOKEN,
  TOKEN_POSES,
  ROOM_WALL_SIZE,
  type RoomWallPiece,
  WALL_SIZE,
  type WallPiece,
  TURN_PHONE_POSES,
} from './manifest';

const PIECES = Object.keys(WALL_SIZE) as WallPiece[];
const ROOM_PIECES = Object.keys(ROOM_WALL_SIZE) as RoomWallPiece[];

const ALL: SpriteName[] = [
  ...PEOPLE.flatMap(id =>
    TOKEN_POSES.map(pose => `token/${id}/${pose}` as const),
  ),
  ...[...PEOPLE, 'ghost' as const].map(id => `portrait/${id}` as const),
  ...Object.keys(TARGET_POSES).map(
    id => `target/${id as keyof typeof TARGET_POSES}` as const,
  ),
  ...OBJECTS.map(id => `object/${id}` as const),
  ...[...PEOPLE, ...OBJECTS].map(id => `mark/${id}` as const),
  ...GHOST_POSES.map(pose => `ghost/${pose}` as const),
  ...MARKERS.flatMap(marker =>
    MARKER_HEIGHTS.map(height => `marker/${marker}/${height}` as const),
  ),
  ...Object.keys(FURNITURE).map(
    type => `furniture/${type as keyof typeof FURNITURE}` as const,
  ),
  'furniture/meetingTable-upright',
  ...ROOM_KINDS.map(kind => `floor/${kind}` as const),
  ...PIECES.map(piece => `wall/${piece}` as const),
  ...ROOM_PIECES.flatMap(piece =>
    ROOM_KINDS.map(room => `wall/${piece}/${room}` as const),
  ),
  ...REVEAL_SCENES.map(scene => `scene/${scene}` as const),
  ...PEOPLE.map(id => `reveal/${id}` as const),
  'ghost',
  'logo',
  'title/wide',
  'title/tall',
  'title/tall-photos',
  'closing/wide',
  'closing/tall',
  ...TURN_PHONE_POSES.map(pose => `turn-phone/${pose}` as const),
];

describe('sizeOf', () => {
  it('has a size for every sprite', () => {
    for (const name of ALL) {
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
