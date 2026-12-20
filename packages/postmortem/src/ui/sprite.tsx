'use client';

import { usePixels } from '@sebald/blip-ui';
import {
  type CSSProperties,
  type RefObject,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
} from 'react';

import type { Sprite } from '../assets/art';
import { PORTRAIT } from '../assets/manifest';
import { artPixel, snapOffset } from './art-pixel';

interface SpriteImageProps {
  sprite: Sprite;
  /** The room it fills, in stage pixels */
  size: number;
}

export const px = (n: number) => `calc(var(--px) * ${n})`;

/** Lengths in the art's own pixels, `--art` CSS pixels each (`useArtPixel`) */
export const artPx = (n: number) => `calc(var(--art) * ${n})`;

/** Sets `--art` (`useArtPixel`) for the lengths `artPx` gives inside */
export const artUnit = (art: string) => ({ '--art': art }) as CSSProperties;

/**
 * `sprite` as a background `width` art pixels wide, moved so only its box
 * shows. Art drawn 1:1 (a box as big as its size) is scaled by whole
 * pixels, without smoothing; art still painted at several image pixels
 * per art pixel is scaled down smooth
 */
export const spriteBackground = (
  { image, box }: Sprite,
  width: number,
): CSSProperties => {
  const k = width / box.width;
  return {
    backgroundImage: `url(${image.src})`,
    backgroundSize: `${artPx(image.width * k)} ${artPx(image.height * k)}`,
    backgroundPosition: `${artPx(-box.x * k)} ${artPx(-box.y * k)}`,
    imageRendering: Number.isInteger(k) ? 'pixelated' : undefined,
  };
};

/**
 * A portrait's art in a frame `size` stage pixels square, centred, each
 * of its pixels a whole number of device pixels (`useArtPixel`)
 */
export const SpriteImage = ({ sprite, size }: SpriteImageProps) => {
  const art = useArtPixel(size, PORTRAIT.width);
  const box = useRef<HTMLSpanElement>(null);
  useOnDevicePixels(box);
  return (
    <span
      aria-hidden
      data-slot="sprite"
      className="flex size-full items-center justify-center"
      style={artUnit(art)}
    >
      <span
        ref={box}
        className="block shrink-0"
        style={{
          width: artPx(PORTRAIT.width),
          height: artPx(
            PORTRAIT.width * (sprite.box.height / sprite.box.width),
          ),
          ...spriteBackground(sprite, PORTRAIT.width),
        }}
      />
    </span>
  );
};

/** Blip UI's `Portrait` sizes, in stage pixels */
export const PORTRAIT_SIZES = {
  small: 20,
  medium: PORTRAIT.width,
  large: 44,
} as const;

const subscribe = (onChange: () => void) => {
  let query: MediaQueryList | undefined;
  const watch = () => {
    query?.removeEventListener('change', changed);
    query = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
    query.addEventListener('change', changed);
  };
  const changed = () => {
    watch();
    onChange();
  };
  watch();
  return () => query?.removeEventListener('change', changed);
};

const useDevicePixelRatio = () =>
  useSyncExternalStore(
    subscribe,
    () => window.devicePixelRatio || 1,
    () => 1,
  );

/**
 * `artPixel` on the stage around, as a CSS length for `--art`: the art,
 * `art` pixels wide, in `space` stage pixels
 */
export const useArtPixel = (space: number, art: number): string => {
  const { scale } = usePixels();
  const dpr = useDevicePixelRatio();
  return `${artPixel({ space, art, scale, dpr })}px`;
};

/**
 * Keeps `ref`'s box on a whole device pixel, moved by `translate`, so
 * every art pixel in it is the same number of device pixels. Measured a
 * frame after each render, once the stage has snapped itself (its layout
 * effect runs after its children's), and again on a resize
 */
export const useOnDevicePixels = (ref: RefObject<HTMLElement | null>) => {
  const shift = useRef({ x: 0, y: 0 });
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = element.getBoundingClientRect();
      const x = dpr > 1 ? snapOffset(rect.left - shift.current.x, dpr) : 0;
      const y = dpr > 1 ? snapOffset(rect.top - shift.current.y, dpr) : 0;
      if (x === shift.current.x && y === shift.current.y) return;
      shift.current = { x, y };
      element.style.translate = x || y ? `${x}px ${y}px` : '';
    };
    const frame = requestAnimationFrame(measure);
    window.addEventListener('resize', measure);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', measure);
    };
  });
};
