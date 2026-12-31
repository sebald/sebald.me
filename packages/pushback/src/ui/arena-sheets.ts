import type { StaticImageData } from 'next/image';

import boss from '../assets/arena/boss.webp';
import ines from '../assets/arena/designer-ines.webp';
import kim from '../assets/arena/designer-kim.webp';
import theo from '../assets/arena/designer-theo.webp';
import bo from '../assets/arena/dev-bo.webp';
import lena from '../assets/arena/dev-lena.webp';
import sam from '../assets/arena/dev-sam.webp';
import floor from '../assets/arena/floor.webp';
import meeting from '../assets/arena/meeting.webp';
import office from '../assets/arena/office.webp';
import jo from '../assets/arena/pm-jo.webp';
import nadia from '../assets/arena/pm-nadia.webp';
import piet from '../assets/arena/pm-piet.webp';
import studio from '../assets/arena/studio.webp';
import type { ArenaId } from '../lib/arena/cast';
import type { SceneId } from '../lib/characters';
import { loadImage } from './load-image';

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
