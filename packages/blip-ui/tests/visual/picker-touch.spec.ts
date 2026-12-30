import { type Page, expect, test } from '@playwright/test';

/**
 * Under a finger a Picker has no cursor, so its rows keep no room for one:
 * they start on the title's edge. The keys bring the cursor back, and a
 * device with a mouse always has its room. No screenshots, so it runs on
 * any system
 */
const open = async (page: Page, id: string) => {
  await page.goto(
    `/iframe.html?id=${id}&viewMode=story&globals=scale:${402 / 320};layout:tall`,
  );
  await page.locator('[data-slot=picker-item]').first().waitFor();
};

/** A cursor's column, 8 of the kit's pixels, at this scale 3 px each */
const COLUMN = 24;

/** How far right of its window's title each row's words start */
const indents = (page: Page) =>
  page.evaluate(() => {
    const left = (el: Element) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      return range.getBoundingClientRect().left;
    };
    const title = left(document.querySelector('[data-slot=title]')!);
    return [
      ...document.querySelectorAll(
        '[data-slot=picker-item] [data-cursor-target]',
      ),
    ].map(row => Math.round(left(row) - title));
  });

const STORIES = [
  'components-picker--in-a-window',
  'components-picker--save-slots',
  'components-picker--shop-columns',
  'components-picker--settings-and-items',
];

test.describe('on a phone', () => {
  test.use({
    viewport: { width: 402, height: 714 },
    hasTouch: true,
    isMobile: true,
  });

  for (const id of STORIES)
    test(`${id}: rows start on the title's edge`, async ({ page }) => {
      await open(page, id);
      expect(new Set(await indents(page))).toEqual(new Set([0]));
      await expect(
        page.locator('[data-slot=cursor]').filter({ visible: true }),
      ).toHaveCount(0);
    });

  test('the columns’ first name starts where the rows do', async ({ page }) => {
    await open(page, 'components-picker--shop-columns');
    const name = await page.getByText('Item', { exact: true }).boundingBox();
    const row = await page
      .locator('[data-cursor-target]')
      .first()
      .boundingBox();
    expect(name!.x).toBeCloseTo(row!.x, 0);
  });

  for (const name of ['Music', 'Erase save'])
    test(`${name}, tapped, stands out by its text while its note is open`, async ({
      page,
    }) => {
      await open(page, 'components-picker--in-a-window');
      const words = page
        .getByRole('button', { name })
        .locator('[data-cursor-target]');
      const look = () =>
        words.evaluate(el => {
          const { color, opacity } = getComputedStyle(el);
          return `${color} ${opacity}`;
        });
      const before = await look();
      // Forced: Playwright taps nothing that is off
      await words.tap({ force: true });
      await expect.poll(look).not.toBe(before);
    });

  test('a key brings the cursor and its room back', async ({ page }) => {
    await open(page, 'components-picker--save-slots');
    await page.keyboard.press('ArrowDown');
    await expect(
      page.locator('[aria-current=true] [data-slot=cursor]'),
    ).toBeVisible();
    expect(new Set(await indents(page))).toEqual(new Set([COLUMN]));
  });
});

test('with a mouse, a tap on a touch laptop moves no row', async ({ page }) => {
  await open(page, 'components-picker--in-a-window');
  const before = await indents(page);
  expect(new Set(before)).toEqual(new Set([COLUMN]));
  // Playwright's `hasTouch` takes the mouse away: only the event, then
  await page
    .locator('[data-slot=picker-item] button')
    .last()
    .dispatchEvent('pointerdown', { pointerType: 'touch', bubbles: true });
  await expect(page.getByText('Tap a line')).toBeVisible();
  expect(await indents(page)).toEqual(before);
});
