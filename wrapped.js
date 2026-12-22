/* LockYourGains | © 2026 Alexander Hundt | Alle Rechte vorbehalten – siehe LICENSE */
'use strict';

/* ---------- Jahresrückblick (v509, User 2026-12-22: „ein schöner Jahresrückblick à la Spotify Wrapped“) ----------
   Bildschirmfüllende Story über dem ganzen Bildschirm: eine Karte nach der anderen mit eigenem Farbverlauf, Fortschrittsbalken
   oben, Zahlen zählen hoch. Rechts tippen oder nach links wischen = weiter, links tippen = zurück, gedrückt halten = anhalten,
   nach unten wischen oder ✕ = schließen. Karten ohne Daten entfallen. Am Ende alles auf einen Blick und „Als Bild teilen“
   (ohne Körpergewicht und Gesundheitsdaten).
   Einstieg: Startseite vom 1. Dezember bis Ende Januar (wrapStartCard), im Verlauf jederzeit für jedes Jahr (wrapHistoryHtml).
   Nur Lesen, keine neuen Daten außer data.wrapHidden (Startseiten-Karte ausgeblendet für dieses Jahr). */

const WRAP_MIN = 3;          // ab so vielen Trainings im Jahr gibt es einen Rückblick
const WRAP_MS = 9000;        // so lange steht eine Karte, bevor es von selbst weitergeht
const WRAP_DAYS = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
const WRAP_CMP = [           // „so viel wie …“ (Gewicht in kg)
  { kg: 150000, one: 'Blauwal', many: 'Blauwale', e: '🐋' },
  { kg: 5000, one: 'Elefant', many: 'Elefanten', e: '🐘' },
  { kg: 1400, one: 'Auto', many: 'Autos', e: '🚗' },
];

const wrapSessions = y => data.sessions.filter(s => s && s.date && localDay(s.date).slice(0, 4) === String(y))
  .sort((a, b) => (a.date < b.date ? -1 : 1));
// Jahre mit Rückblick, neueste zuerst
const wrapYears = () => [...new Set(data.sessions.filter(s => s && s.date).map(s => localDay(s.date).slice(0, 4)))]
  .filter(y => wrapSessions(y).length >= WRAP_MIN).sort().reverse();
// Jahr noch nicht vorbei und noch nicht Dezember: „bisher“
const wrapSoFar = y => String(y) === String(new Date().getFullYear()) && new Date().getMonth() < 11;

