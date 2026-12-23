import type { StaticImageData } from 'next/image';

import type { Sprite } from './art';
import logo from './logo.png';
import { MIN_DENSITY, type Size, TITLE, TURN_PHONE } from './manifest';
import titleTallLit from './title/tall-lit.webp';
import titleTallPhotosLit from './title/tall-photos-lit.webp';
import titleTallPhotos from './title/tall-photos.webp';
import titleTall from './title/tall.webp';
import titleWideLit from './title/wide-lit.webp';
import titleWide from './title/wide.webp';
import turnPhone from './turn-phone.webp';

export const imagePixels = ({ width, height }: Size): Size => ({
  width: width * MIN_DENSITY,
  height: height * MIN_DENSITY,
});

/** A whole image as one sprite */
export const picture = (image: StaticImageData): Sprite => ({
  image,
  box: { x: 0, y: 0, width: image.width, height: image.height },
});

type OpeningName =
  | 'logo'
  | `title/${keyof typeof TITLE}${'' | '-lit'}`
  | `turn-phone/${keyof typeof TURN_PHONE}`;

/**
 * The art the page opens with, apart from `ART`: importing that brings every
 * atlas' boxes and every picture's data, which the first load can do without
 */
export const OPENING_ART = {
  logo: picture(logo),
  'title/tall': picture(titleTall),
  'title/tall-photos': picture(titleTallPhotos),
  'title/wide': picture(titleWide),
  // The lamp's flare, which the title asks for only once the screens behind it are there
  'title/tall-lit': picture(titleTallLit),
  'title/tall-photos-lit': picture(titleTallPhotosLit),
  'title/wide-lit': picture(titleWideLit),
  ...(Object.fromEntries(
    Object.entries(TURN_PHONE).map(([pose, { x, ...size }]) => [
      `turn-phone/${pose}`,
      {
        image: turnPhone,
        box: { x: x * MIN_DENSITY, y: 0, ...imagePixels(size) },
      },
    ]),
  ) as Record<Extract<OpeningName, `turn-phone/${string}`>, Sprite>),
} satisfies Record<OpeningName, Sprite>;
