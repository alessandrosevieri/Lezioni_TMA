// node test/distinta.test.mjs
import { F, passi, perCarrello } from '../js/fisica/distinta.js'; import { collauda } from './kit.mjs'; import { vicino, fine } from './prove.mjs';
{ const i = { n: 10, rip: 3, vr: 4, vs: 4, lotto: 50, gv: 30, gr: 6, gg: 14, bud: 1e9 }; vicino('viti per carrello', perCarrello(i), 28); const v = F.verifica(i, { conf: 5, ruote: 36, forn: 'lontano' }); vicino('netto', v.netto, 250); vicino('ruote nette', v.nr, 34); vicino('carrelli con quelle viti', v.maxV, 10); } collauda(F, passi); fine();
