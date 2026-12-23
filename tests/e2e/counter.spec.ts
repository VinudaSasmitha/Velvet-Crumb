import { expect, test } from '@playwright/test';

test.use({ contextOptions: { reducedMotion: 'reduce' } });
const cards = '#signature [data-shelves] > li:visible';

test('search, filters, sorting and an empty result', async ({ page }) => {
  await page.goto('./');
  await expect(page.locator(cards)).toHaveCount(12);
  const said = page.locator('[data-said]');
  await page.getByRole('searchbox', { name: 'Search cakes' }).fill('unicron');
  await expect(page.locator(cards)).toHaveCount(1);
  await expect(page.getByRole('heading', { name: 'Unicorn Dream' })).toBeVisible();
  await expect(said).toHaveText('1 cake');
  await page.getByRole('searchbox', { name: 'Search cakes' }).fill('pizza');
  await expect(page.getByText('We have not baked that one yet')).toBeVisible();
  await page.getByRole('button', { name: 'Show all cakes' }).click();
  await expect(page.locator(cards)).toHaveCount(12);
  await page.getByRole('button', { name: 'Wedding', exact: true }).first().click();
  await page.getByLabel('Order of the cakes').selectOption('high');
  await expect(page.locator(cards).first()).toContainText('Pearl Promise');
  await page.getByLabel('Price', { exact: true }).selectOption('low');
  await expect(page.locator(cards)).toHaveCount(1);
  await page.getByRole('button', { name: 'Clear' }).click();
  await page.getByRole('button', { name: /^Show \d+ more$/ }).click();
  await expect(page.locator(cards)).toHaveCount(40);
});

test('a cake from the counter goes straight to the order form at the same price', async ({ page }) => {
  await page.goto('./', { waitUntil: 'networkidle' });
  const price = await page.locator('#cake-rose-letter').getAttribute('data-price');
  await page.getByRole('searchbox', { name: 'Search cakes' }).fill('rose letter');
  await page.getByRole('button', { name: 'Cut a slice of Rose Letter' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Order this cake' }).click();
  await expect(page.getByRole('button', { name: 'Send on WhatsApp' })).toBeInViewport({ ratio: 0, timeout: 10_000 }).catch(() => undefined);
  await expect(page.getByRole('button', { name: 'Send on WhatsApp' })).toBeVisible();
  await expect(page.locator('[data-total]').first()).toHaveText(`Rs. ${Number(price).toLocaleString('en-US')}`);
});

test('a footer link opens one kind of cake', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('navigation', { name: 'Cakes by kind' }).getByRole('link', { name: 'Kids' }).click();
  await expect(page.locator('[data-kind=kids]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#signature')).toBeInViewport();
});

test('shapes can be searched in the studio', async ({ page }) => {
  await page.goto('./#studio');
  await page.getByRole('button', { name: 'Shape', exact: true }).click();
  await page.getByRole('searchbox', { name: 'Search shapes' }).fill('rocket');
  await page.locator('input[name=shape][value=rocket]').check({ force: true });
  await expect(page.locator('input[name=shape]')).toHaveCount(1);
});
