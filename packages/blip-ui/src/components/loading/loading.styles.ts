import { cva } from '../../utils/styles';

export const loading = {
  /** Hidden and shown by CSS alone: it is there before any script */
  root: cva({
    base: '@container-size absolute inset-0 grid animate-bui-appear place-items-center',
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
  cue: cva({
    base: 'animate-bui-cue motion-reduce:animate-none',
    variants: { still: { false: 'motion-reduce:invisible' } },
  }),
};
