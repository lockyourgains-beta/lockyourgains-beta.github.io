/* LockYourGains | © 2026 Alexander Hundt | Alle Rechte vorbehalten – siehe LICENSE */
'use strict';

/* ---------- Plan-Assistent: neuen Plan aus Trainingstagen, Schwerpunkten, Volumen und RIR erstellen ---------- */

// Ablauf (eine Entscheidung pro Bildschirm): level (Erfahrung) → sessions (Trainings pro Woche) → split (passende Vorlage oder eigene
// Aufteilung) → freq (Abwechslung oder Wiederholung, nur bei Vorlagen mit Paaren) → days (Trainingstage) → basics
// (Name, Zykluslänge) → start → prog (Progression) → prio → low → volume → rir → auto → (manual: Übungen je
// Muskelgruppe) → preview. Bei „Eigene Aufteilung“: sessions → split → days → freq → basics …
// Der fertige Plan kommt als zusätzlicher Plan in data.plans und wird aktiv.

const KIND_ORDER = { compound: 0, normal: 1, assist: 2 };
const KIND_SHORT = { compound: 'Grundübung', normal: 'normale Übung', assist: 'Assistenzübung' };
const PLAN_GROUPS = Object.keys(MUSCLES).filter(g => g !== 'ausdauer' && g !== 'ganzkoerper');
const MAX_FOCUS = 2;       // höchstens 2 Muskelgruppen priorisieren bzw. „low“
const FOCUS_SETS = 2;      // ± Sätze pro Woche

// Muskelgruppen für die Vorlagen
const G_UPPER = ['brust', 'lat', 'trapez', 'schulter_seite', 'schulter_hinten', 'bizeps', 'trizeps'];
const G_LOWER = ['quadrizeps', 'beinbeuger', 'waden', 'bauch', 'adduktoren', 'abduktoren'];
const G_FULL = ['brust', 'lat', 'schulter_seite', 'bizeps', 'trizeps', 'quadrizeps', 'beinbeuger', 'bauch'];
const G_PUSH = ['brust', 'schulter_vorne', 'schulter_seite', 'trizeps'];
const G_PULL = ['lat', 'trapez', 'schulter_hinten', 'bizeps'];
const G_FB_PUSH = ['brust', 'schulter_vorne', 'schulter_seite', 'trizeps', 'quadrizeps', 'waden'];
const G_FB_PULL = ['lat', 'trapez', 'schulter_hinten', 'bizeps', 'beinbeuger', 'bauch'];
const G_CHEST_BACK = ['brust', 'lat', 'trapez'];
const G_SHOULDER_ARMS = ['schulter_vorne', 'schulter_seite', 'schulter_hinten', 'bizeps', 'trizeps'];
// Torso/Limbs: Rumpf (Brust, Rücken, Schultern, Bauch) bzw. Gliedmaßen (Beine und Arme)
const G_TORSO = ['brust', 'lat', 'trapez', 'schulter_seite', 'schulter_hinten', 'bauch'];
const G_LIMBS = ['quadrizeps', 'beinbeuger', 'waden', 'adduktoren', 'abduktoren', 'bizeps', 'trizeps'];
const TL_NOTE = 'Torso = Brust, Rücken, Schultern, Bauch | Limbs = Beine und Arme';

// Feste Vorlagen: [Name, Intensität, Muskelgruppen] je Trainingstag. Angezeigt werden die mit passender Tageszahl.
// pairs: die zweite Hälfte der Tage wiederholt die erste als B- bzw. leichte Variante – dann kann man stattdessen
// nur die erste Hälfte nehmen und jeden Tag 2× pro Woche trainieren (gleich viele Trainings, weniger Tage).
// note: Hinweis unter der Vorlage, z. B. wenn eine Hälfte eines 2er-Splits öfter drankommt.
// 2er-Splits mit 3, 5 oder 6 Tagen: die beiden Hälften wechseln sich ab (A/C niedrige Wdh., B hohe Wdh.).
// Diskopumper: nur Oberkörper, Brust und Arme betont
const DISKO_WEEKLY = {
  brust: [12, 12, 14, 16], bizeps: [6, 8, 8, 10], trizeps: [6, 8, 8, 10], schulter_seite: [6, 8, 8, 10],
  lat: [10, 10, 12, 12], schulter_vorne: [4, 4, 6, 6], schulter_hinten: [4, 6, 6, 8], trapez: [4, 4, 6, 6], bauch: [4, 4, 6, 6],
};
const DISKO_DAYS = {
  2: [['Brust/Schultern/Trizeps', 'heavy', ['brust', 'schulter_vorne', 'schulter_seite', 'trizeps']],
    ['Rücken/Bizeps/Bauch', 'heavy', ['lat', 'trapez', 'schulter_hinten', 'bizeps', 'bauch']]],
  3: [['Brust/Trizeps', 'heavy', ['brust', 'schulter_vorne', 'trizeps']],
    ['Rücken/Bizeps', 'heavy', ['lat', 'trapez', 'schulter_hinten', 'bizeps']],
    ['Schultern/Arme/Bauch', 'heavy', ['schulter_seite', 'schulter_hinten', 'bizeps', 'trizeps', 'bauch']]],
  4: [['Brust', 'heavy', ['brust', 'schulter_vorne', 'bauch']], ['Rücken', 'heavy', ['lat', 'trapez', 'schulter_hinten']],
    ['Schultern', 'heavy', ['schulter_vorne', 'schulter_seite', 'schulter_hinten', 'bauch']], ['Arme', 'heavy', ['bizeps', 'trizeps', 'unterarme']]],
};
// Booty-Plan: Po und Beine betont, im Oberkörper Rücken und hintere Schulter
const BOOTY_WEEKLY = {
  gesaess: [10, 12, 14, 16], beinbeuger: [6, 8, 8, 10], quadrizeps: [6, 8, 8, 10], abduktoren: [4, 6, 6, 8], adduktoren: [2, 2, 4, 4],
  lat: [8, 8, 10, 10], schulter_hinten: [6, 6, 8, 8], schulter_seite: [4, 4, 6, 6], brust: [2, 2, 4, 4],
  bizeps: [2, 2, 4, 4], trizeps: [2, 2, 4, 4], bauch: [4, 4, 6, 6],
};
const G_BOOTY_UPPER = ['lat', 'schulter_hinten', 'schulter_seite', 'brust', 'bizeps', 'trizeps'];
const BOOTY_DAYS = {
  2: [['Po & Beine', 'heavy', ['gesaess', 'beinbeuger', 'quadrizeps', 'abduktoren', 'adduktoren']],
    ['Oberkörper & Po', 'heavy', ['gesaess', ...G_BOOTY_UPPER, 'bauch']]],
  3: [['Po & Beinbeuger', 'heavy', ['gesaess', 'beinbeuger', 'abduktoren', 'bauch']],
    ['Oberkörper (Rücken & hintere Schulter)', 'heavy', G_BOOTY_UPPER],
    ['Po & Beine', 'heavy', ['gesaess', 'quadrizeps', 'adduktoren', 'abduktoren']]],
  4: [['Po & Beinbeuger', 'heavy', ['gesaess', 'beinbeuger', 'abduktoren']],
    ['Oberkörper (Rücken & hintere Schulter)', 'heavy', G_BOOTY_UPPER],
    ['Po & Beine', 'heavy', ['gesaess', 'quadrizeps', 'adduktoren', 'bauch']],
    ['Po & Rücken', 'light', ['gesaess', 'abduktoren', 'lat', 'schulter_hinten']]],
};

const UL = n =>['A', 'A', 'B', 'B', 'C', 'C'].slice(0, n).map((v, i) =>
  [`${i % 2 ? 'Unterkörper' : 'Oberkörper'} ${v}`, v === 'B' ? 'light' : 'heavy', i % 2 ? G_LOWER : G_UPPER]);
const FBPP = n => ['A', 'A', 'B', 'B', 'C', 'C'].slice(0, n).map((v, i) =>
  [`Ganzkörper ${i % 2 ? 'Pull' : 'Push'} ${v}`, v === 'B' ? 'light' : 'heavy', i % 2 ? G_FB_PULL : G_FB_PUSH]);
const SPLITS = [
  // 1 Training pro Woche
  { id: 'fb1', tag: 'Ganzkörper', label: 'Ganzkörper', days: [['Ganzkörper', 'heavy', G_FULL]] },
  // 2
  { id: 'fb2', tag: 'Ganzkörper', label: 'Ganzkörper A/B', pairs: true, days: [['Ganzkörper A', 'heavy', G_FULL], ['Ganzkörper B', 'light', G_FULL]] },
  { id: 'fbpp', tag: '2er-Split', label: 'Ganzkörper Push/Pull', days: [['Ganzkörper Push', 'heavy', G_FB_PUSH], ['Ganzkörper Pull', 'heavy', G_FB_PULL]] },
  { id: 'ob2', tag: '2er-Split', label: 'Oberkörper/Beine', days: [['Oberkörper', 'heavy', G_UPPER], ['Beine', 'heavy', G_LOWER]] },
  // 3
  { id: 'fb3', tag: 'Ganzkörper', label: 'Ganzkörper A/B/C', days: [['Ganzkörper A', 'heavy', G_FULL], ['Ganzkörper B', 'light', G_FULL], ['Ganzkörper C', 'heavy', G_FULL]] },
  { id: 'fbpp3', tag: '2er-Split', label: 'Ganzkörper Push/Pull', note: 'Push 2×, Pull 1× pro Woche',
    days: [['Ganzkörper Push A', 'heavy', G_FB_PUSH], ['Ganzkörper Pull', 'heavy', G_FB_PULL], ['Ganzkörper Push B', 'light', G_FB_PUSH]] },
  { id: 'ul3', tag: '2er-Split', label: 'Ober-/Unterkörper', note: 'Oberkörper 2×, Unterkörper 1× pro Woche',
    days: [['Oberkörper A', 'heavy', G_UPPER], ['Unterkörper', 'heavy', G_LOWER], ['Oberkörper B', 'light', G_UPPER]] },
  // 2er-Split plus ein Ganzkörper-Tag (User-Wunsch 2026-11-09): fast alle Muskeln 2× pro Woche, Ganzkörper im hohen Wdh.-Bereich.
  // fit: Wochenvolumen gleichmäßig gesenkt, damit der volle Ganzkörper-Tag in die Zeit passt (siehe fitVolume)
  { id: 'fbppfb3', tag: '2er-Split', label: 'Ganzkörper Push/Pull + Ganzkörper', fit: true, note: 'Push, Pull und 1× Ganzkörper. Fast alle Muskeln 2× pro Woche, dafür pro Training etwas weniger Sätze',
    days: [['Ganzkörper Push', 'heavy', G_FB_PUSH], ['Ganzkörper Pull', 'heavy', G_FB_PULL], ['Ganzkörper', 'light', G_FULL]] },
  { id: 'ulfb3', tag: '2er-Split', label: 'Ober-/Unterkörper + Ganzkörper', fit: true, note: 'Oberkörper, Unterkörper und 1× Ganzkörper. Fast alle Muskeln 2× pro Woche, dafür pro Training etwas weniger Sätze',
    days: [['Oberkörper', 'heavy', G_UPPER], ['Unterkörper', 'heavy', G_LOWER], ['Ganzkörper', 'light', G_FULL]] },
  { id: 'arnold', tag: '3er-Split', label: 'Arnold-Split', days: [['Brust/Rücken', 'heavy', G_CHEST_BACK], ['Schultern/Arme', 'heavy', G_SHOULDER_ARMS], ['Beine', 'heavy', G_LOWER]] },
  // 4
  { id: 'ul', tag: '2er-Split', label: 'Ober-/Unterkörper', pairs: true, days: [['Oberkörper (niedrige Wdh.)', 'heavy', G_UPPER], ['Unterkörper (niedrige Wdh.)', 'heavy', G_LOWER],
    ['Oberkörper (hohe Wdh.)', 'light', G_UPPER], ['Unterkörper (hohe Wdh.)', 'light', G_LOWER]] },
  { id: 'fbpp4', tag: '2er-Split', label: 'Ganzkörper Push/Pull', pairs: true, days: FBPP(4) },
  { id: 'tl', tag: '2er-Split', label: 'Torso/Limbs', note: TL_NOTE, pairs: true, days: [['Torso (niedrige Wdh.)', 'heavy', G_TORSO], ['Limbs (niedrige Wdh.)', 'heavy', G_LIMBS],
    ['Torso (hohe Wdh.)', 'light', G_TORSO], ['Limbs (hohe Wdh.)', 'light', G_LIMBS]] },
  { id: 'ppl4c', tag: '3er-Split', label: 'Push/Pull/Beine', note: 'Klassischer Push/Pull/Beine-Split plus Oberkörper-Tag. Push und Pull 2×, Beine 1× pro Woche',
    days: [['Push', 'heavy', G_PUSH], ['Pull', 'heavy', G_PULL], ['Beine', 'heavy', G_LOWER], ['Oberkörper', 'light', G_UPPER]] },
  // 5
  { id: 'pplul', tag: '3er + 2er-Split', label: 'Push/Pull/Beine + Ober-/Unterkörper', days: [['Push', 'heavy', G_PUSH], ['Pull', 'heavy', G_PULL], ['Beine', 'heavy', G_LOWER],
    ['Oberkörper', 'light', G_UPPER], ['Unterkörper', 'light', G_LOWER]] },
  { id: 'ppltl', tag: '3er + 2er-Split', label: 'Push/Pull/Beine + Torso/Limbs', note: TL_NOTE, days: [['Push', 'heavy', G_PUSH], ['Pull', 'heavy', G_PULL], ['Beine', 'heavy', G_LOWER],
    ['Torso', 'light', G_TORSO], ['Limbs', 'light', G_LIMBS]] },
  { id: 'ppl5', tag: '3er-Split', label: 'Push/Pull/Beine', note: 'Push und Pull 2×, Beine 1× pro Woche',
    days: [['Push A', 'heavy', G_PUSH], ['Pull A', 'heavy', G_PULL], ['Beine', 'heavy', G_LOWER], ['Push B', 'light', G_PUSH], ['Pull B', 'light', G_PULL]] },
  { id: 'ul5', tag: '2er-Split', label: 'Ober-/Unterkörper', note: 'Oberkörper 3×, Unterkörper 2× pro Woche', days: UL(5) },
  { id: 'fbpp5', tag: '2er-Split', label: 'Ganzkörper Push/Pull', note: 'Push 3×, Pull 2× pro Woche', days: FBPP(5) },
  // Im Wechsel (rotate = Trainings pro Woche, weniger Tage): die Tage laufen über die Wochen weiter, z. B. O·U·O | U·O·U
  { id: 'ulx3', tag: '2er-Split', label: 'Ober-/Unterkörper im Wechsel', rotate: 3,
    note: 'Ober- und Unterkörper wechseln sich ab: Woche 1 O | U | O, Woche 2 U | O | U …',
    days: [['Oberkörper', 'heavy', G_UPPER], ['Unterkörper', 'heavy', G_LOWER]] },
  { id: 'fbppx3', tag: '2er-Split', label: 'Ganzkörper Push/Pull im Wechsel', rotate: 3,
    note: 'Push und Pull wechseln sich ab: Woche 1 Push | Pull | Push, Woche 2 Pull | Push | Pull …',
    days: [['Ganzkörper Push', 'heavy', G_FB_PUSH], ['Ganzkörper Pull', 'heavy', G_FB_PULL]] },
  { id: 'pplx5', tag: '3er-Split', label: 'Push/Pull/Beine im Wechsel', rotate: 5,
    note: 'Push, Pull und Beine laufen der Reihe nach durch: Woche 1 Push | Pull | Beine | Push | Pull, Woche 2 Beine | Push | Pull | Beine | Push …',
    days: [['Push', 'heavy', G_PUSH], ['Pull', 'heavy', G_PULL], ['Beine', 'heavy', G_LOWER]] },
  // 6
  { id: 'ppl2', tag: '3er-Split', label: 'Push/Pull/Beine ×2', pairs: true, days: [['Push A', 'heavy', G_PUSH], ['Pull A', 'heavy', G_PULL], ['Beine A', 'heavy', G_LOWER],
    ['Push B', 'light', G_PUSH], ['Pull B', 'light', G_PULL], ['Beine B', 'light', G_LOWER]] },
  { id: 'arnold2', tag: '3er-Split', label: 'Arnold-Split ×2', pairs: true, days: [['Brust/Rücken A', 'heavy', G_CHEST_BACK], ['Schultern/Arme A', 'heavy', G_SHOULDER_ARMS], ['Beine A', 'heavy', G_LOWER],
    ['Brust/Rücken B', 'light', G_CHEST_BACK], ['Schultern/Arme B', 'light', G_SHOULDER_ARMS], ['Beine B', 'light', G_LOWER]] },
  { id: 'ul6', tag: '2er-Split', label: 'Ober-/Unterkörper ×3', days: UL(6) },
  { id: 'fbpp6', tag: '2er-Split', label: 'Ganzkörper Push/Pull ×3', days: FBPP(6) },
  // Klassiker mit eigenen Wochenzielen (weekly ersetzt WEEKLY_TARGET für diese Muskelgruppen)
  // prio: vorab gewählter Schwerpunkt (wird beim Kürzen auf 25 Sätze pro Training geschont, im Assistenten änderbar)
  ...[2, 3, 4].map(n => ({ id: 'disko' + n, tag: 'Klassiker', label: 'Diskopumper', weekly: DISKO_WEEKLY, days: DISKO_DAYS[n], prio: ['brust'],
    note: 'Nur Oberkörper, Schwerpunkt Brust, Arme und Schultern, keine Beine' })),
  ...[2, 3, 4].map(n => ({ id: 'booty' + n, tag: 'Klassiker', label: 'Booty-Plan', weekly: BOOTY_WEEKLY, days: BOOTY_DAYS[n], prio: ['gesaess'],
    note: 'Großer Fokus auf Po und Beine, im Oberkörper vor allem Rücken und hintere Schulter' })),
];

// Wochenziele (Sätze pro Woche: Intro, W2, W3, W4). Die Vorlagen teilen sie auf die Trainings der Woche auf.
const WEEKLY_TARGET = {
  brust: [10, 10, 12, 14], lat: [10, 10, 12, 12], trapez: [4, 4, 6, 6],
  schulter_vorne: [4, 4, 6, 6], schulter_seite: [4, 6, 6, 8], schulter_hinten: [4, 6, 6, 8],
  bizeps: [4, 6, 6, 8], trizeps: [4, 6, 6, 8], unterarme: [2, 2, 3, 3],
  quadrizeps: [10, 10, 12, 14], beinbeuger: [6, 8, 8, 10], gesaess: [4, 4, 6, 6],
  adduktoren: [2, 2, 4, 4], abduktoren: [2, 2, 4, 4], waden: [4, 4, 6, 6], bauch: [4, 4, 6, 6],
  ruecken_unten: [2, 2, 3, 3],
};
const SESSION_CAP = 25;  // höchstens so viele Sätze pro Training – in jeder Woche des Zyklus (bei 90 min)
// Höchstdauer eines Trainings (Schritt „Trainingsdauer“): capSessions rechnet in Minuten wie estDuration – ein Satz einer
// großen Muskelgruppe (meist Grund- oder normale Übung, lange Pause) ≈ SET_MIN_BIG, einer Assistenzgruppe ≈ SET_MIN_ASSIST.
// v371 (User 2026-11-24): Zeitrahmen statt fester Höchstdauer, in beiden Pfaden gleich. wiz.timeMax = Obergrenze (0 = länger als
// 90 Minuten, ohne Zeitgrenze), die Untergrenze gehört fest dazu (wizTimeMin). Zu lange Tage kürzt capSessions, zu kurze füllt
// fillSessions auf (im Zeit-Pfad wizTimeFloor). TIME_SETS = ungefähre Sätze, nur für die Anzeige.
const TIME_RANGES = [[30, 45], [45, 60], [60, 90]];
const TIME_SETS = { 45: [6, 12], 60: [10, 17], 90: [13, 25] };
const TIME_FLOOR = 30, TIME_TOL_LAST = 5, TIME_EXTRA = 15;  // TIME_EXTRA (v372): Hinweis „zusätzlich etwa … Minuten“ für Aufwärmen & Co.  // feste Untergrenze jedes Trainings; Spielraum über der Obergrenze in der letzten Trainingswoche
const wizTimeMin = () =>((wiz && TIME_RANGES.find(r => r[1] === wiz.timeMax)) || [0])[0];
const SET_MIN_BIG = 4.5, SET_MIN_ASSIST = 3;
// Mit Supersätzen (v210, Schritt „Trainingsdauer“): grob die Hälfte der Sätze läuft im Wechsel mit kürzerer Pause
// (Satz 1 min + 2 min bzw. bei zwei Isolationsübungen 1,5 min) – genau rechnet danach estDuration mit den echten Paaren
const SET_MIN_BIG_SS = 3.75, SET_MIN_ASSIST_SS = 2.75;
const wizSetMin = g => ASSIST_GROUPS.includes(g) ? (wiz && wiz.ss ? SET_MIN_ASSIST_SS : SET_MIN_ASSIST) : (wiz && wiz.ss ? SET_MIN_BIG_SS : SET_MIN_BIG);

// Volumen-Variante (direkt nach der Aufteilung gefragt): vol = Faktor auf die Sätze, rir = Verschiebung des Tank-Ziels
// (vom User festgelegt: mehr Volumen = Tank wie bisher, weniger Volumen = etwa 1 Wdh. weniger im Tank, nie unter 0)
const VOL_STYLES = {
  high: { vol: 1.2, rir: 0.5, label: 'Mehr Volumen, mehr im Tank' },  // v231: ±0,5 im Tank (normale Übungen höchstens 2)
  mid: { vol: 1, rir: 0, label: 'Ausgewogen' },
  low: { vol: 0.8, rir: -0.5, label: 'Weniger Volumen, näher am Muskelversagen' },
  hard: { vol: 1.2, rir: -0.5, label: 'Mehr Volumen und näher am Muskelversagen' },  // v247 (User 2026-11-14): für Hartgesottene
};
const wizStyle = () => VOL_STYLES[wiz.style] || VOL_STYLES.mid;
// Obergrenze Sätze pro Training: bei „Mehr Volumen“ im selben Verhältnis höher (25 → 30), sonst würde sie das Mehr wieder kappen
// Minuten pro Training (die längste Woche). v371: der gewählte Zeitrahmen gilt auch bei „Mehr Volumen“ (vorher 20 % länger).
// 0 = „Länger als 90 Minuten“: trotzdem höchstens TIME_NO_LIMIT Minuten (sonst z. B. Ganzkörper 1×/Woche fast 5 Stunden)
const TIME_NO_LIMIT = 120;
const sessionCap = () => wiz.timeMax || TIME_NO_LIMIT * Math.max(1, wizStyle().vol);
// Tank-Ziel normaler Übungen (Intro…W4) für Erfahrung und Variante
const wizRirBase = (style, course = wiz.course || 'strong') => [1, 2, 3, 4].map(wk =>
  Math.max((style.rir || 0) < 0 ? RIR_LOW_FLOOR : 0, rirNormalBase(course, wk, style.rir) + rirLevelBonus(wiz.level)));  // v230–v232: Tank-Regel wie rirAutoRange
// Schutz-Hinweis unter der RIR-Eingabetabelle live nachführen (v232, siehe rirLowNote)
function wizRirLowUpdate() {
  const el = $view.querySelector('[data-rirlow]');
  if (!el) return;
  const t = rirLowNote(wizGroups().map(g => wiz.rir[g]));
  el.textContent = t;
  el.hidden = !t;
}

// Erfahrungsstufe: empfohlene Trainingstage pro Woche, Startvolumen (Anteil der Wochenziele), Tank-Ziel
// (+ = weiter weg vom Muskelversagen) und – für Neulinge – nur einfache Aufteilungen
const LEVELS = {
  neuling: { label: 'Neuling', icon: '🌱', desc: 'Keine oder kaum Trainingserfahrung (unter 6 Monaten)',
    days: [2, 3], vol: 0.7, rir: 1, tags: ['Ganzkörper', '2er-Split', 'Klassiker'] },
  einsteiger: { label: 'Einsteiger', icon: '🌿', desc: '6–12 Monate Trainingserfahrung', days: [3, 4], vol: 0.9, rir: 0.5 },
  fortgeschritten: { label: 'Fortgeschritten', icon: '💪', desc: '1–5 Jahre Trainingserfahrung', days: [4, 5], vol: 1, rir: 0 },
  hase: { label: 'Alter Hase', icon: '🦉', desc: 'Mehr als 5 Jahre Trainingserfahrung', days: [4, 6], vol: 1, rir: -0.5 },
};
const wizLevel = () => LEVELS[wiz.level] || LEVELS.fortgeschritten;

