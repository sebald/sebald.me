import { type Page, expect, test } from '@playwright/test';

import { escapes } from './layout';

const story = (scale: number, layout: string) =>
  `/iframe.html?id=components-notification--bought-a-rope&viewMode=story&globals=scale:${scale};layout:${layout}`;

const WIDE = { size: { width: 1100, height: 700 }, scale: 3, layout: 'wide' };
const SMALLEST = {
  size: { width: 800, height: 500 },
  scale: 2.25,
  layout: 'wide',
};
const TALL = {
  size: { width: 402, height: 714 },
  scale: 402 / 320,
  layout: 'tall',
};
// The phone's 1x: the finest the tall stage gets
const TALL_1X = {
  size: { width: 320, height: 640 },
  scale: 1,
  layout: 'tall',
};

const open = async (page: Page, where = WIDE) => {
  await page.setViewportSize(where.size);
  await page.goto(story(where.scale, where.layout));
  await page.locator('[data-slot=picker]').waitFor();
  await page.evaluate(() => document.fonts.ready);
};

const said = (page: Page, words: string | RegExp = /./) =>
  page.locator('[data-slot=notification] p').filter({ hasText: words });

test('a buy says so, and it stays until the next key or tap; only the latest shows', async ({
  page,
}) => {
  await open(page);
  await expect(said(page)).toHaveCount(0);
  await page.keyboard.press('Enter');
  await expect(said(page, 'Bought a Rope for 45g.')).toBeVisible();
  // A modifier alone is not moving on
  await page.keyboard.press('Shift');
  await expect(said(page, 'Bought a Rope')).toBeVisible();
  await page.keyboard.press('ArrowDown');
  await expect(said(page)).toHaveCount(0);
  await page.keyboard.press('Enter');
  await expect(said(page, 'Bought a Tonic for 25g.')).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(said(page)).toHaveCount(1);
  await page.mouse.click(550, 650);
  await expect(said(page)).toHaveCount(0);
});

test('the next press takes it away however soon, before any timer has run', async ({
  page,
}) => {
  await open(page);
  const shown = await page.evaluate(async () => {
    const news = () => document.querySelector('[data-slot=notification] p');
    const press = (key: string) =>
      document.body.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
      );
    // Microtasks only, so no timer gets its turn between the two presses
    const until = async (done: () => boolean) => {
      for (let at = 0; at < 1000 && !done(); at++) await Promise.resolve();
      return done();
    };
    press('Enter');
    const came = await until(() => news() !== null);
    const { timeStamp } = new Event('now');
    while (new Event('now').timeStamp - timeStamp < 2);
    press('ArrowDown');
    return { came, went: await until(() => news() === null) };
  });
  expect(shown).toEqual({ came: true, went: true });
});

test('the press that made it leaves it: the rest of a tap, and a held key', async ({
  page,
}) => {
  await open(page);
  const rope = page.getByText('Rope', { exact: true });
  // A game that sells on the press, not on the click
  await rope.evaluate(row =>
    row.addEventListener('pointerdown', () =>
      row.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
      ),
    ),
  );
  await rope.hover();
  await page.mouse.down();
  await expect(said(page, 'Bought a Rope')).toBeVisible();
  // Let go beside the row, where the click buys nothing anew
  await page.mouse.move(550, 650);
  await page.waitForTimeout(300);
  await page.mouse.up();
  await page.waitForTimeout(100);
  await expect(said(page, 'Bought a Rope')).toBeVisible();
  await page.mouse.click(550, 650);
  await expect(said(page)).toHaveCount(0);

  await page.keyboard.down('Enter');
  await expect(said(page)).toBeVisible();
  for (let at = 0; at < 3; at++) {
    await page.waitForTimeout(50);
    await page.keyboard.down('Enter');
  }
  await page.keyboard.up('Enter');
  await page.waitForTimeout(100);
  await expect(said(page)).toBeVisible();
  await page.keyboard.press('ArrowDown');
  await expect(said(page)).toHaveCount(0);
});

test('no timer takes it away, however long', async ({ page }) => {
  await page.clock.install();
  await open(page);
  // Held still: Playwright's running clock stamps an event when its time is
  // first read, which makes a press newer than the message it brought
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
  await page.keyboard.press('Enter');
  await expect(said(page)).toBeVisible();
  await page.clock.fastForward(60_000);
  await expect(said(page, 'Bought a Rope')).toBeVisible();
});

