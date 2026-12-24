'use client';

import { use, useEffect, useEffectEvent, useLayoutEffect, useRef } from 'react';

import { CORNERS, rounded } from '../../foundations/corners';
import {
  KeyLayerContext,
  keyHolder,
  releaseKeys,
  useKeyScope,
  useKeydown,
} from '../../hooks/key-layer';
import { useInputKind } from '../../hooks/use-input-kind';
import {
  WayOutContext,
  focusMarked,
  isSpent,
  spend,
} from '../../hooks/way-out';
import { useFeedback } from '../../providers/feedback';
import { usePixels } from '../../providers/pixels';
import { focusPart } from '../../utils/stops';
import { wayOut } from './way-out.styles';

const INK = { clipPath: rounded(CORNERS[0], '--b-px') };
const FACE = { clipPath: rounded(CORNERS[1], '--b-px') };

const ARROW = ['..X...', '.X....', 'XXXXXX', '.X....', '..X...'];

const openTab = (button: HTMLElement) =>
  button
    .closest('[data-slot=screen]')
    ?.querySelector('[role=tab][aria-selected=true]') ?? null;

export interface WayOutProps {
  /** The place it leads to, as that screen's own title says it: `Incidents`, `Main menu` */
  children: string;
  /** Goes there: a press, and Escape */
  onSelect: () => void;
  className?: string;
}

/**
 * A screen's one way out, named for the place it leads to. Written once in
 * the `Screen`, after its window: on the wide stage a quiet button under the
 * window's bottom left corner, on the tall one the `leave` button of the
 * bar (`Controls` draws it). Escape does the same from anywhere on the
 * screen, and nothing while a dialog or a menu over it is open.
 *
 * On the wide stage the arrows reach it from the list it stands under: down
 * from the last row, up from the first, and on round to the other end.
 */
export const WayOut = ({ children, onSelect, className }: WayOutProps) => {
  const { tall } = usePixels();
  const touch = useInputKind() === 'touch';
  const play = useFeedback();
  const store = use(WayOutContext);
  const layer = use(KeyLayerContext);
  const ref = useRef<HTMLButtonElement>(null);
  // Kept from before the key: the tabs may hear it first and have switched
  const tab = useRef<Element | null>(null);
  const { holds, resting } = useKeyScope('menu', ref, !tall, 'focus');

  const leave = () => {
    play('back');
    onSelect();
  };
  const leaveNow = useEffectEvent(leave);
  // Before the paint, so the bar never shows without it
  useLayoutEffect(() => {
    if (tall) return store.show({ place: children, leave: () => leaveNow() });
    const element = ref.current;
    if (!element) return;
    return store.setButton({ element, layer });
  }, [store, layer, tall, children]);

  // The mouse gave the keys to a list: the focus goes along, or this would
  // keep the cursor, and Enter, that the list shows as its own
  useEffect(() => {
    const button = ref.current;
    if (!resting || !button || document.activeElement !== button) return;
    focusPart(keyHolder('menu', layer));
    if (document.activeElement === button) button.blur();
  }, [resting, layer]);

  useKeydown(event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      // Held, it closed a dialog over the screen first and goes on repeating
      if (!event.repeat) leave();
      return;
    }
    const button = ref.current;
    if (!button || isSpent(event) || !holds()) return;
    const focused = document.activeElement === button;
    switch (event.key) {
      case 'ArrowDown':
      case 's':
      case 'ArrowUp':
      case 'w': {
        event.preventDefault();
        const down = event.key === 'ArrowDown' || event.key === 's';
        if (!focused) {
          play('move');
          focusMarked(button);
          break;
        }
        const list = store.list(layer);
        if (list) {
          if (!list.enter(down ? 'first' : 'last')) break;
          spend(event);
          play('move');
          break;
        }
        // No list, but a form or a grid the player came from with Tab: it
        // hears no arrow while the focus is outside it
        releaseKeys('menu', layer, button);
        const other = keyHolder('menu', layer);
        if (other === button) break;
        play('move');
        focusPart(other);
        if (document.activeElement === button) button.blur();
        break;
      }
      case 'ArrowLeft':
      case 'ArrowRight':
      case 'a':
      case 'd': {
        if (!focused) break;
        // They may open another tab: the cursor goes into its list, if it
        // has one. Base UI can take a frame or two to show it
        const before = tab.current;
        const follow = (frames: number) =>
          requestAnimationFrame(() => {
            tab.current = openTab(button);
            if (document.activeElement !== button) return;
            const entered =
              tab.current !== before && store.list(layer)?.enter('first');
            if (!entered && frames > 1) follow(frames - 1);
          });
        follow(3);
        break;
      }
    }
  });

  if (tall) return null;
  return (
    <button
      ref={ref}
      type="button"
      data-slot="way-out"
      aria-keyshortcuts="Escape"
      className={wayOut.root({ touch, className })}
      onClick={leave}
      onFocus={event => {
        tab.current = openTab(event.currentTarget);
      }}
      // Without this it would keep the keys, and no cursor be shown anywhere.
      // Not when the whole window loses the focus: that comes back
      onBlur={event => {
        if (document.hasFocus())
          releaseKeys('menu', layer, event.currentTarget);
      }}
    >
      <span aria-hidden data-slot="cursor" className={wayOut.cursor()} />
      <span className={wayOut.ink()} style={INK}>
        <span data-cursor-target className={wayOut.face()} style={FACE}>
          <svg
            aria-hidden
            viewBox="0 0 6 5"
            shapeRendering="crispEdges"
            className={wayOut.arrow()}
          >
            {ARROW.flatMap((row, y) =>
              [...row].map((cell, x) =>
                cell === 'X' ? (
                  <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} />
                ) : null,
              ),
            )}
          </svg>
          {children}
          {!touch && (
            <span aria-hidden className={wayOut.key()}>
              (Esc)
            </span>
          )}
        </span>
      </span>
    </button>
  );
};
