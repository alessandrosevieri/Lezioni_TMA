// Pezzi comuni alle missioni.
export const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const memoria = pre => ({ leggi(k, d) { try { return JSON.parse(localStorage.getItem('off.' + pre + k)) ?? d; } catch { return d; } }, scrivi(k, v) { try { localStorage.setItem('off.' + pre + k, JSON.stringify(v)); } catch { /* memoria non disponibile */ } } });
export const dito = () => matchMedia('(pointer:coarse)').matches;
let avT; export function avvisa(t, ms = 3600) { const a = $('#avviso'); a.textContent = t; a.classList.toggle('su', !!t); clearTimeout(avT); avT = setTimeout(() => a.classList.remove('su'), ms); }
export function foglio(h) { const f = $('#foglio'); $('#foglioC').innerHTML = h; if (!f.open) f.showModal(); f.scrollTop = 0; }
