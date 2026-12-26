'use client';

import { Grid, GridCell, type GridPosition } from '@sebald/blip-ui';
import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
} from 'react';

import { artFor } from '../assets/art';
import { loadImage } from '../assets/load';
import { BASELINE, CELL, CELL_HEIGHT } from '../assets/manifest';
import {
  FURNITURE,
  type Furniture,
  type Position,
  type SeatType,
} from '../lib/board';
import { type CharacterId, isPerson } from '../lib/cast';
import { solutionAt } from '../lib/cheats';
import { crimeRoom } from '../lib/ending';
import type { CastId, CastMember, Incident } from '../lib/incident';
import type { BoardState } from '../lib/play';
import { cellLabel } from '../lib/press';
import { blockingAt, furnitureAt, samePosition } from '../lib/rules';
import { isWhatIf, type Picture } from '../lib/shown-hint';
import { answerOf } from './answers';
import { Building } from './building';
import { shortName } from './cast';
import { ContactShadow } from './contact-shadow';
import {
  type Ducking,
  type EndingPhase,
  LIGHT_OUT_DELAY_MS,
  NAMES_THEM,
  NOT_THEM,
} from './ending';
import { FigureLine } from './figure-line';
import { figureName } from './figure-name';
import { pointAt } from './floating-ghost';
import { GhostFigure } from './ghost-figure';
import type { GhostMove } from './ghost-moves';
import {
  ANSWER_AT,
  HOP,
  lightsAt,
  raisedOver,
  sideOf,
  type Rise,
  waveRise,
} from './late-wave';
import { type Preview, type Shaker, takenCells } from './mark-layout';
import {
  AssumedFrame,
  CellNotes,
  FAINT,
  FloorLight,
  FloorMark,
  NoSign,
  INK,
  LIGHTS_DOWN_FILTER,
  POINTED_COLOUR,
  SELECTED_COLOUR,
  TAKEN_FILTER,
} from './marks';
import { riseStyle, touchdownStyle } from './rise';
import {
  ROOM_SIGNS,
  type RoomSign,
  SIGN_FONT,
  SIGN_RIM,
  SIGN_TEXT,
  roomSignsOf,
  tagLift,
} from './room-signs';
import {
  artPx,
  artUnit,
  spriteBackground,
  useBoardPixel,
  useOnDevicePixels,
  useSignScales,
} from './sprite';
import { isSeat, standOf } from './stand';
import { cn } from './styles.utils';
import { AnswerAround, TargetAnswer } from './target-answer';
import { buildingSize, CELLS_AT, floorDepth } from './walls';

export interface FloorPlanProps {
  incident: Incident;
  board: BoardState;
  tags: ReadonlyMap<string, string>;
  selected: CastId | null;
  /** Cells the ghost points at in Day One */
  lit: readonly Position[];
  /** The place the statement looked at names */
  light: readonly Position[];
  /** Figures a name in a statement or a face in the cast row points at */
  pointed: readonly CastId[];
  /** Everything fits: the lights are down, and once someone is named only their room is lit */
  ending: EndingPhase | null;
  /** Named already, and it was not them: their light is out */
  denied: readonly CastId[];
  /** Who ducks under the ghost's no */
  ducking: Ducking | null;
  /** The late wave, once the culprit is named: how far it is, the colleague who sits it out too, and whether anything moves (not with reduced motion) */
  wave: {
    step: number;
    idle: CastId | null;
    moves: boolean;
    /** Only its end, what it was all about: nobody rises, nobody hops */
    onlyAnswer: boolean;
  } | null;
  /** What the ghost acts out over the building */
  ghost: GhostMove | null;
  /** The ghost has come to rest beside its words */
  onGhostThere: () => void;
  /** Every placed figure wears its name, not only the selected one */
  allNames: boolean;
  /** The figure the player just placed: it drops in where it stands */
  /** The open hint: the board goes dark but for the cells it is about */
  hint: DrawnHint | null;
  /** The cursor's tape would be the brightest thing on the dark board */
  hidesCursor: boolean;
  /** Notes a hint just wrote: they blink once */
  fresh: readonly Position[];
  landed: CastId | null;
  /** What said no to the last press, `press` a number of its own for each, so a second no shakes again */
  shaking: (Shaker & { press: number }) | null;
  /** Where the solution puts everyone, faded under the player's figures (`GameProps.cheats`) */
  showSolution: boolean;
  /** The person under the pointer, or null when it leaves them */
  onLook: (member: CastId | null) => void;
  active: GridPosition;
  /** The cell whose last press was refused, while the label says why */
  refused: Position | null;
  /** What a press on the cell aimed at would do */
  preview: Preview | null;
  /** The cell that goes without the cursor's tape */
  bare: Position | null;
  onActiveChange: (active: GridPosition) => void;
  onPress: (position: Position) => void;
  onLongPress: (position: Position) => void;
}

