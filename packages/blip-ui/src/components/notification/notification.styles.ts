import { cva } from '../../utils/styles';

export const notification = {
  // The place, in a screen's column: one bare line, always one line tall so
  // the screen never jumps when a message comes or goes. It takes no tap,
  // so a tap goes on to what is under it
  root: cva({
    base: [
      'pointer-events-none grid min-h-[1lh] shrink-0 self-center text-center text-[0.85em]',
      'text-(--bui-text-bright) outline-none',
    ],
  }),
  // The message arrives by a transition on named properties (a fade and a
  // rise of two pixels, whole device pixels), none with reduced motion. One
  // that is not the latest, or is going, is never shown
  message: cva({
    base: [
      'm-0 outline-none transition-[opacity,translate] duration-150 ease-bui-out',
      'data-starting-style:translate-y-[calc(var(--bui-px)*2)] data-starting-style:opacity-0',
      'motion-reduce:transition-none',
      'data-limited:hidden data-ending-style:hidden',
    ],
  }),
};
