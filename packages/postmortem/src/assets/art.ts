import type { StaticImageData } from 'next/image';

import type { PersonId } from '../lib/cast';
import type { RevealScene } from '../lib/incident';
import type { REVEAL_SPRITES, SpriteName } from './manifest';
import { portraitBox } from './portrait';
import floorPoster from './scenes/floor/poster.png';
import floorLoop1x from './scenes/floor/scene-1x.webp';
import floorLoop from './scenes/floor/scene.webp';
import meetingRoomPoster from './scenes/meetingRoom/poster.png';
import meetingRoomLoop1x from './scenes/meetingRoom/scene-1x.webp';
import meetingRoomLoop from './scenes/meetingRoom/scene.webp';
import officePoster from './scenes/office/poster.png';
import officeLoop1x from './scenes/office/scene-1x.webp';
import officeLoop from './scenes/office/scene.webp';
import rooms from './scenes/rooms.json';
import studioPoster from './scenes/studio/poster.png';
import studioLoop1x from './scenes/studio/scene-1x.webp';
import studioLoop from './scenes/studio/scene.webp';
import bossMeta from './sheets/boss.json';
import boss from './sheets/boss.png';
import inesMeta from './sheets/designer-ines.json';
import ines from './sheets/designer-ines.png';
import kimMeta from './sheets/designer-kim.json';
import kim from './sheets/designer-kim.png';
import theoMeta from './sheets/designer-theo.json';
import theo from './sheets/designer-theo.png';
import boMeta from './sheets/dev-bo.json';
import bo from './sheets/dev-bo.png';
import lenaMeta from './sheets/dev-lena.json';
import lena from './sheets/dev-lena.png';
import samMeta from './sheets/dev-sam.json';
import sam from './sheets/dev-sam.png';
import ghostMeta from './sheets/ghost.json';
import ghost from './sheets/ghost.png';
import joMeta from './sheets/pm-jo.json';
import jo from './sheets/pm-jo.png';
import nadiaMeta from './sheets/pm-nadia.json';
import nadia from './sheets/pm-nadia.png';
import pietMeta from './sheets/pm-piet.json';
import piet from './sheets/pm-piet.png';

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** A sheet's cells, as the pixel-sprite skill's `sheet.mjs` writes them */
export interface SheetMeta {
  cell: { width: number; height: number };
  count: number;
  cells: {
    box: Rect;
    clipped: boolean;
    /**
     * How far the figure is drawn along its own facing so its feet stand
     * where the idle cell's do; 0 on idle, none on sheets not stood on feet
     */
    dx?: number;
  }[];
  /** Found by `features.mjs` on a model sheet, for the talking mouth */
  features?: {
    head: Rect;
    mouth: Rect | null;
    talkMouth: { x: number; y: number } | null;
    eye: { x: number; y: number };
  };
}

/** Several poses of one figure in a row of equal cells */
export interface Sheet {
  image: StaticImageData;
  meta: SheetMeta;
}

/**
 * One picture: the box of `image` it takes up. A token's breathing is made
 * in code from this one frame, as Pushback's idle is
 */
export interface Sprite {
  image: StaticImageData;
  box: Rect;
}

/** A room for the reveal, as Pushback's duels show it */
export interface SceneArt {
  /** 8x export, for a stage that is not on whole device pixels */
  loop: StaticImageData;
  /** Native frames, blown up with hard edges on whole device pixels */
  loop1x: StaticImageData;
  /** The still frame for reduced motion */
  poster: StaticImageData;
  /** How much the room was shrunk from its render to fit the cast's scale */
  factor: number;
}

export type ArtFor<N extends SpriteName> = N extends `scene/${string}`
  ? SceneArt
  : N extends `reveal/${string}` | 'ghost'
    ? Sheet
    : Sprite;

export type SheetName = Extract<SpriteName, `reveal/${string}` | 'ghost'>;

/**
 * A model sheet's cells, left to right. `features` (the talking mouth) is
 * missing on a sheet whose figure never talks: Leni's
 */
export const POSE_CELL = {
  idle: 0,
  talk: 1,
  taunt: 2,
  flinch: 3,
  win: 4,
  lose: 5,
} as const;

/** The ghost's sheet: two hover frames, then pointing */
export const GHOST_CELLS = { hover: [0, 1], point: 2 } as const;

const portrait = ({ image, meta }: Sheet): Sprite => ({
  image,
  box: portraitBox(meta),
});

export type Copied =
  | `reveal/${Exclude<PersonId, (typeof REVEAL_SPRITES)[number]>}`
  | 'ghost'
  | `scene/${RevealScene}`
  | `portrait/${Exclude<PersonId, (typeof REVEAL_SPRITES)[number]> | 'ghost'}`;

/**
 * The art there is, by name. A name missing here is drawn as a
 * placeholder; what was copied from Pushback is always here
 */
export const ART: { readonly [N in SpriteName]?: ArtFor<N> } & Readonly<
  Record<Copied, unknown>
> = {
  'reveal/pm-jo': { image: jo, meta: joMeta },
  'reveal/pm-piet': { image: piet, meta: pietMeta },
  'reveal/pm-nadia': { image: nadia, meta: nadiaMeta },
  'reveal/dev-sam': { image: sam, meta: samMeta },
  'reveal/dev-lena': { image: lena, meta: lenaMeta },
  'reveal/dev-bo': { image: bo, meta: boMeta },
  'reveal/designer-ines': { image: ines, meta: inesMeta },
  'reveal/designer-theo': { image: theo, meta: theoMeta },
  'reveal/designer-kim': { image: kim, meta: kimMeta },
  'reveal/boss': { image: boss, meta: bossMeta },
  ghost: { image: ghost, meta: ghostMeta },
  'portrait/pm-jo': portrait({ image: jo, meta: joMeta }),
  'portrait/pm-piet': portrait({ image: piet, meta: pietMeta }),
  'portrait/pm-nadia': portrait({ image: nadia, meta: nadiaMeta }),
  'portrait/dev-sam': portrait({ image: sam, meta: samMeta }),
  'portrait/dev-lena': portrait({ image: lena, meta: lenaMeta }),
  'portrait/dev-bo': portrait({ image: bo, meta: boMeta }),
  'portrait/designer-ines': portrait({ image: ines, meta: inesMeta }),
  'portrait/designer-theo': portrait({ image: theo, meta: theoMeta }),
  'portrait/designer-kim': portrait({ image: kim, meta: kimMeta }),
  'portrait/boss': portrait({ image: boss, meta: bossMeta }),
  'portrait/ghost': portrait({ image: ghost, meta: ghostMeta }),
  'scene/office': {
    loop: officeLoop,
    loop1x: officeLoop1x,
    poster: officePoster,
    factor: rooms.office,
  },
  'scene/meetingRoom': {
    loop: meetingRoomLoop,
    loop1x: meetingRoomLoop1x,
    poster: meetingRoomPoster,
    factor: rooms.meetingRoom,
  },
  'scene/floor': {
    loop: floorLoop,
    loop1x: floorLoop1x,
    poster: floorPoster,
    factor: rooms.floor,
  },
  'scene/studio': {
    loop: studioLoop,
    loop1x: studioLoop1x,
    poster: studioPoster,
    factor: rooms.studio,
  },
};

export function artFor<N extends Copied>(name: N): ArtFor<N>;
export function artFor<N extends SpriteName>(name: N): ArtFor<N> | undefined;
export function artFor(name: SpriteName) {
  return ART[name];
}
