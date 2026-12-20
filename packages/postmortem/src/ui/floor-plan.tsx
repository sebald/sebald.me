'use client';

import { Grid, GridCell, type GridPosition, usePixels } from '@sebald/blip-ui';
import { type CSSProperties, Fragment, useRef } from 'react';

import { artFor } from '../assets/art';
import { CELL, TALL_CELL, TARGET_OBJECT, TOKEN } from '../assets/manifest';
import {
  FURNITURE,
  type Furniture,
  type Position,
  type RoomKind,
} from '../lib/board';
import { isPerson } from '../lib/cast';
import { solutionAt } from '../lib/cheats';
import type { CastId, CastMember, Incident } from '../lib/incident';
import type { BoardState } from '../lib/play';
import { cellLabel } from '../lib/press';
import { blockingAt, furnitureAt, samePosition } from '../lib/rules';
import { shortName } from './cast';
import {
  artPx,
  artUnit,
  spriteBackground,
  useArtPixel,
  useOnDevicePixels,
} from './sprite';
import { cn } from './styles.utils';

/** Floors for a room without its tile: neighbouring rooms differ */
const FLOORS = [
  'var(--bui-surface-shade)',
  'var(--bui-neutral-shade)',
  'var(--bui-secondary-shade)',
  'var(--bui-info-shade)',
  'var(--bui-surface-light)',
  'var(--bui-paper-shade)',
];

// A wall seen from above: its top in a light wall colour, outlined dark
// along its length (each cell's piece meets the next without a seam);
// thick enough to read as a wall, thin enough to leave the cell its art
const WALL_THICK = 2;

// The front of a wall running side to side, seen from above and the front:
// short, so it reads as standing up without hiding the cell behind it
const WALL_FACE = 3;

type Side = 'top' | 'right' | 'bottom' | 'left';

// A door, and the entrance, leave half the cell's wall open in its middle
const DOOR = 12;

const INK = 'var(--bui-ink)';
const LINE = 'calc(var(--art)*0.5)';
const BACK = 'calc(var(--art)*-0.5)';

/**
 * A wall along one side of a cell, seen from above. A cell draws a wall
 * between rooms before its furniture, so what stands in the cell stands
 * in front of it, and the board's outline after, as its edge. A wall running side to side straddles the line between two rooms:
 * the half over the room behind it is drawn later, in front of that
 * row, as it should be. A wall running front to back stays inside the
 * cell, or the later cell would draw it over its neighbour's furniture.
 * A window in it is a strip of glass, a door (or the entrance) a gap
 * with the wall's ends closed either side
 */
const WallEdge = ({
  side,
  between,
  glass,
  door = false,
  face = false,
}: {
  side: Side;
  between: boolean;
  glass: boolean;
  door?: boolean;
  /** A wall running side to side also shows its front, under its top */
  face?: boolean;
}) => {
  const along = side === 'top' || side === 'bottom';
  const offset = between && along ? -WALL_THICK / 2 : 0;
  const jamb = (CELL - DOOR) / 2;
  const pieces: { from: number; to: number; cap?: 'start' | 'end' }[] = door
    ? [
        { from: 0, to: jamb, cap: 'end' },
        { from: CELL - jamb, to: CELL, cap: 'start' },
      ]
    : [{ from: 0, to: CELL }];
  return pieces.map(({ from, to, cap }) => {
    const lines = along
      ? [`inset 0 ${LINE} 0 ${INK}`, `inset 0 ${BACK} 0 ${INK}`]
      : [`inset ${LINE} 0 0 ${INK}`, `inset ${BACK} 0 0 ${INK}`];
    if (cap)
      lines.push(
        along
          ? `inset ${cap === 'start' ? LINE : BACK} 0 0 ${INK}`
          : `inset 0 ${cap === 'start' ? LINE : BACK} 0 ${INK}`,
      );
    const span = {
      left: artPx(from),
      width: artPx(to - from),
    };
    const frontLines = [`inset 0 ${BACK} 0 ${INK}`];
    if (cap)
      frontLines.push(`inset ${cap === 'start' ? LINE : BACK} 0 0 ${INK}`);
    const top = side === 'bottom' && face ? { bottom: artPx(WALL_FACE) } : {};
    return (
      <Fragment key={from}>
        <span
          aria-hidden
          data-slot="wall"
          className={cn(
            'pointer-events-none absolute',
            glass ? 'bg-(--bui-info-light)' : 'bg-(--bui-neutral-light)',
          )}
          style={{
            [side]: artPx(offset),
            boxShadow: lines.join(','),
            ...(along
              ? { ...span, height: artPx(WALL_THICK) }
              : {
                  top: artPx(from),
                  height: artPx(to - from),
                  width: artPx(WALL_THICK),
                }),
            ...top,
          }}
        />
        {along && face && (
          <span
            aria-hidden
            data-slot="wall-face"
            className={cn(
              'pointer-events-none absolute',
              glass
                ? 'bg-[linear-gradient(var(--bui-info-light),var(--bui-info))]'
                : 'bg-[linear-gradient(var(--bui-paper),var(--bui-paper-shade))]',
            )}
            style={{
              ...span,
              height: artPx(WALL_FACE),
              boxShadow: frontLines.join(','),
              ...(side === 'bottom'
                ? { bottom: 0 }
                : { top: artPx(offset + WALL_THICK) }),
            }}
          />
        )}
      </Fragment>
    );
  });
};

