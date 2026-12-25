import { type CSSProperties, useRef } from 'react';

import { artFor } from '../assets/art';
import {
  CELL,
  CELL_HEIGHT,
  CLOTHING,
  MARK,
  type Marker,
  type MarkerHeight,
  MIN_DENSITY,
  PORTRAIT,
} from '../assets/manifest';
import { isPerson } from '../lib/cast';
import type { CastId, CastMember } from '../lib/incident';
import { TILE_BOX } from './cast';
import { CROSS } from './cross';
import { ENAMEL, ENAMEL_BLUE } from './enamel';
import { FACE_SIGNS } from './face-signs';
import { markSlots, type Preview, TILE } from './mark-layout';
import { NO_SIGN } from './no-sign';
import {
  artPx,
  artUnit,
  FILL_CROP,
  spriteBackground,
  useFrameArt,
  useOnDevicePixels,
} from './sprite';
import { cn } from './styles.utils';

export const INK = '#12141f';
const PAPER = '#f6f3e8';

/** One art pixel */
const LINE = 1 / MIN_DENSITY;

type Block = readonly [
  x: number,
  y: number,
  width: number,
  height: number,
  fill: string,
];

/** Blocks on a grid of art pixels as a background */
const pixels = (
  width: number,
  blocks: readonly Block[],
  height = width,
): CSSProperties => ({
  backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" shape-rendering="crispEdges">${blocks
      .map(
        ([x, y, w, h, fill]) =>
          `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`,
      )
      .join('')}</svg>`,
  )}")`,
  backgroundSize: '100% 100%',
});

/** A drawing of one letter per art pixel, `colours` by letter; a space is empty */
const drawn = (
  rows: readonly string[],
  colours: Readonly<Record<string, string>>,
): CSSProperties =>
  pixels(
    rows[0]!.length,
    rows.flatMap((row, y) =>
      [...row.matchAll(/([^ ])\1*/g)].map(
        ({ 0: run, 1: letter, index }): Block => [
          index,
          y,
          run.length,
          1,
          colours[letter!]!,
        ],
      ),
    ),
    rows.length,
  );

const NO_SIGN_ART = drawn(NO_SIGN.rows, NO_SIGN.colours);

/** Where the picked person, or the X, cannot go: over everything in the cell */
export const NoSign = () => (
  <span
    aria-hidden
    data-slot="no-sign"
    className="pointer-events-none absolute z-13"
    style={{
      left: artPx(NO_SIGN.left * LINE),
      top: artPx(NO_SIGN.top * LINE),
      width: artPx(NO_SIGN.rows[0].length * LINE),
      height: artPx(NO_SIGN.rows.length * LINE),
      ...NO_SIGN_ART,
    }}
  />
);

const MAYBE_ROWS = [
  ' ##### ',
  '#ooooo#',
  '#o###o#',
  ' # #oo#',
  '  #oo# ',
  '  #o#  ',
  '  ###  ',
  '  #o#  ',
  '  ###  ',
] as const;
const MAYBE = drawn(MAYBE_ROWS, { '#': INK, o: PAPER });

const PIN = drawn(FACE_SIGNS.pin, ENAMEL);
const MAYBE_ON = drawn(FACE_SIGNS.maybe, ENAMEL);
const MAYBE_OFF = drawn(FACE_SIGNS.maybe, ENAMEL_BLUE);

/**
 * A sign in a face's upper corner, its pixels no larger than the face's own
 * (`useFrameArt`), or it looks coarse beside the X
 */
const FaceSign = ({
  slot,
  rows,
  picture,
}: {
  slot: string;
  rows: readonly string[];
  /** `rows` as `drawn` */
  picture: CSSProperties;
}) => {
  const frame = useRef<HTMLSpanElement>(null);
  const art = useFrameArt(frame, {
    size: PORTRAIT.width,
    width: PORTRAIT.width,
    // Where the tile cuts more of a face, a sign as large as it covers an eye
    crop: FILL_CROP,
  });
  const sign = useRef<HTMLSpanElement>(null);
  useOnDevicePixels(sign);
  return (
    <span
      ref={frame}
      // The picture inside the border, or its pixels came out a step larger
      className="absolute inset-0 m-auto size-(--tile)"
      style={artUnit(art)}
    >
      <span
        ref={sign}
        data-slot={slot}
        className="absolute"
        style={{
          top: artPx(2 * LINE),
          right: artPx(LINE),
          ...sizeOf(rows),
          ...picture,
        }}
      />
    </span>
  );
};

