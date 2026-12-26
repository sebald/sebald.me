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

test.describe('a phone on its side', () => {
  const enterFullscreen = (page: Page) =>
    page.evaluate(() => {
      Object.defineProperty(document, 'fullscreenElement', {
        value: document.body,
        configurable: true,
      });
      document.dispatchEvent(new Event('fullscreenchange'));
    });

  for (const [story, width, height, fits] of [
    ['small', 844, 390, false],
    ['small', 915, 412, false],
    ['small', 800, 360, false],
    // 2.25x is 481.5 high
    ['small', 900, 490, true],
    // A wide stage of 400 may be as small as 1.8x, 385.2 high
    ['to-the-edges', 844, 390, true],
    ['to-the-edges', 915, 412, true],
    ['to-the-edges', 800, 360, false],
  ] as const)
    test(`${story} at ${width} by ${height}: fullscreen it ${fits ? 'can play' : 'is asked to turn as well'}`, async ({
      browser,
    }) => {
      const page = await browser.newPage({
        viewport: { width: height, height: width },
        hasTouch: true,
        isMobile: true,
      });
      const stage = await open(page, story);
      const ask = page.getByText('Turn your phone upright.');
      const start = page.getByRole('button', { name: 'Start' });
      await page.setViewportSize({ width, height });
      await expect(ask).toBeVisible();

      await enterFullscreen(page);
      if (fits) {
        await expect(start).toBeVisible();
        await expect(ask).toBeHidden();
        const box = (await stage.boundingBox())!;
        expect(box.width).toBeLessThanOrEqual(width);
        expect(box.height).toBeLessThanOrEqual(height);
      } else {
        // Past the change to fullscreen, which measures the stage again
        await page.evaluate(() => new Promise(requestAnimationFrame));
        await expect(ask).toBeVisible();
        await expect(start).toBeHidden();
      }

      await page.setViewportSize({ width: height, height: width });
      await expect(stage).toHaveAttribute('data-layout', 'tall');
      await expect(start).toBeVisible();
      await page.close();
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

test.describe('a stage as large as the window', () => {
  for (const [name, viewport, dpr, scale, columns, rows] of [
    ['1440 by 900 at 2x', { width: 1440, height: 900 }, 2, 3.5, 411, 257],
    ['1440 by 780 at 2x', { width: 1440, height: 780 }, 2, 3, 480, 260],
    ['1920 by 1080', { width: 1920, height: 1080 }, 1, 4, 480, 270],
    ['3440 by 1440', { width: 3440, height: 1440 }, 1, 4, 860, 360],
    ['a low window', { width: 1280, height: 600 }, 1, 3, 426, 214],
  ] as const)
    test(`${name}: ${columns} by ${rows} at ${scale}x`, async ({ browser }) => {
      const page = await browser.newPage({ viewport, deviceScaleFactor: dpr });
      const stage = await open(page, 'whole-window');
      await expect(
        page.getByText(`${scale}x, ${rows} rows, wide, crop 0`),
      ).toBeVisible();
      const box = (await stage.boundingBox())!;
      expect(box.width).toBeCloseTo(columns * scale, 1);
      expect(box.height).toBeCloseTo(rows * scale, 1);
      // Storybook's frame pads the story: a game's page has nothing there
      await stage.evaluate(element => {
        element.parentElement!.style.padding = '0';
      });
      const scrolls = await page.evaluate(() => {
        const { scrollWidth, clientWidth, scrollHeight, clientHeight } =
          document.documentElement;
        return {
          sideways: scrollWidth > clientWidth,
          down: scrollHeight > clientHeight,
        };
      });
      expect(scrolls).toEqual({
        sideways: false,
        down: rows * scale > viewport.height,
      });
      await page.close();
    });

  test('follows the window at once, and takes all of it in fullscreen', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    const stage = await open(page, 'whole-window');
    // Past the first frame, from which a lifted stage moves smoothly
    await page.waitForTimeout(100);
    await page.setViewportSize({ width: 1800, height: 1000 });
    await expect(page.getByText('4x, 250 rows, wide')).toBeVisible();
    const moving = await stage.evaluate(
      element =>
        element
          .getAnimations({ subtree: true })
          .filter(animation => animation instanceof CSSTransition).length,
    );
    expect(moving).toBe(0);
    expect((await stage.boundingBox())!.width).toBe(1800);

    // 4x is 856 high: not with the gutter
    await page.setViewportSize({ width: 1440, height: 880 });
    await expect(page.getByText('3x, 293 rows, wide')).toBeVisible();
    await page.evaluate(() => {
      Object.defineProperty(document, 'fullscreenElement', {
        value: document.body,
        configurable: true,
      });
      document.dispatchEvent(new Event('fullscreenchange'));
    });
    await expect(page.getByText('4x, 220 rows, wide')).toBeVisible();
  });

  test('ignores crop, which the tall and the fixed stage keep', async ({
    browser,
  }) => {
    for (const [viewport, story, top] of [
      [{ width: 1920, height: 1080 }, 'whole-window', 0],
      [{ width: 402, height: 714 }, 'whole-window', -25],
      [{ width: 1920, height: 1080 }, 'whole-window&args=scale:3', -60],
    ] as const) {
      const page = await browser.newPage({ viewport });
      const stage = await open(page, story);
      await expect
        .poll(() =>
          stage.evaluate(element =>
            Math.round(
              Number.parseFloat(
                [...element.children]
                  .map(child => (child as HTMLElement).style.top)
                  .find(Boolean) ?? '',
              ),
            ),
          ),
        )
        .toBe(top);
      await page.close();
    }
  });

  test('makes room for a scrollbar that comes later', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    const stage = await open(page, 'whole-window');
    await expect
      .poll(async () => (await stage.boundingBox())!.width)
      .toBe(1920);
    // The browser under test hides its scrollbars: a border takes the same room
    await page.evaluate(() => {
      document.documentElement.style.borderRight = '16px solid';
      Object.defineProperty(document.documentElement, 'clientWidth', {
        get: () => window.innerWidth - 16,
      });
    });
    await expect
      .poll(async () => (await stage.boundingBox())!.width)
      .toBe(1904);
  });

  test('leaves the small window and the phone as they are', async ({
    browser,
  }) => {
    for (const [viewport, touch] of [
      [ZOOMED, false],
      [{ width: 402, height: 714 }, true],
    ] as const) {
      const page = await browser.newPage({
        viewport,
        hasTouch: touch,
        isMobile: touch,
      });
      const sizes = [];
      for (const story of ['filled', 'whole-window']) {
        const stage = await open(page, story);
        await expect(stage).toHaveAttribute('data-layout', 'tall');
        sizes.push(await stage.boundingBox());
      }
      expect(sizes[1]).toEqual(sizes[0]);
      await page.close();
    }
  });
});

test.describe("a stage up to the window's edges, 400 by 214 at least", () => {
  for (const [name, viewport, dpr, scale, columns, rows] of [
    ['1440 by 790 at 2x', { width: 1440, height: 790 }, 2, 3.5, 411, 225],
    ['1920 by 970 at 1x', { width: 1920, height: 970 }, 1, 4, 480, 242],
    ['1920 by 970 at 2x', { width: 1920, height: 970 }, 2, 4.5, 426, 215],
    ['2560 by 1300', { width: 2560, height: 1300 }, 1, 6, 426, 216],
    // Where a stage with a gutter keeps 3x and the page scrolls
    ['a low window', { width: 1280, height: 600 }, 2, 2.5, 512, 240],
    ['a narrow window', { width: 1024, height: 700 }, 2, 2.5, 409, 280],
    // As narrow as a stage of 320 columns may be, not 900
    ['880 by 700 at 2x', { width: 880, height: 700 }, 2, 2, 440, 350],
    ['the narrowest', { width: 720, height: 700 }, 2, 1.8, 400, 388],
  ] as const)
    test(`${name}: ${columns} by ${rows} at ${scale}x`, async ({ browser }) => {
      const page = await browser.newPage({ viewport, deviceScaleFactor: dpr });
      const stage = await open(page, 'to-the-edges');
      await expect(
        page.getByText(`${scale}x, ${rows} rows, wide, crop 0`),
      ).toBeVisible();
      const box = (await stage.boundingBox())!;
      expect(box.width).toBeCloseTo(columns * scale, 1);
      expect(box.height).toBeCloseTo(rows * scale, 1);
      expect(box.height).toBeLessThanOrEqual(viewport.height);
      await page.close();
    });

  test('is no wider than a page with a scrollbar', async ({ page }) => {
    // 3x is 1200 wide: not beside a scrollbar
    await page.setViewportSize({ width: 1200, height: 800 });
    const stage = await open(page, 'to-the-edges');
    await expect
      .poll(async () => (await stage.boundingBox())!.width)
      .toBe(1200);
    await page.evaluate(() => {
      document.documentElement.style.borderRight = '16px solid';
      Object.defineProperty(document.documentElement, 'clientWidth', {
        get: () => window.innerWidth - 16,
      });
    });
    await expect
      .poll(async () => (await stage.boundingBox())!.width)
      .toBeLessThanOrEqual(1184);
  });

  test("has the phone's layout as without them", async ({ browser }) => {
    const page = await browser.newPage({
      viewport: { width: 402, height: 714 },
      hasTouch: true,
      isMobile: true,
    });
    const sizes = [];
    for (const story of ['filled', 'to-the-edges']) {
      const stage = await open(page, story);
      await expect(stage).toHaveAttribute('data-layout', 'tall');
      sizes.push(await stage.boundingBox());
    }
    expect(sizes[1]).toEqual(sizes[0]);
    await page.close();
  });
});
