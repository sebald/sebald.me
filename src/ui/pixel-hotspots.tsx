'use client';

import type { MouseEvent, PointerEvent } from 'react';
import { useEffect, useRef, useState } from 'react';

import { trackEvent } from '@/lib/analytics';
import type { Hotspot } from '@/lib/hotspots';
import { hotspotAt } from '@/lib/hotspots';
import { playTap } from '@/lib/tap';

// Plain class lists instead of `cva`: the 404 page is part of every page's
// first load, and `cva` would bring tailwind-merge along
const list = (...classes: string[]) => classes.join(' ');

const styles = {
  // Takes the pointer over the whole scene, the hotspots are hit-tested.
  // Only for a mouse or trackpad: without hover there is nothing to
  // discover, so touch screens just see the scene
  scene:
    'group/scene absolute inset-0 hidden cursor-crosshair pointer-fine:block',
  scrim: list(
    'pointer-events-none absolute inset-x-0 bottom-0 h-1/4 min-h-12 ui-scrim [--scrim-strength:0.75]',
    'opacity-0 motion-safe:translate-y-3',
    'transition-[opacity,translate] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]',
    'group-hover/scene:translate-y-0 group-hover/scene:opacity-100',
  ),
  // The sentence line of the adventure games. It only fades in and out with
  // the pointer entering and leaving the scene (a beat after the scrim on
  // the way in); inside, the words swap instantly, like in the games
  line: list(
    'pointer-events-none absolute inset-x-0 bottom-0 px-4 pb-3 md:pb-4',
    'text-center font-mono text-xs text-balance md:text-sm',
    '[text-shadow:0_1px_0_var(--color-mist-950)]',
    'transition-opacity duration-300',
    'opacity-0 group-hover/scene:opacity-100 group-hover/scene:delay-100',
  ),
  // One colour for the game's line, whether it says "Look at …" (there is
  // something to look at, but not what) or names an object. A remark is
  // someone in the scene speaking, brighter
  look: 'text-mist-200',
  remark: 'text-mist-50',
};

// How long a remark lingers after the pointer leaves its object, so a small
// slip of the hand doesn't cut it off (ms)
const LINGER = 1000;

export interface PixelHotspotsProps {
  hotspots: Hotspot[];
}

export const PixelHotspots = ({ hotspots }: PixelHotspotsProps) => {
  const [hovered, setHovered] = useState<string>();
  const [remarked, setRemarked] = useState<Hotspot>();
  const silence = useRef<ReturnType<typeof setTimeout>>(undefined);
  const looked = useRef(new Set<string>());

  useEffect(() => () => clearTimeout(silence.current), []);

  const keepTalking = () => {
    clearTimeout(silence.current);
    silence.current = undefined;
  };

  const spotAt = (e: MouseEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    return hotspotAt(
      hotspots,
      ((e.clientX - box.left) / box.width) * 100,
      ((e.clientY - box.top) / box.height) * 100,
    );
  };

  // A remark stays as long as the pointer rests on its object. Off it, the
  // remark lingers a moment over empty scenery and makes way at once for
  // another object
  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    const spot = spotAt(e);
    setHovered(spot?.name);
    if (!remarked) return;
    if (spot === remarked) return keepTalking();
    if (spot) {
      keepTalking();
      return setRemarked(undefined);
    }
    silence.current ??= setTimeout(() => {
      silence.current = undefined;
      setRemarked(undefined);
    }, LINGER);
  };

  // A fresh line for every visit. Leaving keeps the last words, so they fade
  // out as they were instead of flashing back to "Look at …"
  const handleEnter = () => {
    keepTalking();
    setHovered(undefined);
    setRemarked(undefined);
  };

  const handleClick = (e: MouseEvent<HTMLDivElement>) => {
    const spot = spotAt(e);
    keepTalking();
    setRemarked(spot);
    if (!spot) return;
    playTap();
    if (looked.current.has(spot.name)) return;
    looked.current.add(spot.name);
    trackEvent('Look At', { object: spot.name });
  };

  return (
    // A pointer-only extra: the scene is hidden from assistive technology
    // and the remarks carry nothing the note doesn't
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
    <div
      className={styles.scene}
      onPointerEnter={handleEnter}
      onPointerMove={handleMove}
      onClick={handleClick}
    >
      <div className={styles.scrim} />
      <p className={`${styles.line} ${remarked ? styles.remark : styles.look}`}>
        {remarked ? `“${remarked.remark}”` : `Look at ${hovered ?? '…'}`}
      </p>
    </div>
  );
};
