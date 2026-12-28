/* LockYourGains | © 2026 Alexander Hundt | Alle Rechte vorbehalten – siehe LICENSE */
'use strict';

/* ---------- Über die App: Gesundheitshinweis, Datenschutz, Impressum, Feedback (v188, 2026-11-09) ---------- */

// Angaben für Impressum, Datenschutz (Verantwortlicher) und Feedback. Leer = Abschnitt wird nicht gezeigt.
const LEGAL = {
  name: '',      // Vor- und Nachname
  street: '',    // Straße und Hausnummer (ladungsfähige Anschrift)
  city: '',      // PLZ und Ort
  email: 'lockyourgains@gmail.com',  // Kontakt-E-Mail (auch für Feedback) – eigene App-Adresse (2026-11-12)
};
const LEGAL_STAND = 'November 2026';
const legalReady = () => !!(LEGAL.name && LEGAL.street && LEGAL.city && LEGAL.email);

// Gesundheitshinweis – auch in der Begrüßung (aufklappbar)
const HEALTH_POINTS = [
  'LockYourGains ist eine Trainings- und Ernährungshilfe für <b>gesunde Erwachsene</b>. Sie ersetzt keine ärztliche Beratung, Diagnose oder Behandlung.',
  'Lass dich vorher <b>ärztlich durchchecken</b>, wenn du Vorerkrankungen hast (z. B. Herz, Kreislauf, Blutdruck, Diabetes, Gelenke oder Rücken), schwanger bist, regelmäßig Medikamente nimmst oder lange keinen Sport gemacht hast.',
  'Hör sofort auf bei <b>Schmerzen, Schwindel, Atemnot oder Druck in der Brust</b>.',
  'Gewichte und Wiederholungen sind <b>Vorschläge</b>, berechnet aus deinen Eingaben. Du entscheidest selbst, was du dir zutraust. Achte auf saubere Technik und sichere schwere Übungen ab.',
  'Die Ernährungswerte sind <b>Schätzungen</b>. Sie passen nicht bei Essstörungen, in Schwangerschaft und Stillzeit, für Kinder und Jugendliche oder bei Stoffwechselerkrankungen. Dann bitte mit Ärztin, Arzt oder Ernährungsfachkraft absprechen.',
];
const healthListHtml = () => `<ul class="about-list">${HEALTH_POINTS.map(p => `<li>${p}</li>`).join('')}</ul>`;

