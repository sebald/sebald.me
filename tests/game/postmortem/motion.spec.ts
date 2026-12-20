import type { Locator } from '@playwright/test';
import type { Position } from '@sebald/postmortem/lib/board';
import { act, emptyBoard } from '@sebald/postmortem/lib/play';
import { keepBoard, startIncident } from '@sebald/postmortem/lib/progress';
import type { Save } from '@sebald/postmortem/lib/save';

import {
  castMember,
  cell,
  choose,
  dayOne,
  expect,
  openWith,
  press,
  saveWith,
  screen,
  test,
} from './game';

const incident = dayOne();
const it_ = incident.cast.find(member => member.id === 'it')!;

const SOFA: Position = [4, 1];
const IT_CHAIR: Position = [2, 3];

const placed = (save: Save) =>
  keepBoard(
    startIncident(save, 'INC-000'),
    'INC-000',
    act(emptyBoard(), { kind: 'place', member: it_.id, position: IT_CHAIR }),
  );

const onBoard = async (page: Parameters<typeof choose>[0], save: Save) => {
  await openWith(page, save);
  await choose(page, 'Continue');
  await expect(screen(page, 'Board')).toBeVisible();
};

/** What moves in `target`: looping, like a breath, or once, like a landing */
const motion = (target: Locator) =>
  target.evaluate(element =>
    element
      .getAnimations({ subtree: true })
      .map(animation =>
        animation.effect?.getTiming().iterations === Infinity ? 'loop' : 'once',
      ),
  );

test.describe('motion on the board', () => {
  test('placed figures breathe, and only a figure just placed drops in', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await onBoard(page, saveWith(placed));
    expect(await motion(cell(page, incident, IT_CHAIR))).toEqual(['loop']);
    await press(page, castMember(page, 'Jo'));
    await press(page, cell(page, incident, SOFA));
    await expect(cell(page, incident, SOFA)).toHaveAccessibleName(/, Jo$/);
    expect(await motion(cell(page, incident, SOFA))).toContain('once');
    expect(await motion(cell(page, incident, IT_CHAIR))).toEqual(['loop']);
  });

  test('with reduced motion nothing on the board moves', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await onBoard(page, saveWith(placed));
    await press(page, castMember(page, 'Jo'));
    await press(page, cell(page, incident, SOFA));
    await expect(cell(page, incident, SOFA)).toHaveAccessibleName(/, Jo$/);
    expect(await motion(screen(page, 'Board'))).toEqual([]);
  });
});
