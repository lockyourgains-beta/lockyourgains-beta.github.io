/* LockYourGains | © 2026 Alexander Hundt | Alle Rechte vorbehalten – siehe LICENSE */
'use strict';
/* v453 (User 2026-12-02): Automatische Technikkontrolle (Test in der Beta).
   Körpererkennung: MediaPipe Pose Landmarker (Google, Apache 2.0) aus dem Ordner ki/, erst beim ersten Tipp geladen. Läuft komplett auf
   dem Gerät, das Video wird nicht übertragen. Ausgewertet wird das gespeicherte Video Bild für Bild (POSE_FPS Bilder je Sekunde).
   Gespeichert beim Video: rec.pose = { v, fps, w, h, frames: [[t, x, y, sichtbar] je Punkt aus POSE_KEEP | [t] ohne Person] }.
   Auswertung (poseEval) je Übungsart: Wiederholungen über ein Bewegungssignal (Hüfte, Schulter oder Handgelenk), Tempo je Hälfte,
   dazu Tiefe/Winkel, Oberkörper, Bewegungsumfang, Schwung. Alles Schätzungen aus einem Kamerabild (2D). */
const POSE_FPS = 12;
const POSE_KEEP = [0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32];
const PK = { nose: 0, ls: 1, rs: 2, le: 3, re: 4, lw: 5, rw: 6, lh: 7, rh: 8, lk: 9, rk: 10, la: 11, ra: 12, lhe: 13, rhe: 14, lf: 15, rf: 16 };
const POSE_BONES = [['ls', 'rs'], ['ls', 'le'], ['le', 'lw'], ['rs', 're'], ['re', 'rw'], ['ls', 'lh'], ['rs', 'rh'], ['lh', 'rh'],
  ['lh', 'lk'], ['lk', 'la'], ['rh', 'rk'], ['rk', 'ra'], ['la', 'lhe'], ['la', 'lf'], ['lhe', 'lf'], ['ra', 'rhe'], ['ra', 'rf'], ['rhe', 'rf']];
// Ordner ki/ neben pose.js (unabhängig davon, von welcher Seite aus die App läuft)
const POSE_DIR = (() => { try { return new URL('./ki', document.currentScript.src).href; } catch (e) { return './ki'; } })();
let poseLm = null, posePromise = null, poseTs = 0;
const poseRun = {};  // laufende Auswertung je Video-ID: { pct, msg }

async function poseLoad() {
  if (poseLm) return poseLm;
  if (!posePromise) posePromise = (async () => {
    const mp = await import(`${POSE_DIR}/vision_bundle.mjs`);
    const files = await mp.FilesetResolver.forVisionTasks(POSE_DIR);
    const opts = delegate => ({ baseOptions: { modelAssetPath: `${POSE_DIR}/pose_landmarker_full.task`, delegate }, runningMode: 'VIDEO', numPoses: 1 });
    try { return await mp.PoseLandmarker.createFromOptions(files, opts('GPU')); }
    catch (e) { return await mp.PoseLandmarker.createFromOptions(files, opts('CPU')); }
  })();
  try { poseLm = await posePromise; } catch (e) { posePromise = null; throw e; }
  return poseLm;
}
const poseSeek = (v, t) => new Promise(res => {
  let ok = false;
  const done = () => { if (ok) return; ok = true; v.removeEventListener('seeked', done); res(); };
  v.addEventListener('seeked', done);
  v.currentTime = t;
  setTimeout(done, 2000);
});
const r3 = x => Math.round(x * 1000) / 1000;
async function poseAnalyze(rec, onProgress) {
  onProgress(0, 'Körpererkennung wird geladen …');
  const lm = await poseLoad();
  const v = document.createElement('video');
  v.muted = true; v.playsInline = true; v.preload = 'auto';
  v.style.cssText = 'position:fixed;left:-9999px;top:0;width:4px;height:4px;opacity:0;pointer-events:none';
  const url = URL.createObjectURL(rec.blob);
  v.src = url;
  document.body.appendChild(v);
  try {
    await new Promise((res, rej) => { v.onloadeddata = res; v.onerror = () => rej(new Error('Das Video lässt sich nicht lesen.')); setTimeout(res, 8000); });
    // manche Aufnahmen (z. B. WebM) melden zuerst keine Dauer: einmal ans Ende springen, dann ist sie bekannt
    if (!isFinite(v.duration)) { await poseSeek(v, 1e7); await poseSeek(v, 0.001); }
    const dur = v.duration;
    if (!(dur > 0) || !isFinite(dur) || !v.videoWidth) throw new Error('Das Video lässt sich nicht lesen.');
    const frames = [];
    for (let t = 0.001; t < dur; t += 1 / POSE_FPS) {
      await poseSeek(v, t);
      poseTs += 1000 / POSE_FPS;  // Zeitstempel müssen immer steigen, auch über mehrere Videos
      const res = lm.detectForVideo(v, Math.round(poseTs));
      const p = res && res.landmarks && res.landmarks[0];
      frames.push(p ? [r3(t), ...POSE_KEEP.flatMap(k => [r3(p[k].x), r3(p[k].y), Math.round((p[k].visibility != null ? p[k].visibility : 1) * 100) / 100])] : [r3(t)]);
      onProgress(t / dur, 'Auswertung läuft …');
      await new Promise(r => setTimeout(r, 0));
    }
    return { v: 1, fps: POSE_FPS, w: v.videoWidth, h: v.videoHeight, frames };
  } finally { v.remove(); URL.revokeObjectURL(url); }
}

