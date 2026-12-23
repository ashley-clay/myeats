// The 3D world: a bun for a moon, sesame seeds for stars, a burger that comes apart, a spiral of school pennants and the floating meals.
import * as T from 'three';
import { damp, damp3 } from 'maath/easing';
import { easeCubicInOut as io, easeBackOut, easeCubicOut as eo } from 'd3-ease';
import alea from 'alea';
import { BURGER, make, seedGeometry } from './food3d.js';
import { studio, lamps } from './light.js';
import { PENNANTS } from '../data/pennants.js';

const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), seg = (p, a, b) => cl((p - a) / (b - a)), mix = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let R, S, cam, host, W = 1, H = 1, narrow = true, mode = '', clock = 0, last = 0, raf = 0, dead = false;
const ptr = { x: 0, y: 0, tx: 0, ty: 0, on: 0, speed: 0, glow: 0 }, view = { p: 0, q: 0, sp: 0 };
export const ok = () => !dead && !!R;

export function init(canvas) {
  try { R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { dead = true; return false; }
  R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1.04; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.setClearColor(0, 0);
  S = new T.Scene; S.environment = studio(R); S.environmentIntensity = 1; lampsIn = lamps(S); cam = new T.PerspectiveCamera(30, 1, .1, 80); cam.position.z = 9;
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; });
  canvas.addEventListener('webglcontextrestored', () => { S.environment = studio(R); play(); });
  const move = e => { const nx = e.clientX / innerWidth * 2 - 1, ny = -(e.clientY / innerHeight) * 2 + 1; ptr.speed = Math.min(1, ptr.speed + Math.hypot(nx - ptr.tx, ny - ptr.ty)); ptr.tx = nx; ptr.ty = ny; ptr.on = 1; };
  addEventListener('pointermove', move, { passive: true }); addEventListener('pointerdown', move, { passive: true }); addEventListener('touchmove', e => { const t = e.touches[0]; t && move(t); }, { passive: true });
  addEventListener('touchend', () => { ptr.on = 0; }, { passive: true }); document.addEventListener('pointerleave', () => { ptr.on = 0; });
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : play()));
  held = !!window.__hold; buildStars(); return true;
}
let lampsIn;
function fit() { if (!host) return; const r = host.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height); narrow = W / H < .85; R.setPixelRatio(Math.max(.75, Math.min(devicePixelRatio || 1, W * H > 9e5 ? 1.5 : 2) * ease)); R.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); }
const vh = () => 2 * cam.position.z * Math.tan(cam.fov * Math.PI / 360), vw = () => vh() * cam.aspect;
let ro, held = false;
export function mount(el, m) { if (!ok()) return; host = el; if (R.domElement.parentNode !== el) el.prepend(R.domElement); ro?.disconnect(); ro = new ResizeObserver(fit); ro.observe(el); mode = m; fit(); for (const k in groups) groups[k].visible = false; if (m === 'story') { ensureStory(); burger.visible = spiral.visible = true; } if (m === 'meal') { ensureMeal(); mealG.visible = true; } if (m === 'one' && oneG) oneG.visible = true; stars.visible = m === 'story' || starOn; play(); }
export function stop() { cancelAnimationFrame(raf); raf = 0; }
export function play() { if (ok() && host && !held && !raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } }
const groups = {};

