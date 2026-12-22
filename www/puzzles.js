// Los 7 puzles táctiles. Cada uno recibe (elemento, puzle, ctx) y devuelve { hint, reveal, destroy }.
// ctx: solved(), almost(), t (textos), sfx(nombre, i), who(k) (nombres del puzle con frases)
(function (root) {
  'use strict';
  const G = root.Gen, A = root.Art, C = A.C;
  const pt = (svg, e) => { const m = svg.getScreenCTM(); return [(e.clientX - m.e) / m.a, (e.clientY - m.f) / m.d]; };
  const V = 360;

  function route(el, p, ctx) {
    const n = p.n, s = V / n, xy = c => [(c % n + .5) * s, (((c / n) | 0) + .5) * s], free = n * n - p.blocks.length, walls = new Set(p.walls), B = new Set(p.blocks);
    let path = [p.start], done = false, down = false, bad = false;
    const cells = []; for (let c = 0; c < n * n; c++) { const x = (c % n) * s, y = ((c / n) | 0) * s; cells.push(B.has(c) ? `<g><rect x="${x + 3}" y="${y + 3}" width="${s - 6}" height="${s - 6}" rx="7" fill="#4a2816"/><rect x="${x + 6}" y="${y + 4}" width="${s - 12}" height="${s - 14}" rx="5" fill="#6d4126"/></g>` : `<rect data-c="${c}" x="${x + 2}" y="${y + 2}" width="${s - 4}" height="${s - 4}" rx="7" class="rc"/>`); }
    const wl = p.walls.map(k => { const [a, b] = k.split('-').map(Number), [ax, ay] = xy(a); return b === a + 1 ? `<path d="M${ax + s / 2} ${ay - s / 2 + 3}V${ay + s / 2 - 3}"/>` : `<path d="M${ax - s / 2 + 3} ${ay + s / 2}H${ax + s / 2 - 3}"/>`; }).join('');
    const [ex, ey] = xy(p.end), [sx, sy] = xy(p.start), f = Math.min(1.3, s / 50);
    el.innerHTML = `<svg class="bd" viewBox="-4 -4 368 368"><rect x="-4" y="-4" width="368" height="368" rx="12" fill="#c9a679"/>${cells.join('')}<g stroke="#4a2816" stroke-width="7" stroke-linecap="round">${wl}</g><path id="pth" fill="none" stroke="${C.teja}" stroke-width="${s * .34}" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${sx}" cy="${sy}" r="${s * .27}" fill="${C.teja}"/><circle cx="${sx}" cy="${sy}" r="${s * .11}" fill="${C.papel}"/><g transform="translate(${ex} ${ey}) scale(${f})"><path d="M-6 14V-14" stroke="${C.tinta}" stroke-width="3.5" stroke-linecap="round"/><path d="M-5-14L12-8-5-1Z" fill="${C.verde}"/></g><circle id="head" r="${s * .13}" fill="${C.papel}"/></svg>`;
    const svg = el.firstChild, P = svg.querySelector('#pth'), H = svg.querySelector('#head');
    const draw = () => { P.setAttribute('d', 'M' + path.map(c => xy(c).join(' ')).join('L') + (path.length < 2 ? 'h.01' : '')); const [x, y] = xy(path[path.length - 1]); H.setAttribute('cx', x); H.setAttribute('cy', y); H.style.opacity = path.length > 1 && !done ? 1 : 0; const S = new Set(path); svg.querySelectorAll('.rc').forEach(r => { r.classList.toggle('on', S.has(+r.dataset.c)); r.classList.toggle('miss', bad && !S.has(+r.dataset.c)); }); };
    const adj = (a, b) => { const d = Math.abs(a % n - b % n) + Math.abs(((a / n) | 0) - ((b / n) | 0)); return d === 1 && !walls.has(G.ekey(a, b)); };
    const end = () => { if (path[path.length - 1] !== p.end) return; if (path.length === free) { done = true; draw(); ctx.solved(); } else { bad = true; draw(); ctx.almost(); } };
    function visit(c) { // avanza hasta la casilla c; retrocede si ya estaba en el camino
      const h = path[path.length - 1]; if (c === h || B.has(c)) return true; const i = path.indexOf(c); bad = false;
      if (i >= 0) { if (i === path.length - 2 || !down) { path = path.slice(0, i + 1); ctx.sfx('tap'); draw(); return true; } return false; }
      if (h === p.end || !adj(h, c)) return false; path.push(c); ctx.sfx('step', path.length); draw(); end(); return true;
    }
    const at = e => { const [x, y] = pt(svg, e), cx = Math.floor(x / s), cy = Math.floor(y / s); return cx < 0 || cy < 0 || cx >= n || cy >= n ? -1 : cy * n + cx; };
    function to(c) { let g = 0; while (path[path.length - 1] !== c && g++ < n) { const h = path[path.length - 1], dx = c % n - h % n, dy = ((c / n) | 0) - ((h / n) | 0); if (dx && dy) return; if (!visit(h + (dx ? Math.sign(dx) : Math.sign(dy) * n))) return; } }
    svg.onpointerdown = e => { if (done) return; e.preventDefault(); try { svg.setPointerCapture(e.pointerId); } catch (_) { } const c = at(e); if (c < 0) return; down = false; if (path.includes(c)) visit(c); else to(c); down = true; };
    svg.onpointermove = e => { if (!down || done) return; const c = at(e); if (c >= 0) to(c); };
    svg.onpointerup = svg.onpointercancel = () => { down = false; };
    draw();
    return { hint() { let i = 0; while (i < path.length && path[i] === p.solution[i]) i++; const k = Math.min(free - 1, i + Math.max(2, Math.ceil(free / 5))); path = p.solution.slice(0, k); bad = false; draw(); return true; }, reveal() { done = true; path = p.solution.slice(); draw(); } };
  }

  function mirrors(el, p, ctx) {
    const n = p.n, s = V / (n + 1.2), o = s * .6, X = v => o + (v + .5) * s; let or = p.start.slice(), rot = or.map(v => v ? -45 : 45), lock = new Set(), done = false;
    let h = ''; for (let k = 0; k < n * n; k++) h += `<rect x="${o + (k % n) * s + 1.5}" y="${o + ((k / n) | 0) * s + 1.5}" width="${s - 3}" height="${s - 3}" rx="6" class="rc"/>`;
    h += p.walls.map(k => `<g transform="translate(${X(k % n)} ${X((k / n) | 0)}) scale(${s / 60})"><rect x="-25" y="-25" width="50" height="50" rx="6" fill="#4a2816"/><path d="M-25-8H25M-25 9H25M-5-25V-8M10-8V9M-10 9V25" stroke="#7a4b2c" stroke-width="3"/></g>`).join('');
    const [tx, ty] = p.target.split(',').map(Number), clampT = v => v < 0 ? -.8 : v >= n ? n - .2 : v;
    el.innerHTML = `<svg class="bd" viewBox="0 0 360 360"><rect width="360" height="360" rx="14" fill="#c9a679"/>${h}<g transform="translate(${o * .5} ${X(p.source)}) scale(${s / 62})"><path d="M-14-13H4L14 0 4 13H-14Z" fill="${C.tinta}"/><circle cx="-2" r="6" fill="#ffd45e"/></g><g id="tw" transform="translate(${X(clampT(tx))} ${X(clampT(ty))}) scale(${s / 66})"><path d="M-13 18V-6L0-20 13-6V18Z" fill="${C.tinta}"/><rect id="win" x="-5" y="-6" width="10" height="12" rx="4" fill="#7d6650"/></g><path id="b2" fill="none" stroke="#ffcf4d" stroke-width="${s * .22}" opacity=".35" stroke-linejoin="round" stroke-linecap="round" pointer-events="none"/><path id="b1" fill="none" stroke="#fff3c4" stroke-width="${s * .07}" stroke-linejoin="round" stroke-linecap="round" pointer-events="none"/>${p.mirrors.map((k, i) => `<g class="mir" data-i="${i}" transform="translate(${X(k % n)} ${X((k / n) | 0)})"><rect x="${-s / 2}" y="${-s / 2}" width="${s}" height="${s}" fill="transparent"/><g class="turn"><rect x="${-s * .43}" y="${-s * .085}" width="${s * .86}" height="${s * .17}" rx="${s * .08}" fill="#7d5a22"/><rect x="${-s * .39}" y="${-s * .055}" width="${s * .78}" height="${s * .055}" rx="2" fill="#e9f3f1"/></g></g>`).join('')}</svg>`;
    const svg = el.firstChild, q = x => svg.querySelector(x), M = [...svg.querySelectorAll('.mir')];
    function draw() {
      const b = G.beam(p, or), d = 'M' + b.pts.map(([x, y]) => `${X(Math.max(-.75, Math.min(n - .25, x)))} ${X(Math.max(-.75, Math.min(n - .25, y)))}`).join('L'); q('#b1').setAttribute('d', d); q('#b2').setAttribute('d', d);
      M.forEach((m, i) => { m.querySelector('.turn').style.transform = `rotate(${rot[i]}deg)`; m.classList.toggle('lock', lock.has(i)); }); const hit = b.exit === p.target; q('#win').setAttribute('fill', hit ? '#ffd45e' : '#7d6650'); return hit;
    }
    const flip = i => { or[i] = !or[i]; rot[i] += 90; };
    M.forEach((m, i) => { m.onclick = () => { if (done) return; if (lock.has(i)) return; flip(i); ctx.sfx('lift'); if (draw()) { done = true; ctx.solved(); } }; }); draw();
    return { hint() { const i = or.findIndex((v, k) => v !== p.solution[k]); if (i < 0) return false; flip(i); lock.add(i); if (draw()) { done = true; ctx.solved(); } return true; }, reveal() { done = true; or.forEach((v, i) => { if (v !== p.solution[i]) flip(i); }); draw(); } };
  }

  function rings(el, p, ctx) {
    const { k, s } = p, R0 = 38, R1 = 146, w = (R1 - R0) / k, t = p.start.slice(), ang = t.slice(), lock = new Set([0]); let done = false, drag = null, raf = 0;
    const pos = (r, a) => [180 + r * Math.sin(a), 180 - r * Math.cos(a)], st = 2 * Math.PI / s, cols = ['#7a4a2a', '#e6cfa6', '#cfa974', '#efdcb8', '#bf9360'];
    el.innerHTML = `<svg class="bd" viewBox="0 0 360 360"><circle cx="180" cy="180" r="178" fill="#4a2816"/><g id="sp"></g>${p.rings.map((_, i) => i).reverse().map(i => `<g data-r="${i}" class="ring"><circle cx="180" cy="180" r="${R0 + w * (i + 1)}" fill="${cols[i % 5]}" stroke="#4a2816" stroke-width="2.5"/><g class="nm"></g></g>`).join('')}<circle cx="180" cy="180" r="${R0}" fill="${C.teja}" stroke="#4a2816" stroke-width="2.5"/><text x="180" y="190" class="big" fill="#fff6e3">${p.target}</text></svg>`;
    const svg = el.firstChild, RG = [...svg.querySelectorAll('.ring')], sp = svg.querySelector('#sp');
    function draw() {
      RG.forEach(g => { const i = +g.dataset.r, r = R0 + w * (i + .5); let h = ''; for (let j = 0; j < s; j++) { const [x, y] = pos(r, (j + ang[i]) * st), [ax, ay] = pos(r - w / 2 + 2, (j + ang[i] + .5) * st), [bx, by] = pos(r + w / 2 - 2, (j + ang[i] + .5) * st); h += `<path d="M${ax} ${ay}L${bx} ${by}" stroke="#4a2816" stroke-opacity=".3" stroke-width="1.5"/><text x="${x}" y="${y + 6}" class="num" ${i ? '' : 'fill="#fff6e3"'}>${p.rings[i][j]}</text>`; } if (i && lock.has(i)) h += `<circle cx="180" cy="180" r="${r + w / 2 - 2}" fill="none" stroke="${C.verde}" stroke-width="3"/>`; g.querySelector('.nm').innerHTML = h; });
      const S = G.ringSums(p, ang.map(Math.round)); sp.innerHTML = S.map((v, j) => { const [x, y] = pos(163, j * st), ok = v === p.target; return `<circle cx="${x}" cy="${y}" r="13.5" fill="${ok ? '#2a8567' : '#2a1710'}"/><text x="${x}" y="${y + 5}" class="sum">${v}</text>`; }).join('');
    }
    function settle() { cancelAnimationFrame(raf); let go = false; for (let i = 0; i < k; i++) { const d = t[i] - ang[i]; if (Math.abs(d) > .01) { ang[i] += d * .35; go = true; } else ang[i] = t[i]; } draw(); if (go) raf = requestAnimationFrame(settle); }
    const win = () => G.ringSums(p, t).every(v => v === p.target), test = () => { if (!done && win()) { done = true; ctx.solved(); } };
    const A2 = (x, y) => Math.atan2(x - 180, 180 - y) / st;
    svg.onpointerdown = e => { if (done) return; e.preventDefault(); const [x, y] = pt(svg, e), i = Math.floor((Math.hypot(x - 180, y - 180) - R0) / w); if (i < 0 || i >= k) return; if (lock.has(i)) { ctx.sfx('tap'); return; } try { svg.setPointerCapture(e.pointerId); } catch (_) { } cancelAnimationFrame(raf); drag = { i, a: A2(x, y), from: ang[i], mv: 0 }; };
    svg.onpointermove = e => { if (!drag) return; const [x, y] = pt(svg, e); let d = A2(x, y) - drag.a; d -= Math.round(d / s) * s; drag.a += d; const b = Math.round(ang[drag.i]); ang[drag.i] += d; drag.mv += Math.abs(d); if (Math.round(ang[drag.i]) !== b) ctx.sfx('tap'); draw(); };
    svg.onpointerup = svg.onpointercancel = () => { if (!drag) return; const { i, mv } = drag; drag = null; t[i] = mv < .12 ? Math.round(ang[i]) + 1 : Math.round(ang[i]); if (mv < .12) ctx.sfx('tap'); settle(); test(); };
    draw();
    const fix = i => { t[i] = Math.round(ang[i] / s) * s; };
    return { hint() { for (let i = 1; i < k; i++) if (((t[i] % s) + s) % s) { fix(i); lock.add(i); settle(); test(); return true; } return false; }, reveal() { done = true; for (let i = 1; i < k; i++) fix(i); settle(); }, destroy() { cancelAnimationFrame(raf); } };
  }

  function code(el, p, ctx) {
    const g = Array(p.k).fill(null), lock = new Set(); let sel = 0, done = false;
    const S = (i, z) => `<svg width="${z}" height="${z}" viewBox="-14 -14 28 28">${i === null ? '' : A.sym(i, 0, 0, 1)}</svg>`, pegs = f => `<span class="pegs" style="grid-template-columns:repeat(${Math.ceil(p.k / 2)},12px)">${Array.from({ length: p.k }, (_, i) => `<i class="${i < f[0] ? 'b' : i < f[0] + f[1] ? 'w' : ''}"></i>`).join('')}</span>`;
    function draw() {
      el.innerHTML = `<div class="rows">${p.rows.map(r => `<div class="crow">${r.guess.map(x => `<span class="cs">${S(x, 30)}</span>`).join('')}${pegs(r.f)}</div>`).join('')}</div><div class="lbl">${ctx.t.combo}</div><div class="cin">${g.map((x, i) => `<button class="cs in ${i === sel && !done ? 'sel' : ''} ${lock.has(i) ? 'lock' : ''}" data-s="${i}">${S(x, 40)}</button>`).join('')}</div><div class="pal">${Array.from({ length: p.n }, (_, i) => `<button class="cs ${g.includes(i) ? 'used' : ''}" data-y="${i}">${S(i, 32)}</button>`).join('')}</div><button class="btn" data-ok ${g.includes(null) ? 'disabled' : ''}>${ctx.t.check}</button>`;
      el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { const i = +b.dataset.s; if (done || lock.has(i)) return; if (i === sel) g[i] = null; sel = i; ctx.sfx('tap'); draw(); });
      el.querySelectorAll('[data-y]').forEach(b => b.onclick = () => { if (done || lock.has(sel)) return; const y = +b.dataset.y, o = g.indexOf(y); if (o >= 0 && lock.has(o)) return; if (o >= 0) g[o] = null; g[sel] = y; ctx.sfx('place'); const nx = g.findIndex(v => v === null); if (nx >= 0) sel = nx; draw(); });
      el.querySelector('[data-ok]').onclick = () => { if (done || g.includes(null)) return; if (g.every((x, i) => x === p.solution[i])) { done = true; draw(); ctx.solved(); } else ctx.almost(); };
    }
    draw();
    return { hint() { const i = g.findIndex((x, k) => !lock.has(k) && x !== p.solution[k]); if (i < 0) return false; const o = g.indexOf(p.solution[i]); if (o >= 0) g[o] = null; g[i] = p.solution[i]; lock.add(i); const nx = g.findIndex(v => v === null); sel = nx < 0 ? g.findIndex((_, k) => !lock.has(k)) : nx; draw(); return true; }, reveal() { done = true; p.solution.forEach((x, i) => { g[i] = x; }); draw(); } };
  }

  const PEOPLE = ['iris', 'teo', 'marc', 'lena', 'ada', 'yo', 'exam'];
  function order(el, p, ctx) {
    const o = p.start.slice(); let sel = -1, done = false; const lock = new Set(), H = [118, 102, 126, 96, 112, 122, 106];
    const thing = (i, z) => p.text ? A.portrait(PEOPLE[i], z) : `<svg width="${z * .62}" height="${z}" viewBox="0 0 31 50"><rect width="31" height="50" rx="4" fill="${A.PCOL[i]}"/><rect x="3" y="5" width="25" height="2.5" fill="#fff6e3" opacity=".6"/><rect x="3" y="42" width="25" height="2.5" fill="#fff6e3" opacity=".6"/>${A.sym(i, 15.5, 25, .95, '#fff6e3')}</svg>`;
    const clue = c => { if (p.text) { const N = i => ctx.who(PEOPLE[i]); const x = c.t === 'pos' ? ctx.t.clue.pos(N(c.a), c.k + 1) : ctx.t.clue[c.t](N(c.a), N(c.b)); return `<span class="ct">${x[0].toUpperCase() + x.slice(1)}</span>`; }
      const a = thing(c.a, 40), b = c.b === undefined ? '' : thing(c.b, 40);
      return c.t === 'adj' ? `<span class="jn">${a}${b}</span>` : c.t === 'near' ? `<span class="jn">${a}${b}</span><em>⇄</em>` : c.t === 'left' ? `${a}<em>· · ·</em>${b}` : c.t === 'far' ? `${a}<em class="no">✕</em>${b}` : Array.from({ length: p.n }, (_, k) => k === c.k ? a : '<i class="sl"></i>').join(''); };
    function draw() {
      el.innerHTML = `<div class="clues ${p.text ? 'tx' : ''}">${p.clues.map(c => `<div class="clue ${G.clueOk(c, o) ? 'ok' : ''}">${clue(c)}<b></b></div>`).join('')}</div><div class="shelf ${p.text ? 'chairs' : ''}">${o.map((i, k) => `<button data-k="${k}" class="bk ${k === sel ? 'sel' : ''} ${lock.has(k) ? 'lock' : ''}" style="${p.text ? '' : `height:${H[i]}px;background:${A.PCOL[i]}`}">${p.text ? A.portrait(PEOPLE[i], 60) + `<small>${k + 1}</small>` : `<svg viewBox="-14 -14 28 28">${A.sym(i, 0, 0, 1, '#fff6e3')}</svg>`}</button>`).join('')}</div>`;
      el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = +b.dataset.k; if (done || lock.has(k)) return; if (sel < 0) { sel = k; ctx.sfx('lift'); draw(); } else if (sel === k) { sel = -1; ctx.sfx('tap'); draw(); } else { [o[sel], o[k]] = [o[k], o[sel]]; sel = -1; ctx.sfx('place'); test(); } });
    }
    const test = () => { if (p.clues.every(c => G.clueOk(c, o))) done = true; draw(); if (done) ctx.solved(); };
    draw();
    return { hint() { const k = o.findIndex((x, i) => x !== p.solution[i]); if (k < 0) return false; const j = o.indexOf(p.solution[k]); [o[k], o[j]] = [o[j], o[k]]; lock.add(k); sel = -1; test(); return true; }, reveal() { done = true; p.solution.forEach((x, i) => { o[i] = x; }); sel = -1; draw(); } };
  }

  function balance(el, p, ctx) {
    const fig = (k, x, y, z, a) => `<g transform="translate(${x} ${y}) scale(${z})" ${a || ''}>${A.FIG[p.shapes[k]]}</g>`;
    const pcs = []; p.count.forEach((c, k) => { for (let i = 0; i < c; i++) pcs.push({ k, side: k === p.fixed && i === 0 ? -1 : 0, fixed: k === p.fixed && i === 0, x: 0, y: 0 }); });
    const exH = e => { const row = (l, cx) => l.map((k, i) => fig(k, cx + (i - (l.length - 1) / 2) * 17, 21, .42)).join(''); return `<svg viewBox="0 0 170 48" class="ex"><path d="M85 14V42M72 43H98" stroke="#7d5a22" stroke-width="4" stroke-linecap="round"/><path d="M10 32H78M92 32H160" stroke="#c08d3a" stroke-width="4.5" stroke-linecap="round"/><path d="M44 34L85 40 126 34" fill="none" stroke="#7d5a22" stroke-width="2.5"/>${row(e.l, 44)}${row(e.r, 126)}</svg>`; };
    el.innerHTML = `<div class="lbl">${ctx.t.examples}</div><div class="exs">${p.examples.map(exH).join('')}</div><svg class="bd bal" viewBox="0 0 360 330"><rect width="360" height="330" rx="14" fill="#e9d6b0"/><rect y="236" width="360" height="94" fill="#6d4126"/><rect y="236" width="360" height="7" fill="#8a5a36"/><path d="M180 44V222" stroke="#8f6a26" stroke-width="9"/><path d="M142 236q38-26 76 0z" fill="#8f6a26"/><g id="bm"><path d="M72 44H288" stroke="#c08d3a" stroke-width="8" stroke-linecap="round"/></g><circle cx="180" cy="44" r="10" fill="#c08d3a" stroke="#7d5a22" stroke-width="3"/><g id="pn"></g><g id="pc"></g></svg>`;
    const svg = el.querySelector('.bal'), bm = svg.querySelector('#bm'), pn = svg.querySelector('#pn'), pc = svg.querySelector('#pc'); let a = 0, v = 0, raf = 0, drag = null, done = false, dead = false;
    const sum = s => pcs.reduce((q, x) => q + (x.side === s ? p.w[x.k] : 0), 0), tgt = () => Math.tanh((sum(1) - sum(-1)) / 6) * .3;
    const Z = .8, L = 108; const end = s => [180 + s * L * Math.cos(a), 44 + s * L * Math.sin(a)];
    function lay() { [-1, 1].forEach(s => { const [cx, cy] = end(s), l = pcs.filter(x => x.side === s && x !== (drag && drag.x)); l.forEach((x, i) => { const r = Math.floor(i / 4), m = Math.min(4, l.length - r * 4); x.x = cx + (i % 4 - (m - 1) / 2) * 31; x.y = cy + 112 - r * 32; }); }); const T = pcs.filter(x => !x.side && x !== (drag && drag.x)), per = T.length > 6 ? 5 : 6; T.forEach((x, i) => { const r = Math.floor(i / per), m = Math.min(per, T.length - r * per); x.x = 180 + (i % per - (m - 1) / 2) * 50; x.y = T.length > per ? 266 + r * 40 : 286; }); }
    function draw() {
      lay(); bm.setAttribute('transform', `rotate(${a * 180 / Math.PI} 180 44)`); const over = drag && zone(drag.x.x, drag.x.y);
      pn.innerHTML = [-1, 1].map(s => { const [x, y] = end(s); return `<path d="M${x} ${y}L${x - 62} ${y + 128}M${x} ${y}L${x + 62} ${y + 128}" stroke="#7d5a22" stroke-width="2.2"/><path d="M${x - 70} ${y + 127}H${x + 70}Q${x + 54} ${y + 146} ${x} ${y + 146}T${x - 70} ${y + 127}Z" fill="${over === s ? '#e3b04f' : '#c08d3a'}"/><circle cx="${x}" cy="${y}" r="5" fill="#7d5a22"/>`; }).join('');
      const l = pcs.slice(); if (drag) { l.splice(l.indexOf(drag.x), 1); l.push(drag.x); } pc.innerHTML = l.map(x => fig(x.k, x.x, x.y, x === (drag && drag.x) ? 1.05 : Z, `class="pz ${x.fixed ? 'fx' : ''}"`) + (x.fixed ? `<circle cx="${x.x}" cy="${x.y + 21}" r="3" fill="#7d5a22"/>` : '')).join('');
    }
    const zone = (x, y) => y > 236 ? 0 : x < 180 ? -1 : 1;
    function loop() { if (dead) return; const f = (tgt() - a) * .06 - v * .16; v += f; a += v; draw(); if (Math.abs(v) > .0002 || Math.abs(tgt() - a) > .0005 || drag) raf = requestAnimationFrame(loop); else { a = tgt(); draw(); raf = 0; } }
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
    function test() { if (done || pcs.some(x => !x.side)) return; const d = Math.abs(sum(1) - sum(-1)); if (!d) { done = true; ctx.solved(); } else if (d <= 2) ctx.almost(); }
    svg.onpointerdown = e => { if (done) return; e.preventDefault(); const [x, y] = pt(svg, e); let b = null, m = 26; pcs.forEach(q => { const d = Math.hypot(q.x - x, q.y - y); if (!q.fixed && d < m) { m = d; b = q; } }); if (!b) return; try { svg.setPointerCapture(e.pointerId); } catch (_) { } drag = { x: b, from: b.side, mv: 0, px: x, py: y }; b.side = 0; ctx.sfx('lift'); kick(); };
    svg.onpointermove = e => { if (!drag) return; const [x, y] = pt(svg, e); drag.mv += Math.hypot(x - drag.px, y - drag.py); drag.px = x; drag.py = y; drag.x.x = x; drag.x.y = y - (e.pointerType === 'touch' ? 26 : 0); kick(); };
    const up = c => { if (!drag) return; const d = drag; drag = null; d.x.side = c ? d.from : d.mv < 8 ? (d.from === 0 ? 1 : d.from === 1 ? -1 : 0) : zone(d.x.x, d.x.y); ctx.sfx('place'); kick(); test(); };
    svg.onpointerup = () => up(false); svg.onpointercancel = () => up(true); a = tgt(); draw();
    const put = () => { p.count.forEach((c, k) => { let l = p.solution[k]; pcs.filter(x => x.k === k).forEach(x => { x.side = x.fixed || l > 0 ? -1 : 1; if (x.side < 0) l--; }); }); };
    return { hint() { const N = pcs.map(x => x.side); const want = k => p.solution[k]; // coloca bien una figura entera
        for (let k = 0; k < p.w.length; k++) { const l = pcs.filter(x => x.k === k), have = l.filter(x => x.side === -1).length, un = l.some(x => !x.side); if (have !== want(k) || un) { let q = want(k); l.sort((m, n) => (n.fixed ? 1 : 0) - (m.fixed ? 1 : 0)).forEach(x => { x.side = q-- > 0 ? -1 : 1; }); kick(); test(); return true; } } return N.length === 0; },
      reveal() { done = true; put(); kick(); }, destroy() { dead = true; cancelAnimationFrame(raf); } };
  }

  function clocks(el, p, ctx) {
    let h = null, m = p.minutes ? null : 0, act = 0, done = false; const lock = new Set();
    const hand = (v, len, w, c) => v === null ? '' : `<path d="M0 ${len * .16}V${-len}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" transform="rotate(${v * 30})"/>`;
    const face = (a, b, big) => `<circle r="48" fill="${big ? '#4a2816' : '#6d4126'}"/><circle r="43" fill="${C.papel}"/>${Array.from({ length: 12 }, (_, i) => `<path d="M0-39V${i % 3 ? -35 : -31}" stroke="${C.tinta}" stroke-width="${i % 3 ? 2 : 3.5}" transform="rotate(${i * 30})"/>`).join('')}${p.minutes ? hand(b, 33, 3, C.teja) : ''}${hand(a, p.minutes ? 21 : 28, 5.5, C.tinta)}<circle r="4" fill="${C.tinta}"/>`;
    function draw() {
      el.innerHTML = `<div class="cks">${p.shown.map(([a, b]) => `<svg viewBox="-50 -50 100 100">${face(a, b)}</svg>`).join('')}<span class="qm">?</span></div>${p.minutes ? `<div class="seg">${[ctx.t.hour, ctx.t.minute].map((x, i) => `<button data-a="${i}" class="${act === i ? 'on' : ''}">${x}</button>`).join('')}</div>` : ''}<svg class="dial" viewBox="-50 -50 100 100">${face(h, m, true)}${Array.from({ length: 12 }, (_, i) => `<text x="${27 * Math.sin(i * Math.PI / 6)}" y="${-27 * Math.cos(i * Math.PI / 6) + 2.6}" class="dn">${i || 12}</text>`).join('')}</svg><button class="btn" data-ok ${h === null || m === null ? 'disabled' : ''}>${ctx.t.check}</button>`;
      el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { act = +b.dataset.a; ctx.sfx('tap'); draw(); });
      const d = el.querySelector('.dial'); const set = e => { const [x, y] = pt(d, e); if (Math.hypot(x, y) > 52 || done || lock.has(act)) return false; const v = (Math.round(Math.atan2(x, -y) / (Math.PI / 6)) + 12) % 12; if ((act ? m : h) === v) return true; if (act) m = v; else h = v; ctx.sfx('tap'); return true; };
      d.onpointerdown = e => { e.preventDefault(); if (set(e)) { if (p.minutes && act === 0 && m === null) act = 1; draw(); } };
      el.querySelector('[data-ok]').onclick = () => { if (done || h === null || m === null) return; if (h === p.solution[0] && m === p.solution[1]) { done = true; ctx.solved(); } else ctx.almost(); };
    }
    draw();
    return { hint() { if (!lock.has(0) && h !== p.solution[0]) { h = p.solution[0]; lock.add(0); act = p.minutes ? 1 : 0; } else if (p.minutes && m !== p.solution[1]) { m = p.solution[1]; lock.add(1); } else return false; draw(); return true; }, reveal() { done = true; [h, m] = p.solution; draw(); } };
  }
  root.Puzzles = { route, mirrors, rings, code, order, balance, clocks };
})(window);
