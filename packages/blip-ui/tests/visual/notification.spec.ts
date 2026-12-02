import { type Page, expect, test } from '@playwright/test';

/**
 * A notification, as a player and a screen reader get it: it comes with a
 * buy, stays with no timer until the player's next key or tap, is said
 * once, shows only the latest, and sits off the cursor's row and clear of
 * the corner controls and the bar, on the wide stage and the tall one. No
 * screenshots, so it runs on any system
 */
const story = (scale: number, layout: string, id = 'bought-a-rope') =>
  `/iframe.html?id=components-notification--${id}&viewMode=story&globals=scale:${scale};layout:${layout}`;

const WIDE = { size: { width: 1100, height: 700 }, scale: 3, layout: 'wide' };
const TALL = {
  size: { width: 402, height: 714 },
  scale: 402 / 320,
  layout: 'tall',
};

const open = async (page: Page, where = WIDE) => {
  await page.setViewportSize(where.size);
  await page.goto(story(where.scale, where.layout));
  await page.locator('[data-slot=picker]').waitFor();
  await page.evaluate(() => document.fonts.ready);
};

/** The message, the one line that shows */
const said = (page: Page, words: string | RegExp = /./) =>
  page.locator('[data-slot=notification] p:visible').filter({ hasText: words });

test('buying says so in a notification under the window', async ({ page }) => {
  await open(page);
  await expect(said(page)).toHaveCount(0);
  await page.keyboard.press('Enter');
  await expect(said(page, 'Bought a Rope for 45g.')).toBeVisible();
});

test('it stays: no timer takes it away', async ({ page }) => {
  await open(page);
  await page.keyboard.press('Enter');
  await expect(said(page)).toBeVisible();
  // Base UI's own timer is 5 s
  await page.waitForTimeout(5600);
  await expect(said(page, 'Bought a Rope for 45g.')).toBeVisible();
});

test('the next key or tap moves on from it; a modifier alone does not', async ({
  page,
}) => {
  await open(page);
  await page.keyboard.press('Enter');
  await expect(said(page)).toBeVisible();
  await page.keyboard.press('Shift');
  await page.waitForTimeout(150);
  await expect(said(page)).toBeVisible();
  // The cursor moves: it goes
  await page.keyboard.press('ArrowDown');
  await expect(said(page)).toHaveCount(0);
  // And a tap on the empty stage
  await page.keyboard.press('Enter');
  await expect(said(page, 'Bought a Tonic for 25g.')).toBeVisible();
  await page.mouse.click(5, 5);
  await expect(said(page)).toHaveCount(0);
});

test('the key that brings it does not take it away, and only the latest shows', async ({
  page,
}) => {
  await open(page);
  await page.keyboard.press('Enter'); // a Rope
  await expect(said(page, 'Bought a Rope')).toBeVisible();
  await page
    .locator('[data-slot=notification] p')
    .first()
    .evaluate(el => {
      el.setAttribute('data-first', '');
    });
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter'); // a Tonic: the new one shows, the Rope's is gone
  await expect(said(page, 'Bought a Tonic')).toBeVisible();
  await expect(said(page)).toHaveCount(1);
  await expect(
    page.locator('[data-slot=notification] p:visible[data-first]'),
  ).toHaveCount(0);
  // The same row again: the press moves on from the old and brings a new one
  await page.keyboard.press('Enter');
  await page.waitForTimeout(150);
  await expect(said(page, 'Bought a Tonic')).toBeVisible();
  await expect(said(page)).toHaveCount(1);
});

test('it is said once, politely: its own region is not live and takes no focus', async ({
  page,
}) => {
  await open(page);
  // Count what a screen reader would be told: every live-polite region's
  // added text, from before the buy
  await page.evaluate(() => {
    const told: string[] = [];
    (window as unknown as { told: string[] }).told = told;
    new MutationObserver(records => {
      for (const record of records) {
        const live = (record.target as Element).closest?.(
          '[aria-live]:not([aria-live=off])',
        );
        const text =
          record.target.textContent ??
          record.target.parentElement?.textContent ??
          '';
        if (live && /Bought/.test(text)) told.push(text);
      }
    }).observe(document.body, {
      childList: true,
      characterData: true,
      subtree: true,
    });
  });
  await page.keyboard.press('Enter');
  await expect(said(page)).toBeVisible();
  await page.waitForTimeout(300);
  const regions = await page.evaluate(() =>
    [...document.querySelectorAll('[aria-live]:not([aria-live=off])')]
      .filter(el => /Bought a Rope/.test(el.textContent ?? ''))
      .map(el => el.getAttribute('aria-live')),
  );
  expect(regions).toEqual(['polite']);
  const told = await page.evaluate(
    () => (window as unknown as { told: string[] }).told,
  );
  // Whatever it saw, the notification itself is in no live region
  expect(told.length).toBeGreaterThan(0);
  expect(told.every(text => /Bought a Rope for 45g\./.test(text))).toBe(true);
  const place = page.locator('[data-slot=notification]');
  await expect(place).toHaveAttribute('aria-live', 'off');
  await expect(place).toHaveAttribute('role', 'presentation');
  const toast = place.locator('[role]').first();
  await expect(toast).toHaveAttribute('role', 'group');
  await expect(toast).toHaveAttribute('tabindex', '-1');
  // No alert and no status: nothing else for a screen reader to say
  await expect(page.locator('[role=alert], [role=status]')).toHaveCount(0);
});

