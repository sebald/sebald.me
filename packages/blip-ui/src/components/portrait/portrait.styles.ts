import { type ClassValue, cva } from '../../utils/styles';
import type { PortraitProps } from './portrait';

/**
 * A portrait's parts: the frame the art sits in, the art itself (whatever
 * the game passes: an `img`, an `svg`, a canvas), the fallback's initials,
 * and what a state or a side draws over the art. All in stage pixels
 * (`--px`), so the frame's lines are whole pixels at every scale.
 */
export const portrait = {
  root: cva({
    // Two pixels of ink round the art: the frame's line and the gap it
    // leaves, which a speaking portrait's second line fills
    base: [
      'relative box-border inline-block shrink-0 overflow-hidden bg-(--bui-ink) p-[calc(var(--px)*2)] align-top',
      // The art, whatever it is, fills the frame and keeps its hard edges
      '[&>:where(img,svg,canvas,video)]:block [&>:where(img,svg,canvas,video)]:size-full [&_img]:object-cover [&_img]:[image-rendering:pixelated] [&_svg]:[shape-rendering:crispEdges]',
    ],
    variants: {
      /** How much room: the art is 16, 24 or 40 stage pixels square inside the frame */
      size: {
        small: 'size-[calc(var(--px)*20)] text-[0.75em]',
        medium: 'size-[calc(var(--px)*28)] text-[1em]',
        large: 'size-[calc(var(--px)*44)] text-[2em]',
      } satisfies Record<NonNullable<PortraitProps['size']>, ClassValue>,
    },
    defaultVariants: { size: 'medium' },
  }),
  // The art's own part, when it is a picture file
  image: cva({
    base: 'block size-full object-cover [image-rendering:pixelated]',
  }),
  // Shown while the picture loads, or when there is none: the initials
  fallback: cva({
    base: 'flex size-full items-center justify-center bg-(--bui-surface-light) font-semibold text-(--bui-text-bright) uppercase',
  }),
  // The frame, drawn over the art so a picture never covers it
  frame: cva({
    base: 'pointer-events-none absolute inset-0 shadow-[inset_0_0_0_var(--px)_var(--bui-frame-dim)]',
    variants: {
      /** The state, told in the frame's line and a texture, never by colour alone */
      state: {
        // A second line inside the first, both bright: twice as thick
        speaking:
          'shadow-[inset_0_0_0_var(--px)_var(--bui-frame),inset_0_0_0_calc(var(--px)*2)_var(--bui-text-selected)]',
        // A checkerboard of ink over the art, a pixel to a square
        fallen:
          'bg-[repeating-conic-gradient(var(--bui-ink)_0_25%,transparent_0_50%)] bg-[length:calc(var(--px)*2)_calc(var(--px)*2)]',
      } satisfies Record<NonNullable<PortraitProps['state']>, ClassValue>,
    },
  }),
  // The side's mark on the art's corner, a square as a `Line`'s, ringed in ink
  mark: cva({
    base: 'pointer-events-none absolute bottom-[calc(var(--px)*3)] left-[calc(var(--px)*3)] size-[calc(var(--px)*3)] shadow-[0_0_0_var(--px)_var(--bui-ink)]',
    variants: {
      /** Whose: the gold of the side the screen is about, the ember of the other */
      variant: {
        primary: 'bg-(--bui-primary)',
        secondary: 'bg-(--bui-secondary)',
      } satisfies Record<NonNullable<PortraitProps['variant']>, ClassValue>,
    },
  }),
};
