import { cva } from '../../utils/styles';

export const notification = {
  // The toast's place, over the stage and what is on it: out of the bottom
  // edge, centred, standing on the tall stage's bar; out of the top edge,
  // between the wide stage's corner controls, when the bottom would cover
  // the cursor; raised onto a picker's note that is on the bottom edge (an
  // inline `bottom`, measured). On the controls' layer, never where a
  // control is. It draws nothing itself and takes no tap, so a tap goes on to what is
  // under it
  root: cva({
    base: 'pointer-events-none absolute z-(--bui-layer-controls) flex justify-center',
    variants: {
      top: {
        false: 'inset-x-edge bottom-(--bui-bar)',
        true: 'inset-x-[max(--theme(--spacing-edge),var(--bui-controls-end))] top-0',
      },
    },
    defaultVariants: { top: false },
  }),
  message: cva({
    base: [
      'm-0 w-fit max-w-full text-center text-[0.85em]',
      'transition-[opacity,translate] duration-200 ease-bui-out',
      'starting:opacity-0 motion-reduce:transition-none',
    ],
    variants: {
      top: {
        false: 'starting:translate-y-[calc(var(--bui-px)*4)]',
        true: 'starting:-translate-y-[calc(var(--bui-px)*4)]',
      },
    },
    defaultVariants: { top: false },
  }),
  drawer: cva({ base: 'relative flex' }),
  ring: cva({
    base: 'absolute',
    variants: { top: { true: '-scale-y-100', false: '' } },
  }),
  body: cva({
    base: 'relative flex-1 px-control-x py-control',
    variants: {
      variant: {
        default: 'bg-(--bui-surface) text-(--bui-text-bright)',
        refusal: 'bg-(--bui-paper) text-(--bui-paper-foreground)',
      },
    },
    defaultVariants: { variant: 'default' },
  }),
  // A refusal at what was pressed. As wide as its words, whatever room is
  // right of it, and never so wide that it hides the board
  label: cva({
    base: [
      'pointer-events-none absolute z-(--bui-layer-controls) m-0 w-max max-w-[calc(100%-var(--px)*4)] text-center text-[0.85em]',
      'transition-[opacity,translate] duration-200 ease-bui-out',
      'starting:opacity-0 motion-reduce:transition-none',
    ],
    variants: {
      above: {
        true: 'starting:translate-y-[calc(var(--bui-px)*4)]',
        false: 'starting:-translate-y-[calc(var(--bui-px)*4)]',
      },
    },
    defaultVariants: { above: true },
  }),
  pointer: cva({
    base: 'absolute',
    variants: { above: { true: '-scale-y-100', false: '' } },
  }),
  words: cva({
    base: 'relative box-content block max-w-[30ch] px-control-x py-control text-balance text-(--bui-paper-foreground)',
  }),
};
