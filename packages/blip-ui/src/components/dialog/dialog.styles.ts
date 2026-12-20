import { type ClassValue, cva } from '../../utils/styles';
import type { DialogProps } from './dialog';

export const dialog = {
  /** The stage dimmed down to the bar of controls, and over the controls (`--bui-layer-dialog` to their `--bui-layer-controls`), which a tap only closes it from; the window in the middle */
  root: cva({
    base: 'absolute inset-x-0 top-0 bottom-(--bui-bar) z-(--bui-layer-dialog) flex items-center justify-center bg-(--bui-scrim) p-edge',
  }),
  popup: cva({
    base: 'outline-none *:data-[slot=window]:w-full [&>[data-slot=window]>[data-slot=window-body]>[data-slot=actions]]:justify-center [&>[data-slot=window]>[data-slot=window-body]>[data-slot=actions]]:pl-0',
    variants: {
      size: {
        default: 'w-[70%] tall:w-full',
        large: 'w-full',
      } satisfies Record<NonNullable<DialogProps['size']>, ClassValue>,
    },
    defaultVariants: { size: 'default' },
  }),
};
