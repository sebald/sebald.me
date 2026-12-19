import { expect, test } from '@playwright/test';

import { cursorRoom, escapes, windowsInWindows } from './layout';

interface Entry {
  id: string;
  type: 'story' | 'docs';
  tags?: string[];
}

const SHOTS = [
  {
    name: '3x',
    scale: 3,
    layout: 'wide',
    viewport: { width: 960, height: 600 },
  },
  {
    name: '1x',
    scale: 1,
    layout: 'wide',
    viewport: { width: 960, height: 600 },
  },
  {
    name: 'tall',
    scale: 402 / 320,
    layout: 'tall',
    viewport: { width: 402, height: 714 },
  },
] as const;

test('stories', async ({ page, baseURL }) => {
  const index = (await (await fetch(`${baseURL}/index.json`)).json()) as {
    entries: Record<string, Entry>;
  };
  const stories = Object.values(index.entries).filter(
    entry => entry.type === 'story' && !entry.tags?.includes('no-vrt'),
  );
  expect(stories.length).toBeGreaterThan(0);
  test.setTimeout(stories.length * SHOTS.length * 15_000);

  for (const shot of SHOTS) {
    await page.setViewportSize(shot.viewport);
    for (const { id, tags } of stories) {
      if (tags?.includes(`no-vrt-${shot.name}`)) continue;
      await test.step(`${id} ${shot.name}`, async () => {
        await page.goto(
          `/iframe.html?id=${id}&viewMode=story&globals=scale:${shot.scale};layout:${shot.layout}`,
        );
        await page.locator('#storybook-root > *').first().waitFor();
        // A story's `play` (a focus set, as the mood board's) runs after it
        // renders: shoot it once Storybook says the story is finished. Its
        // render phase is Storybook's internal, not an API: a short wait of
        // its own, so a rename (look here after a Storybook bump) or a story
        // that errors fails this one story, not the whole run by its timeout
        await page
          .waitForFunction(
            () =>
              (
                window as {
                  __STORYBOOK_PREVIEW__?: {
                    currentRender?: { phase?: string };
                  };
                }
              ).__STORYBOOK_PREVIEW__?.currentRender?.phase === 'finished',
            undefined,
            { timeout: 5_000 },
          )
          .catch(() => {
            throw new Error(
              `${id}: Storybook never said the story finished (its play failed, or __STORYBOOK_PREVIEW__.currentRender.phase changed in a Storybook update)`,
            );
          });
        await page.evaluate(() => document.fonts.ready);
        expect
          .soft(
            await escapes(page),
            'parts outside the story, cut off in the screenshot',
          )
          .toEqual([]);
        expect
          .soft(
            await cursorRoom(page),
            'a focus cursor without its room (foundations/focus.mdx)',
          )
          .toEqual([]);
        await expect
          .soft(page.locator('#storybook-root'))
          .toHaveScreenshot(`${id}-${shot.name}.png`);
      });
    }
  }
});

test('no window in a window', async ({ page, baseURL }) => {
  const index = (await (await fetch(`${baseURL}/index.json`)).json()) as {
    entries: Record<string, Entry>;
  };
  const stories = Object.values(index.entries).filter(
    entry => entry.type === 'story',
  );
  test.setTimeout(stories.length * 10_000);
  await page.setViewportSize({ width: 960, height: 600 });
  const found: string[] = [];
  for (const { id } of stories) {
    await page.goto(`/iframe.html?id=${id}&viewMode=story&globals=scale:3`);
    await page.locator('#storybook-root > *').first().waitFor();
    for (const fault of await windowsInWindows(page))
      found.push(`${id}: ${fault}`);
  }
  expect(found).toEqual([]);
});
