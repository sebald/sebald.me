import { cva } from '../../utils/styles';

export const stage = {
  root: cva({
    base: [
      'relative overflow-hidden outline-none',
      'bg-(--bui-ground) font-(family-name:--bui-font) text-(--bui-text)',
      'select-none',
      'touch-manipulation [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none]',
    ],
  }),
  turned: cva({
    base: 'grid min-h-[60svh] place-content-center gap-2 bg-(--bui-ground) p-6 text-center text-sm text-(--bui-text)',
  }),
  layer: cva({
    base: [
      'absolute inset-x-0 animate-bui-enter motion-reduce:animate-none',
      'data-settled:transition-[top,height] data-settled:duration-250 data-settled:ease-bui-out motion-reduce:transition-none',
      '*:data-[slot=legend]:absolute *:data-[slot=legend]:right-regular *:data-[slot=legend]:bottom-regular *:data-[slot=legend]:text-right',
      'tall:*:data-[slot=legend]:inset-x-regular tall:*:data-[slot=legend]:bottom-[calc(var(--bui-bar)+--theme(--spacing-regular))] tall:*:data-[slot=legend]:text-center',
    ],
  }),
  center: cva({
    base: 'absolute inset-0 flex flex-col items-center justify-center gap-regular p-edge text-center',
  }),
};
