import type { Sprite } from '../assets/art';
import { PORTRAIT } from '../assets/manifest';

interface SpriteImageProps {
  sprite: Sprite;
  /** Its width in stage pixels; the box is scaled to it */
  size: number;
}

const px = (n: number) => `calc(var(--px) * ${n})`;

/**
 * One box of an image, scaled smooth to `size` stage pixels wide (the
 * art is painted at several image pixels per stage pixel): the image is
 * the background, moved so only the box shows
 */
export const SpriteImage = ({
  sprite: { image, box },
  size,
}: SpriteImageProps) => {
  const k = size / box.width;
  return (
    <span
      aria-hidden
      data-slot="sprite"
      className="block"
      style={{
        width: px(size),
        height: px(box.height * k),
        backgroundImage: `url(${image.src})`,
        backgroundSize: `${px(image.width * k)} ${px(image.height * k)}`,
        backgroundPosition: `${px(-box.x * k)} ${px(-box.y * k)}`,
      }}
    />
  );
};

/** Blip UI's `Portrait` sizes, in stage pixels */
export const PORTRAIT_SIZES = {
  small: 20,
  medium: PORTRAIT.width,
  large: 44,
} as const;
