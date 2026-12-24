// Pezzi comuni alle missioni.
export const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const memoria = pre => ({ leggi(k, d) { try { return JSON.parse(localStorage.getItem('off.' + pre + k)) ?? d; } catch { return d; } }, scrivi(k, v) { try { localStorage.setItem('off.' + pre + k, JSON.stringify(v)); } catch { /* memoria non disponibile */ } } });
export const dito = () => matchMedia('(pointer:coarse)').matches;
let avT; export function avvisa(t, ms = 3600) { const a = $('#avviso'); a.textContent = t; a.classList.toggle('su', !!t); clearTimeout(avT); avT = setTimeout(() => a.classList.remove('su'), ms); }
export function foglio(h) { const f = $('#foglio'); $('#foglioC').innerHTML = h; if (!f.open) f.showModal(); f.scrollTop = 0; }

// Il lavoro salvato si riprende solo se è proprio lo stesso: stessa missione, stesso link, stesso livello
const VIVE = ['misura', 'monta', 'calcola', 'collauda'];
export function riprendibile(rip, sf, n, liv, verifica) { if (!rip?.n || verifica || !VIVE.includes(rip.scheda)) return false; if (sf) return !!rip.sfida && rip.sfida.n === sf.n && rip.sfida.liv === sf.liv && rip.sfida.ind === sf.ind; if (n > 0) return !!rip.docente && !rip.sfida && rip.n === n && rip.liv === (liv || 'guidato'); return !rip.sfida && !rip.docente; }
