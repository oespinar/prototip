// Generadores de puzles de PROVA. Misma semilla = mismo puzle en todos los móviles.
// Cada tipo tiene 7 niveles (0-6) y siempre una única solución, comprobada aquí mismo.
(function (root) {
  'use strict';
  function rng(seed) {
    let a = seed >>> 0;
    const next = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const R = { next, int: n => Math.floor(next() * n), pick: l => l[Math.floor(next() * l.length)],
      shuffle: l => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; } };
    return R;
  }
  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

  // ---------- Camino ----------
  const ROUTE = [[4, 0], [4, 1], [5, 2], [6, 3], [6, 4], [7, 5], [7, 6]];
  const ekey = (a, b) => a < b ? a + '-' + b : b + '-' + a;
  function neigh(n, blocks, walls) {
    const N = []; for (let c = 0; c < n * n; c++) { const l = []; if (!blocks.has(c)) { const x = c % n, y = (c / n) | 0;
      if (x + 1 < n) l.push(c + 1); if (x > 0) l.push(c - 1); if (y + 1 < n) l.push(c + n); if (y > 0) l.push(c - n); }
      N.push(l.filter(k => !blocks.has(k) && !walls.has(ekey(c, k)))); } return N;
  }
  // Busca caminos que pasen por todas las casillas. onPath devuelve true para parar. Devuelve false si agota el presupuesto.
  function hamilton(n, N, free, s, e, order, budget, onPath) {
    const seen = new Uint8Array(n * n); const path = [s]; seen[s] = 1; let nodes = 0, over = false;
    function ok(h) { // sin callejones sin salida y todo conectado
      let left = free - path.length; if (!left) return true;
      const st = [h], vis = new Uint8Array(n * n); vis[h] = 1; let got = 0;
      while (st.length) { const c = st.pop(); for (const k of N[c]) if (!seen[k] && !vis[k]) { vis[k] = 1; got++; st.push(k); } }
      if (got < left) return false;
      for (let c = 0; c < n * n; c++) if (vis[c] && c !== h && c !== e) { let d = 0; for (const k of N[c]) if (!seen[k] || k === h) d++; if (d < 2) return false; }
      return true;
    }
    function dfs(c) {
      if (++nodes > budget) { over = true; return true; }
      if (path.length === free) return c === e ? onPath(path) : false;
      if (c === e || !ok(c)) return false;
      for (const k of order(N[c])) if (!seen[k]) { seen[k] = 1; path.push(k); const r = dfs(k); path.pop(); seen[k] = 0; if (r) return true; }
      return false;
    }
    dfs(s); return !over;
  }
  function route(R, lv) {
    const [n, nb] = ROUTE[lv];
    for (;;) {
      const blocks = new Set(); while (blocks.size < nb) blocks.add(R.int(n * n));
      const cells = []; for (let c = 0; c < n * n; c++) if (!blocks.has(c)) cells.push(c);
      const free = cells.length, col = c => (c % n + ((c / n) | 0)) % 2;
      const n0 = cells.filter(c => !col(c)).length, d = n0 - (free - n0); if (Math.abs(d) > 1) continue;
      const s = R.pick(cells), e = R.pick(cells); if (s === e) continue;
      if (d === 0 ? col(s) === col(e) : (col(s) !== (d > 0 ? 0 : 1) || col(e) !== col(s))) continue;
      const walls = new Set(); let sol = null;
      hamilton(n, neigh(n, blocks, walls), free, s, e, l => R.shuffle(l.slice()), 4000, p => { sol = p.slice(); return true; });
      if (!sol) continue;
      const used = new Set(); for (let i = 1; i < sol.length; i++) used.add(ekey(sol[i - 1], sol[i]));
      const wl = i => i, key = sol.join(); let good = false;
      for (let it = 0; it < 14; it++) {
        let alt = null;
        const done = hamilton(n, neigh(n, blocks, walls), free, s, e, wl, 60000, p => { if (p.join() !== key) { alt = p.slice(); return true; } return false; });
        if (!alt) { good = done; break; }
        const cand = []; for (let i = 1; i < alt.length; i++) { const k = ekey(alt[i - 1], alt[i]); if (!used.has(k)) cand.push(k); }
        walls.add(R.pick(cand));
      }
      if (good && walls.size <= n + 1) return { n, blocks: [...blocks].sort((a, b) => a - b), walls: [...walls], start: s, end: e, solution: sol };
    }
  }

  // ---------- Espejos ----------
  const MIRR = [[4, 3, 0], [4, 3, 1], [5, 4, 2], [5, 5, 3], [6, 6, 4], [6, 7, 5], [7, 8, 7]];
  function beam(p, orient) {
    const n = p.n, idx = {}; p.mirrors.forEach((k, i) => { idx[k] = i; }); const W = new Set(p.walls);
    let x = -1, y = p.source, dx = 1, dy = 0; const pts = [[-1, y]], cells = [];
    for (let s = 0; s < 300; s++) {
      x += dx; y += dy;
      if (x < 0 || y < 0 || x >= n || y >= n) { pts.push([x, y]); return { pts, cells, exit: x + ',' + y }; }
      const k = y * n + x; cells.push(k);
      if (W.has(k)) { pts.push([x - dx * .5, y - dy * .5]); return { pts, cells, exit: null }; }
      if (idx[k] !== undefined) { pts.push([x, y]); [dx, dy] = orient[idx[k]] ? [-dy, -dx] : [dy, dx]; }
    }
    return { pts, cells, exit: null };
  }
  function mirrors(R, lv) {
    const [n, m, w] = MIRR[lv];
    for (;;) {
      const p = { n, source: R.int(n), mirrors: [], walls: [], target: null }, sol = [];
      let x = -1, y = p.source, dx = 1, dy = 0, bad = false; const used = new Set();
      for (let i = 0; i < m && !bad; i++) {
        let len = 1 + R.int(n - 1);
        while (len--) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= n || ny >= n || p.mirrors.includes(ny * n + nx)) { bad = true; break; } x = nx; y = ny; if (len) used.add(y * n + x); }
        if (bad) break; const k = y * n + x; if (used.has(k)) { bad = true; break; }
        const o = R.int(2) === 1; p.mirrors.push(k); sol.push(o); [dx, dy] = o ? [-dy, -dx] : [dy, dx];
      }
      if (bad) continue;
      const b = beam(p, sol); if (!b.exit || new Set(b.cells).size < m) continue; p.target = b.exit;
      if (p.target === '-1,' + p.source) continue;
      const freec = []; for (let k = 0; k < n * n; k++) if (!b.cells.includes(k) && !p.mirrors.includes(k)) freec.push(k);
      if (freec.length < w) continue; p.walls = R.shuffle(freec).slice(0, w);
      let count = 0; for (let q = 0; q < 1 << m && count < 2; q++) if (beam(p, sol.map((_, i) => !!(q >> i & 1))).exit === p.target) count++;
      if (count !== 1) continue;
      p.solution = sol; const wrong = R.shuffle(sol.map((_, i) => i)).slice(0, Math.max(2, Math.ceil(m * .6)));
      p.start = sol.map((o, i) => wrong.includes(i) ? !o : o); return p;
    }
  }

  // ---------- Anillos ----------
  const RINGS = [[3, 5], [3, 6], [4, 5], [4, 6], [4, 7], [5, 6], [5, 7]];
  function rings(R, lv) {
    const [k, s] = RINGS[lv];
    for (;;) {
      const g = []; for (let i = 0; i < k - 1; i++) g.push(Array.from({ length: s }, () => 1 + R.int(6)));
      const sums = g[0].map((_, j) => g.reduce((a, r) => a + r[j], 0)), mx = Math.max(...sums), mn = Math.min(...sums);
      if (mx - mn > 7) continue; const target = mx + 1 + R.int(8 - (mx - mn)); g.push(sums.map(v => target - v));
      R.shuffle(g); const tot = Math.pow(s, k - 1); let count = 0;
      for (let q = 0; q < tot && count < 2; q++) { let z = q; const t = [0]; for (let i = 1; i < k; i++) { t.push(z % s); z = (z / s) | 0; }
        let okk = true; for (let j = 0; j < s && okk; j++) { let a = 0; for (let i = 0; i < k; i++) a += g[i][(j - t[i] + s) % s]; okk = a === target; } if (okk) count++; }
      if (count !== 1) continue;
      const start = [0]; for (let i = 1; i < k; i++) start.push(1 + R.int(s - 1)); // giros iniciales; la solución es 0 en todos
      return { k, s, target, rings: g, start };
    }
  }
  const ringSums = (p, t) => p.rings[0].map((_, j) => p.rings.reduce((a, r, i) => a + r[(j - t[i] + p.s * 99) % p.s], 0));

  // ---------- Código ----------
  const CODE = [[3, 4, 3], [3, 5, 4], [3, 6, 4], [4, 6, 5], [4, 7, 5], [4, 8, 6], [5, 8, 6]];
  function feedback(code, g) { let b = 0, w = 0; g.forEach((x, i) => { if (code[i] === x) b++; else if (code.includes(x)) w++; }); return [b, w]; }
  function perms(k, n) { const out = [], cur = [], u = new Array(n).fill(false); (function f() { if (cur.length === k) { out.push(cur.slice()); return; } for (let i = 0; i < n; i++) if (!u[i]) { u[i] = true; cur.push(i); f(); cur.pop(); u[i] = false; } })(); return out; }
  function code(R, lv) {
    const [k, n, rows] = CODE[lv], all = perms(k, n);
    for (;;) {
      const sol = R.pick(all); let rest = all; const rs = [];
      for (let i = 0; i < rows * 4 && rest.length > 1 && rs.length < rows; i++) {
        const g = R.pick(all), f = feedback(sol, g); if (f[0] >= k - 1) continue;
        const nx = rest.filter(c => { const q = feedback(c, g); return q[0] === f[0] && q[1] === f[1]; });
        if (nx.length < rest.length * .75) { rest = nx; rs.push({ guess: g, f }); }
      }
      if (rest.length !== 1) continue;
      const need = rs.filter((_, i) => { const o = rs.filter((_, j) => j !== i); return all.filter(c => o.every(r => { const q = feedback(c, r.guess); return q[0] === r.f[0] && q[1] === r.f[1]; })).length > 1; });
      if (need.length < rs.length) continue; return { k, n, rows: rs, solution: sol };
    }
  }

  // ---------- Orden ----------
  const ORDER = [[4, 3], [4, 4], [5, 4], [5, 5], [6, 5], [6, 6], [7, 7]];
  function clueOk(c, o) {
    const a = o.indexOf(c.a), b = c.b === undefined ? -1 : o.indexOf(c.b);
    return c.t === 'adj' ? b === a + 1 : c.t === 'left' ? a < b : c.t === 'far' ? Math.abs(a - b) > 1 : c.t === 'near' ? Math.abs(a - b) === 1 : c.t === 'pos' ? a === c.k : false;
  }
  const permCache = {};
  function order(R, lv) {
    const [n, max] = ORDER[lv], all = permCache[n] || (permCache[n] = perms(n, n)), kinds = lv < 2 ? ['adj', 'left'] : lv < 4 ? ['adj', 'left', 'far'] : ['near', 'left', 'far'];
    for (;;) {
      const sol = R.shuffle([...Array(n).keys()]), cand = [];
      for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (a !== b) for (const t of kinds) { if ((t === 'near' || t === 'far') && a > b) continue; const c = { t, a, b }; if (clueOk(c, sol)) cand.push(c); }
      cand.push({ t: 'pos', a: sol[R.int(n)] }); const pc = cand[cand.length - 1]; pc.k = sol.indexOf(pc.a); R.shuffle(cand);
      let rest = all; const cl = [];
      for (const c of cand) { if (rest.length === 1 || cl.length >= max) break; const nx = rest.filter(o => clueOk(c, o)); if (nx.length < rest.length * .7) { cl.push(c); rest = nx; } }
      if (rest.length !== 1) continue;
      if (!cl.every((_, i) => all.filter(o => cl.every((c, j) => j === i || clueOk(c, o))).length > 1)) continue;
      let start; do start = R.shuffle([...Array(n).keys()]); while (cl.every(c => clueOk(c, start)));
      return { n, clues: cl, solution: sol, start };
    }
  }

  // ---------- Balanza visual ----------
  // Todas las piezas van a un plato u otro; una ya está puesta. Los ejemplos enseñan las equivalencias.
  const BAL = [[2, 4, 6], [3, 4, 5], [3, 5, 6], [3, 6, 7], [3, 7, 8], [4, 7, 8], [4, 8, 9]];
  function balance(R, lv) {
    const [kinds, p0, p1] = BAL[lv];
    for (;;) {
      const pieces = p0 + R.int(p1 - p0 + 1);
      const sh = R.shuffle([0, 1, 2, 3]).slice(0, kinds), w = []; while (w.length < kinds) { const v = 1 + R.int(kinds === 4 ? 8 : 6); if (!w.includes(v)) w.push(v); }
      w.sort((a, b) => a - b);
      const ex = []; let bad = false;
      for (let i = 1; i < kinds && !bad; i++) { // ejemplo i: figuras nuevas = suma de las ya conocidas
        const opts = []; for (let m = 1; m <= 2; m++) (function f(j, left, cur) { if (left === 0) { if (cur.length <= 4 && cur.length + m <= 5 && (i === 1 || cur.includes(i - 1))) opts.push([m, cur.slice()]); return; } if (j < 0 || cur.length > 4) return; if (w[j] <= left) { cur.push(j); f(j, left - w[j], cur); cur.pop(); } f(j - 1, left, cur); })(i - 1, w[i] * m, []);
        const o1 = opts.filter(o => o[0] === 1), o = o1.length ? R.pick(o1) : opts.length ? R.pick(opts) : null; if (!o) { bad = true; break; } ex.push({ l: Array(o[0]).fill(i), r: o[1] });
      }
      if (bad) continue;
      const c = Array(kinds).fill(1); for (let i = kinds; i < pieces; i++) c[R.int(kinds)]++;
      if (Math.max(...c) > 4) continue; const tot = c.reduce((a, x, i) => a + x * w[i], 0); if (tot % 2) continue;
      const fx = kinds - 1; const sols = []; // la figura más pesada ya está en el plato izquierdo
      (function f(i, cur, sum) { if (sum > tot / 2 || sols.length > 1) return; if (i === kinds) { if (sum === tot / 2) sols.push(cur.slice()); return; } for (let q = i === fx ? 1 : 0; q <= c[i]; q++) { cur.push(q); f(i + 1, cur, sum + q * w[i]); cur.pop(); } })(0, [], 0);
      if (sols.length !== 1) continue; const left = sols[0]; if (left.reduce((a, x) => a + x, 0) < 2 && lv > 0) continue;
      return { shapes: sh, w, count: c, fixed: fx, examples: ex, solution: left };
    }
  }

  // ---------- Patrón (relojes) ----------
  // Familias de regla: salto igual, salto que crece, dos saltos que se alternan.
  function seq(t, a, x, y, n) { const o = [a]; for (let i = 0; i < n - 1; i++) { const d = t === 0 ? x : t === 1 ? x + y * i : (i % 2 ? y : x); o.push((((o[i] + d) % 12) + 12) % 12); } return o; }
  function nexts(s) { const res = new Set(), n = s.length; for (let t = 0; t < 3; t++) for (let x = 0; x < 12; x++) for (let y = 0; y < (t ? 12 : 1); y++) { const q = seq(t, s[0], x, y, n + 1); if (s.every((v, i) => v === q[i])) res.add(q[n]); } return [...res]; }
  const CLK = [[0, null], [0, null], [1, null], [0, 0], [1, 0], [2, 1], [1, 2]];
  function clocks(R, lv) {
    const [th, tm] = CLK[lv], n = th === 0 && !tm ? 4 : 5;
    const mk = t => { for (;;) { const x = lv === 0 ? 1 + R.int(3) : R.pick([1, 2, 3, 4, 5, -1, -2, -3]), y = t === 0 ? 0 : t === 1 ? R.pick([1, 2, -1]) : R.pick([1, 2, 3, 4, 5, -1, -2, -3]); if (t === 2 && x === y) continue;
      const s = seq(t, R.int(12), x, y, n + 1), sh = s.slice(0, n); if (new Set(sh).size < 3 || (t === 1 && [0, 1, 2, 3, 4].some(i => (x + y * i) % 12 === 0))) continue; const nx = nexts(sh); if (nx.length === 1 && nx[0] === s[n]) return s; } };
    const h = mk(th), m = tm === null ? null : mk(tm);
    return { shown: h.slice(0, n).map((v, i) => [v, m ? m[i] : 0]), minutes: !!m, solution: [h[n], m ? m[n] : 0] };
  }

  const GEN = { route, mirrors, rings, code, order, balance, clocks }, TYPES = Object.keys(GEN);
  function make(type, level, seed) { const p = GEN[type](rng(hash(type + level) ^ seed), level); p.type = type; p.level = level; p.seed = seed; return p; }

  const BASE = { relajado: 0, normal: 2, experto: 4 };
  const DAY = 86400000, dnum = iso => { const [y, m, d] = iso.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / DAY); };
  // Reparto de la semana: cada tipo sale 3 veces y nunca se repite en el mismo día. El miércoles, un puzle con frases.
  function caseOf(iso, mode) {
    const dn = dnum(iso), dow = (dn + 3) % 7, wk = Math.floor((dn + 3) / 7), R = rng(hash('semana' + wk)); let l;
    do { l = R.shuffle([...TYPES, ...TYPES, ...TYPES]); if (!l.slice(6, 9).includes('order')) continue; } while (![0, 1, 2, 3, 4, 5, 6].every(d => new Set(l.slice(d * 3, d * 3 + 3)).size === 3) || !l.slice(6, 9).includes('order'));
    return [0, 1, 2].map(i => { const type = l[dow * 3 + i]; return { type, level: BASE[mode] + i, seed: hash(iso + mode + i), text: dow === 2 && type === 'order' }; });
  }
  const api = { rng, hash, make, TYPES, BASE, caseOf, beam, ringSums, feedback, clueOk, nexts, neigh, hamilton, perms, ekey, dnum };
  if (typeof module !== 'undefined') module.exports = api; else root.Gen = api;
})(this);
