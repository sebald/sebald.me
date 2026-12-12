/**
 * What the validator's tests check against without a pack step: the rules
 * from the sidecars, the manifest from `src/index.ts` and the props snapshot
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { parseExports } from '../build/exports.ts';
import type { Manifest } from '../build/manifest.ts';
import { loadSidecars } from '../build/sidecars.ts';

export const ROOT = join(import.meta.dirname, '..', '..');

export const RULES = loadSidecars(join(ROOT, 'src')).flatMap(s => s.rules);

const entries = parseExports(
  readFileSync(join(ROOT, 'src', 'index.ts'), 'utf8'),
);

/** The names `src/index.ts` exports */
export const EXPORTED = new Set(entries.map(entry => entry.name));

const props = JSON.parse(
  readFileSync(join(ROOT, 'cli', 'build', 'props.snapshot.json'), 'utf8'),
) as Record<string, { htmlProps: string | null; props: [] }>;

export const MANIFEST: Manifest = {
  version: '0.0.0',
  pages: [],
  examples: [],
  exports: Object.fromEntries(
    entries.map(entry => [
      entry.name,
      { page: null, kind: entry.kind, ...props[entry.name] },
    ]),
  ),
};
