import { type ClassValue, cva } from '../../utils/styles';
import type { PortraitProps } from './portrait';

/**
 * How a parent holds a portrait among its words (`Line`, `SpeechBubble`),
 * by its `data-slot` and only when one is there: it stands at their start,
 * the words running on beside and under it
 */
export const PORTRAIT_PLACE =
  'has-[>[data-slot=portrait]]:flow-root *:data-[slot=portrait]:float-left *:data-[slot=portrait]:mr-regular';

/**
 * A portrait's parts, all in stage pixels (`--px`) so the frame's lines are
 * whole pixels at every scale. The frame is the root's `::after`, drawn over
 * the art so a picture never covers it.
 */
export const portrait = {
  root: cva({
    // Two pixels of ink round the art: the frame's line and the gap it
    // leaves, which a speaking portrait's second line fills
    base: [
      'relative box-border inline-block shrink-0 overflow-hidden bg-(--bui-ink) p-[calc(var(--px)*2)] align-top',
      'after:pointer-events-none after:absolute after:inset-0 after:shadow-[inset_0_0_0_var(--px)_var(--bui-frame-dim)] after:content-[""]',
      // Drawn art fills the frame; a picture file is `PortraitImage`'s
      '[&>:where(svg,canvas)]:block [&>:where(svg,canvas)]:size-full [&>svg]:[shape-rendering:crispEdges]',
    ],
    variants: {
      /** How much room: the art is 16, 24 or 40 stage pixels square inside the frame */
      size: {
        small: 'size-[calc(var(--px)*20)] text-[length:calc(var(--px)*10)]',
        medium: 'size-[calc(var(--px)*28)] text-[length:calc(var(--px)*16)]',
        large: 'size-[calc(var(--px)*44)] text-[length:calc(var(--px)*28)]',
      } satisfies Record<NonNullable<PortraitProps['size']>, ClassValue>,
      /** The state, told in the frame's line or a texture, never by colour alone */
      state: {
        // A second line inside the first, both bright: twice as thick
        speaking:
          'after:shadow-[inset_0_0_0_var(--px)_var(--bui-frame),inset_0_0_0_calc(var(--px)*2)_var(--bui-text-selected)]',
        // A checkerboard of ink over the art, a pixel to a square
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
