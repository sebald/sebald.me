import type { Page } from '@playwright/test';
import { DRAFT_FILES } from '@sebald/postmortem/drafts';
import { CHEAT_CODE } from '@sebald/postmortem/lib/cheats';
import { goalText } from '@sebald/postmortem/lib/ending';
import type { IncidentFile } from '@sebald/postmortem/lib/incident';
import { type Action, act, emptyBoard } from '@sebald/postmortem/lib/play';
import { keepBoard } from '@sebald/postmortem/lib/progress';
import { DRAFTS_SAVE_KEY, parseSave } from '@sebald/postmortem/lib/save';

import { BUILT } from '../server';
import {
  atRest,
  castMember,
  cell,
  choose,
  dayOne,
  expect,
  goBack,
  nameCulprit,
  openWith,
  press,
  recordEvents,
  saveWith,
  screen,
  storedSave,
  test,
  touching,
  startDayOne,
  reload,
} from './game';

const incident = dayOne();

const started = saveWith(save => startDayOne(save));

const [lastId, lastPosition] = [...incident.solution].at(-1)!;

/** All but the last person: with everyone placed the ghost asks, and a phone has no question to hold */
const nearlySolved = saveWith(save =>
  keepBoard(
    startDayOne(save),
    'INC-000',
    [...incident.solution]
      .slice(0, -1)
      .map(([member, position]): Action => ({
        kind: 'place',
        member,
        position,
      }))
      .reduce(act, emptyBoard()),
  ),
);

const onBoard = async (page: Page, save: typeof started) => {
  await openWith(page, save);
  await choose(page, 'Continue');
  await expect(screen(page, 'Board')).toBeVisible();
};

/**
 * The cheat as a developer reaches it: the code typed on the desktop, the
 * question over the statements held on the phone (Chrome's own touch events, which
 * Playwright's tap cannot hold)
 */
const peek = async (page: Page) => {
  if (!(await touching(page))) return page.keyboard.type(CHEAT_CODE);
  const question = screen(page, 'Board')
    .getByRole('list', { name: 'Statements' })
    .getByText(goalText(incident), { exact: true });
  await question.scrollIntoViewIfNeeded();
  await atRest(page);
  const box = (await question.boundingBox())!;
  const point = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [point],
  });
  await page.waitForTimeout(2500);
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchEnd',
    touchPoints: [],
  });
  // The touch has ended in the page before the next one starts
  await page.evaluate(
    () => new Promise(done => requestAnimationFrame(() => done(null))),
  );
  await cdp.detach();
};

const solutionShown = (page: Page) =>
  screen(page, 'Board').getByRole('gridcell', { name: /, solution: / });

test.describe('the cheat, where the host allows it (the dev server)', () => {
  test.skip(BUILT, 'a production build has no cheats');

  test('shows each person faded where the solution puts them, and hides them again', async ({
    page,
  }) => {
    await onBoard(page, started);
    await expect(solutionShown(page)).toHaveCount(0);
    await peek(page);
    await expect(
      page.locator('[aria-live]').filter({ hasText: 'Solution shown' }),
    ).toHaveCount(1);
    await expect(solutionShown(page)).toHaveCount(incident.solution.size);
    for (const [id, position] of incident.solution) {
      const member = incident.cast.find(m => m.id === id)!;
      await expect(cell(page, incident, position)).toHaveAccessibleName(
        new RegExp(`, solution: ${member.name}$`),
      );
    }
    await expect(screen(page, 'Board').getByRole('dialog')).toHaveCount(0);
    await peek(page);
    await expect(solutionShown(page)).toHaveCount(0);
  });

  test('a board solved with the solution shown is not saved or tracked', async ({
    page,
  }) => {
    const events = await recordEvents(page);
    await onBoard(page, nearlySolved);
    await peek(page);
    await expect(solutionShown(page)).not.toHaveCount(0);
    await press(
      page,
      castMember(page, incident.cast.find(({ id }) => id === lastId)!.name),
    );
    await press(page, cell(page, incident, lastPosition));
    await nameCulprit(page, 'Uwe');
    await expect(screen(page, 'Result')).toBeVisible();
    await expect(screen(page, 'Result')).toContainText(
      'solution shown, not saved',
    );
    await expect(
      screen(page, 'Result').getByRole('button', { name: /^Next/ }),
    ).toHaveCount(0);
    await expect(
      screen(page, 'Result').getByRole('button', { name: 'Incidents' }),
    ).toBeVisible();
    const save = await storedSave(page);
    expect(save.incidents['INC-000']?.best ?? null).toBeNull();
    expect(save.incidents['INC-000']?.current).not.toBeNull();
    const types = (await events()).map(event => event.type);
    expect(types).not.toContain('incident:resolve');
    expect(types).not.toContain('onboarding:finish');
    expect(types.filter(type => type === 'screen').length).toBe(2);
  });
});