/* ---------- Auswertung ---------- */
function poseType(name) {
  const n = norm(name || '');
  return /kreuzheb|rumanisch|rdl|good morning/.test(n) ? 'hinge'
    : /ausfall|split|bulgar|step-up|lunge/.test(n) ? 'lunge'
    : /kniebeug|squat|hackenschmidt|goblet/.test(n) ? 'squat'
    : /hip thrust|glute bridge|beckenheb/.test(n) ? 'thrust'
    : /liegestut/.test(n) ? 'pushup'
    : /bankdruck|floor press|brustpresse/.test(n) ? 'bench'
    : /schulterdruck|military|overhead|arnold|landmine/.test(n) ? 'ohp'
    : /klimmz|latzieh|pulldown|chin/.test(n) ? 'pull'
    : /rudern/.test(n) ? 'row'
    : /seitheben|frontheben|y-raise/.test(n) ? 'raise'
    : /curl/.test(n) ? 'curl' : 'generic';
}
const POSE_FOCUS = {
  squat: 'Tiefe (Hüfte unter Knie), Kniewinkel unten, Vorlage des Oberkörpers, Tempo',
  lunge: 'Kniewinkel unten, Tempo, gleich tiefe Wiederholungen',
  hinge: 'Rückenwinkel, ob die Hüfte beim Hochkommen zuerst steigt, Tempo',
  thrust: 'volle Streckung der Hüfte oben (Winkel Schulter, Hüfte, Knie), Tempo',
  pushup: 'Tiefe (Ellbogenwinkel unten), gerade Körperlinie, Tempo',
  bench: 'gleicher Bewegungsumfang in jeder Wiederholung, Weg der Hände, Tempo',
  ohp: 'Bewegungsumfang, ob du dich nach hinten lehnst, Tempo',
  pull: 'Bewegungsumfang, Schwung mit dem Oberkörper, Tempo',
  row: 'Bewegungsumfang, Schwung mit dem Oberkörper, Tempo',
  raise: 'Höhe der Arme (bis Schulterhöhe), Schwung mit dem Oberkörper, Tempo',
  curl: 'Bewegungsumfang, Schwung mit dem Oberkörper, Tempo',
  generic: 'Wiederholungen, Bewegungsumfang und Tempo',
};
function poseFocusText(name) { return POSE_FOCUS[poseType(name)]; }

