import { cva } from '../../utils/styles';

export const keyCap = {
  root: cva({
    base: [
      // Its line's size and font: a browser gives a `kbd` its own
      'inline-flex justify-center px-control [font-family:inherit] text-[length:inherit] leading-[1.2] font-normal whitespace-nowrap text-(--bui-muted)',
      'border-(length:--px) border-b-[calc(var(--px)*2)] border-(--bui-frame-dim)',
    ],
  }),
};
