import { cva } from '../../utils/styles';

export const notification = {
  root: cva({
    base: 'pointer-events-none absolute z-(--bui-layer-controls) flex justify-center',
    variants: {
      top: {
        false: 'inset-x-edge bottom-(--bui-bar)',
        true: 'inset-x-[max(--theme(--spacing-edge),var(--bui-controls-end))] top-0',
      },
    },
    defaultVariants: { top: false },
  }),
  message: cva({
    base: [
      'm-0 w-fit max-w-full text-center text-[0.85em]',
      'transition-[opacity,translate] duration-200 ease-bui-out',
      'starting:opacity-0 motion-reduce:transition-none',
    ],
    variants: {
      top: {
        false: 'starting:translate-y-[calc(var(--bui-px)*4)]',
        true: 'starting:-translate-y-[calc(var(--bui-px)*4)]',
      },
    },
    defaultVariants: { top: false },
  }),
  drawer: cva({ base: 'relative flex' }),
  ring: cva({
    base: 'absolute',
    variants: { top: { true: '-scale-y-100', false: '' } },
  }),
  body: cva({
    base: 'relative flex-1 bg-(--bui-surface) px-control-x py-control text-(--bui-text-bright)',
  }),
};
