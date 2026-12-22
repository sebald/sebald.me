import { GHOST, GHOST_TIP, type GhostPose } from '../assets/manifest';
import type { Position } from '../lib/board';
import { area, type Box, personBoxes } from './room-signs';
import { buildingSize } from './walls';

/** The ghost's top left corner, in stage pixels from the building's */
export interface Spot {
  x: number;
  y: number;
}

/** Beside someone, pointing at them */
export interface Beside extends Spot {
  pose: keyof typeof GHOST_TIP & GhostPose;
}

const STEP = 2;

/** How far under their hair a person is pointed at from the side */
const CHEST = 15;

const boxAt = ({ x, y }: Spot): Box => ({ x, y, ...GHOST });

const covered = (box: Box, people: readonly Position[]) =>
  people.reduce((sum, at) => sum + area(box, personBoxes(at).figure), 0);

/** How much of the ghost hangs over the building's edge */
const outside = (box: Box, size: number) =>
  box.width * box.height - area(box, { x: 0, y: 0, ...buildingSize(size) });

/**
 * Where the ghost waits: near the middle of the back wall, moved to where
 * it covers as little of the people as it can. From where everyone stands
 * and nothing else, so it can hint at nobody
 */
export const restingSpot = (
  size: number,
  people: readonly Position[],
): Spot => {
  const { width, height } = buildingSize(size);
  const middle = (width - GHOST.width) / 2;
  let best: Spot & { cost: number } = { x: middle, y: 0, cost: Infinity };
  for (let y = 0; y <= height - GHOST.height; y += STEP)
    for (let x = 0; x <= width - GHOST.width; x += STEP) {
      const cost =
        covered(boxAt({ x, y }), people) * 100 + Math.hypot(x - middle, y);
      if (cost < best.cost) best = { x, y, cost };
    }
  return { x: best.x, y: best.y };
};

/** An object is this much lower than a figure's box */
const OBJECT_TOP = 8;

/**
 * Where the ghost goes from `from` so that it doesn't hide the target as
 * that answers, nor the culprit: nowhere, when it hides nothing of it
 */
export const spotOff = (
  size: number,
  from: Spot,
  target: { at: Position; isObject: boolean },
  culprit: Position,
): Spot => {
  const { figure } = personBoxes(target.at);
  const top = target.isObject ? OBJECT_TOP : 0;
  const box: Box = {
    ...figure,
    y: figure.y + top,
    height: figure.height - top,
  };
  const { x, y } = from;
  if (area(boxAt(from), box) === 0) return { x, y };
  const { width, height } = buildingSize(size);
  let best: Spot & { cost: number } = { x, y, cost: Infinity };
  for (let y = 0; y <= height - GHOST.height; y += STEP)
    for (let x = 0; x <= width - GHOST.width; x += STEP) {
      const cost =
        area(boxAt({ x, y }), box) * 20 +
        covered(boxAt({ x, y }), [culprit]) * 8 +
        Math.hypot(x - from.x, y - from.y);
      if (cost < best.cost) best = { x, y, cost };
    }
  return { x: best.x, y: best.y };
};

/**
 * Beside the person in `at`, its fingertip just short of them, on the side
 * where it covers least of everyone else and stays over the building
 */
export const spotBeside = (
  size: number,
  at: Position,
  people: readonly Position[],
): Beside => {
  const { figure } = personBoxes(at);
  const middle = figure.x + figure.width / 2;
  const spots: Beside[] = [
    {
      pose: 'left',
      x: figure.x + figure.width + 1 - GHOST_TIP.left.x,
      y: figure.y + CHEST - GHOST_TIP.left.y,
    },
    {
      pose: 'right',
      x: figure.x - 1 - GHOST_TIP.right.x,
      y: figure.y + CHEST - GHOST_TIP.right.y,
    },
    {
      pose: 'down',
      x: middle - GHOST_TIP.down.x,
      y: figure.y - 4 - GHOST_TIP.down.y,
    },
    {
      pose: 'up',
      x: middle - GHOST_TIP.up.x,
      y: figure.y + figure.height + 4 - GHOST_TIP.up.y,
    },
  ];
  const others = people.filter(
    ([row, column]) => row !== at[0] || column !== at[1],
  );
  const cost = (spot: Beside) =>
    covered(boxAt(spot), others) + outside(boxAt(spot), size) * 2;
  return spots.reduce((best, spot) => (cost(spot) < cost(best) ? spot : best));
};
