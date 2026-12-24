// Il locale e il veicolo aperto sul lato verso di noi, così il motore si vede sempre.
import { THREE, mat, scatola, cilindro, anello, tubo, profilo, tela } from './utili.js';
export function officina(s) {
  const g = new THREE.Group(); s.add(g);
  const pav = tela(1024, 1024, (c, w, h) => { c.fillStyle = '#6d7070'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { const v = 96 + Math.random() * 34 | 0; c.fillStyle = `rgba(${v},${v + 2},${v},.35)`; c.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1 + Math.random() * 3); }
    for (let i = 0; i < 16; i++) { const x = Math.random() * w, y = Math.random() * h, r = 15 + Math.random() * 60, q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(35,34,32,.30)'); q.addColorStop(1, 'rgba(35,34,32,0)'); c.fillStyle = q; c.fillRect(x - r, y - r, 2 * r, 2 * r); } });
  pav.wrapS = pav.wrapT = THREE.RepeatWrapping; pav.repeat.set(3, 2);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(16, 11), new THREE.MeshStandardMaterial({ map: pav, roughness: .72, metalness: .05 })); p.rotation.x = -Math.PI / 2; p.position.set(0, 0, 1.4); p.receiveShadow = true; g.add(p);
  for (const z of [-1.35, 1.35]) { const l = new THREE.Mesh(new THREE.PlaneGeometry(7.4, .07), new THREE.MeshStandardMaterial({ color: 0xc9a63a, roughness: .8 })); l.rotation.x = -Math.PI / 2; l.position.set(.2, .003, z); l.receiveShadow = true; g.add(l); }
  // parete
  const parete = tela(1024, 512, (c, w, h) => { c.fillStyle = '#8f9692'; c.fillRect(0, 0, w, h); c.fillStyle = '#4d5a5c'; c.fillRect(0, h * .62, w, h); c.fillStyle = '#39454a'; c.fillRect(0, h * .615, w, 5);
    for (let i = 0; i < 2500; i++) { c.fillStyle = `rgba(20,22,22,${Math.random() * .05})`; c.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 6, 2); } });
  const w = new THREE.Mesh(new THREE.PlaneGeometry(16, 4.4), new THREE.MeshStandardMaterial({ map: parete, roughness: .9 })); w.position.set(0, 2.2, -2.5); w.receiveShadow = true; g.add(w);
  // finestroni luminosi
  for (const x of [-3.9, 2.6]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(1.9, .95), new THREE.MeshBasicMaterial({ color: 0xc8dbe0 })); f.position.set(x, 3.05, -2.49); g.add(f); for (let i = -1; i < 3; i++) scatola(g, mat.scuro, .04, 1, .05, x - .47 + i * .63 - .02, 3.05, -2.47, 0); scatola(g, mat.scuro, 2, .05, .05, x, 3.53, -2.47, 0); scatola(g, mat.scuro, 2, .05, .05, x, 2.57, -2.47, 0); }
  // pannello attrezzi
  scatola(g, mat.scuro, 1.7, .95, .04, -1.0, 1.85, -2.46);
  for (let i = 0; i < 8; i++) { const x = -1.68 + i * .19, l = .22 + i * .05; scatola(g, mat.acciaio, .026, l, .012, x, 1.95 - i * .012, -2.42); cilindro(g, mat.acciaio, .034, .014, x, 1.95 + l / 2 - i * .012, -2.42, 'z'); cilindro(g, mat.acciaio, .03, .014, x, 1.95 - l / 2 - i * .012, -2.42, 'z'); }
  // banco con morsa
  scatola(g, mat.legno, 1.9, .06, .6, -3.1, .88, -2.1); for (const x of [-3.95, -2.25]) scatola(g, mat.telaio, .07, .86, .5, x, .43, -2.1); scatola(g, mat.telaio, .6, .5, .5, -2.7, .58, -2.1); for (const y of [.45, .62, .78]) scatola(g, mat.zinco, .3, .02, .02, -2.7, y, -1.84);
  scatola(g, mat.ghisa, .16, .1, .2, -3.4, .96, -1.95); scatola(g, mat.ghisa, .16, .09, .05, -3.4, 1.05, -2.0); scatola(g, mat.ghisa, .16, .09, .05, -3.4, 1.05, -1.88); cilindro(g, mat.acciaio, .012, .24, -3.4, 1.0, -1.74, 'z');
  // estintore e armadio
  cilindro(g, mat.rosso, .08, .46, .65, .62, -2.36); cilindro(g, mat.scuro, .03, .08, .65, .89, -2.36);
  scatola(g, mat.telaio, 1.1, 1.75, .45, 3.9, .88, -2.2, .02); scatola(g, mat.scuro, .012, 1.65, .01, 3.9, .88, -1.97, 0);
  // rastrelliera dei bracci
  const r = new THREE.Group(); r.position.set(-1.0, .55, -2.3); g.add(r); for (const x of [-.75, .75]) { scatola(r, mat.scuro, .05, 1.1, .05, x, 0, -.1); for (let i = 0; i < 6; i++) scatola(r, mat.scuro, .04, .02, .2, x, -.42 + i * .15, 0); }
  [[.04, .04], [.05, .05], [.05, .05], [.04, .08], [.06, .06], [.07, .07]].forEach(([b, h], i) => scatola(r, i % 2 ? mat.zinco : mat.telaio, 1.72, h, b, .03 * (i % 3), -.41 + i * .15 + h / 2, .02, .004));
  return { g, rastrelliera: r };
}

