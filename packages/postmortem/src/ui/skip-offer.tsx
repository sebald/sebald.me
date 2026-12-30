'use client';

import {
  PickerItem,
  SpeechBubble,
  useAnnounce,
  useInputKind,
  usePixels,
} from '@sebald/blip-ui';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';

import { GHOST } from '../assets/manifest';
import { FLOATS } from './floats';
import { ENTERS } from './ghost-dissolve';
import { GhostPicture, preloadGhost, useLevel } from './ghost-picture';
import { SECOND_TAP_MS, swallowSecondTap } from './second-tap';
import { artPx, artUnit, useGhostPixel } from './sprite';
import { SHORT_ROWS } from './stage';
import { cn } from './styles.utils';

const ASKS = 'On Day One I show you how to play. Want to skip it?';
/** In one line with its answer */
const ASKS_SHORT = 'Know the game?';

/** First the ticket, then the ghost */
const COMES_MS = 500;

/** The tail from the bubble's upper edge, in stage pixels: at the ghost's mouth */
const TAIL = { wide: 13, tall: 34 } as const;

/** The menu's row on the bubble's paper: ink, underlined as the ghost's other answers */
const ON_PAPER = [
  '[--bui-primary:var(--bui-paper-foreground)]',
  '[--bui-text-bright:var(--bui-paper-foreground)]',
  '[--bui-text-selected:var(--bui-paper-foreground)]',
];

/** The best first: with the ghost, in one line without it, and that line in the menu, which scrolls */
const FITS = ['ghost', 'line', 'row'] as const;

/** Between the offer and the bar of controls at least, in stage pixels */
const APART = 2;

/**
 * The ghost in Day One's briefing, asking whether to skip it. A line of the
 * briefing's menu, its last, so the arrows reach it and there is one cursor.
 * It stands off the menu, in the window's free corner or under a phone's
 * window, and takes no room there: nothing moves as it comes. Only on a phone
 * too low for a line under the window is it in the menu itself
 */
export const SkipOffer = ({
  size,
  onSkip,
}: {
  /** Cells a side of the incident's board, whose ghost it is */
  size: number;
  onSkip: () => void;
}) => {
  const id = useId();
  const { tall, rows, scale } = usePixels();
  const announce = useAnnounce();
  const touch = useInputKind() === 'touch';
  const level = useLevel(ENTERS, COMES_MS);
  const art = useGhostPixel(size);
  const shownAt = useRef(Infinity);
  const offer = useRef<HTMLLIElement>(null);
  const [isBeside, setIsBeside] = useState(true);
  // Measured, as no CSS tells a line of the menu how much is free under the
  // window it is in. Tried on the element itself: a render for each would
  // start its way in again
  useLayoutEffect(() => {
    const own = offer.current;
    const page = own?.closest('[data-slot=screen]');
    const card = own?.closest('[data-slot=window]');
    const bar = own
      ?.closest('[data-stage]')
      ?.querySelector('[data-slot=controls]');
    if (!own || !page || !card || !bar) return;
    const fitIn = () => {
      for (const fit of tall ? FITS : FITS.slice(0, 1)) {
        own.dataset.fit = fit;
        const { bottom } = own.getBoundingClientRect();
        if (bottom + APART * scale <= bar.getBoundingClientRect().top) break;
      }
      setIsBeside(own.dataset.fit === 'ghost');
    };
    fitIn();
    // The page glides to a new height, and the bar with it
    const watch = new ResizeObserver(fitIn);
    watch.observe(page);
    watch.observe(card);
    return () => watch.disconnect();
  }, [tall, scale]);
  useEffect(() => {
    shownAt.current = performance.now();
    preloadGhost(['talk']);
    announce(offer.current?.dataset.fit === 'ghost' ? ASKS : ASKS_SHORT);
  }, [announce]);
  return (
    <li
      ref={offer}
      className={cn(
        'group/offer flex items-center',
        'not-tall:absolute not-tall:right-section not-tall:bottom-[calc(var(--px)*16)] not-tall:w-[calc(var(--px)*132)]',
        'tall:not-data-[fit=row]:absolute tall:not-data-[fit=row]:top-full tall:not-data-[fit=row]:mt-related',
        // The ghost's art has room on its sides: the figure starts where the window does
        'tall:data-[fit=ghost]:-right-1 tall:data-[fit=ghost]:-left-3 tall:data-[fit=line]:-inset-x-1',
        tall && rows >= SHORT_ROWS && 'data-[fit=ghost]:mt-section!',
      )}
      style={artUnit(art)}
    >
      <span
        aria-hidden
        data-slot="ghost"
        className="hidden shrink-0 group-data-[fit=ghost]/offer:block"
        style={{ width: artPx(GHOST.width), height: artPx(GHOST.height) }}
      >
        <span className={cn('block size-full', FLOATS)}>
          <GhostPicture pose="talk" level={level} />
        </span>
      </span>
      <SpeechBubble
        side="left"
        align="start"
        // Off the bubble, as in `Tailless`, with nobody beside it to point at
        offset={isBeside ? TAIL[tall ? 'tall' : 'wide'] : -20}
        className={cn(
          'min-w-0 tall:pb-0',
          'group-not-data-[fit=ghost]/offer:w-full group-not-data-[fit=ghost]/offer:py-0 group-not-data-[fit=ghost]/offer:[clip-path:inset(0)]',
          'animate-ghost-says motion-reduce:animate-none',
        )}
        style={{ animationDelay: `${COMES_MS}ms` }}
      >
        <div className="group-not-data-[fit=ghost]/offer:-mr-control group-not-data-[fit=ghost]/offer:flex group-not-data-[fit=ghost]/offer:items-center group-not-data-[fit=ghost]/offer:justify-between">
          <span id={id}>
            <span className="hidden group-data-[fit=ghost]/offer:inline">
              {ASKS}
            </span>
            <span className="group-data-[fit=ghost]/offer:hidden">
              {ASKS_SHORT}
            </span>
          </span>
          <ul
            aria-labelledby={id}
            className={cn(
              'm-0 list-none p-0',
              // The row's room for a cursor, which a finger never shows
              touch && '-ml-cursor-column',
              ON_PAPER,
            )}
          >
            <PickerItem
              id="skip"
              onSelect={() => {
                // The second tap on the title's Start, which was where this is now
                if (performance.now() - shownAt.current <= SECOND_TAP_MS)
                  return;
                swallowSecondTap();
                onSkip();
              }}
            >
              <span className="underline decoration-dotted decoration-[length:max(1px,var(--px)/2)] underline-offset-[0.3em]">
                Skip Day One
              </span>
            </PickerItem>
          </ul>
        </div>
      </SpeechBubble>
    </li>
  );
};
