/* LockYourGains | © 2026 Alexander Hundt | Alle Rechte vorbehalten – siehe LICENSE */
'use strict';

/* ---------- Diagramme (Übungen & Körpergewicht) ---------- */

const DAY = 86400000;
const RANGES = [['1M', 30], ['3M', 91], ['6M', 182], ['1J', 365], ['Alle', 0]];

// mode: 'ex' = Übung, 'ton' = Tonnage, 'steps' = Schritte, 'awards' = Erfolge ('bw' = Körpergewicht: Ernährungs-Reiter)
// metric: 'weight' = schwerster Satz, 'max10' = geschätztes Max.; tonBy: 'session' | 'week'
// end = rechter Rand des Zeitfensters (null = heute); sel = Zeitpunkt des angetippten Punkts
// withDeload: Übungen – Trainings aus Deload-Wochen mitzeigen (sonst verzerren sie den Verlauf)
const chartState = { mode: 'ex', name: '', metric: 'weight', variant: '', studio: null, withDeload: false, tonBy: 'session', range: 91, end: null, sel: null };
let chartGeo = null;  // Geometrie der zuletzt gezeichneten Grafik (für Antippen und Ziehen)
// Das Körpergewicht wird im Ernährungs-Reiter gezeichnet, eine Übung auf ihrer Seite (exercise), alles andere im Verlauf
// (seit v203 kein eigener Reiter „Diagramme“ mehr)
const chartMode = () => current.view === 'nutrition' ? 'bw' : current.view === 'exercise' ? 'ex'
  : current.view === 'measures' ? 'meas' : chartState.mode;

const todayISO = () => new Date().toLocaleDateString('sv-SE');  // JJJJ-MM-TT
const round1 = x => Math.round(x * 10) / 10;

function historyNames() {
  const seen = new Map();
  for (const s of sessionsNewestFirst()) {
    for (const e of s.entries) if (!seen.has(nameKey(e.name))) seen.set(nameKey(e.name), e.name);
  }
  return [...seen.values()];
}

/* ---------- Erfolge ---------- */

// Erfolge sind Serien mit Stufen: Nach jeder erreichten Stufe kommt die nächste – endlos, wenn step gesetzt ist.
// def: { id, cat, goals, step, names, icons, name(g), desc(g), value(ctx), fmt(v) }
const AWARD_CATS = ['Trainings', 'Tonnage', 'Kraft', 'Übungen', 'Calisthenics', 'Hyrox', 'Schritte'];

const goalAt = (def, i) => i < def.goals.length ? def.goals[i]
  : def.step ? def.goals[def.goals.length - 1] + def.step * (i - def.goals.length + 1) : null;

const fmtCount = v => `${v}`;
const fmtT = v => fmtTons(v * 1000);
// v303: Tonnen bei lb als „220k lb“ (1 t ≈ 2.205 lb)
const tU = t => unitLb() ? `${(Math.round(t / LB_KG)).toLocaleString(LOCALE())}k lb` : `${t.toLocaleString(LOCALE())} t`;
const deNum = v => v.toLocaleString(LOCALE());

const STATIC_SERIES = [
  { id: 'count', cat: 'Trainings', goals: [1, 10, 25, 50, 75, 100, 150, 200, 250, 300, 400, 500, 750, 1000], step: 250,
    names: ['Erster Schritt', 'Dranbleiber', 'Stammgast', 'Eisenhart', 'Gewohnheitstier', 'Hundertschaft', 'Eisenfreund',
      'Doppelhundert', 'Legende', 'Dreihundert', 'Unaufhaltsam', 'Halbes Tausend', 'Urgestein', 'Tausendsassa'],
    icons: ['👣', '📌', '🔑', '🔩', '🐾', '💯', '🤝', '✌️', '🏛️', '⚔️', '🚂', '🎉', '🗿', '👑'],  // v250: passend zu den Namen
    name: g => `Trainings-Veteran ${deNum(g)}`, desc: g => g === 1 ? 'Erstes Training gespeichert' : `${deNum(g)} Trainings gespeichert`,
    value: c => c.count, fmt: fmtCount },
  { id: 'streak', cat: 'Trainings', goals: [2, 4, 8, 12, 26, 52], step: 26,
    names: ['Im Rhythmus', 'Gewohnheit', 'Zwei Monate stark', 'Quartalsheld', 'Halbjahres-Held', 'Ganzjahres-Athlet'],
    icons: ['🥁', '🔁', '📈', '🦸', '🌗', '🏆'],
    name: g => `${g} Wochen am Stück`, desc: g => `${g} Wochen in Folge mit mindestens 3 Trainings`,
    value: c => c.streak, fmt: v => `${v} Wochen` },
  { id: 'fullweek', cat: 'Trainings', goals: [1, 5, 10, 25, 50], step: 25,
    names: ['Volle Woche', 'Fünf volle Wochen', 'Zehn volle Wochen', 'Vollzeit-Athlet', 'Wochen-Weltmeister'], icons: ['📆'],
    name: g => `${g} volle Wochen`, desc: g => g === 1 ? '4 Trainings in einer Woche' : `${g} Wochen mit 4 Trainings`,
    value: c => c.fullWeeks, fmt: fmtCount },
  { id: 'cycles', cat: 'Trainings', goals: [1, 3, 6, 12], step: 6,
    names: ['Zyklus geschafft', 'Dreifach-Zykliker', 'Halbjahres-Zykliker', 'Zyklus-Meister'], icons: ['🔄'],
    name: g => `${g} Zyklen`, desc: g => g === 1 ? 'Eine Deload-Woche absolviert' : `${g} Zyklen inklusive Deload`,
    value: c => c.cycles, fmt: fmtCount },
  { id: 'total', cat: 'Tonnage', goals: [1, 10, 50, 100, 250, 500, 1000, 2500, 5000, 7500, 10000], step: 5000,
    names: ['Erste Tonne', 'Möbelpacker', 'Umzugsprofi', 'Kraftprotz', 'Gabelstapler', 'Elefantenstemmer',
      'Tonnen-Titan', 'Containerschiff', 'Kranführer', 'Lokomotive', 'Eiffelturm'],
    icons: ['🪨', '🛋️', '🚚', '💪', '📦', '🐘', '🦣', '🚢', '🏗️', '🚂', '🗼'],
    name: g => `Schwerlast ${tU(g)}`, desc: g => `${tU(g)} insgesamt bewegt`,
    value: c => c.total / 1000, fmt: fmtT },
  { id: 'month', cat: 'Tonnage', goals: [10, 25, 50, 75, 100], step: 25,
    names: ['Fleißiger Monat', 'Monats-Malocher', 'Vulkanmonat', 'Monats-Monster', 'Hundert-Tonnen-Monat'],
    icons: ['🐝', '⛏️', '🌋', '👹', '💯'],
    name: g => `Monat mit ${tU(g)}`, desc: g => `${tU(g)} in einem Kalendermonat`,
    value: c => c.month / 1000, fmt: fmtT },
  { id: 'session', cat: 'Tonnage', goals: [5, 10, 15, 20, 25], step: 5,
    names: ['Schwerstarbeiter', 'Eisenfresser', 'Maschine', 'Bulldozer', 'Abrissbirne'],
    icons: ['⚒️', '🔩', '⚙️', '🚜', '💥'],
    name: g => `${tU(g)} an einem Tag`, desc: g => `${tU(g)} in einem Training`,
    value: c => c.session / 1000, fmt: fmtT },
  // Kraft im Verhältnis zum Körpergewicht (braucht Einträge unter Diagramme → Körpergewicht)
  { id: 'rel-bench', cat: 'Kraft', goals: [1, 1.25, 1.5], names: ['Eigengewicht gedrückt', 'Bankdrück-Ass', 'Bank-Bestie'],
    icons: ['⚖️'], desc: g => `Bankdrücken (Langhantel) mit ${fmtNum(g)} × Körpergewicht`,
    value: c => c.rel.bench, fmt: v => `${fmtNum(round2(v))} ×` },
  { id: 'rel-squat', cat: 'Kraft', goals: [1, 1.5, 2], names: ['Eigengewicht gebeugt', 'Anderthalbfach', 'Doppelt gebeugt'],
    icons: ['⚖️'], desc: g => `Kniebeugen mit ${fmtNum(g)} × Körpergewicht`,
    value: c => c.rel.squat, fmt: v => `${fmtNum(round2(v))} ×` },
  { id: 'rel-rdl', cat: 'Kraft', goals: [1.25, 1.5, 1.75, 2],
    names: ['Eigengewicht plus Viertel', 'Anderthalbfach gehoben', 'Fast doppelt', 'Doppeltes Ich'],
    icons: ['⚖️'], desc: g => `Rumänisches Kreuzheben mit ${fmtNum(g)} × Körpergewicht`,
    value: c => c.rel.dead, fmt: v => `${fmtNum(round2(v))} ×` },
  // Wiederholungen in einem Satz
  { id: 'reps-pullup', cat: 'Kraft', goals: [5, 10, 15, 20, 25, 30],
    names: ['Klimmzug-Starter', 'Zweistellig', 'Klimmzug-Könner', 'Klimmzug-Kanone', 'Affenkönig', 'Klimmzug-Legende'],
    icons: ['🐒'], desc: g => `${g} Klimmzüge in einem Satz`, value: c => c.reps.pullup, fmt: v => `${v} Wdh.` },
  { id: 'reps-dips', cat: 'Kraft', goals: [10, 20, 30, 40],
    names: ['Dips-Starter', 'Dips-Dauerläufer', 'Dips-Dynamo', 'Dips-Dampfhammer'],
    icons: ['🔨'], desc: g => `${g} Dips in einem Satz`, value: c => c.reps.dips, fmt: v => `${v} Wdh.` },
  { id: 'reps-pushup', cat: 'Kraft', goals: [20, 40, 60, 80, 100],
    names: ['Liegestütz-Lehrling', 'Liegestütz-Profi', 'Liegestütz-Pumpe', 'Liegestütz-Panzer', 'Hundert am Stück'],
    icons: ['✋'], desc: g => `${g} Liegestütze in einem Satz`, value: c => c.reps.pushup, fmt: v => `${v} Wdh.` },
];

const GROUP_ICONS = {
  brust: '🛡️', lat: '🦅', trapez: '🐂', schulter_vorne: '🪨', schulter_seite: '🪨', schulter_hinten: '🪨',
  bizeps: '💪', trizeps: '🔱', unterarme: '✊', quadrizeps: '🦵', beinbeuger: '🦵', gesaess: '🍑',
  adduktoren: '🦵', abduktoren: '🦵', waden: '🦶', bauch: '🍫', ruecken_unten: '🦴', ganzkoerper: '⚡', ausdauer: '🏃',
};

// Besondere Namen für Gewichts-Meilensteine der großen drei (Grundübungen steigen in 5-kg-Schritten)
const LIFT_NAMES = [
  [/^bankdrucken flachbank \(langhantel\)$/, {
    75: 'Bank-Aufsteiger', 80: 'Achtziger-Drücker', 85: 'Bank-Routinier', 90: 'Neunziger-Club', 95: 'Kurz vor der Hundert',
    100: 'Hunderter-Club', 110: 'Bank-Graf', 120: 'Bank-Baron', 130: 'Bank-Fürst', 140: 'Bank-König',
  }],
  [/^(kniebeugen \(langhantel\)|frontkniebeugen)$/, {
    105: 'Beuge-Beginner', 110: 'Stahlschenkel', 115: 'Tiefgänger', 120: 'Säulenheiliger', 125: 'Kniebeugen-Kämpfer',
    130: 'Beinpresse auf zwei Beinen', 140: 'Kniebeugen-Koloss', 150: 'Anderthalb-Zentner', 160: 'Oberschenkel-Titan',
    180: 'Kniebeugen-Kaiser', 200: 'Zwei-Zentner-Beuger',
  }],
  [/^kreuzheben rumanisch \(langhantel\)$/, {
    125: 'Hinterketten-Starter', 130: 'Rücken wie ein Brett', 135: 'Beinbeuger-Bändiger', 140: 'Erdbeweger',
    150: 'Anderthalb-Zentner-Heber', 160: 'Hüftgelenk-Held', 170: 'Hinterketten-Held', 180: 'Erdanheber',
    200: 'Doppelzentner',
  }],
];
const REL_LIFTS = {
  bench: /^bankdrucken flachbank \(langhantel\)$/,
  squat: /^(kniebeugen \(langhantel\)|frontkniebeugen|kniebeugen safety bar|kniebeugen box)$/,
  dead: /^kreuzheben rumanisch \(langhantel\)$/,
};

const shortName = n => n.replace(/\s*\(.*?\)\s*/g, ' ').trim();

// Für jede trainierte Übung: Gewichts-Meilensteine ab dem ersten Gewicht –
// Grundübungen, Kurzhantel- und Assistenzübungen in 5-kg-Schritten, sonst in 10-kg-Schritten
function weightSeries(name, k, firstWeight) {
  if (unitLb()) return weightSeriesLb(name, k, firstWeight);  // v303: eigene lb-Meilensteine
  const kind = kindOf({ name });
  const step = kind === 'compound' || kind === 'assist' || /kurzhantel/.test(norm(name)) ? 5 : 10;
  const special = (LIFT_NAMES.find(([re]) => re.test(norm(name))) || [null, {}])[1];
  return {
    id: `w-${k}`, cat: 'Übungen', goals: [(Math.floor(firstWeight / step) + 1) * step], step,
    names: [], icons: [GROUP_ICONS[groupOf({ name })] || '🏋️'],
    name: g => special[g] || `${shortName(name)}: ${g} kg`, desc: g => `Erstmals ${g} kg bei ${name}`,
    value: c => c.maxW[k] || 0, fmt: v => `${fmtNum(v)} kg`,
  };
}

// v303 (User-Wunsch): bei lb eigene Meilensteine in lb – Grund-, Assistenz- und Kurzhantelübungen alle 10 lb, sonst alle 20 lb
const lbOf = kg => Math.round(kg / LB_KG * 10) / 10;
function weightSeriesLb(name, k, firstWeight) {
  const kind = kindOf({ name });
  const step = kind === 'compound' || kind === 'assist' || /kurzhantel/.test(norm(name)) ? 10 : 20;
  return {
    id: `wl-${k}`, cat: 'Übungen', goals: [(Math.floor(lbOf(firstWeight) / step) + 1) * step], step,
    names: [], icons: [GROUP_ICONS[groupOf({ name })] || '🏋️'],
    name: g => `${shortName(name)}: ${g} lb`, desc: g => `Erstmals ${g} lb bei ${name}`,
    value: c => lbOf(c.maxW[k] || 0), fmt: v => `${fmtNum(v)} lb`,
  };
}
// Klassische Scheiben-Marken bei Bankdrücken, Kniebeugen und Kreuzheben: 135 / 225 / 315 / 405 / 495 lb (1–5 × 45 lb je Seite)
const PLATE_GOALS = [135, 225, 315, 405, 495];
const PLATE_NAMES = ['Eine Scheibe', 'Zwei Scheiben', 'Drei Scheiben', 'Vier Scheiben', 'Fünf Scheiben'];
function plateSeries(name, k) {
  const s = shortName(name);
  return {
    id: `pl-${k}`, cat: 'Kraft', goals: PLATE_GOALS, names: PLATE_NAMES.map(n => `${s}: ${n}`), icons: ['🏋️'],
    desc: g => `${g} lb bei ${name} (${PLATE_GOALS.indexOf(g) + 1} × 45 lb je Seite)`,
    value: c => lbOf(c.maxW[k] || 0), fmt: v => `${fmtNum(v)} lb`,
  };
}
// Für jede trainierte Übung: Treue (Anzahl Trainings mit dieser Übung)
function loyaltySeries(name, k) {
  const s = shortName(name);
  return {
    id: `n-${k}`, cat: 'Übungen', goals: [10, 25, 50, 100, 200], step: 100,
    names: [`${s}-Fan`, `${s}-Profi`, `${s}-Meister`, `${s}-Legende`, `${s}-Ikone`],
    icons: [GROUP_ICONS[groupOf({ name })] || '🏋️'],
    name: g => `${s}: ${g} Trainings`, desc: g => `${g} Trainings mit ${name}`,
    value: c => c.exCount[k] || 0, fmt: fmtCount,
  };
}

