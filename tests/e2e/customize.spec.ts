import { expect, test, type Page } from '@playwright/test';

test.use({ contextOptions: { reducedMotion: 'reduce' } });
const link = (page: Page) => page.evaluate(() => localStorage.getItem('velvet-crumb:design') ?? '');
const saved = async (page: Page) => JSON.parse(await link(page)) as Record<string, unknown> & { toppings: string[] };
const errorsOf = (page: Page) => { const list: string[] = []; page.on('pageerror', (e) => list.push(e.message)); return list; };
const step = (page: Page, name: string) => page.getByRole('navigation', { name: 'Cake steps' }).getByRole('button', { name, exact: true }).click();

/** These go through hundreds of clicks, so the cake is the quick drawing. The 3D cake has its own tests in journey.spec.ts. */
const drawn = (page: Page) => page.addInitScript(() => {
  HTMLCanvasElement.prototype.getContext = new Proxy(HTMLCanvasElement.prototype.getContext, { apply: (real, self, args) => (String(args[0]).includes('webgl') ? null : Reflect.apply(real, self, args)) });
});

test('any cake from the counter can be customized, and undo brings the old one back', async ({ page }) => {
  await page.goto('./', { waitUntil: 'networkidle' });
  await page.getByRole('searchbox', { name: 'Search cakes' }).fill('teddy');
  await page.getByRole('link', { name: 'Customize Teddy Picnic' }).click();
  await expect(page.getByRole('radio', { name: /^Round/ })).toBeChecked();
  expect((await saved(page)).character).toBe('teddy');
  await page.getByRole('button', { name: 'Hearts', exact: true }).click();
  await page.locator('input[name=shape][value=heart]').click();
  expect(await saved(page)).toMatchObject({ shape: 'heart', character: 'teddy' });
  // The same card again gives the cake as it was on the counter.
  await page.getByRole('link', { name: 'Customize Teddy Picnic' }).click();
  await expect.poll(async () => (await saved(page)).shape).toBe('round');
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect.poll(async () => (await saved(page)).shape).toBe('heart');
});

test('every shape does what it says when it is clicked', async ({ page }) => {
  const errors = errorsOf(page);
  await drawn(page);
  await page.goto('./#studio', { waitUntil: 'networkidle' });
  await step(page, 'Shape');
  let count = 0;
  for (const group of ['Classic', 'Hearts', 'Flowers', 'Stars', 'Animals', 'Party', 'Things']) {
    await page.getByRole('button', { name: group, exact: true }).click();
    const wrong = await page.evaluate(async () => {
      const bad: string[] = [];
      const ids = [...document.querySelectorAll<HTMLInputElement>('input[name=shape]')].map((i) => i.value);
      for (const id of ids) {
        const input = document.querySelector<HTMLInputElement>(`input[name=shape][value="${id}"]`)!;
        if (input.checked) continue; // Already on the cake.
        input.click();
        await new Promise((r) => setTimeout(r, 30));
        if ((JSON.parse(localStorage.getItem('velvet-crumb:design')!) as { shape: string }).shape !== id || !document.querySelector<HTMLInputElement>(`input[name=shape][value="${id}"]`)!.checked) bad.push(id);
      }
      return { bad, count: ids.length };
    });
    expect(wrong.bad).toEqual([]);
    count += wrong.count;
  }
  expect(count).toBe(121);
  expect(errors).toEqual([]);
});

test('every other choice does what it says when it is clicked', async ({ page }) => {
  const errors = errorsOf(page);
  await drawn(page);
  await page.goto('./#studio', { waitUntil: 'networkidle' });
  for (const [name, fields] of [['Occasion', ['occasion']], ['Shape', ['size', 'build']], ['Icing', ['frosting', 'finish', 'border']], ['Toppings', ['toppings']], ['Character', ['character']], ['Writing', ['hand']]] as const) {
    await step(page, name);
    for (const field of fields) {
      const bad = await page.evaluate(async (field) => {
        const wrong: string[] = [];
        for (const id of [...document.querySelectorAll<HTMLInputElement>(`input[name=${field}]`)].map((i) => i.value)) {
          const input = document.querySelector<HTMLInputElement>(`input[name=${field}][value="${id}"]`);
          if (!input) continue; // A size too small for the build chosen just before.
          if (field !== 'toppings' && input.checked) continue; // Already on the cake.
          input.click();
          await new Promise((r) => setTimeout(r, 30));
          const now = (JSON.parse(localStorage.getItem('velvet-crumb:design')!) as Record<string, unknown>)[field];
          if (Array.isArray(now) ? now.includes(id) !== document.querySelector<HTMLInputElement>(`input[name=${field}][value="${id}"]`)!.checked : now !== id) wrong.push(id);
        }
        return wrong;
      }, field);
      expect(bad, field).toEqual([]);
    }
  }
  expect(errors).toEqual([]);
});
