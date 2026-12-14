import { cn } from './cn';

export const Box = ({ wide }: { wide: boolean }) => (
  <>
    <div className="flex gap-3 p-window" />
    <div className={cn('mt-[calc(var(--bui-px)*6)]', wide && 'px-2')} />
  </>
);

// expect: F-SPACING-1 @ 5
// expect: F-SPACING-1 @ 6
// expect: F-SPACING-1 @ 6
