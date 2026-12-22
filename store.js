/* LockYourGains | © 2026 Alexander Hundt | Alle Rechte vorbehalten – siehe LICENSE */
'use strict';
/* v501 (User 2026-12-20): Vorbereitete Funktionen der Store-App, AUSGESCHALTET.
   Jede Funktion läuft nur, wenn (1) die App aus dem Store kommt (NATIVE.on), (2) sie in NATIVE_FEATURES bzw. beim Bau
   (www_bauen.py --features …) eingeschaltet ist und (3) der zugehörige Baustein (Plugin) eingebaut ist.
   Im Browser und in der Store-App ohne Schalter ändert sich nichts.
   - scanner:    Barcode-Scanner des Handys (ML Kit / Apple Vision), sonst der eingebaute Web-Scanner
   - health:     „Aus Health“ liest Schritte, Gewicht, Kalorien und Eiweiß direkt aus Apple Health / Health Connect
   - autoBackup: wöchentliche Sicherung als Datei auf dem Handy (die letzten 4 bleiben)
   - purchases:  Vollversion über App Store / Google Play (RevenueCat): Bezahl-Seite, Wiederherstellen, Gutscheincode
   - reminder:   Trainingserinnerung als Mitteilung an gewählten Wochentagen (v511)
   - review:     einmalige Bitte um Bewertung nach dem 10. Training über die Store-Funktion (v511)
   Dazu (v511) die Umzugskarte für die Web-App (STORE_MOVE), ebenfalls AUS. */

/* ---------- Barcode-Scanner ---------- */
// Ergebnis: { code } | { cancelled: true } | { fallback: true } (dann übernimmt der Web-Scanner)
async function nativeScan() {
  const BS = NATIVE.plug('BarcodeScanner');
  if (!BS) return { fallback: true };
  try {
    if (NATIVE.platform === 'android') {
      // Android: Scanner von Google Play-Dienste, braucht keine Kamera-Erlaubnis, muss aber einmal geladen sein
      const a = await BS.isGoogleBarcodeScannerModuleAvailable();
      if (!a || !a.available) {
        BS.installGoogleBarcodeScannerModule().catch(() => {});
        toast('Der Scanner des Handys wird gerade eingerichtet. Bis dahin nutzt die App ihren eigenen Scanner.');
        return { fallback: true };
      }
    } else {
      const p = await BS.checkPermissions();
      if (!p || p.camera !== 'granted') {
        const q = await BS.requestPermissions();
        if (!q || q.camera !== 'granted') {
          toast('Ohne Kamera-Erlaubnis geht der Scanner nicht. Du kannst die Nummer auch eintippen.');
          return { cancelled: true };
        }
      }
    }
    const r = await BS.scan({ formats: ['EAN_13', 'EAN_8', 'UPC_A', 'UPC_E'] });
    const c = r && r.barcodes && r.barcodes[0];
    return c && c.rawValue ? { code: c.rawValue } : { cancelled: true };
  } catch (e) {
    if (/cancel/i.test(String(e && (e.message || e.code || e)))) return { cancelled: true };
    if (typeof errLog === 'function') errLog('Scanner: ' + (e && e.message || e), e && e.stack);
    return { fallback: true };
  }
}