const floorStyle = (incident: Incident, room: string): CSSProperties => {
  const { rooms } = incident.board;
  const index = rooms.findIndex(each => each.id === room);
  const kind = rooms[index]?.kind;
  const floor = kind && artFor(`floor/${kind}`);
  return floor
    ? { ...spriteBackground(floor, CELL), backgroundOrigin: 'border-box' }
    : { background: FLOORS[Math.max(0, index) % FLOORS.length] };
};

// The back wall, top to bottom: 20 art px above row 1, then 12 more behind
// row 1's furniture (the wall carries on down to the floor in the middle
// of the cell, as in a dollhouse cutaway). Cap 0–3, plaster, a dado rail
// at 15, a wainscot below it, a skirting board 29–32
const WALL_ABOVE = 20;
const WALL_INTO = 12;
const WALL_HEIGHT = WALL_ABOVE + WALL_INTO;

// Plaster and wainscot per room, taken from each room's look D floor so a
// room's wall and floor belong together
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

// A diamond lattice of single pixels, one tile every 6 art px, so the
// wainscot reads as panelling, not as floor
const WAINSCOT = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 6 6" shape-rendering="crispEdges"><rect x="2" y="1" width="1" height="1" fill="#000" fill-opacity=".35"/><rect x="2" y="0" width="1" height="1" fill="#fff" fill-opacity=".45"/><rect x="5" y="4" width="1" height="1" fill="#000" fill-opacity=".35"/><rect x="5" y="3" width="1" height="1" fill="#fff" fill-opacity=".45"/></svg>',
)}")`;

const at = (top: number, height: number): CSSProperties => ({
  top: artPx(top),
  height: artPx(height),
});

/**
 * A window high in the plaster, above where furniture reaches, seen
 * face-on: a frame whose inner reveal is shaded at the top and the left,
 * sky in the glass with a diagonal glint, a mullion, a sill wider than
 * the frame with its shadow under it
 */
const WallWindow = () => (
  <>
    <span
      className="absolute bg-[#e9edf2] shadow-[inset_calc(var(--art)*-1)_calc(var(--art)*-1)_0_#9aa3b2]"
      style={{ left: artPx(5), width: artPx(14), ...at(4, 9) }}
    >
      <span
        className="absolute overflow-hidden bg-[linear-gradient(#8fd0f5,#cfeefc)] shadow-[inset_var(--art)_var(--art)_0_rgb(40_60_90/0.45)]"
        style={{ inset: artPx(1.5) }}
      >
        <span className="absolute inset-0 bg-[linear-gradient(135deg,transparent_calc(50%-var(--art)*0.5),rgb(255_255_255/0.8)_calc(50%-var(--art)*0.5)_calc(50%+var(--art)*0.5),transparent_calc(50%+var(--art)*0.5))]" />
        <span
          className="absolute inset-y-0 left-1/2 -translate-x-1/2 bg-[#e9edf2]"
          style={{ width: artPx(1) }}
        />
      </span>
    </span>
    <span
      className="absolute bg-[#f7f4ee] shadow-[0_var(--art)_0_rgb(0_0_0/0.22)]"
      style={{ left: artPx(4), width: artPx(16), ...at(13, 1.5) }}
    />
  </>
);

