import type { Page } from '@playwright/test';
import {
  resolveIncident,
  skipOnboarding,
  startIncident,
} from '@sebald/postmortem/lib/progress';
import type { Save } from '@sebald/postmortem/lib/save';

import { INCIDENT_FILES } from '../../../packages/postmortem/src/incidents/index';
import { choose, expect, open, openWith, saveWith, screen, test } from './game';

const dayOneResolved = (save: Save) =>
  resolveIncident(startIncident(save, 'INC-000'), 'INC-000')?.save ?? save;

/** A tab of the list, picked like a line: tapped, or clicked until it is the one shown */
const showTab = async (page: Page, name: string) => {
  const tab = screen(page, 'Incidents').getByRole('tab', { name });
  await expect(async () => {
    await tab.click();
    await expect(tab).toHaveAttribute('aria-selected', 'true', {
      timeout: 500,
    });
  }).toPass();
};

test.describe('the incident list', () => {
  test('lists Day One as next up on a first visit', async ({ page }) => {
    await openWith(page, saveWith());
    await choose(page, 'Incidents');
    const list = screen(page, 'Incidents');
    await expect(list).toBeVisible();
    await expect(
      list.getByRole('button', { name: /^INC-000 Day One Next/ }),
    ).toBeVisible();
    await expect(
      list.getByText(`0 of ${INCIDENT_FILES.length} resolved.`),
    ).toBeVisible();
  });

  test('marks a resolved incident and filters by it', async ({ page }) => {
    await openWith(page, saveWith(dayOneResolved));
    await choose(page, 'Incidents');
    const list = screen(page, 'Incidents');
    await expect(
      list.getByRole('button', { name: /^INC-000 Day One Resolved/ }),
    ).toBeVisible();

    await showTab(page, 'Open');
    await expect(list.getByRole('button', { name: /^INC-000/ })).toBeHidden();
    await showTab(page, 'Resolved');
    await expect(list.getByRole('button', { name: /^INC-000/ })).toBeVisible();
  });

  test('keeps the word Resolved in one piece beside a long title', async ({
    page,
  }) => {
    const resolved = (save: Save) =>
      resolveIncident(startIncident(save, 'INC-001'), 'INC-001')?.save ?? save;
    await openWith(page, saveWith(dayOneResolved, resolved));
    await choose(page, 'Incidents');
    const word = screen(page, 'Incidents')
      .getByRole('button', { name: /^INC-001/ })
      .getByText('Resolved');
    const lines = await word.evaluate(element => {
      const text = [...element.childNodes].at(-1)!;
      const range = document.createRange();
      range.selectNodeContents(text);
      return range.getClientRects().length;
    });
    expect(lines).toBe(1);
  });

  test('opens an incident on its briefing and goes back', async ({ page }) => {
    await openWith(page, saveWith());
    await choose(page, 'Incidents');
    await choose(page, /^INC-000 Day One/);
    await expect(screen(page, 'Briefing')).toBeVisible();
    await choose(page, 'Back');
    await expect(screen(page, 'Incidents')).toBeVisible();
    await choose(page, 'Back');
    await expect(screen(page, 'Title')).toBeVisible();
  });

  test('grows with a very large window', async ({ page }, { project }) => {
    test.skip(project.name === 'phone', 'a phone is never that large');
    await page.setViewportSize({ width: 1920, height: 1080 });
    await open(page);
    await choose(page, 'Incidents');
    const line = screen(page, 'Incidents').getByRole('button', {
      name: /^INC-000/,
    });
    const height = async () => (await line.boundingBox())!.height;
    const usual = await height();
    await page.setViewportSize({ width: 2560, height: 1440 });
    await expect.poll(height).toBeGreaterThan(usual * 1.2);
    await expect(
      screen(page, 'Incidents').getByRole('button', { name: 'Back' }).last(),
    ).toBeInViewport({ ratio: 1 });
    await page.setViewportSize({ width: 1920, height: 1080 });
    await expect.poll(height).toBe(usual);
  });

  test('fills a desktop window, with the whole queue in sight', async ({
    page,
  }, { project }) => {
    test.skip(project.name === 'phone', 'a phone is filled by the tall stage');
    await openWith(page, saveWith(skipOnboarding));
    await choose(page, 'Incidents');
    const list = screen(page, 'Incidents');
    const window = page.viewportSize()!;
    // At most one device pixel short: the stage is whole stage pixels
    await expect
      .poll(async () => {
        const box = (await list.boundingBox())!;
        return [
          Math.abs(box.y) < 4,
          window.width - box.width < 4,
          window.height - box.height < 4,
        ];
      })
      .toEqual([true, true, true]);
    const lines = list.getByRole('button', { name: /^INC-/ });
    await expect(lines).toHaveCount(INCIDENT_FILES.length);
    for (const line of await lines.all())
      await expect(line).toBeInViewport({ ratio: 0.999 });
  });
});
