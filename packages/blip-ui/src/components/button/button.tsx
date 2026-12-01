'use client';

import type { ButtonHTMLAttributes } from 'react';

import { button } from './button.styles';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * The action's weight: `primary` for the one action a screen is for,
   * `secondary` beside it, `destructive` for what can't be undone
   * @default 'primary'
   */
  variant?: 'primary' | 'secondary' | 'destructive';
  /**
   * `default` is a thumb's height (44 CSS pixels); `small` only where a
   * pointer aims
   * @default 'default'
   */
  size?: 'default' | 'small';
}

/**
 * A choice, for the actions a screen offers outside its menus: its word,
 * no box, as a game's menu has it. `primary` is the main action (the
 * brightest word), `secondary` beside it and `destructive` for what can't
 * be undone. Hover and focus turn the word white, and focused, the menus'
 * cursor points at it from the left.
 */
export const Button = ({
  variant,
  size,
  className,
  children,
  ...props
}: ButtonProps) => (
  <button
    type="button"
    data-slot="button"
    className={button.root({ variant, size, className })}
    {...props}
  >
    <span aria-hidden data-slot="cursor" className={button.cursor()} />
    <span data-cursor-target>{children}</span>
  </button>
);
