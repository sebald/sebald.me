'use client';

import {
  Grid,
  GridCell,
  type GridPosition,
  Nameplate,
  nameplateSize,
  usePixels,
} from '@sebald/blip-ui';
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
  type Furniture,
  type Position,
  type RoomId,
  type SeatType,
} from '../lib/board';
import { type CharacterId, isPerson } from '../lib/cast';
import { solutionAt } from '../lib/cheats';
import { crimeRoom } from '../lib/ending';
import type { CastId, CastMember, Incident } from '../lib/incident';
import type { BoardState } from '../lib/play';
import { hasCell, samePosition } from '../lib/position';
import { cellLabel } from '../lib/press';
import { furnitureAt } from '../lib/rules';
import { isWhatIf, type Picture } from '../lib/shown-hint';
import { answerOf } from './answers';
import { Building } from './building';
import { cardName } from './cast';
import { ContactShadow } from './contact-shadow';
import {
  type Ducking,
  type EndingPhase,
  LIGHT_OUT_DELAY_MS,
  NAMES_THEM,
  NOT_THEM,
} from './ending';
import { FigureLine } from './figure-line';
import { figureName, headOf } from './figure-name';
import { pointAt } from './floating-ghost';
import { FloorSheet } from './floor-sheet';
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
  FloorMark,
  NoSign,
  LIGHTS_DOWN_FILTER,
  POINTED_COLOUR,
  SELECTED_COLOUR,
  TAKEN_FILTER,
} from './marks';
import { riseStyle, touchdownStyle } from './rise';
import {
  type NameSpot,
  nameSpot,
  ROOM_SIGNS,
  type RoomSign,
  furnitureName,
  roomSignsOf,
} from './room-signs';
import {
  artPx,
  artUnit,
  spriteBackground,
  useBoardPixel,
  useKitPixel,
  useOnDevicePixels,
  useSignLetters,
} from './sprite';
import { isSeat, standOf } from './stand';
import { useCalmLight } from './statement-light';
import { cn } from './styles.utils';
import { AnswerAround, TargetAnswer } from './target-answer';
import { buildingSize, CELLS_AT, floorDepth } from './walls';

export interface FloorPlanProps {
  incident: Incident;
  board: BoardState;
  selected: CastId | null;
  /** Cells the ghost points at in Day One */
  lit: readonly Position[];
  /** The cells the statement looked at is about; the same array as long as it is the same statement */
  light: readonly Position[] | null;
  /** Where the selected person can still go: under the statement's own cells, whose light comes and goes over it */
  canGo: readonly Position[] | null;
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
  /** What it says over the building, where its words go along with it */
  ghostSays: ReactNode;
  /** The ghost has come to rest beside its words */
  onGhostThere: () => void;
  /** Every placed figure wears its name, not only the selected one */
  allNames: boolean;
  /** The open hint: the board goes dark but for the cells it is about */
  hint: DrawnHint | null;
  /** The cursor's tape would be the brightest thing on the dark board */
  hidesCursor: boolean;
  /** Notes a hint just wrote: they blink once */
  fresh: readonly Position[];
  /** The figure the player just placed: it drops in where it stands */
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
  onRightClick: (position: Position) => void;
}

// Not by a translate class: the animations move `translate` themselves
const centred = (width: number) => `calc(50% + ${artPx(-width / 2)})`;

const NONE_TAKEN: readonly Position[] = [];

/** Android sends a right click's event for a finger held down too. Browsers that send no `pointerType` with it count as a mouse */
const isFromTouch = (event: MouseEvent | PointerEvent) =>
  'pointerType' in event && event.pointerType === 'touch';

const LIGHTS_FADE =
  'transition-[filter] duration-[375ms] ease-[steps(3)] motion-reduce:transition-none';

/**
 * Smooth, not in the steps of the game's art: many cells change at once,
 * and every step was a jump. A gentle curve, since `ease-bui-out` does so
 * much in its first frame that it jumps too
 */
