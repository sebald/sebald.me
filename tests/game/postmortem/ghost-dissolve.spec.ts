import type { Locator, Page } from '@playwright/test';
import { emptyBoard } from '@sebald/postmortem/lib/play';
import {
  advanceBeats,
  keepBoard,
  skipOnboarding,
  startIncident,
} from '@sebald/postmortem/lib/progress';

import {
  atRest,
  castMember,
  choose,
  expect,
  openWith,
  press,
  saveWith,
  screen,
  test,
  touching,
} from './game';

const leaving = (page: Page) => page.locator('[data-slot=ghost-leaving]');
const figure = (page: Page) => page.locator('[data-slot=ghost]');

const board = (page: Page) => screen(page, 'Board');
const hint = (page: Page) => board(page).getByRole('region', { name: 'Hint' });
const action = (page: Page, name: RegExp) =>
  board(page)
    .getByRole('group', { name: 'Actions' })
    .getByRole('button', { name });

/** How much of the ghost is drawn, 6 the whole of it (`Level`) */
const level = (page: Page) =>
  figure(page)
    .locator('[data-level]')
    .evaluate(el => Number(el.getAttribute('data-level')));

const onIncident = async (page: Page) => {
  await openWith(
    page,
    saveWith(skipOnboarding, save => startIncident(save, 'INC-001')),
  );
  await choose(page, 'Continue');
  await expect(board(page)).toBeVisible();
  await atRest(page);
};

/** `press` waits for the page to rest, which it never does on a held clock */
const quick = async (page: Page, target: Locator) =>
  (await touching(page)) ? target.tap() : target.click();

/** From here on nothing goes on by itself: the ghost is held where it is */
const holdClock = async (page: Page) => {
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now() + 60_000));
};

const closeHint = (page: Page) =>
  quick(page, hint(page).getByRole('button', { name: /^(Got it|I’ll do)/ }));

test.describe('the ghost dissolves', () => {
  test.describe('with motion', () => {
    test.use({ reducedMotion: 'no-preference' });

    test('as it leaves a hint: its words are gone at once, and the next press counts', async ({
      page,
    }) => {
      await onIncident(page);
      await press(page, action(page, /Hint$/));
      await expect(hint(page)).toBeVisible();
      await expect.poll(() => level(page)).toBe(6);
      const was = (await figure(page).boundingBox())!;
      await holdClock(page);
      await closeHint(page);
      await expect(hint(page)).toHaveCount(0);
      await expect(leaving(page)).toHaveCount(1);
      await expect(leaving(page)).toHaveAttribute('aria-hidden', 'true');
      const is = (await leaving(page).boundingBox())!;
      expect(Math.abs(is.x - was.x)).toBeLessThan(1);
      // The float's two pixels
      expect(Math.abs(is.y - was.y)).toBeLessThan(9);
      const nadia = castMember(page, 'Nadia');
      await quick(page, nadia);
      await expect(nadia).toHaveAttribute('aria-pressed', 'true');
      await expect(leaving(page)).toHaveCount(1);
      await page.clock.runFor(300);
      await expect(leaving(page)).toHaveCount(0);
    });

    test('and is gone at once when it comes again', async ({ page }) => {
      await onIncident(page);
      await press(page, action(page, /Hint$/));
      await expect.poll(() => level(page)).toBe(6);
      await holdClock(page);
      await closeHint(page);
      await expect(leaving(page)).toHaveCount(1);
      await quick(page, action(page, /Hint$/));
      await expect(hint(page)).toBeVisible();
      await expect(leaving(page)).toHaveCount(0);
      await expect(figure(page)).toHaveCount(1);
      // Closed while only its face is there, it goes from there
      expect(await level(page)).toBe(1);
      await closeHint(page);
      await expect(leaving(page).locator('[data-level]')).toHaveAttribute(
        'data-level',
        '1',
      );
    });

    test('its words can be answered before it is whole', async ({ page }) => {
      await onIncident(page);
      await holdClock(page);
      await quick(page, action(page, /Hint$/));
      await expect(hint(page)).toBeVisible();
      expect(await level(page)).toBe(1);
      await page.clock.runFor(140);
      await expect.poll(() => level(page)).toBe(3);
      await closeHint(page);
      await expect(hint(page)).toHaveCount(0);
      await expect(leaving(page).locator('[data-level]')).toHaveAttribute(
        'data-level',
        '2',
      );
    });

    test('put away, it can be called from its corner before its picture is there', async ({
      page,
    }) => {
      await openWith(
        page,
        saveWith(
          save => startIncident(save, 'INC-000'),
          save => keepBoard(save, 'INC-000', emptyBoard()),
          save => advanceBeats(save, 0),
        ),
      );
      await choose(page, 'Continue');
      const ghost = board(page).getByRole('region', { name: 'Ghost' });
      for (;;) {
        const next = ghost.getByRole('button', { name: /^Next/ });
        await expect(ghost).toBeVisible();
        if (!(await next.isVisible())) break;
        await press(page, next);
      }
      await atRest(page);
      await holdClock(page);
      await quick(page, ghost.getByRole('button', { name: /^Close/ }));
      const small = board(page).getByRole('button', {
        name: 'Ghost, say it again',
      });
      await expect(small.locator('[data-level]')).toHaveAttribute(
        'data-level',
        '0',
      );
      await quick(page, small);
      await expect(ghost).toBeVisible();
      await expect(leaving(page)).toHaveCount(0);
    });
  });

  test('is simply there and simply gone with reduced motion', async ({
    page,
  }) => {
    await onIncident(page);
    await page.evaluate(() => {
      const seen: string[] = [];
      Object.assign(window, { __levels: seen });
      new MutationObserver(() => {
        for (const el of document.querySelectorAll('[data-level]'))
          seen.push(el.getAttribute('data-level')!);
        if (document.querySelector('[data-slot=ghost-leaving]'))
          seen.push('leaving');
      }).observe(document.body, {
        subtree: true,
        childList: true,
        attributes: true,
      });
    });
    await press(page, action(page, /Hint$/));
    await expect(figure(page)).toHaveCount(1);
    await closeHint(page);
    await expect(hint(page)).toHaveCount(0);
    const seen = await page.evaluate(
      () => (window as unknown as { __levels: string[] }).__levels,
    );
    expect([...new Set(seen)]).toEqual(['6']);
    if (!(await touching(page))) await expect(figure(page)).toHaveCount(0);
  });
});
