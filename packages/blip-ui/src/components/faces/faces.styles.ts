import { cva } from '../../utils/styles';
import { GROW } from '../portrait/portrait.styles';

/**
 * The name's and the line's own room is the face's width, whatever they say.
 * A flex box, so its height is its small text's, not the stage's
 */
const FITTED =
  '@container flex w-full justify-center justify-self-stretch text-center';

/**
 * Chrome on Linux sets each letter on a whole pixel, 6.7 wide ones on 7, which
 * makes a word that was sized to fit wider than its face. This turns it off
 */
const EXACT = '[text-rendering:geometricPrecision]';

export const faces = {
  root: cva({
    base: [
      'grid w-max gap-regular',
      // A key on any of its plates makes the letters of all smaller (`Nameplate`'s `--key`)
      'has-[[data-slot=nameplate]_[data-slot=key-cap]]:[--keys-gap:--theme(--spacing-related)] has-[[data-slot=nameplate]_[data-slot=key-cap]]:[--keys:1.125]',
    ],
    variants: { row: { true: 'grid-flow-col auto-cols-auto items-start' } },
  }),
  face: cva({
    base: [
      // From the top, or a face as tall as its row spreads its lines and no names line up
      'group/face relative grid w-max grid-cols-[auto] content-start justify-items-center text-(--bui-text)',
      '*:data-[slot=portrait]:col-start-1 *:data-[slot=portrait]:row-start-1',
      '*:data-[slot=face-mark]:col-start-1 *:data-[slot=face-mark]:row-start-1',
      // In the upper left corner, on the frame. Opaque, and as bright on a dimmed face. The tall stage's words are large for its faces: there the art limits it, or it takes more than half
      '*:data-[slot=key-cap]:pointer-events-none *:data-[slot=key-cap]:z-1 *:data-[slot=key-cap]:order-1 *:data-[slot=key-cap]:col-start-1 *:data-[slot=key-cap]:row-start-1 *:data-[slot=key-cap]:self-start *:data-[slot=key-cap]:justify-self-start',
      '*:data-[slot=key-cap]:bg-(--bui-ink) *:data-[slot=key-cap]:text-[length:min(0.75em,calc(var(--px)*8))] *:data-[slot=key-cap]:text-(--bui-text-bright)',
      // Half over the portrait's lower edge and over all that lies on it, wherever it is written. The row is as wide as the face, which it doesn't widen
      '*:data-[slot=nameplate]:pointer-events-none *:data-[slot=nameplate]:z-1 *:data-[slot=nameplate]:order-1 *:data-[slot=nameplate]:col-start-1 *:data-[slot=nameplate]:row-start-2 *:data-[slot=nameplate]:[--rise:0.5]',
      '*:data-[slot=nameplate]:w-full *:data-[slot=nameplate]:[contain-intrinsic-inline-size:0px]',
      '*:data-[slot=nameplate]:[--most:var(--bui-nameplate-letters,min(0.85em,var(--bui-reading)))] tall:*:data-[slot=nameplate]:[--most:var(--bui-nameplate-letters,0.75em)]',
    ],
    variants: {
      /** Its line, thicker on a phone, lies over the faces beside it */
      raised: { true: 'z-1' },
      disabled: { true: '', false: 'hover:text-(--bui-text-selected)' },
      quiet: { true: 'text-(--bui-muted)' },
    },
  }),
  button: cva({
    base: [
      'absolute inset-0 z-1 cursor-pointer touch-manipulation outline-none aria-disabled:cursor-default',
      'group-not-has-[[data-slot=face-name],[data-slot=nameplate]]/face:focus-visible:bui-focus',
    ],
  }),
  /**
   * Outside the frame, and outside a chosen one's where that grows. It reaches
   * a stage pixel under the frame: set beside it, the two round apart and the
   * ground shows between them. Not for a dashed one, whose gaps would show it
   */
  pointed: cva({
    base: [
      GROW,
      // Half a stage pixel, so it fits beside a chosen neighbour; a browser draws a border in whole device pixels
      '[--line:max(1px,calc(var(--px)*0.5))]',
      'pointer-events-none col-start-1 row-start-1 self-stretch justify-self-stretch border-(--bui-text-selected)',
    ],
    variants: {
      chosen: {
        true: '-m-[calc(var(--portrait-grow)+var(--line))] border-[length:calc(var(--portrait-grow)+var(--line)+var(--px))]',
        maybe:
          '-m-[calc(var(--portrait-grow)+var(--line))] border-(length:--line)',
        false: '-m-(--line) border-[length:calc(var(--line)+var(--px))]',
      },
    },
  }),
  mark: cva({
    base: 'pointer-events-none z-1 self-end justify-self-center',
  }),
  name: cva({
    base: [FITTED, 'pt-related leading-[1.1] tall:pt-joined'],
  }),
  /**
   * As large as the longest name of the row fits, so they all have one size and
   * what is under them lines up; at most the readouts' size, and the game's limit for words to read. The stage's letters are
   * 0.6 of their size wide; a little more, so the word stays clear of the edge
   */
  word: cva({
    base: [
      EXACT,
      'text-[length:min(var(--most),calc(100cqi/(var(--longest,var(--letters))*0.615)),calc((100cqi-var(--keys-gap,0px))/(var(--widest,0.001)+var(--keys,0))))] [--most:min(0.85em,var(--bui-reading))] tall:[--most:0.75em] whitespace-pre group-has-focus-visible/face:bui-focus-line',
    ],
  }),
  /** Far enough below the name that its focus line doesn't run through a key */
  info: cva({
    base: [FITTED, 'pt-related text-(--bui-muted) tall:touch:pt-0'],
  }),
  detail: cva({
    base: [
      EXACT,
      'inline-flex items-center gap-[0.5ch] text-[length:min(0.65em,calc(100cqi/(var(--letters)*0.615)))] leading-none whitespace-nowrap',
    ],
  }),
};
