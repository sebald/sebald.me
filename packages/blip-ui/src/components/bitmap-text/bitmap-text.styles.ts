import { type ClassValue, cva } from '../../utils/styles';
import type { BitmapTextProps } from './bitmap-text';

export const bitmapText = {
  root: cva({
    base: 'block overflow-visible',
    variants: {
      variant: {
        primary:
          '[--t-main:var(--bui-primary)] [--t-light:var(--bui-primary-light)] [--t-shade:var(--bui-primary-shade)]',
        neutral:
          '[--t-main:var(--bui-neutral)] [--t-light:var(--bui-neutral-light)] [--t-shade:var(--bui-neutral-shade)]',
        spark:
          '[--t-main:var(--bui-spark)] [--t-light:var(--bui-spark)] [--t-shade:var(--bui-primary)]',
      } satisfies Record<NonNullable<BitmapTextProps['variant']>, ClassValue>,
    },
    defaultVariants: { variant: 'primary' },
  }),
  ink: cva({ base: 'fill-(--bui-ink)' }),
  letter: cva({
    base: 'fill-(--t-main)',
    variants: {
      row: { light: 'fill-(--t-light)', main: '', shade: 'fill-(--t-shade)' },
    },
    defaultVariants: { row: 'main' },
  }),
};
