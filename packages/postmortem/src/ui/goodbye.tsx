'use client';

import { SpeechBubble, usePixels, useReducedMotion } from '@sebald/blip-ui';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import { artFor } from '../assets/art';
import { GHOST } from '../assets/manifest';
import { FLOATS } from './floats';
import { artPx, artUnit, px, spriteBackground, useGhostPixel } from './sprite';
import { SHORT_ROWS } from './stage';
import { cn } from './styles.utils';

/** First how it went, with the photo landing, then the ghost */
const COMES_MS = 1000;

/** The result's window at its widest, in stage pixels */
export const RESULT_WIDTH = 304;

/**
 * The tail from the bubble's lower edge, in stage pixels: at the ghost's
 * face, which is lower than the bubble beside a wide window
 */
const TAIL = { head: 10, middle: 34 } as const;

/** Between the window and the ghost beside or under it, in stage pixels */
const APART = 2;

/**
 * Day One's ghost with its last words, floating at the result's window: at
 * its upper corner beside a wide one, under a phone's, or over the title
 * where a phone has no room there. Nothing to press: a press goes through
 * it, and the focus stays where it is
 */
export const Goodbye = ({ says, size }: { says: string; size: number }) => {
  const { tall, rows, columns, scale } = usePixels();
  const art = useGhostPixel(size);
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const [due, setDue] = useState(false);
  const [hasRoom, setHasRoom] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setDue(true), COMES_MS);
    return () => clearTimeout(timer);
  }, []);
  const isHere = due || reduced;
  useLayoutEffect(() => {
    const own = ref.current;
    const card = own?.closest('[data-slot=window]');
    const bar = own
      ?.closest('[data-stage]')
      ?.querySelector('[data-slot=controls]');
    if (!own || !card || !bar || !tall) return;
    const under = card.getBoundingClientRect().bottom + APART * 2 * scale;
    setHasRoom(under + own.offsetHeight <= bar.getBoundingClientRect().top);
  }, [isHere, tall, rows, columns, scale]);
  const sprite = artFor('ghost/talk');
  const beside = Math.max(0, (columns - RESULT_WIDTH) / 2 - APART);
  return (
    <section
      ref={ref}
      aria-label="Ghost"
      // There before its words, or they would not be read
      aria-live="polite"
      className={cn(
        'pointer-events-none absolute right-0 z-30 flex w-full items-end justify-end gap-[calc(var(--px)*6)]',
        // On a phone a little wider than the window, for one line less
        'tall:-right-6 tall:w-[calc(100%+2.9375rem)] tall:gap-[calc(var(--px)*5)]',
        tall && hasRoom
          ? 'top-full mt-[calc(var(--px)*4)] items-center'
          : 'bottom-full tall:-mb-2.5',
      )}
      style={{
        ...artUnit(art),
        ...(!tall && {
          right: `calc(-1 * min(${px(beside)}, ${artPx(GHOST.width)} + ${px(APART)}))`,
        }),
      }}
    >
      {isHere && (
        <>
          <SpeechBubble
            side="right"
            offset={tall ? TAIL.middle : TAIL.head}
            className={cn(
              'mb-[calc(var(--px)*2)] w-fit max-w-[calc(var(--px)*82)] not-tall:text-pretty tall:mb-0 tall:max-w-none tall:flex-1',
              'animate-goodbye-words motion-reduce:animate-none',
              !(tall && rows < SHORT_ROWS) &&
                'text-[length:min(0.95em,var(--bui-reading))] leading-snug',
            )}
          >
            {says}
          </SpeechBubble>
          {sprite && (
            <span
              aria-hidden
              data-slot="ghost"
              className="block shrink-0 animate-ghost-comes not-tall:-mb-[calc(var(--px)*10)] motion-reduce:animate-none"
              style={{
                width: artPx(GHOST.width),
                height: artPx(GHOST.height),
              }}
            >
              <span
                className={cn('block size-full', FLOATS)}
                style={spriteBackground(sprite, GHOST.width)}
              />
            </span>
          )}
        </>
      )}
    </section>
  );
};
