import type { CSSProperties } from 'react';

import { artFor } from '../assets/art';
import {
  CELL,
  CELL_HEIGHT,
  CLOTHING,
  MARK,
  type Marker,
  type MarkerHeight,
  MIN_DENSITY,
} from '../assets/manifest';
import { isPerson } from '../lib/cast';
import type { CastId, CastMember } from '../lib/incident';
import { markSlots, type Preview, TILE } from './mark-layout';
import { artPx, spriteBackground } from './sprite';
import { cn } from './styles.utils';

const INK = '#12141f';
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

/** Blocks on a grid of art pixels, `size` of them square, as a background */
const pixels = (size: number, blocks: readonly Block[]): CSSProperties => ({
  backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges">${blocks
      .map(
        ([x, y, width, height, fill]) =>
          `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${fill}"/>`,
      )
      .join('')}</svg>`,
  )}")`,
  backgroundSize: '100% 100%',
});

/** An X in cream with a line of ink around it, `size` art pixels square */
const crossOf = (size: number, stroke: number): CSSProperties => {
  const last = size - stroke - 2;
  const points = Array.from({ length: last + 1 }, (_, i) => [
    [i + 1, i + 1],
    [last + 1 - i, i + 1],
  ]).flat() as [number, number][];
  return pixels(size, [
    ...points.map(([x, y]): Block => [
      x - 1,
      y - 1,
      stroke + 2,
      stroke + 2,
      INK,
    ]),
    ...points.map(([x, y]): Block => [x, y, stroke, stroke, PAPER]),
  ]);
};

const NO_RED = '#d42a2a';

/**
 * A "no" sign: a red ring with a line through it from the upper left, in
 * a line of paper and one of ink, so it shows on every floor and on red
 * and brown furniture. Between ring and line what is behind it shows
 */
const noSignOf = (size: number, stroke: number): CSSProperties => {
  const middle = size / 2;
  const outer = middle - 2;
  const inRed = (x: number, y: number) => {
    const [dx, dy] = [x + 0.5 - middle, y + 0.5 - middle];
    const from = Math.hypot(dx, dy);
    if (from > outer) return false;
    return from >= outer - stroke || Math.abs(dx - dy) <= stroke * 0.7;
  };
  const near = (x: number, y: number, reach: number) => {
    for (let dy = -reach; dy <= reach; dy++)
      for (let dx = -reach; dx <= reach; dx++)
        if (Math.abs(dx) + Math.abs(dy) <= reach && inRed(x + dx, y + dy))
          return true;
    return false;
  };
  const fillAt = (x: number, y: number) =>
    inRed(x, y) ? NO_RED : near(x, y, 1) ? PAPER : near(x, y, 2) ? INK : null;
  const blocks: Block[] = [];
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size;) {
      const fill = fillAt(x, y);
      let end = x + 1;
      while (end < size && fillAt(end, y) === fill) end++;
      if (fill) blocks.push([x, y, end - x, 1, fill]);
      x = end;
    }
  return pixels(size, blocks);
};

const NO_SIGN = 17;
const NO_SIGN_ART = noSignOf(NO_SIGN * MIN_DENSITY, 4);

/** Where the picked person, or the X, cannot go: over everything in the cell */
export const NoSign = () => (
  <span
    aria-hidden
    data-slot="no-sign"
    className="pointer-events-none absolute z-13"
    style={{
      left: artPx((CELL - NO_SIGN) / 2),
      top: artPx((CELL_HEIGHT - NO_SIGN) / 2),
      width: artPx(NO_SIGN),
      height: artPx(NO_SIGN),
      ...NO_SIGN_ART,
    }}
  />
);

const CROSS = 10;
const CROSS_ALONE = crossOf(CROSS * MIN_DENSITY, 3);
const CROSS_BESIDE = crossOf(TILE * MIN_DENSITY, 2);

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

/** The X to pick, the one the board shows, in a frame as large as a face's */
export const CrossFace = () => (
  <span
    aria-hidden
    className="flex size-[calc(var(--px)*20)] items-center justify-center bg-(--bui-ink) shadow-[inset_0_0_0_var(--px)_var(--bui-frame-dim)] tall:size-[calc(var(--px)*28)]"
  >
    <span
      className="size-[calc(var(--px)*12)] tall:size-[calc(var(--px)*18)]"
      style={CROSS_ALONE}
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
}: {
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
        className={cn('pointer-events-none absolute z-10', faintCross)}
        style={{
          left: artPx((CELL - CROSS) / 2),
          top: artPx((CELL_HEIGHT - CROSS) / 2),
          width: artPx(CROSS),
          height: artPx(CROSS),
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
    <span aria-hidden className="pointer-events-none absolute inset-0 z-10">
      {maybes.map((member, i) => (
        <span
          key={member.id}
          className={cn('absolute', isFaint(member.id) && FAINT)}
          style={place(i + (crossed ? 1 : 0))}
        >
          <MarkTile member={member} tag={tags.get(member.id)} />
        </span>
      ))}
      {crossed && (
        <span
          className={cn('absolute', faintCross)}
          style={{ ...place(0), ...CROSS_BESIDE }}
        />
      )}
    </span>
  );
};

/**
 * Tape on a cell's floor: yellow corners for the cursor, a blue sheet
 * where a hint points, torn red strips where the picked person cannot go.
 * As deep as the floor that shows, so none of it lies on a wall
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

/** Light on the floor a statement names: softer than the tape, which is for the cursor and hints */
export const FloorLight = ({ depth }: { depth: MarkerHeight }) => (
  <span
    aria-hidden
    data-light
    className="pointer-events-none absolute inset-x-0 bottom-0 bg-[#fff3c4]/42"
    style={{ height: artPx(depth) }}
  />
);

/** A line around a figure's own shape: a stage pixel of `fill`, then an art pixel of ink */
const lineAround = (fill: string) => {
  const ring = (n: number, colour: string) =>
    [
      [n, 0],
      [-n, 0],
      [0, n],
      [0, -n],
    ]
      .map(([x, y]) => `drop-shadow(${artPx(x!)} ${artPx(y!)} 0 ${colour})`)
      .join(' ');
  return `${ring(LINE, fill)} ${ring(LINE, fill)} ${ring(LINE, INK)}`;
};

export const SELECTED_LINE = lineAround('var(--bui-primary)');
export const POINTED_LINE = lineAround('#ffffff');

/** Furniture on a taken cell, dimmed as its floor is */
export const TAKEN_FILTER = 'grayscale(0.3) brightness(0.68)';

/** The building and its furniture with the lights down, for the ending */
export const LIGHTS_DOWN_FILTER = 'brightness(0.42) saturate(0.7)';