/* ---------- Apple Health / Health Connect ---------- */
// Eiweiß gibt der Baustein nur unter Android heraus (Health Connect); auf dem iPhone würde die Anfrage sonst scheitern
const NH_READ = () => NATIVE.platform === 'android' ? ['steps', 'weight', 'dietaryEnergyConsumed', 'dietaryProtein'] : ['steps', 'weight', 'dietaryEnergyConsumed'];
const nativeHealthName = () => NATIVE.platform === 'ios' ? 'Apple Health' : 'Health Connect';
// Liest einen Tag und liefert ihn als Text im Format des Kurzbefehls (applyHealthText übernimmt ihn) oder null
async function nativeHealthText(day = todayISO()) {
  const H = NATIVE.plug('Health');
  if (!H) return null;
  try {
    const av = await H.isAvailable();
    if (!av || !av.available) {
      toast(NATIVE.platform === 'android'
        ? 'Health Connect ist auf diesem Handy nicht eingerichtet. Du findest es im Play Store.'
        : 'Apple Health ist auf diesem Gerät nicht verfügbar.');
      return null;
    }
    await H.requestAuthorization({ read: NH_READ() });
  } catch (e) {
    toast(`${nativeHealthName()} hat den Zugriff nicht erlaubt.`);
    return null;
  }
  const t0 = new Date(day + 'T00:00:00'), start = t0.toISOString(), end = new Date(t0.getTime() + 864e5).toISOString();
  const sum = async type => {
    try {
      const r = await H.queryAggregated({ dataType: type, startDate: start, endDate: end, bucket: 'day', aggregation: 'sum' });
      const s = (r && r.samples || []).reduce((a, x) => a + (+x.value || 0), 0);
      return s > 0 ? s : null;
    } catch (e) { return null; }
  };
  const steps = await sum('steps'), kcal = await sum('dietaryEnergyConsumed'), prot = NH_READ().includes('dietaryProtein') ? await sum('dietaryProtein') : null;
  let kg = null;
  try {
    const r = await H.readSamples({ dataType: 'weight', startDate: start, endDate: end, limit: 1, ascending: false });
    const s = r && r.samples && r.samples[0];
    if (s) kg = s.unit === 'gram' ? s.value / 1000 : s.value;
  } catch (e) { /* ohne Gewicht */ }
  const parts = [`Datum: ${day}`];
  if (steps != null) parts.push(`Schritte: ${Math.round(steps)}`);
  if (kg != null) parts.push(`Gewicht: ${String(Math.round(kg * 10) / 10).replace('.', ',')}`);
  if (kcal != null) parts.push(`Kalorien: ${Math.round(kcal)}`);
  if (prot != null) parts.push(`Eiweiß: ${Math.round(prot)}`);
  if (parts.length === 1) {
    toast(`In ${nativeHealthName()} gibt es für heute keine Schritte, kein Gewicht und keine Ernährungswerte.`);
    return null;
  }
  return parts.join(' ');
}

/* ---------- Automatische Sicherung ---------- */
// iPhone: Ordner „Dokumente“ der App (in der Dateien-App unter „Auf meinem iPhone“ sichtbar, ios_einrichten.mjs --autobackup).
// Android: App-Speicher (mit der Geräte-Sicherung bei Google gesichert, wenn sie eingeschaltet ist).
const AB_DIR = 'Sicherungen', AB_KEEP = 4, AB_DAYS = 7, AB_KEY = 'trainingsapp-autosicherung';
const abDirectory = () => NATIVE.platform === 'ios' ? 'DOCUMENTS' : 'DATA';
const abLast = () => { try { return localStorage.getItem(AB_KEY) || ''; } catch (e) { return ''; } };
async function autoBackupRun(force = false) {
  if (!nativeFeat('autoBackup') || !storeReady || !hasOwnData()) return false;
  const last = abLast();
  if (!force && last && daysSinceISO(last) < AB_DAYS) return false;
  const FS = NATIVE.plug('Filesystem');
  const day = todayISO(), name = `${APP_SHORT}-Sicherung ${day}.json`;
  try {
    const json = JSON.stringify({ ...data, exportedAt: new Date().toISOString(), auto: true });
    await FS.writeFile({ path: `${AB_DIR}/${name}`, data: json, directory: abDirectory(), encoding: 'utf8', recursive: true });
    localStorage.setItem(AB_KEY, day);
    // ältere aufräumen: die neuesten AB_KEEP bleiben
    const ls = await FS.readdir({ path: AB_DIR, directory: abDirectory() });
    const files = (ls && ls.files || []).map(f => typeof f === 'string' ? f : f.name)
      .filter(n => /-Sicherung \d{4}-\d\d-\d\d\.json$/.test(n)).sort().reverse();
    for (const old of files.slice(AB_KEEP)) {
      try { await FS.deleteFile({ path: `${AB_DIR}/${old}`, directory: abDirectory() }); } catch (e) { /* egal */ }
    }
    return true;
  } catch (e) {
    if (typeof errLog === 'function') errLog('Automatische Sicherung: ' + (e && e.message || e), e && e.stack);
    return false;
  }
}
// Zeile für Optionen → Deine Daten
function autoBackupInfo() {
  if (!nativeFeat('autoBackup')) return '';
  const last = abLast();
  const where = NATIVE.platform === 'ios' ? 'in der Dateien-App unter „Auf meinem iPhone“ → LockYourGains' : 'im Speicher der App';
  return ` Automatische Sicherung: ${last ? `zuletzt am ${fmtDate(last + 'T12:00:00')}` : 'noch keine'}, jede Woche, die letzten ${AB_KEEP} liegen ${where}.`;
}