// v271 (User 2026-11-14): Für jede Übung mit Gewicht: Max. bei 10 Wdh. gegenüber dem Startwert (dem ersten Max. in der App),
// je +10 % ein Erfolg (linear vom Start: +10 %, +20 %, +30 % …). Die kg-Meilensteine bleiben daneben bestehen.
function max10Series(name, k, base) {
  const s = shortName(name);
  return {
    id: `m10-${k}`, cat: 'Übungen', goals: [10], step: 10,
    names: [], icons: ['📈'],
    name: g => `${s}: +${g} %`,
    // Einfach-Modus kennt das „Max. bei 10 Wdh.“ nicht: dort nur „Kraft“, ohne die gerechneten kg
    desc: g => feat('tr-max') ? `Max. bei 10 Wdh. ${g} % über deinem Startwert (${fmtNum(round1(base))} kg → ${fmtNum(round1(base * (1 + g / 100)))} kg)`
      : `Deine Kraft bei ${name} ist ${g} % über deinem Start`,
    value: c => c.m10Pct[k] || 0, fmt: v => `+${fmtNum(Math.max(0, Math.round(v)))} %`,
  };
}

function awardAt(def, i, g) {
  return {
    id: `${def.id}:${g}`, cat: def.cat, icon: def.icons[Math.min(i, def.icons.length - 1)],
    name: def.names[i] || def.name(g), desc: def.desc(g),
  };
}

// Wochen in Folge (bis einschließlich w) mit mindestens 3 Trainings
function streakEnding(weeks, w) {
  let n = 0;
  for (let cur = w; (weeks[cur] || 0) >= 3; cur = addWeeks(cur, -1)) n++;
  return n;
}

// Schritt-Erfolge (aus Diagramme → Schritte bzw. Apple Health)
const STEP_SERIES = [
  { id: 'steps-day', cat: 'Schritte', goals: [5000, 7500, 10000, 12500, 15000, 20000, 25000, 30000], step: 5000,
    names: ['Spaziergänger', 'Flotter Geher', 'Zehntausender', 'Wandersmann', 'Marschierer', 'Halbmarathon zu Fuß', 'Langstreckler', 'Ultra-Geher'],
    icons: ['🚶', '👟', '🔟', '🥾', '🎒', '🏃', '🗺️', '🏔️'],
    name: g => `${deNum(g)} Schritte`, desc: g => `${deNum(g)} Schritte an einem Tag`,
    value: c => c.maxDay, fmt: v => deNum(v) },
  { id: 'steps-total', cat: 'Schritte', goals: [100000, 250000, 500000, 1000000, 2500000, 5000000, 10000000], step: 5000000,
    names: ['Hunderttausend', 'Viertelmillion', 'Halbe Million', 'Schritt-Millionär', 'Weltenbummler', 'Fünf Millionen', 'Zehn Millionen'],
    icons: ['💯', '🧭', '🗺️', '💰', '🌍', '✈️', '🌙'],
    name: g => `${deNum(g)} Schritte gesamt`, desc: g => `${deNum(g)} Schritte insgesamt`,
    value: c => c.total, fmt: v => deNum(v) },
  { id: 'steps-10k-days', cat: 'Schritte', goals: [1, 7, 30, 100, 365], step: 365,
    names: ['Erster 10.000er-Tag', 'Eine Woche voll', 'Ein Monat voll', 'Hundert starke Tage', 'Ein Jahr voll'], icons: ['✅'],
    name: g => `${deNum(g)} Tage mit 10.000`, desc: g => g === 1 ? 'Ein Tag mit mindestens 10.000 Schritten' : `${deNum(g)} Tage mit mindestens 10.000 Schritten`,
    value: c => c.days10k, fmt: fmtCount },
  { id: 'steps-streak', cat: 'Schritte', goals: [3, 7, 14, 30], step: 30,
    names: ['Drei am Stück', 'Wochen-Streak', 'Zwei Wochen am Stück', 'Monats-Streak'], icons: ['🔥'],
    name: g => `${g} Tage am Stück`, desc: g => `${g} Tage in Folge mit mindestens 10.000 Schritten`,
    value: c => c.streak, fmt: v => `${v} Tage` },
];

function stepsProgress() {
  const c = { maxDay: 0, total: 0, days10k: 0, streak: 0 };
  const series = STEP_SERIES.map(def => ({ def, i: 0 }));
  const done = [];
  let run = 0, prevDate = null;
  for (const s of [...data.steps].sort((a, b) => a.date.localeCompare(b.date))) {
    c.total += s.steps;
    c.maxDay = Math.max(c.maxDay, s.steps);
    if (s.steps >= 10000) {
      c.days10k++;
      const yesterday = new Date(s.date + 'T12:00:00');
      yesterday.setDate(yesterday.getDate() - 1);
      run = prevDate === yesterday.toLocaleDateString('sv-SE') && run > 0 ? run + 1 : 1;
      c.streak = Math.max(c.streak, run);
    } else {
      run = 0;
    }
    prevDate = s.date;
    for (const st of series) {
      for (let g = goalAt(st.def, st.i); g != null && st.def.value(c) >= g && st.i < 1000; g = goalAt(st.def, st.i)) {
        done.push({ ...awardAt(st.def, st.i, g), date: s.date + 'T12:00:00' });
        st.i++;
      }
    }
  }
  const next = series.map(st => {
    const g = goalAt(st.def, st.i);
    return g == null ? null : { ...awardAt(st.def, st.i, g), value: st.def.value(c), goal: g, fmt: st.def.fmt };
  }).filter(Boolean);
  return { done, next };
}

// Alle Erfolge: Training und Schritte
function achievementProgress() {
  const a = trainingProgress(), b = stepsProgress();
  const h = typeof hyroxProgress === 'function' ? hyroxProgress() : { done: [], next: [] };  // v226: Hyrox
  return { done: [...a.done, ...b.done, ...h.done], next: [...a.next, ...b.next, ...h.next] };
}

// Alle Trainings-Erfolge chronologisch aus dem Verlauf nachrechnen.
// Ergebnis: done = freigeschaltete Stufen (mit Datum), next = jeweils nächste Stufe jeder Serie (mit Fortschritt)
function trainingProgress() {
  const c = {
    count: 0, total: 0, month: 0, session: 0, streak: 0, fullWeeks: 0, cycles: 0,
    rel: { bench: 0, squat: 0, dead: 0 }, reps: { pullup: 0, dips: 0, pushup: 0 }, maxW: {}, exCount: {}, caliMet: {}, m10Base: {}, m10Pct: {},
  };
  const months = {}, weeks = {}, deloadWeeks = new Set(), known = new Set();
  const series = STATIC_SERIES.map(def => ({ def, i: 0 }));
  const body = [...data.bodyweight].sort((a, b) => a.date.localeCompare(b.date));
  const done = [];
  let bi = 0, bodyKg = null;

  for (const s of [...data.sessions].sort((a, b) => a.date.localeCompare(b.date))) {
    const ton = sessionTonnage(s);
    c.count++;
    c.total += ton;
    c.session = Math.max(c.session, ton);
    const m = s.date.slice(0, 7);
    months[m] = (months[m] || 0) + ton;
    c.month = Math.max(c.month, months[m]);
    const w = mondayISO(new Date(s.date));
    weeks[w] = (weeks[w] || 0) + 1;
    if (weeks[w] === 4) c.fullWeeks++;
    c.streak = Math.max(c.streak, streakEnding(weeks, w));
    if (s.deload && !s.light) deloadWeeks.add(w);
    c.cycles = deloadWeeks.size;
    while (bi < body.length && body[bi].date.slice(0, 10) <= s.date.slice(0, 10)) bodyKg = body[bi++].kg;

    for (const e of s.entries) {
      const k = nameKey(e.name), n = norm(e.name);
      const real = e.sets.filter(x => !x.outlier);  // v215: Ausreißer zählen nicht
      const maxW = Math.max(0, ...real.map(x => x.weight || 0));
      const maxReps = Math.max(0, ...real.map(x => x.reps || 0));
      c.exCount[k] = (c.exCount[k] || 0) + 1;
      if (!known.has(k)) { known.add(k); series.push({ def: loyaltySeries(e.name, k), i: 0 }); }
      // Gewichtsserie startet beim ersten Gewicht – Meilensteine liegen immer darüber
      if (maxW > 0 && !known.has('w' + k)) { known.add('w' + k); series.push({ def: weightSeries(e.name, k, maxW), i: 0 }); }
      if (maxW > 0 && unitLb() && !known.has('p' + k) && Object.values(REL_LIFTS).some(re => re.test(n))) { known.add('p' + k); series.push({ def: plateSeries(e.name, k), i: 0 }); }
      c.maxW[k] = Math.max(c.maxW[k] || 0, maxW);
      // v271: Max. bei 10 Wdh. aus den normalen Arbeitssätzen (frisch gerechnet, wie im Diagramm „Max. bei 10 Wdh.“)
      const ws = ofVariant(real, '').filter(x => x.weight > 0 && x.reps > 0);
      if (ws.length && !isBodyweightName(e.name)) {
        const fat = typeof sessionFat === 'function' ? sessionFat(s, s.entries.indexOf(e)) : 0;
        const est = Math.max(...ws.map(x => x.weight / repFactor(x.reps + (x.rir || 0)) / (1 - fat)));
        if (!c.m10Base[k] && est > 0) {
          // Startwert (User 2026-11-14): eingetragenes Max. oder die Leistung im ersten Training, je nachdem, was höher ist –
          // so gibt ein vorsichtig zu niedrig eingetragener Wert keine Erfolge ohne echte Steigerung
          const t = e.target && e.target.max10;
          c.m10Base[k] = Math.max(t > 0 ? t : 0, est);
          series.push({ def: max10Series(e.name, k, c.m10Base[k]), i: 0 });
        }
        if (c.m10Base[k]) c.m10Pct[k] = Math.max(c.m10Pct[k] || 0, (est / c.m10Base[k] - 1) * 100);
      }
      if (/^klimmzuge/.test(n)) c.reps.pullup = Math.max(c.reps.pullup, maxReps);
      if (/^(dips|bankdips)/.test(n)) c.reps.dips = Math.max(c.reps.dips, maxReps);
      if (/^liegestutze/.test(n)) c.reps.pushup = Math.max(c.reps.pushup, maxReps);
      // Calisthenics (v225): Stufenziel geschafft → Stufe der Leiter erreicht
      if (typeof caliStagesOf === 'function') for (const [lad, idx, g] of caliStagesOf(e.name)) {
        if (!caliGoalMet(real, g)) continue;
        const key = lad.id + ':' + idx;
        if (!known.has('cl-' + key)) { known.add('cl-' + key); series.push({ def: caliStageSeries(lad, idx), i: 0 }); }
        c.caliMet[key] = 1;
      }
      if (bodyKg) {
        for (const [key, re] of Object.entries(REL_LIFTS)) if (re.test(n)) c.rel[key] = Math.max(c.rel[key], maxW / bodyKg);
      }
    }

    for (const st of series) {
      for (let g = goalAt(st.def, st.i); g != null && st.def.value(c) >= g - 1e-9 && st.i < 1000; g = goalAt(st.def, st.i)) {
        done.push({ ...awardAt(st.def, st.i, g), date: s.date });
        st.i++;
      }
    }
  }

  const next = series.map(st => {
    const g = goalAt(st.def, st.i);
    return g == null ? null : { ...awardAt(st.def, st.i, g), value: st.def.value(c), goal: g, fmt: st.def.fmt };
  }).filter(Boolean);
  return { done, next };
}

const unlockedIds = () => new Set(achievementProgress().done.map(a => a.id));

function awardCard(a, open) {
  if (!open) {
    return `<div class="card award-row done"><span class="award-icon">${a.icon}</span>
      <div><b>${esc(a.name)}</b><small>${esc(a.desc)} | ${fmtDate(a.date)}</small></div></div>`;
  }
  const pct = Math.max(0, Math.min(100, Math.round(a.value / a.goal * 100)));
  return `<div class="card award-row"><span class="award-icon locked">${a.icon}</span>
    <div class="award-body"><b>${esc(a.name)}</b><small>${esc(a.desc)}</small>
      <div class="bar"><div style="width:${pct}%"></div></div>
      <small>${a.fmt(a.value)} von ${a.fmt(a.goal)}</small></div></div>`;
}

function renderAwards() {
  const { done, next } = achievementProgress();
  const open = next.sort((x, y) => y.value / y.goal - x.value / x.goal);
  let h = `<div class="stats one"><div class="stat"><span>Freigeschaltet</span><b>${done.length} Erfolge</b></div></div>`;  // v302: Erklärung „endlos“ gestrichen (User-Wunsch)
  // v302 (User-Wunsch): genau sagen, worauf sich die Werte beziehen
  h += `<p class="hint explain aw-basis">${feat('tr-max')
    ? '„+ %“ bei einer Übung: dein Max. bei 10 Wdh. (frisch, aus deinen Sätzen geschätzt) im Vergleich zu deinem Startwert. kg-Meilensteine und „× Körpergewicht“: das schwerste Gewicht, das du in einem Satz bewegt hast, egal mit wie vielen Wdh.'
    : '„+ %“ bei einer Übung: wie viel stärker du im Vergleich zu deinem Start bist. kg-Meilensteine und „× Körpergewicht“: das schwerste Gewicht, das du in einem Satz bewegt hast.'}</p>`;
  h += '<h2>Als Nächstes</h2>' + open.slice(0, 6).map(a => awardCard(a, true)).join('');
  if (open.length > 6) {
    h += `<details class="award-cat"><summary>Alle nächsten Ziele (${open.length})</summary>
      ${open.slice(6).map(a => awardCard(a, true)).join('')}</details>`;
  }
  h += '<h2>Freigeschaltet</h2>';
  if (!done.length) h += '<p class="hint">Noch keine. Speichere dein erstes Training.</p>';
  for (const cat of AWARD_CATS) {
    const list = done.filter(a => a.cat === cat).sort((x, y) => y.date.localeCompare(x.date));
    if (!list.length) continue;
    h += `<details class="award-cat" ${cat === 'Trainings' ? 'open' : ''}><summary>${cat} (${list.length})</summary>
      ${list.map(a => awardCard(a, false)).join('')}</details>`;
  }
  return h;
}

// v519: Studio-Auswahl im Verlauf einer Übung: null = keine Auswahl (ein Studio oder Übung gilt überall), '' = alle, sonst Studio-ID
function chartStudio(name) {
  if (typeof studiosOn !== 'function' || !studiosOn() || !studioSplit(name)) return null;
  const v = chartState.studio;
  if (v === '' || (v && studioById(v))) return v;
  const k = nameKey(name), last = sessionsNewestFirst().find(s => s.entries.some(e => nameKey(e.name) === k));
  return last ? sesStudio(last) : '';
}
function showChartFor(name) {
  Object.assign(chartState, { name, variant: '', studio: null, sel: null, end: null });
  render();
}

