import { test, expect } from '@playwright/test';
const PROFILE = { ready: true, school: 'test-north', other: '', color: '#1f5b3a', diet: 'none', allergies: [], never: '', likes: '', dislikes: '', cuisines: [], meals: ['breakfast', 'lunch', 'dinner'], halls: [], goal: 'balanced', cal: 2000, pro: 90, numbers: true, reports: false, alerts: [], classes: [], name: '' };
const errors = [];
test.beforeEach(async ({ page }) => { errors.length = 0; page.on('pageerror', e => errors.push(e.message)); await page.route(/openstreetmap\.org|api\.github\.com/, r => r.abort()); });
test.afterEach(() => expect(errors, 'no script errors').toEqual([]));
const start = async (page, hash = 'plate', more = {}) => { await page.addInitScript(p => { if (!localStorage.getItem('myeats2.profile')) localStorage.setItem('myeats2.profile', JSON.stringify(p)); }, { ...PROFILE, ...more }); await page.goto('./#' + hash); await expect(page.locator('#school')).toBeVisible(); };
const plate = page => page.locator('#plate .nm'), tap = (page, act) => page.locator(`[data-act="${act}"]:visible`).first().click();
const press = (page, act, phone) => page.locator(`[data-act="${act}"]:visible`).first()[phone ? 'tap' : 'click']();
const wide = page => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

