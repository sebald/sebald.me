import type { GhostPose } from '../assets/manifest';
import type { Spot } from './ghost-spot';

/** The kit's `ease-bui-in-out` does most of the way in a few frames, over which the ghost jumped by its own width */
export const EVEN = 'cubic-bezier(0.45, 0, 0.25, 1)';

export interface Flight {
  ms: number;
  /** What it shows on the way: its finger only once it is there */
  pose: GhostPose;
  /** Its direction, one long */
  towards: Spot;
}

/** In stage pixels: about a cell and a half. That near it slides over with its finger out */
const NEAR = 40;
const SHORTEST_MS = 300;
const LONGEST_MS = 600;

/** The floating ghost's way to its next place, longer for a longer one, or null where it stays */
export const flightTo = (
  from: Spot & { pose: GhostPose },
  to: Spot & { pose: GhostPose },
  scale: number,
): Flight | null => {
  const [x, y] = [to.x - from.x, to.y - from.y];
  const way = Math.hypot(x, y);
  const far = way / scale;
  if (far < 0.5) return null;
  return {
    ms: Math.round(Math.min(LONGEST_MS, SHORTEST_MS + far)),
    pose: far < NEAR && from.pose === to.pose ? to.pose : 'hover-2',
    towards: { x: x / way, y: y / way },
  };
};
