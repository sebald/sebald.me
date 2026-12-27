import { appManifest } from '@/lib/app-manifest';

import { APP } from '../app';

export const dynamic = 'force-static';

export const GET = () =>
  Response.json(appManifest(APP), {
    headers: { 'Content-Type': 'application/manifest+json' },
  });
