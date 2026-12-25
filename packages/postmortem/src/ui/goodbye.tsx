'use client';

import { usePixels, useReducedMotion } from '@sebald/blip-ui';
import { useEffect, useState } from 'react';

import { artFor } from '../assets/art';
import { GHOST } from '../assets/manifest';
import { Tailless } from './ghost';
import { artPx, artUnit, px, spriteBackground, useGhostPixel } from './sprite';
import { SHORT_ROWS } from './stage';
import { cn } from './styles.utils';

/** After the card and its photo are there: first how it went, then the ghost */
const COMES_MS = 1000;

/** The result's window at its widest, in stage pixels */
const WINDOW = 304;

/**
 * Day One's ghost with its last words, floating at the result's window and
 * not in it. Nothing to press: a press goes through it, and the focus stays
 * where it is. The region is there before its words, or they would not be read
 */
export const Goodbye = ({ says, size }: { says: string; size: number }) => {
  const { tall, rows, columns, scale } = usePixels();
  const art = useGhostPixel(size);
  const reduced = useReducedMotion();
  const [due, setDue] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setDue(true), COMES_MS);
    return () => clearTimeout(timer);
  }, []);
  const isHere = due || reduced;
  const sprite = artFor('ghost/talk');
  const under =
    tall && columns * scale >= 340 && (globalThis as any).__bye === 'b';
  const out = tall
    ? undefined
    : `calc(-1 * min(${px((columns - WINDOW) / 2 - 2)}, ${artPx(GHOST.width)} + ${px(2)}))`;
  return (
    <section
      aria-label="Ghost"
      aria-live="polite"
      className={cn(
        'pointer-events-none absolute right-0 z-30 flex w-full items-end justify-end gap-[calc(var(--px)*3)] tall:-right-4.5 tall:w-[calc(100%+2.25rem)] tall:gap-0.5',
        under
          ? 'top-full mt-[calc(var(--px)*4)] items-center'
          : 'bottom-full tall:-mb-2.5',
      )}
      style={{ ...artUnit(art), right: out }}
    >
      {isHere && (
        <>
          <Tailless
            className={cn(
              'w-fit mb-[calc(var(--px)*2)] max-w-[calc(var(--px)*82)] animate-goodbye-words motion-reduce:animate-none tall:mb-0 tall:max-w-none tall:flex-1',
              !(tall && rows < SHORT_ROWS) && 'text-[0.95em] leading-snug',
            )}
          >
            {says}
          </Tailless>
          {sprite && (
            <span
              aria-hidden
              data-slot="ghost"
              className="block shrink-0 animate-goodbye-comes motion-reduce:animate-none"
              style={{
                ...artUnit(art),
                width: artPx(GHOST.width),
                height: artPx(GHOST.height),
                marginBottom: tall ? undefined : px(-10),
              }}
            >
              <span
                className="block size-full animate-ghost-floats motion-reduce:animate-none"
                style={spriteBackground(sprite, GHOST.width)}
              />
            </span>
          )}
        </>
      )}
    </section>
  );
};