// Standard-Auswahl je Muskelgruppe (komplexe Übungen zuerst)
const DEFAULT_PICKS = {
  brust: ['Bankdrücken Flachbank (Langhantel)', 'Bankdrücken Schrägmaschine', 'Butterfly Maschine', 'Bankdrücken Schrägbank (Kurzhantel)', 'Kabelzug Crossover'],
  lat: ['Rudern Langhantel vorgebeugt', 'Latziehen breit', 'Rudern Kabelzug eng (V-Griff)', 'Klimmzüge', 'Überzüge Kabelzug (Straight-Arm Pulldown)'],
  trapez: ['Rudern Maschine breit', 'Shrugs Kurzhantel'],
  schulter_vorne: ['Schulterdrücken Langhantel stehend (Military Press)', 'Schulterdrücken Maschine', 'Frontheben Kurzhantel'],
  schulter_seite: ['Seitheben Kabelzug', 'Seitheben Kurzhantel', 'Seitheben Maschine'],
  schulter_hinten: ['Reverse Butterfly Maschine', 'Face Pulls', 'Reverse Butterfly Kabelzug'],
  bizeps: ['Bizepscurls SZ-Stange', 'Hammercurls Kurzhantel', 'Bizepscurls Kabelzug'],
  trizeps: ['Trizepsdrücken Kabelzug (Seil)', 'Stirndrücken SZ-Stange (French Press)', 'Trizepsdrücken über Kopf Kabelzug'],
  unterarme: ['Handgelenkcurls (Unterarme)', 'Reverse Curls'],
  quadrizeps: ['Kniebeugen (Langhantel)', 'Beinpresse 45°', 'Beinstrecker', 'Hackenschmidt-Kniebeugen (Hack Squat)'],
  beinbeuger: ['Kreuzheben rumänisch (Langhantel)', 'Beinbeuger sitzend', 'Beinbeuger liegend'],
  gesaess: ['Hip Thrust Langhantel', 'Gesäßmaschine (Glute Kickback)'],
  adduktoren: ['Adduktoren Maschine'],
  abduktoren: ['Abduktoren Maschine'],
  waden: ['Wadenheben stehend', 'Wadenheben sitzend'],
  bauch: ['Crunches Kabelzug (kniend)', 'Beinheben hängend'],
  ruecken_unten: ['Hyperextensions (Rückenstrecker)', 'Rückenstrecker Maschine'],
};
// … bei „Nur Maschinentraining“ (Gruppen ohne Maschinen-Übung, z. B. Unterarme, nehmen die normale Auswahl)
const MACHINE_PICKS = {
  brust: ['Brustpresse Maschine', 'Bankdrücken Schrägmaschine', 'Butterfly Maschine', 'Kabelzug Crossover'],
  lat: ['Latziehen breit', 'Rudern Maschine', 'Rudern Kabelzug eng (V-Griff)', 'Überzüge Maschine (Pullover)'],
  trapez: ['Rudern Maschine breit', 'Shrugs Maschine'],
  schulter_vorne: ['Schulterdrücken Maschine', 'Schulterdrücken Multipresse', 'Frontheben Kabelzug'],
  schulter_seite: ['Seitheben Maschine', 'Seitheben Kabelzug'],
  schulter_hinten: ['Reverse Butterfly Maschine', 'Face Pulls', 'Reverse Butterfly Kabelzug'],
  bizeps: ['Bizepscurls Maschine', 'Bizepscurls Kabelzug', 'Scottcurls Maschine'],
  trizeps: ['Trizepsdrücken Kabelzug (Seil)', 'Trizepsmaschine', 'Trizepsdrücken über Kopf Kabelzug'],
  quadrizeps: ['Beinpresse 45°', 'Hackenschmidt-Kniebeugen (Hack Squat)', 'Beinstrecker', 'Kniebeugen Multipresse'],
  beinbeuger: ['Beinbeuger sitzend', 'Beinbeuger liegend'],
  gesaess: ['Hip Thrust Maschine', 'Gesäßmaschine (Glute Kickback)'],
  adduktoren: ['Adduktoren Maschine'],
  abduktoren: ['Abduktoren Maschine'],
  waden: ['Wadenheben sitzend', 'Wadenheben an der Beinpresse'],
  bauch: ['Crunches Maschine', 'Crunches Kabelzug (kniend)'],
  ruecken_unten: ['Rückenstrecker Maschine'],
};
// … zu Hause: in dieser Reihenfolge, soweit die Ausrüstung reicht (Gewichte vor Band vor Eigengewicht)
const HOME_PICKS = {
  brust: ['Bankdrücken Flachbank (Kurzhantel)', 'Floor Press Kurzhantel', 'Liegestütze', 'Fliegende Flachbank (Kurzhantel)',
    'Fliegende am Boden (Kurzhantel)', 'Brustpresse Band', 'Liegestütze auf Knien', 'Fliegende Band (Türanker)'],
  lat: ['Rudern Kurzhantel einarmig', 'Latziehen Band (Türanker)', 'Klimmzüge', 'Rudern Kettlebell einarmig', 'Rudern Band sitzend',
    'Rudern umgekehrt (Tisch oder Stange)', 'Klimmzüge mit Band (unterstützt)', 'Überzüge Band (Türanker)', 'Überzüge / Pullover (Kurzhantel)'],
  trapez: ['Shrugs Kurzhantel', 'Rudern Band breit'],
  schulter_vorne: ['Schulterdrücken Kurzhantel sitzend', 'Schulterdrücken Kettlebell', 'Schulterdrücken Band', 'Pike-Liegestütze', 'Arnold Press'],
  schulter_seite: ['Seitheben Kurzhantel', 'Seitheben Band', 'Seitheben Kurzhantel sitzend'],
  schulter_hinten: ['Vorgebeugtes Seitheben (Kurzhantel)', 'Face Pulls Band (Türanker)', 'Band Pull-Aparts', 'Y-T-W-Raises (Bauchlage)'],
  bizeps: ['Bizepscurls Kurzhantel', 'Hammercurls Kurzhantel', 'Bizepscurls Kettlebell', 'Bizepscurls Band', 'Klimmzüge Untergriff (Chin-ups)', 'Rudern umgekehrt Untergriff (Tisch oder Stange)'],
  trizeps: ['Trizepsdrücken über Kopf Kurzhantel', 'Trizepsdrücken Band (Türanker)', 'Trizepsdrücken über Kopf Band', 'Bankdips',
    'Stirndrücken Kurzhantel', 'Diamant-Liegestütze'],
  unterarme: ['Handgelenkcurls (Unterarme)', "Farmer's Walk"],
  quadrizeps: ['Goblet Squats', 'Bulgarian Split Squats', 'Ausfallschritte Kurzhantel', 'Kniebeugen Eigengewicht',
    'Bulgarian Split Squats ohne Gewicht', 'Ausfallschritte Eigengewicht', 'Einbeinige Kniebeugen zum Stuhl', 'Einbeinige Kniebeugen (Pistol Squats)'],
  beinbeuger: ['Kreuzheben rumänisch (Kurzhantel)', 'Kreuzheben rumänisch (Kettlebell)', 'Beincurls am Boden (Handtuch)',
    'Kreuzheben rumänisch einbeinig (Kurzhantel)', 'Beinbeuger Band (Bauchlage)', 'Nordic Hamstring Curls'],
  gesaess: ['Hip Thrust Kurzhantel', 'Hip Thrust am Sofa', 'Glute Bridge einbeinig', 'Kickbacks Band (Gesäß)', 'Glute Bridge'],
  abduktoren: ['Monster Walk (Band)', 'Clamshells', 'Seitliches Beinheben liegend'],
  adduktoren: ['Copenhagen Plank'],
  waden: ['Wadenheben einbeinig', 'Wadenheben an der Treppe'],
  bauch: ['Crunches', 'Dead Bug', 'Beinheben liegend', 'Plank (Unterarmstütz)'],
  ruecken_unten: ['Superman (Bauchlage)', 'Good Mornings Band'],
};
// Ausweich-Übung -> Vorbild: zu Hause nur gewählt, wenn das Vorbild mit der Ausrüstung nicht geht
const HOME_ALT = {
  'Floor Press Kurzhantel': 'Bankdrücken Flachbank (Kurzhantel)', 'Fliegende am Boden (Kurzhantel)': 'Fliegende Flachbank (Kurzhantel)',
  'Liegestütze auf Knien': 'Liegestütze', 'Klimmzüge mit Band (unterstützt)': 'Klimmzüge',
  'Rudern Kettlebell einarmig': 'Rudern Kurzhantel einarmig', 'Schulterdrücken Kettlebell': 'Schulterdrücken Kurzhantel sitzend',
  'Bizepscurls Kettlebell': 'Bizepscurls Kurzhantel', 'Kreuzheben rumänisch (Kettlebell)': 'Kreuzheben rumänisch (Kurzhantel)',
  'Bulgarian Split Squats ohne Gewicht': 'Bulgarian Split Squats', 'Ausfallschritte Eigengewicht': 'Ausfallschritte Kurzhantel',
  'Hip Thrust am Sofa': 'Hip Thrust Kurzhantel',
};
const wizMachines = () => !!wiz && wiz.equip === 'machine';
const wizHome = () => !!wiz && wiz.equip === 'home';
// Nur Maschinen: Liste auf Maschinen-Übungen beschränken – gibt es für die Muskelgruppe keine, bleibt sie, wie sie ist.
// Zu Hause: nur Übungen, die mit der Ausrüstung gehen (gibt es keine, bleibt die Muskelgruppe ohne Übung)
function machineFilter(list, g) {
  if (wizHome()) return list.filter(n => homeOk(n, data.home));
  if (!wizMachines()) return list;
  const any = EXERCISE_LIST.some(([n, , gr]) => gr === g && isMachine(n));
  return any ? list.filter(isMachine) : list;
}
// Neulinge und Einsteiger: zu schwere Übungen wählt die App nicht automatisch (User-Regel 2026-11-06)
const BEGINNER_HARD = /^(dips \(|klimmzuge(?! mit band| assistiert)|beinheben hangend|knieheben hangend|nordic|einbeinige kniebeugen \(pistol|rudern langhantel|t-bar)/;
// Neulinge zu Hause: leichtere Liegestütze
const NEULING_HOME_HARD = /^liegestutze( eng| fusse|$)|^diamant/;
const defaultPicks = g => (wizHome() && HOME_PICKS[g]) || (wizMachines() && MACHINE_PICKS[g]) || DEFAULT_PICKS[g];

let wiz = null;  // Entwurf des Assistenten – erst „Plan speichern“ schreibt den Plan in data

// Bewegung einer Übung: Name ohne Gerät, Haltung und Klammerzusatz – „Hip Thrust Langhantel“ und „Hip Thrust Maschine“
// sind dieselbe Bewegung, „Bankdrücken Flachbank“ und „Bankdrücken Schrägmaschine“ nicht
const MOVE_STRIP = /\([^)]*\)|\b(langhantel|kurzhantel|kettlebell|sz-stange|kabelzug|maschine|multipresse|kniend|sitzend|stehend|liegend)\b/g;
// praktisch dieselbe Bewegung unter anderem Namen
// v470 (User 2026-12-04, Latziehen und Latziehen einarmig im selben Training): auch einseitig, Griff, Griffbreite und Winkel
// zählen nicht als andere Bewegung („Rudern breit“ bleibt eigene Bewegung für den oberen Rücken); alle Latzug- bzw. Klimmzug-Varianten
// sind je eine Bewegung
const MOVE_MOD = /\b(einarmig|einbeinig|beidarmig|untergriff|neutralgriff|enger griff|eng|mittelbreit|mit zusatzgewicht|assistiert|mit band|horizontal|vertikal|gehend|ruckwarts)\b|45°/g;
const MOVE_SAME = [[/^kreuzheben gestreckte beine$/, 'kreuzheben rumanisch'], [/^glute bridge$/, 'hip thrust'], [/^latziehen\b/, 'latziehen'], [/^klimmzuge\b/, 'klimmzuge']];
const moveKey = name => { const k = norm(name).replace(MOVE_STRIP, ' ').replace(MOVE_MOD, ' ').replace(/\s+/g, ' ').trim(); const s = MOVE_SAME.find(([re]) => re.test(k)); return s ? s[1] : k; };

const byKind = names => [...names].sort((a, b) => KIND_ORDER[kindOf({ name: a })] - KIND_ORDER[kindOf({ name: b })]);
const uniqueNames = names => names.filter((n, i) => names.findIndex(m => nameKey(m) === nameKey(n)) === i);

// Übungen dieser Muskelgruppe aus dem aktiven Plan
const existingFor = g => machineFilter(byKind(uniqueNames(data.days.flatMap(d => d.exercises)
  .filter(e => e.name.trim() && groupOf(e) === g).map(e => e.name.trim()))), g);

// Muskelgruppen, die an mindestens einem Tag trainiert werden (in fester Reihenfolge)
const wizGroups = () => PLAN_GROUPS.filter(g => wiz.days.some(d => d.groups.includes(g)));
// Teiler fürs Wochenvolumen: Trainingstage mit dieser Muskelgruppe × wiz.volDiv (= 2, wenn jeder Tag 2× pro Woche
// läuft und die Sätze pro Training dafür halbiert werden sollen)
const daysWith = g => wiz.days.filter(d => d.groups.includes(g)).length * wiz.volDiv;
// tatsächliche Trainings pro Woche mit dieser Muskelgruppe
const sessionsWith = g => wiz.days.filter(d => d.groups.includes(g)).length * wiz.perWeek;

// Schwerpunkt: +2 Sätze/Woche bei Priorität, −2 bei „low“
const focusAdj = g => wiz.prio.includes(g) ? FOCUS_SETS : wiz.low.includes(g) ? -FOCUS_SETS : 0;

// Weniger Volumen = weniger, dafür komplexere Übungen – aber mindestens so viele Übungen,
// dass keine mehr als MAX_SETS_PER_EX Sätze braucht (gemessen an der Woche mit den meisten Sätzen)
function exercisesNeeded(g) {
  if (wizTimePath()) return Math.max(1, Math.ceil(Math.max(...wiz.volume[g]) / MAX_SETS_PER_EX));  // v361: Zeit-Pfad: wenige Übungen, je bis 3 Sätze
  const v = wiz.volume[g][0];
  const base = v <= 2 ? 1 : v <= 4 ? 2 : 3;
  return Math.max(base, Math.ceil(Math.max(...wiz.volume[g]) / MAX_SETS_PER_EX));
}

// Automatische Auswahl: je Übung eine Stufe – 1. Grundübung, 2. normale, 3. Assistenzübung.
// Pro Stufe zuerst eine Übung aus dem aktiven Plan, sonst ein Standard-Vorschlag; fehlt die Art ganz,
// wird mit der nächstbesten Übung aufgefüllt.
const HOME_PROP = /sofa|stuhl|tisch|treppe|\btur|handtuch|\bband\b|bander|monster walk|pull-aparts|am boden/;
function wizCandidates(g) {
  const tooHard = x => (needsCoach() && BEGINNER_HARD.test(norm(x))) || (wizHome() && wiz.level === 'neuling' && NEULING_HOME_HARD.test(norm(x)));
  const existing = existingFor(g).filter(x => !tooHard(x));
  // Standard-Vorschläge zuerst, danach alle übrigen Übungen der Muskelgruppe aus der Liste
  let pool = machineFilter(uniqueNames([...(g === 'brust' && wizHome() && wiz.level === 'neuling' ? ['Liegestütze erhöht'] : []), ...(defaultPicks(g) || []), ...byKind(EXERCISE_LIST.filter(([, , gr]) => gr === g).map(([name]) => name))]), g);
  // zu Hause: Ausweich-Übung nur, wenn ihr Vorbild nicht geht (z. B. Floor Press nur ohne Bank)
  pool = pool.filter(x => !tooHard(x) && !(typeof SPORT_NEW !== 'undefined' && SPORT_NEW.has(nameKey(x))));  // v222: Calisthenics-/Hyrox-Übungen nur von Hand
  if (wizHome()) pool = pool.filter(x => !(HOME_ALT[x] && pool.includes(HOME_ALT[x])));
  else pool = pool.filter(x => !HOME_PROP.test(norm(x)));  // im Studio keine Behelfsübungen (Sofa, Tisch, Band …)
  return { existing, pool };
}

// v346 (User-Wunsch): jede Muskelgruppe soll über die Woche Übungen mit der größten Last in der Dehnung (L) und in der
// Kontraktion (S) haben (exProfile in exercises.js). Fehlt ein Bereich, ersetzt die App eine Übung (nie die Grundübung, nie
// die einzige des anderen Bereichs) durch eine passende derselben Art, sonst irgendeiner Art. Gibt es keine, bleibt es, wie es ist.
const wizProf = n => (typeof exProfile === 'function' && exProfile(n) || {}).p || null;
function wizCoverProfiles(picks, cands, keep = []) {
  if (picks.length < 2) return picks;
  for (const want of ['L', 'S']) {
    if (picks.some(p => wizProf(p) === want)) continue;
    const other = want === 'L' ? 'S' : 'L';
    for (let i = picks.length - 1; i >= 0; i--) {
      if (keep.includes(i) || kindOf({ name: picks[i] }) === 'compound') continue;  // Grundübungen bleiben unberührt (User)
      const rest = picks.filter((_, j) => j !== i);
      if (wizProf(picks[i]) === other && !rest.some(p => wizProf(p) === other)) continue;
      const fits = x => wizProf(x) === want && kindOf({ name: x }) !== 'compound' && !rest.some(p => nameKey(p) === nameKey(x) || moveKey(p) === moveKey(x));
      const kind = kindOf({ name: picks[i] });
      const rep = cands.find(x => fits(x) && kindOf({ name: x }) === kind) || cands.find(fits);
      if (rep) { picks[i] = rep; break; }
    }
  }
  return picks;
}

function autoPicks(g) {
  const n = exercisesNeeded(g);
  const { existing, pool } = wizCandidates(g);
  const picks = [];
  // keine zwei Übungen mit derselben Bewegung (User-Wunsch 2026-11-08)
  const free = list => list.filter(x => !picks.some(p => nameKey(p) === nameKey(x) || moveKey(p) === moveKey(x)));
  const ofKind = (list, k) => free(list).find(x => kindOf({ name: x }) === k);
  // ab der 4. Übung abwechselnd normale und Assistenzübungen
  const slots = wizTimePath() && ASSIST_GROUPS.includes(g) ? ['assist', 'assist', 'normal']  // v361: Zeit-Pfad, kleine Gruppen ohne Aufwärmsätze
    : ['compound', 'normal', 'assist', 'normal', 'assist', 'normal', 'assist'];
  for (let i = 0; i < n; i++) {
    const k = slots[Math.min(i, slots.length - 1)];
    // zu Hause zählt die Reihenfolge in HOME_PICKS (sonst z. B. Dips für Brust und Trizeps am selben Tag)
    const pick = wizHome() ? free(existing)[0] || free(pool)[0]
      : ofKind(existing, k) || ofKind(pool, k) || free(existing)[0] || free(pool)[0];
    if (pick) picks.push(pick);
  }
  // Neulinge und Einsteiger: am Rückentag immer eine Latzug-Variante (lieber eine aus dem aktiven Plan). Fehlt sie,
  // ersetzt sie die einzige Übung bzw. die letzte normale (z. B. Klimmzüge) – sonst die letzte
  const LATZUG = /latziehen/i;
  if (g === 'lat' && needsCoach() && picks.length && !picks.some(p => LATZUG.test(p)) && (existing.concat(pool)).some(x => LATZUG.test(x))) {
    const lz = existing.find(x => LATZUG.test(x)) || pool.find(x => LATZUG.test(x));  // zu Hause nur mit Band + Türanker
    let i = picks.length - 1;
    if (picks.length > 1) {
      const ni = picks.map(p => kindOf({ name: p })).lastIndexOf('normal');
      if (ni >= 0) i = ni;
    }
    picks[i] = lz;
  }
  // beide Bereiche abdecken (die Latzug-Variante für Anfänger bleibt)
  const lzi = g === 'lat' && needsCoach() ? picks.findIndex(p => LATZUG.test(p)) : -1, keep = lzi >= 0 ? [lzi] : [];
  wizCoverProfiles(picks, uniqueNames([...existing, ...pool]), keep);
  return byKind(picks);
}

const splitDays = id => SPLITS.find(s => s.id === id).days.map(([name, intensity, groups]) => ({ name, intensity, groups: [...groups] }));

// 2× pro Woche bei einer Vorlage mit Paaren: nur die erste Hälfte der Tage, ohne „A“ bzw. den Wdh.-Bereich im Namen
const halfDays = id => splitDays(id).slice(0, SPLITS.find(s => s.id === id).days.length / 2)
  .map(d => ({ ...d, name: d.name.replace(INT_NAME_RE, '').replace(/ A$/, '') }));

// Wiederholungsbereich im Tagesnamen (früher „schwer“/„leicht“, das klang nach mehr oder weniger Anstrengung)
const INT_NAME = { heavy: 'niedrige Wdh.', light: 'hohe Wdh.' };
const INT_NAME_RE = /\s*(–\s*(niedrige|hohe) Wdh\.|\((niedrige|hohe) Wdh\.\)|\b(schwer|leicht)\b)/i;  // v233: neue Namen mit Klammer, alte mit Gedankenstrich
const INT_LABEL = { heavy: 'niedriger Wdh.-Bereich', light: 'hoher Wdh.-Bereich' };
const halfNames = id => halfDays(id).map(d => d.name);

// Muskelgruppen eines vorhandenen Trainingstags (neue Tage haben groups, ältere ggf. nur Übungen)
function groupsOfDay(d) {
  if (d.groups) return [...d.groups];
  if (d.type) return [...DAY_GROUPS[d.type.split('-')[0]]];
  return [...new Set(d.exercises.filter(e => e.name.trim()).map(groupOf))].filter(g => PLAN_GROUPS.includes(g));
}

// Alle Trainingstage zur Auswahl bei „Eigene Aufteilung“: eigene, aus den Plänen und aus den Vorlagen
function dayLibrary() {
  const list = [];
  const add = (name, intensity, groups, ownId) => {
    if (!groups.length || list.some(x => nameKey(x.name) === nameKey(name))) return;
    list.push({ name, intensity: intensity || 'heavy', groups, ownId });
  };
  for (const t of data.dayTemplates) add(t.name, t.intensity, [...t.groups], t.id);
  for (const p of data.plans) for (const d of p.days) add(d.name, dayIntensity(d), groupsOfDay(d), null);
  for (const s of SPLITS) for (const [name, int, groups] of s.days) add(name.replace(/ [ABC]$/, ''), int, [...groups], null);
  return list;
}

// Vorauswahl: erst die Art der Aufteilung, dann die passenden Vorlagen
const SPLIT_CATS = [
  { tag: 'Ganzkörper', icon: '🧍', desc: 'Jedes Training den ganzen Körper' },
  { tag: '2er-Split', icon: '✌️', desc: 'Zwei verschiedene Trainingstage im Wechsel' },
  { tag: '3er-Split', icon: '🔺', desc: 'Drei verschiedene Trainingstage im Wechsel' },
  { tag: '3er + 2er-Split', icon: '🔀', desc: 'Kombination für 5 Trainings pro Woche' },
  { tag: 'Klassiker', icon: '🏆', desc: 'Bekannte Pläne mit eigenem Schwerpunkt' },
  { tag: 'custom', icon: '🛠️', label: 'Eigene Aufteilung', desc: 'Trainingstage selbst zusammenstellen' },
];

function wizStart() {
  wiz = {
    step: 'mode',    // erste Frage: automatisch, Tabelle oder eigener Plan – danach „womit trainieren“ (User-Wunsch 2026-11-08)
    mode: null,      // 'app' = Plan mit Steigerung der App, 'own' = eigenen Plan übernehmen (ohne Progression)
    goal: null,      // v360 (User): Ziel bei „Automatisch erstellter Plan“: 'max' = bestmöglicher Muskelaufbau, 'time' = optimale Ergebnisse für den Zeitaufwand
    ownProg: 'app',  // v270: direkt nach der Auswahl gefragt – 'app' = Steigerungslogik der App (vorausgewählt), 'own' = ohne Vorgaben
    own: [],         // eigener Plan: [{ name, exercises: [{ name, sets, reps, kg }] }] (Werte als eingetippter Text)
    oi: 0,           // eigener Plan: gerade bearbeiteter Tag
    level: null,     // Erfahrungsstufe (LEVELS)
    equip: ['machine', 'home'].includes((activePlan() || {}).equip) ? activePlan().equip : 'free',  // 'machine' = nur Maschinen, 'home' = zu Hause
    sessions: null,  // gewünschte Trainings pro Woche (wählt die passenden Vorlagen aus)
    name: `Plan ${data.plans.length + 1}`,
    weeks: data.cycle.defWeeks,
    cat: null,     // gewählte Aufteilung (Kennzeichen) oder 'custom'
    split: null,   // gewählte Vorlage
    days: [],
    newDay: { name: '', intensity: 'heavy', groups: [] },
    deload: 'auto',                   // Deload automatisch nach den Trainingswochen oder 'self' = selbst bestimmen
    progression: { volume: true, load: true },  // Grundeinstellung des neuen Plans
    style: 'mid',                      // Volumen-Variante (VOL_STYLES): 'high' / 'mid' / 'low'
    timeMax: 90,                       // Obergrenze des Zeitrahmens in Minuten (TIME_RANGES, 0 = länger als 90 Minuten)
    mob: 2,                            // v355: Mobility vor dem Training; v358: Stufe 0–3 (0 = selbst hinzufügen, 1–3 = Vorschlag mit 2/4/6 Übungen)
    perWeek: 1,                        // jeder Trainingstag 1× oder 2× pro Woche
    volDiv: 1,                         // Wochensätze auf so viele Durchgänge je Tag verteilen (siehe daysWith)
    weekWanted: {},                    // eingetippte Sätze pro Woche (Muskelgruppe -> [Intro…W4]), werden beim Speichern genau verteilt
    prio: [], low: [],
    volume: {}, volKey: {}, rir: {}, picks: {}, gi: 0,
    swaps: {}, swapOpen: null,         // Vorschau: an einzelnen Tagen ersetzte Übungen, offenes Ersetzen-Feld
  };
  go('wizard');
}

// Sätze pro Training aus den Wochenzielen (± Schwerpunkt): Wochenziel ÷ Trainings pro Woche mit dieser
// Muskelgruppe. Hätte ein Tag in der Intro-Woche mehr als SESSION_CAP Sätze, wird anteilig gekürzt.
function templateVolume(groups) {
  const vol = {};
  const share = wizLevel().vol * wizStyle().vol;  // Startvolumen je nach Erfahrung und Volumen-Variante
  const tpl = SPLITS.find(s => s.id === wiz.split);  // Klassiker bringen eigene Wochenziele mit
  const raw = {};
  for (const g of groups) {
    const freq = Math.max(1, daysWith(g));
    const adj = focusAdj(g);
    raw[g] = ((tpl && tpl.weekly && tpl.weekly[g]) || WEEKLY_TARGET[g] || [2, 2, 3, 3]).map(w => Math.max(1, w * share + adj) / freq);
  }
  if (tpl && tpl.fit) fitVolume(raw);
  for (const g of groups) vol[g] = raw[g].map(v => Math.max(1, Math.round(v)));
  // Lat steigt sonst oft gar nicht (Wochenziel nur 10 → 12, auf mehrere Tage verteilt und gerundet)
  if (vol.lat && vol.lat[3] <= vol.lat[0]) { vol.lat[3] = vol.lat[0] + 1; vol.lat[2] = Math.max(vol.lat[2], vol.lat[0]); }
  capSessions(vol);
  // kappt die Zeitgrenze den Anstieg wieder, beginnt der Lat in Intro und Woche 2 einen Satz niedriger (das Training wird nicht länger)
  if (vol.lat && vol.lat[3] <= vol.lat[0] && vol.lat[3] >= 2) { vol.lat[0] = vol.lat[1] = vol.lat[3] - 1; vol.lat[2] = Math.max(vol.lat[2], vol.lat[1]); }
  // Brust und Oberschenkel: am Höhepunkt 1 Satz mehr als in der Intro-Woche – aber nur, wenn alle Tage dann noch in die
  // gewählte Zeit passen (User-Wunsch 2026-11-09), sonst bleibt es flach
  for (const g of ['brust', 'quadrizeps']) {
    const v = vol[g];
    if (!v || v[3] > v[0]) continue;
    const old = v.slice();
    v[3] = v[0] + 1; v[2] = Math.max(v[2], v[0]);
    if (!volFits(vol)) vol[g] = old;
  }
  return vol;
}

// Passen alle Trainingstage des Entwurfs in jeder Woche in die gewählte Zeit (Minuten wie capSessions)?
function volFits(vol) {
  const mins = wizSetMin;
  return wiz.days.every(d => [0, 1, 2, 3].every(w => d.groups.reduce((a, g) => a + (vol[g] ? vol[g][w] * mins(g) : 0), 0) <= sessionCap()));
}

// Vorlagen mit fit (2er-Split + Ganzkörper-Tag, User-Wunsch 2026-11-09): das Wochenvolumen aller Muskelgruppen gleichmäßig
// senken, bis der vollste Tag in der vollsten Woche in die Zeit passt – statt dass capSessions zuerst die kleinen Gruppen kürzt.
// Ein Faktor für alle Wochen (der Anstieg über den Zyklus bleibt), Schwerpunkt-Gruppen bleiben verschont. raw = Sätze pro
// Training ungerundet; Rundungsreste kürzt danach capSessions.
function fitVolume(raw) {
  const mins = wizSetMin;
  let f = 1;
  for (const d of wiz.days) for (let w = 0; w < 4; w++) {
    const load = gs => gs.reduce((a, g) => a + (raw[g] ? raw[g][w] * mins(g) : 0), 0);
    const fixed = load(d.groups.filter(g => wiz.prio.includes(g))), free = load(d.groups.filter(g => !wiz.prio.includes(g)));
    if (free > 0 && fixed + free > sessionCap()) f = Math.min(f, Math.max(0, sessionCap() - fixed) / free);
  }
  if (f < 1) for (const g of Object.keys(raw)) if (!wiz.prio.includes(g)) raw[g] = raw[g].map(v => v * f);
}

// Muskelgruppen, die fast nur mit Assistenzübungen trainiert werden – sie werden zuerst gekürzt.
const ASSIST_GROUPS = ['schulter_seite', 'schulter_hinten', 'bizeps', 'trizeps', 'unterarme', 'trapez',
  'waden', 'bauch', 'adduktoren', 'abduktoren'];
const ASSIST_FLOOR = 0.5; // bis auf diesen Anteil werden Assistenzgruppen gekürzt, bevor andere nachziehen

// Kein Training länger als die gewählte Höchstdauer (sessionCap, in Minuten), in keiner Woche. Priorisierte Gruppen bleiben bis zuletzt verschont.
// 1. Anteilig, gemessen an der vollsten Woche (so bleibt der Anstieg über den Zyklus erhalten):
//    erst die Assistenzgruppen bis auf ASSIST_FLOOR, dann die übrigen Gruppen ebenfalls bis auf
//    ASSIST_FLOOR, reicht das nicht, beide gemeinsam weiter.
// 2. Rundungsreste: an noch zu vollen Tagen um je 1 Satz kürzen, in derselben Reihenfolge.
function capSessions(vol) {
  const orig = Object.fromEntries(Object.keys(vol).map(g => [g, vol[g].slice()]));
  const isAssist = g => ASSIST_GROUPS.includes(g);
  const mins = wizSetMin;  // Minuten pro Satz
  const factor = Object.fromEntries(Object.keys(vol).map(g => [g, 1]));
  for (const d of wiz.days) {
    const free = d.groups.filter(g => vol[g] && !wiz.prio.includes(g));
    for (let w = 0; w < 4; w++) {
      const sum = gs => gs.reduce((a, g) => a + (vol[g] ? vol[g][w] * mins(g) : 0), 0);
      let excess = sum(d.groups) - sessionCap();
      if (excess <= 0) continue;
      const A = sum(free.filter(isAssist)), N = sum(free.filter(g => !isAssist(g)));
      const cutA = Math.min(excess, A * (1 - ASSIST_FLOOR)); excess -= cutA;
      const cutN = Math.min(excess, N * (1 - ASSIST_FLOOR)); excess -= cutN;
      let fA = A ? 1 - cutA / A : 1, fN = N ? 1 - cutN / N : 1;
      const left = (A + N) * ASSIST_FLOOR;
      if (excess > 0 && left > 0) {
        const f = Math.max(0, 1 - excess / left);
        fA *= f; fN *= f;
      }
      free.forEach(g => { factor[g] = Math.min(factor[g], isAssist(g) ? fA : fN); });
    }
  }
  for (const g of Object.keys(vol)) {
    if (factor[g] < 1) vol[g] = vol[g].map(v => Math.max(1, Math.round(v * factor[g])));
  }
  for (let w = 3; w >= 0; w--) {
    // frühere Wochen nie mehr Sätze als die Woche danach (die Verteilung kann nur hinzufügen)
    if (w < 3) for (const g of Object.keys(vol)) vol[g][w] = Math.min(vol[g][w], vol[g][w + 1]);
    for (let guard = 0; guard < 500; guard++) {
      const over = wiz.days.find(d => d.groups.reduce((a, g) => a + (vol[g] ? vol[g][w] * mins(g) : 0), 0) > sessionCap());
      if (!over) break;
      const cands = over.groups.filter(g => vol[g] && vol[g][w] > 1);
      const free = cands.filter(g => !wiz.prio.includes(g));
      const floor = g => Math.max(1, Math.ceil(orig[g][w] * ASSIST_FLOOR));
      const pool = [
        free.filter(g => isAssist(g) && vol[g][w] > floor(g)),
        free.filter(g => !isAssist(g) && vol[g][w] > floor(g)),
        free, cands,
      ].find(p => p.length);
      if (!pool) break;
      const g = pool.reduce((a, b) => vol[b][w] > vol[a][w] ? b : a);
      vol[g][w]--;
    }
  }
}

// Volumen/RIR/Auswahl an die Muskelgruppen der Tage anpassen. Volumen wird neu berechnet, wenn eine
// Muskelgruppe neu ist oder sich ihre Trainingstage bzw. ihr Schwerpunkt geändert haben.
function syncGroups() {
  const groups = wizGroups();
  const tv = templateVolume(groups);
  for (const g of groups) {
    const key = `${daysWith(g)}|${focusAdj(g)}|${wiz.style}|${wiz.timeMax}|${wiz.ss ? 1 : 0}`;
    if (!wiz.volume[g] || wiz.volKey[g] !== key) {
      wiz.volume[g] = tv[g];
      wiz.volKey[g] = key;
      wiz.needFit = true;  // v371: neu berechnet -> vor der Volumen-Anzeige in den Zeitrahmen bringen (wizFitRange)
      delete wiz.weekWanted[g];  // neu vorgeschlagen -> eingetippte Wochenzahlen gelten nicht mehr
    }
    // Tank-Ziel je nach Erfahrung: Neulinge weiter weg vom Muskelversagen, Alte Hasen näher dran
    if (!wiz.rir[g]) wiz.rir[g] = wizRirBase(wizStyle());
    if (!wiz.picks[g]) wiz.picks[g] = existingFor(g);
  }
  for (const g of Object.keys(wiz.volume)) {
    if (!groups.includes(g)) { delete wiz.volume[g]; delete wiz.volKey[g]; delete wiz.rir[g]; delete wiz.picks[g]; }
  }
}

// Trainingstage aus dem Entwurf: Übungen der Muskelgruppen des Tages, sortiert Grund → Normal → Assistenz
// wiz.swaps[Tag] = { ursprüngliche Übung (nameKey) -> Ersatz }: in der Vorschau nur an diesem Tag ausgetauscht
// Wdh.-Bereich im fertigen Plan (Frage am Ende, wiz.intMode): 'alt' = abwechselnd, 'heavy' (niedrige Wdh.) /
// 'light' (hohe Wdh.) = alle Tage gleich. Abwechselnd: Vorlagen mit beiden Bereichen behalten ihre Einteilung; sonst
// wechseln sich Tage mit gemeinsamen Muskelgruppen ab (niedrig, hoch, niedrig …).
function wizAltIntensities() {
  const tpl = wiz.cat !== 'custom' ? wiz.days.map(d => d.intensity) : null;
  if (tpl && tpl.includes('heavy') && tpl.includes('light')) return tpl;
  const res = [];
  wiz.days.forEach((d, i) => {
    let prev = -1;
    for (let j = i - 1; j >= 0 && prev < 0; j--) if (wiz.days[j].groups.some(g => d.groups.includes(g))) prev = j;
    res.push(prev >= 0 && res[prev] === 'heavy' ? 'light' : 'heavy');
  });
  return res;
}
// Abwechseln geht nur, wenn mindestens eine Muskelgruppe an mehreren Tagen dran ist
const wizAltPossible = () => { const a = wizAltIntensities(); return a.includes('heavy') && a.includes('light'); };
// v324 (User): Neulinge und Einsteiger bekommen die Frage nicht – ihre Bereiche sind für Grundübungen in beiden Fällen 10–12 Wdh.,
// Abwechseln brächte kaum etwas. Alle Tage gleich im niedrigen Bereich (Anfänger: 10–12).
const wizIntAsk = () => !needsCoach();
const wizIntMode = () => !wizIntAsk() ? 'heavy' : wiz.intMode && (wiz.intMode !== 'alt' || wizAltPossible()) ? wiz.intMode : wizAltPossible() ? 'alt' : 'heavy';
const wizDayIntensities = () => wizIntMode() === 'alt' ? wizAltIntensities() : wiz.days.map(() => wizIntMode());

// Tagesnamen passend dazu: Wdh.-Bereich im Namen anpassen bzw. anhängen; alle gleich -> weglassen, doppelte Namen A, B …
function wizDayNames() {
  const ints = wizDayIntensities();
  const same = wizIntMode() !== 'alt';
  const names = wiz.days.map((d, i) => {
    const n = d.name.trim() || 'Trainingstag';
    if (same) return n.replace(INT_NAME_RE, '').trim() || n;
    return INT_NAME_RE.test(n) ? n.replace(INT_NAME_RE, ` (${INT_NAME[ints[i]]})`) : n;
  });
  if (!same) return names;
  const count = {}, seen = {};
  names.forEach(n => { count[nameKey(n)] = (count[nameKey(n)] || 0) + 1; });
  return names.map(n => {
    if (count[nameKey(n)] < 2) return n;
    seen[nameKey(n)] = (seen[nameKey(n)] || 0) + 1;
    return `${n} ${String.fromCharCode(64 + seen[nameKey(n)])}`;
  });
}

// Tage mit denselben Muskelgruppen (Ganzkörper A/B/C, Push A/B, Oberkörper niedrige/hohe Wdh. …) variieren
// (User-Wunsch 2026-11-08): Eine Grundübung (Kniebeugen, Kreuzheben, Bankdrücken …) steht höchstens an 2 dieser Tage
// und dann mit verschiedenem Wdh.-Bereich (niedrig/hoch); an den übrigen eine Ersatzübung – zuerst eine normale
// (z. B. Beinpresse, Schrägbank Kurzhantel), sonst eine andere Grundübung. Die übrigen Übungen werden je Tag durch eine
// andere derselben Art ersetzt, sofern es eine gibt. Latziehen ist keine Grundübung (bei Anfängern an jedem Rückentag).
const sameDayKey = d => [...d.groups].sort().join(',');
function wizDayVariant(di) {
  const key = sameDayKey(wiz.days[di]);
  return wiz.days.slice(0, di).filter(d => sameDayKey(d) === key).length;
}
const wizMoveIn = (list, name) => list.some(([n]) => nameKey(n) !== nameKey(name) && moveKey(n) === moveKey(name));
// andere Übung derselben Art für diese Muskelgruppe (k = wievielter gleicher Tag), die am Tag noch nicht vorkommt
function wizAltPick(g, pick, k, list, want = null) {
  const kind = kindOf({ name: pick });
  const latzug = g === 'lat' && needsCoach() && /latziehen/i.test(pick);  // Anfänger: an jedem Lat-Tag eine Latzug-Variante
  const all = uniqueNames([...(wiz.picks[g] || []), ...wizCandidates(g).pool]).filter(x => !latzug || /latziehen/i.test(x));
  const fits = x => !list.some(([n]) => nameKey(n) === nameKey(x) || moveKey(n) === moveKey(x));
  if (k && kind === 'compound') {
    // Ersatz für die Grundübung: normale Übungen zuerst, dann andere Grundübungen – nie dieselbe Bewegung
    const alt = [...all.filter(x => kindOf({ name: x }) === 'normal'), ...all.filter(x => kindOf({ name: x }) === 'compound')]
      .filter(x => moveKey(x) !== moveKey(pick));
    for (let j = 0; j < alt.length; j++) { const x = alt[(k - 1 + j) % alt.length]; if (fits(x)) return x; }
    return null;
  }
  const alts = all.filter(x => kindOf({ name: x }) === kind);
  const start = Math.max(0, alts.findIndex(x => nameKey(x) === nameKey(pick)));
  if (want) for (let j = 0; j < alts.length; j++) { const x = alts[(start + k + j) % alts.length]; if (fits(x) && wizProf(x) === want) return x; }
  for (let j = 0; j < alts.length; j++) {
    const x = alts[(start + k + j) % alts.length];
    if (fits(x)) return x;
  }
  return null;
}

// Supersätze (v210): nach Rückfrage im Schritt „Trainingsdauer“ koppelt der Assistent passende Übungen (ssAutoPairs in app.js)
const wizSsAsk = () => feat('supersets') && wiz && wiz.mode !== 'own';
// Intensitätstechniken (v211): nur, wenn man sie in der Vorschau je Übung wählt – gilt für die Übung an allen Tagen
const wizTech = name => techOn() && wiz && wiz.tech && wiz.tech[nameKey(name)] || null;
const wizPairUp = exs => wizSsAsk() && wiz.ss ? ssApply(exs, ssAutoPairs(exs)) : exs;

function buildPlanDays() {
  const ints = wizDayIntensities(), names = wizDayNames();
  const compUse = {};  // gleiche Tage: Grundübung -> Wdh.-Bereiche, an denen sie schon steht; Zähler der Ersatz-Tage
  const weekProf = {};  // v346: Muskelgruppe -> Widerstandsprofile, die in der Woche schon vorkommen
  const wantFor = g => ['L', 'S'].find(p => !(weekProf[g] || new Set()).has(p)) || null;
  // Muskelgruppe kommt an einem weiteren (anderen) Tag vor und ein Bereich fehlt noch: Nicht-Grundübung durch eine derselben Art
  // mit dem fehlenden Profil ersetzen (nur wenn es eine gibt; Grundübungen bleiben für die Steigerung gleich)
  const wantPick = (g, pick, list, want) => {
    const kind = kindOf({ name: pick });
    if (kind === 'compound' || !want || wizProf(pick) === want) return null;
    const all = uniqueNames([...(wiz.picks[g] || []), ...wizCandidates(g).pool]);
    return all.find(x => kindOf({ name: x }) === kind && wizProf(x) === want && !list.some(([n]) => nameKey(n) === nameKey(x) || moveKey(n) === moveKey(x))) || null;
  };
  const weekSeen = {};
  const occ = {};  // v362: Zeit-Pfad – wievielter Tag der Woche mit dieser Muskelgruppe
  const altOf = {};  // v363: Zeit-Pfad – gewählte Alternative je Übung (bleibt die ganze Woche dieselbe)
  return wiz.days.map((d, di) => {
    const list = [];
    const swaps = (wiz.swaps || {})[di] || {};
    const k = wizDayVariant(di);
    for (const g of PLAN_GROUPS.filter(x => d.groups.includes(x))) {
      const o = occ[g] || 0;
      for (const pick of wiz.picks[g] || []) {
        let base = pick;
        if (wizTimePath()) {
          // v362 (User): im Zeit-Pfad mehr Abwechslung, auch wenn die Tage verschieden zusammengesetzt sind. v363 (User): alle Übungen
          // im Wechsel mit genau einer Alternative (z. B. Kniebeugen, Beinpresse, Kniebeugen). So kommt jede Übung öfter dran, für die
          // Steigerung und zum Lernen (gerade für Anfänger), und es gibt trotzdem Abwechslung.
          if (o % 2) {
            const key = g + '|' + nameKey(pick), comp = kindOf({ name: pick }) === 'compound';
            const ok = x => x && !list.some(([n]) => nameKey(n) === nameKey(x) || moveKey(n) === moveKey(x));
            if (!ok(altOf[key])) altOf[key] = comp ? wizAltPick(g, pick, 1, list) : wizAltPick(g, pick, 1, list, wantFor(g));
            base = altOf[key] || pick;
          }
        } else if (kindOf({ name: pick }) === 'compound') {
          const u = (compUse[sameDayKey(d) + '|' + nameKey(pick)] = compUse[sameDayKey(d) + '|' + nameKey(pick)] || { ints: [], alt: 0 });
          if (u.ints.length < 2 && !u.ints.includes(ints[di])) u.ints.push(ints[di]);
          else { u.alt++; base = wizAltPick(g, pick, u.alt, list) || pick; }  // Grundübungen: ohne Profil-Regel
        } else if (k) base = wizAltPick(g, pick, k, list, wantFor(g)) || pick;
        else if (weekSeen[g] && weekSeen[g] !== di) base = wantPick(g, pick, list, wantFor(g)) || pick;
        // dieselbe Bewegung schon am Tag (z. B. aus einer anderen Muskelgruppe): andere Übung, sonst weglassen
        if (wizMoveIn(list, base) || list.some(([n]) => nameKey(n) === nameKey(base))) {
          base = wizAltPick(g, base, 0, list, wantFor(g));
          if (!base) continue;
        }
        const name = swaps[nameKey(base)] || base;
        const ng = groupOf({ name });  // Ersatz aus einer anderen Muskelgruppe zählt dort
        list.push([name, name !== base && PLAN_GROUPS.includes(ng) ? ng : g]);
        if (wizProf(name)) (weekProf[g] = weekProf[g] || new Set()).add(wizProf(name));
        if (weekSeen[g] == null) weekSeen[g] = di;
      }
      occ[g] = o + 1;
    }
    // Limbs (Beine + Arme ohne Rumpf): bei gleicher Übungsart erst die Beinübungen, dann die Arme
    const limbs = !d.groups.some(g => G_TORSO.includes(g)) && d.groups.some(g => G_LOWER.includes(g));
    const armLast = g => limbs && ['bizeps', 'trizeps', 'unterarme'].includes(g) ? 10 : 0;
    // Priorisierte Muskelgruppen zuerst (User-Wunsch 2026-11-09): ihre Übungen stehen am Anfang des Trainings, wenn man
    // noch frisch ist – auch vor den Grundübungen anderer Muskelgruppen. Innerhalb jedes Blocks gilt die Grundregel
    // (v412, User 2026-11-30): Grundübungen vor normalen Übungen, am Ende die Assistenzübungen. An Limbs-Tagen stehen
    // bei gleicher Übungsart die Arme hinter den Beinen (im Prioritäts-Block nicht).
    const order = (arr, arms) => {
      const last = g => arms ? armLast(g) : 0;
      arr.sort((a, b) => KIND_ORDER[kindOf({ name: a[0] })] - KIND_ORDER[kindOf({ name: b[0] })] || last(a[1]) - last(b[1]));
      // gleiche Tage: Reihenfolge der Grundübungen rotiert (A: Bankdrücken, Kniebeugen … B: Kniebeugen, …, Bankdrücken)
      const nc = arr.findIndex(([n, g]) => last(g) || kindOf({ name: n }) !== 'compound');
      const comp = nc < 0 ? arr.length : nc;
      if (k && comp > 1) { const r = k % comp; arr.splice(0, comp, ...arr.slice(r, comp), ...arr.slice(0, r)); }
      return arr;
    };
    const isPrio = ([, g]) => (wiz.prio || []).includes(g);
    list.splice(0, list.length, ...order(list.filter(isPrio), false), ...order(list.filter(x => !isPrio(x)), true));
    return {
      id: uid(),
      name: names[di],
      intensity: ints[di],
      groups: [...d.groups],
      exercises: wizPairUp(list.map(([name, g]) => withDefaults({ id: uid(), name, group: g, max10: knownMax10(name),
        ...(wizTech(name) ? { tech: { ...wizTech(name) } } : {}) }))),
    };
  });
}

/* --- Darstellung --- */

const STEP_PILL = { mode: 0, goal: 0, progchoice: 0, level: 0, equip: 0, homeeq: 0, sessions: 0, cat: 0, split: 0, time: 0, mob: 0, style: 0, freq: 0, days: 0, basics: 1, prio: 2, low: 2, auto: 2,
  volume: 3, rir: 4, manual: 5, preview: 5, intq: 6, deloadq: 6, progq: 6 };
const OWN_PILL = { mode: 0, progchoice: 0, sessions: 0, mob: 0, ownday: 1, ownname: 2 };

function wizSteps() {
  const own = wiz.mode === 'own';
  if (wiz.resume || (!own && !feat('wiz-name')) || wizTimePath()) return '';  // Einfach und Zeit-Pfad (v360): keine Schrittleiste
  const labels = own ? ['Tage', 'Übungen', 'Name'] : ['Tage', 'Name', 'Fokus', 'Volumen', 'RIR', 'Übungen', 'Ende'];
  const cur = (own ? OWN_PILL : STEP_PILL)[wiz.step];
  return `<div class="pills wiz-steps">${labels.map((l, i) => l === 'RIR' && !feat('wiz-rir') ? ''
    : !own && !feat('wiz-full') && (l === 'Name' || l === 'Volumen') ? ''
    : `<span class="pill ${i === cur ? 'now' : i < cur ? 'past' : ''}">${l}</span>`).join('')}</div>`;
}

// Reihenfolge der Schritte bis zur Übungsauswahl (hängt von Aufteilung und Vorlage ab)
function wizFlow() {
  // „Womit trainierst du?“ kommt zuerst (alle Modi; „Nur Maschinen“ nur Einfach/Standard) – zu Hause danach die Ausrüstung
  const eq = wiz.equip === 'home' ? ['equip', 'homeeq'] : ['equip'];
  if (wiz.mode === 'import') return ['mode', 'progchoice'];  // v270: danach öffnet sich die Tabellen-Übernahme
  if (wiz.mode === 'own') return ['mode', 'progchoice', ...eq, 'sessions', 'mob', 'ownday', 'ownname'];
  const custom = wiz.cat === 'custom';
  const tpl = SPLITS.find(s => s.id === wiz.split);
  // Modi: Einfach endet nach der Aufteilung (die App stellt den Rest selbst zusammen, siehe wizQuick),
  // Standard ohne Volumen-Variante und RIR-Tabelle
  // v360 (User): zuerst das Ziel. Zeit-Pfad: nur das Nötigste, danach wählt die App Aufteilung und Übungen (wizTimeGo)
  if (wiz.goal === 'time') return ['mode', 'goal', ...eq, 'level', 'sessions', 'time', 'mob'];
  const steps = ['mode', 'goal', 'progchoice', ...eq, 'level', 'sessions', 'time', 'mob', 'split'];  // v355: mob = Mobility vor dem Training  // time: Höchstdauer (alle Modi, gleich nach „wie oft“)
  const noProg = wiz.ownProg === 'own';  // v270: ohne Steigerung – keine Fragen zum Tank
  // v360 (User): Intensitätsverlauf und Volumen-Variante sind keine eigenen Schritte mehr (Volumen-Variante steckt in progchoice)
  const full = feat('wiz-full');  // v317: Experte fragt alles, Standard nur das Nötige (Rest mit Standardwerten)
  // v402 (User 2026-11-26): „Deine Trainingstage“ = Anzahl verschiedener Tage + Wiederholungsbereich in einem Schritt (statt freq + intq am Ende)
  if (custom) steps.push('days', 'dayset');
  else {
    if ((tpl && tpl.pairs && feat('wiz-freq')) || wizIntAsk()) steps.push('dayset');
    if (feat('wiz-days')) steps.push('days');
  }
  // Einstiegswoche wird erst beim ersten Training gefragt (plan.askEntry); nach dem Fokus kommt die Frage
  // „automatisch erstellen?“, danach Volumen und RIR (erst nur zum Ansehen, mit „Bearbeiten“); Deload und Steigerung
  // werden erst ganz am Ende gefragt (Schritte deloadq/progq nach der Vorschau)
  if (feat('wiz-name') && full) steps.push('basics');
  if (feat('wiz-focus')) steps.push(...(full ? ['prio', 'low'] : ['prio']));
  if (feat('wiz-volume') && full) steps.push('auto', 'volume');
  if (feat('wiz-rir') && !noProg) steps.push('rir');
  return steps;
}

// v360: Zeit-Pfad („Optimale Ergebnisse für deinen Zeitaufwand“)
const wizTimePath = () => !!wiz && wiz.mode === 'app' && wiz.goal === 'time';
// Aufteilung im Zeit-Pfad je Trainings pro Woche (die App wählt, im Plan änderbar)
const TIME_SPLITS = { 1: 'fb1', 2: 'fb2', 3: 'fb3', 4: 'ul', 5: 'ul5' };
const TIME_MAX_DAYS = 5;

// Vorlagen mit genau so vielen Trainings pro Woche (Neulinge: nur Ganzkörper und 2er-Split)
const splitsFor = n => SPLITS.filter(s => (s.rotate || s.days.length) === n && (!wizLevel().tags || wizLevel().tags.includes(s.tag)) && !classicHidden(s.id));
const wizPrev = () => { const f = wizFlow(); return f[f.indexOf(wiz.step) - 1] || 'cancel'; };
const wizNext = () => { const f = wizFlow(); return f[f.indexOf(wiz.step) + 1]; };

// Eine Entscheidung pro Bildschirm: Frage, kurze Erklärung, Inhalt, ggf. weiterer Inhalt unter der Karte, Zurück/Weiter
const wizCard = (icon, title, explain, body, next = true, after = '') => `<div class="card wiz-q">
    <div class="wiz-q-head"><span class="wiz-q-icon" aria-hidden="true">${icon}</span><h2>${title}</h2></div>
    <p class="hint wiz-q-explain">${explain}</p>
    ${body}
  </div>${after}${navRow(wizPrev(), next === true ? wizNext() : next || null)}`;

// next: Schritt (Text) oder { action, label } (v360: eigener Knopf, z. B. „Plan erstellen“ im Zeit-Pfad)
// v400 (User 2026-11-26): überall erst auswählen, dann mit „Weiter“ bestätigen – wizGo = Weiter für Schritte mit einer Auswahl
const wizGo = ok => ({ action: 'wiz-go', label: 'Weiter', off: !ok });
const navRow = (back, next, nextLabel = 'Weiter') => `<div class="row">
  <button class="btn" data-action="${back === 'cancel' ? 'wiz-cancel' : 'wiz-step'}" data-to="${back}">${back === 'cancel' ? 'Abbrechen' : 'Zurück'}</button>
  ${next && typeof next === 'object' ? `<button class="btn primary" data-action="${next.action}" ${next.off ? 'disabled' : ''}>${next.label}</button>`
    : next ? `<button class="btn primary" data-action="wiz-step" data-to="${next}">${nextLabel}</button>` : ''}</div>`;

const weekHead = () => '<tr><th></th><th>Intro</th><th>W2</th><th>W3</th><th>W4</th></tr>';

// Gewünschte Sätze pro Woche (eingetippt) bzw. sonst Sätze pro Training × Trainings
const wizWeekly = (g, w) => {
  const want = (wiz.weekWanted[g] || [])[w];
  return want != null ? want : Math.round(wiz.volume[g][w] * sessionsWith(g));
};

function wizWeekText(g) {
  const n = sessionsWith(g);
  const v = wiz.volume[g];
  let t = `${n % 1 ? 'Ø ' : ''}${fmtNum(round1(n))} Training${n === 1 ? '' : 's'} pro Woche | Deload ${fmtNum(Math.round(Math.ceil(v[3] / 2) * n))}`;
  const uneven = [0, 1, 2, 3].filter(w => wizWeekly(g, w) !== Math.round(v[w] * n));
  if (uneven.length) t += ' | nicht glatt teilbar: beim Speichern bekommen einzelne Tage 1 Satz mehr';
  return t;
}

// Hinweis beim Volumen-Bearbeiten (Experte, v212): wie lange die Trainings mit diesen Zahlen etwa dauern – reine Info,
// die App übernimmt eingetippte Zahlen weiter ohne Zeitgrenze. Gleiches Modell wie capSessions (Minuten je Satz inkl. Pause).
function wizDurText() {
  const days = wiz.days.filter(d => d.groups.length);
  if (!days.length) return '';
  // v372: gleiche Rechnung wie Vorschau, Zeitrahmen und Startseite (estDuration an den fertigen Tagen, ohne Aufwärmen)
  const built = buildPlanDays(), idx = wiz.days.map((d, i) => i).filter(i => wiz.days[i].groups.length);
  const mins = w => idx.map(i => Math.max(5, Math.round(estDuration(built[i], w + 1, { volume: wiz.volume }, false, false) / 5) * 5));
  const a = mins(0), b = mins(3);
  const list = days.map((d, i) => `<b>${esc(d.name)}</b> ca. ${a[i] === b[i] ? fmtDur(b[i]) : `${fmtDur(a[i])} → ${fmtDur(b[i])}`}`).join(' | ');
  let t = `⏱ So lange dauern deine Trainings damit etwa (Intro → Woche 4): ${list}.`;
  if (wiz.timeMax && Math.max(...b) > wiz.timeMax + TIME_TOL_LAST) t += ` Das ist etwas länger als die ${wizTimeMin()} bis ${wiz.timeMax} Minuten, die du vorhin gewählt hast. Die App übernimmt deine Zahlen trotzdem so.`;
  return t;
}

const focusBadge = g => wiz.prio.includes(g) ? ' <small class="focus up">⭐ +2/Woche</small>'
  : wiz.low.includes(g) ? ' <small class="focus down">😌 −2/Woche</small>' : '';

function dayCard(d, di, removable) {
  return `<div class="card wiz-day">
    <div class="ex-head"><input class="inp" type="text" data-field="wiz-dayname" data-d="${di}" value="${esc(d.name)}">
      ${removable ? `<button class="icon-btn danger" data-action="wiz-day-del" data-d="${di}" aria-label="Tag entfernen">✕</button>` : ''}</div>
    <div class="group-chips">${PLAN_GROUPS.map(g =>
      `<button class="gchip ${d.groups.includes(g) ? 'on' : ''}" data-action="wiz-daygroup" data-d="${di}" data-g="${g}">${MUSCLES[g]}</button>`).join('')}</div>
  </div>`;
}

// Hinweis für Neulinge und Einsteiger: Übungen zeigen lassen, Figuren nur grobe Info
const coachNote = () => `<div class="coach-note"><span aria-hidden="true">🧑‍🏫</span><p><b>Wichtig:</b> Lass dir die Übungen am besten
  von einem Trainer im Studio, einem Coach oder einem erfahrenen Sportler zeigen. Die Darstellungen in der App dienen nur als
  grobe Info und haben keinen Anspruch auf Vollständigkeit.</p></div>`;
const needsCoach = () => wiz.level === 'neuling' || wiz.level === 'einsteiger';

// Schritt „Erfahrung“: bestimmt empfohlene Tage, Vorlagen, Startvolumen und Tank-Ziel
function renderWizLevel() {
  // Erfahrung je Modus: Einfach („ideal für Neulinge“) Neuling/Einsteiger, Standard alle (v324, User: auch Neuling), Experte ab Fortgeschritten
  const allowed = { e: ['neuling', 'einsteiger'], s: ['neuling', 'einsteiger', 'fortgeschritten', 'hase'], x: ['fortgeschritten', 'hase'] }[appMode()];
  const opts = Object.entries(LEVELS).filter(([k]) => !allowed || allowed.includes(k)).map(([k, l]) => `<button class="split-opt cat ${wiz.level === k ? 'on' : ''}" data-action="wiz-level" data-k="${k}">
      <span class="cat-icon">${l.icon}</span><b>${l.label}</b><small>${l.desc}</small></button>`).join('');
  return `<div class="card wiz-q">
      <div class="wiz-q-head"><span class="wiz-q-icon" aria-hidden="true">🎓</span><h2>Wie viel Trainingserfahrung hast du?</h2></div>
      <p class="hint wiz-q-explain">Danach richtet die App deinen Plan aus: wie viele Trainingstage sie empfiehlt, mit wie vielen Sätzen
        du startest und ${feat('tr-rir-input') ? 'wie nah du ans Muskelversagen gehst' : 'wie anstrengend die Sätze werden'}. Ehrlich einschätzen lohnt sich, steigern kannst du jederzeit.</p>
      ${opts}
    </div>${navRow(wizPrev(), wizGo(!!wiz.level))}`;
}

// Schritt „Geräte“ (Einfach und Standard): bei „Nur Maschinen“ wählt die App nur Maschinen, Kabelzug und Multipresse
function renderWizEquip() {
  const opt = (k, icon, title, text) => `<button class="split-opt cat ${wiz.equip === k ? 'on' : ''}" data-action="wiz-equip" data-k="${k}">
      <span class="cat-icon">${icon}</span><b>${title}</b><small>${text}</small></button>`;
  return `<div class="card wiz-q">
      <div class="wiz-q-head"><span class="wiz-q-icon" aria-hidden="true">🏋️</span><h2>Womit möchtest du trainieren?</h2></div>
      <p class="hint wiz-q-explain">Danach richtet die App die Übungsauswahl aus, beim automatisch erstellten Plan und bei den Vorschlägen zum Ersetzen. Einzelne Übungen kannst du später jederzeit tauschen.</p>
      ${opt('free', '🏋️', 'Freie Gewichte und Maschinen', 'Lang- und Kurzhanteln, Maschinen und Kabelzug. Die App nimmt je Muskelgruppe die passendste Übung.')}
      ${true ? opt('machine', '⚙️', 'Nur Maschinentraining', 'Nur Geräte mit geführter Bewegung, Kabelzüge und die Multipresse, keine Lang- und Kurzhanteln. Leichter zu lernen und gut für den Start.') : ''}
      ${opt('home', '🏠', 'Zu Hause', 'Mit dem, was du daheim hast: Kurzhanteln, Kettlebells, Widerstandsbänder, Klimmzugstange oder ganz ohne Geräte. Als Nächstes trägst du deine Ausrüstung ein.')}
      ${typeof caliOn === 'function' && caliOn() ? `<button class="split-opt cat ${wiz.equip === 'cali' ? 'on' : ''}" data-action="wiz-equip" data-k="cali">
        <span class="cat-icon">🤸</span><b>Calisthenics</b><small>Training mit dem eigenen Körpergewicht, Schritt für Schritt bis zu Skills wie Muscle-up, Handstand und Front Lever.</small></button>` : ''}
    </div>${navRow(wizPrev(), wizGo(!!wiz.equip))}`;
}

/* --- Heim-Ausrüstung (Assistent und Plan-Reiter): data.home --- */
const DB_CHOICES = [1, 2, 2.5, 3, 4, 5, 6, 7, 7.5, 8, 9, 10, 11, 12, 12.5, 14, 15, 16, 17.5, 18, 20, 22, 22.5, 24, 25, 26, 27.5, 28, 30, 32, 32.5, 34, 35, 36, 40];
const KB_CHOICES = [4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 28, 32];
// v303: bei lb typische lb-Gewichte (gespeichert in kg, auf 3 Stellen gerundet)
const DB_CHOICES_LB = [2.5, 5, 7.5, 10, 12.5, 15, 17.5, 20, 22.5, 25, 27.5, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80];
const KB_CHOICES_LB = [10, 15, 18, 20, 25, 26, 30, 35, 40, 44, 45, 50, 53, 62, 70];
const lbKg = lb => Math.round(lb * LB_KG * 1000) / 1000;
const heqChoices = k => unitLb() ? (k === 'db' ? DB_CHOICES_LB : KB_CHOICES_LB).map(lbKg) : (k === 'db' ? DB_CHOICES : KB_CHOICES);
const homeData = () => {
  if (!data.home) data.home = { db: [], kb: [], bands: [], anchor: false, bar: false, bench: 0, dip: false };
  return data.home;
};
// Kurzfassung, z. B. „Kurzhanteln 2–20 kg (8 Gewichte) | Bänder leicht–stark mit Türanker | Klimmzugstange“
function homeSummary(h) {
  if (!h) return 'Noch nichts eingetragen, nur Übungen ohne Geräte.';
  const kg = l => l.length === 1 ? `${fmtNum(l[0])} kg` : `${fmtNum(l[0])}–${fmtNum(l[l.length - 1])} kg (${l.length} Gewichte)`;
  const srt = l => [...l].sort((a, b) => a - b);
  const parts = [];
  if ((h.db || []).length) parts.push(`Kurzhanteln ${kg(srt(h.db))}`);
  if ((h.kb || []).length) parts.push(`Kettlebells ${srt(h.kb).map(v => `${fmtNum(v)} kg`).join(' / ')}`);
  if ((h.bands || []).length) {
    const b = srt(h.bands);
    parts.push(`Bänder ${b.length > 1 ? `${BAND_LEVELS[b[0]]}–${BAND_LEVELS[b[b.length - 1]]}` : BAND_LEVELS[b[0]]}${h.anchor ? ' mit Türanker' : ''}`);
  }
  if (h.bar) parts.push('Klimmzugstange');
  if (h.bench) parts.push(h.bench >= 2 ? 'Flach- und Schrägbank' : 'Flachbank');
  if (h.dip) parts.push('Dip-Barren');
  return parts.length ? parts.join(' | ') : 'Keine Geräte, nur Übungen mit dem eigenen Körpergewicht.';
}
const homeExCount = h => Object.keys(HOME_EX).filter(n => homeOk(n, h)).length;

// Auswahlfenster: genaue Gewichte antippen (eigene dazu), Bänder, Stange, Bank, Dip-Barren
function homeEqHtml() {
  const h = homeData();
  const chip = (on, act, attrs, label) => `<button class="vchip ${on ? 'on' : ''}" data-action="${act}" ${attrs}>${label}</button>`;
  const weights = (k, choices0, title, hint) => {
    const choices = heqChoices(k);  // v303: kg oder lb
    const own = (h[k] || []).filter(v => !choices.includes(v));
    return `<div class="heq-block"><p class="lbl">${title}</p><p class="hint">${hint}</p>
      <div class="heq-grid">${[...choices, ...own].sort((a, b) => a - b).map(v =>
        chip((h[k] || []).includes(v), 'heq-w', `data-k="${k}" data-v="${v}"`, `${fmtNum(unitLb() ? Math.round(v / LB_KG * 10) / 10 : v)}`)).join('')}</div>
      <div class="heq-add"><input class="inp kg" type="text" inputmode="decimal" autocomplete="off" data-field="heq-${k}" placeholder="kg">
        <button class="btn" data-action="heq-add" data-k="${k}">+ anderes Gewicht</button>
        ${(h[k] || []).length ? `<button class="btn" data-action="heq-clear" data-k="${k}">Keine</button>` : ''}</div></div>`;
  };
  const flag = (k, label) => chip(!!h[k], 'heq-flag', `data-k="${k}"`, label);
  return `${weights('db', DB_CHOICES, '🏋️ Kurzhanteln: Welche Gewichte hast du?', 'Gewicht je Hantel in kg. Tipp alle an, die du einstellen bzw. greifen kannst. Die App schlägt nur diese vor.')}
    ${weights('kb', KB_CHOICES, '🔔 Kettlebells', 'Tipp die Gewichte an, die du hast.')}
    <div class="heq-block"><p class="lbl">🎗️ Widerstandsbänder</p><p class="hint">Welche Stärken hast du? Statt kg trägst du im Training die Bandstufe ein.</p>
      <div class="variants">${[1, 2, 3, 4].map(b => chip((h.bands || []).includes(b), 'heq-band', `data-v="${b}"`, BAND_LEVELS[b])).join('')}</div>
      ${(h.bands || []).length ? `<div class="variants">${flag('anchor', '🚪 Türanker (Band an der Tür befestigen)')}</div>` : ''}</div>
    <div class="heq-block"><p class="lbl">🧰 Weitere Ausrüstung</p>
      <div class="variants">${flag('bar', 'Klimmzugstange')}${flag('dip', 'Dip-Barren')}</div>
      <p class="hint">Hantelbank:</p>
      <div class="variants">${['Keine', 'Flachbank', 'Flach- und Schrägbank'].map((l, i) => chip((h.bench || 0) === i, 'heq-bench', `data-v="${i}"`, l)).join('')}</div></div>
    <p class="hint heq-sum">Damit gehen <b>${homeExCount(h)}</b> Übungen aus der Bibliothek. Stuhl, Sofa, Tisch und Treppe sind immer dabei.</p>
    ${(miss => miss.length ? `<p class="hint heq-miss">⚠️ Mit dieser Ausrüstung gibt es keine Übung für: <b>${miss.map(g => MUSCLES[g]).join(', ')}</b>.${(h.bands || []).length ? '' : ' Schon ein Widerstandsband hilft.'}</p>` : '')(PLAN_GROUPS.filter(g => !homeAvail(g)))}`;
}
// Wie viele Übungen gehen für eine Muskelgruppe mit der Ausrüstung?
const homeAvail = g => EXERCISE_LIST.filter(([n, , gr]) => gr === g && homeOk(n, data.home)).length;
// Tage einer Vorlage, die mit dieser Ausrüstung nur sehr wenige Übungen hätten
const homeThinDays = tpl => tpl.days.filter(([, , groups]) => groups.reduce((a, g) => a + Math.min(homeAvail(g), ['brust', 'lat', 'quadrizeps'].includes(g) ? 3 : 2), 0) <= 3).map(d => d[0]);
// Plan-Reiter (Plan „Zu Hause“): Kurzfassung mit „Ändern“
const homeEqCard = () => `<div class="card per-week home-eq-card">
    <p class="per-week-title">🏠 Deine Ausrüstung</p><p class="hint">${esc(homeSummary(data.home))}</p>
    <button class="btn outline" data-action="heq-open">Ausrüstung ändern</button></div>`;
function renderHomeEq() {
  return `<div class="card wiz-q">${homeEqHtml()}</div>
    <p class="hint explain">Gilt sofort für deine Pläne „Zu Hause“: Die App schlägt nur noch Gewichte vor, die du hast. Die Übungen im Plan bleiben.
      Tauschen kannst du sie im Trainingstag oder im Training über „⇄ Ersetzen“ (passende Übungen stehen dort vorn).</p>
    <button class="btn primary" data-action="heq-done">Fertig</button>`;
}
// Assistent: Schritt Ausrüstung
const renderWizHomeEq = () => `<div class="card wiz-q">
    <div class="wiz-q-head"><span class="wiz-q-icon" aria-hidden="true">🏠</span><h2>Was hast du zu Hause?</h2></div>
    <p class="hint wiz-q-explain">Die App wählt nur Übungen, die mit deiner Ausrüstung gehen, und schlägt nur Gewichte vor, die du wirklich hast.
      Ändern kannst du das später im Plan-Reiter.</p>
    ${homeEqHtml()}
  </div>${navRow(wizPrev(), wizNext())}`;

// Erster Schritt: Plan mit Steigerung der App oder eigenen Plan übernehmen
function renderWizMode() {
  const opt = (m, icon, title, text) => `<button class="split-opt cat ${wiz.mode === m ? 'on' : ''}" data-action="wiz-mode" data-m="${m}">
      <span class="cat-icon">${icon}</span><b>${title}</b><small>${text}</small></button>`;
  return `<div class="card wiz-q">
      <div class="wiz-q-head"><span class="wiz-q-icon" aria-hidden="true">🧭</span><h2>Wie möchtest du deinen Plan erstellen?</h2></div>
      <p class="hint wiz-q-explain">Die App kann einen Plan für dich zusammenstellen, oder du übernimmst einfach einen Plan, den du schon hast.</p>
      ${feat('tr-rir-input') ? `<p class="wiz-free-note">✏️ <b>Du legst dich mit nichts fest.</b> Alles, was du hier auswählst, kannst du später im Plan
        komplett ändern: Übungen, Reihenfolge, Sätze, Wiederholungen, Tank und Supersätze, dazu je Übung die Ausführung,
        z. B. einzelne Sätze mit Pause. Merkst du beim Training,
        dass dir etwas nicht passt, stellst du es einfach um.</p>` : ''}
      ${opt('app', '📈', 'Automatisch erstellter Plan', 'Die App erstellt mit deiner Hilfe automatisiert einen Plan, der auf dich abgestimmt ist und den du später immer weiter für dich komplett individualisieren kannst.')}
      ${opt('import', '📄', 'Plan aus Excel / Google Sheets', 'Dein Plan steht schon in einer Tabelle, z. B. vom Trainer? Die App liest Tage, Übungen, Sätze, Wiederholungen und Gewichte ein.')}
      ${opt('own', '✍️', 'Eigenen Plan übernehmen', 'Du hast schon einen Plan? Trag deine Tage und Übungen mit Sätzen × Wdh. ein.')}
    </div>${navRow(wizPrev(), wizGo(!!wiz.mode))}`;
}

// v360 (User): Ziel beim automatisch erstellten Plan, danach zwei Pfade
function renderWizGoal() {
  const opt = (k, icon, title, text) => `<button class="split-opt cat ${wiz.goal === k ? 'on' : ''}" data-action="wiz-goal" data-k="${k}">
      <span class="cat-icon">${icon}</span><b>${title}</b><small>${text}</small></button>`;
  return `<div class="card wiz-q">
      <div class="wiz-q-head"><span class="wiz-q-icon" aria-hidden="true">🎯</span><h2>Was ist dir wichtiger?</h2></div>
      <p class="hint wiz-q-explain">Danach richtet die App deinen Plan und die Fragen aus. Später im Plan lässt sich alles ändern.</p>
      ${opt('max', '💪', 'Bestmöglicher Muskelaufbau', 'Der optimale Plan nach aktuellen wissenschaftlichen Erkenntnissen. Du legst Trainingstage, Dauer, Aufteilung und Schwerpunkte fest, die App holt für deinen Muskelaufbau das Maximum heraus.')}
      ${opt('time', '⏱️', 'Optimale Ergebnisse für deinen Zeitaufwand', 'Nach dem Pareto-Prinzip: Mit deutlich weniger Aufwand bekommst du trotzdem gute Ergebnisse. Weniger Sätze, dafür intensiver, vor allem mit Übungen, die viele Muskeln auf einmal trainieren. Du beantwortest nur wenige Fragen, den Rest stellt die App passend für dich zusammen.')}
    </div>${navRow(wizPrev(), wizGo(!!wiz.goal))}`;
}

// v270 (User 2026-11-14): direkt nach der Auswahl – Steigerungslogik der App (vorausgewählt) oder immer derselbe Plan ohne Vorgaben.
// v360 (User): beim automatisch erstellten Plan (Ziel Muskelaufbau) eine Frage mit Normal / Mehr Volumen / Weniger Volumen / Keine
function renderWizProgChoice() {
  if (wiz.mode === 'app') return renderWizProgApp();
  const prog = wiz.ownProg || 'app';
  const src = wiz.mode === 'import' ? 'deine Tabelle' : wiz.mode === 'own' ? 'deinen eingetragenen Plan' : 'den Plan, den die App mit dir erstellt,';
  const opt = (k, icon, title, text) => `<button class="split-opt cat ${prog === k ? 'on' : ''}" data-action="wiz-prog-pick" data-k="${k}">
      <span class="cat-icon">${icon}</span><b>${title}</b><small>${text}</small></button>`;
  return `<div class="card wiz-q">
      <div class="wiz-q-head"><span class="wiz-q-icon" aria-hidden="true">📈</span><h2>Wie möchtest du dich steigern?</h2></div>
      <p class="hint wiz-q-explain">Du kannst ${src} einfach immer gleich trainieren oder die App übernimmt die Steigerung für dich.
        Beides lässt sich später im Plan jederzeit umstellen.</p>
      ${opt('app', '📈', 'Mit der Steigerungslogik der App (empfohlen)', `Die App arbeitet nach dem Prinzip des Progressive Overload: Im Training schlägt sie dir
        passende Steigerungen vor, in Zyklen mit leichten Deload-Wochen.${wiz.mode === 'app' ? '' : ' Deine Übungen, Sätze, Wiederholungen und Gewichte sind dabei der Start.'}`)}
      ${opt('own', '✍️', 'Immer den gleichen Plan, ohne Vorgaben', `Keine Zyklen, keine Deload-Wochen, keine Vorschläge. Im Training stehen deine Werte vom letzten Mal.
        Du steigerst selbst wie gewohnt, wenn du es für nötig oder sinnvoll hältst.`)}
    </div>${overloadHtml(prog === 'own')}
    <div class="row"><button class="btn" data-action="wiz-step" data-to="${wizPrev()}">Zurück</button>
      <button class="btn primary" data-action="wiz-prog-go">Weiter</button></div>`;
}
function renderWizProgApp() {
  const cur = wiz.ownProg === 'own' ? 'own' : ['high', 'low'].includes(wiz.style) && feat('wiz-style') ? wiz.style : 'mid';
  const opt = (k, title, text) => `<button class="split-opt freq-opt ${cur === k ? 'on' : ''}" data-action="wiz-prog-pick" data-k="${k}"><b>${title}</b><small>${text}</small></button>`;
  return `<div class="card wiz-q">
      <div class="wiz-q-head"><span class="wiz-q-icon" aria-hidden="true">📈</span><h2>Wie soll sich dein Plan steigern?</h2></div>
      ${feat('tr-rir-input') ? `<p class="hint wiz-q-explain">Die App arbeitet nach dem Prinzip des Progressive Overload: Von Woche zu Woche kommen Sätze dazu,
        der Tank wird kleiner, und im Training schlägt sie dir passende Steigerungen bei Gewicht und Wiederholungen vor. Dazwischen
        liegen leichte Deload-Wochen. Du kannst das später im Plan jederzeit umstellen.</p>`
        // v509 (Gesamtsimulation): Einfach ohne Fachbegriffe wie „Tank“
        : `<p class="hint wiz-q-explain">Die App steigert dich Schritt für Schritt: Von Woche zu Woche kommen Sätze dazu, und im Training
        schlägt sie dir passende Steigerungen bei Gewicht und Wiederholungen vor. Dazwischen liegen leichte Deload-Wochen. Du kannst das
        später im Plan jederzeit umstellen.</p>`}
      ${opt('mid', 'Normal (empfohlen)', feat('tr-rir-input') ? 'Sätze und Tank genau so, wie die App sie für deine Erfahrung berechnet.' : 'Sätze und Anstrengung genau so, wie die App sie für deine Erfahrung berechnet.')}
      ${feat('wiz-style') ? opt('high', 'Mehr Volumen, mehr im Tank', 'Jede Muskelgruppe bekommt 20 % mehr Arbeitssätze, dafür bleibt in jedem Satz 0,5 Wdh. mehr im Tank. Das Training dauert etwas länger, bleibt aber in dem Zeitrahmen, den du gleich wählst.')
        + opt('low', 'Weniger Volumen, näher am Muskelversagen', 'Jede Muskelgruppe bekommt 20 % weniger Arbeitssätze, dafür bleibt in jedem Satz 0,5 Wdh. weniger im Tank, mindestens aber 0,5. Das Training geht schneller, ist aber anstrengender.') : ''}
      ${opt('own', 'Keine automatische Steigerung', 'Keine Zyklen, keine Deload-Wochen, keine Vorschläge. Im Training stehen deine Werte vom letzten Mal, du steigerst selbst, wenn du es für sinnvoll hältst.')}
    </div>${overloadHtml(cur === 'own')}
    <div class="row"><button class="btn" data-action="wiz-step" data-to="${wizPrev()}">Zurück</button>
      <button class="btn primary" data-action="wiz-prog-go">Weiter</button></div>`;
}

// Eigener Plan: Übungen eines Tages mit Sätzen × Wdh. und optionalem Startgewicht
function renderWizOwnDay() {
  const d = wiz.own[wiz.oi];
  const num = (field, e, v, mode, ph = '') => `<input class="inp own-num" type="text" inputmode="${mode}" autocomplete="off"
    data-field="${field}" data-e="${e}" value="${esc(v)}" placeholder="${ph}">`;
  // Reihenfolge schon beim Eintragen ändern (User-Wunsch 2026-11-10): ↑/↓ je Übung, ✕ daneben
  const n = d.exercises.length;
  const rows = d.exercises.map((x, e) => `<div class="own-ex">
      <div class="own-ex-head"><span class="own-ex-no">Übung ${e + 1}</span>
        ${n > 1 ? `<button class="icon-btn" data-action="own-ex-move" data-e="${e}" data-d="-1" aria-label="Nach oben" ${e === 0 ? 'disabled' : ''}>↑</button>
        <button class="icon-btn" data-action="own-ex-move" data-e="${e}" data-d="1" aria-label="Nach unten" ${e === n - 1 ? 'disabled' : ''}>↓</button>` : ''}
        <button class="icon-btn danger" data-action="own-del-ex" data-e="${e}" aria-label="Übung entfernen">✕</button></div>
      <div class="ex-name-row">
        <input class="inp" type="text" data-field="own-name" data-e="${e}" autocomplete="off" autocorrect="off" spellcheck="false"
          value="${esc(exDisp(x.name))}" placeholder="Übung eintippen, z. B. Bank…">${libInfoBtn(x.name)}
      </div>
      <div class="suggest" hidden></div>
      <div class="own-nums">
        <label>Sätze${num('own-sets', e, x.sets, 'numeric')}</label><span class="own-x">×</span>
        <label>Wdh.${num('own-reps', e, x.reps, 'numeric')}</label>
        <label>kg${num('own-kg', e, x.kg, 'decimal', '–')}</label>
      </div>
    </div>`).join('');
  // Nicht alle Tage auf einmal (User-Wunsch 2026-11-10): Plan schon mit den fertigen Tagen speichern, Rest später
  const more = wiz.oi < wiz.own.length - 1;
  const last = !more;
  const later = !more ? '' : `<button class="btn outline" data-action="own-later">⏳ Weitere Tage später erstellen</button>
    <p class="hint">${wiz.resume ? 'Speichert die fertigen Tage im Plan.' : 'Speichert den Plan schon mit den fertigen Tagen. Du kannst sofort damit trainieren.'}
      Die übrigen Tage erstellst du, wann du magst: im Reiter Plan über „Jetzt weiter erstellen“.</p>`;
  return `<div class="card wiz-q">
      <p class="sub">Trainingstag ${wiz.oi + 1} von ${wiz.own.length}</p>
      <div class="wiz-q-head"><span class="wiz-q-icon" aria-hidden="true">📝</span><h2>Deine Übungen</h2></div>
      <p class="hint wiz-q-explain">Trag die Übungen so ein, wie du sie trainierst: Sätze × Wiederholungen und, wenn du magst, das Gewicht fürs erste Training.</p>
      ${wizMoreHint()}
      <label class="lbl">Name des Trainingstags
        <input class="inp" type="text" data-field="own-dayname" value="${esc(d.name)}"></label>
      ${rows}
      <button class="btn outline" data-action="own-add-ex">+ Übung hinzufügen</button>
    </div>
    <div class="row"><button class="btn" data-action="own-prev">Zurück</button>
      <button class="btn primary" data-action="own-next">${wiz.resume && last ? 'Speichern' : 'Weiter'}</button></div>
    ${later}`;
}

// Eingetragene Übungen eines Tages (Text) -> Plan-Übungen. app = mit Steigerung der App: „Max. bei 10 Wdh.“ aus Gewicht × Wdh.
// geschätzt (etwa 2 Wdh. im Tank), sofern noch nichts bekannt ist – und auf frisch umgerechnet (Vorermüdung an seiner Stelle im Tag)
function ownExercises(d, app) {
  const int = (s, def, max) => Math.min(max, Math.max(1, Math.round(parseNum(s) || def)));
  const list = d.exercises.filter(e => e.name.trim()).map(e => {
    const sets = int(e.sets, 3, 20), reps = int(e.reps, 10, 50), kg = parseNum(e.kg), name = e.name.trim();
    const max10 = !app ? null : kg != null && knownMax10(name) == null ? Math.round(kg / repFactor(reps + 2) * 2) / 2 : knownMax10(name);
    return withDefaults({ id: uid(), name, sets, setsEnd: sets, reps, startWeight: kg, max10 });
  });
  if (app) {
    const fl = list.map(e => ({ name: e.name, n: e.sets }));
    list.forEach((e, i) => { const f = preFatigue(fl, i); if (e.max10 != null && f && knownMax10(e.name) == null) e.max10 = Math.round(e.max10 / (1 - f) * 2) / 2; });
  }
  return list;
}

// Tage ohne Übungen im aktiven Plan („noch zu erstellen“)
const openDays = (p = activePlan()) => p ? p.days.filter(d => !d.exercises.some(e => e.name.trim())) : [];

// Offene Tage weiter erstellen: selbst eingetragene Pläne mit demselben Formular wie beim Erstellen, sonst der Trainingstag-Editor
function ownResume(id) {
  const plan = activePlan();
  const open = openDays(plan);
  if (!open.length) return;
  if (!plan.byHand) { go('day', { id: id || open[0].id }); return; }
  wiz = {
    step: 'ownday', mode: 'own', resume: plan.id, name: plan.name, level: plan.level || null, ownProg: plan.own ? 'own' : 'app',
    equip: plan.equip || 'free', own: open.map(d => ({ id: d.id, name: d.name, exercises: [ownBlank()] })),
    oi: Math.max(0, open.findIndex(d => d.id === id)),
  };
  go('wizard');
}

// Weiter erstellte Tage in den Plan übernehmen (leere bleiben offen)
function ownResumeSave() {
  const plan = data.plans.find(p => p.id === wiz.resume);
  let n = 0;
  for (const d of wiz.own) {
    const day = plan && plan.days.find(x => x.id === d.id);
    const ex = day ? ownExercises(d, !plan.own) : [];
    if (!ex.length) continue;
    day.exercises = ex;
    day.name = d.name.trim() || day.name;
    n++;
  }
  const left = openDays(plan).length;
  saveData();
  wiz = null;
  toast(n ? `${n} Trainingstag${n === 1 ? '' : 'e'} gespeichert ✔${left ? ` | noch ${left} offen` : ''}` : 'Keine Übungen eingetragen, nichts geändert');
  go('plan');
}

// Hinweis im Plan-Reiter: Tage, die noch erstellt werden müssen
function pendingDaysHtml() {
  if (!hasActivePlan()) return '';
  const p = activePlan(), open = openDays(p);
  if (!open.length) return '';
  const k = open.length;
  return `<div class="card pending-days"><p class="per-week-title">⏳ Noch ${k} Trainingstag${k === 1 ? '' : 'e'} zu erstellen</p>
    <p class="hint">${open.map(d => `„${esc(d.name)}“`).join(', ')} ${k === 1 ? 'hat' : 'haben'} noch keine Übungen. Bis dahin trainierst du
      mit den fertigen Tagen${p.own ? '' : '. Eine Woche gilt als geschafft, sobald die fertigen Tage dran waren'}.</p>
    <button class="btn primary" data-action="own-resume">✍️ Jetzt weiter erstellen</button></div>`;
}

// Eigener Plan: Name und speichern
function renderWizOwnName() {
  const count = d => d.exercises.filter(e => e.name.trim()).length;
  const list = wiz.own.map(d => `<li><b>${esc(d.name || 'Trainingstag')}</b> | ${count(d) ? `${count(d)} Übung${count(d) === 1 ? '' : 'en'}` : '⏳ später erstellen'}</li>`).join('');
  const open = wiz.own.filter(d => !count(d)).length;
  const prog = wiz.ownProg || 'own';
  const opt = (k, icon, title, text) => `<button class="split-opt cat ${prog === k ? 'on' : ''}" data-action="wiz-own-prog" data-k="${k}">
      <span class="cat-icon">${icon}</span><b>${title}</b><small>${text}</small></button>`;
  return wizCard('✏️', 'Fast geschafft: Wie möchtest du trainieren?',
    'Übungen, Sätze und Wdh. kannst du später jederzeit im Plan-Reiter anpassen.',
    `<p class="hint prog-sum">Steigerung: ${prog === 'app' ? 'mit der Steigerungslogik der App' : 'ohne Vorgaben, du steigerst selbst'}
        <button class="link-btn" data-action="wiz-own-prog" data-k="${prog === 'app' ? 'own' : 'app'}">ändern</button></p>
      ${prog === 'app' ? `<p class="lbl">Deine Trainingserfahrung</p><div class="variants">${Object.entries(LEVELS).map(([k, l]) =>
        `<button class="vchip ${wiz.level === k ? 'on' : ''}" data-action="wiz-own-level" data-k="${k}">${l.icon} ${l.label}</button>`).join('')}</div>
        <p class="hint">Bestimmt, wie schnell die App steigert (und bei Neulingen und Einsteigern: nie unter 8 Wdh.).
          Hast du ein Gewicht eingetragen, schätzt die App daraus dein „Max. bei 10 Wdh.“, mit dem Abzug für die Vorermüdung, wenn die Übung im Tag weiter hinten steht.</p>` : ''}
      <label class="lbl">Name des Plans
        <input class="inp" type="text" data-field="wiz-name" value="${esc(wiz.name)}"></label>
      <ul class="own-sum">${list}</ul>
      ${open ? `<p class="hint">⏳ ${open === 1 ? '1 Tag erstellst' : `${open} Tage erstellst`} du später im Reiter Plan über „Jetzt weiter erstellen“.
        Bis dahin trainierst du mit den fertigen Tagen.</p>` : ''}
      <button class="btn primary" data-action="wiz-commit-own">Plan speichern</button>`, false);
}

// Schritt „Trainings pro Woche“: bestimmt, welche Vorlagen vorgeschlagen werden
function renderWizSessions() {
  if (wiz.mode === 'own') {
    return `<div class="card wiz-q">
        <div class="wiz-q-head"><span class="wiz-q-icon" aria-hidden="true">📆</span><h2>Wie viele Trainingstage hat dein Plan?</h2></div>
        <p class="hint wiz-q-explain">Gemeint sind verschiedene Trainingstage, z. B. Push, Pull und Beine = 3.</p>
        <div class="sessions-grid">${[1, 2, 3, 4, 5, 6].map(n => `<button class="sessions-opt ${(wiz.ownN || wiz.own.length) === n ? 'on' : ''}"
          data-action="wiz-sessions" data-n="${n}"><b>${n}</b><small>${n === 1 ? 'Tag' : 'Tage'}</small></button>`).join('')}</div>
      </div>${navRow(wizPrev(), wizGo(!!(wiz.ownN || wiz.own.length)))}`;
  }
  // Experte: keine Empfehlung – wer so lange trainiert, weiß selbst, wie oft es passt
  const [lo, hi] = appMode() === 'x' ? [0, -1] : wizLevel().days;
  return `<div class="card wiz-q">
      <div class="wiz-q-head"><span class="wiz-q-icon" aria-hidden="true">📆</span><h2>Wie viele Tage pro Woche möchtest du trainieren?</h2></div>
      <p class="hint wiz-q-explain">${wizTimePath() ? 'Bei mehr Tagen pro Woche werden die einzelnen Trainings kürzer.' : 'Danach schlägt dir die App passende Pläne vor.'}${hi >= lo ? ` Als ${wizLevel().label} sind <b>${lo}–${hi} Trainings
        pro Woche</b> ideal (markiert).` : ''} Wähle lieber eine Zahl, die du auch auf Dauer schaffst.</p>
      <div class="sessions-grid">${(wizTimePath() ? [1, 2, 3, 4, 5] : [1, 2, 3, 4, 5, 6]).map(n => `<button class="sessions-opt ${wiz.sessions === n ? 'on' : ''} ${n >= lo && n <= hi ? 'rec' : ''}"
        data-action="wiz-sessions" data-n="${n}"><b>${n}</b><small>${n === 1 ? 'Tag' : 'Tage'}</small>${n >= lo && n <= hi ? '<em>empfohlen</em>' : ''}</button>`).join('')}</div>
    </div>${needsCoach() ? coachNote() : ''}${navRow('level', wizGo(!!wiz.sessions))}`;
}

// Wie oft kommen die großen Muskelgruppen pro Woche dran? Schnitt über Brust, Rücken, Schultern und Beine (nur die, die
// der Plan trainiert); Wechsel-Pläne: Tage × Trainings ÷ Tage. Abgerundet auf halbe: ab 2 optimal, 1,5 okay, darunter
// nicht so optimal (User-Vorgabe 2026-11-04: nur den Schnitt angeben, nicht je Muskelgruppe)
const MAIN_REGIONS = [['Brust', ['brust']], ['Rücken', ['lat']], ['Schultern', ['schulter_seite']], ['Beine', ['quadrizeps', 'beinbeuger']]];
function splitFreq(s) {
  const factor = s.rotate ? s.rotate / s.days.length : 1;
  const per = g => s.days.filter(d => d[2].includes(g)).length * factor;
  const vals = [];
  for (const [, gs] of MAIN_REGIONS) {
    const present = gs.filter(g => s.days.some(d => d[2].includes(g)));
    if (present.length) vals.push(present.reduce((a, g) => a + per(g), 0) / present.length);
  }
  const avg = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
  return Math.floor(avg * 2 + 1e-9) / 2;
}
const freqRank = f => f >= 2 ? 0 : f >= 1.5 ? 1 : 2;

// Schritt „Vorlage“: passende Vorlagen zur Zahl der Trainings, dazu „Eigene Aufteilung“
function renderWizSplit() {
  const n = wiz.sessions;
  // optimal (Ø mind. 2×) zuerst, dann okay (1,5×), dann der Rest
  const list = splitsFor(n).map((s, i) => [s, i]).sort((a, b) => freqRank(splitFreq(a[0])) - freqRank(splitFreq(b[0])) || a[1] - b[1]).map(x => x[0]);
  const freqLine = s => {
    const f = splitFreq(s), txt = `Ø ${fmtNum(f)}× pro Woche je Muskel`;
    return f >= 2 ? `<span class="freq-ok">✓ ${txt}: optimal</span>` : f >= 1.5 ? `<span class="freq-mid">${txt}: okay</span>`
      : `<span class="freq-bad">${txt}: nicht so optimal</span>`;
  };
  const catOf = s => SPLIT_CATS.find(c => c.tag === s.tag) || {};
  const simpleOnly = wizLevel().tags
    ? `<p class="hint">Für den Anfang schlägt die App nur Ganzkörper-Pläne, 2er-Splits und die Klassiker vor. Damit lernst du die Übungen am schnellsten.${list.length ? '' : ` Für ${n} Trainings pro Woche gibt es dafür keine Vorlage. Wähle eine andere Zahl oder stelle deine Tage selbst zusammen.`}</p>`
    : '';
  return wizCard('🗂️', `Pläne für ${n} Training${n === 1 ? '' : 's'} pro Woche`,
    `Jede Vorlage bringt fertige Trainingstage mit passenden Muskelgruppen mit. Im Laufe des Assistenten kannst du alles anpassen. Oder du stellst deine Trainingstage selbst zusammen.
      <br><b>💡 Tipp:</b> Am meisten bringt es, jeden Muskel <b>mindestens 2× pro Woche</b> zu trainieren, im Schnitt 1,5× (z. B. Pläne „im Wechsel“) ist auch okay. Gerade wenn du nicht so oft ins Training
      gehen kannst, sind deshalb Pläne besser, bei denen jeder Muskel an mehreren Tagen dran ist (z. B. Ganzkörper oder Ober-/Unterkörper),
      statt Pläne, bei denen jede Muskelgruppe nur einen eigenen Tag hat. Solche Vorlagen stehen oben.`,
    simpleOnly + list.map(s => `<button class="split-opt cat ${wiz.split === s.id ? 'on' : ''}" data-action="wiz-split" data-id="${s.id}">
      <span class="cat-icon">${catOf(s).icon || '📋'}</span><b>${s.label}</b>
      <span class="opt-keep">${freqLine(s)}${(thin => thin.length  // v421: Bewertung und Warnung immer sichtbar, Details nur bei der gewählten Vorlage
        ? `<br><span class="freq-bad">⚠️ Mit deiner Ausrüstung wäre ${thin.map(x => `„${x}“`).join(', ')} sehr kurz, besser Ganzkörper oder Ober-/Unterkörper</span>` : '')(wizHome() ? homeThinDays(s) : [])}</span>
      <small>${s.tag} | ${s.days.map(d => d[0]).join(' | ')}${s.note ? `<br>${s.note}` : ''}</small>
    </button>`).join('') +
    (feat('wiz-custom') ? `<button class="split-opt cat ${wiz.cat === 'custom' ? 'on' : ''}" data-action="wiz-custom">
      <span class="cat-icon">🛠️</span><b>Eigene Aufteilung</b><small>Trainingstage selbst zusammenstellen</small></button>` : ''), wizGo(!!(wiz.split || wiz.cat === 'custom')));
}

// v355 (User): Mobility vor dem Training. v358 (User-Wunsch): Regler 0–3 statt ja/nein (0 = selbst hinzufügen, 1–3 = 2/4/6 Übungen je Tag)
const wizMobL = () => mobLevel({ mob: wiz.mob });
// v375 (User-Wunsch 2026-11-24): Hilfsmittel für Mobility, vorausgewählt nach Studio oder Heim-Ausrüstung
function wizMobEqHtml() {
  if (!wiz.mobEq) wiz.mobEq = [...(mobEqSet() || [])];  // v404 (User 2026-11-26): erst nichts ausgewählt, man tippt an, was man hat
  return `<div class="wiz-mob-eq"><p class="lbl">Welche Hilfsmittel hast du dafür?</p>
      <p class="hint">Dann nutzt die App auch Übungen mit Band, Rolle oder Stab, im Training und in einer eigenen Mobility-Einheit.</p>
      ${mobEqChips(wiz.mobEq, 'wiz-mob-eq')}</div>`;
}
const wizMobEqSave = () => { if (wiz && Array.isArray(wiz.mobEq)) data.mobEq = [...wiz.mobEq]; };
function renderWizMob() {
  const l = wizMobL();
  return wizCard('🤸', 'Mobility vor dem Training?',
    `Ein paar Mobility-Übungen vor dem Training machen Gelenke und Muskeln für die Bewegungen des Tages bereit, z. B. Hüfte und
      Sprunggelenke vor Kniebeugen oder die Schultern vor dem Bankdrücken. Stell ein, wie viel die App dir vorschlagen soll.
      Sie rechnet etwa ${MOB_MIN} Minute je Übung in die Trainingszeit ein.`,
    `<div class="wiz-weeks-slider wiz-mob-slider">
        <p class="wiz-weeks-val"><b id="wiz-mob-n">${mobCountText(l)}</b></p>
        <input type="range" class="wiz-range" min="0" max="3" step="1" value="${l}" data-field="wiz-mob-range" aria-label="Umfang des Mobility-Vorschlags">
        <div class="wiz-range-scale" aria-hidden="true">${MOB_LEVELS.map(([label, n]) => `<span>${n}<small>${label}</small></span>`).join('')}</div>
      </div>
      <p class="hint" id="wiz-mob-info">${mobLevelText(l)}</p>
      ${wizMobEqHtml()}
      <p class="hint">Im Plan kannst du die Übungen jedes Tages ändern, selbst welche aus der Bibliothek auswählen, mit Erklärung und wofür sie gut sind,
        und die Stufe jederzeit umstellen.</p>${wizTimePath() ? `<p class="hint">Mit „Plan erstellen“ wählt die App eine passende Aufteilung und die Übungen.
        Danach siehst du deinen Plan und kannst einzelne Übungen ersetzen.</p>` : ''}`, wizTimePath() ? { action: 'wiz-time-go', label: 'Plan erstellen' } : true);
}

const wizSsHtml = () => wizSsAsk() ? `<div class="card wiz-ss"><p><b>🔗 Supersätze nutzen, um Zeit zu sparen?</b></p>
      <p class="hint">Bei einem Supersatz trainierst du zwei Übungen im Wechsel (z. B. Brust und Rücken oder Bauch und Waden) mit
        2 Minuten Pause nach jedem Satz (zwei Isolationsübungen: 90 Sekunden) statt 2 bis 4 Minuten. So passen mehr Sätze in die
        gleiche Zeit. Dafür müssen beide Geräte gleichzeitig frei sein; im Training geht es jederzeit auch „heute einzeln“.</p>
      <div class="seg two"><button class="${wiz.ss ? 'on' : ''}" data-action="wiz-ss" data-v="1">Ja, wo es Zeit spart</button>
        <button class="${wiz.ss ? '' : 'on'}" data-action="wiz-ss" data-v="0">Nein, alles einzeln</button></div></div>` : '';

// Schritt „Trainingsdauer“ (v371: Zeitrahmen, in beiden Pfaden gleich): Rahmen in der längsten Woche -> Sätze pro Training
function renderWizTime() {
  const tp = wizTimePath();
  const opt = ([lo, hi]) => `<button class="split-opt freq-opt ${wiz.timeMax === hi ? 'on' : ''}" data-action="wiz-time" data-m="${hi}">
      <b>${lo} bis ${hi} Minuten</b><small>reine Trainingszeit, etwa ${TIME_SETS[hi][0]} bis ${TIME_SETS[hi][1]} Sätze pro Training</small></button>`;
  return wizCard('⏱️', 'Wie viel Zeit hast du pro Training?',
    `Gemeint ist die reine Trainingszeit: deine Arbeitssätze mit den Pausen dazwischen. ${tp ? `Wähle, was realistisch in deinen Alltag passt.
      Trainierst du nur 1 bis 3 Mal pro Woche, darf es gern auch etwas länger sein.` : `Gemeint ist die längste Woche am Ende des Zyklus.
      Am Anfang des Zyklus sind die Trainings kürzer, weil von Woche zu Woche Sätze dazukommen.`} Der Rahmen ist eine Richtschnur:
      In der letzten Trainingswoche darf es auch mal etwa ${TIME_TOL_LAST} Minuten länger dauern, und kürzer als ${TIME_FLOOR} Minuten wird kein Training.`,
    // v372 (User 2026-11-24): reine Trainingszeit deutlich machen, Aufwärmen & Co. extra
    `<p class="auto-info wiz-time-extra">⏱ Plane zusätzlich etwa ${TIME_EXTRA} Minuten ein: für Aufwärmen, Mobility, Umziehen und
      Wartezeiten am Gerät. Die Startseite zählt Aufwärmen und Mobility schon mit und zeigt deshalb etwas mehr an.</p>` +
    TIME_RANGES.map(opt).join('') +
    `<button class="split-opt freq-opt ${wiz.timeMax === 0 ? 'on' : ''}" data-action="wiz-time" data-m="0">
      <b>Länger als 90 Minuten</b><small>Ohne Zeitgrenze: Jede Muskelgruppe bekommt ihre vorgesehenen Sätze. Am Ende des Zyklus kann ein Training dann deutlich über 90 Minuten dauern, höchstens aber etwa ${TIME_NO_LIMIT / 60} Stunden.</small></button>`,
    true,
    wizSsHtml() +
    `<p class="hint">Gekürzt werden zuerst die kleinen Muskelgruppen${tp ? '' : ', dein Schwerpunkt zuletzt'}. Hast du an einem Tag einmal weniger Zeit,
      hilft „⏱ Wenig Zeit?“ auf der Startseite.</p>${wizNext() || tp ? '' : '<button class="btn primary" data-action="wiz-quick">Plan erstellen</button>'}`);
}


// Schritt „Häufigkeit“: jeden Tag 1× (mehr Abwechslung) oder halb so viele Tage je 2× (einfacher)
function renderWizFreq() {
  const custom = wiz.cat === 'custom';
  const opt = (n, title, text) => `<button class="split-opt freq-opt ${wiz.perWeek === n ? 'on' : ''}" data-action="wiz-freq" data-n="${n}">
      <b>${title}</b><small>${text}</small></button>`;
  if (custom) {
    const n = wiz.days.length;
    const fits = k => wiz.sessions === n * k ? `: passt zu deinen ${wiz.sessions} Trainings pro Woche` : '';
    return wizCard('🔁', 'Wie oft pro Woche trainierst du jeden Tag?',
      `Du hast ${n} Trainingstag${n === 1 ? '' : 'e'} zusammengestellt${wiz.sessions ? ` und möchtest ${wiz.sessions}× pro Woche trainieren` : ''}. Die Sätze pro Woche bleiben gleich. Bei 2× werden sie auf doppelt so viele Trainings verteilt.`,
      opt(1, `1× pro Woche: ${n} Training${n === 1 ? '' : 's'}`, `Jeder deiner Tage kommt einmal pro Woche dran${fits(1)}.`) +
      opt(2, `2× pro Woche: ${n * 2} Trainings`, `Jeder deiner Tage kommt zweimal pro Woche dran, die Tage wiederholen sich der Reihe nach${fits(2)}.`));
  }
  const tpl = SPLITS.find(s => s.id === wiz.split);
  const all = tpl.days.map(d => d[0]), half = halfNames(tpl.id);
  return wizCard('🔁', 'Abwechslung oder Wiederholung?',
    `Beide Varianten haben <b>${all.length} Trainings pro Woche</b> und dasselbe Wochenvolumen (gleich viele Sätze pro Muskelgruppe). Sie unterscheiden sich nur darin, wie viele <b>verschiedene</b> Trainingstage es gibt.`,
    opt(1, `Mehr Abwechslung: ${all.length} verschiedene Tage`,
      `${all.join(' | ')}<br>Jeder Tag kommt 1× pro Woche dran. <strong>Was ist an den Tagen gleich?</strong> Zusammengehörige Tage, z. B. ${esc(all[0])} und ${esc(all[half.length] || all[1])},
        trainieren dieselben Muskelgruppen mit gleich vielen Sätzen. Die App setzt anfangs auch dieselben Übungen ein.
        <strong>Was ist anders?</strong> Es sind zwei eigenständige Trainingstage:
        <ul class="int-list"><li><strong>andere Übungen möglich:</strong> Am zweiten Tag kannst du Übungen austauschen, z. B. am ersten Bankdrücken mit
          der Langhantel, am zweiten Schrägbankdrücken mit Kurzhanteln (in der Übungsvorschau mit „⇄ Ersetzen“ oder später im Plan)</li>
        <li><strong>Wiederholungsbereich:</strong> Am Ende kannst du festlegen, dass ein Tag im niedrigen Wdh.-Bereich (weniger Wdh., mehr
          Gewicht) und der andere im hohen Wdh.-Bereich trainiert wird (mehr Wdh., weniger Gewicht)</li>
        <li><strong>eigener Verlauf:</strong> Die App merkt sich für jeden Tag getrennt, was du geschafft hast, und steigert jeden Tag für sich</li></ul>`) +
    opt(2, `Unkompliziert: ${half.length} Tag${half.length === 1 ? '' : 'e'}, je 2× pro Woche`,
      `${half.join(' | ')}<br>Es gibt nur halb so viele Trainingstage, jeder kommt <strong>2× pro Woche</strong> dran, beide Male mit denselben
        Übungen, Sätzen und demselben Wiederholungsbereich. Du trainierst die Tage der Reihe nach durch und musst dir weniger merken.
        Beim 2. Mal in der Woche richtet sich die App nach deinem 1. Training dieser Woche. Einzelne Übungen kannst du trotzdem
        jederzeit austauschen und alles nach Belieben anpassen.`));
}

// Schritt „Trainingstage“: Vorlage prüfen bzw. eigene Tage zusammenstellen
function renderWizDays() {
  const custom = wiz.cat === 'custom';
  let body = '';
  if (custom) {
    const lib = dayLibrary();
    body += `<p class="lbl chips-title">Vorhandene Trainingstage</p>
      <div class="group-chips">${lib.map((t, i) =>
        `<button class="gchip" data-action="wiz-lib-add" data-i="${i}">+ ${esc(t.name)}</button>`).join('')}</div>`;
    const own = data.dayTemplates;
    if (own.length) {
      body += `<p class="lbl chips-title">Selbst erstellt</p><ul class="list reorder">${own.map(t => `<li class="bw-row">
        <span>${esc(t.name)} <small class="hint">| ${t.groups.map(g => MUSCLES[g]).join(', ')}</small></span>
        <button class="icon-btn danger" data-action="wiz-lib-del" data-id="${t.id}" aria-label="Löschen">✕</button></li>`).join('')}</ul>`;
    }
    const nd = wiz.newDay;
    body += `<div class="new-day"><p class="lbl chips-title">Neuen Trainingstag erstellen</p>
      <input class="inp" type="text" data-field="wiz-newday-name" placeholder="Name, z. B. Rücken/Bizeps" value="${esc(nd.name)}">
      <div class="group-chips">${PLAN_GROUPS.map(g =>
        `<button class="gchip ${nd.groups.includes(g) ? 'on' : ''}" data-action="wiz-newday-group" data-g="${g}">${MUSCLES[g]}</button>`).join('')}</div>
      <div class="row"><button class="btn primary" data-action="wiz-newday-save">Trainingstag speichern und hinzufügen</button></div>
      <p class="hint">Wird dauerhaft gespeichert und steht später wieder zur Auswahl.</p></div>`;
  }
  let days = `<h2 class="wiz-days-title">Trainingstage im neuen Plan (${wiz.days.length})</h2>`;
  if (!wiz.days.length) days += '<p class="hint">Noch keine Tage. Oben einen vorhandenen Tag antippen oder einen neuen erstellen.</p>';
  wiz.days.forEach((d, di) => { days += dayCard(d, di, custom); });
  const freq = wiz.rotate ? ` Die Tage wechseln sich ab: ${wiz.rotate} Trainings pro Woche, jeder Tag im Schnitt ${fmtNum(round1(wiz.perWeek))}× pro Woche.`
    : wiz.perWeek > 1 ? ' Jeder Tag wird 2× pro Woche trainiert.' : '';
  return wizCard('📋', custom ? 'Deine Trainingstage' : 'Passen die Trainingstage?',
    (custom
      ? 'Tippe vorhandene Tage an oder erstelle neue. Für jeden Tag legst du fest, welche Muskelgruppen trainiert werden. In welchem Wiederholungsbereich die Tage trainiert werden, fragt die App am Ende, wenn dein Plan fertig ist.'
      : 'So sieht dein Plan aus. Du kannst Namen und Muskelgruppen jedes Tages ändern oder einfach weiter. In welchem Wiederholungsbereich die Tage trainiert werden, fragt die App am Ende, wenn dein Plan fertig ist.') + freq,
    body, true, days);
}

// Schritt „Name“ (Zykluslänge und Deload kommen am Ende, siehe renderWizDeload)
function renderWizBasics() {
  return wizCard('✏️', 'Wie soll dein Plan heißen?',
    'Der Name hilft dir, deine Pläne später auseinanderzuhalten. Du kannst ihn jederzeit ändern. Wie lang ein Zyklus ist und wie der Deload abläuft, legst du ganz am Ende fest, wenn dein Plan fertig ist.',
    `<label class="lbl">Name des Plans
        <input class="inp" type="text" data-field="wiz-name" value="${esc(wiz.name)}"></label>`);
}

// Am Ende (Plan ist fertig): niedrigen und hohen Wdh.-Bereich abwechseln oder alle Tage gleich?
// v402: Schritt „Deine Trainingstage“ – wie viele verschiedene Tage (Paar-Vorlagen, eigene Aufteilung) und Wiederholungsbereich, mit Vorschau der Woche
const wizDaysetFreq = () => { if (wiz.cat === 'custom') return true; const t = SPLITS.find(s => s.id === wiz.split); return !!(t && t.pairs && feat('wiz-freq')); };
function renderWizDayset() {
  const custom = wiz.cat === 'custom', freq = wizDaysetFreq(), ask = wizIntAsk();
  const fopt = (n, title, text) => `<button class="split-opt freq-opt ${wiz.perWeek === n ? 'on' : ''}" data-action="wiz-freq" data-n="${n}"><b>${title}</b><small>${text}</small></button>`;
  let a = '';
  if (freq && custom) {
    const n = wiz.days.length;
    a = fopt(1, `1× pro Woche: ${n} Training${n === 1 ? '' : 's'}`, 'Jeder deiner Tage kommt einmal pro Woche dran.')
      + fopt(2, `2× pro Woche: ${n * 2} Trainings`, 'Jeder deiner Tage kommt zweimal pro Woche dran, die Tage wiederholen sich der Reihe nach. Die Sätze pro Woche bleiben gleich.');
  } else if (freq) {
    const tpl = SPLITS.find(s => s.id === wiz.split), all = tpl.days.map(d => d[0]), half = halfNames(tpl.id);
    a = fopt(1, `Mehr Abwechslung: ${all.length} verschiedene Tage`, 'Jeder Tag kommt 1× pro Woche dran. Zusammengehörige Tage trainieren dieselben Muskeln mit gleich vielen Sätzen, du kannst dort aber andere Übungen und einen anderen Wiederholungsbereich wählen.')
      + fopt(2, `Unkompliziert: ${half.length} Tag${half.length === 1 ? '' : 'e'}, je 2× pro Woche`, 'Halb so viele Tage, jeder kommt 2× pro Woche mit denselben Übungen dran. Du musst dir weniger merken.');
  }
  const mode = wizIntMode(), alt = wizAltPossible();
  const r = (int, kind) => repRanges(needsCoach())[int][kind].join('–');
  const reps = int => `Grundübungen ${r(int, 'compound')}, normale Übungen ${r(int, 'normal')}, Assistenzübungen ${r(int, 'assist')} Wdh.`;
  const seg = !ask ? '' : `<p class="lbl">Wiederholungsbereich</p>
    <div class="seg three">${[['alt', 'Abwechselnd'], ['heavy', 'Alle niedrig'], ['light', 'Alle hoch']].map(([m, l]) =>
      `<button class="${mode === m ? 'on' : ''}" data-action="wiz-int" data-m="${m}" ${m === 'alt' && !alt ? 'disabled' : ''}>${l}${m === 'alt' && alt ? ' <small>(empfohlen)</small>' : ''}</button>`).join('')}</div>
    ${alt ? '' : `<p class="hint nut-small">${freq && wiz.perWeek === 2 ? 'Abwechseln geht nur mit verschiedenen Tagen für dieselben Muskeln. Wähle dafür oben „Mehr Abwechslung“.'
      : 'Abwechseln geht hier nicht, weil jede Muskelgruppe nur an einem Tag pro Woche dran ist.'}</p>`}
    ${mode === 'alt' ? `<p class="hint nut-small"><span>Niedrig:</span> ${reps('heavy')}</p><p class="hint nut-small"><span>Hoch:</span> ${reps('light')}</p>` : `<p class="hint nut-small">${reps(mode)}</p>`}
    <details class="tech-info"><summary>ⓘ Was ist der Unterschied?</summary>
      <p><b>Niedrige Wdh.:</b> mehr Gewicht, weniger Wiederholungen. Größter Fokus auf Kraft, kürzere Sätze, weniger Brennen. Bei viel Gewicht kommt es besonders auf saubere Technik an.</p>
      <p><b>Hohe Wdh.:</b> weniger Gewicht, mehr Wiederholungen. Gut zum Lernen der Technik, baut genauso Muskeln auf, solange du nah ans Muskelversagen gehst. Die Sätze dauern länger und brennen mehr.</p>
      <p><b>Abwechselnd:</b> Muskelgruppen, die mehrmals pro Woche dran sind, trainierst du einmal im niedrigen und einmal im hohen Bereich. So bekommst du beides und mehr Abwechslung, arbeitest dafür aber pro Übung mit zwei Gewichten (die App rechnet sie dir aus).</p>
      <p>Intensiv sind alle drei gleich: Sätze und Wiederholungen im Tank sind dieselben.</p></details>`;
  const ints = wizDayIntensities();
  const prev = `<p class="lbl">So sieht deine Woche aus</p><ul class="dayset-prev">${wiz.days.map((d, i) =>
      `<li><b>${esc(d.name.replace(INT_NAME_RE, '').trim() || 'Tag ' + (i + 1))}</b>${ask ? ` <span class="hint">· ${INT_NAME[ints[i]]}</span>` : ''}</li>`).join('')}</ul>
    ${wiz.perWeek === 2 ? '<p class="hint nut-small">Jeder Tag kommt 2× pro Woche dran.</p>' : ''}`;
  return wizCard('🗓️', 'Deine Trainingstage', ask
      ? 'Lege fest, wie viele verschiedene Trainingstage dein Plan hat und in welchem Wiederholungsbereich du trainierst. Unten siehst du sofort, wie deine Woche aussieht. Im Plan-Reiter lässt sich der Bereich später je Tag ändern.'
      : 'Lege fest, wie viele verschiedene Trainingstage dein Plan hat. Unten siehst du sofort, wie deine Woche aussieht.',
    (a ? `<p class="lbl">Wie viele verschiedene Tage?</p>${a}` : '') + seg + prev);
}

function renderWizInt() {
  const mode = wizIntMode();
  const alt = wizAltPossible();
  const r = (int, kind) => repRanges(needsCoach())[int][kind].join('–');  // Neulinge/Einsteiger: höhere Bereiche
  const reps = int => `Grundübungen ${r(int, 'compound')}, normale Übungen ${r(int, 'normal')}, Assistenzübungen ${r(int, 'assist')} Wdh.`;
  const list = items => `<ul class="int-list">${items.map(x => `<li>${x}</li>`).join('')}</ul>`;
  const opt = (m, title, body, disabled = false) => `<button class="split-opt freq-opt int-opt ${mode === m ? 'on' : ''}" data-action="wiz-int" data-m="${m}" ${disabled ? 'disabled' : ''}>
      <b>${title}</b><small>${body}</small></button>`;
  const altDays = wizAltIntensities();
  const pattern = wiz.days.map((d, i) => `${esc(d.name.replace(INT_NAME_RE, '').trim() || 'Tag ' + (i + 1))}: <b>${INT_NAME[altDays[i]]}</b>`).join(' | ');
  return `<div class="card wiz-q">
      <div class="wiz-q-head"><span class="wiz-q-icon" aria-hidden="true">⚖️</span><h2>Niedrige und hohe Wiederholungen abwechseln?</h2></div>
      <p class="hint wiz-q-explain">Dein Plan ist fertig. Jetzt geht es darum, in welchem <b>Wiederholungsbereich</b> du trainierst.
        Im <b>niedrigen Wdh.-Bereich</b> nimmst du mehr Gewicht für weniger Wiederholungen (${reps('heavy')}), im <b>hohen
        Wdh.-Bereich</b> weniger Gewicht für mehr Wiederholungen (${reps('light')}). <b>Intensiv sind beide Tage:</b> Sätze und
        Wiederholungen im Tank sind in beiden Bereichen dieselben, du gehst also jedes Mal nah ans Muskelversagen. Die Belastung ist
        aber eine andere: mehr Gewicht und kürzere Sätze auf der einen Seite, mehr Brennen im Muskel und längere Sätze auf der
        anderen. Beides baut Muskeln auf.</p>
      ${opt('alt', `Abwechselnd niedrige und hohe Wdh.${alt ? ' (empfohlen)' : ''}`, alt
        ? `Muskelgruppen, die mehrmals pro Woche dran sind, trainierst du einmal im niedrigen und einmal im hohen Wdh.-Bereich.
          <span class="int-days">${pattern}</span>
          <b>Vorteile:</b>${list(['du trainierst beide Bereiche: mit mehr Gewicht für die Kraft und mit mehr Wiederholungen für die Ausdauer im Muskel',
            'ideal, wenn du gerne mit schweren Gewichten arbeitest, aber nicht bei jedem Training',
            'mehr Abwechslung: Gewichte und Wiederholungen wechseln von Tag zu Tag'])}
          <b>Nachteile:</b>${list(['du arbeitest pro Übung mit zwei verschiedenen Gewichten (die App rechnet sie dir aus)',
            'Tage mit hohen Wdh. fühlen sich anders an: mehr Brennen im Muskel, mehr Puste, Sätze dauern länger',
            'wirkt nur bei Muskelgruppen, die mindestens 2× pro Woche trainiert werden'])}`
        : 'Geht bei deinem Plan nicht: Jede Muskelgruppe ist nur an einem Tag pro Woche dran. Abwechseln lohnt sich erst, wenn eine Muskelgruppe mehrmals pro Woche trainiert wird.', !alt)}
      ${opt('heavy', 'Alle Tage niedrige Wdh.', `${reps('heavy')}
        <b>Vorteile:</b>${list(['größter Fokus auf Kraft, besonders bei den Grundübungen',
          'kürzere Sätze, weniger Brennen und Puste',
          'ein einziger Gewichtsbereich pro Übung, einfach zu merken'])}
        <b>Nachteile:</b>${list(['bei wenigen Wiederholungen mit viel Gewicht kommt es besonders auf saubere Technik an. Für Neulinge und Wiedereinsteiger eher weniger geeignet',
          'weniger Abwechslung'])}`)}
      ${opt('light', 'Alle Tage hohe Wdh.', `${reps('light')}
        <b>Vorteile:</b>${list(['ideal, um die Technik zu lernen, gut für Neulinge und Wiedereinsteiger',
          'Muskelaufbau klappt genauso gut, solange du nah ans Muskelversagen gehst',
          'ein einziger Gewichtsbereich pro Übung, einfach zu merken'])}
        <b>Nachteile:</b>${list(['die Maximalkraft steigt langsamer',
          'Sätze dauern länger, mehr Brennen und Puste. Das Training ist etwas zeitaufwendiger',
          'bei sehr vielen Wiederholungen ist schwerer einzuschätzen, wie viele noch im Tank sind'])}`)}
      <p class="hint">Lässt sich später für jeden Trainingstag einzeln im Plan-Reiter ändern (Wdh.-Bereich: Niedrig / Hoch).</p>
    </div>
    <div class="row"><button class="btn" data-action="wiz-step" data-to="preview">Zurück</button>
      ${wiz.ownProg === 'own' ? '<button class="btn primary" data-action="wiz-commit">Plan speichern</button>'
        : '<button class="btn primary" data-action="wiz-step" data-to="deloadq">Weiter</button>'}</div>`;
}

// Am Ende (Plan ist fertig): Zykluslänge (Trainingswochen) und Deload automatisch oder selbst bestimmen
function renderWizDeload() {
  const opt = (m, title, text) => `<button class="split-opt freq-opt ${wiz.deload === m ? 'on' : ''}" data-action="wiz-deload" data-m="${m}">
      <b>${title}</b><small>${text}</small></button>`;
  return `<div class="card wiz-q">
      <div class="wiz-q-head"><span class="wiz-q-icon" aria-hidden="true">🔄</span><h2>Wie lang soll ein Zyklus sein?</h2></div>
      <p class="hint wiz-q-explain">Dein Training läuft in <b>Zyklen</b>. Ein Zyklus beginnt mit der <b>Intro-Woche</b>: Du steigst
        etwas leichter ein und findest deine Gewichte. In den folgenden <b>Aufbauwochen</b> wird es Woche für Woche etwas fordernder:
        mehr Sätze, weniger im Tank, mehr Gewicht oder Wiederholungen. Zum Schluss kommt die leichte <b>Deload-Woche</b> zum Erholen,
        danach startet der nächste Zyklus wieder mit der Intro-Woche, auf etwas höherem Niveau als zuvor.<br><br>
        Eine Woche ist dabei ein <b>Durchlauf</b>: geschafft, sobald jeder Trainingstag einmal dran war, egal, ob du dafür 6, 7 oder
        9 Tage brauchst.<br><br>
        <b>4–5 Trainingswochen + 1 Deload-Woche</b> sind der gängige Zyklus: lang genug, um sich spürbar zu steigern, und kurz genug,
        dass sich nicht zu viel Ermüdung ansammelt. Du kannst das jederzeit anpassen, auch später noch im Trainings-Reiter.</p>
      <div class="wiz-weeks-slider">
        <p class="wiz-weeks-val"><b id="wiz-weeks-n">${wiz.weeks} Trainingswochen</b> + ${wiz.deload === 'rest' ? 'Pause' : 'Deload'} <small id="wiz-weeks-tag">${cycleLenInfo(wiz.weeks, wiz.deload === 'rest').tag}</small></p>
        <input type="range" class="wiz-range" min="4" max="${CYCLE_MAX}" step="1" value="${wiz.weeks}" data-field="wiz-weeks-range" aria-label="Trainingswochen pro Zyklus">
        <div class="wiz-range-scale" aria-hidden="true">${Array.from({ length: CYCLE_MAX - 3 }, (_, i) => `<span>${i + 4}</span>`).join('')}</div>
      </div>
      <p class="hint" id="wiz-weeks-info">${cycleLenInfo(wiz.weeks, wiz.deload === 'rest').text}</p>
      <div class="cyc-overview">
        <div class="${wiz.weeks <= 5 ? 'on' : ''}"><b>4 bis 5 Wochen</b><span>gängig</span></div>
        <div class="${wiz.weeks > 5 && wiz.weeks <= 8 ? 'on' : ''}"><b>6 bis 8 Wochen</b><span>länger, dafür kleinere Steigerung von Woche zu Woche</span></div>
        <div class="${wiz.weeks > 8 ? 'on' : ''}"><b>9 bis ${CYCLE_MAX} Wochen</b><span>sehr langer Zyklus</span></div>
      </div>
    </div>
    <div class="card wiz-q">
      <div class="wiz-q-head"><span class="wiz-q-icon" aria-hidden="true">😮‍💨</span><h2>Wie soll dein Deload ablaufen?</h2></div>
      <p class="hint wiz-q-explain"><b>Was ist ein Deload?</b> Eine bewusst leichte Trainingswoche: halb so viele Sätze, etwa 15 %
        weniger Gewicht oder weniger Wiederholungen und mindestens ${DELOAD_RIR} Wiederholungen im Tank. Über die Aufbauwochen sammelt sich Ermüdung an. In
        Muskeln, Sehnen, Gelenken und im Nervensystem. Im Deload baut sie sich ab, ohne dass du Muskeln oder Kraft verlierst.
        Danach bist du meist stärker als vorher, und der nächste Zyklus beginnt mit der Intro-Woche.</p>
      ${opt('auto', 'Automatisch (empfohlen)', `Nach deinen ${wiz.weeks} Trainingswochen folgt immer automatisch die Deload-Woche. Du
        musst an nichts denken. Ideal für Neulinge und Einsteiger und für alle, die einen festen Rhythmus mögen.`)}
      ${opt('rest', 'Pause statt Deload', `Nach deinen ${wiz.weeks} Trainingswochen hast du ${RB_MIN} bis ${RB_MAX} Tage komplett frei, danach
        beginnt der nächste Zyklus direkt mit der Intro-Woche. ${DELOAD_REST_WHY}`)}
      ${opt('self', 'Selbst bestimmen', `Die ${wiz.weeks} Trainingswochen sind dann nur der Plan bis zur ersten möglichen Pause:
        Nach der letzten Aufbauwoche geht es Woche für Woche weiter („Verlängerung“): Sätze und
        Tank bleiben wie in der letzten Aufbauwoche, Gewicht und Wiederholungen steigen weiter. Den Deload legst du per Knopf auf
        dem Startbildschirm ein, sobald du ihn brauchst, z. B. wenn Gelenke zwicken, die Kraft stagniert, du schlecht schläfst
        oder die Motivation fehlt. Beim nächsten Zyklus fragt die App, ob die Verlängerung beim Vergleich berücksichtigt werden
        soll. Für Erfahrene, die ihren Körper gut einschätzen können.`)}
      <p class="hint">Beides lässt sich später im Plan-Reiter ändern.</p>
    </div>
    <div class="row"><button class="btn" data-action="wiz-step" data-to="preview">Zurück</button>
      <button class="btn primary" data-action="wiz-commit">Plan speichern</button></div>
    <p class="hint">Der Plan wird zusätzlich zu deinen bisherigen Plänen gespeichert und aktiv gesetzt. Er steigert sich wie üblich
      über Sätze, Gewicht und Wiederholungen. Das lässt sich später im Plan ändern.</p>`;
}

// Ganz am Ende: Wie soll sich der Plan steigern?
function renderWizProg() {
  return `<div class="card wiz-q">
      <div class="wiz-q-head"><span class="wiz-q-icon" aria-hidden="true">📈</span><h2>Wie soll sich dein Plan steigern?</h2></div>
      <p class="hint wiz-q-explain">Normalerweise bleibt das <b>Volumen an</b>. So wird dein Training Woche für Woche ein bisschen
        fordernder, und genau das bringt Fortschritt. Dahinter steckt das Prinzip <b>Progressive Overload</b>: Dein Körper wird nur
        stärker, wenn er nach und nach etwas mehr leisten muss, als er gewohnt ist.</p>
      <div class="variants">${progChip('volume', wiz.progression.volume, 'data-action="wiz-prog"')}</div>
      <div class="prog-explain">
        <p><b>Volumen:</b> Von Woche zu Woche kommen Sätze dazu, so wie du es vorhin in der Volumen-Tabelle gesehen hast
          (Intro → Woche ${wiz.weeks}). <b>Aus:</b> Die Sätze bleiben den ganzen Zyklus auf dem Stand der Intro-Woche. Sinnvoll,
          wenn du gerade wenig Zeit hast oder dich schlecht erholst.</p>
        <p><b>Gewicht und Wiederholungen</b> steigert die App immer: Von Training zu Training schlägt sie dir etwas mehr vor,
          passend zu deinem Ziel im Tank.</p>
        <p>Das Volumen lässt sich später jederzeit ändern: für den ganzen Zyklus, einzelne Wochen oder ein einzelnes Training.</p>
      </div>
    </div>${overloadHtml()}
    <div class="row"><button class="btn" data-action="wiz-step" data-to="deloadq">Zurück</button>
      <button class="btn primary" data-action="wiz-commit">Plan speichern</button></div>
    <p class="hint">Der Plan wird zusätzlich zu deinen bisherigen Plänen gespeichert und aktiv gesetzt.</p>`;
}

// Schwerpunkt-Fragen: wie die Beschwerde-Abfrage, höchstens 2 Muskelgruppen
function renderWizFocus(kind) {
  const prio = kind === 'prio';
  const sel = prio ? wiz.prio : wiz.low;
  const short = prio && !feat('wiz-full');  // v317 Standard: nach der Priorität direkt zur Vorschau (Übungen automatisch)
  const fwd = short ? 'data-action="wiz-short-go"' : `data-action="wiz-step" data-to="${prio ? 'low' : 'auto'}"`;
  const other = prio ? wiz.low : wiz.prio;
  return `<div class="card check">
    <div class="check-emoji" aria-hidden="true">${prio ? '⭐' : '😌'}</div>
    <h2 class="question">${prio ? 'Welche Muskelgruppen möchtest du priorisieren?' : 'Welche Muskelgruppen dürfen gerade kürzer treten?'}</h2>
    <p class="hint">Höchstens ${MAX_FOCUS} auswählen | ${prio ? `+${FOCUS_SETS}` : `−${FOCUS_SETS}`} Sätze pro Woche${prio ? ' | ihre Übungen kommen an den Anfang des Trainings' : ''}${sel.length ? ` | gewählt: ${sel.length}` : ''}</p>
    <div class="area-grid">${wizGroups().map(g => `<button class="vchip ${sel.includes(g) ? 'on' : ''}"
      data-action="wiz-focus" data-kind="${kind}" data-g="${g}" ${other.includes(g) ? 'disabled' : ''}>${MUSCLES[g]}</button>`).join('')}</div>
    <div class="row">
      <button class="btn" data-action="wiz-focus-none" data-kind="${kind}" data-to="${short ? 'short' : prio ? 'low' : 'auto'}">Keine</button>
      <button class="btn primary" ${fwd}>Weiter</button>
    </div>
  </div>
  <div class="row"><button class="btn" data-action="wiz-step" data-to="${prio ? wizPrev() : 'prio'}">Zurück</button></div>`;
}

function renderWizard() {
  if (!wiz) return '<p class="hint">Der Assistent wurde beendet.</p><button class="btn primary" data-action="wiz-start">Neu starten</button>';
  let h = wizSteps();
  const simple = { mode: renderWizMode, ownday: renderWizOwnDay, ownname: renderWizOwnName, level: renderWizLevel, equip: renderWizEquip, homeeq: renderWizHomeEq, sessions: renderWizSessions, split: renderWizSplit, time: renderWizTime, mob: renderWizMob, goal: renderWizGoal, freq: renderWizFreq, days: renderWizDays,
    basics: renderWizBasics, dayset: renderWizDayset, intq: renderWizInt, deloadq: renderWizDeload, progq: renderWizProg, progchoice: renderWizProgChoice };
  if (simple[wiz.step]) return h + simple[wiz.step]();
  if (wiz.step === 'prio' || wiz.step === 'low') return h + renderWizFocus(wiz.step);
  const groups = wizGroups();

  // Volumen: erst nur ansehen (mit Erklärung), „Bearbeiten“ schaltet auf die Eingabetabelle um (wiz.volEdit)
  if (wiz.step === 'volume') {
    const next = feat('wiz-rir') ? '<button class="btn primary" data-action="wiz-step" data-to="rir">Weiter</button>'
      : '<button class="btn primary" data-action="wiz-after-rir">Weiter</button>';
    if (!wiz.volEdit) {
      h += `<div class="card wiz-q">
        <div class="wiz-q-head"><span class="wiz-q-icon" aria-hidden="true">📊</span><h2>Dein Volumen</h2></div>
        <p class="hint wiz-q-explain">Volumen = wie viele <b>Arbeitssätze</b> (ohne Aufwärmen) jede Muskelgruppe bekommt.
          Die Tabelle zeigt die Sätze <b>pro Woche</b> für jede Woche des Zyklus, von der Intro-Woche bis Woche 4. Von Woche zu
          Woche kommen Sätze dazu, damit der Trainingsreiz wächst; in der Deload-Woche wird halbiert, damit du dich erholst.
          Darunter steht, auf wie viele Trainings pro Woche sich die Sätze verteilen. Die Werte hat die App aus deiner Erfahrung,
          deinen Trainingstagen und dem Fokus berechnet (⭐ Priorität = +2 Sätze pro Woche, 😌 Low = −2).
          Gewählte Variante: <b>${wizStyle().label}</b>${wiz.style === 'high' ? ' (+20 % Sätze)' : wiz.style === 'low' ? ' (−20 % Sätze)' : ''}.</p>
        <p class="hint">Gezählt werden nur die Sätze von Übungen, deren Zielmuskel die jeweilige Muskelgruppe ist. Mitarbeitende Muskeln zählen nicht mit, z. B. der Trizeps beim Bankdrücken. Das Volumen ist also ohne Überlappung gerechnet.</p>
        <table class="rir vol view">${weekHead()}`;
      for (const g of groups) {
        h += `<tr class="vol-g"><td colspan="5"><b>${MUSCLES[g]}</b>${focusBadge(g)}</td></tr>
          <tr><td>pro Woche</td>${[0, 1, 2, 3].map(w => `<td>${wizWeekly(g, w)}</td>`).join('')}</tr>
          <tr class="vol-week"><td colspan="5">${wizWeekText(g)}</td></tr>`;
      }
      return h + `</table>
        ${feat('wiz-volume-edit') ? '<button class="btn outline" data-action="wiz-edit" data-k="volEdit">✏️ Volumen bearbeiten</button>' : ''}</div>
        <div class="row"><button class="btn" data-action="wiz-step" data-to="auto">Zurück</button>${next}</div>`;
    }
    const inp = (field, g, w, v, cls) =>
      `<td><input class="vol-inp ${cls}" type="text" inputmode="numeric" pattern="[0-9]*" data-field="${field}" data-g="${g}" data-w="${w}" value="${v}"></td>`;
    h += `<div class="card"><h2>Volumen bearbeiten</h2>
      <p class="hint">Am einfachsten die Sätze <b>pro Woche</b> eintragen, die App verteilt sie auf die Trainings. Oder direkt die Sätze <b>pro Training</b> ändern.</p>
      <table class="rir vol">${weekHead()}`;
    for (const g of groups) {
      h += `<tr class="vol-g"><td colspan="5"><b>${MUSCLES[g]}</b>${focusBadge(g)}</td></tr>
        <tr><td>pro Woche</td>${[0, 1, 2, 3].map(w => inp('wiz-volw', g, w, wizWeekly(g, w), 'week')).join('')}</tr>
        <tr class="vol-per"><td>pro Training</td>${wiz.volume[g].map((v, w) => inp('wiz-vol', g, w, v, 'per')).join('')}</tr>
        <tr class="vol-week"><td colspan="5"><span data-wizweek="${g}">${wizWeekText(g)}</span></td></tr>`;
    }
    return h + `</table><p class="hint vol-dur" data-wizdur>${wizDurText()}</p>
      <button class="btn outline" data-action="wiz-edit" data-k="volEdit">✔ Fertig bearbeitet</button></div>
      <div class="row"><button class="btn" data-action="wiz-step" data-to="auto">Zurück</button>${next}</div>`;
  }

  // RIR: erst nur ansehen (mit Erklärung), „Bearbeiten“ schaltet auf die Eingabetabelle um (wiz.rirEdit)
  if (wiz.step === 'rir') {
    const next = `<button class="btn primary" data-action="wiz-after-rir">Weiter</button>`;
    if (!wiz.rirEdit) {
      h += `<div class="card wiz-q">
        <div class="wiz-q-head"><span class="wiz-q-icon" aria-hidden="true">🔋</span><h2>Wiederholungen im Tank (RIR)</h2></div>
        <p class="hint wiz-q-explain"><b>RIR</b> („Reps in Reserve“) = wie viele Wiederholungen du am Ende eines Satzes
          <b>noch geschafft hättest</b>. 2 im Tank heißt: Du hörst 2 Wiederholungen vor dem Muskelversagen auf. Die Tabelle zeigt
          dein Ziel je Muskelgruppe und Woche: Von Woche zu Woche wird der Tank kleiner. Du trainierst näher am Versagen, der Zyklus
          wird intensiver. Die Werte gelten für <b>normale</b> Übungen; bei Grundübungen (z. B. Kniebeugen, Bankdrücken) bleibt
          0,5 Wdh. mehr im Tank, bei Assistenzübungen (z. B. Curls, Seitheben) 0,5 weniger, nie unter 0. In der Deload-Woche
          immer mindestens ${DELOAD_RIR}. Gewählte Variante: <b>${wizStyle().label}</b>${wiz.style === 'low' || wiz.style === 'hard' ? ' (0,5 Wdh. weniger im Tank, alle Übungen mindestens 0,5)' : wiz.style === 'high' ? ' (0,5 Wdh. mehr im Tank, normale Übungen höchstens 2)' : ''}.</p>
        <table class="rir vol view">${weekHead()}`;
      for (const g of groups) h += `<tr><td>${MUSCLES[g]}</td>${wiz.rir[g].map(v => `<td>${fmtNum(v)}</td>`).join('')}</tr>`;
      const low = wiz.rirEdited ? rirLowNote(groups.map(g => wiz.rir[g])) : '';
      return h + `</table>${low ? `<p class="hint rir-low">${low}</p>` : ''}
        <button class="btn outline" data-action="wiz-edit" data-k="rirEdit">✏️ RIR bearbeiten</button></div>
        <div class="row"><button class="btn" data-action="wiz-step" data-to="volume">Zurück</button>${next}</div>`;
    }
    h += `<div class="card"><h2>RIR bearbeiten</h2>
      <p class="hint">Ziel im Tank je Muskelgruppe und Woche für <b>normale</b> Übungen. Grundübungen bekommen +0,5, Assistenzübungen −0,5 (nie unter 0). Deload immer mind. ${DELOAD_RIR}.</p>
      <table class="rir vol">${weekHead()}
      <tr class="all-row"><td><b>Alle</b></td>${[0, 1, 2, 3].map(w =>
        `<td><input class="vol-inp" type="text" inputmode="decimal" data-field="wiz-rir-all" data-w="${w}" placeholder="–"></td>`).join('')}</tr>`;
    for (const g of groups) {
      h += `<tr><td>${MUSCLES[g]}</td>` + wiz.rir[g].map((v, w) =>
        `<td><input class="vol-inp" type="text" inputmode="decimal" data-field="wiz-rir" data-g="${g}" data-w="${w}" value="${fmtNum(v)}"></td>`).join('') + '</tr>';
    }
    const low = wiz.rirEdited ? rirLowNote(groups.map(g => wiz.rir[g])) : '';
    return h + `</table><p class="hint">„Alle“: eine Zahl eintragen setzt die ganze Spalte auf einmal.</p>
      <p class="hint rir-low" data-rirlow ${low ? '' : 'hidden'}>${low}</p>
      <button class="btn outline" data-action="wiz-edit" data-k="rirEdit">✔ Fertig bearbeitet</button></div>
      <div class="row"><button class="btn" data-action="wiz-step" data-to="volume">Zurück</button>${next}</div>`;
  }

  // Direkt nach dem Fokus: Übungen automatisch wählen lassen? (Antwort gilt nach Volumen und RIR, siehe wiz-after-rir)
  if (wiz.step === 'auto') {
    return h + `<div class="card check">
      <div class="check-emoji" aria-hidden="true">🤖</div>
      <h2 class="question">Soll ein passender Plan automatisch erstellt werden?</h2>
      <div class="row">
        <button class="btn primary" data-action="wiz-auto" data-yes="1">Ja</button>
        <button class="btn primary" data-action="wiz-auto">Nein</button>
      </div>
      <p class="hint">Ja: Die App wählt die Übungen (${activePlan() ? 'bevorzugt aus deinem aktiven Plan, ' : ''}wenig Volumen = komplexe Übungen zuerst).
        Nein: Du wählst die Übungen pro Muskelgruppe selbst aus. Als Nächstes siehst du in beiden Fällen dein Volumen und
        deine RIR-Ziele.</p>
    </div>` + navRow('low', null);
  }

  if (wiz.step === 'manual') {
    const g = groups[wiz.gi];
    const picks = wiz.picks[g] || [];
    const sugg = machineFilter(defaultPicks(g) || EXERCISE_LIST.filter(([, , gr]) => gr === g).map(([n]) => n).slice(0, 5), g)
      .filter(n => !picks.some(p => nameKey(p) === nameKey(n)));
    const n = exercisesNeeded(g);
    return h + `<div class="card"><h2>${MUSCLES[g]}${focusBadge(g)}</h2>
      <p class="sub">Muskelgruppe ${wiz.gi + 1} von ${groups.length} | Sätze pro Training: ${wiz.volume[g].join(' | ')}<br>
        Trainiert an: ${wiz.days.filter(d => d.groups.includes(g)).map(d => esc(d.name)).join(', ')}<br>
        Empfehlung: ${n} Übung${n > 1 ? 'en' : ''}</p>
      <ul class="list reorder">${picks.map((p, i) => `<li class="bw-row"><span>${esc(p)} <small class="hint">| ${KIND_SHORT[kindOf({ name: p })]}</small></span>
        ${libInfoBtn(p)}
        <button class="icon-btn danger" data-action="wiz-unpick" data-i="${i}" aria-label="Entfernen">✕</button></li>`).join('') ||
        '<li class="hint">Noch keine Übung ausgewählt.</li>'}</ul>
      <input class="inp" type="text" data-field="wiz-add" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Übung eintippen …">
      <div class="suggest" hidden></div>
      <div class="row"><button class="btn" data-action="wiz-add-typed">Eingetippte Übung hinzufügen</button></div>
      ${sugg.length ? `<p class="lbl chips-title">Vorschläge</p><div class="variants">${sugg.map(s =>
        `<button class="vchip" data-action="wiz-chip" data-name="${esc(s)}">+ ${esc(s)}</button>`).join('')}</div>` : ''}
    </div>
    <div class="row"><button class="btn" data-action="wiz-gprev">${wiz.gi === 0 && wiz.fromPreview ? 'Zur Vorschau' : 'Zurück'}</button>
      <button class="btn primary" data-action="wiz-gnext">${wiz.gi < groups.length - 1 ? 'Nächste Muskelgruppe' : 'Zur Vorschau'}</button></div>
    ${wiz.fromPreview && wiz.gi > 0 && wiz.gi < groups.length - 1 ? '<button class="btn outline" data-action="wiz-topreview">✔ Fertig, zurück zur Vorschau</button>' : ''}`;
  }

  // Vorschau
  h += `<h2>Vorschau | ${esc(wiz.name)}</h2>`;
  if (wiz.prio.length || wiz.low.length) {
    h += `<p class="hint">${wiz.prio.length ? `⭐ Priorität: ${wiz.prio.map(g => MUSCLES[g]).join(', ')}` : ''}
      ${wiz.prio.length && wiz.low.length ? ' | ' : ''}${wiz.low.length ? `😌 Low: ${wiz.low.map(g => MUSCLES[g]).join(', ')}` : ''}</p>`;
  }
  // Tag für Tag statt alle untereinander: oben ein Knopf je Tag zum Springen, unten „Nächster Tag“
  const all = buildPlanDays();
  const pdi = wiz.pdi = Math.min(Math.max(0, wiz.pdi || 0), Math.max(0, all.length - 1));
  const lastDay = pdi >= all.length - 1;
  if (all.length > 1) {
    h += `<div class="variants wiz-pdays">${all.map((d, i) => `<button class="vchip ${i === pdi ? 'on' : ''}" data-action="wiz-pday" data-i="${i}">${i + 1}. ${esc(d.name)}</button>`).join('')}</div>
      <p class="sub wiz-pday-pos">Trainingstag ${pdi + 1} von ${all.length}</p>`;
  }
  h += '<button class="btn outline wiz-adjust-top" data-action="wiz-adjust">Übungen anpassen</button>';  // v267: auch oben
  const pmemo = new Map(), pairsOf = d => pmemo.get(d) || pmemo.set(d, dayPairs(d.exercises, wizSsAsk())).get(d);
  for (const [di, day] of all.entries()) {
    if (di !== pdi) continue;
    const weeks = [1, 2, 3, 4].map(w => autoSetsForDay(day, w, false, wiz.volume, false, w === 1 ? introLift(day, all, wiz.volDiv) : null));  // v469
    const dl = autoSetsForDay(day, 0, true, wiz.volume);
    const open = e => wiz.swapOpen && wiz.swapOpen.d === di && nameKey(wiz.swapOpen.n) === nameKey(e.name);
    // v267 (User 2026-11-14): Sätze und Dauer je Woche als kleine Tabelle oben, je Übung die Sätze mit Wochen-Beschriftung
    const WL = ['Intro', 'W2', 'W3', 'W4', 'Deload'];
    const mins = m => m ? `${Math.max(5, Math.round(m / 5) * 5)} min` : '–';
    const sums = weeks.map(m => [...m.values()].reduce((a, b) => a + b, 0)).concat([[...dl.values()].reduce((a, b) => a + b, 0)]);
    // v372: wie angeschrieben ohne Aufwärmen (reine Trainingszeit wie beim Zeitrahmen); vorher wurde das Aufwärmen mitgezählt
    const durs = [1, 2, 3, 4].map(w => estDuration(day, w, { volume: wiz.volume, introFor: d => introLift(d, all, wiz.volDiv) }, false, false)).concat([estDuration(day, 4, { volume: wiz.volume }, true, false)]);
    h += `<div class="card"><h2>${esc(day.name)}</h2>
      <table class="wiz-sum"><tr><th></th>${WL.map(l => `<th>${l}</th>`).join('')}</tr>
        <tr><td>Sätze</td>${sums.map(v => `<td>${v}</td>`).join('')}</tr>
        <tr><td>Dauer</td>${durs.map(v => `<td>${mins(v)}</td>`).join('')}</tr></table>
      <p class="hint wiz-sum-note">Sätze pro Training in jeder Woche des Zyklus, Dauer ohne Aufwärmen${pairsOf(day).size ? ', mit Supersätzen' : ''}.</p>
      <ul class="list reorder">${day.exercises.map((e, ei) => { const pp = pairsOf(day).get(ei);
        // v247: Supersatz als eine Karte mit beiden Übungen (ohne A/B), Start mit der Übung mit mehr Sätzen (siehe ssOrder)
        const ssOpen = pp && pp.role === 'A' ? `<li class="wiz-ss-box"><p class="ss-box-head">🔗 Supersatz | im Wechsel, Pause je ${ssRestText(pp.rest)}${
          (() => { const more = weeks.some(m => m.get(day.exercises[pp.j].id) > m.get(day.exercises[pp.i].id)) ? day.exercises[pp.j] : weeks.some(m => m.get(day.exercises[pp.i].id) > m.get(day.exercises[pp.j].id)) ? day.exercises[pp.i] : null;
            return more ? ` | in Wochen, in denen ${esc(more.name)} mehr Sätze hat, beginnst du damit` : ''; })()}</p><ul class="list reorder">` : '';
        const ssClose = pp && pp.role === 'B' ? '</ul></li>' : '';
        return ssOpen + `<li class="wiz-ex${techOn() ? ' tb' : ''}"><div><b>${esc(e.name)}</b><br>
        <small class="hint">${MUSCLES[e.group]} | ${KIND_SHORT[kindOf(e)]}</small>
        <span class="wk-sets" aria-label="Sätze je Woche">${weeks.map(m => m.get(e.id)).concat([dl.get(e.id)]).map((v, i) => `<span${i === 4 ? ' class="dl"' : ''}><i>${WL[i]}</i>${v}</span>`).join('')}</span></div>
        ${libInfoBtn(e.name)}
        ${techOn() ? `<button class="icon-btn swap ${wizTech(e.name) ? 'on' : ''}" data-action="wiz-tech-open" data-n="${esc(e.name)}" aria-label="Intensitätstechnik für ${esc(e.name)}">⚡<small>Technik</small></button>` : ''}
        <button class="icon-btn swap" data-action="wiz-swap-open" data-d="${di}" data-n="${esc(e.name)}" aria-label="${esc(e.name)} ersetzen">⇄<small>Ersetzen</small></button></li>
        ${wizTech(e.name) && wiz.techOpen !== nameKey(e.name) ? `<li class="wiz-tech-note">⚡ ${TECHS[wizTech(e.name).k]} im letzten Satz</li>` : ''}
        ${wiz.techOpen === nameKey(e.name) ? `<li class="wiz-swap wiz-tech">${wizTechPanel(e)}</li>` : ''}
        ${open(e) ? `<li class="wiz-swap">${wizSwapPanel(e.name, day)}</li>` : ''}` + ssClose; }).join('') ||
        '<li class="hint">Keine Übungen</li>'}</ul>
    </div>`;
  }
  if (wizTimePath()) h += `<p class="hint">${TIME_SKIP_NOTE}</p>`;  // v361
  const empty = groups.filter(g => !(wiz.picks[g] || []).length);
  if (empty.length) h += `<p class="complaint-note">Ohne Übung: ${empty.map(g => MUSCLES[g]).join(', ')}. Diese Sätze fallen weg.</p>`;
  // höchstens 3 Sätze pro Übung: zu wenige Übungen für das Volumen?
  const tight = groups.filter(g => (wiz.picks[g] || []).length && wiz.picks[g].length * MAX_SETS_PER_EX < Math.max(...wiz.volume[g]));
  if (tight.length) {
    h += `<p class="complaint-note">Zu wenige Übungen für höchstens ${MAX_SETS_PER_EX} Sätze pro Übung: ${tight.map(g =>
      `${MUSCLES[g]} (${Math.max(...wiz.volume[g])} Sätze → mind. ${Math.ceil(Math.max(...wiz.volume[g]) / MAX_SETS_PER_EX)} Übungen)`).join(', ')}. Überzählige Sätze fallen weg.</p>`;
  }
  return h + `<div class="row">${pdi > 0 ? `<button class="btn" data-action="wiz-pday" data-i="${pdi - 1}">‹ Voriger Tag</button>`
      : `<button class="btn" data-action="wiz-step" data-to="${wizTimePath() ? 'mob' : (feat('wiz-full') ? 'rir' : wizFlow().slice(-1)[0])}">Zurück</button>`}
    ${!lastDay ? `<button class="btn primary" data-action="wiz-pday" data-i="${pdi + 1}">Nächster Tag ›</button>`
      : wizTimePath() ? '<button class="btn primary" data-action="wiz-commit">Plan speichern</button>'
      : wiz.ownProg === 'own' ? '<button class="btn primary" data-action="wiz-commit">Plan speichern</button>'
      : '<button class="btn primary" data-action="wiz-step" data-to="deloadq">Weiter</button>'}</div>
    ${!lastDay || wizTimePath() || wiz.ownProg === 'own' ? '' : '<p class="hint">Zum Schluss noch eine kurze Frage zur Zykluslänge mit Deload.</p>'}
    ${needsCoach() ? coachNote() : ''}<button class="btn outline" data-action="wiz-adjust">Übungen anpassen</button>${wizMoreHint()}`;
}

// v357 (User-Wunsch): erklären, dass sich die Trainingstage im fertigen Plan noch genauer einstellen lassen (ab Standard)
function wizMoreHint() {
  if (!techOn()) return '';
  return `<p class="hint wiz-more-hint">💡 Noch genauer geht es im fertigen Plan: Im Reiter Plan einen Trainingstag antippen. Dort stellst du je Übung
    die Ausführung ein (mit Pause oder langsam, auch nur für einzelne Sätze)${wiz && wiz.mode === 'own' ? '' : ', eine Intensitätstechnik oder Top-Set + Back-off'}.</p>`;
}

// Vorschau: Intensitätstechnik je Übung wählen (die App schlägt keine vor)
function wizTechPanel(e) {
  const cur = wizTech(e.name), chip = (k, l) => `<button class="vchip ${(cur ? cur.k : '') === k ? 'on' : ''}" data-action="wiz-tech" data-n="${esc(e.name)}" data-k="${k}">${l}</button>`;
  return `<p class="lbl">Intensitätstechnik für „${esc(e.name)}“</p>
    <div class="variants">${chip('', 'Keine')}${chip('drop', 'Reduktionssatz')}${chip('myo', 'Myo-Satz')}</div>
    <p class="hint">Gilt im letzten Satz dieser Übung, an allen Tagen, an denen sie steht. Feinheiten (alle Sätze, Anzahl der Teil-Sätze)
      stellst du später im Tagesplan ein.${kindOf(e) === 'compound' ? ' ⚠️ Bei Grundübungen leidet damit schnell die Technik. Besser bei Maschinen-, Kabel- oder Isolationsübungen.' : ''}</p>
    ${cur ? techInfoHtml(cur.k) : techInfoHtml('drop') + techInfoHtml('myo')}
    <button class="btn small" data-action="wiz-tech-open" data-n="${esc(e.name)}">Fertig</button>`;
}

/* --- Aktionen & Felder --- */

function wizAddPick(name) {
  const g = wizGroups()[wiz.gi];
  name = String(name).trim();
  if (!name) return;
  const picks = wiz.picks[g] = wiz.picks[g] || [];
  if (!picks.some(p => nameKey(p) === nameKey(name))) picks.push(name);
  wiz.picks[g] = byKind(picks);
  render();
}

// Tag in den Entwurf übernehmen; gleicher Name schon da -> „B“, „C“ … anhängen
function wizAddDay(t) {
  let name = t.name;
  for (let i = 1; wiz.days.some(d => nameKey(d.name) === nameKey(name)); i++) name = `${t.name} ${String.fromCharCode(65 + i)}`;
  wiz.days.push({ name, intensity: t.intensity, groups: [...t.groups] });
}

// Vorlagen können vorgeben, wie oft jeder Tag pro Woche läuft (Sätze pro Training dann passend aufgeteilt)
// Neue Tage/Häufigkeit -> Volumen, RIR, Übungen und Schwerpunkte werden neu vorgeschlagen
const wizResetPlan = () => Object.assign(wiz, { volume: {}, volKey: {}, rir: {}, picks: {}, prio: [], low: [], weekWanted: {}, swaps: {} });

// Nach Aufteilung bzw. Vorlage zum nächsten Schritt (Häufigkeit nur bei Vorlagen mit Paaren)
function wizAfterSplit() {
  wiz.perWeek = wiz.volDiv = 1;
  wizResetPlan();
  const tpl = SPLITS.find(s => s.id === wiz.split);
  // Wechsel-Plan: jeder Tag im Schnitt rotate ÷ Tage pro Woche (z. B. 1,5×) – Sätze pro Training entsprechend aufgeteilt
  wiz.rotate = wiz.cat !== 'custom' && tpl && tpl.rotate ? tpl.rotate : null;
  if (wiz.rotate) wiz.perWeek = wiz.volDiv = wiz.rotate / tpl.days.length;
  if (tpl && tpl.prio) wiz.prio = [...tpl.prio];  // Klassiker: Schwerpunkt vorab gewählt
  const f = wizFlow();
  wiz.step = f[f.indexOf('split') + 1];
  if (!wiz.step) { wizQuick(); return; }  // Einfach-Modus
  go('wizard');
}

// Einfach-Modus: nach der Aufteilung stellt die App den Plan selbst fertig – ausgewogenes Volumen, bei Vorlagen mit
// Paaren die unkomplizierte Variante (halb so viele Tage, je 2× pro Woche), Übungen automatisch, alles andere Empfehlung
function wizQuick() {
  const tpl = SPLITS.find(s => s.id === wiz.split);
  wiz.style = wizTimePath() ? 'low' : 'mid';  // v360: Zeit-Pfad mit weniger Volumen
  if (tpl && tpl.pairs && wiz.cat !== 'custom') {
    wiz.perWeek = wiz.volDiv = 2;
    wiz.days = halfDays(wiz.split);
    wizResetPlan();
    if (tpl.prio) wiz.prio = [...tpl.prio];  // Klassiker: Schwerpunkt bleibt
  }
  if (tpl) wiz.name = tpl.label;
  if (wizTimePath()) wizTimeShape();  // v361
  syncGroups();
  wiz.autoYes = true;
  for (const g of wizGroups()) wiz.picks[g] = autoPicks(g);
  wizFitRange();  // v362 Zeit-Pfad, v371 alle: in den Zeitrahmen bringen
  actions['wiz-commit']();
}

/* v361 (User 2026-11-23): Zeit-Pfad. Unterarme, vordere Schulter, Adduktoren und Abduktoren ohne eigene Übungen (arbeiten bei den
   großen Übungen mit), hintere Schulter an jedem Tag mit Rücken. Nicht jedes Training muss alles abdecken, die Woche schon.
   Übungen mit Aufwärmsätzen (große Gruppen, alle außer ASSIST_GROUPS) mindestens 2 Sätze, sonst ist das Aufwärmen verschwendete Zeit.
   1. Tage verteilen, mit Zeitbudget (sessionCap): erst jede große Gruppe an einen Tag, dann jede kleine, dann weitere Tage,
      bis eine Gruppe an so vielen Tagen steht, dass sie dort noch mindestens 2 Sätze hat. Gewählt wird jeweils der Tag mit dem
      geringsten Zeitbedarf, der noch Platz hat (Tage möglichst gleich lang).
   2. Volumen wie immer (Wochenziel ÷ Tage, gekürzt auf die Zeit), große Gruppen je Übung mindestens 2 Sätze; zu volle Tage
      verlieren zuerst Sätze der kleinen Gruppen.
   3. Kein Training unter der Untergrenze des Zeitrahmens (wizTimeFloor, nach der Übungswahl; v371: reine Trainingszeit in der
      längsten Woche wie bei der Obergrenze, vorher fest 30 Minuten in der Intro-Woche mit Aufwärmen). */
const TIME_DROP = ['unterarme', 'schulter_vorne', 'adduktoren', 'abduktoren'];
function wizTimeShape() {
  for (const d of wiz.days) {
    d.groups = d.groups.filter(g => !TIME_DROP.includes(g));
    if (d.groups.includes('lat') && !d.groups.includes('schulter_hinten')) d.groups.push('schulter_hinten');
  }
  const big = g => !ASSIST_GROUPS.includes(g);
  const tpl = SPLITS.find(x => x.id === wiz.split);
  const share = wizLevel().vol * wizStyle().vol;
  const weekly = g => Math.max(1, (((tpl && tpl.weekly && tpl.weekly[g]) || WEEKLY_TARGET[g] || [2, 2, 3, 3])[0]) * share + focusAdj(g));
  const cap = sessionCap(), minCost = g => (big(g) ? 2 : 1) * wizSetMin(g);
  const tplDays = {};
  wiz.days.forEach((d, i) => d.groups.forEach(g => (tplDays[g] = tplDays[g] || []).push(i)));
  const groups = Object.keys(tplDays).sort((a, b) => weekly(b) - weekly(a) || PLAN_GROUPS.indexOf(a) - PLAN_GROUPS.indexOf(b));
  const want = g => Math.max(1, Math.min(tplDays[g].length, Math.floor(weekly(g) / (2 * wiz.volDiv))));
  const used = wiz.days.map(() => 0), keep = wiz.days.map(() => []);
  const add = (g, force) => {
    const free = tplDays[g].filter(i => !keep[i].includes(g));
    const fit = free.filter(i => used[i] + minCost(g) <= cap + 1e-9);
    const pool = fit.length ? fit : force ? free : [];
    if (!pool.length) return false;
    const i = pool.reduce((a, b) => used[b] < used[a] ? b : a);
    keep[i].push(g); used[i] += minCost(g);
    return true;
  };
  for (const g of groups.filter(big)) add(g, true);          // jede große Gruppe mindestens einmal pro Woche
  for (const g of groups.filter(x => !big(x))) add(g, false); // kleine, wenn Platz ist
  for (const sel of [big, x => !big(x)]) {
    for (let more = true; more;) {
      more = false;
      for (const g of groups.filter(sel)) {
        if (keep.filter(k => k.includes(g)).length < want(g) && add(g, false)) more = true;
      }
    }
  }
  wiz.days.forEach((d, i) => { if (keep[i].length) d.groups = PLAN_GROUPS.filter(g => keep[i].includes(g)); });
  syncGroups();
  for (const g of wizGroups()) if (big(g)) {
    const v = wiz.volume[g], n = Math.max(1, Math.ceil(Math.max(...v) / MAX_SETS_PER_EX));
    wiz.volume[g] = v.map(x => Math.max(x, 2 * n));
  }
  const mins = (d, w) => d.groups.reduce((a, g) => a + (wiz.volume[g] ? wiz.volume[g][w] * wizSetMin(g) : 0), 0);
  // zu volle Tage: Sätze der kleinen Gruppen kürzen (nie unter 1)
  for (let w = 3; w >= 0; w--) for (let guard = 0; guard < 200; guard++) {
    const d = wiz.days.find(x => mins(x, w) > cap + 1e-9);
    if (!d) break;
    const g = d.groups.filter(x => !big(x) && wiz.volume[x] && wiz.volume[x][w] > 1).sort((a, b) => wiz.volume[b][w] - wiz.volume[a][w])[0];
    if (!g) break;
    wiz.volume[g][w]--;
    for (let x = w - 1; x >= 0; x--) wiz.volume[g][x] = Math.min(wiz.volume[g][x], wiz.volume[g][x + 1]);
  }
}
/* v371: Feinabgleich mit dem Zeitrahmen, gemessen wie auf der Startseite (estDuration, reine Trainingszeit) an den fertigen Tagen,
   also mit den echten Übungen samt Supersätzen. Das grobe Minutenmodell von capSessions / wizTimeShape trifft das nicht genau (D5).
   1. Zu lange Tage (irgendeine Woche über der Obergrenze, 1 Minute Spielraum): je 1 Satz weniger in dieser Woche, zuerst kleine
      Gruppen ohne Schwerpunkt mit den meisten Sätzen, dann große, Schwerpunkt zuletzt. Große Gruppen behalten mindestens 2 Sätze.
   2. Zu kurze Tage (längste Woche unter TIME_FLOOR, bei jedem Rahmen; v362 nur im Zeit-Pfad): +1 Satz in allen Wochen, große Gruppen
      zuerst, Gruppen mit „weniger“ nie. Höchstens +50 % je Gruppe (Zeit-Pfad: kleine Gruppen höchstens eine Übung, große zwei),
      und nur, wenn danach alles unter der Obergrenze bleibt.
   Mit automatischer Übungswahl werden die Übungen der geänderten Gruppe neu gewählt (mehr Sätze -> evtl. eine Übung mehr). */
// Standard/Experte: nur nach neu berechnetem Volumen (selbst eingetippte Zahlen bleiben unangetastet)
function wizFitNew() {
  if (!wiz.needFit || wizTimePath()) return;
  wiz.needFit = false;
  if (wiz.autoYes) for (const g of wizGroups()) wiz.picks[g] = autoPicks(g);
  wizFitRange();
}
function wizFitRange() {
  // v371 (User 2026-11-24): Grenzen nicht starr. Fest ist nur TIME_FLOOR (30 min) als Untergrenze, bei jedem Rahmen; die Obergrenze
  // darf in der letzten Trainingswoche um TIME_TOL_LAST Minuten überschritten werden (vorher 1 Minute Spielraum).
  const tp = wizTimePath();
  const hi = wiz.timeMax || sessionCap(), lo = TIME_FLOOR;
  const big = g => !ASSIST_GROUPS.includes(g), vol = wiz.volume;
  const repick = g => { if (tp || wiz.autoYes) wiz.picks[g] = autoPicks(g); };
  const dur = (d, w) => estDuration(d, w, { volume: wiz.volume }, false, false);
  const tol = w => w === 4 ? TIME_TOL_LAST : 1;
  const fits = () => buildPlanDays().every(d => [1, 2, 3, 4].every(w => dur(d, w) <= hi + tol(w)));
  // 1. zu lang
  for (let guard = 0; guard < 200; guard++) {
    const days = buildPlanDays();
    let hit = null;
    days.forEach((d, i) => { for (const w of [4, 3, 2, 1]) if (!hit && dur(d, w) > hi + tol(w)) hit = { i, w: w - 1 }; });
    if (!hit) break;
    const gs = wiz.days[hit.i].groups.filter(g => vol[g] && vol[g][hit.w] > (big(g) ? 2 : 1));
    const order = g => (wiz.prio.includes(g) ? 2 : big(g) ? 1 : 0) * 100 - vol[g][hit.w];
    const g = gs.sort((a, b) => order(a) - order(b))[0];
    if (!g) break;
    vol[g][hit.w]--;
    for (let x = hit.w - 1; x >= 0; x--) vol[g][x] = Math.min(vol[g][x], vol[g][hit.w]);
    repick(g);
  }
  // 2. zu kurz
  const base = Object.fromEntries(Object.keys(vol).map(g => [g, vol[g][3]]));
  const lim = g => tp ? MAX_SETS_PER_EX * (big(g) ? 2 : 1) : base[g] + Math.max(1, Math.ceil(base[g] * 0.5));
  const stuck = new Set();  // Tage, die sich nicht weiter auffüllen lassen
  for (let guard = 0; guard < 120; guard++) {
    const i = buildPlanDays().findIndex((d, k) => !stuck.has(k) && dur(d, 4) < lo);
    if (i < 0) break;
    const cands = wiz.days[i].groups.filter(g => vol[g] && !wiz.low.includes(g) && Math.max(...vol[g]) < lim(g))
      .sort((a, b) => (big(b) - big(a)) || (vol[a][3] - base[a]) / base[a] - (vol[b][3] - base[b]) / base[b]);
    let done = false;
    for (const g of cands) {
      const old = vol[g].slice(), oldPicks = wiz.picks[g];
      vol[g] = old.map(x => x + 1);  // in allen Wochen +1 (der Anstieg bleibt)
      repick(g);
      if (fits()) { done = true; break; }
      vol[g] = old; wiz.picks[g] = oldPicks;
    }
    if (!done) stuck.add(i);
  }
}
const TIME_SKIP_NOTE = '💡 Unterarme, vordere Schulter, Adduktoren und Abduktoren bekommen in diesem Plan keine eigenen Übungen. Sie arbeiten bei den großen Übungen mit: die Unterarme beim Rudern und Kreuzheben, die vordere Schulter beim Bankdrücken. Die Adduktoren triffst du mehr, wenn du bei Kniebeugen oder Beinpresse etwas breiter stehst.';

// v360: Zeit-Pfad: Aufteilung nach Trainings pro Woche wählen, Übungen automatisch, dann Vorschau (Einfach: gleich speichern)
function wizTimeGo() {
  const n = Math.min(TIME_MAX_DAYS, wiz.sessions || 3);
  const list = splitsFor(n);
  const tpl = list.find(x => x.id === TIME_SPLITS[n]) || [...list].sort((a, b) => freqRank(splitFreq(a)) - freqRank(splitFreq(b)))[0];
  if (!tpl) { alert('Für diese Zahl an Trainings gibt es keine passende Aufteilung. Bitte wähle eine andere Zahl.'); return; }
  Object.assign(wiz, { split: tpl.id, cat: tpl.tag, days: splitDays(tpl.id), style: 'low', ownProg: 'app', deload: 'auto' });
  wiz.perWeek = wiz.volDiv = 1;
  wizResetPlan();
  wiz.rotate = tpl.rotate || null;
  if (wiz.rotate) wiz.perWeek = wiz.volDiv = wiz.rotate / tpl.days.length;
  if (!feat('wiz-name')) { wizQuick(); return; }  // Einfach (formt in wizQuick)
  wizTimeShape();
  if (/^Plan \d+$/.test(wiz.name)) wiz.name = tpl.label;
  syncGroups();
  wiz.autoYes = true;
  for (const g of wizGroups()) wiz.picks[g] = autoPicks(g);
  wizFitRange();
  Object.assign(wiz, { fromPreview: false, volEdit: false, rirEdit: false, step: 'preview', pdi: 0 });
  go('wizard');
}

// Vorschau: Übung an einem Tag ersetzen – Schnellauswahl verwandter Übungen (ein Tipp tauscht) oder suchen
function wizSwapPanel(name, day) {
  const quick = relatedExercises(name, 6, day.exercises.map(e => e.name));
  return `<div class="replace">
    <p class="lbl">„${esc(name)}“ ersetzen, nur an diesem Tag</p>
    ${quick.length ? `<p class="hint quick-title">Schnellauswahl, ähnliche Übungen:</p>
      <div class="quick-picks">${quick.map(q => `<button class="vchip" data-action="wiz-swap-pick" data-name="${esc(q)}">${esc(q)}</button>`).join('')}</div>
      <p class="hint quick-title">… oder selbst suchen:</p>` : ''}
    <input class="inp" type="text" data-field="wiz-swap-name" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Übung eintippen …">
    <div class="suggest" hidden></div>
    <button class="btn outline swap-new" data-action="swap-new" data-ctx="wiz">＋ Neue Übung erstellen</button>
    <div class="row">
      <button class="btn" data-action="wiz-swap-cancel">Abbrechen</button>
      <button class="btn primary" data-action="wiz-swap-ok">Ersetzen</button>
    </div>
  </div>`;
}

// Übung (wiz.swapOpen = { d: Tag, n: angezeigter Name }) an diesem Tag gegen name tauschen
function wizSwap(name) {
  const { d, n } = wiz.swapOpen;
  name = name.trim();
  if (!name) { alert('Bitte eine Übung eingeben oder antippen.'); return; }
  const day = buildPlanDays()[d];
  if (nameKey(name) !== nameKey(n) && day.exercises.some(e => nameKey(e.name) === nameKey(name))) {
    alert(`„${name}“ ist an diesem Tag schon dabei.`); return;
  }
  const map = (wiz.swaps[d] = wiz.swaps[d] || {});
  // schon einmal ersetzt? Dann gilt der Tausch für die ursprüngliche Übung
  const orig = Object.keys(map).find(k => nameKey(map[k]) === nameKey(n)) || nameKey(n);
  if (orig === nameKey(name)) delete map[orig]; else map[orig] = name;
  wiz.swapOpen = null;
  render();
  toast(`Ersetzt durch ${name}`);
}

// eigener Plan: leere Übungszeile (Standard 3 × 10)
const ownBlank = () => ({ name: '', sets: '3', reps: '10', kg: '' });

// eigener Plan: Übung aus den Vorschlägen gewählt (neu zeichnen, damit der i-Knopf erscheint)
function wizOwnPick(input, name) {
  wiz.own[wiz.oi].exercises[input.dataset.e].name = name;
  render();
}

// „Zurück“ oben (und die Zurück-Taste des Handys): einen Schritt zurück wie der Zurück-Knopf unten,
// erst bei der ersten Frage raus aus dem Assistenten
function wizBack() {
  if (!wiz || wiz.step === 'mode') return ['plan', {}];
  if (wiz.resume && wiz.step === 'ownday' && wiz.oi === 0) { wiz = null; return ['plan', {}]; }  // Weiter erstellen: zurück zum Plan
  if (wiz.step === 'ownday' && wiz.oi > 0) {
    wiz.oi--;
  } else if (wiz.step === 'ownname') {
    wiz.step = 'ownday';
    // zurück zum ersten noch leeren Tag (nach „später erstellen“), sonst zum letzten
    const e = wiz.own.findIndex(d => !d.exercises.some(x => x.name.trim()));
    wiz.oi = e >= 0 ? e : wiz.own.length - 1;
  } else if (wiz.step === 'manual') {
    if (wiz.gi > 0) wiz.gi--;
    else { wiz.step = wiz.fromPreview ? 'preview' : (feat('wiz-full') ? 'rir' : wizFlow().slice(-1)[0]); wiz.fromPreview = false; }
  } else if (wiz.step === 'preview') {
    if (wiz.pdi > 0) wiz.pdi--; else wiz.step = (feat('wiz-full') ? 'rir' : wizFlow().slice(-1)[0]);  // Tag für Tag zurück
  } else if (wiz.step === 'intq') {
    wiz.step = 'preview';
    wiz.pdi = 1e9;  // letzter Tag
  } else if (wiz.step === 'deloadq') {
    wiz.step = 'preview'; wiz.pdi = 1e9;  // v402: Wiederholungsbereich steht jetzt in „Deine Trainingstage“
  } else {
    const to = wizPrev();
    if (to === 'cancel') return ['plan', {}];
    if (to === 'volume') syncGroups();
    wiz.step = to;
  }
  return ['wizard', {}];
}

views.wizard = { title: () => wiz && wiz.resume ? 'Plan weiter erstellen' : 'Neuer Plan', tab: 'plan', back: wizBack, render: renderWizard,
  cancel: () => wiz ? { ask: wiz.resume ? 'Weiter erstellen abbrechen?\n\nDie Eingaben für die offenen Tage gehen verloren, der Plan bleibt wie er ist.'
    : 'Plan-Erstellung abbrechen?\n\nDeine bisherigen Eingaben gehen verloren.', run: () => { wiz = null; go('plan'); } } : null };

Object.assign(actions, {
  'wiz-start': () => wizStart(),
  'wiz-mob-eq': el => { mobEqToggle(wiz.mobEq, el.dataset.k); render(); },
  'wiz-cancel': () => actions.cancel(),
  // Vorschau: Übung an einem Tag ersetzen
  'wiz-swap-open': el => {
    const same = wiz.swapOpen && wiz.swapOpen.d === +el.dataset.d && wiz.swapOpen.n === el.dataset.n;
    wiz.swapOpen = same ? null : { d: +el.dataset.d, n: el.dataset.n };
    render();
    const panel = $view.querySelector('.wiz-swap');
    if (panel) panel.scrollIntoView({ block: 'nearest' });
  },
  'wiz-swap-cancel': () => { wiz.swapOpen = null; render(); },
  'wiz-swap-pick': el => wizSwap(el.dataset.name),
  'wiz-swap-ok': () => wizSwap(exFromDisp($view.querySelector('[data-field="wiz-swap-name"]').value)),
  'wiz-weeks': el => { wiz.weeks = Math.min(CYCLE_MAX, Math.max(4, Number(el.dataset.n))); render(); },
  'wiz-deload': el => { wiz.deload = el.dataset.m; render(); },
  'wiz-int': el => { wiz.intMode = el.dataset.m; render(); },
  // 1× / 2× pro Woche. Vorlage mit Paaren: 2× = nur die erste Hälfte der Tage (gleich viele Trainings).
  // Die Sätze pro Woche bleiben immer gleich (volDiv = perWeek).
  'wiz-freq': el => {
    const n = Number(el.dataset.n);
    if (n !== wiz.perWeek) {
      wiz.perWeek = wiz.volDiv = n;
      if (wiz.cat !== 'custom') wiz.days = n === 2 ? halfDays(wiz.split) : splitDays(wiz.split);
      wizResetPlan();
    }
    render();
  },
  'wiz-prog': el => { wiz.progression[el.dataset.key] = !wiz.progression[el.dataset.key]; render(); },
  // Aufteilung wählen (leer = zurück zur Vorauswahl); gibt es nur eine Vorlage, wird sie direkt gewählt
  // Erfahrung wählen: ändert Empfehlungen, Vorlagen, Volumen und Tank -> Plan wird neu vorgeschlagen
  'wiz-level': el => {
    if (wiz.level !== el.dataset.k) {
      wiz.level = el.dataset.k;
      if (!wiz.timeSet) wiz.timeMax = wizTimePath() ? 45 : needsCoach() ? 60 : 90;  // v317: Neulinge und Einsteiger starten mit 60 Minuten
      wiz.sessions = null; wiz.cat = null; wiz.split = null; wiz.days = [];
      wizResetPlan();
    }
    render();
  },
  // Geräte: freie Gewichte + Maschinen oder nur Maschinen -> Übungen werden danach neu gewählt
  'wiz-equip': el => {
    if (wiz.equip !== el.dataset.k) { wiz.equip = el.dataset.k; wiz.picks = {}; wiz.swaps = {}; wiz.mobEq = null; }
    if (wiz.equip === 'home') homeData();
    render();
  },
  // Heim-Ausrüstung (Assistent und Plan-Reiter)
  'heq-w': el => {
    const h = homeData(), k = el.dataset.k, v = Number(el.dataset.v);
    h[k] = h[k].includes(v) ? h[k].filter(x => x !== v) : [...h[k], v].sort((a, b) => a - b);
    if (wiz) wiz.picks = {};
    saveData(); render();
  },
  'heq-add': el => {
    const h = homeData(), k = el.dataset.k;
    const inp = document.querySelector(`[data-field="heq-${k}"]`);
    const v0 = parseNum(inp && inp.value), v = v0 == null ? null : uK(v0);  // v303: bei lb Eingabe in lb
    if (v == null || v <= 0 || v > 100) { alert('Bitte ein Gewicht zwischen 0,5 und 100 kg eintragen.'); return; }
    const r = unitLb() ? lbKg(Math.round(v0 * 2) / 2) : Math.round(v * 4) / 4;
    if (!h[k].includes(r)) h[k] = [...h[k], r].sort((a, b) => a - b);
    if (wiz) wiz.picks = {};
    saveData(); render();
  },
  'heq-clear': el => { homeData()[el.dataset.k] = []; if (wiz) wiz.picks = {}; saveData(); render(); },
  'heq-band': el => {
    const h = homeData(), v = Number(el.dataset.v);
    h.bands = h.bands.includes(v) ? h.bands.filter(x => x !== v) : [...h.bands, v].sort();
    if (wiz) wiz.picks = {};
    saveData(); render();
  },
  'heq-flag': el => { const h = homeData(); h[el.dataset.k] = !h[el.dataset.k]; if (wiz) wiz.picks = {}; saveData(); render(); },
  'heq-bench': el => { homeData().bench = Number(el.dataset.v); if (wiz) wiz.picks = {}; saveData(); render(); },
  'heq-open': () => go('homeeq'),
  'heq-done': () => go('plan'),
  // App-Plan oder eigenen Plan übernehmen
  'wiz-mode': el => {
    wiz.mode = el.dataset.m;  // v270: auch „Tabelle“ fragt erst nach der Steigerung (progchoice), dann trainplan.js
    if (wiz.mode !== 'app') { wiz.goal = null; wiz.style = 'mid'; }
    render();
  },
  // Trainings pro Woche wählen -> passende Vorlagen (eigener Plan: so viele Tage zum Ausfüllen)
  'wiz-sessions': el => {
    if (wiz.mode === 'own') { wiz.ownN = Number(el.dataset.n); render(); return; }
    const n = Number(el.dataset.n);
    if (wiz.sessions !== n) { wiz.sessions = n; wiz.cat = null; wiz.split = null; wiz.days = []; wizResetPlan(); }
    render();
  },
  // v400: „Weiter“ für Schritte mit einer Auswahl (Erfahrung, Ausstattung, Plan-Art, Ziel, Trainingstage, Aufteilung)
  'wiz-go': () => {
    const st = wiz.step;
    if (st === 'sessions' && wiz.mode === 'own') {
      const n = wiz.ownN || wiz.own.length;
      if (!n) return;
      while (wiz.own.length < n) wiz.own.push({ name: `Tag ${String.fromCharCode(65 + wiz.own.length)}`, exercises: [ownBlank()] });
      wiz.own.length = n;
      Object.assign(wiz, { oi: 0, step: 'ownday' });
      go('wizard');
      return;
    }
    if (st === 'split') { if (wiz.split || wiz.cat === 'custom') wizAfterSplit(); return; }
    if (st === 'equip' && wiz.equip === 'cali') { wiz.equip = null; actions['cali-open']({ dataset: { from: 'wizard' } }); return; }  // Calisthenics hat einen eigenen Ablauf
    const f = wizFlow();
    wiz.step = f[f.indexOf(st) + 1] || (st === 'sessions' ? 'split' : st);
    go('wizard');
  },
  // Vorlage wählen: Tage neu setzen, Volumen/RIR/Übungen werden danach neu vorgeschlagen
  // Volumen-Variante: Volumen und Tank werden danach neu vorgeschlagen
  'wiz-quick': () => wizQuick(),  // Einfach-Modus: Plan direkt fertigstellen
  'wiz-tech-open': el => { const k = nameKey(el.dataset.n); wiz.techOpen = wiz.techOpen === k ? null : k; render(); },
  'wiz-tech': el => {
    wiz.tech = wiz.tech || {};
    const k = nameKey(el.dataset.n), t = el.dataset.k;
    if (t) wiz.tech[k] = { k: t, at: 'last', n: TECH_DEF_N[t] }; else delete wiz.tech[k];
    render();
  },
  'wiz-ss': el => {
    const v = el.dataset.v === '1';
    if (!!wiz.ss !== v) { wiz.ss = v; wiz.volKey = {}; }
    render();
  },
  'wiz-time': el => {
    const m = Number(el.dataset.m);
    wiz.timeSet = true;
    if (wiz.timeMax !== m) { wiz.timeMax = m; wiz.volKey = {}; }
    render();
  },
  'wiz-quick-go': () => wizQuick(),
  'wiz-split': el => {
    wiz.split = el.dataset.id;
    wiz.cat = SPLITS.find(s => s.id === wiz.split).tag;
    wiz.days = splitDays(wiz.split);
    render();
  },
  // Eigene Aufteilung: Trainingstage selbst zusammenstellen
  'wiz-custom': () => {
    wiz.cat = 'custom'; wiz.split = null; wiz.days = [];
    render();
  },
  // eigener Plan: Übungen eines Tages
  'own-add-ex': () => {
    wiz.own[wiz.oi].exercises.push(ownBlank());
    render();
    const inputs = $view.querySelectorAll('[data-field="own-name"]');
    inputs[inputs.length - 1].focus();
  },
  'own-del-ex': el => { const x = wiz.own[wiz.oi].exercises[Number(el.dataset.e)]; if (x && (x.name || '').trim() && !askOk(`„${x.name.trim()}“ entfernen?`)) return; wiz.own[wiz.oi].exercises.splice(Number(el.dataset.e), 1); render(); },
  'own-prev': () => actions.back(),
  'own-next': () => {
    const d = wiz.own[wiz.oi];
    if (!d.exercises.some(e => e.name.trim())) { alert('Bitte mindestens eine Übung für diesen Tag eintragen.'); return; }
    if (wiz.oi < wiz.own.length - 1) wiz.oi++;
    else if (wiz.resume) { ownResumeSave(); return; }
    else wiz.step = 'ownname';
    go('wizard');
  },
  // Übung eine Stelle nach oben (-1) bzw. unten (+1)
  'own-ex-move': el => {
    const list = wiz.own[wiz.oi].exercises, i = Number(el.dataset.e), j = i + Number(el.dataset.d);
    if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    render();
  },
  // Weitere Tage später erstellen: mit den fertigen Tagen speichern (neuer Plan: erst Name und Steigerung)
  'own-later': () => {
    const filled = wiz.own.some(d => d.exercises.some(e => e.name.trim()));
    if (wiz.resume) { ownResumeSave(); return; }
    if (!filled) { alert('Bitte erst mindestens einen Trainingstag mit Übungen füllen.'); return; }
    wiz.step = 'ownname';
    go('wizard');
  },
  'own-resume': el => ownResume(el && el.dataset && el.dataset.id),
  'wiz-own-prog': el => { wiz.ownProg = el.dataset.k; render(); },
  'wiz-prog-pick': el => {
    const k = el.dataset.k;
    if (wiz.mode === 'app' && k !== 'app') {  // v360: Normal / Mehr / Weniger Volumen / Keine automatische Steigerung
      wiz.ownProg = k === 'own' ? 'own' : 'app';
      const st = k === 'own' ? 'mid' : k;
      if (wiz.style !== st) { wiz.style = st; wiz.rir = {}; wiz.volKey = {}; }
    } else wiz.ownProg = k;
    render();
  },
  // v360: Ziel wählen (Zeit-Pfad: weniger Volumen, kürzere Trainings, Mobility 1)
  'wiz-goal': el => {
    const k = el.dataset.k === 'time' ? 'time' : 'max';
    if (wiz.goal !== k) {
      wiz.goal = k;
      wiz.ownProg = 'app'; wiz.style = k === 'time' ? 'low' : 'mid'; wiz.rir = {}; wiz.volKey = {};
      wiz.sessions = null; wiz.cat = null; wiz.split = null; wiz.days = [];
      if (!wiz.timeSet) wiz.timeMax = k === 'time' ? 45 : needsCoach() ? 60 : 90;
      if (!wiz.mobSet) wiz.mob = k === 'time' ? 1 : 2;
      wizResetPlan();
    }
    render();
  },
  // v360: Zeit-Pfad fertig: Aufteilung wählen, Übungen automatisch, dann die Vorschau (Einfach: direkt speichern)
  'wiz-time-go': () => wizTimeGo(),
  'wiz-prog-go': () => {
    if (wiz.mode === 'import') { const p = wiz.ownProg; actions['tp-open'](); tpProgPreset = p; return; }  // Tabelle übernehmen (trainplan.js)
    wiz.step = wizNext();
    go('wizard');
  },
  'wiz-own-level': el => { wiz.level = el.dataset.k; render(); },
  // eigenen Plan speichern: Tage „Frei“ (Sätze × Wdh. pro Übung) – ohne Progression, Zyklen und Deload oder
  // (wiz.ownProg 'app') mit der Steigerung der App wie beim Tabellen-Import
  'wiz-commit-own': () => {
    const app = wiz.ownProg === 'app';
    if (app && !wiz.level) { alert('Bitte wähle noch deine Trainingserfahrung. Danach richtet sich die Steigerung.'); return; }
    if (draft && !askOk(`Es läuft noch ein Training (${draft.dayName}). Trotzdem den neuen Plan aktiv setzen?`)) return;
    // Tage ohne Übungen bleiben leer = „noch zu erstellen“ (siehe pendingDaysHtml)
    const days = wiz.own.map(d => ({ id: uid(), name: d.name.trim() || 'Trainingstag', intensity: '', exercises: ownExercises(d, app) }));
    const plan = newPlan(wiz.name.trim() || 'Mein Plan', days);
    plan.byHand = true;  // selbst eingetragen: offene Tage werden mit demselben Formular weiter erstellt
    plan.mob = wizMobL();  // v355, v358: Stufe 0–3
    wizMobEqSave();  // v375
    if (app) Object.assign(plan, { level: wiz.level, rirMode: 'auto', rirCourse: 'strong', rirStyle: 0 });
    else Object.assign(plan, { own: true, progression: { volume: false, load: false } });
    if (wizMachines()) plan.equip = 'machine';  // Ersetzen: passende Übungen zuerst
    if (wizHome()) plan.equip = 'home';
    data.plans.push(plan);
    cycleLeave();  // v367: Stand des bisherigen Plans merken
    data.activePlanId = plan.id;
    cycleStartNew();  // v367: Zyklus 1 bzw. fortlaufend
    saveData();
    wiz = null;
    const open = openDays(plan).length;
    toast(open ? `„${plan.name}“ erstellt ✔ | noch ${open} Tag${open === 1 ? '' : 'e'} zu erstellen` : `„${plan.name}“ erstellt und aktiv ✔`);
    go('plan');
  },
  'wiz-lib-add': el => { wizAddDay(dayLibrary()[Number(el.dataset.i)]); render(); },
  'wiz-lib-del': el => {
    const t = data.dayTemplates.find(x => x.id === el.dataset.id);
    if (!askOk(`Eigenen Trainingstag „${t.name}“ dauerhaft löschen?`)) return;
    data.dayTemplates = data.dayTemplates.filter(x => x !== t);
    saveData(); render();
  },
  'wiz-newday-int': el => { wiz.newDay.intensity = el.dataset.k; render(); },
  'wiz-newday-group': el => {
    const nd = wiz.newDay, g = el.dataset.g;
    nd.groups = nd.groups.includes(g) ? nd.groups.filter(x => x !== g) : [...nd.groups, g];
    render();
  },
  // neuen Trainingstag dauerhaft speichern (data.dayTemplates) und gleich in den Entwurf übernehmen
  'wiz-newday-save': () => {
    const nd = wiz.newDay;
    if (!nd.name.trim()) { alert('Bitte einen Namen für den Trainingstag eingeben.'); return; }
    if (!nd.groups.length) { alert('Bitte mindestens eine Muskelgruppe auswählen.'); return; }
    const t = { id: uid(), name: nd.name.trim(), intensity: nd.intensity, groups: [...nd.groups] };
    data.dayTemplates.push(t);
    saveData();
    wizAddDay(t);
    wiz.newDay = { name: '', intensity: 'heavy', groups: [] };
    render();
    toast(`„${t.name}“ gespeichert und hinzugefügt`);
  },
  'wiz-day-del': el => { const d = wiz.days[Number(el.dataset.d)]; if (d && !askOk(`„${d.name}“ entfernen?`)) return; wiz.days.splice(Number(el.dataset.d), 1); render(); },
  'wiz-dayint': el => { wiz.days[el.dataset.d].intensity = el.dataset.k; render(); },
  'wiz-daygroup': el => {
    const d = wiz.days[el.dataset.d], g = el.dataset.g;
    d.groups = d.groups.includes(g) ? d.groups.filter(x => x !== g) : [...d.groups, g];
    render();
  },
  'wiz-focus': el => {
    const list = el.dataset.kind === 'prio' ? wiz.prio : wiz.low;
    const g = el.dataset.g;
    const i = list.indexOf(g);
    if (i >= 0) list.splice(i, 1);
    else if (list.length >= MAX_FOCUS) { toast(`Höchstens ${MAX_FOCUS} Muskelgruppen`); return; }
    else list.push(g);
    render();
  },
  'wiz-focus-none': el => {
    if (el.dataset.kind === 'prio') wiz.prio = []; else wiz.low = [];
    if (el.dataset.to === 'short') { actions['wiz-short-go'](); return; }
    actions['wiz-step'](el);
  },
  'wiz-step': el => {
    const to = el.dataset.to;
    if (to === 'preview' && wiz.step !== 'preview') wiz.pdi = wiz.step === 'intq' || wiz.step === 'deloadq' ? 1e9 : 0;
    const leavingDays = wiz.step === 'days' && wizFlow().indexOf(to) > wizFlow().indexOf('days');
    if (leavingDays) {
      if (!wiz.days.length) { alert('Bitte mindestens einen Trainingstag hinzufügen.'); return; }
      if (!wizGroups().length) { alert('Bitte den Trainingstagen Muskelgruppen zuweisen.'); return; }
      // Schwerpunkte nur für Muskelgruppen, die noch im Plan sind
      wiz.prio = wiz.prio.filter(g => wizGroups().includes(g));
      wiz.low = wiz.low.filter(g => wizGroups().includes(g));
    }
    if (to === 'volume') syncGroups();
    wiz.volEdit = wiz.rirEdit = false;  // Volumen/RIR erst wieder nur zum Ansehen
    wiz.step = to;
    go('wizard');
  },
  // Antwort merken, dann erst Volumen und RIR zeigen (Übungen werden danach gewählt, siehe wiz-after-rir)
  'wiz-auto': el => {
    wiz.autoYes = !!el.dataset.yes;
    syncGroups();
    wizFitNew();
    wiz.volEdit = wiz.rirEdit = false;
    wiz.step = 'volume';
    go('wizard');
  },
  // Volumen/RIR: zwischen Ansehen und Bearbeiten umschalten (data-k = volEdit | rirEdit)
  'wiz-edit': el => { wiz[el.dataset.k] = !wiz[el.dataset.k]; render(); },
  // v317 Standard: nach der Priorität Volumen berechnen, Übungen automatisch wählen, Name aus der Vorlage
  'wiz-short-go': () => {
    const tpl = SPLITS.find(x => x.id === wiz.split);
    if (tpl && /^Plan \d+$/.test(wiz.name)) wiz.name = tpl.label;
    syncGroups();
    wiz.autoYes = true;
    wizFitNew();
    actions['wiz-after-rir']();
  },
  'wiz-after-rir': () => {
    wiz.fromPreview = false;
    wiz.volEdit = wiz.rirEdit = false;
    if (wiz.autoYes) {
      for (const g of wizGroups()) wiz.picks[g] = autoPicks(g);
      wiz.step = 'preview';
    } else {
      wiz.gi = 0;
      wiz.step = 'manual';
    }
    go('wizard');
  },
  // Übungen aus der Vorschau heraus anpassen: „Zurück“ bei der ersten Muskelgruppe führt wieder zur Vorschau
  'wiz-pday': el => { wiz.pdi = Number(el.dataset.i); wiz.swapOpen = null; render(); window.scrollTo(0, 0); },
  'wiz-adjust': () => { wiz.gi = 0; wiz.step = 'manual'; wiz.fromPreview = true; go('wizard'); },
  'wiz-gprev': () => {
    if (wiz.gi > 0) wiz.gi--;
    else { wiz.step = wiz.fromPreview ? 'preview' : (feat('wiz-full') ? 'rir' : wizFlow().slice(-1)[0]); wiz.fromPreview = false; }
    go('wizard');
  },
  'wiz-gnext': () => {
    if (wiz.gi < wizGroups().length - 1) wiz.gi++;
    else { wiz.step = 'preview'; wiz.fromPreview = false; }
    go('wizard');
  },
  'wiz-topreview': () => { wiz.step = 'preview'; wiz.fromPreview = false; go('wizard'); },
  'wiz-unpick': el => { const n = (wiz.picks[wizGroups()[wiz.gi]] || [])[Number(el.dataset.i)]; if (n && !askOk(`„${n}“ entfernen?`)) return; wiz.picks[wizGroups()[wiz.gi]].splice(Number(el.dataset.i), 1); render(); },
  'wiz-chip': el => wizAddPick(el.dataset.name),
  'wiz-add-typed': () => {
    const input = $view.querySelector('[data-field="wiz-add"]');
    if (!input.value.trim()) { alert('Bitte erst eine Übung eintippen.'); return; }
    wizAddPick(exFromDisp(input.value));
  },
  'wiz-commit': () => {
    const days = buildPlanDays();
    if (!days.some(d => d.exercises.length)) { alert('Der Plan enthält noch keine Übungen.'); return; }
    if (draft && !askOk(`Es läuft noch ein Training (${draft.dayName}). Trotzdem den neuen Plan aktiv setzen?`)) return;
    const plan = newPlan(wiz.name.trim() || 'Neuer Plan', days);
    plan.volume = wiz.volume;
    if (wiz.rirEdited) Object.assign(plan, { rirPlan: wiz.rir, rirMode: 'table' });  // selbst bearbeitete Tabelle
    else Object.assign(plan, { rirPlan: {}, rirMode: 'auto', rirCourse: wiz.course || 'strong', rirStyle: wizStyle().rir, volStyle: wiz.style || 'mid' });
    plan.progression = { ...wiz.progression, load: true };
    if (wiz.ownProg === 'own') Object.assign(plan, { own: true, progression: { volume: false, load: false } });  // v270: ohne Vorgaben
    plan.perWeek = wiz.rotate ? 1 : wiz.perWeek;
    if (wiz.rotate) plan.rotate = wiz.rotate;  // Wechsel-Plan (siehe dayTimes in app.js)
    if (wiz.level) plan.level = wiz.level;
    plan.timeMax = wiz.timeMax || null;  // gewählte Höchstdauer (nur zur Info, null = ohne Grenze)
    plan.timeMin = wizTimeMin() || null;  // v371: Untergrenze des Zeitrahmens
    plan.mob = wizMobL();  // v355, v358: Stufe 0–3
    wizMobEqSave();  // v375
    if (wizMachines()) plan.equip = 'machine';  // Ersetzen schlägt dann zuerst Maschinen vor
    if (wizHome()) plan.equip = 'home';          // nur vorhandene Gewichte, Ersetzen zuerst passende Heim-Übungen
    data.plans.push(plan);
    cycleLeave();  // v367: Stand des bisherigen Plans merken
    data.activePlanId = plan.id;
    // eingetippte Wochenzahlen jetzt mit den echten Tagen genau verteilen (ggf. 1 Satz mehr an einzelnen Tagen)
    for (const [g, list] of Object.entries(wiz.weekWanted)) {
      list.forEach((n, w) => { if (n != null && plan.volume[g]) setWeeklyVolume(g, w, n); });
    }
    data.cycle.defWeeks = wiz.weeks;
    data.cycle.adj = 0;
    data.cycle.buildWeeks = wiz.weeks;
    if (wiz.deload === 'self' || wiz.deload === 'rest') plan.deload = wiz.deload;  // v365: auch Pause statt Deload
    // neuer Zyklus 1 – mit welcher Woche er beginnt, fragt die App beim ersten Training (siehe entryweek in app.js)
    cycleStartNew();  // v367: Zyklus 1 bzw. fortlaufend
    plan.askEntry = true;
    saveData();
    wiz = null;
    toast(`„${plan.name}“ erstellt und aktiv ✔`);
    go('start');  // v317: Startseite mit großem „Erstes Training starten“
  },
});

Object.assign(fields, {
  'wiz-name': el => { wiz.name = el.value; },
  'wiz-swap-name': el => showSuggestions(el),
  'wiz-dayname': el => { wiz.days[el.dataset.d].name = el.value; },
  // eigener Plan (Werte als Text, ausgewertet beim Speichern)
  'own-dayname': el => { wiz.own[wiz.oi].name = el.value; },
  'own-name': el => { wiz.own[wiz.oi].exercises[el.dataset.e].name = exFromDisp(el.value); showSuggestions(el); },
  'own-sets': el => { wiz.own[wiz.oi].exercises[el.dataset.e].sets = el.value; },
  'own-reps': el => { wiz.own[wiz.oi].exercises[el.dataset.e].reps = el.value; },
  'own-kg': el => { wiz.own[wiz.oi].exercises[el.dataset.e].kg = el.value; },
  'wiz-newday-name': el => { wiz.newDay.name = el.value; },
  // Sätze pro Training (für alle Tage gleich) -> Wochenzahl anpassen
  'wiz-vol': el => {
    const n = parseInt(el.value, 10);
    if (!isFinite(n) || n < 0 || n > 30) return;
    const g = el.dataset.g, w = +el.dataset.w;
    wiz.volume[g][w] = n;
    if (wiz.weekWanted[g]) wiz.weekWanted[g][w] = null;
    const week = $view.querySelector(`[data-field="wiz-volw"][data-g="${g}"][data-w="${w}"]`);
    if (week) week.value = wizWeekly(g, w);
    const t = $view.querySelector(`[data-wizweek="${g}"]`);
    if (t) t.textContent = wizWeekText(g);
    const dur = $view.querySelector('[data-wizdur]');
    if (dur) dur.innerHTML = wizDurText();
  },
  // Sätze pro Woche -> pro Training (abgerundet); der Rest wird beim Speichern auf einzelne Tage verteilt
  'wiz-volw': el => {
    const n = parseInt(el.value, 10);
    if (!isFinite(n) || n < 1 || n > 80) return;
    const g = el.dataset.g, w = +el.dataset.w;
    const sessions = Math.max(1, sessionsWith(g));
    wiz.volume[g][w] = Math.max(1, Math.floor(n / sessions));
    (wiz.weekWanted[g] || (wiz.weekWanted[g] = [null, null, null, null]))[w] = n;
    const per = $view.querySelector(`[data-field="wiz-vol"][data-g="${g}"][data-w="${w}"]`);
    if (per) per.value = wiz.volume[g][w];
    const t = $view.querySelector(`[data-wizweek="${g}"]`);
    if (t) t.textContent = wizWeekText(g);
    const dur = $view.querySelector('[data-wizdur]');
    if (dur) dur.innerHTML = wizDurText();
  },
  'wiz-rir': el => {
    const n = parseNum(el.value);
    if (n == null || n < 0 || n > 6) return;
    wiz.rir[el.dataset.g][+el.dataset.w] = n;
    wiz.rirEdited = true;
    wizRirLowUpdate();
  },
  // „Alle“: ganze Spalte auf einmal setzen
  'wiz-rir-all': el => {
    const n = parseNum(el.value);
    if (n == null || n < 0 || n > 6) return;
    const w = +el.dataset.w;
    for (const g of wizGroups()) {
      wiz.rir[g][w] = n;
      wiz.rirEdited = true;
      const inp = $view.querySelector(`[data-field="wiz-rir"][data-g="${g}"][data-w="${w}"]`);
      if (inp) inp.value = fmtNum(n);
    }
    wizRirLowUpdate();
  },
  'wiz-add': el => {
    const g = wizGroups()[wiz.gi];
    // Übungen dieser Muskelgruppe zuerst vorschlagen
    const pool = [...EXERCISE_LIST.filter(([, , gr]) => gr === g).map(([n]) => n), ...ownExerciseNames(), ...EXERCISES];
    showSuggestions(el, uniqueNames(pool));
  },
});

// v267: Schieberegler für die Zykluslänge – beim Ziehen nur Beschriftung und Text, beim Loslassen neu zeichnen
fields['wiz-weeks-range'] = el => {
  wiz.weeks = Math.min(CYCLE_MAX, Math.max(4, Number(el.value) || 4));
  const info = cycleLenInfo(wiz.weeks, wiz.deload === 'rest'), set = (id, t) => { const x = document.getElementById(id); if (x) x.textContent = t; };
  set('wiz-weeks-n', `${wiz.weeks} Trainingswochen`); set('wiz-weeks-tag', info.tag);
  const p = document.getElementById('wiz-weeks-info'); if (p) p.innerHTML = info.text;
  document.querySelectorAll('.cyc-overview > div').forEach((d, i) => d.classList.toggle('on', i === (wiz.weeks <= 5 ? 0 : wiz.weeks <= 8 ? 1 : 2)));
};
document.addEventListener('change', e => { if (e.target.dataset && e.target.dataset.field === 'wiz-weeks-range' && wiz) render(); });
// v358: Mobility-Regler im Assistenten (Text sofort, neu zeichnen beim Loslassen)
fields['wiz-mob-range'] = el => {
  wiz.mob = Math.min(3, Math.max(0, Number(el.value) || 0)); wiz.mobSet = true;
  const l = wiz.mob, n = document.getElementById('wiz-mob-n'), p = document.getElementById('wiz-mob-info');
  if (n) n.textContent = tr(mobCountText(l));  // v476: Zahl der Übungen
  if (p) p.textContent = tr(mobLevelText(l));
};
document.addEventListener('change', e => { if (e.target.dataset && e.target.dataset.field === 'wiz-mob-range' && wiz) render(); });
