import { expect, test } from '@playwright/test';

const story = (id: string) =>
  `/iframe.html?id=components-picker--${id}&viewMode=story&globals=scale:3;layout:wide`;

const cursor = '[data-slot=picker-item]:has(> button[aria-current=true])';

test('without columns the cursor starts on the first entry, not the Search', async ({
  page,
}) => {
  await page.goto(story('search-over-list'));
  await expect(page.locator(cursor)).toHaveAttribute('data-id', 'bog-rat');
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
  await expect(page.locator(cursor)).toHaveAttribute('data-id', 'tonic');
});
