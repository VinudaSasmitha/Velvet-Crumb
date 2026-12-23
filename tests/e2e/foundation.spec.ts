import { expect, test } from '@playwright/test';

for (const width of [320, 360, 412, 768, 1024, 1920]) {
  test(`fits a ${width}px screen with no errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
    await page.setViewportSize({ width, height: 740 });
    await page.goto('./', { waitUntil: 'networkidle' });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}

test('the music starts with the first tap, and stays off once it is turned off', async ({ page }) => {
  await page.goto('./', { waitUntil: 'networkidle' });
  await expect(page.locator('[data-music]')).toHaveText(/Tap for music|Music on/);
  await page.getByRole('heading', { name: 'Pick one from the counter' }).click();
  await expect(page.locator('[data-music]')).toHaveText('Music on');
  await page.locator('[data-music]').evaluate((b: HTMLButtonElement) => b.click());
  await expect(page.locator('[data-music]')).toHaveText('Music off');
  await page.reload({ waitUntil: 'networkidle' });
  await page.getByRole('heading', { name: 'Pick one from the counter' }).click();
  await expect(page.locator('[data-music]')).toHaveText('Music off');
});

test('text and main links work without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.getByRole('link', { name: 'Signature Cakes' }).click();
  await expect(page).toHaveURL(/#signature$/);
  await context.close();
});
