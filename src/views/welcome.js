// The first visit: a burger that comes apart as you scroll, a spiral of pennants, then two short questions.
import { animate, stagger, spring } from 'motion';
import Lenis from 'lenis';
import Splitting from 'splitting';
import { DragGesture } from '@use-gesture/vanilla';
import * as stage from '../scene/stage.js';
import * as goo from '../scene/goo.js';
import { S, DIETS, school, setSchool, saveProfile } from '../state.js';
import { $, $$, esc, ic, calm, btn } from '../ui.js';
import { ALLERGENS } from '../../recommendations/rules.js';
import { CUISINES } from '../../recommendations/cuisine.js';
import { UNIVERSITIES, STATUS } from '../data/universities.js';
import { radio, checks, allergyWarning, overall } from './settings.js';

const LAYERS = [['Your whole day, up top', 'Breakfast, lunch and dinner, picked out before you’re even hungry.'], ['Eats the way you eat', 'Vegan, halal, gluten-free, anything. If it doesn’t fit, it stays off your plate.'], ['Fresh off today’s menu', 'It reads what your dining hall is really serving, not a made-up list.'], ['No tears over allergies', 'Tell it once. It leaves out whatever your school’s menu marks.'], ['The extra cheese', 'Campus events that are feeding people, all in one place.'], ['The filling part', 'Calories and protein add themselves up. Or hide the numbers for good.']];
let act = -2, lenis = null, drag = null; export const W = { step: 0 };
export function leave() { lenis?.destroy(); lenis = null; drag?.destroy(); drag = null; }

