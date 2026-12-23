import type { Fighter } from './arena';

/**
 * Whoever sits in a chair leaves it behind in the drawings on their feet or
 * on the floor (`h`, `e`): it rolls off a little and, once they get up,
 * follows them home.
 */
export const rollChair = (f: Fighter) => {
  if (!f.actor.seated) return;
  if (!/^[he]/.test(f.drawing)) {
    f.chair = null;
    return;
  }
  f.chair ??= { x: f.x, ticks: 0 };
  const { chair } = f;
  chair.ticks++;
  if (f.drawing === 'h6' || f.drawing === 'h3') {
    const away = f.x - chair.x;
    chair.x += Math.sign(away) * Math.min(4, Math.abs(away));
  } else if (chair.ticks < 20) chair.x -= chair.ticks < 8 ? 3 : 1;
  if (f.drawing.startsWith('e') && !f.y) chair.x = Math.min(chair.x, f.x - 30);
};
