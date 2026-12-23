'use client';

import { type RefObject, useEffect, useLayoutEffect } from 'react';

import { airFor } from './air';

/** The share of the extra spacing the wide column shows (`airFor`), for a calc */
const AIR = '--air';

/** The statements' room (`StatementLines`), and what in it needs height */
export const STATEMENTS_ROOM = 'data-statements-room';

/** The height the statements leave free in their room, negative where some are cut */
export const freeIn = (room: Element) => {
  const lines = room.querySelector('ul')!;
  const above = lines.previousElementSibling;
  const need =
    lines.scrollHeight + (above?.getBoundingClientRect().height ?? 0);
  return room.getBoundingClientRect().height - need;
};

/** Lets go of a pixel, or rounding could cut the last statement */
const ROUNDING = 1;

const fit = (column: HTMLElement) => {
  const room = column.querySelector(`[${STATEMENTS_ROOM}]`);
  if (!room) return;
  const freeAt = (air: number) => {
    column.style.setProperty(AIR, String(air));
    return freeIn(room) - ROUNDING;
  };
  const roomy = freeAt(1);
  if (roomy < 0) freeAt(airFor({ spare: freeAt(0), lacking: -roomy }));
};

/**
 * Sets `--air` on `column`: its spacing shrinks before a statement is cut.
 * Measured, since it hangs on how the statements wrap and on what the ghost
 * says above them. While the question stands in their place the spacing
 * stays, so nothing moves
 */
export const useAir = (
  column: RefObject<HTMLElement | null>,
  wide: boolean,
) => {
  useLayoutEffect(() => {
    if (wide && column.current) fit(column.current);
  });
  useEffect(() => {
    const element = column.current;
    if (!wide || !element) return;
    // A window resized, or the font come in, without a render here
    const watch = new ResizeObserver(() => fit(element));
    watch.observe(element);
    void document.fonts?.ready.then(() => fit(element));
    return () => watch.disconnect();
  }, [column, wide]);
};
