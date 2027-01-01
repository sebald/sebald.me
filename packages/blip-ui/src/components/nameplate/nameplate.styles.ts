import { type ClassValue, cva } from '../../utils/styles';
import type { NameplateProps } from './nameplate';

/**
 * The least room beside a name: a plate gives up the rest before its letters
 * get smaller. Half of it is rim. On a phone three quarters of a pixel, which
 * leaves "Yoghurt" more than 10.5 px letters under a face of 46; a desktop
 * may have one device pixel to a CSS pixel and needs more for the two to show
 */
export const TIGHT = '[--tight:1.25px] tall:[--tight:0.75px]';

export const nameplate = {
  /**
   * As wide as the plate it holds would like to be, and no wider than its
   * container: the letters measure themselves against it. A size container has
   * no width of its own, so it is told one. Both lengths are needed: only a
   * width with a percentage lets a grid's `auto` column get narrower, and
   * only the intrinsic one gives a parent that fits its content a width
   */
  root: cva({
    base: [
      '@container block h-fit w-[min(100%,var(--natural))] min-w-0 [contain-intrinsic-inline-size:var(--natural)]',
      // What a key adds to a plate: its box, in the plate's letters, and its gap
      '[--key-gap:0px] [--key:0] has-data-[slot=key-cap]:[--key-gap:--theme(--spacing-related)] has-data-[slot=key-cap]:[--key:1.125]',
      '[--most:var(--bui-nameplate-letters,calc(var(--px)*5))] tall:[--most:var(--bui-nameplate-letters,calc(var(--px)*9))]',
      TIGHT,
      '[--natural:calc(max(var(--most)*(var(--letters)+var(--key))+var(--key-gap),var(--most)*var(--info)*0.85)+var(--most)*var(--side)*2)]',
    ],
    variants: {
      variant: {
        default:
          '[--n-face:var(--bui-nameplate)] [--n-foreground:var(--bui-nameplate-foreground)] [--n-info:var(--bui-nameplate-info)] [--n-light:var(--bui-nameplate-light)] [--n-rim:var(--bui-nameplate-rim)] [--n-shade:var(--bui-nameplate-shade)]',
        badge:
          '[--n-face:var(--bui-nameplate-badge)] [--n-foreground:var(--bui-nameplate-badge-foreground)] [--n-info:var(--bui-nameplate-badge-info)] [--n-light:var(--bui-nameplate-badge-light)] [--n-rim:var(--bui-nameplate-badge-rim)] [--n-shade:var(--bui-nameplate-badge-shade)]',
        place:
          '[--n-face:var(--bui-nameplate-place)] [--n-foreground:var(--bui-nameplate-place-foreground)] [--n-info:var(--bui-nameplate-place-info)] [--n-light:var(--bui-nameplate-place-light)] [--n-rim:var(--bui-nameplate-place-rim)] [--n-shade:var(--bui-nameplate-place-shade)]',
        special:
          '[--n-face:var(--bui-nameplate-special)] [--n-foreground:var(--bui-nameplate-special-foreground)] [--n-info:var(--bui-nameplate-special-info)] [--n-light:var(--bui-nameplate-special-light)] [--n-rim:var(--bui-nameplate-special-rim)] [--n-shade:var(--bui-nameplate-special-shade)]',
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
      'relative isolate mx-auto flex flex-wrap content-center items-center justify-center gap-x-related gap-y-[0.25em]',
      'text-[length:min(var(--most),calc((100cqi-var(--tight)*2-max(var(--key-gap),var(--keys-gap,0px)))/(max(var(--letters),var(--widest,0))+max(var(--key),var(--keys,0)))),calc(100cqi/(var(--longest,0.001)*0.615)))]',
      // The second line's letters: in a list those of its longest one
      '[--job:min(0.85em,calc((100cqi-var(--tight)*2)/max(var(--info),var(--widest-info,0),0.001)))]',
      '[--words:max(calc((var(--letters)+var(--key))*1em+var(--key-gap)),calc(var(--info)*var(--job)))]',
      // Its gap, itself, and a little under it for a `g`
      '[--more:0px] has-data-[slot=nameplate-info]:[--more:calc(0.35em+var(--job))] has-data-[slot=nameplate-info]:pb-[0.1em]',
      'h-[calc(1.7em+var(--more))] w-(--wide)',
      // As wide as its words and sides, or the share of its container that a portrait asks for (`--least`), which may also narrow the sides (`--sides`)
      '[--wide:min(100cqi,max(var(--least,0)*100cqi,calc(var(--words)+var(--sides,calc(var(--side)*1em))*2)))]',
      '[--line:max(1px,round(0.14em,1px))]',
      '[--beside:calc((var(--wide)-var(--words))/2)] [--edge:min(var(--line),calc(var(--beside)/2))]',
      // How much of a plate with one line a `Face` puts over the portrait's edge; only the rest takes room
      'mt-[calc(var(--rise,0)*-1.7em)]',
      // The rim left and right; the face over it has the rim above and below
      'before:absolute before:inset-x-0 before:inset-y-(--line) before:-z-1 before:bg-(--n-rim)',
      'group-data-quiet/face:brightness-80',
      // A border, as forced colours take a background away. It has no width without the focus: they would show a transparent one
      'after:absolute after:inset-x-0 after:top-full after:border-(--bui-primary) group-has-focus-visible/face:after:border-b-(length:--bui-px)',
      '*:data-[slot=key-cap]:w-[1.5em] *:data-[slot=key-cap]:min-w-0 *:data-[slot=key-cap]:px-0 *:data-[slot=key-cap]:text-[0.75em] *:data-[slot=key-cap]:leading-none',
      // Drawn as everywhere, a line and a lip: filled it is louder than the name, and reads as a count
      '*:data-[slot=key-cap]:border-(--n-foreground) *:data-[slot=key-cap]:text-(--n-foreground)',
    ],
  }),
  face: cva({
    base: [
      'absolute inset-x-(--edge) inset-y-0 -z-1 border-y-(length:--line) border-(--n-rim) bg-(--n-face)',
      'before:absolute before:inset-0 before:border-t-(length:--line) before:border-b-(length:--line) before:border-t-(--n-light) before:border-b-(--n-shade)',
    ],
  }),
  /**
   * Beside the name, or where that has no room for them in the upper corners,
   * smaller, from the rim down through the light: any lower they touch a tall
   * letter, and in the lower corners one that reaches below the line. Where they
   * would touch one there too, none. `--gap` is the least room beside a letter,
   * `--clear` the least above it: a device pixel, and what a browser may draw
   * the letters too high by. Chrome sets them on whole pixels, so that depends
   * on where the plate stands; the numbers are the most measured in Chrome,
   * Safari's engine and Firefox. Over a second line (`--more`) one still touched
   * in Chrome on Linux, so there the corners stay empty. The factors make
   * `--fits` and `--shows` steps, far below nothing or far above any size
   */
  screws: cva({
    base: [
      '[--whole:max(2px,round(0.25em,1px))] [--fits:calc((var(--beside)-var(--edge)-var(--line)-var(--whole)-var(--gap))*999)]',
      '[--small:max(1px,min(max(2px,var(--whole)-1px),round(down,0.4em-var(--line),1px)))]',
      '[--clear:2.3px] [--gap:1px] [@media(min-resolution:2dppx)]:[--clear:min(0.1em+0.85px,2.1px)] [@media(min-resolution:2dppx)]:[--gap:0.5px]',
      '[--shows:calc((max(var(--above)*1em-var(--clear),var(--beside)-var(--edge)-var(--gap))-var(--line)-var(--small)-var(--more)*9)*9999)]',
      '[--screw:clamp(clamp(0px,var(--shows),var(--small)),var(--fits),var(--whole))]',
      'absolute inset-x-[calc(var(--edge)+var(--line))] top-[clamp(var(--line),var(--fits),(100%-var(--screw))/2)] -z-1 h-(--screw) border-x-(length:--screw) border-(--n-rim)',
    ],
  }),
  /** Exact, as a `FaceName`'s: Chrome on Linux sets letters on whole pixels, wider than their room */
  name: cva({
    base: 'leading-none whitespace-nowrap text-(--n-foreground) [text-rendering:geometricPrecision]',
  }),
  /** A row to itself, below a key too */
  info: cva({
    base: 'order-1 w-full text-center text-[length:var(--job)] leading-none whitespace-nowrap text-(--n-info) [text-rendering:geometricPrecision]',
  }),
};
