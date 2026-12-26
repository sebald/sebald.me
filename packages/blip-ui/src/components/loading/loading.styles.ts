import { cva } from '../../utils/styles';

export const loading = {
  /** Hidden and shown by CSS alone: it is there before any script */
  root: cva({
    base: '@container-size absolute inset-0 grid animate-bui-appear place-content-center justify-items-center gap-regular',
  }),
  /**
   * As large as there is room for, in whole CSS pixels: its share of the width
   * counts on a phone, that of the height on a laptop
   */
  picture: cva({
    base: [
      // A low phone has the width for it, if not half of the height
      '[--high:51cqh] tall:[--high:66cqh]',
      '[--dot:max(1px,round(down,min(78cqw/var(--columns),var(--high)/var(--rows)),1px))]',
      'block h-[calc(var(--dot)*var(--rows))] w-[calc(var(--dot)*var(--columns))]',
    ],
  }),
  /**
   * All in one place, so nothing moves when they take turns. Sized from the
   * container, as the stage has no scale yet in the server's page: 32 letters
   * fit in the narrowest phone
   */
  lines: cva({
    base: 'grid justify-items-center text-[min(4.7cqw,max(1.0625rem,min(2.6cqh,2.6cqw)))]/normal whitespace-nowrap',
  }),
  /** On the ground's colour: what lies behind may be a game's picture */
  line: cva({
    base: 'col-start-1 row-start-1 bg-(--bui-ground) px-related text-(--bui-text)',
    variants: {
      turns: { true: 'animate-bui-line motion-reduce:animate-none' },
      still: { false: 'motion-reduce:invisible' },
    },
  }),
  cue: cva({
    base: 'animate-bui-cue motion-reduce:animate-none',
    variants: { still: { false: 'motion-reduce:invisible' } },
  }),
};
