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
  /**
   * What a bubble without a tail costs
   * @default NO_TAIL
   */
  noTail?: number;
  /**
   * What the stage's height between the ghost and its bubble costs
   * @default APART
   */
  apart?: number;
  /** The only way it may point, where the others would hide what lies between */
  only?: GhostPose;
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
/** Of the ghost's head or tail, over what its finger points at from below or above */
const OVER = 2;
/** The tail's middle stays this far from the bubble's corners */
const CORNER = 10;
const MARGIN = 2;
/** Places tried along a side */
const STEPS = 12;
/** Without a tail it is less clear who speaks */
const NO_TAIL = 0.6;
const APART = 2;

const cover = (box: Box, obstacles: readonly Obstacle[]) =>
  obstacles.reduce((sum, { box: other, weight }) => {
    return sum + area(box, other) * weight;
  }, 0);

/** The one box all of them lie in, or none without any */
export const around = (boxes: readonly Box[]): Box[] => {
  if (boxes.length === 0) return [];
  const x = Math.min(...boxes.map(box => box.x));
  const y = Math.min(...boxes.map(box => box.y));
  return [
    {
      x,
      y,
      width: Math.max(...boxes.map(box => box.x + box.width)) - x,
      height: Math.max(...boxes.map(box => box.y + box.height)) - y,
    },
  ];
};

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
        tip('down', { x, y: target.y - 5 * art }),
        tip('up', { x, y: target.y + target.height + 6 * art }),
      ];
    }),
  ];
};

/**
 * Where the ghost floats and its bubble with it: on the stage, pointing at
 * a target, over as little as it can of what the player needs. Where the
 * stage is too small for both, they hide the least
 */
export const floatSpot = (room: Room): Floating | null =>
  spotFor(room) ??
  // Beside a target at the stage's edge there may be no room for the ghost
  (room.targets.length > 0
    ? spotFor({ ...room, targets: [], only: undefined })
    : null);

const spotFor = ({
  stage,
  targets,
  obstacles,
  bubble,
  art,
  px,
  noTail = NO_TAIL,
  apart = APART,
  only,
}: Room): Floating | null => {
  const ghostSize = { width: GHOST.width * art, height: GHOST.height * art };
  const margin = MARGIN * px;
  const within = ({ x, y }: Spot, { width, height }: Size) =>
    x >= 0 && y >= 0 && x + width <= stage.width && y + height <= stage.height;
  // So the costs mean the same on every stage
  const whole = bubble.width * bubble.height;

  const costOf = (box: Box) => cover(box, obstacles) / whole;
  const last = stage.width - margin - bubble.width;
  // The steps are wider than a gap between two things can be, so also just
  // over and just under each
  const heightsFor = (height: number) => [
    ...steps(margin, stage.height - margin - height),
    ...obstacles.flatMap(({ box }) => [
      box.y - margin - height,
      box.y + box.height + margin,
    ]),
  ];
  // Apart from the ghost, whichever place that takes, what hides least first
  const loose = heightsFor(bubble.height)
    .flatMap(y => steps(margin, last).map(x => ({ x, y })))
    .filter(spot => within(spot, bubble))
    .map(spot => ({
      spot: { ...spot, side: null, tail: 0 },
      hides: costOf({ ...spot, ...bubble }),
    }))
    .toSorted((a, b) => a.hides - b.hides);

  /** The best place for the bubble of a ghost there, if it costs less than `limit` */
  const bubbleFor = (ghost: Spot, limit: number) => {
    let least = limit;
    let found: Floating['bubble'] | undefined;
    const offer = (spot: Floating['bubble'], cost: number) => {
      if (cost < least) [found, least] = [spot, cost];
    };
    const middle = ghost.x + ghostSize.width / 2;
    const reach = REACH * px;
    const xs = steps(
      Math.max(margin, middle - bubble.width + CORNER * px),
      Math.min(last, middle - CORNER * px),
    );
    for (const x of xs)
      for (const [side, y] of [
        ['bottom', ghost.y - reach - bubble.height],
        ['top', ghost.y + ghostSize.height + reach],
      ] as const) {
        const spot = { x, y, side, tail: middle - x };
        if (within(spot, bubble)) offer(spot, costOf({ ...spot, ...bubble }));
      }
    const body = { ...ghost, ...ghostSize };
    for (const { spot, hides } of loose) {
      if (hides + noTail >= least) break;
      const words = { ...spot, ...bubble };
      if (area(words, body) > 0) continue;
      offer(spot, hides + noTail + (apart * gap(words, body)) / stage.height);
    }
    return found && { spot: found, cost: least };
  };

  const anywhere = () =>
    heightsFor(ghostSize.height).flatMap(y =>
      steps(margin, stage.width - margin - ghostSize.width).map(x => ({
        pose: 'talk' as const,
        x,
        y,
      })),
    );
  const ghosts: Floating['ghost'][] =
    targets.length === 0
      ? anywhere()
      : targets
          .flatMap(target => besides(target, art))
          .filter(({ pose }) => !only || pose === only);

  const byHiding = ghosts
    .filter(ghost => within(ghost, ghostSize))
    .map(ghost => ({
      ghost,
      hides: costOf({
        ...ghost,
        ...ghostSize,
        // Meant to reach over the edge there: that is pointing, not hiding
        ...(ghost.pose === 'up' && { y: ghost.y + OVER * art }),
        ...((ghost.pose === 'up' || ghost.pose === 'down') && {
          height: ghostSize.height - OVER * art,
        }),
      }),
    }))
    .toSorted((a, b) => a.hides - b.hides);

  let best: (Floating & { cost: number }) | null = null;
  for (const { ghost, hides } of byHiding) {
    if (best && hides >= best.cost) break;
    const words = bubbleFor(ghost, (best?.cost ?? Infinity) - hides);
    if (words) best = { ghost, bubble: words.spot, cost: hides + words.cost };
  }
  return best && { ghost: best.ghost, bubble: best.bubble };
};
