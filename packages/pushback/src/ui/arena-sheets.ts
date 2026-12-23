import type { StaticImageData } from 'next/image';

import bo from '../assets/arena/dev-bo.png';
import floor from '../assets/arena/floor.png';
import meeting from '../assets/arena/meeting.png';
import office from '../assets/arena/office.png';
import jo from '../assets/arena/pm-jo.png';
import nadia from '../assets/arena/pm-nadia.png';
import piet from '../assets/arena/pm-piet.png';
import studio from '../assets/arena/studio.png';
import type { ArenaId } from '../lib/arena/cast';
import type { SceneId } from '../lib/characters';

export const ARENA_SHEETS: Record<ArenaId, StaticImageData> = {
  'pm-jo': jo,
  'pm-piet': piet,
  'pm-nadia': nadia,
  'dev-bo': bo,
};

export const ARENA_ROOMS: Record<SceneId, StaticImageData> = {
  floor,
  meeting,
  studio,
  office,
};
