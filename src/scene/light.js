// One lighting set-up shared by every scene: a soft studio reflected in the food, a warm key and a cool rim.
import * as T from 'three';
export function studio(r, { warm = '#fff1dc', cool = '#ffe3c4', floor = '#d9b48c' } = {}) {
  const s = new T.Scene, add = (c, i, p, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); s.add(m); };
  s.add(new T.Mesh(new T.SphereGeometry(20, 32, 16), new T.ShaderMaterial({ side: T.BackSide, uniforms: { a: { value: new T.Color(cool).multiplyScalar(.34) }, b: { value: new T.Color(floor).multiplyScalar(.2) } }, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 a,b;varying vec3 p;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(-.6,.7,p.y)),1.);}' })));
  add(warm, 7, [7, 7, 4], 3.4, 3.4); add('#ffffff', 3.2, [-9, 4, 3], 1.6, 7); add('#c4d8ff', 4, [-3, 3, -9], 8, 2.4);
  const g = new T.PMREMGenerator(r), t = g.fromScene(s, .03).texture; g.dispose(); return t;
}
export function lamps(scene, shadow = 1024) {
  const k = new T.DirectionalLight('#fff0d8', 3.1); k.position.set(4, 7, 5); if (shadow) { k.castShadow = true; k.shadow.mapSize.set(shadow, shadow); Object.assign(k.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 20 }); k.shadow.bias = -.0006; k.shadow.normalBias = .02; k.shadow.radius = 5; }
  const rim = new T.DirectionalLight('#a9c6ff', 1.7); rim.position.set(-5, 3, -5); scene.add(k, rim, k.target); return { key: k, rim };
}