/* ---------- Vollversion (Käufe) ---------- */
// Noch offen (Alex): Modell, Preise, Grenze kostenlos/bezahlt, Testphase. Die Produkte selbst (Namen, Preise, Abo-Laufzeit,
// Testphase) kommen aus App Store Connect / Google Play Console über RevenueCat – hier steht nur, was die App dafür braucht.
const NATIVE_PAY = {
  apiKeyIos: '',          // RevenueCat: öffentlicher Schlüssel für iOS (appl_…)
  apiKeyAndroid: '',      // RevenueCat: öffentlicher Schlüssel für Android (goog_…)
  entitlement: 'pro',     // Name der Berechtigung in RevenueCat
  freeMode: 'e',          // höchster Modus ohne Kauf (Idee November: Einfach kostenlos)
  termsUrl: '',           // Nutzungsbedingungen (Pflicht bei Abos)
  privacyUrl: '',         // Datenschutzerklärung im Netz
};
const PAY_KEY = 'trainingsapp-vollversion';  // { active, until (ms|null), t } – letzte bekannte Freischaltung, für unterwegs ohne Netz
let payReady = false, payOffer = null, payBusy = false;
const payKey = () => NATIVE.platform === 'ios' ? NATIVE_PAY.apiKeyIos : NATIVE_PAY.apiKeyAndroid;
const payOn = () => nativeFeat('purchases') && !!payKey();
let payMem = null;  // appMode() fragt oft, daher im Speicher halten
function payCache() {
  if (!payMem) { try { payMem = JSON.parse(localStorage.getItem(PAY_KEY)) || {}; } catch (e) { payMem = {}; } }
  return payMem;
}
// v511: Kulanz ohne Netz. Läuft das Abo ab, während die App den Store nicht erreicht (Studio ohne Empfang), ist es
// meist schon verlängert, die App weiß es nur noch nicht. Solange die letzte Bestätigung vom Server älter ist als das
// Ablaufdatum, bleibt die Vollversion noch PAY_GRACE Tage frei. Hat der Server nach dem Ablauf „nicht aktiv“ gemeldet, gilt das sofort.
const PAY_GRACE = 7;
function payActive() {
  if (!payOn()) return true;  // ohne Bezahlversion ist alles frei
  const c = payCache(), now = Date.now();
  if (c.until != null && c.until <= now) return !!c.lastActive && (c.t || 0) < c.until && now < c.until + PAY_GRACE * 864e5;
  return !!c.active;
}
function payStore(info) {
  const e = info && info.entitlements && info.entitlements.active && info.entitlements.active[NATIVE_PAY.entitlement];
  // Zeitpunkt der Server-Antwort (requestDate); ohne Netz liefert RevenueCat die alte, zwischengespeicherte Antwort
  const req = info && Date.parse(info.requestDate);
  const old = payCache();
  const v = { active: !!(e && e.isActive !== false), until: e && e.expirationDateMillis ? e.expirationDateMillis : null,
    t: req > 0 ? req : Date.now() };
  // Abgelaufen laut zwischengespeicherter Antwort, aber nie vom Server nach dem Ablauf bestätigt: Ablaufdatum für die Kulanz behalten
  if (!v.active && (old.active || old.lastActive) && old.until != null && v.t < old.until) { v.until = old.until; v.lastActive = true; }
  if (v.active) v.lastActive = true;
  payMem = v;
  try { localStorage.setItem(PAY_KEY, JSON.stringify(v)); } catch (err) { /* egal */ }
  return v.active;
}
// Modus, den die App tatsächlich nutzt (app.js appMode): ohne Kauf höchstens freeMode
function payCap(m) {
  if (!payOn() || payActive()) return m;
  return APP_MODES[m] && APP_MODES[m].rank > APP_MODES[NATIVE_PAY.freeMode].rank ? NATIVE_PAY.freeMode : m;
}
const payNeeded = m => payOn() && !payActive() && APP_MODES[m] && APP_MODES[m].rank > APP_MODES[NATIVE_PAY.freeMode].rank;
const payLock = m => payNeeded(m) ? ' 🔒' : '';
async function payInit() {
  if (!payOn() || payReady) return;
  const P = NATIVE.plug('Purchases');
  if (!P) return;
  try {
    await P.configure({ apiKey: payKey() });
    payReady = true;
    const r = await P.getCustomerInfo();
    payStore(r && r.customerInfo);
    if (P.addCustomerInfoUpdateListener) P.addCustomerInfoUpdateListener(info => { payStore(info); render(); });
    if (typeof modeAskSel !== 'undefined' && payNeeded(modeAskSel)) modeAskSel = NATIVE_PAY.freeMode;
  } catch (e) {
    if (typeof errLog === 'function') errLog('Käufe: ' + (e && e.message || e), e && e.stack);
  }
}
async function payLoadOffer() {
  const P = NATIVE.plug('Purchases');
  if (!P || !payReady) return null;
  try { const o = await P.getOfferings(); payOffer = o && o.current || null; } catch (e) { payOffer = null; }
  return payOffer;
}
const payPeriod = p => ({ P1W: 'pro Woche', P1M: 'pro Monat', P3M: 'alle 3 Monate', P6M: 'alle 6 Monate', P1Y: 'pro Jahr' })[p] || '';
function renderPaywall(p) {
  const want = APP_MODES[p.m] || APP_MODES.s;
  const pk = payOffer && payOffer.availablePackages || [];
  const btns = pk.length ? pk.map((x, i) => {
    const pr = x.product || {};
    const per = payPeriod(pr.subscriptionPeriod);
    // Name und Preis liefert der Store schon in der Sprache des Handys: nicht übersetzen
    return `<button class="btn primary pay-pkg" data-action="pay-buy" data-i="${i}"><span data-i18n="no">${esc(pr.title || x.identifier)}</span>
        <small><span data-i18n="no">${esc(pr.priceString || '')}</span>${per ? ' ' + per : ''}</small></button>`;
  }).join('') : `<p class="hint">${payReady ? 'Die Angebote konnten gerade nicht geladen werden. Prüfe die Internetverbindung.' : 'Angebote werden geladen …'}</p>`;
  const abo = pk.some(x => x.product && x.product.subscriptionPeriod);
  return `<div class="card pay">
      <h2>🔓 Vollversion</h2>
      <p>Mit der Vollversion nutzt du die Modi ${APP_MODES.s.icon} Standard und ${APP_MODES.x.icon} Experte mit allen Zahlen, Einstellungen und Auswertungen.
        Du wolltest zu „${want.label}“.</p>
      <p class="hint">Deine Daten bleiben in jedem Fall vollständig erhalten, auch ohne Vollversion.</p>
      <div class="pay-pkgs">${btns}</div>
      ${abo ? '<p class="hint">Das Abo verlängert sich automatisch, wenn du es nicht spätestens 24 Stunden vor Ablauf in den Einstellungen deines Store-Kontos kündigst.</p>' : ''}
      <div class="row"><button class="btn" data-action="pay-restore">Käufe wiederherstellen</button>
        ${NATIVE.platform === 'ios' ? '<button class="btn" data-action="pay-code">Code einlösen</button>' : ''}</div>
      <p class="hint pay-links">${NATIVE_PAY.termsUrl ? `<a href="${esc(NATIVE_PAY.termsUrl)}" target="_blank" rel="noopener">Nutzungsbedingungen</a>` : ''}
        ${NATIVE_PAY.privacyUrl ? ` | <a href="${esc(NATIVE_PAY.privacyUrl)}" target="_blank" rel="noopener">Datenschutz</a>` : ''}</p>
    </div>`;
}
views.paywall = { title: 'Vollversion', tab: 'data', back: () => ['opt', {}], render: renderPaywall,
  after: () => { if (!payOffer && payReady) payLoadOffer().then(o => { if (o && current.view === 'paywall') render(); }); } };
