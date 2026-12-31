import {
  choose,
  eventsOf,
  expect,
  open,
  recordEvents,
  screen,
  settle,
  test,
  toMenu,
} from './game';
import { handsOf } from './hands';

test.describe('picking a character', () => {
  test('a press on a face only chooses, the call under the figure starts', async ({
    page,
    isMobile,
  }) => {
    const hands = handsOf(page, isMobile);
    await open(page);
    await hands.begin();
    await hands.pick('Start');
    await expect(screen(page)).toHaveAccessibleName('Pushback, pick a role');
    const press = (name: string) => {
      const target = screen(page).getByRole('button', { name, exact: true });
      return isMobile ? target.tap() : target.click();
    };
    for (const name of ['PM, Jo', 'PM, Piet', 'PM, Piet']) {
      await press(name);
      await settle(page);
      await expect(screen(page)).toHaveAccessibleName('Pushback, pick a role');
    }
    await press(
      isMobile
        ? 'Tap to start as Piet, PM'
        : 'Press Enter to start as Piet, PM',
    );
    await expect(screen(page)).toHaveAccessibleName('Pushback, roster');
  });

  for (const key of ['Enter', 'Space'])
    for (const focused of ['PM, Jo', /to start as Jo, PM$/])
      test(
        `${key} with the focus on ${focused} starts the run once`,
        { tag: '@desktop-only' },
        async ({ page }) => {
          await recordEvents(page);
          await toMenu(page);
          await choose(page, 'Start');
          await screen(page)
            .getByRole('button', { name: focused })
            .focus({ timeout: 5000 });
          await page.keyboard.press(key);
          await settle(page, 500);
          await expect(screen(page)).toHaveAccessibleName('Pushback, roster');
          const events = await eventsOf(page);
          expect(
            events.filter(({ type }) => type === 'run:start'),
          ).toHaveLength(1);
        },
      );
});