/* ---------- sesame stars, pushed aside by the pointer or a finger ---------- */
let stars, starOn = true; const SN = 240, sp = [];
function buildStars() {
  const rnd = alea('stars'); stars = new T.InstancedMesh(seedGeometry, new T.MeshStandardMaterial({ roughness: .4, color: '#f0c983', emissive: '#e6b25c', emissiveIntensity: .22 }), SN); stars.frustumCulled = false;
  for (let i = 0; i < SN; i++) sp.push({ x: rnd() * 2 - 1, y: rnd() * 2 - 1, z: -1 - rnd() * 9, s: .014 + rnd() ** 4 * .05, a: rnd() * 6, b: rnd() * 6, w: .2 + rnd() * .8, ox: 0, oy: 0, vx: 0, vy: 0 });
  stars.userData.a = 0; S.add(stars);
}
const D = new T.Object3D;
function tickStars(dt) {
  damp(ptr, 'glow', ptr.on, .25, dt); damp(stars.userData, 'a', starOn ? 1 : 0, .5, dt); const A = stars.userData.a || 0; stars.visible = A > .01; if (!stars.visible) return;
  stars.count = narrow ? 150 : SN; for (let i = 0; i < stars.count; i++) { const s = sp[i], d = (cam.position.z - s.z) * Math.tan(cam.fov * Math.PI / 360), hw = d * cam.aspect * 1.15, hh = d * 1.15; const up = ((s.y + view.sp * (.05 + s.w * .1) + 1) % 2 + 2) % 2 - 1;
    const bx = s.x * hw, by = up * hh, px = ptr.x * d * cam.aspect, py = ptr.y * d, dx = bx + s.ox - px, dy = by + s.oy - py, l = Math.hypot(dx, dy) + .001, reach = d * .34, f = l < reach ? (1 - l / reach) ** 2 * 14 * (ptr.on * .6 + ptr.speed) : 0;
    s.vx += (dx / l * f - s.ox * 5 - s.vx * 3 - dy / l * f * .7) * dt; s.vy += (dy / l * f - s.oy * 5 - s.vy * 3 + dx / l * f * .7) * dt; s.ox += s.vx * dt; s.oy += s.vy * dt;
    D.position.set(bx + s.ox, by + s.oy, s.z); D.rotation.set(s.a + clock * s.w * .5, s.b + clock * s.w * .3, s.a); const nx = (bx + s.ox) / (d * cam.aspect), ny = (by + s.oy) / d, inb = (v, a, b) => seg(v, a - .06, a) * (1 - seg(v, b, b + .06)); let hush = 0; if (mode === 'story') { if (picked >= 0) hush = inb(ny, -.8, .1) * inb(nx, narrow ? -1.1 : -.5, narrow ? 1.1 : .5); else if (view.p < .12) hush = narrow ? inb(ny, .24, .8) : inb(ny, -.42, .6) * inb(nx, -1.1, .02); else hush = narrow ? inb(ny, -.94, -.42) : inb(nx, -1.1, -.05) * inb(ny, -.5, .4); } else if (mode === 'one') hush = inb(ny, -1.2, -.6); else if (mode === 'meal') hush = inb(ny, .55, 1.2) * inb(nx, -.8, .8); D.scale.setScalar(s.s * A * (1 - hush) * (1 + .25 * Math.sin(clock * s.w * 2 + s.a)) * (1 + Math.min(1, Math.hypot(s.vx, s.vy)) * .6)); D.updateMatrix(); stars.setMatrixAt(i, D.matrix); }
  stars.instanceMatrix.needsUpdate = true; ptr.speed *= Math.exp(-dt * 3);
}

/* ---------- burger ---------- */
let burger, tilt, layers = [], glow;
let spiral, flags = [], picked = -1, spin = 0, spinV = 0, showFlags = 0;
function ensureStory() {
  if (burger) return;
  burger = groups.burger = new T.Group; tilt = new T.Group; burger.add(tilt); S.add(burger);
  layers = BURGER.map(([name, f, y], i) => { const g = new T.Group, o = f(); g.add(o); g.userData = { y, i, name, f: 0 }; tilt.add(g); return g; });
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 30, 128, 128, 128); g.addColorStop(0, 'rgba(255,205,120,.5)'); g.addColorStop(.45, 'rgba(255,196,110,.2)'); g.addColorStop(1, 'rgba(255,190,100,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  glow = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), depthWrite: false, transparent: true })); glow.scale.setScalar(5.4); glow.position.z = -1.6; burger.add(glow);
  buildFlags();
}
/* p: 0 moon, .16 the whole burger, .16 to .82 comes apart one layer at a time, 1 back together for the schools */
function tickBurger(dt) {
  const p = view.p, tip = io(seg(p, .02, .15)), open = io(seg(p, .13, .27)) * (1 - io(seg(p, .84, .95))), out = io(seg(view.q, 0, .45));
  const s0 = narrow ? .93 : 1.3, s1 = narrow ? .8 : 1.02, s2 = narrow ? .53 : .64, s3 = 0;
  let s = mix(s0, s1, tip); s = mix(s, s2, open); s = mix(s, s3, out);
  const side = narrow ? 0 : 1.25; const px = mix(narrow ? 0 : 1.95, mix(side * .2, side, open), tip) * (1 - out), py = mix(mix(narrow ? -.62 : -.1, narrow ? .1 : 0, tip), narrow ? .57 : .12, open) * (1 - out) + (narrow ? .12 : 0) * out;
  damp3(burger.position, [px, py + Math.sin(clock * .8) * .04, 0], .12, dt); damp(burger.scale, 'x', s, .12, dt); burger.scale.y = burger.scale.z = burger.scale.x;
  damp(tilt.rotation, 'x', mix(1.32, .3, tip) - ptr.y * .16, .16, dt); damp(tilt.rotation, 'z', mix(-.32, 0, tip) - ptr.x * .06, .2, dt); tilt.rotation.y = mix(.4, 0, tip) + clock * mix(.05, .16, tip) + view.p * 3.2 + ptr.x * .35;
  const act = open > .4 ? cl(Math.floor((p - .25) / .58 * 6), 0, 5) : -1, idx = [6, 5, 4, 3, 2, 1][act] ?? -1; 
  for (const g of layers) { const i = g.userData.i, on = i === idx ? 1 : 0; damp(g.userData, 'f', on, .16, dt); const gap = ((i - 3) * (narrow ? .6 : .7) - .28) * open, f = g.userData.f; g.position.y = g.userData.y + gap + Math.sin(clock * 1.1 + i * 1.3) * .05 * open; g.position.x = Math.sin(clock * .7 + i * 2.1) * .05 * open; const born = i === 6 ? 1 : easeBackOut(seg(p, .03 + (5 - i) * .012, .1 + (5 - i) * .012)); g.visible = born > .01; g.scale.setScalar(Math.max(.001, born) * (1 + f * .2)); if (i === 6) g.position.y -= (1 - tip) * .6; g.rotation.set(Math.sin(clock * .9 + i) * .07 * open + f * .16, f * clock * .5 * 0 + i * .5 * open, Math.cos(clock * .8 + i * 1.7) * .06 * open); }
  glow.material.opacity = (1 - tip * .85) * (1 - out);
  onLayer?.(act); burger.visible = burger.scale.x > .02;
}
let onLayer; export const onAct = f => { onLayer = f; };

