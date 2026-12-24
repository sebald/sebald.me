import { cva } from '../../utils/styles';
import { button } from '../button/button.styles';

/**
 * The secondary `Button`'s key, quieter: it stands alone under a window and
 * must not outshine the choices in it. The face is the window's lit surface,
 * no lighter, or the muted key on it falls under 4.5:1; its light row is the
 * Button's own face. Letters as the rows of a menu, not a Button's capitals.
 *
 * A joined step more room inside than a Button on every side, except for a
 * finger, where the height is a thumb's already.
 */
export const wayOut = {
  root: cva({
    base: [
      button.root({ variant: 'secondary', size: 'small' }),
      '[--b-face:var(--bui-surface-light)]',
      '[--b-light:color-mix(in_srgb,var(--bui-surface-light),var(--bui-neutral)_22%)]',
      '[--b-text:var(--bui-text)]',
      '[--b-inline:calc(--theme(--spacing-control-x)+--theme(--spacing-joined))] text-[1em]',
    ],
    variants: {
      touch: {
        true: '[--b-height:--spacing(11)]',
        false: '[--b-height:calc(--spacing(8)+--theme(--spacing-joined)*2)]',
      },
    },
  }),
  // On any focus, not only the keyboard's: pressed and let go of beside it,
  // it has the keys, and the list shows no cursor
  cursor: cva({
    base: [button.cursor({ look: 'key' }), 'group-focus:opacity-100'],
  }),
  ink: cva({ base: button.ink() }),
  face: cva({
    base: [
      button.face(),
      'gap-cursor font-normal tracking-normal whitespace-nowrap normal-case',
      // On a face this dark the brighter key alone is hard to see
      'group-hover:text-(--bui-text-selected) group-focus-visible:text-(--bui-text-selected)',
    ],
  }),
  arrow: cva({
    base: 'h-[calc(var(--b-px)*5)] w-[calc(var(--b-px)*6)] shrink-0 fill-current',
  }),
  key: cva({ base: 'text-[0.85em] text-(--bui-muted)' }),
};
