import { type ClassValue, cva } from '../../utils/styles';
import type { PortraitProps } from './portrait';

export const PORTRAIT_PLACE =
  'has-[>[data-slot=portrait]]:flow-root *:data-[slot=portrait]:float-left *:data-[slot=portrait]:mr-regular';

export const portrait = {
  root: cva({
    base: [
      'relative box-border inline-block shrink-0 overflow-hidden bg-(--bui-ink) p-[calc(var(--px)*2)] align-top',
      'after:pointer-events-none after:absolute after:inset-0 after:shadow-[inset_0_0_0_var(--px)_var(--bui-frame-dim)] after:content-[""]',
      '[&>:where(svg,canvas)]:block [&>:where(svg,canvas)]:size-full [&>svg]:[shape-rendering:crispEdges]',
    ],
    variants: {
      size: {
        small: 'size-[calc(var(--px)*20)] text-[length:calc(var(--px)*10)]',
        medium: 'size-[calc(var(--px)*28)] text-[length:calc(var(--px)*16)]',
        large: 'size-[calc(var(--px)*44)] text-[length:calc(var(--px)*28)]',
      } satisfies Record<NonNullable<PortraitProps['size']>, ClassValue>,
      state: {
        speaking:
          'after:shadow-[inset_0_0_0_var(--px)_var(--bui-frame),inset_0_0_0_calc(var(--px)*2)_var(--bui-text-selected)]',
        fallen:
          'after:bg-[repeating-conic-gradient(var(--bui-ink)_0_25%,transparent_0_50%)] after:bg-[length:calc(var(--px)*2)_calc(var(--px)*2)] has-[>[data-slot=portrait-fallback]]:after:bg-[repeating-conic-gradient(var(--bui-ink)_0_25%,transparent_0_100%)]',
      } satisfies Record<NonNullable<PortraitProps['state']>, ClassValue>,
    },
    defaultVariants: { size: 'medium' },
  }),
  image: cva({
    base: 'block size-full object-cover [image-rendering:pixelated]',
  }),
  fallback: cva({
    base: 'flex size-full items-center justify-center bg-(--bui-surface-light) font-semibold text-(--bui-text-bright) uppercase',
  }),
};
