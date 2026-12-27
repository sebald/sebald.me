import type { MetadataRoute } from 'next';

interface AppManifest {
  name: string;
  description: string;
  /** The page that is the app, without a slash at its end; its icons are in `public` under the same path */
  path: `/lab/${string}`;
  /** Behind the app while it opens, and round it */
  background: string;
}

/**
 * The web app manifest of one page of the site. The file convention
 * (`manifest.ts`) only makes one for the whole site, so a page serves its
 * own from a route and links it in its metadata, by a path: only then does
 * Next send the login along on a preview.
 */
export const appManifest = ({
  name,
  description,
  path,
  background,
}: AppManifest): MetadataRoute.Manifest => ({
  id: path,
  name,
  short_name: name,
  description,
  lang: 'en',
  start_url: path,
  // Matched by prefix: a page `/lab/<path>-2` would belong to the app as well
  scope: path,
  display: 'standalone',
  background_color: background,
  theme_color: background,
  icons: [
    { src: `${path}/icon-192.png`, sizes: '192x192', type: 'image/png' },
    { src: `${path}/icon-512.png`, sizes: '512x512', type: 'image/png' },
    {
      src: `${path}/icon-maskable-512.png`,
      sizes: '512x512',
      type: 'image/png',
      purpose: 'maskable',
    },
  ],
});
