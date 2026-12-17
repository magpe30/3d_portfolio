import { test, expect } from 'playwright/test';
import AxeBuilder from '@axe-core/playwright';

for (const width of [320, 1440]) {
  for (const path of ['/', '/work/ride-sd', '/work/fluent']) {
    test(`accessibility scan: ${path} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(path);
      await expect(page.locator('.intro-loader')).toHaveCount(0);
      const disclosure = page.locator('summary');
      if (await disclosure.count()) await disclosure.click();
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(results.violations).toEqual([]);
    });
  }
}

test('illustrations can be paused with the keyboard while system motion remains enabled', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/#about');
  const button = page.getByRole('button', { name: 'Pause illustrations' });
  await button.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Resume illustrations' })).toBeFocused();
  const drawings = page.locator('.discipline-art canvas');
  await page.waitForTimeout(100);
  const snapshots = await drawings.evaluateAll((canvases) =>
    canvases.map((canvas) => canvas.toDataURL()),
  );
  await page.waitForTimeout(200);
  expect(
    await drawings.evaluateAll((canvases) => canvases.map((canvas) => canvas.toDataURL())),
  ).toEqual(snapshots);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Pause illustrations' })).toBeFocused();
});
