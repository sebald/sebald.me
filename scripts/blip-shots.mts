import { chromium } from '@playwright/test';
/**
 * `pnpm blip:shots <story-id> [...] [--out <dir>] [--url <storybook>]`
 *
 * Screenshots stories at the three sizes a design is looked at (wide
 * 720x405 at 2.25, wide 960x540 at 3, tall 402x714 at 1.25625) and runs the
 * visual tests' layout checks (`escapes`, `cursorRoom`) on each, printing
 * the faults. Uses the running Storybook (default http://localhost:6006,
 * `pnpm storybook`) or, when nothing answers there, serves the static build
 * in `packages/blip-ui/storybook-static` (`pnpm build-storybook`). Pictures
 * go to `--out` (default a temp dir); their paths are printed. Exits 1 when
 * a check finds a fault.
 */
import { spawn } from 'node:child_process';
import { mkdtempSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { cursorRoom, escapes } from '../packages/blip-ui/tests/visual/layout';

const SIZES = [
  { name: 'wide-720', scale: 2.25, layout: 'wide', w: 720, h: 405 },
  { name: 'wide-960', scale: 3, layout: 'wide', w: 960, h: 540 },
  { name: 'tall', scale: 1.25625, layout: 'tall', w: 402, h: 714 },
] as const;

const args = process.argv.slice(2);
const option = (name: string) => {
  const at = args.indexOf(name);
  return at === -1 ? undefined : args[at + 1];
};
const ids = args.filter(
  (a, i) => !a.startsWith('--') && !args[i - 1]?.startsWith('--'),
);
if (!ids.length) {
  console.error(
    'Usage: pnpm blip:shots <story-id> [...] [--out dir] [--url u]',
  );
  process.exit(2);
}

const out = option('--out') ?? mkdtempSync(join(tmpdir(), 'blip-shots-'));
let base = option('--url') ?? 'http://localhost:6006';

// A Storybook that has the stories asked for (another checkout's may not)
const up = (url: string) =>
  fetch(`${url}/index.json`)
    .then(r => r.json() as Promise<{ entries: Record<string, unknown> }>)
    .then(
      index => ids.every(id => id in index.entries),
      () => false,
    );

let server: ReturnType<typeof spawn> | undefined;
if (!(await up(base))) {
  const dir = join(import.meta.dirname, '../packages/blip-ui');
  if (!existsSync(join(dir, 'storybook-static'))) {
    console.error(
      `Nothing at ${base} and no static build: run pnpm storybook or pnpm build-storybook`,
    );
    process.exit(2);
  }
  const port = 6107;
  server = spawn('node', ['tests/serve.mjs', String(port)], {
    cwd: dir,
    stdio: 'ignore',
  });
  base = `http://localhost:${port}`;
  for (let i = 0; i < 50 && !(await up(base)); i++)
    await new Promise(r => setTimeout(r, 100));
}

const browser = await chromium.launch(
  process.platform === 'linux' ? {} : { channel: 'chrome' },
);
let faults = 0;
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  // tsx's esbuild wraps functions in a `__name` helper the page lacks
  await page.addInitScript('window.__name = f => f');
  for (const id of ids) {
    for (const size of SIZES) {
      await page.setViewportSize({ width: size.w, height: size.h });
      await page.goto(
        `${base}/iframe.html?id=${id}&viewMode=story&globals=scale:${size.scale};layout:${size.layout}`,
      );
      await page.locator('#storybook-root > *').first().waitFor();
      await page
        .waitForFunction(
          () =>
            (
              window as {
                __STORYBOOK_PREVIEW__?: { currentRender?: { phase?: string } };
              }
            ).__STORYBOOK_PREVIEW__?.currentRender?.phase === 'finished',
          undefined,
          { timeout: 5_000 },
        )
        .catch(() => {});
      await page.evaluate(() => document.fonts.ready);
      const file = join(out, `${id}-${size.name}.png`);
      await page.locator('#storybook-root').screenshot({ path: file });
      console.log(file);
      const found = [
        ...(await escapes(page)).map(f => `outside the story: ${f}`),
        ...(await cursorRoom(page)).map(f => `cursor room: ${f}`),
      ];
      for (const fault of found)
        console.log(`  FAULT ${id} ${size.name}: ${fault}`);
      faults += found.length;
    }
  }
} finally {
  await browser.close();
  server?.kill();
}
console.log(faults ? `${faults} fault(s)` : 'no faults');
process.exit(faults ? 1 : 0);
