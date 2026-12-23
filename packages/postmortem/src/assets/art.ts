import type { StaticImageData } from 'next/image';

import type { PersonId } from '../lib/cast';
import type { RevealScene } from '../lib/incident';
import { ATLAS_BOXES, type AtlasName, type AtlasSprite } from './atlas';
import pixelFigures from './atlas/pixel-figures.webp';
import pixelFloors from './atlas/pixel-floors.webp';
import pixelFurniture from './atlas/pixel-furniture.webp';
import pixelGhost from './atlas/pixel-ghost.webp';
import pixelLanding from './atlas/pixel-landing.webp';
import pixelMarkers from './atlas/pixel-markers.webp';
import pixelMarks from './atlas/pixel-marks.webp';
import pixelObjects from './atlas/pixel-objects.webp';
import pixelPortraits from './atlas/pixel-portraits.webp';
import pixelWalls from './atlas/pixel-walls.webp';
import agileCoach from './endings/agile-coach.webp';
import boss from './endings/boss.webp';
import ines from './endings/designer-ines.webp';
import kim from './endings/designer-kim.webp';
import theo from './endings/designer-theo.webp';
import bo from './endings/dev-bo.webp';
import lena from './endings/dev-lena.webp';
import sam from './endings/dev-sam.webp';
import ghost from './endings/ghost.webp';
import intern from './endings/intern.webp';
import it from './endings/it.webp';
import leni from './endings/leni.webp';
import jo from './endings/pm-jo.webp';
import nadia from './endings/pm-nadia.webp';
import piet from './endings/pm-piet.webp';
import floorScene from './endings/scene-floor.webp';
import meetingRoomScene from './endings/scene-meetingRoom.webp';
import officeScene from './endings/scene-office.webp';
import studioScene from './endings/scene-studio.webp';
import logo from './logo.png';
import {
  GHOST_CELLS,
  MIN_DENSITY,
  POSE_CELL,
  REVEAL,
  type Size,
  type SpriteName,
  TURN_PHONE,
} from './manifest';
import titleTallLit from './title/tall-lit.webp';
import titleTallPhotosLit from './title/tall-photos-lit.webp';
import titleTallPhotos from './title/tall-photos.webp';
import titleTall from './title/tall.webp';
import titleWideLit from './title/wide-lit.webp';
import titleWide from './title/wide.webp';
import turnPhone from './turn-phone.webp';

export { GHOST_CELLS, POSE_CELL };

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * One picture: the box of `image` it takes up, in the image's own pixels,
 * at least `MIN_DENSITY` of them per stage pixel of its `sizeOf`, drawn
 * pixelated where an art pixel covers whole device pixels
 */
export interface Sprite {
  image: StaticImageData;
  box: Rect;
}

/** A sheet's `count` equal cells, left to right from the image's corner, in the image's own pixels */
export interface SheetMeta {
  cell: { width: number; height: number };
  count: number;
}

/** Several poses of one figure in a row of equal cells */
export interface Sheet {
  image: StaticImageData;
  meta: SheetMeta;
}

export type ArtFor<N extends SpriteName> = N extends
  | `reveal/${string}`
  | 'ghost'
  ? Sheet
  : Sprite;

export type SheetName = Extract<SpriteName, `reveal/${string}` | 'ghost'>;

/** The art there is, by name. A name missing here is drawn as a placeholder */
const IMAGES: Record<AtlasName, StaticImageData> = {
  'pixel-figures': pixelFigures,
  'pixel-portraits': pixelPortraits,
  'pixel-furniture': pixelFurniture,
  'pixel-ghost': pixelGhost,
  'pixel-floors': pixelFloors,
  'pixel-objects': pixelObjects,
  'pixel-landing': pixelLanding,
  'pixel-marks': pixelMarks,
  'pixel-markers': pixelMarkers,
  'pixel-walls': pixelWalls,
};

const sprites = (atlas: AtlasName): Partial<Record<AtlasSprite, Sprite>> =>
  Object.fromEntries(
    Object.entries(ATLAS_BOXES[atlas]).map(([name, box]) => [
      name,
      { image: IMAGES[atlas], box },
    ]),
  );

const SCENES: Record<RevealScene, StaticImageData> = {
  floor: floorScene,
  meetingRoom: meetingRoomScene,
  office: officeScene,
  studio: studioScene,
};

const REVEALS: Record<PersonId, StaticImageData> = {
  'agile-coach': agileCoach,
  boss,
  'designer-ines': ines,
  'designer-kim': kim,
  'designer-theo': theo,
  'dev-bo': bo,
  'dev-lena': lena,
  'dev-sam': sam,
  intern,
  it,
  leni,
  'pm-jo': jo,
  'pm-nadia': nadia,
  'pm-piet': piet,
};

const imagePixels = ({ width, height }: Size): Size => ({
  width: width * MIN_DENSITY,
  height: height * MIN_DENSITY,
});

const picture = (image: StaticImageData): Sprite => ({
  image,
  box: { x: 0, y: 0, width: image.width, height: image.height },
});

const scenes = Object.fromEntries(
  Object.entries(SCENES).map(([room, image]) => [
    `scene/${room}`,
    picture(image),
  ]),
);

const sheet = (image: StaticImageData, count: number): Sheet => ({
  image,
  meta: { cell: imagePixels(REVEAL), count },
});

const reveals = Object.fromEntries(
  Object.entries(REVEALS).map(([id, image]) => [
    `reveal/${id}`,
    sheet(image, Object.keys(POSE_CELL).length),
  ]),
);

const turnPhones = Object.fromEntries(
  Object.entries(TURN_PHONE).map(([pose, { x, ...size }]) => [
    `turn-phone/${pose}`,
    {
      image: turnPhone,
      box: { x: x * MIN_DENSITY, y: 0, ...imagePixels(size) },
    },
  ]),
);

export const ART: { readonly [N in SpriteName]?: ArtFor<N> } = Object.assign(
  {},
  ...(Object.keys(IMAGES) as AtlasName[]).map(sprites),
  scenes,
  reveals,
  { ghost: sheet(ghost, Object.values(GHOST_CELLS).flat().length) },
  { logo: picture(logo) },
  {
    'title/tall': picture(titleTall),
    'title/tall-photos': picture(titleTallPhotos),
    'title/wide': picture(titleWide),
    'title/tall-lit': picture(titleTallLit),
    'title/tall-photos-lit': picture(titleTallPhotosLit),
    'title/wide-lit': picture(titleWideLit),
  },
  turnPhones,
);

export const artFor = <N extends SpriteName>(name: N): ArtFor<N> | undefined =>
  ART[name];
