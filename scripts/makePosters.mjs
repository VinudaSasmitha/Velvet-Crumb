// Takes the picture of every cake on the counter (whole and cut) from the same 3D code the website uses.
// Only makes the missing ones. To make a cake again, delete its pictures in src/assets/cakes first.
// 1. npm run dev -- --port 4330     2. node scripts/makePosters.mjs
import { writeFile } from 'node:fs/promises';
import { existsSync, readdirSync } from 'node:fs';
import { chromium } from '@playwright/test';

const local = '/opt/pw-browsers/chromium';
const browser = await chromium.launch({ ...(existsSync(local) && { executablePath: local }), args: ['--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
await page.goto(`${process.argv[2] ?? 'http://localhost:4330'}/posters-blank`, { waitUntil: 'commit' }).catch(() => undefined);
const have = readdirSync(new URL('../src/assets/cakes', import.meta.url));
const pictures = await page.evaluate(async (have) => {
  document.body.innerHTML = '<div id="box" style="width:300px;height:300px"></div>';
  const [{ sharedViewer }, { counterCakes }, { days }, { specFromDesign, specFromSignature }] = await Promise.all([
    import('/src/three/scenes/cakeViewer.ts'), import('/src/config/counter.ts'), import('/src/config/days.ts'), import('/src/three/cake/spec.ts'),
  ]);
  const viewer = sharedViewer('high', true);
  viewer.attach(document.getElementById('box'));
  const out = {};
  for (const cake of counterCakes) {
    // Small, cut open, and for the days of celebration also a big one.
    const wanted = [['', 480, false], ['-cut', 480, true], ...(days.some((d) => d.cake === cake.id) ? [['-big', 900, false]] : [])].filter(([end]) => !have.includes(`${cake.id}${end}.webp`));
    if (!wanted.length) continue;
    await viewer.show(cake.signature ? specFromSignature(cake.signature) : specFromDesign(cake.design));
    for (const [end, size, cut] of wanted) {
      viewer.cut(cut);
      await new Promise((r) => setTimeout(r, 120));
      out[`${cake.id}${end}`] = viewer.picture(size, size, cut).toDataURL('image/webp', 0.8);
    }
  }
  return out;
}, have);
for (const [name, url] of Object.entries(pictures)) {
  const bytes = Buffer.from(url.split(',')[1], 'base64');
  await writeFile(new URL(`../src/assets/cakes/${name}.webp`, import.meta.url), bytes);
  console.log(name, `${(bytes.length / 1024).toFixed(0)} KB`);
}
await browser.close();
