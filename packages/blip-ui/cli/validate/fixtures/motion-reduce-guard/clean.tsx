import { cn } from './cn';

export const Blink = () => (
  <>
    <div className="animate-bui-blink motion-reduce:animate-none" />
    <div className="motion-safe:animate-spin" />
    <div className="animate-none" />
    <div className={'animate-bui-shake' + ' motion-reduce:animate-none'} />
    <div className={cn('animate-bui-flash', 'motion-reduce:hidden')} />
  </>
);
