'use client';

import { useEffect } from 'react';

let byMouse = false;

/**
 * Keeps up with whether the player last pressed the mouse. In the shell and
 * not on the board, which mounts after the press that opened it
 */
export const useLastPress = () => {
  useEffect(() => {
    const onPointer = (event: PointerEvent) => {
      byMouse = event.pointerType === 'mouse';
    };
    const onKey = () => {
      byMouse = false;
    };
    window.addEventListener('pointerdown', onPointer, true);
    window.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('pointerdown', onPointer, true);
      window.removeEventListener('keydown', onKey, true);
    };
  }, []);
};

export const wasMousePress = () => byMouse;
