'use client';

import { useReducedMotion } from '@sebald/blip-ui';
import { useEffect, useRef, useState } from 'react';

import { artFor } from '../assets/art';
import { GHOST } from '../assets/manifest';
import {
  frameAt,
  type GhostFrame,
  type GhostMove,
  ghostRise,
  STEP_MS,
} from './ghost-moves';
import type { Spot } from './ghost-spot';
import { riseStyle } from './rise';
import { artPx, spriteBackground } from './sprite';

const sameFrame = (a: GhostFrame | null, b: GhostFrame | null) =>
  a === b || (a?.pose === b?.pose && a?.x === b?.x && a?.y === b?.y);

/**
 * The ghost over the building, acting out `move`: a new one starts from
 * where the last left it. Decoration: what it says is written elsewhere,
 * and a press goes through it to whoever it floats over
 */
export const GhostFigure = ({ move }: { move: GhostMove }) => {
  const reduced = useReducedMotion();
  const [{ playing, frame }, setPlay] = useState<{
    playing: GhostMove;
    frame: GhostFrame | null;
  }>(() => ({ playing: move, frame: frameAt(move, 0, null, reduced) }));
  const latest = useRef<Spot | null>(null);
  useEffect(() => {
    latest.current = frame;
  });
  useEffect(() => {
    const started = performance.now();
    const start = latest.current;
    const play = () => {
      const step = Math.floor((performance.now() - started) / STEP_MS);
      const next = frameAt(move, step, start, reduced);
      // It waits for an answer as long as the player likes, and hovers in two
      // pictures of half a second: most steps change nothing
      setPlay(shown =>
        shown.playing === move && sameFrame(shown.frame, next)
          ? shown
          : { playing: move, frame: next },
      );
    };
    play();
    if (reduced) return;
    const timer = setInterval(play, STEP_MS);
    return () => clearInterval(timer);
  }, [move, reduced]);
  const sprite = frame && artFor(`ghost/${frame.pose}`);
  if (!sprite) return null;
  return (
    <span
      aria-hidden
      data-slot="ghost"
      // A layer of its own: in the board's, each of its steps drew the light
      // and the outlines of every figure again
      className="pointer-events-none absolute z-20 will-change-transform"
      style={{
        left: artPx(frame.x),
        top: artPx(frame.y),
        width: artPx(GHOST.width),
        height: artPx(GHOST.height),
        ...spriteBackground(sprite, GHOST.width),
        ...riseStyle(reduced ? null : ghostRise(playing)),
      }}
    />
  );
};
