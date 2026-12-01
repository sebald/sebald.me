'use client';

import { useMemo } from 'react';

/** Where and how the readouts are written; both default to the viewer's */
export interface TimeReadoutOptions {
  /** A BCP 47 tag for the date; the browser's language by default */
  locale?: string;
  /** An IANA zone for the date; the viewer's own by default */
  timeZone?: string;
}

/** What a screen writes for a time: the text and the value for `<time dateTime>` */
export interface TimeReadout {
  /** Seconds as `m:ss` below an hour, `h:mm:ss` from one */
  playTime: (seconds: number) => string;
  /** The same seconds as an ISO 8601 duration (`PT3M25S`) */
  duration: (seconds: number) => string;
  /** An ISO date as a short month and the time ("2 Nov, 10:00"); anything else comes back as given */
  savedAt: (iso: string) => string;
}

const whole = (seconds: number) =>
  Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;

const pad = (n: number) => String(n).padStart(2, '0');

/** The readouts for a locale; the hook memoizes this, tests call it */
export const timeReadout = ({
  locale,
  timeZone,
}: TimeReadoutOptions = {}): TimeReadout => {
  let format: Intl.DateTimeFormat | undefined;
  try {
    format = new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      minute: '2-digit',
      timeZone,
    });
  } catch {
    // An unknown locale or zone: the dates stay as they were given
  }
  return {
    playTime: seconds => {
      const total = whole(seconds);
      const h = Math.floor(total / 3600);
      const m = Math.floor((total % 3600) / 60);
      const s = total % 60;
      return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
    },
    duration: seconds => {
      const total = whole(seconds);
      const h = Math.floor(total / 3600);
      const m = Math.floor((total % 3600) / 60);
      return `PT${h ? `${h}H` : ''}${h || m ? `${m}M` : ''}${total % 60}S`;
    },
    savedAt: iso => {
      const date = new Date(iso);
      return format && !Number.isNaN(date.getTime())
        ? format.format(date)
        : iso;
    },
  };
};

/**
 * Play time and a save's date, written the way a player reads them.
 * Formatting only: the screen renders the text in its own
 * `<time dateTime>`.
 */
export const useTimeReadout = ({
  locale,
  timeZone,
}: TimeReadoutOptions = {}): TimeReadout =>
  useMemo(() => timeReadout({ locale, timeZone }), [locale, timeZone]);
