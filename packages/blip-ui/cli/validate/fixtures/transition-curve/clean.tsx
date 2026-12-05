import { cn } from './cn';

export const Fade = ({ active, n }: { active: boolean; n: number }) => (
  <>
    <div className="transition-opacity duration-150 ease-bui-out" />
    <div style={{ transition: 'opacity 150ms var(--ease-bui-out)' }} />
    <div className={cn('transition-colors duration-150', active && 'ease-bui-out')} />
    <div className={`w-[${n}px] transition-[${n}] ease-bui-out duration-150`} />
  </>
);
