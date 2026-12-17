import { chromium } from 'playwright';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { mkdir } from 'node:fs/promises';

const directory = dirname(fileURLToPath(import.meta.url));
const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1123, height: 794 }, deviceScaleFactor: 1.5 });
  await page.goto(pathToFileURL(join(directory, 'selected-work.html')).href);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map(image => image.decode()));
  });
  const overflow = await page.locator('.page').evaluateAll(pages => pages.flatMap((page, index) => {
    const pageBox = page.getBoundingClientRect();
    const issues = [...page.querySelectorAll('h1,h2,h3,p,.phone,.diagram')].filter(element => {
      const box = element.getBoundingClientRect();
      return box.left < pageBox.left || box.right > pageBox.right + 1 || box.bottom > pageBox.bottom - 25;
    });
    return issues.map(element => ({ page: index + 1, element: element.className || element.tagName }));
  }));
  if (overflow.length) throw new Error(`Page overflow: ${JSON.stringify(overflow)}`);
  await page.pdf({ path: join(directory, 'Magda-Pelka-Selected-Work.pdf'), preferCSSPageSize: true, printBackground: true, tagged: true, outline: true });
  const previewDirectory = '/tmp/magda-portfolio-pdf-previews';
  await mkdir(previewDirectory, { recursive: true });
  const pages = page.locator('.page');
  for (let i = 0; i < await pages.count(); i++) {
    await pages.nth(i).screenshot({ path: join(previewDirectory, `page-${i + 1}.png`) });
  }
  console.log(`Created ${await pages.count()} pages: ${join(directory, 'Magda-Pelka-Selected-Work.pdf')}`);
  console.log(`Page previews: ${previewDirectory}`);
} finally {
  await browser.close();
}
