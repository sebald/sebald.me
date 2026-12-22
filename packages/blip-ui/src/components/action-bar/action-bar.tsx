'use client';

import {
  type ButtonHTMLAttributes,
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
      {/* `PixelIcon` takes its dot from it: a thumb's size on the tall stage */}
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
  'children' | 'type' | 'slot'
> {
  /** Which icon, by name */
  icon: IconName;
  /** What it does, shown beside or under the icon and read as its name */
  label: string;
  /**
   * Its name for assistive technology where `label` is cut short for the
   * phone: "File postmortem" on a button that shows "File". It starts with
   * the label, which a voice user says
   */
  'aria-label'?: string;
  /**
   * The key the game binds to it ("U"), shown in brackets after the label on the
   * wide stage for a keyboard and, unless `aria-keyshortcuts` says more
   * ("U Control+Z Meta+Z"), given to assistive technology
   */
  keys?: string;
  /**
   * While the action can't be done (nothing to undo): dimmed, a press
   * does nothing, and it keeps the focus, so a keyboard player who just
   * used it up stays in the bar (`aria-disabled`)
   */
  disabled?: boolean;
}

type ActionProps = ActionBarButtonProps & {
  kind: 'action-bar-button' | 'action-bar-toggle';
  lamp?: boolean;
};

const Action = ({
  kind,
  icon,
  label,
  keys,
  lamp = false,
  disabled = false,
  className,
  onClick,
  onPointerDown,
  'aria-keyshortcuts': shortcuts = keys,
  ...props
}: ActionProps) => {
  const layout = use(ActionBarLayout);
  const touch = useInputKind() === 'touch';
  return (
    <button
      {...props}
      type="button"
      data-slot={kind}
      aria-keyshortcuts={shortcuts}
      aria-disabled={disabled || undefined}
      className={actionBar.button({ layout, className })}
      // A tap on an action is not a tap on the board behind it, as with
      // `IconButton`
      onPointerDown={event => {
        event.stopPropagation();
        onPointerDown?.(event);
      }}
      onClick={event => {
        event.stopPropagation();
        if (!disabled) onClick?.(event);
      }}
    >
      <span data-cursor-target className={actionBar.icon({ layout })}>
        <span aria-hidden data-slot="cursor" className={actionBar.cursor()} />
        <PixelIcon icon={icon} />
        {lamp && layout === 'bar' && (
          <span aria-hidden className={actionBar.lamp({ layout })} />
        )}
      </span>
      <span className={actionBar.label({ layout })}>
        {lamp && layout === 'row' && (
          <span aria-hidden className={actionBar.lamp({ layout })} />
        )}
        {label}
        {keys && layout === 'row' && !touch && (
          <span aria-hidden className={actionBar.key()}>
            {`(${keys})`}
          </span>
        )}
      </span>
    </button>
  );
};

/**
 * One action of an `ActionBar`: its icon and its label, and its key on a
 * keyboard. Disabled while the action can't be done (nothing to undo).
 */
export const ActionBarButton = (props: ActionBarButtonProps) => (
  <Action kind="action-bar-button" {...props} />
);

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
  pressed,
  onPressedChange,
  ...props
}: ActionBarToggleProps) => (
  <Action
    kind="action-bar-toggle"
    lamp
    aria-pressed={pressed}
    onClick={() => onPressedChange(!pressed)}
    {...props}
  />
);