function wrapYear(y) {
  y = String(y);
  const ses = wrapSessions(y);
  if (ses.length < WRAP_MIN) return null;
  const w = { y, trainings: ses.length, days: new Set(ses.map(s => localDay(s.date))).size, minutes: 0, durN: 0, longest: null,
    sets: 0, reps: 0, kg: 0, pbs: 0, pbEx: new Map(), best: null, months: Array(12).fill(0), wd: Array(7).fill(0), hours: [],
    ex: new Map(), groups: {}, gains: [], cycles: new Set() };
  const first = new Map(), last = new Map(), cnt = new Map();
  const grp = name => groupOf((typeof planExercise === 'function' && planExercise(name)) || { name });
  for (const s of ses) {
    const d = new Date(s.date);
    w.months[d.getMonth()]++;
    w.wd[(d.getDay() + 6) % 7]++;
    w.hours.push(d.getHours() + d.getMinutes() / 60);
    if (s.cycleStart && !s.deload) w.cycles.add(s.cycleStart);
    if (s.duration) { w.minutes += s.duration; w.durN++; if (!w.longest || s.duration > w.longest.duration) w.longest = s; }
    let sPbs = 0, sKg = 0;
    (s.entries || []).forEach((e, ei) => {
      const done = (e.sets || []).filter(x => x.reps > 0 && !x.outlier);
      if (!done.length) return;
      w.sets += done.length;
      const k = nameKey(e.name), o = w.ex.get(k) || { name: e.name, n: 0, sets: 0, kg: 0 };
      const eKg = setsTonnage(done);  // v510: wie im Verlauf, inkl. Reduktionssätze
      o.n++; o.sets += done.length; o.kg += eKg; w.ex.set(k, o);
      const g = grp(e.name);
      if (g && MUSCLES[g] && g !== 'ganzkoerper' && g !== 'ausdauer') w.groups[g] = (w.groups[g] || 0) + done.length;
      for (const x of done) w.reps += x.reps;
      w.kg += eKg; sKg += eKg;
      // Bestleistung je Übung und Training höchstens einmal (wie im Zyklus-Rückblick)
      try {
        if (pbFlags(e.sets, pbBest(e.name, s.date, s.id), e.target && e.target.band).some(Boolean)) {
          w.pbs++; sPbs++; w.pbEx.set(e.name, (w.pbEx.get(e.name) || 0) + 1);
        }
      } catch (err) { /* ohne */ }
      // Kraft: bester Satz (auf frisch umgerechnet) im ersten und letzten Training des Jahres, ohne Deload
      if (s.deload || s.light) return;
      const fat = sessionFat(s, ei);
      const exact = done.filter(x => !x.open);
      const cand = (exact.length ? exact : done).map(x => ({ x, v: reviewSetFresh(x, fat) })).filter(c => c.v != null);
      if (!cand.length) return;
      const top = cand.reduce((a, b) => (b.v > a.v ? b : a));
      const key = k + '|' + variantOf(done[0]);
      if (!first.has(key)) first.set(key, { name: e.name, v: top.v, date: s.date });
      last.set(key, { name: e.name, v: top.v, date: s.date });
      cnt.set(key, (cnt.get(key) || 0) + 1);
    });
    if (sPbs && (!w.best || sPbs > w.best.pbs || (sPbs === w.best.pbs && sKg > w.best.kg))) w.best = { s, pbs: sPbs, kg: sKg };
  }
  for (const [key, f] of first) {
    const l = last.get(key);
    if (l && l.date > f.date && cnt.get(key) >= 2) w.gains.push({ name: f.name, pct: (l.v / f.v - 1) * 100 });
  }
  w.gains.sort((a, b) => b.pct - a.pct);
  w.avgGain = w.gains.length ? w.gains.reduce((a, g) => a + g.pct, 0) / w.gains.length : null;
  // im Schnitt pro Woche: vom ersten Training des Jahres bis heute bzw. Jahresende
  const end = Math.min(Date.now(), new Date(+y, 11, 31, 23, 59).getTime());
  w.perWeek = w.trainings / Math.max(1, (end - new Date(ses[0].date).getTime()) / (7 * 864e5));
  // längste Serie: Wochen am Stück mit mindestens einem Training
  const weeks = [...new Set(ses.map(s => mondayISO(s.date)))].sort();
  let run = 0, prev = null;
  w.streak = 0;
  for (const wk of weeks) { run = prev && addWeeks(prev, 1) === wk ? run + 1 : 1; prev = wk; w.streak = Math.max(w.streak, run); }
  // Trainingszeit: Median der Startzeit
  const hs = w.hours.slice().sort((a, b) => a - b);
  w.hour = hs[Math.floor(hs.length / 2)];
  w.topDay = w.wd.indexOf(Math.max(...w.wd));
  // Neben dem Krafttraining
  const inY = x => x && x.date && String(x.date).slice(0, 4) === y;
  const list = v => (Array.isArray(v) ? v : []).filter(inY);
  const mins = l => l.reduce((a, x) => a + (x.min || 0), 0);
  const ca = list(data.cardio), yo = list(data.yoga), mo = list(data.mobility);
  w.side = { cardio: ca.length, cardioMin: mins(ca), yoga: yo.length, yogaMin: mins(yo), mob: mo.length, mobMin: mins(mo),
    steps: list(data.steps).reduce((a, x) => a + (x.steps || 0), 0),
    food: new Set(list(data.foodLog).map(x => String(x.date).slice(0, 10))).size };
  w.sideN = ca.length + yo.length + mo.length;
  w.persona = wrapPersona(w);
  return w;
}

// Trainingstyp: was im Jahr am stärksten heraussticht
function wrapPersona(w) {
  const perT = (v) => v / Math.max(1, w.trainings);
  const pct = w.avgGain != null ? `${w.avgGain >= 0 ? '+' : '−'}${fmtNum(round1(Math.abs(w.avgGain)))} %` : '';
  const c = [
    { s: w.streak >= 8 ? w.streak / 12 : 0, e: '🔥', name: 'Dauerbrenner', txt: `Du bist drangeblieben: ${w.streak} Wochen am Stück mit Training.` },
    { s: perT(w.pbs) >= 0.6 ? perT(w.pbs) / 0.9 : 0, e: '⭐', name: 'Rekordmaschine', txt: `Fast jedes Training ein neuer Rekord. ${w.pbs} Bestleistungen in ${w.trainings} Trainings.` },
    { s: w.avgGain != null && w.avgGain >= 8 ? w.avgGain / 14 : 0, e: '📈', name: 'Kraftpaket', txt: `Im Schnitt ${pct} stärker. Das ist echter Fortschritt.` },
    { s: perT(w.sets) >= 20 ? perT(w.sets) / 24 : 0, e: '🏗️', name: 'Volumen-Monster', txt: `Im Schnitt ${Math.round(perT(w.sets))} Sätze pro Training. Du scheust keine Arbeit.` },
    { s: perT(w.sideN) >= 0.3 ? perT(w.sideN) / 0.5 : 0, e: '🧘', name: 'Allround-Talent', txt: 'Kraft, Cardio, Yoga und Mobility: Du hältst deinen ganzen Körper in Schwung.' },
  ].sort((a, b) => b.s - a.s)[0];
  if (c.s > 0) return c;
  if (w.trainings < 20) return { e: '🚀', name: 'Frischer Start', txt: 'Du hast den Grundstein gelegt. Im nächsten Jahr geht es darauf weiter nach oben.' };
  return { e: '🪨', name: 'Fels in der Brandung', txt: 'Woche für Woche im Training. Deine Stärke ist die Regelmäßigkeit.' };
}

