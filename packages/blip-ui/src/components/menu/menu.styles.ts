import { cva } from '../../utils/styles';

/**
 * A menu over the screen, the stage dimmed behind it. Held upright a sheet
 * along the stage's bottom edge, on a wide stage a small panel by the
 * button that opened it. The rows are a thumb's height on both, each with
 * the menus' cursor before its label and a switch's value at its end.
 */
export const menu = {
  scrim: cva({
    base: 'absolute inset-0 z-(--bui-layer-dialog) bg-(--bui-scrim)',
  }),
  positioner: cva({ base: 'z-(--bui-layer-dialog)' }),
  root: cva({
    base: [
      'overflow-y-auto border-(length:--bui-px) border-(--bui-surface-light) bg-(--bui-surface) p-window leading-[1.35] text-(--bui-text-bright) outline-none',
      'transition-opacity duration-150 ease-bui-out data-starting-style:opacity-0 motion-reduce:transition-none',
    ],
    variants: {
      sheet: {
        // Never higher than what shows of a stage that is higher than its window
        true: 'max-h-[min(100dvh,calc(var(--stage-height)*1px))] border-x-0 border-b-0',
        false: 'max-h-(--available-height) w-max max-w-(--available-width)',
      },
    },
  }),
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
    base: 'mx-control my-related h-(--bui-px) bg-(--bui-surface-light)',
  }),
};
