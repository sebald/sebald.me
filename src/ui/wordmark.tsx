import localFont from 'next/font/local';

import { cn } from '@/lib/styles.utils';

const geistMono = localFont({
  src: '../css/geist-mono/latin.woff2',
  weight: '100 900',
  display: 'swap',
  adjustFontFallback: false,
  fallback: ['monospace'],
});

export function Wordmark({
  as: Component = 'span',
  className,
}: {
  as?: 'span' | 'h1';
  className?: string;
}) {
  return (
    <Component
      className={cn(
        geistMono.className,
        'wordmark-type flex items-center font-semibold tracking-tight text-mist-50',
        className,
      )}
    >
      Sebastian Sebald
    </Component>
  );
}