// Not by a translate class: the animations move `translate` themselves
const centred = (width: number) => `calc(50% + ${artPx(-width / 2)})`;

const NONE_TAKEN: readonly Position[] = [];

const LIGHTS_FADE =
  'transition-[filter] duration-[375ms] ease-[steps(3)] motion-reduce:transition-none';

const SHAKE = 'animate-refuse motion-reduce:animate-none';

/**
 * A piece of furniture, standing on its cell and as tall as it is: it may
 * reach into the cell above. A two-cell piece is drawn once, from the
 * last of its cells, which comes after the other one and would cover it
 */
const FurnitureArt = ({
  piece,
  position,
  dim,
  fades,
  rise,
  shake,
}: {
  piece: Furniture;
  position: Position;
  /** How its floor is darkened */
  dim: string | undefined;
  /** Whether that comes slowly, as the lights go down */
  fades: boolean;
  /** Its part in the late wave */
  rise: Rise | null;
  /** The press it refuses, or null */
  shake: number | null;
}) => {
  const [first, last] = [piece.cells[0]!, piece.cells.at(-1)!];
  const isUpright = first[0] !== last[0];
  const name =
    piece.type === 'meetingTable' && isUpright
      ? 'furniture/meetingTable-upright'
      : (`furniture/${piece.type}` as const);
  const sprite = artFor(name);
  if (!sprite || !samePosition(position, last)) return null;
  const stand = standOf(name, sprite.box);
  const { width, height, bottom } = stand;
  const span = isUpright ? 1 : piece.cells.length;
  return (
    <span
      aria-hidden
      data-slot="furniture"
      className="pointer-events-none absolute inset-y-0 right-0"
      style={{ width: artPx(span * CELL) }}
    >
      <ContactShadow stand={stand} />
      <span
        key={shake}
        className={cn(
          'absolute',
          fades && LIGHTS_FADE,
          shake !== null && SHAKE,
        )}
        style={{
          left: centred(width),
          width: artPx(width),
          height: artPx(height),
          bottom: artPx(bottom),
          filter: dim,
          ...riseStyle(rise),
          ...spriteBackground(sprite, width),
        }}
      />
    </span>
  );
};

/**
 * Someone on the board: their painted figure, sitting on a seat and
 * standing anywhere else, feet on the cell's bottom edge; a target object
 * its own painting; the tag where there is no art yet. A line around
 * it says who is selected or pointed at. One just placed drops in with a
 * bounce, its box moved whatever art is in it. A person touches down in a
 * picture of its own for one step of the drop, and Leni in a second one
 * instead of the bounce. An idle figure stands still: players
 * found a bob every few seconds annoying (#441); the sprite's own box
 * inside is where a character's idle frames go once the art has them
 */