test('it is said once, politely, by one live region', async ({ page }) => {
  await open(page);
  await page.keyboard.press('Enter');
  await expect(said(page)).toBeVisible();
  const regions = await page.evaluate(() =>
    [...document.querySelectorAll('[aria-live]:not([aria-live=off])')]
      .filter(el => /Bought a Rope/.test(el.textContent ?? ''))
      .map(el => el.getAttribute('aria-live')),
  );
  expect(regions).toEqual(['polite']);
  await expect(page.locator('[role=alert], [role=status]')).toHaveCount(0);
});

interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

const overlaps = (a: Box, b: Box) =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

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
      message: box(one('[data-slot=notification-message]')),
      stage: box(one('[data-stage]')),
      row: box(one('[data-slot=picker-item]:has([aria-current=true])')),
      controls: [...document.querySelectorAll('[data-slot=controls] > *')].map(
        box,
      ),
      bar: box(one('[data-slot=controls]')),
    };
  });

for (const where of [WIDE, SMALLEST, TALL, TALL_1X]) {
  test(`on the ${where.layout} stage at ${where.scale.toFixed(2)}x a message is never over the cursor or the controls`, async ({
    page,
  }) => {
    await open(page, where);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(said(page, 'Bought a Tonic')).toBeVisible();
    // The arrival finished: its rise is a transform
    await page.evaluate(() =>
      Promise.all(document.getAnimations().map(a => a.finished)),
    );
    const at = await layout(page);
    // The cursor is 3 stage pixels left of its row and nothing it could
    // point at is closer than 6: keep that much clear of the row
    const room = at.px * 6;
    expect(
      overlaps(at.message, {
        left: at.row.left - room,
        top: at.row.top - room,
        right: at.row.right + room,
        bottom: at.row.bottom + room,
      }),
    ).toBe(false);
    expect(at.message.top).toBeGreaterThan(
      (at.stage.top + at.stage.bottom) / 2,
    );
    expect(at.message.bottom).toBeLessThanOrEqual(at.stage.bottom);
    expect(at.message.left).toBeGreaterThanOrEqual(at.stage.left);
    expect(at.message.right).toBeLessThanOrEqual(at.stage.right);
    for (const control of at.controls)
      expect(overlaps(at.message, control)).toBe(false);
    if (where.layout === 'tall')
      expect(at.message.bottom).toBeLessThanOrEqual(at.bar.top);
    else expect(at.message.top).toBeGreaterThan(at.bar.bottom);
  });

  test(`on the ${where.layout} stage at ${where.scale.toFixed(2)}x a message that would cover the cursor shows at the top edge`, async ({
    page,
  }) => {
    await open(page, where);
    await page.evaluate(() => {
      document.querySelector<HTMLElement>(
        '[data-slot=screen]',
      )!.style.justifyContent = 'flex-end';
      for (const el of document.querySelectorAll<HTMLElement>(
        '[data-slot=legend], [data-slot=picker-group]',
      ))
        el.style.display = 'none';
    });
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(said(page, 'Bought a Tonic')).toBeVisible();
    await page.evaluate(() =>
      Promise.all(document.getAnimations().map(a => a.finished)),
    );
    const at = await layout(page);
    const room = at.px * 6;
    expect(
      overlaps(at.message, {
        left: at.row.left - room,
        top: at.row.top - room,
        right: at.row.right + room,
        bottom: at.row.bottom + room,
      }),
    ).toBe(false);
    expect(at.message.bottom).toBeLessThan(
      (at.stage.top + at.stage.bottom) / 2,
    );
    expect(at.message.top).toBeGreaterThanOrEqual(at.stage.top);
    for (const control of at.controls)
      expect(overlaps(at.message, control)).toBe(false);
  });
}

