// Gru e motore. Ogni pezzo segue le quote della fisica: niente animazioni finte.
import { THREE, mat, scatola, cilindro, anello, tubo, vuota, fra } from './utili.js';
import { DATI as D } from '../missioni/gru-dati.js';
import { braccioDi, FONDO } from '../fisica/gru.js';
const C = D.gru, V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
export const OCCHIO = .60, ZL = .40;                              // altezza dei fori del bilancino sopra il fondo del motore

const RAMPA = [[0, 0x5a7f93], [.25, 0x66c28a], [.51, 0xe8d25a], [.8, 0xf08a4a], [1, 0xff4f42]].map(([t, c]) => [t, new THREE.Color(c)]);
export function coloreSforzo(q, out = new THREE.Color()) { q = Math.min(1, Math.max(0, q)); for (let i = 1; i < RAMPA.length; i++) if (q <= RAMPA[i][0]) return out.copy(RAMPA[i - 1][1]).lerp(RAMPA[i][1], (q - RAMPA[i - 1][0]) / (RAMPA[i][0] - RAMPA[i - 1][0])); return out.copy(RAMPA[4][1]); }

export class Gru3D {
  constructor(s) {
    this.g = new THREE.Group(); s.add(this.g); this.t = new THREE.Group(); this.g.add(this.t);     // g ruota attorno alla ruota anteriore; t riporta l'origine alla colonna
    const t = this.t;
    // base
    scatola(t, mat.telaio, .10, .09, 2 * ZL + .1, 0, .125, 0); scatola(t, mat.telaio, .52, .07, .08, -.28, .125, 0); scatola(t, mat.telaio, .07, .07, .66, -.45, .125, 0);
    scatola(t, mat.zinco, .30, .02, .34, -.50, .17, 0); cilindro(t, mat.acciaio, .022, .52, -.50, .43, 0);
    for (const z of [-.30, .30]) this.ruota(t, -.45, z, .06);
    // colonna e rinforzi
    scatola(t, mat.telaio, .08, 1.44, .08, 0, .88, 0); for (const z of [-.052, .052]) scatola(t, mat.telaio, .13, .2, .012, .01, 1.58, z); cilindro(t, mat.acciaio, .016, .15, 0, C.perno, 0, 'z');
    const r = scatola(t, mat.telaio, .05, .95, .05, -.21, .57, 0); r.rotation.z = -.46; for (const z of [-1, 1]) { const q = scatola(t, mat.telaio, .04, .52, .04, 0, .36, z * .19); q.rotation.x = -z * .72; }
    for (const z of [-ZL, ZL]) scatola(t, mat.telaio, .44, .075, .065, .22, .125, z);
    // maniglione
    tubo(t, mat.scuro, [[-.03, 1.05, -.2], [-.17, 1.10, -.2], [-.2, 1.10, 0], [-.17, 1.10, .2], [-.03, 1.05, .2]], .013);
    scatola(t, mat.scuro, .02, .03, .42, -.045, 1.05, 0);
    // cilindro idraulico
    const [px, py] = C.piedeCilindro; scatola(t, mat.telaio, .08, .08, .09, .06, py - .02, 0); this.piede = V(px, py);
    this.corpo = cilindro(t, mat.rosso, .034, 1); this.stelo = cilindro(t, mat.acciaio, .018, 1); this.testa = cilindro(t, mat.scuro, .038, 1);
    this.leva = new THREE.Group(); this.leva.position.set(px + .05, py + .03, 0); t.add(this.leva); cilindro(this.leva, mat.acciaio, .011, .46, .2, .06, .07, 'x').rotation.z = -Math.PI / 2 + .28; this.leva.rotation.z = .25;
    // manometro sul cilindro
    this.mano = new THREE.Group(); this.mano.position.set(px + .02, py + .16, .10); t.add(this.mano); cilindro(this.mano, mat.scuro, .05, .03, 0, 0, 0, 'z'); cilindro(this.mano, new THREE.MeshStandardMaterial({ color: 0xe9ecea, roughness: .5 }), .043, .032, 0, 0, 0, 'z'); this.ago = scatola(this.mano, mat.rosso, .005, .036, .003, 0, .012, .019, 0); this.ago.geometry.translate(0, .006, 0); this.ago.position.y = 0;
    // braccio
    this.brac = new THREE.Group(); this.brac.position.set(0, C.perno, 0); t.add(this.brac); this.g1 = new THREE.Group(); this.g2 = new THREE.Group(); this.brac.add(this.g1, this.g2); this.g2.position.x = C.attaccoCilindro;
    this.gambe = new THREE.Group(); t.add(this.gambe); this.dischi = new THREE.Group(); t.add(this.dischi);
    this.vernice = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, metalness: .3, roughness: .45 });
    this.catena = new THREE.InstancedMesh(new THREE.TorusGeometry(.013, .0042, 8, 14), mat.acciaio, 70); this.catena.castShadow = true; this.catena.frustumCulled = false; s.add(this.catena);
    this.gancio = new THREE.Group(); s.add(this.gancio); const h = this.gancio; tubo(h, mat.arancio, [[0, .035, 0], [0, .012, 0], [.022, -.006, 0], [.018, -.032, 0], [-.004, -.036, 0], [-.020, -.02, 0]], .0085); cilindro(h, mat.acciaio, .015, .035, 0, .045, 0);
    this.giunto = scatola(s, mat.zinco, .05, .016, 2.6, 0, .004, 0, .004);
    this.sforzi = false; this.base = new THREE.Color(0x2f6f8c);
  }
  ruota(p, x, z, r) { const f = new THREE.Group(); f.position.set(x, 0, z); p.add(f); const w = cilindro(f, mat.gomma, r - .005, .035, 0, r - .005, 0, 'z'); cilindro(f, mat.zinco, r * .5, .037, 0, r - .005, 0, 'z'); for (const s of [-1, 1]) scatola(f, mat.zinco, .03, r + .02, .005, 0, r + .012, s * .024, 0); (this.ruote ??= []).push(w); return f; }
  monta(inc, cfg) {
    this.inc = inc; this.cfg = cfg; const b = braccioDi(cfg.braccio), k = C.attaccoCilindro, H = b.H / 1000, B = b.B / 1000, e = cfg.sfilo;
    // gambe sfilabili
    this.ruote = this.ruote.slice(0, 2); vuota(this.gambe); for (const z of [-ZL, ZL]) { scatola(this.gambe, mat.zinco, cfg.gambe - .06, .052, .045, cfg.gambe / 2 + .04, .125, z); this.ruota(this.gambe, cfg.gambe, z, .055); cilindro(this.gambe, mat.acciaio, .008, .1, .40, .125, z, 'z'); }
    vuota(this.dischi); for (let i = 0; i < cfg.dischi; i++) { const y = .18 + .0275 + i * .055; const d = cilindro(this.dischi, mat.ghisa, .16, .05, -.50, y, 0, 'y', .16, 36); anello(this.dischi, mat.ghisa, .125, .012, -.50, y + .02, 0, 'y'); d.rotation.y = i; }
    // braccio in due tratti: si piega solo dove il momento è massimo
    vuota(this.g1); vuota(this.g2); this.strisce = [];
    const pezzo = (p, da, a, h, l, sfila, off = 0) => { const L = a - da, geo = new THREE.BoxGeometry(L, h, l, Math.max(2, Math.round(L * 40)), 6, 1); geo.translate(da + L / 2 - off, 0, 0); geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 3), 3)); const o = new THREE.Mesh(geo, this.vernice); o.castShadow = o.receiveShadow = true; p.add(o); this.strisce.push([geo, off, h, sfila]); return o; };
    pezzo(this.g1, -.05, k, H, B, 0); pezzo(this.g2, k, .58, H, B, 0, k); const hi = H - .010, bi = B - .010; pezzo(this.g2, .5, e + .02, hi, bi, 1, k);
    const g2 = this.g2; scatola(g2, mat.scuro, .012, H + .01, B + .01, .58 - k, 0, 0, 0); cilindro(g2, mat.acciaio, .009, B + .05, .545 - k, 0, 0, 'z');
    for (const s of C.sfili) if (s < e - .02 && s > .6) cilindro(g2, mat.scuro, .008, bi + .002, s - k, 0, 0, 'z', .008, 12);
    scatola(g2, mat.arancio, .035, hi + .012, bi + .012, e + .03 - k, 0, 0); for (const z of [-1, 1]) scatola(g2, mat.scuro, .05, hi + .07, .008, e - k, -.035, z * (bi / 2 + .005)); cilindro(g2, mat.acciaio, .009, bi + .04, e - k, -hi / 2 - .035, 0, 'z');
    for (const z of [-1, 1]) scatola(g2, mat.telaio, .06, .06, .01, 0, -H / 2 - .012, z * .03); cilindro(g2, mat.acciaio, .011, .1, 0, -H / 2 - .018, 0, 'z'); this.attacco = -H / 2 - .018; this.uscita = -hi / 2 - .035;
    this.colora(0);
  }
  colora(rel) {                                                    // rel = σ all'attacco del cilindro / R_eL
    const k = C.attaccoCilindro, e = this.cfg.sfilo, c = new THREE.Color();
    for (const [geo, off, h] of this.strisce) { const p = geo.attributes.position, q = geo.attributes.color; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + off, m = x < k ? Math.max(0, x / k) : Math.max(0, (e - x) / (e - k)); if (this.sforzi) coloreSforzo(rel * m * Math.abs(p.getY(i)) / (h / 2), c); else c.copy(this.base); q.setXYZ(i, c.r, c.g, c.b); } q.needsUpdate = true; }
  }
  // c = stato del collaudo (o null da ferma)
  posa(c, colonna) {
    const { cfg, inc } = this, alfa = c ? c.alfa : inc.alfa0, fi = c ? c.fi : 0, corsa = c ? c.corsa : 0, psi = c ? c.psi : 0, sc = c ? c.scivolo() : 0;
    this.g.position.set(colonna + cfg.gambe - corsa - sc, 0, 0); this.g.rotation.z = -fi; this.t.position.x = -cfg.gambe;
    this.g1.rotation.z = this.g2.rotation.z = 0; this.brac.rotation.z = alfa; this.g2.rotation.z = -psi;
    for (const w of this.ruote) w.rotation.y = (corsa + sc) / .05;
    const k = C.attaccoCilindro, A = V(k * Math.cos(alfa) - this.attacco * Math.sin(alfa), C.perno + k * Math.sin(alfa) + this.attacco * Math.cos(alfa)), P = this.piede, d = A.clone().sub(P).normalize(), L0 = .62;
    const F = P.clone().addScaledVector(d, L0); fra(this.corpo, P, F); fra(this.testa, P.clone().addScaledVector(d, L0 - .02), P.clone().addScaledVector(d, L0 + .02)); fra(this.stelo, P.clone().addScaledVector(d, L0 - .1), A);
    this.g.updateMatrixWorld(true); this.punta = this.g2.localToWorld(V(cfg.sfilo - k, this.uscita));
    this.giunto.position.x = colonna + cfg.gambe - 1.35; this.giunto.visible = !!c;
    return this.punta;
  }
  catenaFra(a, b) {                                                // maglie alternate, sempre tese fra gancio e foro
    const n = Math.min(70, Math.max(3, Math.round(a.distanceTo(b) / .021))), m = new THREE.Matrix4(), q = new THREE.Quaternion(), r = new THREE.Quaternion(), d = b.clone().sub(a).normalize(); q.setFromUnitVectors(V(0, -1), d);
    for (let i = 0; i < n; i++) { r.setFromAxisAngle(V(0, 1), i % 2 ? Math.PI / 2 : 0); m.compose(a.clone().lerp(b, (i + .5) / n), q.clone().multiply(r), V(.8, 1.35, .8)); this.catena.setMatrixAt(i, m); }
    this.catena.count = n; this.catena.instanceMatrix.needsUpdate = true;
  }
}

