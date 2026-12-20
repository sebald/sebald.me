import { type ClassValue, cva } from '../../utils/styles';
import type { MeterProps } from './meter';

/**
 * The meter's parts. The variant sets the lit cells' ramp through `--m-*`
 * variables, so the parts' classes stay the same. A readout: drawn in
 * `--bui-px`, never finer than `--bui-min-px`, so a phone keeps it legible.
 */
export const meter = {
  root: cva({
    base: 'inline-flex items-center p-joined align-middle',
    variants: {
      size: {
        default: 'gap-related',
        compact: 'gap-joined',
      } satisfies Record<NonNullable<MeterProps['size']>, ClassValue>,
      variant: {
        primary:
          '[--m-light:var(--bui-primary-light)] [--m-mid:var(--bui-primary)] [--m-shade:var(--bui-primary-shade)]',
        secondary:
          '[--m-light:var(--bui-secondary-light)] [--m-mid:var(--bui-secondary)] [--m-shade:var(--bui-secondary-shade)]',
      } satisfies Record<NonNullable<MeterProps['variant']>, ClassValue>,
    },
    defaultVariants: { variant: 'primary', size: 'default' },
  }),
  cell: cva({
    base: 'relative inline-block shrink-0',
    variants: {
      state: {
        lit: [
          'shadow-[0_0_0_var(--bui-px)_var(--bui-ink)]',
          'bg-[linear-gradient(to_bottom,var(--m-light)_0_var(--bui-px),var(--m-mid)_var(--bui-px)_calc(100%-var(--bui-px)),var(--m-shade)_calc(100%-var(--bui-px))_100%)]',
        ],
        empty:
          'bg-(--bui-empty) shadow-[0_0_0_var(--bui-px)_var(--bui-ink),inset_0_0_0_var(--bui-px)_var(--bui-empty-dots)]',
      },
    },
  }),
  flash: cva({
    base: 'absolute inset-0 bg-(--m-light) [--blink-low:0] animate-bui-blink motion-reduce:hidden',
  }),
  dots: cva({
    base: [
      'absolute inset-joined',
      'bg-[repeating-conic-gradient(var(--bui-empty-dots)_0_25%,transparent_0_50%)]',
      'bg-size-[calc(var(--bui-px)*2)_calc(var(--bui-px)*2)]',
    ],
  }),
};
