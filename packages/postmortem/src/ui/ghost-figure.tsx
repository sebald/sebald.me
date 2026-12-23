'use client';

import { useReducedMotion } from '@sebald/blip-ui';
import { useEffect, useRef, useState } from 'react';

import { artFor } from '../assets/art';
import { GHOST } from '../assets/manifest';
import { frameAt, type GhostMove, ghostRise, STEP_MS } from './ghost-moves';
import type { Spot } from './ghost-spot';
import { riseStyle } from './rise';
import { artPx, spriteBackground } from './sprite';

/**
 * The ghost over the building, acting out `move`: a new one starts from
 * where the last left it. Decoration: what it says is written elsewhere,
 * and a press goes through it to whoever it floats over
 */
export const GhostFigure = ({ move }: { move: GhostMove }) => {
  const reduced = useReducedMotion();
  const [{ playing, step, from }, setPlay] = useState<{
    playing: GhostMove;
    step: number;
    from: Spot | null;
  }>({ playing: move, step: 0, from: null });
  const latest = useRef<Spot | null>(null);
  const frame = frameAt(playing, step, from, reduced);
  useEffect(() => {
    latest.current = frame;
  });
  useEffect(() => {
    const started = performance.now();
    const start = latest.current;
    const play = () =>
      setPlay({
        playing: move,
        step: Math.floor((performance.now() - started) / STEP_MS),
        from: start,
      });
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
      className="pointer-events-none absolute z-20"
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
