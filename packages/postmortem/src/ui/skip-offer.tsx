'use client';

import {
  PickerItem,
  SpeechBubble,
  useAnnounce,
  useInputKind,
  usePixels,
} from '@sebald/blip-ui';
import { useEffect, useId, useRef } from 'react';

import { GHOST } from '../assets/manifest';
import { FLOATS } from './floats';
import { Tailless } from './ghost';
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

/**
 * The ghost in Day One's briefing, asking whether to skip it. A line of the
 * briefing's menu, its last, so the arrows reach it and there is one cursor.
 * It stands off the menu, in the window's free corner or under a phone's
 * window, and takes no room there: nothing moves as it comes
 */
export const SkipOffer = ({
  size,
  short,
  onSkip,
}: {
  /** Cells a side of the incident's board, whose ghost it is */
  size: number;
  /** A phone with room for one line under the window: the words alone, without the ghost */
  short: boolean;
  onSkip: () => void;
}) => {
  const id = useId();
  const { tall, rows } = usePixels();
  const asks = short ? ASKS_SHORT : ASKS;
  const announce = useAnnounce();
  const touch = useInputKind() === 'touch';
  const level = useLevel(ENTERS, COMES_MS);
  const shownAt = useRef(Infinity);
  useEffect(() => {
    shownAt.current = performance.now();
    preloadGhost(['talk']);
    announce(asks);
  }, [announce, asks]);
  const art = useGhostPixel(size);
  const row = (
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
          if (performance.now() - shownAt.current <= SECOND_TAP_MS) return;
          swallowSecondTap();
          onSkip();
        }}
      >
        <span className="underline decoration-dotted decoration-[length:max(1px,var(--px)/2)] underline-offset-[0.3em]">
          Skip Day One
        </span>
      </PickerItem>
    </ul>
  );
  const comes = {
    className: 'animate-ghost-says motion-reduce:animate-none',
    style: { animationDelay: `${COMES_MS}ms` },
  };
  if (short)
    return (
      <li className="absolute -inset-x-1 top-full mt-related">
        <Tailless className={cn('py-0', comes.className)} style={comes.style}>
          <div className="-mr-control flex items-center justify-between">
            <span id={id}>{asks}</span>
            {row}
          </div>
        </Tailless>
      </li>
    );
  return (
    <li
      className={cn(
        'absolute flex items-center',
        'not-tall:right-section not-tall:bottom-[calc(var(--px)*16)] not-tall:w-[calc(var(--px)*132)]',
        // The ghost's art has room on its sides: the figure starts where the window does
        'tall:-right-1 tall:-left-3 tall:top-full',
        tall && (rows < SHORT_ROWS ? 'mt-related' : 'mt-section'),
      )}
      style={artUnit(art)}
    >
      <span
        aria-hidden
        data-slot="ghost"
        className="block shrink-0"
        style={{ width: artPx(GHOST.width), height: artPx(GHOST.height) }}
      >
        <span className={cn('block size-full', FLOATS)}>
          <GhostPicture pose="talk" level={level} />
        </span>
      </span>
      <SpeechBubble
        side="left"
        align="start"
        offset={TAIL[tall ? 'tall' : 'wide']}
        className={cn('min-w-0 tall:pb-0', comes.className)}
        style={comes.style}
      >
        <span id={id}>{asks}</span>
        {row}
      </SpeechBubble>
    </li>
  );
};
