import { type Page, expect, test } from '@playwright/test';

const open = async (page: Page, story: string) => {
  await page.goto(`/iframe.html?id=components-stage--${story}&viewMode=story`);
  const stage = page.getByRole('region', { name: 'Stage' });
  await expect(stage).toBeVisible();
  return stage;
};

/** A laptop's window, 1280 by 800, with the page zoomed to 200% */
const ZOOMED = { width: 640, height: 400 };

test.describe('a stage in a window too small for it', () => {
  test('stays wide unless the game asks for the tall one', async ({ page }) => {
    await page.setViewportSize(ZOOMED);
    await expect(await open(page, 'fitted')).not.toHaveAttribute('data-layout');
    await expect(await open(page, 'small')).toHaveAttribute(
      'data-layout',
      'tall',
    );
  });

  test('tall, it is no wider than the window, and shows what has the focus', async ({
    page,
  }) => {
    await page.setViewportSize(ZOOMED);
    const stage = await open(page, 'small');
    const box = (await stage.boundingBox())!;
    expect(box.width).toBeLessThanOrEqual(ZOOMED.width);
    expect(box.height).toBeGreaterThan(ZOOMED.height);

    // At the stage's edges, where centring it would not show them
    await stage.evaluate(element => {
      for (const edge of ['top', 'bottom']) {
        const button = document.createElement('button');
        button.textContent = edge;
        button.style.cssText = `position:absolute;left:0;${edge}:0;height:20px`;
        element.append(button);
      }
    });
    for (const name of ['bottom', 'top', 'bottom']) {
      const button = stage.getByRole('button', { name });
      await button.evaluate(element => element.focus({ preventScroll: true }));
      await expect(button).toBeInViewport({ ratio: 1 });
    }
  });

  test('held upright too, unless it is a phone', async ({ browser }) => {
    for (const [hasTouch, rows] of [
      [false, 640],
      [true, 360],
    ] as const) {
      const page = await browser.newPage({
        viewport: { width: 640, height: 720 },
        hasTouch,
        isMobile: hasTouch,
      });
      await open(page, 'small');
      await expect(page.getByText(`${rows} rows, tall`)).toBeVisible();
      await page.close();
    }
  });

  test('is wide again once the window has the room', async ({ page }) => {
    await page.setViewportSize(ZOOMED);
    const stage = await open(page, 'small');
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(stage).not.toHaveAttribute('data-layout');
  });
});
