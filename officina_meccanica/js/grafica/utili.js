import * as THREE from 'three';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';
export { THREE };
const M = (color, metalness, roughness, extra = {}) => new THREE.MeshStandardMaterial({ color, metalness, roughness, ...extra });
export const mat = {
  telaio: M(0x2f6f8c, .35, .42), scuro: M(0x23282b, .4, .6), acciaio: M(0xb9c0c4, .9, .28), zinco: M(0x8d9599, .8, .42), ghisa: M(0x3a3f42, .55, .7),
  allu: M(0xa3a9ac, .72, .5), alluScuro: M(0x7b8386, .7, .55), gomma: M(0x15171a, .0, .85), rame: M(0xb0673a, .85, .4), plastica: M(0x1b1f22, .1, .5),
  arancio: M(0xf29a2e, .25, .4, { emissive: 0xf29a2e, emissiveIntensity: .25 }), ottano: M(0x74dcc6, .1, .4, { emissive: 0x2a8f7c, emissiveIntensity: .5 }),
  giallo: M(0xd9b23a, .1, .6), vetro: M(0x223038, .2, .12, { transparent: true, opacity: .55 }), ruggine: M(0x6d4a38, .35, .8), rosso: M(0x8f2f2a, .3, .5), legno: M(0x9c7a50, 0, .85)
};
const vista = o => { o.castShadow = true; o.receiveShadow = true; return o; };
export function scatola(p, m, w, h, d, x = 0, y = 0, z = 0, r = .006) {
  const g = r ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)) : new THREE.BoxGeometry(w, h, d);
  const o = vista(new THREE.Mesh(g, m)); o.position.set(x, y, z); p?.add(o); return o;
}
export function cilindro(p, m, r, l, x = 0, y = 0, z = 0, asse = 'y', r2 = r, n = 28) {
  const o = vista(new THREE.Mesh(new THREE.CylinderGeometry(r2, r, l, n), m)); if (asse === 'x') o.rotation.z = -Math.PI / 2; if (asse === 'z') o.rotation.x = Math.PI / 2; o.position.set(x, y, z); p?.add(o); return o;
}
export function anello(p, m, R, r, x = 0, y = 0, z = 0, asse = 'z', n = 32) { const o = vista(new THREE.Mesh(new THREE.TorusGeometry(R, r, 10, n), m)); if (asse === 'x') o.rotation.y = Math.PI / 2; if (asse === 'y') o.rotation.x = Math.PI / 2; o.position.set(x, y, z); p?.add(o); return o; }
export function tubo(p, m, punti, r, n = 24) { const o = vista(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punti.map(q => new THREE.Vector3(...q))), n, r, 10), m)); p?.add(o); return o; }
export function profilo(p, m, punti, spess, x, y, z, smusso = .01) {
  const s = new THREE.Shape(); punti.forEach((q, i) => i ? (q.length > 2 ? s.quadraticCurveTo(...q) : s.lineTo(...q)) : s.moveTo(...q)); s.closePath();
  const o = vista(new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: spess, bevelEnabled: smusso > 0, bevelSize: smusso, bevelThickness: smusso, bevelSegments: 2, curveSegments: 16 }), m)); o.position.set(x, y, z); p?.add(o); return o;
}
export function tela(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
export function vuota(g) { while (g.children.length) { const c = g.children[0]; g.remove(c); c.traverse(o => o.geometry?.dispose()); } }
export function fra(o, a, b) { o.position.copy(a).add(b).multiplyScalar(.5); const d = b.clone().sub(a); o.scale.y = d.length(); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); }