/** On the face of someone who stands on the board. The maybe's corner: nobody placed can be one */
export const PlacedPin = () => (
  <FaceSign slot="placed-pin" rows={FACE_SIGNS.pin} picture={PIN} />
);

/** On the picked face: press again for a maybe, bright once it is one */
export const MaybeSign = ({ on }: { on: boolean }) => (
  <FaceSign
    slot="maybe-sign"
    rows={FACE_SIGNS.maybe}
    picture={on ? MAYBE_ON : MAYBE_OFF}
  />
);

const CROSS_ALONE = drawn(CROSS.alone, CROSS.colours);
const CROSS_BESIDE = drawn(CROSS.beside, CROSS.colours);
/** The X without its shadow, which stands in the middle of the cell */
const CROSS_SIZE = 10;

const sizeOf = (rows: readonly string[]) => ({
  width: artPx(rows[0]!.length * LINE),
  height: artPx(rows.length * LINE),
});

// The stage's letters are 0.6 of their size wide: three have to fit a tile
const tagSize = (tag = '') => Math.min(5, TILE / (0.6 * tag.length + 0.2));

/** One person on their tile, in the colour of their clothes; an object's is paper */
const MarkTile = ({
  member: { character },
  tag,
}: {
  member: CastMember;
  tag: string | undefined;
}) => {
  const sprite = artFor(`mark/${character}`);
  return (
    <span
      className="flex size-full items-center justify-center leading-none"
      style={{
        backgroundColor: sprite
          ? (isPerson(character) && CLOTHING[character]) || PAPER
          : PAPER,
        boxShadow: `0 0 0 ${artPx(LINE)} ${INK}`,
        color: INK,
        fontSize: artPx(tagSize(tag)),
      }}
    >
      {sprite ? (
        <span
          style={{
            width: artPx(MARK.width),
            height: artPx(MARK.height),
            ...spriteBackground(sprite, MARK.width),
          }}
        />
      ) : (
        tag
      )}
    </span>
  );
};

/** The X to pick, the one the board shows, on a tile as large as a face's */
export const CrossFace = () => (
  <span aria-hidden className={TILE_BOX}>
    <span
      className="h-3/5"
      style={{
        aspectRatio: CROSS.alone[0].length / CROSS.alone.length,
        ...CROSS_ALONE,
      }}
    />
  </span>
);

/** What isn't on the board yet, only what a press would put there */
export const FAINT = 'opacity-55';

/**
 * What the player noted in a cell: an X, the faces of who may be there,
 * or both, the X then first in line and no larger than a face. In the
 * middle of the cell and over the figure below, so nothing hides one
 */
export const CellNotes = ({
  crossed,
  maybes,
  tags,
  preview = null,
  dim = false,
  blinks = false,
  ruledOut = false,
}: {
  /** Under a hint the player's own notes step back */
  dim?: boolean;
  /** Once: a hint wrote it, not the player */
  blinks?: boolean;
  /** The faces are who the X is about, not who may be there */
  ruledOut?: boolean;
  crossed: boolean;
  maybes: readonly CastMember[];
  tags: ReadonlyMap<string, string>;
  /** Which of these a press would add */
  preview?: Preview | null;
}) => {
  const faintCross = preview?.kind === 'cross' && FAINT;
  const isFaint = (id: CastId) =>
    preview?.kind === 'mark' && preview.member === id;
  if (crossed && maybes.length === 0)
    return (
      <span
        aria-hidden
        className={cn(
          'pointer-events-none absolute z-10',
          faintCross,
          dim && 'opacity-30',
          blinks && 'animate-note-blink',
        )}
        style={{
          left: artPx((CELL - CROSS_SIZE) / 2),
          top: artPx((CELL_HEIGHT - CROSS_SIZE) / 2),
          ...sizeOf(CROSS.alone),
          ...CROSS_ALONE,
        }}
      />
    );
  const slots = markSlots(maybes.length + (crossed ? 1 : 0));
  const place = (index: number): CSSProperties => ({
    left: artPx(slots[index]!.x),
    top: artPx(slots[index]!.y),
    width: artPx(TILE),
    height: artPx(TILE),
  });
  return (
    <span
      aria-hidden
      className={cn(
        'pointer-events-none absolute inset-0 z-10',
        dim && 'opacity-30',
        blinks && 'animate-note-blink',
      )}
    >
      {maybes.map((member, i) => (
        <span
          key={member.id}
          className={cn('absolute', isFaint(member.id) && FAINT)}
          style={place(i + (crossed ? 1 : 0))}
        >
          <MarkTile member={member} tag={tags.get(member.id)} />
        </span>
      ))}
      {/* After every tile, or the next one would lie on it */}
      {!ruledOut &&
        maybes.map((member, i) => {
          const { x, y } = slots[i + (crossed ? 1 : 0)]!;
          return (
            <span
              key={member.id}
              className={cn('absolute', isFaint(member.id) && FAINT)}
              style={{
                left: artPx(x + TILE - 4 * LINE),
                top: artPx(y - 3 * LINE),
                ...sizeOf(MAYBE_ROWS),
                ...MAYBE,
              }}
            />
          );
        })}
      {crossed && (
        <span
          className={cn('absolute', faintCross)}
          style={{
            ...place(0),
            ...sizeOf(CROSS.beside),
            ...CROSS_BESIDE,
          }}
        />
      )}
    </span>
  );
};

