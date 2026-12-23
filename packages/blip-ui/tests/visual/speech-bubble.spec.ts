import { type Page, expect, test } from '@playwright/test';

/**
 * The answers in a speech bubble: words in ink on its paper, told apart
 * and marked without yellow, a thumb high, and side by side in a bubble as
 * wide as a small phone allows. No screenshots, so it runs on any system
 */
const story = (globals = 'scale:3') =>
  `/iframe.html?id=components-speechbubble--with-answers&viewMode=story&globals=${globals}`;

const INK = 'rgb(11, 13, 22)';

const main = (page: Page) =>
  page.getByRole('button', { name: 'Mark Finn’s cells' });
const quiet = (page: Page) => page.getByRole('button', { name: 'Got it' });

const lineOf = (button: ReturnType<typeof main>) =>
  button.locator('[data-cursor-target]').evaluate(word => {
    const style = getComputedStyle(word);
    return {
      line: style.textDecorationLine,
      style: style.textDecorationStyle,
      thickness: style.textDecorationThickness,
      colour: style.color,
      weight: style.fontWeight,
    };
  });

const LIT = { style: 'solid', thickness: '3px', colour: INK };

test.describe('a speech bubble’s answers', () => {
  test('are underlined words in ink, the main one heavier', async ({
    page,
  }) => {
    await page.goto(story());
    await main(page).waitFor();
    expect(await lineOf(main(page))).toMatchObject({
      line: 'underline',
      style: 'solid',
      colour: INK,
      weight: '600',
    });
    const beside = await lineOf(quiet(page));
    expect(beside).toMatchObject({
      line: 'underline',
      style: 'dotted',
      weight: '400',
    });
    expect(beside.colour).not.toBe(INK);
  });

  test('stand in a paragraph that can hold a row of them, never a `p`', async ({
    page,
  }) => {
    await page.goto(story());
    await main(page).waitFor();
    await expect(
      page.locator('div[data-slot=speech-bubble] [data-slot=actions]'),
    ).toHaveCount(1);
    await expect(page.locator('p [data-slot=actions]')).toHaveCount(0);
    await expect(
      page.getByRole('paragraph').filter({ hasText: 'Finn is in the kitchen' }),
    ).toHaveCount(1);
  });

  test('get a thick line on hover, and with the focus an ink cursor too, growing by nothing', async ({
    page,
  }) => {
    await page.goto(story());
    await quiet(page).waitFor();
    const cursor = quiet(page).locator('[data-slot=cursor]');
    const box = await quiet(page).boundingBox();
    await quiet(page).hover();
    expect(await lineOf(quiet(page))).toMatchObject(LIT);
    await expect(cursor).toHaveCSS('opacity', '0');
    await page.mouse.move(0, 0);
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(quiet(page)).toBeFocused();
    await expect(cursor).toHaveCSS('opacity', '1');
    await expect(cursor).toHaveCSS('color', INK);
    expect(await lineOf(quiet(page))).toMatchObject(LIT);
    expect(await quiet(page).boundingBox()).toEqual(box);
  });

  test('are a thumb high and in one row on a phone 360 wide', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(story(`scale:${360 / 320};layout:tall`));
    const bubble = page.locator('[data-slot=speech-bubble]');
    // 284 holds the row, 292 where the browser rounds letters to whole pixels (Linux at 1x)
    await bubble.evaluate(el => (el.style.width = '296px'));
    const [first, second, around] = await Promise.all([
      main(page).boundingBox(),
      quiet(page).boundingBox(),
      bubble.boundingBox(),
    ]);
    for (const box of [first!, second!]) {
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.x + box.width).toBeLessThanOrEqual(around!.x + around!.width);
      expect(box.y + box.height).toBeLessThanOrEqual(
        around!.y + around!.height,
      );
    }
    expect(second!.y).toBe(first!.y);
  });
});
