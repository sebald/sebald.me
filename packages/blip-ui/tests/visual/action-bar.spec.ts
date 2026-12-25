import { type Locator, type Page, expect, test } from '@playwright/test';

/**
 * How far a framed bar's buttons reach past the inside of its frame. Not
 * `scrollWidth`: the frame is drawn over the border, which counts as overflow
 */
const over = (bar: Locator) =>
  bar.evaluate(one => {
    const inside =
      one.getBoundingClientRect().left + one.clientLeft + one.clientWidth;
    return Math.floor(
      Math.max(
        ...[...one.querySelectorAll('button')].map(
          tool => tool.getBoundingClientRect().right,
        ),
      ) - inside,
    );
  });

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
    const bar = page
      .locator('[data-slot=action-bar][data-layout=row]')
      .filter({ hasText: 'Statements' });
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

const step = '/iframe.html?id=components-actionbar--main-step&viewMode=story';
const lefts = (page: Page) =>
  page
    .locator('[data-slot=action-bar-group] button')
    .evaluateAll(all => all.map(one => one.getBoundingClientRect().left));

test.describe('a framed bar with its main step', () => {
  test('the step waits with its reason, focusable, and nothing moves when it is ready', async ({
    page,
  }) => {
    await page.goto(`${step}&globals=scale:3`);
    const waiting = button(page, '3 of 6 placed');
    await waiting.waitFor();
    await expect(waiting).toHaveAttribute('aria-disabled', 'true');
    await expect(waiting).toHaveAccessibleDescription('File postmortem');
    await waiting.focus();
    await expect(waiting).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(status(page)).toHaveText('3 placed');
    const before = {
      box: await waiting.boundingBox(),
      tools: await lefts(page),
    };

    for (let at = 0; at < 3; at++) await page.keyboard.press('h');
    const ready = button(page, 'File postmortem');
    await expect(ready).toBeFocused();
    await expect(ready).not.toHaveAttribute('aria-disabled');
    expect({
      box: await ready.boundingBox(),
      tools: await lefts(page),
    }).toEqual(before);
    await page.keyboard.press('Enter');
    await expect(status(page)).toContainText('Filed');
  });

  for (const [name, globals, viewport] of [
    ['a wide stage', 'scale:3', { width: 1008, height: 700 }],
    ['the smallest wide stage', 'scale:2.25', { width: 768, height: 520 }],
    [
      'a phone 375 wide',
      `scale:${375 / 320};layout:tall`,
      { width: 423, height: 667 },
    ],
  ] as const)
    test(`another label leaves the tools and the step where they are, and it fits, on ${name}`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.goto(`${step}&globals=${globals}`);
      await button(page, '3 of 6 placed').waitFor();
      const before = await lefts(page);
      const box = await button(page, '3 of 6 placed').boundingBox();
      for (let at = 0; at < 3; at++) await page.keyboard.press('h');
      await button(page, 'File postmortem').click();
      const named = button(page, 'It was the Intern');
      await named.waitFor();
      expect(await lefts(page)).toEqual(before);
      expect(await named.boundingBox()).toEqual(box);
      const bar = page.locator('[data-slot=action-bar]');
      expect(await over(bar)).toBeLessThanOrEqual(0);
      for (const one of await bar.getByRole('button').all()) {
        const box = (await one.boundingBox())!;
        expect(box.width).toBeGreaterThanOrEqual(43.9);
        expect(box.height).toBeGreaterThanOrEqual(43.9);
      }
    });
});

