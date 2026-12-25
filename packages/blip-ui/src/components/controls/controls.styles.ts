import { cva } from '../../utils/styles';

export const controls = {
  root: cva({
    base: [
      "flex items-center before:order-0 before:flex-1 before:content-['']",
      '[&>*]:order-1 [&>[slot=leave]]:order-first',
    ],
    variants: {
      layout: {
        bar: [
          'absolute inset-x-0 bottom-0 z-(--bui-layer-controls) h-(--bui-bar) px-2',
          'border-t border-(--bui-frame-dim) bg-(--bui-ground)',
          '[&>:not([slot=leave])]:flex-row-reverse',
          // Two side by side: a focused one's cursor, in its own padding,
          // twice as far from the one before as from its own content (3,
          // not 2: a label's letters fall a little differently per system)
          '[&>*+*]:ml-cursor',
          // Beside a way back in words the bar can run out of room: then the
          // word beside an icon goes, whole. Its box shrinks first, and what
          // no longer fits after its empty first item wraps out of sight
          'has-[>[data-slot=controls-button]]:[&>:has([data-slot=icon-button-label])]:min-w-16 has-[>[data-slot=controls-button]]:[&>:has([data-slot=icon-button-label])]:shrink-[999]',
          'has-[>[data-slot=controls-button]]:[&_svg]:shrink-0',
          'has-[>[data-slot=controls-button]]:**:data-[slot=icon-button-label]:flex has-[>[data-slot=controls-button]]:**:data-[slot=icon-button-label]:h-[1lh] has-[>[data-slot=controls-button]]:**:data-[slot=icon-button-label]:min-w-0 has-[>[data-slot=controls-button]]:**:data-[slot=icon-button-label]:shrink-[999]',
          'has-[>[data-slot=controls-button]]:**:data-[slot=icon-button-label]:flex-wrap has-[>[data-slot=controls-button]]:**:data-[slot=icon-button-label]:justify-end has-[>[data-slot=controls-button]]:**:data-[slot=icon-button-label]:overflow-hidden',
          "has-[>[data-slot=controls-button]]:**:data-[slot=icon-button-label]:before:h-[1lh] has-[>[data-slot=controls-button]]:**:data-[slot=icon-button-label]:before:w-0 has-[>[data-slot=controls-button]]:**:data-[slot=icon-button-label]:before:content-['']",
        ],
        corner: [
          'pointer-events-none absolute inset-x-[calc(var(--px)*5)] top-[calc(var(--px)*5)] z-(--bui-layer-controls)',
          // Room for a focused button's cursor, three pixels left of its
          // icon: twice that from the icon before, and on the stage
          'left-[max(calc(var(--px)*5),--theme(--spacing-cursor-clear))] [&>*+*]:ml-cursor-column',
          '[&>*]:pointer-events-auto',
        ],
      },
    },
  }),
};
