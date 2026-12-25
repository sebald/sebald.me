import { type ClassValue, cva } from '../../utils/styles';
import type { StampProps } from './stamp';

type Variants = Record<NonNullable<StampProps['variant']>, ClassValue>;

export const stamp = {
  root: cva({
    base: 'block',
    variants: {
      variant: {
        danger: 'text-(--bui-danger)',
        primary: 'text-(--bui-primary)',
      } satisfies Variants,
    },
    defaultVariants: { variant: 'danger' },
  }),
  ground: cva({ base: 'fill-(--bui-ink)' }),
  ink: cva({ base: 'fill-current' }),
  light: cva({
    variants: {
      variant: {
        danger: 'fill-(--bui-danger-light)',
        primary: 'fill-(--bui-primary-light)',
      } satisfies Variants,
    },
    defaultVariants: { variant: 'danger' },
  }),
};
