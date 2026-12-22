import type { CSSProperties } from 'react';

import { artFor } from '../assets/art';
import {
  CELL,
  MIN_DENSITY,
  type Size,
  sizeOf,
  WALLS,
} from '../assets/manifest';
import type { RoomKind } from '../lib/board';
import type { Incident } from '../lib/incident';
import { artPx, spriteBackground } from './sprite';
import { buildingSize, CELLS_AT, type Wall, wallsOf } from './walls';

const EDGE = '#f4f0e6';
const OUTLINE = '#5c5470';
const SHADOW = 'rgb(52 40 96 / 0.22)';
const SIDE_SHADOW = 'rgb(52 40 96 / 0.16)';

/** One art pixel */
const LINE = 1 / MIN_DENSITY;

/** Floors for a room without its tile: neighbouring rooms differ */
const FLOORS = [
  'var(--bui-surface-shade)',
  'var(--bui-neutral-shade)',
  'var(--bui-secondary-shade)',
  'var(--bui-info-shade)',
  'var(--bui-surface-light)',
  'var(--bui-paper-shade)',
];

interface Box extends Size {
  x: number;
  y: number;
}

const place = ({ x, y, width, height }: Box): CSSProperties => ({
  position: 'absolute',
  left: artPx(x),
  top: artPx(y),
  width: artPx(width),
  height: artPx(height),
});

const Block = ({ background, ...box }: Box & { background: string }) => (
  <span style={{ ...place(box), background }} />
);

// Plaster and wainscot per room, for a wall whose sprite is not there yet
const WALL_TINTS: Record<RoomKind, readonly [plaster: string, panel: string]> =
  {
    meetingRoom: ['#cfd6e2', '#7f93b3'],
    openSpace: ['#dcdcd6', '#8c8f99'],
    lounge: ['#e6d6c8', '#a7785e'],
    kitchen: ['#ecdcb4', '#c89a5a'],
    reception: ['#efe3c9', '#b48a5a'],
    bossOffice: ['#d9cdb8', '#7a6249'],
    designStudio: ['#e3d4e8', '#9a78a8'],
    phoneBooth: ['#cfe0da', '#6f9c8c'],
    hallway: ['#e2e0da', '#9a958a'],
    itCorner: ['#d3d9de', '#5f6b78'],
    serverRoom: ['#c9ced6', '#4f5866'],
  };

const GLASS = 'linear-gradient(#8fd0f5, #cfeefc)';

const stops = (...bands: [colour: string, to: number][]) => {
  let from = 0;
  return `linear-gradient(${bands
    .map(([colour, to]) => {
      const band = `${colour} ${artPx(from)} ${artPx(to)}`;
      from = to;
      return band;
    })
    .join(', ')})`;
};

/** A piece of wall drawn in code while its sprite is missing */
const plain = (sprite: Wall['sprite']): string => {
  const [, piece, room] = sprite.split('/');
  const [plaster, panel] = WALL_TINTS[(room as RoomKind) ?? 'hallway'];
  switch (piece) {
    case 'back':
      return stops(
        [plaster, 15],
        ['#f6f2ea', 16],
        [panel, 29],
        ['#8a7a66', 32],
      );
    case 'inside':
      return stops([plaster, 6], ['#8a7a66', WALLS.inside.face]);
    case 'back-window':
      return `${GLASS} center ${artPx(5)} / ${artPx(12)} ${artPx(8)} no-repeat`;
    case 'side-window':
      return '#8fd0f5';
    case 'front':
      return stops([EDGE, WALLS.top], ['#b5654a', WALLS.top + WALLS.front]);
    case 'front-window':
      return stops(
        [EDGE, WALLS.top],
        ['#8fd0f5', WALLS.top + 5],
        ['#b5654a', WALLS.top + WALLS.front],
      );
    case 'front-entrance': {
      const jamb = artPx((CELL - WALLS.door) / 2);
      const sized = `${jamb} 100% no-repeat`;
      const front = stops(
        [EDGE, WALLS.top],
        ['#b5654a', WALLS.top + WALLS.front],
      );
      return `${front} left / ${sized}, ${front} right / ${sized}`;
    }
    default:
      return EDGE;
  }
};

