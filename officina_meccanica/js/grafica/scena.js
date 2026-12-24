// Scena, luci, inquadrature, frecce delle forze e segni sopra la scena.
import { THREE, mat, cilindro, vuota, fra } from './utili.js';
import { OrbitControls } from '../vendor/OrbitControls.js';
import { RoomEnvironment } from '../vendor/RoomEnvironment.js';
import { officina, veicolo } from './officina3d.js';
import { Gru3D, Motore3D, OCCHIO } from './gru3d.js';
import { DATI as D } from '../missioni/gru-dati.js';
import { FONDO, momentoStabilizzante } from '../fisica/gru.js';
const C = D.gru, V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const VISTE = { insieme: [[-.75, 1.75, 4.3], [.05, .88, 0]], lato: [[.0, 1.0, 4.6], [.0, .9, 0]], fronte: [[-3.6, 1.9, 2.2], [.1, .85, 0]], caduta: [[-1.35, 1.75, 4.9], [-.5, .85, 0]], fuori: [[-1.9, 1.75, 4.6], [-1.15, .9, 0]], vicino: [[.25, 1.35, 2.5], [.45, .85, 0]] };

export class Scena {
  constructor(canvas, segni) {
    this.canvas = canvas; this.segni = segni; const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.02;
    this.ratio = Math.min(devicePixelRatio || 1, 1.75); const s = this.s = new THREE.Scene(); s.background = new THREE.Color(0x1d2022); s.fog = new THREE.Fog(0x1d2022, 9, 17);
    const luce = () => { s.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), .03).texture; }, sveglia = () => { if (!document.hidden) { this.misura(); this.sporca(); } }; luce(); canvas.addEventListener('webglcontextrestored', () => setTimeout(() => { luce(); sveglia(); }, 0)); document.addEventListener('visibilitychange', sveglia); addEventListener('pageshow', sveglia); s.environmentIntensity = .5;
    this.cam = new THREE.PerspectiveCamera(34, 1, .1, 40); const c = this.ctl = new OrbitControls(this.cam, canvas); c.enableDamping = true; c.dampingFactor = .1; c.maxPolarAngle = Math.PI * .497; c.minDistance = 1.2; c.maxDistance = 9; c.enablePan = false; c.addEventListener('change', () => this.sporca()); c.addEventListener('start', () => { this.volo = null; });
    const sole = this.sole = new THREE.DirectionalLight(0xfff2e0, 2.1); sole.position.set(-2.2, 5.2, 3.6); sole.castShadow = true; sole.shadow.mapSize.set(1536, 1536); Object.assign(sole.shadow.camera, { left: -3.4, right: 3.2, top: 3, bottom: -2.2, near: 1, far: 11 }); sole.shadow.bias = -.0006; sole.shadow.normalBias = .02; s.add(sole);
    const f = new THREE.DirectionalLight(0xcfe2ff, .5); f.position.set(4, 3, 3); s.add(f);
    this.stanza = officina(s); this.gru = new Gru3D(s); this.motore = new Motore3D(s); this.frecce = new THREE.Group(); s.add(this.frecce);
    this.nastro = cilindro(s, new THREE.MeshBasicMaterial({ color: 0x74dcc6, depthTest: false }), .006, 1); this.nastro.renderOrder = 8; this.nastro.castShadow = false; this.nastro.visible = false;
    this.lento = 0; this.fot = 0; this.dirty = 2; this.et = {}; this.vista('insieme', true);
    new ResizeObserver(() => this.misura()).observe(canvas.parentElement); this.misura();
  }
  sporca() { this.dirty = 2; }
  misura() { const e = this.canvas.parentElement, w = e.clientWidth, h = e.clientHeight; if (!w || !h) return; this.w = w; this.h = h; this.r.setPixelRatio(this.ratio); this.r.setSize(w, h, false); const era = this.cam.aspect; this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); if (Math.abs(era - this.cam.aspect) > .05) this.vista(this.nome || 'insieme', true); this.sporca(); }
  vista(nome, subito) {
    this.nome = nome; const [p, t] = VISTE[nome], T = V(...t), P0 = V(...p); if (nome === 'fuori') { const dx = this.colonna - 1.35 - T.x; T.x += dx; P0.x += dx; } if (nome !== 'vicino' && this.h && this.h < 480) { T.y += .13; P0.y += .13; } const dir = P0.sub(T), largh = nome === 'vicino' ? 1.75 : 3.15, alt = nome === 'vicino' ? 1.3 : 2.55, tg = Math.tan(this.cam.fov * Math.PI / 360);
    dir.setLength(Math.min(8.5, Math.max(alt / 2 / tg, largh / 2 / tg / this.cam.aspect) + .35)); const P = T.clone().add(dir);
    if (subito) { this.cam.position.copy(P); this.ctl.target.copy(T); this.ctl.update(); } else this.volo = { a: this.cam.position.clone(), b: P, c: this.ctl.target.clone(), d: T, k: 0 }; this.sporca();
  }
  incarico(inc) { if (this.auto) { this.s.remove(this.auto); this.auto.traverse(o => o.geometry?.dispose()); } this.inc = inc; this.auto = veicolo(this.s, inc); this.motore.costruisci(inc); this.sporca(); }
  // Posizione della gru: si accosta finché può; se non arriva, il gancio resta corto.
  colloca(cfg) { const r = cfg.sfilo * Math.cos(this.inc.alfa0), ideale = this.inc.xA + cfg.foro - r, p = Math.min(ideale, -C.distanzaMinima, this.inc.ostacolo - C.ingombroRuota - cfg.gambe); return { colonna: p, manca: ideale - p }; }
  monta(cfg) { this.cfg = cfg; this.gru.monta(this.inc, cfg); this.posa(null); }
  posa(c) {
    const { colonna, manca } = this.colloca(this.cfg); this.colonna = colonna; const h = this.gru.posa(c, colonna), gx = h.x, gy = h.y - .078;
    const o = this.motore.posa(c, this.cfg.foro, gx, gy); const libero = !c && manca > .012;
    const fine = libero ? V(gx, Math.max(o.y + .10, .5)) : o; this.gru.gancio.position.set(fine.x, fine.y + .032, 0); this.gru.catenaFra(h, V(fine.x, fine.y + .095)); this.occhio = o; this.gancioP = fine;
    this.mancaMm = manca * 1000; this.sporca();
  }
  punti() {
    const p = this.colonna, c = this.cfg, i = this.inc, a = i.alfa0, k = C.attaccoCilindro;
    return { C: V(p, 1.60, .06), K: V(p + k * Math.cos(a), 1.6 + k * Math.sin(a), .05), H: V(p + c.sfilo * Math.cos(a), 1.6 + c.sfilo * Math.sin(a), .05), W: V(p + c.gambe, .055, .43), Z: V(p - .5, .30, .16), G: V(p + C.baricentro, C.altezzaBaricentro, .04), A: V(i.xA, .478, .09), B: V(i.xA + i.d, .478, .09) };
  }
  tendiNastro(a, b) { const v = !!(a && b); this.nastro.visible = v; if (v) { const P = this.punti(), A = P[a].clone(), B = P[b].clone(); if (!('CKH'.includes(a) && 'CKH'.includes(b))) { const y = Math.max(A.y, B.y); if ('AB'.includes(a)) ; else { A.y = B.y = Math.min(A.y, B.y); } } A.z = B.z = Math.max(A.z, B.z); fra(this.nastro, A, B); this.mezzo = A.add(B).multiplyScalar(.5); } this.sporca(); }
  // Frecce proporzionali: 2000 N = 0,5 m
  forze(voci) { vuota(this.frecce); this.voci = voci || []; for (const f of this.voci) { const L = Math.max(.05, f.n / 2000 * .5), m = new THREE.MeshBasicMaterial({ color: f.col, depthTest: false, transparent: true, opacity: .95 }), g = new THREE.Group(), su = f.su ? 1 : -1; const a = cilindro(g, m, .011, L, 0, su * L / 2, 0), q = cilindro(g, m, .032, .075, 0, su * (L + .03), 0, 'y', 0); if (!f.su) q.rotation.z = Math.PI; for (const o of [a, q]) { o.renderOrder = 10; o.castShadow = o.receiveShadow = false; } if (f.verso) { g.position.copy(f.p); g.position.y += f.su ? -L - .07 : L + .07; } else g.position.copy(f.p); f.testo3 = g.position.clone().add(V(0, su * L * .5, 0)); this.frecce.add(g); } this.sporca(); }
  schermo(p) { const q = p.clone().project(this.cam); return [(q.x + 1) / 2 * this.w, (1 - q.y) / 2 * this.h]; }
  disegna(dt) {
    if (this.volo) { const v = this.volo; v.k = Math.min(1, v.k + dt / .55); const e = v.k * v.k * (3 - 2 * v.k); this.cam.position.lerpVectors(v.a, v.b, e); this.ctl.target.lerpVectors(v.c, v.d, e); if (v.k >= 1) this.volo = null; this.dirty = 2; }
    this.ctl.update(); if (this.dirty <= 0) return false; this.dirty--;
    this.r.render(this.s, this.cam);
    // qualità che si riduce da sola sui telefoni lenti
    if (this.muove) { this.fot++; this.lento += dt; if (this.fot >= 45) { const fps = this.fot / this.lento; if (fps < 26 && this.ratio > .8) { this.ratio = Math.max(.75, this.ratio * .8); this.misura(); } else if (fps < 20 && this.r.shadowMap.enabled) { this.sole.castShadow = false; this.r.shadowMap.enabled = false; } this.fot = this.lento = 0; } }
    return true;
  }
}
export function forzeStatiche(sc, inc, cfg, c) {
  const g = D.g, P = inc.massa * g * (c ? c.lambda * c.n : 1), Pz = cfg.dischi * C.massaDisco * g, Pg = C.massa * g, gr = sc.gru.g, T = (x, y, z = 0) => gr.localToWorld(new THREE.Vector3(x - cfg.gambe, y, z));
  const r = sc.gru.punta.x - gr.position.x, stab = momentoStabilizzante(cfg.gambe, cfg.dischi), dietro = Math.max(0, (stab - P * r) / (cfg.gambe + C.ruotaDietro)), davanti = P + Pz + Pg - dietro;
  const cade = c && c.fi > .02;
  const v = [{ n: P, p: sc.gru.punta, col: 0xff7d6b, t: 'carico' }, { n: Pg, p: T(C.baricentro, C.altezzaBaricentro), col: 0x66c28a, t: 'gru' }, ...(cade ? [] : [{ n: davanti, p: T(cfg.gambe, 0, .42), su: 1, col: 0xf0f1ef, t: 'ruote anteriori' }])];
  if (Pz) v.push({ n: Pz, p: T(-C.zavorra, .3), col: 0x66c28a, t: 'zavorra' }); if (dietro > 20 && !cade) v.push({ n: dietro, p: T(-C.ruotaDietro, 0, .32), su: 1, col: 0xf0f1ef, t: 'ruote posteriori' }); return v;
}
