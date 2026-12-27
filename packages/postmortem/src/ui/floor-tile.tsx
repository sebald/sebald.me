import { CELL, type MarkerHeight } from '../assets/manifest';
import { artPx } from './sprite';
import { cn } from './styles.utils';
import { tilePaths } from './tile-paths';

const TILES: Record<MarkerHeight, ReturnType<typeof tilePaths>> = {
  22: tilePaths(22),
  13: tilePaths(13),
  10: tilePaths(10),
};

/** On the floor of a cell the statement looked at is about */
export const FloorTile = ({
  depth,
  className,
}: {
  depth: MarkerHeight;
  className?: string;
}) => (
  <svg
    aria-hidden
    data-slot="floor-tile"
    viewBox={`0 0 ${CELL} ${depth}`}
    preserveAspectRatio="none"
    shapeRendering="crispEdges"
    className={cn(
      'pointer-events-none absolute inset-x-0 bottom-0 w-full',
      className,
    )}
    style={{ height: artPx(depth) }}
  >
    {TILES[depth].map(({ fill, opacity, d }) => (
      <path key={`${fill}${opacity}`} fill={fill} fillOpacity={opacity} d={d} />
    ))}
  </svg>
);