// Datenpunkte der gewählten Reihe, zeitlich aufsteigend
function chartPoints() {
  if (chartMode() === 'steps') {
    return [...data.steps]
      .sort((a, b) => a.date.localeCompare(b.date))
      .map(s => ({ t: Date.parse(s.date + 'T12:00:00'), v: s.steps, unit: 'Schritte' }));
  }
  if (chartMode() === 'ton') {
    // v297 (User-Wunsch): Deload-Trainings wie bei den Übungen nur auf Wunsch („Deload einbeziehen“)
    const sessions = [...data.sessions].filter(s => chartState.withDeload || !s.deload).sort((a, b) => a.date.localeCompare(b.date));
    if (chartState.tonBy === 'week') {
      const weeks = new Map();
      for (const s of sessions) {
        const w = mondayISO(new Date(s.date));
        const p = weeks.get(w) || { t: Date.parse(w + 'T12:00:00'), kg: 0, n: 0 };
        p.kg += sessionTonnage(s); p.n++;
        weeks.set(w, p);
      }
      return [...weeks.values()].map(p => ({
        t: p.t, v: round1(uW(p.kg) / 1000), unit: unitLb() ? 'k lb' : 't', note: `Woche ab ${fmtDate(new Date(p.t).toISOString())} | ${p.n} Trainings`,
      }));
    }
    return sessions.map(s => ({
      t: Date.parse(s.date), v: round1(uW(sessionTonnage(s)) / 1000), unit: unitLb() ? 'k lb' : 't', deload: !!s.deload, note: s.dayName,
    }));
  }
  if (chartMode() === 'bw') {
    return data.bodyweight
      .map(b => ({ t: Date.parse(b.date), v: round1(uW(b.kg)), unit: uName() }))
      .sort((a, b) => a.t - b.t);
  }
  if (chartMode() === 'meas') {
    const k = chartState.meas;
    return data.measures.filter(m => m.v && m.v[k] != null)
      .map(m => ({ t: Date.parse(m.date + 'T12:00:00'), v: unitLb() ? round1(m.v[k] / IN_CM) : m.v[k], unit: unitLb() ? 'in' : 'cm' }))
      .sort((a, b) => a.t - b.t);
  }
  const k = nameKey(chartState.name);
  if (!k) return [];
  const pts = [], cst = chartStudio(chartState.name), multi = cst != null;
  for (const s of [...data.sessions].sort((a, b) => a.date.localeCompare(b.date))) {
    if (s.deload && !chartState.withDeload) continue;
    if (cst && sesStudio(s) !== cst) continue;
    const e = s.entries.find(en => nameKey(en.name) === k);
    if (!e) continue;
    const fat = typeof sessionFat === 'function' ? sessionFat(s, s.entries.indexOf(e)) : 0;  // Max.: auf frisch umgerechnet
    const sets = ofVariant(e.sets, chartState.variant);  // nur die gewählte Ausführung
    if (!sets.length) continue;
    const weighted = sets.filter(x => x.weight != null);
    let v, unit = 'kg';
    if (!weighted.length) {
      v = Math.max(...sets.map(x => x.reps || 0));  // Übung ohne Gewicht -> Wiederholungen (Halteübungen: Sekunden, v235)
      unit = typeof holdSec === 'function' && holdSec(e.name) ? 's' : 'Wdh.';
    } else if (chartState.metric === 'max10') {
      const est = weighted.filter(x => x.reps != null).map(x => x.weight / repFactor(x.reps + (x.rir || 0)) / (1 - fat));
      if (!est.length) continue;
      v = round1(Math.max(...est));
    } else {
      v = Math.max(...weighted.map(x => x.weight));
    }
    if (unit === 'kg' && unitLb()) { v = round1(uW(v)); unit = 'lb'; }  // v303: Einheit lb
    pts.push({
      t: Date.parse(s.date), v, unit, sets,
      dayName: s.dayName + (multi ? ` | 📍 ${studioName(sesStudio(s))}` : ''), replacedFrom: e.replacedFrom, deload: !!s.deload,
    });
  }
  // Gemischte Einheiten: Einträge mit Gewicht haben Vorrang
  return pts.some(p => p.unit === 'kg' || p.unit === 'lb') ? pts.filter(p => p.unit === 'kg' || p.unit === 'lb') : pts;
}

// Sichtbares Zeitfenster [x0, x1] plus erlaubter Bereich für den rechten Rand
function chartWindow(pts) {
  const first = pts[0].t, last = pts[pts.length - 1].t;
  const rangeMs = chartState.range * DAY;
  if (!rangeMs) {
    const pad = Math.max((last - first) * 0.05, DAY);
    return { x0: first - pad, x1: last + pad, minEnd: last + pad, maxEnd: last + pad };
  }
  const maxEnd = Math.max(Date.now(), last) + DAY / 2;
  const minEnd = Math.min(maxEnd, first - DAY / 2 + rangeMs);
  const end = Math.min(maxEnd, Math.max(minEnd, chartState.end != null ? chartState.end : maxEnd));
  chartState.end = end;
  return { x0: end - rangeMs, x1: end, minEnd, maxEnd };
}

function niceStep(x) {
  const p = Math.pow(10, Math.floor(Math.log10(x)));
  const m = x / p;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p;
}

function niceTicks(lo, hi) {
  if (hi - lo < 2) { lo -= 1; hi += 1; }
  const step = niceStep((hi - lo) / 4);
  const ticks = [];
  for (let v = Math.floor(lo / step) * step; v <= Math.ceil(hi / step) * step + 1e-9; v += step) ticks.push(round1(v));
  return ticks;
}

function fmtTick(t, spanDays) {
  return spanDays <= 45
    ? new Date(t).toLocaleDateString(LOCALE(), { day: '2-digit', month: '2-digit' })
    : spanDays <= 400 ? new Date(t).toLocaleDateString(LOCALE(), { month: 'short' }).replace('.', '')
    : new Date(t).toLocaleDateString(LOCALE(), { month: 'short', year: '2-digit' });
}
/* ---------- v298 (User-Wunsch): einheitlicher, ruhigerer Diagramm-Stil ----------
   Weiche Linie (monoton, ohne Überschwingen), Farbverlauf darunter, feines Gitter, Monatsnamen auf der Zeitachse. */
