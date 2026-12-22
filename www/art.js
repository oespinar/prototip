// Dibujos propios en SVG: retratos de papel recortado, figuras, símbolos, sellos e iconos.
(function (root) {
  'use strict';
  const C = { rojo: '#b5391f', verde: '#17614c', azul: '#22365c', mostaza: '#d99a24', papel: '#f6ead2', tinta: '#2a1710', teja: '#b83c18', nogal: '#4a2816', arena: '#d9b98f', laton: '#c08d3a', ciruela: '#6d2f4a', gris: '#6f7a78' };
  const PCOL = [C.rojo, C.azul, C.mostaza, C.verde, C.ciruela, '#4d7ea8', '#8a5a2b', C.gris];
  // ---- Retratos sin rostro: se reconocen por la silueta y un objeto propio ----
  const skin = ['#e3b48c', '#c98f63', '#f0c9a4', '#d7a67c'];
  const bust = (bg, sk, coat, back, front, extra) => `<rect width="100" height="100" rx="14" fill="${bg}"/>${back}<path d="M14 100 Q16 72 38 68 L62 68 Q84 72 86 100Z" fill="${coat}"/><path d="M42 58h16v13q-8 7-16 0z" fill="${sk}" style="filter:brightness(.86)"/><ellipse cx="50" cy="42" rx="17" ry="20" fill="${sk}"/>${front}${extra || ''}`;
  const P = {
    iris: () => bust('#e8c987', skin[0], '#6b4a34', '<g fill="#2f1a12"><circle cx="50" cy="30" r="22"/><circle cx="32" cy="38" r="12"/><circle cx="68" cy="38" r="12"/><circle cx="57" cy="13" r="11"/></g>', '<path d="M32 40Q33 22 50 23Q67 22 68 40Q60 31 50 31Q40 31 32 40Z" fill="#2f1a12"/><rect x="42" y="9" width="32" height="4" rx="2" fill="#e8b02a" transform="rotate(-18 58 11)"/>', `<path d="M30 64q20 12 40 0l4 11q-24 13-48 0z" fill="${C.mostaza}"/><path d="M60 73l10 24h-13l-5-22z" fill="#c2851a"/>`),
    teo: () => bust('#b9c3b4', skin[2], '#33413f', '', '<path d="M33 36Q33 20 50 20Q67 20 67 36Q60 28 50 28Q40 28 33 36Z" fill="#5a4030"/><g fill="none" stroke="#2a1710" stroke-width="2.6"><circle cx="42" cy="43" r="6.5"/><circle cx="58" cy="43" r="6.5"/><path d="M48.5 43h3"/></g>', `<g transform="translate(74 82)"><circle r="12" fill="${C.laton}"/><circle r="9" fill="${C.papel}"/><path d="M0 0V-6M0 0L4 3" stroke="${C.tinta}" stroke-width="2"/><rect x="-2" y="-17" width="4" height="5" fill="${C.laton}"/></g>`),
    marc: () => bust('#cfdcdc', skin[2], '#5b6d86', '', '<path d="M31 42Q28 18 52 18Q72 19 68 42Q66 30 56 29Q44 34 36 29Q32 34 31 42Z" fill="#b98a45"/><path d="M42 51q8 7 16 0" fill="none" stroke="#8d4f35" stroke-width="2.6" stroke-linecap="round"/>', `<path d="M42 70l8 9 8-9 4 30H38z" fill="#f3ead9"/><g transform="translate(76 84)"><rect x="-13" y="-7" width="26" height="15" rx="4" fill="#9fb7b0"/><rect x="-13" y="-7" width="26" height="5" rx="2" fill="#7d9992"/><circle cy="3" r="3" fill="#fff"/></g>`),
    lena: () => bust('#e2c3b4', skin[2], '#8b6f8c', '<path d="M27 74Q24 18 50 18Q76 18 73 74Z" fill="#3b2a26"/>', '<path d="M32 40V30Q36 20 50 20Q64 20 68 30V40Z" fill="#3b2a26"/>', '<path d="M34 66q16 9 32 0l2 9q-18 9-36 0z" fill="#a389a4"/><path d="M72 96L86 72" stroke="#d99a24" stroke-width="5"/><path d="M86 72l3-6-6 4z" fill="#2a1710"/>'),
    ada: () => bust('#d8b27c', skin[1], '#4f5b45', '<circle cx="50" cy="15" r="12" fill="#a9a49a"/><path d="M34 20l30-12M66 22L38 8" stroke="#c08d3a" stroke-width="2.4"/>', '<path d="M32 40Q32 20 50 20Q68 20 68 40Q60 27 50 27Q40 27 32 40Z" fill="#b8b3a8"/>', `<circle cx="58" cy="42" r="8" fill="#f6ead2" stroke="${C.tinta}" stroke-width="3.5"/><circle cx="58" cy="42" r="3" fill="#7fa3a0"/><path d="M66 40l5-10" stroke="${C.tinta}" stroke-width="2"/>`),
    exam: () => bust('#6b2a18', '#d9b79c', '#a63f1d', '', '<path d="M31 44Q28 18 50 18Q72 18 69 44L66 34Q50 26 34 34Z" fill="#14100f"/>', '<path d="M38 68l12 14 12-14 3 5-15 20-15-20z" fill="#7c2c12"/><path d="M20 100q2-14 12-12l22 2q6 1 5 5-1 4-7 4l-10 1z" fill="#14100f"/><path d="M80 100q-2-16-12-14l-16 4q-5 2-4 6 2 4 7 3l8 1z" fill="#1d1715"/>'),
    yo: (col) => bust('#efd9b0', skin[3], col || C.teja, '', '<path d="M22 32Q50 23 78 32Q50 40 22 32Z" fill="#3a2418"/><path d="M34 31Q34 12 50 13Q66 12 66 31Q50 36 34 31Z" fill="#4a2f20"/><path d="M34 29Q50 34 66 29V25Q50 30 34 25Z" fill="#b83c18"/>', `<path d="M36 68l14 17 14-17 6 5-20 27-20-27z" fill="rgba(0,0,0,.22)"/>`),
  };
  const portrait = (who, size, col) => `<svg class="pt" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">${(P[who] || P.yo)(col)}</svg>`;
  // ---- Figuras de la balanza (centro 0,0; radio 1 = 20) ----
  const FIG = [
    `<g><path d="M-17-13L12-13L12 17L-17 17Z" fill="#cf4a2a"/><path d="M-17-13L-10-20L19-20L12-13Z" fill="#e8765a"/><path d="M12-13L19-20V10L12 17Z" fill="#8f2a13"/></g>`,
    `<g><circle r="17.5" fill="#22365c"/><path d="M-17.5 0a17.5 17.5 0 0 0 35 0q-6 11-17.5 11T-17.5 0" fill="#15233f"/><ellipse cx="-6" cy="-8" rx="5" ry="3.5" fill="#8ba3cf" transform="rotate(-30 -6 -8)"/></g>`,
    `<g><path d="M0-21L6 17H-19Z" fill="#2a8567"/><path d="M0-21L19 11L6 17Z" fill="#0f4637"/></g>`,
    `<g><path d="M-14-12V12A14 5 0 0 0 14 12V-12Z" fill="#d99a24"/><path d="M4-7V17A14 5 0 0 0 14 12V-12Z" fill="#a96f12"/><ellipse cy="-12" rx="14" ry="5.5" fill="#f0c05a"/></g>`];
  // ---- Símbolos (24x24, centrados) ----
  const SYM = [
    `<path d="M-9 0A9 9 0 1 1 3 8.5A11 11 0 0 0-9 0Z"/>`, `<path d="M0-10L2.9-3.5 10-2.9 4.6 1.8 6.2 8.8 0 5-6.2 8.8-4.6 1.8-10-2.9-2.9-3.5Z"/>`,
    `<path fill-rule="evenodd" d="M-5-9a5 5 0 0 1 10 0q0 3-3 4.5V8h4v3H2v0H-2V-4.5Q-5-6-5-9ZM-2-9a2 2 0 0 0 4 0 2 2 0 0 0-4 0Z"/>`, `<path fill-rule="evenodd" d="M-11 0Q0-13 11 0Q0 13-11 0ZM-4 0a4 4 0 0 0 8 0 4 4 0 0 0-8 0Z"/>`,
    `<path d="M-8 10V-3L-5-3V-7H-2V-3H2V-10H8V10H3V4H-1V10Z"/>`, `<path d="M0-11Q9 0 6 6Q3 10 0 10T-6 6Q-9 0 0-11Z"/>`, `<path d="M-9-7L0-2 9-7V7L0 11-9 7Z M-9-7L0-11 9-7"/>`, `<path d="M-2-11H2V-3L9-7 11-3.5 4 0 11 3.5 9 7 2 3V11H-2V3L-9 7-11 3.5-4 0-11-3.5-9-7-2-3Z"/>`];
  const sym = (i, x, y, s, col) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${col || PCOL[i]}">${SYM[i]}</g>`;
  // ---- Sello de lacre ----
  const WAX = { gold: ['#c9942e', '#8f6414', '#f1cf7e'], silver: ['#a9adab', '#6c7371', '#e3e7e4'], gray: ['#8d7c6c', '#5e5045', '#b8a896'], red: ['#b5391f', '#7a1f0e', '#e0705a'] };
  function seal(k, size, cls) {
    const [a, b, c] = WAX[k] || WAX.red;
    return `<svg class="seal ${cls || ''}" width="${size}" height="${size}" viewBox="0 0 120 120" aria-hidden="true"><path d="M61 5C76 3 86 13 97 21C110 31 113 42 112 57C117 71 109 84 101 94C92 108 77 111 62 113C46 119 34 109 23 100C9 91 8 76 7 61C3 46 13 35 21 24C32 12 45 8 61 5Z" fill="${b}"/><path d="M60 8C74 6 84 15 94 23C106 32 109 43 108 56C112 69 105 81 97 90C89 103 75 106 61 108C47 113 36 104 26 96C13 88 12 74 11 60C8 47 17 37 24 27C34 16 46 11 60 8Z" fill="${a}"/><path d="M24 40Q36 17 62 16" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/><circle cx="60" cy="60" r="33" fill="${b}" opacity=".45"/><circle cx="60" cy="61.5" r="32" fill="${a}"/><g fill="${b}"><path d="M46 80V50h5v-7h6v7h6v-7h6v7h5V80H64V71q-4-6-8 0V80Z"/><path d="M44 83h32v4H44z"/></g></svg>`;
  }
  // ---- Iconos ----
  const I = (d, f) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" ${f ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"'}>${d}</svg>`;
  const icon = {
    back: I('<path d="M15 5l-7 7 7 7"/>'), bulb: I('<path d="M9 18h6M10 21h4M8 14a6 6 0 1 1 8 0q-1 1-1 2H9q0-1-1-2z"/>'), more: I('<path d="M5 5l7 7-7 7M13 5l7 7-7 7"/>'), help: I('<path d="M9 9a3 3 0 1 1 4 3q-1 .6-1 2M12 18v.1"/>'),
    book: I('<path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM9 4v16M12.5 9H16"/>'), sound: I('<path d="M4 9h4l5-4v14l-5-4H4zM17 9q2 3 0 6"/>'), mute: I('<path d="M4 9h4l5-4v14l-5-4H4zM17 10l4 4M21 10l-4 4"/>'),
    share: I('<path d="M12 15V4M8 7l4-4 4 4M5 13v7h14v-7"/>'), again: I('<path d="M19 12a7 7 0 1 1-2-5M19 3v5h-5"/>'), swords: I('<path d="M4 4l12 12M20 4L8 16M6 14l4 4M18 14l-4 4M5 19l2-2M19 19l-2-2"/>'), pen: I('<path d="M4 20l1-5L16 4l4 4L9 19z"/>'),
    gear: I('<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>'), route: I('<path d="M5 19V9q0-4 4-4t4 4v6q0 4 3.5 4T20 15V5"/>'), mirrors: I('<path d="M3 17h7V7h11M7 20l6-6M7 10l6-6"/>'), rings: I('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4"/>'), code: I('<rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M9 15h.1M12 15h.1M15 15h.1"/>'),
    order: I('<path d="M4 20h16M6 20V6h3v14M11 20V9h3v11M15.5 19.5L18 7l2.5.6L18 20"/>'), balance: I('<path d="M12 4v16M8 20h8M4 8l16-2M4 8l-2 6h5zM20 6l-2 6h5z"/>'), clocks: I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>'), any: I('<path d="M4 7h4l8 10h4M4 17h4l2.5-3M13.5 10L16 7h4M18 5l2 2-2 2M18 15l2 2-2 2"/>'),
  };
  const app = { C, PCOL, portrait, FIG, sym, seal, icon, SYM };
  root.Art = app;
})(window);