export function veicolo(s, inc) {
  const g = new THREE.Group(); s.add(g);
  const tinta = new THREE.MeshPhysicalMaterial({ color: [0x9aa5a8, 0x5d7357, 0x7e3b34, 0xb8b4a6][inc.tinta], metalness: .3, roughness: .42, clearcoat: .6, clearcoatRoughness: .25 });
  const nero = mat.scuro, Zl = .40;
  // longheroni e traverse: quote usate anche dalla fisica (piano d'appoggio a 0,42)
  for (const z of [-Zl, Zl]) { scatola(g, nero, 3.1, .10, .07, 1.55, .37, z); }
  scatola(g, nero, .06, .10, 2 * Zl + .07, .03, .37, 0); scatola(g, nero, .07, .08, 2 * Zl, 1.62, .37, 0); scatola(g, nero, .07, .08, 2 * Zl, 2.9, .37, 0);
  // cavalletti: sono loro a fermare le gambe
  for (const [x, w] of [[inc.ostacolo + .09, 1], [1.95, 0]]) for (const z of [-Zl, Zl]) {
    scatola(g, w ? mat.rosso : mat.giallo, .10, .03, .12, x, .305, z); cilindro(g, mat.acciaio, .02, .14, x, .24, z);
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const l = scatola(g, w ? mat.rosso : mat.giallo, .022, .27, .022, x + a * .055, .135, z + b * .06); l.rotation.z = a * .17; l.rotation.x = -b * .17; }
    for (const a of [-1, 1]) scatola(g, w ? mat.rosso : mat.giallo, .012, .025, .17, x + a * .07, .05, z);
  }
  // cabina: lato tagliato all'altezza della porta
  const fianco = [[1.42, .46], [2.95, .46], [2.95, 1.98], [2.35, 2.02], [2.02, 1.98], [1.52, 1.26], [1.42, 1.18]];
  for (const z of [-.80, .72]) {
    const sh = new THREE.Shape(); fianco.forEach((q, i) => i ? sh.lineTo(...q) : sh.moveTo(...q)); sh.closePath(); const f = new THREE.Path(); [[1.74, 1.28], [2.08, 1.80], [2.62, 1.84], [2.62, 1.28]].forEach((q, i) => i ? f.lineTo(...q) : f.moveTo(...q)); f.closePath(); sh.holes.push(f);
    const o = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .06, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2 }), tinta); o.position.z = z; o.castShadow = o.receiveShadow = true; g.add(o);
    scatola(g, mat.vetro, .9, .56, .01, 2.18, 1.56, z + .03, 0); scatola(g, nero, .16, .025, .03, 2.5, 1.13, z + (z > 0 ? .085 : -.02)); scatola(g, nero, .008, .75, .004, 1.7, .86, z + (z > 0 ? .075 : -.015), 0); scatola(g, nero, .008, 1.3, .004, 2.68, 1.2, z + (z > 0 ? .075 : -.015), 0);
  }
  scatola(g, tinta, .95, .05, 1.5, 2.5, 2.0, 0, .02); scatola(g, tinta, .05, 1.5, 1.46, 2.95, 1.22, 0, .02); scatola(g, nero, 1.5, .04, 1.44, 2.2, .47, 0);
  const pb = scatola(g, mat.vetro, .02, .88, 1.40, 1.78, 1.62, 0, 0); pb.rotation.z = -.61; scatola(g, nero, .06, .05, 1.44, 1.52, 1.25, 0);
  // parafiamma con il tunnel del cambio
  for (const z of [-.49, .49]) scatola(g, mat.zinco, .02, .78, .48, 1.44, .84, z); scatola(g, mat.zinco, .02, .34, .5, 1.44, 1.06, 0);
  scatola(g, nero, .1, .16, .2, 1.40, 1.0, -.45); cilindro(g, mat.plastica, .06, .1, 1.39, 1.06, .42, 'x');
  for (let i = 0; i < 3; i++) tubo(g, i ? mat.gomma : mat.scuro, [[1.43, .95 - i * .08, -.3 - i * .05], [1.30, .86 - i * .08, -.38], [1.12, .56, -.42 - i * .02], [.6, .44 + i * .015, -.43], [.12, .435, -.42]], .007 + i * .002);
  // parafango lontano, passaruota, faro e ruota
  profilo(g, tinta, [[.02, .52], [.02, .92], [.10, 1.02], [1.44, 1.16], [1.44, .5], [1.05, .5], [1.02, .72, .70, .80], [.38, .72, .34, .5]], .05, 0, 0, -.80, .012);
  scatola(g, nero, 1.3, .02, .14, .75, .98, -.68); cilindro(g, mat.vetro, .1, .05, .0, .78, -.62, 'x'); anello(g, mat.acciaio, .1, .012, -.02, .78, -.62, 'x');
  cilindro(g, mat.gomma, .31, .19, .70, .37, -.70, 'z', .31, 40); cilindro(g, mat.zinco, .18, .2, .70, .37, -.70, 'z');
  // mozzo dal nostro lato, senza ruota
  cilindro(g, mat.ghisa, .13, .025, .70, .37, .58, 'z'); cilindro(g, mat.acciaio, .05, .07, .70, .37, .60, 'z'); for (let i = 0; i < 5; i++) cilindro(g, mat.acciaio, .008, .04, .70 + .075 * Math.cos(i * 1.257), .37 + .075 * Math.sin(i * 1.257), .61, 'z'); scatola(g, nero, .06, .05, .2, .70, .37, .48); scatola(g, nero, .06, .05, .3, .70, .37, -.52);
  // appoggi con bilance
  const bil = []; for (const x of [inc.xA, inc.xA + inc.d]) { scatola(g, mat.zinco, .07, .035, 2 * Zl + .06, x, .4375, 0); scatola(g, mat.plastica, .10, .045, .16, x, .4775, 0); const t = scatola(g, mat.ottano, .085, .03, .006, x, .4775, .083, 0); bil.push(t); }
  return g;
}
