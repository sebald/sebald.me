import { cva } from '../../utils/styles';

export const notification = {
  // The place in a screen's column: one bare line, always one line tall so
  // the screen never jumps. It takes no tap, so a tap goes on to what is
  // under it
  root: cva({
    base: 'pointer-events-none grid min-h-[1lh] shrink-0 self-center text-center text-[0.85em] text-(--bui-text-bright)',
  }),
  // The message arrives by a fade and a rise of two pixels (whole device
  // pixels) from its starting style; none with reduced motion
  message: cva({
    base: [
      'm-0 transition-[opacity,translate] duration-150 ease-bui-out',
      'starting:translate-y-[calc(var(--bui-px)*2)] starting:opacity-0',
      'motion-reduce:transition-none',
    ],
  }),
};
