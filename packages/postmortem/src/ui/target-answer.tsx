'use client';

import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import { artFor } from '../assets/art';
import { loadImage } from '../assets/load';
import { MIN_DENSITY } from '../assets/manifest';
import type { SeatType } from '../lib/board';
import { type CharacterId, isPerson } from '../lib/cast';
import { type Answer, type Sheet } from './answers';
import { ContactShadow } from './contact-shadow';
import { figureName } from './figure-name';
import { artPx } from './sprite';
import { standOf } from './stand';
import { cn } from './styles.utils';
import { useAnswerStep } from './use-answer-step';

/** Room for what leans, on either side, in art pixels */
const ROOM = 8;

/** Repainted before the browser shows it, so no step is ever blank */
const Canvas = ({
  width,
  height,
  paint,
  className,
  style,
}: {
  /** In art pixels, as `height` */
  width: number;
  height: number;
  paint: (g: CanvasRenderingContext2D) => void;
  className: string;
  style: CSSProperties;
}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const g = ref.current?.getContext('2d', { willReadFrequently: true });
    if (!g) return;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, width, height);
    g.imageSmoothingEnabled = false;
    paint(g);
  });
  return (
    <canvas
      ref={ref}
      aria-hidden
      width={width}
      height={height}
      // A layer of its own, as `GhostFigure`
      className={cn('will-change-transform', className)}
      style={{
        width: artPx(width / MIN_DENSITY),
        height: artPx(height / MIN_DENSITY),
        imageRendering: 'pixelated',
        ...style,
      }}
    />
  );
};

/** When the answer comes (`useAnswerStep`) */
interface Turn {
  begun: boolean;
  still: number | null;
}

/**
 * The target making its small move on its own cell: its picture bent in
 * code, since each is six pictures and two directions. `children`, the
 * figure as it always stands, until then and while the art still loads
 */
export const TargetAnswer = ({
  answer,
  character,
  seat,
  begun,
  still,
  side,
  raisedAt,
  children,
}: {
  answer: Answer;
  character: CharacterId;
  seat: SeatType | null;
  side: number;
  /** Stage pixels an object answers higher up at a step, over what stands before it */
  raisedAt: (step: number) => number;
  children: ReactNode;
} & Turn) => {
  const step = useAnswerStep(begun, still);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const name = figureName(character, true, seat);
  const sprite = artFor(name);
  const src = sprite?.image.src;
  useEffect(() => {
    if (!src) return;
    let live = true;
    loadImage(src)
      .then(loaded => live && setImage(loaded))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [src]);
  if (!sprite || !image || step < 0) return children;
  const { box } = sprite;
  const stand = standOf(name, box, seat);
  const { paint, x = 0, up = 0 } = answer.at(step, side);
  const width = box.width + 2 * ROOM;
  return (
    <>
      <ContactShadow stand={stand} />
      <Canvas
        width={width}
        height={box.height}
        paint={g => {
          g.translate(ROOM, 0);
          const copy: Sheet['copy'] = (from, to) => {
            const at = { ...from, ...to };
            g.drawImage(
              image,
              box.x + from.x,
              box.y + from.y,
              from.width,
              from.height,
              at.x,
              at.y,
              at.width,
              at.height,
            );
          };
          paint({ g, size: box, copy });
        }}
        className="pointer-events-none absolute max-w-none"
        style={{
          left: `calc(50% + ${artPx(x - width / MIN_DENSITY / 2)})`,
          bottom: artPx(
            stand.bottom + up + (isPerson(character) ? 0 : raisedAt(step)),
          ),
        }}
      />
    </>
  );
};

/** What the answers' little things need above and beside the feet, in stage pixels */
const AROUND = { width: 56, above: 48, below: 4 };

/** Zs, sheets and sticky notes, over everyone: `x` and `y` are the target's feet on the building */
export const AnswerAround = ({
  answer: { around },
  begun,
  still,
  side,
  x,
  y,
}: {
  answer: Answer;
  side: number;
  x: number;
  y: number;
} & Turn) => {
  const step = useAnswerStep(begun, still);
  if (!around || step < 0) return null;
  return (
    <Canvas
      width={AROUND.width * MIN_DENSITY}
      height={(AROUND.above + AROUND.below) * MIN_DENSITY}
      paint={g => {
        g.scale(MIN_DENSITY, MIN_DENSITY);
        g.translate(AROUND.width / 2, AROUND.above);
        around(g, step, side);
      }}
      className="pointer-events-none absolute z-20 max-w-none"
      style={{
        left: artPx(x - AROUND.width / 2),
        top: artPx(y - AROUND.above),
      }}
    />
  );
};
