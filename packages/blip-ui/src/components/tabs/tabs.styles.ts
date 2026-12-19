import { cva } from '../../utils/styles';

export const tabs = {
  root: cva({
    base: [
      '[--t-ring:calc(var(--px)*3)] [--t-over:calc(var(--px)*4)] [--t-label:calc(var(--bui-px)*9)]',
      'grid min-h-0 w-fit max-w-full grid-rows-[auto_minmax(0,1fr)]',
    ],
  }),
  list: cva({ base: 'flex items-end [&>*+*]:-ml-(--px)' }),
  row: cva({
    base: ['flex items-end gap-related', 'ml-(--t-over)'],
  }),
  arrow: cva({
    base: [
      'flex h-[calc(var(--t-ring)+var(--t-label))] cursor-pointer items-center pt-(--t-ring) mb-(--t-over)',
      'text-(--bui-muted) hover:text-(--bui-text-bright)',
    ],
  }),
  tab: cva({
    base: [
      'cursor-pointer outline-none',
      'data-[disabled]:cursor-default data-[disabled]:bui-disabled',
      "touch:min-w-11 touch:justify-center touch:before:absolute touch:before:inset-x-0 touch:before:bottom-0 touch:before:h-11 touch:before:content-['']",
      '[--t-inline:calc(var(--t-ring)+--theme(--spacing-control-x))]',
      'group relative flex h-[calc(var(--t-ring)+var(--t-label))] items-center pt-(--t-ring) px-(--t-inline) mb-(--t-over)',
      'text-(--bui-muted) hover:text-(--bui-text-bright)',
      '[--t-frame:var(--bui-frame-dim)] [--t-inner:var(--bui-surface-shade)] [--t-face:var(--bui-surface-shade)] [--t-light:none]',
      'data-[active]:z-1 data-[active]:mb-0 data-[active]:h-[calc(var(--t-ring)+var(--t-label)+var(--t-over))] data-[active]:pb-(--t-over) data-[active]:text-(--bui-heading)',
      'data-[active]:[--t-frame:var(--bui-frame)] data-[active]:[--t-inner:var(--bui-frame-inner)] data-[active]:[--t-face:var(--bui-surface)]',
      'data-[active]:[--t-light:inset_0_var(--px)_0_var(--bui-surface-light)]',
      'data-[active]:[--t-below:calc(var(--px)-(--theme(--spacing-window)))]',
    ],
  }),
  ring: cva({ base: 'absolute' }),
  face: cva({
    base: 'absolute bg-(--t-face) shadow-(--t-light)',
  }),
  light: cva({ base: 'absolute hidden group-data-[active]:block' }),
  foot: cva({
    base: 'absolute bottom-0 hidden size-(--t-ring) group-data-[active]:block',
  }),
  label: cva({
    base: [
      'relative group-focus-visible:bui-focus-line',
      '*:data-[slot=tag]:ml-related',
    ],
  }),
  panel: cva({
    base: [
      'relative col-start-1 row-start-2 flex min-h-0 flex-col outline-none',
      '-mt-(--t-over)',
      'data-shut:invisible',
      'after:pointer-events-none after:absolute after:inset-0 after:content-[""] focus-visible:after:bui-focus',
    ],
  }),
};
