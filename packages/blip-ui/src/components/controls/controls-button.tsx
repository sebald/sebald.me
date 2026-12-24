'use client';

import {
  type ButtonHTMLAttributes,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  use,
} from 'react';

import { iconButton } from '../icon-button/icon-button.styles';
import { ControlsLayout } from './controls';

// As an `IconButton`'s: a tap stays with the control, and takes no focus,
// so Enter and Space are still the menu's after it
const keep = (event: PointerEvent) => event.stopPropagation();
const takeNoFocus = (event: MouseEvent) => event.preventDefault();

export interface ControlsButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'slot'
> {
  /** Its words, which are its name too: `Back to village` */
  children: ReactNode;
  /**
   * What it is, for `Controls` to place it: `leave` (the way back) goes to
   * the start, `system` to the end
   * @default 'leave'
   */
  slot?: 'leave' | 'system';
}

/**
 * A button of the controls in words alone, for a screen's way back on a
 * phone. Only the tall stage's bar shows it. On a wide stage it draws
 * nothing, touch or not: words have no room in a corner, and the way back is
 * the last item of the screen's window there. Put it in `Controls`: anywhere
 * else it draws nothing either.
 */
export const ControlsButton = ({
  slot = 'leave',
  className,
  onClick,
  children,
  ...props
}: ControlsButtonProps) => {
  const layout = use(ControlsLayout);
  if (layout !== 'bar') return null;
  return (
    <button
      type="button"
      data-slot="controls-button"
      slot={slot}
      className={iconButton.root({ layout, className })}
      onPointerDown={keep}
      onMouseDown={takeNoFocus}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        event.stopPropagation();
        onClick?.(event);
      }}
      {...props}
    >
      <span
        aria-hidden
        data-slot="cursor"
        className={iconButton.cursor({ layout })}
      />
      {children}
    </button>
  );
};
