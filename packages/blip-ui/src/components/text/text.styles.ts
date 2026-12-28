import { LARGE } from '../../foundations/text-size';
import { type ClassValue, cva } from '../../utils/styles';
import type { TextProps } from './text';

export const text = {
  heading: cva({ base: 'm-0 font-semibold text-(--bui-heading)' }),
  title: cva({
    base: 'absolute inset-x-0 m-0 grid justify-items-center gap-related text-center',
  }),
  titleText: cva({ base: 'sr-only' }),
  text: cva({
    base: 'm-0',
    variants: {
      variant: {
        hint: 'text-(--bui-muted)',
        call: [
          'font-semibold text-(--bui-primary)',
          'animate-bui-blink motion-reduce:animate-none',
        ],
      } satisfies Record<NonNullable<TextProps['variant']>, ClassValue>,
      size: {
        default: '',
        small: 'text-[0.85em]',
        large: LARGE,
      } satisfies Record<NonNullable<TextProps['size']>, ClassValue>,
      ground: {
        window: '',
        picture: 'bui-outlined',
      } satisfies Record<NonNullable<TextProps['ground']>, ClassValue>,
    },
    defaultVariants: { variant: 'hint', size: 'default', ground: 'window' },
  }),
};
