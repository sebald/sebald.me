import { type ClassValue, cva } from '../../utils/styles';
import type { PickerItemProps, PickerItemValueProps } from './picker';

const toRows = '*:col-span-full *:grid *:grid-cols-subgrid';
const toGroup = 'col-span-full grid-cols-subgrid gap-x-0';

export const picker = {
  root: cva({
    base: 'flex min-h-0',
    variants: {
      positioned: { true: 'flex-col' },
    },
  }),
  body: cva({ base: 'flex min-h-0 flex-1' }),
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
      columned: {
        true: [
          'grid-cols-[auto_minmax(0,1fr)_repeat(var(--picker-values),auto)]',
          // No gap between columns at any depth: a subgrid with a gap of
          // its own would shift its cells off the header's
          'gap-x-0',
          toRows,
        ],
        false: [
          'group/settings',
          'has-[[data-slot=setting]]:grid-cols-[auto_minmax(0,max-content)_auto_minmax(0,1fr)] has-[[data-slot=setting]]:gap-x-0',
          'has-[[data-slot=setting]]:*:col-span-full has-[[data-slot=setting]]:*:grid has-[[data-slot=setting]]:*:grid-cols-subgrid',
        ],
      },
    },
  }),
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
      'has-[[data-slot=picker-item-detail]]:items-start has-[[data-slot=picker-item-detail]]:*:data-[slot=cursor]:mt-[calc((1lh-var(--bui-px)*5)/2)]',
      // The cursor's row lit at once: moved by the arrows, list
      // navigation doesn't animate
      'cursor-pointer',
      'outline-none',
      'aria-disabled:cursor-default',
      'tall:min-h-11',
      // A setting's arrows bright, whatever the row's colour: never a
      // second yellow beside the cursor, whatever a game makes it
      '[&_[data-slot=step]]:text-(--bui-text-bright)',
      'group-has-[[data-slot=setting]]/settings:col-span-full group-has-[[data-slot=setting]]/settings:grid group-has-[[data-slot=setting]]/settings:grid-cols-subgrid group-has-[[data-slot=setting]]/settings:gap-0',
      'group-has-[[data-slot=setting]]/settings:*:data-[slot=cursor]:mr-cursor group-has-[[data-slot=setting]]/settings:*:data-cursor-target:col-[2/-1]',
    ],
    variants: {
      selected: {
        true: 'text-(--bui-text-selected)',
        false: 'text-(--bui-text-bright) hover:text-(--bui-text-selected)',
      },
      // A row that lights up reads as one to choose: the cursor beside it
      // says where the player is. After `selected`, whose colours it takes back
      disabled: {
        true: 'text-(--bui-text-bright) hover:text-(--bui-text-bright)',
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
      /**
       * Under a finger, no cursor and no room for one: the row starts on
       * the title's edge. `touch:` as well, so a tap on a touch laptop
       * moves no row
       */
      flush: { true: 'touch:pl-0' },
      /** Its window is open: without its hollow cursor, the brighter text says so */
      held: { true: '' },
      variant: {
        default: '',
        accent: 'text-(--bui-primary) hover:text-(--bui-primary-light)',
        back: '',
      } satisfies Record<NonNullable<PickerItemProps['variant']>, ClassValue>,
    },
    compoundVariants: [
      {
        selected: true,
        variant: 'accent',
        className: 'text-(--bui-primary-light)',
      },
      {
        flush: true,
        held: true,
        className: 'touch:text-(--bui-text-selected)',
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
      flush: { true: 'touch:hidden' },
    },
    defaultVariants: { held: false },
  }),
  label: cva({
    // Dimmed or lit by a change of state, a short fade; its parts with it.
    // A word longer than the window breaks, so no row widens the list
    base: 'min-w-0 flex-1 wrap-anywhere transition-opacity duration-200 ease-bui-out',
    variants: {
      disabled: { true: 'bui-disabled' },
      /**
       * Under a finger, its note open: faded like the rows around it,
       * nothing would say which one the note is about
       */
      noted: { true: '' },
      setting: { true: 'grid grid-cols-subgrid' },
    },
    compoundVariants: [
      {
        disabled: true,
        noted: true,
        className:
          'touch:text-(--bui-muted) touch:opacity-100 touch:filter-none',
      },
    ],
  }),
  parts: cva({
    base: [
      'has-[>[data-slot^=picker-item-],>[data-slot=tag]]:flow-root',
      '*:data-[slot=tag]:ml-related',
      '*:data-[slot=picker-item-value]:float-right *:data-[slot=picker-item-value]:pl-regular',
      '*:data-[slot=picker-item-value]:-mr-control',
      '*:data-[slot=picker-item-detail]:block *:data-[slot=picker-item-detail]:clear-both',
      'has-[>[data-slot=picker-item-field]]:flex has-[>[data-slot=picker-item-field]]:items-baseline',
      '*:data-[slot=picker-item-field]:ml-regular *:data-[slot=picker-item-field]:flex-1',
    ],
  }),
  columns: cva({
    base: [
      'grid grid-cols-subgrid items-baseline',
      '*:data-[slot=picker-item-name]:min-w-0',
      '[&>[data-slot=picker-item-name]>[data-slot=tag]]:ml-related',
      'not-has-[>[data-slot=picker-item-value]]:*:data-[slot=picker-item-name]:col-span-full',
      '*:data-[slot=picker-item-value]:pl-regular *:data-[slot=picker-item-value]:text-right',
      '*:data-last-column:-mr-control',
      '*:data-[slot=picker-item-detail]:col-span-full',
      'has-[>[data-slot=picker-item-name]>[data-slot=picker-item-field]]:*:data-[slot=picker-item-name]:flex',
      'has-[>[data-slot=picker-item-name]>[data-slot=picker-item-field]]:*:data-[slot=picker-item-name]:items-baseline',
      '[&>[data-slot=picker-item-name]>[data-slot=picker-item-field]]:ml-regular [&>[data-slot=picker-item-name]>[data-slot=picker-item-field]]:flex-1',
    ],
  }),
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
    variants: { flush: { true: 'touch:pl-0' } },
  }),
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
  detail: cva({ base: 'text-[0.85em] font-normal text-(--bui-muted)' }),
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
  window: cva({
    base: 'absolute z-(--bui-layer-dialog) w-max max-w-[calc(var(--px)*312)] outline-none',
    variants: {
      // Measured first, unseen, then placed
      placed: { true: 'visible', false: 'invisible' },
    },
  }),
  outside: cva({ base: 'absolute inset-0 z-(--bui-layer-dialog)' }),
  note: cva({
    base: 'pointer-events-none absolute z-(--bui-layer-note) text-[0.85em] leading-[1.35] text-balance',
  }),
  noteText: cva({
    base: 'm-0',
    variants: { refused: { true: 'text-(--bui-danger-light)', false: '' } },
  }),
};
