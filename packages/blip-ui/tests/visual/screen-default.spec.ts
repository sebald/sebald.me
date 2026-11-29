import { type Page, expect, test } from '@playwright/test';

/**
 * A default `Screen` (`shop`): its one window as wide as its rows and
 * centred under the title, which is centred on the stage; upright, as
 * wide as the stage. No screenshots, so it runs on any system
 */
const story = (scale: number, layout: string) =>
  `/iframe.html?id=components-screen--shop&viewMode=story&globals=scale:${scale};layout:${layout}`;

const centres = (page: Page) =>
  page.evaluate(() => {
    const box = (selector: string) =>
      document.querySelector(selector)!.getBoundingClientRect();
    const centre = (r: DOMRect) => r.left + r.width / 2;
    const screen = box('[data-slot=screen]');
    const title = box('[data-slot=screen-title]');
    const window = box('[data-slot=screen] > [data-slot=window]');
    return {
      screen: centre(screen),
      title: centre(title),
      window: centre(window),
      screenWidth: screen.width,
      windowWidth: window.width,
    };
  });

const open = async (page: Page, scale: number, layout: string) => {
  await page.goto(story(scale, layout));
  await page.locator('[data-slot=screen]').waitFor();
  await page.evaluate(() => document.fonts.ready);
};

test('the window sits centred under the title on the wide stage', async ({
  page,
}) => {
  await page.setViewportSize({ width: 960, height: 600 });
  await open(page, 2.25, 'wide');
  const c = await centres(page);
  expect(Math.abs(c.title - c.screen)).toBeLessThanOrEqual(1);
  expect(Math.abs(c.window - c.title)).toBeLessThanOrEqual(1);
  // As wide as its rows, not the stage
  expect(c.windowWidth).toBeLessThan(c.screenWidth / 2);
});

test('upright the window is as wide as the stage', async ({ page }) => {
  await page.setViewportSize({ width: 402, height: 714 });
  await open(page, 402 / 320, 'tall');
  const c = await centres(page);
  expect(Math.abs(c.window - c.screen)).toBeLessThanOrEqual(1);
  // The screen's padding on either side, nothing more
  expect(c.windowWidth).toBeGreaterThan(c.screenWidth * 0.8);
});
