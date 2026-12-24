'use client';

import { Menu as BaseMenu } from '@base-ui/react/menu';
import {
  type MouseEventHandler,
  type ReactElement,
  type ReactNode,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import { KeyLayerContext, useKeyLayer } from '../../hooks/key-layer';
import { useFeedback } from '../../providers/feedback';
import { usePixels, useStage } from '../../providers/pixels';
import { useSwallowedPress } from '../dialog/use-swallowed-press';
import { QuietFrame } from '../window/rings';
import { WINDOW_FILL } from '../window/window';
import { menu } from './menu.styles';

const ARROWS = new Set(['ArrowUp', 'ArrowDown', 'Home', 'End']);

/** Whether the last input was a key, also one the game itself opens a menu on */
const useLastWasKey = () => {
  const [key, setKey] = useState(false);
  useEffect(() => {
    const onKey = () => setKey(true);
    const onPointer = () => setKey(false);
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('pointerdown', onPointer, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('pointerdown', onPointer, true);
    };
  }, []);
  return key;
};

/** In milliseconds: how long Windows waits for a double click by default */
const DOUBLE_TAP = 500;

/**
 * Where the focus was before the menu took it, and where it goes back to. A
 * key of the game's opens the menu with the focus nowhere: its button takes
 * it then, before the menu does. Closing, it goes back at once: Base UI waits
 * for the panel to have gone, and until then it would be nowhere. A sibling
 * before the menu, as effects run in that order, and not a cleanup, after
 * which React puts the focus back on the row.
 */
const FocusFrom = ({
  open,
  button,
  byKey,
}: {
  open: boolean;
  button: RefObject<HTMLButtonElement | null>;
  /** Whether a key closed it: the focus is shown then, as Base UI does */
  byKey: RefObject<boolean>;
}) => {
  const from = useRef<Element | null>(null);
  useLayoutEffect(() => {
    if (open) {
      if (document.activeElement === document.body)
        button.current?.focus({ preventScroll: true });
      from.current = document.activeElement;
      return;
    }
    const before = from.current;
    from.current = null;
    const now = document.activeElement;
    if (!before || (now !== document.body && !now?.closest('[data-slot=menu]')))
      return;
    const back = before.isConnected ? before : button.current;
    if (back instanceof HTMLElement)
      back.focus({
        preventScroll: true,
        ...(byKey.current && { focusVisible: true }),
      });
  }, [open, button, byKey]);
  return null;
};

interface MenuProps {
  /** The button that opens it; it names the menu */
  trigger: ReactElement;
  /** What the panel stays clear of on a wide stage (the bar the button is in) */
  clearOf: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: ReactNode;
}

/**
 * The menu behind a button of the kit's (`ActionBarMenu`): its state, the
 * layer it takes the keys to, and where it opens. Internal: a game uses
 * the part that has the button.
 */
export const Menu = ({
  trigger,
  clearOf,
  open,
  onOpenChange,
  children,
}: MenuProps) => {
  const play = useFeedback();
  const [inner, setInner] = useState(false);
  const shown = open ?? inner;
  const lastWasKey = useLastWasKey();
  // Kept from when it opened: a key pressed on its way doesn't cut it short
  const [opened, setOpened] = useState({ shown: false, atOnce: false });
  if (opened.shown !== shown)
    setOpened({ shown, atOnce: shown ? lastWasKey : opened.atOnce });
  const { atOnce } = opened;
  const layer = useKeyLayer(shown);
  const stage = useStage();
  const { tall } = usePixels();
  const button: RefObject<HTMLButtonElement | null> = useRef(null);
  const byKey = useRef(false);
  // When a press on the button opened it, and not a key
  const pressedAt = useRef<number | null>(null);
  // Held upright the sheet lies over its button, Leave where More was: the
  // second tap of a double tap would choose it
  const isSecondTap = ({ detail, timeStamp, clientX, clientY }: MouseEvent) => {
    const box = button.current?.getBoundingClientRect();
    return (
      detail > 0 &&
      pressedAt.current !== null &&
      timeStamp - pressedAt.current < DOUBLE_TAP &&
      box !== undefined &&
      clientX >= box.left &&
      clientX <= box.right &&
      clientY >= box.top &&
      clientY <= box.bottom
    );
  };
  // Not Base UI's own `modal`: its backdrop is fixed, and a stage that is
  // moved by a `translate` would hold it, leaving the page round it open
  useSwallowedPress(shown);
  // As in `Dialog`: the Esc a game opened it with is still on its way when
  // Base UI starts to listen, and is not one that closes it
  const openedAt = useRef(0);
  useLayoutEffect(() => {
    if (shown) openedAt.current = performance.now();
  }, [shown]);
  const clear = () => {
    const from = button.current;
    const bar = from?.closest(clearOf);
    if (!from || !bar) return 0;
    // As far from a framed bar as its frame is wide
    const frame = parseFloat(getComputedStyle(bar).borderTopWidth) || 0;
    return (
      from.getBoundingClientRect().top - bar.getBoundingClientRect().top + frame
    );
  };
  return (
    <BaseMenu.Root
      open={shown}
      modal={false}
      onOpenChange={(next, details) => {
        const { reason } = details;
        if (
          !next &&
          reason === 'escape-key' &&
          details.event.timeStamp <= openedAt.current
        ) {
          details.cancel();
          return;
        }
        if (!next && (reason === 'escape-key' || reason === 'outside-press'))
          play('back');
        const { event } = details;
        byKey.current =
          event instanceof KeyboardEvent ||
          (event instanceof MouseEvent &&
            event.type === 'click' &&
            event.detail === 0);
        pressedAt.current = next && !byKey.current ? event.timeStamp : null;
        setInner(next);
        onOpenChange?.(next);
      }}
    >
      <BaseMenu.Trigger ref={button} render={trigger} />
      <FocusFrom open={shown} button={button} byKey={byKey} />
      {stage !== null && (
        <BaseMenu.Portal container={stage}>
          <BaseMenu.Backdrop className={menu.scrim({ atOnce })} />
          <BaseMenu.Positioner
            side="top"
            align="start"
            sideOffset={clear}
            collisionBoundary={stage}
            className={menu.positioner()}
            style={
              tall
                ? {
                    position: 'absolute',
                    inset: 'auto 0 0',
                    transform: 'none',
                  }
                : undefined
            }
          >
            <BaseMenu.Popup
              data-slot="menu"
              className={menu.root({ sheet: tall, atOnce })}
              style={{
                ['--stage-height' as string]:
                  stage?.clientHeight ?? window.innerHeight,
              }}
              onClickCapture={event => {
                if (isSecondTap(event.nativeEvent)) event.stopPropagation();
              }}
              onKeyDown={event => {
                if (ARROWS.has(event.key)) play('move');
              }}
            >
              <QuietFrame fill={WINDOW_FILL} edge={tall ? 'top' : 'all'} />
              <div className={menu.rows()}>
                <KeyLayerContext value={layer}>{children}</KeyLayerContext>
              </div>
            </BaseMenu.Popup>
          </BaseMenu.Positioner>
        </BaseMenu.Portal>
      )}
    </BaseMenu.Root>
  );
};

const Row = ({ children }: { children: ReactNode }) => (
  <>
    <span aria-hidden data-slot="cursor" className={menu.cursor()} />
    <span data-cursor-target className={menu.label()}>
      {children}
    </span>
  </>
);

export interface MenuItemProps {
  /** What it does */
  children: ReactNode;
  /** Called when it is chosen; the menu closes */
  onClick?: MouseEventHandler<HTMLElement>;
  /** While it can't be chosen: dimmed, and still reached by the arrows */
  disabled?: boolean;
  className?: string;
}

/** An action in a menu. Choosing it closes the menu. */
export const MenuItem = ({
  children,
  onClick,
  disabled = false,
  className,
}: MenuItemProps) => {
  const play = useFeedback();
  return (
    <BaseMenu.Item
      data-slot="menu-item"
      disabled={disabled}
      className={menu.item({ className })}
      // Base UI chooses the row a press on the button is let go over. Held
      // upright the sheet opens under the pointer, so a slow click on the
      // button would choose whatever row lies there
      onMouseUp={event => event.preventBaseUIHandler()}
      onClick={event => {
        play('confirm');
        onClick?.(event);
      }}
    >
      <Row>{children}</Row>
    </BaseMenu.Item>
  );
};

export interface MenuSwitchProps {
  /** What it switches, the same whether it is on or off */
  children: ReactNode;
  /** Whether it is on; the state lives with the caller */
  checked: boolean;
  /** Called with the state a press asks for; the menu stays open */
  onCheckedChange: (checked: boolean) => void;
  /** While it can't be switched: dimmed, and still reached by the arrows */
  disabled?: boolean;
  className?: string;
}

/**
 * Something in a menu that is on or off, its value at the row's end. The
 * menu stays open, so the player sees the value change.
 */
export const MenuSwitch = ({
  children,
  checked,
  onCheckedChange,
  disabled = false,
  className,
}: MenuSwitchProps) => {
  const play = useFeedback();
  return (
    <BaseMenu.CheckboxItem
      data-slot="menu-switch"
      checked={checked}
      disabled={disabled}
      closeOnClick={false}
      className={menu.item({ className })}
      onCheckedChange={next => {
        play('move');
        onCheckedChange(next);
      }}
    >
      <Row>{children}</Row>
      <span aria-hidden className={menu.value()}>
        {checked ? 'On' : 'Off'}
      </span>
    </BaseMenu.CheckboxItem>
  );
};

export interface MenuDividerProps {
  className?: string;
}

/** A line between two groups of a menu's rows */
export const MenuDivider = ({ className }: MenuDividerProps) => (
  <BaseMenu.Separator
    data-slot="menu-divider"
    className={menu.divider({ className })}
  />
);
