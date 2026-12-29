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
  /** Tries the ghost also just so high that the bubble under it ends right over something, and a bubble that touches what is over or under it */
  snug?: boolean;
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
/** The ghost's mouth, of its height */
export const MOUTH = 0.35;
/** The tail's middle from the upper and lower corner beside the ghost: two lines are no higher */
const SIDE_CORNER = 7;
/** Another width only saves what matters, not a bit of the floor or of someone else */
const NEXT_WIDTH = 5;
/** Words cut off by the stage's edge are worse than anything they could hide */
const OFF_STAGE = 100_000;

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

/** Every place for a bubble over or under the ghost, its tail on it. Some may reach over the stage's edge */
const tailed = (
  ghost: Box,
  bubble: Size,
  stage: Size,
  px: number,
): (Carrying & { side: 'top' | 'bottom' })[] => {
  const middle = ghost.x + ghost.width / 2;
  const reach = REACH * px;
  const margin = MARGIN * px;
  return steps(
    Math.max(margin, middle - bubble.width + CORNER * px),
    Math.min(stage.width - margin - bubble.width, middle - CORNER * px),
  ).flatMap(x => [
    {
      x,
      y: ghost.y - reach - bubble.height,
      side: 'bottom' as const,
      tail: middle - x,
    },
    {
      x,
      y: ghost.y + ghost.height + reach,
      side: 'top' as const,
      tail: middle - x,
    },
  ]);
};

/** Every place for a bubble to the left and right of the ghost, its tail at the ghost's mouth */
const beside = (
  ghost: Box,
  bubble: Size,
  stage: Size,
  px: number,
): Carrying[] => {
  const mouth = ghost.y + ghost.height * MOUTH;
  const reach = REACH * px;
  const margin = MARGIN * px;
  const corner = SIDE_CORNER * px;
  return steps(
    Math.max(margin, mouth - bubble.height + corner),
    Math.min(stage.height - margin - bubble.height, mouth - corner),
  ).flatMap(y => [
    {
      x: ghost.x - reach - bubble.width,
      y,
      side: 'right' as const,
      tail: mouth - y,
    },
    {
      x: ghost.x + ghost.width + reach,
      y,
      side: 'left' as const,
      tail: mouth - y,
    },
  ]);
};

/** A bubble with its tail on any side of it, `tail` from the upper edge on the left and right */
export interface Carrying extends Spot {
  side: 'top' | 'bottom' | 'left' | 'right';
  tail: number;
}

interface Carried {
  stage: Size;
  /** Everywhere the ghost goes while it says this */
  ghosts: readonly Box[];
  obstacles: readonly Obstacle[];
  /** The same words at each width they may have, the best first */
  bubbles: readonly Size[];
  px: number;
}

/**
 * Where a bubble that goes along with the ghost hangs on it, from the
 * ghost's corner: one place for its whole way, where it hides least. `of`
 * is which of the bubbles
 */
export const carriedSpot = ({
  stage,
  ghosts,
  obstacles,
  bubbles,
  px,
}: Carried): (Carrying & { of: number }) | null => {
  let best: (Carrying & { of: number }) | null = null;
  let least = Infinity;
  for (const [of, bubble] of bubbles.entries()) {
    const whole = bubble.width * bubble.height;
    const spots = ghosts.flatMap(ghost =>
      [
        ...tailed(ghost, bubble, stage, px),
        ...beside(ghost, bubble, stage, px),
      ].map(at => ({ ...at, of, x: at.x - ghost.x, y: at.y - ghost.y })),
    );
    for (const spot of spots) {
      const cost = ghosts.reduce(
        (sum, ghost) => {
          const box = { x: ghost.x + spot.x, y: ghost.y + spot.y, ...bubble };
          const cut = whole - area(box, { x: 0, y: 0, ...stage });
          return sum + cover(box, obstacles) + cut * OFF_STAGE;
        },
        of * whole * NEXT_WIDTH,
      );
      if (cost < least) [best, least] = [spot, cost];
    }
  }
  return best;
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
  snug = false,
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
      ...(snug ? [box.y - height, box.y + box.height] : []),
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
    for (const spot of tailed({ ...ghost, ...ghostSize }, bubble, stage, px))
      if (within(spot, bubble)) offer(spot, costOf({ ...spot, ...bubble }));
    const body = { ...ghost, ...ghostSize };
    for (const { spot, hides } of loose) {
      if (hides + noTail >= least) break;
      const words = { ...spot, ...bubble };
      if (area(words, body) > 0) continue;
      offer(spot, hides + noTail + (apart * gap(words, body)) / stage.height);
    }
    return found && { spot: found, cost: least };
  };

  const carried = REACH * px + bubble.height + margin;
  const anywhere = () =>
    [
      ...heightsFor(ghostSize.height),
      ...(snug
        ? obstacles.map(({ box }) => box.y - carried - ghostSize.height)
        : []),
    ].flatMap(y =>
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
