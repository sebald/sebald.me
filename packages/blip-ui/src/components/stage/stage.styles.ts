import { cva } from '../../utils/styles';

export const stage = {
  root: cva({
    base: [
      // The native size at its scale, the ground's dark until a scene
      // lands; text is DOM, sized from the scale (so em units inside),
      // smooth and without a shadow
      'relative overflow-hidden outline-none',
      'bg-(--bui-ground) font-(family-name:--bui-font) text-(--bui-text)',
      'select-none',
      // A window is seldom a whole number of stage pixels: the ground covers
      // the rest at its edges. A shadow, as it makes no page scroll
      'data-whole-window:shadow-[0_0_0_var(--px)_var(--bui-ground)]',
      // A game, not a page: no double-tap zoom, no tap flash, no
      // long-press menu on a face
      'touch-manipulation [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none]',
    ],
  }),
  turned: cva({
    base: 'grid min-h-[60svh] place-content-center gap-2 bg-(--bui-ground) p-6 text-center text-sm text-(--bui-text)',
  }),
  /**
   * The full stage inside the section, coming in from the ground's dark;
   * once settled, a lift moves smoothly (its top and height: the height
   * keeps the bottom at the bar, which a transform can't). Not before: the first render is
   * at scale 1 until the stage has measured the window, and a transition
   * then grew every new screen in from the top
   */
  layer: cva({
    base: [
      'absolute inset-x-0 animate-bui-enter motion-reduce:animate-none',
      'data-settled:transition-[top,height] data-settled:duration-250 data-settled:ease-bui-out motion-reduce:transition-none',
      '*:data-[slot=legend]:absolute *:data-[slot=legend]:right-regular *:data-[slot=legend]:bottom-regular *:data-[slot=legend]:text-right',
      'tall:*:data-[slot=legend]:inset-x-regular tall:*:data-[slot=legend]:bottom-[calc(var(--bui-bar)+--theme(--spacing-regular))] tall:*:data-[slot=legend]:text-center',
    ],
  }),
  center: cva({
    base: 'absolute inset-0 flex flex-col items-center justify-center gap-regular p-edge text-center',
  }),
};