function aboutDatenschutz() {
  const who = legalReady()
    ? `${esc(LEGAL.name)}, ${esc(LEGAL.street)}, ${esc(LEGAL.city)}, E-Mail: <a href="mailto:${esc(LEGAL.email)}">${esc(LEGAL.email)}</a>`
    : LEGAL.email ? `Kontakt: <a href="mailto:${esc(LEGAL.email)}">${esc(LEGAL.email)}</a>` : 'siehe Impressum';
  // v501: Store-App (App Store / Google Play) hat eigene Abschnitte; Health, Käufe und Scanner nur, wenn eingeschaltet (store.js)
  const app = NATIVE.on, nf = k => typeof nativeFeat === 'function' && nativeFeat(k);
  const store = NATIVE.platform === 'ios' ? 'den App Store (Apple Distribution International Ltd., Irland)' : 'Google Play (Google Ireland Ltd., Irland)';
  const storeLink = NATIVE.platform === 'ios'
    ? '<a href="https://www.apple.com/de/legal/privacy/" target="_blank" rel="noopener">Datenschutzrichtlinie von Apple</a>'
    : '<a href="https://policies.google.com/privacy?hl=de" target="_blank" rel="noopener">Datenschutzerklärung von Google</a>';
  const healthName = NATIVE.platform === 'ios' ? 'Apple Health' : 'Health Connect';
  const secStore = `<h3>Laden und Aktualisieren der App</h3>
    <p>Die App bekommst du über ${store}. Dafür gelten die Bedingungen des Stores; was der Store dabei verarbeitet (z. B. dein
      Store-Konto, Kaufbelege und Absturzberichte, wenn du sie erlaubst), liegt in seiner Verantwortung. Wir sehen dort nur
      zusammengefasste Zahlen wie Downloads, keine Angaben zu dir. Mehr dazu: ${storeLink}.</p>`;
  const secHealth = nf('health') ? `<h3>${healthName}</h3>
    <p>Nur wenn du „Aus Health“ antippst und es erlaubst, liest die App aus ${healthName} ${NATIVE.platform === 'ios' ? 'Schritte, Körpergewicht und Kalorien' : 'Schritte, Körpergewicht, Kalorien und Eiweiß'}
      des Tages und trägt sie bei dir ein. Die App schreibt nichts in ${healthName}, und die Werte verlassen dein Gerät nicht. Den Zugriff
      kannst du jederzeit in ${NATIVE.platform === 'ios' ? 'den Einstellungen unter Health' : 'Health Connect'} wieder entziehen.</p>` : '';
  const secPay = nf('purchases') ? `<h3>Käufe</h3>
    <p>Kaufst du die Vollversion, läuft die Zahlung über ${store}; wir bekommen keine Zahlungsdaten. Um den Kauf auf deinen Geräten
      freizuschalten und wiederherzustellen, nutzt die App den Dienst RevenueCat (RevenueCat Inc., USA). Übertragen werden eine zufällige
      Kennung der App, der Kaufbeleg des Stores, Gerätetyp und Land, keine Trainings-, Körper- oder Ernährungsdaten. Dabei können Daten in die USA
      übertragen werden. Rechtsgrundlage ist die Erfüllung des Kaufvertrags (Art. 6 Abs. 1 lit. b DSGVO). Mehr dazu:
      <a href="https://www.revenuecat.com/privacy" target="_blank" rel="noopener">Datenschutz bei RevenueCat</a>.</p>` : '';
  // Der Scanner-Baustein nutzt auf beiden Systemen Googles ML Kit (läuft auf dem Gerät)
  const scanNote = nf('scanner')
    ? ' Den Barcode liest die Bilderkennung ML Kit von Google direkt auf deinem Gerät; Google bekommt dabei kein Bild, kann aber Angaben zur Nutzung und Leistung des Scanners erhalten.'
    : '';
  const secNotify = `<h3>Mitteilungen</h3>
    <p>Erlaubst du Mitteilungen, plant die App sie selbst auf deinem Gerät, z. B. für das Ende der Satzpause. Es gibt dafür keinen Server
      und keine Push-Dienste.</p>`;
  return `<div class="about-text">
    <p><b>Kurz gesagt:</b> Kein Konto, keine Werbung, kein Tracking, keine Cookies. Deine Trainings-, Körper- und Ernährungsdaten
      bleiben auf deinem Gerät, wir bekommen sie nicht zu sehen.</p>
    <h3>Verantwortlich</h3>
    <p>${who}</p>
    <h3>Deine Daten bleiben auf deinem Gerät</h3>
    <p>Alles, was du einträgst (Pläne, Trainings, Körpergewicht, Ernährung, Zykluskalender), speichert die App nur ${app
      ? 'im Speicher der App auf diesem Gerät, dazu eine zweite Kopie, ebenfalls im Speicher der App. Ist die Geräte-Sicherung deines Handys eingeschaltet (iCloud bzw. Google), kann sie den Speicher der App mitsichern; das richtest du selbst in den Einstellungen deines Handys ein.'
      : 'im Speicher deines Browsers auf diesem Gerät.'} Es gibt keinen Server, an den diese Daten geschickt werden. Darunter sind auch Gesundheitsdaten;
      sie verlassen dein Gerät nur, wenn du selbst eine Sicherung exportierst und weitergibst.</p>
    ${app ? secStore + secHealth + secPay : `<h3>Aufruf der App (Hosting)</h3>
    <p>Die App wird über <b>GitHub Pages</b> ausgeliefert (GitHub Inc., USA). Beim Laden verarbeitet GitHub technisch notwendige
      Angaben wie deine IP-Adresse, Zeitpunkt und Browser, um die Seite auszuliefern und vor Angriffen zu schützen. Dabei können Daten
      in die USA übertragen werden. Rechtsgrundlage ist unser berechtigtes Interesse an einer sicheren Bereitstellung
      (Art. 6 Abs. 1 lit. f DSGVO). Mehr dazu: <a href="https://docs.github.com/de/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener">Datenschutzerklärung von GitHub</a>.</p>`}
    <h3>Lebensmittel suchen und Barcode scannen</h3>
    <p>Nur wenn du im Ernährungstagebuch online nach Produkten suchst oder einen Barcode scannst, fragt die App die freie Datenbank
      <b>Open Food Facts</b> (Open Food Facts, Frankreich) ab. Dabei werden der Barcode bzw. dein Suchbegriff und deine IP-Adresse übertragen,
      sonst nichts. Mehr dazu: <a href="https://world.openfoodfacts.org/privacy" target="_blank" rel="noopener">Datenschutz bei Open Food Facts</a>.
      Die Kamera nutzt die App nur zum Scannen; das Bild wird auf deinem Gerät ausgewertet und weder gespeichert noch übertragen.</p>${scanNote ? `<p>${scanNote.trim()}</p>` : ''}
    <h3>Fortschrittsfotos und Technik-Videos</h3>
    <p>Fotos und Videos, die du in der App aufnimmst oder auswählst, speichert die App nur auf deinem Gerät. Sie werden nicht übertragen und
      sind nicht in der normalen Sicherung. Fotos kannst du als eigene Datei sichern, Fotos und Videos über das Teilen-Menü in deiner Galerie
      ablegen. Wohin, bestimmst du. Die Kamera nutzt die App nur, wenn du selbst ein Foto oder Video aufnimmst.</p>
    <h3>Sicherungen</h3>
    <p>Eine Sicherung ist eine Datei, die du selbst speicherst oder teilst. Wohin sie geht, bestimmst du, wir haben keinen Zugriff darauf.
      Auf Wunsch verschlüsselt die App die Sicherung mit einem Passwort (Einstellung unter „Deine Daten“); das Passwort wird nirgends gespeichert.${nf('autoBackup')
      ? ` Zusätzlich legt die App einmal pro Woche selbst eine Sicherung auf deinem Handy ab (${NATIVE.platform === 'ios' ? 'in der Dateien-App unter „Auf meinem iPhone“' : 'im Speicher der App'}), die letzten vier bleiben. Diese Sicherungen sind nicht verschlüsselt und verlassen dein Handy nur mit der Geräte-Sicherung oder wenn du sie selbst weitergibst.` : ''}</p>
    ${app ? secNotify : ''}
    <h3>Fehlerprotokoll</h3>
    <p>Tritt in der App ein Fehler auf, merkt sie sich die letzten Fehler auf deinem Gerät: Fehlertext, betroffene Ansicht, App-Version und
      Zeitpunkt, keine Trainings- oder Gesundheitsdaten. Das Protokoll verlässt dein Gerät nur, wenn du es unter „Optionen“ →
      „Fehlerprotokoll“ selbst teilst; dann kommen Gerätetyp und ${app ? 'Betriebssystem' : 'Browser'} dazu. Dort kannst du es auch jederzeit löschen.</p>
    <h3>Feedback per E-Mail</h3>
    <p>Schreibst du uns über „Feedback geben“, öffnet die App nur dein eigenes Mailprogramm mit einer vorausgefüllten Nachricht, gesendet
      wird erst, wenn du selbst auf Senden tippst. Vorausgefüllt sind App-Version, Modus und Gerätetyp, auf Wunsch das Fehlerprotokoll;
      Trainings-, Körper- oder Ernährungsdaten sind nicht dabei. Deine E-Mail-Adresse und den Inhalt nutzen wir nur, um deine Nachricht zu
      bearbeiten und zu beantworten (Art. 6 Abs. 1 lit. f DSGVO), und löschen sie, wenn sie dafür nicht mehr gebraucht werden. Das Postfach
      liegt bei Google (Gmail); dabei können Daten in die USA übertragen werden. Mehr dazu:
      <a href="https://policies.google.com/privacy?hl=de" target="_blank" rel="noopener">Datenschutzerklärung von Google</a>.</p>
    <h3>Löschen</h3>
    <p>Unter „Optionen“ → „Alles zurücksetzen“ löschst du alle Daten der App. ${app
      ? 'Auch das Löschen der App vom Handy löscht sie, samt zweiter Kopie. Sicherungen, die du selbst gespeichert oder geteilt hast, bleiben, wo du sie abgelegt hast.'
      : `Auch das Löschen der Website-Daten im Browser oder das
      Entfernen der App vom Home-Bildschirm löscht sie.`}</p>
    <h3>Deine Rechte</h3>
    <p>Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch
      sowie auf Beschwerde bei einer Datenschutz-Aufsichtsbehörde. Da wir selbst keine Daten von dir speichern, wende dich bei Fragen zu
      ${app ? `Store${nf('purchases') ? ', Käufen' : ''} oder Lebensmittelsuche am besten direkt an ${NATIVE.platform === 'ios' ? 'Apple' : 'Google'}${nf('purchases') ? ', RevenueCat' : ''} bzw. Open Food Facts oder schreib uns.`
      : 'Hosting oder Lebensmittelsuche am besten direkt an GitHub bzw. Open Food Facts oder schreib uns.'}</p>
    <p class="hint">Stand: ${LEGAL_STAND}</p>
  </div>`;
}