/* ---------- pennants ---------- */
const flagGeo = (() => { const g = new T.PlaneGeometry(1.7, .74, 34, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + .85) / 1.7; p.setY(i, p.getY(i) * (1 - u * .9)); } return g; })();
const time = { value: 0 }, gust = { value: 0 };
function flagTex(word, felt, ink) {
  const c = document.createElement('canvas'); c.width = 768; c.height = 334; const x = c.getContext('2d'), rnd = alea(word); x.fillStyle = felt; x.fillRect(0, 0, 768, 334);
  for (let i = 0; i < 2600; i++) { x.fillStyle = rnd() > .5 ? '#ffffff0d' : '#0000000f'; x.fillRect(rnd() * 768, rnd() * 334, 1 + rnd() * 5, 1); }
  x.fillStyle = ink; x.fillRect(0, 0, 40, 334); x.fillStyle = felt; x.fillRect(12, 0, 5, 334);
  let f = 150; x.font = `${f}px Graduate, Georgia, serif`; const room = 540; f = Math.min(150, f * room / x.measureText(word).width); x.textBaseline = 'middle'; x.fillStyle = ink; let px = 74; const k = room / Math.max(room * .72, 1); 
  /* letters shrink toward the tip, the way real pennants are lettered */
  const adv = [...word].map(ch => { x.font = `${f}px Graduate, Georgia, serif`; return x.measureText(ch).width; }), tot = adv.reduce((a, b) => a + b, 0), grow = Math.min(1.3, 560 / tot * 1.12); [...word].forEach((ch, i) => { const u = px / 768, h = Math.min(f * grow, 334 * (1 - u * .9) * .66); x.font = `${h}px Graduate, Georgia, serif`; x.fillText(ch, px, 171); px += x.measureText(ch).width * 1.02; });
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
function flag(def) {
  const m = new T.MeshPhysicalMaterial({ map: flagTex(...def.slice(1)), roughness: .95, side: T.DoubleSide, sheen: .6, sheenRoughness: .8, transparent: true, forceSinglePass: true }), ph = { value: Math.random() * 9 };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, { uT: time, uP: ph, uG: gust }); s.vertexShader = 'uniform float uT,uP,uG;\n' + s.vertexShader.replace('#include <beginnormal_vertex>', 'float u=(position.x+.85)/1.7,wv=u*u*(.13+uG*.16),th=position.x*4.2-uT*3.2+uP;float sl=cos(th)*wv*4.2+sin(th)*2.*u*(.13+uG*.16)/1.7;vec3 objectNormal=normalize(vec3(-sl,0.,1.));').replace('#include <begin_vertex>', 'vec3 transformed=position;transformed.z+=sin(th)*wv;transformed.y+=cos(th*.7)*wv*.25;'); s.uniforms.uF = { value: new T.Color(def[2]) }; s.fragmentShader = 'uniform vec3 uF;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nif(!gl_FrontFacing&&vMapUv.x>.055)diffuseColor.rgb=uF;'); };
  m.userData.felt = def[2]; m.customProgramCacheKey = () => 'flag'; const o = new T.Mesh(flagGeo, m); o.userData = { def, w: 0, k: 0 }; return o;
}
function buildFlags() { spiral = groups.spiral = new T.Group; S.add(spiral); flags = PENNANTS.map((d, i) => { const f = flag(d); f.userData.i = i; spiral.add(f); return f; }); }
let PER = 8; const sf = { v: 0 };
function tickFlags(dt) {
  const inn = io(seg(view.q, .08, .62)); damp(sf, 'v', inn, .2, dt); showFlags = sf.v; spiral.visible = showFlags > .005; if (!spiral.visible) return;
  time.value = clock; gust.value = Math.min(1, Math.abs(spinV) * 1.4 + ptr.speed * .3); spinV *= Math.exp(-dt * 2.2); spin += (spinV + (picked < 0 && !calm ? .16 : 0)) * dt;
  PER = narrow ? 6 : 9; const rad = narrow ? 1.5 : 2.7, pitch = narrow ? 1.12 : 1.18, n = flags.length, turn = spin + view.q * 3.4 + ptr.x * .12; damp(spiral.rotation, 'x', (narrow ? .1 : .08) - ptr.y * .08, .2, dt); spiral.position.y = narrow ? .12 : 0;
  flags.forEach((f, i) => { const sel = i === picked; let a = i / PER * TAU - turn; const span = n / PER * pitch; let y = -(i / PER) * pitch + turn / TAU * pitch; y = ((y + span / 2) % span + span) % span - span / 2;
    const go = eo(cl(showFlags * 1.5 - Math.abs(y) * .1)), away = picked >= 0 && !sel ? 1 : 0; damp(f.userData, 'w', away, .28, dt); damp(f.userData, 'k', sel ? 1 : 0, .22, dt); const w = f.userData.w || 0, k = f.userData.k || 0, r = rad * (1 + w * 1.6 + (1 - go) * 2.4);
    const sx = Math.sin(a) * r, sz = Math.cos(a) * r - (narrow ? .5 : .8); f.position.set(mix(sx, .05, k), mix(y + (1 - go) * -2 + w * Math.sign(y || 1) * 1.6, narrow ? .55 : .72, k), mix(sz, 3.0, k)); let ry = a; f.rotation.set(0, mix(Math.atan2(Math.sin(ry), Math.cos(ry)), Math.sin(clock * .7) * .16 + ptr.x * .3, k), mix(-.06, -.05, k)); f.scale.setScalar(mix(narrow ? .86 : 1.12, narrow ? .74 : 1.3, k) * (go || .001) * (1 - w * .6)); f.material.opacity = cl(go * (1 - w) * cl((1 - seg(f.position.y, narrow ? .6 : .8, narrow ? 1.1 : 1.35)) * (1 - seg(-f.position.y, 1.9, 2.5) * .9) + k) * mix(1, .5, cl(-Math.cos(a) * .9 + .1) * (1 - k))); f.visible = f.material.opacity > .01; });
}
const ray = new T.Raycaster, v2 = new T.Vector2;
export function hit(cx, cy) {
  if (!ok() || !host) return null; const r = host.getBoundingClientRect(); v2.set((cx - r.left) / r.width * 2 - 1, -(cy - r.top) / r.height * 2 + 1); ray.setFromCamera(v2, cam);
  if (mode === 'story' && showFlags > .5) { const h = ray.intersectObjects(flags.filter(f => f.visible))[0]; return h ? { flag: h.object.userData.i, name: h.object.userData.def[0] } : null; }
  if (mode === 'meal') { const m = cur?.items.map(i => i.g); const h = m && ray.intersectObjects(m, true)[0]; if (h) { let o = h.object; while (o && !o.userData.slot) o = o.parent; return o ? { slot: o.userData.slot } : null; } }
  return null;
}
export function pick(i) { picked = i; } export const pickedNow = () => picked;
export function pickCustom(name, felt = '#e5402b', ink = '#ffffff') { ensureStory(); const f = flag([name, name.length > 15 ? name.replace(/\b(University|College)( of)?\b/gi, '').trim().slice(0, 16) : name, felt, ink]); f.userData.i = flags.length; f.userData.w = 1; flags.push(f); spiral.add(f); picked = f.userData.i; }
export function dropCustom() { picked = -1; while (flags.length > PENNANTS.length) { const f = flags.pop(); spiral.remove(f); f.material.map.dispose(); f.material.dispose(); } }
export const fling = d => { spinV = cl(spinV + d, -7, 7); };
export const nudge = d => { spin += d; };
export function story(p, q, s) { view.tp = p; view.tq = q; view.ts = s; }