const f1 = v => v.toFixed(1);
function smoothPath(P) {
  const n = P.length;
  if (!n) return '';
  if (n < 3) return P.map((p, i) => `${i ? 'L' : 'M'}${f1(p.x)},${f1(p.y)}`).join('');
  const dx = [], m = [];
  for (let i = 0; i < n - 1; i++) { dx[i] = P[i + 1].x - P[i].x; m[i] = dx[i] ? (P[i + 1].y - P[i].y) / dx[i] : 0; }
  const t = [m[0]];
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
  t[n - 1] = m[n - 2];
  for (let i = 0; i < n - 1; i++) {
    if (!m[i]) { t[i] = 0; t[i + 1] = 0; continue; }
    const a = t[i] / m[i], b = t[i + 1] / m[i], q = a * a + b * b;
    if (q > 9) { const k = 3 / Math.sqrt(q); t[i] = k * a * m[i]; t[i + 1] = k * b * m[i]; }
  }
  let d = `M${f1(P[0].x)},${f1(P[0].y)}`;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    d += `C${f1(P[i].x + h)},${f1(P[i].y + h * t[i])} ${f1(P[i + 1].x - h)},${f1(P[i + 1].y - h * t[i + 1])} ${f1(P[i + 1].x)},${f1(P[i + 1].y)}`;
  }
  return d;
}
// Farbverlauf unter der Linie (Farbe = currentColor des SVG)
const gradDef = id => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".24"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient>`;
// Zeitachse: Beschriftung in gleichmäßigen Abständen
function timeAxis(X, x0, x1, pw, y) {
  const spanDays = (x1 - x0) / DAY, n = Math.max(2, Math.floor(pw / 78));
  let h = '';
  for (let i = 0; i <= n; i++) {
    const t = x0 + i * (x1 - x0) / n;
    h += `<text class="c-text" x="${f1(X(t))}" y="${y}" text-anchor="${i === 0 ? 'start' : i === n ? 'end' : 'middle'}">${fmtTick(t, spanDays)}</text>`;
  }
  return h;
}

function drawChart() {
  if (document.getElementById('bwc-area')) { drawBwCmp(); return; }  // v261: Gewicht & Kalorien im Verlauf
  const area = document.getElementById('chart-area');
  const extra = document.getElementById('chart-extra');
  if (!area) return;
  const pts = chartPoints();
  if (!pts.length) {
    chartGeo = null;
    area.innerHTML = `<p class="hint chart-empty">${chartMode() === 'bw'
      ? 'Noch kein Körpergewicht eingetragen.'
      : chartMode() === 'ton' ? 'Noch keine Trainings gespeichert.'
      : chartMode() === 'steps' ? 'Noch keine Schritte eingetragen.'
      : chartMode() === 'meas' ? 'Für dieses Maß gibt es noch keine Werte.'
      : 'Für diese Übung gibt es noch keine Trainings mit Werten.'}</p>`;
    extra.innerHTML = '';
    updateRangeControls(null);
    return;
  }

  const win = chartWindow(pts);
  const { x0, x1 } = win;
  const vis = pts.filter(p => p.t >= x0 && p.t <= x1);
  const unit = pts[0].unit;

  // Maße
  const W = area.clientWidth, H = 250, L = 46, R = 14, T = 18, B = 30;
  const pw = W - L - R, ph = H - T - B;
  // Körpergewicht: Zielgewicht und Beginn der Ernährungsphasen (Zielgewicht nur, wenn es nah an den Werten liegt)
  const marks = chartMode() === 'bw' ? nutMarks() : null;
  const vals = (vis.length ? vis : pts).map(p => p.v);
  const gU = marks && marks.goal != null ? round1(uW(marks.goal)) : null;  // v303
  const goal = gU != null && gU >= Math.min(...vals) - 8 && gU <= Math.max(...vals) + 8 ? gU : null;
  if (goal != null) vals.push(goal);
  const ticks = niceTicks(Math.min(...vals), Math.max(...vals));
  const lo = ticks[0], hi = ticks[ticks.length - 1];
  const X = t => L + (t - x0) / (x1 - x0) * pw;
  const Y = v => T + (1 - (v - lo) / (hi - lo)) * ph;

  let svg = `<svg class="chart-svg" width="${W}" height="${H}" role="img"
    aria-label="Verlauf ${esc(chartMode() === 'bw' ? 'Körpergewicht' : chartMode() === 'meas' ? measLabel(chartState.meas) : chartState.name)}">
    <defs><clipPath id="plot-clip"><rect x="${L - 6}" y="0" width="${pw + 12}" height="${H}"/></clipPath>${gradDef('c-grad')}</defs>`;

  // Raster und y-Achse
  for (const v of ticks) {
    svg += `<line class="c-grid" x1="${L}" x2="${L + pw}" y1="${Y(v)}" y2="${Y(v)}"/>
      <text class="c-text" x="${L - 8}" y="${Y(v) + 4}" text-anchor="end">${v >= 10000 ? deNum(v / 1000) + 'k' : fmtNum(v)}</text>`;
  }
  // x-Achse
  svg += timeAxis(X, x0, x1, pw, H - 8);

  // Fläche, Linie, Punkte (alle Punkte zeichnen, das Fenster schneidet ab -> Linie läuft durch)
  svg += `<g clip-path="url(#plot-clip)">`;
  if (goal != null) {
    svg += `<line class="c-goal" x1="${L}" x2="${L + pw}" y1="${Y(goal)}" y2="${Y(goal)}"/>
      <text class="c-mark" x="${L + pw - 4}" y="${Y(goal) - 5}" text-anchor="end">Ziel ${fmtNum(goal)} ${uName()}</text>`;
  }
  if (marks) svg += phaseBands(marks.phases, X, x0, x1, T, ph);
  if (pts.length > 1) {
    const P = pts.map(p => ({ x: X(p.t), y: Y(p.v) }));
    // Übungen und Tonnage: einzelne Trainings (schwere/leichte Tage wechseln) – gerade Verbindungen; sonst weich
    const sm = chartMode() === 'ex' || chartMode() === 'ton' ? P.map((p, i) => `${i ? 'L' : 'M'}${f1(p.x)},${f1(p.y)}`).join('') : smoothPath(P);
    svg += `<path class="c-area2" fill="url(#c-grad)" d="${sm}L${f1(X(pts[pts.length - 1].t))},${T + ph}L${f1(X(pts[0].t))},${T + ph}Z"/>
      <path class="c-line" d="${sm}"/>`;
  }
  const sel = vis.find(p => p.t === chartState.sel);
  if (sel) svg += `<line class="c-cross" x1="${X(sel.t)}" x2="${X(sel.t)}" y1="${T}" y2="${T + ph}"/>`;
  const dots = vis.length <= 45 ? vis : [vis[vis.length - 1]];
  // Deload-Trainings als hohle Punkte
  for (const p of dots) svg += `<circle class="c-dot ${p.deload ? 'deload' : ''}" cx="${f1(X(p.t))}" cy="${f1(Y(p.v))}" r="${dots.length > 20 ? 3 : 4}"/>`;
  if (sel) svg += `<circle class="c-dot sel" cx="${X(sel.t)}" cy="${Y(sel.v)}" r="7"/>`;
  svg += '</g></svg>';

  area.innerHTML = svg;
  if (!vis.length) {
    area.insertAdjacentHTML('beforeend', '<p class="chart-note">Keine Einträge in diesem Zeitraum. Mit ‹ › oder Wischen verschieben.</p>');
  }
  if (sel) area.appendChild(tooltip(sel, unit, X(sel.t), Y(sel.v), W, H));

  chartGeo = { X, pw, x0, x1, vis, end: chartState.end };
  extra.innerHTML = chartStats(vis, unit);
  updateRangeControls(win);
}

// Infofeld zum angetippten Punkt (Namen per textContent, nicht als HTML)
function tooltip(p, unit, x, y, W, H) {
  const tip = document.createElement('div');
  tip.className = 'tip';
  const value = document.createElement('strong');
  value.textContent = `${unit === 'Schritte' ? deNum(p.v) : fmtNum(p.v)} ${unit}` +
    (chartMode() === 'ex' && chartState.metric === 'max10' ? ' (Max. bei 10)' : '');
  tip.appendChild(value);
  const date = document.createElement('div');
  date.className = 'muted';
  date.textContent = fmtDate(new Date(p.t).toISOString());
  tip.appendChild(date);
  if (p.note) {
    const note = document.createElement('div');
    note.className = 'muted';
    note.textContent = p.note + (p.deload ? ' | Deload-Woche' : '');
    tip.appendChild(note);
  }
  if (p.sets) {
    const sets = document.createElement('div');
    sets.className = 'tip-sets';
    sets.textContent = p.sets.map(fmtSet).join('\n');
    tip.appendChild(sets);
    const day = document.createElement('div');
    day.className = 'muted';
    day.textContent = p.dayName + (p.deload ? ' | Deload-Woche' : '') +
      (p.replacedFrom ? ` | statt ${p.replacedFrom}` : '');
    tip.appendChild(day);
  }
  tip.style.visibility = 'hidden';
  document.getElementById('chart-area').appendChild(tip);
  // Neben den Punkt setzen (auf die Seite mit mehr Platz), senkrecht im Diagramm halten
  const tw = tip.offsetWidth, th = tip.offsetHeight;
  const left = x > W / 2 ? x - tw - 16 : x + 16;
  tip.style.left = Math.min(W - tw - 6, Math.max(6, left)) + 'px';
  tip.style.top = Math.min(H - th, Math.max(6, y - th / 2)) + 'px';
  tip.style.visibility = '';
  return tip;
}

// Kennzahlen zur Tonnage (unabhängig vom Zeitfenster)
function tonnageStats() {
  const month = new Date().toLocaleDateString('sv-SE').slice(0, 7);
  const all = data.sessions.map(sessionTonnage);
  const total = all.reduce((a, b) => a + b, 0);
  const thisMonth = data.sessions.filter(s => s.date.slice(0, 7) === month).reduce((a, s) => a + sessionTonnage(s), 0);
  return `<div class="stats">
    <div class="stat"><span>Gesamt</span><b>${fmtTons(total)}</b></div>
    <div class="stat"><span>Dieser Monat</span><b>${fmtTons(thisMonth)}</b></div>
    <div class="stat"><span>Rekord-Training</span><b>${fmtTons(Math.max(0, ...all))}</b></div>
  </div>
  <button class="btn center" data-action="hist-sec" data-k="awards">🏆 Erfolge ansehen</button>`;
}

// Kennzahlen zu den Schritten (unabhängig vom Zeitfenster)
function stepsStats() {
  const list = [...data.steps].sort((a, b) => a.date.localeCompare(b.date));
  if (!list.length) return '';
  const last = list[list.length - 1];
  const week = list.slice(-7);
  const avg = Math.round(week.reduce((a, s) => a + s.steps, 0) / week.length);
  return `<div class="stats">
    <div class="stat"><span>${last.date === todayISO() ? 'Heute' : 'Zuletzt'}</span><b>${deNum(last.steps)}</b></div>
    <div class="stat"><span>Ø letzte 7</span><b>${deNum(avg)}</b></div>
    <div class="stat"><span>Rekord</span><b>${deNum(Math.max(...list.map(s => s.steps)))}</b></div>
  </div>`;
}

function chartStats(vis, unit) {
  if (chartMode() === 'ton') return tonnageStats();
  if (chartMode() === 'steps') return stepsStats();
  // Deload-Trainings sind bewusst leichter und zählen für Aktuell/Veränderung/Bestwert nicht
  if (vis.some(p => !p.deload)) vis = vis.filter(p => !p.deload);
  if (!vis.length) return '';
  const first = vis[0].v, last = vis[vis.length - 1].v;
  const diff = round1(last - first);
  const pct = first ? Math.round(diff / first * 100) : 0;
  const sign = diff > 0 ? '+' : diff < 0 ? '−' : '±';
  const best = chartMode() === 'bw' || chartMode() === 'meas'
    ? `<div class="stat"><span>Spanne</span><b>${fmtNum(Math.min(...vis.map(p => p.v)))}–${fmtNum(Math.max(...vis.map(p => p.v)))}</b></div>`
    : `<div class="stat"><span>Bestwert</span><b>${fmtNum(Math.max(...vis.map(p => p.v)))} ${unit}</b></div>`;
  let h = `<div class="stats">
    <div class="stat"><span>Aktuell</span><b>${fmtNum(last)} ${unit}</b></div>
    <div class="stat"><span>Veränderung</span><b>${sign}${fmtNum(Math.abs(diff))}</b><small>${sign}${Math.abs(pct)} %</small></div>
    ${best}
  </div>`;
  return h;  // Übung: die Liste aller Einträge steht seit v203 direkt unter dem Diagramm
}

function updateRangeControls(win) {
  const prev = document.querySelector('[data-action="chart-shift"][data-dir="-1"]');
  const next = document.querySelector('[data-action="chart-shift"][data-dir="1"]');
  const span = document.getElementById('chart-span');
  if (!prev) return;
  // Toleranz von einer Stunde, weil „heute“ bei jedem Zeichnen ein paar Millisekunden weiter ist
  prev.disabled = !win || !chartState.range || win.x1 <= win.minEnd + 3600000;
  next.disabled = !win || !chartState.range || win.x1 >= win.maxEnd - 3600000;
  span.textContent = win
    ? `${fmtDate(new Date(win.x0).toISOString())} – ${fmtDate(new Date(Math.min(win.x1, Date.now())).toISOString())}`
    : '';
}

function rangeRow() {
  return `<div class="range">
      <button class="icon-btn" data-action="chart-shift" data-dir="-1" aria-label="Früher">‹</button>
      ${RANGES.map(([label, days]) => `<button class="chip ${chartState.range === days ? 'on' : ''}"
        data-action="chart-range" data-days="${days}">${label === '1J' && typeof LANG !== 'undefined' && LANG === 'en' ? '1Y' : label}</button>`).join('')}
      <button class="icon-btn" data-action="chart-shift" data-dir="1" aria-label="Später">›</button>
    </div>
    <p class="span" id="chart-span"></p>`;
}

function bwList() {
  const list = [...data.bodyweight].sort((a, b) => b.date.localeCompare(a.date));
  if (!list.length) return '';
  return '<h2>Einträge</h2><ul class="list">' + list.map(b => `<li class="bw-row">
      <span>${fmtDate(b.date)}</span><b>${fmtNum(b.kg)} kg</b>
      <button class="icon-btn danger" data-action="bw-del" data-id="${b.id}" aria-label="Löschen">✕</button>
    </li>`).join('') + '</ul>';
}

function stepsList() {
  const list = [...data.steps].sort((a, b) => b.date.localeCompare(a.date));
  if (!list.length) return '';
  return '<h2>Einträge</h2><ul class="list">' + list.map(s => `<li class="bw-row">
      <span>${fmtDate(s.date + 'T12:00:00')}</span><b>${deNum(s.steps)}</b>
      <button class="icon-btn danger" data-action="steps-del" data-date="${s.date}" aria-label="Löschen">✕</button>
    </li>`).join('') + '</ul>';
}

/* ---------- Apple Health über die Zwischenablage ---------- */

// Ein Kurzbefehl kopiert z. B. „Datum: 2026-10-23 Schritte: 8.432 Gewicht: 89,4 kg“ in die Zwischenablage.
// Nur noch im Ernährungs-Reiter, solange es dort die Karte „Heute gegessen“ (mit eigenem Health-Knopf) nicht gibt –
// es gibt in der App nur einen Health-Knopf (User-Wunsch 2026-11-03)
function healthCard() {
  return `<div class="card health">
    <button class="btn primary" data-action="health-paste">❤️ Aus Health einfügen</button>
    <p class="hint explain">Übernimmt Schritte, Gewicht und (wenn eingerichtet) Kalorien, Eiweiß, Kohlenhydrate und Fett, die dein Kurzbefehl in die Zwischenablage kopiert hat.</p>
    ${healthPasteBox()}
    ${healthGuide()}
  </div>`;
}

// Feld zum Einsetzen, falls die Zwischenablage nicht gelesen werden durfte (steht direkt beim Health-Knopf)
const healthPasteBox = () => !chartState.pasteBox ? '' : `<textarea class="inp comment" id="health-text" rows="3"
    placeholder="Hier lange drücken → Einsetzen"></textarea>
  <div class="row"><button class="btn" data-action="health-apply">Übernehmen</button></div>`;

// Anleitung (iPhone): Kurzbefehl, der Schritte, Gewicht und (optional) Ernährungswerte aus Health in die
// Zwischenablage kopiert, und eine Automation, die ihn jeden Tag von selbst ausführt
const healthGuide = () => `<details class="health-guide">
    <summary>📲 So richtest du den Kurzbefehl ein (iPhone)</summary>
    <p><b>0. Nur für Ernährungswerte: Ernährungs-App mit Health verbinden</b>: Wenn du deine Mahlzeiten in einer App wie
      Yazio, MyFitnessPal, FDDB, Lifesum oder Cronometer einträgst: In deren Einstellungen die Verbindung zu
      <b>Apple Health</b> einschalten und erlauben, dass sie <b>Ernährungsdaten schreiben</b> darf (Energie, Protein,
      Kohlenhydrate, Fett). Prüfen kannst du das in der Health-App unter „Durchsuchen“ → „Ernährung“: Dort sollten die Werte
      vom heutigen Tag auftauchen.</p>
    <p><b>1. Kurzbefehl erstellen</b>: App „Kurzbefehle“ öffnen, unten „Kurzbefehle“, oben rechts <b>+</b>. Name z. B. „Gainslocker Health“.
      Dann diese Aktionen der Reihe nach hinzufügen (oben ins Suchfeld eintippen):</p>
    <ol>
      <li><b>Health-Samples suchen</b>: Typ „Schritte“, Startdatum „ist heute“.</li>
      <li><b>Statistiken berechnen</b>: „Summe“ von den Health-Samples aus Schritt 1.</li>
      <li><b>Health-Samples suchen</b>: Typ „Gewicht“, sortiert nach „Startdatum“, „Neueste zuerst“, Limit „1“.</li>
    </ol>
    <p><i>Optional für die Ernährung, je zwei Aktionen pro Wert:</i></p>
    <ol start="4">
      <li><b>Health-Samples suchen</b>: Typ „Nahrungsenergie“ (heißt je nach iOS-Version auch „Aufgenommene Energie“ oder
        „Energie“ unter Ernährung), Startdatum „ist heute“, dann <b>Statistiken berechnen</b>: „Summe“.</li>
      <li>Dasselbe für <b>„Protein“</b>: Health-Samples suchen (ist heute) + Statistiken berechnen (Summe).</li>
      <li>Dasselbe für <b>„Kohlenhydrate“</b>.</li>
      <li>Dasselbe für <b>„Fett gesamt“</b>.</li>
    </ol>
    <p><i>Zum Schluss:</i></p>
    <ol start="8">
      <li><b>Text</b>: Hier schreibst du den Text zusammen und setzt die Ergebnisse als Variablen ein (beim Tippen in das Textfeld
        erscheinen sie oben über der Tastatur):<br>
        <code>Datum: </code>[Aktuelles Datum] <code> Schritte: </code>[Summe Schritte] <code> Gewicht: </code>[Gewicht]
        <code> Kalorien: </code>[Summe Energie] <code> Eiweiß: </code>[Summe Protein] <code> Kohlenhydrate: </code>[Summe Kohlenhydrate]
        <code> Fett: </code>[Summe Fett]<br>
        Ergibt z. B. „Datum: 29.10.2026 Schritte: 8432 Gewicht: 88,4 kg Kalorien: 1850 Eiweiß: 165 Kohlenhydrate: 170 Fett: 60“.
        Ohne Ernährungs-App lässt du einfach alles ab „Kalorien“ weg.</li>
      <li><b>In Zwischenablage kopieren</b> (kopiert den Text).</li>
      <li>Optional <b>Mitteilung anzeigen</b>: „Health-Daten bereit, Gainslocker öffnen und einfügen“.</li>
    </ol>
    <p>Einmal auf ▶︎ tippen und den Zugriff auf alle abgefragten Health-Daten erlauben.</p>
    <p><b>2. Täglich automatisch ausführen</b>: in „Kurzbefehle“ unten „Automation“, <b>+</b>, „Tageszeit“ wählen und „Täglich“.
      Mit Ernährungswerten am besten <b>spät am Abend</b> (z. B. 22:00 Uhr), wenn alle Mahlzeiten eingetragen sind. „Sofort
      ausführen“ einstellen, dann „Weiter“ und den Kurzbefehl „Gainslocker Health“ auswählen.</p>
    <p><b>3. In die App übernehmen</b>: Gainslocker öffnen und im Reiter Ernährung auf „❤️ Aus Health“ tippen (ggf. „Einsetzen“ erlauben).</p>
    <p><b>Gut zu wissen:</b></p>
    <ul>
      <li>Du kannst den Kurzbefehl so oft ausführen und einfügen, wie du willst. Die Werte eines Tages werden jedes Mal
        <b>überschrieben</b>, nicht doppelt gezählt. Hast du nach der Automation noch etwas gegessen: einfach noch einmal ausführen.</li>
      <li>Kommen die Kalorien in <b>kJ</b> statt kcal an, stell in der Health-App bei „Nahrungsenergie“ die Einheit auf kcal um.</li>
      <li>Schreiben <b>zwei</b> Ernährungs-Apps nach Health, zählt Health beide zusammen. Dann nur eine davon verbinden.</li>
    </ul>
    <p class="hint explain">Ganz ohne Tippen geht es leider nicht: Das iPhone lässt Web-Apps nicht selbst auf Health zugreifen. Der
      Kurzbefehl legt die Daten jeden Tag bereit, am besten am selben Abend einfügen, bevor du etwas anderes kopierst.</p>
  </details>`;

// Datum (JJJJ-MM-TT oder TT.MM.JJ[JJ]), Schritte und Gewicht aus dem Text lesen
function parseHealthText(text) {
  const t = String(text).replace(/ /g, ' ');
  let date = todayISO();
  const iso = t.match(/(\d{4})-(\d{2})-(\d{2})/);
  const de = t.match(/(\d{1,2})\.(\d{1,2})\.(\d{2,4})/);
  if (iso) date = `${iso[1]}-${iso[2]}-${iso[3]}`;
  else if (de) date = `${de[3].length === 2 ? '20' + de[3] : de[3]}-${de[2].padStart(2, '0')}-${de[1].padStart(2, '0')}`;

  let steps = null, kg = null;
  const sm = t.match(/(?:schritte|steps)\D{0,5}([\d.,' ]+)/i);
  if (sm) {
    // „8.432“ / „8 432“ = Tausenderpunkt; „8432,0“ / „8432.0“ = Nachkommastellen abschneiden
    const raw = sm[1].trim().replace(/[.,]\d{1,2}$/, '');
    const n = parseInt(raw.replace(/\D/g, ''), 10);
    if (isFinite(n) && n >= 0 && n < 200000) steps = n;
  }
  const wm = t.match(/(?:gewicht|weight)\D{0,5}(\d{2,3}(?:[.,]\d+)?)/i);
  if (wm) {
    const n = parseNum(wm[1]);
    if (n != null && n >= 20 && n <= 400) kg = Math.round(n * 10) / 10;
  }
  if (steps == null && kg == null) {
    // nur eine Zahl kopiert: große Zahl = Schritte
    const only = t.trim().match(/^[\d.,' ]+$/) && parseInt(t.replace(/[.,]\d{1,2}\s*$/, '').replace(/\D/g, ''), 10);
    if (only && only >= 300) steps = only;
  }
  // Ernährung (Tagessummen aus Health): „Kalorien: 1.850,4 Eiweiß: 165 Kohlenhydrate: 170 Fett: 60“
  const amount = re => {
    const m = t.match(re);
    if (!m) return null;
    let s = m[1].trim().replace(/[.,]$/, '');
    if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '');  // deutscher Tausenderpunkt
    const n = parseNum(s);
    return n != null && n >= 0 ? Math.round(n) : null;
  };
  const intake = {
    kcal: amount(/(?:kalorien|nahrungsenergie|energie|calories|energy)\D{0,6}([\d.,]+)/i),
    p: amount(/(?:eiwei(?:ß|ss)|protein)\D{0,6}([\d.,]+)/i),
    c: amount(/(?:kohlenhydrate|carbs)\D{0,6}([\d.,]+)/i),
    f: amount(/(?:fett|fat)\D{0,6}([\d.,]+)/i),
  };
  if (intake.kcal != null && intake.kcal > 15000) intake.kcal = null;  // unplausibel (z. B. kJ)
  const hasIntake = Object.values(intake).some(v => v != null);
  return { date, steps, kg, intake: hasIntake ? intake : null };
}

// Gegessenes eines Tages speichern (überschreibt den Tag): data.intake = [{ date, kcal, p, c, f, src }]
function saveIntake(date, v, src) {
  const existing = data.intake.find(x => x.date === date);
  const entry = { date, kcal: v.kcal, p: v.p, c: v.c, f: v.f, src };
  if (existing) Object.assign(existing, entry);
  else data.intake.push(entry);
}

function saveSteps(date, steps) {
  const existing = data.steps.find(s => s.date === date);
  if (existing) existing.steps = steps;
  else data.steps.push({ date, steps });
}

function saveBodyweight(day, kg) {
  const existing = data.bodyweight.find(b => b.date.slice(0, 10) === day);
  if (existing) existing.kg = kg;
  else data.bodyweight.push({ id: uid(), date: `${day}T12:00:00`, kg });
}

function applyHealthText(text) {
  const { date, steps, kg, intake } = parseHealthText(text);
  if (steps == null && kg == null && !intake) {
    alert('In der Zwischenablage wurden keine Schritte, kein Gewicht und keine Ernährungswerte gefunden.\n\nErwartet wird z. B.: „Datum: 2026-10-23 Schritte: 8432 Gewicht: 89,4 Kalorien: 1850 Eiweiß: 165 Kohlenhydrate: 170 Fett: 60“');
    return;
  }
  withAwards(() => {
    if (steps != null) saveSteps(date, steps);
    if (kg != null) saveBodyweight(date, kg);
  });
  // Tage mit Einträgen im Ernährungstagebuch behalten ihre eigene Summe
  const foodDay = intake && data.foodLog.some(e => e.date === date);
  if (intake && !foodDay) saveIntake(date, intake, 'health');
  saveData();
  chartState.pasteBox = false;
  render();
  const parts = [steps != null ? `${deNum(steps)} Schritte` : null, kg != null ? `${fmtNum(kg)} kg` : null,
    intake && !foodDay ? (intake.kcal != null ? `${deNum(intake.kcal)} kcal` : 'Makros') : null].filter(Boolean);
  toast(`Übernommen für ${fmtDate(date + 'T12:00:00')}: ${parts.join(', ') || 'nichts'}${foodDay ? ' (Ernährung kommt aus deinem Tagebuch)' : ''}`);
}

// Körpergewicht eintragen (Ernährungs-Reiter)
// inner = nur die Felder, ohne eigene Karte (Ernährungs-Reiter: steht in der Karte „Körpergewicht“, v310)
function bwCard(inner = false) {
  // v423 (User-Wunsch): im Ernährungsreiter kompakt, Gewicht, Datum und Speichern in einer Zeile
  if (inner) return `<div class="bw-quick">
      <input class="inp kg" id="bw-kg" type="text" inputmode="decimal" autocomplete="off" placeholder="kg" aria-label="Körpergewicht in kg">
      <input class="inp date" id="bw-date" type="date" value="${todayISO()}" max="${todayISO()}" aria-label="Datum">
      <button class="btn primary" data-action="bw-save">Speichern</button></div>`;
  const f = `<label class="row"><span>Körpergewicht</span>
        <input class="inp kg" id="bw-kg" type="text" inputmode="decimal" autocomplete="off" placeholder="kg"></label>
      <label class="row"><span>Datum</span>
        <input class="inp date" id="bw-date" type="date" value="${todayISO()}" max="${todayISO()}"></label>
      <div class="row"><button class="btn primary" data-action="bw-save">Speichern</button></div>`;
  return inner ? f : `<div class="card">${f}</div>`;
}

/* ---------- Körpermaße (v204, User-Wunsch 2026-11-11) ---------- */
// Ernährung → „Körpermaße“: alle Felder freiwillig, gleicher Tag = Werte ergänzen/überschreiben. data.measures (cm)
const MEASURES = [['waist', 'Taille'], ['hip', 'Hüfte'], ['chest', 'Brust'], ['arm', 'Oberarm'], ['thigh', 'Oberschenkel'], ['calf', 'Wade']];
const measLabel = k => (MEASURES.find(([x]) => x === k) || [k, k])[1];
let measForm = null;  // { date, v: { key: Text } } solange die Seite offen ist
// je Maß der jüngste Wert
function lastMeasures() {
  const out = {};
  for (const m of [...data.measures].sort((a, b) => b.date.localeCompare(a.date))) {
    for (const [k] of MEASURES) if (out[k] == null && m.v && m.v[k] != null) out[k] = { v: m.v[k], date: m.date };
  }
  return out;
}
// Ernährungs-Reiter: nur ein kleiner Textlink weit unten (User 2026-11-11: nutzen wenige, nur beiläufig erwähnen)
function measBtnHtml() {
  const last = lastMeasures(), k = MEASURES.find(([x]) => last[x]);
  return `<button class="link-btn meas-link" data-action="meas-open">${k
    ? `Körpermaße | zuletzt ${k[1]} ${fmtNum(last[k[0]].v)} cm ›` : 'Auch Körpermaße wie Taille oder Hüfte festhalten ›'}</button>`;
}
function renderMeasures() {
  if (!measForm) measForm = { date: todayISO(), v: {} };
  const last = lastMeasures();
  let h = `<p class="hint explain">Miss immer an derselben Stelle, am besten morgens. Das Maßband liegt an, schnürt aber nicht ein.
      Trag nur ein, was du messen möchtest.</p>
    <div class="card meas-form">${MEASURES.map(([k, l]) => `<label class="row"><span>${l}${last[k] ? `<small>zuletzt ${fmtNum(last[k].v)} cm</small>` : ''}</span>
        <input class="inp kg" type="text" inputmode="decimal" autocomplete="off" placeholder="cm" data-field="meas-in" data-k="${k}" value="${esc(measForm.v[k] || '')}"></label>`).join('')}
      <label class="row"><span>Datum</span>
        <input class="inp date" type="date" data-field="meas-date" value="${esc(measForm.date)}" max="${todayISO()}"></label>
      <div class="row"><button class="btn primary" data-action="meas-save">Speichern</button></div>
    </div>`;
  const used = MEASURES.filter(([k]) => last[k]);
  if (!used.length) return h;
  if (!used.some(([k]) => k === chartState.meas)) chartState.meas = used[0][0];
  h += `<h2>Verlauf</h2><div class="variants meas-pick">${used.map(([k, l]) =>
    `<button class="vchip ${chartState.meas === k ? 'on' : ''}" data-action="meas-pick" data-k="${k}">${l}</button>`).join('')}</div>`
    + rangeRow() + '<div id="chart-area" class="chart-area"></div><div id="chart-extra"></div>';
  h += '<h2>Einträge</h2><ul class="list">' + [...data.measures].sort((a, b) => b.date.localeCompare(a.date)).map(m => `<li class="bw-row meas-row">
      <span><b>${fmtDate(m.date + 'T12:00:00')}</b><small>${MEASURES.filter(([k]) => m.v && m.v[k] != null).map(([k, l]) => `${l} ${fmtNum(m.v[k])}`).join(' | ')} cm</small></span>
      <button class="icon-btn danger" data-action="meas-del" data-id="${esc(m.id)}" aria-label="Löschen">✕</button></li>`).join('') + '</ul>';
  return h;
}
views.measures = { title: 'Körpermaße', tab: 'nutrition', back: 'nutrition', render: renderMeasures, after: () => drawChart() };
Object.assign(actions, {
  'meas-open': () => { measForm = null; Object.assign(chartState, { sel: null, end: null }); go('measures'); },
  'meas-pick': el => { Object.assign(chartState, { meas: el.dataset.k, sel: null, end: null }); render(); },
  'meas-save': () => {
    const last = lastMeasures(), v = {}, odd = [];
    for (const [k, l] of MEASURES) {
      const t = measForm.v[k];
      if (t == null || !String(t).trim()) continue;
      const n = parseNum(t);
      if (n == null || n < 10 || n > 250) { alert(`${l}: Bitte einen Wert zwischen 10 und 250 cm eintragen.`); return; }
      if (last[k] && Math.abs(n - last[k].v) / last[k].v > 0.1) odd.push(`${l} ${fmtNum(n)} cm (zuletzt ${fmtNum(last[k].v)})`);
      v[k] = n;
    }
    if (!Object.keys(v).length) { alert('Bitte mindestens ein Maß eintragen.'); return; }
    if (odd.length && !askOk(`Stimmt das?\n\n${odd.join('\n')}\n\nOK = so speichern, Abbrechen = zurück`)) return;
    const date = measForm.date || todayISO();
    const same = data.measures.find(m => m.date === date);
    if (same) Object.assign(same.v, v); else data.measures.push({ id: uid(), date, v });
    saveData();
    measForm = null;
    toast('Körpermaße gespeichert ✔');
    render();
  },
  'meas-del': el => {
    if (!askOk('Diesen Eintrag löschen?')) return;
    data.measures = data.measures.filter(m => m.id !== el.dataset.id);
    saveData(); render();
  },
});
fields['meas-in'] = el => { measForm.v[el.dataset.k] = el.value; };
fields['meas-date'] = el => { measForm.date = el.value; };

/* ---------- Verlauf mit vier Bereichen (v203, User-Wunsch 2026-11-11) ---------- */
// Früher eigener Reiter „Diagramme“. Jetzt oben im Verlauf: Kalender (views.history) | Übungen | Statistik | Erfolge
// (views.charts mit chartState.mode 'ex' / 'ton'|'steps'|'cardio' / 'awards'). Eine Übung öffnet views.exercise:
// Diagramm oben, alle Sätze darunter. Der zuletzt offene Bereich steht in profile.histTab.
const HIST_SECS = [['cal', 'Kalender'], ['ex', 'Übungen'], ['stats', 'Statistik'], ['awards', 'Erfolge']];
const histSecOf = mode => mode === 'ex' ? 'ex' : mode === 'awards' ? 'awards' : 'stats';
const histSegHtml = active => `<div class="seg hist-seg">${HIST_SECS.map(([k, l]) =>
  `<button class="${active === k ? 'on' : ''}" data-action="hist-sec" data-k="${k}">${l}</button>`).join('')}</div>`;
// Statistik: Tonnage nur Experte, Schritte ab Standard, Cardio immer
const statTabs = () => [['bw', 'Gewicht'], feat('chart-detail') && ['ton', 'Tonnage'], feat('steps') && ['steps', 'Schritte'],
  typeof renderCardioStats === 'function' && ['cardio', 'Cardio'], typeof renderYogaStats === 'function' && ['yoga', 'Yoga']].filter(Boolean);
function goHist(sec) {
  chartState.withDeload = !!(data.profile && data.profile.chartDeload);  // v297
  const s = HIST_SECS.some(([k]) => k === sec) ? sec : 'cal';
  data.profile = data.profile || {};
  if (data.profile.histTab !== s) { data.profile.histTab = s; saveData(); }
  Object.assign(chartState, { sel: null, end: null });
  if (s === 'cal') { go('history'); return; }
  if (s === 'stats') { if (!statTabs().some(([m]) => m === chartState.mode)) chartState.mode = (statTabs()[0] || ['cardio'])[0]; }
  else chartState.mode = s;
  go('charts');
}
let histExQ = '';  // Suchtext im Bereich „Übungen“
// Bereich „Übungen“: alle trainierten Übungen, zuletzt trainierte zuerst; Suche filtert ohne Neuzeichnen
function histExListHtml() {
  const map = new Map();
  for (const s of sessionsNewestFirst()) {
    for (const e of s.entries) {
      const k = nameKey(e.name);
      if (!map.has(k)) map.set(k, { name: e.name, count: 0, last: s.date });
      map.get(k).count++;
    }
  }
  const list = [...map.values()];
  if (!list.length) return '<p class="hint">Sobald du Trainings gespeichert hast, findest du hier jede Übung mit Diagramm und allen Sätzen.</p>';
  const q = norm(histExQ.trim());
  // v490: mit Suche die passendsten zuerst, sonst zuletzt trainierte zuerst (o)
  list.forEach((x, o) => { x.o = o; x.v = q ? exSearchScore(histExQ, x.name) : 0; });
  if (q) list.sort((a, b) => b.v - a.v || a.o - b.o);
  return `<input class="inp hist-ex-q" type="search" data-field="hist-ex-q" autocomplete="off" autocorrect="off" spellcheck="false"
      placeholder="Übung suchen …" value="${esc(histExQ)}">
    <p class="lbl chips-title">${list.length} Übung${list.length === 1 ? '' : 'en'} | zuletzt trainierte zuerst</p>
    <div id="hist-ex-list">${list.map(x => `<button class="btn nav" data-action="chart-pick" data-name="${esc(x.name)}" data-q="${esc(norm(x.name))}" data-o="${x.o}"
      ${q && !x.v ? 'hidden' : ''}>${esc(x.name)}<small>${x.count}× trainiert | zuletzt ${fmtDate(x.last)}</small></button>`).join('')}</div>
    <p class="hint" id="hist-ex-none" ${q && !list.some(x => x.v) ? '' : 'hidden'}>Keine Übung gefunden.</p>`;
}
// Seite einer Übung: Schalter (Experte), Zeitraum, Diagramm, Kennzahlen – gezeichnet von drawChart (views.exercise.after)
// Schalter „Deload einbeziehen“ (Übungen und Tonnage, gemeinsam; gemerkt in profile.chartDeload)
function chartDeloadHtml() {
  const on = chartState.withDeload = !!(data.profile && data.profile.chartDeload);
  return `<div class="variants chart-opts"><button class="vchip ${on ? 'on' : ''}" data-action="chart-deload">Deload einbeziehen</button></div>`;
}
function exChartHtml(name) {
  const s = chartState;
  if (nameKey(s.name) !== nameKey(name)) Object.assign(s, { name, variant: '', studio: null, sel: null, end: null });
  if (!feat('chart-detail')) { s.metric = 'weight'; s.variant = ''; }
  let h = '';
  if (feat('chart-detail')) h += `<div class="seg small">
      <button class="${s.metric === 'weight' ? 'on' : ''}" data-action="chart-metric" data-metric="weight">Gewicht</button>
      <button class="${s.metric === 'max10' ? 'on' : ''}" data-action="chart-metric" data-metric="max10">Max. bei 10 Wdh.</button>
    </div>`;
  // Ausführungsvarianten nur anbieten, wenn es für diese Übung welche gibt
  const used = new Set();
  for (const ses of data.sessions) {
    for (const e of ses.entries) if (nameKey(e.name) === nameKey(name)) e.sets.forEach(x => used.add(variantOf(x)));
  }
  if ([...used].some(v => v) && feat('chart-detail')) {
    h += `<div class="seg small">${Object.entries(VARIANTS).filter(([v]) => v === '' || used.has(v)).map(([v, label]) =>
      `<button class="${s.variant === v ? 'on' : ''}" data-action="chart-variant" data-v="${v}">${label}</button>`).join('')}
    </div>`;
  }
  // v519: Maschinen und Kabelzüge je Studio (Vorauswahl: Studio des letzten Trainings mit der Übung)
  const cst = chartStudio(name);
  if (cst != null) h += `<div class="variants chart-opts studio-row">${[['', 'Alle Studios'], ...data.studios.map(x => [x.id, x.name])].map(([id, l]) =>
    `<button class="vchip ${cst === id ? 'on' : ''}" data-action="chart-studio" data-s="${id}">📍 ${esc(l)}</button>`).join('')}</div>`;
  h += chartDeloadHtml();  // v297: ab Standard (vorher nur Experte)
  return h + rangeRow() + '<div id="chart-area" class="chart-area"></div><div id="chart-extra"></div>'
    + `<p class="hint explain">Punkt antippen für Details. Zum Verschieben des Zeitraums seitlich wischen. ${s.withDeload
      ? 'Hohle Punkte = Deload-Woche.' : 'Deload-Wochen sind ausgeblendet.'}</p>`;
}

function renderCharts() {
  const s = chartState;
  if (!['ex', 'awards'].includes(s.mode) && !statTabs().some(([m]) => m === s.mode)) s.mode = (statTabs()[0] || ['cardio'])[0];
  let h = histSegHtml(histSecOf(s.mode));
  if (s.mode === 'awards') return h + renderAwards();
  if (s.mode === 'ex') return h + histExListHtml();
  // Statistik: Unterauswahl Tonnage | Schritte | Cardio (je nach Modus)
  const tabs = statTabs();
  if (tabs.length > 1) h += `<div class="seg small stat-seg">${tabs.map(([m, l]) =>
    `<button class="${s.mode === m ? 'on' : ''}" data-action="chart-mode" data-mode="${m}">${l}</button>`).join('')}</div>`;
  if (s.mode === 'cardio') return h + renderCardioStats();  // cardio.js
  if (s.mode === 'yoga') return h + renderYogaStats();  // yoga.js
  if (s.mode === 'bw') return h + bwCmpHtml();  // v261: Körpergewicht und Kalorien

  if (s.mode === 'steps') {
    h += (healthOn() ? `<p class="hint explain">❤️ Schritte aus Apple Health holst du im <b>Ernährungstagebuch</b> mit „Aus Health“,
      zusammen mit Gewicht und Kalorien.</p>` : '') + `<div class="card">
      <label class="row"><span>Schritte</span>
        <input class="inp kg" id="steps-n" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" placeholder="8500"></label>
      <label class="row"><span>Datum</span>
        <input class="inp date" id="steps-date" type="date" value="${todayISO()}" max="${todayISO()}"></label>
      <div class="row"><button class="btn primary" data-action="steps-save">Speichern</button></div>
    </div>`;
    h += rangeRow() + '<div id="chart-area" class="chart-area"></div><div id="chart-extra"></div>';
    return h + stepsList();
  }

  // Tonnage
  h += chartDeloadHtml();
  h += `<div class="seg small">
      <button class="${s.tonBy === 'session' ? 'on' : ''}" data-action="ton-by" data-by="session">pro Training</button>
      <button class="${s.tonBy === 'week' ? 'on' : ''}" data-action="ton-by" data-by="week">pro Woche</button>
    </div>`;
  h += rangeRow() + '<div id="chart-area" class="chart-area"></div><div id="chart-extra"></div>';
  return h + `<p class="hint">Tonnage = Gewicht × Wiederholungen aller Sätze. Sätze ohne Gewicht zählen nicht mit. ${s.withDeload
    ? 'Hohle Punkte = Deload-Woche.' : 'Deload-Trainings sind ausgeblendet.'}</p>`;
}

views.charts = { title: 'Verlauf', tab: 'history', render: renderCharts, after: drawChart };

Object.assign(actions, {
  'hist-sec': el => goHist(el.dataset.k),
  'chart-mode': el => { Object.assign(chartState, { mode: el.dataset.mode, sel: null, end: null }); render(); },
  'chart-pick': el => go('exercise', { name: el.dataset.name, from: 'charts', fromParams: {} }),
  'ton-by': el => { Object.assign(chartState, { tonBy: el.dataset.by, sel: null, end: null }); render(); },
  'chart-studio': el => { Object.assign(chartState, { studio: el.dataset.s, sel: null, end: null }); render(); },
  'chart-variant': el => { Object.assign(chartState, { variant: el.dataset.v, sel: null }); render(); },
  'chart-metric': el => { Object.assign(chartState, { metric: el.dataset.metric, sel: null }); render(); },
  'chart-deload': () => {
    Object.assign(chartState, { withDeload: !chartState.withDeload, sel: null });
    data.profile = { ...(data.profile || {}), chartDeload: chartState.withDeload }; saveData();
    render();
  },
  'chart-range': el => { Object.assign(chartState, { range: Number(el.dataset.days), end: null }); render(); },
  'chart-shift': el => {
    if (!chartGeo) return;
    chartState.end = chartGeo.end + Number(el.dataset.dir) * (chartGeo.x1 - chartGeo.x0) / 2;
    drawChart();
  },
  'bw-save': () => {
    const kg = parseNum(unitKgStr(document.getElementById('bw-kg').value));  // v303: bei lb Eingabe in lb
    if (kg == null || kg < 20 || kg > 400) { alert('Bitte ein gültiges Körpergewicht in kg eintragen.'); return; }
    const lastKg = currentBodyweight();
    if (lastKg != null && Math.abs(lastKg - kg) >= TYPO_KG && !askOk(`${fmtNum(kg)} kg? Zuletzt waren es ${fmtNum(lastKg)} kg.\n\nOK = so speichern, Abbrechen = zurück`)) return;
    saveBodyweight(document.getElementById('bw-date').value || todayISO(), kg);
    saveData();
    toast('Körpergewicht gespeichert ✔');
    render();
  },
  'steps-save': () => {
    const n = parseInt(document.getElementById('steps-n').value.replace(/\D/g, ''), 10);
    if (!isFinite(n) || n < 0 || n > 200000) { alert('Bitte eine gültige Schrittzahl eintragen.'); return; }
    withAwards(() => saveSteps(document.getElementById('steps-date').value || todayISO(), n));
    saveData();
    toast('Schritte gespeichert ✔');
    render();
  },
  'steps-del': el => {
    if (!askOk('Diesen Eintrag löschen?')) return;
    data.steps = data.steps.filter(s => s.date !== el.dataset.date);
    saveData(); render();
  },
  // Zwischenablage lesen; klappt das nicht (Safari fragt nicht immer), Feld zum Einsetzen zeigen
  'health-paste': async () => {
    // v501: Store-App: direkt aus Apple Health / Health Connect (store.js, ausgeschaltet)
    if (typeof nativeFeat === 'function' && nativeFeat('health')) {
      const t = await nativeHealthText();
      if (t) applyHealthText(t);
      return;
    }
    let text = '';
    try { text = await navigator.clipboard.readText(); } catch (e) { /* nicht erlaubt */ }
    if (text && text.trim()) { applyHealthText(text); return; }
    chartState.pasteBox = true;
    render();
    const box = document.getElementById('health-text');
    if (box) box.focus();
  },
  'health-apply': () => applyHealthText(document.getElementById('health-text').value),
  // v261: vom Ernährungsreiter (Körpergewicht) in den Verlauf → Statistik → Gewicht
  'bw-hist': () => { chartState.mode = 'bw'; bwcSel = null; goHist('stats'); },
  'bw-del': el => {
    if (!askOk('Diesen Eintrag löschen?')) return;
    data.bodyweight = data.bodyweight.filter(b => b.id !== el.dataset.id);
    saveData(); render();
  },
});

/* ---------- v261 (User 2026-11-14): Körpergewicht im Verlauf – Gewicht und Kalorien untereinander ----------
   Verlauf → Statistik → Gewicht. Zwei Diagramme mit gemeinsamer Zeitachse; Finger darüberziehen (oder antippen) wählt
   einen Tag, oben stehen Datum, Gewicht und Kalorien. Zeitraum über die Chips und ‹ › (Ziehen wählt hier Tage, statt zu verschieben). */
let bwcSel = null;  // gewählter Tag (JJJJ-MM-TT)
function bwcData() {
  const byDay = new Map();
  for (const b of data.bodyweight) {
    const d = b.date.slice(0, 10), x = byDay.get(d) || { s: 0, n: 0 };
    x.s += b.kg; x.n++; byDay.set(d, x);
  }
  const w = [...byDay].map(([d, x]) => ({ d, t: Date.parse(d + 'T12:00:00'), v: round1(uW(x.s / x.n)) })).sort((a, b) => a.t - b.t);  // v303: Anzeigeeinheit
  const T = todayISO();
  const dates = new Set([...data.intake.map(x => x.date), ...(data.foodLog || []).map(x => x.date)]);
  const k = typeof foodDayVals !== 'function' ? [] : [...dates].filter(d => d <= T).map(d => {
    const v = foodDayVals(d);
    return v && v.kcal > 0 ? { d, t: Date.parse(d + 'T12:00:00'), v: Math.round(v.kcal) } : null;
  }).filter(Boolean).sort((a, b) => a.t - b.t);
  return { w, k };
}
function bwCmpHtml() {
  const list = bwList();
  return `${rangeRow()}
    <div class="cc-card">
      <div class="cc-head" id="bwc-tip"></div>
      <div class="bwc-area" id="bwc-area"></div>
    </div>
    <p class="hint explain">Fahre mit dem Finger über die Diagramme: Für jeden Tag stehen oben Gewicht und Kalorien. Die Linie ist dein Gewichtstrend,
      die kleinen Punkte sind die einzelnen Wiegungen. Den Zeitraum verschiebst du mit ‹ ›.</p>
    <div id="bwc-stats"></div>
    ${list ? `<details class="card about-sec bw-entries"><summary><b>Alle Gewichts-Einträge</b><small>${data.bodyweight.length}</small></summary>${list.replace('<h2>Einträge</h2>', '')}</details>` : ''}`;
}
// Ernährungsphasen als zarte Hintergrundflächen mit Namen (v298, statt gepunkteter Linie)
function phaseBands(phases, X, x0, x1, T, H) {
  const ps = [...(phases || [])].filter(p => p.t < x1).sort((a, b) => a.t - b.t);
  let h = '';
  ps.forEach((p, i) => {
    const a = Math.max(p.t, x0), b = Math.min(ps[i + 1] ? ps[i + 1].t : x1, x1);
    if (b <= a) return;
    const xa = X(a), xb = X(b);
    h += `<rect class="c-band${i % 2 ? ' alt' : ''}" x="${f1(xa)}" y="${T}" width="${f1(xb - xa)}" height="${H}"/>`;
    if (p.t >= x0) h += `<line class="c-band-edge" x1="${f1(xa)}" x2="${f1(xa)}" y1="${T}" y2="${T + H}"/>`;
    if (xb - xa > 46) h += `<text class="c-mark" x="${f1(xa + 6)}" y="${T + 13}">${esc(p.label)}</text>`;
  });
  return h;
}
// Gewichtstrend: gleitender Schnitt über die Wiegungen (je Tag Abstand etwa 10 % Gewicht für den neuen Wert)
function bwTrend(w) {
  let e = null, tp = null;
  return w.map(p => {
    if (e == null) e = p.v;
    else e += (1 - Math.pow(0.9, Math.max(1, (p.t - tp) / DAY))) * (p.v - e);
    tp = p.t;
    return { ...p, tr: round1(e) };
  });
}
function drawBwCmp() {
  const area = document.getElementById('bwc-area');
  if (!area) return;
  const tip = document.getElementById('bwc-tip'), stats = document.getElementById('bwc-stats');
  const { w: w0, k } = bwcData();
  const w = bwTrend(w0);
  const all = [...w, ...k].sort((a, b) => a.t - b.t);
  if (!all.length) {
    area.innerHTML = '<p class="hint chart-empty">Noch kein Körpergewicht und keine Kalorien eingetragen.</p>';
    tip.innerHTML = ''; stats.innerHTML = ''; chartGeo = null; updateRangeControls(null);
    return;
  }
  const win = chartWindow(all);
  const { x0, x1 } = win;
  const spanDays = (x1 - x0) / DAY;
  const vw = w.filter(p => p.t >= x0 && p.t <= x1), vk = k.filter(p => p.t >= x0 && p.t <= x1);
  const W = area.clientWidth, L = 40, R = 12, pw = W - L - R;
  const T1 = 12, H1 = 160, T2 = T1 + H1 + 34, H2 = 96, H = T2 + H2 + 24;
  const X = t => L + (t - x0) / (x1 - x0) * pw;
  const days = [...new Map([...vw, ...vk].map(p => [p.d, p])).values()].sort((a, b) => a.t - b.t);
  const sel = days.find(p => p.d === bwcSel) || days[days.length - 1] || null;
  const isPick = !!days.find(p => p.d === bwcSel);  // ohne Auswahl keine Markierung im Diagramm
  const wSel = isPick && vw.find(p => p.d === sel.d), kSel = isPick && vk.find(p => p.d === sel.d);
  let svg = `<svg class="bwc-svg" width="${W}" height="${H}" role="img" aria-label="Körpergewicht und Kalorien im Vergleich">
    <defs><clipPath id="bwc-clip"><rect x="${L}" y="0" width="${pw}" height="${H}"/></clipPath>${gradDef('bwc-grad')}</defs>
    <text class="cc-sub" x="${L}" y="${T2 - 12}">Kalorien</text>`;
  const marks = typeof nutMarks === 'function' ? nutMarks() : null;
  // oben: Körpergewicht – Trendlinie mit Verlauf, Wiegungen als kleine Punkte, Zielgewicht, Phasen als Flächen
  if (vw.length) {
    const wv = vw.flatMap(p => [p.v, p.tr]);
    const gU = marks && marks.goal != null ? round1(uW(marks.goal)) : null;  // v303
    const goal = gU != null && gU >= Math.min(...wv) - 8 && gU <= Math.max(...wv) + 8 ? gU : null;
    const ticks = niceTicks(Math.min(...wv, ...(goal != null ? [goal] : [])), Math.max(...wv, ...(goal != null ? [goal] : [])));
    const lo = ticks[0], hi = ticks[ticks.length - 1];
    const Y = v => T1 + (1 - (v - lo) / (hi - lo)) * H1;
    for (const v of ticks) svg += `<line class="c-grid" x1="${L}" x2="${L + pw}" y1="${f1(Y(v))}" y2="${f1(Y(v))}"/>
      <text class="c-text" x="${L - 6}" y="${f1(Y(v) + 4)}" text-anchor="end">${fmtNum(v)}</text>`;
    svg += '<g clip-path="url(#bwc-clip)">';
    if (marks) svg += phaseBands(marks.phases, X, x0, x1, T1, H1);
    if (goal != null) svg += `<line class="c-goal" x1="${L}" x2="${L + pw}" y1="${f1(Y(goal))}" y2="${f1(Y(goal))}"/>
      <text class="c-mark" x="${L + pw - 4}" y="${f1(Y(goal) - 5)}" text-anchor="end">Ziel ${fmtNum(goal)} ${uName()}</text>`;
    const P = w.map(p => ({ x: X(p.t), y: Y(p.tr) }));
    if (w.length > 1) {
      const sm = smoothPath(P);
      svg += `<path class="c-area2" fill="url(#bwc-grad)" d="${sm}L${f1(P[P.length - 1].x)},${T1 + H1}L${f1(P[0].x)},${T1 + H1}Z"/><path class="c-line" d="${sm}"/>`;
    }
    for (const p of vw) svg += `<circle class="bwc-raw" cx="${f1(X(p.t))}" cy="${f1(Y(p.v))}" r="2.6"/>`;
    if (wSel) svg += `<circle class="c-dot sel" cx="${f1(X(wSel.t))}" cy="${f1(Y(wSel.tr))}" r="5.5"/>`;
    svg += '</g>';
  } else {
    svg += `<text class="bwc-empty" x="${L + pw / 2}" y="${T1 + H1 / 2}" text-anchor="middle">Keine Gewichtswerte in diesem Zeitraum</text>`;
  }
  // unten: Kalorien – Balken je Tag (ab ~4 Monaten Wochenschnitt), Tagesziel als feine Linie
  let avg = null;
  if (vk.length) {
    const week = spanDays > 120;
    let bars = vk;
    if (week) {
      const g = new Map();
      for (const p of vk) { const m = mondayISO(new Date(p.t)); const x = g.get(m) || { s: 0, n: 0, ds: [] }; x.s += p.v; x.n++; x.ds.push(p.d); g.set(m, x); }
      bars = [...g].map(([m, x]) => ({ d: m, ds: x.ds, t: Date.parse(m + 'T12:00:00') + 3 * DAY, v: Math.round(x.s / x.n) }));
    }
    avg = vk.reduce((a, p) => a + p.v, 0) / vk.length;
    const goalK = typeof foodGoal === 'function' ? (foodGoal() || {}).kcal : null;
    const mx = Math.max(...bars.map(p => p.v), goalK || 0);
    const step = niceStep(mx / 2.5), top = Math.ceil(mx / step) * step;
    const Y = v => T2 + H2 - v / top * H2;
    for (let v = step; v <= top + 1e-9; v += step) svg += `<line class="c-grid" x1="${L}" x2="${L + pw}" y1="${f1(Y(v))}" y2="${f1(Y(v))}"/>
      <text class="c-text" x="${L - 6}" y="${f1(Y(v) + 4)}" text-anchor="end">${v >= 1000 ? fmtNum(v / 1000) + 'k' : deNum(v)}</text>`;
    svg += `<line class="c-base" x1="${L}" x2="${L + pw}" y1="${T2 + H2}" y2="${T2 + H2}"/>`;
    const slot = pw / (spanDays / (week ? 7 : 1));
    const bw = Math.max(1.5, Math.min(16, slot - 2)), rx = Math.min(3, bw / 2);
    svg += '<g clip-path="url(#bwc-clip)">';
    for (const p of bars) {
      const on = kSel && (p.d === kSel.d || (p.ds && p.ds.includes(kSel.d)));
      const y = Y(p.v), hgt = T2 + H2 - y;
      svg += `<path class="bwc-bar${on ? ' on' : ''}" d="M${f1(X(p.t) - bw / 2)},${f1(T2 + H2)}V${f1(y + rx)}Q${f1(X(p.t) - bw / 2)},${f1(y)} ${f1(X(p.t) - bw / 2 + rx)},${f1(y)}H${f1(X(p.t) + bw / 2 - rx)}Q${f1(X(p.t) + bw / 2)},${f1(y)} ${f1(X(p.t) + bw / 2)},${f1(y + rx)}V${f1(T2 + H2)}Z"/>`;
      void hgt;
    }
    if (goalK) svg += `<line class="bwc-goal" x1="${L}" x2="${L + pw}" y1="${f1(Y(goalK))}" y2="${f1(Y(goalK))}"/>
      <text class="c-mark" x="${L + pw - 4}" y="${f1(Y(goalK) - 5)}" text-anchor="end">Ziel ${deNum(Math.round(goalK))}</text>`;
    // v302 (User-Wunsch): dünne Linie = Schnitt der angezeigten Balken
    const bAvg = bars.reduce((a, p) => a + p.v, 0) / bars.length;
    const nearGoal = goalK && Math.abs(Y(bAvg) - Y(goalK)) < 12;
    svg += `<line class="bwc-avg2" x1="${L}" x2="${L + pw}" y1="${f1(Y(bAvg))}" y2="${f1(Y(bAvg))}"/>
      <text class="bwc-avg2-t" x="${L + 4}" y="${f1(Y(bAvg) + (nearGoal && Y(bAvg) > Y(goalK) ? 13 : -5))}">Ø ${deNum(Math.round(bAvg))}</text>`;
    svg += '</g>';
    if (week) svg += `<text class="c-mark" x="${L + pw}" y="${T2 - 12}" text-anchor="end">Ø je Woche</text>`;
  } else {
    svg += `<text class="bwc-empty" x="${L + pw / 2}" y="${T2 + H2 / 2}" text-anchor="middle">Keine Kalorien in diesem Zeitraum</text>`;
  }
  svg += timeAxis(X, x0, x1, pw, H - 6);
  if (isPick) svg += `<line class="c-cross bwc-cross" x1="${f1(X(sel.t))}" x2="${f1(X(sel.t))}" y1="${T1}" y2="${T2 + H2}"/>`;
  area.innerHTML = svg + '</svg>';
  // ohne Auswahl: jeweils der letzte Wert mit eigenem Datum (sonst stünde beim Gewicht oft „–“)
  const picked = !!days.find(p => p.d === bwcSel);
  const wShow = picked ? wSel : vw[vw.length - 1], kShow = picked ? kSel : vk[vk.length - 1];
  const dd = p => fmtDate(p.d + 'T12:00:00');
  tip.innerHTML = sel ? `<div class="cc-vals">
      <div class="cc-val"><small><i class="cc-key w"></i>Gewicht</small><b>${wShow ? fmtNum(wShow.v) + ' ' + uName() : '–'}</b>${wShow ? `<em>Trend ${fmtNum(wShow.tr)}</em>` : ''}${!picked && wShow ? `<span class="cc-when">${dd(wShow)}</span>` : ''}</div>
      <div class="cc-val"><small><i class="cc-key k"></i>Kalorien</small><b>${kShow ? deNum(kShow.v) + ' kcal' : '–'}</b>${!picked && kShow ? `<span class="cc-when">${dd(kShow)}</span>` : ''}</div>
    </div>${picked ? `<div class="cc-date">${dd(sel)}</div>` : '<div class="cc-date">Letzte Werte. Zum Vergleichen eines Tages darüberfahren.</div>'}` : '';
  chartGeo = { X, pw, x0, x1, vis: [], end: chartState.end, bwc: days };
  stats.innerHTML = (vw.length ? chartStats(vw.map(p => ({ ...p, unit: uName() })), uName()) : '')
    + (avg != null ? `<p class="hint bwc-kavg">Kalorien im Zeitraum: im Schnitt <b>${deNum(Math.round(avg))} kcal</b> an ${vk.length} Tag${vk.length === 1 ? '' : 'en'} mit Einträgen.</p>` : '');
  updateRangeControls(win);
}
// Finger über die Diagramme ziehen (oder antippen): nächstgelegenen Tag mit Werten wählen
let bwcDrag = false;
function bwcPick(clientX) {
  const svg = document.querySelector('.bwc-svg');
  if (!svg || !chartGeo || !chartGeo.bwc || !chartGeo.bwc.length) return;
  const rect = svg.getBoundingClientRect(), z = rect.width / (svg.width.baseVal.value || rect.width) || 1;
  const x = (clientX - rect.left) / z;
  let best = null, dist = Infinity;
  for (const p of chartGeo.bwc) { const d = Math.abs(chartGeo.X(p.t) - x); if (d < dist) { dist = d; best = p; } }
  if (best && best.d !== bwcSel) { bwcSel = best.d; queueDraw(); }
}
document.addEventListener('pointerdown', e => {
  if (!e.target.closest || !e.target.closest('.bwc-svg')) return;
  // Das SVG wird beim Ziehen neu gezeichnet: den Finger am bleibenden Rahmen festhalten, sonst gehen die weiteren Bewegungen verloren
  const a = e.target.closest('.bwc-area');
  try { if (a && e.pointerId != null) a.setPointerCapture(e.pointerId); } catch (err) { /* nur bei echter Berührung möglich */ }
  bwcDrag = true; bwcPick(e.clientX);
});
document.addEventListener('pointermove', e => {
  if (bwcDrag || (e.pointerType === 'mouse' && e.target.closest && e.target.closest('.bwc-svg'))) bwcPick(e.clientX);
});
document.addEventListener('pointerup', () => { bwcDrag = false; });
document.addEventListener('pointercancel', () => { bwcDrag = false; });

fields['hist-ex-q'] = el => {
  histExQ = el.value;
  const q = norm(el.value.trim());
  let n = 0;
  const items = [...document.querySelectorAll('#hist-ex-list [data-q]')].map(b => {
    const v = q ? exSearchScore(el.value, b.dataset.name) : 0, on = !q || v > 0;
    b.hidden = !on; if (on) n++;
    return { el: b, v, o: +b.dataset.o };
  });
  srchReorder(items);  // v490: passendste zuerst
  const none = document.getElementById('hist-ex-none');
  if (none) none.hidden = n > 0;
};

/* Antippen = Punkt auswählen, seitlich ziehen = Zeitraum verschieben */

let chartDrag = null;
let drawQueued = false;

function queueDraw() {
  if (drawQueued) return;
  drawQueued = true;
  requestAnimationFrame(() => { drawQueued = false; drawChart(); });
}

// v407 (User 2026-11-29): Finger auflegen und seitlich fahren zeigt laufend den nächsten Wert (wie beim Gewicht),
// der Punkt bleibt danach ausgewählt; den Zeitraum verschiebst du mit ‹ und ›. Kurz antippen auf den gewählten Punkt = abwählen.
document.addEventListener('pointerdown', e => {
  if (!chartGeo || !e.target.closest || !e.target.closest('#chart-area .chart-svg')) return;
  const a = document.getElementById('chart-area');  // bleibt beim Neuzeichnen bestehen: Finger daran festhalten
  try { if (a && e.pointerId != null) a.setPointerCapture(e.pointerId); } catch (err) { /* nur bei echter Berührung möglich */ }
  chartDrag = { x: e.clientX, moved: false, prev: chartState.sel };
  selectNearest(e.clientX, true);
});

document.addEventListener('pointermove', e => {
  if (chartDrag) {
    if (!chartDrag.moved && Math.abs(e.clientX - chartDrag.x) < 4) return;
    chartDrag.moved = true;
    selectNearest(e.clientX, true);
  } else if (e.pointerType === 'mouse' && chartGeo && e.target.closest && e.target.closest('#chart-area .chart-svg')) selectNearest(e.clientX, true);
});

document.addEventListener('pointerup', () => {
  if (!chartDrag) return;
  if (!chartDrag.moved && chartDrag.prev != null && chartDrag.prev === chartState.sel) { chartState.sel = null; queueDraw(); }
  chartDrag = null;
});

document.addEventListener('pointercancel', () => { chartDrag = null; });

// Nächstgelegenen Punkt zur angetippten Stelle wählen (erneut antippen = abwählen)
function selectNearest(clientX, keep = false) {
  const svg = document.querySelector('#chart-area .chart-svg') || document.querySelector('.chart-svg');
  if (!svg || !chartGeo.vis.length) return;
  // Textgröße (v207, CSS zoom): Bildschirm-Pixel auf Diagramm-Pixel umrechnen
  const rect = svg.getBoundingClientRect(), z = rect.width / (svg.width.baseVal.value || rect.width) || 1;
  const x = (clientX - rect.left) / z;
  let best = null, dist = Infinity;
  for (const p of chartGeo.vis) {
    const d = Math.abs(chartGeo.X(p.t) - x);
    if (d < dist) { dist = d; best = p; }
  }
  if (!best) return;
  if (keep) { if (chartState.sel !== best.t) { chartState.sel = best.t; queueDraw(); } return; }
  chartState.sel = chartState.sel === best.t ? null : best.t;
  drawChart();
}

/* v407: Werte abfahren bei den einfachen Diagrammen (Cardio, Tempo, Yoga, Ernährung, Wasser).
   SVG mit data-scrub="<id der Anzeige>" (optional data-scrub-hook), Punkte .scrub-pt mit data-i, data-x (viewBox) und data-tip (HTML),
   Elemente mit data-si="<i>" werden hervorgehoben (sel) bzw. abgeblendet (dim). Ohne Neuzeichnen, die Auswahl bleibt stehen. */
const scrubHooks = {};
// unsichtbare Trefferfläche je Wert (breiter als die Säule bzw. der Punkt)
const scrubHit = (x, y, w, h, i, cx, tip) => `<rect class="scrub-pt" x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" width="${Math.max(1, +w).toFixed(1)}" height="${(+h).toFixed(1)}" data-i="${i}" data-x="${(+cx).toFixed(1)}" data-tip="${esc(tip)}"/>`;
const scrubOutHtml = id => `<p class="scrub-out" id="${id}"><small>Mit dem Finger über das Diagramm fahren, um die Werte zu sehen.</small></p>`;
let scrubSvg = null;
function scrubPick(svg, clientX) {
  const pts = [...svg.querySelectorAll('.scrub-pt')], m = svg.getScreenCTM && svg.getScreenCTM();
  if (!pts.length || !m) return;
  const x = (clientX - m.e) / m.a;
  let best = null, d = Infinity;
  for (const p of pts) { const dd = Math.abs(+p.dataset.x - x); if (dd < d) { d = dd; best = p; } }
  if (!best || svg.dataset.sel === best.dataset.i) return;
  const i = best.dataset.i;
  svg.dataset.sel = i;
  svg.querySelectorAll('[data-si]').forEach(el => { el.classList.toggle('sel', el.dataset.si === i); el.classList.toggle('dim', el.dataset.si !== i); });
  const ln = svg.querySelector('.scrub-line');
  if (ln) { ln.setAttribute('x1', best.dataset.x); ln.setAttribute('x2', best.dataset.x); ln.removeAttribute('visibility'); }
  const out = svg.dataset.scrub && document.getElementById(svg.dataset.scrub);
  if (out) out.innerHTML = best.dataset.tip || '';
  const hook = scrubHooks[svg.dataset.scrubHook];
  if (hook) hook(+i, svg);
}
document.addEventListener('pointerdown', e => {
  const svg = e.target.closest && e.target.closest('svg[data-scrub]');
  if (!svg) return;
  try { if (e.pointerId != null) svg.setPointerCapture(e.pointerId); } catch (err) { /* nur bei echter Berührung möglich */ }
  scrubSvg = svg; scrubPick(svg, e.clientX);
});
document.addEventListener('pointermove', e => {
  if (scrubSvg) { scrubPick(scrubSvg, e.clientX); return; }
  const svg = e.pointerType === 'mouse' && e.target.closest && e.target.closest('svg[data-scrub]');
  if (svg) scrubPick(svg, e.clientX);
});
document.addEventListener('pointerup', () => { scrubSvg = null; });
document.addEventListener('pointercancel', () => { scrubSvg = null; });

