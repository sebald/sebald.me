// Export the stills that travel inside the homepage's HTML, shown until the
// riverbank has loaded.
//
//   node scripts/river-stills.mjs
//
// Writes `src/app/_river/stills/<sky>.avif` from the sky's scene with its sun
// or moon on it, at the best quality that stays under `MAX_BYTES`. Lossy, as
// the lossless scenes are about 100 KB each. Run it after changing a scene.

import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';

// sharp is no direct dependency, resolve the copy that ships with Next
const require = createRequire(import.meta.url);
const sharp = createRequire(require.resolve('next/package.json'))('sharp');

const MAX_BYTES = 33_000;
const DIR = 'src/app/_river';

await mkdir(`${DIR}/stills`, { recursive: true });
await Promise.all(
  ['day', 'dawn', 'night', 'blue'].map(async sky => {
    const scene = await sharp(`${DIR}/${sky}.webp`)
      .composite([{ input: `${DIR}/${sky}-light.webp` }])
      .png()
      .toBuffer();
    for (let quality = 95; quality >= 50; quality--) {
      const still = await sharp(scene)
        .avif({ quality, effort: 6, chromaSubsampling: '4:4:4' })
        .toBuffer();
      if (still.length > MAX_BYTES) continue;
      await writeFile(`${DIR}/stills/${sky}.avif`, still);
      console.log(`${sky}: quality ${quality}, ${still.length} bytes`);
      return;
    }
    throw new Error(`${sky} doesn't fit ${MAX_BYTES} bytes`);
  }),
);
