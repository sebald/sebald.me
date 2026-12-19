import { cva } from '../../utils/styles';

export const controls = {
  root: cva({
    base: [
      "flex items-center before:order-0 before:flex-1 before:content-['']",
      '[&>*]:order-1 [&>[slot=leave]]:order-first',
    ],
    variants: {
      layout: {
        bar: [
          'absolute inset-x-0 bottom-0 z-(--bui-layer-controls) h-(--bui-bar) px-2',
          'border-t border-(--bui-frame-dim) bg-(--bui-ground)',
          '[&>:not([slot=leave])]:flex-row-reverse',
          '[&>*+*]:ml-cursor',
        ],
        corner: [
          'pointer-events-none absolute inset-x-[calc(var(--px)*5)] top-[calc(var(--px)*5)] z-(--bui-layer-controls)',
          'left-[max(calc(var(--px)*5),--theme(--spacing-cursor-clear))] [&>*+*]:ml-cursor-column',
          '[&>*]:pointer-events-auto',
        ],
      },
    },
  }),
};