const pAng = (a, b, c) => vidAngleOf([a.x, a.y], [b.x, b.y], [c.x, c.y]);
const pDist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// Neigung der Linie Hüfte → Schulter gegen die Senkrechte (0 = aufrecht, 90 = waagerecht)
const pLean = (sh, hip) => Math.abs(Math.atan2(Math.abs(sh.x - hip.x), hip.y - sh.y) * 180 / Math.PI);
function poseFrames(pose) {
  const W = pose.w, H = pose.h;
  return pose.frames.map(f => {
    if (f.length < 2) return null;
    const o = {};
    for (const [k, i] of Object.entries(PK)) o[k] = { x: f[1 + i * 3] * W, y: f[2 + i * 3] * H, v: f[3 + i * 3] };
    return o;
  });
}
function poseEval(rec, name) {
  const pose = rec.pose, F = poseFrames(pose), fps = pose.fps, type = poseType(name), H = pose.h;
  const seen = F.filter(f => f && ['ls', 'rs', 'lh', 'rh'].some(k => f[k].v > .5));
  const out = { type, reps: [], notes: [], warn: [], frontal: false };
  if (seen.length < F.length * .5) out.warn.push('Der Körper war in vielen Bildern nicht gut zu erkennen. Am besten seitlich filmen, mit dem ganzen Körper im Bild und gutem Licht.');
  if (seen.length < fps) { out.warn.push('Zu wenig erkannt, um Wiederholungen auszuwerten.'); return out; }
  // Seite zur Kamera: die besser sichtbare; Blick von vorn/hinten: Schultern weit auseinander im Verhältnis zur Rumpflänge
  const visSum = s => seen.reduce((a, f) => a + ['s', 'e', 'w', 'h', 'k', 'a'].reduce((b, j) => b + f[s + j].v, 0), 0);
  const S = visSum('l') >= visSum('r') ? 'l' : 'r';
  const med = a => { const b = a.filter(x => x != null && isFinite(x)).sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : null; };
  const torso = f => pDist({ x: (f.ls.x + f.rs.x) / 2, y: (f.ls.y + f.rs.y) / 2 }, { x: (f.lh.x + f.rh.x) / 2, y: (f.lh.y + f.rh.y) / 2 });
  out.frontal = med(seen.map(f => Math.abs(f.ls.x - f.rs.x) / (torso(f) || 1))) > .55;
  const J = (f, j) => f && f[S + j];  // Gelenk der Kameraseite: s, e, w, h, k, a
  // Bewegungssignal je Übungsart (Bildpunkte, Bild-y wächst nach unten)
  const sigOf = {
    squat: f => J(f, 'h').y, lunge: f => J(f, 'h').y, thrust: f => J(f, 'h').y, hinge: f => J(f, 's').y, pushup: f => J(f, 's').y,
    bench: f => J(f, 'w').y, ohp: f => J(f, 'w').y, pull: f => J(f, 'w').y, raise: f => J(f, 'w').y,
    row: f => pDist(J(f, 'w'), J(f, 's')), curl: f => pDist(J(f, 'w'), J(f, 's')),
  };
  let sigFn = sigOf[type];
  if (!sigFn) {  // allgemein: das Gelenk mit dem größten Weg
    const cand = ['h', 's', 'w'].map(j => { const ys = F.map(f => f && J(f, j).y).filter(x => x != null).sort((a, b) => a - b); return [j, ys[Math.floor(ys.length * .95)] - ys[Math.floor(ys.length * .05)]]; });
    const j = cand.sort((a, b) => b[1] - a[1])[0][0];
    sigFn = f => J(f, j).y;
  }
  let last = null;
  const raw = F.map(f => { const x = f && J(f, 'h') ? sigFn(f) : null; if (x != null && isFinite(x)) last = x; return last; });
  const sig = raw.map((x, i) => { const w = [raw[i - 1], x, raw[i + 1]].filter(y => y != null); return w.length ? w.reduce((a, b) => a + b, 0) / w.length : null; });
  const vals = sig.filter(x => x != null).sort((a, b) => a - b);
  const lo = vals[Math.floor(vals.length * .05)], hi = vals[Math.floor(vals.length * .95)], R = hi - lo;
  if (!(R > H * .035)) { out.warn.push('Keine deutliche Bewegung gefunden. Ist die ganze Übung im Bild?'); return out; }
  const start = med(sig.slice(0, Math.max(5, Math.round(fps / 2))));
  const startLow = Math.abs(start - lo) < Math.abs(start - hi);
  // Wiederholung ab 45 % des größten Wegs (auch zu flache werden gezählt und gemeldet), zurück unter 20 %
  const nearT = startLow ? lo + .2 * R : hi - .2 * R, farT = startLow ? lo + .45 * R : hi - .45 * R;
  const isNear = x => startLow ? x <= nearT : x >= nearT, isFar = x => startLow ? x >= farT : x <= farT;
  let state = 'near', s0 = 0, peak = 0;
  for (let i = 0; i < sig.length; i++) {
    const x = sig[i];
    if (x == null) continue;
    if (state === 'near') { if (isNear(x)) s0 = i; else if (isFar(x)) { state = 'far'; peak = i; } }
    else {
      if (startLow ? x > sig[peak] : x < sig[peak]) peak = i;
      if (isNear(x)) { out.reps.push({ s: s0, p: peak, e: i }); state = 'near'; s0 = i; }
    }
  }
  if (!out.reps.length) { out.warn.push('Keine vollständige Wiederholung erkannt.'); return out; }
  // Richtung der Hälften für die Beschriftung
  const ySig = !['row', 'curl'].includes(type);
  out.phase = !ySig ? ['ziehen', 'zurück'] : startLow ? ['runter', 'hoch'] : ['hoch', 'runter'];
  const fr = i => { for (let d = 0; d < 4; d++) { if (F[i + d]) return F[i + d]; if (F[i - d]) return F[i - d]; } return null; };
  const roms = out.reps.map(r => Math.abs(sig[r.p] - sig[r.s]));
  const romMax = Math.max(...roms);
  out.reps.forEach((r, n) => {
    const f = fr(r.p);
    r.t1 = (r.p - r.s) / fps; r.t2 = (r.e - r.p) / fps;
    r.rom = roms[n] / romMax;
    r.val = ''; r.hint = [];
    if (!f) return;
    const sh = J(f, 's'), el = J(f, 'e'), wr = J(f, 'w'), hip = J(f, 'h'), kn = J(f, 'k'), an = J(f, 'a');
    const leanRange = () => { const ls = []; for (let i = r.s; i <= r.e; i++) if (F[i]) ls.push(pLean(J(F[i], 's'), J(F[i], 'h'))); return ls.length ? Math.max(...ls) - Math.min(...ls) : 0; };
    if (out.frontal && ['squat', 'lunge'].includes(type)) {
      const kd = Math.abs(f.lk.x - f.rk.x), ad = Math.abs(f.la.x - f.ra.x);
      r.val = `Knieabstand ${Math.round(kd / (ad || 1) * 100)} %`;
      if (kd < ad * .85) r.hint.push('Knie fallen nach innen');
    } else if (type === 'squat') {
      const k = pAng(hip, kn, an), d = (hip.y - kn.y) / (pDist(hip, kn) || 1), lean = pLean(sh, hip);
      r.depth = d >= 0 ? 'tief' : d >= -.12 ? 'etwa parallel' : 'nicht tief';
      r.val = `Knie ${Math.round(k)}°, ${r.depth}`;
      if (r.depth === 'nicht tief') r.hint.push('nicht ganz tief');
      if (lean > 50) r.hint.push(`Oberkörper weit vorn (${Math.round(lean)}°)`);
    } else if (type === 'lunge') {
      const k = pAng(hip, kn, an);
      r.val = `Knie ${Math.round(k)}°`;
      if (k > 115) r.hint.push('nicht ganz tief');
    } else if (type === 'hinge') {
      // unten = tiefster Punkt der Hüfte (RDL mit Start oben: die Spitze; Kreuzheben vom Boden: kurz vor dem Anfang), oben = Ende des Hochkommens.
      // Hüfte zuerst: Hat die Schulter erst 30 % ihres Wegs nach oben geschafft, die Hüfte aber schon über 60 %
      let bot = r.p;
      if (!startLow) { let mx = -Infinity; for (let i = Math.max(0, r.s - fps); i <= r.p; i++) { const q = F[i]; if (q && J(q, 'h').y > mx) { mx = J(q, 'h').y; bot = i; } } }
      const top = startLow ? r.e : r.p, fb = fr(bot) || f, ft = fr(top);
      r.val = `Rücken ${Math.round(90 - pLean(J(fb, 's'), J(fb, 'h')))}° zur Waagerechten`;
      if (ft) {
        const shT = J(fb, 's').y - J(ft, 's').y, hipT = J(fb, 'h').y - J(ft, 'h').y;
        if (shT > 0 && hipT > 0) for (let i = bot; i <= top; i++) {
          const q = F[i];
          if (!q || (J(fb, 's').y - J(q, 's').y) / shT < .3) continue;
          if ((J(fb, 'h').y - J(q, 'h').y) / hipT > .6) r.hint.push('Hüfte steigt zuerst');
          break;
        }
      }
    } else if (type === 'thrust') {
      const a = pAng(sh, hip, kn);
      r.val = `Hüfte ${Math.round(a)}°`;
      if (a < 160) r.hint.push('oben nicht ganz gestreckt'); else if (a < 170) r.hint.push('fast gestreckt');
    } else if (type === 'pushup') {
      const e = pAng(sh, el, wr), line = pAng(sh, hip, an);
      r.val = `Ellbogen ${Math.round(e)}°`;
      if (e > 100) r.hint.push('nicht ganz tief');
      if (line < 160) {
        const cross = (an.x - sh.x) * (hip.y - sh.y) - (an.y - sh.y) * (hip.x - sh.x);
        r.hint.push((cross > 0) === (an.x > sh.x) ? 'Hüfte hängt durch' : 'Hüfte zu hoch');
      }
    } else if (type === 'raise') {
      r.val = wr.y <= sh.y + pDist(sh, el) * .25 ? 'bis Schulterhöhe' : 'unter Schulterhöhe';
      const lr = leanRange(); if (lr > 12) r.hint.push(`Schwung mit dem Oberkörper (${Math.round(lr)}°)`);
    } else if (['pull', 'row', 'curl', 'ohp'].includes(type)) {
      r.val = `Weg ${Math.round(r.rom * 100)} %`;
      const lr = leanRange();
      if (lr > 12) r.hint.push(type === 'ohp' ? `lehnst dich zurück (${Math.round(lr)}°)` : `Schwung mit dem Oberkörper (${Math.round(lr)}°)`);
    } else {
      r.val = `Weg ${Math.round(r.rom * 100)} %`;
    }
    if (r.rom < .85 && !r.hint.length) r.hint.push('kürzer als die anderen');
  });
  // Gesamt
  const n = out.reps.length, rs = out.reps;
  out.notes.push(`${n} Wiederholung${n === 1 ? '' : 'en'} erkannt`);
  const avg = k => rs.reduce((a, r) => a + r[k], 0) / n;
  out.notes.push(`Tempo im Schnitt: ${fmtNum(Math.round(avg('t1') * 10) / 10)} s ${out.phase[0]}, ${fmtNum(Math.round(avg('t2') * 10) / 10)} s ${out.phase[1]}`);
  if (n >= 3 && rs[n - 1].t2 > rs[0].t2 * 1.6) out.notes.push(`Die letzte Wiederholung war deutlich langsamer (${fmtNum(Math.round(rs[n - 1].t2 * 10) / 10)} s statt ${fmtNum(Math.round(rs[0].t2 * 10) / 10)} s). Das zeigt, dass du nah am Muskelversagen warst.`);
  const short = rs.map((r, i) => r.rom < .85 ? i + 1 : 0).filter(Boolean);
  if (short.length && n >= 2) out.notes.push(`Kürzerer Bewegungsweg in Wdh. ${short.join(', ')}`);
  if (type === 'squat' && !out.frontal) {
    const shallow = rs.map((r, i) => r.depth === 'nicht tief' ? i + 1 : 0).filter(Boolean);
    out.notes.push(shallow.length ? `Nicht ganz tief in Wdh. ${shallow.join(', ')}` : 'Tiefe: alle Wiederholungen mindestens etwa parallel');
  }
  if (out.frontal && !['squat', 'lunge'].includes(type)) out.notes.push('Von vorn oder hinten gefilmt: Winkel lassen sich seitlich genauer messen.');
  return out;
}

