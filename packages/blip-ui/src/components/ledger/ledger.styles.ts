import { cva } from '../../utils/styles';

export const ledger = {
  root: cva({ base: 'm-0 grid gap-related' }),
  row: cva({ base: 'flex items-baseline gap-related' }),
  label: cva({ base: 'm-0 shrink-0' }),
  // A pixel dot every three stage pixels, on the baseline
  leader: cva({
    base: [
      'mb-[0.3em] h-(--px) min-w-[calc(var(--px)*6)] flex-1 self-end',
      'bg-[repeating-linear-gradient(90deg,var(--bui-dim)_0_var(--px),transparent_var(--px)_calc(var(--px)*3))]',
    ],
  }),
  // Never past the window: a value too long for the row (a bar and its
  // numbers on the phone) wraps, right-aligned, instead of running out
  value: cva({
    base: 'm-0 min-w-0 text-right text-(--bui-heading) tabular-nums',
  }),
};
