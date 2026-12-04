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
  // The message. It slides out of its edge a few pixels (whole device
  // pixels) while it fades in; none with reduced motion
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
  // The drawer's box: the rings behind, the body in front
  drawer: cva({ base: 'relative flex' }),
  // A ring: clipped with its free corners stepped; at the top edge turned
  // over, so they step at its bottom
  ring: cva({
    base: 'absolute',
    variants: { top: { true: '-scale-y-100', false: '' } },
  }),
  body: cva({
    base: 'relative flex-1 bg-(--bui-surface) px-control-x py-control text-(--bui-text-bright)',
  }),
};
