import { expect, test, type Page } from '@playwright/test';

const steady = (page: Page) => page.emulateMedia({ reducedMotion: 'reduce' });
const later = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);

test('design, order, unlock, card and gift link', async ({ page, context }) => {
  test.setTimeout(75_000);
  await steady(page);
  await page.addInitScript(() => {
    window.open = (url) => { (window as unknown as { sent: string }).sent = String(url); return null; };
  });
  await page.goto('./#studio');
  await page.getByRole('button', { name: 'Next: Shape' }).click();
  await page.getByRole('button', { name: 'Hearts' }).click();
  await page.locator('input[name=shape][value=heart]').check({ force: true });
  await page.getByRole('radio', { name: /^2 kg/ }).check({ force: true });
  await page.getByRole('button', { name: 'Character', exact: true }).click();
  await page.getByRole('radio', { name: /^Bunny/ }).check({ force: true });
  await page.getByLabel(/Age or number/).fill('5');
  await page.getByRole('button', { name: 'Writing', exact: true }).click();
  await page.getByLabel(/Words on the cake/).fill('සුබ උපන්දිනයක් & <b>');
  const total = await page.locator('[data-total]').textContent();
  await page.reload();
  await expect(page.locator('[data-total]')).toHaveText(total!);

  await page.getByRole('button', { name: 'Order this cake' }).click();
  await page.getByRole('button', { name: 'Send on WhatsApp' }).click();
  await expect(page.getByText(/name/i).first()).toBeVisible();
  await expect(page.locator('#order-name')).toBeFocused();
  await page.locator('#order-name').fill('Test Person');
  await page.locator('#order-phone').fill('0771234567');
  await page.locator('#order-date').fill(later(10));
  await page.getByRole('button', { name: 'Send on WhatsApp' }).click();
  await expect(page.getByText('Your order is ready in WhatsApp. Press send there to confirm it.')).toBeVisible();
  const sent = decodeURIComponent(await page.evaluate(() => (window as unknown as { sent: string }).sent));
  expect(sent).toContain('wa.me/94740614273');
  expect(sent).toContain('Shape: Heart');
  expect(sent).toContain('Character: Bunny');
  expect(sent).toContain('Number on top: 5');
  expect(sent).toMatch(/- 2 kg cake: Rs\. 5,000/);
  expect(sent).toContain('සුබ');

  await page.getByRole('button', { name: 'Skip', exact: true }).click({ timeout: 20_000 });
  await page.getByLabel('Who is it for?').fill('Nimali');
  await page.getByLabel('What is it for?').selectOption('valentine');
  await expect(page.getByLabel('Top line')).toHaveValue('I Love You');
  await page.getByLabel('Border style').selectOption('lace');
  await page.getByRole('button', { name: 'Make my card' }).click();
  await expect(page.getByRole('button', { name: 'Download' })).toBeVisible({ timeout: 30_000 });

  await page.getByLabel('Their name').fill('<img src=x>');
  const gift = await page.getByRole('link', { name: 'Try it first' }).getAttribute('href');
  const guest = await context.newPage();
  await steady(guest);
  await guest.goto(gift!);
  await guest.getByRole('button', { name: 'Open the box' }).click();
  await guest.getByRole('button', { name: 'Tap to blow' }).click();
  await expect(guest.getByText('Dear <img src=x>,')).toBeVisible();
});

test('a signature cake opens, shows its layers and becomes a design', async ({ page }) => {
  await steady(page);
  await page.goto('./', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Cut a slice of Lemon Meadow' }).click();
  await expect(page.getByRole('dialog').getByText('Berry compote')).toBeVisible();
  await page.getByRole('button', { name: 'Make it yours' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await page.getByRole('button', { name: 'Shape', exact: true }).click();
  await expect(page.getByRole('radio', { name: /^Square/ })).toBeChecked();
});

test('undo, start again, Two-Tier size and a broken link', async ({ page }) => {
  await steady(page);
  await page.goto('./#cake=broken');
  await expect(page.getByText(/That cake link was not complete/)).toBeVisible();
  const total = page.locator('[data-total]');
  const before = await total.textContent();
  await page.getByRole('button', { name: 'Shape', exact: true }).click();
  await page.getByRole('radio', { name: /^Two-Tier/ }).check({ force: true });
  await expect(page.getByText(/start at 3 kg/)).toBeVisible();
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(total).toHaveText(before!);
});

test('a day picked from the list opens in the studio', async ({ page }) => {
  await steady(page);
  await page.goto('./');
  await page.getByRole('link', { name: /^Wedding: start with/ }).click();
  await page.getByRole('button', { name: 'Shape', exact: true }).click();
  await expect(page.getByRole('radio', { name: /^Two-Tier/ })).toBeChecked();
});

test('without 3D the cake is drawn and ordering still works', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = new Proxy(HTMLCanvasElement.prototype.getContext, {
      apply: (real, self, args) => (String(args[0]).includes('webgl') ? null : Reflect.apply(real, self, args)),
    });
  });
  await page.goto('./#studio');
  await expect(page.getByRole('img', { name: 'A drawing of your cake' })).toBeVisible();
  await page.getByRole('button', { name: 'Order this cake' }).click();
  await expect(page.getByRole('button', { name: 'Send on WhatsApp' })).toBeVisible();
});