test.describe('where a framed bar puts its parts', () => {
  const parts = (page: Page) =>
    page.locator('[data-slot=action-bar]').evaluateAll(bars =>
      bars.slice(-2).map(bar => {
        const box = (one: Element) => one.getBoundingClientRect();
        const own = box(bar);
        const step = bar.querySelector('[data-slot=action-bar-primary] button');
        const tools = [
          ...bar.querySelectorAll('[data-slot=action-bar-group] button'),
        ].map(box);
        return {
          toolRows: new Set(tools.map(tool => Math.round(tool.top))).size,
          toolsEnd: own.right - Math.max(...tools.map(tool => tool.right)),
          step: step && {
            under: box(step).top >= Math.max(...tools.map(t => t.bottom)),
            end: own.right - box(step).right,
            share: box(step).width / own.width,
          },
        };
      }),
    );
  const overview =
    '/iframe.html?id=components-actionbar--overview&viewMode=story';

  test('wide: one row, the step at its end; without one, the last tool', async ({
    page,
  }) => {
    await page.goto(`${overview}&globals=scale:3`);
    await button(page, 'File postmortem').last().waitFor();
    const [without, withStep] = await parts(page);
    expect(without!.step).toBeNull();
    expect(without!.toolRows).toBe(1);
    expect(without!.toolsEnd).toBeLessThan(40);
    expect(withStep!.toolRows).toBe(1);
    expect(withStep!.step!.under).toBe(false);
    expect(withStep!.step!.end).toBeLessThan(20);
  });

  test('upright: the tools in one row, the step under them across it', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 402, height: 714 });
    await page.goto(`${overview}&globals=scale:${402 / 320};layout:tall`);
    await button(page, 'File postmortem').last().waitFor();
    const [without, withStep] = await parts(page);
    expect(without!.step).toBeNull();
    expect(without!.toolRows).toBe(1);
    expect(withStep!.toolRows).toBe(1);
    expect(withStep!.step!.under).toBe(true);
    expect(withStep!.step!.share).toBeGreaterThan(0.8);
  });

  test('a tool too many goes onto a second line, not past the edge', async ({
    page,
  }) => {
    await page.goto(`${step}&globals=scale:3`);
    await button(page, 'Hint').waitFor();
    const bar = page.locator('[data-slot=action-bar]');
    await bar.evaluate(bar => {
      const hint = bar.querySelectorAll('[data-slot=action-bar-group]')[1]!;
      for (let at = 0; at < 2; at++)
        hint.append(hint.lastElementChild!.cloneNode(true));
    });
    expect(await over(bar)).toBeLessThanOrEqual(0);
  });
});

test.describe('a framed bar with no main step', () => {
  const tools =
    '/iframe.html?id=components-actionbar--tools-alone&viewMode=story';

  for (const [name, scale, viewport] of [
    ['a wide stage', 3, { width: 1008, height: 700 }],
    ['the smallest wide stage', 2.25, { width: 768, height: 520 }],
  ] as const)
    test(`shows every key, in one row inside its frame, on ${name}`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.goto(`${tools}&globals=scale:${scale}`);
      await button(page, 'More').waitFor();
      for (const key of ['(U)', '(R)', '(H)', '(Esc)'])
        await expect(page.getByText(key, { exact: true })).toBeVisible();
      await expect(button(page, 'More')).toHaveAttribute(
        'aria-keyshortcuts',
        'Escape',
      );
      const bar = page.locator('[data-slot=action-bar]');
      const tops = await bar.evaluate(one =>
        [...one.querySelectorAll('button')].map(tool =>
          Math.round(tool.getBoundingClientRect().top),
        ),
      );
      expect(new Set(tops).size).toBe(1);
      expect(await over(bar)).toBeLessThanOrEqual(0);
    });

  test('keeps its tools on one line however narrow, the keys giving way', async ({
    page,
  }) => {
    await page.goto(`${tools}&globals=scale:2.25`);
    await button(page, 'More').waitFor();
    await page.evaluate(() => document.fonts.ready);
    const bar = page.locator('[data-slot=action-bar]');
    const at = (width: number) =>
      bar.evaluate((one, to) => {
        (one as HTMLElement).style.width = `${to}px`;
        const tops = [...one.querySelectorAll('button')].map(tool =>
          Math.round(tool.getBoundingClientRect().top),
        );
        return new Set(tops).size;
      }, width);
    const key = page.getByText('(U)', { exact: true });
    for (let width = 460; width >= 320; width -= 5)
      expect(await at(width), `${width} px wide`).toBe(1);
    await expect(key).toBeHidden();
    // The bar of Postmortem's board in a window of 880 by 620
    await at(394);
    await expect(key).toBeVisible();
  });

  test("the game's Escape opens the menu, and the next one closes it", async ({
    page,
  }) => {
    await page.goto(`${tools}&globals=scale:3`);
    await button(page, 'More').waitFor();
    for (let round = 0; round < 2; round++) {
      await page.keyboard.press('Escape');
      await expect(page.getByRole('menu', { name: 'More' })).toBeVisible();
      await page.evaluate(() => new Promise(done => setTimeout(done, 100)));
      await expect(page.getByRole('menu')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('menu')).toBeHidden();
      await page.evaluate(() => new Promise(done => setTimeout(done)));
    }
  });
});

