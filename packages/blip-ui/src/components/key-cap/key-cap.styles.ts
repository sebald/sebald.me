import { cva } from '../../utils/styles';

export const keyCap = {
  root: cva({
    base: [
      // Its line's size and font: a browser gives a `kbd` its own
      'inline-flex min-w-[1.6em] justify-center px-joined [font-family:inherit] text-[length:inherit] leading-[1.1] font-normal whitespace-nowrap text-(--bui-muted)',
      // Half a stage pixel: a whole one is louder than the name it stands under.
      // It can't blur, a browser draws a border in whole device pixels
      '[--cap:max(1px,calc(var(--px)*0.5))] border-(length:--cap) border-b-[calc(var(--cap)*2)] border-(--bui-frame-dim)',
    ],
  }),
};
