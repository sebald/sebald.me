'use client';

import { useClock } from '@sebald/blip-ui';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import type { ArenaId, Drawing } from '../lib/arena/cast';
import { guardAt } from '../lib/arena/guard';
import { loadActor } from '../lib/arena/load';
import { ARENA_SHEETS } from './arena-sheets';
import { loadImage } from './sheets';
import { px } from './stage';

interface Person {
  who: ArenaId;
  sheet: HTMLImageElement;
  guard: Drawing;
  blink: Drawing;
}

const loadPerson = async (who: ArenaId): Promise<Person> => {
  const [{ drawings }, sheet] = await Promise.all([
    loadActor(who),
    loadImage(ARENA_SHEETS[who].src),
  ]);
  return { who, sheet, guard: drawings.k1, blink: drawings.blink };
};

const SHADOW = 4;

interface GuardProps {
  who: ArenaId;
  /** The middle of the figure and the line it stands on, in stage pixels */
  x: number;
  feet: number;
  still?: boolean;
}

/**
 * A fighter in their guard, breathing, an art pixel to the stage pixel, also
 * held upright, where a duel's is two thirds of one
 */
export const Guard = ({ who, x, feet, still = false }: GuardProps) => {
  const [person, setPerson] = useState<Person | null>(null);
  useEffect(() => {
    let live = true;
    loadPerson(who)
      .then(loaded => live && setPerson(loaded))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [who]);

  const clock = useClock(!still);
  const { sink, blink } = still ? { sink: 0, blink: false } : guardAt(clock);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const shown = person?.who === who ? person : null;
  const width = shown?.guard.width ?? 0;
  const height = shown?.guard.height ?? 0;

  useLayoutEffect(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx || !shown) return;
    const d = blink ? shown.blink : shown.guard;
    ctx.clearRect(0, 0, width, height + SHADOW);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    for (let row = -3; row <= 3; row++) {
      const w = Math.round((width / 2) * Math.sqrt(1 - (row / 4) ** 2));
      ctx.fillRect(Math.round(width / 2) - w, height + row, w * 2, 1);
    }
    const part = (top: number, rows: number, lower: number) =>
      ctx.drawImage(
        shown.sheet,
        d.x,
        d.y + top,
        d.width,
        rows,
        0,
        top + lower,
        d.width,
        rows,
      );
    // As in the arena: a breath takes whole rows out, the feet stay
    if (sink === 0) part(0, d.height, 0);
    else {
      part(d.hip, d.height - d.hip, 0);
      if (sink === 1) part(0, d.hip - 1, 1);
      else {
        part(d.chest, d.hip - 1 - d.chest, 1);
        part(0, d.chest - 1, 2);
      }
    }
  }, [shown, width, height, sink, blink]);

  if (!shown) return null;
  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      width={width}
      height={height + SHADOW}
      className="absolute [image-rendering:pixelated]"
      style={{
        left: px(Math.round(x - width / 2)),
        top: px(feet - height),
        width: px(width),
        height: px(height + SHADOW),
      }}
    />
  );
};