/** One column of the back wall, all 32 art px of it; the band and row 1 each show their part */
const WallFace = ({
  kind,
  window,
  offset,
}: {
  kind: RoomKind | undefined;
  window: boolean;
  offset: number;
}) => {
  const [plaster, panel] = WALL_TINTS[kind ?? 'hallway'];
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-x-0"
      style={{
        top: artPx(offset),
        height: artPx(WALL_HEIGHT),
        background: plaster,
      }}
    >
      <span
        className="absolute inset-x-0 bg-[linear-gradient(transparent,rgb(0_0_0/0.12))]"
        style={at(3, WALL_HEIGHT - 3)}
      />
      <span
        className="absolute inset-x-0"
        style={{
          ...at(17, 12),
          backgroundColor: panel,
          backgroundImage: WAINSCOT,
          backgroundSize: `${artPx(6)} ${artPx(6)}`,
        }}
      />
      <span className="absolute inset-x-0 bg-[#f6f2ea]" style={at(15, 1)} />
      <span
        className="absolute inset-x-0 bg-[rgb(0_0_0/0.18)]"
        style={at(16, 1)}
      />
      <span className="absolute inset-x-0 bg-[#8a7a66]" style={at(29, 3)} />
      <span className="absolute inset-x-0 bg-[#b8a88f]" style={at(29, 1)} />
      <span className="absolute inset-x-0 bg-[#f3efe6]" style={at(0, 3)} />
      <span className="absolute inset-x-0 bg-white" style={at(0, 1)} />
      <span className="absolute inset-x-0 bg-[#7b7f8c]" style={at(2.5, 0.5)} />
      {window && <WallWindow />}
    </span>
  );
};

const kindOf = (incident: Incident, room: string) =>
  incident.board.rooms.find(each => each.id === room)?.kind;

/**
 * The back wall above row 1, its upper 20 art px; row 1 draws the rest
 * behind its furniture (`BackWallBelow`). Dividers and side walls run up
 * into it. Drawn in code, not from `wall/*`: those pieces are
 * free-standing blocks with their own pillars and float above the floor.
 * Drawing only: outside the grid, so the cursor, the screen reader and
 * the hints never reach it
 */
const BackWall = ({ incident }: { incident: Incident }) => {
  const front = incident.board.cells[0]!;
  return (
    <div aria-hidden data-slot="back-wall" className="flex">
      {front.map((cell, i) => (
        <span
          key={cell.position[1]}
          className="relative block w-[calc(var(--art)*24)] overflow-hidden"
          style={{ height: artPx(WALL_ABOVE) }}
        >
          <WallFace
            kind={kindOf(incident, cell.room)}
            window={cell.window}
            offset={0}
          />
          {i === 0 && <WallEdge side="left" between={false} glass={false} />}
          {i === front.length - 1 && (
            <WallEdge side="right" between={false} glass={false} />
          )}
          {i > 0 && front[i - 1]!.room !== cell.room && (
            <WallEdge side="left" between glass={false} />
          )}
        </span>
      ))}
    </div>
  );
};

/**
 * The back wall's lower part in a row 1 cell, behind its furniture: the
 * wainscot and skirting, the skirting's shadow on the floor, and under a
 * window the light it lets in
 */
const BackWallBelow = ({
  kind,
  window,
}: {
  kind: RoomKind | undefined;
  window: boolean;
}) => (
  <>
    <span
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 overflow-hidden"
      style={{ height: artPx(WALL_INTO) }}
    >
      <WallFace kind={kind} window={false} offset={-WALL_ABOVE} />
    </span>
    <span
      aria-hidden
      className="pointer-events-none absolute inset-x-0 bg-[rgb(0_0_0/0.18)]"
      style={at(WALL_INTO, 2)}
    />
    {window && (
      <span
        aria-hidden
        className="pointer-events-none absolute bg-[#fff6c8] opacity-20 [clip-path:polygon(0_0,58%_0,100%_100%,33%_100%)]"
        style={{ left: artPx(5), width: artPx(20), ...at(WALL_INTO + 2, 10) }}
      />
    )}
  </>
);

interface FloorPlanProps {
  incident: Incident;
  board: BoardState;
  tags: ReadonlyMap<string, string>;
  selected: CastId | null;
  /** Cells a statement or a hint points at */
  lit: readonly Position[];
  /** Figures a name in a statement or a face in the cast row points at: their cells flash */
  flashing: readonly CastId[];
  /** Every placed figure wears its name, not only the selected one */
  allNames: boolean;
  /** The figure the player just placed: it drops in where it stands */
  landed: CastId | null;
  /** Where the solution puts everyone, faded under the player's figures (`GameProps.cheats`) */
  showSolution: boolean;
  /** The person under the pointer, or null when it leaves them */
  onLook: (member: CastId | null) => void;
  active: GridPosition;
  onActiveChange: (active: GridPosition) => void;
  onPress: (position: Position) => void;
  onLongPress: (position: Position) => void;
}

