// PROVA · beta 0.2
(function () {
  'use strict';
  const L = window.Logic, G = window.Gen, A = window.Art, Z = window.Puzzles, FX = (k, a) => window.Sound.play(k, a);
  const $ = document.getElementById('app'), KEY = 'prova.v2', HOME = 'https://oespinar.github.io/prototip/www/';
  const COATS = ['#b83c18', '#17614c', '#22365c', '#d99a24', '#4a2816'];

  // ---------- Guardado ----------
  const fresh = () => ({ v: 2, lang: /^(es|ca|gl|eu)/i.test(navigator.language || 'es') ? 'es' : 'en', name: '', on: false, mode: 'normal', sound: true, coat: 0, cases: {}, base: 0, trust: { iris: 0, teo: 0, marc: 0 }, pick: {}, seen: [], hint: '', points: 0, best: {}, stats: {}, off: 0, test: false, env: false });
  let S = load();
  function load() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 2) return Object.assign(fresh(), s); } catch (e) { }
    const s = fresh();
    try { const o = JSON.parse(localStorage.getItem('prova.v1')); if (o) { s.lang = o.lang || s.lang; s.base = Object.keys(o.progress || {}).length; } } catch (e) { } // los sellos de la 0.1 no se pierden
    return s;
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  let adsUsed = 0;
  const T = () => TEXTS[S.lang], li = () => S.lang === 'es' ? 0 : 1, esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const today = () => L.addDays(L.toISO(new Date()), S.off), nm = () => S.name || (S.lang === 'es' ? 'Candidato 7' : 'Candidate 7');
  const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`, fdate = iso => L.fromISO(iso).toLocaleDateString(S.lang === 'es' ? 'es-ES' : 'en-GB', { day: 'numeric', month: 'long' });
  const doneN = () => Object.values(S.cases).filter(c => c.seal).length, total = () => S.base + doneN();
  const seals = () => { const o = {}; for (const d in S.cases) if (S.cases[d].seal) o[d] = { seal: S.cases[d].seal }; return o; };
  // Rangos con tres grados: solo suben.
  const STEPS = [0, 1, 3, 5, 8, 11, 15, 20, 25, 30, 36, 43, 50, 60, 72], stepOf = n => { let r = 0; STEPS.forEach((v, i) => { if (n >= v) r = i; }); return r; }, rankName = i => `${T().ranks[Math.floor(i / 3)]} ${['I', 'II', 'III'][i % 3]}`;

  let off = null;
  function show(html, cls) { if (off) { off(); off = null; } closeSheet(); $.className = cls || ''; $.innerHTML = html; window.scrollTo(0, 0); }
  const on = (s, f) => $.querySelectorAll(s).forEach(b => { b.onclick = e => { FX('tap'); f(b, e); }; });
  const bar = (l, m, r) => `<header>${l || '<i></i>'}<div>${m || ''}</div>${r || '<i></i>'}</header>`, ib = (id, ic, lb) => `<button class="ib" data-go="${id}" aria-label="${lb}">${A.icon[ic]}</button>`;
  let sheet = null; function closeSheet() { if (sheet) { sheet.remove(); sheet = null; } }
  function openSheet(html, wire, hard) { closeSheet(); sheet = document.createElement('div'); sheet.className = 'veil'; sheet.innerHTML = `<div class="sheet" role="dialog">${html}</div>`; document.body.appendChild(sheet); if (!hard) sheet.onclick = e => { if (e.target === sheet) closeSheet(); }; if (wire) wire(sheet); }
  function toast(m) { document.querySelectorAll('.toast').forEach(t => t.remove()); const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), 2400); }
  async function send(text) { try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e && e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(text); toast(T().copied); } catch (e) { openSheet(`<textarea readonly rows="7">${esc(text)}</textarea><button class="btn" data-x>${T().close}</button>`, s => { s.querySelector('textarea').select(); s.querySelector('[data-x]').onclick = closeSheet; }); } }

  // ---------- Entrada ----------
  function intro() {
    show(`<div class="intro"><p class="lead">${T().invite}</p><button class="env" id="env" aria-label="${T().tapSeal}"><span class="flap"></span><span class="body"></span>${A.seal('red', 104)}</button><p class="hint">${T().tapSeal}</p>${langSeg()}</div>`, 'dark');
    wireLang(intro); tearable($.querySelector('#env'), () => sign());
  }
  function tearable(el, then) { // se rompe con un toque o arrastrando
    let y0 = null, gone = false; const s = el.querySelector('.seal'), go = () => { if (gone) return; gone = true; FX('tear'); s.style.transform = ''; el.classList.add('open'); setTimeout(then, 900); };
    el.onpointerdown = e => { y0 = [e.clientX, e.clientY]; try { el.setPointerCapture(e.pointerId); } catch (_) { } };
    el.onpointermove = e => { if (!y0 || gone) return; const dx = e.clientX - y0[0], dy = e.clientY - y0[1], d = Math.hypot(dx, dy); s.style.transform = `translate(calc(-50% + ${dx * .3}px), calc(-50% + ${dy * .3}px)) rotate(${dx * .15}deg)`; if (d > 90) go(); };
    el.onpointerup = () => { if (y0) go(); }; el.onclick = go;
  }
  function sign() {
    show(`<div class="letter rise"><div class="wax">${A.seal('red', 58)}</div><p class="inv">${T().invBody.replace('\n', '<br>')}</p><label for="nm">${T().sign}</label><input id="nm" maxlength="14" autocomplete="off" autocapitalize="words" placeholder="${T().namePh}" value="${esc(S.name)}"></div><h3>${T().howPlay}</h3>${modeSeg()}<p class="sub" id="mh">${T().modeHelp[S.mode]}</p><button class="btn" id="go">${T().enter}</button><p class="sub">${T().changeLater}</p>`, 'dark');
    wireMode(() => { $.querySelector('#mh').textContent = T().modeHelp[S.mode]; });
    $.querySelector('#go').onclick = () => { S.name = $.querySelector('#nm').value.trim().slice(0, 14); S.on = true; save(); FX('stamp'); openCase(today()); };
  }
  const seg = (k, l, cur) => `<div class="seg">${l.map(([v, t]) => `<button data-${k}="${v}" class="${v === cur ? 'on' : ''}" aria-pressed="${v === cur}">${t}</button>`).join('')}</div>`;
  const langSeg = () => seg('lang', [['es', 'Castellano'], ['en', 'English']], S.lang), modeSeg = () => seg('mode', Object.entries(T().modes), S.mode);
  const wireLang = f => on('[data-lang]', b => { S.lang = b.dataset.lang; save(); document.documentElement.lang = S.lang; f(); });
  const wireMode = f => on('[data-mode]', b => { S.mode = b.dataset.mode; save(); $.querySelectorAll('[data-mode]').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); f(); });

  // ---------- Inicio ----------
  function home() {
    const t = T(), td = today(), week = L.weekDates(td), ti = L.dayIndex(td), c = S.cases[td], n = total(), st = stepOf(n), nx = STEPS[st + 1], pct = nx ? (n - STEPS[st]) / (nx - STEPS[st]) * 100 : 100;
    const items = G.caseOf(td, c ? c.mode : S.mode), k = c ? c.res.length : 0, idx = c ? c.story : doneN(), ti2 = STORY[idx] ? STORY[idx].t[li()] : t.caseOf(fdate(td)), who = STORY[idx] ? STORY[idx].mini[0][0] : 'ada', miss = week.slice(0, ti).some(d => !(S.cases[d] && S.cases[d].seal));
    show(`${bar(`<button class="me" data-go="book" aria-label="${t.notebook}">${A.portrait('yo', 40, COATS[S.coat])}<span><b>${esc(nm())}</b><small>${rankName(st)}</small></span></button>`, '', ib('set', 'gear', t.settings))}
      <div class="xp"><i style="width:${pct}%"></i></div><p class="sub l">${nx ? t.toNext(nx - n) : t.top}</p>
      <section class="case ${c && c.seal ? 'fin' : ''}"><div class="pic">${A.portrait(who, 118)}</div><div class="tx"><small>${t.caseToday} · ${fdate(td)}</small><h1>${esc(ti2)}</h1></div>
      <div class="trio">${items.map((x, i) => `<span class="med ${i < k ? 'ok' : ''}">${A.icon[x.type]}<small>${t.types[x.type]}</small></span>`).join('')}</div>
      ${c && c.seal ? `<div class="donerow">${A.seal(c.seal, 62)}<div><b>${t.seal[c.seal]}</b><small>${t.next} <span id="cd"></span></small></div></div><button class="btn alt" id="again">${t.again}</button>` : `<button class="btn" id="play">${k ? t.resume : t.start}</button>`}</section>
      <section class="wk"><div class="lbl">${t.round} ${L.roundOf(td)}<span>${t.week(L.sealsInWeek(seals(), td))}</span></div><div class="days">${week.map((d, i) => { const q = S.cases[d]; return `<button data-d="${d}" ${i > ti ? 'disabled' : ''} class="${i === ti ? 'now' : ''}" aria-label="${fdate(d)}"><small>${t.days[i]}</small>${q && q.seal ? A.seal(q.seal, 34) : `<i class="${i < ti ? 'miss' : ''}">${L.fromISO(d).getDate()}</i>`}</button>`; }).join('')}</div>${miss ? `<p class="sub l">${t.recover}</p>` : ''}</section>
      <div class="lbl">${t.mode}</div>${modeSeg()}
      <div class="two"><button class="tile" data-go="practice">${A.icon.any}<b>${t.practice}</b><small>${t.points(S.points)}</small></button><button class="tile" data-go="book">${A.icon.book}<b>${t.notebook}</b><small>${t.seals(n)}</small></button></div>
      <button class="link" data-go="opinion">${A.icon.pen}${t.opinion}</button><p class="ver" id="ver">${t.version}</p>${S.test ? `<div class="test"><b>${t.test}</b><small>${td}</small><button data-t="d">${t.tDay}</button><button data-t="r">${t.tReal}</button></div>` : ''}`);
    on('[data-go]', b => ({ practice, book, opinion, set: settings }[b.dataset.go])());
    on('#play', () => openCase(td)); on('#again', () => result(td, true)); on('[data-d]', b => { const d = b.dataset.d, q = S.cases[d]; q && q.seal ? result(d, true) : openCase(d); });
    wireMode(home); let taps = 0; $.querySelector('#ver').onclick = () => { if (++taps > 4) { S.test = !S.test; save(); home(); } }; on('[data-t]', b => { S.off = b.dataset.t === 'd' ? S.off + 1 : 0; save(); home(); });
    const cd = $.querySelector('#cd'); if (cd) { const f = () => { const a = new Date(), b = new Date(a); b.setHours(24, 0, 0, 0); const s = (b - a) / 1000; cd.textContent = `${Math.floor(s / 3600)} h ${String(Math.floor(s % 3600 / 60)).padStart(2, '0')} min`; }; f(); const id = setInterval(f, 20000); off = () => clearInterval(id); }
  }

  // ---------- Caso del día ----------
  function openCase(d) {
    let c = S.cases[d]; if (!c) { c = S.cases[d] = { mode: S.mode, res: [], story: doneN() }; save(); }
    const items = G.caseOf(d, c.mode), go = () => play({ items, i: c.res.length, res: c.res.slice(), title: STORY[c.story] ? STORY[c.story].t[li()] : T().caseOf(fdate(d)), quit: home,
      step: r => { c.res.push(r); save(); },
      end: () => { const bf = stepOf(total()); c.story = doneN(); c.seal = c.res.some(r => r.s === 'gray') ? 'gray' : c.res.some(r => r.s === 'silver') ? 'silver' : 'gold'; c.t = c.res.reduce((a, r) => a + r.t, 0); save(); result(d, false, bf); } }), s = STORY[c.story];
    if (!c.res.length && s) talk(s.mini, go, STORY[c.story].t[li()]); else if (c.res.length > 2) result(d, true); else go();
  }

  // ---------- Pantalla de juego: una tanda de 1 o más puzles ----------
  function play(run) {
    const t = T(), it = run.items[run.i], p = G.make(it.type, it.level, it.seed); p.text = !!it.text; let used = 0, over = false, ms = 0, last = Date.now(), mod = null;
    const how = p.text ? t.howText : t.howTo[it.type];
    show(`${bar(ib('x', 'back', t.back), run.items.length > 1 ? `<span class="pips">${run.items.map((_, i) => `<i class="${i < run.i ? 'ok' : i === run.i ? 'cur' : ''}"></i>`).join('')}</span>` : esc(run.title), `<span class="tm" id="tm">0:00</span>`)}<div class="ph"><h2>${t.types[it.type]}</h2><p>${how}</p></div><div class="stage" id="st"></div><div class="tools"><button class="btn alt sm" id="hp">${A.icon.bulb}${t.help}</button>${S.test ? `<button class="btn alt sm" id="ts">${t.tSolve}</button>` : ''}</div>`, 'game');
    const st = $.querySelector('#st'), tick = () => { const n = Date.now(); if (!document.hidden && !over) ms += Math.min(n - last, 1500); last = n; const e = $.querySelector('#tm'); if (e) e.textContent = fmt(ms / 1000); }, id = setInterval(tick, 500);
    off = () => { clearInterval(id); if (mod && mod.destroy) mod.destroy(); };
    const done = s => { tick(); over = true; const r = { s, t: Math.max(1, Math.round(ms / 1000)), h: used }, q = S.stats[it.type] || (S.stats[it.type] = { n: 0, t: 0, h: 0, k: 0 }); q.n++; q.t += r.t; q.h += used; if (s === 'gray') q.k++; if (s === 'gold') { const k = it.type + it.level; r.best = !S.best[k] || r.t < S.best[k]; if (r.best) S.best[k] = r.t; } run.res.push(r); run.step && run.step(r); save(); return r; };
    const next = () => { if (run.i + 1 < run.items.length) { run.i++; play(run); } else run.end(run.res); };
    const ctx = { t, sfx: FX, who: k => k === 'ada' ? WHO.ada[li()].replace(/^[LT]/, m => m.toLowerCase()) : k === 'exam' ? (S.lang === 'es' ? 'la mujer de los guantes' : 'the woman in gloves') : WHO[k][li()], almost: () => { FX('almost'); st.classList.remove('near'); void st.offsetWidth; st.classList.add('near'); flag(st, t.almost, 'near'); },
      solved: () => { if (over) return; const r = done(used ? 'silver' : 'gold'); FX('solve'); st.classList.add('won'); flag(st, t.solved, 'won', fmt(r.t) + (r.best && S.stats[it.type].n > 1 ? ' · ' + t.newBest : '')); $.querySelector('.tools').innerHTML = `<button class="btn" id="nx">${t.cont}</button>`; const b = $.querySelector('#nx'); let went = false; b.onclick = () => { if (!went) { went = true; FX('page'); next(); } }; } };
    mod = Z[it.type](st, p, ctx); window.__p = { p, mod, ctx, next: () => $.querySelector('#nx') && $.querySelector('#nx').click() };
    const skip = see => { closeSheet(); if (over) return; done('gray'); if (!see) { next(); return; } mod.reveal(); st.classList.add('shown'); $.querySelector('.tools').innerHTML = `<button class="btn" id="nx">${t.cont}</button>`; $.querySelector('#nx').onclick = next; };
    const hint = () => { closeSheet(); used++; if (!mod.hint()) { used--; toast(t.noHint); return false; } FX('page'); return true; };
    on('[data-go]', () => run.quit()); on('#ts', () => { mod.reveal(); ctx.solved(); });
    on('#hp', () => { if (over) return; const fr = S.hint !== today(); openSheet(`<h2>${t.help}</h2><button class="opt" data-h="f" ${fr ? '' : 'disabled'}>${A.icon.bulb}<span><b>${t.hintFree}</b><small>${t.hintLeft(fr ? 1 : 0)}</small></span></button><button class="opt" data-h="a" ${adsUsed < 2 ? '' : 'disabled'}>${A.icon.bulb}<span><b>${t.hintAd}</b><small>${adsUsed < 2 ? t.adSim : t.adNone}</small></span></button><button class="opt" data-h="s">${A.icon.more}<span><b>${t.skip}</b><small>${t.skipHelp}</small></span></button><button class="opt" data-h="v">${A.icon.help}<span><b>${t.see}</b><small>${t.skipHelp}</small></span></button><button class="link" data-h="x">${t.close}</button>`, s => s.querySelectorAll('[data-h]').forEach(b => { b.onclick = () => { const k = b.dataset.h; if (k === 'x') closeSheet(); if (k === 'f') { if (hint()) { S.hint = today(); save(); } } if (k === 'a') { let n = 3; openSheet(`<div class="ad">${t.ad}<b id="an">3</b></div>`, null, true); const i = setInterval(() => { const e = document.getElementById('an'); if (!e) { clearInterval(i); return; } if (--n) e.textContent = n; else { clearInterval(i); if (hint()) adsUsed++; } }, 900); } if (k === 's') skip(false); if (k === 'v') skip(true); }; })); });
  }
  function flag(st, txt, cls, sub) { const o = $.querySelector('.flag'); if (o) o.remove(); const f = document.createElement('div'); f.className = 'flag ' + cls; f.setAttribute('role', 'status'); f.innerHTML = `<b>${txt}</b>${sub ? `<small>${sub}</small>` : ''}`; st.appendChild(f); if (cls === 'near') setTimeout(() => f.remove(), 1100); }

  // ---------- Resultado ----------
  function result(d, seen, bf) {
    const t = T(), c = S.cases[d], n = total(), st = stepOf(n), up = bf !== undefined && st > bf, nr = up && Math.floor(st / 3) > Math.floor(bf / 3), s = STORY[c.story], items = G.caseOf(d, c.mode);
    show(`${bar('', fdate(d), '')}<div class="res ${seen ? 'still' : ''}"><div class="paper"><small>${s ? esc(s.t[li()]) : t.caseOf(fdate(d))}</small>${c.res.map((r, i) => `<div class="rr">${A.icon[items[i].type]}<span>${t.types[items[i].type]}</span><b>${fmt(r.t)}</b><i class="dot ${r.s}"></i></div>`).join('')}<div class="tot">${t.modes[c.mode]}<b>${fmt(c.t)}</b></div><div class="stampit">${A.seal(c.seal, 108)}</div></div><h2>${t.seal[c.seal]}</h2><p class="sub">${t.sealWhy[c.seal]}</p>
      ${up ? `<div class="up">${A.portrait('yo', 52, COATS[S.coat])}<div><small>${t.rankUp}</small><b>${rankName(st)}</b>${nr ? `<small>${t.coat}</small>` : ''}</div></div>` : ''}</div>
      <button class="btn" id="ct">${t.cont}</button><div class="two"><button class="btn alt" id="sh">${A.icon.share}${t.share}</button><button class="btn alt" id="ch">${A.icon.swords}${t.challenge}</button></div>`, 'dark');
    if (!seen) { setTimeout(() => FX('stamp'), 620); if (up) setTimeout(() => FX('rank'), 1300); }
    if (nr) { S.coat = Math.floor(st / 3); save(); }
    on('#ct', () => { if (s) scene(c.story, () => home()); else home(); });
    on('#sh', () => send(`${t.shareHead(fdate(d))} · ${t.modes[c.mode]}\n${c.res.map(r => ({ gold: '🟡', silver: '⚪', gray: '⚫' }[r.s])).join('')} ${fmt(c.t)}\n${HOME}`));
    on('#ch', () => challenge(items, c.res));
  }

  // ---------- Escenas ----------
  const line = ([w, es, en]) => [w, (S.lang === 'es' ? es : en).replace(/\{n\}/g, nm())];
  function talk(lines, then, title) { // una frase por toque
    let i = 0, tm = 0, full = false; const draw = () => {
      const [w, tx] = line(lines[i]); clearInterval(tm); full = false;
      show(`${bar('', title ? esc(title) : '', `<button class="skip" id="sk">${A.icon.more}</button>`)}<button class="scene" id="sc"><span class="face" >${A.portrait(w, 236, COATS[S.coat])}</span><span class="say"><b>${WHO[w][li()]}</b><span class="tt"><span class="gh">${esc(tx)}</span><span class="tp" id="tp"></span></span><i>${i + 1}/${lines.length}</i></span></button>`, 'dark talk');
      off = () => clearInterval(tm); const el = $.querySelector('#tp'); let k = 0; FX('page'); tm = setInterval(() => { k += 2; el.textContent = tx.slice(0, k); if (k >= tx.length) { clearInterval(tm); full = true; } }, 28);
      $.querySelector('#sc').onclick = () => { if (!full) { clearInterval(tm); el.textContent = tx; full = true; } else if (++i < lines.length) draw(); else then(); }; $.querySelector('#sk').onclick = () => { FX('tap'); then(true); };
    }; draw();
  }
  function scene(k, then) {
    const s = STORY[k], t = T(), first = !S.seen.includes(k), title = s.t[li()];
    const close = () => { if (first) { S.seen.push(k); save(); toast(t.noted); } if (s.envelope) letter(then); else if (k === STORY.length - 1) then(); else then(); };
    const end = () => talk(s.end, close, title);
    const ask = sk => { if (!s.choice) { sk ? close() : end(); return; } if (S.pick[k] !== undefined && !first) { talk(s.choice[S.pick[k]][2], x => x ? close() : end(), title); return; }
      show(`${bar('', esc(title), '')}<div class="pickw">${A.portrait('yo', 150, COATS[S.coat])}${s.choice.map((c, i) => `<button class="opt big" data-c="${i}">${esc(c[0][li()])}</button>`).join('')}</div>`, 'dark'); on('[data-c]', b => { const i = +b.dataset.c; S.pick[k] = i; S.trust[s.choice[i][1]]++; save(); talk(s.choice[i][2], x => x ? close() : end(), title); }); };
    const table = sk => { if (!s.table) { ask(sk); return; } const saw = new Set(); const dr = o => { show(`${bar('', esc(title), '')}<p class="lead">${o === undefined ? t.table : '«' + esc(s.table[o][1][li()]).replace(/^«|»$/g, '') + '»'}</p><div class="tbl">${s.table.map((x, i) => `<button data-o="${i}" class="${saw.has(i) ? 'ok' : ''} ${o === i ? 'cur' : ''}">${OBJ[i]}<small>${x[0][li()]}</small></button>`).join('')}</div>${saw.size > 2 ? `<button class="btn" id="ct">${t.cont}</button>` : ''}`, 'dark'); on('[data-o]', b => { saw.add(+b.dataset.o); dr(+b.dataset.o); }); on('#ct', () => ask(false)); }; dr(); };
    talk(s.main, table, title);
  }
  const OBJ = ['<svg viewBox="0 0 100 100"><path d="M30 90V52L20 34q-2-7 4-7 4 0 6 5l5 9V16q0-6 5-6t5 6v18V11q0-6 5-6t5 6v24V15q0-6 5-6t5 6v24V24q0-5 4-5t5 5v38q0 10-6 16v12Z" fill="#14100f"/><path d="M30 78h43v12H30z" fill="#2f2624"/></svg>', '<svg viewBox="0 0 100 100"><path d="M36 2h28l-3 24H39zM36 98h28l-3-24H39z" fill="#6d4126"/><circle cx="50" cy="50" r="29" fill="#c08d3a"/><circle cx="50" cy="50" r="23" fill="#f6ead2"/><path d="M50 50V33M50 50L62 57" stroke="#2a1710" stroke-width="4" stroke-linecap="round"/></svg>', '<svg viewBox="0 0 100 100"><path d="M8 28L88 20 93 72 13 80Z" fill="#f6ead2"/><path d="M22 42l50-5M23 53l58-6M24 64l30-3" stroke="#2a1710" stroke-width="3.500" stroke-linecap="round"/><path d="M84 74q-14-8-22 4t-16 2" fill="none" stroke="#b5391f" stroke-width="3"/></svg>'];
  function letter(then) {
    const t = T(); show(`<div class="intro"><p class="lead">${t.env}</p><button class="env" id="env"><span class="flap"></span><span class="body"></span>${A.seal('red', 104)}</button><p class="hint">${t.envOpen}</p></div>`, 'dark');
    tearable($.querySelector('#env'), () => { S.env = true; save(); show(`${docHTML()}<p class="sub">${t.storyEnd}</p><button class="btn" id="ct">${t.cont}</button>`, 'dark'); on('#ct', () => then()); });
  }
  const docHTML = () => `<div class="letter rise doc"><small>${T().envDoc}</small><p class="inv">${T().invBody.replace('\n', '<br>')}</p><p class="sig">${T().envSign}: <s>Noa Vilar</s></p><p class="nt">${T().envNote}</p></div>`;

  // ---------- Práctica y retos ----------
  function practice() {
    const t = T(); show(`${bar(ib('x', 'back', t.back), t.practice, `<span class="tm">${t.points(S.points)}</span>`)}<p class="lead l">${t.prIntro}</p>${modeSeg()}<div class="grid">${[...G.TYPES, 'any'].map(k => `<button class="tile" data-k="${k}">${A.icon[k]}<b>${k === 'any' ? t.any : t.types[k]}</b><small>${S.best[k + (G.BASE[S.mode] + 1)] ? t.best + ' ' + fmt(S.best[k + (G.BASE[S.mode] + 1)]) : '&nbsp;'}</small></button>`).join('')}</div>`);
    on('[data-go]', home); wireMode(practice); on('[data-k]', b => one(b.dataset.k));
  }
  function one(k) {
    const type = k === 'any' ? G.TYPES[Math.floor(Math.random() * 7)] : k, items = [{ type, level: G.BASE[S.mode] + 1, seed: Math.floor(Math.random() * 4294967295) }];
    play({ items, i: 0, res: [], title: T().practice, quit: practice, end: r => { const t = T(), q = r[0], pt = q.s === 'gray' ? 0 : { relajado: 1, normal: 2, experto: 4 }[S.mode]; S.points += pt; save();
      show(`${bar(ib('x', 'back', t.back), t.practice, `<span class="tm">${t.points(S.points)}</span>`)}<div class="prres"><span class="bigic">${A.icon[type]}</span><h1>${fmt(q.t)}</h1><p class="sub">${q.best ? t.newBest : S.best[type + items[0].level] ? t.best + ' ' + fmt(S.best[type + items[0].level]) : ''}</p>${pt ? `<b class="pts">${t.plus(pt)}</b>` : ''}</div><button class="btn" id="an">${t.another}</button>${q.s === 'gold' ? `<button class="btn alt" id="ch">${A.icon.swords}${t.challenge}</button>` : ''}`);
      on('[data-go]', practice); on('#an', () => one(k)); on('#ch', () => challenge(items, r)); } });
  }
  // El enlace lleva los puzles (tipo, nivel y semilla) y los tiempos. No hay servidor.
  const b64 = { e: s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), d: s => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/')))) };
  function challenge(items, res) { const base = /^https?:$/.test(location.protocol) && /github\.io$|^localhost$|^127\./.test(location.hostname) ? location.origin + location.pathname : HOME; const n = S.name || T().someone; send(`${T().chMsg(n)}\n${base}#reto=${b64.e(JSON.stringify([1, n, items.map((x, i) => [G.TYPES.indexOf(x.type), x.level, x.seed >>> 0, res[i].s === 'gold' ? res[i].t : 0, x.text ? 1 : 0])]))}`); }
  function readCh() { const m = /reto=([\w-]+)/.exec(location.hash); if (!m) return null; try { const [v, n, l] = JSON.parse(b64.d(m[1])); if (v !== 1 || !Array.isArray(l) || !l.length || l.length > 3) return 'bad'; const items = l.map(([k, lv, sd, tt, tx]) => { if (!G.TYPES[k] || !(lv >= 0 && lv < 7 && lv % 1 === 0) || !Number.isFinite(sd)) throw 0; return { type: G.TYPES[k], level: lv, seed: sd >>> 0, t: Math.max(0, +tt || 0), text: !!tx && G.TYPES[k] === 'order' }; }); return { n: String(n).slice(0, 14), items }; } catch (e) { return 'bad'; } }
  function rival(c) {
    const t = T(), leave = () => { history.replaceState(null, '', location.pathname + location.search); S.on ? home() : intro(); };
    if (c === 'bad') { show(`<p class="lead">${t.chBad}</p><button class="btn" id="x">${t.cont}</button>`, 'dark'); on('#x', leave); return; }
    show(`${bar(ib('x', 'back', t.back), '', '')}<div class="chal">${A.icon.swords}<h1>${esc(t.chTitle(c.n))}</h1><p class="lead">${t.chBody(c.items.length)}</p><div class="trio">${c.items.map(x => `<span class="med">${A.icon[x.type]}<small>${t.types[x.type]}</small></span>`).join('')}</div></div><button class="btn" id="go">${t.chGo}</button>${langSeg()}`, 'dark'); on('[data-go]', leave); wireLang(() => rival(c));
    on('#go', () => play({ items: c.items, i: 0, res: [], title: t.chTitle(c.n), quit: leave, end: r => { let a = 0, b = 0; const rows = c.items.map((x, i) => { const me = r[i].s === 'gold' ? r[i].t : 0, w = me === x.t ? 0 : !x.t ? 1 : !me ? -1 : me < x.t ? 1 : -1; if (w > 0) a++; if (w < 0) b++; return `<div class="rr"><b class="${w > 0 ? 'w' : ''}">${me ? fmt(me) : '—'}</b><span>${A.icon[x.type]}${t.types[x.type]}</span><b class="${w < 0 ? 'w' : ''}">${x.t ? fmt(x.t) : '—'}</b></div>`; }).join('');
      show(`${bar('', '', '')}<h1 class="ctr">${a > b ? t.chWin : a === b ? t.chDraw : t.chAlmost}</h1><div class="paper vs"><div class="rr hd"><b>${t.you}</b><span></span><b>${esc(c.n)}</b></div>${rows}</div><p class="sub">${r.some(x => x.s !== 'gold') ? t.chHelp : ''}</p><button class="btn" id="bk">${t.chBack}</button><button class="btn alt" id="x">${S.on ? t.cont : t.chJoin}</button>`, 'dark'); if (a > b) FX('rank'); on('#bk', () => challenge(c.items, r)); on('#x', leave); } }));
  }

  // ---------- Cuaderno, ajustes y opinión ----------
  function book() {
    const t = T(), n = total(), st = stepOf(n), un = Math.floor(st / 3), sk = L.weeklyStreak(seals(), today());
    show(`${bar(ib('x', 'back', t.back), t.notebook, '')}<div class="card id">${A.portrait('yo', 84, COATS[S.coat])}<div><h2>${esc(nm())}</h2><b>${rankName(st)}</b><small>${t.seals(n)}${sk ? ' · ' + t.streak(sk) : ''}</small></div></div>
      <div class="lbl">${t.coats}</div><div class="coats">${COATS.map((c, i) => `<button data-c="${i}" ${i > un ? 'disabled' : ''} class="${i === S.coat ? 'on' : ''}" style="background:${c}" aria-label="${t.coats} ${i + 1}">${i > un ? A.icon.code : ''}</button>`).join('')}</div>
      <div class="lbl">${t.notes}</div>${S.seen.length ? `<div class="card notes">${S.seen.map(k => `<p>${esc(STORY[k].note[li()])}</p>`).join('')}</div>` : `<p class="sub l">${t.empty}</p>`}
      ${S.env ? `<div class="lbl">${t.docs}</div>${docHTML()}` : ''}${S.seen.length ? `<div class="lbl">${t.scenes}</div>${S.seen.map(k => `<button class="opt" data-s="${k}">${A.portrait(STORY[k].main[0][0], 40)}<span><b>${esc(STORY[k].t[li()])}</b><small>${t.dayN(k + 1)}</small></span></button>`).join('')}` : ''}`);
    on('[data-go]', home); on('[data-c]', b => { S.coat = +b.dataset.c; save(); book(); }); on('[data-s]', b => { const k = +b.dataset.s; talk([...STORY[k].mini, ...STORY[k].main, ...(STORY[k].choice && S.pick[k] !== undefined ? STORY[k].choice[S.pick[k]][2] : []), ...STORY[k].end], book, STORY[k].t[li()]); });
  }
  function settings() {
    const t = T(); show(`${bar(ib('x', 'back', t.back), t.settings, '')}<div class="lbl">${t.name}</div><input id="nm" maxlength="14" value="${esc(S.name)}" placeholder="${t.namePh}"><div class="lbl">${t.sound}</div>${seg('snd', [['1', t.on], ['0', t.off]], S.sound ? '1' : '0')}<div class="lbl">${t.language}</div>${langSeg()}<div class="gap"></div><button class="link" id="rs">${t.reset}</button>`);
    on('[data-go]', home); wireLang(settings); $.querySelector('#nm').oninput = e => { S.name = e.target.value.trim(); save(); }; on('[data-snd]', b => { S.sound = b.dataset.snd === '1'; save(); window.Sound.set(S.sound); settings(); });
    on('#rs', () => openSheet(`<h2>${t.reset}</h2><p>${t.resetAsk}</p><button class="btn" data-n>${t.no}</button><button class="btn alt" data-y>${t.yes}</button>`, s => { s.querySelector('[data-n]').onclick = closeSheet; s.querySelector('[data-y]').onclick = () => { try { localStorage.removeItem(KEY); localStorage.removeItem('prova.v1'); } catch (e) { } S = fresh(); intro(); }; }));
  }
  function opinion() {
    const t = T(), a = { n: null, l: new Set(), c: new Set(), b: null, p: null }; const chips = (k, l) => `<div class="chips">${l.map((x, i) => `<button data-q="${k}" data-v="${i}">${x}</button>`).join('')}</div>`;
    show(`${bar(ib('x', 'back', t.back), t.opinion, '')}<p class="lead l">${t.opIntro}</p><h3>${t.op[0]}</h3><div class="chips num">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => `<button data-q="n" data-v="${i}">${i}</button>`).join('')}</div><h3>${t.op[1]}</h3>${chips('l', t.opLike)}<h3>${t.op[2]}</h3>${chips('c', t.opChange)}<h3>${t.op[3]}</h3>${chips('b', t.opYN)}<h3>${t.op[4]}</h3>${chips('p', t.opYN)}<h3>${t.op[5]}</h3><textarea id="tx" rows="3" maxlength="600" placeholder="${t.opPh}"></textarea><button class="btn" id="sd">${t.opSend}</button>`);
    on('[data-go]', home); on('[data-q]', b => { const k = b.dataset.q, v = +b.dataset.v; if (a[k] instanceof Set) { a[k].has(v) ? a[k].delete(v) : a[k].add(v); b.classList.toggle('on'); } else { a[k] = v; $.querySelectorAll(`[data-q="${k}"]`).forEach(x => x.classList.toggle('on', x === b)); } });
    on('#sd', () => { const E = TEXTS.es, cs = Object.values(S.cases).filter(c => c.seal), g = k => cs.filter(c => c.seal === k).length, yn = v => v === null ? '-' : E.opYN[v]; // el informe sale siempre en castellano y con el mismo formato
      send(`PROVA 0.2 · Opinión de ${nm()}\nNota: ${a.n || '-'}/10\nLe gusta: ${[...a.l].map(i => E.opLike[i]).join(', ') || '-'}\nCambiaría: ${[...a.c].map(i => E.opChange[i]).join(', ') || '-'}\nVolvería mañana: ${yn(a.b)}\nPagaría 1,99 €: ${yn(a.p)}\nComentario: ${$.querySelector('#tx').value.trim() || '-'}\n---\nCasos: ${cs.length} (oro ${g('gold')}, plata ${g('silver')}, gris ${g('gray')}) · modo ${S.mode} · puntos ${S.points} · escenas ${S.seen.length}\n${Object.entries(S.stats).map(([k, q]) => `${E.types[k]}: ${q.n} jugados, media ${fmt(q.t / q.n)}, pistas ${q.h}, saltados ${q.k}`).join('\n')}`); toast(t.opThanks); });
  }

  document.documentElement.lang = S.lang; window.Sound.set(S.sound);
  const boot = () => { const c = readCh(); if (c) rival(c); else if (S.on) home(); else intro(); };
  window.addEventListener('hashchange', () => { if (readCh()) boot(); }); let day = today(); document.addEventListener('visibilitychange', () => { if (!document.hidden && today() !== day) { day = today(); if ($.querySelector('.case')) home(); } });
  boot(); if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => { });
})();
