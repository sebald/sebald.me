'use client';

import { useEffectEvent, useLayoutEffect, useRef, useState } from 'react';

import { wasMousePress } from './last-press';

const MOVES = new Set([
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Home',
  'End',
  'Tab',
]);

interface CursorAwayOptions {
  /** The mouse is on a cell */
  over: boolean;
  /** The board has the keys: no window lies over it */
  active: boolean;
  /** Whether Enter goes to the cursor's cell, and not to a focused button */
  takesEnter: () => boolean;
  /** The cursor shows again, by a key that would have acted on its cell */
  onReveal: () => void;
}

/**
 * Whether the board's cursor is out of sight: the player uses the mouse, and
 * it is not on a cell. A mouse that is only nudged hides nothing, it takes a
 * press. The keys that move the cursor show it and do their work; Enter and
 * Space only show it the first time, since the player could not see which
 * cell they would change. `show` is for a key that changes no cell but
 * readies the next Enter
 */
export const useCursorAway = ({
  over,
  active,
  takesEnter,
  onReveal,
}: CursorAwayOptions) => {
  const [byMouse, setByMouse] = useState(wasMousePress);
  const away = byMouse && !over;
  /** The key that showed it, which repeats while it is held down */
  const held = useRef<string | null>(null);
  const onPointer = useEffectEvent((event: PointerEvent) =>
    setByMouse(event.pointerType === 'mouse'),
  );
  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.altKey || event.isComposing) return;
    if (MOVES.has(event.key)) {
      setByMouse(false);
      return;
    }
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    const repeats = event.repeat && held.current === event.key;
    if (!repeats) {
      held.current = null;
      const acts = (event.key === 'Enter' || event.key === ' ') && takesEnter();
      if (!away || !acts) return;
      held.current = event.key;
      setByMouse(false);
      onReveal();
    }
    event.preventDefault();
    event.stopImmediatePropagation();
  });
  useLayoutEffect(() => {
    if (!active) return;
    const pointer = (event: PointerEvent) => onPointer(event);
    const key = (event: KeyboardEvent) => onKey(event);
    window.addEventListener('pointerdown', pointer, true);
    // In a layout effect, so it hears a key before the grid and the board,
    // which start to listen in effects
    window.addEventListener('keydown', key, true);
    return () => {
      window.removeEventListener('pointerdown', pointer, true);
      window.removeEventListener('keydown', key, true);
    };
  }, [active]);
  return { away, show: () => setByMouse(false) };
};