function aboutImpressum() {
  if (!legalReady()) return '';
  return `<details class="card about-sec"><summary><b>Impressum</b></summary><div class="about-text">
    <p>Angaben gemäß § 5 DDG</p>
    <p>${esc(LEGAL.name)}<br>${esc(LEGAL.street)}<br>${esc(LEGAL.city)}</p>
    <p>E-Mail: <a href="mailto:${esc(LEGAL.email)}">${esc(LEGAL.email)}</a></p>
    <p>Verantwortlich für den Inhalt: ${esc(LEGAL.name)}, Anschrift wie oben.</p>
  </div></details>`;
}

// Feedback per E-Mail: Betreff und kurze technische Angaben vorausgefüllt (keine Trainingsdaten) – erst beim Antippen gebaut,
// damit die App-Version (asynchron aus dem Offline-Speicher) schon da ist
function aboutFeedback() {
  if (!LEGAL.email) return '';
  return `<div class="card"><h2>💬 Feedback</h2>
    <p class="hint">Etwas unklar, ein Fehler oder eine Idee? Schreib uns, jede Rückmeldung hilft, die App besser zu machen.</p>
    <button class="btn primary" data-action="about-feedback">Feedback schreiben</button>
    <p class="hint fb-addr">Öffnet dein Mailprogramm. Klappt das nicht, schreib direkt an ${esc(LEGAL.email)}.</p></div>`;
}
// Feedback-Mail (v221): Betreff, Version, Modus, Gerät; Fehlerprotokoll nur auf Wunsch. Gesendet wird erst im Mailprogramm.
async function feedbackMail(beta = false) {
  if (!LEGAL.email) return;
  const errs = errLoad().length;
  let log = false;
  if (errs) {
    const msg = `Fehlerprotokoll mitschicken?\n\nDie App hat ${errs === 1 ? '1 Fehler' : `${errs} Fehler`} notiert. Das Protokoll enthält nur Fehlertexte, Ansicht, App-Version und Zeitpunkt, keine Trainings- oder Gesundheitsdaten. Es hilft uns, Fehler zu finden.`;
    if (window.confirm !== NATIVE_CONFIRM) log = window.confirm(msg);
    else {
      const v = await uiDialog({ msg, confirm: true, choices: [{ label: 'Abbrechen', value: null }, { label: 'Ohne', value: 'no' }, { label: 'Mitschicken', value: 'yes', primary: true }] });
      if (!v) return;
      log = v === 'yes';
    }
  }
  const rep = log ? errReport() : '';
  const body = `\n\n\n---\n${APP_NAME}${beta || IS_BETA ? ' Beta' : ''} | Version ${APP_V} | Modus ${APP_MODES[appMode()].label} | ${deviceText()}`
    + (rep ? `\n\n${rep.length > 1500 ? rep.slice(0, 1500) + '\n…' : rep}` : '');
  const subject = `${beta || IS_BETA ? 'Beta-Rückmeldung' : 'Feedback'} zu ${APP_NAME}`;
  location.href = `mailto:${LEGAL.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  toast(`Öffnet dein Mailprogramm. Sonst schreib an ${LEGAL.email}`);
}

function renderAbout() {
  return `<div class="card about-head"><h2>LockYourGains</h2>
      <p class="hint">Deine App für Training und Ernährung: Sie schlägt dir für jeden Satz Gewicht und Wiederholungen vor, lernt aus jedem Training
        und plant Zyklen mit Erholungswochen. Dazu kommen dein Kalorienziel, das Ernährungstagebuch und auf Wunsch ein Phasenplan.</p>
      <p class="hint app-version" id="app-version"></p></div>
    <details class="card about-sec" open><summary><b>⚕️ Gesundheitshinweis</b></summary>${healthListHtml()}</details>
    <details class="card about-sec"><summary><b>🔒 Datenschutz</b></summary>${aboutDatenschutz()}</details>
    ${aboutImpressum()}
    <details class="card about-sec"><summary><b>© Rechte & Quellen</b></summary>${aboutRights()}</details>
    <p class="hint about-copy">© 2026 Alexander Hundt | Alle Rechte vorbehalten</p>`;
}

// Urheberrecht (siehe LICENSE im Repository) und Pflichtangaben der fremden Bestandteile
function aboutRights() {
  return `<div class="about-text">
    <p>LockYourGains (Programm, Trainingslogik, Texte, Übungsbeschreibungen und Grafiken) ist urheberrechtlich geschützt.
      © 2026 Alexander Hundt, alle Rechte vorbehalten. Du darfst die App für dein eigenes Training nutzen. Kopieren, Verändern,
      Weitergeben oder Veröffentlichen, auch in Teilen, ist ohne schriftliche Zustimmung nicht erlaubt.</p>
    <h3>Verwendete Daten und Software</h3>
    <p><b>Bundeslebensmittelschlüssel (BLS) 4.0</b>: <span>Durchschnittswerte für Lebensmittel.</span> <span>Quelle:</span>
      <span data-i18n="no">Max Rubner-Institut (2025): Bundeslebensmittelschlüssel (BLS), Version 4.0, Deutsche Nährstoffdatenbank, Karlsruhe,</span>
      <a href="https://doi.org/10.25826/Data20251217-134202-0" target="_blank" rel="noopener" data-i18n="no">DOI 10.25826/Data20251217-134202-0</a>.</p>
    <p><b>Open Food Facts</b>: Produktdaten beim Barcode-Scan und bei der Produktsuche, unter der
      <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener">Open Database License (ODbL)</a>,
      <a href="https://world.openfoodfacts.org" target="_blank" rel="noopener">openfoodfacts.org</a>.</p>
    <p><b>ZXing</b> (@zxing/library): Barcode-Erkennung, unter der
      <a href="https://www.apache.org/licenses/LICENSE-2.0" target="_blank" rel="noopener">Apache License 2.0</a>.</p>
    <p><b>MediaPipe</b> (Google): <span>Körpererkennung für die Technikkontrolle, läuft auf deinem Gerät, unter der</span>
      <a href="https://www.apache.org/licenses/LICENSE-2.0" target="_blank" rel="noopener" data-i18n="no">Apache License 2.0</a>. <span>Der Lizenzhinweis liegt im Ordner ki.</span></p>
    <p><b>3D-Übungsanimationen</b>: <span>Bewegungen, Körper und Geräte</span> <span data-i18n="no">© 2026 Mustafa Cihat Aykaş, © 2026 devteamdrew,</span>
      <span>unter der</span> <a href="https://opensource.org/license/mit" target="_blank" rel="noopener"><span>MIT-Lizenz</span></a>.
      <span>Kleidung und Körperform haben wir angepasst. Die Lizenztexte liegen im Ordner 3d.</span></p>
    <p><b>three.js</b> <span>und</span> <b>fflate</b>: <span>Darstellung und Entpacken der 3D-Animationen, unter der</span>
      <a href="https://opensource.org/license/mit" target="_blank" rel="noopener"><span>MIT-Lizenz</span></a>.</p>
    ${NATIVE.on ? `<p><b>Capacitor</b> (Ionic): <span>Grundlage der App für iPhone und Android, unter der</span>
      <a href="https://opensource.org/license/mit" target="_blank" rel="noopener"><span>MIT-Lizenz</span></a>.</p>` : ''}
    <p><b>Schriften</b> Barlow (© The Barlow Project Authors), IBM Plex Sans und IBM Plex Mono (© IBM Corp.), Schibsted Grotesk
      (© The Schibsted-Grotesk Project Authors), Arimo (© The Arimo Project Authors), Orbitron, Share Tech Mono, Alfa Slab One, Oswald,
      Chakra Petch, Michroma, Space Mono, Shippori Mincho, Black Ops One, Nunito und Cinzel (jeweils © die Autoren des Projekts), unter der
      <a href="https://openfontlicense.org" target="_blank" rel="noopener">SIL Open Font License 1.1</a>. Die Lizenztexte liegen im Ordner fonts.</p>
    <p><b>Hintergrundfoto</b> im Stil 2077: „Victoria Harbour skyscrapers“ von Wilfredor, Wikimedia Commons, gemeinfrei
      (<a href="https://creativecommons.org/publicdomain/zero/1.0/deed.de" target="_blank" rel="noopener">CC0</a>), eingefärbt.</p>
  </div>`;
}

views.about = { title: 'Über die App', tab: 'data', back: () => ['opt', { sec: 'info' }], render: renderAbout, after: () => showAppVersion() };

Object.assign(actions, {
  'about': () => go('about'),
  'about-feedback': () => feedbackMail(typeof IS_BETA !== 'undefined' && IS_BETA),  // v251: in der Beta mit Beta-Angaben
});