window.addEventListener('resize', () => { if (['charts', 'nutrition', 'exercise', 'measures'].includes(current.view)) queueDraw(); });

/* ---------- Zyklus-Rückblick (v189, User-Wunsch 2026-11-09) ---------- */
// Sobald die Deload-Woche ansteht (letzte Aufbauwoche geschafft, noch kein Deload-Training), zeigt die Startseite eine Karte
// mit den Highlights des Zyklus; die Ansicht cyclereview { cs, from } zeigt alles. Frühere Zyklen: im Verlauf ganz unten.
// Kraft = geschätztes „Max. bei 10 Wdh.“ wie in der App (Gewicht, Wdh. UND Tank, auf frisch umgerechnet) – sonst täuschte der
// kleiner werdende Tank im Zyklus eine Steigerung vor. Erstes gegen letztes Training der Übung im Zyklus (gleiche Ausführung).
const CAR_TONS = 1.4;  // ein Auto ≈ 1,4 t (für „so viel wie … Autos“)

// Zyklen mit Aufbau-Trainings, älteste zuerst
const reviewCycles = () => [...new Set(data.sessions.filter(s => s.cycleStart && !s.deload).map(s => s.cycleStart))].sort();
const reviewCycleNo = cs => cs === data.cycle.start ? (data.cycle.no || reviewCycles().indexOf(cs) + 1) : reviewCycles().indexOf(cs) + 1;