test('beside a main step the keys give way on a narrow stage', async ({
  page,
}) => {
  await page.setViewportSize({ width: 768, height: 520 });
  await page.goto(`${step}&globals=scale:2.25`);
  await button(page, 'Undo').waitFor();
  await expect(page.getByText('(U)', { exact: true })).toBeHidden();
});

test.describe("an action bar's menu", () => {
  const more = (page: Page) => button(page, 'More');
  const menu = (page: Page) => page.getByRole('menu');
  let errors: string[] = [];
  test.beforeEach(async ({ page }) => {
    errors = watchErrors(page);
    await page.goto(`${step}&globals=scale:3`);
    await more(page).waitFor();
  });
  test.afterEach(() => expect(errors).toEqual([]));

  test('opens by key, takes the arrows, and Escape gives the focus back', async ({
    page,
  }) => {
    await more(page).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('menu', { name: 'More' })).toBeVisible();
    await expect(
      page.getByRole('menuitemcheckbox', { name: 'Names on the board' }),
    ).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(
      page.getByRole('menuitemcheckbox', { name: 'Sound' }),
    ).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(menu(page)).toBeHidden();
    await expect(more(page)).toBeFocused();
  });

  test("the game's keys rest while it is open", async ({ page }) => {
    await more(page).click();
    await expect(menu(page)).toBeVisible();
    await page.keyboard.press('u');
    await expect(status(page)).toHaveText('3 placed');
    await page.keyboard.press('Escape');
    await expect(menu(page)).toBeHidden();
    // The keys are the game's again a task after the menu closed
    // (`useKeyLayer`), and a test is faster than that
    await page.evaluate(() => new Promise(done => setTimeout(done)));
    await page.keyboard.press('u');
    await expect(status(page)).toHaveText('2 placed');
  });

  test('a switch shows its value and leaves the menu open; an action closes it', async ({
    page,
  }) => {
    await more(page).click();
    const sound = page.getByRole('menuitemcheckbox', { name: 'Sound' });
    await expect(sound).toContainText('Off');
    await sound.click();
    await expect(sound).toHaveAttribute('aria-checked', 'true');
    await expect(sound).toContainText('On');
    await page.getByRole('menuitem', { name: 'How to play' }).click();
    await expect(menu(page)).toBeHidden();
    await expect(more(page)).toBeFocused();
    await expect(status(page)).toContainText('How to play');
  });
});

