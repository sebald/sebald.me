import { cva } from '../../utils/styles';

/**
 * A game's own row of actions. Held upright it is a row of thumb-sized
 * buttons across the stage, each its icon over its label, sized in CSS
 * pixels like the bar of `Controls`; on a wide stage the buttons sit side
 * by side, icon beside label, `cursor-apart` from each other and the
 * first `cursor-column` in, so every button's cursor has its room
 * (`foundations/focus.mdx`).
 *
 * With their keys, five buttons are wider than the smallest wide stage: the
 * last goes onto a second line there rather than past the edge.
 *
 * Held upright a label too long for its share (File postmortem) wraps
 * onto a second line rather than push the bar past the stage, and a
 * toggle's lamp hangs right of its icon, where the label leaves room, so
 * icon and label stay centred.
 *
 * Focus is the menus' cursor three pixels left of the icon. Held upright
 * a button is at least 56 CSS pixels wide, so the next one's cursor, at a
 * thumb's size, has its room: half the 20 pixel icon, the cursor's 9 and
 * its 9 to the icon, twice that clear, half the next icon. A toggle's
 * state is its lamp, hollow while off and filled while on: a shape, not
 * only a colour (WCAG 1.4.1), and not yellow, which is the cursor's.
 */
export const actionBar = {
  root: cva({
    base: 'flex items-stretch',
    variants: {
      layout: {
        bar: 'w-full *:flex-auto',
        row: 'flex-wrap gap-x-cursor-apart pl-cursor-column',
      },
    },
    defaultVariants: { layout: 'row' },
  }),
  button: cva({
    base: [
      'group relative flex min-h-11 cursor-pointer items-center justify-center text-(--bui-muted) outline-none',
      'hover:text-(--bui-text-bright) active:text-(--bui-text-bright) aria-pressed:text-(--bui-text-bright)',
      'aria-disabled:cursor-default aria-disabled:bui-disabled aria-disabled:hover:text-(--bui-muted) aria-disabled:active:text-(--bui-muted)',
    ],
    variants: {
      layout: {
        bar: 'min-w-14 flex-col gap-related text-center text-[0.85em]',
        row: 'gap-related whitespace-nowrap',
      },
    },
    defaultVariants: { layout: 'row' },
  }),
  icon: cva({
    base: 'relative',
    variants: {
      layout: {
        // One height for all, the tallest icon's, so the labels share a line
        bar: 'flex h-5 items-center',
        row: '',
      },
    },
    defaultVariants: { layout: 'row' },
  }),
  cursor: cva({
    base: [
      'pointer-events-none absolute top-1/2 right-[calc(100%+--theme(--spacing-cursor))] -translate-y-1/2',
      'h-[calc(var(--bui-px)*5)] w-[calc(var(--bui-px)*3)] text-(--bui-primary) bui-point-right',
      'opacity-0 group-focus-visible:opacity-100',
    ],
  }),
  label: cva({
    base: 'flex items-center gap-related',
    variants: { layout: { bar: '', row: 'text-(--bui-text)' } },
    defaultVariants: { layout: 'row' },
  }),
  // Quieter than its label, and still read: 4.5:1 or more
  key: cva({ base: 'text-(--bui-muted)' }),
  lamp: cva({
    base: [
      'size-[calc(var(--bui-px)*3)] shrink-0 border-(length:--bui-px) border-current',
      'group-aria-pressed:bg-current',
    ],
    variants: {
      layout: {
        bar: 'absolute top-1/2 left-[calc(100%+--theme(--spacing-related))] -translate-y-1/2',
        row: '',
      },
    },
    defaultVariants: { layout: 'row' },
  }),
};