test('the shop opens by itself and ends with the chef', async ({ page }) => {
  await page.goto('./');
  await expect(page.locator('#walk')).not.toHaveAttribute('data-scene', 'street', { timeout: 15_000 });
  await expect(page.locator('#walk-shop canvas')).toBeVisible();
  // A computer without a graphics card may give up the walk and go to the chef before Skip is tapped.
  await Promise.any([
    page.getByRole('button', { name: 'Skip', exact: true }).click(),
    expect(page.locator('#walk')).toHaveAttribute('data-scene', 'end', { timeout: 10_000 }),
  ]);
  await expect(page.getByRole('heading', { name: 'Now it is your turn' })).toBeVisible();
  // Then the page goes down to the cakes by itself.
  await expect(page.getByRole('heading', { name: 'Pick one from the counter' })).toBeInViewport({ timeout: 10_000 });
});

test('the page stays put when the visitor takes over', async ({ page }) => {
  await page.goto('./');
  await expect(page.locator('#walk')).not.toHaveAttribute('data-scene', 'street', { timeout: 15_000 });
  await Promise.any([
    page.getByRole('button', { name: 'Skip', exact: true }).click(),
    expect(page.locator('#walk')).toHaveAttribute('data-scene', 'end', { timeout: 10_000 }),
  ]);
  await expect(page.locator('#walk')).toHaveAttribute('data-scene', 'end');
  await page.keyboard.press('Shift');
  await page.waitForTimeout(4500);
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

test('the shop and the studio take turns with the one 3D canvas', async ({ page }) => {
  await page.goto('./');
  const shop = page.locator('#walk-shop canvas');
  await expect(shop).toBeAttached({ timeout: 15_000 });
  await page.locator('#studio').scrollIntoViewIfNeeded();
  await expect(page.getByRole('img', { name: /Your cake so far/ }).locator('canvas')).toBeVisible({ timeout: 15_000 });
  await expect(shop).toHaveCount(0);
  await page.evaluate(() => scrollTo(0, 0));
  await expect(shop).toBeVisible();
  await page.locator('#studio').scrollIntoViewIfNeeded();
  await expect(page.getByRole('img', { name: /Your cake so far/ }).locator('canvas')).toBeVisible();
  await expect(page.locator('canvas')).toHaveCount(1);
});

test('drawing a shape and stacking layers changes the cake and the price', async ({ page }) => {
  await steady(page);
  await page.goto('./#studio');
  await page.getByRole('button', { name: 'Shape', exact: true }).click();
  await page.getByRole('button', { name: 'Draw your own' }).click();
  const board = page.getByRole('slider');
  await board.scrollIntoViewIfNeeded();
  const box = (await board.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.85, box.y + box.height * 0.5);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.5, { steps: 4 });
  await page.mouse.up();
  await expect(page.getByText(/Your own drawing/).first()).toBeVisible();
  await page.getByRole('button', { name: 'Layers', exact: true }).click();
  await page.getByRole('button', { name: 'Add a layer' }).click();
  await expect(page.getByRole('heading', { name: '4 layers' })).toBeVisible();
  await page.getByRole('radio', { name: /^Lemon Berry/ }).check({ force: true });
  await page.getByText('Estimated total').click();
  await expect(page.getByText('Lemon Berry sponge (1 of 4)')).toBeVisible();
  await expect(page.getByText('1 extra layer')).toBeVisible();
});

test('a part of the 3D cake opens its own choices when tapped', async ({ page }) => {
  await steady(page);
  await page.goto('./#studio');
  const cake = page.getByRole('img', { name: /Your cake so far/ });
  await expect(page.getByText('Tap any part of the cake to change it', { exact: true })).toBeVisible({ timeout: 30_000 });
  await page.waitForTimeout(800);
  const box = (await cake.boundingBox())!;
  await cake.click({ position: { x: box.width / 2, y: box.height * 0.62 } });
  await expect(page.getByRole('group', { name: /^Change: / })).toBeVisible();
});
