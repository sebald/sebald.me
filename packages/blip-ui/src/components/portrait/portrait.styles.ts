import { type ClassValue, cva } from '../../utils/styles';
import type { PortraitProps } from './portrait';

export const PORTRAIT_PLACE =
  'has-[>[data-slot=portrait]]:flow-root *:data-[slot=portrait]:float-left *:data-[slot=portrait]:mr-regular *:data-[slot=portrait]:ml-joined';

/**
 * The frame, for every portrait and state: how thick its line is and its
 * colour at rest. A border and an outline, not shadows: browsers
 * round those down to whole device pixels, so no side is blurred or thicker
 * than another (measured at ratios 1 to 3 and scales 1 to 5)
 */
const FRAME =
  '[--portrait-line:var(--px)] [--portrait-colour:var(--bui-frame-dim)]';

/**
 * What a chosen one's line grows by: nothing, or a whole stage pixel where one
 * is thinner than 2 CSS pixels, as on a phone, and a single line is a hairline.
 * The factor makes it a step, never a part of a stage pixel
 */
export const GROW =
  '[--portrait-grow:clamp(0px,calc((2px-var(--px))*999),var(--px))]';

/** Over the border and, where it grows, outside the box, so nothing moves */
const CHOSEN = [
  GROW,
  'outline-solid outline-[length:calc(var(--portrait-line)+var(--portrait-grow))] outline-offset-[calc(var(--portrait-line)*-1)]',
];

/**
 * A portrait with its `Nameplate`, in a grid whose column for the art is named
 * `art`: the plate half over the portrait's lower edge and over all that lies on
 * it, wherever it is written. It doesn't widen the art's column.
 *
 * The plates are 90% as wide as the art, so a row of them is even whatever the
 * names. Only a name whose letters would have to get smaller for it takes more, up
 * to the whole width, with the least room beside it. On the tall stage a long one
 * keeps all its room, as long as there is any: the faces there are small
 */
export const PLATED = [
  '*:data-[slot=portrait]:col-start-[art] *:data-[slot=portrait]:row-start-1',
  '*:data-[slot=nameplate]:pointer-events-none *:data-[slot=nameplate]:z-1 *:data-[slot=nameplate]:order-1 *:data-[slot=nameplate]:col-start-[art] *:data-[slot=nameplate]:row-start-2 *:data-[slot=nameplate]:[--rise:0.5]',
  '*:data-[slot=nameplate]:w-full *:data-[slot=nameplate]:[contain-intrinsic-inline-size:0px]',
  '*:data-[slot=nameplate]:[--least:0.9] *:data-[slot=nameplate]:[--sides:var(--tight)] tall:*:data-[slot=nameplate]:[--sides:initial]',
  '*:data-[slot=nameplate]:[--most:var(--bui-nameplate-letters,min(0.85em,var(--bui-reading)))] tall:*:data-[slot=nameplate]:[--most:var(--bui-nameplate-letters,0.75em)]',
];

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
      variant: {
        primary: '[--portrait-colour:var(--bui-primary)]',
        secondary: '[--portrait-colour:var(--bui-secondary)]',
      } satisfies Record<NonNullable<PortraitProps['variant']>, ClassValue>,
      /** The state, told in the frame's line or a texture, never by colour alone */
      state: {
        speaking:
          '[--portrait-colour:var(--bui-text-selected)] outline-(length:--portrait-line) outline-(--bui-frame) outline-solid',
        fallen:
          'after:pointer-events-none after:absolute after:inset-0 after:content-[""] after:bg-[repeating-conic-gradient(var(--bui-ink)_0_25%,transparent_0_50%)] after:bg-[length:calc(var(--px)*2)_calc(var(--px)*2)] has-[>[data-slot=portrait-fallback]]:after:bg-[repeating-conic-gradient(var(--bui-ink)_0_25%,transparent_0_100%)]',
      } satisfies Record<NonNullable<PortraitProps['state']>, ClassValue>,
      chosen: {
        true: [
          CHOSEN,
          '[--portrait-colour:var(--bui-primary)] outline-(--portrait-colour)',
        ],
        // The border under it goes, or the gaps show it as a second line
        maybe: [
          CHOSEN,
          '[--portrait-colour:var(--bui-primary)] border-transparent outline-dashed outline-(--portrait-colour)',
        ],
      },
      blink: { true: '' },
      /** In a `Face`: what the pointer is on, and one that can't be picked */
      press: {
        on: 'group-hover/face:not-data-chosen:[--portrait-colour:var(--bui-muted)]',
        off: '*:bui-disabled',
      },
      dimmed: { true: '*:brightness-[0.55]' },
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
  named: cva({
    base: [
      'relative grid w-max grid-cols-[[art]_auto] content-start text-(--bui-text)',
      PLATED,
    ],
  }),
  list: cva({
    base: 'm-0 grid w-fit max-w-full list-none auto-cols-fr grid-flow-col gap-regular p-0',
  }),
  image: cva({
    base: 'block size-full object-cover [image-rendering:pixelated]',
  }),
  fallback: cva({
    base: 'flex size-full items-center justify-center bg-(--bui-surface-light) font-semibold text-(--bui-text-bright) uppercase',
  }),
};
