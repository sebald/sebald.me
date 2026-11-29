import { expect, test } from '@playwright/test';

/**
 * A Picker's note on the wide stage sits beside its window, never over
 * it, where it would cover a row's value at its end (`shop-columns`: the
 * prices and the Owned column), and inside the stage. No screenshots, so
 * it runs on any system
 */
for (const scale of [2.25, 3]) {
  test(`the note sits beside the window at ${scale}x`, async ({ page }) => {
    await page.setViewportSize({ width: 960, height: 600 });
    await page.goto(
      `/iframe.html?id=components-picker--shop-columns&viewMode=story&globals=scale:${scale};layout:wide`,
    );
    const note = page
      .getByRole('paragraph')
      .filter({ hasText: 'Heals a little.' });
    await note.waitFor();
    const [box, window, stage] = await note.evaluate(el => {
      const rect = (e: Element) => {
        const r = e.getBoundingClientRect();
        return { left: r.left, right: r.right };
      };
      const own = el.closest('[data-slot=window]')!;
      return [
        rect(own),
        rect(
          document.querySelector('[data-slot=screen] > [data-slot=window]')!,
        ),
        rect(own.parentElement!),
      ];
    });
    // On the right, with room between: the window ends before the note starts
    expect(box!.left).toBeGreaterThan(window!.right);
    expect(box!.right).toBeLessThanOrEqual(stage!.right + 0.5);
  });
}
