import { type ClassValue, cva } from '../../utils/styles';
import type { PickerItemProps, PickerItemValueProps } from './picker';

/** Every row of a list in columns, or of one with a setting, takes the list's columns by subgrid */
const toRows = '*:col-span-full *:grid *:grid-cols-subgrid';
const toGroup = 'col-span-full grid-cols-subgrid gap-x-0';

/** The picker's parts, and the rail and description box beside it */
export const picker = {
  root: cva({
    base: 'flex min-h-0',
    variants: {
      /** With the cursor's place under the list: the list and its rail, then it */
      positioned: { true: 'flex-col' },
    },
  }),
  /** The list and its rail, over the position */
  body: cva({ base: 'flex min-h-0 flex-1' }),
  /**
   * The cursor's place, `3 of 12`: quiet and small, at the list's end
   * where values end, its figures keeping their width as it changes
   */
  position: cva({
    base: 'm-0 mt-related text-right text-[0.85em] text-(--bui-muted) tabular-nums',
  }),
  menu: cva({
    base: [
      'grid min-h-0 flex-1 content-start gap-joined overflow-y-auto',
      // The native scrollbar is off: the pixel one beside it shows the rest
      '[scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
      // A group after other items: room above it; not right under the
      // columns' names, which belong to the rows under them
      '*:data-[slot=picker-group]:not-first:not-data-trailing:not-data-leading:mt-regular',
      '[&>[data-slot=picker-header]+[data-slot=picker-group]]:mt-0',
      // With its position, the groups after the rows pinned to its bottom
      // (`Picker` marks them): the rows before take their height, the
      // room left goes above the first. Each on the surface, its room
      // above as padding, so no row shows through as it passes under;
      // lifted over the rows as the columns' names are
      'data-pinned:grid-rows-[repeat(var(--picker-lead),max-content)_1fr] data-pinned:auto-rows-max',
      '[&>[data-trailing]]:sticky [&>[data-trailing]]:bottom-(--picker-pinned) [&>[data-trailing]]:z-1 [&>[data-trailing]]:bg-(--bui-surface)',
      // The list's gap before each taken back into its padding: no gap
      // between them for a row to show through
      '[&>[data-trailing]]:-mt-joined [&>[data-trailing]]:pt-regular [&>[data-trailing=first]]:self-end',
      // The groups before the rows pinned to its top, over the columns'
      // names (`Picker` marks them, and puts the names under them): first
      // in the grid, on the surface, their room below as padding, the
      // list's gap after each taken back
      '[&>[data-leading]]:-order-1 [&>[data-leading]]:sticky [&>[data-leading]]:top-(--picker-top) [&>[data-leading]]:z-1 [&>[data-leading]]:bg-(--bui-surface)',
      '[&>[data-leading]]:mt-0 [&>[data-leading]]:-mb-joined [&>[data-leading]]:pb-regular',
    ],
    variants: {
      /**
       * In columns: the cursor's, the name's, then one per value
       * (`--picker-values` of them), each as wide as its widest value.
       * Every row and group takes the list's columns as its own, so a
       * value lines up with its column's other values and its header
       */
      columned: {
        true: [
          'grid-cols-[auto_minmax(0,1fr)_repeat(var(--picker-values),auto)]',
          // No gap between columns at any depth: a subgrid with a gap of
          // its own would shift its cells off the header's
          'gap-x-0',
          toRows,
        ],
        /**
         * With a setting: the cursor's, the label column (as wide as the
         * longest name), the values right after it, the room that is left;
         * every row takes them, so a value sits by its name on a phone's
         * stage too. The same chain as in columns, in the classes below
         */
        false: [
          'group/settings',
          'has-[[data-slot=setting]]:grid-cols-[auto_minmax(0,max-content)_auto_minmax(0,1fr)] has-[[data-slot=setting]]:gap-x-0',
          'has-[[data-slot=setting]]:*:col-span-full has-[[data-slot=setting]]:*:grid has-[[data-slot=setting]]:*:grid-cols-subgrid',
        ],
      },
    },
  }),
  /** A group's items, spaced as the menu's */
  group: cva({
    base: [
      'grid gap-joined',
      'group-has-[[data-slot=setting]]/settings:col-span-full group-has-[[data-slot=setting]]/settings:grid-cols-subgrid group-has-[[data-slot=setting]]/settings:gap-x-0',
      'group-has-[[data-slot=setting]]/settings:*:col-span-full group-has-[[data-slot=setting]]/settings:*:grid group-has-[[data-slot=setting]]/settings:*:grid-cols-subgrid',
    ],
    variants: {
      columned: { true: [toGroup, toRows] },
    },
  }),
  /**
   * A setting's row: its name in the label column, the value right after
   * it, where the list's values start. In columns the name has the row
   * and the value stays at its end
   */
  setting: cva({
    base: 'items-center',
    variants: {
      columned: {
        true: [
          'flex w-full gap-regular',
          // The value reaches into the row's right room, so it ends where
          // every value in a window ends; the row keeps its room, which a
          // neighbour's cursor needs
          '*:data-[slot=setting]:-mr-control',
        ],
        false: [
          'col-span-full grid grid-cols-subgrid',
          // Left in its column, the arrows a gap (`regular`) from the name
          // however long the longest label is
          '*:data-[slot=setting]:ml-regular *:data-[slot=setting]:justify-self-start',
        ],
      },
    },
  }),
  item: cva({
    base: [
      'group flex w-full items-center gap-cursor px-control py-joined text-left',
      // With a detail under its name, the cursor stays on the name's line
      'has-[[data-slot=picker-item-detail]]:items-start has-[[data-slot=picker-item-detail]]:*:data-[slot=cursor]:mt-[calc((1lh-var(--bui-px)*5)/2)]',
      // The cursor's row lit at once: moved by the arrows, list
      // navigation doesn't animate
      'cursor-pointer',
      // Focus is the cursor, in the primary colour, on this row (`cursor`)
      'outline-none',
      'aria-disabled:cursor-default',
      // Held upright, a row is a thumb's height
      'tall:min-h-11',
      // A setting's arrows bright, whatever the row's colour: never a
      // second yellow beside the cursor, whatever a game makes it
      '[&_[data-slot=step]]:text-(--bui-text-bright)',
      // With a setting in the list: the row takes its columns, the cursor
      // in the first, its text across the rest
      'group-has-[[data-slot=setting]]/settings:col-span-full group-has-[[data-slot=setting]]/settings:grid group-has-[[data-slot=setting]]/settings:grid-cols-subgrid group-has-[[data-slot=setting]]/settings:gap-0',
      'group-has-[[data-slot=setting]]/settings:*:data-[slot=cursor]:mr-cursor group-has-[[data-slot=setting]]/settings:*:data-cursor-target:col-[2/-1]',
    ],
    variants: {
      selected: {
        true: 'text-(--bui-text-selected)',
        false: 'text-(--bui-text-bright) hover:text-(--bui-text-selected)',
      },
      /**
       * Whether a setting's arrows show: on the cursor's row, where Left
       * and Right work, and on every row under a finger (the picker's own
       * input kind, so a touch on a laptop counts), the sign a tap steps it
       */
      stepsShown: {
        true: '',
        false: '[&_[data-slot=step]]:opacity-0',
      },
      variant: {
        default: '',
        /** The loud one */
        accent: 'text-(--bui-primary) hover:text-(--bui-primary-light)',
        /** It leaves: looks like any item, sounds like stepping back */
        back: '',
      } satisfies Record<NonNullable<PickerItemProps['variant']>, ClassValue>,
    },
    compoundVariants: [
      {
        selected: true,
        variant: 'accent',
        className: 'text-(--bui-primary-light)',
      },
    ],
    defaultVariants: { selected: false, stepsShown: true, variant: 'default' },
  }),
  /**
   * A row in columns: the cursor in the first, its text across the rest.
   * No gaps in the columns: the cursor's room is its margin, a value's its
   * padding, so each counts in its column's width the same in every row
   */
  itemColumned: cva({
    base: [
      'col-span-full grid grid-cols-subgrid gap-0',
      '*:data-[slot=cursor]:mr-cursor *:data-cursor-target:col-[2/-1]',
    ],
  }),
  /** The cursor: a stepped pixel triangle, in `--bui-px` like every control */
  cursor: cva({
    base: 'h-[calc(var(--bui-px)*5)] w-[calc(var(--bui-px)*3)] shrink-0',
    variants: {
      shown: { true: 'opacity-100', false: 'opacity-0' },
      // Held while a window about the row is open: hollow and quiet, the
      // keys are in that window (its own cursor is the bright one)
      held: {
        true: 'text-(--bui-muted) bui-point-right-hollow',
        false: 'text-(--bui-primary) bui-point-right',
      },
    },
    defaultVariants: { held: false },
  }),
  label: cva({
    // Dimmed or lit by a change of state, a short fade; its parts with it.
    // A word longer than the window breaks, so no row widens the list
    base: 'min-w-0 flex-1 wrap-anywhere transition-opacity duration-200 ease-bui-out',
    variants: {
      disabled: { true: 'bui-disabled' },
      /** A setting's, in a list with a label column: its name and value are cells of it */
      setting: { true: 'grid grid-cols-subgrid' },
    },
  }),
  /**
   * What holds an item's text, the label or an accent item's blinking
   * call: holding parts, a block of text. A tag follows the name's last
   * word, the value floats to the end of that line, the detail is a line
   * of its own under them. Without parts it stays plain text
   */
  parts: cva({
    base: [
      'has-[>[data-slot^=picker-item-],>[data-slot=tag]]:flow-root',
      '*:data-[slot=tag]:ml-related',
      '*:data-[slot=picker-item-value]:float-right *:data-[slot=picker-item-value]:pl-regular',
      // The value ends where a setting's does, every value in a window
      '*:data-[slot=picker-item-value]:-mr-control',
      '*:data-[slot=picker-item-detail]:block *:data-[slot=picker-item-detail]:clear-both',
      // A field after the name, the rest of the line
      'has-[>[data-slot=picker-item-field]]:flex has-[>[data-slot=picker-item-field]]:items-baseline',
      '*:data-[slot=picker-item-field]:ml-regular *:data-[slot=picker-item-field]:flex-1',
    ],
  }),
  /**
   * An item's text in columns, the label or an accent item's call: the
   * name (and its tag) in the name's column, each value in its own, a
   * detail a line of its own under them all
   */
  columns: cva({
    base: [
      'grid grid-cols-subgrid items-baseline',
      '*:data-[slot=picker-item-name]:min-w-0',
      '[&>[data-slot=picker-item-name]>[data-slot=tag]]:ml-related',
      // A row with no values (Back, a setting): its name across them all
      'not-has-[>[data-slot=picker-item-value]]:*:data-[slot=picker-item-name]:col-span-full',
      '*:data-[slot=picker-item-value]:pl-regular *:data-[slot=picker-item-value]:text-right',
      // The last column's value ends where a setting's does, every value
      // in a window
      '*:data-last-column:-mr-control',
      '*:data-[slot=picker-item-detail]:col-span-full',
      // A field after the name, the rest of the row
      'has-[>[data-slot=picker-item-name]>[data-slot=picker-item-field]]:*:data-[slot=picker-item-name]:flex',
      'has-[>[data-slot=picker-item-name]>[data-slot=picker-item-field]]:*:data-[slot=picker-item-name]:items-baseline',
      '[&>[data-slot=picker-item-name]>[data-slot=picker-item-field]]:ml-regular [&>[data-slot=picker-item-name]>[data-slot=picker-item-field]]:flex-1',
    ],
  }),
  /**
   * The columns' names over the list, quieter than the rows, each over its
   * column: the name's left, a value's right, as its values are
   */
  header: cva({
    base: [
      // Over a list that scrolls the names stay, the rows passing under
      // them; lifted over them, as a dimmed row is a layer of its own
      // (under the groups pinned over them, `--picker-top`, where there are)
      'sticky top-(--picker-top) z-1 bg-(--bui-surface)',
      'items-baseline px-control text-[0.85em] text-(--bui-muted)',
      '*:not-first:not-nth-2:pl-regular *:not-first:not-nth-2:text-right',
      '*:last:not-nth-2:-mr-control',
    ],
  }),
  /**
   * A field's look in a row, as a `TextField` has it: no ground, one
   * underline (`--ul`), dim, primary on the cursor's row as a focused
   * field's (its second cue), dim again while a window about the row
   * holds it; the text bright, the placeholder muted
   */
  field: cva({
    base: [
      'min-w-0 wrap-anywhere pb-joined',
      '[--ul:var(--bui-dim)] shadow-[inset_0_calc(var(--bui-px)*-1)_0_var(--ul)]',
      // Not while a window about the row has the keys: its field is the
      // bright one, the row's held cursor hollow
      'group-aria-[current=true]:not-in-[[inert]]:[--ul:var(--bui-primary)]',
    ],
    variants: {
      empty: {
        true: 'text-(--bui-muted)',
        false: 'text-(--bui-text-bright)',
      },
    },
  }),
  /** A second line: quieter and smaller, never the loud one's weight */
  detail: cva({ base: 'text-[0.85em] font-normal text-(--bui-muted)' }),
  /** A value at the row's end: its figures keep their width */
  value: cva({
    base: 'tabular-nums',
    variants: {
      variant: {
        default: '',
        // Only the colour, never a smaller size: the value floats, and a
        // float of other letters need not share the name's baseline
        progress: 'text-(--bui-muted)',
        // As an error's words: the price, not the row, is what is wrong
        short: 'text-(--bui-danger-light)',
      } satisfies Record<
        NonNullable<PickerItemValueProps['variant']>,
        ClassValue
      >,
    },
    defaultVariants: { variant: 'default' },
  }),
  /** The rail beside a list that does not fit: an arrow, a track, an arrow */
  rail: cva({
    base: 'ml-regular flex w-[calc(var(--bui-px)*5)] shrink-0 flex-col items-center',
    variants: { shown: { true: '', false: 'invisible' } },
  }),
  arrow: cva({
    base: 'h-[calc(var(--bui-px)*3)] w-[calc(var(--bui-px)*5)] shrink-0',
    variants: {
      up: {
        true: 'bui-point-up',
        false: 'bui-point-down',
      },
      more: {
        true: 'text-(--bui-text)',
        false: 'text-(--bui-empty-dots)',
      },
    },
  }),
  track: cva({
    base: 'relative my-joined w-(--bui-px) flex-1 bg-(--bui-empty-dots)',
  }),
  thumb: cva({ base: 'absolute inset-x-0 bg-(--bui-neutral)' }),
  /** A window about one row, hung from it over the menu */
  window: cva({
    base: 'absolute z-(--bui-layer-dialog) w-max max-w-[calc(var(--px)*312)] outline-none',
    variants: {
      // Measured first, unseen, then placed
      placed: { true: 'visible', false: 'invisible' },
    },
  }),
  /** Behind it, the stage: a tap there closes it */
  outside: cva({ base: 'absolute inset-0 z-(--bui-layer-dialog)' }),
  /** The description box beside the menu's window */
  note: cva({
    base: 'pointer-events-none absolute z-(--bui-layer-note) text-[0.85em] leading-[1.35] text-balance',
  }),
  /** Its words; an item's refusal in an error's colour */
  noteText: cva({
    base: 'm-0',
    variants: { refused: { true: 'text-(--bui-danger-light)', false: '' } },
  }),
};
