import { CELL, type MarkerHeight } from '../assets/manifest';
import { SHEET_TONES, type SheetTone } from './sheet-tones';
import { artPx } from './sprite';
import { cn } from './styles.utils';

/** A ring of art pixels, thinner across than down, as the floor is seen */
const ring = (
  [left, top]: readonly [number, number],
  [innerLeft, innerTop]: readonly [number, number],
  height: number,
) => {
  const box = (x: number, y: number) =>
    `M${x} ${y}H${2 * CELL - x}V${height - y}H${x}z`;
  return box(left, top) + box(innerLeft, innerTop);
};

/**
 * A sheet on a cell’s floor, where the board says “look here”: where the
 * selected person can still go, what a statement is about, where a hint or
 * the ghost in Day One points, and in red whoever stands wrong. As deep as
 * the floor that shows, so none of it lies on a wall
 */
export const FloorSheet = ({
  depth,
  tone = 'primary',
  className,
}: {
  depth: MarkerHeight;
  tone?: SheetTone;
  className?: string;
}) => {
  const height = 2 * depth;
  const { rim, line, fill } = SHEET_TONES[tone];
  return (
    <svg
      aria-hidden
      data-slot="floor-sheet"
      data-tone={tone}
      viewBox={`0 0 ${2 * CELL} ${height}`}
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
      className={cn(
        'pointer-events-none absolute inset-x-0 bottom-0 w-full',
        className,
      )}
      style={{ height: artPx(depth) }}
    >
      <path fill={rim} fillRule="evenodd" d={ring([2, 1], [3, 2], height)} />
      <path fill={line} fillRule="evenodd" d={ring([3, 2], [5, 3], height)} />
      <path
        fill={fill}
        fillOpacity={0.42}
        d={`M5 3H${2 * CELL - 5}V${height - 3}H5z`}
      />
    </svg>
  );
};
