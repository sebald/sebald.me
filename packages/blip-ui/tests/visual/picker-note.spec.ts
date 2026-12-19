import { type Page, expect, test } from '@playwright/test';

const open = async (page: Page, scale: number) => {
  await page.setViewportSize({ width: 960, height: 600 });
  await page.goto(
    `/iframe.html?id=components-picker--shop-columns&viewMode=story&globals=scale:${scale};layout:wide`,
  );
  await page
    .getByRole('paragraph')
    .filter({ hasText: 'Heals a little.' })
    .waitFor();
};

const place = (page: Page, scale: number) =>
  page.evaluate(scale => {
    const note = [...document.querySelectorAll('p')]
      .find(p => p.textContent?.startsWith('Heals a little.'))!
      .closest('[data-slot=window]')!;
    const box = note.getBoundingClientRect();
    const window = note
      .closest('[data-stage]')!
      .querySelector('[data-slot=screen] > [data-slot=window]')!
      .getBoundingClientRect();
    const stage = note.closest('[data-stage]')!.getBoundingClientRect();
    return {
      gap: (box.left - window.right) / scale,
      room: (stage.right - box.right) / scale,
    };
  }, scale);

const beside = ({ gap, room }: { gap: number; room: number }) =>
  gap >= 3 && gap <= 5 && room >= 0;

for (const scale of [2.25, 3]) {
  test(`the note sits beside the window at ${scale}x`, async ({ page }) => {
    await open(page, scale);
    await page.evaluate(() => document.fonts.ready);
    await expect.poll(async () => beside(await place(page, scale))).toBe(true);
  });
}

test('the note follows its window when the window widens', async ({ page }) => {
  await open(page, 3);
  await page.evaluate(() => document.fonts.ready);
  await page.getByText('Lucky charm', { exact: true }).evaluate(el => {
    el.textContent = 'Lucky charm of old';
  });
  await expect.poll(async () => beside(await place(page, 3))).toBe(true);
});
