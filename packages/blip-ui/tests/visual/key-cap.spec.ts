import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 720, height: 405 } });

const story = (id: string) =>
  `/iframe.html?id=components-keycap--${id}&viewMode=story&globals=scale:3`;

test('is a kbd in its line’s own font and size', async ({ page }) => {
  await page.goto(story('overview'));
  const key = page.locator('kbd').last();
  await key.waitFor();
  const [own, line] = await key.evaluate(element =>
    [element, element.parentElement!].map(one => {
      const { fontFamily, fontSize } = getComputedStyle(one);
      return { fontFamily, fontSize };
    }),
  );
  expect(own).toEqual(line);
});

test('is not part of the name of the button it stands beside, which names the key', async ({
  page,
}) => {
  await page.goto(story('beside-a-name'));
  const ben = page.getByRole('button', { name: 'Ben', exact: true });
  await expect(ben).toHaveAttribute('aria-keyshortcuts', '2');
  await expect(page.locator('kbd').nth(1)).toHaveAttribute(
    'aria-hidden',
    'true',
  );
  await page.keyboard.press('2');
  await expect(ben).toHaveAttribute('aria-pressed', 'true');
});

test.describe('by touch', () => {
  test.use({ hasTouch: true });

  test('goes with a tap and comes back with a key', async ({ page }) => {
    await page.goto(story('beside-a-name'));
    const keys = page.locator('kbd');
    await page.getByRole('button', { name: 'Ada' }).waitFor();
    await page.keyboard.press('1');
    await expect(keys).toHaveCount(3);
    await page.getByRole('button', { name: 'Cleo' }).tap();
    await expect(keys).toHaveCount(0);
    await page.keyboard.press('1');
    await expect(keys).toHaveCount(3);
  });
});