/**
 * A piece's tile on one of its cells: a two-cell piece shows the part
 * over this cell. A meeting table down a column takes its upright
 * painting, or the lying one turned until it has one
 */
const FurnitureArt = ({
  piece,
  position,
}: {
  piece: Furniture;
  position: Position;
}) => {
  const cell = CELL;
  const sprite = artFor(`furniture/${piece.type}`);
  if (!sprite) return null;
  const part = piece.cells.findIndex(at => samePosition(at, position));
  const across = piece.cells.every(([row]) => row === piece.cells[0]![0]);
  const upright =
    !across && piece.type === 'meetingTable'
      ? artFor('furniture/meetingTable-upright')
      : undefined;
  if (upright)
    return (
      <span aria-hidden className="absolute inset-0 overflow-hidden">
        <span
          className="absolute left-0"
          style={{
            width: artPx(cell),
            height: artPx(cell * piece.cells.length),
            top: artPx(-part * cell),
            ...spriteBackground(upright, cell),
          }}
        />
      </span>
    );
  const width = cell * piece.cells.length;
  return (
    <span aria-hidden className="absolute inset-0 overflow-hidden">
      <span
        className="absolute origin-top-left"
        style={{
          width: artPx(width),
          height: artPx(cell),
          ...(across
            ? { left: artPx(-part * cell), top: 0 }
            : {
                left: artPx(cell),
                top: artPx(-part * cell),
                transform: 'rotate(90deg)',
              }),
          ...spriteBackground(sprite, width),
        }}
      />
    </span>
  );
};

// Track C's cut stands every figure on its cell's bottom edge; a seated
// pose lands on the seat about 14 image pixels higher at 96-pixel cells
// (#425)
const SEAT_LIFT = 4;

/**
 * Someone on the board: their painted figure, sitting on a seat and
 * standing anywhere else, feet on the cell's bottom edge; a target object
 * its own painting; the tag where there is no art yet. The selected one
 * stands on a ring. One just placed drops in with a bounce, its box
 * moved whatever art is in it. An idle figure stands still: players
 * found a bob every few seconds annoying (#441); the sprite's own box
 * inside is where a character's idle frames go once the art has them
 */
const Figure = ({
  member,
  tag,
  seated,
  selected,
  landing,
}: {
  member: CastMember;
  tag: string | undefined;
  seated: boolean;
  selected: boolean;
  landing: boolean;
}) => {
  const { character } = member;
  const person = isPerson(character);
  const sprite = isPerson(character)
    ? artFor(`token/${character}/${seated ? 'sitting' : 'standing'}`)
    : artFor(`object/${character}`);
  if (!sprite)
    return (
      <span
        aria-hidden
        data-selected={selected || undefined}
        className={cn(
          landing && 'animate-figure-land motion-reduce:animate-none',
          'relative flex size-[calc(var(--px)*16)] items-center justify-center rounded-full bg-(--bui-paper) text-[length:calc(var(--px)*8)] text-(--bui-paper-foreground) tall:size-[calc(var(--px)*32)] tall:text-[length:calc(var(--px)*14)]',
          'data-selected:shadow-[0_0_0_calc(var(--px)*1)_var(--bui-primary)]',
        )}
      >
        {tag}
      </span>
    );
  const width = (person ? TOKEN : TARGET_OBJECT).width;
  const lift = seated ? SEAT_LIFT : 0;
  return (
    <>
      {selected && (
        <span
          aria-hidden
          className="absolute left-1/2 -translate-x-1/2 rounded-[50%] border-(length:--px) border-(--bui-primary)"
          style={{
            width: artPx(width),
            height: artPx(6),
            bottom: artPx(lift - 2),
          }}
        />
      )}
      <span
        aria-hidden
        className={cn(
          'absolute left-1/2 -translate-x-1/2',
          landing && 'animate-figure-land motion-reduce:animate-none',
        )}
        style={{
          width: artPx(width),
          height: artPx(sprite.box.height * (width / sprite.box.width)),
          bottom: artPx(lift),
        }}
      >
        <span
          className="block size-full"
          style={spriteBackground(sprite, width)}
        />
      </span>
    </>
  );
};