// Tageszeit des Trainings
function wrapDaytime(h) {
  if (h < 10) return { e: '🌅', name: 'Early Bird', txt: 'Die meisten Trainings hast du morgens gestartet, bevor der Tag richtig losging.' };
  if (h < 14) return { e: '🌞', name: 'Mittagspausen-Power', txt: 'Die meisten Trainings hast du um die Mittagszeit gestartet.' };
  if (h < 18) return { e: '☕', name: 'Nachmittags-Power', txt: 'Die meisten Trainings hast du am Nachmittag gestartet.' };
  if (h < 21) return { e: '🌆', name: 'Feierabend-Power', txt: 'Die meisten Trainings hast du nach Feierabend gestartet.' };
  return { e: '🦉', name: 'Nachteule', txt: 'Die meisten Trainings hast du spät am Abend gestartet, wenn andere schon auf dem Sofa liegen.' };
}

// Bewegtes Gewicht als Zahl zum Hochzählen (t bzw. k lb)
function wrapTons(kg) {
  if (unitLb()) { const v = kg / LB_KG / 1000; return { v, dec: v < 100 ? 1 : 0, suf: 'k lb' }; }
  const v = kg / 1000;
  return { v, dec: v < 100 ? 1 : 0, suf: 't' };
}
const wrapNum = (v, dec = 0) => (dec ? round1(v) : Math.round(v)).toLocaleString(LOCALE(), { minimumFractionDigits: dec, maximumFractionDigits: dec });
const wrapPct = p => `${p >= 0 ? '+' : '−'}${fmtNum(round1(Math.abs(p)))} %`;

// Übungen nach Häufigkeit; gleich oft (im Plan der Normalfall): mehr bewegtes Gewicht, dann mehr Sätze
const wrapTopEx = w => [...w.ex.values()].sort((a, b) => b.n - a.n || b.kg - a.kg || b.sets - a.sets);

/* ----- Karten ----- */
// Elemente erscheinen nacheinander (--d = Reihenfolge); data-count zählt beim Erscheinen hoch
const yIn = (d, cls, html, tag = 'p') => `<${tag} class="${cls} yw-in" style="--d:${d}">${html}</${tag}>`;
const yCount = (d, v, dec = 0, suf = '', cls = 'yw-big') =>
  `<div class="${cls} yw-in" style="--d:${d}" data-i18n="no"><span data-count="${v}" data-dec="${dec}">${wrapNum(v, dec)}</span>${suf ? `<small>${suf}</small>` : ''}</div>`;

