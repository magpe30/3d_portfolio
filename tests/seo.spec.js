import { test, expect } from 'playwright/test';
import { pages } from '../src/constants/seo';
import { filterPageview } from '../src/utils/analytics';

test.describe('static pages and search metadata', () => {
  test.use({ javaScriptEnabled: false });
  for (const [path, metadata] of Object.entries(pages)) {
    test(`${path} has readable content and metadata without JavaScript`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(page).toHaveTitle(metadata.title);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute(
        'content',
        metadata.description,
      );
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        `https://portfolio.example${path}`,
      );
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
        'content',
        `https://portfolio.example${path}`,
      );
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
        'content',
        `https://portfolio.example${metadata.image}`,
      );
      await expect(page.locator('[inert]')).toHaveCount(0);
      const schema = JSON.parse(
        await page.locator('script[type="application/ld+json"]').textContent(),
      );
      expect(schema['@type']).toBe(path === '/' ? 'ProfilePage' : 'WebPage');
      const content = await page.locator('main').innerText();
      expect(content.length).toBeGreaterThan(1000);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
    });
  }
  test('case study links work without JavaScript', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Read the RIDESD case study' }).click();
    await expect(page).toHaveTitle(pages['/work/ride-sd'].title);
    await page.locator('summary').click();
    await expect(page.getByRole('link', { name: 'Browse the tests' })).toBeVisible();
    await page.getByRole('link', { name: 'All selected work' }).click();
    await expect(page.locator('#projects')).toBeInViewport();
  });
});

test('robots and sitemap list only canonical public pages', async ({ request }) => {
  const robots = await request.get('/robots.txt');
  expect(await robots.text()).toContain('Sitemap: https://portfolio.example/sitemap.xml');
  const sitemap = await request.get('/sitemap.xml');
  const xml = await sitemap.text();
  expect(sitemap.status()).toBe(200);
  for (const path of Object.keys(pages))
    expect(xml).toContain(`<loc>https://portfolio.example${path}</loc>`);
  expect(xml.match(/<loc>/g)).toHaveLength(3);
});

test('analytics removes query values and fragments and drops unknown pages', () => {
  expect(
    filterPageview({
      type: 'pageview',
      url: 'https://portfolio.example/work/fluent?email=private@example.com#contact',
    }),
  ).toEqual({
    type: 'pageview',
    url: 'https://portfolio.example/work/fluent',
  });
  expect(
    filterPageview({ type: 'pageview', url: 'https://portfolio.example/private-name' }),
  ).toBeNull();
  Object.defineProperty(navigator, 'doNotTrack', { configurable: true, value: '1' });
  try {
    expect(filterPageview({ type: 'pageview', url: 'https://portfolio.example/' })).toBeNull();
  } finally {
    delete navigator.doNotTrack;
  }
  Object.defineProperty(navigator, 'globalPrivacyControl', { configurable: true, value: true });
  try {
    expect(filterPageview({ type: 'pageview', url: 'https://portfolio.example/' })).toBeNull();
  } finally {
    delete navigator.globalPrivacyControl;
  }
});
