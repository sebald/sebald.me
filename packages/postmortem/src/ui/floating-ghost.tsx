'use client';

import { SpeechBubble, usePixels } from '@sebald/blip-ui';
import {
  type CSSProperties,
  type ReactNode,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import { artFor } from '../assets/art';
import { GHOST } from '../assets/manifest';
import type { Position } from '../lib/board';
import type { CastId } from '../lib/incident';
import { type Floating, type Obstacle, floatSpot } from './float-spot';
import type { Box } from './room-signs';
import { artPx, artUnit, spriteBackground, useGhostPixel } from './sprite';
import { cn } from './styles.utils';

/** What the ghost can point at says so in `data-point` */
export const pointAt = {
  cell: ([row, column]: Position) => `cell ${row} ${column}`,
  clue: (index: number) => `clue ${index}`,
  cast: (member: CastId) => `cast ${member}`,
  button: (name: 'hint' | 'undo' | 'x') => `button ${name}`,
};

/** For each pixel hidden: what the player needs now is worth more than all the rest together */
const NEEDED = 50;
const REST = [
  ['[aria-label=Statements] > li', 25],
  ['[aria-label=Cast]', 6],
  ['[aria-label=Actions]', 8],
  ['[data-taken]', 8],
  ['h2, [data-goal]', 4],
] as const;
/** Beside a wide board there is room, so its walls count too: a statement may be about their windows */
const PLAN = { tall: '[role=grid]', wide: '[data-plan]' };
const PLAN_WEIGHT = 5;
/** The dark part of the board under a hint, which nobody needs to see */
const DARK_WEIGHT = 1;
/** A cell the hint needs: covered only where there is no other place at all */
const HINT_NEEDED = 500;
/** Beside the ghost even over much of the dark board or the faces */
const HINT_NO_TAIL = 5;
/** How far the figures on a cell reach over it, of its height */
const HEAD = 0.5;

/** A statement as far as its words go: its row is as wide as the list, and the room behind them is free */
const wordsOf = (line: Element): DOMRect => {
  const { left, top, height } = line.getBoundingClientRect();
  const range = document.createRange();
  const texts = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
  let right = left;
  while (texts.nextNode()) {
    range.selectNodeContents(texts.currentNode);
    right = Math.max(right, range.getBoundingClientRect().right);
  }
  return new DOMRect(left, top, right - left, height);
};

interface FloatingGhostProps {
  /** Everything it may float over, and is placed in */
  stage: RefObject<HTMLElement | null>;
  /** The board's cells a side: the ghost is drawn at the board's size where that is not too large */
  size: number;
  /** `data-point` of what it could point at, or none: it only talks */
  targets: readonly string[];
  /** `data-point` of what the player needs to see besides the targets */
  needed: readonly string[];
  /** Its words: new ones are brought into sight */
  says: string;
  children: ReactNode;
  /** The buttons in its bubble */
  controls: ReactNode;
  label: string;
  /**
   * With a hint: the board is dark but for the cells it needs, so the bubble
   * stays with the ghost and may lie over the rest
   */
  overBoard?: boolean;
}

const samePlace = (a: Floating | null, b: Floating | null) =>
  JSON.stringify(a) === JSON.stringify(b);

/**
 * The whole ghost and its bubble over the screen, pointing at something:
 * it pushes nothing aside, and where it isn't a press goes through. It
 * moves with what it says, not with what the player does meanwhile
 */
export const FloatingGhost = ({
  stage,
  size,
  targets,
  needed,
  says,
  children,
  controls,
  label,
  overBoard = false,
}: FloatingGhostProps) => {
  const { tall, scale, scrolls } = usePixels();
  const art = useGhostPixel(size);
  const box = useRef<HTMLDivElement>(null);
  const figure = useRef<HTMLSpanElement>(null);
  const [at, setAt] = useState<Floating | null>(null);
  const points = targets.join('|');
  const needs = needed.join('|');
  useLayoutEffect(() => {
    const root = stage.current;
    const bubble = box.current;
    if (!root || !bubble) return;
    const place = () => {
      const from = root.getBoundingClientRect();
      const boxOf = (element: Element): Box => {
        const { left, top, width, height } = element.closest(
          '[aria-label=Statements] > li',
        )
          ? wordsOf(element)
          : element.getBoundingClientRect();
        return { x: left - from.left, y: top - from.top, width, height };
      };
      const find = (names: string) =>
        names
          .split('|')
          .filter(Boolean)
          .flatMap(name => [
            ...root.querySelectorAll(`[data-point="${CSS.escape(name)}"]`),
          ])
          .map(boxOf);
      const pointed = find(points);
      const obstacles: Obstacle[] = [
        ...[...pointed, ...find(needs)].map(box => ({
          box,
          weight: overBoard ? HINT_NEEDED : NEEDED,
        })),
        ...(overBoard
          ? find(needs).map(box => ({
              box: {
                ...box,
                y: box.y - box.height * HEAD,
                height: box.height * HEAD,
              },
              weight: HINT_NEEDED / 5,
            }))
          : []),
        ...[
          ...REST.filter(([name]) => !(overBoard && name === '[data-taken]')),
          [
            tall ? PLAN.tall : PLAN.wide,
            overBoard ? DARK_WEIGHT : PLAN_WEIGHT,
          ] as const,
        ].flatMap(([selector, weight]) =>
          [...root.querySelectorAll(selector)].map(element => ({
            box: boxOf(element),
            weight,
          })),
        ),
      ];
      const next = floatSpot({
        stage: { width: from.width, height: from.height },
        targets: pointed,
        obstacles,
        bubble: { width: bubble.offsetWidth, height: bubble.offsetHeight },
        art: parseFloat(art),
        px: scale,
        ...(overBoard && { noTail: HINT_NO_TAIL }),
      });
      setAt(last => (samePlace(last, next) ? last : next));
    };
    place();
    const watch = new ResizeObserver(place);
    watch.observe(root);
    watch.observe(bubble);
    return () => watch.disconnect();
  }, [stage, points, needs, art, scale, tall, overBoard]);

  // Below the window's edge where the stage is higher than the window (a page
  // zoomed to 200%), and on a phone until the first tap centres the stage
  useEffect(() => {
    const bubble = box.current;
    if (!at || !bubble || !figure.current) return;
    const inSight = [bubble, figure.current].every(element => {
      const { top, bottom } = element.getBoundingClientRect();
      return top >= 0 && bottom <= window.innerHeight;
    });
    if (inSight) return;
    if (scrolls) bubble.scrollIntoView({ block: 'nearest' });
    else stage.current?.scrollIntoView({ block: 'center' });
  }, [stage, at, says, scrolls]);

  const sprite = at && artFor(`ghost/${at.ghost.pose}`);
  const side = at?.bubble.side ?? null;
  return (
    <>
      {at && sprite && (
        <span
          ref={figure}
          aria-hidden
          data-slot="ghost"
          className="pointer-events-none absolute top-0 left-0 z-30 transition-[translate] duration-375 ease-[steps(3)] motion-reduce:transition-none"
          style={{
            ...artUnit(art),
            translate: `${at.ghost.x}px ${at.ghost.y}px`,
            width: artPx(GHOST.width),
            height: artPx(GHOST.height),
            ...spriteBackground(sprite, GHOST.width),
          }}
        />
      )}
      <section
        ref={box}
        data-ghost
        aria-label={label}
        className={cn(
          'absolute z-30 w-max max-w-[calc(var(--px)*150)] tall:max-w-[calc(var(--px)*230)]',
          // Room for the longest label and "Got it" side by side
          overBoard && 'tall:max-w-[calc(var(--px)*270)]',
          !at && 'invisible',
        )}
        style={{ left: at?.bubble.x ?? 0, top: at?.bubble.y ?? 0 }}
      >
        <SpeechBubble
          side={side ?? 'top'}
          align="start"
          offset={side === null ? -20 : (at?.bubble.tail ?? 0) / scale - 2}
          // The kit always draws a tail: beside the ghost it lies outside the box
          className={side === null ? '[clip-path:inset(0)]' : undefined}
          // The cursor on the buttons' left stands on paper, where yellow is lost
          style={{ '--bui-primary': 'var(--bui-ink)' } as CSSProperties}
        >
          <span className="block">{children}</span>
          <span
            className={cn(
              'mt-related flex flex-wrap gap-section',
              overBoard && 'tall:gap-regular',
            )}
          >
            {controls}
          </span>
        </SpeechBubble>
      </section>
    </>
  );
};

/** The ghost put away: small, in the corner, a press brings its bubble back */
export const RestingGhost = ({
  size,
  onCall,
}: {
  size: number;
  onCall: () => void;
}) => {
  const art = useGhostPixel(size);
  const sprite = artFor('ghost/hover-1');
  return (
    <button
      type="button"
      data-ghost
      aria-label="Ghost, say it again"
      aria-keyshortcuts="G"
      onClick={onCall}
      className="absolute top-0 right-0 z-30 flex min-h-11 min-w-11 cursor-pointer items-center justify-center outline-none focus-visible:bui-focus-line"
    >
      <span
        aria-hidden
        className="block"
        style={{
          ...artUnit(art),
          width: artPx(GHOST.width / 2),
          height: artPx(GHOST.height / 2),
          ...(sprite && spriteBackground(sprite, GHOST.width / 2)),
        }}
      />
    </button>
  );
};
