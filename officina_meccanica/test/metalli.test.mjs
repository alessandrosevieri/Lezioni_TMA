// node test/metalli.test.mjs
import { F, passi, brinell, impronta } from '../js/fisica/metalli.js'; import { collauda } from './kit.mjs'; import { vicino, fine } from './prove.mjs';
vicino('impronta 4,00 mm (tabella: 229)', brinell(4), 229, .003); vicino('impronta 3,00 mm (tabella: 415)', brinell(3), 415, .003); vicino('andata e ritorno', brinell(impronta(300)), 300); collauda(F, passi); fine();
