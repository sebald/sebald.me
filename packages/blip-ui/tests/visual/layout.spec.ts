import { type Page, expect, test } from '@playwright/test';

import { escapes } from './layout';

/**
 * The layout check itself (`escapes`), on a story with two windows
 * (`two-lists`): a window the stage cuts off is a fault even though the
 * story's box holds the stage, and a list's rows its own scrolling hides
 * are not, nor what only a screen reader gets (`sr-only`). No screenshots, so it runs on any system
 */
const open = async (page: Page, scale: number, layout: string) => {
  await page.goto(
    `/iframe.html?id=components-screen--two-lists&viewMode=story&globals=scale:${scale};layout:${layout}`,
  );
  await page.locator('[data-slot=screen]').waitFor();
  await page.evaluate(() => document.fonts.ready);
};

test('a window the stage cuts off is a fault', async ({ page }) => {
  await page.setViewportSize({ width: 960, height: 600 });
  await open(page, 2.25, 'wide');
  expect(await escapes(page)).toEqual([]);
  // Pushed a whole viewport down, past the stage's bottom edge, where the
  // stage hides it
  await page
    .locator('[data-slot=window]')
    .first()
    .evaluate(el => ((el as HTMLElement).style.marginTop = `${innerHeight}px`));
  // The window, once, not every part inside it as well; the cut text
  // its legend shows is the text check's, reported with it
  const parts = (await escapes(page, '#storybook-root', 10)).filter(
    found => !found.startsWith('"'),
  );
  expect(parts).toEqual([
    expect.stringMatching(/^window cut by div\..* by \d+px$/),
  ]);
});

test('rows a list scrolls out of sight are not', async ({ page }) => {
  await page.setViewportSize({ width: 402, height: 714 });
  await open(page, 402 / 320, 'tall');
  // Both lists are longer than their room upright, by design
  expect(
    await page
      .getByRole('list', { name: 'Party' })
      .evaluate(el => el.scrollHeight > el.clientHeight),
  ).toBe(true);
  expect(await escapes(page)).toEqual([]);
});

test('what only a screen reader gets is not', async ({ page }) => {
  await open(page, 3, 'wide');
  // A part inside a 1 px box that hides the rest, as `sr-only` does
  await page.locator('[data-slot=screen]').evaluate(screen => {
    const hidden = document.createElement('div');
    hidden.className = 'sr-only';
    hidden.innerHTML =
      '<span data-slot="text">Bought the rope for 12 gold</span>';
    screen.append(hidden);
  });
  expect(await escapes(page)).toEqual([]);
});

test("nor a hidden part placed outside the story, as Base UI's are", async ({
  page,
}) => {
  await open(page, 3, 'wide');
  // As Base UI's Meter renders it (a `Readout` with a `max`): clipped to
  // nothing and fixed at the page's corner, which can lie outside the
  // stage, with no box between that hides it
  await page.locator('#storybook-root').evaluate(root => {
    // Hidden by `clip-path`, as Base UI does, and by the older `clip`
    for (const hiding of ['clip-path: inset(50%)', 'clip: rect(0 0 0 0)']) {
      const hidden = document.createElement('span');
      hidden.setAttribute(
        'style',
        `position: fixed; width: 1px; height: 1px; overflow: hidden; ${hiding}; white-space: nowrap`,
      );
      hidden.textContent = 'x';
      root.append(hidden);
      const { left, top } = root.getBoundingClientRect();
      hidden.style.left = `${left - 24}px`;
      hidden.style.top = `${top}px`;
    }
  });
  expect(await escapes(page)).toEqual([]);
});
