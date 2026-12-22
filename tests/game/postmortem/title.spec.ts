import { skipOnboarding } from '@sebald/postmortem/lib/progress';

import {
  choose,
  expect,
  open,
  openWith,
  press,
  recordEvents,
  saveWith,
  screen,
  test,
} from './game';

test.describe('the title', () => {
  test('opens on the title and says so', async ({ page }) => {
    const events = await recordEvents(page);
    await open(page);
    await expect.poll(events).toContainEqual({ type: 'screen', name: 'title' });
    await expect.poll(events).toContainEqual({
      type: 'game:open',
      returning: false,
    });
  });

  test('the first press on a menu line picks it', async ({ page }) => {
    await open(page);
    await press(
      page,
      screen(page, 'Title').getByRole('button', { name: 'Incidents' }),
    );
    await expect(screen(page, 'Incidents')).toBeVisible();
  });

  test('offers Start on a first visit, Continue once there is progress', async ({
    page,
  }) => {
    await open(page);
    await expect(
      screen(page, 'Title').getByRole('button', { name: 'Start' }),
    ).toBeVisible();

    await openWith(page, saveWith(skipOnboarding));
    await expect(
      screen(page, 'Title').getByRole('button', { name: 'Continue' }),
    ).toBeVisible();
  });

  test('opens the rules and the options, and closes them again', async ({
    page,
  }) => {
    const events = await recordEvents(page);
    await open(page);

    await choose(page, 'How to play');
    const rules = page.getByRole('dialog', { name: 'How to play' });
    await expect(rules).toContainText('one in each row and each column');
    await choose(page, 'Back');
    await expect(rules).toBeHidden();

    await choose(page, 'Options');
    const options = page.getByRole('dialog', { name: 'Options' });
    await expect(options.getByRole('button', { name: /^Sound/ })).toBeVisible();
    await choose(page, 'Back');
    await expect(options).toBeHidden();

    await expect.poll(events).toContainEqual({ type: 'screen', name: 'how' });
    await expect
      .poll(events)
      .toContainEqual({ type: 'screen', name: 'options' });
  });

  test('the options name keys only where there are some', async ({ page }, {
    project,
  }) => {
    await open(page);
    await choose(page, 'Options');
    const key = screen(page, 'Title').getByText(
      'M mutes everything, anywhere.',
    );
    if (project.name === 'phone') await expect(key).toHaveCount(0);
    else await expect(key).toBeVisible();
    await choose(page, /^Names on the board/);
    await expect(
      screen(page, 'Title').getByText(
        project.name === 'phone'
          ? /^A name under every placed figure\.$/
          : 'A name under every placed figure. L on the board.',
      ),
    ).toBeVisible();
  });

  test('is played by keys alone', async ({ page }, { project }) => {
    test.skip(project.name === 'phone', 'keys on the desktop');
    await open(page);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(screen(page, 'Incidents')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(screen(page, 'Title')).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(screen(page, 'Briefing')).toBeVisible();
  });
});
