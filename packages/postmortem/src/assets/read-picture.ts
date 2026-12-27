import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

type Rgb = readonly [number, number, number];

/** A picture's pixels, four bytes each: red, green, blue, alpha */
export interface Picture {
  data: Buffer;
  width: number;
  height: number;
}

// sharp comes with Next, and pnpm hands it to nobody else
const sharp = createRequire(
  createRequire(import.meta.url).resolve('next/package.json'),
)('sharp') as (path: string) => {
  ensureAlpha: () => {
    raw: () => {
      toBuffer: (options: { resolveWithObject: true }) => Promise<{
        data: Buffer;
        info: { width: number; height: number };
      }>;
    };
  };
};

/** For the tests: a picture of this folder, by its path in it */
export const readPicture = async (path: string): Promise<Picture> => {
  const { data, info } = await sharp(
    fileURLToPath(new URL(path, import.meta.url)),
  )
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
};

/** An sRGB channel, 0 to 255, as light */
export const linear = (value: number) =>
  value / 255 <= 0.04045
    ? value / 255 / 12.92
    : ((value / 255 + 0.055) / 1.055) ** 2.4;

export const luminance = ([r, g, b]: Rgb) =>
  0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);

/** WCAG's contrast of two luminances */
export const contrast = (a: number, b: number) =>
  (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
