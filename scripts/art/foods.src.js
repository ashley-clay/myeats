// Renders one still picture of every 3D food, for lists and for phones without 3D.
import * as T from 'three';
import { FOOD, make } from '../../src/scene/food3d.js';
import { studio, lamps } from '../../src/scene/light.js';
const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(260, 260); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.NeutralToneMapping;
window.names = Object.keys(FOOD);
window.go = names => { const env = studio(r); return names.map(k => { const s = new T.Scene(); s.environment = env; s.environmentIntensity = .75; lamps(s); s.add(make(k)); const c = new T.PerspectiveCamera(26, 1, .1, 50); c.position.set(1.44, 2.976, 4.416); c.lookAt(0, 0, 0); r.render(s, c); return [k, r.domElement.toDataURL()]; }); };