const sheetFade = (isOn: boolean) =>
  cn(
    'transition-opacity ease-[ease] motion-reduce:transition-none',
    isOn ? 'duration-250' : 'opacity-0 duration-200',
  );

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
  const name = furnitureName(piece);
  if (!samePosition(position, last)) return null;
  const sprite = artFor(name);
  const stand = standOf(name, sprite.box);
  const { width, height, bottom } = stand;
  const span = first[0] !== last[0] ? 1 : piece.cells.length;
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
 * Someone on the board. The drop's bounce moves the outer box, whatever
 * picture is in it; Leni's second landing picture takes the bounce's place.
 * An idle figure stands still: players found a bob every few seconds
 * annoying (#441); the sprite's own box inside is where a character's idle
 * frames go once the art has them
 */
const Figure = ({
  member,
  isTarget,
  seat,
  selected = false,
  pointed = false,
  landing = false,
  shake = null,
  dim,
  dimAfter = 0,
  fades = true,
  duckAfter = null,
  rise = null,
}: {
  member: CastMember;
  /** A person target has a pose of its own, on a seat and on the floor */
  isTarget: boolean;
  /** What they sit on; standing without one */
  seat: SeatType | null;
  selected?: boolean;
  pointed?: boolean;
  landing?: boolean;
  /** The press they refuse, or null */
  shake?: number | null;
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
  const touchdown = landing && shake === null ? onItsFeet : undefined;
  const settling =
    touchdown && character === 'leni'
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

interface DrawnHint extends Picture {
  /** Where the people of a broken statement stand */
  amiss: readonly Position[];
  /** What a “what if” would leave empty */
  emptied: readonly Position[];
}

/** In stage pixels of art */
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
    .filter(([next]) => !hasCell(cells, next))
    .map(([, offset]) => `inset ${offset} 0 0 var(--bui-primary)`)
    .join(', ');
};

/**
 * Not in a “what if”, where only what ends up empty is marked, or the
 * people in it would look like the answer
 */
const isPointedAt = (hint: DrawnHint, position: Position) =>
  !isWhatIf(hint) &&
  !hasCell(hint.amiss, position) &&
  (hint.could.some(({ cells }) => hasCell(cells, position)) ||
    (hint.here !== undefined && samePosition(hint.here, position)));

/**
 * What a hint draws over a cell. In a “what if” a dashed line says that the
 * people in it aren't placed either
 */
const HintCell = ({
  hint,
  position,
  figureOf,
  castById,
}: {
  hint: DrawnHint;
  position: Position;
  figureOf: (member: CastId) => ReactNode;
  castById: ReadonlyMap<CastId, CastMember>;
}) => {
  const here = hint.could.filter(({ cells }) => hasCell(cells, position));
  const isGuess = isWhatIf(hint);
  const isAssumed = here.some(({ assumed }) => assumed);
  const out =
    !isAssumed && hint.out && hasCell(hint.out.cells, position)
      ? hint.out
      : null;
  // Only their face beside the X: a plain one would rule out whoever else could be here
  const other =
    out?.member != null && !hint.could.some(c => c.member === out.member)
      ? castById.get(out.member)!
      : null;
  const faint = out && !other && out.member !== null ? out.member : null;
  const frame = hasCell(hint.emptied, position)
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
          <CellNotes crossed ruledOut maybes={other ? [other] : []} />
        </span>
      )}
    </span>
  );
};

/** Names whose letters would get too small in a cell, short on the board only */
const SHORT_NAMES: Partial<Record<CharacterId, string>> = {
  production: 'Prod',
};

/** The letters of a name on the board, in the kit's pixels: `Nameplate`'s own */
const NAME_LETTERS = { wide: 5, tall: 9 };

const edgesOf = (spot: NameSpot) =>
  'top' in spot
    ? { top: artPx(CELL_HEIGHT - spot.top), bottom: 'auto' }
    : { top: 'auto', bottom: artPx(spot.bottom) };

