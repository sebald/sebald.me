import type { StaticImageData } from 'next/image';

import type { PersonId } from '../lib/cast';
import type { RevealScene } from '../lib/incident';
import { ATLAS_BOXES, type AtlasName, type SpriteIn } from './atlas';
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
import closingTall from './closing/tall.webp';
import closingWide from './closing/wide.webp';
import agileCoach from './endings/agile-coach.webp';
import boss from './endings/boss.webp';
import ines from './endings/designer-ines.webp';
import rosa from './endings/designer-rosa.webp';
import theo from './endings/designer-theo.webp';
import bo from './endings/dev-bo.webp';
import lena from './endings/dev-lena.webp';
import sam from './endings/dev-sam.webp';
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
import { REVEAL, type Size, type SpriteName } from './manifest';
import { OPENING_ART, imagePixels, picture } from './opening';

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

/** Several poses of one figure in a row of equal cells, left to right from the image's corner, in the image's own pixels */
export interface Sheet {
  image: StaticImageData;
  meta: { cell: Size };
}

type ArtFor<N extends SpriteName> = N extends `reveal/${string}`
  ? Sheet
  : Sprite;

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

/** Typed by the names the atlas really has, so `ART` finds a missing one */
const sprites = <A extends AtlasName>(atlas: A) =>
  Object.fromEntries(
    Object.entries(ATLAS_BOXES[atlas]).map(([name, box]) => [
      name,
      { image: IMAGES[atlas], box },
    ]),
  ) as Record<SpriteIn<A>, Sprite>;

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
  'designer-rosa': rosa,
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

const scenes = Object.fromEntries(
  Object.entries(SCENES).map(([room, image]) => [
    `scene/${room}`,
    picture(image),
  ]),
) as Record<`scene/${RevealScene}`, Sprite>;

const reveals = Object.fromEntries(
  Object.entries(REVEALS).map(([id, image]) => [
    `reveal/${id}`,
    { image, meta: { cell: imagePixels(REVEAL) } },
  ]),
) as Record<`reveal/${PersonId}`, Sheet>;

/** The art by name. A sprite without a picture is a type error here */
export const ART: { readonly [N in SpriteName]: ArtFor<N> } = {
  ...sprites('pixel-figures'),
  ...sprites('pixel-floors'),
  ...sprites('pixel-furniture'),
  ...sprites('pixel-ghost'),
  ...sprites('pixel-landing'),
  ...sprites('pixel-markers'),
  ...sprites('pixel-marks'),
  ...sprites('pixel-objects'),
  ...sprites('pixel-portraits'),
  ...sprites('pixel-walls'),
  ...scenes,
  ...reveals,
  'closing/wide': picture(closingWide),
  'closing/tall': picture(closingTall),
  ...OPENING_ART,
};

export const artFor = <N extends SpriteName>(name: N): ArtFor<N> => ART[name];
