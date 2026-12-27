'use client';

import { SpeechBubble, usePixels } from '@sebald/blip-ui';
import { type RefObject, useLayoutEffect, useRef, useState } from 'react';

import { GHOST } from '../assets/manifest';
import type { Position } from '../lib/board';
import { around, carriedSpot, type Carrying } from './float-spot';
import { type GhostMove, ghostRise } from './ghost-moves';
import { stirBox } from './ghost-spot';
import { type Box, personBoxes } from './room-signs';

/** For each pixel hidden: the two it is about, the room they stir in, which is empty most of the time, what lies between them, the others, and what stands around the board */
const ANSWER = 500;
const STIR = 50;
const BETWEEN = 2;
const PEOPLE = 5;
const REST = [
  ['[aria-label=Cast]', 6],
  ['[aria-label=Actions]', 8],
  ['h2, [data-goal]', 4],
] as const;

/** The most the words take, in stage pixels: narrower where the wider would hide one of the two */
const WIDTHS = {
  wide: [154, 125, 100, 80],
  tall: [200, 160, 130, 100],
};

interface GhostWordsProps {
  text: string;
  /** Everything it may lie over, and is placed in */
  stage: RefObject<HTMLElement | null>;
  move: Extract<GhostMove, { kind: 'found' }>;
  /** `--art` of the board, whose ghost it is */
  art: string;
  culprit: Position;
  target: Position;
  people: readonly Position[];
}

/**
 * Who it was, said by the ghost over the board: the bubble hangs on the
 * figure (`GhostFigure`), so it rises with it in the wave and goes along as
 * it makes room for the target
 */
export const GhostWords = ({
  text,
  stage,
  move,
  art,
  culprit,
  target,
  people,
}: GhostWordsProps) => {
  const { scale, tall } = usePixels();
  const box = useRef<HTMLElement>(null);
  const [at, setAt] = useState<Carrying | null>(null);
  useLayoutEffect(() => {
    const root = stage.current;
    const plan = root?.querySelector('[data-plan]');
    const bubble = box.current;
    if (!root || !plan || !bubble) return;
    const place = () => {
      const from = root.getBoundingClientRect();
      const building = plan.getBoundingClientRect();
      const unit = parseFloat(art);
      const onStage = ({ x, y, width, height }: Box): Box => ({
        x: building.left - from.left + x * unit,
        y: building.top - from.top + y * unit,
        width: width * unit,
        height: height * unit,
      });
      const answers = [culprit, target].map(stirBox);
      const { to, off } = move;
      const rise = ghostRise(move)?.height ?? 0;
      const widths = WIDTHS[tall ? 'tall' : 'wide'].map(
        width => `${width * scale}px`,
      );
      const bubbles = widths.map(width => {
        bubble.style.maxWidth = width;
        return { width: bubble.offsetWidth, height: bubble.offsetHeight };
      });
      const spot = carriedSpot({
        stage: { width: from.width, height: from.height },
        ghosts: [to, { x: to.x, y: to.y - rise }, off].map(({ x, y }) =>
          onStage({ x, y, ...GHOST }),
        ),
        obstacles: [
          ...[culprit, target].map(each => ({
            box: onStage(personBoxes(each).figure),
            weight: ANSWER,
          })),
          ...answers.map(each => ({ box: onStage(each), weight: STIR })),
          ...around(answers).map(each => ({
            box: onStage(each),
            weight: BETWEEN,
          })),
          ...people.map(each => ({
            box: onStage(personBoxes(each).figure),
            weight: PEOPLE,
          })),
          ...REST.flatMap(([selector, weight]) =>
            [...root.querySelectorAll(selector)].map(element => {
              const { left, top, width, height } =
                element.getBoundingClientRect();
              return {
                box: {
                  x: left - from.left,
                  y: top - from.top,
                  width,
                  height,
                },
                weight,
              };
            }),
          ),
        ],
        bubbles,
        px: scale,
      });
      bubble.style.maxWidth = widths[spot?.of ?? 0]!;
      setAt(spot);
    };
    const watch = new ResizeObserver(place);
    watch.observe(root);
    place();
    return () => watch.disconnect();
  }, [stage, move, art, culprit, target, people, scale, tall, text]);
  const side = at?.side ?? 'top';
  const isBeside = side === 'left' || side === 'right';
  return (
    <section
      ref={box}
      aria-label="Ghost"
      className="absolute w-max"
      style={{
        left: at?.x ?? 0,
        top: at?.y ?? 0,
        visibility: at ? undefined : 'hidden',
      }}
    >
      <SpeechBubble
        side={side}
        align="start"
        offset={(at?.tail ?? 0) / scale - (isBeside ? 0 : 2)}
      >
        {text}
      </SpeechBubble>
    </section>
  );
};
