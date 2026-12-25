import type { Page } from '@playwright/test';
import { type Incident, parseIncident } from '@sebald/postmortem/lib/incident';
import { skipOnboarding, startIncident } from '@sebald/postmortem/lib/progress';

import inc004 from '../../../packages/postmortem/src/incidents/inc-004.json' with { type: 'json' };
import {
  castMember,
  crossTool,
  cell,
  choose,
  expect,
  moreMenu,
  openWith,
  press,
  saveWith,
  screen,
  storedSave,
  test,
} from './game';

const parsed = parseIncident(inc004);
if (!parsed.ok) throw new Error(parsed.errors.join('\n'));
const incident: Incident = parsed.incident;

/** Two people in one statement, and one of them in others too */
const pair = incident.clues.findIndex(
  ({ type }) => type === 'relativePosition',
);
const statement = incident.clues[pair]!;
const other = 'other' in statement ? statement.other : statement.subject;
const [one, two] = [statement.subject, other].map(id =>
  incident.cast.find(member => member.id === id)!,
) as [Incident['cast'][number], Incident['cast'][number]];
const aboutTwo = incident.clues.flatMap((clue, index) =>
  clue.subject === two.id && !('other' in clue) ? [index] : [],
);

const onBoard = async (page: Page) => {
  await openWith(
    page,
    saveWith(skipOnboarding, save => startIncident(save, 'INC-004', true)),
  );
  await choose(page, 'Continue');
  await expect(screen(page, 'Board')).toBeVisible();
};

const at = (page: Page, { id }: typeof one) =>
  cell(page, incident, incident.solution.get(id)!);

const place = async (page: Page, member: typeof one) => {
  await press(page, castMember(page, member.name));
  await press(page, at(page, member));
  await expect(at(page, member)).toHaveAccessibleName(
    new RegExp(`, ${member.name}(,|$)`),
  );
};

const ticked = (page: Page) =>
  expect.poll(async () =>
    (await storedSave(page)).incidents[
      'INC-004'
    ]?.current?.board.ticked.toSorted(),
  );

const heard = (page: Page, text: RegExp) =>
  expect(
    page.locator('[aria-live]').filter({ hasText: text }).first(),
  ).toBeAttached();

const undo = (page: Page) =>
  press(
    page,
    screen(page, 'Board')
      .getByRole('group', { name: 'Actions' })
      .getByRole('button', { name: /Undo$/ }),
  );

test.describe('statements tick themselves off', () => {
  test('once everyone in them has a place, and open again without them', async ({
    page,
  }) => {
    await onBoard(page);
    await place(page, two);
    await ticked(page).toEqual(aboutTwo);
    await heard(page, new RegExp(` ${aboutTwo.length} statements ticked\\.`));

    await place(page, one);
    await ticked(page).toContain(pair);
    await undo(page);
    await ticked(page).toEqual(aboutTwo);

    await press(page, castMember(page, two.name));
    await press(page, at(page, two));
    await heard(page, new RegExp(`${two.name} is not placed\\.`));
    await ticked(page).toEqual([]);
  });

  test('not with the option off, which is on from the start', async ({
    page,
  }) => {
    await onBoard(page);
    await press(
      page,
      screen(page, 'Board')
        .getByRole('group', { name: 'Actions' })
        .getByRole('button', { name: /^More/ }),
    );
    await press(
      page,
      moreMenu(page).getByRole('menuitem', { name: 'Options' }),
    );
    const option = page
      .getByRole('dialog', { name: 'Options' })
      .getByRole('button', { name: /^Tick off statements/ });
    await expect(option).toContainText('On');
    await choose(page, /^Tick off statements/);
    await expect(option).toContainText('Off');
    await choose(page, 'Close');
    await expect(option).toBeHidden();
    await place(page, two);
    await heard(page, new RegExp(`${two.name}\\. `));
    await ticked(page).toEqual([]);
  });

  test('its options keep their title on a low phone, and scroll to the last line', async ({
    page,
  }, { project }) => {
    test.skip(project.name !== 'phone', 'a low phone');
    await page.setViewportSize({ width: 320, height: 568 });
    await openWith(page, saveWith(skipOnboarding));
    await choose(page, /^Options/);
    const options = page.getByRole('dialog', { name: 'Options' });
    await expect(options.getByText('Options', { exact: true })).toBeInViewport({
      ratio: 1,
    });
    const close = options.getByRole('button', { name: 'Close' });
    await close.scrollIntoViewIfNeeded();
    await expect(close).toBeInViewport({ ratio: 1 });
    await expect(options.getByText('Options', { exact: true })).toBeInViewport({
      ratio: 1,
    });
  });

  // A long press comes from a timer, and React may draw only after the next press
  test('two presses before the board is drawn again are both in the save', async ({
    page,
  }) => {
    await onBoard(page);
    await press(page, crossTool(page));
    const [first, second] = [
      await at(page, one).elementHandle(),
      await at(page, two).elementHandle(),
    ];
    await page.evaluate(
      cells => cells.forEach(cell => (cell as HTMLElement).click()),
      [first, second],
    );
    for (const member of [one, two])
      await expect(at(page, member)).toHaveAccessibleName(/, X\b/);
    await expect
      .poll(
        async () =>
          (await storedSave(page)).incidents['INC-004']?.current?.board.crossed
            .length,
      )
      .toBe(2);
    await undo(page);
    await expect(at(page, one)).toHaveAccessibleName(/, X\b/);
    await expect(at(page, two)).not.toHaveAccessibleName(/, X\b/);
  });
});
