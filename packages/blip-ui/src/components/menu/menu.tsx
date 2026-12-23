'use client';

import { Menu as BaseMenu } from '@base-ui/react/menu';
import {
  type MouseEventHandler,
  type ReactElement,
  type ReactNode,
  type RefObject,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import { KeyLayerContext, useKeyLayer } from '../../hooks/key-layer';
import { useFeedback } from '../../providers/feedback';
import { usePixels, useStage } from '../../providers/pixels';
import { useSwallowedPress } from '../dialog/use-swallowed-press';
import { menu } from './menu.styles';

const ARROWS = new Set(['ArrowUp', 'ArrowDown', 'Home', 'End']);

/**
 * A key of the game's opens the menu with the focus nowhere. Its button takes
 * it then, before the menu does: a dialog a row opens gives the focus back to
 * what had it before the menu, as the row is gone by then. A sibling before
 * the menu, as effects run in that order.
 */
const FocusFrom = ({
  button,
}: {
  button: RefObject<HTMLButtonElement | null>;
}) => {
  useLayoutEffect(() => {
    if (document.activeElement === document.body)
      button.current?.focus({ preventScroll: true });
  }, [button]);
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
  const layer = useKeyLayer(shown);
  const stage = useStage();
  const { tall } = usePixels();
  const button: RefObject<HTMLButtonElement | null> = useRef(null);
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
    const px = parseFloat(getComputedStyle(bar).borderTopWidth) || 0;
    return (
      from.getBoundingClientRect().top -
      bar.getBoundingClientRect().top +
      px * 2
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
        setInner(next);
        onOpenChange?.(next);
      }}
    >
      <BaseMenu.Trigger ref={button} render={trigger} />
      {shown && <FocusFrom button={button} />}
      {stage !== null && (
        <BaseMenu.Portal container={stage}>
          <BaseMenu.Backdrop className={menu.scrim()} />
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
              className={menu.root({ sheet: tall })}
              style={{
                ['--stage-height' as string]:
                  stage?.clientHeight ?? window.innerHeight,
              }}
              onKeyDown={event => {
                if (ARROWS.has(event.key)) play('move');
              }}
            >
              <KeyLayerContext value={layer}>{children}</KeyLayerContext>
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
