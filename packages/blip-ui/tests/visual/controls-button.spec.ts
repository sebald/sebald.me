import { type Page, expect, test } from '@playwright/test';

const open = async (page: Page, width: number, layout: 'wide' | 'tall') => {
  await page.setViewportSize({ width, height: 640 });
  const scale = layout === 'tall' ? width / 320 : 2.25;
  await page.goto(
    `/iframe.html?id=components-controls--way-back&viewMode=story&globals=scale:${scale};layout:${layout}`,
  );
  await page.locator('[data-slot=picker]').waitFor();
  await page.evaluate(() => document.fonts.ready);
};

const inBar = (page: Page) => page.locator('[data-slot=controls-button]');
const inWindow = (page: Page) =>
  page.locator('[data-slot=picker] [data-id=back]');
const left = (page: Page) =>
  page.evaluate(() => Number(document.documentElement.dataset.left ?? 0));

/** Where what is seen of the bar's words and icons starts and ends, left to right */
const seen = (page: Page) =>
  page.locator('[data-slot=controls]').evaluate(bar => {
    const spans: { what: string; from: number; to: number }[] = [];
    const add = (what: string, box: DOMRect) =>
      spans.push({ what, from: box.left, to: box.right });
    for (const svg of bar.querySelectorAll('button > svg'))
      add('icon', svg.getBoundingClientRect());
    const texts = document.createTreeWalker(bar, NodeFilter.SHOW_TEXT);
    while (texts.nextNode()) {
      const range = document.createRange();
      range.selectNodeContents(texts.currentNode);
      const box = range.getBoundingClientRect();
      const clip = texts.currentNode.parentElement!.getBoundingClientRect();
      if (box.top < clip.bottom - 1) add(texts.currentNode.textContent!, box);
    }
    return {
      spans: spans.toSorted((a, b) => a.from - b.from),
      width: bar.getBoundingClientRect().right,
    };
  });

test.use({ hasTouch: true });

test('on a wide stage the way back is the window’s, for touch too', async ({
  page,
}) => {
  await open(page, 960, 'wide');
  await page.touchscreen.tap(5, 5);
  await expect(page.locator('[data-slot=controls]')).toBeVisible();
  await expect(inBar(page)).toHaveCount(0);
  await expect(inWindow(page)).toBeVisible();
  await page.keyboard.press('Escape');
  expect(await left(page)).toBe(1);
});

test('on a phone it is the bar’s: a tap and Enter press it, words alone', async ({
  page,
}) => {
  await open(page, 402, 'tall');
  await expect(inWindow(page)).toHaveCount(0);
  await expect(inBar(page)).toHaveAccessibleName('Back to village');
  await expect(inBar(page).locator('svg')).toHaveCount(0);
  await inBar(page).tap();
  expect(await left(page)).toBe(1);
  await inBar(page).focus();
  await page.keyboard.press('Enter');
  expect(await left(page)).toBe(2);
  await page.keyboard.press('Escape');
  expect(await left(page)).toBe(3);
});

for (const [width, word] of [
  [320, false],
  [360, false],
  [402, true],
] as const)
  test(`${width} wide, nothing in the bar runs into another, Sound ${word ? 'with' : 'without'} its word`, async ({
    page,
  }) => {
    await open(page, width, 'tall');
    // The longest a game has
    await inBar(page).evaluate(
      button => (button.lastChild!.textContent = 'Back to main menu'),
    );
    // And fullscreen beside the sound, an icon without a word
    await page.getByRole('button', { name: 'Sound (M)' }).evaluate(sound => {
      const full = sound.cloneNode(true) as HTMLElement;
      full.setAttribute('aria-label', 'Fullscreen');
      full.querySelector('[data-slot=icon-button-label]')!.remove();
      sound.before(full);
    });
    const { spans, width: end } = await seen(page);
    expect(spans.map(({ what }) => what)).toEqual([
      'Back to main menu',
      'icon',
      ...(word ? ['Sound'] : []),
      'icon',
    ]);
    expect(spans[0]!.from).toBeGreaterThanOrEqual(8);
    expect(spans.at(-1)!.to).toBeLessThanOrEqual(end - 8);
    for (const [i, { from }] of spans.entries())
      if (i > 0) expect(from - spans[i - 1]!.to).toBeGreaterThanOrEqual(8);
    await expect(page.getByRole('button', { name: 'Sound (M)' })).toBeVisible();
  });
