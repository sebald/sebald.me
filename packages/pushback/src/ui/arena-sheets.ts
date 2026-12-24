import type { StaticImageData } from 'next/image';

import boss from '../assets/arena/boss.png';
import ines from '../assets/arena/designer-ines.png';
import kim from '../assets/arena/designer-kim.png';
import theo from '../assets/arena/designer-theo.png';
import bo from '../assets/arena/dev-bo.png';
import lena from '../assets/arena/dev-lena.png';
import sam from '../assets/arena/dev-sam.png';
import floor from '../assets/arena/floor.png';
import meeting from '../assets/arena/meeting.png';
import office from '../assets/arena/office.png';
import jo from '../assets/arena/pm-jo.png';
import nadia from '../assets/arena/pm-nadia.png';
import piet from '../assets/arena/pm-piet.png';
import studio from '../assets/arena/studio.png';
import type { ArenaId } from '../lib/arena/cast';
import type { SceneId } from '../lib/characters';
import { loadImage } from './sheets';

export const ARENA_SHEETS: Record<ArenaId, StaticImageData> = {
  'pm-jo': jo,
  'pm-piet': piet,
  'pm-nadia': nadia,
  'dev-sam': sam,
  'dev-lena': lena,
  'dev-bo': bo,
  'designer-ines': ines,
  'designer-theo': theo,
  'designer-kim': kim,
  boss,
};

export const ARENA_ROOMS: Record<SceneId, StaticImageData> = {
  floor,
  meeting,
  studio,
  office,
};

const preload = ({ src }: StaticImageData) => {
  loadImage(src).catch(() => {});
};

export const preloadRoom = (scene: SceneId) => preload(ARENA_ROOMS[scene]);

export const preloadPeople = (ids: readonly ArenaId[]) => {
  for (const id of ids) preload(ARENA_SHEETS[id]);
};
