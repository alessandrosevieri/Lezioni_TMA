// node test/viti.test.mjs
import { F, passi, serra } from '../js/fisica/viti.js'; import { collauda } from './kit.mjs'; import { vicino, fine } from './prove.mjs';
{ const i = { M: 200, R: 60, vi: 0, bud: 1e9 }, v = F.verifica(i, { d: 12, cl: '8.8', z: 6, blo: 'niente' }); vicino('forza per bullone', v.Fn, 1.3 * 200000 / (.15 * 6 * 60)); vicino('M12 8.8: precarico, N', v.F0, 37766, .001); vicino('M12 8.8: serraggio, N·m', v.Ms, 90.6, .001); } collauda(F, passi); fine();
