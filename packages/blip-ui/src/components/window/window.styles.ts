import { cva } from '../../utils/styles';

export const window = {
  root: cva({ base: 'relative flex min-h-0 w-fit max-w-full flex-col' }),
  ring: cva({ base: 'absolute' }),
  body: cva({
    base: [
      'relative flex min-h-0 flex-1 flex-col bg-(--bui-surface) leading-[1.35] text-(--bui-text)',
      'p-window',
      '[&>[data-slot=title]+*]:mt-regular',
      '*:data-[slot=actions]:mt-regular *:data-[slot=actions]:has-[>[data-slot=button]]:mt-section',
      '*:data-[slot=legend]:mt-auto *:data-[slot=legend]:pt-regular *:data-[slot=legend]:text-right',
    ],
  }),
  legend: cva({ base: 'text-[0.75em] text-(--bui-muted)' }),
  key: cva({ base: 'text-(--bui-text)' }),
  separator: cva({ base: 'text-(--bui-dim)' }),
};
