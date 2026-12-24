'use client';

import { type PointerEvent, useRef, useState } from 'react';

import type { Position } from '../lib/board';
import { samePosition } from '../lib/rules';

const cellOf = (element: Element | null): Position | null => {
  const cell = element?.closest<HTMLElement>('[role=gridcell]');
  return cell ? [Number(cell.dataset.row), Number(cell.dataset.column)] : null;
};

/**
 * The cell the player aims at, so the board can show what a press there
 * would do: under the mouse, under a finger while it is down, or the
 * keyboard's. `onHover` takes the cursor along with the mouse, so there
 * are never two marks; a finger leaves it, since it may only scroll
 */
export const useAim = (onHover: (position: Position) => void) => {
  const [aimed, setAimed] = useState<Position | null>(null);
  const [over, setOver] = useState(false);
  const pressed = useRef<Position | null>(null);

  const aim = (position: Position) => {
    pressed.current = null;
    setAimed(position);
  };
  const release = () => setAimed(null);

  return {
    aimed,
    /** The mouse is on a cell */
    over,
    aim,
    release,
    /**
     * A press changed this cell: it shows what it now holds, until the
     * player aims again. A faint X where one was just taken away would
     * look as if it were still there
     */
    unaim: (position: Position) => {
      pressed.current = position;
      release();
    },
    handlers: {
      onPointerDown: (event: PointerEvent) => {
        if (event.pointerType === 'mouse') {
          // A board that opened under a resting mouse had no move before
          setOver(cellOf(event.target as Element) !== null);
          return;
        }
        const at = event.isPrimary ? cellOf(event.target as Element) : null;
        if (at) aim(at);
        else release();
      },
      onPointerMove: (event: PointerEvent) => {
        if (event.pointerType === 'mouse') {
          const at = cellOf(event.target as Element);
          setOver(at !== null);
          if (!at) return release();
          if (pressed.current && samePosition(pressed.current, at)) return;
          if (aimed && samePosition(aimed, at)) return;
          aim(at);
          onHover(at);
          return;
        }
        if (!aimed) return;
        // A finger's events stay with the cell it went down on
        const at = cellOf(
          document.elementFromPoint(event.clientX, event.clientY),
        );
        if (!at || !samePosition(at, aimed)) release();
      },
      onPointerUp: (event: PointerEvent) => {
        if (event.pointerType !== 'mouse') release();
      },
      onPointerCancel: release,
      onPointerLeave: () => {
        pressed.current = null;
        setOver(false);
        release();
      },
    },
  };
};