function wrapSlides(w) {
  const soFar = wrapSoFar(w.y);
  const S = [];
  const add = (bg, html, opt = {}) => S.push({ bg, html, ...opt });
  // 1 Intro
  add(['#1f0f5c', '#6a2bd9', '#e0428f'], `
    ${yIn(0, 'yw-kick', esc(APP_NAME))}
    ${yIn(1, 'yw-emo', '🎉', 'div')}
    ${yIn(2, 'yw-title', `Dein Jahr<br><span class="yw-year" data-i18n="no">${w.y}</span>`, 'h2')}
    ${yIn(3, 'yw-txt', soFar ? 'Lass uns zurückschauen, was du dieses Jahr bisher geschafft hast.' : 'Lass uns zurückschauen, was du dieses Jahr geschafft hast.')}
    ${yIn(5, 'yw-tip', 'Rechts tippen: weiter | links tippen: zurück | gedrückt halten: anhalten')}`, { id: 'intro' });
  // 2 Trainings
  add(['#ff512f', '#c4185e'], `
    ${yIn(0, 'yw-kick', 'Du warst dabei')}
    ${yCount(1, w.trainings)}
    ${yIn(2, 'yw-lbl', w.trainings === 1 ? 'Training' : 'Trainings')}
    ${yIn(3, 'yw-txt', `An ${w.days} verschiedenen Tagen, im Schnitt ${fmtNum(round1(w.perWeek))} pro Woche.`)}
    ${w.cycles.size >= 2 ? yIn(4, 'yw-txt', `Dabei hast du ${w.cycles.size} Zyklen durchgezogen.`) : ''}`, { id: 'trainings' });
  // 3 Zeit
  if (w.durN >= 3) {
    const h = w.minutes / 60, films = Math.round(h / 2), avg = Math.round(w.minutes / w.durN);
    add(['#0b486b', '#1d8a99'], `
      ${yIn(0, 'yw-kick', 'Zeit im Training')}
      ${h >= 1 ? yCount(1, h, h < 100 ? 1 : 0) : yCount(1, w.minutes)}
      ${yIn(2, 'yw-lbl', h >= 1 ? 'Stunden' : 'Minuten')}
      ${h >= 48 ? yIn(3, 'yw-txt', `Das sind mehr als ${Math.floor(h / 24)} ganze Tage am Stück.`)
        : films >= 2 ? yIn(3, 'yw-txt', `So lang wie ${films} Kinofilme 🍿`) : ''}
      ${yIn(4, 'yw-txt', `Im Schnitt ${avg} min pro Training.`)}
      ${w.longest ? yIn(5, 'yw-note', `<span>Längstes Training: ${fmtDur(w.longest.duration)}</span> | <span>${esc(w.longest.dayName || '')}</span>`) : ''}`, { id: 'time' });
  }
  // 4 Bewegtes Gewicht
  if (w.kg >= 1000) {
    const t = wrapTons(w.kg);
    const cmp = WRAP_CMP.find(c => w.kg / c.kg >= 2) || (w.kg >= WRAP_CMP[2].kg ? WRAP_CMP[2] : null);
    const n = cmp ? Math.floor(w.kg / cmp.kg) : 0;
    const icons = cmp ? Array.from({ length: Math.min(n, 12) }, (_, i) => `<span style="--i:${i}">${cmp.e}</span>`).join('') + (n > 12 ? '<span class="yw-more">+</span>' : '') : '';
    add(['#134e3a', '#1f9d6b'], `
      ${yIn(0, 'yw-kick', 'Bewegt')}
      ${yCount(1, t.v, t.dec, t.suf)}
      ${cmp ? yIn(2, 'yw-txt yw-strong', `So viel wie ${n} ${n === 1 ? cmp.one : cmp.many}`) : ''}
      ${icons ? `<div class="yw-icons yw-in" style="--d:3" aria-hidden="true">${icons}</div>` : ''}
      ${yIn(4, 'yw-txt', `In ${deNum(w.sets)} Sätzen und ${deNum(w.reps)} Wiederholungen.`)}`, { id: 'tons' });
  }
  // 5 Lieblingsübung
  const ex = wrapTopEx(w);
  if (ex.length) {
    const top = ex[0], same = ex.slice(0, 5).every(x => x.n === top.n);  // alle gleich oft: bewegtes Gewicht zeigen
    add(['#3d0e6e', '#b0177d'], `
      ${yIn(0, 'yw-kick', 'Deine Nummer 1')}
      ${yIn(1, 'yw-name', esc(top.name), 'h2')}
      ${yIn(2, 'yw-txt', `${top.n} Trainings | ${top.sets} Sätze${top.kg >= 1000 ? ` | ${fmtTons(top.kg)} bewegt` : ''}`)}
      ${ex.length > 1 ? `<ol class="yw-rank yw-in" style="--d:3" start="2">${ex.slice(1, 5).map((x, i) =>
        `<li style="--i:${i}"><span class="yw-rk" data-i18n="no">${i + 2}</span><span class="yw-rn">${esc(x.name)}</span><span class="yw-rv">${same && x.kg >= 1000 ? fmtTons(x.kg) : `${x.n}×`}</span></li>`).join('')}</ol>` : ''}`, { id: 'fav' });
  }
  // 6 Stärker geworden
  const up = w.gains.filter(g => g.pct >= 1).slice(0, 3);
  if (up.length && w.avgGain != null) {
    add(['#0f3057', '#2a6fdb'], `
      ${yIn(0, 'yw-kick', 'Stärker geworden')}
      ${w.avgGain >= 0.5 ? `${yCount(1, w.avgGain, 1, '%')}${yIn(2, 'yw-lbl', 'stärker im Schnitt')}` : yIn(1, 'yw-emo', '💪', 'div')}
      <ol class="yw-rank yw-in" style="--d:3">${up.map((g, i) =>
        `<li style="--i:${i}"><span class="yw-rk" data-i18n="no">${i + 1}</span><span class="yw-rn">${esc(g.name)}</span><span class="yw-rv">${wrapPct(g.pct)}</span></li>`).join('')}</ol>
      ${yIn(4, 'yw-note', 'Geschätzte Kraft im ersten und im letzten Training der Übung in diesem Jahr.')}`, { id: 'gains' });
  }
  // 7 Bestleistungen
  if (w.pbs) {
    const most = [...w.pbEx].sort((a, b) => b[1] - a[1])[0];
    add(['#8a3b00', '#d9680f'], `
      ${yIn(0, 'yw-kick', 'Neue Rekorde')}
      ${yIn(1, 'yw-emo', '⭐', 'div')}
      ${yCount(2, w.pbs)}
      ${yIn(3, 'yw-lbl', w.pbs === 1 ? 'Bestleistung' : 'Bestleistungen')}
      ${most && most[1] >= 2 ? yIn(4, 'yw-txt', `Am häufigsten bei <span>${esc(most[0])}</span> <span>${most[1]}×</span>`) : ''}
      ${w.best ? yIn(5, 'yw-note', `<span>Stärkstes Training:</span> <span>${esc(w.best.s.dayName || '')}</span><br><span>${fmtDate(String(w.best.s.date).slice(0, 10) + 'T12:00:00')}</span> | <span>${w.best.pbs === 1 ? '1 Bestleistung' : w.best.pbs + ' Bestleistungen'}</span>`) : ''}`, { id: 'pbs' });
  }
  // 8 Muskelgruppen
  const gs = Object.entries(w.groups).sort((a, b) => b[1] - a[1]);
  if (gs.length >= 2) {
    const max = gs[0][1];
    add(['#5a0f2e', '#c2185b'], `
      ${yIn(0, 'yw-kick', 'Dein Lieblingsmuskel')}
      ${yIn(1, 'yw-name', esc(MUSCLES[gs[0][0]]), 'h2')}
      ${yIn(2, 'yw-txt', `${deNum(gs[0][1])} Sätze im ganzen Jahr`)}
      <div class="yw-hbars yw-in" style="--d:3">${gs.slice(0, 5).map(([g, n], i) =>
        `<div class="yw-hb" style="--i:${i}"><span class="yw-hl">${esc(MUSCLES[g])}</span><span class="yw-ht"><i style="--w:${Math.max(4, n / max * 100)}%"></i></span><span class="yw-hv" data-i18n="no">${deNum(n)}</span></div>`).join('')}</div>`, { id: 'muscle' });
  }
  // 9 Stärkster Monat
  const active = w.months.filter(Boolean).length;
  if (active >= 2) {
    const bm = w.months.indexOf(Math.max(...w.months)), mx = w.months[bm];
    add(['#123a7a', '#5b3fd6'], `
      ${yIn(0, 'yw-kick', 'Dein stärkster Monat')}
      ${yIn(1, 'yw-name', MONTHS_DE[bm], 'h2')}
      ${yIn(2, 'yw-txt', `${mx} Trainings`)}
      <div class="yw-months yw-in" style="--d:3" role="img" aria-label="Trainings je Monat">${w.months.map((n, i) =>
        `<div class="yw-mo${i === bm ? ' on' : ''}" style="--i:${i}"><span class="yw-mv" data-i18n="no">${n || ''}</span><i style="--h:${n ? Math.max(6, n / mx * 100) : 2}%"></i><span class="yw-ml" data-i18n="no">${'JFMAMJJASOND'[i]}</span></div>`).join('')}</div>`, { id: 'months' });
  }
  // 10 Trainingszeit
  if (w.trainings >= 5) {
    const dt = wrapDaytime(w.hour);
    add(['#24243e', '#4b3f9e'], `
      ${yIn(0, 'yw-kick', 'Deine Trainingszeit')}
      ${yIn(1, 'yw-emo', dt.e, 'div')}
      ${yIn(2, 'yw-name', dt.name, 'h2')}
      ${yIn(3, 'yw-txt', dt.txt)}
      ${yIn(4, 'yw-note', `<span>Dein Lieblingstag:</span> <span>${WRAP_DAYS[w.topDay]}</span> | <span>${w.wd[w.topDay]} Trainings</span>`)}`, { id: 'daytime' });
  }
  // 11 Serie
  if (w.streak >= 3) {
    add(['#8e2de2', '#4a00e0'], `
      ${yIn(0, 'yw-kick', 'Am Stück')}
      ${yIn(1, 'yw-emo', '🔥', 'div')}
      ${yCount(2, w.streak)}
      ${yIn(3, 'yw-lbl', 'Wochen in Folge')}
      ${yIn(4, 'yw-txt', 'So lange hast du keine einzige Woche ohne Training gelassen.')}`, { id: 'streak' });
  }
  // 12 Neben dem Krafttraining
  const sd = w.side, rows = [];
  if (sd.cardio) rows.push(['🏃', 'Cardio', `${sd.cardio}× | ${deNum(sd.cardioMin)} min`]);
  if (sd.yoga) rows.push(['🧘', 'Yoga', `${sd.yoga}× | ${deNum(sd.yogaMin)} min`]);
  if (sd.mob) rows.push(['🤸', 'Mobility', `${sd.mob}× | ${deNum(sd.mobMin)} min`]);
  if (sd.steps >= 10000) rows.push(['👟', 'Schritte', deNum(sd.steps)]);
  if (sd.food >= 3) rows.push(['🥗', 'Ernährung eingetragen', `${sd.food} Tage`]);
  if (rows.length) {
    add(['#0f5e5e', '#2b9a7a'], `
      ${yIn(0, 'yw-kick', 'Neben dem Krafttraining')}
      ${yIn(1, 'yw-emo', '➕', 'div')}
      <ul class="yw-list yw-in" style="--d:2">${rows.map(([e, l, v], i) => `<li style="--i:${i}"><span class="yw-le" aria-hidden="true">${e}</span><span class="yw-ll">${l}</span><span class="yw-lv">${v}</span></li>`).join('')}</ul>`, { id: 'side' });
  }
  // 13 Trainingstyp
  const p = w.persona;
  add(['#200122', '#6f0000'], `
    ${yIn(0, 'yw-kick', `Dein Trainingstyp ${soFar ? 'bisher' : w.y}`)}
    ${yIn(1, 'yw-emo yw-emo-xl', p.e, 'div')}
    ${yIn(2, 'yw-name', p.name, 'h2')}
    ${yIn(3, 'yw-txt', p.txt)}`, { id: 'persona' });
  // 14 Alles auf einen Blick
  add(['#141e30', '#35577d'], wrapSummaryHtml(w, ex[0]), { id: 'summary', last: true });
  return S;
}