/* ---------- floating meals ---------- */
let mealG, cur, old = [], plateM, heaven = {}, night = 0; const cache = {};
const rimMat = new T.MeshPhysicalMaterial({ color: '#e5402b', roughness: .2, clearcoat: 1 }); export const rimColor = c => rimMat.color.set(c);
const model = k => { const c = (cache[k] ||= []); const f = c.find(m => !m.parent); if (f) return f; const m = make(k); c.push(m); return m; };
function ensureMeal() {
  if (mealG) return; mealG = groups.meal = new T.Group; S.add(mealG);
  const pts = [[.0001, -.06], [.6, -.06], [.66, -.03], [1.05, .05], [1.3, .13], [1.31, .155], [1.28, .16], [1.04, .085], [.7, .03], [.0001, .02]].map(p => new T.Vector2(...p)); plateM = new T.Mesh(new T.LatheGeometry(new T.SplineCurve(pts).getPoints(60), 96), new T.MeshPhysicalMaterial({ color: '#fdfcfa', roughness: .14, clearcoat: 1, clearcoatRoughness: .06, side: T.DoubleSide })); plateM.receiveShadow = plateM.castShadow = true;
  const rim = new T.Mesh(new T.TorusGeometry(1.215, .034, 12, 96), rimMat); rim.rotation.x = Math.PI / 2; rim.position.y = .128; rim.scale.z = .42; plateM.add(rim);
}
const SLOT = { main: [0, .02, 0, 1.06], s1: [-1.62, .72, -.5, .6], s2: [1.62, .86, -.55, .58], s3: [-1.5, -.86, .55, .52], cup: [1.52, -.72, .6, .56] };
export function meal(list, dir = 1, key = '') {
  ensureMeal(); if (cur?.key === key && key) return; if (cur) { cur.dir = -dir; cur.t = 0; old.push(cur); }
  const g = new T.Group, pl = plateM.clone(), items = list.map(({ slot, kind }, i) => { const m = model(kind), w = new T.Group, h = new T.Group; m.traverse(o => { if (o.material?.userData) o.frustumCulled = false; }); h.add(m); w.add(h); w.userData = { slot, h: m.userData.h }; g.add(w); return { g: w, h, slot, i }; }); g.add(pl); mealG.add(g);
  cur = { g, items, pl, key, t: 0, dir, eat: 0, spin: 0 };
}
export function eat() { if (cur) cur.eating = true; } export function uneat() { if (cur) { cur.eating = false; } }
export function turn(d) { if (cur) cur.sv = cl((cur.sv || 0) + d, -9, 9); }
export function sky(n, st) { night = n; starOn = st; }
function layout(m, dt, leaving) {
  m.t += dt; const e = leaving ? io(cl(m.t / .55)) : easeBackOut.overshoot(1.15)(cl(m.t / .95)), off = leaving ? e * m.dir * (vw() * .5 + 3) : (1 - e) * m.dir * (vw() * .5 + 3); m.sv = (m.sv || 0) * Math.exp(-dt * 2); m.spin += m.sv * dt; damp(m, 'eat', m.eating ? 1 : 0, .32, dt);
  const fitS = Math.min(1.06, vw() / 4.9, vh() / 4.5); m.g.scale.setScalar(fitS); m.g.position.set(off, (vh() - 4.8) * 0 - .12 - Math.abs(off) * .12, 0); m.g.rotation.set(.42 - ptr.y * .14, ptr.x * .3 + off * .12, -off * .05);
  m.pl.position.y = -.42 + Math.sin(clock * .9) * .05; m.pl.rotation.y = m.spin; const E = io(cl(m.eat));
  for (const { g, h, slot, i } of m.items) { const [x, y, z, s] = SLOT[slot], k = clock * .75 + i * 1.7, main = slot === 'main', a = m.spin * .55, late = easeBackOut(cl((m.t - .12 - i * .07) / .7)) * (leaving ? 1 : 1), rx = Math.cos(a) * x + Math.sin(a) * z * 2.4, rz = -Math.sin(a) * x * .55 + Math.cos(a) * z; const yy = main ? -.36 + g.userData.h * s / 2 + .16 + Math.sin(clock * .9 + .4) * .05 : y * (1 + 0) + Math.sin(k) * .1; const sw = E * 5 + i * E;
    g.position.set((rx * Math.cos(sw) - rz * Math.sin(sw)) * (1 - E), mix(yy, -.3, E) + (leaving ? 0 : (1 - late) * 1.6), (rz * Math.cos(sw) + rx * Math.sin(sw)) * (1 - E)); const pop = g.userData.pop = (g.userData.pop || 0) * Math.exp(-dt * 5); g.scale.setScalar(Math.max(.0001, s * (.4 + .6 * late) * (1 - E) * (1 + pop * .25))); h.rotation.set(main ? 0 : .12 + Math.sin(k * .8) * .12, m.spin * 1.2 + clock * (main ? .22 : .3) * (i % 2 ? 1 : -1), main ? 0 : Math.cos(k * .7) * .1); }
}
export function pop(slot) { const i = cur?.items.find(x => x.slot === slot); if (i) i.g.userData.pop = 1; }
/* breakfast has an egg for a sun, lunch an orange, dinner a bun moon */
let oneG, oneM; const O = { v: 0, r: 0, tx: 0, x: .2 };
export function one(kind) { if (!ok()) return; if (!oneG) { oneG = groups.one = new T.Group; S.add(oneG); } oneG.clear(); oneM = model(kind); oneG.add(oneM); O.v = 5; O.s = .3; oneG.visible = true; }
export function turnOne(dx, dy) { O.v = cl(O.v + dx, -14, 14); O.tx = cl(O.tx + dy, -.5, 1.1); }
export const doneOne = () => { oneG?.clear(); };
function tickOne(dt) { if (!oneG) return; O.v = mix(.5, O.v, Math.exp(-dt * 2)); O.r += O.v * dt; damp(O, 'x', .22 + O.tx, .1, dt); damp(O, 's', Math.min(1.75, vw() / 2.6), .16, dt); oneG.rotation.set(O.x, O.r, 0); oneG.position.y = Math.sin(clock) * .05; oneG.scale.setScalar(O.s); }
function tickMeal(dt) { if (cur) layout(cur, dt); old = old.filter(m => { layout(m, dt, true); if (m.t > .7) { for (const { h } of m.items) h.clear(); mealG.remove(m.g); return false; } return true; }); }