const Figure = ({
  member,
  tag,
  isTarget,
  seat,
  selected,
  pointed,
  landing,
  shake,
  dim,
  dimAfter = 0,
  fades = true,
  duckAfter = null,
  rise = null,
}: {
  member: CastMember;
  tag: string | undefined;
  /** A person target has a pose of its own, on a seat and on the floor */
  isTarget: boolean;
  /** What they sit on; standing without one */
  seat: SeatType | null;
  selected: boolean;
  pointed: boolean;
  landing: boolean;
  /** The press they refuse, or null */
  shake: number | null;
  /** In a room whose lights stay down, or it was not them */
  dim?: string;
  /** Milliseconds until the light goes out */
  dimAfter?: number;
  /** Whether that comes slowly, as the lights go down */
  fades?: boolean;
  /** Milliseconds until they duck, or null */
  duckAfter?: number | null;
  /** Their part in the late wave */
  rise?: Rise | null;
}) => {
  const { character } = member;
  const name = figureName(character, isTarget, seat);
  const sprite = artFor(name);
  const pose = seat ? 'sitting' : 'standing';
  // Drawn for the ordinary poses: a target's own would lose what it wears and
  // holds for a step
  const onItsFeet =
    isPerson(character) && !name.startsWith('target')
      ? artFor(`landing/${character}/${pose}/1`)
      : undefined;
  const lands = landing && shake === null && onItsFeet !== undefined;
  const touchdown = lands ? onItsFeet : undefined;
  const settling =
    lands && character === 'leni'
      ? artFor(`landing/${character}/${pose}/2`)
      : undefined;
  const ducks = duckAfter !== null || rise ? onItsFeet : undefined;
  const motion =
    shake !== null
      ? SHAKE
      : landing && 'animate-figure-land motion-reduce:animate-none';
  const noBounce: CSSProperties &
    Partial<Record<'--bounce' | '--bouncing-pose', string | number>> = settling
    ? { '--bounce': 0, '--bouncing-pose': 'hidden' }
    : {};
  const colour = pointed
    ? POINTED_COLOUR
    : selected
      ? SELECTED_COLOUR
      : undefined;
  if (!sprite)
    return (
      <span
        key={shake}
        aria-hidden
        data-figure={member.id}
        className={cn(
          motion,
          'relative flex size-[calc(var(--px)*16)] items-center justify-center rounded-full bg-(--bui-paper) text-[length:calc(var(--px)*8)] text-(--bui-paper-foreground) tall:size-[calc(var(--px)*32)] tall:text-[length:calc(var(--px)*14)]',
        )}
        style={
          colour
            ? {
                boxShadow: `0 0 0 ${artPx(1)} ${colour}, 0 0 0 ${artPx(1.5)} ${INK}`,
              }
            : undefined
        }
      >
        {tag}
      </span>
    );
  const stand = standOf(name, sprite.box, seat);
  const ducksAt = rise
    ? touchdownStyle(rise)
    : { animationDelay: `${duckAfter}ms` };
  const { width, height, bottom } = stand;
  return (
    <>
      <ContactShadow stand={stand} />
      <span
        key={shake}
        aria-hidden
        data-figure={member.id}
        className={cn(
          // Its head stands in the cell above, whose presses are not its own
          'pointer-events-none absolute',
          // The cursor's frame would run across their face
          'group-focus-visible/cell:z-11 group-data-current/cell:z-11',
          fades && LIGHTS_FADE,
          motion,
        )}
        style={{
          filter: dim,
          transitionDelay: dim && `${dimAfter}ms`,
          left: centred(width),
          width: artPx(width),
          height: artPx(height),
          bottom: artPx(bottom),
          ...noBounce,
          ...riseStyle(rise),
        }}
      >
        <span
          className={cn(
            'block size-full',
            touchdown && 'animate-figure-pose motion-reduce:animate-none',
            ducks && 'animate-figure-duck-pose motion-reduce:animate-none',
          )}
          style={ducks && ducksAt}
        >
          <span
            className="relative block size-full"
            style={spriteBackground(sprite, width)}
          >
            {colour && <FigureLine sprite={sprite} colour={colour} />}
          </span>
        </span>
        {ducks && (
          <span
            className="invisible absolute inset-0 animate-figure-duck motion-reduce:animate-none"
            style={{
              ...spriteBackground(ducks, width),
              ...ducksAt,
            }}
          >
            {colour && <FigureLine sprite={ducks} colour={colour} />}
          </span>
        )}
        {touchdown && (
          <span
            className="invisible absolute inset-0 animate-figure-touchdown motion-reduce:animate-none"
            style={spriteBackground(touchdown, width)}
          >
            {colour && <FigureLine sprite={touchdown} colour={colour} />}
          </span>
        )}
        {settling && (
          <span
            className="invisible absolute inset-0 animate-figure-touchdown [animation-delay:125ms] motion-reduce:animate-none"
            style={spriteBackground(settling, width)}
          >
            {colour && <FigureLine sprite={settling} colour={colour} />}
          </span>
        )}
      </span>
    </>
  );
};

