import type { Page } from '@playwright/test';
import { type Action, act, emptyBoard } from '@sebald/postmortem/lib/play';
import {
  keepBoard,
  listed,
  resolveIncident,
  skipOnboarding,
  startIncident,
} from '@sebald/postmortem/lib/progress';
import type { Save } from '@sebald/postmortem/lib/save';

import { INCIDENT_FILES } from '../../../packages/postmortem/src/incidents/index';
import { INCIDENTS } from '../../../packages/postmortem/src/ui/incidents';
import {
  choose,
  expect,
  goBack,
  nameCulprit,
  open,
  openWith,
  press,
  saveWith,
  screen,
  test,
} from './game';

const firstResolved = (save: Save) =>
  resolveIncident(startIncident(save, 'INC-001'), 'INC-001')?.save ?? save;

const dayOneResolved = (save: Save) =>
  resolveIncident(startIncident(save, 'INC-000'), 'INC-000')?.save ?? save;

const everyBoardInProgress = (save: Save) =>
  INCIDENTS.reduce<Save>((all, { id }) => startIncident(all, id), save);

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
      // Day One only teaches: it is not counted
      list.getByText(`0 of ${INCIDENT_FILES.length - 1} resolved.`),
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

  test('names every board in progress, also of one resolved before', async ({
    page,
  }) => {
    await openWith(
      page,
      saveWith(
        dayOneResolved,
        firstResolved,
        save => startIncident(save, 'INC-001'),
        save => startIncident(save, 'INC-003'),
      ),
    );
    await choose(page, 'Incidents');
    const list = screen(page, 'Incidents');
    await expect(
      list.getByRole('button', { name: / In progress/ }),
    ).toHaveCount(2);
    await expect(
      list.getByRole('button', { name: /^INC-001 .* Resolved In progress/ }),
    ).toBeVisible();
    await expect(
      list.getByRole('button', { name: /^INC-003 .* In progress/ }),
    ).toBeVisible();
    await expect(
      list.getByRole('button', { name: /^INC-002 .* Next/ }),
    ).toBeVisible();
  });

  test('says why a tab has no incident', async ({ page }) => {
    await openWith(page, saveWith());
    await choose(page, 'Incidents');
    await showTab(page, 'Resolved');
    const list = screen(page, 'Incidents');
    await expect(list.getByText('No incident is resolved yet.')).toBeVisible();
    await showTab(page, 'Open');
    await expect(list.getByRole('button', { name: /^INC-000/ })).toBeVisible();
  });

  test('says beside each resolved title that it is, in one piece', async ({
    page,
  }, { project }) => {
    const solved = INCIDENTS.map(({ id }) => id);
    await openWith(
      page,
      saveWith(
        ...solved.map(
          id => (save: Save) =>
            resolveIncident(startIncident(save, id), id)?.save ?? save,
        ),
        everyBoardInProgress,
      ),
    );
    const phone = project.name === 'phone';
    if (phone) await page.setViewportSize({ width: 320, height: 640 });
    await choose(page, 'Incidents');
    const list = screen(page, 'Incidents');
    // Heard the same everywhere, whatever is seen
    await expect(
      list.getByRole('button', {
        name: /^INC-\d{3} .* Resolved In progress/,
      }),
    ).toHaveCount(INCIDENTS.length);
    const faults = await list
      .getByRole('button', { name: /^INC-/ })
      .evaluateAll(
        (rows, word) =>
          rows.flatMap(row => {
            const boxes = (text: Node) => {
              const range = document.createRange();
              range.selectNodeContents(text);
              return [...range.getClientRects()];
            };
            const texts = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
            let title: DOMRect[] = [];
            let said: DOMRect[] = [];
            for (let text = texts.nextNode(); text; text = texts.nextNode()) {
              if (text.textContent!.startsWith('INC-')) title = boxes(text);
              if (text.textContent === word && !said.length) said = boxes(text);
            }
            const name = row.textContent;
            if (said.length !== 1 || !title.length)
              return [`${name}: ${said.length} pieces`];
            const [sign] = said as [DOMRect];
            if (
              title.some(
                line =>
                  line.right > sign.left &&
                  line.left < sign.right &&
                  line.bottom > sign.top &&
                  line.top < sign.bottom,
              )
            )
              return [`${name}: over the title`];
            if (word !== 'Done') return [];
            // Upright it stands in one column, under the heading's count
            const count = row
              .closest('[data-slot=picker-group]')!
              .querySelector('h3 > span')
              ?.getBoundingClientRect();
            const [first] = title as [DOMRect];
            if (count && Math.abs(count.right - sign.right) > 1)
              return [`${name}: not under the count`];
            return Math.abs(first.bottom - sign.bottom) > 6
              ? [`${name}: not on the first line`]
              : [];
          }),
        phone ? 'Done' : 'Resolved',
      );
    expect(faults).toEqual([]);
  });

  test('heads each severity with how many of it are resolved', async ({
    page,
  }) => {
    await openWith(page, saveWith(dayOneResolved, firstResolved));
    await choose(page, 'Incidents');
    const list = screen(page, 'Incidents');
    const of = (level: string) =>
      INCIDENTS.filter(({ severity }) => severity === level).length;
    const headings = list.getByRole('heading', { name: /^(SEV|Onboarding)/ });
    await expect(headings).toHaveText([
      'Onboarding',
      `SEV-41 of ${of('SEV-4')} resolved`,
      `SEV-30 of ${of('SEV-3')} resolved`,
      `SEV-20 of ${of('SEV-2')} resolved`,
      `SEV-10 of ${of('SEV-1')} resolved`,
    ]);
    // The count stays the severity's own, whichever of it the tab shows
    await showTab(page, 'Resolved');
    await expect(headings).toHaveText([
      'Onboarding',
      `SEV-41 of ${of('SEV-4')} resolved`,
    ]);
  });

  test('goes to the first and the last incident by Home and End', async ({
    page,
  }, { project }) => {
    test.skip(project.name === 'phone', 'a phone has no keys');
    await openWith(page, saveWith(dayOneResolved, firstResolved));
    await choose(page, 'Incidents');
    const list = screen(page, 'Incidents');
    const rows = list.getByRole('button', { name: /^INC-/ });
    await page.keyboard.press('End');
    await expect(rows.last()).toHaveAttribute('aria-current', 'true');
    await expect(rows.last()).toBeFocused();
    await expect(rows.last()).toBeInViewport({ ratio: 0.95 });
    await page.keyboard.press('ArrowUp');
    await expect(rows.nth(-2)).toHaveAttribute('aria-current', 'true');
    await page.keyboard.press('Home');
    await expect(rows.first()).toHaveAttribute('aria-current', 'true');
    await expect(
      list.getByRole('heading', { name: 'Onboarding' }),
    ).toBeInViewport({ ratio: 0.95 });
  });

  test('keeps the row of the cursor clear of the heading over it', async ({
    page,
  }, { project }) => {
    test.skip(project.name === 'phone', 'a phone has no keys');
    await openWith(page, saveWith(dayOneResolved, firstResolved));
    await choose(page, 'Incidents');
    const list = screen(page, 'Incidents');
    const rows = list.getByRole('button', { name: /^INC-/ });
    await page.keyboard.press('End');
    for (let at = (await rows.count()) - 2; at >= 0; at -= 1) {
      await page.keyboard.press('ArrowUp');
      await expect(rows.nth(at)).toHaveAttribute('aria-current', 'true');
      // What lies on top at the row's upper edge is the row, not a heading
      await expect
        .poll(() =>
          rows.nth(at).evaluate(row => {
            const { left, top } = row.getBoundingClientRect();
            return row.contains(document.elementFromPoint(left + 20, top + 2));
          }),
        )
        .toBe(true);
    }
  });

  test('opens an incident on its briefing and goes back', async ({ page }) => {
    await openWith(page, saveWith());
    await choose(page, 'Incidents');
    await choose(page, /^INC-000 Day One/);
    await expect(screen(page, 'Briefing')).toBeVisible();
    await choose(page, 'Back to incidents');
    await expect(screen(page, 'Incidents')).toBeVisible();
    await goBack(page);
    await expect(screen(page, 'Title')).toBeVisible();
  });

  test.describe('coming back from an incident', () => {
    const all = listed(INCIDENTS).map(({ id }) => id);
    const last = INCIDENTS.find(({ id }) => id === all.at(-2))!;
    const after = INCIDENTS.find(({ id }) => id === all.at(-1))!;
    const line = (page: Page, { id }: { id: string }) =>
      screen(page, 'Incidents').getByRole('button', {
        name: new RegExp(`^${id}`),
      });
    const tab = (page: Page, name: string) =>
      screen(page, 'Incidents').getByRole('tab', { name });
    // Chrome scrolls a list to whole pixels: at its very end up to one pixel of
    // the last row's padding stays under the edge, of a row 44 high
    const WHOLE = { ratio: 0.97 };

    test('stands on its row and the tab it was opened from', async ({
      page,
    }) => {
      await openWith(page, saveWith(dayOneResolved, firstResolved));
      await choose(page, 'Incidents');
      await showTab(page, 'Open');
      await choose(page, new RegExp(`^${last.id}`));
      await choose(page, 'Back to incidents');
      await expect(tab(page, 'Open')).toHaveAttribute('aria-selected', 'true');
      await expect(line(page, last)).toHaveAttribute('aria-current', 'true');
      await expect(line(page, last)).toBeInViewport(WHOLE);
    });

    /** Everyone placed: only the culprit is left to name */
    const allPlaced = (save: Save) =>
      keepBoard(
        startIncident(save, last.id),
        last.id,
        [...last.solution]
          .map(([member, position]): Action => ({
            kind: 'place',
            member,
            position,
          }))
          .reduce(act, emptyBoard()),
      );

    for (const { from, row } of [
      { from: 'All', row: last },
      // It is no longer among the open ones: the one after it is in its place
      { from: 'Open', row: after },
    ])
      test(`stands there after it is solved too, from ${from}`, async ({
        page,
      }) => {
        await openWith(
          page,
          saveWith(dayOneResolved, firstResolved, allPlaced),
        );
        await choose(page, 'Incidents');
        await showTab(page, from);
        await choose(page, new RegExp(`^${last.id}`));
        await choose(page, 'Continue');
        const { name } = last.cast.find(({ id }) => id === last.culprit)!;
        await nameCulprit(page, name);
        await expect(screen(page, 'Result')).toBeVisible();
        await press(
          page,
          screen(page, 'Result').getByRole('button', {
            name: 'Back to incidents',
          }),
        );
        await expect(tab(page, from)).toHaveAttribute('aria-selected', 'true');
        await expect(line(page, row)).toHaveAttribute('aria-current', 'true');
        await expect(line(page, row)).toBeInViewport(WHOLE);
      });

    test('starts at the next one again from the title', async ({ page }) => {
      await openWith(page, saveWith(dayOneResolved, firstResolved));
      await choose(page, 'Incidents');
      await showTab(page, 'Open');
      await choose(page, new RegExp(`^${last.id}`));
      await choose(page, 'Back to incidents');
      await goBack(page);
      await choose(page, 'Incidents');
      await expect(tab(page, 'All')).toHaveAttribute('aria-selected', 'true');
      await expect(
        screen(page, 'Incidents').getByRole('button', { name: / Next/ }),
      ).toHaveAttribute('aria-current', 'true');
    });
  });

  test('marks the next one at the severity solved last, past easier ones', async ({
    page,
  }) => {
    const [solved, next] = listed(INCIDENTS).filter(
      ({ severity }) => severity === 'SEV-3',
    );
    await openWith(
      page,
      saveWith(
        dayOneResolved,
        firstResolved,
        save =>
          resolveIncident(startIncident(save, solved!.id), solved!.id)?.save ??
          save,
      ),
    );
    await choose(page, 'Incidents');
    const marked = screen(page, 'Incidents').getByRole('button', {
      name: / Next/,
    });
    await expect(marked).toHaveCount(1);
    await expect(marked).toHaveAccessibleName(new RegExp(`^${next!.id}`));
    await expect(marked).toHaveAttribute('aria-current', 'true');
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
      screen(page, 'Incidents')
        .getByRole('button', { name: 'Back to main menu' })
        .last(),
    ).toBeInViewport({ ratio: 1 });
    await page.setViewportSize({ width: 1920, height: 1080 });
    await expect.poll(height).toBe(usual);
  });

  test('fills a desktop window', async ({ page }, { project }) => {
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
  });

  test('brings each incident into view with its whole description', async ({
    page,
  }, { project }) => {
    await openWith(
      page,
      saveWith(dayOneResolved, firstResolved, everyBoardInProgress),
    );
    await choose(page, 'Incidents');
    const list = screen(page, 'Incidents');
    const lines = list.getByRole('button', { name: /^INC-/ });
    const count = INCIDENT_FILES.length;
    await expect(lines).toHaveCount(count);
    const back = list.getByRole('button', { name: 'Back to main menu' }).last();
    const floor =
      project.name === 'phone'
        ? (await back.boundingBox())!.y
        : page.viewportSize()!.height;
    // From the next up, the third, up to the first and then down
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowUp');
    for (let at = 0; at < count; at++) {
      const line = lines.nth(at);
      await expect(line).toBeFocused();
      await expect(line).toBeInViewport({ ratio: 0.95 });
      const [id] = (await line.textContent())!.match(/INC-\d{3}/)!;
      const { intro } = INCIDENTS.find(incident => incident.id === id)!;
      const note = list.getByText(`Board in progress. ${intro}`).last();
      const box = (await note.boundingBox())!;
      expect(box.y + box.height, id).toBeLessThan(floor);
      await page.keyboard.press('ArrowDown');
    }
  });

  test('opens on the next incident, with those before it above, and Back in sight', async ({
    page,
  }, { project }) => {
    if (project.name !== 'phone')
      await page.setViewportSize({ width: 1024, height: 600 });
    const upTo = 10;
    await openWith(
      page,
      saveWith(save =>
        listed(INCIDENTS)
          .slice(0, upTo)
          .reduce<Save>(
            (all, { id }) =>
              resolveIncident(startIncident(all, id), id)?.save ?? all,
            save,
          ),
      ),
    );
    await choose(page, 'Incidents');
    const list = screen(page, 'Incidents');
    const lines = list.getByRole('button', { name: /^INC-/ });
    await expect(lines.nth(upTo)).toHaveAccessibleName(/Next/);
    await expect(lines.nth(upTo)).toBeInViewport({ ratio: 0.99 });
    await expect(lines.nth(upTo - 1)).toBeInViewport({ ratio: 0.99 });
    await expect(lines.first()).not.toBeInViewport();
    const back = list.getByRole('listitem').getByRole('button', {
      name: 'Back to main menu',
    });
    if (project.name === 'phone') await expect(back).toHaveCount(0);
    else await expect(back).toBeInViewport({ ratio: 0.99 });
  });

  test('goes back by the keys alone, on a phone from the bar', async ({
    page,
  }, { project }) => {
    await openWith(page, saveWith(dayOneResolved));
    await choose(page, 'Incidents');
    const list = screen(page, 'Incidents');
    await expect(list).toBeVisible();
    const back = list.getByRole('button', { name: 'Back to main menu' }).last();
    if (project.name === 'phone')
      await expect(
        list.getByRole('button', { name: 'Back to main menu' }),
      ).toHaveCount(1);
    await expect(async () => {
      await page.keyboard.press('Tab');
      await expect(back).toBeFocused({ timeout: 50 });
      // One Tab per incident: the usual pauses between tries add up
    }).toPass({ intervals: [0] });
    await page.keyboard.press('Enter');
    await expect(screen(page, 'Title')).toBeVisible();
    await choose(page, 'Incidents');
    await expect(list).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(screen(page, 'Title')).toBeVisible();
  });

  test('Enter opens the incident, not the sound just clicked', async ({
    page,
  }, { project }) => {
    test.skip(project.name === 'phone', 'a phone has no mouse');
    await openWith(page, saveWith());
    await choose(page, 'Incidents');
    const sound = screen(page, 'Incidents').getByRole('button', {
      name: 'Sound (M)',
    });
    await sound.click();
    const pressed = await sound.getAttribute('aria-pressed');
    await page.keyboard.press('Enter');
    await expect(screen(page, 'Briefing')).toBeVisible();
    await expect(
      screen(page, 'Briefing').getByRole('button', { name: 'Sound (M)' }),
    ).toHaveAttribute('aria-pressed', pressed!);
  });

  test('the mouse wheel moves the list, never the page', async ({ page }, {
    project,
  }) => {
    test.skip(project.name === 'phone', 'a finger drags it there');
    await page.setViewportSize({ width: 1024, height: 600 });
    await openWith(page, saveWith(dayOneResolved, firstResolved));
    await choose(page, 'Incidents');
    const lines = screen(page, 'Incidents').getByRole('button', {
      name: /^INC-/,
    });
    await lines.nth(3).hover();
    const scrolled = await page.evaluate(() => window.scrollY);
    for (let turn = 0; turn < 8; turn++) await page.mouse.wheel(0, 400);
    await expect(lines.last()).toBeInViewport({ ratio: 0.99 });
    for (let turn = 0; turn < 8; turn++) await page.mouse.wheel(0, 400);
    await page.waitForTimeout(500);
    expect(await page.evaluate(() => window.scrollY)).toBe(scrolled);
    for (let turn = 0; turn < 12; turn++) await page.mouse.wheel(0, -400);
    await expect(lines.first()).toBeInViewport({ ratio: 0.99 });
    await page.waitForTimeout(500);
    expect(await page.evaluate(() => window.scrollY)).toBe(scrolled);
  });
});
