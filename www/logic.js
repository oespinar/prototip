// Lógica pura de PROVA: fechas y racha.
// Sin DOM, para poder probarla aparte.
(function (root) {
  const SEASON_START = '2026-12-21'; // lunes de la Ronda 1 de la beta
  const DAY = 86400000;

  // ---------- Fechas (siempre en hora local) ----------
  function toISO(d) {
    const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), dd = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${dd}`;
  }
  function fromISO(s) { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }
  function addDays(iso, n) { const d = fromISO(iso); d.setDate(d.getDate() + n); return toISO(d); }
  function dayIndex(iso) { return (fromISO(iso).getDay() + 6) % 7; } // 0 = lunes
  function mondayOf(iso) { return addDays(iso, -dayIndex(iso)); }
  function roundOf(iso) {
    const diff = Math.round((fromISO(mondayOf(iso)) - fromISO(SEASON_START)) / DAY / 7);
    return Math.max(1, diff + 1);
  }
  function weekDates(iso) { const m = mondayOf(iso); return [0, 1, 2, 3, 4, 5, 6].map(i => addDays(m, i)); }

  // ---------- Progreso ----------
  function sealsInWeek(progress, iso) { return weekDates(iso).filter(d => progress[d]).length; }
  // Racha semanal: semanas seguidas con 3 o más sellos. La semana en curso suma si ya llega a 3, pero nunca rompe.
  function weeklyStreak(progress, today) {
    let streak = 0; let m = mondayOf(today);
    if (sealsInWeek(progress, m) >= 3) streak++;
    m = addDays(m, -7);
    while (sealsInWeek(progress, m) >= 3) { streak++; m = addDays(m, -7); }
    return streak;
  }
  const api = {
    SEASON_START, toISO, fromISO, addDays, dayIndex, mondayOf, roundOf, weekDates, sealsInWeek, weeklyStreak,
  };
  if (typeof module !== 'undefined') module.exports = api; else root.Logic = api;
})(this);
