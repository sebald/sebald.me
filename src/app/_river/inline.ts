import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import type { Light } from './scene';

const skies = ['day', 'dawn', 'night', 'blue'] as const;

const dataUri = (file: string, mime: string) => {
  const data = readFileSync(join(process.cwd(), 'src/app/_river', file));
  return `data:${mime};base64,${data.toString('base64')}`;
};

/**
 * The pictures that are part of the page, so the header is never empty while
 * the scene loads: a still of the scene with its sun or moon
 * (`scripts/river-stills.mjs`), and that sun or moon alone for the lossless
 * scene, which comes without
 */
export const inlinePictures = (period: Light) => ({
  still: dataUri(`stills/${skies[period]}.avif`, 'image/avif'),
  overlay: dataUri(`${skies[period]}-light.webp`, 'image/webp'),
});
