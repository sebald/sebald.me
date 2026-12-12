import { expect, test } from '@playwright/test';

/**
 * Where a Picker's cursor starts when a group is pinned over its rows (a
 * Search): on the first entry, never on the pinned row, with columns or
 * without. No screenshots, so it runs on any system
 */
const story = (id: string) =>
  `/iframe.html?id=components-picker--${id}&viewMode=story&globals=scale:3;layout:wide`;

const cursor = '[data-slot=picker-item]:has(> button[aria-current=true])';

test('without columns the cursor starts on the first entry, not the Search', async ({
  page,
}) => {
  await page.goto(story('search-over-list'));
  await expect(page.locator(cursor)).toHaveAttribute('data-id', 'bog-rat');
  // Its note says what the foe is; the Search is one key up
  await expect(
    page.getByText('Most HP 20. Found at Mossy Ford.').first(),
  ).toBeVisible();
  await page.keyboard.press('ArrowUp');
  await expect(page.locator(cursor)).toHaveAttribute('data-id', 'search');
});

test('with columns it still starts on the first entry', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=patterns-filtered-list--browse-wares&viewMode=story&globals=scale:3;layout:wide',
  );
  // The first ware, past the Search over the columns' names
  await expect(page.locator(cursor)).toHaveAttribute('data-id', 'tonic');
});