/**
 * Who a figure is, along the bottom of its own cell and never past it, so
 * it covers no other cell's furniture
 */
const NameTag = ({ name }: { name: string }) => (
  <span
    aria-hidden
    className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-center overflow-hidden"
  >
    <span className="max-w-full bg-(--bui-ink)/85 px-[calc(var(--px)*0.5)] text-center text-[length:calc(var(--px)*5)] leading-[1.15] break-words text-(--bui-text-bright) tall:text-[length:calc(var(--px)*9)]">
      {name}
    </span>
  </span>
);

const has = (cells: readonly Position[], cell: Position) =>
  cells.some(other => samePosition(other, cell));

/**
 * The incident's floor plan on Blip UI's `Grid`: painted floors,
 * furniture and figures, a placeholder where a piece has no art yet,
 * walls where rooms meet and the windows' edge. Rows and columns someone
 * holds are hatched, not only dimmed
 */
export const FloorPlan = ({
  incident,
  board,
  tags,
  selected,
  lit,
  flashing,
  allNames,
  landed,
  showSolution,
  onLook,
  active,
  onActiveChange,
  onPress,
  onLongPress,
}: FloorPlanProps) => {
  const { size, cells } = incident.board;
  const art = useArtPixel(usePixels().tall ? TALL_CELL : CELL, CELL);
  const plan = useRef<HTMLDivElement>(null);
  useOnDevicePixels(plan);
  const castById = new Map(incident.cast.map(member => [member.id, member]));
  const taken = [...board.placements.values()];
  const standing = new Map(
    [...board.placements].map(([id, at]) => [`${at[0]},${at[1]}`, id]),
  );

  return (
    <div ref={plan} className="w-max" style={artUnit(art)}>
      <BackWall incident={incident} />
      <Grid
        aria-label="Floor plan"
        rows={size}
        columns={size}
        active={active}
        onActiveChange={onActiveChange}
      >
        {cells.flat().map(cell => {
          const position = cell.position;
          const [row, column] = position;
          const roomAt = (r: number, c: number) =>
            cells[r - 1]?.[c - 1]?.room ?? null;
          const wall = (r: number, c: number) =>
            roomAt(r, c) !== null && roomAt(r, c) !== cell.room;
          const style: CSSProperties = {
            ...artUnit(art),
            ...floorStyle(incident, cell.room),
          };
          const door = (r: number, c: number) =>
            incident.board.doors.some(
              ([a, b]) =>
                (samePosition(a, position) && samePosition(b, [r, c])) ||
                (samePosition(b, position) && samePosition(a, [r, c])),
            );
          const edges: {
            side: Side;
            between: boolean;
            glass: boolean;
            door?: boolean;
            face?: boolean;
          }[] = [
            ...(wall(row - 1, column)
              ? [
                  {
                    side: 'top' as const,
                    between: true,
                    glass: false,
                    door: door(row - 1, column),
                    face: true,
                  },
                ]
              : []),
            ...(wall(row, column - 1)
              ? [
                  {
                    side: 'left' as const,
                    between: true,
                    glass: false,
                    door: door(row, column - 1),
                  },
                ]
              : []),
            ...(column === 1
              ? [{ side: 'left' as const, between: false, glass: false }]
              : []),
            ...(column === size
              ? [{ side: 'right' as const, between: false, glass: false }]
              : []),
            ...(row === size
              ? [
                  {
                    side: 'bottom' as const,
                    between: false,
                    glass: false,
                    door: samePosition(incident.board.entrance, position),
                  },
                ]
              : []),
          ];
          const who = standing.get(`${row},${column}`) ?? null;
          const piece = furnitureAt(incident.board, position);
          const blocking = blockingAt(incident.board, position) !== null;
          const greyed =
            who === null &&
            !blocking &&
            taken.some(at => at[0] === row || at[1] === column);
          const crossed = has(board.crossed, position);
          const maybes = incident.cast.filter(member =>
            has(board.marks.get(member.id) ?? [], position),
          );
          const answer = showSolution
            ? solutionAt(incident, position)
            : undefined;
          return (
            <GridCell
              key={`${row}-${column}`}
              row={row}
              column={column}
              aria-label={[
                cellLabel(incident, board, position),
                answer && `solution: ${answer.name}`,
              ]
                .filter(Boolean)
                .join(', ')}
              onPress={() => onPress(position)}
              onLongPress={() => onLongPress(position)}
            >
              <span
                data-lit={has(lit, position) || undefined}
                onPointerEnter={who === null ? undefined : () => onLook(who)}
                onPointerLeave={who === null ? undefined : () => onLook(null)}
                className={cn(
                  'relative flex size-[calc(var(--art)*24)] items-center justify-center',
                  'data-lit:shadow-[inset_0_0_0_calc(var(--px)*2)_var(--bui-info)]',
                )}
                style={style}
              >
                {row === 1 && (
                  <BackWallBelow
                    kind={kindOf(incident, cell.room)}
                    window={cell.window}
                  />
                )}
                {cell.window && row > 1 && (
                  <span
                    aria-hidden
                    className={cn(
                      'pointer-events-none absolute inset-0 from-[rgb(255_246_200/0.3)] from-0% to-transparent to-35%',
                      column === 1
                        ? 'bg-linear-to-r'
                        : column === size
                          ? 'bg-linear-to-l'
                          : 'bg-linear-to-t',
                    )}
                  />
                )}
                {edges
                  .filter(edge => edge.between)
                  .map(edge => (
                    <WallEdge key={`${edge.side}-${edge.between}`} {...edge} />
                  ))}
                {piece &&
                  (artFor(`furniture/${piece.type}`) ? (
                    <FurnitureArt piece={piece} position={position} />
                  ) : (
                    <span
                      aria-hidden
                      className={cn(
                        'absolute flex items-center justify-center text-[length:calc(var(--px)*7)] tall:text-[length:calc(var(--px)*12)]',
                        blocking
                          ? 'inset-[calc(var(--px)*3)] bg-(--bui-frame-dim) text-(--bui-text)'
                          : 'inset-x-[calc(var(--px)*5)] bottom-[calc(var(--px)*2)] h-[calc(var(--px)*6)] border-(length:--px) border-(--bui-frame-dim) tall:h-[calc(var(--px)*12)]',
                      )}
                    >
                      {blocking
                        ? FURNITURE[piece.type].letter.toUpperCase()
                        : ''}
                    </span>
                  ))}
                {greyed && (
                  <span
                    aria-hidden
                    className="absolute inset-0 bg-[repeating-linear-gradient(45deg,var(--bui-dim)_0_calc(var(--px)*1),transparent_0_calc(var(--px)*4))] opacity-50"
                  />
                )}
                {edges
                  .filter(edge => !edge.between)
                  .map(edge => (
                    <WallEdge key={`${edge.side}-${edge.between}`} {...edge} />
                  ))}
                {crossed && (
                  <span
                    aria-hidden
                    className="relative text-[length:calc(var(--px)*14)] text-(--bui-danger-light) tall:text-[length:calc(var(--px)*28)]"
                  >
                    ×
                  </span>
                )}
                {answer && (
                  <span
                    aria-hidden
                    className="absolute inset-0 flex items-center justify-center opacity-40"
                  >
                    <Figure
                      member={answer}
                      tag={tags.get(answer.id)}
                      seated={piece !== null && FURNITURE[piece.type].seat}
                      selected={false}
                      landing={false}
                    />
                  </span>
                )}
                {who !== null && (
                  <Figure
                    member={castById.get(who)!}
                    tag={tags.get(who)}
                    seated={piece !== null && FURNITURE[piece.type].seat}
                    selected={who === selected}
                    landing={who === landed}
                  />
                )}
                {who !== null && (allNames || who === selected) && (
                  <NameTag name={shortName(castById.get(who)!.name)} />
                )}
                {who !== null && flashing.includes(who) && (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 z-10 animate-bui-blink shadow-[inset_0_0_0_calc(var(--px)*2)_var(--bui-text-bright)] [--blink-low:0] [animation-iteration-count:3] motion-reduce:animate-none"
                  />
                )}
                {who === null && maybes.length > 0 && (
                  <span
                    aria-hidden
                    className="absolute inset-[calc(var(--px)*1)] grid grid-cols-3 grid-rows-2 text-[length:calc(var(--px)*6)] leading-none text-(--bui-text-bright) tall:text-[length:calc(var(--px)*11)]"
                  >
                    {maybes.slice(0, 6).map(member => (
                      <span
                        key={member.id}
                        className="flex items-center justify-center"
                      >
                        <span className="bg-(--bui-ink)/80 px-[calc(var(--px)*0.5)]">
                          {tags.get(member.id)}
                        </span>
                      </span>
                    ))}
                  </span>
                )}
              </span>
            </GridCell>
          );
        })}
      </Grid>
    </div>
  );
};
