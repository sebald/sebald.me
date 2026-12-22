import {
  GHOST,
  GHOST_TIP,
  type GhostPose,
  type Size,
} from '../assets/manifest';
import type { Beside, Spot } from './ghost-spot';
import { area, type Box } from './room-signs';

/** Something the ghost and its bubble would hide, and how much that matters for each of its pixels */
export interface Obstacle {
  box: Box;
  weight: number;
}

interface Room {
  /** The stage */
  stage: Size;
  /** What the ghost could point at: it takes the one it reaches best. None: it only talks */
  targets: readonly Box[];
  obstacles: readonly Obstacle[];
  /** The bubble without its tail */
  bubble: Size;
  /** A stage pixel of the ghost's art */
  art: number;
  /** A stage pixel of the kit's, which the tail is drawn in */
  px: number;
}

export interface Floating {
  ghost: Spot & { pose: GhostPose };
  bubble: Spot & {
    /** The bubble's edge its tail is on, or null where it stands apart from the ghost */
    side: 'top' | 'bottom' | null;
    /** From the bubble's left edge to the tail's middle */
    tail: number;
  };
}

/** From the bubble's edge to the tail's tip, and a gap to the ghost */
const REACH = 6;
/** The tail's middle stays this far from the bubble's corners */
const CORNER = 10;
const MARGIN = 2;
/** Places tried along a side */
const STEPS = 12;
/** Without a tail it is less clear who speaks */
const NO_TAIL = 0.6;
/** For the stage's height between it and the ghost */
const APART = 2;

const cover = (box: Box, obstacles: readonly Obstacle[]) =>
  obstacles.reduce((sum, { box: other, weight }) => {
    return sum + area(box, other) * weight;
  }, 0);

/** The room between two boxes, across and down */
const gap = (a: Box, b: Box) =>
  Math.hypot(
    Math.max(0, a.x - b.x - b.width, b.x - a.x - a.width),
    Math.max(0, a.y - b.y - b.height, b.y - a.y - a.height),
  );

const steps = (from: number, to: number) =>
  to < from
    ? []
    : Array.from(
        { length: STEPS + 1 },
        (_, i) => from + ((to - from) * i) / STEPS,
      );

/** The ghost on each side of the target, its fingertip just short of it */
const besides = (target: Box, art: number): Beside[] => {
  const y = target.y + target.height / 2;
  const tip = (pose: Beside['pose'], at: Spot): Beside => ({
    pose,
    x: at.x - GHOST_TIP[pose].x * art,
    y: at.y - GHOST_TIP[pose].y * art,
  });
  return [
    tip('left', { x: target.x + target.width + art, y }),
    tip('right', { x: target.x - art, y }),
    // A statement is as wide as a phone, and its middle may have no room
    ...[1 / 2, 1 / 4, 3 / 4].flatMap(part => {
      const x = target.x + target.width * part;
      return [
        tip('down', { x, y: target.y - 4 * art }),
        tip('up', { x, y: target.y + target.height + 4 * art }),
      ];
    }),
  ];
};

/**
 * Where the ghost floats and its bubble with it: on the stage, pointing at
 * a target, over as little as it can of what the player needs. Where the
 * stage is too small for both, they hide the least
 */
export const floatSpot = ({
  stage,
  targets,
  obstacles,
  bubble,
  art,
  px,
}: Room): Floating | null => {
  const ghostSize = { width: GHOST.width * art, height: GHOST.height * art };
  const margin = MARGIN * px;
  const within = ({ x, y }: Spot, { width, height }: Size) =>
    x >= 0 && y >= 0 && x + width <= stage.width && y + height <= stage.height;
  // So the costs mean the same on every stage
  const whole = bubble.width * bubble.height;

  const bubbles = (ghost: Spot): Floating['bubble'][] => {
    const middle = ghost.x + ghostSize.width / 2;
    const reach = REACH * px;
    const last = stage.width - margin - bubble.width;
    const xs = steps(
      Math.max(margin, middle - bubble.width + CORNER * px),
      Math.min(last, middle - CORNER * px),
    );
    const tailed = xs.flatMap(x => [
      {
        x,
        y: ghost.y - reach - bubble.height,
        side: 'bottom' as const,
        tail: middle - x,
      },
      {
        x,
        y: ghost.y + ghostSize.height + reach,
        side: 'top' as const,
        tail: middle - x,
      },
    ]);
    const loose = steps(margin, last).flatMap(x =>
      steps(margin, stage.height - margin - bubble.height)
        .map(y => ({ x, y, side: null, tail: 0 }))
        .filter(
          spot =>
            area({ ...spot, ...bubble }, { ...ghost, ...ghostSize }) === 0,
        ),
    );
    return [...tailed, ...loose].filter(spot => within(spot, bubble));
  };

  const anywhere = () =>
    steps(margin, stage.height - margin - ghostSize.height).flatMap(y =>
      steps(margin, stage.width - margin - ghostSize.width).map(x => ({
        pose: 'talk' as const,
        x,
        y,
      })),
    );
  const ghosts: Floating['ghost'][] =
    targets.length === 0
      ? anywhere()
      : targets.flatMap(target => besides(target, art));

  let best: (Floating & { cost: number }) | null = null;
  for (const ghost of ghosts) {
    if (!within(ghost, ghostSize)) continue;
    const hidden = cover({ ...ghost, ...ghostSize }, obstacles);
    if (best && hidden / whole >= best.cost) continue;
    for (const spot of bubbles(ghost)) {
      const far =
        spot.side === null
          ? NO_TAIL +
            (APART * gap({ ...spot, ...bubble }, { ...ghost, ...ghostSize })) /
              stage.height
          : 0;
      const cost =
        (hidden + cover({ ...spot, ...bubble }, obstacles)) / whole + far;
      if (!best || cost < best.cost) best = { ghost, bubble: spot, cost };
    }
  }
  return best && { ghost: best.ghost, bubble: best.bubble };
};