Object.assign(actions, {
  'pay-buy': async el => {
    const P = NATIVE.plug('Purchases'), x = payOffer && payOffer.availablePackages[+el.dataset.i];
    if (!P || !x || payBusy) return;
    payBusy = true;
    try {
      const r = await P.purchasePackage({ aPackage: x });
      if (payStore(r && r.customerInfo)) {
        const m = current.params.m;
        if (m && APP_MODES[m]) data.profile = { ...(data.profile || {}), mode: m, modeUpSeen: m };
        saveData();
        toast('Danke! Die Vollversion ist freigeschaltet 💪');
        go('start');
      }
    } catch (e) {
      if (!(e && (e.userCancelled || /cancel/i.test(String(e.code || e.message))))) toast('Der Kauf hat nicht geklappt. Bitte versuch es später noch einmal.');
    } finally { payBusy = false; }
  },
  'pay-restore': async () => {
    const P = NATIVE.plug('Purchases');
    if (!P || !payReady) return;
    try {
      const r = await P.restorePurchases();
      toast(payStore(r && r.customerInfo) ? 'Deine Vollversion ist wieder freigeschaltet.' : 'Zu deinem Store-Konto wurde kein Kauf gefunden.');
      render();
    } catch (e) { toast('Wiederherstellen hat nicht geklappt. Bitte versuch es später noch einmal.'); }
  },
  'pay-code': async () => {
    const P = NATIVE.plug('Purchases');
    if (P && P.presentCodeRedemptionSheet) { try { await P.presentCodeRedemptionSheet(); } catch (e) { /* abgebrochen */ } }
  },
});

