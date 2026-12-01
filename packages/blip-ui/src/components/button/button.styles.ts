import { type ClassValue, cva } from '../../utils/styles';
import type { ButtonProps } from './button';

/**
 * A choice as a game draws one: its word, no box. Focused, the menus'
 * cursor stands left of it, the same as on a `Picker` row; hover and focus
 * turn the word `--bui-text-selected`. The weight is the word's colour
 * alone (`primary` bright, `secondary` the window's text, `destructive`
 * the danger colour), because a box that tells "button" is a web
 * convention, and a game's menu shows what can be chosen by its cursor.
 *
 * The cursor sits outside the word, so the button keeps its size, and a
 * row of buttons leaves it room (`Actions`, `foundations/focus.mdx`). The
 * touch target is its height, 44 CSS pixels at least.
 *
 * The pixel is `--bui-px`, the stage's never finer than `--bui-min-px`.
 */
export const button = {
  root: cva({
    base: [
      '[--b-px:var(--bui-px)]',
      'group relative inline-flex cursor-pointer items-center border-0 bg-transparent p-0 align-middle outline-none',
      'disabled:cursor-default disabled:bui-disabled',
      'enabled:hover:text-(--bui-text-selected) focus-visible:text-(--bui-text-selected)',
    ],
    variants: {
      variant: {
        /** The main action: the brightest word on the window */
        primary: 'text-(--bui-text-bright)',
        /** Beside the main one: the window's own text */
        secondary: 'text-(--bui-text)',
        /** What can't be undone: the word in the danger colour */
        destructive: 'text-(--bui-danger-light)',
      } satisfies Record<NonNullable<ButtonProps['variant']>, ClassValue>,
      size: {
        /** A thumb's height, 44 CSS pixels at least */
        default: 'min-h-11 text-[1em]',
        /** Dense menus where a pointer aims */
        small: 'min-h-8 text-[0.85em]',
      } satisfies Record<NonNullable<ButtonProps['size']>, ClassValue>,
    },
    defaultVariants: { variant: 'primary', size: 'default' },
  }),
  /** The cursor: a stepped triangle as a Picker's, 3 seen pixels from the word */
  cursor: cva({
    base: [
      'pointer-events-none absolute top-1/2 right-[calc(100%+--theme(--spacing-cursor))] -translate-y-1/2',
      'h-[calc(var(--b-px)*5)] w-[calc(var(--b-px)*3)] text-(--bui-primary) bui-point-right',
      'opacity-0 group-focus-visible:opacity-100',
    ],
  }),
};