/** An open hint as the board draws it */
export interface DrawnHint extends Picture {
  /** Where the people of a broken statement stand */
  amiss: readonly Position[];
  /** What a “what if” would leave empty */
  emptied: readonly Position[];
}

const AMISS = '#e0483a';
/** The frames' line, in stage pixels of art */
const LINE_WIDTH = 1;

/** A line round the cells as one shape: on the sides where the next cell is not among them */
const outlineOf = (
  cells: readonly Position[],
  [row, column]: Position,
): string => {
  const sides: [Position, string][] = [
    [[row - 1, column], `0 ${artPx(LINE_WIDTH)}`],
    [[row + 1, column], `0 ${artPx(-LINE_WIDTH)}`],
    [[row, column - 1], `${artPx(LINE_WIDTH)} 0`],
    [[row, column + 1], `${artPx(-LINE_WIDTH)} 0`],
  ];
  return sides
    .filter(([next]) => !has(cells, next))
    .map(([, offset]) => `inset ${offset} 0 0 var(--bui-primary)`)
    .join(', ');
};

/** A frame in the cell, a line of ink inside it for the light floors */
const frameOf = (colour: string) =>
  `inset 0 0 0 ${artPx(LINE_WIDTH)} ${colour}, inset 0 0 0 ${artPx(LINE_WIDTH * 1.5)} ${SIGN_RIM}`;

/**
 * What the open hint draws on a cell: who could be here, faint and framed;
 * the X it rules the cell out with; who stands wrong, framed red. In a
 * “what if” only what ends up empty is framed, or the people in it would
 * look like the answer; a dashed line says that they aren't placed either
 */
const HintCell = ({
  hint,
  position,
  figureOf,
  castById,
  tags,
}: {
  hint: DrawnHint;
  position: Position;
  figureOf: (member: CastId) => ReactNode;
  castById: ReadonlyMap<CastId, CastMember>;
  tags: ReadonlyMap<string, string>;
}) => {
  const here = hint.could.filter(({ cells }) => has(cells, position));
  const isGuess = isWhatIf(hint);
  const isAmiss = has(hint.amiss, position);
  const isAssumed = here.some(({ assumed }) => assumed);
  const out =
    !isAssumed && hint.out && has(hint.out.cells, position) ? hint.out : null;
  // Only their face beside the X: a plain one would rule out whoever else could be here
  const other =
    out?.member != null && !hint.could.some(c => c.member === out.member)
      ? castById.get(out.member)!
      : null;
  const faint = out && !other && out.member !== null ? out.member : null;
  const isFramed = isAmiss || (here.length > 0 && !isGuess);
  const frame = isFramed
    ? frameOf(isAmiss ? AMISS : 'var(--bui-primary)')
    : has(hint.emptied, position)
      ? outlineOf(hint.emptied, position)
      : null;
  if (!frame && here.length === 0 && !out) return null;
  return (
    <span
      aria-hidden
      data-slot="hint"
      className="pointer-events-none absolute inset-0"
    >
      {frame && (
        <span className="absolute inset-0 z-11" style={{ boxShadow: frame }} />
      )}
      {isGuess && here.length > 0 && <AssumedFrame />}
      {here.map(({ member, assumed }, i) => (
        <span
          key={member}
          className={cn(
            'absolute inset-0 z-11 flex items-center justify-center',
            !assumed && 'opacity-80',
          )}
          // Two at most fit side by side
          style={{ translate: artPx((i - (here.length - 1) / 2) * 8) }}
        >
          {figureOf(member)}
        </span>
      ))}
      {faint !== null && (
        <span className="absolute inset-0 z-11 flex items-center justify-center opacity-40">
          {figureOf(faint)}
        </span>
      )}
      {out && (
        // Over the head of whoever could be in the cell below
        <span className="absolute inset-0 z-12">
          <CellNotes
            crossed
            ruledOut
            maybes={other ? [other] : []}
            tags={tags}
          />
        </span>
      )}
    </span>
  );
};

