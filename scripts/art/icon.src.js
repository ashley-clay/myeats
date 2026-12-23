// Renders the bun on the app icon from the same 3D model the app uses.
import * as T from 'three';
import { bunTop } from '../../src/scene/food3d.js';
import { studio, lamps } from '../../src/scene/light.js';
window.icon = () => {
  const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(1024, 1024); r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.06;
  const s = new T.Scene(); s.environment = studio(r); const l = lamps(s, 0); l.key.position.set(-5, 4.5, 5.5); l.key.intensity = 5;
  const m = bunTop(); m.rotation.set(1.05, .3, -.2); s.add(m); const c = new T.PerspectiveCamera(26, 1, .1, 50); c.position.z = 5.6; r.render(s, c); return r.domElement.toDataURL();
};
