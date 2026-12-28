import { cva } from '../../utils/styles';

export const loading = {
  /** Hidden and shown by CSS alone: it is there before any script */
  root: cva({
    base: '@container-size absolute inset-0 grid animate-bui-appear place-content-center justify-items-center gap-regular',
  }),
  /**
   * About a third of the height, and never more than 300 px either way, in
   * whole CSS pixels: `round` goes down, so a picture gets smaller in steps
   */
  picture: cva({
    base: [
      // More of the height held upright, by the container's own shape: the
      // server's page has no `tall:` yet, and the picture would jump
      '[--high:32cqh] [@container(orientation:portrait)]:[--high:40cqh]',
      '[--dot:max(1px,round(down,min(min(60cqw,300px)/var(--columns),min(var(--high),300px)/var(--rows)),1px))]',
      // Its height follows from the `viewBox`
      'block w-[calc(var(--dot)*var(--columns))]',
    ],
  }),
  /**
   * All in one place, so nothing moves when they take turns. Sized from the
   * container, as the stage has no scale yet in the server's page: 32 letters,
   * the dots among them, fit in the narrowest phone
   */
  lines: cva({
    base: 'grid justify-items-center text-[min(4.7cqw,max(1.0625rem,2.6cqmin))]/normal whitespace-nowrap',
  }),
  /** On the ground's colour: what lies behind may be a game's picture */
  line: cva({
    base: 'col-start-1 row-start-1 bg-(--bui-ground) px-related text-(--bui-text)',
    variants: {
      turns: { true: 'animate-bui-line motion-reduce:animate-none' },
      still: { false: 'motion-reduce:invisible' },
    },
  }),
  /** Their room is always there, so the line stands still while they come */
  dots: cva({
    base: 'inline-block animate-bui-dots motion-reduce:animate-none',
  }),
  cue: cva({
    base: 'animate-bui-cue motion-reduce:animate-none',
    variants: { still: { false: 'motion-reduce:invisible' } },
  }),
};
