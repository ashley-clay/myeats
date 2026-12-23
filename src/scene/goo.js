// The ketchup button: a liquid shape that reaches for the pointer, drips, and can flood the whole screen.
import { damp, damp2 } from 'maath/easing';
const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FS = `precision highp float;
uniform vec2 R,H,M,C;uniform float D,T,Q,P,F,G,B;
float hash(float n){return fract(sin(n)*43758.5453);}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(hash(i),hash(i+1.),f);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return min(max(q.x,q.y),0.)+length(max(q,0.))-r;}
float map(vec2 p){
  if(G>0.){float w=n1(p.x*.011+3.)*.62+n1(p.x*.024+9.)*.2+n1(p.x*.004)*.4;float e=mix(-R.y*.25,R.y*1.5,G*(.72+w*.45));return e-p.y;}
  vec2 q=p-C;
  if(F>0.){float a=atan(q.y,q.x);float w=sin(a*5.+T*2.)*.09+sin(a*9.-T*3.)*.05+sin(a*3.+1.)*.1;return length(q)-F*(1.+w);}
  q.x+=sin(q.y*.07+T*1.7)*1.6;q.y+=sin(q.x*.035+T*1.3)*(2.2+B*2.)+sin(q.x*.09-T*2.1)*.8;
  float d=box(q,H*(1.-P*vec2(.03,.1)),H.y*(1.-P*.1));
  d=smin(d,length(q-M)-Q,46.);
  float a=fract(T*.17),b=fract(T*.13+.45);
  float ya=H.y-9.+a*a*34.,yb=H.y-8.+b*b*30.;
  d=smin(d,length((q-vec2(-H.x*.42,ya))*vec2(1.,.85))-8.*(1.-a*a),18.);
  d=smin(d,length((q-vec2(H.x*.5,yb))*vec2(1.,.85))-7.*(1.-b*b),17.);
  return d;}
void main(){
  vec2 p=vec2(gl_FragCoord.x,R.y*D-gl_FragCoord.y)/D;
  float d=map(p),aa=1./D;if(d>aa){gl_FragColor=vec4(0.);return;}
  vec2 g=vec2(map(p+vec2(.8,0.))-map(p-vec2(.8,0.)),map(p+vec2(0.,.8))-map(p-vec2(0.,.8)))/1.6;
  float b=(F>0.||G>0.)?46.:H.y*.92,k=clamp(-d/b,0.,1.),z=sqrt(1.-(1.-k)*(1.-k));
  vec3 n=normalize(vec3(g*(1.-z)*1.25,z+.12));
  if(F>0.||G>0.){n.xy+=vec2(n1(p.x*.012+T*.6+p.y*.004)-.5,n1(p.y*.014-T*.5+p.x*.006)-.5)*.16*k;n=normalize(n);}
  vec3 L=normalize(vec3(-.45,-.75,.62)),V=vec3(0.,0.,1.),h=normalize(L+V);
  vec3 c=mix(vec3(.46,.02,.015),vec3(.86,.115,.05),smoothstep(-.35,.95,dot(n,L)));
  c=mix(c,vec3(.95,.2,.08),pow(1.-n.z,2.)*.35);
  c+=vec3(1.,.93,.86)*(pow(max(dot(n,h),0.),70.)*.95+smoothstep(.60,.74,dot(n,normalize(vec3(-.12,-.92,.36))))*.26);
  c+=vec3(1.,.5,.35)*pow(max(dot(n,normalize(vec3(.5,.8,.25))),0.),8.)*.22;
  gl_FragColor=vec4(c,1.)*smoothstep(aa,-aa,d);}`;