/* ---------- Anzeige ---------- */
function poseCardHtml(rec, name, two) {
  const run = poseRun[rec.id];
  const head = `<h2>🤖 Technikkontrolle <small class="pose-beta">Test</small></h2>${two ? `<p class="hint">Video vom ${fmtDate(rec.date)}</p>` : ''}`;
  if (run) return `<div class="card pose-card">${head}<p class="pose-prog" data-pose-prog="${rec.id}">${esc(run.msg)} ${Math.round(run.pct * 100)} %</p>
      <div class="pose-bar"><span data-pose-bar="${rec.id}" style="width:${Math.round(run.pct * 100)}%"></span></div></div>`;
  if (!rec.pose) return `<div class="card pose-card">${head}
      <p class="hint"><span>Die App erkennt deinen Körper im Video und wertet jede Wiederholung aus. Bei dieser Übung achtet sie auf:</span>
        <span>${esc(poseFocusText(name))}</span>. <span>Läuft nur auf deinem Handy. Beim ersten Mal werden dafür einmalig etwa 19 MB geladen.</span></p>
      ${rec.poseErr ? `<p class="hint warn">${esc(rec.poseErr)}</p>` : ''}
      <button class="btn primary" data-action="pose-run" data-id="${rec.id}">🤖 Technik automatisch prüfen</button></div>`;
  const E = poseEval(rec, name);
  const rows = E.reps.map((r, i) => `<tr><td class="no">${i + 1}</td><td>${fmtNum(Math.round(r.t1 * 10) / 10)} s</td><td>${fmtNum(Math.round(r.t2 * 10) / 10)} s</td>
      <td>${esc(r.val || '')}</td><td>${r.hint.length ? esc(r.hint.join(', ')) : '✓'}</td></tr>`).join('');
  return `<div class="card pose-card">${head}
      ${E.warn.map(w => `<p class="hint warn">⚠️ ${esc(w)}</p>`).join('')}
      ${E.notes.length ? `<ul class="pose-notes">${E.notes.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
      ${E.reps.length ? `<div class="pose-tab"><table><tr><th>Wdh.</th><th>${esc(E.phase[0])}</th><th>${esc(E.phase[1])}</th><th>Messwert</th><th>Hinweis</th></tr>${rows}</table></div>` : ''}
      <p class="hint">Schätzung aus dem Video (2D), Winkel etwa auf 5 bis 10° genau. Spiel das Video ab, das Skelett läuft mit.</p>
      <div class="row"><button class="btn" data-action="pose-skel">${vidState.skel ? 'Skelett aus' : 'Skelett an'}</button>
        <button class="btn" data-action="pose-run" data-id="${rec.id}">Neu prüfen</button></div></div>`;
}
// Skelett über dem Video, passend zur Stelle im Video (das Bild ist im Videofeld ggf. mit Rand eingepasst)
function poseDraw(g, rec, v, W, H, dpr) {
  if (!rec.pose || !vidState.skel || !rec.pose.frames.length) return;
  const P = rec.pose, i = Math.max(0, Math.min(P.frames.length - 1, Math.round(v.currentTime * P.fps)));
  const f = P.frames[i];
  if (f.length < 2) return;
  const vw = v.videoWidth || P.w, vh = v.videoHeight || P.h, s = Math.min(W / vw, H / vh), cw = vw * s, ch = vh * s, ox = (W - cw) / 2, oy = (H - ch) / 2;
  const pt = k => { const j = PK[k]; return { x: ox + f[1 + j * 3] * cw, y: oy + f[2 + j * 3] * ch, v: f[3 + j * 3] }; };
  g.save();
  g.lineCap = 'round'; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 3 * dpr;
  for (const [a, b] of POSE_BONES) {
    const A = pt(a), B = pt(b);
    if (A.v < .35 || B.v < .35) continue;
    g.strokeStyle = a[0] === 'r' || b[0] === 'r' ? 'rgba(255,255,255,.55)' : 'rgba(34,211,238,.95)';
    g.lineWidth = 3 * dpr;
    g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(B.x, B.y); g.stroke();
  }
  g.fillStyle = '#fff';
  for (const k of Object.keys(PK)) { const A = pt(k); if (k !== 'nose' && A.v >= .35) { g.beginPath(); g.arc(A.x, A.y, 3.5 * dpr, 0, 7); g.fill(); } }
  g.restore();
}
function poseUpdate(id) {
  const run = poseRun[id];
  const t = document.querySelector(`[data-pose-prog="${id}"]`), b = document.querySelector(`[data-pose-bar="${id}"]`);
  if (run && t) t.textContent = `${run.msg} ${Math.round(run.pct * 100)} %`;
  if (run && b) b.style.width = `${Math.round(run.pct * 100)}%`;
}
actions['pose-run'] = async el => {
  const id = el.dataset.id, rec = vidRec(id);
  if (!rec || poseRun[id]) return;
  poseRun[id] = { pct: 0, msg: 'Körpererkennung wird geladen …' };
  delete rec.poseErr;
  render();
  try {
    const pose = await poseAnalyze(rec, (pct, msg) => { poseRun[id] = { pct, msg }; poseUpdate(id); });
    rec.pose = pose;
    await mPut('videos', rec);
  } catch (e) {
    const why = e && e.message ? e.message : e && e.type === 'error' ? 'Die Körpererkennung konnte nicht geladen werden. Bist du online?' : String(e);
    rec.poseErr = `Die Technikkontrolle hat hier nicht geklappt: ${why} Mit dem Zeichnen klappt es trotzdem.`;
    if (typeof logError === 'function') try { logError(e); } catch (x) { /* egal */ }
  } finally {
    delete poseRun[id];
    if (current.view === 'video') render();
  }
};
actions['pose-skel'] = () => {
  vidState.skel = !vidState.skel;
  document.querySelectorAll('[data-action="pose-skel"]').forEach(b => { b.textContent = vidState.skel ? 'Skelett aus' : 'Skelett an'; });
  [current.params.id, current.params.cmp].filter(Boolean).forEach(vidLinesDraw);
};
