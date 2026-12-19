import { cva } from '../../utils/styles';

export const iconButton = {
  root: cva({
    base: [
      'group relative flex min-h-11 min-w-11 cursor-pointer items-center justify-center outline-none',
      'disabled:cursor-default disabled:bui-disabled',
    ],
    variants: {
      layout: {
        corner: 'p-control hover:brightness-125',
        bar: 'gap-2 px-cursor-clear text-[0.85em] whitespace-nowrap text-(--bui-muted) active:text-(--bui-text-bright)',
      },
    },
    defaultVariants: { layout: 'corner' },
  }),
  cursor: cva({
    base: [
      'pointer-events-none absolute top-1/2 -translate-y-1/2',
      'h-[calc(var(--bui-px)*5)] w-[calc(var(--bui-px)*3)] text-(--bui-primary) bui-point-right',
      'opacity-0 group-focus-visible:opacity-100',
    ],
    variants: {
      layout: {
        corner: 'right-[calc(100%+--theme(--spacing-cursor))]',
        bar: 'left-0',
      },
    },
    defaultVariants: { layout: 'corner' },
  }),
};
