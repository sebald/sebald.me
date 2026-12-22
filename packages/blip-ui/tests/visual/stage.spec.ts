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

test.describe('a stage that fills the window', () => {
  for (const [name, viewport, dpr, touch, today, filled] of [
    ['1920 by 1080', { width: 1920, height: 1080 }, 1, false, 960, 1280],
    ['2560 by 1440', { width: 2560, height: 1440 }, 1, false, 960, 1280],
    ['1440 by 900 at 2x', { width: 1440, height: 900 }, 2, false, 960, 1120],
    ['1440 by 900 at 1x', { width: 1440, height: 900 }, 1, false, 960, 960],
    ['1280 by 720', { width: 1280, height: 720 }, 1, false, 960, 960],
    ['200% on 1440 by 900', { width: 720, height: 450 }, 4, false, 400, 400],
    [
      '200% on 3840 by 2160',
      { width: 1920, height: 1080 },
      2,
      false,
      960,
      1280,
    ],
    ['a tablet upright', { width: 1024, height: 1366 }, 2, true, 960, 960],
    // Low for the tall screens or not is the same question with `fill`
    ['upright, no phone', { width: 500, height: 980 }, 2, false, 480, 500],
    ['a phone 412 wide', { width: 412, height: 839 }, 2.625, true, 366, 412],
    ['a phone 402 wide', { width: 402, height: 714 }, 3, true, 402, 402],
  ] as const)
    test(`${name}: ${filled} px, and ${today} for a game that doesn't ask`, async ({
      browser,
    }) => {
      const page = await browser.newPage({
        viewport,
        deviceScaleFactor: dpr,
        hasTouch: touch,
        isMobile: touch,
      });
      for (const [story, width] of [
        ['small', today],
        ['filled', filled],
      ] as const) {
        const stage = await open(page, story);
        await expect
          .poll(async () => Math.round((await stage.boundingBox())!.width))
          .toBe(width);
        const box = (await stage.boundingBox())!;
        if (story === 'filled' && !touch && width > 960) {
          expect(box.height).toBeLessThanOrEqual(viewport.height);
          await expect(page.getByText(', crisp')).toBeVisible();
        }
      }
      await page.close();
    });

  test('a phone filled at a fraction stays on whole device pixels as it scrolls', async ({
    browser,
  }) => {
    const page = await browser.newPage({
      viewport: { width: 412, height: 839 },
      deviceScaleFactor: 2.625,
      hasTouch: true,
      isMobile: true,
    });
    const stage = await open(page, 'filled');
    await stage.evaluate(element => {
      element.parentElement!.style.paddingBlock = '101px 900px';
    });
    for (const top of [1, 2, 3, 50, 77]) {
      await page.evaluate(y => window.scrollTo(0, y), top);
      await expect
        .poll(() =>
          stage.evaluate(element => {
            const at = element.getBoundingClientRect().top * devicePixelRatio;
            return Math.abs(at - Math.round(at)) < 0.02;
          }),
        )
        .toBe(true);
    }
    await page.close();
  });

  test('fullscreen it needs no gutter', async ({ page }) => {
    // 4x is 856 high: not with the gutter
    await page.setViewportSize({ width: 1440, height: 880 });
    await open(page, 'filled');
    await expect(page.getByText('3x, 214 rows, wide')).toBeVisible();
    await page.evaluate(() => {
      Object.defineProperty(document, 'fullscreenElement', {
        value: document.body,
        configurable: true,
      });
      document.dispatchEvent(new Event('fullscreenchange'));
    });
    await expect(page.getByText('4x, 214 rows, wide')).toBeVisible();
  });

  test('grows and shrinks with the window', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await open(page, 'filled');
    await expect(page.getByText('4x, 214 rows, wide')).toBeVisible();
    await page.setViewportSize({ width: 1280, height: 720 });
    await expect(page.getByText('3x, 214 rows, wide')).toBeVisible();
    await page.setViewportSize({ width: 1920, height: 1080 });
    await expect(page.getByText('4x, 214 rows, wide')).toBeVisible();
  });
});