function wrapSummaryHtml(w, top) {
  const t = wrapTons(w.kg), h = w.minutes / 60;
  const tile = (d, lbl, val) => `<div class="yw-tile yw-in" style="--d:${d}"><small>${lbl}</small><b>${val}</b></div>`;
  return `${yIn(0, 'yw-kick', `Mein Jahr ${w.y}${wrapSoFar(w.y) ? ' bisher' : ''}`)}
    <div class="yw-tiles">
      ${tile(1, 'Trainings', deNum(w.trainings))}
      ${w.durN >= 3 ? tile(1, 'Stunden', fmtNum(Math.round(h))) : tile(1, 'Sätze', deNum(w.sets))}
      ${w.kg >= 1000 ? tile(2, 'Bewegt', `${wrapNum(t.v, t.dec)} ${t.suf}`) : tile(2, 'Wiederholungen', deNum(w.reps))}
      ${tile(2, 'Bestleistungen', deNum(w.pbs))}
      ${top ? `<div class="yw-tile wide yw-in" style="--d:3"><small>Nummer 1</small><b>${esc(top.name)}</b></div>` : ''}
      <div class="yw-tile wide yw-in" style="--d:3"><small>Trainingstyp</small><b><span aria-hidden="true">${w.persona.e}</span> <span>${w.persona.name}</span></b></div>
    </div>
    <div class="yw-btns yw-in" style="--d:4">
      <button class="yw-btn main" data-yw="share">📤 Als Bild teilen</button>
      <div class="yw-row"><button class="yw-btn" data-yw="again">↺ Nochmal ansehen</button><button class="yw-btn" data-yw="close">Schließen</button></div>
    </div>`;
}

