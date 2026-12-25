import { type ClassValue, cva } from '../../utils/styles';
import type { DialogProps } from './dialog';

export const dialog = {
  /** The stage dimmed down to the bar of controls, and over the controls (`--bui-layer-dialog` to their `--bui-layer-controls`), which a tap only closes it from; the window in the middle */
  root: cva({
    base: [
      'absolute inset-x-0 top-0 bottom-(--bui-bar) z-(--bui-layer-dialog) flex items-center justify-center bg-(--bui-scrim) p-edge',
      // Opened from a menu, which is seen going under the window: until it has, its scrim is the one
      'in-[:has([data-slot=menu][data-closed])]:bg-transparent',
    ],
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
  /**
   * Tabs bring their window, so they take the dialog's width as its own
   * window does, and never more than its height: a page's `Content` gives
   * up the room and scrolls, its other parts keep theirs
   */
  tabs: cva({
    base: [
      'flex max-h-full flex-col *:data-[slot=tabs]:w-full',
      '[&_[data-slot=scroll-content]~[data-slot=actions]]:shrink-0',
    ],
  }),
};

export const scrollContent = {
  // It takes the room a short page leaves, so what follows it stands at the
  // window's foot, in one place as the tabs turn
  root: cva({ base: 'flex min-h-0 grow' }),
  view: cva({
    base: 'min-w-0 flex-1 overflow-y-auto outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
  }),
};
