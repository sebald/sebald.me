import { type ClassValue, cva } from '../../utils/styles';
import type { ScreenProps } from './screen';

export const screen = {
  root: cva({
    base: [
      'absolute inset-0 flex min-h-0 flex-col gap-regular',
      '[--s-bottom:calc(var(--bui-bar)+--theme(--spacing-edge))] [--s-top:calc(var(--px)*8)]',
      'p-edge pb-(--s-bottom)',
      // The title is the column's first row, in the flow instead of drawn
      // at the stage's top: what follows starts under it, whatever its
      // height (a blurb, the tall stage's larger letters)
      'has-[>[data-slot=screen-title]]:pt-(--s-top) *:data-[slot=screen-title]:static',
      // It runs to the stage's sides, past the screen's own inset: its
      // letters are sized to the stage (`ScreenTitle`), not to the column.
      // The line under them keeps the inset
      '*:data-[slot=screen-title]:-mx-edge [&>[data-slot=screen-title]>p]:px-edge',
      // A form has no scroll of its own: its window keeps its height, and a
      // menu window in the same column, which scrolls, takes the cut
      '*:data-[slot=window]:has-[[data-slot=form]]:shrink-0',
      // A window (or tabs) whose list has its position takes the column's height,
      // whatever it holds: narrowed, it never shrinks under the cursor
      '*:data-[slot=window]:has-[[data-positioned]]:flex-1 *:data-[slot=tabs]:has-[[data-positioned]]:flex-1',
    ],
    variants: {
      variant: {
        default: [
          '*:data-[slot=window]:self-center *:data-[slot=tabs]:self-center',
          'tall:*:data-[slot=window]:w-full tall:*:data-[slot=tabs]:w-full',
        ],
        centered: 'items-center justify-center text-center',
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
