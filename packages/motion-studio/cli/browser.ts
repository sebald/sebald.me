import { type Page, chromium } from '@playwright/test';

import { type ArtSet, playerScript } from './art-set';

/** Runs `work` on a page with the set's player loaded; a script error there fails it */
export async function withPlayer<T>(
  set: ArtSet,
  work: (page: Page) => Promise<T>,
): Promise<T> {
  // Playwright's own Chromium is only installed in its Linux image
  const browser = await chromium.launch({
    ...(process.platform === 'linux' ? {} : { channel: 'chrome' }),
    // The stage is read back often, which is slow from a graphics card
    args: ['--disable-accelerated-2d-canvas'],
  });
  try {
    const page = await browser.newPage();
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    // tsx wraps named functions in `__name`, which only exists on this side
    await page.addScriptTag({ content: 'var __name = target => target;' });
    await page.addScriptTag({ content: playerScript(set) });
    const result = await work(page);
    if (errors.length > 0) throw new Error(errors.join('\n'));
    return result;
  } finally {
    await browser.close();
  }
}
