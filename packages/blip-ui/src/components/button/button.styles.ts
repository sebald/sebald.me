import { type ClassValue, cva } from '../../utils/styles';
import type { ButtonProps } from './button';

/**
 * The button's parts: the ink line every sprite and window has, and the
 * key inside it. The variant sets the colours through `--b-*` variables,
 * so the parts' classes stay the same.
 *
 * A key is lit like the icons: a light row along its top, a shade row
 * along its bottom, the same thickness, so the label sits in the middle.
 * Pressed, the whole face goes a step darker with the shade along its
 * top, and nothing moves: a swap of the two rows alone was too small a
 * change for a click's tenth of a second and read as a blink.
 *
 * Focus is the menus' cursor, left of the button, the same on every
 * variant: a mark on the face would have to change with its colour. It
 * sits outside the box, so the button keeps its size: two pixels from the
 * ink, three from the face you see, as a menu's from its label. A row of
 * buttons leaves it room (`Actions`, `foundations/focus.mdx`).
 *
 * Among a window's choices (`look: 'word'`, told by the window) the box is
 * dropped: the word alone in the variant's colour, the same cursor three
 * pixels from it, white on hover and focus (the danger word keeps its colour: the cursor is
 * its focus cue). At least 44 CSS pixels wide as well as tall, the word at
 * the left edge, so the cursor stays 3 pixels from it.
 *
 * On a speech bubble's paper (`ground: 'paper'`, told by the bubble) the
 * window's colours would vanish: white is 1.1:1 there, the yellow cursor
 * 1.5:1. The word and its cursor are ink, and the word is underlined, since
 * what is said around it is ink too: a solid line and heavier letters for
 * the main one, dots and greyer letters for the one beside it. Hover and
 * focus make the line solid and thick.
 *
 * The pixel is `--bui-px`, the stage's never finer than `--bui-min-px`:
 * on a phone's tall stage a stage pixel is barely more than one CSS
 * pixel, and the ink, the steps and the bevel would thin to nothing.
 */
