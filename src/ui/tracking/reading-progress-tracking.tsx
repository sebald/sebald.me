'use client';

import { type PropsWithChildren, useEffect, useRef } from 'react';

import type { AnalyticsEvents } from '@/lib/analytics';
import {
  createVisibleClock,
  PROGRESS_MILESTONES,
  trackEvent,
} from '@/lib/analytics';

const MIN_READ_FACTOR = 0.5;

type Milestone = AnalyticsEvents['Read Progress']['milestone'];

export interface ReadingProgressTrackingProps extends PropsWithChildren {
  note: string;
  minutes: number;
}

export const ReadingProgressTracking = ({
  note,
  minutes,
  children,
}: ReadingProgressTrackingProps) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const minReadMs = minutes * 60_000 * MIN_READ_FACTOR;
    const isVisible = () => document.visibilityState === 'visible';
    const clock = createVisibleClock(performance.now(), isVisible());
    const sent = new Set<Milestone>();
    let endReached = false;
    let readTimer: ReturnType<typeof setTimeout> | undefined;

    const send = (milestone: Milestone) => {
      if (sent.has(milestone)) return;
      sent.add(milestone);
      trackEvent('Read Progress', { milestone, note });
    };

    const checkRead = () => {
      clearTimeout(readTimer);
      readTimer = undefined;
      if (!endReached || sent.has('read') || !isVisible()) return;

      const remaining = minReadMs - clock.elapsed(performance.now());
      if (remaining <= 0) send('read');
      else readTimer = setTimeout(checkRead, remaining);
    };

    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;

        const pct = (entry.target as HTMLElement).dataset.milestone;
        send(`${pct}%` as Milestone);
        observer.unobserve(entry.target);

        if (pct === '100') {
          endReached = true;
          checkRead();
        }
      }
    });
    el.querySelectorAll(':scope > [data-milestone]').forEach(marker =>
      observer.observe(marker),
    );

    const handleVisibility = () => {
      clock.setVisible(isVisible(), performance.now());
      checkRead();
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      observer.disconnect();
      clearTimeout(readTimer);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [note, minutes]);

  return (
    <div ref={ref} className="relative">
      {children}
      {PROGRESS_MILESTONES.map(pct => (
        <span
          key={pct}
          data-milestone={pct}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 size-px"
          style={{ top: `calc(${pct}% - 1px)` }}
        />
      ))}
    </div>
  );
};
