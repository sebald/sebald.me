'use client';

import { SpeechBubble, usePixels, useReducedMotion } from '@sebald/blip-ui';
import {
  type ReactNode,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import { GHOST } from '../assets/manifest';
import type { Position } from '../lib/board';
import type { CastId } from '../lib/incident';
import { around, type Floating, type Obstacle, floatSpot } from './float-spot';
import { FLOATS } from './floats';
import { Answers, useAnswersEdge } from './ghost';
import { ENTERS, RESTS } from './ghost-dissolve';
import { useGhostExit } from './ghost-exit';
import { EVEN, type Flight, flightTo } from './ghost-flight';
import { GhostPicture, useLevel } from './ghost-picture';
import type { Box } from './room-signs';
import { artPx, artUnit, useGhostPixel } from './sprite';
import { cn } from './styles.utils';
import { RAIL_START, RAIL_WIDTH } from './use-tall-list';

/** What the ghost can point at says so in `data-point` */
export const pointAt = {
  cell: ([row, column]: Position) => `cell ${row} ${column}`,
  clue: (index: number) => `clue ${index}`,
  cast: (member: CastId) => `cast ${member}`,
  /** The whole row of them */
  faces: 'faces',
  button: (name: 'hint' | 'undo' | 'x') => `button ${name}`,
  /** The statements' boxes, on a phone: from the board's edge, over the faces between */
  boxes: 'boxes',
};

/** How far the statements move down, out from under the bubble (`statements.tsx`) */
const LOWERED = '--statements-lowered';

/** For each pixel hidden: what the player needs now is worth more than all the rest together */
const NEEDED = 50;
const REST = [
  ['[aria-label=Statements] > [data-point]', 25],
  ['[aria-label=Cast]', 6],
  ['[aria-label=Actions]', 8],
  ['[data-taken]', 8],
  ['h2, [data-goal], [data-question]', 4],
] as const;
/** Beside a wide board there is room, so its walls count too: a statement may be about their windows */
const PLAN = { tall: '[role=grid]', wide: '[data-plan]' };
const PLAN_WEIGHT = 5;
/** The dark part of the board under a hint, which nobody needs to see */
const DARK_WEIGHT = 1;
/** A cell the words are about: covered only where there is no other place at all */
const CELL_NEEDED = 500;
/** What a hint draws on: a phone's faces and statements are covered before any of it */
const CELL_DRAWN = 2000;
/** The buttons under a bubble that stays with the ghost: Undo is worth more than that */
const ACTIONS = 60;
/** The other lit cells: a whole row or column can be the reason, and a phone may have no room beside it */
const HINT_LIT = 60;
/** The faces, where the board under them may be covered instead */
const FACES = 20;
/** Off the bar a bubble rather lies over statements it is not about than over the faces or the board, which are pressed */
const BOARD_FIRST = 35;
/** Beside the ghost even over much of the board or the faces */
const TOGETHER = 5;
/** Beside the faces, where a tail has no room: near enough to belong to the ghost */
const CLOSE = 20;
/** The Cross out button next to the last face, where the whole ghost would lie on it */
const BESIDE_FACE = ['[data-point="button x"]', 25] as const;
/** How far the figures on a cell reach over it, of its height */
const HEAD = 0.5;

/** How far the words slide in, in stage pixels, and how long they take */
const NUDGE = 8;
const WORDS_MS = 180;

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
  /** It points at all of them together, from outside, and so at none of them */
  asOne?: boolean;
  /** `data-point` of what the player needs to see besides the targets */
  needed: readonly string[];
  /** Rather over all the statements than over a corner of what is needed */
  keepsClear?: boolean;
  /** Its words: new ones are brought into sight */
  says: string;
  children: ReactNode;
  /** The buttons in its bubble */
  controls: ReactNode;
  label: string;
  /**
   * Its words a step larger than the kit's, or on a low phone its buttons
   * nearer to them, so that a longer text covers no more of the board
   */
  fit?: 'large' | 'low';
  /**
   * With a hint: the board is dark but for the cells it needs, so the bubble
   * stays with the ghost and may lie over the rest
   */
  overBoard?: boolean;
  /** The bubble stays with the ghost, over the board if need be */
  together?: boolean;
  /** With a hint: `data-point` of every cell that is not dark */
  lit?: readonly string[];
  /** The statements the words are about: on a phone their list makes room for the bubble */
  reading?: readonly string[];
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
  asOne = false,
  needed,
  keepsClear = false,
  says,
  children,
  controls,
  label,
  fit,
  overBoard = false,
  together = false,
  lit = [],
  reading = [],
}: FloatingGhostProps) => {
  const { tall, scale, scrolls } = usePixels();
  const atFace = !tall && (targets[0]?.startsWith('cast ') ?? false);
  const art = useGhostPixel(size);
  const edge = useAnswersEdge();
  const box = useRef<HTMLDivElement>(null);
  const figure = useRef<HTMLSpanElement>(null);
  const [at, setAt] = useState<Floating | null>(null);
  const [flight, setFlight] = useState<Flight | null>(null);
  const reduced = useReducedMotion();
  const lastAt = useRef<Floating | null>(null);
  /** What it was placed for: it flies for something new to say or show, not as the stage finds its size */
  const lastTold = useRef<string | null>(null);
  /** When the flight under way ends */
  const lands = useRef(0);
  const points = targets.join('|');
  const needs = needed.join('|');
  const bright = lit.join('|');
  const read = reading.join('|');
  useLayoutEffect(() => {
    const root = stage.current;
    const bubble = box.current;
    if (!root || !bubble) return;
    /** Flies from `leaves`, or is there at once without it */
    const place = (leaves: Floating | null) => {
      const from = root.getBoundingClientRect();
      const lowered = parseFloat(root.style.getPropertyValue(LOWERED)) || 0;
      const boxOf = (element: Element): Box => {
        const isLine = element.closest('[aria-label=Statements] > li');
        const { left, top, width, height } = isLine
          ? wordsOf(element)
          : element.getBoundingClientRect();
        const box = {
          x: left - from.left,
          y: top - from.top - (isLine ? lowered : 0),
          width,
          height,
        };
        if (!isLine || !tall) return box;
        // Scrolled out of a phone's list it is under the faces or the bar
        const list = isLine.parentElement!.getBoundingClientRect();
        const y = Math.max(box.y, list.top - from.top);
        const end = Math.min(box.y + height, list.bottom - from.top);
        return { ...box, y, height: Math.max(0, end - y) };
      };
      /** On a low phone a long bubble has room only over the name under a face */
      const faceOf = (element: Element, clear: boolean | 'bar') =>
        (tall &&
          clear &&
          element.matches('[data-point^="cast "]') &&
          element.querySelector('[data-slot=portrait]')) ||
        element;
      const find = (names: string, clear: boolean | 'bar' = keepsClear) =>
        names
          .split('|')
          .filter(Boolean)
          .flatMap(name => [
            ...root.querySelectorAll(`[data-point="${CSS.escape(name)}"]`),
          ])
          .map(element => boxOf(faceOf(element, clear)));
      const column = root
        .querySelector('[aria-label=Statements] > li > button')
        ?.getBoundingClientRect();
      const cast = root.querySelector('[aria-label=Cast]');
      const stays = overBoard || (together && !atFace);
      const figures = overBoard || together;
      /** `clear` as `keepsClear`, or off the buttons in the bar too */
      const spotWith = (clear: boolean | 'bar') => {
        const pointed =
          points === pointAt.boxes
            ? column && cast
              ? [
                  {
                    x: column.left - from.left,
                    y: boxOf(cast).y,
                    width: column.width,
                    height: 0,
                  },
                ]
              : []
            : find(points, clear);
        const wanted = find(needs, clear);
        const obstacles: Obstacle[] = [
          ...pointed.map(box => ({
            box,
            weight: overBoard
              ? CELL_DRAWN
              : atFace || clear === 'bar'
                ? CELL_NEEDED
                : NEEDED,
          })),
          ...wanted.map(box => ({
            box,
            weight: overBoard
              ? CELL_DRAWN
              : figures || clear
                ? CELL_NEEDED
                : NEEDED,
          })),
          ...(tall
            ? []
            : find(read).map(box => ({ box, weight: CELL_NEEDED / 5 }))),
          ...find(bright).map(box => ({ box, weight: HINT_LIT })),
          ...(figures
            ? wanted.map(box => ({
                box: {
                  ...box,
                  y: box.y - box.height * HEAD,
                  height: box.height * HEAD,
                },
                weight: CELL_NEEDED / 5,
              }))
            : []),
          ...[
            ...REST.filter(([name]) => !(overBoard && name === '[data-taken]')),
            ...(figures
              ? ([
                  ['[aria-label=Actions]', ACTIONS],
                  ['[aria-label=Cast]', FACES],
                ] as const)
              : []),
            ...(clear === 'bar'
              ? ([
                  ['[aria-label=Actions]', CELL_NEEDED],
                  ['[aria-label=Cast]', BOARD_FIRST],
                  [PLAN.tall, BOARD_FIRST],
                ] as const)
              : []),
            ...(atFace ? [BESIDE_FACE] : []),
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
        return floatSpot({
          stage: { width: from.width, height: from.height },
          targets: asOne ? around(pointed) : pointed,
          obstacles,
          bubble: { width: bubble.offsetWidth, height: bubble.offsetHeight },
          art: parseFloat(art),
          px: scale,
          // Beside the faces of a wide stage there is only the title to lie on, and no room for a tail
          ...(stays && { noTail: TOGETHER }),
          snug: tall && clear !== false,
          ...(atFace && { apart: CLOSE }),
          ...(points === pointAt.boxes && { only: 'down' as const }),
        });
      };
      let next = spotWith(keepsClear);
      const bar = root.querySelector('[aria-label=Actions]');
      // Undo has to work in every step: on a low phone the names under the
      // faces or the board give way
      if (
        tall &&
        !figures &&
        next &&
        bar &&
        next.bubble.y + bubble.offsetHeight > boxOf(bar).y + 1
      )
        next = spotWith('bar') ?? next;
      if (!samePlace(lastAt.current, next)) {
        const flight =
          leaves && next && !reduced
            ? flightTo(leaves.ghost, next.ghost, scale)
            : null;
        lands.current = performance.now() + (flight?.ms ?? 0);
        lastAt.current = next;
        setFlight(flight);
        setAt(next);
      }
      const foot = next ? next.bubble.y + bubble.offsetHeight : 0;
      const under = tall
        ? find(read)
            .filter(({ y, height }) => next && next.bubble.y < y + height)
            .map(({ y }) => foot + scale - y)
        : [];
      const inset = Math.max(0, ...under);
      root.style.setProperty(LOWERED, `${inset}px`);
      // A bubble can cover the rail even when the highlighted words are clear.
      const list = tall && root.querySelector('[aria-label=Statements]');
      if (list) {
        const { x, y, width } = boxOf(list);
        const overRail =
          next &&
          next.bubble.y <= y &&
          next.bubble.x + bubble.offsetWidth > x + width - RAIL_WIDTH;
        const overlap = overRail ? foot + scale - y : 0;
        root.style.setProperty(RAIL_START, `${Math.max(inset, overlap)}px`);
      }
    };
    const told = [says, points, needs, bright, read].join('\n');
    const leaves =
      lastTold.current !== null && lastTold.current !== told
        ? lastAt.current
        : null;
    place(leaves);
    lastTold.current = told;
    // Its first call belongs to the same move: only then has the board settled
    // its own layout. Later a window that changes its size takes the ghost
    // along at once, but on its way it is only led elsewhere
    let settled = false;
    const watch = new ResizeObserver(() => {
      const flying = performance.now() < lands.current;
      place(settled ? (flying ? lastAt.current : null) : leaves);
      settled = true;
    });
    watch.observe(root);
    watch.observe(bubble);
    return () => {
      watch.disconnect();
      root.style.removeProperty(LOWERED);
      root.style.removeProperty(RAIL_START);
    };
  }, [
    stage,
    points,
    asOne,
    needs,
    keepsClear,
    bright,
    read,
    art,
    scale,
    tall,
    atFace,
    overBoard,
    together,
    reduced,
    says,
  ]);

  // Its words are at their new place at once, to be read and answered while
  // the ghost is still on its way: they only come in from where it does
  useLayoutEffect(() => {
    if (!flight) return;
    const { x, y } = flight.towards;
    const nudge = -NUDGE * scale;
    box.current?.animate(
      [{ opacity: 0, translate: `${x * nudge}px ${y * nudge}px` }, {}],
      { duration: WORDS_MS, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' },
    );
  }, [flight, scale]);

  useEffect(() => {
    if (!flight) return;
    const landing = setTimeout(() => setFlight(null), flight.ms);
    return () => clearTimeout(landing);
  }, [flight]);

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

  const pose = flight?.pose ?? at?.ghost.pose;
  const level = useLevel(ENTERS);
  useGhostExit(figure, pose, level);
  const side = at?.bubble.side ?? null;
  return (
    <>
      {at && pose && (
        <span
          ref={figure}
          aria-hidden
          data-slot="ghost"
          className="pointer-events-none absolute top-0 left-0 z-30 will-change-[translate]"
          style={{
            ...artUnit(art),
            translate: `${at.ghost.x}px ${at.ghost.y}px`,
            transition: flight ? `translate ${flight.ms}ms ${EVEN}` : undefined,
            width: artPx(GHOST.width),
            height: artPx(GHOST.height),
          }}
        >
          <span className={cn('block size-full', FLOATS)}>
            <GhostPicture pose={pose} level={level} />
          </span>
        </span>
      )}
      <section
        ref={box}
        data-ghost
        aria-label={label}
        className={cn(
          'absolute z-30 w-max max-w-[calc(var(--px)*154)] tall:max-w-[calc(var(--px)*264)]',
          !at && 'invisible',
        )}
        style={{
          left: at?.bubble.x ?? 0,
          top: at?.bubble.y ?? 0,
        }}
      >
        <SpeechBubble
          side={side ?? 'top'}
          align="start"
          offset={side === null ? -20 : (at?.bubble.tail ?? 0) / scale - 2}
          // The kit always draws a tail: beside the ghost it lies outside the box
          className={cn(
            edge,
            fit === 'large' &&
              'text-[length:min(0.95em,var(--bui-reading))] leading-snug',
            // From the room over a button's word, which is a thumb high
            fit === 'low' && '[&_[data-slot=actions]]:-mt-[0.9em]',
            side === null && '[clip-path:inset(0)]',
          )}
        >
          {children}
          <Answers>{controls}</Answers>
        </SpeechBubble>
      </section>
    </>
  );
};

/** The ghost put away: small, where its screen has room, a press brings its bubble back */
export const RestingGhost = ({
  size,
  onCall,
  className,
}: {
  size: number;
  onCall: () => void;
  className?: string;
}) => {
  const art = useGhostPixel(size);
  const level = useLevel(RESTS);
  return (
    <button
      type="button"
      data-ghost
      aria-label="Ghost, say it again"
      aria-keyshortcuts="G"
      onClick={onCall}
      className={cn(
        'absolute z-30 flex min-h-11 min-w-11 cursor-pointer items-center justify-center outline-none focus-visible:bui-focus-line',
        className,
      )}
    >
      <span
        aria-hidden
        className={cn('block', FLOATS)}
        style={{
          ...artUnit(art),
          width: artPx(GHOST.width / 2),
          height: artPx(GHOST.height / 2),
        }}
      >
        <GhostPicture pose="hover-1" level={level} width={GHOST.width / 2} />
      </span>
    </button>
  );
};
