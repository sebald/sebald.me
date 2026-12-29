import { createMDX } from 'fumadocs-mdx/next';
import { readdirSync, statSync } from 'node:fs';

const withMDX = createMDX();

// Read here, not in the pages: Next packs every file a page may look up into
// its server function, and the MP3s would make up most of it. A narration
// added while `next dev` runs shows after a restart
const AUDIO_DIR = 'public/audio';
const narrationBytes = Object.fromEntries(
  readdirSync(AUDIO_DIR)
    .filter(file => file.endsWith('.mp3'))
    .map(file => [
      file.slice(0, -'.mp3'.length),
      statSync(`${AUDIO_DIR}/${file}`).size,
    ]),
);

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  typedRoutes: true,
  env: { NARRATION_BYTES: JSON.stringify(narrationBytes) },
  images: {
    // Prefer AVIF output. Keep sources PNG or WebP, Vercel passes AVIF sources
    // through at full size
    formats: ['image/avif', 'image/webp'],
    localPatterns: [
      // Content images carry their content hash as `?v=`, the route rejects
      // any other version
      { pathname: '/api/content-image/**' },
      // Everything else without a query string
      { pathname: '/**', search: '' },
    ],
  },
  experimental: {
    // The styles come with the document, so the first paint doesn't wait for
    // another round trip. Costs a returning visitor the cached stylesheet
    inlineCss: true,
    optimizePackageImports: ['@phosphor-icons/react'],
  },
  async rewrites() {
    return [
      {
        source: '/:section/:path*.md',
        destination: '/api/md/:section/:path*',
      },
    ];
  },
};

export default withMDX(config);