/* ---------- Trainingserinnerung (v511) ---------- */
// data.reminder = { on, time: 'HH:MM', days: [0–6, Mo = 0] }. Die App plant die Mitteilungen selbst für die nächsten 14 Tage
// (beim Start, beim Verlassen der App, nach jedem Training und bei jeder Änderung neu). An einem Tag mit Training bleibt es still,
// ohne aktiven Plan auch.
const REM_BASE = 5200, REM_SPAN = 14, REM_WD = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const remCfg = () => {
  const r = data.reminder || {};
  return { on: !!r.on, time: /^\d\d:\d\d$/.test(r.time || '') ? r.time : '18:00',
    days: Array.isArray(r.days) ? [...new Set(r.days.map(Number).filter(d => d >= 0 && d <= 6))].sort() : [] };
};
const remWd = dt => (dt.getDay() + 6) % 7;  // Mo = 0
const sessLocalDay = s => new Date(s.date).toLocaleDateString('sv-SE');
// Vorschlag beim ersten Einschalten: die Wochentage, an denen in den letzten 8 Wochen am häufigsten trainiert wurde
function remSuggestDays() {
  const p = typeof activePlan === 'function' && activePlan();
  const want = Math.min(7, Math.max(1, p ? (data.days || []).length * (p.perWeek || 1) : 3));
  const cnt = [0, 0, 0, 0, 0, 0, 0], since = Date.now() - 56 * 864e5;
  for (const s of data.sessions || []) { const t = Date.parse(s.date); if (t > since) cnt[remWd(new Date(t))]++; }
  const used = cnt.filter(Boolean).length;
  if (used < Math.min(want, 2)) return want >= 3 ? [0, 2, 4, 1, 3, 5, 6].slice(0, want).sort() : [0, 3].slice(0, want);
  return cnt.map((n, d) => [n, d]).filter(x => x[0]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, want).map(x => x[1]).sort();
}
let remBusy = false, remAgain = false;
async function remSchedule() {
  const LN = NATIVE.plug('LocalNotifications');
  if (!nativeFeat('reminder') || !LN || !storeReady) return;
  if (remBusy) { remAgain = true; return; }
  remBusy = true;
  try {
    await LN.cancel({ notifications: Array.from({ length: REM_SPAN }, (_, i) => ({ id: REM_BASE + i })) });
    const c = remCfg();
    if (!c.on || !c.days.length || (typeof hasActivePlan === 'function' && !hasActivePlan())) return;
    const perm = await LN.checkPermissions();
    if (!perm || perm.display !== 'granted') return;
    const [hh, mm] = c.time.split(':').map(Number), now = Date.now(), today = todayISO();
    const trained = new Set((data.sessions || []).map(sessLocalDay));
    const list = [];
    for (let i = 0; i < REM_SPAN; i++) {
      const at = new Date(); at.setDate(at.getDate() + i); at.setHours(hh, mm, 0, 0);
      const day = at.toLocaleDateString('sv-SE');
      if (at.getTime() < now + 60e3 || !c.days.includes(remWd(at)) || trained.has(day)) continue;
      if (day === today && typeof draft !== 'undefined' && draft) continue;  // Training läuft schon
      list.push({ id: REM_BASE + i, title: nativeT('Zeit fürs Training 💪'),
        body: nativeT('Heute ist einer deiner Trainingstage. Dein Plan wartet auf dich.'), schedule: { at, allowWhileIdle: true } });
    }
    if (list.length) await LN.schedule({ notifications: list });
  } catch (e) {
    if (typeof errLog === 'function') errLog('Erinnerung: ' + (e && e.message || e), e && e.stack);
  } finally {
    remBusy = false;
    if (remAgain) { remAgain = false; remSchedule(); }
  }
}
// Karte in Optionen → Training
function remCard() {
  if (!nativeFeat('reminder')) return '';
  const c = remCfg();
  const seg = `<div class="seg two"><button class="${c.on ? 'on' : ''}" data-action="rem-on" data-v="1">An</button>
    <button class="${c.on ? '' : 'on'}" data-action="rem-on" data-v="0">Aus</button></div>`;
  return `<div class="card rem-card">
      <h2>Trainingserinnerung</h2>
      ${seg}
      <p class="hint explain">Das Handy erinnert dich an deinen Trainingstagen zur gewählten Uhrzeit. Hast du an dem Tag schon trainiert, bleibt es still.</p>
      ${c.on ? `<p class="lbl">Tage</p>
      <div class="variants rem-days">${REM_WD.map((l, d) => `<button class="vchip ${c.days.includes(d) ? 'on' : ''}" data-action="rem-day" data-d="${d}">${l}</button>`).join('')}</div>
      ${c.days.length ? '' : '<p class="hint">Wähle mindestens einen Tag.</p>'}
      <label class="lbl">Uhrzeit <input class="inp rem-time" type="time" data-field="rem-time" value="${c.time}"></label>
      <p class="hint" id="rem-perm"></p>` : ''}
    </div>`;
}
function remSave(patch) {
  data.reminder = { ...remCfg(), ...patch };
  saveData();
  remSchedule();
}
// Hinweis, wenn Mitteilungen im Handy ausgeschaltet sind
async function remPermFill() {
  const el = document.getElementById('rem-perm'), LN = NATIVE.plug('LocalNotifications');
  if (!el || !LN) return;
  try {
    const p = await LN.checkPermissions();
    el.textContent = p && p.display === 'denied' ? 'Mitteilungen sind für die App ausgeschaltet. Du kannst sie in den Einstellungen des Handys erlauben.' : '';
  } catch (e) { /* ohne */ }
}
fields['rem-time'] = el => { if (/^\d\d:\d\d$/.test(el.value)) remSave({ time: el.value }); };
Object.assign(actions, {
  'rem-on': async el => {
    const on = el.dataset.v === '1';
    if (on) {
      const LN = NATIVE.plug('LocalNotifications');
      try {
        let p = await LN.checkPermissions();
        if (p && p.display === 'prompt') p = await LN.requestPermissions();
        if (!p || p.display !== 'granted') {
          toast('Mitteilungen sind für die App ausgeschaltet. Du kannst sie in den Einstellungen des Handys erlauben.');
          return;
        }
      } catch (e) { return; }
      try { localStorage.setItem(NATIVE_ASKED_KEY, '1'); } catch (e) { /* egal */ }
    }
    const c = remCfg();
    remSave({ on, days: on && !c.days.length ? remSuggestDays() : c.days });
    render();
  },
  'rem-day': el => {
    const d = +el.dataset.d, c = remCfg();
    remSave({ days: c.days.includes(d) ? c.days.filter(x => x !== d) : [...c.days, d].sort() });
    render();
  },
});

