// Luci, camera, inquadrature, frecce e qualità che si adatta. Usato dalle missioni dopo la gru.
import { THREE, cilindro, vuota } from './utili.js';
import { OrbitControls } from '../vendor/OrbitControls.js';
import { RoomEnvironment } from '../vendor/RoomEnvironment.js';
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
export class Palco {
  constructor(canvas, viste) {
    this.canvas = canvas; this.viste = viste; const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.02;
    this.ratio = Math.min(devicePixelRatio || 1, 1.75); const s = this.s = new THREE.Scene(); s.background = new THREE.Color(0x1d2022); s.fog = new THREE.Fog(0x1d2022, 9, 17); const luce = () => { s.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), .03).texture; }, sveglia = () => { if (!document.hidden) { this.misura(); this.sporca(); } }; luce(); canvas.addEventListener('webglcontextrestored', () => setTimeout(() => { luce(); sveglia(); }, 0)); document.addEventListener('visibilitychange', sveglia); addEventListener('pageshow', sveglia); s.environmentIntensity = .5;
    this.cam = new THREE.PerspectiveCamera(34, 1, .05, 40); const c = this.ctl = new OrbitControls(this.cam, canvas); c.enableDamping = true; c.dampingFactor = .1; c.maxPolarAngle = Math.PI * .497; c.minDistance = .22; c.maxDistance = 6; c.enablePan = false; c.addEventListener('change', () => this.sporca()); c.addEventListener('start', () => { this.volo = null; });
    const l = this.sole = new THREE.DirectionalLight(0xfff2e0, 2.1); l.position.set(-1.8, 4.6, 3.4); l.castShadow = true; l.shadow.mapSize.set(1536, 1536); Object.assign(l.shadow.camera, { left: -2.2, right: 2.2, top: 2.2, bottom: -1.8, near: 1, far: 10 }); l.shadow.bias = -.0005; l.shadow.normalBias = .012; s.add(l); const f = new THREE.DirectionalLight(0xcfe2ff, .5); f.position.set(4, 3, 3); s.add(f);
    this.frecce = new THREE.Group(); s.add(this.frecce); this.lento = this.fot = 0; this.dirty = 2; this.vista('insieme', true); new ResizeObserver(() => this.misura()).observe(canvas.parentElement); this.misura();
  }
  sporca() { this.dirty = 2; }
  misura() { const e = this.canvas.parentElement, w = e.clientWidth, h = e.clientHeight; if (!w || !h) return; this.w = w; this.h = h; this.r.setPixelRatio(this.ratio); this.r.setSize(w, h, false); const era = this.cam.aspect; this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); if (Math.abs(era - this.cam.aspect) > .05) this.vista(this.nome || 'insieme', true); this.sporca(); }
  vista(nome, subito) {                                            // vista = { da, a, largo, alto } oppure funzione che la calcola
    this.nome = nome; let q = this.viste[nome]; if (typeof q === 'function') q = q(); if (!q) return; const T = V(...q.a), dir = V(...q.da).sub(T), tg = Math.tan(this.cam.fov * Math.PI / 360); if (this.h && this.h < 480) T.y += q.alto * .05;
    dir.setLength(Math.min(5.8, Math.max(q.alto / 2 / tg, q.largo / 2 / tg / this.cam.aspect) + .1)); const P = T.clone().add(dir); if (subito) { this.volo = null; this.cam.position.copy(P); this.ctl.target.copy(T); this.ctl.update(); } else this.volo = { a: this.cam.position.clone(), b: P, c: this.ctl.target.clone(), d: T, k: 0 }; this.sporca();
  }
  schermo(p) { const q = p.clone().project(this.cam); return [(q.x + 1) / 2 * this.w, (1 - q.y) / 2 * this.h]; }
  forze(voci, scala = .3 / 3000, grosso = 1) {
    vuota(this.frecce); this.voci = voci || []; for (const f of this.voci) { const L = Math.max(.05, f.n * scala / grosso), m = new THREE.MeshBasicMaterial({ color: f.col, depthTest: false, transparent: true, opacity: .95 }), g = new THREE.Group(), a = cilindro(g, m, .007, L, 0, L / 2, 0), q = cilindro(g, m, .02, .045, 0, L + .02, 0, 'y', 0); for (const o of [a, q]) { o.renderOrder = 10; o.castShadow = o.receiveShadow = false; } const d = f.dir.clone().normalize(); g.quaternion.setFromUnitVectors(V(0, 1), d); g.scale.setScalar(grosso); g.position.copy(f.p); if (f.arriva) g.position.addScaledVector(d, (-L - .045) * grosso); f.testo3 = g.position.clone().addScaledVector(d, L * grosso * (f.arriva ? .1 : .7)); this.frecce.add(g); } this.sporca();
  }
  disegna(dt) {
    if (this.volo) { const v = this.volo; v.k = Math.min(1, v.k + dt / .55); const e = v.k * v.k * (3 - 2 * v.k); this.cam.position.lerpVectors(v.a, v.b, e); this.ctl.target.lerpVectors(v.c, v.d, e); if (v.k >= 1) this.volo = null; this.dirty = 2; }
    this.ctl.update(); if (this.dirty <= 0) return false; this.dirty--; this.r.render(this.s, this.cam);
    if (this.muove) { this.fot++; this.lento += dt; if (this.fot >= 45) { const fps = this.fot / this.lento; if (fps < 26 && this.ratio > .8) { this.ratio = Math.max(.75, this.ratio * .8); this.misura(); } else if (fps < 20 && this.r.shadowMap.enabled) { this.sole.castShadow = false; this.r.shadowMap.enabled = false; } this.fot = this.lento = 0; } } return true;
  }
}
