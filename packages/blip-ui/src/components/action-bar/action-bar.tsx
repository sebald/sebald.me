'use client';

import {
  type ButtonHTMLAttributes,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  createContext,
  use,
} from 'react';

import { useInputKind } from '../../hooks/use-input-kind';
import { usePixels } from '../../providers/pixels';
import { ControlsLayout } from '../controls/controls';
import { type IconName } from '../pixel-icon/icons';
import { PixelIcon } from '../pixel-icon/pixel-icon';
import { actionBar } from './action-bar.styles';

// A tap on an action is not a tap on the screen behind it, as with
// `IconButton`
const keep = (event: PointerEvent) => event.stopPropagation();

type Layout = 'bar' | 'row';

const ActionBarLayout = createContext<Layout>('row');

export interface ActionBarProps {
  /** What the actions are, for assistive technology ("Actions") */
  'aria-label': string;
  /** Its `ActionBarButton`s and `ActionBarToggle`s, in the order they show */
  children: ReactNode;
  className?: string;
}

/**
 * A game's own row of actions on its screen, the ones `Controls` has no
 * slot for: Undo, Hint, Notes. Held upright, thumb-sized buttons across
 * the stage, each its icon over its label; on a wide stage, side by side,
 * icon beside label. The game places it; on the tall stage above the bar
 * of `Controls`, which keeps Pause and the sound.
 *
 * It knows no keys: the game binds them with `useKeys`, and each button
 * shows its own on a keyboard (`keys`).
 */
export const ActionBar = ({
  'aria-label': label,
  children,
  className,
}: ActionBarProps) => {
  const { tall } = usePixels();
  const layout: Layout = tall ? 'bar' : 'row';
  return (
    <ActionBarLayout value={layout}>
      <ControlsLayout value={tall ? 'bar' : 'corner'}>
        <div
          // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a fieldset is for form fields, and these are actions
          role="group"
          data-slot="action-bar"
          data-layout={layout}
          aria-label={label}
          className={actionBar.root({ layout, className })}
        >
          {children}
        </div>
      </ControlsLayout>
    </ActionBarLayout>
  );
};

export interface ActionBarButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'children' | 'aria-label' | 'aria-keyshortcuts'
> {
  /** Which icon, by name */
  icon: IconName;
  /** What it does, shown beside or under the icon and read as its name */
  label: string;
  /**
   * The key the game binds to it ("U"), shown before the label on the
   * wide stage for a keyboard and given to assistive technology
   * (`aria-keyshortcuts`)
   */
  keys?: string;
}

const Face = ({
  icon,
  label,
  keys,
  lamp,
}: Pick<ActionBarButtonProps, 'icon' | 'label' | 'keys'> & {
  lamp?: boolean;
}) => {
  const touch = useInputKind() === 'touch';
  const wide = use(ActionBarLayout) === 'row';
  return (
    <>
      <span data-cursor-target className={actionBar.icon()}>
        <span aria-hidden data-slot="cursor" className={actionBar.cursor()} />
        <PixelIcon icon={icon} />
      </span>
      <span className={actionBar.label()}>
        {lamp && <span aria-hidden className={actionBar.lamp()} />}
        {keys && wide && !touch && (
          <span aria-hidden className={actionBar.key()}>
            {keys}
          </span>
        )}
        {label}
      </span>
    </>
  );
};

/**
 * One action of an `ActionBar`: its icon and its label, and its key on a
 * keyboard. Disabled while the action can't be done (nothing to undo).
 */
export const ActionBarButton = ({
  icon,
  label,
  keys,
  className,
  type = 'button',
  onClick,
  ...props
}: ActionBarButtonProps) => {
  const layout = use(ActionBarLayout);
  return (
    <button
      type={type}
      data-slot="action-bar-button"
      aria-keyshortcuts={keys}
      className={actionBar.button({ layout, className })}
      onPointerDown={keep}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        event.stopPropagation();
        onClick?.(event);
      }}
      {...props}
    >
      <Face icon={icon} label={label} keys={keys} />
    </button>
  );
};

export interface ActionBarToggleProps extends Omit<
  ActionBarButtonProps,
  'onClick' | 'aria-pressed'
> {
  /** Whether it is on; the state lives with the caller */
  pressed: boolean;
  /** Called with the state a press asks for */
  onPressedChange: (pressed: boolean) => void;
}

/**
 * An `ActionBarButton` that stays on or off (Notes), with `aria-pressed`.
 * Its lamp is filled while it is on; its label stays the same.
 */
export const ActionBarToggle = ({
  icon,
  label,
  keys,
  pressed,
  onPressedChange,
  className,
  ...props
}: ActionBarToggleProps) => {
  const layout = use(ActionBarLayout);
  return (
    <button
      type="button"
      data-slot="action-bar-toggle"
      aria-keyshortcuts={keys}
      aria-pressed={pressed}
      className={actionBar.button({ layout, className })}
      onPointerDown={keep}
      onClick={event => {
        event.stopPropagation();
        onPressedChange(!pressed);
      }}
      {...props}
    >
      <Face icon={icon} label={label} keys={keys} lamp />
    </button>
  );
};