function reviewSetFresh(x, fat) {
  if (!x || !(x.weight > 0) || !(x.reps > 0)) return null;
  return x.weight / repFactor(x.reps + (x.rir != null ? x.rir : 0)) / (1 - (fat || 0));
}

function cycleReview(cs) {
  const ses = data.sessions.filter(s => s.cycleStart === cs && !s.deload).sort((a, b) => (a.date < b.date ? -1 : 1));
  if (!ses.length) return null;
  const r = { cs, no: reviewCycleNo(cs), trainings: ses.length, weeks: 0, sets: 0, reps: 0, kg: 0, minutes: 0, pbs: 0,
    pbEx: new Map(), weekSets: {}, gains: [],
    // v499 (User 2026-12-13): ausführlicher – je Woche, je Muskelgruppe, alle Übungen, stärkstes Training, Zeitraum
    wk: {}, groupSets: {}, best: null, from: String(ses[0].date).slice(0, 10), to: String(ses[ses.length - 1].date).slice(0, 10) };
  const first = new Map(), last = new Map(), cnt = new Map();
  const grp = name => groupOf((typeof planExercise === 'function' && planExercise(name)) || { name });
  for (const s of ses) {
    r.weeks = Math.max(r.weeks, s.week || 0);
    if (s.duration) r.minutes += s.duration;
    const w = r.wk[s.week || 1] = r.wk[s.week || 1] || { tr: 0, sets: 0, min: 0, minN: 0 };
    w.tr++; if (s.duration) { w.min += s.duration; w.minN++; }
    let sPbs = 0, sKg = 0;
    s.entries.forEach((e, ei) => {
      const done = e.sets.filter(x => x.reps > 0 && !x.outlier);
      r.sets += done.length; w.sets += done.length;
      r.weekSets[s.week] = (r.weekSets[s.week] || 0) + done.length;
      const g = grp(e.name);
      if (g && done.length) r.groupSets[g] = (r.groupSets[g] || 0) + done.length;
      for (const x of done) { r.reps += x.reps; if (x.weight > 0) { r.kg += x.weight * x.reps; sKg += x.weight * x.reps; } }
      // Bestleistung je Übung und Training höchstens einmal (sonst zählt jeder Satz mit Stern einzeln)
      if (pbFlags(e.sets, pbBest(e.name, s.date, s.id), e.target && e.target.band).some(Boolean)) {
        r.pbs++; sPbs++; r.pbEx.set(e.name, (r.pbEx.get(e.name) || 0) + 1);
      }
      const fat = sessionFat(s, ei);
      const exact = done.filter(x => !x.open);  // „locker“ ist nach oben offen – nur wenn es nichts anderes gibt
      const cand = (exact.length ? exact : done).map(x => ({ x, v: reviewSetFresh(x, fat) })).filter(o => o.v != null);
      if (!cand.length) return;
      const top = cand.reduce((a, b) => (b.v > a.v ? b : a));
      const k = nameKey(e.name) + '|' + variantOf(done[0]), v = top.v;
      if (!first.has(k)) first.set(k, { name: e.name, v, date: s.date, x: top.x, g });
      last.set(k, { name: e.name, v, date: s.date, x: top.x, g });
      cnt.set(k, (cnt.get(k) || 0) + 1);
    });
    if (sPbs && (!r.best || sPbs > r.best.pbs || (sPbs === r.best.pbs && sKg > r.best.kg))) r.best = { s, pbs: sPbs, kg: sKg };
  }
  for (const [k, f] of first) {
    const l = last.get(k);
    if (l && l.date > f.date) r.gains.push({ name: f.name, pct: (l.v / f.v - 1) * 100, f, l, n: cnt.get(k), g: f.g });
  }
  // Kraft je Muskelgruppe: Durchschnitt der Übungen dieser Gruppe
  r.groupGain = {};
  for (const x of r.gains) if (x.g) (r.groupGain[x.g] = r.groupGain[x.g] || []).push(x.pct);
  r.gains.sort((a, b) => b.pct - a.pct);
  r.avgGain = r.gains.length ? r.gains.reduce((a, g) => a + g.pct, 0) / r.gains.length : null;
  const wk = Object.keys(r.weekSets).map(Number).sort((a, b) => a - b);
  r.setsFirst = wk.length > 1 ? r.weekSets[wk[0]] : null;
  r.setsLast = wk.length > 1 ? r.weekSets[wk[wk.length - 1]] : null;
  // Vergleich mit dem Zyklus davor: bewegte kg pro Woche
  const all = reviewCycles(), prev = all[all.indexOf(cs) - 1];
  if (prev) {
    const ps = data.sessions.filter(s => s.cycleStart === prev && !s.deload);
    const pw = Math.max(1, ...ps.map(s => s.week || 1));
    const pkg = ps.reduce((a, s) => a + s.entries.reduce((b, e) => b + e.sets.reduce((c, x) => c + (x.weight > 0 && x.reps > 0 ? x.weight * x.reps : 0), 0), 0), 0);
    if (pkg > 0 && r.kg > 0) r.vsPrev = (r.kg / Math.max(1, r.weeks)) / (pkg / pw) * 100 - 100;
    r.prev = prev;
  }
  return r;
}