test('first visit: pick a school, answer two questions, get a plate', async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto('./'); await expect(page.getByRole('heading', { level: 1 })).toContainText('Your campus has food');
  await press(page, 'toschools', isMobile); await press(page, 'findschool', isMobile); await page.locator('#sq').fill('northtest'); await page.locator('#sheet').getByRole('button', { name: /Northtest/ }).first().click();
  await expect(page.locator('#gotn')).toContainText('Northtest'); await press(page, 'enter', isMobile); await tap(page, 'next'); await tap(page, 'finish');
  await expect(plate(page).first()).toBeVisible({ timeout: 15000 });
});
test('every screen opens, fits the width and stays white', async ({ page }) => {
  await start(page); for (const v of ['plate', 'discover', 'campus', 'food', 'settings']) { await page.locator(`#nav a[href="#${v}"]`).click(); await expect(page.locator(`#nav a[href="#${v}"]`)).toHaveAttribute('aria-current', 'page'); expect(await wide(page), v).toBeLessThanOrEqual(0); expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor), v).toMatch(/255, 255, 255|0, 0, 0, 0/); }
});
test('schools never mix: menus, events, map and saved plates', async ({ page }) => {
  await start(page); await expect(plate(page).first()).toBeVisible(); const text = () => page.locator('#app').innerText(), asked = [];
  page.on('request', r => { const m = r.url().match(/data\/([a-z-]+)\//); if (m) asked.push(m[1]); });
  await page.locator('#school').click(); await page.locator('#sq').fill('southtest'); await page.locator('#sheet').getByRole('button', { name: /Southtest/ }).first().click(); await expect(page.locator('#school')).toContainText('Southtest');
  for (const v of ['plate', 'discover', 'campus', 'food', 'settings']) { await page.locator(`#nav a[href="#${v}"]`).click(); await page.waitForTimeout(400); expect(await text(), v).not.toMatch(/Northtest/i); }
  await page.locator('#nav a[href="#campus"]').click(); await expect(page.locator('#app')).toContainText('Magnolia'); await page.locator('[data-act=ctab][data-k=map]').click(); await expect(page.locator('#mapside')).toContainText('Southtest'); await expect(page.locator('#mapside')).not.toContainText('Northtest');
  expect([...new Set(asked)]).toEqual(['test-south']);
});
test('a school without menus shows nothing from anywhere else', async ({ page }) => {
  await start(page, 'plate', { school: 'duke' }); await expect(page.locator('#plate')).toContainText('Free food events are live for Duke'); await page.locator('#nav a[href="#discover"]').click(); await page.waitForTimeout(500);
  expect(await page.locator('#app').innerText()).not.toMatch(/Northtest|Southtest|Vanderbilt/i); await expect(page.locator('.ticket, .tick')).toHaveCount(0);
});
test('allergies and diet keep food off the plate', async ({ page }) => {
  await start(page, 'plate', { diet: 'vegan', allergies: ['soy'] }); await expect(plate(page).first()).toBeVisible();
  for (const k of ['breakfast', 'lunch', 'dinner']) { await page.locator(`[data-act=meal][data-k=${k}]`).click(); await page.waitForTimeout(300); expect((await plate(page).allInnerTexts()).join(' '), k).not.toMatch(/Tofu|Peanut|Cheeseburger|Chicken|Salmon|Egg|Pancake|Cookie|Pie|Mashed/); }
});
test('swap one food, get another plate, log it, undo it', async ({ page }) => {
  await start(page); await page.locator('[data-act=meal][data-k=lunch]').click(); await expect(plate(page).first()).toBeVisible(); const first = await plate(page).first().innerText();
  await page.locator('#plate [data-act=food]').first().click(); await page.locator('#sheet [data-act=swapone]').first().click(); await expect(plate(page).first()).not.toHaveText(first);
  const before = (await plate(page).allInnerTexts()).join(); await tap(page, 'swap'); await expect.poll(async () => (await plate(page).allInnerTexts()).join()).not.toBe(before);
  await tap(page, 'eat'); await expect(page.locator('#plate')).toContainText('Eaten and logged'); await page.locator('#nav a[href="#food"]').click(); await expect(page.locator('#app')).not.toContainText('Nothing yet'); await page.reload(); await expect(page.locator('#app')).not.toContainText('Nothing yet');
});
test('swiping changes the meal', async ({ page, isMobile }) => {
  await start(page); await page.locator('[data-act=meal][data-k=breakfast]').click(); await expect(page.locator('#mt')).toHaveText('Breakfast'); const b = await page.locator('#scene').boundingBox(), y = b.y + b.height * .55;
  if (isMobile) { const c = await page.context().newCDPSession(page), t = (type, x) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }); await t('touchStart', b.x + b.width * .8); for (let i = 1; i < 9; i++) await t('touchMove', b.x + b.width * (.8 - i * .07)); await t('touchEnd'); }
  else { await page.mouse.move(b.x + b.width * .8, y); await page.mouse.down(); await page.mouse.move(b.x + b.width * .3, y, { steps: 8 }); await page.mouse.up(); }
  await expect(page.locator('#mt')).toHaveText('Lunch');
});
test('events say what is known about the food, and filters work', async ({ page }) => {
  await start(page, 'discover'); await expect(page.locator('#ticks')).toContainText('Pizza Social'); await expect(page.locator('#ticks')).toContainText('cost not stated'); await page.getByRole('button', { name: 'Free for sure' }).click(); await expect(page.locator('#ticks')).toContainText('Pizza Social'); await expect(page.locator('#ticks')).not.toContainText('Culture Night');
});
test('a shared plate opens from a link', async ({ page }) => {
  const s = Buffer.from(JSON.stringify({ t: 'plate', u: 'test-north', h: 'Northtest Pine Commons', m: 'lunch', i: [['main', 'Black Bean Burrito', 1]] })).toString('base64url'); await start(page, 's=' + s); await expect(page.locator('#sheet')).toContainText('Black Bean Burrito');
});
test('text in a shared link is never run as code', async ({ page }) => {
  const s = Buffer.from(JSON.stringify({ t: 'plate', u: 'test-north', f: '<img src=x onerror=boom()>', h: '<b>x</b>', m: 'lunch', i: [['main', '<img src=x onerror=boom()>', 1]] })).toString('base64url'); await start(page, 's=' + s); await expect(page.locator('#sheet')).toContainText('<img'); await expect(page.locator('#sheet img[src=x]')).toHaveCount(0);
});
test('install: the app has everything a phone needs', async ({ page, request }) => {
  await start(page); const m = await (await request.get('manifest.webmanifest')).json(); expect(m.name).toBe('myEats'); expect(m.display).toBe('standalone'); expect(m.icons.some(i => i.sizes === '512x512')).toBeTruthy(); expect(m.icons.some(i => /maskable/.test(i.purpose || ''))).toBeTruthy(); for (const i of m.icons) expect((await request.get(i.src)).ok(), i.src).toBeTruthy(); await expect(page.locator('link[rel=apple-touch-icon]')).toHaveCount(1);
});
test('offline: the app opens with the saved menu', async ({ page, context }) => {
  await start(page); await expect(plate(page).first()).toBeVisible(); await page.evaluate(() => navigator.serviceWorker.ready); await page.waitForFunction(async () => (await caches.keys()).some(k => k.startsWith('myeats-shell'))); await page.reload(); await expect(plate(page).first()).toBeVisible();
  await context.setOffline(true); await page.reload(); await expect(plate(page).first()).toBeVisible(); await page.locator('#nav a[href="#discover"]').click(); await expect(page.locator('#ticks')).toContainText('Pizza Social');
});
test('erase removes everything this app saved', async ({ page }) => {
  await start(page, 'settings'); await tap(page, 'wipe'); await tap(page, 'wipeyes'); await expect(page.locator('#big')).toBeVisible(); const left = await page.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('myeats2.') && !/profile/.test(k))); expect(left).toEqual([]);
});
test('works without 3D', async ({ page }) => {
  await page.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; }); await start(page); await expect(plate(page).first()).toBeVisible(); await expect(page.locator('.flat').locator('img, svg, span').first()).toBeAttached();
});
test('the 3D scene rests when it isn’t on screen', async ({ page }) => {
  await start(page); await expect(plate(page).first()).toBeVisible(); await page.locator('#nav a[href="#settings"]').click(); await page.waitForTimeout(600);
  const draws = await page.evaluate(() => new Promise(r => { let n = 0; const P = WebGL2RenderingContext.prototype, d = P.drawElements; P.drawElements = function (...a) { n++; return d.apply(this, a); }; setTimeout(() => r(n), 800); })); expect(draws).toBe(0);
});
test('a school that left myEats sends you back to pick one', async ({ page }) => {
  await page.addInitScript(p => localStorage.setItem('myeats2.profile', JSON.stringify(p)), { ...PROFILE, school: 'no-longer-here' }); await page.goto('./#plate'); await expect(page.getByRole('heading', { level: 1 })).toContainText('Your campus has food'); await expect(page.locator('#plate')).toHaveCount(0);
});