const WallPiece = ({ wall }: { wall: Wall }) => {
  const { sprite, from, cut, ...box } = wall;
  const art = artFor(sprite);
  const whole = sizeOf(sprite);
  const isDown = whole.height === CELL && whole.width === WALLS.top;
  const shift = artPx(-from);
  return (
    <span style={{ ...place(box), overflow: 'hidden' }}>
      <span
        style={{
          position: 'absolute',
          left: isDown ? 0 : shift,
          top: isDown ? shift : 0,
          width: artPx(whole.width),
          height: artPx(whole.height),
          ...(art
            ? spriteBackground(art, whole.width)
            : { background: plain(sprite) }),
        }}
      />
      {cut && (
        <Block
          background={OUTLINE}
          x={!isDown && cut === 'end' ? box.width - LINE : 0}
          y={isDown && cut === 'end' ? box.height - LINE : 0}
          width={isDown ? box.width : LINE}
          height={isDown ? LINE : box.height}
        />
      )}
    </span>
  );
};

/** What a wall's shadow covers: the floor under a face, or right of an edge running down */
const shadowOf = ({ sprite, x, y, width, height }: Wall) => {
  if (/^wall\/(back|inside)\//.test(sprite))
    return { x, y: y + height, width, height: 1.5, background: SHADOW };
  if (sprite.startsWith('wall/side'))
    return { x: x + width, y, width: 1, height, background: SIDE_SHADOW };
  return null;
};

/**
 * The building the board plays in: floors, walls, their shadows and the
 * light the windows let in. One backdrop behind the whole grid, so every
 * figure and piece of furniture stands in front of every wall. Drawing
 * only: the cursor, the screen reader and the hints never reach it
 */
export const Building = ({ incident }: { incident: Incident }) => {
  const { board } = incident;
  const { size, cells, rooms, entrance } = board;
  const building = buildingSize(size);
  const walls = wallsOf(board);
  const right = building.width - WALLS.top;
  const front = CELLS_AT.y + size * CELL;

  const floor = (room: string): CSSProperties => {
    const index = rooms.findIndex(each => each.id === room);
    const kind = rooms[index]?.kind;
    const tile = kind && artFor(`floor/${kind}`);
    return tile
      ? spriteBackground(tile, CELL)
      : { background: FLOORS[Math.max(0, index) % FLOORS.length] };
  };
  const cellBox = ([row, column]: readonly [number, number]): Box => ({
    x: CELLS_AT.x + (column - 1) * CELL,
    y: CELLS_AT.y + (row - 1) * CELL,
    width: CELL,
    height: CELL,
  });

  return (
    <div
      aria-hidden
      data-slot="building"
      className="pointer-events-none absolute inset-0"
    >
      {cells.flat().map(({ position, room }) => (
        <span
          key={position.join()}
          style={{ ...place(cellBox(position)), ...floor(room) }}
        />
      ))}
      <span
        style={{
          ...place({
            ...cellBox(entrance),
            y: front,
            height: WALLS.top + WALLS.front,
          }),
          ...floor(cells[entrance[0] - 1]![entrance[1] - 1]!.room),
        }}
      />
      {walls.map(wall => {
        const shadow = shadowOf(wall);
        return (
          shadow &&
          shadow.x < right && (
            <Block key={`${wall.sprite}-${wall.x}-${wall.y}`} {...shadow} />
          )
        );
      })}
      {cells.flat().map(({ position, window }) => {
        if (!window) return null;
        const [row, column] = position;
        const box = cellBox(position);
        return (
          <span
            key={position.join()}
            style={{
              ...place(
                row === 1
                  ? { x: box.x + 5, y: box.y + 14, width: 18, height: 9 }
                  : box,
              ),
              background:
                row === 1
                  ? 'rgb(255 250 214 / 0.3)'
                  : `linear-gradient(to ${row === size ? 'top' : column === 1 ? 'right' : 'left'}, rgb(255 250 214 / 0.3), transparent 35%)`,
              clipPath:
                row === 1
                  ? 'polygon(0 0, 66% 0, 100% 100%, 34% 100%)'
                  : undefined,
            }}
          />
        );
      })}
      {walls.map(wall => (
        <WallPiece key={`${wall.sprite}-${wall.x}-${wall.y}`} wall={wall} />
      ))}
      {[0, right].flatMap(x =>
        [0, front].map(y => (
          <Block
            key={`${x}-${y}`}
            background={EDGE}
            x={x}
            y={y}
            width={WALLS.top}
            height={WALLS.top}
          />
        )),
      )}
      <span
        className="absolute inset-0"
        style={{ boxShadow: `inset 0 0 0 ${artPx(LINE)} ${OUTLINE}` }}
      />
    </div>
  );
};
