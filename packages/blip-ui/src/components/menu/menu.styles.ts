import { cva } from '../../utils/styles';

/** Only its way in: it always has one out */
const AT_ONCE = 'not-data-ending-style:transition-none';

/**
 * A menu over the screen, the stage dimmed behind it. Held upright a sheet
 * along the stage's bottom edge, on a wide stage a small panel by the
 * button that opened it. The rows are a thumb's height on both, each with
 * the menus' cursor before its label and a switch's value at its end.
 */
export const menu = {
  scrim: cva({
    base: [
      'absolute inset-0 z-(--bui-layer-dialog) bg-(--bui-scrim)',
      'transition-opacity duration-200 ease-bui-out data-ending-style:duration-150 motion-reduce:transition-none',
      'data-starting-style:opacity-0',
      // Not when a row opened a dialog: it stays until the menu has gone, for
      // the dialog's own (`dialog.styles.ts`), and the stage is dimmed once
      '[:not(:has(>[data-slot=dialog]))>*>&]:data-ending-style:opacity-0',
      // On its way out a press goes through it to the button, and opens it again
      'data-closed:pointer-events-none',
    ],
    variants: { atOnce: { true: AT_ONCE } },
  }),
  positioner: cva({
    base: 'z-(--bui-layer-dialog) has-[>[data-closed]]:pointer-events-none',
  }),
  root: cva({
    base: [
      'relative isolate flex flex-col border-[length:calc(var(--bui-px)*2)] border-transparent leading-[1.35] text-(--bui-text-bright) outline-none',
      // The fade is over before the move: what lies behind shows through its
      // rows only for a moment
      'transition-[opacity,translate] duration-[100ms,200ms] ease-bui-out data-ending-style:duration-150 motion-reduce:transition-none',
      // By a few pixels, not from beyond the edge: opened by a key, the
      // browser would scroll the stage to the row that has the focus
      'data-starting-style:translate-y-[calc(var(--bui-px)*4)] data-starting-style:opacity-0',
      'data-ending-style:translate-y-[calc(var(--bui-px)*4)] data-ending-style:opacity-0',
    ],
    variants: {
      atOnce: { true: AT_ONCE },
      sheet: {
        // Never higher than what shows of a stage that is higher than its window
        true: 'max-h-[min(100dvh,calc(var(--stage-height)*1px))] border-x-0 border-t-(length:--bui-px) border-b-0',
        false: 'max-h-(--available-height) w-max max-w-(--available-width)',
      },
    },
  }),
  // The rows scroll, the frame round them doesn't
  rows: cva({ base: 'min-h-0 overflow-y-auto p-window' }),
  item: cva({
    base: [
      'group flex min-h-11 cursor-pointer items-center gap-cursor px-control outline-none',
      'data-highlighted:text-(--bui-text-selected)',
      'data-disabled:cursor-default',
    ],
  }),
  cursor: cva({
    base: [
      'h-[calc(var(--bui-px)*5)] w-[calc(var(--bui-px)*3)] shrink-0 text-(--bui-primary) bui-point-right',
      'opacity-0 group-data-highlighted:opacity-100',
    ],
  }),
  label: cva({ base: 'min-w-0 flex-1 group-data-disabled:bui-disabled' }),
  value: cva({
    base: 'pl-section text-(--bui-muted) group-data-disabled:bui-disabled',
  }),
  divider: cva({
    base: 'mx-control my-related h-(--bui-px) bg-(--bui-frame-dim)',
  }),
};