/**
 * Who a figure is, never wider than its own cell. Over the signs, and under
 * the marks and the cursor's tape in the cell below
 */
const FigureName = ({
  name,
  isTarget,
  spot,
  besideSign,
}: {
  name: string;
  isTarget: boolean;
  spot: NameSpot;
  /** Where it goes with every sign on: it stays there while one fades */
  besideSign: NameSpot;
}) => {
  const edges = edgesOf(spot);
  const held = edgesOf(besideSign);
  const isHeld = held.top !== edges.top || held.bottom !== edges.bottom;
  return (
    <span
      className={cn(
        'pointer-events-none absolute inset-x-0 z-6 flex justify-center',
        isHeld && 'animate-beside-sign motion-reduce:animate-none',
      )}
      style={
        {
          ...edges,
          '--held-top': held.top,
          '--held-bottom': held.bottom,
        } as CSSProperties
      }
    >
      <Nameplate variant={isTarget ? 'special' : 'default'}>{name}</Nameplate>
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
      data-slot="room-sign"
      className={cn(
        'pointer-events-none absolute z-5 transition-opacity duration-[375ms] ease-[steps(3)] motion-reduce:transition-none',
        out && 'opacity-0',
      )}
      style={
        {
          left: artPx(sign.x),
          top: artPx(sign.y),
          width: artPx(sign.width),
          '--bui-nameplate-letters': artPx(sign.letters),
          '--bui-nameplate-place': plate,
          '--bui-nameplate-place-light': `color-mix(in srgb, ${plate}, white 22%)`,
          '--bui-nameplate-place-shade': `color-mix(in srgb, ${plate}, black 35%)`,
        } as CSSProperties
      }
    >
      <Nameplate variant="place">{name}</Nameplate>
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

/** Each mark has its own place on the board (the spec's "Marks on the board") */
export const FloorPlan = ({
  incident,
  board,
  selected,
  lit,
  light,
  canGo,
  pointed,
  allNames,
  ending,
  denied,
  ducking,
  wave,
  ghost,
  ghostSays,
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
  onRightClick,
}: FloorPlanProps) => {
  const { size, cells } = incident.board;
  const calm = useCalmLight(light);
  // The hint and the ending darken the board, and say something else with it
  const open = hint || ending ? null : canGo;
  const marked = hint || ending ? null : (calm ?? canGo);
  const building = buildingSize(size);
  const art = useBoardPixel(size);
  const signLetters = useSignLetters(size);
  const kitPixel = useKitPixel(size);
  const { tall } = usePixels();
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
      for (const picture of art) loadImage(picture.image.src).catch(() => {});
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
          ...(hint?.here ? [hint.here] : []),
        ],
        signLetters,
      ),
    [incident, board, signLetters, hint],
  );
  // Too dark to read with the lights down, and one alone would point at
  // the answer: the culprit's room gets its sign back with its lights
  const holds = (at: readonly Position[], room: RoomId) =>
    at.some(([row, column]) => cells[row - 1]?.[column - 1]?.room === room);
  const isSignOut = ({ room }: RoomSign) =>
    hint ? !holds(hint.lit, room) : ending !== null && !holds(crimeScene, room);
  const signsShown = signs.filter(sign => !isSignOut(sign));
  const still = (id: CastId, seat: SeatType | null) => (
    <Figure
      member={castById.get(id)!}
      isTarget={id === incident.target}
      seat={seat}
    />
  );
  const nameOnBoard = (member: CastMember) =>
    SHORT_NAMES[member.character] ?? cardName(member, tall);
  const spotOf = (
    among: readonly RoomSign[],
    id: CastId,
    position: Position,
    seat: SeatType | null,
  ) => {
    const member = castById.get(id)!;
    const { width, height } = nameplateSize(nameOnBoard(member), {
      variant: id === incident.target ? 'special' : 'default',
      letters: NAME_LETTERS[tall ? 'tall' : 'wide'] * kitPixel,
    });
    const shrunk = Math.min(1, CELL / width);
    return nameSpot(among, position, {
      width: width * shrunk,
      height: height * shrunk,
      head: headOf(member.character, seat),
    });
  };
  const lightsDown = (cells: readonly Position[]) =>
    (hint && !cells.some(at => hasCell(hint.lit, at))) ||
    (lights !== null &&
      lights !== 'all' &&
      !cells.some(at => hasCell(crimeScene, at)))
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
          <Building incident={incident} taken={taken} />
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
            const depth = floorDepth(incident.board, position);
            const aimed =
              preview && samePosition(preview.position, position)
                ? preview
                : null;
            const crossed =
              hasCell(board.crossed, position) || aimed?.kind === 'cross';
            const maybes = incident.cast.filter(
              ({ id }) =>
                hasCell(board.marks.get(id) ?? [], position) ||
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
                  cellLabel(
                    incident,
                    board,
                    position,
                    open && hasCell(open, position) ? selected : null,
                  ),
                  ending === 'asking' &&
                    who !== null &&
                    who !== incident.target &&
                    (denied.includes(who) ? NOT_THEM : NAMES_THEM),
                  answer && `solution: ${answer.name}`,
                ]
                  .filter(Boolean)
                  .join(', ')}
                onPress={() => onPress(position)}
                // The cursor is tape, not the kit's frame
                className="group/cell after:hidden"
              >
                <span
                  data-point={pointAt.cell(position)}
                  data-taken={who !== null || undefined}
                  onPointerEnter={who === null ? undefined : () => onLook(who)}
                  onPointerLeave={who === null ? undefined : () => onLook(null)}
                  onContextMenu={event => {
                    event.preventDefault();
                    if (!isFromTouch(event.nativeEvent)) onRightClick(position);
                  }}
                  className="relative flex items-center justify-center"
                  style={{
                    ...artUnit(art),
                    width: artPx(CELL),
                    height: artPx(CELL_HEIGHT),
                  }}
                >
                  {/* In every cell from the start, so that it only fades */}
                  <FloorSheet
                    depth={depth}
                    className={sheetFade(
                      hasCell(lit, position) ||
                        (hint
                          ? isPointedAt(hint, position)
                          : marked !== null && hasCell(marked, position)),
                    )}
                  />
                  {hint && hasCell(hint.amiss, position) && (
                    <FloorSheet tone="danger" depth={depth} />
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
                  {piece && (
                    <FurnitureArt
                      piece={piece}
                      position={position}
                      dim={
                        lightsDown(piece.cells) ??
                        (ending === null &&
                        piece.cells.every(at => hasCell(taken, at))
                          ? TAKEN_FILTER
                          : undefined)
                      }
                      fades={!wave}
                      rise={riseOf(piece.cells)}
                      shake={
                        shaking?.kind === 'furniture' &&
                        hasCell(piece.cells, shaking.position)
                          ? shaking.press
                          : null
                      }
                    />
                  )}
                  {answer && (
                    <span
                      aria-hidden
                      className="absolute inset-0 flex items-center justify-center opacity-40"
                    >
                      {still(answer.id, seat)}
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
                      {still(aimed.member, seat)}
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
                    <FigureName
                      name={nameOnBoard(castById.get(who)!)}
                      isTarget={isTarget}
                      spot={spotOf(signsShown, who, position, seat)}
                      besideSign={spotOf(signs, who, position, seat)}
                    />
                  )}
                  {hint && (
                    <HintCell
                      hint={hint}
                      position={position}
                      castById={castById}
                      figureOf={member => still(member, seat)}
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
                        blinks={hasCell(fresh, position)}
                        crossed={crossed}
                        maybes={maybes}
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
      {ghost && (
        <GhostFigure move={ghost} onArrive={onGhostThere}>
          {ghostSays}
        </GhostFigure>
      )}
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