/** How wide a letter of the game's typeface is, all the same, in em */
const LETTER = 0.6;

/** Names whose letters would get too small in a cell, short on the board only */
const TAGS: Partial<Record<CharacterId, string>> = { production: 'Prod' };

/**
 * Who a figure is, along the bottom of its own cell and never past it, so
 * it covers no other cell's furniture. No word breaks: a long one
 * ("yoghurt" on a phone) makes the name's letters smaller
 */
const NameTag = ({
  member,
  lift,
}: {
  member: CastMember;
  /** How far up it moves off a room's sign, in stage pixels */
  lift: number;
}) => {
  const name = TAGS[member.character] ?? shortName(member.name);
  const longest = Math.max(...name.split(' ').map(word => word.length));
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-x-0 z-12 flex justify-center overflow-hidden [--tag:calc(var(--px)*5)] tall:[--tag:calc(var(--px)*9)]"
      style={{ bottom: artPx(lift) }}
    >
      <span
        className="max-w-full bg-(--bui-ink)/85 px-[calc(var(--px)*0.5)] text-center leading-[1.15] text-(--bui-text-bright)"
        style={{
          fontSize: `min(var(--tag), calc((${artPx(CELL)} - var(--px)) / ${longest * LETTER}))`,
        }}
      >
        {name}
      </span>
    </span>
  );
};

/**
 * A room's short name on its plate, over the figures and under the
 * player's own marks. Not for a screen reader: every cell's label names
 * its room
 */
const Sign = ({ sign, out }: { sign: RoomSign; out: boolean }) => {
  const { name, plate } = ROOM_SIGNS[sign.kind];
  return (
    <span
      aria-hidden
      data-slot="room-sign"
      className={cn(
        'pointer-events-none absolute z-5 flex items-center justify-center leading-none whitespace-nowrap transition-opacity duration-[375ms] ease-[steps(3)] motion-reduce:transition-none',
        out && 'opacity-0',
      )}
      style={{
        left: artPx(sign.x),
        top: artPx(sign.y),
        width: artPx(sign.width),
        height: artPx(sign.height),
        fontSize: artPx(SIGN_FONT * sign.scale),
        color: SIGN_TEXT,
        backgroundColor: plate,
        boxShadow: `inset 0 0 0 ${artPx(0.5 * sign.scale)} ${SIGN_RIM}`,
      }}
    >
      {name}
    </span>
  );
};

/**
 * The cells of a room as one shape on the building, those along its edge
 * reaching out over the wall there. Every cell is drawn the same way
 * round and starts from the same corner, so the lines between them
 * enclose nothing
 */
const roomShape = (cells: readonly Position[], size: number) => {
  const { width, height } = buildingSize(size);
  const points = cells.flatMap(([row, column]) => {
    const left = column === 1 ? 0 : CELLS_AT.x + (column - 1) * CELL;
    const right = column === size ? width : CELLS_AT.x + column * CELL;
    const top = row === 1 ? 0 : CELLS_AT.y + (row - 1) * CELL_HEIGHT;
    const bottom = row === size ? height : CELLS_AT.y + row * CELL_HEIGHT;
    return [
      [0, 0],
      [left, top],
      [right, top],
      [right, bottom],
      [left, bottom],
      [left, top],
      [0, 0],
    ];
  });
  return `polygon(${points.map(([x, y]) => `${artPx(x!)} ${artPx(y!)}`).join(', ')})`;
};

const has = (cells: readonly Position[], cell: Position) =>
  cells.some(other => samePosition(other, cell));

/**
 * The incident's floor plan on Blip UI's `Grid`, over its `Building`:
 * furniture and figures, a placeholder where a piece has no art yet. Each mark has its own
 * place (the spec's "Marks on the board"): the rule in the floor's light,
 * the player's notes in the cell, pointing at its edge, a person as a
 * line around the figure
 */