/* v499 (User 2026-12-13): ausführlicherer Rückblick. Zusätzliche Abschnitte: Woche für Woche, Muskelgruppen, alle Übungen
   (eingeklappt, mit bestem Satz am Anfang und am Ende), Vergleich mit dem Zyklus davor als Tabelle, Körper und Ernährung
   im Zeitraum des Zyklus, Zwicken im Training, Cardio/Yoga/Mobility und das Gefühl am Ende („Wie hat sich der Zyklus angefühlt?“).
   Abschnitte ohne Daten entfallen. */
const reviewInRange = (list, r) => (list || []).filter(x => x && x.date && String(x.date).slice(0, 10) >= r.cs && String(x.date).slice(0, 10) <= r.to);
const reviewKg = v => `${fmtNum(Math.round(v * 2) / 2)} kg`;
const reviewSetTxt = x => x.weight > 0 ? `${fmtNum(x.weight)} kg × ${x.reps}` : `${x.reps} Wdh.`;
function reviewFeel(cs) {
  for (const p of data.plans || []) {
    const f = (p.feelLog || []).find(e => e.cs === cs);
    if (f) return f.m === 'hard' ? 'zu schwer' : f.m === 'easy' ? 'zu leicht' : 'passt so';
  }
  return null;
}
function reviewMoreHtml(r) {
  const simple = !feat('tr-rir-input');
  let h = '';
  // Woche für Woche
  const wks = Object.keys(r.wk).map(Number).sort((a, b) => a - b);
  if (wks.length) {
    h += `<div class="card"><h2>📅 Woche für Woche</h2><table class="review-tab"><thead><tr><th>Woche</th><th>Trainings</th><th>Sätze</th><th>Ø Dauer</th></tr></thead><tbody>
      ${wks.map(w => { const x = r.wk[w]; return `<tr><td>${esc(weekLabel(w))}</td><td>${x.tr}</td><td>${x.sets}</td><td>${x.minN ? Math.round(x.min / x.minN) + ' min' : '–'}</td></tr>`; }).join('')}
      </tbody></table>
      ${r.setsFirst && r.setsLast && r.setsLast > r.setsFirst ? `<p class="hint">Von der ersten bis zur letzten Woche sind deine Sätze von ${r.setsFirst} auf ${r.setsLast} gestiegen. Dein Trainingsreiz ist gewachsen.</p>` : ''}</div>`;
  }
  // Muskelgruppen
  const gs = Object.entries(r.groupSets).filter(([g]) => MUSCLES[g]).sort((a, b) => b[1] - a[1]);
  if (gs.length > 1) {
    const avg = g => { const l = r.groupGain[g]; return l && l.length ? l.reduce((a, b) => a + b, 0) / l.length : null; };
    h += `<div class="card"><h2>💪 Muskelgruppen</h2><table class="review-tab"><thead><tr><th>Muskelgruppe</th><th>Sätze</th><th>Kraft</th></tr></thead><tbody>
      ${gs.map(([g, n]) => { const a = avg(g); return `<tr><td>${esc(MUSCLES[g])}</td><td>${n}</td><td class="${a != null && a >= 1 ? 'up' : ''}">${a != null ? reviewPct(a) : '–'}</td></tr>`; }).join('')}
      </tbody></table><p class="hint">Sätze im ganzen Zyklus. Kraft: Durchschnitt der Übungen dieser Muskelgruppe vom ersten bis zum letzten Training.</p></div>`;
  }
  // Alle Übungen
  if (r.gains.length) {
    const all = r.gains.slice().sort((a, b) => b.pct - a.pct);
    h += `<details class="card review-all"><summary><b>📋 Alle Übungen (${all.length})</b></summary>
      <ul class="review-list">${all.map(x => `<li><span>${esc(x.name)}<small><span>${reviewSetTxt(x.f.x)} → ${reviewSetTxt(x.l.x)}</span>${x.f.x.weight > 0
        ? `<span>${simple ? 'Kraft' : 'Max. bei 10 Wdh.'}: ${reviewKg(x.f.v)} → ${reviewKg(x.l.v)}</span>` : ''}</small></span><b class="${x.pct >= 1 ? 'up' : x.pct <= -1 ? 'down' : ''}">${reviewPct(x.pct)}</b></li>`).join('')}</ul>
      <p class="hint">Bester Satz im ersten und im letzten Training der Übung in diesem Zyklus${simple ? '' : ', umgerechnet auf frisch mit dem Tank'}.</p></details>`;
  }
  // Vergleich mit dem Zyklus davor
  const p = r.prev ? cycleReview(r.prev) : null;
  if (p && p.trainings >= 2) {
    const row = (lbl, a, b) => `<tr><td>${lbl}</td><td>${a}</td><td>${b}</td></tr>`;
    const perW = (v, x) => fmtNum(round1(v / Math.max(1, x.weeks)));
    h += `<div class="card"><h2>🔍 Im Vergleich zum Zyklus davor</h2><table class="review-tab"><thead><tr><th></th><th>Zyklus ${p.no}</th><th>Zyklus ${r.no}</th></tr></thead><tbody>
      ${row('Trainings', p.trainings, r.trainings)}
      ${row('Sätze pro Woche', perW(p.sets, p), perW(r.sets, r))}
      ${row('Bestleistungen', p.pbs, r.pbs)}
      ${row('Kraft im Schnitt', p.avgGain != null ? reviewPct(p.avgGain) : '–', r.avgGain != null ? reviewPct(r.avgGain) : '–')}
      ${p.kg > 0 && r.kg > 0 ? row('Bewegt pro Woche', `${fmtNum(round1(p.kg / 1000 / Math.max(1, p.weeks)))} t`, `${fmtNum(round1(r.kg / 1000 / Math.max(1, r.weeks)))} t`) : ''}
      </tbody></table></div>`;
  }
  // Körper und Ernährung im Zeitraum des Zyklus
  const body = [];
  const bw = reviewInRange(data.bodyweight, r).filter(x => x.kg > 0).sort((a, b) => a.date.localeCompare(b.date));
  if (bw.length >= 2 && bw[bw.length - 1].date > bw[0].date) {
    const d = bw[bw.length - 1].kg - bw[0].kg;
    body.push(`<li><span>Körpergewicht</span><b>${fmtNum(bw[0].kg)} → ${fmtNum(bw[bw.length - 1].kg)} kg (${d >= 0 ? '+' : '−'}${fmtNum(round1(Math.abs(d)))} kg)</b></li>`);
  }
  if (typeof foodTotals === 'function') {
    const days = [...new Set(reviewInRange(data.foodLog, r).map(e => String(e.date).slice(0, 10)))];
    if (days.length >= 3) {
      const t = days.map(d => foodTotals(data.foodLog.filter(e => String(e.date).slice(0, 10) === d)));
      const av = k => Math.round(t.reduce((a, x) => a + x[k], 0) / t.length);
      body.push(`<li><span>Ernährung eingetragen</span><b>${days.length} Tage</b></li>`,
        `<li><span>Ø Kalorien pro Tag</span><b>${deNum(av('kcal'))} kcal</b></li>`, `<li><span>Ø Eiweiß pro Tag</span><b>${av('p')} g</b></li>`);
    }
  }
  if (body.length) h += `<div class="card"><h2>⚖️ Körper und Ernährung</h2><ul class="review-list">${body.join('')}</ul>
    <p class="hint"><span>Zeitraum vom Beginn des Zyklus bis zum letzten Training:</span> <span>${fmtDate(r.cs + 'T12:00:00')}</span> <span>bis</span> <span>${fmtDate(r.to + 'T12:00:00')}</span></p></div>`;
  // Zwicken im Training
  const pains = reviewInRange(data.painLog, r);
  if (pains.length) {
    const by = new Map();
    for (const z of pains) { const k = typeof areaName === 'function' ? areaName(z.area) : z.area; const o = by.get(k) || { n: 0, max: 0 }; o.n++; o.max = Math.max(o.max, z.pain || 0); by.set(k, o); }
    h += `<div class="card"><h2>🩹 Zwicken im Training</h2><ul class="review-list">${[...by].sort((a, b) => b[1].n - a[1].n).map(([k, o]) =>
      `<li><span>${esc(k)}</span><b>${o.n}× | stärkster Wert ${o.max}</b></li>`).join('')}</ul>
      <p class="hint">Hält etwas an, sprich es am besten mit deinem Arzt oder Physiotherapeuten durch.</p></div>`;
  } else if ((data.painLog || []).length) {
    h += `<div class="card"><h2>🩹 Zwicken im Training</h2><p class="hint">In diesem Zyklus hast du kein Zwicken eingetragen.</p></div>`;
  }
  // Neben dem Krafttraining
  const side = [];
  const sum = l => l.reduce((a, x) => a + (x.min || 0), 0);
  const ca = reviewInRange(data.cardio, r), yo = reviewInRange(data.yoga, r), mo = reviewInRange(data.mobility, r);
  if (ca.length) side.push(`<li><span>🏃 Cardio</span><b>${ca.length}× | ${sum(ca)} min</b></li>`);
  if (yo.length) side.push(`<li><span>🧘 Yoga</span><b>${yo.length}× | ${sum(yo)} min</b></li>`);
  if (mo.length) side.push(`<li><span>🤸 Mobility</span><b>${mo.length}× | ${sum(mo)} min</b></li>`);
  if (side.length) h += `<div class="card"><h2>➕ Neben dem Krafttraining</h2><ul class="review-list">${side.join('')}</ul></div>`;
  return h;
}