/* ---------- Bitte um Bewertung (v511) ---------- */
// Einmal, nach dem 10. gespeicherten Training, über die offizielle Funktion des Stores. Ob das Fenster wirklich erscheint,
// entscheidet der Store selbst (Apple höchstens dreimal im Jahr); die App fragt nie selbst nach Sternen.
const REVIEW_KEY = 'trainingsapp-bewertung', REVIEW_AFTER = 10;
function reviewMaybe() {
  if (!nativeFeat('review') || (data.sessions || []).length < REVIEW_AFTER) return;
  try { if (localStorage.getItem(REVIEW_KEY)) return; localStorage.setItem(REVIEW_KEY, todayISO()); } catch (e) { return; }
  setTimeout(() => {
    const R = NATIVE.plug('InAppReview');
    try { const p = R && R.requestReview(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* ohne */ }
  }, 2500);  // erst wenn die Zusammenfassung steht
}
// app.js ruft das nach jedem gespeicherten Training auf
function nativeAfterTraining() {
  if (!NATIVE.on) return;
  reviewMaybe();
  remSchedule();
}

/* ---------- Umzug von der Web-App in die Store-App (v511) ---------- */
// Nur im Browser bzw. in der Web-App vom Home-Bildschirm, nie in der Store-App. Zum Store-Start: on = true und die Links eintragen;
// until = letzter Tag der Web-Version (JJJJ-MM-TT), dann zeigt die Karte die Frist und lässt sich in den letzten 4 Wochen nicht mehr wegschieben.
const STORE_MOVE = {
  on: false,
  ios: '',       // Link zum App Store
  android: '',   // Link zu Google Play
  until: '',     // z. B. '2027-06-30'
};
const STORE_MOVE_SNOOZE = 7;
function storeMoveCard() {
  if (!STORE_MOVE.on || NATIVE.on || !(STORE_MOVE.ios || STORE_MOVE.android)) return '';
  const left = STORE_MOVE.until ? Math.ceil((Date.parse(STORE_MOVE.until + 'T23:59:59') - Date.now()) / 864e5) : null;
  const urgent = left != null && left <= 28;
  if (!urgent && daysSinceISO(data.storeMoveSnooze) < STORE_MOVE_SNOOZE) return '';
  const ios = isIOS(), and = isAndroid();
  const link = (url, label) => url ? `<a class="btn" href="${esc(url)}" target="_blank" rel="noopener">${label}</a>` : '';
  const links = ios ? link(STORE_MOVE.ios, '🍎 Zum App Store') : and ? link(STORE_MOVE.android, '▶️ Zu Google Play')
    : link(STORE_MOVE.ios, '🍎 Zum App Store') + link(STORE_MOVE.android, '▶️ Zu Google Play');
  return `<div class="card move-card store-move">
      <h2>📲 ${APP_NAME} gibt es jetzt im Store</h2>
      <p>Die App aus dem ${ios ? 'App Store' : and ? 'Play Store' : 'App Store und bei Google Play'} bekommt Updates von selbst und speichert deine Daten fest auf dem Handy.</p>
      ${left != null ? `<p>${left > 0 ? `<span>Diese Web-Version läuft noch bis:</span> ${fmtDate(STORE_MOVE.until + 'T12:00:00')}.` : '<span>Diese Web-Version wird jetzt abgeschaltet.</span>'} <span>Zieh deshalb am besten bald um.</span></p>` : ''}
      <p>Deine Daten nimmst du einmal per Sicherung mit. Das dauert etwa 5 Minuten.</p>
      <ol><li><p>Sicherung erstellen und die Datei speichern, z. B. in „Dateien“ oder unter Downloads.</p>
          <button class="btn primary" data-action="export">💾 Sicherung erstellen</button></li>
        <li><p>Die App aus dem Store installieren.</p><div class="row">${links}</div></li>
        <li><p>Die neue App öffnen, bei der Begrüßung auf „📥 Ich habe schon eine Sicherung“ tippen und die Datei wählen.</p></li></ol>
      <p class="hint">Fortschrittsfotos haben eine eigene Sicherung unter Ernährung → Fortschrittsfotos → Fotos sichern. Lösch die Web-Version erst, wenn in der neuen App alles da ist.</p>
      ${urgent ? '' : '<button class="btn" data-action="store-move-later">Später</button>'}
    </div>`;
}
actions['store-move-later'] = () => { data.storeMoveSnooze = todayISO(); saveData(); render(); };

/* ---------- Start ---------- */
if (NATIVE.on) {
  const later = () => { payInit(); setTimeout(() => autoBackupRun(), 4000); setTimeout(() => remSchedule(), 2500); };
  if (document.readyState === 'complete') setTimeout(later, 1500);
  else window.addEventListener('load', () => setTimeout(later, 1500));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { autoBackupRun(); remSchedule(); } });
}
