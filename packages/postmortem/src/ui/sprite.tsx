import type { CSSProperties } from 'react';

import type { Sprite } from '../assets/art';
import { PORTRAIT } from '../assets/manifest';

interface SpriteImageProps {
  sprite: Sprite;
  /** Its width in stage pixels; the box is scaled to it */
  size: number;
}

export const px = (n: number) => `calc(var(--px) * ${n})`;

/**
 * `sprite` as a background `width` stage pixels wide, scaled smooth (the
 * art is painted at several image pixels per stage pixel) and moved so
 * only its box shows
 */
export const spriteBackground = (
  { image, box }: Sprite,
  width: number,
): CSSProperties => {
  const k = width / box.width;
  return {
    backgroundImage: `url(${image.src})`,
    backgroundSize: `${px(image.width * k)} ${px(image.height * k)}`,
    backgroundPosition: `${px(-box.x * k)} ${px(-box.y * k)}`,
  };
};

export const SpriteImage = ({ sprite, size }: SpriteImageProps) => (
  <span
    aria-hidden
    data-slot="sprite"
    className="block"
    style={{
      width: px(size),
      height: px(sprite.box.height * (size / sprite.box.width)),
      ...spriteBackground(sprite, size),
    }}
  />
);

/** Blip UI's `Portrait` sizes, in stage pixels */
export const PORTRAIT_SIZES = {
  small: 20,
  medium: PORTRAIT.width,
  large: 44,
} as const;
