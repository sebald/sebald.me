import blue from './blue.webp';
import dawn from './dawn.webp';
import day from './day.webp';
import night from './night.webp';
import type { Light } from './scene';

export const scenes = [day, dawn, night, blue] as const;
export function lightAt(hour: number, month: number): Light {
  // Shift the light by at most one hour over the year.
  const summer = Math.round(Math.cos(((month - 6) * Math.PI) / 6));
  if (hour < 5 - summer || hour >= 22 + summer) return 2;
  if (hour < 10 - summer) return 1;
  return hour < 16 + summer ? 0 : 3;
}
