import { LARGE } from '../../foundations/text-size';
import { type ClassValue, cva } from '../../utils/styles';
import type { WindowProps } from './window';

export const window = {
  // As wide as what is in it, never wider than its container: a box that
  // hugs its rows, as a game's menu does, not one that fills the stage.
  // The parent widens it where it should (a `Dialog`, a `Screen` held
  // upright). In a bounded column (a `Screen`) it may get less room than
  // it would take: `min-h-0` lets it, and its menu takes the cut by
  // scrolling
  root: cva({
    base: 'relative flex min-h-0 w-fit max-w-full flex-col',
    variants: {
      size: { default: '', large: LARGE } satisfies Record<
        NonNullable<WindowProps['size']>,
        ClassValue
      >,
    },
    defaultVariants: { size: 'default' },
  }),
  ring: cva({ base: 'absolute' }),
  body: cva({
    base: [
      'relative flex min-h-0 flex-1 flex-col bg-(--bui-surface) leading-[1.35] text-(--bui-text)',
      'p-window',
      '[&>[data-slot=title]+*]:mt-regular',
      '*:data-[slot=actions]:mt-regular *:data-[slot=actions]:has-[>[data-slot=button]]:mt-section',
      '*:data-[slot=legend]:mt-auto *:data-[slot=legend]:pt-regular *:data-[slot=legend]:text-right',
    ],
  }),
  /**
   * The legend's own look; where it sits is its parent's (a window's
   * body, the stage). Words the player reads, so muted, 5.78:1 on the
   * window (dim, 3.05:1, is under the 4.5:1 small text needs); each key
   * brighter, so the keys stand out; the dots between them, which are
   * not read, dim
   */
  legend: cva({ base: 'text-[0.75em] text-(--bui-muted)' }),
  key: cva({ base: 'text-(--bui-text)' }),
  separator: cva({ base: 'text-(--bui-dim)' }),
};
