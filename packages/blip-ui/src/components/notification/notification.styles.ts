import { cva } from '../../utils/styles';

export const notification = {
  // The toast's place: the stage's bottom edge, centred, above the tall
  // stage's bar. It draws nothing itself and takes no tap, so a tap goes
  // on to what is under it. The Screen before it keeps its room clear
  root: cva({
    base: [
      'pointer-events-none absolute inset-x-edge bottom-[calc(var(--bui-bar)+--theme(--spacing-edge))]',
      'z-(--bui-layer-note) flex justify-center',
    ],
  }),
  // The toast: not a window. A compact plate in the ink with one thin line
  // round it, no title, no rings, no dither: it reads as news laid over the
  // stage, not as a thing to enter. It slides up a few pixels (whole device
  // pixels) while it fades in; none with reduced motion
  message: cva({
    base: [
      'm-0 w-fit max-w-full border-[length:var(--px)] border-(--bui-neutral-light) bg-(--bui-ink) px-control-x py-control text-center text-[0.85em] text-(--bui-text-selected)',
      'transition-[opacity,translate] duration-200 ease-bui-out',
      'starting:translate-y-[calc(var(--bui-px)*4)] starting:opacity-0',
      'motion-reduce:transition-none',
    ],
  }),
};
