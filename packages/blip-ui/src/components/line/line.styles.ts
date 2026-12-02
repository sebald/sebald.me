import { type ClassValue, cva } from '../../utils/styles';
import type { LineProps } from './line';

export const line = {
  line: cva({
    base: 'm-0 flex items-start gap-related',
    variants: { past: { true: 'text-(--bui-muted)' } },
  }),
  // The words; a portrait among them (`data-slot`) stands at their start,
  // the words running on beside and under it
  text: cva({
    base: 'flow-root *:data-[slot=portrait]:float-left *:data-[slot=portrait]:mr-regular',
  }),
  mark: cva({
    base: 'mt-[0.4em] inline-block size-[0.55em] shrink-0',
    variants: {
      /** Whose mark: the gold of the side the screen is about, the ember of the other */
      variant: {
        primary: 'bg-(--bui-primary)',
        secondary: 'bg-(--bui-secondary)',
      } satisfies Record<NonNullable<LineProps['variant']>, ClassValue>,
    },
    defaultVariants: { variant: 'primary' },
  }),
};
