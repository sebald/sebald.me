import { type Page, expect, test } from '@playwright/test';

/**
 * `--bui-reading-max`: the size a game's words to read stop growing at. No
 * screenshots, so it runs on any system
 */
const open = async (
  page: Page,
  story: string,
  { scale = 4, layout = 'wide', max }: Options = {},
) => {
  await page.goto(
    `/iframe.html?id=components-${story}&viewMode=story&globals=scale:${scale};layout:${layout}`,
  );
  const part = page.locator('[data-slot=speech-bubble], [data-slot=face-name]');
  await part.first().waitFor();
  if (max)
    await page
      .locator('[data-stage]')
      .first()
      .evaluate(
        (stage, value) => stage.style.setProperty('--bui-reading-max', value),
        max,
      );
};

interface Options {
  scale?: number;
  layout?: 'wide' | 'tall';
  max?: string;
}

const size = (page: Page, selector: string) =>
  page
    .locator(selector)
    .first()
    .evaluate(element => Number.parseFloat(getComputedStyle(element).fontSize));

const BUBBLE = '[data-slot=speech-bubble]';
const WORD = '[data-slot=face-name] > *';

test('without it a bubble grows with the stage', async ({ page }) => {
  await open(page, 'speechbubble--with-answers');
  expect(await size(page, BUBBLE)).toBeCloseTo(21 * 0.85, 1);
});

for (const [max, px] of [
  ['1rem', 16],
  ['1.0625rem', 17],
] as const)
  test(`a bubble stops at ${max}`, async ({ page }) => {
    await open(page, 'speechbubble--with-answers', { max });
    expect(await size(page, BUBBLE)).toBeCloseTo(px, 1);
  });

test('a bubble that is smaller keeps its size', async ({ page }) => {
  await open(page, 'speechbubble--with-answers', { scale: 3, max: '1rem' });
  expect(await size(page, BUBBLE)).toBeCloseTo(16 * 0.85, 1);
});

test('a small answer in a bubble stays at 13 px or more', async ({ page }) => {
  await open(page, 'speechbubble--with-answers', { max: '1rem' });
  const small = await page.locator(BUBBLE).evaluate(bubble => {
    const line = document.createElement('span');
    line.className = 'text-[0.85em]';
    bubble.querySelector('[role=paragraph]')!.append(line);
    return Number.parseFloat(getComputedStyle(line).fontSize);
  });
  expect(small).toBeGreaterThanOrEqual(13);
});

test('the names under the faces stop there too', async ({ page }) => {
  await open(page, 'faces--team-row', { scale: 6 });
  const free = await size(page, WORD);
  expect(free).toBeGreaterThan(16);
  await open(page, 'faces--team-row', { scale: 6, max: '1rem' });
  expect(await size(page, WORD)).toBeCloseTo(16, 1);
});

test('the tall stage, whose text is the reader’s size, has no such limit', async ({
  page,
}) => {
  for (const [story, selector] of [
    ['speechbubble--with-answers', BUBBLE],
    ['faces--team-row', WORD],
  ] as const) {
    const at = { scale: 1.25, layout: 'tall' } as const;
    await open(page, story, at);
    const free = await size(page, selector);
    await open(page, story, { ...at, max: '0.5rem' });
    expect(await size(page, selector)).toBeCloseTo(free, 1);
  }
});
