import { type ClassValue, cva } from '../../utils/styles';
import type { ActionBarProps } from './action-bar';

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
        bar: 'w-full',
        row: '',
      },
      variant: {
        plain: '',
        framed:
          '@container relative isolate w-full border-[length:calc(var(--bui-px)*2)] border-transparent',
      } satisfies Record<NonNullable<ActionBarProps['variant']>, ClassValue>,
    },
    compoundVariants: [
      { layout: 'bar', variant: 'plain', className: '*:flex-auto' },
      {
        layout: 'row',
        variant: 'plain',
        className: 'flex-wrap gap-x-cursor-apart pl-cursor-column',
      },
      {
        layout: 'bar',
        variant: 'framed',
        className:
          'flex-wrap gap-y-related border-x-0 border-t-(length:--bui-px) border-b-0 py-related',
      },
      // The first cursor is as far from the frame's line as from its icon. The
      // pixel inside the line is the room above, below and right of the tools
      {
        layout: 'row',
        variant: 'framed',
        className: [
          // More than fits goes onto a second line, not past the edge
          'flex-wrap items-center gap-y-related pl-cursor-column',
          // With no main step the last group takes the row's end, so the
          // panel is filled from both sides
          'not-has-[>[data-slot=action-bar-primary]]:*:last:ml-auto not-has-[>[data-slot=action-bar-primary]]:*:last:before:hidden not-has-[>[data-slot=action-bar-primary]]:pr-[calc(--theme(--spacing-window)-var(--bui-px))]',
        ],
      },
    ],
    defaultVariants: { layout: 'row', variant: 'plain' },
  }),
  group: cva({
    base: '',
    variants: {
      layout: {
        // Its tools share the bar's row with the other groups'
        bar: 'contents',
        // The line, then the room of the first tool's cursor
        row: [
          'flex items-center gap-x-cursor-apart',
          '[[data-slot=action-bar-group]+&]:relative [[data-slot=action-bar-group]+&]:ml-regular [[data-slot=action-bar-group]+&]:pl-cursor-column',
          '[[data-slot=action-bar-group]+&]:before:absolute [[data-slot=action-bar-group]+&]:before:inset-y-related [[data-slot=action-bar-group]+&]:before:left-0 [[data-slot=action-bar-group]+&]:before:w-(--bui-px) [[data-slot=action-bar-group]+&]:before:bg-(--bui-surface-light)',
        ],
      },
    },
    defaultVariants: { layout: 'row' },
  }),
  primary: cva({
    base: 'shrink-0',
    variants: {
      layout: {
        // Its cursor stands left of it, inside the panel
        bar: 'basis-full px-cursor-column',
        row: 'ml-auto pl-cursor-apart',
      },
    },
    defaultVariants: { layout: 'row' },
  }),
  primaryButton: cva({
    base: 'whitespace-nowrap',
    variants: { layout: { bar: 'w-full', row: '' } },
    defaultVariants: { layout: 'row' },
  }),
  // One cell for all it may say, so the button is as wide as the widest. On
  // the wide stage that is at least 17 characters, what a bar of five tools
  // leaves it at 3x: a label may change to any other that long ("It was the
  // Intern") and the button stays as it is. The font is monospaced
  says: cva({
    base: 'grid justify-items-center *:[grid-area:1/1]',
    variants: {
      layout: {
        bar: '',
        row: "before:invisible before:h-0 before:[grid-area:1/1] before:content-['00000000000000000']",
      },
    },
    defaultVariants: { layout: 'row' },
  }),
  reserved: cva({ base: 'invisible' }),
  button: cva({
    base: [
      'group relative flex min-h-11 cursor-pointer items-center justify-center text-(--bui-muted) outline-none',
      'hover:text-(--bui-text-bright) active:text-(--bui-text-bright) aria-pressed:text-(--bui-text-bright)',
      'aria-disabled:cursor-default aria-disabled:hover:text-(--bui-muted) aria-disabled:active:text-(--bui-muted)',
    ],
    variants: {
      layout: {
        bar: 'min-w-14 flex-col gap-related text-center text-[0.85em]',
        row: 'gap-related whitespace-nowrap',
      },
      framed: { true: '', false: '' },
    },
    compoundVariants: [
      // Even shares, whatever the labels' lengths
      { layout: 'bar', framed: true, className: 'flex-1' },
      // Too narrow for icons beside labels: over them, as held upright
      {
        layout: 'row',
        framed: true,
        className:
          'text-[0.85em] @max-[754px]:min-w-11 @max-[754px]:flex-col @max-[754px]:gap-joined',
      },
    ],
    defaultVariants: { layout: 'row', framed: false },
  }),
  // Disabled, the icon and the label are dimmed, never the button: it keeps
  // the focus, and its cursor has to stay as bright as any
  icon: cva({
    base: 'relative group-aria-disabled:*:not-data-[slot=cursor]:bui-disabled',
    variants: {
      layout: {
        // One height for all, the tallest icon's, so the labels share a line
        bar: 'flex h-5 items-center',
        row: '',
      },
      framed: { true: '', false: '' },
    },
    compoundVariants: [
      {
        layout: 'row',
        framed: true,
        className:
          '@max-[754px]:flex @max-[754px]:h-[calc(var(--bui-px)*8)] @max-[754px]:items-center',
      },
    ],
    defaultVariants: { layout: 'row', framed: false },
  }),
  cursor: cva({
    base: [
      'pointer-events-none absolute top-1/2 right-[calc(100%+--theme(--spacing-cursor))] -translate-y-1/2',
      'h-[calc(var(--bui-px)*5)] w-[calc(var(--bui-px)*3)] text-(--bui-primary) bui-point-right',
      'opacity-0 group-focus-visible:opacity-100',
    ],
  }),
  label: cva({
    base: 'flex items-center gap-related group-aria-disabled:bui-disabled',
    variants: { layout: { bar: '', row: 'text-(--bui-text)' } },
    defaultVariants: { layout: 'row' },
  }),
  // Quieter than its label, and still read: 4.5:1 or more. Hidden to make
  // room for a main step; with none, only where four tools and their keys
  // would wrap (measured in Postmortem's board, its text at its smallest)
  key: cva({
    base: 'text-(--bui-muted)',
    variants: {
      framed: {
        true: '@max-[342px]:hidden [[data-slot=action-bar]:has(>[data-slot=action-bar-primary])_&]:@max-[864px]:hidden',
        false: '',
      },
    },
    defaultVariants: { framed: false },
  }),
  lamp: cva({
    base: [
      'size-[calc(var(--bui-px)*3)] shrink-0 border-(length:--bui-px) border-current',
      'group-aria-pressed:bg-current',
    ],
    variants: {
      beside: {
        icon: 'absolute top-1/2 left-[calc(100%+--theme(--spacing-related))] -translate-y-1/2',
        label: '',
      },
      layout: { bar: '', row: '' },
      framed: { true: '', false: '' },
    },
    compoundVariants: [
      // A framed bar on a wide stage draws both, and shows the one that
      // goes with where the icon is: over the label, or beside it
      { beside: 'icon', layout: 'row', className: '@min-[754px]:hidden' },
      { beside: 'label', framed: true, className: '@max-[754px]:hidden' },
    ],
  }),
};
