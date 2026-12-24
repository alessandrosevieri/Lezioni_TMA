// Cuscinetto radiale rigido a sfere, con quote vere, e la piccola pressa per montarlo.
import { THREE, mat, scatola, cilindro, vuota, tela } from './utili.js';
import { coloreSforzo } from './gru3d.js';
import { quotaSfera } from '../fisica/cuscinetti.js';
const V2 = (x, y) => new THREE.Vector2(x, y), giro = (p, m, pti, n = 56, da = 0, arco = Math.PI * 2) => { const o = new THREE.Mesh(new THREE.LatheGeometry(pti.map(q => V2(...q)), n, da, arco), m); o.rotation.z = -Math.PI / 2; o.castShadow = o.receiveShadow = true; p.add(o); return o; };
const lucido = new THREE.MeshStandardMaterial({ color: 0xc3cacd, metalness: .92, roughness: .2, side: THREE.DoubleSide }), gabbiaM = new THREE.MeshStandardMaterial({ color: 0xb08a4a, metalness: .75, roughness: .4 });
// Pista sfogliata: chiazze scure e ruvide
const rovinata = () => new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, metalness: .6, roughness: .6, map: tela(512, 64, (c, w, h) => { c.fillStyle = '#b4babd'; c.fillRect(0, 0, w, h); for (let k = 0; k < 13; k++) { const x = Math.random() * w, y = h * (.3 + Math.random() * .4), r = 7 + Math.random() * 17; for (let i = 0; i < 90; i++) { const a = Math.random() * 6.3, q = r * Math.sqrt(Math.random()), v = 35 + Math.random() * 70 | 0; c.fillStyle = `rgb(${v},${v * .92 | 0},${v * .85 | 0})`; c.fillRect(x + q * Math.cos(a), y + q * Math.sin(a) * .8, 3, 3); } } }) });
export class Cuscinetto3D {
  constructor(p, b, prot, { rotto = false, aperto = false } = {}) {   // aperto: tagliato di un quarto, per vedere dentro
    const ri = b.d / 2000, re = b.D / 2000, w = b.B / 1000, rm = (ri + re) / 2, rb = (re - ri) * .30, h = (re - ri) * .17; Object.assign(this, { rm, rb, re, ri, w }); this.g = new THREE.Group(); p.add(this.g); this.int = new THREE.Group(); this.est = new THREE.Group(); this.sf = new THREE.Group(); this.g.add(this.int, this.est, this.sf);
    const gola = (r, s) => { const o = []; for (let i = 0; i <= 8; i++) { const a = (i / 8 - .5) * 1.9; o.push([r + s * rb * (1 - Math.cos(a)) * .9, rb * Math.sin(a)]); } return o; }, da = aperto ? Math.PI * .5 : 0, ar = aperto ? Math.PI * 1.5 : Math.PI * 2, mp = rotto ? rovinata() : lucido, gi = rm - rb, ge = rm + rb;
    giro(this.int, lucido, [[gi + h * .4, -w / 2 * .96], [ri + .0006, -w / 2], [ri, -w / 2 + .001], [ri, w / 2 - .001], [ri + .0006, w / 2], [gi + h * .4, w / 2 * .96]]); giro(this.int, mp, [[gi + h * .4, -w / 2 * .96], ...gola(gi, 1), [gi + h * .4, w / 2 * .96]]);
    giro(this.est, lucido, [[ge - h * .4, -w / 2 * .96], [re - .0006, -w / 2], [re, -w / 2 + .001], [re, w / 2 - .001], [re - .0006, w / 2], [ge - h * .4, w / 2 * .96]], 56, da, ar); giro(this.est, mp, [[ge - h * .4, -w / 2 * .96], ...gola(ge, -1), [ge - h * .4, w / 2 * .96]], 56, da, ar);
    this.n = Math.max(7, Math.min(11, Math.floor(Math.PI * 2 * rm / (rb * 2.55)))); this.sfere = []; for (let i = 0; i < this.n; i++) { const m = new THREE.MeshStandardMaterial({ color: 0xd5dadc, metalness: .85, roughness: .14 }), o = new THREE.Mesh(new THREE.SphereGeometry(rb * .985, 22, 16), m); o.castShadow = true; const a = i / this.n * Math.PI * 2; o.position.set(0, rm * Math.cos(a), rm * Math.sin(a)); o.userData.a = a; this.sf.add(o); this.sfere.push(o); }
    for (const s of [-1, 1]) for (let i = 0; i < this.n; i++) { const a = (i + .5) / this.n * Math.PI * 2, o = scatola(this.sf, gabbiaM, .0012, rb * .5, rm * Math.PI * 2 / this.n - rb * 1.5, s * rb * .32, rm * Math.cos(a), rm * Math.sin(a), 0); o.rotation.x = a; }
    if (prot && !aperto) for (const s of [-1, 1]) { const m = prot === '2RS' ? new THREE.MeshStandardMaterial({ color: 0x23272b, roughness: .8 }) : mat.zinco; giro(this.est, m, [[gi + h * .55, s * w * .43], [ge - h * .3, s * w * .45], [ge - h * .3, s * w * .43]]); }
  }
  // ang: rotazione dell'anello interno; carico: direzione (angolo y→z) e colore; danno 0..1
  posa(ang, { dir = null, livello = 0, danno = 0 } = {}) { this.int.rotation.x = ang; const s = ang * .4; this.sf.rotation.x = s; const c = new THREE.Color(); for (const o of this.sfere) { const m = o.material; if (dir == null) m.color.set(danno > .85 ? 0x6b4a3a : 0xd5dadc), m.metalness = .85; else { coloreSforzo(livello * quotaSfera(o.userData.a + s - dir), c); m.color.copy(c); m.metalness = .15; } } }
}
// Pressa da banco: spinge una boccola sul cuscinetto, che scende sull'albero fino allo spallamento
export class Pressa {
  constructor(s, x, z) {
    const g = this.g = new THREE.Group(); g.position.set(x, 0, z); s.add(g); scatola(g, mat.telaio, .46, .04, .36, 0, .74, 0); for (const a of [-1, 1]) { scatola(g, mat.telaio, .05, .72, .05, a * .19, .36, -.1); scatola(g, mat.telaio, .05, .72, .05, a * .19, .36, .1); scatola(g, mat.telaio, .05, .56, .07, a * .17, 1.04, 0); } scatola(g, mat.telaio, .42, .07, .10, 0, 1.33, 0); cilindro(g, mat.rosso, .036, .14, 0, 1.24, 0); this.stelo = cilindro(g, mat.acciaio, .018, .2, 0, 1.12, 0); scatola(g, mat.scuro, .16, .03, .13, 0, .775, 0);
    this.leva = new THREE.Group(); this.leva.position.set(.03, 1.32, .06); g.add(this.leva); cilindro(this.leva, mat.arancio, .008, .26, .13, 0, .02, 'x'); this.pezzo = new THREE.Group(); g.add(this.pezzo);
  }
  prepara(b, prot, su) {                                            // su: 'interno' | 'esterno' | 'gabbia' | null
    vuota(this.pezzo); const r = b.d / 2000, w = b.B / 1000, k = this.k = 1.7; this.b = b; const P = this.pezzo; P.position.set(0, .79, 0); P.scale.setScalar(k); cilindro(P, mat.acciaio, r + .006, .03, 0, .015, 0, 'y', r + .006, 40); cilindro(P, lucido, r, .10, 0, .065, 0, 'y', r, 40); this.spalla = .03 + w / 2; this.alto = .108 + w / 2;
    this.cu = new Cuscinetto3D(P, b, prot, { aperto: true }); this.cu.g.rotation.z = Math.PI / 2; this.boc = new THREE.Group(); P.add(this.boc); if (su) { const [a, c] = su === 'interno' ? [r + .0004, this.cu.rm - this.cu.rb * .95] : su === 'esterno' ? [this.cu.rm + this.cu.rb * .95, b.D / 2000 - .0004] : [this.cu.rm - this.cu.rb * .5, this.cu.rm + this.cu.rb * .5], h = .06; const o = new THREE.Mesh(new THREE.LatheGeometry([[a, 0], [c, 0], [c, h], [a, h], [a, 0]].map(q => V2(...q)), 48), mat.zinco); o.castShadow = true; this.boc.add(o); cilindro(this.boc, mat.zinco, Math.max(c, .02), .01, 0, h + .005, 0, 'y'); }
    this.posa(0, 0);
  }
  posa(s, f) { if (!this.b) return; const w = this.b.B / 1000, y = this.alto + (this.spalla - this.alto) * s; this.cu.g.position.y = y; this.boc.position.y = y + w / 2 + (f > 0 || s > 0 ? 0 : .012); const top = .79 + (this.boc.position.y + .07) * this.k; this.stelo.position.y = top + .1; this.leva.rotation.z = .55 - f * .9; }
}