function surface(cv) {
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) return null;
  const pr = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(o)); return null; } gl.attachShader(pr, o); }
  gl.linkProgram(pr); gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const u = {}; for (const n of 'R,H,M,C,D,T,Q,P,F,G,B'.split(',')) u[n] = gl.getUniformLocation(pr, n);
  return { gl, draw(v) { gl.viewport(0, 0, cv.width, cv.height); for (const k in u) { const x = v[k] ?? ('RHMC'.includes(k) ? [0, 0] : 0); x.length ? gl.uniform2f(u[k], x[0], x[1]) : gl.uniform1f(u[k], x); } gl.drawArrays(gl.TRIANGLES, 0, 3); } };
}
const PAD = 64, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let cv, sf, btn, raf = 0, last = 0, T = 0, vis = true, io; const s = { m: [0, 0], q: 0, p: 0, b: 0 }, ptr = { x: -999, y: -999, down: 0 };
const mv = e => { ptr.x = e.clientX; ptr.y = e.clientY; };
addEventListener('pointermove', mv, { passive: true }); addEventListener('pointerdown', e => { mv(e); ptr.down = btn?.contains(e.target) ? 1 : 0; }, { passive: true }); addEventListener('touchmove', e => mv(e.touches[0]), { passive: true });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { ptr.down = 0; if (e.pointerType !== 'mouse') ptr.x = -999; }, { passive: true }); addEventListener('touchend', () => { ptr.down = 0; ptr.x = -999; }, { passive: true });
export function attach(el) {
  if (!el) { btn = null; cancelAnimationFrame(raf); raf = 0; return; }
  if (!cv) { cv = document.createElement('canvas'); cv.className = 'goo-c'; cv.setAttribute('aria-hidden', 'true'); sf = surface(cv); }
  if (!sf) return; btn = el; el.prepend(cv); el.classList.add('live'); io?.disconnect(); io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) run(); }); io.observe(el); run();
}
function run() { if (!raf && btn && vis && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } }
document.addEventListener('visibilitychange', run);
function tick(t) {
  raf = 0; if (!btn?.isConnected || !vis || document.hidden) return; const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; T += calm ? 0 : dt;
  const r = btn.getBoundingClientRect(), w = btn.offsetWidth, h = btn.offsetHeight, D = Math.min(2, devicePixelRatio || 1), W = w + PAD * 2, Hh = h + PAD * 2;
  if (cv.width !== Math.round(W * D) || cv.height !== Math.round(Hh * D)) { cv.width = Math.round(W * D); cv.height = Math.round(Hh * D); cv.style.width = W + 'px'; cv.style.height = Hh + 'px'; }
  const x = ptr.x - r.left - w / 2, y = ptr.y - r.top - h / 2, ox = Math.max(0, Math.abs(x) - w / 2), oy = Math.max(0, Math.abs(y) - h / 2), far = Math.hypot(ox, oy), near = far < 95, cx = Math.max(-w / 2 - 38, Math.min(w / 2 + 38, x)), cy = Math.max(-h / 2 - 34, Math.min(h / 2 + 34, y));
  damp2(s.m, near ? [cx, cy] : [Math.sin(T * .6) * w * .3, 0], near ? .13 : .3, dt); damp(s, 'q', near ? (far > 0 ? 17 : h * .42) : 8, .16, dt); damp(s, 'p', ptr.down, .07, dt); damp(s, 'b', near ? 1 : 0, .2, dt);
  sf.draw({ R: [W, Hh], H: [w / 2, h / 2], C: [W / 2, Hh / 2], M: s.m, D, T, Q: s.q, P: s.p, B: s.b }); raf = requestAnimationFrame(tick);
}
/* The flood: ketchup covers the screen, `then` swaps the page underneath, and it slides off the bottom. */
export function flood(x, y, then) {
  const c = document.createElement('canvas'); c.className = 'flood'; const f = !calm && surface(c); if (!f) return then();
  const D = Math.min(1.5, devicePixelRatio || 1), W = innerWidth, H = innerHeight; c.width = W * D; c.height = H * D; document.body.append(c);
  const far = Math.max(...[[0, 0], [W, 0], [0, H], [W, H]].map(([a, b]) => Math.hypot(a - x, b - y))) * 1.35; let t0 = performance.now(), swapped = 0, end = 0; const e = t => t * t * (3 - 2 * t);
  const go = t => { const a = (t - t0) / 1000, k = Math.min(1, a / .72); if (!swapped) f.draw({ R: [W, H], C: [x, y], D, T: T + a, F: 24 + far * e(k) ** 1.3 }); if (k >= 1 && !swapped) { swapped = 1; f.draw({ R: [W, H], C: [x, y], D, T: T + a, F: far * 2 }); then(); requestAnimationFrame(() => requestAnimationFrame(q => { end = q; requestAnimationFrame(go); })); return; }
    if (end) { const g = (t - end) / 1050; f.draw({ R: [W, H], C: [x, y], D, T: T + a, G: Math.max(.001, g * g * .9 + g * .25) }); if (g > 1.05) { c.remove(); f.gl.getExtension('WEBGL_lose_context')?.loseContext(); return; } } requestAnimationFrame(go); };
  requestAnimationFrame(go);
}
