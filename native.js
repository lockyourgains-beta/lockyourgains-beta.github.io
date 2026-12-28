/* LockYourGains | © 2026 Alexander Hundt | Alle Rechte vorbehalten – siehe LICENSE */
'use strict';
/* v500 (User 2026-12-19): Brücke zur Store-App (Capacitor, iPhone und Android).
   Im Browser tut diese Datei nichts: NATIVE.on ist false, alle Funktionen kehren sofort zurück.
   In der Store-App (window.Capacitor.isNativePlatform()):
   - Teilen: navigator.share / canShare werden durch das Teilen-Menü des Handys ersetzt (Plugins Filesystem + Share),
     Dateien (Sicherung, Bilder, Videos, Berichte) gehen über einen Zwischenspeicher. So laufen alle bisherigen
     Teilen-Stellen der App ohne Änderung, auch auf Android (dessen WebView kann kein Web-Teilen und keinen Download).
   - Zweitkopie der Daten: jede Speicherung landet zusätzlich (gebündelt, 1,5 s) als Datei im festen App-Speicher
     (Directory DATA, daten.json mit Zeitstempel). Fehlen die Daten der WebView beim Start oder sind sie älter,
     holt die App die Kopie zurück (nativeRestore in app.js).
   - Kanal: build.js (vom Bau-Skript in der Store-App geschrieben) sagt 'store' oder 'test'; ohne build.js gilt 'web'. */

const NATIVE = (() => {
  const cap = window.Capacitor;
  const on = !!(cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform());
  const platform = on && typeof cap.getPlatform === 'function' ? cap.getPlatform() : 'web';
  const build = window.APP_BUILD && typeof window.APP_BUILD === 'object' ? window.APP_BUILD : {};
  const channel = on ? (build.kanal === 'test' ? 'test' : 'store') : 'web';
  const plug = name => (on && cap.Plugins && cap.Plugins[name]) || null;
  return { on, platform, channel, plug, version: build.version || '', features: Array.isArray(build.features) ? build.features : [] };
})();
// v501: vorbereitete Store-Funktionen (store.js) – alle AUS. Einschalten beim Bau: python www_bauen.py --features scanner@android,health
// („name“ = beide Systeme, „name@android“ / „name@ios“ = nur dort; siehe LIESMICH im Projekt lockyourgains-app)
// v511: dazu reminder (Trainingserinnerung, Baustein LocalNotifications ist schon drin) und review (Bitte um Bewertung)
const NATIVE_FEATURES = { scanner: false, health: false, autoBackup: false, purchases: false, reminder: false, review: false };
const NATIVE_FEAT_PLUGIN = { scanner: 'BarcodeScanner', health: 'Health', autoBackup: 'Filesystem', purchases: 'Purchases',
  reminder: 'LocalNotifications', review: 'InAppReview' };
const nativeFeat = k => NATIVE.on
  && (NATIVE_FEATURES[k] === true || NATIVE.features.includes(k) || NATIVE.features.includes(k + '@' + NATIVE.platform))
  && !!NATIVE.plug(NATIVE_FEAT_PLUGIN[k]);

