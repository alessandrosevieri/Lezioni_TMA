// node test/ciclovita.test.mjs
import { F, passi, ricambi } from '../js/fisica/ciclovita.js'; import { collauda } from './kit.mjs'; import { vicino, fine } from './prove.mjs';
vicino('ricambi: 100, 150, 200, 250', ricambi(4, 100, 50), 700); { const i = { h: 2000, lim: 0, bud: 1e9 }, v = F.verifica(i, { mac: 'base', anni: 8, cura: 'guasto' }); vicino('energia', v.E, 15000); vicino('costo medio, a mano', v.costo, 19000 / 8 + 15000 * .22 + (8 * 500 + 600 * 28) / 8, .001); } collauda(F, passi); fine();
