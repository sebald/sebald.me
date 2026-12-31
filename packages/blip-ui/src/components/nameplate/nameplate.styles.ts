import { type ClassValue, cva } from '../../utils/styles';
import type { NameplateProps } from './nameplate';

export const nameplate = {
  /**
   * As wide as the plate it holds would like to be, and no wider than its
   * container: the letters measure themselves against it. Its width is set, as
   * a size container has none of its own
   */
  root: cva({
    base: [
      '@container block h-fit max-w-full',
      // What a key adds to a plate: its box, in the plate's letters, and its gap
      '[--key-gap:0px] [--key:0] has-data-[slot=key-cap]:[--key-gap:--theme(--spacing-related)] has-data-[slot=key-cap]:[--key:1.125]',
      '[--most:var(--bui-nameplate-letters,calc(var(--px)*5))] tall:[--most:var(--bui-nameplate-letters,calc(var(--px)*9))]',
      'w-[calc(var(--most)*(var(--width)+var(--key))+var(--key-gap))]',
    ],
    variants: {
      variant: {
        default:
          '[--n-face:var(--bui-nameplate)] [--n-foreground:var(--bui-nameplate-foreground)] [--n-light:var(--bui-nameplate-light)] [--n-rim:var(--bui-nameplate-rim)] [--n-shade:var(--bui-nameplate-shade)]',
        place:
          '[--n-face:var(--bui-nameplate-place)] [--n-foreground:var(--bui-nameplate-place-foreground)] [--n-light:var(--bui-nameplate-place-light)] [--n-rim:var(--bui-nameplate-place-rim)] [--n-shade:var(--bui-nameplate-place-shade)]',
        special:
          '[--n-face:var(--bui-nameplate-special)] [--n-foreground:var(--bui-nameplate-special-foreground)] [--n-light:var(--bui-nameplate-special-light)] [--n-rim:var(--bui-nameplate-special-rim)] [--n-shade:var(--bui-nameplate-special-shade)]',
      } satisfies Record<NonNullable<NameplateProps['variant']>, ClassValue>,
    },
    defaultVariants: { variant: 'default' },
  }),
  /**
   * In a `Faces` its letters are those of the widest plate and the longest
   * bare name there. The lines are whole CSS pixels and boxes of their own,
   * not gradients or shadows: a browser sets a box's edges on device pixels,
   * wherever the plate stands
   */
  plate: cva({
    base: [
      'relative isolate mx-auto flex items-center justify-center gap-related',
      'text-[length:min(var(--most),calc((100cqi-max(var(--key-gap),var(--keys-gap,0px)))/(max(var(--width),var(--widest,0))+max(var(--key),var(--keys,0)))),calc(100cqi/(var(--longest,0.001)*0.615)))]',
      'h-[calc(var(--height)*1em)] w-[calc((var(--width)+var(--key))*1em+var(--key-gap))]',
      '[--line:max(1px,round(0.14em,1px))]',
      // The rim left and right; the face over it has the rim above and below
      'before:absolute before:inset-x-0 before:inset-y-(--line) before:-z-1 before:bg-(--n-rim)',
      'group-data-quiet/face:brightness-80',
      'after:absolute after:inset-x-0 after:top-full after:h-(--bui-px) group-has-focus-visible/face:after:bg-(--bui-primary) in-data-[slot=face-mark]:after:hidden',
      '*:data-[slot=key-cap]:w-[1.5em] *:data-[slot=key-cap]:min-w-0 *:data-[slot=key-cap]:px-0 *:data-[slot=key-cap]:text-[0.75em] *:data-[slot=key-cap]:leading-none',
      // Drawn as everywhere, a line and a lip: filled it is louder than the name, and reads as a count
      '*:data-[slot=key-cap]:border-(--n-foreground) *:data-[slot=key-cap]:text-(--n-foreground)',
    ],
  }),
  face: cva({
    base: [
      'absolute inset-x-(--line) inset-y-0 -z-1 border-y-(length:--line) border-(--n-rim) bg-(--n-face)',
      'before:absolute before:inset-0 before:border-t-(length:--line) before:border-b-(length:--line) before:border-t-(--n-light) before:border-b-(--n-shade)',
    ],
  }),
  screws: cva({
    base: 'absolute inset-x-[calc(var(--line)*2)] inset-y-0 -z-1 my-auto h-(--screw) border-x-(length:--screw) border-(--n-rim) [--screw:max(2px,round(0.25em,1px))]',
  }),
  /** Exact, as a `FaceName`'s: Chrome on Linux sets letters on whole pixels, wider than their room */
  name: cva({
    base: 'leading-none whitespace-pre text-(--n-foreground) [text-rendering:geometricPrecision]',
  }),
};
