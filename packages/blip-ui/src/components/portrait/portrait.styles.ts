import { type ClassValue, cva } from '../../utils/styles';
import type { PortraitProps } from './portrait';

export const PORTRAIT_PLACE =
  'has-[>[data-slot=portrait]]:flow-root *:data-[slot=portrait]:float-left *:data-[slot=portrait]:mr-regular *:data-[slot=portrait]:ml-joined';

/**
 * The frame, for every portrait and state: how thick its line is and its
 * colour at rest. Half a stage pixel, finer than the grid: beside
 * Postmortem's board a whole team stands in one row, where whole pixels left
 * no room between two faces. A border and an outline, not shadows: browsers
 * round those down to whole device pixels, so no side is blurred or thicker
 * than another (measured at ratios 1 to 3 and scales 1 to 5)
 */
const FRAME =
  '[--portrait-line:max(1px,calc(var(--px)*0.5))] [--portrait-colour:var(--bui-frame-dim)]';

/**
 * Over the border and as far again outside the box, so nothing moves: a
 * whole stage pixel, one line of one colour, never as thin as the border
 */
const THICK =
  'outline-solid outline-[length:max(2px,var(--px))] outline-offset-[calc(var(--portrait-line)*-1)]';

/** The art's box is its `size`; the frame lies round it and takes nothing from it */
export const portrait = {
  root: cva({
    base: [
      FRAME,
      'relative box-content inline-block shrink-0 overflow-hidden border-(length:--portrait-line) border-(--portrait-colour) bg-(--bui-surface-light) align-top',
      '[&>:where(svg,canvas)]:block [&>:where(svg,canvas)]:size-full [&>svg]:[shape-rendering:crispEdges]',
    ],
    variants: {
      size: {
        small: 'size-[calc(var(--px)*16)] text-[length:calc(var(--px)*10)]',
        compact: 'size-[calc(var(--px)*20)] text-[length:calc(var(--px)*13)]',
        medium: 'size-[calc(var(--px)*24)] text-[length:calc(var(--px)*16)]',
        large: 'size-[calc(var(--px)*48)] text-[length:calc(var(--px)*32)]',
        huge: 'size-[calc(var(--px)*72)] text-[length:calc(var(--px)*48)]',
      } satisfies Record<NonNullable<PortraitProps['size']>, ClassValue>,
      /** The state, told in the frame's line or a texture, never by colour alone */
      state: {
        speaking:
          '[--portrait-colour:var(--bui-text-selected)] outline-(length:--portrait-line) outline-(--bui-frame) outline-solid',
        fallen:
          'after:pointer-events-none after:absolute after:inset-0 after:content-[""] after:bg-[repeating-conic-gradient(var(--bui-ink)_0_25%,transparent_0_50%)] after:bg-[length:calc(var(--px)*2)_calc(var(--px)*2)] has-[>[data-slot=portrait-fallback]]:after:bg-[repeating-conic-gradient(var(--bui-ink)_0_25%,transparent_0_100%)]',
      } satisfies Record<NonNullable<PortraitProps['state']>, ClassValue>,
      chosen: {
        true: [
          THICK,
          '[--portrait-colour:var(--bui-primary)] outline-(--portrait-colour)',
        ],
      },
      blink: { true: '' },
    },
    compoundVariants: [
      {
        chosen: true,
        blink: true,
        className: 'animate-bui-frame-blink motion-reduce:animate-none',
      },
    ],
    defaultVariants: { size: 'medium' },
  }),
  image: cva({
    base: 'block size-full object-cover [image-rendering:pixelated]',
  }),
  fallback: cva({
    base: 'flex size-full items-center justify-center bg-(--bui-surface-light) font-semibold text-(--bui-text-bright) uppercase',
  }),
};