test.describe('a press beside the menu only closes it', () => {
  for (const hasTouch of [false, true])
    for (const tall of [false, true])
      test(`${hasTouch ? 'a tap' : 'a click'} on ${tall ? 'the tall' : 'the wide'} stage`, async ({
        browser,
      }) => {
        const page = await browser.newPage({
          viewport: tall
            ? { width: 450, height: 760 }
            : { width: 1008, height: 700 },
          hasTouch,
        });
        await page.goto(
          `${step}&globals=scale:${tall ? 402 / 320 : 3};layout:${tall ? 'tall' : 'wide'}`,
        );
        // A button of the page's own round the stage, and the bar's Undo
        const box = (await button(page, 'Undo').boundingBox())!;
        await page.evaluate(() => {
          const outside = document.createElement('button');
          outside.textContent = 'Outside';
          outside.style.cssText = 'position:fixed;left:0;top:0;z-index:99';
          const seen: string[] = [];
          Object.assign(window, { seen });
          outside.onclick = () => seen.push('outside');
          document.body.append(outside);
        });
        const press = (x: number, y: number) =>
          hasTouch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y);
        const more = (await button(page, 'More').boundingBox())!;
        const open = async () => {
          await press(more.x + more.width / 2, more.y + more.height / 2);
          await expect(page.getByRole('menu')).toBeVisible();
        };
        // Held upright the sheet covers the bar: over it is the screen
        await open();
        if (tall) await press(200, 120);
        else await press(box.x + box.width / 2, box.y + box.height / 2);
        await expect(page.getByRole('menu')).toBeHidden();
        await expect(status(page)).toHaveText('3 placed');

        await open();
        await press(10, 10);
        await expect(page.getByRole('menu')).toBeHidden();
        expect(
          await page.evaluate(
            () => (window as unknown as { seen: string[] }).seen,
          ),
        ).toEqual([]);

        // The next press is the player's again
        await press(box.x + box.width / 2, box.y + box.height / 2);
        await expect(status(page)).toHaveText('2 placed');
        await page.close();
      });
});

/**
 * How much of the focused control's cursor is left once everything round it
 * has dimmed it, and whether it kept its colour
 */
const mark = (page: Page) =>
  page.evaluate(() => {
    const cursor = document.activeElement!.querySelector('[data-slot=cursor]')!;
    let opacity = 1;
    let grey = false;
    for (let at: Element | null = cursor; at; at = at.parentElement) {
      const style = getComputedStyle(at);
      opacity *= Number(style.opacity);
      grey ||= style.filter.includes('saturate');
    }
    return { opacity, grey };
  });

test.describe('the focus mark on what is disabled is as bright as on the rest', () => {
  test('a button of the bar, its icon and label dimmed', async ({ page }) => {
    for (const layout of ['wide', 'tall']) {
      await page.goto(
        `${step}&globals=scale:${layout === 'tall' ? 402 / 320 : 3};layout:${layout}`,
      );
      const redo = button(page, 'Redo');
      await expect(redo).toHaveAttribute('aria-disabled', 'true');
      await button(page, 'Undo').focus();
      await page.keyboard.press('Tab');
      await expect(redo).toBeFocused();
      await expect.poll(() => mark(page)).toEqual({ opacity: 1, grey: false });
      const dimmed = await redo.evaluate(one =>
        [one.querySelector('svg, canvas, img')!, one.lastElementChild!].map(
          part => {
            let opacity = 1;
            for (let at: Element = part; at !== one; at = at.parentElement!)
              opacity *= Number(getComputedStyle(at).opacity);
            return opacity;
          },
        ),
      );
      expect(dimmed).toEqual([0.4, 0.4]);
    }
  });

  test('the main step while it waits', async ({ page }) => {
    await page.goto(`${step}&globals=scale:3`);
    await button(page, 'More').focus();
    await page.keyboard.press('Tab');
    await expect(button(page, '3 of 6 placed')).toBeFocused();
    await expect.poll(() => mark(page)).toEqual({ opacity: 1, grey: false });
  });

  test('a row of the menu', async ({ page }) => {
    await page.goto(
      '/iframe.html?id=components-menu--overview&viewMode=story&globals=scale:3',
    );
    const row = page.getByRole('menuitem', { name: 'Restart' });
    await row.waitFor();
    await page.getByRole('menuitem', { name: 'How to play' }).focus();
    await page.keyboard.press('ArrowDown');
    await expect(row).toBeFocused();
    await expect(row).toHaveAttribute('aria-disabled', 'true');
    await expect.poll(() => mark(page)).toEqual({ opacity: 1, grey: false });
  });
});