export function welcome() {
  leave(); document.body.className = 'v-hello s' + W.step; $('#nav').innerHTML = ''; $('#school').hidden = true; goo.attach(null); scrollTo(0, 0);
  if (W.step) return questions();
  act = -2; stage.sky(0, true);
  $('#app').innerHTML = `<div class="hello"></div><section class="hero"><h1 id="big">Your campus has food. You just have to find it.</h1><p>Today’s dining hall menus and free food events, in one place.</p><div class="hc"><button type="button" class="goo" data-act="toschools"><span>Find my school</span></button><a class="lnk" href="https://github.com/ashley-clay/myeats" target="_blank" rel="noopener">${ic('github')}Free and open source</a></div></section>
  <section class="story" id="story"><h2 class="vh">What it does</h2><ol>${LAYERS.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ol></section>
  <section class="schools" id="schools"><div class="pin"><header><h2>Grab your pennant</h2><p>Spin it, then tap your school.</p></header><button type="button" class="find" data-act="findschool">${ic('search')}<span>Or type any college</span></button><div class="won" aria-live="polite"><h2 id="gotn"></h2><p id="gotp"></p><button type="button" class="goo" data-act="enter"><span>Let’s eat</span></button><button type="button" class="lnk" data-act="unpick">Pick a different school</button></div></div></section>`;
  stage.dropCustom(); stage.mount($('.hello'), 'story'); if (!stage.ok()) document.body.classList.add('no3d');
  stage.onAct(a => { if (a === act) return; act = a; $$('.story li').forEach((l, i) => { l.className = i === a ? 'on' : i < a ? 'past' : ''; }); });
  if (!calm.matches) {
    Splitting({ target: '#big', by: 'chars' }); animate('#big .char', { y: [-60, 0], rotate: [-24, 0], opacity: [0, 1] }, { delay: stagger(.014), type: spring, stiffness: 300, damping: 16 });
    animate('.hero>p, .hc', { y: [24, 0], opacity: [0, 1] }, { delay: stagger(.12, { startDelay: .7 }), duration: .6 }); lenis = new Lenis({ autoRaf: true, lerp: .09 });
  }
  goo.attach($('.hero .goo')); scrolled();
  drag = new DragGesture($('.pin'), ({ tap, delta: [dx], velocity: [vx], direction: [sx], last, xy: [x, y], event }) => {
    if (event.target.closest?.('button')) return;
    if (tap) { const h = stage.hit(x, y); if (h?.name && stage.pickedNow() < 0) choose(UNIVERSITIES[h.flag].id); return; }
    if (stage.pickedNow() >= 0) return; stage.nudge(-dx * .0052); if (last) stage.fling(-vx * sx * 2.6);
  }, { filterTaps: true, pointer: { touch: matchMedia('(pointer: coarse)').matches }, axis: 'x' });
  $('.pin').addEventListener('pointermove', e => { if (e.pointerType === 'mouse') $('.pin').style.cursor = stage.pickedNow() < 0 && stage.hit(e.clientX, e.clientY) ? 'pointer' : ''; });
}
function questions() {
  stage.stop(); const P = S.P, [title, sub, body] = [null,
    ['How do you eat?', 'Anything that doesn’t fit stays off your plate.', `${radio('diet', DIETS, P.diet)}<h4>Any allergies?</h4>${checks('allergies', ALLERGENS, P.allergies)}${allergyWarning}`],
    ['What do you love?', 'You can change all of this later.', `${checks('cuisines', CUISINES, P.cuisines)}<label class="fl">Give me more<input name="likes" value="${esc(P.likes)}" placeholder="chicken, pasta, avocado"></label><label class="fl">Never give me<input name="dislikes" value="${esc(P.dislikes)}" placeholder="olives, mushrooms"></label><h4>I want to</h4>${radio('goal', [['balanced', 'Eat balanced'], ['protein', 'Get more protein']], P.goal)}`]][W.step];
  $('#app').innerHTML = `<section class="ask panel"><p class="stp">${W.step} of 2</p><h1>${title}</h1><p class="mute">${sub}</p>${body}<div class="acts">${btn('back', 'Back')}${W.step === 2 ? '<button type="button" class="goo" data-act="finish"><span>Make my plates</span></button>' : btn('next', 'Next', { cls: 'go' })}</div></section>`; goo.attach($('.ask .goo'));
  if (!calm.matches) animate('.ask>*', { y: [30, 0], opacity: [0, 1] }, { delay: stagger(.05), duration: .45, ease: [.2, .8, .2, 1] });
}
export function choose(id, other = '') {
  setSchool(id, other); saveProfile(); const u = school(), i = UNIVERSITIES.findIndex(x => x.id === id), s = $('#schools'); document.documentElement.style.setProperty('--tray', S.P.color); if (!s) return;
  if (i >= 0) stage.pick(i); else { stage.dropCustom(); stage.pickCustom(u.name, u.colors.felt); }
  const y = s.offsetTop + innerHeight * .62; if (scrollY < y) scrollTo(0, y); s.classList.add('got'); $('#gotn').textContent = u.name; $('#gotp').textContent = id === 'other' ? 'Paste today’s menu and you’re set.' : STATUS[overall(u)].join('. '); goo.attach($('#schools .goo'));
  if (!calm.matches) animate('.got .won>*', { y: [40, 0], opacity: [0, 1] }, { delay: stagger(.08, { startDelay: .25 }), type: spring, stiffness: 260, damping: 22 });
}
export function unpick() { stage.dropCustom(); $('#schools')?.classList.remove('got'); goo.attach(null); }
export function toSchools() { const y = $('#schools').offsetTop + innerHeight * .5; lenis ? lenis.scrollTo(y, { duration: 2.6 }) : scrollTo({ top: y, behavior: calm.matches ? 'instant' : 'smooth' }); }
export function scrolled() {
  const st = $('#story'), sc = $('#schools'); if (!st) return; const y = scrollY, h = innerHeight, c = x => Math.max(0, Math.min(1, x));
  const p = c(y / (st.offsetTop + st.offsetHeight - h)), q = c((y - sc.offsetTop + h * .75) / (sc.offsetHeight - h * .25)); stage.story(p, q, y / h); stage.sky(0, p < .86);
  const g = $('.hero .goo'), got = sc.classList.contains('got'); if (!got && y < h * .9 && !g.classList.contains('live')) goo.attach(g); if (got && y < sc.offsetTop - h * .55) unpick();
}
