import { expect, type Page, test } from '@playwright/test';

/**
 * What a finger can hit on a phone, asked of the page point by point: a
 * target drawn larger than its box, and one another control lies over, are
 * both read as the finger gets them. No screenshots, so it runs on any
 * system
 */
const story = (id: string) =>
  `/iframe.html?id=${id}&viewMode=story&globals=scale:${402 / 320};layout:tall`;

/** Each control's own height and width under a finger, from its middle out */
const reach = (page: Page, selector: string) =>
  // A tabs' page that isn't open holds its room unseen: no finger gets there
  page.locator(`${selector}:visible`).evaluateAll(controls =>
    controls.map(control => {
      control.scrollIntoView({ block: 'center' });
      const box = control.getBoundingClientRect();
      const x = box.left + box.width / 2;
      const y = box.top + box.height / 2;
      const hit = (dx: number, dy: number) =>
        control.contains(document.elementFromPoint(x + dx, y + dy));
      const far = (dx: number, dy: number) => {
        let n = 0;
        while (n < 400 && hit(dx * (n + 0.5), dy * (n + 0.5))) n += 0.5;
        return n;
      };
      return {
        name: control.textContent,
        width: far(-1, 0) + far(1, 0),
        height: far(0, -1) + far(0, 1),
      };
    }),
  );

test.use({
  viewport: { width: 402, height: 714 },
  hasTouch: true,
  isMobile: true,
});

for (const [id, selector] of [
  ['components-stepper--options', '[data-slot=stepper]'],
  // Errors and descriptions under them; a disabled one takes no touch
  [
    'components-stepper--overview',
    '[data-slot=stepper]:not([aria-disabled=true])',
  ],
  ['patterns-form-window--form-window', '[data-slot=stepper]'],
  ['patterns-options--game-options', '[data-slot=stepper]'],
  ['components-tabs--overview', '[role=tab]'],
  ['patterns-form-window--form-window', '[data-slot=text-input]'],
] as const)
  test(`${id}: a finger has 44 pixels of each ${selector}`, async ({
    page,
  }) => {
    await page.goto(story(id));
    await page.locator(selector).first().waitFor();
    const targets = await reach(page, selector);
    expect(targets.length).toBeGreaterThan(0);
    // Read in half pixels from the middle: half a one lost on each side
    for (const { name, width, height } of targets) {
      expect(height, `${name}: height`).toBeGreaterThanOrEqual(43);
      expect(width, `${name}: width`).toBeGreaterThanOrEqual(43);
    }
  });
