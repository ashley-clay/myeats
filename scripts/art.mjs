// Redraws every picture made from our own 3D models: food stills, app icons and iPhone splash screens.
// Only needed after changing src/scene/food3d.js. Uses the Chromium that comes with Playwright.
import { build } from 'esbuild'; import { chromium } from 'playwright'; import sharp from 'sharp'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..'), web = (...p) => path.join(root, 'web', ...p);
const code = async f => (await build({ entryPoints: [path.join(root, 'scripts/art', f)], bundle: true, write: false, format: 'iife', logLevel: 'error' })).outputFiles[0].text;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), page = await browser.newPage(), png = u => Buffer.from(u.split(',')[1], 'base64');
await page.setContent('<body></body>'); await page.addScriptTag({ content: await code('foods.src.js') });
const names = await page.evaluate(() => names); fs.rmSync(web('food'), { recursive: true, force: true }); fs.mkdirSync(web('food'), { recursive: true });
for (let i = 0; i < names.length; i += 12) for (const [n, u] of await page.evaluate(l => go(l), names.slice(i, i + 12))) await sharp(png(u)).trim().resize(200, 200, { fit: 'contain', background: '#0000' }).webp({ quality: 82 }).toFile(web('food', n + '.webp'));
await page.setContent('<body></body>'); await page.addScriptTag({ content: await code('icon.src.js') }); const bun = await sharp(png(await page.evaluate(() => icon()))).trim().toBuffer(); await browser.close();
const on = async (w, h, size) => sharp({ create: { width: w, height: h, channels: 4, background: '#ffffff' } }).composite([{ input: await sharp(bun).resize(size, size, { fit: 'inside' }).toBuffer(), gravity: 'center' }]).png();
const big = await (await on(1024, 1024, 800)).toBuffer(), mask = await (await on(1024, 1024, 620)).toBuffer();
for (const [f, src, s] of [['icon-192', big, 192], ['icon-512', big, 512], ['apple-touch-icon', big, 180], ['icon-mask', mask, 512]]) await sharp(src).resize(s).png().toFile(web(f + '.png'));
/* iPhone splash screens, named width-height-pixelratio. */
fs.rmSync(web('splash'), { recursive: true, force: true }); fs.mkdirSync(web('splash'));
for (const [w, h, r] of [[375, 667, 2], [390, 844, 3], [393, 852, 3], [402, 874, 3], [414, 896, 2], [430, 932, 3], [440, 956, 3]]) await (await on(w * r, h * r, 130 * r)).png({ palette: true }).toFile(web('splash', `${w}-${h}-${r}.png`));
console.log(`Drew ${names.length} foods, 4 icons and 7 splash screens`);
