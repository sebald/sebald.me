import { type Page, expect, test } from '@playwright/test';

/**
 * A line typing on its own, as a player gets it: letter by letter at a
 * readable pace, the whole line at a press, the next one at the press
 * after, and all of it at once under reduced motion. No screenshots, so it
 * runs on any system
 */
const STORY =
  '/iframe.html?id=components-typewriter--running&viewMode=story&globals=scale:3;layout:wide';
const FIRST = "Let's take this offline and circle back next sprint.";
const SECOND = 'Per my last email, the ball is in your court.';

const open = async (page: Page, reducedMotion: 'reduce' | 'no-preference') => {
  await page.emulateMedia({ reducedMotion });
  await page.goto(STORY);
  // The typed part: the rest of the line is unseen
  return () =>
    page.locator('[data-slot="typewriter"]').evaluate(el =>
      [...el.childNodes]
        .filter(node => node.nodeType === Node.TEXT_NODE)
        .map(node => node.textContent)
        .join(''),
    );
};

test('it types letter by letter, about 30 a second, not all at once', async ({
  page,
}) => {
  const typed = await open(page, 'no-preference');
  // Timed from the first letter, not from a story that may mount late
  await expect.poll(async () => (await typed()).length).toBeGreaterThan(0);
  await page.waitForTimeout(400);
  const early = (await typed()).length;
  expect(early).toBeGreaterThan(3);
  expect(early).toBeLessThan(FIRST.length / 2);
  await expect.poll(typed, { timeout: 4000 }).toBe(FIRST);
});

test('a press shows the whole line, the next press moves on', async ({
  page,
}) => {
  const typed = await open(page, 'no-preference');
  await page.waitForTimeout(300);
  expect(await typed()).not.toBe(FIRST);
  await page.keyboard.press('Enter');
  await expect.poll(typed).toBe(FIRST);
  // onDone lands in the effects after that render: a frame later
  await page.evaluate(
    () => new Promise(done => requestAnimationFrame(() => done(null))),
  );
  await page.keyboard.press('Enter');
  await expect.poll(async () => SECOND.startsWith(await typed())).toBe(true);
  expect(await typed()).not.toBe(SECOND);
});

test('under reduced motion the whole line is there at once', async ({
  page,
}) => {
  const typed = await open(page, 'reduce');
  await expect.poll(typed).toBe(FIRST);
});
