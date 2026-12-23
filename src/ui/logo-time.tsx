import { cn } from '@/lib/styles.utils';

import { LiveLogo, type LiveLogoProps } from './logo-time-live';

// The classes are merged here, on the server, so the home page doesn't load
// tailwind-merge for them
export const TimeLogo = ({ className, ...props }: LiveLogoProps) => (
  <LiveLogo {...props} className={cn('shrink-0', className)} />
);
