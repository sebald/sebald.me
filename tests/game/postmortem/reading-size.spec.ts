import type { Locator, Page } from '@playwright/test';
import { skipOnboarding, startIncident } from '@sebald/postmortem/lib/progress';

import {
  choose,
  chooseMore,
  expect,
  openStatements,
  openWith,
  press,
  saveWith,
  screen,
  test,
} from './game';

/** A large window, whose stage is 4 pixels to one: its text alone would be 21 px */
test.use({ viewport: { width: 1920, height: 970 } });

const onBoard = async (page: Page) => {
  await openWith(
    page,
    saveWith(skipOnboarding, save => startIncident(save, 'INC-001')),
  );
  await choose(page, 'Continue');
  await expect(screen(page, 'Board')).toBeVisible();
};

/** The browser's own text size, as a reader sets it */
const setReader = (page: Page, px: number) =>
  page.addInitScript(size => {
    document.addEventListener('DOMContentLoaded', () => {
      document.documentElement.style.fontSize = `${size}px`;
    });
  }, px);

/** The sizes of all letters in it */
const sizes = (part: Locator) =>
  part.evaluate(root => {
    const texts = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const found = new Set<number>();
    while (texts.nextNode()) {
      const parent = texts.currentNode.parentElement!;
      if (texts.currentNode.textContent!.trim() && !parent.closest('.sr-only'))
        found.add(Number.parseFloat(getComputedStyle(parent).fontSize));
    }
    return [...found];
  });

const largest = async (part: Locator) => Math.max(...(await sizes(part)));

const lines = (page: Page) =>
  screen(page, 'Board').getByRole('list', { name: 'Statements' });

test.describe('the wide board', { tag: '@desktop-only' }, () => {
  for (const reader of [16, 20])
    test(`words to read stop at the reader’s size, ${reader} px`, async ({
      page,
    }) => {
      await setReader(page, reader);
      await onBoard(page);
      const board = screen(page, 'Board');
      expect(await largest(lines(page))).toBeCloseTo(reader, 1);
      expect(
        await largest(
          board.locator('[data-slot=face] [data-slot=nameplate]').first(),
        ),
      ).toBeLessThanOrEqual(reader);
      // What is no sentence goes on growing
      expect(
        await largest(board.getByRole('heading', { level: 2 }).first()),
      ).toBeGreaterThan(20);

      await press(page, board.getByRole('button', { name: /^Hint/ }));
      const bubble = board
        .getByRole('region', { name: 'Hint' })
        .locator('[data-slot=speech-bubble]');
      await expect(bubble).toBeVisible();
      expect(await largest(bubble)).toBeLessThanOrEqual(reader);
      expect(Math.min(...(await sizes(bubble)))).toBeGreaterThanOrEqual(13);
      await page.keyboard.press('Escape');

      await openStatements(page);
      const all = page.getByRole('dialog', { name: 'Statements' });
      expect(await largest(all.locator('[data-id="clue-0"]'))).toBeCloseTo(
        reader,
        1,
      );
      await page.keyboard.press('Escape');
      await expect(all).toBeHidden();

      await chooseMore(page, 'How to play');
      const rules = page.getByRole('dialog', { name: 'How to play' });
      for (const name of ['Rules', 'Furniture', 'Doors']) {
        await rules.getByRole('tab', { name }).click();
        const content = rules
          .getByRole('tabpanel', { name })
          .locator('[data-slot=scroll-content]');
        await expect(content).toBeVisible();
        expect(await largest(content)).toBeCloseTo(reader, 1);
        expect(Math.min(...(await sizes(content)))).toBeGreaterThanOrEqual(13);
      }
    });

  for (const [reader, side] of [
    [16, 18],
    [20, 22.5],
  ] as const)
    test(`a statement’s box is ${side} px at a reader’s ${reader}, beside its first line, and as easy to press`, async ({
      page,
    }) => {
      await setReader(page, reader);
      await onBoard(page);
      const line = lines(page).getByRole('listitem').first();
      const drawn = (await line.locator('svg').boundingBox())!;
      expect(drawn.width).toBeCloseTo(side, 1);
      expect(drawn.height).toBeCloseTo(side, 1);

      const first = await line.locator('svg').evaluate(box => {
        const words = document.createRange();
        words.selectNodeContents(box.parentElement!.nextElementSibling!);
        const { top, height } = words.getClientRects()[0]!;
        return top + height / 2;
      });
      expect(Math.abs(drawn.y + drawn.height / 2 - first)).toBeLessThan(1.5);

      // Ten stage pixels, and what lies there is the button's, a name included
      const tick = line.locator('button[aria-pressed]');
      const area = (await tick.boundingBox())!;
      expect(area.width).toBeCloseTo(40, 0);
      await page.mouse.click(area.x + area.width - 1, area.y + area.height / 2);
      await expect(tick).toHaveAttribute('aria-pressed', 'true');
      await expect(tick).toBeFocused();
    });
});
