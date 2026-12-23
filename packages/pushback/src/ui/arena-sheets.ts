import type { StaticImageData } from 'next/image';

import bo from '../assets/arena/dev-bo.png';
import floor from '../assets/arena/floor.png';
import jo from '../assets/arena/pm-jo.png';
import type { ArenaId } from '../lib/arena/cast';

export const ARENA_SHEETS: Record<ArenaId, StaticImageData> = {
  'pm-jo': jo,
  'dev-bo': bo,
};

export const ARENA_ROOM: StaticImageData = floor;
