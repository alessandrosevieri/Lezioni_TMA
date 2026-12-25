// node test/sicurezza.test.mjs
import { F, passi, distanza } from '../js/fisica/sicurezza.js'; import { collauda } from './kit.mjs'; import { vicino, fine } from './prove.mjs';
vicino('S con T = 0,15 s e d = 14', distanza(.15, 14), 300); vicino('S con T = 0,15 s e d = 30', distanza(.15, 30), 428); collauda(F, passi); fine();
