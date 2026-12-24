// Suoni generati, nessun file audio.
let ctx, out, rum, crepitio; export const suono = { attivo: true };
export function sveglia() { if (ctx) { ctx.resume?.(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ctx = new A(); out = ctx.createGain(); out.gain.value = .5; out.connect(ctx.destination);
  const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; rum = b; }
function soffio(freq, q, vol, dur, tipo = 'bandpass', quando = 0) { if (!ctx || !suono.attivo) return; const t = ctx.currentTime + quando, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = rum; s.loop = true; f.type = tipo; f.frequency.value = freq; f.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur); s.connect(f).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + dur); }
function nota(f0, f1, vol, dur, tipo = 'sine', quando = 0) { if (!ctx || !suono.attivo) return; const t = ctx.currentTime + quando, o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(g).connect(out); o.start(t); o.stop(t + dur); }
export const S = {
  scatto() { nota(900, 380, .12, .05, 'square'); soffio(2600, 3, .16, .05); }, pompa(q) { soffio(420 + 300 * q, 2, .30, .16); nota(150 - 50 * q, 80, .16, .12); soffio(3000, 5, .06, .04, 'bandpass', .02); },
  cigolio(q) { nota(160 + Math.random() * 90, 240 + 200 * q, .05 + .1 * q, .28, 'sawtooth'); }, metro() { soffio(4200, 4, .10, .12); }, bip() { nota(1500, 1500, .08, .07); }, ok() { nota(620, 620, .12, .12); nota(930, 930, .12, .2, 'sine', .11); }, no() { nota(220, 170, .16, .2, 'triangle'); },
  colpo() { nota(90, 40, .5, .25); soffio(700, 1, .4, .16); }, rotola(v) { soffio(180, .8, .10 * v, .12); }, gratta(q) { soffio(1500 + 700 * q, 6, .03 + .28 * q, .07); nota(95 + 40 * q, 70, .02 + .12 * q, .06, 'square'); }, fruscio(q) { soffio(2400, 1, .015 + .03 * q, .10); }, schianto() { nota(70, 28, .9, .7); soffio(500, .5, .9, .5, 'lowpass'); for (let i = 0; i < 6; i++) nota(500 + Math.random() * 1500, 300, .12, .3, 'triangle', .04 + i * .06); }, stacco() { soffio(900, 2, .25, .2); nota(300, 200, .1, .2, 'triangle'); }
};

// Motore del banco: un ronzio continuo che segue giri e carico (0..1).
let mot; export function motore(giri, carico) {
  if (!ctx) return; if (!mot) { const o = ctx.createOscillator(), o2 = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o2.type = 'triangle'; f.type = 'lowpass'; g.gain.value = 0; o.connect(f); o2.connect(f); f.connect(g).connect(out); o.start(); o2.start(); mot = { o, o2, f, g }; }
  const t = ctx.currentTime, v = suono.attivo ? giri : 0; mot.o.frequency.setTargetAtTime(30 + 70 * giri - 8 * carico, t, .06); mot.o2.frequency.setTargetAtTime(61 + 140 * giri - 14 * carico, t, .06); mot.f.frequency.setTargetAtTime(180 + 420 * carico, t, .08); mot.g.gain.setTargetAtTime(v * (.035 + .07 * carico), t, .08);
}
