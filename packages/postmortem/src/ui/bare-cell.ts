'use client';

import { useEffect, useRef, useState } from 'react';

import type { Position } from '../lib/board';

/**
 * The cell a finger or the mouse just put an X on, or took one off. The
 * cursor's tape stays off it, so the X is all there is to see, until the
 * cursor moves or a key is pressed: with the keys the tape is the only
 * sign of where the player is
 */
export const useBareCell = () => {
  const [bare, setBare] = useState<Position | null>(null);
  const byPointer = useRef(false);
  useEffect(() => {
    const onKey = () => {
      byPointer.current = false;
      setBare(null);
    };
    const onPointer = () => {
      byPointer.current = true;
    };
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('pointerdown', onPointer, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('pointerdown', onPointer, true);
    };
  }, []);
  return {
    bare,
    strip: (position: Position) => {
      if (byPointer.current) setBare(position);
    },
    cover: () => setBare(null),
  };
};
