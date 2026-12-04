import { cva } from '../../utils/styles';

export const notification = {
  // The toast's place, over the stage and over what is on it: the bottom
  // edge, centred, above the tall stage's bar; the top edge, between the
  // wide stage's corner controls, when the bottom would cover the cursor.
  // It draws nothing itself and takes no tap, so a tap goes on to what is
  // under it
  root: cva({
    base: 'pointer-events-none absolute z-(--bui-layer-note) flex justify-center',
    variants: {
      top: {
        false:
          'inset-x-edge bottom-[calc(var(--bui-bar)+--theme(--spacing-edge))]',
        true: 'inset-x-[max(--theme(--spacing-edge),var(--bui-controls-end))] top-edge',
      },
    },
    defaultVariants: { top: false },
  }),
  // The toast: not a window. A flat plate in the info blue with ink
  // letters, an ink line round it as round every sprite and a hard shadow
  // a pixel under it: something laid on top of the stage, not a frame to
  // enter (a window is dark, ringed and lit). It slides up a few pixels
  // (whole device pixels) while it fades in; none with reduced motion
  message: cva({
    base: [
      'm-0 w-fit max-w-full border-[length:var(--bui-px)] border-(--bui-ink) bg-(--bui-info) px-control-x py-control text-center text-[0.85em] text-(--bui-info-foreground)',
      'shadow-[0_var(--bui-px)_0_0_var(--bui-ground)]',
      'transition-[opacity,translate] duration-200 ease-bui-out',
      'starting:translate-y-[calc(var(--bui-px)*4)] starting:opacity-0',
      'motion-reduce:transition-none',
    ],
  }),
};
