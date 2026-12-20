import { PATH, expect, recordEvents, screen, test } from './game';

test.describe('postmortem', () => {
  test('opens on the title and says so', async ({ page }) => {
    const events = await recordEvents(page);
    await page.goto(PATH);
    await expect(screen(page, 'Title')).toBeVisible();
    await expect.poll(events).toContainEqual({ type: 'screen', name: 'title' });
  });
});
