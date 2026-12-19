import { type ClassValue, cva } from '../../utils/styles';
import type { ScreenProps } from './screen';

export const screen = {
  root: cva({
    base: [
      'absolute inset-0 flex min-h-0 flex-col gap-regular',
      '[--s-bottom:calc(var(--bui-bar)+--theme(--spacing-edge))] [--s-top:calc(var(--px)*8)]',
      'p-edge pb-(--s-bottom)',
      'has-[>[data-slot=screen-title]]:pt-(--s-top) *:data-[slot=screen-title]:static',
      '*:data-[slot=screen-title]:-mx-edge',
      '*:data-[slot=window]:has-[[data-slot=form]]:shrink-0',
      '*:data-[slot=window]:has-[[data-positioned]]:flex-1 *:data-[slot=tabs]:has-[[data-positioned]]:flex-1',
    ],
    variants: {
      variant: {
        default: [
          '*:data-[slot=window]:self-center *:data-[slot=tabs]:self-center',
          'tall:*:data-[slot=window]:w-full tall:*:data-[slot=tabs]:w-full',
        ],
        centered: 'items-center justify-center text-center',
        split: [
          'grid grid-cols-[repeat(2,minmax(0,max-content))_1fr] grid-rows-[minmax(0,1fr)] not-tall:items-start gap-x-section',
          '*:data-[slot=window]:max-h-full tall:*:data-[slot=window]:w-full tall:*:data-[slot=tabs]:w-full',
          'has-[>[data-slot=screen-title]]:grid-rows-[auto_minmax(0,1fr)]',
          '*:data-[slot=screen-title]:col-span-full',
          'tall:flex',
        ],
      } satisfies Record<NonNullable<ScreenProps['variant']>, ClassValue>,
    },
    defaultVariants: { variant: 'default' },
  }),
};
