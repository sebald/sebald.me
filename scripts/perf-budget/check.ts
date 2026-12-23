import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

import { faults, readPage } from './budget';

const PAGES = '.next/server/app';

if (!existsSync(PAGES)) {
  console.error('No build to check, run `pnpm build` first.');
  process.exit(1);
}

const size = (data: string | Buffer) => gzipSync(data).length;
const sum = (sizes: number[]) => sizes.reduce((a, b) => a + b, 0);

const files = readdirSync(PAGES, { recursive: true, encoding: 'utf8' })
  // `_global-error` is Next.js' own page
  .filter(file => file.endsWith('.html') && !file.startsWith('_global'))
  .sort();

let failed = false;
for (const file of files) {
  const route = `/${file.replace(/\.html$/, '').replace(/^index$/, '')}`;
  const page = readPage(readFileSync(join(PAGES, file), 'utf8'));
  const js = sum(
    page.scripts.map(url =>
      size(
        readFileSync(
          join('.next', url.replace(/^\/_next\//, '').replace(/\?.*/, '')),
        ),
      ),
    ),
  );
  const css = sum(page.styles.map(size));
  const found = faults({
    route,
    js,
    css,
    blocking: page.blocking,
    code: page.code,
  });

  console.log(
    `${found.length ? '✗' : '✓'} ${route}  js ${(js / 1000).toFixed(1)} KB  css ${(css / 1000).toFixed(1)} KB`,
  );
  for (const fault of found) console.log(`    ${fault}`);
  failed ||= found.length > 0;
}

if (!files.length || failed) {
  console.error(
    files.length
      ? '\nOver budget. See "Performance" in AGENTS.md for the usual causes.'
      : 'The build has no prerendered pages.',
  );
  process.exit(1);
}
