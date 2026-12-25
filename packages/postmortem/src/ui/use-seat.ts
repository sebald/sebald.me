import { type RefObject, useLayoutEffect, useState } from 'react';

import type { Spot } from './ghost-spot';

/**
 * Where `seat` is, from the building's corner in pixels of its art (`art`
 * CSS pixels each): the ghost flies from there into the building, so its
 * place is one of the building's. Null while there is no seat
 */
export const useSeat = (
  stage: RefObject<HTMLElement | null>,
  seat: RefObject<HTMLElement | null>,
  art: string,
  isTaken: boolean,
): Spot | null => {
  const [spot, setSpot] = useState<Spot | null>(null);
  useLayoutEffect(() => {
    const root = stage.current;
    const plan = root?.querySelector('[data-plan]');
    const cast = root?.querySelector('[aria-label=Cast]');
    const room = seat.current;
    if (!isTaken || !root || !plan || !room) return;
    const measure = () => {
      const from = plan.getBoundingClientRect();
      const { left, top } = room.getBoundingClientRect();
      const unit = parseFloat(art);
      // On a whole device pixel, or its art is drawn soft
      const snapped = (length: number) =>
        Math.round(length * devicePixelRatio) / devicePixelRatio / unit;
      const x = snapped(left - from.left);
      const y = snapped(top - from.top);
      setSpot(now => (now?.x === x && now.y === y ? now : { x, y }));
    };
    const watch = new ResizeObserver(measure);
    // The words may be longer than the last, or the faces above them higher
    for (const part of [root, plan, cast, room.parentElement])
      if (part) watch.observe(part);
    measure();
    return () => {
      watch.disconnect();
      setSpot(null);
    };
  }, [stage, seat, art, isTaken]);
  return spot;
};
