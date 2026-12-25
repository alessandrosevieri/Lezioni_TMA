// node test/forze.test.mjs
import { F, passi, tiro } from '../js/fisica/forze.js'; import { collauda } from './kit.mjs'; import { vicino, fine } from './prove.mjs';
vicino('tirante a 45° in punta: T = P·√2', tiro(1000, 1, 1, 1), 1414.2, .001); { const v = F.verifica({ m: 100, L: 1, hM: 1, bud: 1e9 }, { h: .6, q: .75, d: 10, tas: 'metallo' }), Rx = v.To, M = v.Tv * v.c - v.P * 1; vicino('equilibrio dei momenti attorno alla cerniera', M + 1000, 1000); vicino('la cerniera spinge quanto il muro è tirato', Rx, v.T * Math.cos(v.a)); } collauda(F, passi); fine();