// Blob/File -> base64 ohne Kopfteil (für Filesystem.writeFile)
function nativeB64(blob) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result).replace(/^data:[^,]*,/, ''));
    r.onerror = () => rej(r.error);
    r.readAsDataURL(blob);
  });
}
const nativeSafeName = n => String(n || 'datei').replace(/[\\/:*?"<>|]+/g, '_').slice(0, 120);

// Teilen über das Handy-Menü. Abbruch durch den Nutzer -> AbortError wie beim Web-Teilen.
async function nativeShare(d) {
  const FS = NATIVE.plug('Filesystem'), SH = NATIVE.plug('Share');
  if (!SH) throw new Error('Teilen ist in dieser App-Version nicht verfügbar');
  const files = [];
  if (d && d.files && d.files.length && FS) {
    for (const f of d.files) {
      const w = await FS.writeFile({ path: 'teilen/' + nativeSafeName(f.name), data: await nativeB64(f), directory: 'CACHE', recursive: true });
      files.push(w.uri);
    }
  }
  const opts = { title: d && d.title || undefined, text: d && d.text || undefined, url: d && d.url || undefined, dialogTitle: d && d.title || undefined };
  if (files.length) opts.files = files;
  try {
    await SH.share(opts);
  } catch (e) {
    if (/cancel|abort|abgebrochen/i.test(String(e && (e.message || e.code || e)))) {
      const a = new Error('abgebrochen'); a.name = 'AbortError'; throw a;
    }
    throw e;
  }
}
if (NATIVE.on) {
  try {
    navigator.canShare = d => !!(d && (d.files || d.text || d.url || d.title));
    navigator.share = nativeShare;
  } catch (e) { /* schreibgeschützt: dann bleibt es beim Web-Teilen */ }
}

// Zweitkopie der Daten im festen App-Speicher
const NATIVE_MIRROR = 'daten.json';
const NATIVE_SAVED_KEY = 'trainingsapp-gespeichert';  // Zeitstempel der letzten Speicherung in der WebView
let nativeMirrorTimer = null, nativeMirrorText = null;
function nativeMirrorSave(json) {
  if (!NATIVE.on || !NATIVE.plug('Filesystem')) return;
  const t = Date.now();
  try { localStorage.setItem(NATIVE_SAVED_KEY, String(t)); } catch (e) { /* egal */ }
  nativeMirrorText = JSON.stringify({ t, v: 1, data: json });
  clearTimeout(nativeMirrorTimer);
  nativeMirrorTimer = setTimeout(nativeMirrorFlush, 1500);
}
async function nativeMirrorFlush() {
  clearTimeout(nativeMirrorTimer);
  const s = nativeMirrorText;
  nativeMirrorText = null;
  if (!s) return;
  try {
    await NATIVE.plug('Filesystem').writeFile({ path: NATIVE_MIRROR, data: s, directory: 'DATA', encoding: 'utf8' });
  } catch (e) {
    if (typeof errLog === 'function') errLog('Zweitkopie: ' + (e && e.message || e), e && e.stack);
  }
}
// Liefert { t, data } oder null
async function nativeMirrorLoad() {
  const FS = NATIVE.plug('Filesystem');
  if (!FS) return null;
  try {
    const r = await FS.readFile({ path: NATIVE_MIRROR, directory: 'DATA', encoding: 'utf8' });
    const o = JSON.parse(r.data);
    return o && typeof o.data === 'string' ? o : null;
  } catch (e) { return null; }  // noch keine Kopie
}
const nativeSavedAt = () => { try { return +localStorage.getItem(NATIVE_SAVED_KEY) || 0; } catch (e) { return 0; } };

// App geht in den Hintergrund: ausstehende Kopie sofort schreiben
if (NATIVE.on) {
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') nativeMirrorFlush(); });
  const App = NATIVE.plug('App');
  if (App && App.addListener) App.addListener('pause', () => nativeMirrorFlush());
  // v513: Zurück-Taste unter Android. Ohne eigenen Handler geht Capacitor nur im Verlauf zurück und schließt die App
  // auf den Hauptseiten nie. Reihenfolge: offene Ebene schließen, Unterseite zurück (popstate wie bisher), sonst App
  // in den Hintergrund (wie bei anderen Android-Apps, Daten und laufendes Training bleiben erhalten).
  if (NATIVE.platform === 'android' && App && App.addListener) App.addListener('backButton', ({ canGoBack }) => {
    try {
      if (document.querySelector('.dlg-back')) {  // Rückfrage: wie „Abbrechen“ (ohne Abbrechen-Knopf bleibt sie offen)
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
        return;
      }
      if (typeof wrapSt !== 'undefined' && wrapSt && typeof wrapClose === 'function') { wrapClose(); return; }
      if (document.getElementById('scan') && typeof foodScanClose === 'function') { foodScanClose(); return; }
      if (document.getElementById('tour') && typeof tourClose === 'function') { tourClose(); return; }
    } catch (e) { /* weiter wie ohne Ebene */ }
    if (canGoBack) { history.back(); return; }
    if (App.minimizeApp) App.minimizeApp(); else if (App.exitApp) App.exitApp();
  });
}

// v513: Schrift der Statusleiste (Uhr, Akku) passend zur App: hell auf dunkler App bzw. im Jahresrückblick (yw-open),
// sonst dunkel. Ohne das folgt sie nur dem Handy und ist unlesbar, wenn in den Optionen Hell/Dunkel anders gewählt ist.
if (NATIVE.on && NATIVE.plug('StatusBar')) {
  // Maßgeblich ist die tatsächliche Hintergrundfarbe (manche Stile wie Cyber oder Space sind immer dunkel)
  const root = document.documentElement, mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  let last = null;
  const bgDark = () => {
    const m = (getComputedStyle(document.body).backgroundColor || '').match(/[\d.]+/g);
    if (!m || m.length < 3 || (m.length > 3 && +m[3] === 0)) return !!(mq && mq.matches);
    const [r, g, b] = m.map(Number);
    return (0.299 * r + 0.587 * g + 0.114 * b) < 140;
  };
  const barSync = () => requestAnimationFrame(() => {
    if (!document.body) return;
    const dark = root.classList.contains('yw-open') || bgDark();
    if (dark === last) return;
    last = dark;
    try { NATIVE.plug('StatusBar').setStyle({ style: dark ? 'DARK' : 'LIGHT' }); } catch (e) { /* ohne */ }  // DARK = helle Schrift
  });
  new MutationObserver(barSync).observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-look', 'data-accent', 'class'] });
  if (mq && mq.addEventListener) mq.addEventListener('change', barSync);
  document.addEventListener('DOMContentLoaded', barSync);
  barSync();
}

// Vibration: iPhone-WebViews kennen navigator.vibrate nicht -> über das Haptics-Plugin (Muster wie im Web: an, aus, an …)
if (NATIVE.on && NATIVE.plug('Haptics')) {
  try {
    navigator.vibrate = p => {
      const H = NATIVE.plug('Haptics'), a = Array.isArray(p) ? p : [p];
      let t = 0;
      a.forEach((d, i) => {
        if (i % 2 === 0 && d > 0) setTimeout(() => { try { H.vibrate({ duration: d }); } catch (e) { /* ohne */ } }, t);
        t += +d || 0;
      });
      return true;
    };
  } catch (e) { /* ohne */ }
}

// Pausen-Timer: geht die App in den Hintergrund, während eine Pause läuft, meldet sich das Handy zum Pausenende.
// Zurück im Vordergrund wird die Meldung wieder entfernt (die App zeigt das Ende dann selbst).
const NATIVE_REST_ID = 4711, NATIVE_ASKED_KEY = 'trainingsapp-mitteilung-gefragt';
const nativeT = s => { try { return i18nLookup(s) || s; } catch (e) { return s; } };  // Englisch, wenn eingestellt
// beim ersten Pausen-Start einmal um Erlaubnis fragen (im Zusammenhang, nicht beim App-Start)
async function nativeRestAsk() {
  const LN = NATIVE.plug('LocalNotifications');
  if (!LN) return;
  try {
    if (localStorage.getItem(NATIVE_ASKED_KEY)) return;
    localStorage.setItem(NATIVE_ASKED_KEY, '1');
    const s = await LN.checkPermissions();
    if (s && s.display === 'prompt') await LN.requestPermissions();
  } catch (e) { /* ohne Mitteilungen */ }
}
async function nativeRestSchedule() {
  const LN = NATIVE.plug('LocalNotifications');
  const r = typeof draft !== 'undefined' && draft && draft.rest;
  if (!LN || !r || r.signaled || r.end - Date.now() < 3000) return;
  try {
    const s = await LN.checkPermissions();
    if (!s || s.display !== 'granted') return;
    await LN.schedule({ notifications: [{ id: NATIVE_REST_ID, title: nativeT('Pause vorbei'), body: nativeT('Weiter geht’s 💪'),
      schedule: { at: new Date(r.end), allowWhileIdle: true } }] });
  } catch (e) { /* ohne */ }
}
async function nativeRestCancel() {
  const LN = NATIVE.plug('LocalNotifications');
  if (!LN) return;
  try { await LN.cancel({ notifications: [{ id: NATIVE_REST_ID }] }); } catch (e) { /* ohne */ }
}
if (NATIVE.on) {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') nativeRestSchedule(); else nativeRestCancel();
  });
}