for (const [name, scale, viewport] of [
  ['a wide stage', 3, { width: 1008, height: 700 }],
  ['the smallest wide stage', 2.25, { width: 768, height: 520 }],
] as const)
  test(`the first tool's cursor is as far from the frame's line as from its icon, on ${name}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(
      `/iframe.html?id=components-actionbar--main-step&viewMode=story&globals=scale:${scale}`,
    );
    await button(page, 'Undo').focus();
    const { toLine, toIcon } = await button(page, 'Undo').evaluate(tool => {
      const bar = tool.closest('[data-slot=action-bar]')!;
      const cursor = tool
        .querySelector('[data-slot=cursor]')!
        .getBoundingClientRect();
      // The line's inner edge is where the ring inside it starts
      const inner = bar
        .querySelectorAll('[data-slot=frame-ring]')[1]!
        .getBoundingClientRect();
      const icon = tool.querySelector('svg')!.getBoundingClientRect();
      return {
        toLine: cursor.left - inner.left,
        toIcon: icon.left - cursor.right,
      };
    });
    expect(toIcon).toBeGreaterThan(0);
    expect(toLine).toBeGreaterThanOrEqual(toIcon - 0.5);
  });

test('held upright its frame adds one pixel to its tools, for a game that takes its padding away', async ({
  page,
}) => {
  await page.setViewportSize({ width: 423, height: 667 });
  await page.goto(
    `/iframe.html?id=components-actionbar--tools-alone&viewMode=story&globals=scale:${375 / 320};layout:tall`,
  );
  await button(page, 'More').waitFor();
  const { added, pixel } = await page
    .locator('[data-slot=action-bar]')
    .evaluate(bar => {
      (bar as HTMLElement).style.paddingBlock = '0';
      const tool = bar.querySelector('button')!.getBoundingClientRect();
      const line = bar.querySelector('[data-slot=frame-ring]')!;
      return {
        added: bar.getBoundingClientRect().height - tool.height,
        pixel:
          bar
            .querySelectorAll('[data-slot=frame-ring]')[1]!
            .getBoundingClientRect().top - line.getBoundingClientRect().top,
      };
    });
  expect(pixel).toBeGreaterThan(0);
  expect(Math.abs(added - pixel)).toBeLessThan(0.5);
});

for (const [name, globals, viewport] of [
  ['a wide stage', 'scale:3', { width: 1008, height: 700 }],
  ['a phone', `scale:${375 / 320};layout:tall`, { width: 423, height: 667 }],
] as const)
  test(`its fill lies over the frame's rings, and leaves them to be seen, on ${name}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(
      `/iframe.html?id=components-actionbar--tools-alone&viewMode=story&globals=${globals}`,
    );
    await button(page, 'More').waitFor();
    const layers = await page
      .locator('[data-slot=action-bar]')
      .evaluate(bar => {
        const box = bar.getBoundingClientRect();
        const rings = [...bar.querySelectorAll('[data-slot=frame-ring]')];
        const pixel =
          rings[1]!.getBoundingClientRect().top -
          rings[0]!.getBoundingClientRect().top;
        // Down from the top edge, half a pixel into each layer
        return [0.5, 1.5, 2.5].map(at => {
          const seen = document
            .elementsFromPoint(box.left + box.width / 2, box.top + at * pixel)
            .find(one => one.matches('[data-slot^=frame-]'))!;
          return seen.matches('[data-slot=frame-ground]')
            ? 'fill'
            : rings.indexOf(seen);
        });
      });
    expect(layers).toEqual([0, 1, 'fill']);
  });
