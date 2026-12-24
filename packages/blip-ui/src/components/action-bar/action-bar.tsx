'use client';

import {
  type ButtonHTMLAttributes,
  type ReactNode,
  createContext,
  use,
  useMemo,
} from 'react';

import { useInputKind } from '../../hooks/use-input-kind';
import { usePixels } from '../../providers/pixels';
import { Button } from '../button/button';
import { ControlsLayout } from '../controls/controls-layout';
import { Menu } from '../menu/menu';
import { type IconName } from '../pixel-icon/icons';
import { PixelIcon } from '../pixel-icon/pixel-icon';
import { QuietFrame } from '../window/rings';
import { WINDOW_LIGHT } from '../window/window';
import { actionBar } from './action-bar.styles';

type Layout = 'bar' | 'row';

const ActionBarLayout = createContext<{ layout: Layout; framed: boolean }>({
  layout: 'row',
  framed: false,
});

export interface ActionBarProps {
  /** What the actions are, for assistive technology ("Actions") */
  'aria-label': string;
  /**
   * Its `ActionBarButton`s and `ActionBarToggle`s, in the order they show;
   * framed, in `ActionBarGroup`s, and the `ActionBarPrimary` last
   */
  children: ReactNode;
  /**
   * `framed` for a screen's tools and its one main step together
   * (`ActionBarPrimary`), on a panel; `plain` for actions alone
   * @default 'plain'
   */
  variant?: 'plain' | 'framed';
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
  variant = 'plain',
  className,
}: ActionBarProps) => {
  const { tall } = usePixels();
  const layout: Layout = tall ? 'bar' : 'row';
  const framed = variant === 'framed';
  const value = useMemo(() => ({ layout, framed }), [layout, framed]);
  return (
    <ActionBarLayout value={value}>
      {/* `PixelIcon` takes its dot from it: a thumb's size on the tall stage */}
      <ControlsLayout value={tall ? 'bar' : 'corner'}>
        <div
          // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a fieldset is for form fields, and these are actions
          role="group"
          data-slot="action-bar"
          data-layout={layout}
          aria-label={label}
          className={actionBar.root({ layout, variant, className })}
        >
          {/* Only the light: the bar is low, and the shade's dots would lie behind its words */}
          {framed && (
            <QuietFrame fill={WINDOW_LIGHT} edge={tall ? 'top' : 'all'} />
          )}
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
  kind: 'action-bar-button' | 'action-bar-toggle' | 'action-bar-menu';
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
  const { layout, framed } = use(ActionBarLayout);
  const touch = useInputKind() === 'touch';
  return (
    <button
      {...props}
      type="button"
      data-slot={kind}
      aria-keyshortcuts={shortcuts}
      aria-disabled={disabled || undefined}
      className={actionBar.button({ layout, framed, className })}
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
      <span data-cursor-target className={actionBar.icon({ layout, framed })}>
        <span aria-hidden data-slot="cursor" className={actionBar.cursor()} />
        <PixelIcon icon={icon} />
        {lamp && (layout === 'bar' || framed) && (
          <span
            aria-hidden
            className={actionBar.lamp({ beside: 'icon', layout })}
          />
        )}
      </span>
      <span className={actionBar.label({ layout })}>
        {lamp && layout === 'row' && (
          <span
            aria-hidden
            className={actionBar.lamp({ beside: 'label', framed })}
          />
        )}
        {label}
        {keys && layout === 'row' && !touch && (
          <span aria-hidden className={actionBar.key({ framed })}>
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

export interface ActionBarGroupProps {
  /** The tools that belong together (Undo and Redo) */
  children: ReactNode;
  /** What they are, for assistive technology, where the buttons don't say it */
  'aria-label'?: string;
  className?: string;
}

/**
 * Tools of a framed `ActionBar` that belong together, a thin line between
 * one group and the next on the wide stage. Held upright all the tools
 * share the row evenly, with no lines.
 */
export const ActionBarGroup = ({
  children,
  'aria-label': label,
  className,
}: ActionBarGroupProps) => {
  const { layout } = use(ActionBarLayout);
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a fieldset is for form fields, and these are actions
      role={label ? 'group' : undefined}
      aria-label={label}
      data-slot="action-bar-group"
      className={actionBar.group({ layout, className })}
    >
      {children}
    </div>
  );
};

export interface ActionBarPrimaryProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'children' | 'type' | 'slot' | 'aria-label'
> {
  /** What it does ("File postmortem") */
  label: string;
  /**
   * What it says instead while `disabled`: what is still missing ("3 of 6
   * placed"). Pass it always, not only while it shows: the button keeps
   * room for both, and for 17 characters at least, so what it says can
   * change without its size
   */
  reason: string;
  /**
   * While the step can't be taken yet: quieter, it says the `reason`, a
   * press does nothing, and it keeps the focus (`aria-disabled`)
   */
  disabled?: boolean;
  /** The key the game binds to it, given to assistive technology */
  keys?: string;
}

/**
 * The one main step of a screen, in a framed `ActionBar`: at the end of
 * the row on the wide stage, across the full width under the tools held
 * upright. It keeps its place and its size while what it says changes.
 */
export const ActionBarPrimary = ({
  label,
  reason,
  disabled = false,
  keys,
  className,
  onClick,
  onPointerDown,
  'aria-keyshortcuts': shortcuts = keys,
  'aria-description': description,
  ...props
}: ActionBarPrimaryProps) => {
  const { layout } = use(ActionBarLayout);
  return (
    <div
      data-slot="action-bar-primary"
      className={actionBar.primary({ layout, className })}
    >
      <Button
        {...props}
        variant={disabled ? 'secondary' : 'primary'}
        className={actionBar.primaryButton({ layout })}
        aria-keyshortcuts={shortcuts}
        aria-disabled={disabled || undefined}
        aria-description={disabled ? label : description}
        onPointerDown={event => {
          event.stopPropagation();
          onPointerDown?.(event);
        }}
        onClick={event => {
          event.stopPropagation();
          if (!disabled) onClick?.(event);
        }}
      >
        <span className={actionBar.says({ layout })}>
          <span>{disabled ? reason : label}</span>
          <span aria-hidden className={actionBar.reserved()}>
            {disabled ? label : reason}
          </span>
        </span>
      </Button>
    </div>
  );
};

export interface ActionBarMenuProps {
  /** What the button says ("More"); it names the menu too */
  label: string;
  /**
   * Which icon, by name
   * @default 'more'
   */
  icon?: IconName;
  /**
   * The key the game binds to open it ("Esc"), shown in brackets after the
   * label as on an `ActionBarButton`
   */
  keys?: string;
  /**
   * That key for assistive technology, where its name there is another than
   * the one shown ("Escape" for "Esc"); `keys` if not given
   */
  'aria-keyshortcuts'?: string;
  /** Its `MenuItem`s, `MenuSwitch`es and `MenuDivider`s */
  children: ReactNode;
  /** Whether it is open, where the game holds that (to stop a clock) */
  open?: boolean;
  /** Called when it opens or closes */
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

/**
 * A button of an `ActionBar` that opens a menu of what the bar has no room
 * for: a sheet from the stage's bottom edge held upright, a small panel
 * above the bar on the wide stage. Escape, a press anywhere else and
 * choosing an action close it, and the focus goes back to the button. A
 * press anywhere else only closes it. While it is open the game's keys
 * (`useKeys`) are not heard.
 */
export const ActionBarMenu = ({
  label,
  icon = 'more',
  keys,
  'aria-keyshortcuts': shortcuts = keys,
  children,
  open,
  onOpenChange,
  className,
}: ActionBarMenuProps) => (
  <Menu
    clearOf="[data-slot=action-bar]"
    open={open}
    onOpenChange={onOpenChange}
    trigger={
      <Action
        kind="action-bar-menu"
        icon={icon}
        label={label}
        keys={keys}
        aria-keyshortcuts={shortcuts}
        className={className}
      />
    }
  >
    {children}
  </Menu>
);
