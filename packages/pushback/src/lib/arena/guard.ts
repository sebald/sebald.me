import { TICKS } from './cast';

/** One breath: how many rows the body is down, and for how many ticks */
export const BREATH = [
  [0, 30],
  [1, 8],
  [2, 28],
  [1, 8],
] as const;

const ROUND = BREATH.reduce((sum, [, ticks]) => sum + ticks, 0);

const BLINK = { every: 210, ticks: 7 } as const;

/** Somebody standing in their guard `ms` after they took it, outside a duel */
export const guardAt = (ms: number): { sink: number; blink: boolean } => {
  const tick = Math.floor((ms * TICKS) / 1000);
  let left = tick % ROUND;
  const [sink] = BREATH.find(([, ticks]) => (left -= ticks) < 0)!;
  return { sink, blink: tick % BLINK.every >= BLINK.every - BLINK.ticks };
};
