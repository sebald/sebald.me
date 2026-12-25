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

test('in a window as wide as the stage the note covers no value', async ({
  page,
}) => {
  await open(page, 3);
  await page.evaluate(() => document.fonts.ready);
  await page
    .locator('[data-slot=screen] > [data-slot=window]')
    .first()
    .evaluate(el => {
      const stage = el.closest('[data-stage]')!;
      (el as HTMLElement).style.width = `${stage.clientWidth - 48}px`;
    });
  const faults = () =>
    page.evaluate(() => {
      const note = [...document.querySelectorAll('p')]
        .find(p => p.textContent?.startsWith('Heals a little.'))!
        .closest('[data-slot=window]')!
        .getBoundingClientRect();
      const stage = document
        .querySelector('[data-stage]')!
        .getBoundingClientRect();
      const covered = [
        ...document.querySelectorAll('[data-slot=picker-item-value]'),
      ].filter(value => {
        const box = value.getBoundingClientRect();
        return (
          box.left < note.right &&
          note.left < box.right &&
          box.top < note.bottom &&
          note.top < box.bottom
        );
      });
      return covered.length + (note.right > stage.right ? 1 : 0);
    });
  await expect.poll(faults).toBe(0);
});

test('a menu that opens on a row with a note shows it', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=compositions-mood-board--mood-board&viewMode=story',
  );
  await expect(
    page
      .locator('[data-slot=window] p:visible')
      .filter({ hasText: 'Ghosts help you' }),
  ).toBeVisible();
});

test.describe('in a dialog on a phone', () => {
  test.use({ hasTouch: true, isMobile: true });

  test('the note goes over the bar of controls, not over the way out', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 480 });
    await page.goto(
      '/iframe.html?id=components-dialog--small-note&viewMode=story',
    );
    await page.evaluate(() => document.fonts.ready);
    await page.getByRole('button', { name: 'Ticks' }).tap();
    await expect(
      page.locator('p:visible', { hasText: 'A few words' }),
    ).toBeVisible();
    const boxes = () =>
      page.evaluate(() => {
        const box = (el: Element) => el.getBoundingClientRect();
        const note = [...document.querySelectorAll('p')]
          .find(p => p.textContent?.startsWith('A few words'))!
          .closest('[data-slot=window]')!;
        const close = [
          ...document.querySelectorAll('[data-slot=dialog] button'),
        ].find(el => el.textContent === 'Close')!;
        const dialog = document.querySelector('[data-slot=dialog]')!;
        const stage = document.querySelector('[data-stage]')!;
        return {
          clearOfClose: box(note).top >= box(close).bottom,
          overTheBar: box(note).bottom > box(dialog).bottom,
          onStage: box(note).bottom <= box(stage).bottom,
        };
      });
    await expect
      .poll(boxes)
      .toEqual({ clearOfClose: true, overTheBar: true, onStage: true });
  });
});
