'use client';

import { useReducedMotion } from '@sebald/blip-ui';
import { useEffect, useEffectEvent, useRef, useState } from 'react';

import { artFor } from '../assets/art';
import { GHOST } from '../assets/manifest';
import { FLOATS } from './floats';
import { EVEN } from './ghost-flight';
import {
  COMES_MS,
  frameAt,
  type GhostFrame,
  type GhostMove,
  ghostRise,
  STEP_MS,
} from './ghost-moves';
import { riseStyle } from './rise';
import { artPx, spriteBackground } from './sprite';
import { cn } from './styles.utils';

const sameFrame = (a: GhostFrame, b: GhostFrame) =>
  a === b ||
  (a.pose === b.pose &&
    a.x === b.x &&
    a.y === b.y &&
    a.glides === b.glides &&
    a.floats === b.floats &&
    a.arrives === b.arrives);

/** What brings it somewhere, not the float, which never ends */
const waysOf = (ghost: Element) =>
  ghost
    .getAnimations({ subtree: true })
    .filter(({ effect }) => effect?.getComputedTiming().endTime !== Infinity);

/**
 * The ghost at the building, acting out `move`: beside its words, or over
 * whoever was named. Decoration: what it says is written elsewhere, and a
 * press goes through it to whoever it floats over
 */
export const GhostFigure = ({
  move,
  onArrive,
}: {
  move: GhostMove;
  /** It has come to rest beside its words */
  onArrive: () => void;
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [there, setThere] = useState<GhostMove | null>(null);
  const reduced = useReducedMotion();
  const [play, setPlay] = useState(() => ({
    playing: move,
    frame: frameAt(move, 0, reduced),
  }));
  // It sets off with the press, not a render after its bubble has gone
  const frame = play.playing === move ? play.frame : frameAt(move, 0, reduced);
  const [comesIn] = useState(() =>
    move.kind === 'ask' ? COMES_MS.ask : COMES_MS.doubt,
  );
  useEffect(() => {
    const started = performance.now();
    const advance = () => {
      const step = Math.floor((performance.now() - started) / STEP_MS);
      const next = frameAt(move, step, reduced);
      // It waits for an answer as long as the player likes, and hovers in two
      // pictures of half a second: most steps change nothing
      setPlay(shown =>
        shown.playing === move && sameFrame(shown.frame, next)
          ? shown
          : { playing: move, frame: next },
      );
    };
    advance();
    if (reduced) return;
    const timer = setInterval(advance, STEP_MS);
    return () => clearInterval(timer);
  }, [move, reduced]);
  const arrive = useEffectEvent(() => {
    setThere(move);
    onArrive();
  });
  const arrives = frame.arrives ?? false;
  // The clock runs from the render, its way from the first picture drawn: on
  // a slow device its words opened while it was still coming
  useEffect(() => {
    if (!arrives) return;
    let left = false;
    const ways = ref.current ? waysOf(ref.current) : [];
    // One that is cancelled has ended, too
    void Promise.allSettled(ways.map(way => way.finished)).then(() => {
      if (!left) arrive();
    });
    return () => {
      left = true;
    };
  }, [move, arrives]);
  const sprite = artFor(`ghost/${frame.pose}`);
  if (!sprite) return null;
  return (
    <span
      ref={ref}
      aria-hidden
      data-slot="ghost"
      // A layer of its own: in the board's, each of its steps drew the light
      // and the outlines of every figure again
      className="pointer-events-none absolute top-0 left-0 z-20 will-change-[translate]"
      style={{
        translate: `${artPx(frame.x)} ${artPx(frame.y)}`,
        transition:
          frame.glides && !reduced
            ? `translate ${frame.glides}ms ${EVEN}`
            : undefined,
        width: artPx(GHOST.width),
        height: artPx(GHOST.height),
      }}
    >
      <span
        className="block size-full"
        style={riseStyle(reduced ? null : ghostRise(move))}
      >
        {/* Held where it is, not taken off: back on its own height at once it would jump as it sets off */}
        <span
          className={cn('block size-full', FLOATS)}
          style={{
            animationPlayState:
              frame.floats && there === move ? 'running' : 'paused',
          }}
        >
          {/* Goes on while a quick player already sends it somewhere */}
          <span
            className="block size-full animate-ghost-comes motion-reduce:animate-none"
            style={{
              ...spriteBackground(sprite, GHOST.width),
              animationDelay: `${comesIn}ms`,
            }}
          />
        </span>
      </span>
    </span>
  );
};
