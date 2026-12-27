import { CELL, type MarkerHeight } from '../assets/manifest';

interface Paint {
  fill: string;
  opacity: number;
}

const YELLOW = 'var(--bui-primary)';
const RINGS: readonly Paint[] = [
  { fill: 'var(--bui-primary-shade)', opacity: 0.75 },
  { fill: YELLOW, opacity: 0.85 },
  { fill: YELLOW, opacity: 0.72 },
];
/** From the middle out to the rings */
const INNER: readonly Paint[] = [0.12, 0.22, 0.34, 0.46, 0.56].map(opacity => ({
  fill: YELLOW,
  opacity,
}));

const DITHER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

/** Floor between two tiles */
const INSET = 1;

/**
 * The corner's steps and the rings by how much floor a wall leaves: the
 * whole cell's on the low ones made a pill without a middle
 */
const SHAPES: Record<
  MarkerHeight,
  { steps: readonly number[]; rings: number }
> = {
  22: { steps: [3, 1, 1], rings: 3 },
  13: { steps: [2, 1], rings: 2 },
  10: { steps: [1], rings: 2 },
};

/** The tile's stage pixels as one path for each paint */
export const tilePaths = (depth: MarkerHeight) => {
  const { steps, rings } = SHAPES[depth];
  const isIn = (x: number, y: number) => {
    const across = Math.min(x, CELL - 1 - x) - INSET;
    const down = Math.min(y, depth - 1 - y) - INSET;
    return across >= 0 && down >= 0 && across >= (steps[down] ?? 0);
  };
  /** Which ring from the edge a pixel is in, 0 outside the tile */
  const ringAt = (x: number, y: number) => {
    let ring = 0;
    while (
      isIn(x - ring, y) &&
      isIn(x + ring, y) &&
      isIn(x, y - ring) &&
      isIn(x, y + ring)
    )
      ring++;
    return ring;
  };
  const deepest = ringAt(CELL / 2, Math.floor(depth / 2)) - rings;
  const paintAt = (x: number, y: number): Paint | null => {
    const ring = ringAt(x, y);
    if (ring === 0) return null;
    if (ring <= rings) return RINGS[ring - 1]!;
    const near = 0.95 - (ring - rings - 1) / Math.max(1, deepest - 1);
    const threshold = (DITHER[y % 4]![x % 4]! + 0.5) / 16;
    const level = Math.floor(Math.max(0, near) * 4 + threshold);
    return INNER[Math.min(4, level)]!;
  };
  const paths = new Map<Paint, string>();
  for (let y = 0; y < depth; y++)
    for (let x = 0; x < CELL; x++) {
      const paint = paintAt(x, y);
      if (!paint) continue;
      const from = x;
      while (x + 1 < CELL && paintAt(x + 1, y) === paint) x++;
      paths.set(
        paint,
        `${paths.get(paint) ?? ''}M${from} ${y}H${x + 1}V${y + 1}H${from}z`,
      );
    }
  return [...paths].map(([paint, d]) => ({ ...paint, d }));
};