test('F6 does not take the focus off the cursor’s row', async ({ page }) => {
  await open(page);
  await page.keyboard.press('Tab');
  expect(await page.evaluate(() => document.activeElement?.tagName)).not.toBe(
    'BODY',
  );
  const before = await page.evaluate(() => document.activeElement?.outerHTML);
  await page.keyboard.press('Enter');
  await expect(said(page)).toBeVisible();
  await page.keyboard.press('F6');
  // F6 is not moving on either
  await expect(said(page)).toBeVisible();
  expect(await page.evaluate(() => document.activeElement?.outerHTML)).toBe(
    before,
  );
  await expect(
    page.locator(
      '[data-slot=notification]:focus, [data-slot=notification] :focus',
    ),
  ).toHaveCount(0);
});

interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

const overlaps = (a: Box, b: Box) =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

/** Where everything a message must keep clear of is, in CSS pixels */
const layout = (page: Page) =>
  page.evaluate(() => {
    const box = (el: Element): Box => {
      const r = el.getBoundingClientRect();
      return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
    };
    const one = (selector: string) => document.querySelector(selector)!;
    return {
      px: parseFloat(
        getComputedStyle(one('[data-stage]')).getPropertyValue('--px'),
      ),
      message: box(one('[data-slot=notification] p')),
      stage: box(one('[data-stage]')),
      window: box(one('[data-slot=window]')),
      row: box(one('[data-slot=picker-item]:has([aria-current=true])')),
      controls: [...document.querySelectorAll('[data-slot=controls] > *')].map(
        box,
      ),
      bar: box(one('[data-slot=controls]')),
    };
  });

for (const where of [WIDE, TALL]) {
  for (const [row, presses] of [
    ['Rope', 0],
    ['Tonic', 1],
  ] as const) {
    test(`on the ${where.layout} stage a message is never over the cursor on ${row}, the window or the controls`, async ({
      page,
    }) => {
      await open(page, where);
      for (let i = 0; i < presses; i++) await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      await expect(said(page, `Bought a ${row}`)).toBeVisible();
      // Let the arrival finish: its rise is a transform
      await page.evaluate(() =>
        Promise.all(document.getAnimations().map(a => a.finished)),
      );
      const at = await layout(page);
      expect(at.row.top).toBeGreaterThan(at.window.top);
      // The cursor is 3 stage pixels left of its row and nothing it could
      // point at is closer than 6: keep that much clear of the row
      const room = at.px * 6;
      const row6 = {
        left: at.row.left - room,
        top: at.row.top - room,
        right: at.row.right + room,
        bottom: at.row.bottom + room,
      };
      expect(overlaps(at.message, row6)).toBe(false);
      // Under the window, inside the stage
      expect(at.message.top).toBeGreaterThanOrEqual(at.window.bottom);
      expect(at.message.bottom).toBeLessThanOrEqual(at.stage.bottom);
      expect(at.message.left).toBeGreaterThanOrEqual(at.stage.left);
      expect(at.message.right).toBeLessThanOrEqual(at.stage.right);
      // Clear of every control; on the tall stage above the bar, on the
      // wide one nowhere near the corners
      for (const control of at.controls)
        expect(overlaps(at.message, control)).toBe(false);
      if (where.layout === 'tall') {
        expect(at.message.bottom).toBeLessThanOrEqual(at.bar.top);
      } else {
        expect(at.message.top).toBeGreaterThan(at.bar.bottom);
      }
    });
  }
}

test('it arrives by a transition of named properties on the kit’s curve, none with reduced motion', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await open(page);
  await page.keyboard.press('Enter');
  const message = page.locator('[data-slot=notification] [role=group]');
  await expect(message).toBeVisible();
  const motion = () =>
    message.evaluate(el => {
      const style = getComputedStyle(el);
      return {
        property: style.transitionProperty,
        duration: style.transitionDuration,
        easing: style.transitionTimingFunction,
      };
    });
  const normal = await motion();
  expect(normal.property).toBe('opacity, translate');
  expect(Number.parseFloat(normal.duration)).toBeLessThanOrEqual(0.3);
  expect(Number.parseFloat(normal.duration)).toBeGreaterThan(0);
  expect(normal.easing).toBe('cubic-bezier(0.23, 1, 0.32, 1)');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect((await motion()).property).toBe('none');
});
