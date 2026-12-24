import { type Page, expect, test } from '@playwright/test';

/** A dialog with pages (`TabsDialog`). No screenshots, so it runs on any system */
const open = async (page: Page, globals = 'scale:3') => {
  await page.goto(
    `/iframe.html?id=components-dialog--with-tabs&viewMode=story&globals=${globals}`,
  );
  const dialog = page.getByRole('dialog', { name: 'Office guide' });
  await expect(dialog).toBeVisible();
  return dialog;
};

const PHONE = 'scale:1.125;layout:tall';

/** How far down the open page's text is, and how far it can go */
const scrolled = (page: Page) =>
  page.getByRole('tabpanel').evaluate(panel => {
    const view = panel.querySelector('[data-slot=scroll-content] > div')!;
    return {
      top: view.scrollTop,
      end: view.scrollHeight - view.clientHeight,
    };
  });
const top = async (page: Page) => (await scrolled(page)).top;

test.describe('a dialog with tabs', () => {
  for (const [where, globals] of [
    ['wide', 'scale:3'],
    ['on a phone', PHONE],
  ] as const)
    test(`${where}, its window is the tabs', as wide as the dialog and inside the stage`, async ({
      page,
    }) => {
      if (globals === PHONE)
        await page.setViewportSize({ width: 402, height: 714 });
      const dialog = await open(page, globals);
      const boxes = await dialog.evaluate(popup => {
        const box = (el: Element) => {
          const { left, right, top, bottom } = el.getBoundingClientRect();
          return { left, right, top, bottom };
        };
        return {
          popup: box(popup),
          stage: box(popup.parentElement!),
          windows: [...popup.querySelectorAll('[data-slot=window]')].map(box),
          nested: popup.querySelectorAll(
            '[data-slot=window] [data-slot=window]',
          ).length,
        };
      });
      expect(boxes.nested).toBe(0);
      expect(boxes.windows).toHaveLength(3);
      for (const win of boxes.windows) {
        expect(win.left).toBeCloseTo(boxes.popup.left, 0);
        expect(win.right).toBeCloseTo(boxes.popup.right, 0);
        expect(win.bottom).toBeLessThanOrEqual(boxes.stage.bottom);
      }
      expect(boxes.popup.top).toBeGreaterThanOrEqual(boxes.stage.top);
    });

  for (const [where, globals, viewport] of [
    ['wide', 'scale:3', undefined],
    ['on a phone', PHONE, { width: 402, height: 714 }],
  ] as const)
    test(`${where}, Back stands at the window's foot, in one place on every tab`, async ({
      page,
    }) => {
      if (viewport) await page.setViewportSize(viewport);
      await open(page, globals);
      const places = [];
      for (const name of ['Rules', 'Furniture', 'Doors']) {
        await page.getByRole('tab', { name }).click();
        const panel = page.getByRole('tabpanel', { name });
        const back = panel.getByRole('button', { name: 'Close' });
        await expect(back).toBeInViewport();
        const { x, y, height } = (await back.boundingBox())!;
        const legend = (await panel
          .locator('[data-slot=legend]')
          .boundingBox())!;
        expect(legend.y - (y + height)).toBeLessThan(height);
        places.push({ x, y });
      }
      expect(places[1]).toEqual(places[0]);
      expect(places[2]).toEqual(places[0]);
    });

  test('a page that fits has nothing to scroll', async ({ page }) => {
    await open(page);
    expect((await scrolled(page)).end).toBe(0);
    await page.keyboard.press('ArrowDown');
    expect(await top(page)).toBe(0);
  });

  test('the keys turn the pages and scroll a long one, with nothing focused in it', async ({
    page,
  }) => {
    await open(page);
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('tab', { name: 'Furniture' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    const { end } = await scrolled(page);
    expect(end).toBeGreaterThan(0);

    await page.keyboard.press('ArrowDown');
    const line = await top(page);
    expect(line).toBeGreaterThan(0);
    await page.keyboard.press('ArrowUp');
    expect(await top(page)).toBe(0);
    await page.keyboard.press('PageDown');
    expect(await top(page)).toBeGreaterThan(line);
    for (let i = 0; i < 20; i++) await page.keyboard.press('ArrowDown');
    expect(await top(page)).toBeCloseTo(end, 0);

    const panel = page.getByRole('tabpanel');
    await expect(panel.getByText(/^Coffee machine/)).toBeInViewport();
    await expect(panel.getByRole('button', { name: 'Close' })).toBeInViewport();
    await expect(panel.locator('[data-slot=legend]')).toBeInViewport();
  });

  test('left and right still turn the pages after a click on a tab', async ({
    page,
  }) => {
    await open(page);
    await page.getByRole('tab', { name: 'Furniture' }).click();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('tab', { name: 'Doors' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  test('a click on the text, then a turn of the page, keeps the focus in it', async ({
    page,
  }) => {
    const dialog = await open(page);
    await page.keyboard.press('ArrowRight');
    await page.getByText(/^Sofa/).click();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('tab', { name: 'Doors' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await expect
      .poll(() =>
        dialog.evaluate(popup => popup.contains(document.activeElement)),
      )
      .toBe(true);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });

  test('the keys scroll it from a focused tab too', async ({ page }) => {
    await open(page);
    const furniture = page.getByRole('tab', { name: 'Furniture' });
    await furniture.click();
    await expect(furniture).toBeFocused();
    await page.keyboard.press('ArrowDown');
    expect(await top(page)).toBeGreaterThan(0);
  });

  test('the wheel scrolls it', async ({ page }) => {
    await open(page);
    await page.getByRole('tab', { name: 'Furniture' }).click();
    await page.getByText(/^Sofa/).hover();
    await page.mouse.wheel(0, 60);
    await expect.poll(() => top(page)).toBeGreaterThan(0);
  });

  test('Escape closes it, and the menu under it has heard no key', async ({
    page,
  }) => {
    const dialog = await open(page);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(
      page.locator('[data-slot=picker-item] [aria-current=true]'),
    ).toHaveText('Office guide');
  });

  test('Back closes it', async ({ page }) => {
    const dialog = await open(page);
    await page.keyboard.press('Enter');
    await expect(dialog).toBeHidden();
  });

  test('a tap outside closes it', async ({ page }) => {
    const dialog = await open(page);
    const edge = await dialog.evaluate(popup => {
      const { left, top } = popup.parentElement!.getBoundingClientRect();
      return { x: left + 3, y: top + 3 };
    });
    await page.mouse.click(edge.x, edge.y);
    await expect(dialog).toBeHidden();
  });
});

test.describe('a dialog with tabs, by touch', () => {
  test.use({ hasTouch: true, viewport: { width: 402, height: 714 } });

  test('a finger scrolls a long page', async ({ page }) => {
    await open(page, PHONE);
    await page.getByRole('tab', { name: 'Furniture' }).tap();
    const box = (await page.getByText(/^Desk/).boundingBox())!;
    const client = await page.context().newCDPSession(page);
    // A finger, move by move: Chrome's own scroll gesture
    // (`Input.synthesizeScrollGesture`) moves nothing on CI's Linux
    const touch = (type: 'touchStart' | 'touchMove', by: number) =>
      client.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: [{ x: box.x + box.width / 2, y: box.y - by }],
      });
    await touch('touchStart', 0);
    for (let by = 8; by <= 80; by += 8) await touch('touchMove', by);
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
    });
    await expect.poll(() => top(page)).toBeGreaterThan(0);
  });
});
