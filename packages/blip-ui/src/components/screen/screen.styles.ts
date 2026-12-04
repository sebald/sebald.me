import { type ClassValue, cva } from '../../utils/styles';
import type { ScreenProps } from './screen';

export const screen = {
  root: cva({
    base: [
      // Fills the stage's layer, a column. `--s-bottom` keeps the content
      // clear of the bar of controls (0 on the wide stage); `--s-top` is
      // where a screen's title starts, in stage pixels as the title's own
      'absolute inset-0 flex min-h-0 flex-col gap-regular',
      '[--s-bottom:calc(var(--bui-bar)+--theme(--spacing-edge))] [--s-top:calc(var(--px)*8)]',
      'p-edge pb-(--s-bottom)',
      // A Notification after the screen lays its toast over the stage's
      // bottom edge: the column keeps clear of it, two lines of it; held
      // upright a picker's note hangs under the window, so three more
      'has-[+[data-slot=notification]]:[--s-bottom:calc(var(--bui-bar)+--theme(--spacing-edge)*2+1.7lh+--theme(--spacing-control)*2)]',
      'tall:has-[+[data-slot=notification]]:[--s-bottom:calc(var(--bui-bar)+--theme(--spacing-edge)*2+5.2lh+--theme(--spacing-control)*2)]',
      // The title is the column's first row, in the flow instead of drawn
      // at the stage's top: what follows starts under it, whatever its
      // height (a blurb, the tall stage's larger letters)
      'has-[>[data-slot=screen-title]]:pt-(--s-top) *:data-[slot=screen-title]:static',
      // A form has no scroll of its own: its window keeps its height, and a
      // menu window in the same column, which scrolls, takes the cut
      '*:data-[slot=window]:has-[[data-slot=form]]:shrink-0',
      // A window (or tabs) whose list has its position takes the column's height,
      // whatever it holds: narrowed, it never shrinks under the cursor
      '*:data-[slot=window]:has-[[data-positioned]]:flex-1 *:data-[slot=tabs]:has-[[data-positioned]]:flex-1',
    ],
    variants: {
      variant: {
        /**
         * A column from the top down. Its windows (and tabs) are as wide as
         * what is in them and centred on the stage, under its title if it
         * has one; held upright, as wide as the stage, for a thumb
         */
        default: [
          '*:data-[slot=window]:self-center *:data-[slot=tabs]:self-center',
          'tall:*:data-[slot=window]:w-full tall:*:data-[slot=tabs]:w-full',
        ],
        /** One group in the middle, its text centred */
        centered: 'items-center justify-center text-center',
        /**
         * Two windows: side by side on the wide stage, each as wide and as
         * tall as what is in it, at most the room under the title; upright,
         * one above the other as the column has them, as wide as the stage.
         * Each keeps its own title, legend and keys, and its list scrolls
         * in its own room
         */
        split: [
          // A third, flexible column takes the room the two leave, so the
          // title spans the stage and is centred on it, and a longer title
          // widens no window
          'grid grid-cols-[repeat(2,minmax(0,max-content))_1fr] grid-rows-[minmax(0,1fr)] not-tall:items-start gap-x-section',
          '*:data-[slot=window]:max-h-full tall:*:data-[slot=window]:w-full tall:*:data-[slot=tabs]:w-full',
          'has-[>[data-slot=screen-title]]:grid-rows-[auto_minmax(0,1fr)]',
          '*:data-[slot=screen-title]:col-span-full',
          'tall:flex',
        ],
      } satisfies Record<NonNullable<ScreenProps['variant']>, ClassValue>,
    },
    defaultVariants: { variant: 'default' },
  }),
};