export const FloorPlan = ({
  incident,
  board,
  tags,
  selected,
  lit,
  light,
  pointed,
  allNames,
  ending,
  denied,
  ducking,
  wave,
  ghost,
  onGhostThere,
  hint,
  hidesCursor,
  fresh,
  landed,
  shaking,
  showSolution,
  onLook,
  active,
  preview,
  refused,
  bare,
  onActiveChange,
  onPress,
  onLongPress,
}: FloorPlanProps) => {
  const { size, cells } = incident.board;
  const building = buildingSize(size);
  const art = useBoardPixel(size);
  const signScales = useSignScales(size);
  const plan = useRef<HTMLDivElement>(null);
  useOnDevicePixels(plan);
  useEffect(() => {
    // A picture first asked for as someone lands, or as the player aims, would come too late
    for (const { character } of incident.cast) {
      const art = isPerson(character)
        ? [
            artFor(`token/${character}/standing`),
            artFor(`token/${character}/sitting`),
            artFor(`landing/${character}/standing/1`),
          ]
        : [artFor(`object/${character}`)];
      for (const picture of art)
        if (picture) loadImage(picture.image.src).catch(() => {});
    }
  }, [incident]);
  const castById = new Map(incident.cast.map(member => [member.id, member]));
  const taken = useMemo(
    () => takenCells(incident.board, board),
    [incident, board],
  );
  const lights = ending && (wave ? lightsAt(wave.step) : 'down');
  const crimeScene = useMemo(
    () => (lights === 'room' ? crimeRoom(incident, board) : []),
    [lights, incident, board],
  );
  const signs = useMemo(
    () =>
      roomSignsOf(
        incident.board,
        [
          ...board.placements.values(),
          ...(hint?.could.flatMap(({ cells }) => cells) ?? []),
        ],
        signScales,
      ),
    [incident, board, signScales, hint],
  );
  // Too dark to read with the lights down, and one alone would point at
  // the answer: the culprit's room gets its sign back with its lights
  const isSignOut = ({ room }: RoomSign) =>
    hint
      ? !hint.lit.some(
          ([row, column]) => cells[row - 1]?.[column - 1]?.room === room,
        )
      : ending !== null &&
        !crimeScene.some(
          ([row, column]) => cells[row - 1]?.[column - 1]?.room === room,
        );
  const lightsDown = (cells: readonly Position[]) =>
    (hint && !cells.some(at => has(hint.lit, at))) ||
    (lights !== null &&
      lights !== 'all' &&
      !cells.some(at => has(crimeScene, at)))
      ? LIGHTS_DOWN_FILTER
      : undefined;
  const standing = new Map(
    [...board.placements].map(([id, at]) => [`${at[0]},${at[1]}`, id]),
  );

  const culpritAt = wave && selected ? board.placements.get(selected) : null;
  const targetAt = board.placements.get(incident.target);
  const target = castById.get(incident.target)!;
  const answer = answerOf(target.character);
  const answering = wave &&
    answer &&
    culpritAt &&
    targetAt && {
      answer,
      begun: wave.step >= ANSWER_AT,
      still: wave.moves ? null : wave.step - ANSWER_AT,
      side: sideOf(targetAt, culpritAt),
    };
  /** Whoever sits the wave out keeps their furniture down as well */
  const sitsOut = (at: Position) => {
    const who = standing.get(`${at[0]},${at[1]}`);
    return who !== undefined && (who === selected || who === wave?.idle);
  };
  /** A piece on two cells rises from its middle */
  const riseOf = (cells: readonly Position[]) =>
    wave?.moves && !wave.onlyAnswer && !cells.some(sitsOut)
      ? waveRise((cells[0]![1] + cells.at(-1)![1]) / 2, size)
      : null;

  return (
    <div
      ref={plan}
      data-plan
      className="relative"
      style={{
        ...artUnit(art),
        width: artPx(building.width),
        height: artPx(building.height),
      }}
    >
      <div
        className={wave ? undefined : LIGHTS_FADE}
        style={{
          filter:
            hint || (lights && lights !== 'all')
              ? LIGHTS_DOWN_FILTER
              : undefined,
        }}
      >
        <Building
          incident={incident}
          taken={lights === 'all' ? NONE_TAKEN : taken}
        />
      </div>
      {hint && hint.lit.length > 0 && (
        <div
          className="absolute inset-0"
          style={{ clipPath: roomShape(hint.lit, size) }}
        >
          <Building incident={incident} taken={NONE_TAKEN} />
        </div>
      )}
      {crimeScene.length > 0 && (
        <div
          className="absolute inset-0"
          style={{ clipPath: roomShape(crimeScene, size) }}
        >
          <Building incident={incident} taken={NONE_TAKEN} />
        </div>
      )}
      <div
        className="absolute"
        style={{ left: artPx(CELLS_AT.x), top: artPx(CELLS_AT.y) }}
      >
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
            const who = standing.get(`${row},${column}`) ?? null;
            const piece = furnitureAt(incident.board, position);
            const seat = piece && isSeat(piece.type) ? piece.type : null;
            const blocking = blockingAt(incident.board, position) !== null;
            const depth = floorDepth(incident.board, position);
            const aimed =
              preview && samePosition(preview.position, position)
                ? preview
                : null;
            const crossed =
              has(board.crossed, position) || aimed?.kind === 'cross';
            const maybes = incident.cast.filter(
              ({ id }) =>
                has(board.marks.get(id) ?? [], position) ||
                (aimed?.kind === 'mark' && aimed.member === id),
            );
            const answer = showSolution
              ? solutionAt(incident, position)
              : undefined;
            const isTarget = who === incident.target;
            const isCulprit = wave !== null && who === selected;
            const figure = who !== null && (
              <Figure
                member={castById.get(who)!}
                tag={tags.get(who)}
                isTarget={isTarget}
                seat={seat}
                selected={who === selected}
                pointed={pointed.includes(who)}
                landing={who === landed}
                dim={
                  hint || lights === 'room'
                    ? lightsDown([position])
                    : lights === 'down' && denied.includes(who)
                      ? LIGHTS_DOWN_FILTER
                      : undefined
                }
                dimAfter={ending === 'asking' ? LIGHT_OUT_DELAY_MS : 0}
                fades={!wave}
                duckAfter={
                  ducking?.members.includes(who) ? ducking.delay : null
                }
                rise={
                  isCulprit
                    ? wave.moves && !wave.onlyAnswer
                      ? HOP
                      : null
                    : riseOf([position])
                }
                shake={
                  shaking?.kind === 'figure' && shaking.member === who
                    ? shaking.press
                    : null
                }
              />
            );
            return (
              <GridCell
                key={`${row}-${column}`}
                row={row}
                column={column}
                aria-label={[
                  cellLabel(incident, board, position),
                  ending === 'asking' &&
                    who !== null &&
                    who !== incident.target &&
                    (denied.includes(who) ? NOT_THEM : NAMES_THEM),
                  answer && `solution: ${answer.name}`,
                ]
                  .filter(Boolean)
                  .join(', ')}
                onPress={() => onPress(position)}
                onLongPress={() => onLongPress(position)}
                // The cursor is tape, not the kit's frame
                className="group/cell after:hidden"
              >
                <span
                  data-lit={has(lit, position) || undefined}
                  data-point={pointAt.cell(position)}
                  data-taken={who !== null || undefined}
                  onPointerEnter={who === null ? undefined : () => onLook(who)}
                  onPointerLeave={who === null ? undefined : () => onLook(null)}
                  className="relative flex items-center justify-center"
                  style={{
                    ...artUnit(art),
                    width: artPx(CELL),
                    height: artPx(CELL_HEIGHT),
                  }}
                >
                  {has(light, position) && <FloorLight depth={depth} />}
                  {has(lit, position) && (
                    <FloorMark kind="hint" depth={depth} />
                  )}
                  {/* In front of the furniture, which would hide its
                      corners; behind notes, names and the figure here */}
                  {aimed?.kind === 'refuse' ||
                  (refused && samePosition(refused, position)) ? (
                    <NoSign />
                  ) : (
                    <FloorMark
                      kind="cursor"
                      depth={depth}
                      className={cn(
                        'z-10',
                        !aimed && 'invisible',
                        !wave &&
                          !hidesCursor &&
                          !(bare && samePosition(bare, position)) &&
                          'group-focus-visible/cell:visible group-data-current/cell:visible',
                      )}
                    />
                  )}
                  {piece &&
                    (artFor(`furniture/${piece.type}`) ? (
                      <FurnitureArt
                        piece={piece}
                        position={position}
                        dim={
                          lightsDown(piece.cells) ??
                          (ending === null &&
                          !hint &&
                          piece.cells.every(at => has(taken, at))
                            ? TAKEN_FILTER
                            : undefined)
                        }
                        fades={!wave}
                        rise={riseOf(piece.cells)}
                        shake={
                          shaking?.kind === 'furniture' &&
                          has(piece.cells, shaking.position)
                            ? shaking.press
                            : null
                        }
                      />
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
                  {answer && (
                    <span
                      aria-hidden
                      className="absolute inset-0 flex items-center justify-center opacity-40"
                    >
                      <Figure
                        member={answer}
                        tag={tags.get(answer.id)}
                        isTarget={answer.id === incident.target}
                        seat={seat}
                        selected={false}
                        pointed={false}
                        landing={false}
                        shake={null}
                      />
                    </span>
                  )}
                  {aimed?.kind === 'place' && (
                    <span
                      aria-hidden
                      className={cn(
                        'pointer-events-none absolute inset-0 z-10 flex items-center justify-center',
                        FAINT,
                      )}
                    >
                      <Figure
                        member={castById.get(aimed.member)!}
                        tag={tags.get(aimed.member)}
                        isTarget={aimed.member === incident.target}
                        seat={seat}
                        selected={false}
                        pointed={false}
                        landing={false}
                        shake={null}
                      />
                    </span>
                  )}
                  {isTarget && answering ? (
                    <TargetAnswer
                      {...answering}
                      character={target.character}
                      seat={seat}
                      raisedAt={step =>
                        raisedOver(incident.board, position, step)
                      }
                    >
                      {figure}
                    </TargetAnswer>
                  ) : (
                    figure
                  )}
                  {who !== null && (allNames || who === selected) && (
                    <NameTag
                      member={castById.get(who)!}
                      lift={tagLift(signs, position)}
                    />
                  )}
                  {hint && (
                    <HintCell
                      hint={hint}
                      position={position}
                      castById={castById}
                      tags={tags}
                      figureOf={member => (
                        <Figure
                          member={castById.get(member)!}
                          tag={tags.get(member)}
                          isTarget={member === incident.target}
                          seat={seat}
                          selected={false}
                          pointed={false}
                          landing={false}
                          shake={null}
                        />
                      )}
                    />
                  )}
                  {ending === null &&
                    who === null &&
                    !(
                      hint &&
                      [
                        ...hint.could.flatMap(c => c.cells),
                        ...(hint.out?.cells ?? []),
                      ].some(at => samePosition(at, position))
                    ) &&
                    (crossed || maybes.length > 0) && (
                      <CellNotes
                        dim={hint !== null}
                        blinks={has(fresh, position)}
                        crossed={crossed}
                        maybes={maybes}
                        tags={tags}
                        preview={aimed}
                      />
                    )}
                </span>
              </GridCell>
            );
          })}
        </Grid>
      </div>
      {signs.map(sign => (
        <Sign key={sign.room} sign={sign} out={isSignOut(sign)} />
      ))}
      {ghost && <GhostFigure move={ghost} onArrive={onGhostThere} />}
      {answering && targetAt && (
        <AnswerAround
          {...answering}
          x={CELLS_AT.x + (targetAt[1] - 0.5) * CELL}
          y={CELLS_AT.y + targetAt[0] * CELL_HEIGHT - BASELINE}
        />
      )}
    </div>
  );
};