/* ----- Ansicht über dem ganzen Bildschirm ----- */
let wrapSt = null;  // { w, slides, i, el, paused, timer }

function wrapOpen(y) {
  const w = wrapYear(y);
  if (!w) { toast('Für dieses Jahr gibt es noch nicht genug Trainings.'); return; }
  wrapClose();
  const el = document.createElement('div');
  el.className = 'yw';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', `Jahresrückblick ${w.y}`);
  const slides = wrapSlides(w);
  el.innerHTML = `<div class="yw-bg"></div><div class="yw-top"><div class="yw-bars">${slides.map(() => '<i><b></b></i>').join('')}</div>
    <button class="yw-x" data-yw="close" aria-label="Schließen">✕</button></div><div class="yw-stage" aria-live="polite"></div>`;
  document.body.appendChild(el);
  document.documentElement.classList.add('yw-open');
  wrapSt = { w, slides, i: 0, el, paused: false };
  wrapBind(el);
  wrapShow(0);
}

function wrapClose() {
  if (!wrapSt) return;
  const { el } = wrapSt;
  wrapSt = null;
  document.documentElement.classList.remove('yw-open');
  document.removeEventListener('keydown', wrapKey);
  document.removeEventListener('visibilitychange', wrapVis);
  el.classList.add('out');
  setTimeout(() => el.remove(), 220);
}

function wrapShow(i) {
  const st = wrapSt;
  if (!st) return;
  st.i = Math.max(0, Math.min(st.slides.length - 1, i));
  const s = st.slides[st.i];
  const stage = st.el.querySelector('.yw-stage');
  st.el.style.setProperty('--a', s.bg[0]);
  st.el.style.setProperty('--b', s.bg[s.bg.length - 1]);
  st.el.style.setProperty('--c', s.bg[1]);
  stage.innerHTML = `<section class="yw-slide${s.last ? ' last' : ''}" data-id="${s.id}"><div class="yw-body">${s.html}</div></section>`;
  st.el.classList.toggle('on-last', !!s.last);
  // Fortschrittsbalken: vorige voll, aktuelle läuft, spätere leer
  st.el.querySelectorAll('.yw-bars i').forEach((bar, n) => {
    const b = bar.firstElementChild;
    bar.className = n < st.i ? 'done' : n === st.i ? (s.last ? 'done' : 'run') : '';
    b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
    b.onanimationend = n === st.i && !s.last ? () => { if (wrapSt === st && st.i === n) wrapShow(n + 1); } : null;
  });
  st.el.style.setProperty('--dur', `${WRAP_MS}ms`);
  wrapPause(false);
  wrapCount(stage);
}

