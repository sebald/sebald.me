import { type ClassValue, cva } from '../../utils/styles';
import type { StampProps } from './stamp';

export const stamp = {
  root: cva({
    base: 'block',
    variants: {
      variant: {
        danger: 'text-(--bui-danger)',
        primary: 'text-(--bui-primary)',
      } satisfies Record<NonNullable<StampProps['variant']>, ClassValue>,
    },
    defaultVariants: { variant: 'danger' },
  }),
  ink: cva({ base: 'fill-current' }),
  air: cva({ base: 'fill-(--bui-ink) opacity-70' }),
};