// Banchetto dove si guardano i pezzi da vicino: l'anello rotto smontato, oppure i due cuscinetti con le sfere caricate
export class Banchetto {
  constructor(s, x, z) { const g = this.g = new THREE.Group(); g.position.set(x, 0, z); s.add(g); scatola(g, mat.scuro, .74, .03, .34, 0, .885, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) scatola(g, mat.telaio, .04, .87, .04, a * .33, .435, b * .13); this.p = new THREE.Group(); g.add(this.p); this.cu = {}; g.visible = false; }
  smontato(b) {                                                    // anello esterno tagliato a metà e anello interno sfilato
    vuota(this.p); this.cu = {}; const k = .15 / (b.D / 2000), ri = b.d / 2000, re = b.D / 2000, w = b.B / 1000, rm = (ri + re) / 2, rb = (re - ri) * .30, h = (re - ri) * .17, gi = rm - rb, ge = rm + rb, gola = (r, s) => { const o = []; for (let i = 0; i <= 10; i++) { const a = (i / 10 - .5) * 1.9; o.push([r + s * rb * (1 - Math.cos(a)) * .9, rb * Math.sin(a)]); } return o; }, bw = w / 2 * .96;
    const E = new THREE.Group(); E.scale.setScalar(k); E.position.set(-.165, .90 + w / 2 * k, 0); this.p.add(E); const e1 = [[ge - h * .4, -bw], [re, -w / 2], [re, w / 2], [ge - h * .4, bw]], pe = [[ge - h * .4, -bw], ...gola(ge, -1), [ge - h * .4, bw]]; for (const [m, q] of [[lucido, e1], [rovinata(), pe]]) { const o = giro(E, m, q, 48, Math.PI / 2, Math.PI); o.rotation.z = 0; }
    const sez = new THREE.Shape([...pe, ...e1.slice(1, 3).reverse()].map(q => V2(...q))); for (const a of [-1, 1]) { const o = new THREE.Mesh(new THREE.ShapeGeometry(sez), new THREE.MeshStandardMaterial({ color: 0x9aa2a6, metalness: .5, roughness: .55, side: THREE.DoubleSide })); if (a < 0) o.rotation.y = Math.PI; E.add(o); }
    const I = new THREE.Group(); I.scale.setScalar(k); I.position.set(.17, .90 + w / 2 * k, .02); this.p.add(I); for (const [m, q] of [[lucido, [[gi + h * .4, -bw], [ri, -w / 2], [ri, w / 2], [gi + h * .4, bw]]], [rovinata(), [[gi + h * .4, -bw], ...gola(gi, 1), [gi + h * .4, bw]]]]) giro(I, m, q).rotation.z = 0;
    for (let i = 0; i < 4; i++) { const o = new THREE.Mesh(new THREE.SphereGeometry(rb * k, 24, 18), lucido); o.castShadow = true; o.position.set(-.165 + (i - 1.5) * rb * k * 2.15, .90 + rb * k, .10); this.p.add(o); }
  }
  coppia(bA, bB, rotto) {                                          // A e B in piedi, asse verso chi guarda, stessa scala
    vuota(this.p); this.cu = {}; const k = .15 / (Math.max(bA.D, bB.D) / 2000); for (const [s, b, x] of [['A', bA, -.18], ['B', bB, .18]]) { const q = new THREE.Group(); q.position.set(x, .905 + b.D / 2000 * k, 0); q.scale.setScalar(k); q.rotation.y = Math.PI / 2; this.p.add(q); this.cu[s] = new Cuscinetto3D(q, b, '', { rotto: rotto === s }); cilindro(q, mat.acciaio, b.d / 2000 - .0002, .03, 0, 0, 0, 'x', b.d / 2000 - .0002, 40); for (const a of [-1, 1]) scatola(this.p, mat.telaio, .03, .022, .09, x + a * b.D / 2000 * k * .42, .911, 0); }
  }
}
