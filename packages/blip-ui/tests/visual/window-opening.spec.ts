import { type Page, expect, test } from '@playwright/test';

const DELAY = 150;
const OPENS_IN = 250;

test.use({
  reducedMotion: 'no-preference',
  viewport: { width: 720, height: 405 },
});

const open = async (page: Page) => {
  await page.goto(
    '/iframe.html?id=components-window--opening&viewMode=story&globals=scale:3',
  );
  await page.getByText('Press Enter to play').waitFor();
};

/** Plays, and holds the window's opening at its first moment */
const playHeld = async (page: Page) => {
  await page.evaluate(() => {
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (...args) {
      const animation = animate.apply(this, args);
      animation.pause();
      return animation;
    };
  });
  await page.keyboard.press('Enter');
  await page.locator('[data-slot=window]').waitFor({ state: 'attached' });
};

/** The window as it stands `ms` after the press, in CSS pixels */
const at = (page: Page, ms: number) =>
  page.evaluate(time => {
    const panel = document.querySelector<HTMLElement>('[data-slot=window]')!;
    for (const animation of panel.getAnimations({ subtree: true }))
      if (!(animation instanceof CSSAnimation)) animation.currentTime = time;
    const box = panel.getBoundingClientRect();
    const px = Number.parseFloat(
      getComputedStyle(panel).getPropertyValue('--px'),
    );
    const body = panel.querySelector('[data-slot=window-body]')!;
    return {
      opacity: getComputedStyle(panel).opacity,
      px,
      height: box.height,
      clip: getComputedStyle(body).clipPath,
      rings: [...panel.querySelectorAll('[data-slot=window-ring]')].map(
        ring => {
          const r = ring.getBoundingClientRect();
          return {
            top: r.top - box.top,
            bottom: box.bottom - r.bottom,
            left: r.left - box.left,
          };
        },
      ),
      row: panel.querySelector('button')!.getBoundingClientRect().top - box.top,
    };
  }, ms);

test('it stays unseen for its delay, then its frame parts from the middle', async ({
  page,
}) => {
  await open(page);
  await playHeld(page);

  const before = await at(page, DELAY - 1);
  expect(before.opacity).toBe('0');

  const closed = await at(page, DELAY);
  expect(closed.opacity).toBe('1');
  expect(closed.clip).toMatch(/^inset\(50% /);
  closed.rings.forEach(({ top, bottom }, i) => {
    expect(top).toBeCloseTo(closed.height / 2 - closed.px * (3 - i), 0);
    expect(bottom).toBeCloseTo(top, 0);
  });

  const half = await at(page, DELAY + 40);
  const rest = await at(page, DELAY + OPENS_IN);
  rest.rings.forEach(({ top, bottom, left }, i) => {
    expect(half.rings[i]!.top).toBeLessThan(closed.rings[i]!.top);
    expect(half.rings[i]!.top).toBeGreaterThan(top);
    expect(half.rings[i]!.bottom).toBeCloseTo(half.rings[i]!.top, 0);
    // Only the height opens, so the corners keep their steps
    expect(half.rings[i]!.left).toBe(left);
    expect(top).toBeCloseTo(rest.px * i, 1);
    expect(bottom).toBeCloseTo(rest.px * i, 1);
  });
  // What is in it stands where it will stay
  expect(closed.row).toBe(rest.row);
  expect(half.row).toBe(rest.row);
});

test('it opens in place where the window itself is moved by a transform', async ({
  page,
}) => {
  await open(page);
  await page.addStyleTag({
    content: '[data-slot=window] { transform: translate(20px, -10px) }',
  });
  await playHeld(page);
  const closed = await at(page, DELAY);
  for (const { top, bottom } of closed.rings)
    expect(top).toBeCloseTo(bottom, 0);
  expect(closed.rings[0]!.left).toBe(0);
});

const call = (page: Page) => page.getByText('Press Enter to play');

const moving = (page: Page) =>
  page.evaluate(
    () =>
      document
        .querySelector('[data-slot=window]')!
        .getAnimations({ subtree: true })
        .filter(
          animation =>
            !(
              animation instanceof CSSAnimation ||
              animation instanceof CSSTransition
            ),
        ).length,
  );

test('a press on the way counts and ends it', async ({ page }) => {
  await open(page);
  await playHeld(page);
  expect(await moving(page)).toBeGreaterThan(0);
  await expect(page.getByRole('button', { name: 'Start' })).toHaveAttribute(
    'aria-current',
    'true',
  );
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('button', { name: 'Options' })).toHaveAttribute(
    'aria-current',
    'true',
  );
  expect(await moving(page)).toBe(0);
  await expect(call(page)).toHaveCount(0);
});

test('it ends by itself and leaves nothing behind', async ({ page }) => {
  await open(page);
  await playHeld(page);
  expect(await moving(page)).toBe(5);
  await expect(call(page)).toBeHidden();
  await expect(call(page)).toHaveCount(1);
  await page.evaluate(() => {
    for (const animation of document.getAnimations()) animation.play();
  });
  await expect.poll(() => moving(page)).toBe(0);
  await expect(call(page)).toHaveCount(0);
});

test('with reduced motion it is there at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await playHeld(page);
  expect(await moving(page)).toBe(0);
  await expect(page.locator('[data-slot=window]')).toHaveCSS('opacity', '1');
});