/* On a slow phone or computer, draw fewer pixels so the plate stays smooth. */
let ease = 1, slow = 0;
function pace(ms) { if (ms > 500) return; slow = ms > 45 ? slow + 1 : Math.max(0, slow - 1); if (slow > 14 && ease > .4) { ease *= .65; slow = 0; fit(); } }
function loop(t) { raf = requestAnimationFrame(loop); pace(t - last); step(Math.min(.05, (t - last) / 1000 || .016)); last = t; }
export function step(dt) {
  if (!ok() || !host) return; clock += calm ? 0 : dt; damp(ptr, 'x', ptr.tx, .22, dt); damp(ptr, 'y', ptr.ty, .22, dt); if (!ptr.on) { ptr.tx *= Math.exp(-dt * .5); ptr.ty *= Math.exp(-dt * .5); }
  damp(view, 'p', view.tp || 0, .09, dt); damp(view, 'q', view.tq || 0, .1, dt); damp(view, 'sp', view.ts || 0, .12, dt);
  cam.position.x = ptr.x * .16; cam.position.y = ptr.y * .12; cam.lookAt(0, 0, 0); tickStars(dt);
  damp(lampsIn.key, 'intensity', mode === 'story' ? mix(5.6, 3.1, cl(view.p * 6)) : 3.1, .3, dt); if (mode === 'story') { damp3(lampsIn.key.position, view.p < .08 ? [-5, 4.5, 5.5] : [4, 7, 5], .5, dt); tickBurger(dt); tickFlags(dt); } else { damp3(lampsIn.key.position, [4, 7, 5], .3, dt); mode === 'one' ? tickOne(dt) : tickMeal(dt); }
  if (!dry) R.render(S, cam);
}
let dry = false;
export const jump = (n = 90) => { dry = true; for (let i = 0; i < n; i++) step(1 / 30); dry = false; step(.001); };
export const hold = () => { stop(); held = true; };
