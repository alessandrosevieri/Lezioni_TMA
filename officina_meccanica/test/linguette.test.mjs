// node test/linguette.test.mjs
import { F, passi, sez } from '../js/fisica/linguette.js'; import { collauda } from './kit.mjs'; import { vicino, fine } from './prove.mjs';
{ const i = { d: 40, M: 200, moz: 'acciaio', Lm: 60, bud: 1e9 }, v = F.verifica(i, { mat: 'C40', l: 45, tipo: 'una' }); vicino('Ø40: larghezza', sez(40).b, 12); vicino('forza', v.N, 10000); vicino('taglio', v.tau, 10000 / 540); vicino('pressione', v.p, 10000 / 135); } collauda(F, passi); fine();