export const button = {
  root: cva({
    base: [
      '[--b-px:var(--bui-px)]',
      'group relative cursor-pointer border-0 bg-transparent p-0 align-middle outline-none',
      'disabled:cursor-default disabled:bui-disabled aria-disabled:cursor-default',
      '[--b-rest:inset_0_var(--b-px)_0_var(--b-light),inset_0_calc(var(--b-px)*-1)_0_var(--b-shade)]',
      '[--b-face-down:color-mix(in_srgb,var(--b-face),var(--b-shade)_55%)] [--b-down:inset_0_var(--b-px)_0_var(--b-shade)]',
    ],
    variants: {
      variant: {
        /**
         * The main action: a paper key, ink letters, the face a step down
         * from paper so it doesn't glare beside the muted key. It stands
         * out on a window (12.9:1) and on the bare stage (14.6:1) alike,
         * and leaves yellow to the cursor (`foundations/colour.mdx`:
         * yellow says "look here"). Full paper is its light row, a shade
         * a step past paper's its bottom row: the bevel
         */
        primary: [
          '[--b-face:color-mix(in_srgb,var(--bui-paper),var(--bui-paper-shade)_55%)] [--b-light:var(--bui-paper)]',
          '[--b-shade:color-mix(in_srgb,var(--bui-paper-shade),var(--bui-ink)_22%)]',
          '[--b-text:var(--bui-paper-foreground)] [--b-word:var(--bui-text-bright)] [--b-lit:var(--bui-text-selected)]',
        ],
        /**
         * A quieter one beside it: a muted key a step lighter than the
         * window, light letters, so it reads as a key beside the paper one
         * without pulling the eye from it. Its shade row is halfway to the
         * window's shade, not all the way: that is the stage's own dark,
         * and on the bare stage the key's bottom edge would vanish
         */
        secondary: [
          '[--b-face:color-mix(in_srgb,var(--bui-surface-light),var(--bui-neutral)_22%)]',
          '[--b-light:color-mix(in_srgb,var(--bui-surface-light),var(--bui-neutral)_45%)]',
          '[--b-shade:color-mix(in_srgb,var(--b-face),var(--bui-surface-shade)_55%)]',
          '[--b-text:var(--bui-text-bright)] [--b-word:var(--bui-text)] [--b-lit:var(--bui-text-selected)]',
        ],
        destructive: [
          '[--b-face:var(--bui-danger)] [--b-light:var(--bui-danger-light)] [--b-shade:var(--bui-danger-shade)]',
          '[--b-text:var(--bui-danger-foreground)] [--b-word:var(--bui-danger-light)] [--b-lit:var(--bui-danger-light)]',
        ],
      } satisfies Record<NonNullable<ButtonProps['variant']>, ClassValue>,
      size: {
        /** A thumb's height, 44 CSS pixels at least */
        default:
          '[--b-height:--spacing(11)] [--b-inline:--theme(--spacing-control-x)] text-[1em]',
        small:
          '[--b-height:--spacing(8)] [--b-inline:--theme(--spacing-control-x)] text-[0.85em]',
      } satisfies Record<NonNullable<ButtonProps['size']>, ClassValue>,
      look: {
        key: 'inline-block',
        word: [
          'inline-flex min-h-(--b-height) min-w-11 items-center text-(--b-word)',
          'enabled:hover:text-(--b-lit) focus-visible:text-(--b-lit)',
        ],
      } satisfies Record<NonNullable<ButtonProps['look']>, ClassValue>,
      ground: { paper: '' },
    },
    compoundVariants: [
      {
        look: 'word',
        ground: 'paper',
        variant: 'primary',
        className:
          '[--b-word:var(--bui-paper-foreground)] [--b-lit:var(--bui-paper-foreground)]',
      },
      {
        look: 'word',
        ground: 'paper',
        variant: 'secondary',
        className:
          '[--b-word:color-mix(in_srgb,var(--bui-paper-foreground),var(--bui-paper)_30%)] [--b-lit:var(--bui-paper-foreground)]',
      },
      {
        look: 'word',
        ground: 'paper',
        variant: 'destructive',
        className:
          '[--b-word:var(--bui-danger-shade)] [--b-lit:var(--bui-danger-shade)]',
      },
    ],
    defaultVariants: { variant: 'primary', size: 'default', look: 'key' },
  }),
  word: cva({
    variants: {
      variant: { primary: '', secondary: '', destructive: '' },
      ground: {
        paper: [
          'underline decoration-[length:max(1px,var(--px)/2)] underline-offset-[0.3em]',
          'group-enabled:group-hover:decoration-solid group-enabled:group-hover:decoration-[length:var(--b-px)]',
          'group-focus-visible:decoration-solid group-focus-visible:decoration-[length:var(--b-px)]',
        ],
      },
    },
    compoundVariants: [
      { ground: 'paper', variant: 'primary', className: 'font-semibold' },
      { ground: 'paper', variant: 'secondary', className: 'decoration-dotted' },
      { ground: 'paper', variant: 'destructive', className: 'font-semibold' },
    ],
    defaultVariants: { variant: 'primary' },
  }),
  cursor: cva({
    base: [
      'pointer-events-none absolute top-1/2 -translate-y-1/2',
      'h-[calc(var(--b-px)*5)] w-[calc(var(--b-px)*3)] text-(--bui-primary) bui-point-right',
      'opacity-0 group-focus-visible:opacity-100',
    ],
    variants: {
      look: {
        key: 'right-[calc(100%+--theme(--spacing-cursor)-var(--b-px))]',
        word: 'right-[calc(100%+--theme(--spacing-cursor))]',
      },
      ground: { paper: 'text-(--bui-paper-foreground)' },
    },
    defaultVariants: { look: 'key' },
  }),
  ink: cva({ base: 'block bg-(--bui-ink) p-(--b-px)' }),
  face: cva({
    base: [
      'min-h-(--b-height) px-(--b-inline)',
      'flex items-center justify-center',
      'bg-(--b-face) text-(--b-text) shadow-(--b-rest)',
      'group-enabled:not-group-aria-disabled:group-hover:brightness-110 group-enabled:not-group-aria-disabled:group-active:brightness-100',
      'group-enabled:not-group-aria-disabled:group-active:bg-(--b-face-down) group-enabled:not-group-aria-disabled:group-active:shadow-(--b-down)',
      'font-semibold tracking-[0.12em] uppercase',
    ],
  }),
};