// Zahlen hochzählen (ohne Bewegung bei „Bewegung reduzieren“)
function wrapCount(root) {
  const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.querySelectorAll('[data-count]').forEach(el => {
    const to = Number(el.dataset.count), dec = Number(el.dataset.dec) || 0;
    if (calm || !(to > 0)) { el.textContent = wrapNum(to, dec); return; }
    const delay = 250, dur = 1300, t0 = performance.now() + delay;
    el.textContent = wrapNum(0, dec);
    const step = now => {
      if (!el.isConnected) return;
      const k = Math.min(1, Math.max(0, (now - t0) / dur)), e = 1 - Math.pow(1 - k, 3);
      el.textContent = wrapNum(to * e, dec);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

function wrapPause(on) {
  if (!wrapSt) return;
  wrapSt.paused = on;
  wrapSt.el.classList.toggle('paused', on);
}

function wrapKey(e) {
  if (!wrapSt) return;
  if (e.key === 'Escape') wrapClose();
  else if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); wrapShow(wrapSt.i + 1); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); wrapShow(wrapSt.i - 1); }
}
function wrapVis() { if (wrapSt) wrapPause(document.hidden); }

function wrapBind(el) {
  document.addEventListener('keydown', wrapKey);
  document.addEventListener('visibilitychange', wrapVis);
  let p = null, holdT = null, held = false;
  el.addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return;
    p = { x: e.clientX, y: e.clientY, id: e.pointerId };
    held = false;
    clearTimeout(holdT);
    holdT = setTimeout(() => { held = true; wrapPause(true); }, 220);
  });
  const up = e => {
    clearTimeout(holdT);
    if (!p || !wrapSt) { p = null; return; }
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p = null;
    if (held) { held = false; wrapPause(false); if (Math.abs(dx) < 40 && Math.abs(dy) < 40) return; }
    if (dy > 90 && Math.abs(dy) > Math.abs(dx)) { wrapClose(); return; }
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { wrapShow(wrapSt.i + (dx < 0 ? 1 : -1)); return; }
    if (Math.abs(dx) > 12 || Math.abs(dy) > 12) return;
    if (wrapSt.slides[wrapSt.i].last && e.clientX >= innerWidth * 0.3) return;  // letzte Karte: nur zurück
    wrapShow(wrapSt.i + (e.clientX < innerWidth * 0.3 ? -1 : 1));
  };
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', () => { clearTimeout(holdT); if (held) wrapPause(false); held = false; p = null; });
  el.addEventListener('contextmenu', e => e.preventDefault());  // langes Drücken: kein Menü
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-yw]');
    e.stopPropagation();
    if (!b || !wrapSt) return;
    const a = b.dataset.yw;
    if (a === 'close') wrapClose();
    else if (a === 'again') wrapShow(0);
    else if (a === 'share') wrapShare();
  });
}

