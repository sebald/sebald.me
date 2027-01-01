import type { Light } from './scene';

// Whole-hour approximations for Freiburg, shared with the Inventory slider.
const dusk = [17, 18, 18, 20, 21, 22, 22, 21, 20, 19, 17, 17];

export const duskHour = (month: number) => dusk[month - 1];

export function lightAt(hour: number, month: number): Light {
  // Dawn and the start of night move by up to an hour.
  const summer = Math.round(Math.cos(((month - 6) * Math.PI) / 6));
  if (hour < 5 - summer || hour >= 22 + summer) return 2;
  if (hour < 10 - summer) return 1;
  return hour < duskHour(month) ? 0 : 3;
}

const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Berlin',
  month: 'numeric',
  hour: '2-digit',
  hourCycle: 'h23',
});

export function freiburgLight(date: Date): Light {
  const parts = clock.formatToParts(date);
  const hour = Number(parts.find(part => part.type === 'hour')?.value);
  const month = Number(parts.find(part => part.type === 'month')?.value);
  return lightAt(hour, month);
}

export const skyNames = ['day', 'dawn', 'night', 'blue'] as const;
