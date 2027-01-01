'use client';

import { fontSizeFor, usePixels } from '@sebald/blip-ui';
import {
  type CSSProperties,
  type RefObject,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import type { Sprite } from '../assets/art';
import { CELL, MIN_DENSITY, PORTRAIT } from '../assets/manifest';
import { faceRoom, isTight } from './air';
import {
  artPixel,
  LARGEST_CELL,
  largestArt,
  onArtGrid,
  snapOffset,
  topRow,
  wideRoom,
} from './art-pixel';
import { signLetters } from './room-signs';
import { useDevicePixelRatio } from './use-device-pixel-ratio';
import { useTallBoard } from './use-tall-board';
import { buildingSize } from './walls';

export { useDevicePixelRatio };

interface SpriteImageProps {
  sprite: Sprite;
  /** The room it fills, in stage pixels */
  size: number;
  /**
   * The art's width in stage pixels, fitted to the frame as a face is:
   * an object's (`TARGET_OBJECT`) is narrower than a face's
   * @default PORTRAIT.width
   */
  width?: number;
  /** How much of the art the frame may cut (`artPixel`) */
  crop?: number;
}

export const px = (n: number) => `calc(var(--px) * ${n})`;

/** Lengths in stage pixels of the art, `--art` CSS pixels each (`useBoardPixel`) */
export const artPx = (n: number) => `calc(var(--art) * ${n})`;

/** Sets `--art` (`useBoardPixel`) for the lengths `artPx` gives inside */
export const artUnit = (art: string) => ({ '--art': art }) as CSSProperties;

/**
 * `sprite` as a background `width` stage pixels of art wide (`artPx`),
 * moved so only its box shows. Pixel art, whose image pixels land on
 * `--art`'s grid of whole device pixels (`onArtGrid`), is drawn
 * pixelated; painted art, with more image pixels, is scaled down smooth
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
    imageRendering: onArtGrid(k, MIN_DENSITY) ? 'pixelated' : undefined,
  };
};

/**
 * Layout rounds a length down to a 64th of a CSS pixel: a frame just wide
 * enough for the next size of its art came out that much too narrow
 */
const LAYOUT_STEP = 1 / 64;

/** `--art` for `width` stage pixels of art in `frame`, `size` wide until it is laid out */
export const useFrameArt = (
  frame: RefObject<HTMLElement | null>,
  { size, width, crop }: { size: number; width: number; crop: number },
): string => {
  const room = useWidth(frame);
  const { scale } = usePixels();
  const dpr = useDevicePixelRatio();
  return `${artPixel({
    space: room === null ? size * scale : room + LAYOUT_STEP,
    art: width,
    scale: 1,
    dpr,
    density: MIN_DENSITY,
    crop,
  })}px`;
};

/**
 * A portrait's art in a frame `size` stage pixels square, or as large as
 * the frame turns out (the tall stage draws Blip UI's frames larger),
 * centred, each of its pixels a whole number of device pixels
 * (`artPixel`)
 */
export const SpriteImage = ({
  sprite,
  size,
  width = PORTRAIT.width,
  crop = FACE_CROP,
}: SpriteImageProps) => {
  const frame = useRef<HTMLSpanElement>(null);
  const art = useFrameArt(frame, { size, width, crop });
  const box = useRef<HTMLSpanElement>(null);
  useOnDevicePixels(box);
  return (
    <span
      ref={frame}
      aria-hidden
      data-slot="sprite"
      className="flex size-full items-center justify-center"
      style={artUnit(art)}
    >
      <span
        ref={box}
        className="block shrink-0"
        style={{
          width: artPx(width),
          height: artPx(width * (sprite.box.height / sprite.box.width)),
          ...spriteBackground(sprite, width),
        }}
      />
    </span>
  );
};

/**
 * `--tile` for the cast's faces on the wide stage: as large as the column
 * allows (`faceRoom`), and no wider than the face, whose art grows in whole
 * device pixels, or it stood in the tile with a gap under the shoulders.
 * None on the tall one, where a face's size comes from the phone's width.
 * `crop` is what the tile may cut of a person (`SpriteImage`), `tile` its width in CSS pixels
 */
export const useFaceTile = (
  row: RefObject<HTMLElement | null>,
  faces: number,
): { style?: CSSProperties; crop: number; tile?: number } => {
  const { tall, scale } = usePixels();
  const dpr = useDevicePixelRatio();
  const width = useWidth(row);
  if (tall) return { crop: FILL_CROP };
  const room = faceRoom({ width: (width ?? Infinity) / scale, faces, scale });
  // On a whole device pixel, or the borders of two faces come out uneven
  const space = Math.floor(room * scale * dpr + 1e-6) / dpr;
  const artAt = (crop: number) =>
    artPixel({
      space,
      art: PORTRAIT.width,
      scale: 1,
      dpr,
      density: MIN_DENSITY,
      crop,
    });
  // At a zoom of 110 or 125% two device pixels for each of the art's just
  // don't fit, and one leaves the faces at two thirds of their room
  const halved = dpr > 1 && artAt(FILL_CROP) * dpr <= MIN_DENSITY;
  const crop = halved || isTight(room) ? TIGHT_CROP : FILL_CROP;
  const tile = Math.min(space, artAt(crop) * PORTRAIT.width);
  return {
    style: { '--tile': `${tile}px` } as CSSProperties,
    crop,
    tile,
  };
};

/** `ref`'s width in CSS pixels as laid out, or null before it is */
const useWidth = (ref: RefObject<HTMLElement | null>) => {
  const [width, setWidth] = useState<number | null>(null);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) =>
      setWidth(entry!.contentRect.width || null),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return width;
};

