import { type ClassValue, cva } from '../../utils/styles';
import type { ScreenProps } from './screen';

const UNDER = [
  // The way out hangs into the edge's inset, so the window keeps its room
  'has-[>[data-slot=way-out]]:pb-related',
  // Its face three stage pixels under the window's frame and level with its
  // left side, as seen: the ink round both can't be told from the stage
  '*:data-[slot=way-out]:justify-self-start *:data-[slot=way-out]:ml-[calc(var(--px)-var(--bui-px))]',
  '*:data-[slot=way-out]:mt-[calc(var(--px)*2-var(--bui-px)+--theme(--spacing-regular)*-1)]',
];

// With a way out (the wide stage only, upright it is in the bar) the column is
// a grid of three: the middle one as wide as the window, so the way out
// starts at the window's left edge, which a column of centred boxes has no
// name for. A row is as high as it would like, and the one with a list in it
// takes the cut
const WAY_OUT = [
  'has-[>[data-slot=way-out]]:grid',
  'has-[>[data-slot=way-out]]:grid-cols-[minmax(0,1fr)_minmax(0,max-content)_minmax(0,1fr)]',
  'has-[>[data-slot=way-out]]:auto-rows-[minmax(auto,max-content)]',
  // `shrink-0` and `flex-1` of the column mean nothing in a grid: a form's
  // window keeps its height, and one whose list has its position takes the
  // stage's, for the one window such a screen has
  '*:data-[slot=window]:has-[[data-slot=form]]:min-h-max',
  'has-[>[data-slot=way-out]]:has-[[data-positioned]]:grid-rows-[minmax(0,1fr)_auto]',
  'has-[>[data-slot=way-out]]:has-[>[data-slot=screen-title]]:has-[[data-positioned]]:grid-rows-[auto_minmax(0,1fr)_auto]',
  'has-[>[data-slot=way-out]]:*:col-start-2 has-[>[data-slot=way-out]]:*:data-[slot=screen-title]:col-span-full',
  'has-[>[data-slot=way-out]]:*:data-[slot=window]:self-stretch has-[>[data-slot=way-out]]:*:data-[slot=tabs]:self-stretch',
  UNDER,
];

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
      // The line under them keeps the edge's inset itself
      '*:data-[slot=screen-title]:-mx-edge',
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
          WAY_OUT,
          'has-[>[data-slot=way-out]]:content-start',
          '*:data-[slot=window]:self-center *:data-[slot=tabs]:self-center',
          'tall:*:data-[slot=window]:w-full tall:*:data-[slot=tabs]:w-full',
        ],
        centered: [
          'items-center justify-center text-center',
          WAY_OUT,
          'has-[>[data-slot=way-out]]:content-center',
        ],
        split: [
          // A third, flexible column takes the room the two leave, so the
          // title spans the stage and is centred on it, and a longer title
          // widens no window
          'grid grid-cols-[repeat(2,minmax(0,max-content))_1fr] grid-rows-[minmax(0,1fr)] not-tall:items-start gap-x-section',
          '*:data-[slot=window]:max-h-full tall:*:data-[slot=window]:w-full tall:*:data-[slot=tabs]:w-full',
          'has-[>[data-slot=screen-title]]:grid-rows-[auto_minmax(0,1fr)]',
          '*:data-[slot=screen-title]:col-span-full',
          'tall:flex',
          // Right under the first of the two, however high the second is: that
          // one reaches down beside it
          'has-[>[data-slot=way-out]]:grid-rows-[minmax(0,max-content)_minmax(auto,1fr)]',
          'has-[>[data-slot=way-out]]:has-[>[data-slot=screen-title]]:grid-rows-[auto_minmax(0,max-content)_minmax(auto,1fr)]',
          '*:data-[slot=way-out]:col-start-1 has-[>[data-slot=way-out]]:[&>:is([data-slot=window],[data-slot=tabs])~:is([data-slot=window],[data-slot=tabs])]:row-span-2',
          UNDER,
        ],
      } satisfies Record<NonNullable<ScreenProps['variant']>, ClassValue>,
    },
    defaultVariants: { variant: 'default' },
  }),
};
