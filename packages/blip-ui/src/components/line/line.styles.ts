import { type ClassValue, cva } from '../../utils/styles';
import { PORTRAIT_PLACE } from '../portrait/portrait.styles';
import type { LineProps } from './line';

export const line = {
  line: cva({
    base: 'm-0 flex items-start gap-related',
    variants: { past: { true: 'text-(--bui-muted)' } },
  }),
  text: cva({ base: PORTRAIT_PLACE }),
  mark: cva({
    base: 'mt-[0.4em] inline-block size-[0.55em] shrink-0',
    variants: {
      variant: {
        primary: 'bg-(--bui-primary)',
        secondary: 'bg-(--bui-secondary)',
      } satisfies Record<NonNullable<LineProps['variant']>, ClassValue>,
    },
    defaultVariants: { variant: 'primary' },
  }),
};
