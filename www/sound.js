// Sonidos sintetizados: no hay archivos de audio. Todo se entiende también en silencio.
(function (root) {
  'use strict';
  let ctx = null, out = null, on = true;
  function wake() {
    if (!on) return null;
    try {
      if (!ctx) { ctx = new (root.AudioContext || root.webkitAudioContext)(); out = ctx.createGain(); out.gain.value = .5; out.connect(ctx.destination); }
      if (ctx.state !== 'running') ctx.resume(); return ctx;
    } catch (e) { return null; }
  }
  function tone(f, t, d, g, type, f2) {
    const o = ctx.createOscillator(), a = ctx.createGain(), T = ctx.currentTime + t; o.type = type || 'sine'; o.frequency.setValueAtTime(f, T); if (f2) o.frequency.exponentialRampToValueAtTime(f2, T + d);
    a.gain.setValueAtTime(0, T); a.gain.linearRampToValueAtTime(g, T + .004); a.gain.exponentialRampToValueAtTime(.0001, T + d); o.connect(a); a.connect(out); o.start(T); o.stop(T + d + .02);
  }
  function noise(t, d, g, f, q) {
    const n = Math.ceil(ctx.sampleRate * d), b = ctx.createBuffer(1, n, ctx.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource(), l = ctx.createBiquadFilter(), a = ctx.createGain(), T = ctx.currentTime + t; s.buffer = b; l.type = 'bandpass'; l.frequency.value = f; l.Q.value = q || .8;
    a.gain.setValueAtTime(g, T); a.gain.exponentialRampToValueAtTime(.0001, T + d); s.connect(l); l.connect(a); a.connect(out); s.start(T);
  }
  const FX = {
    tap: () => { tone(620, 0, .05, .12, 'triangle'); noise(0, .02, .1, 2600); },
    step: (i) => tone(330 * Math.pow(2, [0, 2, 4, 7, 9][(i || 0) % 5] / 12 + Math.floor((i || 0) / 5 % 3)), 0, .09, .09, 'triangle'),
    place: () => { tone(190, 0, .12, .3, 'sine', 110); noise(0, .04, .25, 900); },
    lift: () => tone(420, 0, .07, .1, 'triangle', 560),
    almost: () => { tone(294, 0, .18, .16, 'triangle'); tone(277, .13, .3, .14, 'triangle'); },
    solve: () => [523, 659, 784, 1047].forEach((f, i) => { tone(f, i * .075, .55, .15, 'triangle'); tone(f * 2, i * .075, .3, .04); }),
    stamp: () => { tone(120, 0, .28, .7, 'sine', 48); noise(0, .07, .7, 420); noise(.02, .16, .12, 1800); },
    tear: () => { for (let i = 0; i < 7; i++) noise(i * .035, .06, .22, 1800 + i * 320, 1.4); },
    page: () => noise(0, .16, .12, 3200, .6),
    rank: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .1, .8, .13, 'triangle')),
  };
  root.Sound = { play: (k, a) => { if (wake()) try { FX[k](a); } catch (e) { } }, set: v => { on = v; if (v) wake(); else if (ctx) ctx.suspend(); } };
})(window);
