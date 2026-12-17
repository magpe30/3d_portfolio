import { test, expect } from 'playwright/test';

test.use({ timezoneId: 'America/Los_Angeles' });

test('lights follow December in the visitor’s local calendar and recur each year', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [date, season] of [
    ['2026-12-01T07:59:00Z', 'regular'],
    ['2026-12-01T08:00:00Z', 'december'],
    ['2027-01-01T07:59:00Z', 'december'],
    ['2027-01-01T08:00:00Z', 'regular'],
    ['2027-12-15T12:00:00Z', 'december'],
  ]) {
    await page.clock.setFixedTime(new Date(date));
    await page.goto(`/?calendar=${encodeURIComponent(date)}#projects`);
    await expect(page.locator('.hero-objects')).toHaveAttribute('data-season', season);
    await expect(page.locator('.holiday-lights')).toHaveCount(season === 'december' ? 4 : 0);
    await expect(page.locator('.hero-object-canvas')).toHaveCount(0);
  }
});

for (const [date, before, after] of [
  ['2026-12-01T07:59:59Z', 'regular', 'december'],
  ['2027-01-01T07:59:59Z', 'december', 'regular'],
]) {
  test(`an open page changes from ${before} to ${after} at local midnight`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.clock.install({ time: new Date(date) });
    await page.goto('/#projects');
    await expect(page.locator('.hero-objects')).toHaveAttribute('data-season', before);
    await page.clock.fastForward(2000);
    await expect(page.locator('.hero-objects')).toHaveAttribute('data-season', after);
  });
}

for (const width of [390, 1440]) {
  test(`December artwork supports WebGL, shattering, and static fallback at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.clock.setFixedTime(new Date('2026-12-15T12:00:00Z'));
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    const artwork = page.locator('.hero-objects');
    await expect(artwork).toHaveAttribute('data-season', 'december');
    await expect(artwork).toHaveAttribute('data-renderer', 'webgl');
    await expect(page.locator('.intro-loader')).toHaveCount(0);
    await page.screenshot({ path: test.info().outputPath(`december-webgl-${width}.png`) });
    await page.evaluate(() => {
      const hero = document.getElementById('home');
      window.scrollTo({ top: hero.offsetTop + hero.offsetHeight * 0.6, behavior: 'instant' });
    });
    await expect(artwork).toHaveAttribute('data-phase', 'settled');
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await expect(artwork).toHaveAttribute('data-phase', 'intact');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(artwork).toHaveAttribute('data-renderer', 'static');
    await expect(page.locator('.holiday-lights')).toHaveCount(4);
    await page.screenshot({ path: test.info().outputPath(`december-static-${width}.png`) });
    // A clock/timezone correction is picked up when the tab regains focus.
    await page.clock.setFixedTime(new Date('2027-01-02T12:00:00Z'));
    await page.evaluate(() => window.dispatchEvent(new Event('focus')));
    await expect(artwork).toHaveAttribute('data-season', 'regular');
    await expect(page.locator('.holiday-lights')).toHaveCount(0);
  });
}
