// Raw RGBA pictures for the art scripts: { data, width, height }.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
export const sharp = createRequire(require.resolve('next/package.json'))(
  'sharp',
);

/** A path from this folder, for sharp */
export const here = path => fileURLToPath(new URL(path, import.meta.url));

export const load = async file => {
  const { data, info } = await sharp(file)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
};

export const save = ({ data, width, height }, file) =>
  sharp(data, { raw: { width, height, channels: 4 } })
    .png()
    .toFile(file);

/** Writes a picture `width` wide for the game, every pixel a hard-edged block */
export const saveWebp = (input, width, file, options) =>
  sharp(input, options)
    .resize({ width, kernel: 'nearest' })
    .webp({ lossless: true })
    .toFile(here(file));

export const blank = (width, height) => ({
  data: Buffer.alloc(width * height * 4),
  width,
  height,
});

export const crop = (image, left, top, width, height) => {
  const out = blank(width, height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const from = ((y + top) * image.width + x + left) * 4;
      image.data.copy(out.data, (y * width + x) * 4, from, from + 4);
    }
  }
  return out;
};
