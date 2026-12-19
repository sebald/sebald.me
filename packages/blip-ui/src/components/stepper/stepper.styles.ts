import { cva } from '../../utils/styles';

export const stepper = {
  root: cva({
    base: [
      'group/stepper flex min-w-0 cursor-pointer items-baseline justify-start gap-regular outline-none select-none',
      'text-(--bui-dim) focus-visible:text-(--bui-text-bright)',
      'relative [--s-reach:max(0px,calc((2.75rem-1lh)/2))]',
      'touch:my-[max(0px,calc(var(--s-reach)-(--theme(--spacing-regular))/2))]',
      'touch:not-last:mb-[max(0px,calc(var(--s-reach)-(--theme(--spacing-joined))))]',
      "touch:before:absolute touch:before:inset-x-0 touch:before:-inset-y-(--s-reach) touch:before:content-['']",
      'aria-disabled:pointer-events-none aria-disabled:bui-disabled',
    ],
  }),
  step: cva({
    base: [
      'self-center',
      '[@media(hover:hover),(pointer:fine)]:opacity-0',
      'group-hover/stepper:opacity-100 group-focus-visible/stepper:opacity-100',
    ],
  }),
  value: cva({
    base: 'min-w-[calc(var(--bui-value-chars,6)*1ch)] text-center text-(--bui-text-bright)',
  }),
};