/* ----- Als Bild teilen (1080 × 1920, ohne Körpergewicht und Gesundheitsdaten) ----- */
function wrapCanvas(w) {
  const W = 1080, H = 1920, X = 90, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  const F = (wt, px) => `${wt} ${px}px system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif`;
  const fit = (t, max) => { t = String(t); if (g.measureText(t).width <= max) return t; while (t.length > 1 && g.measureText(t + '…').width > max) t = t.slice(0, -1); return t.trimEnd() + '…'; };
  const rr = (x, y, ww, hh, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + ww, y, x + ww, y + hh, r); g.arcTo(x + ww, y + hh, x, y + hh, r); g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + ww, y, r); g.closePath(); };
  const grd = g.createLinearGradient(0, 0, W * 0.4, H);
  grd.addColorStop(0, '#1f0f5c'); grd.addColorStop(0.55, '#6a2bd9'); grd.addColorStop(1, '#e0428f');
  g.fillStyle = grd; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(255,255,255,.07)';
  g.beginPath(); g.arc(W - 60, 260, 380, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(80, H - 380, 280, 0, Math.PI * 2); g.fill();
  g.textBaseline = 'alphabetic';
  let y = 210;
  g.fillStyle = 'rgba(255,255,255,.78)'; g.font = F(800, 38);
  g.fillText(tr(wrapSoFar(w.y) ? 'MEIN JAHR BISHER' : 'MEIN JAHR'), X, y);
  y += 190;
  g.fillStyle = '#fff'; g.font = F(900, 210);
  g.fillText(w.y, X - 8, y);
  y += 90;
  const t = wrapTons(w.kg), h = w.minutes / 60;
  const tiles = [[tr('Trainings'), deNum(w.trainings)],
    w.durN >= 3 ? [tr('Stunden'), fmtNum(Math.round(h))] : [tr('Sätze'), deNum(w.sets)],
    w.kg >= 1000 ? [tr('Bewegt'), `${wrapNum(t.v, t.dec)} ${t.suf}`] : [tr('Wiederholungen'), deNum(w.reps)],
    [tr('Bestleistungen'), deNum(w.pbs)]];
  const tw = (W - 2 * X - 30) / 2, th = 210;
  tiles.forEach(([label, val], i) => {
    const tx = X + (i % 2) * (tw + 30), ty = y + Math.floor(i / 2) * (th + 30);
    g.fillStyle = 'rgba(255,255,255,.15)'; rr(tx, ty, tw, th, 38); g.fill();
    g.fillStyle = 'rgba(255,255,255,.8)'; g.font = F(700, 32); g.fillText(fit(label.toUpperCase(), tw - 80), tx + 40, ty + 64);
    g.fillStyle = '#fff'; g.font = F(850, 84); g.fillText(fit(val, tw - 80), tx + 40, ty + 166);
  });
  y += 2 * th + 30 + 50;
  const top = wrapTopEx(w)[0];
  const gs = Object.entries(w.groups).sort((a, b) => b[1] - a[1]);
  const rows = [top ? [tr('Nummer 1'), tr(top.name)] : null, gs.length ? [tr('Lieblingsmuskel'), tr(MUSCLES[gs[0][0]])] : null,
    [tr('Trainingstyp'), `${w.persona.e} ${tr(w.persona.name)}`],
    w.streak >= 3 ? [tr('Längste Serie'), tr(`${w.streak} Wochen in Folge`)] : null].filter(Boolean);
  for (const [label, val] of rows) {
    g.fillStyle = 'rgba(255,255,255,.12)'; rr(X, y, W - 2 * X, 170, 34); g.fill();
    g.fillStyle = 'rgba(255,255,255,.78)'; g.font = F(700, 30); g.fillText(label.toUpperCase(), X + 40, y + 58);
    g.fillStyle = '#fff'; g.font = F(800, 58); g.fillText(fit(val, W - 2 * X - 80), X + 40, y + 132);
    y += 200;
  }
  g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(X, H - 190, W - 2 * X, 3);
  g.fillStyle = '#fff'; g.font = F(800, 46); g.fillText(APP_NAME, X, H - 110);
  return c;
}

async function wrapShare() {
  if (!wrapSt) return;
  const w = wrapSt.w;
  wrapPause(true);
  try {
    canvasToShare(wrapCanvas(w), `${APP_SHORT}-Jahresrückblick ${w.y}.jpg`);
    if (navigator.canShare && navigator.canShare({ files: [shareFile] })) {
      try { await navigator.share({ files: [shareFile], title: tr(`Mein Jahr ${w.y}`) }); return; }
      catch (e) { if (e && e.name === 'AbortError') return; }
    }
    shareSave();
  } finally { if (wrapSt) wrapPause(false); }
}

/* ----- Einstiege ----- */
// Startseite: vom 1. Dezember bis Ende Januar (im Januar für das Vorjahr)
function wrapDueYear() {
  const d = new Date(), m = d.getMonth();
  const y = m === 11 ? d.getFullYear() : m === 0 ? d.getFullYear() - 1 : null;
  return y && wrapSessions(y).length >= WRAP_MIN ? String(y) : null;
}
function wrapStartCard() {
  const y = wrapDueYear();
  if (!y || data.wrapHidden === y) return '';
  const ses = wrapSessions(y);
  const kg = ses.reduce((a, s) => a + sessionTonnage(s), 0);
  return `<div class="card wrap-card"><p class="wrap-kicker">🎁 Dein Jahresrückblick ist da</p>
    <h2 class="wrap-title">Dein Jahr <span data-i18n="no">${y}</span></h2>
    <p class="hint">${ses.length} Trainings${kg >= 1000 ? ` | ${fmtTons(kg)} bewegt` : ''}</p>
    <button class="btn primary" data-action="wrap-open" data-y="${y}">▶ Jetzt ansehen</button>
    <button class="btn link" data-action="wrap-hide" data-y="${y}">Ausblenden</button></div>`;
}
// Verlauf: alle Jahre
function wrapHistoryHtml() {
  const ys = wrapYears();
  if (!ys.length) return '';
  return `<div class="card wrap-hist"><h2>🎁 Jahresrückblick</h2>${ys.map(y =>
    `<button class="btn nav" data-action="wrap-open" data-y="${y}">Dein Jahr ${y}<small>${wrapSoFar(y) ? 'bisher | ' : ''}${wrapSessions(y).length} Trainings</small></button>`).join('')}</div>`;
}

Object.assign(actions, {
  'wrap-open': el => wrapOpen(el.dataset.y),
  'wrap-hide': el => { data.wrapHidden = el.dataset.y; saveData(); render(); },
});
