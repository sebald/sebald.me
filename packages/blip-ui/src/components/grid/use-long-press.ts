'use client';

import {
  type MouseEvent,
  type PointerEvent,
  useEffect,
  useLayoutEffect,
  useRef,
} from 'react';

/**
 * How long a finger rests before a press is a long one: Android's default
 * (`ViewConfiguration.getLongPressTimeout`, 500 ms since Android 13 and
 * 400 before) and what iOS' long-press recognizer waits, 0.5 s
 */
export const LONG_PRESS_MS = 500;

/** How far a finger may drift, in CSS pixels, and still rest */
const DRIFT = 10;

/**
 * A long press under a finger or a pen, and a right click under a mouse,
 * which has no long press of its own. The click that ends a long press
 * is swallowed (`swallowClick`), so the press doesn't also happen. The
 * browser's own menu never opens over it.
 */
export const useLongPress = (onLongPress: (() => void) | undefined) => {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const from = useRef<{ x: number; y: number } | null>(null);
  const fired = useRef(false);
  const latest = useRef(onLongPress);
  useLayoutEffect(() => {
    latest.current = onLongPress;
  });
  const fire = () => latest.current?.();

  const stop = () => {
    clearTimeout(timer.current);
    from.current = null;
  };
  useEffect(() => stop, []);

  const long = () => {
    stop();
    fired.current = true;
    fire();
  };

  return {
    handlers: {
      onPointerDown: (event: PointerEvent) => {
        fired.current = false;
        stop();
        if (!onLongPress || event.pointerType === 'mouse' || !event.isPrimary)
          return;
        from.current = { x: event.clientX, y: event.clientY };
        timer.current = setTimeout(long, LONG_PRESS_MS);
      },
      onPointerMove: (event: PointerEvent) => {
        const start = from.current;
        if (!start) return;
        const drift = Math.hypot(
          event.clientX - start.x,
          event.clientY - start.y,
        );
        if (drift > DRIFT) stop();
      },
      onPointerUp: stop,
      onPointerCancel: stop,
      onPointerLeave: stop,
      // Android opens its menu on a long press about when the timer
      // ends, and may come first: either way the long press happens once.
      // Without a finger down it is a right click, which no click follows
      onContextMenu: (event: MouseEvent) => {
        if (!onLongPress) return;
        event.preventDefault();
        if (fired.current) return;
        if (from.current) long();
        else fire();
      },
    },
    /**
     * Whether this click ends a long press, and is not a press. A click
     * from a key (`detail` 0) never does, whatever came before it
     */
    swallowClick: (event: MouseEvent) => {
      const was = fired.current && event.detail > 0;
      fired.current = false;
      return was;
    },
  };
};
