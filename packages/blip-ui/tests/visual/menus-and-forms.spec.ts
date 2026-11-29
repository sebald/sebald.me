import { expect, test } from '@playwright/test';

import { cursorRoom, escapes } from './layout';

/**
 * The guide's example, a menu window and a form window on one screen:
 * upright both fit, one above the other, nothing of the form outside its
 * window and every row of the menu shown, Back too. No
 * screenshots, so it runs on any system
 */
const story = (scale: number, layout: string) =>
  `/iframe.html?id=guides-menus-and-forms--menu-and-form&viewMode=story&globals=scale:${scale};layout:${layout}`;

test('upright, both windows fit and the menu shows every row', async ({
  page,
}) => {
  await page.setViewportSize({ width: 402, height: 714 });
  await page.goto(story(402 / 320, 'tall'));
  await page.locator('[data-slot=form]').waitFor();
  await page.evaluate(() => document.fonts.ready);
  const { form, menu } = await page.evaluate(() => {
    const body = (el: Element) => {
      const b = el.closest('[data-slot=window]')!.lastElementChild!;
      return { scroll: b.scrollHeight, client: b.clientHeight };
    };
    const list = document.querySelector('[data-slot=picker] ul')!;
    return {
      form: body(document.querySelector('[data-slot=form]')!),
      menu: { scroll: list.scrollHeight, client: list.clientHeight },
    };
  });
  // Nothing of the form outside its window: its Legend in the frame
  expect(form.scroll).toBeLessThanOrEqual(form.client);
  // A short menu never scrolls: Back is in view
  expect(menu.scroll).toBeLessThanOrEqual(menu.client);
  expect(await cursorRoom(page)).toEqual([]);
});

test('on a shorter stage, the form keeps its height and the menu scrolls', async ({
  page,
}) => {
  await page.setViewportSize({ width: 402, height: 714 });
  await page.goto(story(402 / 320, 'tall'));
  await page.locator('[data-slot=form]').waitFor();
  await page.evaluate(() => document.fonts.ready);
  // A phone with less room: the stage cut until the two no longer fit
  // (the story's own stage, inside the docs' frame)
  await page
    .locator('[data-stage]')
    .last()
    .evaluate(el => (el.style.height = `${el.clientHeight - 140}px`));
  const { form, menu } = await page.evaluate(() => {
    const body = (el: Element) => {
      const b = el.closest('[data-slot=window]')!.lastElementChild!;
      return { scroll: b.scrollHeight, client: b.clientHeight };
    };
    const list = document.querySelector('[data-slot=picker] ul')!;
    return {
      form: body(document.querySelector('[data-slot=form]')!),
      menu: { scroll: list.scrollHeight, client: list.clientHeight },
    };
  });
  // The form has no scroll of its own: it keeps its height
  expect(form.scroll).toBeLessThanOrEqual(form.client);
  // The menu beside it takes the cut, and scrolls
  expect(menu.scroll).toBeGreaterThan(menu.client);
});

test('side by side at the smallest scale a game shows', async ({ page }) => {
  await page.setViewportSize({ width: 960, height: 600 });
  await page.goto(story(2.25, 'wide'));
  await page.locator('[data-slot=form]').waitFor();
  await page.evaluate(() => document.fonts.ready);
  expect(await escapes(page)).toEqual([]);
  expect(await cursorRoom(page)).toEqual([]);
});