// A face has room around it in its art: the frame may cut a sixteenth,
// 3 of 48 art pixels, rather than halve it on a phone, whose small frame
// gives 1.9 device pixels an art pixel
const FACE_CROP = 1 / 16;

// No portrait draws on its outer 4 of 48 art pixels but shoulders, a hand and
// a hood's edge. An object fills its art and may only lose what a face does
export const FILL_CROP = 1 / 6;

// Beside a full cast, and where the art would halve, the heads keep their size and lose more of their edge:
// hair, hats and shoulders, on none of the 14 portraits a face. A quarter and a
// little: at 1280 by 800 on a 2x screen the room is half a CSS pixel short of it
const TIGHT_CROP = 0.26;

/** The room for the art in Blip UI's `Portrait` sizes, inside its padding, in stage pixels */
export const PORTRAIT_SIZES = {
  medium: PORTRAIT.width,
  large: 48,
} as const;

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
      const x = snapOffset(rect.left - shift.current.x, dpr);
      const y = snapOffset(rect.top - shift.current.y, dpr);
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

export const useTopRow = (): number => {
  const { scale } = usePixels();
  return topRow({ font: fontSizeFor(scale), scale });
};

/**
 * The board's `--art`, for one of `size` cells a side: on the wide stage as
 * large as the window's height, the row on top and the column beside it allow, up to `LARGEST_CELL`, on the tall
 * one across the page (`tallBoard`)
 */
export const useBoardPixel = (size: number): string => {
  const { tall, columns, rows, scale } = usePixels();
  const dpr = useDevicePixelRatio();
  const top = useTopRow();
  const { art: tallArt } = useTallBoard();
  const fit = (space: number, art: number) =>
    artPixel({ space, art, scale, dpr, density: MIN_DENSITY });
  if (!tall) {
    const room = wideRoom({ columns, rows, top }, size + 1);
    const building = buildingSize(size);
    return `${Math.min(
      fit(room.width, building.width),
      fit(room.height, building.height),
      largestArt({ cell: CELL, dpr, density: MIN_DENSITY }),
    )}px`;
  }
  return `${tallArt}px`;
};

/** The most the wide board takes, as lengths in CSS: across as it is, down as one of the largest cells, or the column beside a small board would end with it */
export const useBoardMost = (size: number) => {
  const art = useBoardPixel(size);
  const { width, height } = buildingSize(size);
  return {
    width: `${parseFloat(art) * width}px`,
    height: `${(LARGEST_CELL / CELL) * height}px`,
  };
};

/** How high the room signs' letters are on this board (`signLetters`) */
export const useSignLetters = (size: number): readonly number[] => {
  const { tall, scale } = usePixels();
  const art = parseFloat(useBoardPixel(size));
  return useMemo(() => signLetters({ tall, scale, art }), [tall, scale, art]);
};

/** How many stage pixels of the board one of the kit's is */
export const useKitPixel = (size: number): number => {
  const { scale } = usePixels();
  return scale / parseFloat(useBoardPixel(size));
};

/**
 * The floating ghost's `--art`: the board's, but on the wide stage no larger
 * than the kit's own pixels. As large as the figures on a big board it hid
 * the buttons and statements beside it
 */
export const useGhostPixel = (size: number): string => {
  const { tall, scale } = usePixels();
  const dpr = useDevicePixelRatio();
  const board = useBoardPixel(size);
  if (tall) return board;
  const kit = artPixel({
    space: CELL,
    art: CELL,
    scale,
    dpr,
    density: MIN_DENSITY,
  });
  return `${Math.min(parseFloat(board), kit)}px`;
};