export class Motore3D {
  constructor(s) { this.g = new THREE.Group(); this.c = new THREE.Group(); this.g.add(this.c); s.add(this.g); }
  costruisci(inc) {
    this.inc = inc; vuota(this.c); const p = this.c, d = inc.d, bl = inc.grosso ? d * .42 : d * .62;      // lunghezza del blocco
    const x0 = -.08, xm = x0 + bl / 2, x1 = x0 + bl;
    // coppa, basamento, testa
    scatola(p, mat.ghisa, bl * .86, .10, .20, xm, .085, 0, .02); scatola(p, mat.ghisa, bl, .20, .28, xm, .225, 0, .012); scatola(p, mat.allu, bl * .97, .09, .25, xm, .368, 0, .01); scatola(p, mat.scuro, bl * .92, .07, .17, xm, .445, 0, .025);
    cilindro(p, mat.plastica, .028, .03, xm - bl * .28, .49, .02); scatola(p, mat.zinco, bl + .01, .008, .29, xm, .325, 0, 0);
    for (let i = 0; i < 4; i++) { const x = x0 + bl * (.17 + i * .22); tubo(p, mat.alluScuro, [[x, .37, .12], [x, .40, .19], [x, .34, .225]], .017); tubo(p, mat.ruggine, [[x, .36, -.12], [x, .35, -.18], [x, .27, -.20]], .018); cilindro(p, mat.acciaio, .007, .02, x, .485, .05); cilindro(p, mat.alluScuro, .02, .006, x, .22, .143, 'z'); for (const y of [.15, .30]) cilindro(p, mat.acciaio, .008, .01, x + .03, y, .145, 'z', .008, 6); }
    cilindro(p, mat.alluScuro, .03, bl * .8, xm, .335, .235, 'x'); cilindro(p, mat.ruggine, .028, bl * .75, xm, .255, -.205, 'x'); cilindro(p, mat.rosso, .036, .09, xm + bl * .2, .16, .19, 'z');
    // distribuzione e cinghia davanti
    scatola(p, mat.alluScuro, .03, .34, .24, x0 - .012, .28, 0, .01); const px = x0 - .045; const pul = (r, y, z) => { cilindro(p, mat.acciaio, r, .025, px, y, z, 'x'); cilindro(p, mat.scuro, r * .35, .03, px, y, z, 'x'); }; pul(.065, .16, 0); pul(.045, .34, .03); pul(.032, .27, .17);
    const cin = [[.16 - .066, 0], [.13, -.06], [.33, -.02], [.386, .03], [.34, .075], [.30, .185], [.262, .203], [.235, .18], [.11, .045]].map(([y, z]) => [px, y, z]); const cv = new THREE.CatmullRomCurve3(cin.map(q => V(...q)), true, 'catmullrom', .3); const cm = new THREE.Mesh(new THREE.TubeGeometry(cv, 60, .007, 6, true), mat.gomma); p.add(cm);
    cilindro(p, mat.allu, .05, .10, x0 + .04, .27, .19, 'x');
    // campana e cambio
    const xc = x1 + .06, xf = d + .08, R = inc.grosso ? .155 : .12; cilindro(p, mat.allu, .165, .12, xc, .235, 0, 'x', R, 36); anello(p, mat.allu, .163, .012, x1 + .008, .235, 0, 'x'); for (let i = 0; i < 9; i++) cilindro(p, mat.acciaio, .008, .02, x1 + .005, .235 + .163 * Math.sin(i * .698), .163 * Math.cos(i * .698), 'x', .008, 6);
    const lc = xf - xc - .06, xr = xc + .06 + lc / 2; scatola(p, mat.allu, lc, R * 1.55, R * 1.45, xr, .235, 0, .03); for (let i = 1; i < 5; i++) scatola(p, mat.alluScuro, .010, R * 1.62, R * 1.52, xc + .06 + lc * i / 5, .235, 0, .004);
    if (inc.grosso) { scatola(p, mat.ghisa, lc * .5, .15, .17, xr + lc * .1, .225, .17, .02); cilindro(p, mat.acciaio, .035, .06, xr - lc * .2, .215, .19, 'x'); }
    cilindro(p, mat.acciaio, .038, .03, xf + .012, .235, 0, 'x'); cilindro(p, mat.scuro, .012, .1, xr, .235 + R * .8 + .03, 0);
    // piedi esattamente sopra le bilance
    const piede = (x, top) => { scatola(p, mat.scuro, .055, top - .012, .09, x, top / 2 + .003, 0, .004); scatola(p, mat.gomma, .075, .012, .13, x, .006, 0, .003); }; piede(0, .06); piede(d, .235 - R * .7);
    // bilancino forato, con i due tiranti
    const Y = OCCHIO, L = d + .08; scatola(p, mat.zinco, L, .05, .012, d / 2, Y, 0, .004); for (let i = 0; i * .05 <= d + 1e-6; i++) { cilindro(p, mat.scuro, .0095, .014, i * .05, Y, 0, 'z', .0095, 16); }
    const sx = x0 + .05, dx = xc + .04; for (const [a, b, y] of [[-.02, sx, .41], [d + .02, Math.min(d - .02, xr), .235 + R * .74]]) for (const z of [-.010, .010]) { const o = cilindro(p, mat.acciaio, .006, 1); fra(o, V(a, Y - .01, z), V(b, y, z * 6)); }
    this.pallino = new THREE.Group(); p.add(this.pallino); const m = new THREE.Mesh(new THREE.SphereGeometry(.03, 20, 14), new THREE.MeshBasicMaterial({ color: 0x74dcc6, depthTest: false, transparent: true, opacity: .9 })); m.renderOrder = 9; this.pallino.add(m); this.pallino.position.set(inc.xG, OCCHIO - D.altezzaGancio, 0); this.pallino.visible = false;
  }
  occhioDa(x, y, foro, teta) { return V(x, y); }
  // Sugli appoggi: ruota attorno al piede rimasto. Appeso: ruota attorno al foro.
  posa(c, foro, gancioX, gancioY) {
    const d = this.inc.d, xA = this.inc.xA, teta = c ? c.teta : 0, r = -teta, cs = Math.cos(r), sn = Math.sin(r); this.g.rotation.z = r;
    let ex, ey;
    if (!c || c.fase === 'tiro') { const px = teta > 0 ? d : 0; this.g.position.set(xA + px - px * cs, FONDO - px * sn, 0); ex = this.g.position.x + foro * cs - OCCHIO * sn; ey = this.g.position.y + foro * sn + OCCHIO * cs; if (c) { c._dx = ex - gancioX; c._L = gancioY - ey; } }
    else { const q = Math.exp(-(c.alzata + c.corsa) * 20); ex = gancioX + (c._dx || 0) * q; ey = gancioY - c._L; this.g.position.set(ex - foro * cs + OCCHIO * sn, ey - foro * sn - OCCHIO * cs, 0); }
    return V(ex, ey);
  }
}
