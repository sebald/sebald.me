'use client';

import {
  type MouseEvent,
  type PointerEvent,
  createContext,
  useContext,
  useEffect,
  useRef,
} from 'react';

const CheatsContext = createContext(false);

/** The host lets a developer cheat (`GameProps.cheats`) */
export const useCheats = () => useContext(CheatsContext);

export const CheatsProvider = CheatsContext;

// Longer than the board's long press (Blip UI's 500 ms), so a player's
// hold on the title, if they ever try one, doesn't find it by accident
const HOLD_MS = 1500;

/**
 * A finger held still on an element for `HOLD_MS`, the touch way to the
 * cheat. Nothing to attach when `onHold` is undefined
 */
export const useHold = (onHold: (() => void) | undefined) => {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const latest = useRef(onHold);
  useEffect(() => {
    latest.current = onHold;
  });
  useEffect(() => () => clearTimeout(timer.current), []);
  if (!onHold) return {};
  const stop = () => clearTimeout(timer.current);
  return {
    onPointerDown: (event: PointerEvent) => {
      stop();
      if (!event.isPrimary) return;
      timer.current = setTimeout(() => latest.current?.(), HOLD_MS);
    },
    onPointerUp: stop,
    onPointerLeave: stop,
    onPointerCancel: stop,
    onContextMenu: (event: MouseEvent) => event.preventDefault(),
    className: 'touch-none select-none [-webkit-touch-callout:none]',
  };
};
