'use client';

import { fontSizeFor, usePixels } from '@sebald/blip-ui';
import {
  type CSSProperties,
  type RefObject,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';

import type { Sprite } from '../assets/art';
import { CELL, MIN_DENSITY, PORTRAIT, TALL_CELL } from '../assets/manifest';
import { faceRoom, isTight } from './air';
import {
  artPixel,
  boardPixel,
  LARGEST_CELL,
  largestArt,
  onArtGrid,
  snapOffset,
  topRow,
  wideRoom,
} from './art-pixel';
import { SIGN_FONT } from './room-signs';
import { buildingSize } from './walls';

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
 * `crop` is what the tile may cut of a person (`SpriteImage`)
 */
export const useFaceTile = (
  row: RefObject<HTMLElement | null>,
  faces: number,
): { style?: CSSProperties; crop: number } => {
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
  const art = artAt(crop);
  return {
    style: {
      '--tile': `${Math.min(space, art * PORTRAIT.width)}px`,
    } as CSSProperties,
    crop,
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
// hair, hats and shoulders, on none of the 15 portraits a face. A quarter and a
// little: at 1280 by 800 on a 2x screen the room is half a CSS pixel short of it
const TIGHT_CROP = 0.26;

/** The room for the art in Blip UI's `Portrait` sizes, inside its padding, in stage pixels */
export const PORTRAIT_SIZES = {
  small: 16,
  medium: PORTRAIT.width,
  large: 48,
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

export const useDevicePixelRatio = () =>
  useSyncExternalStore(
    subscribe,
    () => window.devicePixelRatio || 1,
    () => 1,
  );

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

/** The tall stage's width in stage pixels, whatever its height */
const STAGE_WIDTH = 320;

/** The height of the row across the top of the wide board (`topRow`) */
export const useTopRow = (): number => {
  const { scale } = usePixels();
  return topRow({ font: fontSizeFor(scale), scale });
};

/**
 * The board's `--art`, for one of `size` cells a side: on the wide stage as
 * large as the window's height, the row on top and the column beside it allow, up to `LARGEST_CELL`, on the tall
 * one by its cell (`boardPixel`)
 */
export const useBoardPixel = (size: number): string => {
  const { tall, columns, rows, scale } = usePixels();
  const dpr = useDevicePixelRatio();
  const top = useTopRow();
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
  const whole = fit(TALL_CELL, CELL);
  const width = STAGE_WIDTH * scale;
  return `${boardPixel({ whole, cell: CELL, width, height: rows * scale })}px`;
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

/** A sign's letters on the wide stage, in the kit's pixels: as high as its small text */
const WIDE_SIGN_FONT = 4;

/** A sign's letters on a small phone, in CSS pixels, the first that fits its room */
const TALL_SIGN_FONTS = [12, 11];

/**
 * How large the room signs are against how they are drawn (`roomSignsOf`),
 * the best first: on the wide stage they keep the size of the text beside
 * the board, however large that is, on a small phone they grow to be read
 */
export const useSignScales = (size: number): readonly number[] => {
  const { tall, scale } = usePixels();
  const board = parseFloat(useBoardPixel(size));
  return useMemo(() => {
    const drawn = SIGN_FONT * board;
    return tall
      ? [...TALL_SIGN_FONTS.map(font => font / drawn).filter(k => k > 1), 1]
      : [Math.min(1, (WIDE_SIGN_FONT * scale) / drawn)];
  }, [tall, scale, board]);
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