/**
 * Tape on a cell's floor: yellow corners for the cursor, a blue sheet
 * where the ghost points in Day One. As deep as the floor that shows, so none of it
 * lies on a wall
 */
export const FloorMark = ({
  kind,
  depth,
  className,
}: {
  kind: Marker;
  depth: MarkerHeight;
  className?: string;
}) => {
  const sprite = artFor(`marker/${kind}/${depth}`);
  return (
    sprite && (
      <span
        aria-hidden
        className={cn(
          'pointer-events-none absolute inset-x-0 bottom-0',
          className,
        )}
        style={{ height: artPx(depth), ...spriteBackground(sprite, CELL) }}
      />
    )
  );
};

/** In half stage pixels, so four dashes and three gaps come out even on both sides */
const DASHES = { width: 2 * CELL, height: 2 * CELL_HEIGHT, gap: 8, thick: 2 };

/** A dash with ink around it, inside the cell: the lit floors are as pale as the dash */
const dash = (
  x: number,
  y: number,
  width: number,
  height: number,
): readonly Block[] => [
  [x - 1, y - 1, width + 2, height + 2, INK],
  [x, y, width, height, PAPER],
];

const ASSUMED_FRAME = (() => {
  const { width, height, gap, thick } = DASHES;
  const across = (width - 3 * gap) / 4;
  const down = (height - 3 * gap) / 4;
  const blocks = [0, 1, 2, 3].flatMap(i => [
    ...[0, height - thick].flatMap(y =>
      dash(i * (across + gap), y, across, thick),
    ),
    ...[0, width - thick].flatMap(x => dash(x, i * (down + gap), thick, down)),
  ]);
  // All the ink first, or a corner's would lie on the dash beside it
  return pixels(
    width,
    blocks.toSorted((a, b) => Number(b[4] === INK) - Number(a[4] === INK)),
    height,
  );
})();

/** Around someone a “what if” only assumes: nobody has placed them */
export const AssumedFrame = () => (
  <span
    aria-hidden
    data-slot="assumed"
    className="absolute inset-0 z-11"
    style={ASSUMED_FRAME}
  />
);

/** Light on the floor a statement names: softer than the tape, which is for the cursor and hints */
export const FloorLight = ({ depth }: { depth: MarkerHeight }) => (
  <span
    aria-hidden
    data-light
    className="pointer-events-none absolute inset-x-0 bottom-0 bg-[#fff3c4]/42"
    style={{ height: artPx(depth) }}
  />
);

/** The line around who is selected or pointed at (`FigureLine`) */
export const SELECTED_COLOUR = 'var(--bui-primary)';
export const POINTED_COLOUR = '#ffffff';

/** Furniture on a taken cell, dimmed as its floor is */
export const TAKEN_FILTER = 'grayscale(0.3) brightness(0.68)';

/** The building and its furniture with the lights down, for the ending */
export const LIGHTS_DOWN_FILTER = 'brightness(0.42) saturate(0.7)';