test("on the phone it stands on a picker's note, so neither hides the other", async ({
  page,
}) => {
  await page.setViewportSize(TALL.size);
  await page.goto(
    `/iframe.html?id=patterns-shop--after-a-buy&viewMode=story&globals=scale:${TALL.scale};layout:tall`,
  );
  await expect(said(page, 'Bought a Rope')).toBeVisible();
  await page.evaluate(() =>
    Promise.all(document.getAnimations().map(a => a.finished)),
  );
  const at = await page.evaluate(() => {
    const box = (el: Element) => {
      const r = el.getBoundingClientRect();
      return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
    };
    return {
      message: box(document.querySelector('[data-slot=notification-message]')!),
      note: box(document.querySelector('[data-stage] > [data-slot=window]')!),
    };
  });
  expect(overlaps(at.message, at.note)).toBe(false);
  expect(Math.abs(at.message.bottom - at.note.top)).toBeLessThan(1);
});

test('it arrives by a transition of named properties on the kit’s curve, none with reduced motion', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await open(page);
  await page.keyboard.press('Enter');
  const message = said(page);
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

test('several pieces of news show in turn, one per key', async ({ page }) => {
  await page.setViewportSize(WIDE.size);
  await page.goto(
    `/iframe.html?id=components-notification--news-in-turn&viewMode=story&globals=scale:${WIDE.scale};layout:${WIDE.layout}`,
  );
  await expect(said(page, 'The Lost Ferry')).toBeVisible();
  await expect(said(page)).toHaveCount(1);
  await page.keyboard.press('Enter');
  await expect(said(page, 'The Old Mill')).toBeVisible();
  await expect(said(page)).toHaveCount(1);
  await page.keyboard.press('Enter');
  await expect(said(page)).toHaveCount(0);
});

const seat = (page: Page, at: string) => page.locator(`[data-seat="${at}"]`);

const refused = async (page: Page, where = WIDE) => {
  await page.setViewportSize(where.size);
  await page.goto(
    `/iframe.html?id=components-notification--refused-seat&viewMode=story&globals=scale:${where.scale};layout:${where.layout}`,
  );
  await seat(page, '1-1').waitFor();
  await page.evaluate(() => document.fonts.ready);
};

const label = (page: Page) =>
  page.locator('[data-slot=notification-message][data-variant=refusal]');

const boxOf = (page: Page, selector: string) =>
  page.locator(selector).evaluate(async (el): Promise<Box> => {
    await Promise.all(document.getAnimations().map(a => a.finished));
    const r = el.getBoundingClientRect();
    return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
  });

for (const where of [WIDE, SMALLEST, TALL, TALL_1X])
  test(`on the ${where.layout} stage at ${where.scale.toFixed(2)}x a refusal points at what was pressed, clear of who is the reason and inside the stage`, async ({
    page,
  }) => {
    await refused(page, where);
    // Jo is at 2-1: next to it, under it, in the corner, at the far edge
    for (const [at, words] of [
      ['2-2', 'Jo is already in this row.'],
      ['3-1', 'Jo is already in this column.'],
      ['1-1', 'Jo is already in this column.'],
      ['4-1', 'Jo is already in this column.'],
      ['2-6', 'Jo is already in this row.'],
    ] as const) {
      await seat(page, at).click();
      await expect(label(page)).toHaveText(words);
      const message = await boxOf(page, '[data-variant=refusal]');
      const cell = await boxOf(page, `[data-seat="${at}"]`);
      const stage = await boxOf(page, '[data-stage] [data-stage]');
      const jo = await boxOf(page, '[data-seat="2-1"] > span');
      expect(overlaps(message, cell), at).toBe(false);
      // Over the cell above 1-1 there is no room; between 1-1 and 2-1 no
      // place is clear, so inside comes first there
      if (at !== '1-1') expect(overlaps(message, jo), at).toBe(false);
      expect(message.left).toBeGreaterThanOrEqual(stage.left);
      expect(message.right).toBeLessThanOrEqual(stage.right);
      expect(message.top).toBeGreaterThanOrEqual(stage.top);
      const tip = await label(page)
        .locator('[data-slot=notification-pointer]')
        .first()
        .boundingBox();
      const x = tip!.x + tip!.width / 2;
      expect(x).toBeGreaterThan(cell.left);
      expect(x).toBeLessThan(cell.right);
      const side = await label(page).getAttribute('data-side');
      const touches =
        side === 'above'
          ? cell.top - (tip!.y + tip!.height)
          : tip!.y - cell.bottom;
      expect(Math.abs(touches)).toBeLessThan(where.scale + 1);
    }
  });

test('a refusal goes with the next press, which reaches the cell under it', async ({
  page,
}) => {
  await refused(page);
  await seat(page, '2-3').click();
  await expect(label(page)).toHaveCount(1);
  const message = await boxOf(page, '[data-variant=refusal]');
  const [x, y] = [message.left + 20, (message.top + message.bottom) / 2];
  const under = await page.evaluate(
    ([left, top]) =>
      document
        .elementFromPoint(left!, top!)
        ?.closest('[role=gridcell]')
        ?.getAttribute('aria-label'),
    [x, y],
  );
  expect(under).toBe('Row 1, seat 2');
  await page.mouse.click(x, y);
  await expect(label(page)).toHaveCount(0);
  await expect(seat(page, '1-2')).toHaveText('You');
});

test('the same press refused again brings the label anew', async ({ page }) => {
  await refused(page);
  await seat(page, '2-3').click();
  await label(page).evaluate(el => el.setAttribute('data-first', ''));
  await seat(page, '2-3').click();
  await expect(label(page)).toHaveCount(1);
  await expect(page.locator('[data-first]')).toHaveCount(0);
});

test('a refusal by key is said once, politely', async ({ page }) => {
  await refused(page);
  await page.keyboard.press('Enter');
  await expect(label(page)).toHaveText('Jo is already in this column.');
  const regions = await page.evaluate(() =>
    [...document.querySelectorAll('[aria-live]:not([aria-live=off])')]
      .filter(el => /already in this column/.test(el.textContent ?? ''))
      .map(el => el.getAttribute('aria-live')),
  );
  expect(regions).toEqual(['polite']);
});

test('a refusal whose cell has left the page comes out of the edge instead', async ({
  page,
}) => {
  await refused(page);
  await seat(page, '2-3').click();
  await expect(label(page)).toHaveCount(1);
  await seat(page, '2-3').evaluate(el => el.remove());
  await expect(label(page)).toHaveCount(0);
  await expect(said(page, 'Jo is already in this row.')).toBeVisible();
});

test('a key the focused grid moves on takes a refusal away too, and still moves', async ({
  page,
}) => {
  await refused(page);
  const cursor = () =>
    page.evaluate(() => document.activeElement?.getAttribute('aria-label'));
  await seat(page, '2-3').click();
  await expect(label(page)).toHaveCount(1);
  await expect(seat(page, '2-3')).toHaveText('×');
  await page.keyboard.press('ArrowDown');
  await expect(label(page)).toHaveCount(0);
  await expect(seat(page, '2-3')).toHaveText('');
  expect(await cursor()).toBe('Row 3, seat 3');
});

test('Enter held on a refused cell leaves its refusal; pressed again, it brings a new one', async ({
  page,
}) => {
  await refused(page);
  await seat(page, '2-3').click();
  await page.keyboard.press('ArrowRight');
  await expect(label(page)).toHaveCount(0);
  await page.keyboard.down('Enter');
  await expect(label(page)).toHaveCount(1);
  for (let at = 0; at < 3; at++) {
    await page.waitForTimeout(50);
    await page.keyboard.down('Enter');
  }
  await page.keyboard.up('Enter');
  await expect(label(page)).toHaveCount(1);
  await label(page).evaluate(el => el.setAttribute('data-first', ''));
  await page.keyboard.press('Enter');
  await expect(label(page)).toHaveCount(1);
  await expect(page.locator('[data-first]')).toHaveCount(0);
});

test('a refusal whose text gets wider, as when its font comes late, stays whole on the stage', async ({
  page,
}) => {
  // A narrower font first, on any system
  await page.route(/iframe\.html/, async route => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      body: (await response.text()).replace(
        '</head>',
        '<style id="narrow">[data-slot=notification-message] * { font-size: 5px !important }</style></head>',
      ),
    });
  });
  await page.goto(
    '/iframe.html?id=components-notification--refusal&viewMode=story&globals=scale:3',
  );
  const labels = page.locator('[data-slot=notification-message][data-side]');
  await expect(labels).toHaveCount(3);
  await page.evaluate(() => document.fonts.ready);
  const width = () =>
    labels.last().evaluate(label => label.getBoundingClientRect().width);
  const before = await width();
  await page.evaluate(() => document.querySelector('#narrow')!.remove());
  expect(await width()).toBeGreaterThan(before + 10);
  await expect.poll(() => escapes(page)).toEqual([]);
});
