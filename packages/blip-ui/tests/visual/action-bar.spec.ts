import { type Page, expect, test } from '@playwright/test';

/**
 * The action bar as a screen reader and a player get it, run against its
 * board actions example: a named group of buttons named by their labels,
 * the keys the game binds, a disabled action, a toggle, and the look a
 * finger gets on a phone held upright. No screenshots, so it runs on any
 * system
 */
const story = (globals = '') =>
  `/iframe.html?id=components-actionbar--board-actions&viewMode=story${globals}`;

const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });
const status = (page: Page) => page.locator('p').last();

const watchErrors = (page: Page) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (
      message.type() === 'error' &&
      !message.text().startsWith('Failed to load resource')
    )
      errors.push(message.text());
  });
  return errors;
};

test.describe('an action bar', () => {
  let errors: string[] = [];
  test.beforeEach(async ({ page }) => {
    errors = watchErrors(page);
    await page.goto(story());
    await page.locator('[data-slot=action-bar]').waitFor();
  });
  test.afterEach(() => expect(errors).toEqual([]));

  test('is a named group of buttons named by their labels, with their keys', async ({
    page,
  }) => {
    const bar = page.getByRole('group', { name: 'Actions' });
    await expect(bar.getByRole('button')).toHaveCount(4);
    await expect(button(page, 'Undo')).toHaveAttribute(
      'aria-keyshortcuts',
      'U',
    );
    await expect(button(page, 'Notes')).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  test('shows the key in brackets after the label, quieter and readable', async ({
    page,
  }) => {
    const undo = button(page, 'Undo');
    await expect(undo).toHaveText('Undo(U)');
    const key = undo.getByText('(U)');
    const contrast = await key.evaluate(element => {
      const luminance = (color: string) => {
        const [r, g, b] = color
          .match(/[\d.]+/g)!
          .slice(0, 3)
          .map(part => {
            const v = Number(part) / 255;
            return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
          });
        return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
      };
      let ground = element.parentElement;
      while (
        ground &&
        getComputedStyle(ground).backgroundColor === 'rgba(0, 0, 0, 0)'
      )
        ground = ground.parentElement;
      const on = luminance(getComputedStyle(ground!).backgroundColor);
      const against = (of: Element) => {
        const own = luminance(getComputedStyle(of).color);
        return (Math.max(own, on) + 0.05) / (Math.min(own, on) + 0.05);
      };
      return { key: against(element), label: against(element.parentElement!) };
    });
    expect(contrast.key).toBeGreaterThanOrEqual(4.5);
    expect(contrast.label).toBeGreaterThan(contrast.key);
  });

  test('a disabled action does nothing and keeps the focus', async ({
    page,
  }) => {
    const undo = button(page, 'Undo');
    await expect(button(page, 'Redo')).toHaveAttribute('aria-disabled', 'true');
    await page.keyboard.press('Tab');
    await expect(undo).toBeFocused();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Enter');
    await expect(status(page)).toContainText('0 moves');
    await expect(undo).toHaveAttribute('aria-disabled', 'true');
    await expect(undo).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(status(page)).toContainText('0 moves');
    await page.keyboard.press('Tab');
    await expect(button(page, 'Redo')).toBeFocused();
    // Playwright waits for an aria-disabled button to turn enabled
    await undo.click({ force: true });
    await expect(status(page)).toContainText('0 moves');
  });

  test('the keys show the cursor; Space presses', async ({ page }) => {
    for (let presses = 0; presses < 4; presses++)
      await page.keyboard.press('Tab');
    const hint = button(page, 'Hint');
    await expect(hint).toBeFocused();
    await expect(hint.locator('[data-slot=cursor]')).toHaveCSS('opacity', '1');
    await expect(button(page, 'Undo').locator('[data-slot=cursor]')).toHaveCSS(
      'opacity',
      '0',
    );
    await page.keyboard.press('Space');
    await expect(status(page)).toContainText('1 hints');
  });

  test("a click and the game's key do the same", async ({ page }) => {
    await button(page, 'Undo').click();
    await expect(status(page)).toContainText('1 moves');
    await expect(button(page, 'Redo')).toBeEnabled();
    await page.keyboard.press('r');
    await expect(status(page)).toContainText('2 moves');
    await expect(button(page, 'Redo')).toBeDisabled();
  });

  test('a toggle flips its pressed state, by click and by key', async ({
    page,
  }) => {
    await button(page, 'Notes').click();
    await expect(button(page, 'Notes')).toHaveAttribute('aria-pressed', 'true');
    await expect(status(page)).toContainText('notes on');
    await page.keyboard.press('n');
    await expect(button(page, 'Notes')).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  test('a click stays with the button, a toggle too', async ({ page }) => {
    await page.evaluate(() => {
      const seen: string[] = [];
      document.addEventListener('click', () => seen.push('click'));
      document.addEventListener('pointerdown', () => seen.push('pointerdown'));
      Object.assign(window, { seen });
    });
    await button(page, 'Hint').click();
    await button(page, 'Notes').click();
    await expect(status(page)).toContainText('notes on, 1 hints');
    expect(
      await page.evaluate(() => (window as unknown as { seen: string[] }).seen),
    ).toEqual([]);
  });
});

test.describe('on a phone held upright', () => {
  test.use({
    viewport: { width: 402, height: 714 },
    hasTouch: true,
    isMobile: true,
  });

  test('spans the width, shows no keys, and gives a finger 44 pixels', async ({
    page,
  }) => {
    const errors = watchErrors(page);
    await page.goto(story(`&globals=scale:${402 / 320};layout:tall`));
    const bar = page.locator('[data-slot=action-bar]');
    await bar.waitFor();
    await expect(bar).toHaveAttribute('data-layout', 'bar');
    await button(page, 'Hint').tap();
    await expect(status(page)).toContainText('1 hints');
    await expect(button(page, 'Undo')).toHaveText('Undo');
    const barBox = await bar.boundingBox();
    const parentWidth = await bar.evaluate(
      element => element.parentElement!.clientWidth,
    );
    expect(barBox!.width).toBeGreaterThanOrEqual(parentWidth - 1);
    expect(
      await bar.evaluate(element => element.scrollWidth),
    ).toBeLessThanOrEqual(await bar.evaluate(element => element.clientWidth));
    for (const name of ['Undo', 'Redo', 'Notes', 'Hint']) {
      const box = await button(page, name).boundingBox();
      expect(box!.width, name).toBeGreaterThanOrEqual(44);
      expect(box!.height, name).toBeGreaterThanOrEqual(44);
    }
    expect(errors).toEqual([]);
  });
});

test.describe('five across a phone held upright', () => {
  test.use({ viewport: { width: 402, height: 714 } });

  test('the labels stand on one line, whatever the height of their icons', async ({
    page,
  }) => {
    await page.goto(
      `/iframe.html?id=components-actionbar--overview&viewMode=story&globals=scale:${402 / 320};layout:tall`,
    );
    const bar = page
      .locator('[data-slot=action-bar][data-layout=bar]')
      .filter({ hasText: 'Statements' })
      .last();
    await bar.waitFor();
    const icons = await bar
      .locator('svg')
      .evaluateAll(all => all.map(icon => icon.getBoundingClientRect().height));
    expect(
      new Set(icons).size,
      'icons of more than one height',
    ).toBeGreaterThan(1);
    const tops = await bar
      .getByRole('button')
      .evaluateAll(all =>
        all.map(button => button.lastElementChild!.getBoundingClientRect().top),
      );
    expect(Math.max(...tops) - Math.min(...tops)).toBeLessThan(0.1);
  });

  test('a long label wraps and every button stays inside the bar', async ({
    page,
  }) => {
    await page.goto(
      `/iframe.html?id=components-actionbar--overview&viewMode=story&globals=scale:${402 / 320};layout:tall`,
    );
    const bars = page.locator('[data-slot=action-bar][data-layout=bar]');
    await expect(bars).not.toHaveCount(0);
    for (const bar of await bars.all()) {
      const box = (await bar.boundingBox())!;
      for (const action of await bar.getByRole('button').all()) {
        const own = (await action.boundingBox())!;
        expect(own.x).toBeGreaterThanOrEqual(box.x - 0.5);
        expect(own.x + own.width).toBeLessThanOrEqual(box.x + box.width + 0.5);
      }
    }
    await expect(
      page.getByRole('button', { name: 'File postmortem' }).first(),
    ).toBeVisible();
  });
});

test.describe('five with their keys on the smallest wide stage', () => {
  test.use({ viewport: { width: 768, height: 480 } });

  test('wrap rather than run past its edge', async ({ page }) => {
    await page.goto(
      '/iframe.html?id=components-actionbar--overview&viewMode=story&globals=scale:2.25',
    );
    const bar = page.locator('[data-slot=action-bar][data-layout=row]');
    await bar.waitFor();
    await expect(bar).toContainText('Statements(S)');
    expect(
      await bar.evaluate(element => element.scrollWidth),
    ).toBeLessThanOrEqual(await bar.evaluate(element => element.clientWidth));
    const stage = (await page.locator('#storybook-root').boundingBox())!;
    for (const action of await bar.getByRole('button').all()) {
      const own = (await action.boundingBox())!;
      expect(own.x + own.width).toBeLessThanOrEqual(stage.x + stage.width);
    }
  });
});