const draftId = (DRAFT_FILES as IncidentFile[]).at(-1)?.id ?? '';

test.describe('the drafts, where the host hands them over (the dev server)', () => {
  test.skip(BUILT, 'a production build has no drafts');
  test.skip(DRAFT_FILES.length === 0, 'every incident has shipped');

  test('all of them open from Options, play into a save of their own and send nothing', async ({
    page,
  }) => {
    const events = await recordEvents(page);
    await openWith(page, started);
    const before = await storedSave(page);
    await choose(page, 'Options');
    await choose(page, 'Draft incidents');
    const list = screen(page, 'Incidents');
    await expect(
      list.getByRole('heading', { name: 'Draft incidents' }),
    ).toBeVisible();
    const drafts = list.getByRole('button', { name: /^INC-/ });
    await expect(drafts).toHaveCount(DRAFT_FILES.length);
    for (const draft of await drafts.all())
      await expect(draft).not.toHaveAttribute('aria-disabled', 'true');
    const sent = (await events()).length;

    await choose(page, new RegExp(`^${draftId}`));
    await choose(page, /^Start/);
    await expect(screen(page, 'Board')).toBeVisible();
    expect(await storedSave(page)).toEqual(before);
    const own = await page.evaluate(
      key => localStorage.getItem(key),
      DRAFTS_SAVE_KEY,
    );
    expect(parseSave(own).last).toBe(draftId);

    await reload(page);
    await choose(page, 'Options');
    await choose(page, 'Draft incidents');
    await choose(page, new RegExp(`^${draftId}`));
    await expect(
      screen(page, 'Briefing').getByRole('button', { name: /^Continue/ }),
    ).toBeVisible();
    await choose(page, 'Back to incidents');
    await goBack(page);
    await expect(screen(page, 'Title')).toBeVisible();
    // The list, the briefing and the board of a draft; after the reload the
    // game opens anew, and coming back from the drafts does not open it again
    const after = (await events()).map(({ type }) => type);
    expect(sent).toBe(3);
    expect(after.filter(type => type === 'game:open')).toHaveLength(1);
    expect(after).not.toContain('incident:start');
  });
});

test('without a draft to play, Options does not offer any', async ({
  page,
}) => {
  test.skip(DRAFT_FILES.length > 0, 'there are drafts');
  await openWith(page, started);
  await choose(page, 'Options');
  await expect(
    screen(page, 'Title').getByRole('button', { name: /^Erase save/ }),
  ).toBeVisible();
  await expect(page.getByText('Draft incidents')).toHaveCount(0);
});

test.describe('the cheat in a production build', () => {
  test.skip(!BUILT, 'the dev server has cheats');

  test('has no drafts', async ({ page }) => {
    await openWith(page, started);
    await choose(page, 'Options');
    await expect(
      screen(page, 'Title').getByRole('button', { name: /^Erase save/ }),
    ).toBeVisible();
    await expect(page.getByText('Draft incidents')).toHaveCount(0);
  });

  test('the code does nothing', async ({ page }) => {
    await onBoard(page, started);
    await peek(page);
    await expect(
      page.locator('[aria-live]').filter({ hasText: 'Solution shown' }),
    ).toHaveCount(0);
    await expect(solutionShown(page)).toHaveCount(0);
  });
});