const reviewPct = p => `${p >= 0 ? '+' : '−'}${fmtNum(round1(Math.abs(p)))} %`;
const reviewTons = kg => fmtNum(round1(kg / 1000));

// Kurzfassung (Startseiten-Karte)
function reviewTeaser(r) {
  return [`${r.trainings} Training${r.trainings === 1 ? '' : 's'}`,
    r.pbs ? `${r.pbs} Bestleistung${r.pbs === 1 ? '' : 'en'}` : null,
    r.avgGain != null && r.avgGain >= 0.5 ? `Ø ${reviewPct(r.avgGain)} stärker` : null,
    r.kg >= 1000 ? `${reviewTons(r.kg)} t bewegt` : null].filter(Boolean).join(' | ');
}

// v474 (User 2026-12-04): Rückblick öffnet sich von selbst, sobald das letzte reguläre Training des Zyklus gespeichert ist
// (danach Deload-Woche bzw. bei „Pause statt Deload“ die Pause). Rückgabe: Zyklus-Kennung oder null
function reviewDueAfter(s) {
  if (!s || !s.cycleStart || s.deload || s.light || !hasActivePlan() || ownPlan()) return null;
  if (typeof nutSync === 'function') nutSync();  // z. B. Minicut vorbei -> Deload
  const ci = cycleInfo();
  const end = (ci.deload && ci.cycleStart === s.cycleStart) || (restDeload() && ci.cycleStart !== s.cycleStart && !!restBreak(true));
  if (!end) return null;
  const r = cycleReview(s.cycleStart);
  return r && r.trainings >= 2 ? s.cycleStart : null;
}
// Zyklus, dessen Rückblick die Startseite gerade anbieten kann: Deload steht an bzw. Pause statt Deload läuft
function reviewDueCycle() {
  const ci = cycleInfo();
  if (ci.deload) return data.sessions.some(s => s.cycleStart === ci.cycleStart && s.deload && !s.light) ? null : ci.cycleStart;
  if (restDeload() && restBreak(true)) { const last = sessionsNewestFirst().find(s => findDay(s.dayId)); return last ? last.cycleStart : null; }
  return null;
}
// Startseite: Deload steht an (bzw. Pause statt Deload läuft), noch kein Deload-Training in diesem Zyklus, nicht ausgeblendet
function reviewStartCard() {
  if (!hasActivePlan() || ownPlan()) return '';
  const cs = reviewDueCycle();
  if (!cs || data.reviewHidden === cs) return '';
  const r = cycleReview(cs);
  if (!r || r.trainings < 2) return '';
  return `<div class="card review-card"><p class="review-kicker">🏁 Zyklus ${r.no} geschafft</p>
      <p class="review-teaser">${reviewTeaser(r)}</p>
      <button class="btn primary" data-action="review-open" data-cs="${esc(cs)}">Rückblick ansehen</button>
      <button class="btn link" data-action="review-hide" data-cs="${esc(cs)}">Ausblenden</button></div>`;
}

function renderCycleReview({ cs, after, won }) {
  const r = cycleReview(cs);
  if (!r) return '<p class="hint">Für diesen Zyklus gibt es keine Trainings.</p>';
  const simple = !feat('tr-rir-input');
  const tile = (icon, big, small) => `<div class="review-tile"><span class="review-icon" aria-hidden="true">${icon}</span><b>${big}</b><small>${small}</small></div>`;
  const hours = r.minutes >= 60 ? `${fmtNum(round1(r.minutes / 60))} Std.` : `${r.minutes} min`;
  const cars = Math.round(r.kg / 1000 / CAR_TONS);
  let h = `<div class="card review-head"><p class="review-kicker">🏁 Zyklus ${r.no}${after ? ' geschafft' : ''}</p>
      <h2>Stark gemacht</h2>
      <p class="hint">${r.weeks} Woche${r.weeks === 1 ? '' : 'n'} Aufbau, ${r.trainings} Trainings${r.minutes ? ` und ${hours} Training` : ''}.
        Das hast du in diesem Zyklus geschafft:</p>
      ${reviewFeel(cs) ? `<p class="hint review-feel">Dein Gefühl am Ende des Zyklus: <span>${reviewFeel(cs)}</span></p>` : ''}</div>
    <div class="review-tiles">
      ${tile('⭐', r.pbs, r.pbs === 1 ? 'Bestleistung' : 'Bestleistungen')}
      ${r.avgGain != null ? tile('📈', reviewPct(r.avgGain), 'stärker im Schnitt') : ''}
      ${r.kg >= 100 ? tile('🏗️', `${reviewTons(r.kg)} t`, cars >= 1 ? `bewegt, so viel wie ${cars} Auto${cars === 1 ? '' : 's'}` : 'bewegt') : ''}
      ${tile('🔁', deNum(r.sets), `Sätze | ${deNum(r.reps)} Wdh.`)}
    </div>`;
  const top = r.gains.filter(g => g.pct >= 1).slice(0, 5);
  const cut = data.nutrition && ['diet', 'minicut'].includes(data.nutrition.phase);
  h += `<div class="card"><h2>📈 Deine größten Fortschritte</h2>${top.length
    ? `<ul class="review-list">${top.map(g => `<li><span>${esc(g.name)}</span><b class="up">${reviewPct(g.pct)}</b></li>`).join('')}</ul>
       <p class="hint">${simple ? 'Geschätzte Kraft vom ersten bis zum letzten Training der Übung im Zyklus.'
         : 'Geschätztes „Max. bei 10 Wdh.“ (frisch, mit Tank) vom ersten bis zum letzten Training der Übung im Zyklus.'}</p>`
    : `<p class="hint">Deine Kraft ist in diesem Zyklus stabil geblieben${cut ? '. Im Kaloriendefizit ist genau das ein Erfolg' : ''}.</p>`}</div>`;
  if (r.pbEx.size) {
    const pb = [...r.pbEx].sort((a, b) => b[1] - a[1]).slice(0, 5);
    h += `<div class="card"><h2>⭐ Bestleistungen</h2><ul class="review-list">${pb.map(([n, c]) =>
      `<li><span>${esc(n)}</span><b>${c}× ★</b></li>`).join('')}</ul>
      <p class="hint">Wie oft du bei der Übung eine neue Bestleistung geschafft hast, je Training einmal gezählt.</p>
      ${r.best ? `<p class="review-best"><span>🏆 Stärkstes Training:</span> <span>${esc(r.best.s.dayName || '')}</span><small><span>${fmtDate(String(r.best.s.date).slice(0, 10) + 'T12:00:00')}</span> | <span>${r.best.pbs === 1 ? '1 Bestleistung' : r.best.pbs + ' Bestleistungen'}</span></small></p>` : ''}</div>`;
  }
  h += reviewMoreHtml(r);  // v499: Woche für Woche, Muskelgruppen, alle Übungen, Vergleich, Körper, Zwicken, Cardio
  if (typeof photoReviewCard === 'function') h += photoReviewCard();  // nur wenn Fotos „eingerichtet“ sind (v213)
  const ci = hasActivePlan() ? cycleInfo() : null;
  if (ci && ci.deload && ci.cycleStart === cs && !data.sessions.some(s => s.cycleStart === cs && s.deload && !s.light)) {
    h += `<div class="card deload-note"><p><b>😮‍💨 Jetzt kommt die Deload-Woche.</b> Halbe Sätze und etwas leichter. Dein Körper
      verarbeitet jetzt den Trainingsreiz, danach geht es stärker in den nächsten Zyklus. Beim ersten Deload-Training fragt dich die
      App kurz, wie sich der Zyklus angefühlt hat.</p></div>
      ${after ? '' : '<button class="btn primary" data-action="tab" data-tab="start">Zum Training</button>'}`;
  } else if (after && restDeload()) {
    h += `<div class="card deload-note"><p><b>😮‍💨 Jetzt kommt deine Pause.</b> ${RB_MIN} bis ${RB_MAX} Tage ganz ohne Training. Dein Körper
      verarbeitet jetzt den Trainingsreiz, danach geht es stärker in den nächsten Zyklus.</p></div>`;
  }
  // v474: direkt nach dem letzten regulären Training geöffnet – weiter zum heutigen Training (Rekorde, Erfolge)
  if (after) h += `<button class="btn primary" data-action="review-session" data-id="${esc(after)}">Dein heutiges Training ansehen</button>
      <button class="btn outline" data-action="tab" data-tab="start">Zur Startseite</button>`;
  return h;
}

// Verlauf: frühere Rückblicke (der laufende Zyklus erst, wenn seine Aufbauwochen geschafft sind)
function reviewHistoryHtml() {
  const ci = hasActivePlan() ? cycleInfo() : null;
  const list = reviewCycles().filter(cs => !(ci && cs === ci.cycleStart && !ci.deload))
    .filter(cs => data.sessions.filter(s => s.cycleStart === cs && !s.deload).length >= 2).reverse();
  if (!list.length) return '';
  return `<details class="card review-hist"><summary><b>🏁 Zyklus-Rückblicke</b></summary>${list.map(cs => {
    const ses = data.sessions.filter(s => s.cycleStart === cs && !s.deload).map(s => s.date).sort();
    return `<button class="btn nav" data-action="review-open" data-cs="${esc(cs)}" data-from="history">Zyklus ${reviewCycleNo(cs)}<small>${fmtDate(ses[0])} – ${fmtDate(ses[ses.length - 1])}</small></button>`;
  }).join('')}</details>`;
}

views.cyclereview = { title: 'Zyklus-Rückblick', tab: p => p.from === 'history' ? 'history' : 'start', back: p => [p.from || 'start', {}],
  render: renderCycleReview };

Object.assign(actions, {
  'review-open': el => go('cyclereview', { cs: el.dataset.cs, from: el.dataset.from || 'start' }),
  'review-hide': el => { data.reviewHidden = el.dataset.cs; saveData(); render(); },
  'review-session': el => go('session', { id: el.dataset.id, fresh: (current.params && current.params.won) || [] }),  // v474
});
