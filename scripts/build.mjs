// Builds the website into dist/. Run `npm run build`; add --fixtures to use the made-up test school instead of real data.
import { build } from 'esbuild';
import { transform, browserslistToTargets } from 'lightningcss';
import { calculateClamp } from 'utopia-core';
import browserslist from 'browserslist';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { loadUniversities, works } from './universities.mjs';
import { make } from '../tests/fixtures/make.mjs';

const root = path.resolve(import.meta.dirname, '..'), at = (...p) => path.join(root, ...p), out = at('dist'), fixtures = process.argv.includes('--fixtures');
const read = f => fs.readFileSync(at(f), 'utf8'), mod = f => at('node_modules', f);
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(path.join(out, 'fonts'), { recursive: true });

/* The school directory, straight from universities/<id>/config.json. Test schools only exist in a --fixtures build. */
const list = loadUniversities(at('universities')); if (fixtures) list.push(...loadUniversities(at('tests/fixtures/universities')));
/* The app only offers schools where something really works. The rest wait in universities/ for someone to connect them. */
const shown = list.filter(works);
fs.writeFileSync(at('src/data/universities.json'), JSON.stringify(shown.map(({ $schema, ...u }) => u)));

/* Icons: only the ones the app uses. */
const names = [...new Set(fs.readdirSync(at('src'), { recursive: true }).filter(f => f.endsWith('.js')).flatMap(f => [...read('src/' + f).matchAll(/(?:ic\(|icon: )'([a-z0-9-]+)'/g)].map(m => m[1])).concat('utensils', 'ticket', 'map-pin', 'book-open', 'settings-2', 'coffee', 'sandwich', 'truck', 'megaphone'))];
const own = { github: '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.150-.3 2.350 0 3.500A5.400 5.400 0 0 0 4 9c0 3.500 3 5.500 6 5.500-.39.490-.68 1.050-.85 1.650-.17.600-.22 1.230-.15 1.850v4"/><path d="M9 18c-4.510 2-5-2-7-2"/>' };
fs.writeFileSync(at('src/data/icons.json'), JSON.stringify(Object.fromEntries(names.map(n => [n, own[n] || fs.readFileSync(mod(`lucide-static/icons/${n}.svg`), 'utf8').replace(/<!--.*?-->/s, '').replace(/^[\s\S]*?<svg[^>]*>|<\/svg>\s*$/g, '').replace(/\s+/g, ' ').trim()]))));

const made = await build({ entryPoints: [at('src/app.js')], bundle: true, splitting: true, minify: true, format: 'esm', target: 'es2021', outdir: out, chunkNames: 'chunk-[hash]', legalComments: 'none', metafile: true, loader: { '.png': 'empty' } });

const fonts = { bagel: '@fontsource/bagel-fat-one/files/bagel-fat-one-latin-400-normal', grad: '@fontsource/graduate/files/graduate-latin-400-normal', fig: '@fontsource-variable/figtree/files/figtree-latin-wght-normal' };
for (const [k, f] of Object.entries(fonts)) fs.copyFileSync(mod(f + '.woff2'), path.join(out, 'fonts', k + '.woff2'));
const spring = fs.readFileSync(mod('open-props/easings.min.css'), 'utf8').match(/--ease-spring-2:([^;}]+)/)[1], fluid = (a, b) => calculateClamp({ minSize: a, maxSize: b, minWidth: 360, maxWidth: 1280 }).replace(/^font-size:\s*|;$/g, '');
const css = [fs.readFileSync(mod('modern-normalize/modern-normalize.css'), 'utf8'), fs.readFileSync(mod('leaflet/dist/leaflet.css'), 'utf8').replace(/url\([^)]*\)/g, 'none'), read('src/style.css').replace('--glide:', `--bounce:${spring};--t1:${fluid(44, 76)};--t2:${fluid(28, 33)};--t3:${fluid(21.5, 24)};--glide:`)].join('\n');
fs.writeFileSync(path.join(out, 'style.css'), transform({ filename: 'style.css', code: Buffer.from(css), minify: true, targets: browserslistToTargets(browserslist('last 3 versions, iOS >= 15.4, not dead')) }).code);

fs.cpSync(at('web'), out, { recursive: true });
const splash = fs.existsSync(at('web/splash')) ? fs.readdirSync(at('web/splash')).map(f => { const [w, h, r] = f.replace('.png', '').split('-').map(Number); return `<link rel="apple-touch-startup-image" href="splash/${f}" media="(device-width:${w}px) and (device-height:${h}px) and (-webkit-device-pixel-ratio:${r}) and (orientation:portrait)">`; }).join('\n') : '';
fs.writeFileSync(path.join(out, 'index.html'), read('src/index.html').replace('<!--SPLASH-->', splash));
fs.writeFileSync(path.join(out, '404.html'), '<!DOCTYPE html><meta charset="utf-8"><title>myEats</title><meta http-equiv="refresh" content="0;url=/myeats/"><a href="/myeats/">Go to myEats</a>');
if (fixtures) make(); const data = at(fixtures ? 'tests/fixtures/data' : 'data'); if (fs.existsSync(data)) fs.cpSync(data, path.join(out, 'data'), { recursive: true });

/* The service worker keeps this exact set of files for offline use. */
const files = ['./', ...fs.readdirSync(out, { recursive: true }).map(f => f.split(path.sep).join('/')).filter(f => /\.(js|css|woff2|webp|webmanifest)$|^icon-|^apple/.test(f) && f !== 'sw.js' && !f.startsWith('data/'))].sort();
const version = crypto.createHash('sha1').update(files.filter(f => f !== './').map(f => fs.readFileSync(path.join(out, f))).reduce((h, b) => h + crypto.createHash('sha1').update(b).digest('hex'), fs.readFileSync(path.join(out, 'index.html'), 'utf8'))).digest('hex').slice(0, 10);
fs.writeFileSync(path.join(out, 'sw.js'), read('web/sw.js').replace('__VERSION__', version).replace('__FILES__', JSON.stringify(files)));
const kb = f => Math.round(fs.statSync(path.join(out, f)).size / 1024);
console.log(`Built ${shown.length} of ${list.length} schools, app.js ${kb('app.js')} KB, ${Object.keys(made.metafile.outputs).length} script files, version ${version}`);
