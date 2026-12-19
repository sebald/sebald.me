import { cva } from '../../utils/styles';

export const readout = {
  root: cva({
    base: 'm-0 inline-flex items-baseline gap-regular',
  }),
  label: cva({ base: 'shrink-0' }),
  value: cva({ base: 'text-(--bui-heading) tabular-nums' }),
};
