/* LockYourGains | © 2026 Alexander Hundt | Alle Rechte vorbehalten – siehe LICENSE */
// v393: Übungsfiguren (v396: auch Mobility und Yoga) – detaillierte Figur je Übung in der passenden Haltung mit Gerät (Ziel rot, mit dabei orange).
// Erzeugt aus den Entwurfsdateien in trainings-app-entwurf/figuren (fig3, mmseg, fig4, kit, female, scA–scC, anim). Alles gekapselt, nach außen nur exFigHas / exFigSvg / exFigMob / exFigYoga.
(() => {
// ===== fig3.js =====
/* Prototyp 2: anatomische Figur von der Seite (Stil wie die Muskelkarte), in Pose gestellt, ohne Animation.
   Jedes Körperteil hat eigene Koordinaten: Ursprung = körpernahes Gelenk, Achse +y zum nächsten Gelenk, +x = vorne (Blick nach rechts).
   Rumpf: Ursprung Hüfte, Schulter bei (0,-L), +x = vorne. Fuß: Achse +x. */
const L2 = { torso: 52, upper: 30, fore: 27, thigh: 43, shin: 41 };
const SEG = {
  torso: { skin: 'M6,5 Q11,-6 12,-20 Q12.5,-31 14.5,-40 Q15,-49 10,-54 L5,-58 L5,-62 L-5,-62 L-5,-58 Q-10,-56 -12.5,-49 Q-14,-40 -11.5,-30 Q-9,-20 -10,-13 Q-16,-7 -15,1 Q-14,7 -8,8 Q0,9 6,5 Z',
    head: [1.5, -71, 9.6],
    mus: [['brust', 'M4,-51 Q11.5,-53 14.5,-45 Q15,-38 12,-34 Q7,-35 4,-39 Z'], ['bauch', 'M4,-32 Q10.5,-32 11.5,-21 Q11.5,-9 8.5,-3 Q5,-3 4,-8 Z'],
      ['lat', 'M-3,-45 Q-11,-46 -12.5,-38 Q-11.5,-28 -8,-23 Q-4,-29 -3,-36 Z'], ['trapez', 'M-2,-58 Q-9,-56 -12,-51 Q-8,-47 -3,-48 Z'],
      ['ruecken_unten', 'M-3,-21 Q-8,-21 -9.5,-15 Q-9.5,-9 -6.5,-7 Q-3,-11 -3,-17 Z'], ['gesaess', 'M-4,-6 Q-13.5,-8 -14.5,-1 Q-14.5,5 -8.5,7 Q-4,5 -4,-1 Z'],
      ['hueftbeuger', 'M3,-2 Q7,-4 9,0 Q7,4 4,4 Z']] },
  upper: { skin: 'M-6.5,-1 Q-7,-8 0,-8.5 Q7,-8 7,-1 Q6.5,13 5.5,25 Q4.5,32 0,33 Q-5,32 -5.5,25 Q-7,13 -6.5,-1 Z',
    mus: [['schulter_seite', 'M-6,-1 Q-6,-7.5 0,-8 Q6.5,-7.5 6.5,-1 Q5,6 0.5,11 Q-4.5,6 -6,-1 Z'],
      ['schulter_vorne', 'M0.5,-8 Q6.5,-7.5 6.5,-1 Q5,6 0.5,11 Q1,2 0.5,-8 Z'], ['schulter_hinten', 'M-0.5,-8 Q-6,-7.5 -6,-1 Q-4.5,6 -0.5,11 Q-1,2 -0.5,-8 Z'],
      ['bizeps', 'M1,12 Q6,13 6,21 Q5.5,28 2,29 Q1,21 1,12 Z'], ['trizeps', 'M-1,9 Q-6,13 -6,21 Q-5.5,28 -2,29 Q-1,19 -1,9 Z']] },
  fore: { skin: 'M-5,-2 Q0,-5.5 5,-2 Q6,8 4,22 Q3,28 0,28.5 Q-3,28 -4,22 Q-6,8 -5,-2 Z', hand: [0, 32.5, 3.8, 5.2],
    mus: [['unterarme', 'M-4,0 Q0,-3.5 4,0 Q5,8 3,16 Q0,18 -3,16 Q-5,8 -4,0 Z']] },
  thigh: { skin: 'M-9.5,-3 Q0,-9 9.5,-4 Q11.5,10 9.5,28 Q7.5,40 4.5,44 Q0,46.5 -4,44 Q-7.5,38 -7.5,28 Q-9.5,10 -9.5,-3 Z',
    mus: [['quadrizeps', 'M1,-1 Q9.5,0 10.5,12 Q9.5,28 5,38 Q2,36 1,28 Q0,12 1,-1 Z'], ['beinbeuger', 'M-1,6 Q-8,8 -8.5,20 Q-7.5,32 -3,40 Q-1,32 -1,20 Z'],
      ['abduktoren', 'M-1,-4 Q4,-7.5 8,-3.5 Q5,3 0,5 Z']] },
  shin: { skin: 'M-4.5,-2 Q0,-5 4.5,-2 Q5,10 3.5,30 Q2.5,40 0,41.5 Q-3,40.5 -4,30 Q-9,13 -4.5,-2 Z',
    mus: [['waden', 'M-2,2 Q-8.5,8 -7.5,18 Q-5.5,26 -2,28 Q-1,16 -2,2 Z']] },
  foot: { skin: 'M-3.5,-3 Q2,-4 4.5,0 L15,3 Q16.5,6.5 13,7.5 L-3,7.5 Q-5.5,3 -3.5,-3 Z', mus: [] },
};
const r2 = a => a * Math.PI / 180, d2 = a => [Math.cos(r2(a)), Math.sin(r2(a))], ad = (p, d, l) => [p[0] + d[0] * l, p[1] + d[1] * l];
const deg = v => Math.atan2(v[1], v[0]) * 180 / Math.PI, sub = (a, b) => [a[0] - b[0], a[1] - b[1]], f1 = v => v.toFixed(1);
const GRIP = 4.5;  // Handmitte hinter dem Handgelenk
// Zwei-Glied-Kinematik: Winkel so, dass das Ende genau auf T liegt. bend = +1/-1 wählt die Seite des Mittelgelenks
function ik(S, T, l1, l2, bend) {
  const v = sub(T, S), d = Math.min(Math.hypot(...v), l1 + l2 - 0.01), base = deg(v);
  const a = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))) * 180 / Math.PI;
  const a1 = base + bend * a, M = ad(S, d2(a1), l1);
  return [a1, deg(sub(T, M))];
}
// Pose: ankle-Anker (stehend, Beinwinkel) oder hip-Anker; Arme und Beine als Winkel oder { to, bend } (Hand bzw. Knöchel genau dorthin)
function pose3(P) {
  let hip, leg = P.leg, leg2 = P.leg2 || P.leg;
  if (P.ankle) { const knee = ad(P.ankle, d2(leg[1]), -L2.shin); hip = ad(knee, d2(leg[0]), -L2.thigh); }
  else hip = P.hip;
  if (leg.to) leg = ik(hip, leg.to, L2.thigh, L2.shin, leg.bend);
  if (leg2.to) leg2 = ik(hip, leg2.to, L2.thigh, L2.shin, leg2.bend);
  const mid = ad(hip, d2(P.torso), L2.torso / 2), sh = P.curl ? ad(mid, d2(P.torso + P.curl), L2.torso / 2) : ad(hip, d2(P.torso), L2.torso);
  let arm = P.arm, arm2 = P.arm2 || P.arm;
  if (arm.to) arm = ik(sh, arm.to, L2.upper, L2.fore + GRIP, arm.bend);
  if (arm2.to) arm2 = ik(sh, arm2.to, L2.upper, L2.fore + GRIP, arm2.bend);
  const knee = ad(hip, d2(leg[0]), L2.thigh), ankle = ad(knee, d2(leg[1]), L2.shin);
  const knee2 = ad(hip, d2(leg2[0]), L2.thigh), ankle2 = ad(knee2, d2(leg2[1]), L2.shin);
  // v459: Arm als [Oberarm, Unterarm, Verkürzung Oberarm, Verkürzung Unterarm] – verkürzt, wenn der Arm zur Kamera zeigt
  const el = ad(sh, d2(arm[0]), L2.upper * (arm[2] || 1)), el2 = ad(sh, d2(arm2[0]), L2.upper * (arm2[2] || 1));
  // v463: Handgelenk (P.wrist / P.wrist2 in Grad, positiv = im Uhrzeigersinn) – die Hand dreht um einen Punkt kurz vor dem Ende des Unterarms
  const W0 = 28, wr = P.wrist || 0, wr2 = P.wrist2 || 0;
  const handAt = (e, a, k, w) => w ? ad(ad(e, d2(a), W0 * k), d2(a + w), (L2.fore + GRIP - W0) * k) : ad(e, d2(a), (L2.fore + GRIP) * k);
  return { hip, mid, sh, knee, ankle, knee2, ankle2, el, el2, leg, leg2, arm, arm2, wrist: wr, wrist2: wr2,
    hand: handAt(el, arm[1], arm[3] || 1, wr), hand2: handAt(el2, arm2[1], arm2[3] || 1, wr2) };
}
const ROT = (name, ang) => name === 'torso' ? ang + 90 : name === 'foot' ? ang : ang - 90;
const tf = (at, name, ang, k) => `translate(${f1(at[0])},${f1(at[1])}) rotate(${f1(ROT(name, ang))})` + (k && k !== 1 ? ` scale(1,${k.toFixed(3)})` : '');
function skinOf(name, at, ang, k, w) {
  const S = SEG[name], hEl = S.hand ? `<ellipse cx="${S.hand[0]}" cy="${S.hand[1]}" rx="${S.hand[2]}" ry="${S.hand[3]}" class="sk"/>` : '';
  const extra = S.head ? `<rect x="-4.5" y="-63" width="9" height="7" class="sk"/><circle cx="${S.head[0]}" cy="${S.head[1]}" r="${S.head[2]}" class="sk"/>`
    : S.hand ? (w ? `<g transform="rotate(${f1(w)} 0 28)">${hEl}</g>` : hEl) : '';
  return `<g transform="${tf(at, name, ang, k)}">${extra}<path class="sk" d="${S.skin}"/></g>`;
}
function musOf(name, at, ang, m, k) {
  const S = SEG[name], cls = k => m.p.includes(k) ? 'p' : m.s.includes(k) ? 's' : '';
  const shoulderSplit = ['schulter_vorne', 'schulter_hinten'].some(k => m.p.includes(k) || m.s.includes(k)) && !m.p.includes('schulter_seite');
  const ms = S.mus.filter(([k]) => !(k === 'schulter_seite' && shoulderSplit)).filter(([k]) => !(['schulter_vorne', 'schulter_hinten'].includes(k) && !shoulderSplit));
  return ms.length ? `<g transform="${tf(at, name, ang, k)}">${ms.map(([k, d]) => `<path class="m ${cls(k)}" d="${d}"/>`).join('')}</g>` : '';
}
const jc = (p, r) => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${r}" class="sk"/>`;
function limbs(J, side, m, foot) {  // side '' = nah, '2' = fern
  const leg = side ? J.leg2 : J.leg, arm = side ? J.arm2 : J.arm, knee = J['knee' + side], ankle = J['ankle' + side], el = J['el' + side];
  return {
    legSkin: skinOf('thigh', J.hip, leg[0]) + skinOf('shin', knee, leg[1]) + skinOf('foot', ankle, foot) + jc(knee, 5.2),
    legMus: musOf('thigh', J.hip, leg[0], m) + musOf('shin', knee, leg[1], m),
    armSkin: skinOf('upper', J.sh, arm[0], arm[2]) + skinOf('fore', el, arm[1], arm[3], side ? J.wrist2 : J.wrist) + jc(el, 4.6),
    armMus: musOf('upper', J.sh, arm[0], m, arm[2]) + musOf('fore', el, arm[1], m, arm[3]),
  };
}
const CLIP = '<clipPath id="tlo"><rect x="-40" y="-27" width="80" height="70"/></clipPath><clipPath id="tup"><rect x="-40" y="-120" width="80" height="95"/></clipPath>';
function torsoG(J, P, inner) {  // Rumpf (Haut oder Muskeln), bei P.curl in der Mitte geknickt
  if (!P.curl) return `<g transform="${tf(J.hip, 'torso', P.torso)}">${inner}</g>`;
  return `<g transform="${tf(J.hip, 'torso', P.torso)}"><g clip-path="url(#tlo)">${inner}</g><g transform="rotate(${P.curl} 0 ${-L2.torso / 2})"><g clip-path="url(#tup)">${inner}</g></g></g>`;
}
function torsoSkin(J, P) { const S = SEG.torso; return torsoG(J, P, `<g transform="rotate(${P.head || 0} 0 -58)"><rect x="-4.5" y="-63" width="9" height="7" class="sk"/><circle cx="${S.head[0]}" cy="${S.head[1]}" r="${S.head[2]}" class="sk"/>${P.head != null ? `<ellipse cx="${S.head[0] + 9}" cy="${S.head[1] + 1}" rx="1.6" ry="2.6" class="sk"/>` : ''}</g><path class="sk" d="${S.skin}"/>`) + (P.curl ? jc(J.mid, 11) : ''); }
function torsoMus(J, P, m, only) {
  const cls = k => m.p.includes(k) ? 'p' : m.s.includes(k) ? 's' : '';
  const ms = SEG.torso.mus.filter(([k]) => !only || m.p.includes(k));
  return ms.length ? torsoG(J, P, ms.map(([k, d]) => `<path class="m ${only ? 'p' : cls(k)}" d="${d}"/>`).join('')) : '';
}
function fig3Svg(ex) {
  const P = ex.pose, J = pose3(P), m = { p: ex.p || [], s: ex.s || [] }, foot = P.foot != null ? P.foot : 0;
  const E = ex.eq ? ex.eq(J, P) : {}, near = limbs(J, '', m, foot), far = limbs(J, '2', m, P.foot2 != null ? P.foot2 : foot);
  const off = P.farOff || [-3, -2];
  let h = `<line x1="6" y1="190" x2="234" y2="190" class="gr"/>${E.back || ''}`;
  h += `<g class="far" transform="translate(${off[0]},${off[1]})">${P.noFarLeg ? '' : far.legSkin + far.legMus}${P.noFarArm ? '' : far.armSkin + far.armMus}</g>${E.farFront || ''}`;
  h += torsoSkin(J, P) + jc(J.hip, 7) + near.legSkin;
  h += torsoMus(J, P, m) + near.legMus + (E.mid || '');
  h += near.armSkin + jc(J.sh, 6.5) + near.armMus;
  // Zielmuskeln am Rumpf über dem Arm noch einmal leicht durchscheinend, damit sie nicht verdeckt sind
  const xr = torsoMus(J, P, m, true);
  if (xr) h += `<g class="xray">${xr}</g>`;
  h += E.front || '';
  if (P.zoom) { const z = P.zoomAt || [120, 190]; h = `<g transform="translate(${z[0]},${z[1]}) scale(${P.zoom}) translate(${-z[0]},${-z[1]})">${h}</g>`; }
  return `<svg viewBox="0 0 240 196" xmlns="http://www.w3.org/2000/svg"><defs>${CLIP}</defs>${h}</svg>`;
}
// Geräte (Seitenansicht): Langhantel = Scheibe von der Seite, Kurzhantel und Griffe von der Stirnseite
const PLATE = 22;
const pl = (p, r = PLATE) => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${r}" class="eq"/><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${(r * .78).toFixed(1)}" class="eq2"/><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${(r * .2).toFixed(1)}" class="eq"/><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="2.2" class="eq3"/>`;
const dbEnd = (p, r = 7.5) => { const pts = Array.from({ length: 6 }, (_, i) => { const a = r2(30 + i * 60); return `${f1(p[0] + Math.cos(a) * r)},${f1(p[1] + Math.sin(a) * r)}`; }).join(' ');
  return `<polygon points="${pts}" class="eq"/><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="2" class="eq3"/>`; };
const grip = (p, r = 3.2) => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${r}" class="eq"/>`;
const cable = (a, b) => `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" class="cab"/>`;
const pulley = p => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="5" class="eq"/><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="1.8" class="eq3"/>`;
const rect = (x, y, w, h, c = 'eq', rx = 0) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${rx}" class="${c}"/>`;
const benchFlat = (x0, x1, top) => rect(x0, top, x1 - x0, 8, 'pad', 3) + rect(x0 + 6, top + 8, x1 - x0 - 12, 4, 'eq') + rect(x0 + 12, top + 12, 5, 190 - top - 12, 'eq2') + rect(x1 - 17, top + 12, 5, 190 - top - 12, 'eq2') + rect(x0 + 6, 186, 17, 4, 'eq') + rect(x1 - 23, 186, 17, 4, 'eq');
const EX3 = [
  { name: 'Kniebeugen (Langhantel)', p: ['quadrizeps'], s: ['gesaess', 'beinbeuger', 'ruecken_unten'],
    pose: { ankle: [122, 182], leg: [8, 112], torso: -55, arm: { to: null, bend: -1 }, foot: 0 },
    prep(P) { const J = pose3({ ...P, arm: [90, 90] }), d = d2(P.torso), n = [d[1], -d[0]]; P.bar = [J.sh[0] - d[0] * 3 + n[0] * 10, J.sh[1] - d[1] * 3 + n[1] * 10]; P.arm = { to: [P.bar[0] + d[0] * 1, P.bar[1] + d[1] * 1], bend: -1 }; },
    eq: (J, P) => ({ mid: pl(P.bar) }) },
  { name: 'Bankdrücken Flachbank (Langhantel)', p: ['brust'], s: ['schulter_vorne', 'trizeps'],
    pose: { hip: [150, 134], torso: 180, leg: { to: [184, 184], bend: -1 }, arm: { to: [104, 80], bend: 1 }, foot: 0, farOff: [-2, -3] },
    eq: (J) => ({ back: benchFlat(48, 166, 146), front: pl(J.hand) }) },
  { name: 'Latziehen breit', p: ['lat'], s: ['bizeps', 'schulter_hinten', 'trapez'],
    pose: { hip: [112, 140], torso: -102, leg: [0, 90], arm: { to: [116, 78], bend: 1 }, foot: 0 },
    eq: (J) => ({ back: rect(62, 8, 8, 182, 'eq2') + rect(62, 8, 58, 7, 'eq2') + pulley([116, 16]) + cable([116, 16], J.hand)
        + rect(96, 148, 44, 8, 'pad', 3) + rect(114, 156, 7, 34, 'eq2') + rect(62, 180, 80, 6, 'eq') + rect(J.knee[0] - 14, J.knee[1] - 19, 22, 8, 'pad', 4) + rect(J.knee[0] - 24, J.knee[1] - 16.5, 12, 3.5, 'eq2'),
      front: grip(J.hand, 3.6) }) },
  { name: 'Bizepscurls (Kurzhantel)', p: ['bizeps'], s: ['unterarme'],
    pose: { ankle: [114, 182], leg: [90, 90], torso: -90, arm: [84, -12], arm2: [92, 90], foot: 0 },
    eq: (J) => ({ farFront: dbEnd([J.hand2[0] - 3, J.hand2[1] - 2]), front: dbEnd(J.hand) }) },
  { name: 'Kreuzheben rumänisch (Langhantel)', p: ['beinbeuger'], s: ['gesaess', 'ruecken_unten'],
    pose: { ankle: [126, 182], leg: [66, 96], torso: -16, arm: [91, 90], foot: 0 },
    eq: (J) => ({ front: pl(J.hand) }) },
  { name: 'Trizepsdrücken am Kabel (Seil)', p: ['trizeps'], s: [],
    pose: { ankle: [100, 182], leg: [92, 90], torso: -82, arm: [96, 48], foot: 0 },
    eq: (J) => ({ back: rect(206, 8, 9, 182, 'eq2') + rect(186, 8, 29, 7, 'eq2') + pulley([190, 18]) + cable([190, 18], J.hand) + rect(196, 180, 30, 6, 'eq'),
      front: `<path d="M${f1(J.hand[0] - 2)},${f1(J.hand[1] - 3)} l-1.5,8 M${f1(J.hand[0] + 2)},${f1(J.hand[1] - 3)} l1.5,8" class="rope"/>` + grip(J.hand, 3) }) },
];
EX3.forEach(e => e.prep && e.prep(e.pose));
// ===== mmseg.js =====
const MMSEG = {"front": {"torso": [["trapez", "M55,29 Q62,34 70,38 L59,39 Q55,35 55,29 Z"], ["schulter_vorne", "M60,40 Q69,36 75,41 Q74,48 70,54 Q64,48 60,42 Z"], ["brust", "M51,41 L59,41 Q66,46 69,56 Q65,64 56,66 Q51,66 51,60 Z"], ["lat", "M66,60 Q70,59 70,66 L68,72 Q65,67 66,60 Z"], ["bauch", "M51,68 L57,67 Q59,86 58,104 Q55,110 51,111 Z"], ["bauch", "M59,69 Q66,67 69,74 Q68,89 65,100 Q61,104 59,104 Q61,86 59,69 Z"], ["hueftbeuger", "M58,107 Q63,105 66,109 Q63,116 59,120 Q57,114 58,107 Z"]], "upper": [["schulter_seite", "M76,42 Q81,46 80,56 Q76,57 72,55 Q75,49 76,42 Z"], ["bizeps", "M70,58 Q76,57 79,61 Q81,72 78,84 Q74,86 71,82 Q68,70 70,58 Z"]], "fore": [["unterarme", "M72,88 Q78,86 81,90 Q85,104 84,121 Q81,123 79,121 Q74,106 72,88 Z"]], "thigh": [["abduktoren", "M67,104 Q71,106 72,114 Q70,122 68,124 Q66,115 67,104 Z"], ["adduktoren", "M51,111 Q57,110 59,120 Q59,130 56,140 Q51,135 51,121 Z"], ["quadrizeps", "M60,122 Q66,113 71,119 Q74,135 72,152 Q68,158 64,156 Q60,140 60,122 Z"], ["quadrizeps", "M55,129 Q58,125 60,131 Q62,146 63,156 Q58,158 56,152 Q53,140 55,129 Z"]], "shin": [["waden", "M58,167 Q62,165 66,167 Q69,181 66,196 Q63,200 61,197 Q57,182 58,167 Z"]]}, "back": {"torso": [["trapez", "M50,26 L55,27 Q60,33 70,38 Q62,42 58,48 L53,70 L50,72 Z"], ["schulter_hinten", "M64,40 Q72,37 76,42 Q75,50 72,54 Q67,48 64,42 Z"], ["schulter_hinten", "M59,47 Q64,45 68,50 Q66,57 61,59 Q58,54 59,47 Z"], ["lat", "M55,61 Q62,59 69,57 Q72,65 68,79 Q62,94 56,98 Q54,84 55,61 Z"], ["ruecken_unten", "M51,75 L54,73 Q56,90 57,104 Q54,108 51,108 Z"], ["abduktoren", "M57,100 Q66,97 71,103 Q73,111 70,118 Q64,110 57,108 Z"], ["gesaess", "M51,109 Q60,105 69,110 Q72,119 68,128 Q60,132 51,129 Z"]], "upper": [["schulter_seite", "M77,42 Q81,46 80,56 Q76,57 73,54 Q76,49 77,42 Z"], ["trizeps", "M71,57 Q77,56 80,60 Q82,72 79,84 Q75,86 72,82 Q69,70 71,57 Z"]], "fore": [["unterarme", "M72,88 Q78,86 81,90 Q85,104 84,121 Q81,123 79,121 Q74,106 72,88 Z"]], "thigh": [["beinbeuger", "M53,133 Q57,131 61,132 Q62,146 61,158 Q57,159 55,155 Q52,145 53,133 Z"], ["beinbeuger", "M62,132 Q67,131 69,134 Q71,147 67,158 Q64,160 62,158 Q63,146 62,132 Z"], ["adduktoren", "M51,130 Q54,131 55,138 Q55,146 54,152 L51,148 Z"]], "shin": [["waden", "M56,166 Q61,163 66,166 Q69,177 66,189 Q62,193 58,189 Q55,177 56,166 Z"]]}};
// ===== fig4.js =====
/* Front- und Rückenansicht: Figur der Muskelkarte (rechte Hälfte, x ≥ 50, gespiegelt), Arme und Beine drehbar.
   Drehpunkte: Schulter, Ellbogen, Hüfte, Knie. Winkel in Grad: 0 = hängend/gerade nach unten, positiv = nach außen (Abspreizen).
   Unterarm/Unterschenkel relativ zum Oberarm/Oberschenkel, positiv = weiter nach außen/oben gedreht. */
const FB_PIV = { sh: [73, 46], el: [76.5, 86.5], hip: [62, 111], knee: [63, 160] };
const FB_SKIN = {
  torso: 'M50,4 C56,4 59.5,9 59.5,16 C59.5,22 57.5,26 55.5,28 L56,31 Q62,35 72,37.5 Q79,40 79,47 Q76,54 70,58 Q69,80 69.5,100 Q73,107 73.5,114 Q70,121 62,124 L50,126 Z',
  upper: 'M68,46 Q69,37.5 76,38 Q81.5,40.5 82,47.5 Q83.5,56 81.5,62 Q83.5,72 81.5,87.5 L71.5,87.5 Q68.5,72 68.5,60 Z',
  fore: 'M71.5,86 Q76.5,82.5 81.5,86 Q86.5,100 86.5,118 Q88.5,124 87.5,132 Q86,142 80.5,142.5 Q77,137 77.8,124 Q73.5,108 71.5,88 Z',
  thigh: 'M50,111 Q60,103 69.5,100 Q73,107 73.5,116 Q75.5,134 72.5,156 Q70,163 63,163.5 Q56,163 55.5,158 Q52.5,142 52,126 L50,124 Z',
  shin: 'M56,158 Q63,155 70,159 Q69.5,161 68.5,166 Q70.5,180 67.5,197 Q71.5,205 70.5,213.5 L56.5,213.5 Q55.5,205 58.5,197 Q55.5,182 56.5,166 Q56.5,161 56,158 Z',
};
const FB_HAND = [82.5, 134];  // Handmitte (für Geräte)
function fbRot(p, piv, a) { const r = -a * Math.PI / 180, x = p[0] - piv[0], y = p[1] - piv[1]; return [piv[0] + x * Math.cos(r) - y * Math.sin(r), piv[1] + x * Math.sin(r) + y * Math.cos(r)]; }
// Gelenkpunkte einer Seite (rechte Hälfte, ungespiegelt): Hand, Ellbogen, Knie, Fuß
function fbSide(arm, leg) {
  const us = arm[2] || 1, fs = arm[3] || 1, E0 = [FB_PIV.el[0], FB_PIV.sh[1] + (FB_PIV.el[1] - FB_PIV.sh[1]) * us], H0 = [FB_HAND[0], E0[1] + (FB_HAND[1] - FB_PIV.el[1]) * fs];
  const el = fbRot(E0, FB_PIV.sh, arm[0]), hand = fbRot(fbRot(H0, E0, arm[1]), FB_PIV.sh, arm[0]);
  const ts = leg[2] || 1, ss = leg[3] || 1, K0 = [FB_PIV.knee[0], FB_PIV.hip[1] + (FB_PIV.knee[1] - FB_PIV.hip[1]) * ts], F0 = [63, K0[1] + (210 - FB_PIV.knee[1]) * ss];
  const knee = fbRot(K0, FB_PIV.hip, leg[0]), foot = fbRot(fbRot(F0, K0, leg[1]), FB_PIV.hip, leg[0]);
  return { el, hand, knee, foot };
}
function fbSvg(sc) {
  const P = sc.pose, J = fbPoints(P), m = { p: sc.p || [], s: sc.s || [] }, E = sc.eq ? sc.eq(J, P) : {};
  return `<svg viewBox="0 0 240 196" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="tnk"><rect x="-50" y="27" width="200" height="300"/></clipPath></defs><line x1="6" y1="190" x2="234" y2="190" class="gr"/>${E.back || ''}${fbFigure(P, m)}${E.front || ''}</svg>`;
}
const sceneSvg = sc => sc.view === 'side' ? fig3Svg(sc) : fbSvg(sc);
function fbHalf(view, arm, leg, m, opt = {}) {
  const S = MMSEG[view], cls = k => m.p.includes(k) ? 'p' : m.s.includes(k) ? 's' : '';
  const ord = k => cls(k) === 'p' ? 2 : cls(k) === 's' ? 1 : 0;
  const mus = seg => (S[seg] || []).slice().sort((x, y) => ord(x[0]) - ord(y[0])).map(([k, d]) => `<path class="m ${cls(k)}" d="${d}"/>`).join('');
  const rg = (piv, a, inner) => `<g transform="rotate(${(-a).toFixed(1)} ${piv[0]} ${piv[1]})">${inner}</g>`;
  const shrug = opt.shrug ? `translate(0,${-opt.shrug})` : '';
  // sitzend von vorn: Oberschenkel zeigt zum Betrachter (verkürzt), Unterschenkel hängt ab der Sitzkante
  const SQ = .3, up = (FB_PIV.knee[1] - FB_PIV.hip[1]) * (1 - SQ);
  const legG = opt.seated
    ? rg(FB_PIV.hip, leg[0], `<g transform="translate(0,${FB_PIV.hip[1]}) scale(1,${SQ}) translate(0,${-FB_PIV.hip[1]})"><path class="sk" d="${FB_SKIN.thigh}"/>${mus('thigh')}</g>`
      + `<g transform="translate(0,${-up})">` + rg(FB_PIV.knee, leg[1], `<path class="sk" d="${FB_SKIN.shin}"/>${mus('shin')}`) + '</g>')
    : (leg[2] || leg[3]) ? (() => { const ts = leg[2] || 1, ss = leg[3] || 1, ky = FB_PIV.hip[1] + (FB_PIV.knee[1] - FB_PIV.hip[1]) * ts;
        const scy = (y0, f, inner) => f === 1 ? inner : `<g transform="translate(0,${y0}) scale(1,${f}) translate(0,${-y0})">${inner}</g>`;
        return rg(FB_PIV.hip, leg[0], scy(FB_PIV.hip[1], ts, `<path class="sk" d="${FB_SKIN.thigh}"/>${mus('thigh')}`)
          + `<g transform="translate(0,${(ky - FB_PIV.knee[1]).toFixed(2)})">` + rg(FB_PIV.knee, leg[1], scy(FB_PIV.knee[1], ss, `<path class="sk" d="${FB_SKIN.shin}"/>${mus('shin')}`)) + '</g>'); })()
    : rg(FB_PIV.hip, leg[0], `<path class="sk" d="${FB_SKIN.thigh}"/>${mus('thigh')}` + rg(FB_PIV.knee, leg[1], opt.shinSq ? `<g transform="translate(0,${FB_PIV.knee[1]}) scale(1,${opt.shinSq}) translate(0,${-FB_PIV.knee[1]})"><path class="sk" d="${FB_SKIN.shin}"/>${mus('shin')}</g>` : `<path class="sk" d="${FB_SKIN.shin}"/>${mus('shin')}`));
  const us = arm[2] || 1, fs = arm[3] || 1, ey = FB_PIV.sh[1] + (FB_PIV.el[1] - FB_PIV.sh[1]) * us;
  const sc = (y0, f, inner) => f === 1 ? inner : `<g transform="translate(0,${y0}) scale(1,${f}) translate(0,${-y0})">${inner}</g>`;
  const foreG = `<g transform="translate(0,${(ey - FB_PIV.el[1]).toFixed(2)})">` + rg(FB_PIV.el, arm[1], sc(FB_PIV.el[1], fs, `<path class="sk" d="${FB_SKIN.fore}"/>${mus('fore')}`)) + '</g>';
  const armG = `<g transform="${shrug}">` + rg(FB_PIV.sh, arm[0], sc(FB_PIV.sh[1], us, `<path class="sk" d="${FB_SKIN.upper}"/>${mus('upper')}`) + foreG) + '</g>';
  const torso = `<path class="sk" d="${FB_SKIN.torso}"/>${mus('torso')}`;
  const legP = opt.seated ? '' : rg(FB_PIV.hip, leg[0], `<g transform="translate(0,${FB_PIV.hip[1]}) scale(1,${leg[2] || 1}) translate(0,${-FB_PIV.hip[1]})">` + (S.thigh || []).filter(([k]) => cls(k) === 'p').map(([, d]) => `<path class="m p" d="${d}"/>`).join('') + '</g>');
  return { legG, armG, torso, legP };
}
// ganze Figur: P = { view, at:[x,y] (Fußpunkt Mitte), s (Maßstab), rot (Grad, um die Hüfte), armR, armL, legR, legL, shrug, armsBehind }
function fbFigure(P, m) {
  const R = fbHalf(P.view, P.armR, P.legR, m, P), L = fbHalf(P.view, P.armL || P.armR, P.legL || P.legR, m, P);
  const mir = inner => `<g transform="translate(100,0) scale(-1,1)">${inner}</g>`;
  const hd = P.headTilt != null || P.headTurn != null;
  let tor = R.torso + mir(L.torso);
  if (hd) {
    const t = P.headTurn || 0, k = Math.cos(t * Math.PI / 180), nx = 50 + Math.sin(t * Math.PI / 180) * 7;
    const face = P.headTurn != null && P.view !== 'back' ? `<ellipse cx="${nx.toFixed(1)}" cy="18" rx="1.7" ry="3" class="m"/>` : '';
    tor = `<g clip-path="url(#tnk)">${tor}</g><g transform="rotate(${-(P.headTilt || 0)} 50 29)"><rect x="45.5" y="20" width="9" height="11" class="sk"/><ellipse cx="50" cy="16" rx="${(9.5 * (.82 + .18 * k)).toFixed(2)}" ry="12" class="sk"/>${face}</g>`;
  }
  const up = tor + R.armG + mir(L.armG);
  const body = R.legG + mir(L.legG) + (P.lean ? `<g transform="rotate(${P.lean} 50 111)">${tor}</g>` + R.legP + mir(L.legP) + `<g transform="rotate(${P.lean} 50 111)">${R.armG + mir(L.armG)}</g>` : P.armsBehind ? R.armG + mir(L.armG) + tor + R.legP + mir(L.legP) : tor + R.legP + mir(L.legP) + R.armG + mir(L.armG));  // v460: armsBehind = Hände vor dem Körper (Ansicht von hinten), Arme hinter den Rumpf
  const s = P.s || .82, rot = P.rot ? ` rotate(${P.rot} 50 111)` : '';
  return `<g transform="translate(${(P.at[0] - 50 * s).toFixed(1)},${(P.at[1] - 213.5 * s).toFixed(1)}) scale(${s})${rot}">${body}</g>`;
}
// Punkte (Hände, Füße) im Bild für Geräte
function fbPoints(P) {
  const s = P.s || .82, ox = P.at[0] - 50 * s, oy = P.at[1] - 213.5 * s;
  const R = fbSide(P.armR, P.legR), L = fbSide(P.armL || P.armR, P.legL || P.legR);
  if (P.seated) for (const [X, lg] of [[R, P.legR], [L, P.legL || P.legR]]) X.knee = fbRot([63, 111 + 49 * .3], FB_PIV.hip, lg[0]);
  const mapR = (p, up) => { let q = p; if (up && P.lean) q = fbRot(q, [50, 111], -P.lean); if (P.rot) q = fbRot(q, [50, 111], -P.rot); return [ox + q[0] * s, oy + q[1] * s]; };
  const mapL = (p, up) => mapR([100 - p[0], p[1]], up);
  const sh = P.shrug || 0;
  return { handR: mapR([R.hand[0], R.hand[1] - sh], 1), handL: mapL([L.hand[0], L.hand[1] - sh], 1), elR: mapR(R.el, 1), elL: mapL(L.el, 1),
    footR: mapR(R.foot), footL: mapL(L.foot), kneeR: mapR(R.knee), kneeL: mapL(L.knee), shR: mapR(FB_PIV.sh, 1), shL: mapL(FB_PIV.sh, 1), hip: mapR([50, 111]), head: mapR([50, 15], 1), s };
}
// ===== kit.js =====
/* Bausteine für die Szenen: Seitenansicht (fig3.js) und Front/Rücken (fig4.js) */
const GY = 190, AY = 182;                    // Boden, Knöchelhöhe beim Stehen
const ft = (x, bend = -1, y = AY) => ({ to: [x, y], bend });   // Fuß dorthin (Knie nach vorn: bend -1)
const hd = (x, y, bend = 1) => ({ to: [x, y], bend });          // Hand dorthin (Ellbogen nach unten: bend 1)
const ln2 = (a, b, c = 'cab') => `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" class="${c}"/>`;
const rot = (inner, cx, cy, a) => `<g transform="rotate(${a} ${cx} ${cy})">${inner}</g>`;
const rails = x => `<line x1="${x - 4}" y1="8" x2="${x - 4}" y2="${GY}" class="rail"/><line x1="${x + 4}" y1="8" x2="${x + 4}" y2="${GY}" class="rail"/>`;
const tower = (x, w = 9) => rect(x, 8, w, GY - 8, 'eq2') + rect(x - 8, GY - 5, w + 16, 5, 'eq');
const box = (x, y, w) => rect(x, y, w, GY - y, 'eq2', 2) + rect(x, y, w, 5, 'pad', 2);
const wall = x => rect(x, 0, 6, GY, 'wall');
const barEnd = p => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="3.4" class="eq"/>`;
const pullBar = (x, y, x0 = x - 40) => rect(x0, 0, 6, y + 4, 'eq2') + rect(x0, y - 3, x - x0 + 4, 5, 'eq2') + barEnd([x, y]);
const dipBar = (p, h = GY - p[1]) => rect(p[0] - 2.5, p[1], 5, h, 'eq2') + barEnd(p) + rect(p[0] - 12, GY - 4, 24, 4, 'eq');
const kb = p => `<path d="M${f1(p[0] - 5)},${f1(p[1] + 1)} Q${f1(p[0] - 5)},${f1(p[1] - 7)} ${f1(p[0])},${f1(p[1] - 7)} Q${f1(p[0] + 5)},${f1(p[1] - 7)} ${f1(p[0] + 5)},${f1(p[1] + 1)}" class="kbh"/><circle cx="${f1(p[0])}" cy="${f1(p[1] + 8)}" r="8.5" class="eq"/>`;
const ball = (p, r = 11) => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${r}" class="ball"/><path d="M${f1(p[0] - r)},${f1(p[1])} Q${f1(p[0])},${f1(p[1] + r * .5)} ${f1(p[0] + r)},${f1(p[1])}" class="ballL"/>`;
const band = (a, b) => `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" class="band"/>`;
const dbSide = (p, a = 90) => rot(rect(p[0] - 2, p[1] - 9, 4, 18, 'eq3') + rect(p[0] - 5, p[1] - 15, 10, 7, 'eq', 2) + rect(p[0] - 5, p[1] + 8, 10, 7, 'eq', 2), p[0], p[1], a - 90);  // Kurzhantel längs (Hammergriff)
const padR = (cx, cy, w, h, a, c = 'pad') => rot(rect(cx - w / 2, cy - h / 2, w, h, c, 3), cx, cy, a);
const seat = (x0, x1, top) => rect(x0, top, x1 - x0, 8, 'pad', 3) + rect((x0 + x1) / 2 - 3, top + 8, 6, GY - top - 8, 'eq2') + rect((x0 + x1) / 2 - 16, GY - 4, 32, 4, 'eq');
// Front/Rücken
const fbDb = (p, w = 10) => rect(p[0] - w, p[1] - 1.5, 2 * w, 3, 'eq3') + rect(p[0] - w - 4, p[1] - 7, 5, 14, 'eq', 1.5) + rect(p[0] + w - 1, p[1] - 7, 5, 14, 'eq', 1.5);
const fbBar = (a, b, over = 26) => { const x0 = Math.min(a[0], b[0]) - over, x1 = Math.max(a[0], b[0]) + over, y = (a[1] + b[1]) / 2;
  return rect(x0 - 6, y - 1.8, x1 - x0 + 12, 3.6, 'eq3') + rect(x0 - 4, y - 20, 6, 40, 'eq', 2) + rect(x1 - 2, y - 20, 6, 40, 'eq', 2) + rect(x0 - 11, y - 14, 6, 28, 'eq', 2) + rect(x1 + 5, y - 14, 6, 28, 'eq', 2); };
const fbHandle = (p, w = 7) => rect(p[0] - w, p[1] - 2, 2 * w, 4, 'eq', 2);

// Langhantel von oben (senkrecht im Bild), Kurzhantel von oben
const fbBarV = (a, b, over = 24) => { const y0 = Math.min(a[1], b[1]) - over, y1 = Math.max(a[1], b[1]) + over, x = (a[0] + b[0]) / 2;
  return rect(x - 1.8, y0 - 6, 3.6, y1 - y0 + 12, 'eq3') + rect(x - 18, y0 - 4, 36, 6, 'eq', 2) + rect(x - 18, y1 - 2, 36, 6, 'eq', 2) + rect(x - 13, y0 - 10, 26, 6, 'eq', 2) + rect(x - 13, y1 + 4, 26, 6, 'eq', 2); };
const fbDbV = (p, w = 8) => rect(p[0] - 1.5, p[1] - w, 3, 2 * w, 'eq3') + rect(p[0] - 7, p[1] - w - 4, 14, 5, 'eq', 1.5) + rect(p[0] - 7, p[1] + w - 1, 14, 5, 'eq', 1.5);
// Fußplatte an der Sohle (Seitenansicht): an Knöchel und Fußwinkel ausgerichtet
const solePlate = (J, a, w = 44) => { const r = r2(a), lx = 6, ly = 10.5; return padR(J.ankle[0] + lx * Math.cos(r) - ly * Math.sin(r), J.ankle[1] + lx * Math.sin(r) + ly * Math.cos(r), w, 6, a); };
// Langhantel hinter dem Körper (Nacken, Frontablage): kleinere Scheibe
const barAt = (J, P, back = true, r = 15) => { const d = d2(P.torso + (P.curl || 0)), n = back ? [d[1], -d[0]] : [-d[1], d[0]];
  const up = back ? -2 : -3, out = back ? 10 : 9;  // vorn: auf den vorderen Schultern (v461 etwas tiefer, sonst vor dem Kinn); hinten v466 (User): höher auf dem oberen Rücken
  return [J.sh[0] + d[0] * up + n[0] * out, J.sh[1] + d[1] * up + n[1] * out]; };
// Langhantel leicht schräg von der Seite: Stange waagerecht, nahe Scheibe hinter dem Körper (vorn gezeichnet), ferne Scheibe dahinter
const BB_OFF = [-17, 0];
const bb3 = (c, r = 11, sk = 1) => { const o = [BB_OFF[0] * sk, BB_OFF[1] * sk], n = [c[0] + o[0], c[1] + o[1]], f = [c[0] - o[0], c[1] - o[1]], k = 1.35;
  return { back: ln2([c[0] - o[0] * k, c[1] - o[1] * k], c, 'barS') + pl(f, r), front: ln2(c, [c[0] + o[0] * k, c[1] + o[1] * k], 'barS') + pl(n, r) }; };
const dbLong = (p, big = 1) => rot(rect(p[0] - 9 * big, p[1] - 1.6, 18 * big, 3.2, 'eq3') + rect(p[0] - 15 * big, p[1] - 6.5 * big, 7 * big, 13 * big, 'eq', 2) + rect(p[0] + 8 * big, p[1] - 6.5 * big, 7 * big, 13 * big, 'eq', 2), p[0], p[1], 0);

// Bewegungspfeile (Mobility, Yoga): Bogen um (cx,cy) von a0 nach a1 Grad (Bildwinkel, im Uhrzeigersinn positiv) bzw. gerade
const arrowHead = (p, dir, sz = 5) => { const a = Math.atan2(dir[1], dir[0]), l = sz, w = sz * .62;
  const b = [p[0] - Math.cos(a) * l, p[1] - Math.sin(a) * l], n = [-Math.sin(a) * w, Math.cos(a) * w];
  return `<path d="M${f1(p[0])},${f1(p[1])} L${f1(b[0] + n[0])},${f1(b[1] + n[1])} L${f1(b[0] - n[0])},${f1(b[1] - n[1])} Z" class="mvh"/>`; };
const arcA = (cx, cy, r, a0, a1, both = false) => { const P = a => [cx + r * Math.cos(r2(a)), cy + r * Math.sin(r2(a))], s = P(a0), e = P(a1), sw = a1 > a0 ? 1 : 0, big = Math.abs(a1 - a0) > 180 ? 1 : 0;
  const tan = (a, sg) => [-Math.sin(r2(a)) * sg, Math.cos(r2(a)) * sg], sg = a1 > a0 ? 1 : -1;
  return `<path d="M${f1(s[0])},${f1(s[1])} A${r},${r} 0 ${big} ${sw} ${f1(e[0])},${f1(e[1])}" class="mv"/>` + arrowHead(e, tan(a1, sg)) + (both ? arrowHead(s, tan(a0, -sg)) : ''); };
const lineA = (a, b, both = false) => { const d = [b[0] - a[0], b[1] - a[1]];
  return `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" class="mv"/>` + arrowHead(b, d) + (both ? arrowHead(a, [-d[0], -d[1]]) : ''); };
const roll = (cx, cy, r = 7) => `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${r}" class="eq3"/><circle cx="${f1(cx)}" cy="${f1(cy)}" r="${(r * .45).toFixed(1)}" class="eq2"/>`;
const stick = (a, b) => ln2(a, b, 'stk');
const mat = (x0 = 14, x1 = 226) => rect(x0, GY - 3, x1 - x0, 3, 'mat', 1.5);
// Drehpfeil um eine senkrechte Achse (flache Ellipse vor dem Körper), dir 1 = nach rechts
const turnA = (cx, cy, rx, ry = rx * .32, dir = 1) => { const a = [cx - rx * dir, cy], b = [cx + rx * dir, cy];
  return `<path d="M${f1(a[0])},${f1(a[1])} A${rx},${ry} 0 0 ${dir > 0 ? 0 : 1} ${f1(b[0])},${f1(b[1])}" class="mv"/>` + arrowHead(b, [0, -1]); };

/* v459: Arme, die sich zur Kamera hin bewegen (räumlich gerechnet, dann ins Bild projiziert) */
// Seitenansicht, Fliegende: e = Hebewinkel des Arms in Grad (0 = seitlich waagerecht, 90 = senkrecht über der Brust), bend = Ellbogen leicht gebeugt.
// Die Kamera schaut leicht von oben, und die Arme zeigen etwas Richtung Hüfte, damit der Arm im Bild nie ganz verschwindet.
// Oben zeigen die Arme senkrecht nach oben (auch auf Schräg- und Negativbank), der gebeugte Unterarm schwingt dabei nicht über die Senkrechte hinaus.
function flyArm(P, e, bend = 22) {
  const t = d2(P.torso);
  const v = a => { const s = Math.sin(r2(a)), c = Math.cos(r2(a)); return [-t[0] * .15 * c, -.94 * s + .34 * c - t[1] * .15 * c]; };
  const vu = v(e), vf = v(Math.min(e + bend, 90));
  return [deg(vu), deg(vf), Math.hypot(...vu), Math.hypot(...vf)];
}
// Front/Rücken: Ellbogen E und Hand H (Figur-Koordinaten der rechten Hälfte) → [Oberarm, Unterarm, Verkürzung Ober-/Unterarm] passend zu fbSide
const FB_U0 = [FB_PIV.el[0] - FB_PIV.sh[0], FB_PIV.el[1] - FB_PIV.sh[1]], FB_F0 = [FB_HAND[0] - FB_PIV.el[0], FB_HAND[1] - FB_PIV.el[1]];
const fbAng = v => Math.atan2(v[0], v[1]) * 180 / Math.PI;  // 0 = nach unten, positiv = nach außen
function fbArmPts(E, H) {
  const S = FB_PIV.sh, u = [E[0] - S[0], E[1] - S[1]], f = [H[0] - E[0], H[1] - E[1]];
  const us = Math.max(.03, Math.sqrt(Math.max(0, u[0] ** 2 + u[1] ** 2 - FB_U0[0] ** 2)) / FB_U0[1]);
  const fs = Math.max(.03, Math.sqrt(Math.max(0, f[0] ** 2 + f[1] ** 2 - FB_F0[0] ** 2)) / FB_F0[1]);
  const a0 = fbAng(u) - fbAng([FB_U0[0], FB_U0[1] * us]), a1 = fbAng(f) - fbAng([FB_F0[0], FB_F0[1] * fs]) - a0;
  return [a0, a1, us, fs];
}
// räumliche Richtungen (x = nach außen, y = nach unten, z = zur Kamera) für Ober- und Unterarm → Pose; die Tiefe z fällt bei der Projektion weg
const FB_LU = Math.hypot(...FB_U0), FB_LF = Math.hypot(...FB_F0);
const nrm3 = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
function fbArm3(du, df) {
  const u = nrm3(du), f = nrm3(df), S = FB_PIV.sh, E = [S[0] + u[0] * FB_LU, S[1] + u[1] * FB_LU];
  return fbArmPts(E, [E[0] + f[0] * FB_LF, E[1] + f[1] * FB_LF]);
}
const sph = (yaw, pitch) => { const y = r2(yaw), p = r2(pitch); return [Math.cos(p) * Math.cos(y), -Math.sin(p), Math.cos(p) * Math.sin(y)]; };  // yaw 0 = seitlich, 90 = nach vorn; pitch + = nach oben

const lerp2 = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
/* v460: Ziehen von hinten (Klimmzüge, Latzug): Arm räumlich gerechnet, der Ellbogen zeigt in Richtung pole (x nach außen, y nach unten, z zur Kamera) */
function fbIK3(T, pole, hz = 0) {  // T = Hand in Figur-Koordinaten der rechten Hälfte, hz = Tiefe der Hand
  const S = FB_PIV.sh, h = [T[0] - S[0], T[1] - S[1], hz], U = FB_LU, F = FB_LF;
  const d0 = Math.hypot(...h), hh = h.map(x => x / d0), d = Math.max(Math.abs(U - F) + .01, Math.min(U + F - .01, d0));
  const a = (U * U - F * F + d * d) / (2 * d), r = Math.sqrt(Math.max(0, U * U - a * a));
  const pd = pole[0] * hh[0] + pole[1] * hh[1] + pole[2] * hh[2], po = nrm3(pole.map((x, i) => x - pd * hh[i]));
  const E = hh.map((x, i) => x * a + po[i] * r), H = hh.map(x => x * d);
  return fbArmPts([S[0] + E[0], S[1] + E[1]], [S[0] + H[0], S[1] + H[1]]);
}
// Höhe der Hand (Figur-Koordinaten), wenn der Arm zu frac gestreckt ist und die Hand bei x = gx liegt
const fbReachY = (gx, frac = .97) => FB_PIV.sh[1] - Math.sqrt(Math.max(0, ((FB_LU + FB_LF) * frac) ** 2 - (gx - FB_PIV.sh[0]) ** 2));
// Bildpunkt → Figur-Koordinaten (rechte Hälfte bzw. gespiegelte linke)
const imgToFig = (I, at, s, left) => [50 + (left ? -1 : 1) * (I[0] - at[0]) / s, 213.5 + (I[1] - at[1]) / s];
const lerpN = (a, b, u) => a + (b - a) * u;
const POLE_OUT = [1, .45, -.25], POLE_FWD = [.25, 1, -.45];  // Ellbogen nach außen (Obergriff breit) bzw. nach vorn (Untergriff, eng)
/* Hängen an fest stehenden Händen: P.HR/P.HL = Hände im Bild (null = Arm frei mit P.armR/P.armL), P.pu = { by, top, cx, cxTop, frac, path }.
   u = 0 oben (Kinn über der Stange), u = 1 unten (Arme fast gestreckt). path (optional) = [[u, Höhe der Hand in Figur-Koordinaten], …] für Sonderabläufe. */
function puAt(P, u) {
  const s = P.s, pu = P.pu, cx = lerpN(pu.cxTop != null ? pu.cxTop : pu.cx, pu.cx, u), sh = P.shrug || 0;
  const hands = [P.HR && [P.HR, false], P.HL && [P.HL, true]].filter(Boolean);
  let fy;
  if (pu.path) { const p = pu.path; let i = 0; while (i < p.length - 2 && u > p[i + 1][0]) i++; const [u0, y0] = p[i], [u1, y1] = p[i + 1]; fy = lerpN(y0, y1, Math.max(0, Math.min(1, (u - u0) / (u1 - u0)))); }
  else { const g = Math.max(...hands.map(([H]) => Math.abs(H[0] - pu.cx) / s + 50)), yBot = fbReachY(g, pu.frac || .97); fy = lerpN(pu.top, yBot, u); }
  // Körperhöhe so, dass die (erste) Hand genau an der Stange liegt
  const cy = pu.by + (213.5 - fy + sh) * s, at = [cx, cy], Q = { ...P, at };
  const pole = typeof P.pole === 'function' ? P.pole(u) : (P.pole || POLE_OUT);
  for (const [H, left] of hands) { const f = imgToFig(H, at, s, left); Q[left ? 'armL' : 'armR'] = fbIK3([f[0], f[1] + sh], pole, P.hz != null ? P.hz : lerpN(-16, -6, u)); }
  return Q;
}
// Latzug (sitzend/kniend, Körper fest): Hände bei gx, von oben (u = 1, fast gestreckt) zur Brust (u = 0, Höhe pull)
function lpAt(P, u) {
  const L = P.lp, Q = { ...P }, pole = L.pole || POLE_OUT, hz = lerpN(-24, -8, u);
  Q.armR = fbIK3([L.gx, lerpN(L.pull, fbReachY(L.gx, .97), u)], pole, hz);
  if (L.gxL != null) Q.armL = fbIK3([L.gxL, lerpN(L.pull, fbReachY(L.gxL, .97), u)], pole, hz);
  return Q;
}
// kniend von hinten: Oberschenkel senkrecht, Unterschenkel zeigen zur Kamera (verkürzt); at so, dass die Knie auf dem Boden sind
const KNEEL_LEG = [2, 0, 1, .2], kneelAt = (x, s) => [x, GY + (213.5 - (FB_PIV.knee[1] + 50 * .2)) * s - 2];

/* v460: Rudern von der Seite – Hand vom Zugpunkt (u = 0, Standbild) zum Startpunkt (u = 1); k = Verkürzung des Oberarms beim Zug (abgespreizter Ellbogen) */
function rowSolve(P, u) {
  const R = P.row, Q = R.torso1 != null ? { ...P, torso: lerpN(P.torso, R.torso1, u), hip: R.hip1 ? lerp2(P.hip, R.hip1, u) : P.hip } : P;
  const sh = pose3({ ...Q, arm: [90, 90] }).sh, shP = pose3({ ...P, arm: [90, 90] }).sh, to = typeof R.to === 'function' ? R.to(P, shP) : R.to;
  const LA = L2.upper + L2.fore + GRIP;
  const from = R.from === 'vert' ? [to[0], sh[1] + Math.sqrt(Math.max(0, (.97 * LA) ** 2 - (to[0] - sh[0]) ** 2))] : typeof R.from === 'function' ? R.from(Q, sh) : R.from;
  const T = lerp2(to, from, u), k = lerpN(R.k || 1, 1, u);
  const a = ik(sh, T, L2.upper * k, L2.fore + GRIP, R.bend || 1);
  const out = { ...Q, arm: [a[0], a[1], k, 1] };
  if (R.arm2 === 'same') out.arm2 = out.arm;
  return out;
}
const rowPose = (base, row) => rowSolve({ ...base, row }, 0);
const hangFrom = (Q, sh) => [sh[0] + 2, sh[1] + .97 * (L2.upper + L2.fore + GRIP)];  // Arm hängt senkrecht
const fwdFrom = (dy, f = .95) => (Q, sh) => { const L = f * (L2.upper + L2.fore + GRIP); return [sh[0] + Math.sqrt(Math.max(0, L * L - dy * dy)), sh[1] + dy]; };  // nach vorn gestreckt
// Punkt am Oberkörper: a = Abstand von der Schulter Richtung Hüfte, n = Abstand von der Rumpfachse zur Brustseite
const torsoRel = (a, n) => (Q, sh) => { const t = d2(Q.torso), c = [-t[1], t[0]]; return [sh[0] - t[0] * a + c[0] * n, sh[1] - t[1] * a + c[1] * n]; };

/* v461 Etappe 3 (Beine): Abläufe über Stützstellen. P.kf = [[u, Teilpose], …] (u aufsteigend, die erste bei 0 = Standbild); zwischen zwei
   Stützstellen weich überblendet (jede Stützstelle ist ein kurzer Ruhepunkt). P.post(Q, u) rechnet danach Abhängiges nach (Hände an der Stange,
   Oberkörper im Gleichgewicht, Fuß auf der Kante …). Alle Stützstellen brauchen dieselben Schlüssel. */
function kfAt(P, u) {
  const K = P.kf; let i = 0;
  while (i < K.length - 2 && u > K[i + 1][0]) i++;
  const us = K.map(k => k[0]), t = Math.max(0, Math.min(1, (u - us[i]) / (us[i + 1] - us[i])));
  const Q = { ...P, ...kfVal(K.map(k => k[1]), us, i, t) };
  return P.post ? P.post(Q, u) : Q;
}
/* v465 (User: Bewegung ruckelt): weiche Kurve durch alle Stützstellen statt Abbremsen an jeder Stützstelle (monotone kubische Hermite-Kurve je Zahl,
   kein Überschwingen; an Umkehrpunkten, gleichen Nachbarwerten und an den Enden steht die Bewegung kurz) */
function kfVal(vs, us, i, t) {
  const a = vs[i], b = vs[i + 1];
  if (typeof a === 'number' && typeof b === 'number' && vs.every(v => typeof v === 'number')) {
    const tan = k => { if (k <= 0 || k >= vs.length - 1) return 0;
      const d0 = (vs[k] - vs[k - 1]) / (us[k] - us[k - 1]), d1 = (vs[k + 1] - vs[k]) / (us[k + 1] - us[k]);
      if (d0 * d1 <= 0) return 0; const m = (d0 + d1) / 2; return Math.sign(m) * Math.min(Math.abs(m), 3 * Math.min(Math.abs(d0), Math.abs(d1))); };
    const h = us[i + 1] - us[i], t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * a + (t3 - 2 * t2 + t) * h * tan(i) + (-2 * t3 + 3 * t2) * b + (t3 - t2) * h * tan(i + 1);
  }
  if (Array.isArray(a) && Array.isArray(b) && vs.every(v => Array.isArray(v) && v.length === a.length)) return a.map((_, j) => kfVal(vs.map(v => v[j]), us, i, t));
  if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b) && vs.every(v => v && typeof v === 'object' && !Array.isArray(v))) {
    const o = { ...a };
    for (const k of Object.keys(b)) o[k] = k in a && vs.every(v => k in v) ? kfVal(vs.map(v => v[k]), us, i, t) : (t < .5 ? a[k] : b[k]);
    return o;
  }
  return lerpPose(a, b, t * t * (3 - 2 * t));
}
const kfPose = P => kfAt(P, 0);
// Oberkörper so neigen, dass der Lastpunkt load(Q) senkrecht über x = lx liegt (z. B. Stange über dem Mittelfuß)
function balTorso(Q, load, lx, lo = -108, hi = 8) {
  for (let i = 0; i < 32; i++) { const m = (lo + hi) / 2; if (load({ ...Q, torso: m })[0] < lx) lo = m; else hi = m; }
  return { ...Q, torso: (lo + hi) / 2 };
}
// Körperschwerpunkt (Seitenansicht, grob nach Massenanteilen); extra = [[Punkt, Anteil], …] für Gewichte
function comPt(Q, extra = []) {
  const J = pose3(Q), m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], t = d2(Q.torso);
  const pts = [[m(J.hip, J.sh), .43], [[J.sh[0] + t[0] * 16, J.sh[1] + t[1] * 16], .08], [m(J.hip, J.knee), .1], [m(J.hip, J.knee2), .1], [m(J.knee, J.ankle), .045], [m(J.knee2, J.ankle2), .045],
    [J.ankle, .015], [J.ankle2, .015], [m(J.sh, J.el), .028], [m(J.sh, J.el2), .028], [m(J.el, J.hand), .022], [m(J.el2, J.hand2), .022], ...extra];
  const w = pts.reduce((s, p) => s + p[1], 0);
  return [pts.reduce((s, p) => s + p[0][0] * p[1], 0) / w, pts.reduce((s, p) => s + p[0][1] * p[1], 0) / w];
}
// Punkt p entlang dir verschieben, bis der Abstand zu q = len ist (Schlitten, Beinpresse: Beine fast gestreckt)
function slideTo(p, dir, q, len) {
  let lo = 0, hi = 200;
  const f = t => Math.hypot(p[0] + dir[0] * t - q[0], p[1] + dir[1] * t - q[1]) - len;
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (f(m) < 0 === (f(0) < 0)) lo = m; else hi = m; }
  return [p[0] + dir[0] * (lo + hi) / 2, p[1] + dir[1] * (lo + hi) / 2];
}
const LEG_L = L2.thigh + L2.shin;
// Fußballen (Kontaktpunkt der Sohle) bei Fußwinkel f relativ zum Knöchel; umgekehrt: Knöchel, wenn der Ballen bei B steht
const BALL = [11, 7.5], ballOff = f => { const c = Math.cos(r2(f)), s = Math.sin(r2(f)); return [BALL[0] * c - BALL[1] * s, BALL[0] * s + BALL[1] * c]; };
const ankleOnBall = (B, f) => { const o = ballOff(f); return [B[0] - o[0], B[1] - o[1]]; };
// Rückseite des Unterschenkels (Polster am Beinbeuger/-strecker): Punkt am Knöchel, side +1 = hinten, -1 = vorne
const shinPad = (J, side = 1, near = true, a = 6, back = 3) => { const k = near ? J.knee : J.knee2, an = near ? J.ankle : J.ankle2, s = nrm2(sub(an, k));
  return [an[0] - s[1] * a * side - s[0] * back, an[1] + s[0] * a * side - s[1] * back]; };
const nrm2 = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
// Bodenmarken, die mitlaufen (gehende Ausfallschritte: die Kamera folgt der Figur)
const floorTicks = (g, step = 40) => { let h = ''; for (let x = ((-g % step) + step) % step + 4; x < 236; x += step) h += rect(x, GY + 1.5, 10, 2.2, 'eq3', 1); return h; };
// ===== female.js =====
/* v450 (User 2026-12-02): Frauenfigur. Ist im Profil „weiblich“ gewählt, werden alle Umrisse und Muskelflächen der Figuren
   (Seitenansicht SEG, Front/Rücken FB_SKIN + MMSEG, Drehpunkte FB_PIV/FB_HAND) nach einer typisch weiblichen Körperstatur umgeformt:
   schmalere Schultern und Taille, breitere Hüfte, schlankere Arme und Unterschenkel, von der Seite flacherer Brustkorb und runderes
   Gesäß, etwas kleinerer Kopf – dazu ein Pferdeschwanz (Seite und Rücken). Keine Geschlechtsmerkmale. Die Originale bleiben erhalten;
   figBodySet(true/false) schaltet um (die Schnittstelle fragt vor jedem Bild profileSex() der App ab). */
const warpPath = (d, fn) => d.replace(/(-?\d*\.?\d+),(-?\d*\.?\d+)/g, (_, x, y) => { const [a, b] = fn(+x, +y); return `${f1(a)},${f1(b)}`; });
const lerpTab = (tab, v) => {  // stückweise linear, tab = [[stelle, wert], …] aufsteigend
  if (v <= tab[0][0]) return tab[0][1];
  for (let i = 1; i < tab.length; i++) if (v <= tab[i][0]) { const [a, fa] = tab[i - 1], [b, fb] = tab[i]; return fa + (fb - fa) * (v - a) / (b - a); }
  return tab[tab.length - 1][1];
};
const FEM_CLONE = o => JSON.parse(JSON.stringify(o));
const FEM_ORIG = { SEG: FEM_CLONE(SEG), FB_SKIN: { ...FB_SKIN }, MMSEG: FEM_CLONE(MMSEG), FB_PIV: FEM_CLONE(FB_PIV), FB_HAND: [...FB_HAND] };
// Seitenansicht, Rumpf (Ursprung Hüfte, Schulter bei y = −52, +x = vorne): vorne flacher, hinten am Gesäß runder
const FEM_SIDE_FRONT = [[-62, 1], [-56, .9], [-48, .86], [-36, .88], [-22, .92], [-8, .98], [10, 1]];
const FEM_SIDE_BACK = [[-62, 1], [-56, .94], [-40, .92], [-22, .93], [-12, 1.02], [-5, 1.13], [8, 1.12]];
const FEM_SIDE = {
  torso: (x, y) => [x * lerpTab(x >= 0 ? FEM_SIDE_FRONT : FEM_SIDE_BACK, y), y],
  upper: (x, y) => [x * .86, y], fore: (x, y) => [x * .88, y],
  thigh: (x, y) => [x * (x < 0 ? lerpTab([[6, 1.08], [22, 1.02]], y) : 1.02), y],  // oben hinten etwas voller (Übergang zum Gesäß)
  shin: (x, y) => [x * .9, y], foot: (x, y) => [x * .92, y * .95],
};
// Front/Rücken (rechte Hälfte, Mitte x = 50): Halbbreite je Höhe – Kopf, Schultern und Taille schmaler, Hüfte breiter
const FEM_FB_K = [[0, .95], [28, .95], [36, .88], [60, .88], [82, .84], [96, 1], [108, 1.11], [124, 1.09], [144, 1], [230, 1]];
const FEM_SH = (73 - 50) * (.88 - 1);  // Arme rücken mit den Schultern nach innen
const fbW = (x, y) => [50 + (x - 50) * lerpTab(FEM_FB_K, y), y];
const FEM_FB = {
  torso: fbW, thigh: fbW,
  upper: (x, y) => [75.5 + (x - 75.5) * .86 + FEM_SH, y],
  fore: (x, y) => [79.5 + (x - 79.5) * .88 + FEM_SH, y],
  shin: (x, y) => [63 + (x - 63) * .9, y],
};
function femBuild() {
  const seg = FEM_CLONE(FEM_ORIG.SEG);
  for (const [k, S] of Object.entries(seg)) {
    const fn = FEM_SIDE[k];
    if (!fn) continue;
    S.skin = warpPath(S.skin, fn);
    S.mus = (S.mus || []).map(([m, d]) => [m, warpPath(d, fn)]);
    if (S.hand) S.hand = [S.hand[0] * .9, S.hand[1], S.hand[2] * .9, S.hand[3] * .92];
  }
  seg.torso.head = [seg.torso.head[0], seg.torso.head[1], 9.1];
  const skin = {}, mm = {};
  for (const [k, d] of Object.entries(FEM_ORIG.FB_SKIN)) skin[k] = FEM_FB[k] ? warpPath(d, FEM_FB[k]) : d;
  for (const [v, segs] of Object.entries(FEM_ORIG.MMSEG)) {
    mm[v] = {};
    for (const [k, list] of Object.entries(segs)) mm[v][k] = FEM_FB[k] ? list.map(([m, d]) => [m, warpPath(d, FEM_FB[k])]) : list;
  }
  const P = FEM_ORIG.FB_PIV;
  const piv = { sh: [P.sh[0] + FEM_SH, P.sh[1]], el: [P.el[0] + FEM_SH, P.el[1]], hip: fbW(P.hip[0], P.hip[1]), knee: [...P.knee] };
  return { SEG: seg, FB_SKIN: skin, MMSEG: mm, FB_PIV: piv, FB_HAND: [FEM_ORIG.FB_HAND[0] + FEM_SH, FEM_ORIG.FB_HAND[1]] };
}
let FEM = false, FEM_DATA = null;
function figBodySet(f) {
  f = !!f;
  if (f === FEM) return;
  FEM = f;
  const src = f ? (FEM_DATA || (FEM_DATA = femBuild())) : FEM_ORIG;
  for (const k of Object.keys(SEG)) delete SEG[k];
  Object.assign(SEG, FEM_CLONE(src.SEG));
  Object.assign(FB_SKIN, src.FB_SKIN);
  for (const v of Object.keys(src.MMSEG)) MMSEG[v] = FEM_CLONE(src.MMSEG[v]);
  for (const k of Object.keys(src.FB_PIV)) FB_PIV[k] = [...src.FB_PIV[k]];
  FB_HAND[0] = src.FB_HAND[0]; FB_HAND[1] = src.FB_HAND[1];
}
// Haare: Seite = Kappe über Oberkopf/Hinterkopf + Pferdeschwanz (Rumpf-Koordinaten, Kopf bei 1.5|−71, r 9.1); Rücken = ganzer
// Hinterkopf + Zopf; vorne = Haaransatz oben am Kopf (Figur-Koordinaten der rechten Hälfte, Kopf um 50|16)
const FEM_TAIL_SIDE = 'M-3.5,-79.5 Q-11,-81 -13.8,-74 Q-16.2,-66 -13,-57.5 Q-11.2,-62 -10.4,-66 Q-9,-71.5 -4,-73.5 Z';
const FEM_CAP_SIDE = 'M-5.8,-64.9 A9.5,9.5 0 0 1 6,-79.4 Q1.5,-78 -1.6,-75.6 Q-4.8,-72 -5.8,-64.9 Z';
const FEM_HAIR_BACK = '<ellipse cx="50" cy="14.6" rx="9.4" ry="11.4" class="hair"/><path class="hair" d="M46.6,18 Q50,16 53.4,18 Q55.4,27 51.8,37.5 Q50,39.5 48.2,37.5 Q44.6,27 46.6,18 Z"/><rect x="46.8" y="23" width="6.4" height="2.6" rx="1.2" class="hair2"/>';
const FEM_HAIR_FRONT = '<path class="hair" d="M40.6,15 Q40.2,3.2 50,3 Q59.8,3.2 59.4,15 Q56.5,8.8 50,8.6 Q43.5,8.8 40.6,15 Z"/>';
const torsoSkinBase = torsoSkin;
torsoSkin = (J, P) => !FEM ? torsoSkinBase(J, P) : torsoG(J, P, `<g transform="rotate(${P.head || 0} 0 -58)"><path class="hair" d="${FEM_TAIL_SIDE}"/></g>`)
  + torsoSkinBase(J, P) + torsoG(J, P, `<g transform="rotate(${P.head || 0} 0 -58)"><path class="hair" d="${FEM_CAP_SIDE}"/></g>`);
const fbFigureBase = fbFigure;
fbFigure = (P, m) => {
  const h = fbFigureBase(P, m);
  if (!FEM) return h;
  const tilt = P.headTilt ? `rotate(${-P.headTilt} 50 29)` : '', lean = P.lean ? `rotate(${P.lean} 50 111)` : '';
  return h.replace(/<\/g>$/, `<g transform="${lean} ${tilt}">${P.view === 'back' ? FEM_HAIR_BACK : FEM_HAIR_FRONT}</g></g>`);
};
// ===== scA.js =====
const SC = [];
const side = (n, ex, p, s, pose, eq) => SC.push({ n, ex, p, s, view: 'side', pose, eq });
const fb = (n, ex, p, s, pose, eq) => SC.push({ n, ex, p, s, view: pose.view, pose, eq });
const SUP = { torso: 180, farOff: [-2, -3] };  // Rückenlage, Kopf links
// ---------- Brust ----------
const TOPB = { view: 'front', at: [128, 162], s: .6, rot: -90, armR: [54, 0, 1, .32], legR: [2, 0], noGround: true };
const topBench = J => rect(52, 89, 82, 23, 'pad', 4);
// v457: die drei Ansichten von oben werden nicht mehr verwendet (ersetzt durch die Seitenansicht, hoch/runter von oben nicht darstellbar)
fb('Bankdrücken Flachbank, Langhantel (von oben)', [], ['brust'], ['schulter_vorne', 'trizeps'], TOPB, J => ({ back: topBench(J), front: fbBarV(J.handR, J.handL) }));
fb('Bankdrücken Flachbank, Kurzhanteln (von oben)', [], ['brust'], ['schulter_vorne', 'trizeps'], TOPB, J => ({ back: topBench(J), front: fbDbV(J.handR) + fbDbV(J.handL) }));
fb('Bankdrücken Flachbank, Multipresse (von oben)', [], ['brust'], ['schulter_vorne', 'trizeps'], TOPB,
  J => ({ back: topBench(J), front: fbBarV(J.handR, J.handL) + rect((J.handR[0] + J.handL[0]) / 2 - 5, Math.min(J.handR[1], J.handL[1]) - 46, 10, 10, 'eq2', 2) + rect((J.handR[0] + J.handL[0]) / 2 - 5, Math.max(J.handR[1], J.handL[1]) + 36, 10, 10, 'eq2', 2) }));
// v442: enger Griff von der Seite, damit der Trizeps (Zielmuskel) sichtbar ist
side('Bankdrücken enger Griff (seitlich)', ['Bankdrücken enger Griff'], ['trizeps'], ['brust', 'schulter_vorne'], { hip: [150, 137], ...SUP, leg: ft(190), arm: [28, -90] },
  J => ({ back: seat(74, 162, 150), front: pl(J.hand, 16) }));
// v457 (User 2026-12-03): Flachbank von der Seite – oben die Stange über Schulter/Hals, unten auf der Brust (von oben war hoch/runter nicht erkennbar)
// v459 (User): Kurzhanteln mit weiter abgespreizten Ellbogen – von der Seite wirkt der Oberarm dann kürzer (zeigt zur Kamera), der Ellbogen bleibt unter der Schulter
const flat = (eqH, ex, n, arm = [22, -90]) => side(n, ex, ['brust'], ['schulter_vorne', 'trizeps'], { hip: [150, 137], ...SUP, leg: ft(190), arm },
  J => ({ back: seat(74, 162, 150), front: eqH(J) }));
flat(J => pl(J.hand, 16), ['Bankdrücken Flachbank (Langhantel)'], 'Bankdrücken Flachbank, Langhantel');
flat(J => dbEnd(J.hand, 8), ['Bankdrücken Flachbank (Kurzhantel)'], 'Bankdrücken Flachbank, Kurzhanteln', [60, -80, .6, 1]);
// v459 (User): Multipresse – Figur samt Bank weiter unter die Führung, die Stange läuft über der Brustmitte statt über dem unteren Brustbereich
flat(J => rails(J.hand[0]) + pl(J.hand, 14), ['Bankdrücken Flachbank (Multipresse)'], 'Bankdrücken Flachbank, Multipresse', hd(112, 118));
const incl = (eqH, ex, n, arm = [40, -95]) => side(n, ex, ['brust'], ['schulter_vorne', 'trizeps'], { hip: [140, 138], torso: 215, farOff: [-2, -3], leg: ft(188), arm },
  J => ({ back: padR(109.6, 136.2, 70, 8, 35) + rect(104, 150, 5, 40, 'eq2') + seat(120, 160, 151), front: eqH(J) }));
incl(J => pl(J.hand, 16), ['Bankdrücken Schrägbank (Langhantel)'], 'Bankdrücken Schrägbank, Langhantel');
incl(J => dbEnd(J.hand, 8), ['Bankdrücken Schrägbank (Kurzhantel)'], 'Bankdrücken Schrägbank, Kurzhanteln', [55, -70, .6, 1]);
incl(J => rails(J.hand[0]) + pl(J.hand, 14), ['Bankdrücken Schrägbank (Multipresse)'], 'Bankdrücken Schrägbank, Multipresse');
const decl = (eqH, ex, n, arm) => side(n, ex, ['brust'], ['schulter_vorne', 'trizeps'], { hip: [150, 124], torso: 160, farOff: [-2, -3], leg: { to: [172, 160], bend: -1 }, arm },
  J => ({ back: padR(131, 148, 78, 8, -20) + rect(100, 158, 5, 32, 'eq2') + rect(150, 145, 5, 45, 'eq2') + `<circle cx="178" cy="152" r="6" class="pad"/>` + rect(176, 152, 4, 38, 'eq2'), front: eqH(J) }));
decl(J => pl(J.hand, 16), ['Bankdrücken Negativbank (Langhantel)'], 'Bankdrücken Negativbank, Langhantel', [50, -90, .8, 1]);
decl(J => dbEnd(J.hand, 8), ['Bankdrücken Negativbank (Kurzhantel)'], 'Bankdrücken Negativbank, Kurzhanteln', [55, -80, .6, 1]);
side('Floor Press', ['Bankdrücken Floor Press', 'Floor Press Kurzhantel'], ['brust'], ['trizeps', 'schulter_vorne'], { hip: [150, 177], ...SUP, leg: ft(182), arm: [12, -90] }, J => ({ front: pl(J.hand, 16) }));
side('Brustpresse Maschine', ['Brustpresse Maschine', 'Brustpresse Maschine eng', 'Brustpresse Maschine breit', 'Brustpresse Maschine einarmig'],
  ['brust'], ['schulter_vorne', 'trizeps'], { hip: [114, 138], torso: -97, leg: ft(152), arm: hd(150, 94) },
  J => ({ back: tower(70) + padR(96, 112, 8, 62, -7) + seat(96, 136, 150) + ln2([84, 24], [100, 24], 'lever'), front: ln2([100, 24], J.hand, 'lever') + grip(J.hand, 4) }));
// v459 (User): Schräg- und Negativmaschine eigene Szenen – die Griffe laufen in einer schrägen Führung (schräg: mehr nach oben als nach vorn, negativ: nach vorn unten)
const guide = (a, b) => { const d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d), e = [d[0] / l, d[1] / l], n = [-e[1] * 4, e[0] * 4], p = [a[0] - e[0] * 14, a[1] - e[1] * 14], q = [b[0] + e[0] * 14, b[1] + e[1] * 14];
  return ln2([p[0] + n[0], p[1] + n[1]], [q[0] + n[0], q[1] + n[1]], 'rail') + ln2([p[0] - n[0], p[1] - n[1]], [q[0] - n[0], q[1] - n[1]], 'rail'); };
const MACH_IN = { hip: [114, 138], leg: ft(152) };
// Start an der Brust, Ende mit fast gestreckten Armen (95 % der Armlänge)
const INC_A = [118, 80], INC_B = [133.6, 44.2], DEC_A = [132, 100], DEC_B = [159.7, 112.9];
side('Brustpresse Schrägmaschine', ['Bankdrücken Schrägmaschine'], ['brust'], ['schulter_vorne', 'trizeps'], { ...MACH_IN, torso: -110, arm: hd(...INC_A) },
  J => ({ back: tower(60) + padR(90, 110, 8, 62, -20) + seat(96, 136, 150) + `<circle cx="64" cy="16" r="5" class="eq"/>`, front: ln2([64, 16], J.hand, 'lever') + rect(J.hand[0] - 2, J.hand[1] - 7, 4, 14, 'eq', 2) }));  // v465 (User): Hebelarm wieder sichtbar
side('Brustpresse Maschine Negativ', ['Brustpresse Maschine Negativ'], ['brust'], ['schulter_vorne', 'trizeps'], { ...MACH_IN, torso: -97, arm: hd(...DEC_A) },
  J => ({ back: tower(70) + padR(96, 112, 8, 62, -7) + seat(96, 136, 150) + ln2([74, 24], [100, 24], 'lever') + `<circle cx="100" cy="24" r="5" class="eq"/>`, front: ln2([100, 24], J.hand, 'lever') + rect(J.hand[0] - 2, J.hand[1] - 7, 4, 14, 'eq', 2) }));
// v459 (User): stehende Brustpresse am Kabel und mit Band von der Seite – Schrittstellung, Zug kommt von hinten
const STAND_PRESS = { hip: [104, 102], torso: -80, leg: ft(130), leg2: ft(76, -1), arm: hd(128, 60), foot: 0 };
side('Brustpresse Kabelzug stehend', ['Brustpresse Kabelzug stehend'], ['brust'], ['schulter_vorne', 'trizeps'], STAND_PRESS,
  J => ({ back: tower(18) + pulley([30, 60]), front: ln2([30, 60], J.hand) + grip(J.hand, 3.5) }));
side('Brustpresse Band', ['Brustpresse Band'], ['brust'], ['schulter_vorne', 'trizeps'], STAND_PRESS,
  J => ({ back: rect(8, 6, 14, GY - 6, 'wall') + rect(20, 56, 4, 8, 'eq', 1), front: band([24, 60], J.hand) + grip(J.hand, 3) }));
// v459 (User): Fliegende mit Band (Türanker) von vorn: Rücken zur Tür, Anker in Brusthöhe hinter dem Körper, Arme fast gestreckt in Schulterhöhe nach vorn zusammen
const BAND_FLY = (yaw) => fbArm3(sph(yaw, -4), sph(yaw + 16, 0));
fb('Fliegende Band (Türanker)', ['Fliegende Band (Türanker)'], ['brust'], ['schulter_vorne'], { view: 'front', at: [120, 190], s: .72, armR: BAND_FLY(-6), legR: [5, 0] },
  J => ({ back: rect(84, 22, 72, GY - 22, 'wall') + rect(84, 22, 72, 4, 'eq3') + rect(117, 80, 6, 6, 'eq', 1) + band([120, 83], J.handL) + band([120, 83], J.handR), front: grip(J.handR, 3) + grip(J.handL, 3) }));
// v459 (User): Barren mit Holmen (die Holme laufen in Blickrichtung, von der Seite also waagerecht); Ringe und gerade Stange eigene Szenen mit eigener Bewegung
const parBars = (x, y) => rect(x - 36, y - 1, 66, 5, 'eq2', 2) + rect(x - 34, y + 3, 5, GY - y - 3, 'eq2') + rect(x + 23, y + 3, 5, GY - y - 3, 'eq2') + rect(x - 42, GY - 4, 76, 4, 'eq');
const DIP = { hip: [118, 92], torso: -66, leg: [100, 165], arm: hd(130, 76), foot: 70 };
side('Dips', ['Dips (Brust)', 'Dips (Trizeps)'],
  ['brust'], ['trizeps', 'schulter_vorne'], DIP, J => ({ back: parBars(130, 76), front: '' }));
// v465 (User): assistiert – kniend auf dem Polster, das mit dem Körper hoch und runter fährt (Gegengewicht), wie bei den unterstützten Klimmzügen
side('Dips assistiert', ['Dips assistiert (Maschine)'], ['brust'], ['trizeps', 'schulter_vorne'],
  kfPose({ ...DIP, leg: [92, 182], foot: 180, T: [.4, 1, .3, .9], st: 1, kf: [[0, { hip: DIP.hip, torso: -66 }], [1, { hip: [117, 70], torso: -75 }]] }),
  J => ({ back: parBars(130, 76) + rect(J.knee[0] - 20, J.knee[1] + 4, 40, 7, 'pad', 3) + rect(J.knee[0] - 3, J.knee[1] + 11, 6, GY - J.knee[1] - 11, 'eq2') }));
// Dips-Maschine: sitzend, die Griffe seitlich werden nach unten gedrückt
side('Dips Maschine', ['Dips Maschine'], ['trizeps'], ['brust', 'schulter_vorne'],
  kfPose({ hip: [98, 140], torso: -90, leg: ft(132), foot: 0, arm: [90, 90], T: [.4, .9, .3, 1], st: 1,
    kf: [[0, { arm: hd(104, 104, -1) }], [1, { arm: hd(106, 76, -1) }]] }),
  J => ({ back: seat(78, 118, 148) + padR(86, 106, 8, 60, -2) + rect(130, 60, 6, 130, 'eq2') + ln2([133, 70], J.hand, 'lever') + `<circle cx="133" cy="70" r="4" class="eq"/>`, front: rect(J.hand[0] - 2, J.hand[1] - 6, 4, 12, 'eq', 2) }));
// Stütz halten: Halteübung oben, ohne Bewegung
side('Stütz halten', ['Stütz halten'], ['brust'], ['trizeps', 'schulter_vorne'], { ...DIP, hip: [117, 70], torso: -75 }, J => ({ back: parBars(130, 76), front: '' }));
// Ringe: hängen an Gurten, unten tiefer (Schultern auf Höhe der Ringe), Oberkörper aufrechter
const RING = [128, 86], ringP = (sh, torso) => [sh[0] - 52 * Math.cos(r2(torso)), sh[1] - 52 * Math.sin(r2(torso))];
const ringG = p => ln2([p[0], 0], [p[0], p[1] - 6], 'cab') + `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="6" class="kbh"/>`;
const RING_DOWN = { hip: ringP([122, 80], -70), torso: -70, leg: [105, 170], arm: hd(...RING), foot: 70 };
side('Ring-Dips', ['Ring-Dips'], ['brust'], ['trizeps', 'schulter_vorne'], RING_DOWN, J => ({ back: ringG(J.hand), front: '' }));
// gerade Stange: Stange quer vor dem Körper (von der Seite nur das Stangenende), unten kippt der Oberkörper über die Stange, die Beine gehen nach vorn
const SBAR = [136, 80];
const SBAR_DOWN = { hip: ringP([120, 58], -45), torso: -45, leg: [60, 120], arm: hd(...SBAR, 1), foot: 40 };
side('Dips an der geraden Stange', ['Dips an der geraden Stange (Straight Bar Dips)'], ['brust'], ['trizeps', 'schulter_vorne'], SBAR_DOWN, () => ({ back: dipBar(SBAR) }));
side('Liegestütze', ['Liegestütze', 'Liegestütze eng', 'Diamant-Liegestütze', 'Archer-Liegestütze', 'Pseudo-Planche-Liegestütze', 'Einarmige Liegestütze', 'Klatsch-Liegestütze'],
  ['brust'], ['trizeps', 'schulter_vorne', 'bauch'], { hip: [108, 158], torso: -10, leg: [168, 170], arm: hd(160, 186), foot: 95 }, () => ({}));
side('Liegestütze erhöht', ['Liegestütze erhöht'], ['brust'], ['trizeps', 'schulter_vorne'], { hip: [100, 150], torso: -25, leg: [160, 162], arm: hd(150, 152), foot: 95 }, () => ({ back: box(138, 152, 40) }));
side('Liegestütze auf Knien', ['Liegestütze auf Knien'], ['brust'], ['trizeps', 'schulter_vorne'], { hip: [112, 162], torso: -10, leg: [152, 192], arm: hd(162, 186), foot: 180 }, () => ({}));
side('Liegestütze Füße erhöht', ['Liegestütze Füße erhöht'], ['brust'], ['schulter_vorne', 'trizeps'], { hip: [104.6, 120], torso: 5.5, leg: [185.5, 185.5], foot: 100, arm: hd(156, 186) }, () => ({ back: box(2, 121, 40) }));
// Front und von oben
// v459 (User): Fliegende von der Seite mit der jeweiligen Bank (vorher alle gleich von oben); Arme fast gestreckt im Bogen, unten seitlich am Körper, oben über der Brust
fb('Fliegende (von oben)', [], ['brust'], ['schulter_vorne'], { view: 'front', at: [128, 162], s: .6, rot: -90, armR: [84, 14], legR: [2, 0], noGround: true },
  J => ({ back: rect(64, 90, 96, 22, 'pad', 4), front: fbDb(J.handR, 7) + fbDb(J.handL, 7) }));
const FLY_E0 = -15, FLY_E1 = 88;
const flyDb = (J, P) => rot(dbLong(J.hand, .7), J.hand[0], J.hand[1], P.torso - 180);
const flyScene = (n, ex, base, back, e0 = FLY_E0, eqF = flyDb) => { const P = { ...base, flyE: [e0, FLY_E1] }; P.arm = flyArm(P, e0); side(n, ex, ['brust'], ['schulter_vorne'], P, (J, Q) => ({ back: back(J, Q), front: eqF(J, Q) })); };
flyScene('Fliegende Flachbank', ['Fliegende Flachbank (Kurzhantel)'], { hip: [150, 137], ...SUP, leg: ft(190) }, () => seat(74, 162, 150));
flyScene('Fliegende Schrägbank', ['Fliegende Schrägbank (Kurzhantel)'], { hip: [140, 138], torso: 215, farOff: [-2, -3], leg: ft(188) },
  () => padR(109.6, 136.2, 70, 8, 35) + rect(104, 150, 5, 40, 'eq2') + seat(120, 160, 151));
flyScene('Fliegende Negativbank', ['Fliegende Negativbank (Kurzhantel)'], { hip: [150, 124], torso: 160, farOff: [-2, -3], leg: { to: [172, 160], bend: -1 } },
  () => padR(131, 148, 78, 8, -20) + rect(100, 158, 5, 32, 'eq2') + rect(150, 145, 5, 45, 'eq2') + `<circle cx="178" cy="152" r="6" class="pad"/>` + rect(176, 152, 4, 38, 'eq2'));
flyScene('Fliegende am Boden', ['Fliegende am Boden (Kurzhantel)'], { hip: [150, 177], ...SUP, leg: ft(182) }, () => '', 0);
// Kabel an der Schrägbank: Seilzug unten neben der Bank (Turm dahinter), Griffe statt Kurzhanteln
flyScene('Kabelzug Fliegende Schrägbank', ['Kabelzug Fliegende Schrägbank'], { hip: [140, 138], torso: 215, farOff: [-2, -3], leg: ft(188) },
  J => tower(J.sh[0] + 26, 7) + pulley([J.sh[0] + 29.5, 176]) + padR(109.6, 136.2, 70, 8, 35) + rect(104, 150, 5, 40, 'eq2') + seat(120, 160, 151), FLY_E0,
  J => ln2([J.sh[0] + 29.5, 176], J.hand) + grip(J.hand, 3.5));
// v459 (User): Butterfly – Ellbogen auf Schulterhöhe, Unterarme senkrecht; die Oberarme schwenken nach vorn zusammen (räumlich gerechnet, siehe fbArm3)
const PEC = yaw => fbArm3(sph(yaw, 0), [0, -1, 0]);
fb('Butterfly Maschine', ['Butterfly Maschine'], ['brust'], ['schulter_vorne'], { view: 'front', seated: true, at: [120, 211], s: .7, armR: PEC(-8), legR: [6, -6] },
  J => ({ back: rect(48, 20, 8, 170, 'eq2') + rect(184, 20, 8, 170, 'eq2') + rect(48, 20, 144, 7, 'eq2') + rect(104, 40, 32, 100, 'pad', 4) + rect(96, 136, 48, 9, 'pad', 3) + rect(117, 145, 6, 45, 'eq2'),
    front: padR((J.handR[0] + J.elR[0]) / 2, (J.handR[1] + J.elR[1]) / 2, 9, 34, 0) + padR((J.handL[0] + J.elL[0]) / 2, (J.handL[1] + J.elL[1]) / 2, 9, 34, 0) }));
// v465 (User): drei getrennte Bilder – von oben (Seilzüge oben, Hände treffen sich vor der Hüfte), Mitte (Seilzüge auf Schulterhöhe, Hände vor der Brust), Butterfly am Kabel (Ellbogen gebeugt wie an der Maschine)
fb('Fliegende Kabelzug', ['Fliegende Kabelzug von oben'], ['brust'], ['schulter_vorne'], { view: 'front', at: [120, 190], s: .72, armR: [22, -78], legR: [5, 0] },
  J => ({ back: tower(8) + tower(223) + pulley([20, 22]) + pulley([220, 22]), front: ln2([20, 22], J.handL) + ln2([220, 22], J.handR) + grip(J.handR) + grip(J.handL) }));
const CXM = y => fbArm3(sph(y, -6), sph(y + 14, -2));
fb('Fliegende Kabelzug Mitte', ['Fliegende Kabelzug'], ['brust'], ['schulter_vorne'], kfPose({ view: 'front', at: [120, 190], s: .72, legR: [5, 0], cy: 84, T: [.4, .9, .3, 1.1], st: 1,
  kf: [[0, { cy: 84 }], [1, { cy: -12 }]], post: Q => ({ ...Q, armR: CXM(Q.cy) }) }),
  J => ({ back: tower(8) + tower(223) + pulley([20, 84]) + pulley([220, 84]), front: ln2([20, 84], J.handL) + ln2([220, 84], J.handR) + grip(J.handR) + grip(J.handL) }));
fb('Butterfly Kabelzug', ['Butterfly Kabelzug'], ['brust'], ['schulter_vorne'], kfPose({ view: 'front', at: [120, 190], s: .72, legR: [5, 0], cy: 100, T: [.4, .9, .3, 1.1], st: 1,
  kf: [[0, { cy: 100 }], [1, { cy: -8 }]], post: Q => ({ ...Q, armR: PEC(Q.cy) }) }),
  J => ({ back: tower(8) + tower(223) + pulley([20, 70]) + pulley([220, 70]), front: ln2([20, 70], J.handL) + ln2([220, 70], J.handR) + grip(J.handR) + grip(J.handL) }));
// v459 (User): Crossover von unten – fast gestreckte Arme von unten seitlich in einem Bogen nach vorn oben bis vor die obere Brust
const CXU = u => { const yaw = -10 + 108 * u, pitch = -55 + 57 * u; return fbArm3(sph(yaw, pitch), sph(yaw + 12, pitch + 10)); };
fb('Fliegende Kabelzug von unten', ['Fliegende Kabelzug von unten'], ['brust'], ['schulter_vorne'], { view: 'front', at: [120, 190], s: .72, armR: CXU(0), legR: [5, 0] },
  J => ({ back: tower(8) + tower(223) + pulley([20, 176]), front: pulley([220, 176]) + ln2([20, 176], J.handL) + ln2([220, 176], J.handR) + grip(J.handR) + grip(J.handL) }));
// ---------- Schultern (vorn/hinten) ----------
side('Schulterdrücken Maschine', ['Schulterdrücken Maschine'], ['schulter_vorne'], ['trizeps', 'schulter_seite'], { hip: [96, 140], torso: -92, leg: [2, 88], foot: 0, arm: hd(106, 66, 1) },  // v465: Griffe starten tiefer
  J => ({ back: rect(56, 90, 8, 100, 'eq2') + rect(46, 186, 28, 4, 'eq') + padR(80, 106, 9, 66, -2) + seat(70, 118, 144) + ln2([62, 100], [J.hand[0] - 1, J.hand[1] + 3], 'lever') + `<circle cx="62" cy="100" r="4" class="eq"/>`, front: rect(J.hand[0] - 2, J.hand[1] - 7, 4, 14, 'eq', 2) }));
// ===== scB.js =====
// ---------- Rücken (Latissimus) ----------
const BK = ['lat'], BKs = ['bizeps', 'schulter_hinten', 'trapez'];
/* v460 (User 2026-12-03): Klimmzüge von hinten – Hände bleiben fest an der Stange (Höhe PU_BY), oben Kinn über der Stange, unten Arme fast gestreckt
   (etwa doppelter Weg wie vorher); jede Griffvariante mit eigener Griffbreite und Ellbogenrichtung (breit nach außen, Untergriff/eng nach vorn) */
const PU_BY = 22, PU_S = .66, puX = (gx, cx = 120, s = PU_S) => cx + (gx - 50) * s, puXL = (gx, cx = 120, s = PU_S) => cx - (gx - 50) * s;
const puFrame = rect(26, 0, 6, 190, 'eq2') + rect(208, 0, 6, 190, 'eq2') + rect(26, PU_BY - 3, 188, 5, 'eq2');
const puBase = (gx, o = {}) => ({ view: 'back', armsBehind: true, s: PU_S, legR: [2, 0], HR: [puX(gx), PU_BY], HL: [puXL(gx), PU_BY], pole: POLE_OUT, pu: { by: PU_BY, top: 28, cx: 120 }, ...o });
const puScene = (n, ex, P0, eq = () => ({}), frame = puFrame) => { const P = (P0.puAt || puAt)(P0, 0); fb(n, ex, BK, BKs, P, (J, Q) => { const e = eq(J, Q); return { back: frame + (e.back || ''), front: e.front || '' }; }); };
puScene('Klimmzüge', ['Klimmzüge'], puBase(100));
puScene('Klimmzüge breit', ['Klimmzüge breit'], puBase(122));
puScene('Klimmzüge eng', ['Klimmzüge enger Griff'], puBase(60, { pole: POLE_FWD, pu: { by: PU_BY, top: 32, cx: 120 } }));
puScene('Klimmzüge Untergriff', ['Klimmzüge Untergriff (Chin-ups)'], puBase(72, { pole: POLE_FWD, pu: { by: PU_BY, top: 34, cx: 120 } }));
// Neutralgriff: parallele Griffe quer zur Stange (von hinten nur die Stirnseite)
puScene('Klimmzüge Neutralgriff', ['Klimmzüge Neutralgriff'], puBase(74, { pole: [.6, .8, -.6], pu: { by: PU_BY, top: 32, cx: 120 } }),
  () => ({ front: rect(puX(74) - 3.5, PU_BY - 6, 7, 11, 'eq', 2) + rect(puXL(74) - 3.5, PU_BY - 6, 7, 11, 'eq', 2) }));
// Zusatzgewicht: Gürtel mit Kette, Scheibe hängt zwischen den Beinen
puScene('Klimmzüge mit Zusatzgewicht', ['Klimmzüge mit Zusatzgewicht'], puBase(100),
  J => ({ front: rect(J.hip[0] - 15, J.hip[1] - 14, 30, 4, 'eq', 2) + ln2([J.hip[0], J.hip[1] - 10], [J.hip[0], J.hip[1] + 22], 'cab') + pl([J.hip[0], J.hip[1] + 32], 10) }));
// Band: über die Stange gelegt, Schlaufe unter den gebeugten Knien (Unterschenkel zeigen nach hinten zur Kamera)
puScene('Klimmzüge mit Band', ['Klimmzüge mit Band (unterstützt)'], puBase(100, { legR: [2, 0, 1, .3] }),
  J => ({ back: band([114, PU_BY], [J.kneeL[0], J.kneeL[1] + 4]) + band([126, PU_BY], [J.kneeR[0], J.kneeR[1] + 4]), front: band([J.kneeL[0] - 2, J.kneeL[1] + 5], [J.kneeR[0] + 2, J.kneeR[1] + 5]) }));
// Maschine: kniend auf einem Polster, das mitfährt (Gegengewicht)
puScene('Klimmzüge assistiert', ['Klimmzüge assistiert (Maschine)'], puBase(76, { legR: [2, 0, 1, .2], pole: [.6, .8, -.6], pu: { by: PU_BY, top: 32, cx: 120 } }),
  J => ({ back: rect(116, J.kneeR[1] + 5, 8, GY - J.kneeR[1] - 5, 'eq2'), front: rect(J.kneeL[0] - 9, J.kneeR[1] + 1, J.kneeR[0] - J.kneeL[0] + 18, 6, 'pad', 3)
    + rect(puX(76) - 3.5, PU_BY - 6, 7, 11, 'eq', 2) + rect(puXL(76) - 3.5, PU_BY - 6, 7, 11, 'eq', 2) }));
// Archer: weiter Griff, oben ist der Körper bei der rechten Hand, der linke Arm liegt gestreckt an der Stange
puScene('Archer-Klimmzüge', ['Archer-Klimmzüge'], puBase(124, { pu: { by: PU_BY, top: 30, cx: 120, cxTop: 142 } }));
// einarmig: rechte Hand über dem Kopf, linker Arm hängt locker
puScene('Einarmige Klimmzüge', ['Einarmige Klimmzüge'], puBase(58, { HL: null, armL: [8, 10], pole: POLE_FWD, pu: { by: PU_BY, top: 30, cx: 120 } }));
// Negative: oben auf der Box (Füße stehen auf ihr), dann langsam ablassen; die Knie beugen sich, damit die Füße über der Box bleiben
const NEG_BOX = puAt(puBase(100), 0).at[1] - 213.5 * PU_S + 210 * PU_S + 1;
const negAt = (P, u) => { const Q = puAt(P, u), foot = Q.at[1] - 213.5 * PU_S + 210 * PU_S, ss = Math.max(.15, Math.min(1, 1 - (foot - NEG_BOX + 1) / (50 * PU_S))); return { ...Q, legR: [2, 0, 1, ss] }; };
puScene('Negative Klimmzüge', ['Negative Klimmzüge'], puBase(100, { puAt: negAt, st: 0, T: [.6, 2.8, .3, .9] }),
  () => ({ back: rect(96, NEG_BOX, 48, GY - NEG_BOX, 'eq2', 2) + rect(96, NEG_BOX, 48, 4, 'pad', 2) }));
// Schulterblatt-Klimmzüge: Arme bleiben gestreckt, nur die Schultern ziehen nach unten (Körper hebt sich ein Stück)
const scapAt = (P, u) => puAt({ ...P, shrug: 7 * u }, 0);
puScene('Schulterblatt-Klimmzüge', ['Schulterblatt-Klimmzüge (Scapula Pulls)'], puBase(100, { puAt: scapAt, pu: { by: PU_BY, top: fbReachY(100, .99), cx: 120 }, T: [.4, .6, .5, .7] }));
// Muscle-up: kleiner, Stange tiefer; Ablauf hängen → Brust an die Stange → über die Stange → Stütz mit gestreckten Armen
const MU_S = .48, MU_BY = 68;
const muPole = u => u > .5 ? POLE_OUT : u < .3 ? [.5, -.5, 1] : POLE_OUT.map((x, i) => lerpN([.5, -.5, 1][i], x, (u - .3) / .2));
puScene('Muscle-ups', ['Muscle-ups'], { view: 'back', armsBehind: true, s: MU_S, legR: [2, 0], HR: [puX(92, 120, MU_S), MU_BY], HL: [puXL(92, 120, MU_S), MU_BY], pole: muPole, hz: 0,
  pu: { by: MU_BY, cx: 120, path: [[0, FB_PIV.sh[1] + 82], [.22, 66], [.5, 38], [1, fbReachY(92, .97)]] }, T: [.4, 1.5, .4, 1.3] },
  undefined, rect(26, 0, 6, 190, 'eq2') + rect(208, 0, 6, 190, 'eq2') + rect(26, MU_BY - 3, 188, 5, 'eq2'));
/* Latzug (sitzend von hinten, Körper fest): Stange bzw. Griffe von oben (Arme fast gestreckt) bis zur oberen Brust */
const LP_SEAT = { view: 'back', armsBehind: true, seated: true, at: [120, 211], s: .66, legR: [6, -6] };
const lpScene = (n, ex, P0, eq, base = LP_SEAT) => { const P = lpAt({ ...base, ...P0 }, 0); fb(n, ex, BK, BKs, P, eq); };
const lpBack = rect(116, 0, 8, 190, 'eq2') + rect(92, 140, 56, 9, 'pad', 3) + rect(98, 118, 44, 8, 'pad', 4);
const lpBar = (J, over = 18) => ln2([120, 0], [120, J.handR[1]]) + rect(J.handL[0] - over, J.handR[1] - 2, J.handR[0] - J.handL[0] + 2 * over, 4, 'eq', 2);
lpScene('Latziehen', ['Latziehen breit'], { lp: { gx: 120, gxL: 120, pull: 50 } }, J => ({ back: lpBack + lpBar(J) }));
lpScene('Latziehen mittelbreit', ['Latziehen mittelbreit'], { lp: { gx: 102, gxL: 102, pull: 50 } }, J => ({ back: lpBack + lpBar(J) }));
lpScene('Latziehen Untergriff', ['Latziehen Untergriff'], { lp: { gx: 74, gxL: 74, pull: 56, pole: POLE_FWD } }, J => ({ back: lpBack + lpBar(J, 22) }));
// V-Griff: beide Hände eng an einem Dreiecksgriff
const vGrip = J => { const top = [120, J.handR[1] - 12]; return ln2([120, 0], top) + ln2(top, J.handR, 'barS') + ln2(top, J.handL, 'barS') + ln2(J.handL, J.handR, 'barS'); };
lpScene('Latziehen eng (V-Griff)', ['Latziehen eng (V-Griff)'], { lp: { gx: 57, gxL: 57, pull: 62, pole: POLE_FWD } }, J => ({ back: lpBack + vGrip(J) }));
// Neutralgriff: breiter Griff mit parallelen Handgriffen
lpScene('Latziehen Neutralgriff', ['Latziehen Neutralgriff'], { lp: { gx: 84, gxL: 84, pull: 54, pole: [.6, .8, -.6] } },
  J => ({ back: lpBack + lpBar(J, 10) + rect(J.handR[0] - 3, J.handR[1] - 6, 6, 12, 'eq', 2) + rect(J.handL[0] - 3, J.handL[1] - 6, 6, 12, 'eq', 2) }));
// einarmig: ein Griff, der andere Arm liegt auf dem Oberschenkel
lpScene('Latziehen einarmig', ['Latziehen einarmig'], { lp: { gx: 66, pull: 54, pole: POLE_FWD }, armL: [6, 12] }, J => ({ back: lpBack + ln2([120, 0], J.handR) + grip(J.handR, 3.5) }));
// Maschine: zwei Hebel kommen von oben hinten, jede Hand hat ihren Griff
const lever2 = (J, one) => ln2([150, 4], J.handR, 'lever') + (one ? '' : ln2([90, 4], J.handL, 'lever')) + `<circle cx="150" cy="4" r="5" class="eq"/>` + (one ? '' : `<circle cx="90" cy="4" r="5" class="eq"/>`);
lpScene('Latziehen Maschine', ['Latziehen Maschine'], { lp: { gx: 106, gxL: 106, pull: 52 } }, J => ({ back: lpBack + rect(84, 0, 72, 6, 'eq2') + lever2(J) + grip(J.handR, 4) + grip(J.handL, 4) }));
lpScene('Latziehen Maschine einarmig', ['Latziehen Maschine einarmig'], { lp: { gx: 100, pull: 52 }, armL: [6, 12] }, J => ({ back: lpBack + rect(84, 0, 72, 6, 'eq2') + lever2(J, true) + grip(J.handR, 4) }));
// kniend: am Kabelturm bzw. mit Band an der Tür (Anker oben)
const LP_KNEEL = { view: 'back', armsBehind: true, at: kneelAt(120, .66), s: .66, legR: KNEEL_LEG };
lpScene('Latziehen kniend', ['Latziehen kniend (Kabelzug)'], { lp: { gx: 98, gxL: 98, pull: 52 } }, J => ({ back: rect(116, 0, 8, GY, 'eq2') + lpBar(J) }), LP_KNEEL);
lpScene('Latziehen Band', ['Latziehen Band (Türanker)'], { lp: { gx: 92, gxL: 92, pull: 54 } },
  J => ({ back: rect(84, 0, 72, GY, 'wall') + rect(117, 2, 6, 6, 'eq', 1) + band([120, 6], J.handR) + band([120, 6], J.handL) + grip(J.handR, 3) + grip(J.handL, 3) }), LP_KNEEL);
fb('Toter Hang', ['Toter Hang (Dead Hang)'], ['unterarme'], ['lat', 'schulter_hinten'], { view: 'back', at: [120, 182], s: .62, armR: [168, 0], legR: [1, 0] },
  J => ({ back: rect(28, 0, 6, 190, 'eq2') + rect(206, 0, 6, 190, 'eq2') + rect(28, J.handR[1] - 3, 184, 5, 'eq2') }));
/* v460 (User): Rudern von der Seite – je Variante eigener Oberkörperwinkel, eigenes Zugziel und eigene Ellbogenhaltung (k < 1 = Ellbogen abgespreizt, Oberarm wirkt kürzer) */
const rowScene = (n, ex, base, row, eq, p = BK, s = BKs) => side(n, ex, p, s, rowPose(base, row), eq);
const LH_LEGS = { ankle: [122, 182], leg: [66, 96] };
rowScene('Rudern Langhantel vorgebeugt', ['Rudern Langhantel vorgebeugt'], { ...LH_LEGS, torso: -25 }, { to: torsoRel(16, 18), from: hangFrom }, J => bb3(J.hand, 13));
// eng im Untergriff: aufrechter, Zug zum Bauchnabel, Ellbogen am Körper
rowScene('Rudern Langhantel eng (Untergriff)', ['Rudern Langhantel Untergriff'], { ...LH_LEGS, leg: [70, 96], torso: -36 }, { to: torsoRel(32, 16), from: hangFrom }, J => bb3(J.hand, 13));
// breit im Obergriff: Ellbogen weit abgespreizt und hoch, Zug zur Brust
rowScene('Rudern Langhantel breit (Obergriff)', ['Rudern Langhantel breit'], { ...LH_LEGS, torso: -18 }, { to: torsoRel(5, 19), from: hangFrom, k: .62 }, J => bb3(J.hand, 13), ['trapez'], ['schulter_hinten', 'lat']);
// Pendlay: Oberkörper waagerecht, jede Wiederholung startet mit der Stange auf dem Boden
rowScene('Rudern Langhantel Pendlay', ['Rudern Langhantel Pendlay'], { ankle: [124, 182], leg: [52, 100], torso: -4 },
  { to: torsoRel(14, 18), from: (Q, sh) => [sh[0] + 3, GY - 13] }, J => bb3(J.hand, 13));
// Multipresse: Stange in der senkrechten Führung
rowScene('Rudern Multipresse', ['Rudern Multipresse'], { ...LH_LEGS, torso: -28 }, { to: torsoRel(18, 18), from: 'vert' }, J => ({ back: rails(J.hand[0]), front: pl(J.hand, 14) }));
side('Rudern Kurzhantel vorgebeugt', ['Rudern Kurzhantel beidarmig vorgebeugt'], BK, BKs,
  { ankle: [122, 182], leg: [66, 96], torso: -25, arm: hd(140, 108, 1) }, J => ({ farFront: dbLong([J.hand2[0] - 3, J.hand2[1] - 2]), front: dbLong(J.hand) }));
const ROW1 = { hip: [78, 110], torso: -8, leg: { to: [32, 133], bend: -1 }, foot: 180, leg2: ft(74), foot2: 0, arm: hd(124, 139, -1), arm2: hd(118, 162, 1) };
side('Rudern Kurzhantel einarmig', ['Rudern Kurzhantel einarmig'], BK, BKs, ROW1, J => ({ farFront: benchFlat(22, 136, 140) + dbLong(J.hand2) }));
// Kettlebell statt Kurzhantel
side('Rudern Kettlebell einarmig', ['Rudern Kettlebell einarmig'], BK, BKs, ROW1, J => ({ farFront: benchFlat(22, 136, 140) + kb([J.hand2[0], J.hand2[1] + 1]) }));
// brustgestützt auf der Schrägbank: Kurzhanteln im Obergriff (von der Seite die Stirnseite)
side('Rudern brustgestützt', ['Rudern Kurzhantel brustgestützt (Schrägbank)'], BK, BKs,
  { hip: [110, 122], torso: -40, leg: ft(56, -1), arm: hd(140, 130, 1) },
  J => ({ back: padR(139, 116, 70, 8, -40) + rect(118, 128, 5, 62, 'eq2') + seat(92, 124, 134), front: dbEnd(J.hand, 7.5) }));
// Seal Row: bäuchlings auf einer hohen Bank, Langhantel darunter
rowScene('Rudern Seal Row', ['Rudern Seal Row (Bank)'], { hip: [84, 98], torso: -1, leg: [181, 181], foot: 90, farOff: [-2, -3] }, { to: torsoRel(16, 13), from: hangFrom },
  J => ({ back: rect(36, 104, 114, 7, 'pad', 3) + rect(44, 111, 5, GY - 111, 'eq2') + rect(136, 111, 5, GY - 111, 'eq2') + rect(38, GY - 4, 18, 4, 'eq') + rect(130, GY - 4, 18, 4, 'eq'), front: pl(J.hand) }));
// T-Bar: Stange am Boden verankert; eng mit V-Griff, breit mit weitem Griff und abgespreizten Ellbogen
const tbar = (J, h = 'grip') => ({ back: ln2([24, 186], [J.hand[0] + 14, J.hand[1] + 6], 'lever'), front: pl([J.hand[0] + 16, J.hand[1] + 7], 16) + (h === 'v' ? `<path d="M${f1(J.hand[0] - 4)},${f1(J.hand[1] + 6)} L${f1(J.hand[0])},${f1(J.hand[1] - 3)} L${f1(J.hand[0] + 4)},${f1(J.hand[1] + 6)}" class="kbh"/>` : h === 'wide' ? rect(J.hand[0] - 2, J.hand[1] - 2, 18, 4, 'eq', 2) + grip(J.hand, 3.5) : grip(J.hand, 3.5)) });
rowScene('Rudern T-Bar', ['Rudern T-Bar'], { ...LH_LEGS, torso: -28 }, { to: torsoRel(18, 18), from: hangFrom }, J => tbar(J));
rowScene('Rudern T-Bar eng', ['Rudern T-Bar eng'], { ...LH_LEGS, leg: [70, 96], torso: -34 }, { to: torsoRel(30, 16), from: hangFrom }, J => tbar(J, 'v'));
rowScene('Rudern T-Bar breit', ['Rudern T-Bar breit'], { ...LH_LEGS, torso: -20 }, { to: torsoRel(6, 19), from: hangFrom, k: .62 }, J => tbar(J, 'wide'), ['trapez'], ['schulter_hinten', 'lat']);
// T-Bar brustgestützt: bäuchlings auf dem Schrägpolster, Hebel mit Scheibe unter dem Polster
rowScene('Rudern T-Bar brustgestützt', ['Rudern T-Bar brustgestützt'], { hip: [110, 122], torso: -40, leg: ft(56, -1) }, { to: torsoRel(18, 14), from: hangFrom },
  J => ({ back: padR(139, 116, 70, 8, -40) + rect(118, 128, 5, 62, 'eq2') + rect(40, 176, 26, 6, 'eq') + ln2([48, 178], [J.hand[0] + 12, J.hand[1] + 4], 'lever'), front: pl([J.hand[0] + 14, J.hand[1] + 5], 15) + grip(J.hand, 3.5) }));
// Meadows Row: einarmig in Schrittstellung, die andere Hand stützt sich auf dem vorderen Knie ab, Ellbogen hoch; gegriffen wird das Stangenende
const MEAD = { hip: [96, 112], torso: -16, leg: ft(132), leg2: ft(62, -1), foot: 0 };
const meadK = pose3({ ...MEAD, arm: [90, 90] }).knee;
rowScene('Meadows Row', ['Meadows Row'], { ...MEAD, arm2: hd(meadK[0] + 2, meadK[1] - 5, 1) }, { to: torsoRel(26, 20), from: hangFrom, k: .75 },
  J => ({ back: ln2([J.hand[0] - 46, 188], [J.hand[0], J.hand[1]], 'lever') + rect(J.hand[0] - 56, 184, 16, 6, 'eq'), front: pl([J.hand[0] - 9, J.hand[1] + 14], 14) + grip(J.hand, 3.5) }));
/* Kabel sitzend: Start mit leicht vorgeneigtem Oberkörper und gestreckten Armen */
const CAB_SIT = { hip: [80, 150], torso: -92, leg: { to: [146, 164], bend: -1 }, foot: -80 };
const cabBack = rect(50, 158, 64, 8, 'pad', 3) + rect(78, 166, 6, 24, 'eq2') + rect(152, 140, 6, 40, 'eq') + tower(196) + pulley([194, 152]);
const cabRow = (to, o = {}) => ({ to, from: fwdFrom(16), torso1: -78, ...o });
rowScene('Rudern Kabelzug sitzend', ['Rudern Kabelzug sitzend'], CAB_SIT, cabRow(torsoRel(22, 16)), J => ({ back: cabBack, front: ln2([194, 152], J.hand) + rect(J.hand[0] - 1.5, J.hand[1] - 6, 3, 12, 'eq', 1.5) }));
rowScene('Rudern Kabelzug eng', ['Rudern Kabelzug eng (V-Griff)'], CAB_SIT, cabRow(torsoRel(30, 15)),
  J => ({ back: cabBack, front: ln2([194, 152], [J.hand[0] + 9, J.hand[1]]) + `<path d="M${f1(J.hand[0] + 9)},${f1(J.hand[1])} L${f1(J.hand[0])},${f1(J.hand[1] - 4)} L${f1(J.hand[0])},${f1(J.hand[1] + 4)} Z" class="kbh"/>` }));
rowScene('Rudern Kabelzug Untergriff', ['Rudern Kabelzug Untergriff'], CAB_SIT, cabRow(torsoRel(33, 16)), J => ({ back: cabBack, front: ln2([194, 152], J.hand) + `<circle cx="${f1(J.hand[0])}" cy="${f1(J.hand[1])}" r="3.4" class="eq"/>` }));
// Seil: Hände gehen am Ende seitlich am Körper vorbei, Ellbogen etwas weiter außen
rowScene('Rudern Kabelzug Seil', ['Rudern Kabelzug Seil'], CAB_SIT, cabRow(torsoRel(18, 14), { k: .85 }),
  J => ({ back: cabBack, front: ln2([194, 152], [J.hand[0] + 10, J.hand[1]]) + `<path d="M${f1(J.hand[0] + 10)},${f1(J.hand[1])} Q${f1(J.hand[0] + 4)},${f1(J.hand[1] - 3)} ${f1(J.hand[0])},${f1(J.hand[1] - 1)} M${f1(J.hand[0] + 10)},${f1(J.hand[1])} Q${f1(J.hand[0] + 4)},${f1(J.hand[1] + 4)} ${f1(J.hand[0] - 1)},${f1(J.hand[1] + 5)}" class="rope"/>` }));
// einarmig: der andere Arm liegt auf dem Oberschenkel
const cabK = pose3({ ...CAB_SIT, arm: [90, 90] }).knee;
rowScene('Rudern Kabelzug einarmig', ['Rudern Kabelzug einarmig'], { ...CAB_SIT, arm2: hd(cabK[0] - 10, cabK[1] - 6, 1) }, cabRow(torsoRel(24, 16)), J => ({ back: cabBack, front: ln2([194, 152], J.hand) + grip(J.hand, 3.5) }));
// stehend: Seilzug auf Brusthöhe, Knie leicht gebeugt, Zug waagerecht zum Bauch
rowScene('Rudern Kabelzug stehend', ['Rudern Kabelzug stehend'], { hip: [92, 104], torso: -82, leg: ft(104), leg2: ft(88, -1), foot: 0 }, { to: torsoRel(30, 16), from: fwdFrom(24), torso1: -74 },
  J => ({ back: tower(206) + pulley([204, 80]), front: ln2([204, 80], J.hand) + rect(J.hand[0] - 2, J.hand[1] - 7, 4, 14, 'eq', 2) }));
/* Rudermaschine: immer mit Brustpolster, der Oberkörper bleibt am Polster; Griff an einem Hebel (Drehpunkt oben, Länge bleibt gleich) */
const MACH = { hip: [80, 140], torso: -86, leg: ft(132) };
const machScene = (n, ex, row, hnd = 'h', o = {}, p = BK, s = BKs) => {
  const base = { ...MACH, ...o }, P = rowPose(base, row), a = pose3(P).hand, b = pose3(rowSolve(P, 1)).hand;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];  // Zugrichtung
  // Griffarm: kommt in Zugrichtung aus der Maschine vorn (Säule bei x = 196)
  const arm = h => { let t = (192 - h[0]) / d[0]; if (d[1] < 0) t = Math.min(t, (12 - h[1]) / d[1]); const e = [h[0] + d[0] * t, h[1] + d[1] * t];
    return ln2(h, e, 'lever') + (e[0] < 190 ? rect(e[0] - 3, e[1] - 3, 197 - e[0], 6, 'eq2') : ''); };  // oben: Querträger zur Säule
  const handle = h => hnd === 'v' ? rect(h[0] - 2, h[1] - 7, 4, 14, 'eq', 2) : `<circle cx="${f1(h[0])}" cy="${f1(h[1])}" r="3.4" class="eq"/>`;
  side(n, ex, p, s, P, J => ({ back: seat(56, 104, 144) + tower(194) + (o.arm2 ? arm(J.hand2) : ''),
    mid: padR(J.sh[0] + 15, J.sh[1] + 20, 8, 36, -4), front: arm(J.hand) + handle(J.hand) + (o.arm2 ? handle(J.hand2) : '') }));
};
machScene('Rudern Maschine', ['Rudern Maschine', 'Rudern Maschine brustgestützt'], { to: torsoRel(24, 8), from: fwdFrom(20) });
machScene('Rudern Maschine eng', ['Rudern Maschine eng'], { to: torsoRel(34, 4), from: fwdFrom(28) }, 'v');
machScene('Rudern Maschine Neutralgriff', ['Rudern Maschine Neutralgriff'], { to: torsoRel(30, 6), from: fwdFrom(24) }, 'v');
machScene('Rudern Maschine Untergriff', ['Rudern Maschine Untergriff'], { to: torsoRel(36, 8), from: fwdFrom(30) });
machScene('Rudern Maschine breit', ['Rudern Maschine breit'], { to: torsoRel(8, 22), from: fwdFrom(4), k: .5 }, 'h', {}, ['trapez'], ['schulter_hinten', 'lat']);  // v465: Zug endet vor der Brust (vorher zu weit hinten)
machScene('Low Row Maschine', ['Low Row Maschine'], { to: torsoRel(40, 10), from: fwdFrom(44) }, 'v');
machScene('High Row Maschine', ['High Row Maschine'], { to: torsoRel(14, 12), from: fwdFrom(-34), k: .8 }, 'v');
// einarmig: der ferne Arm hält seinen Griff vorn gestreckt
{ const sh = pose3({ ...MACH, arm: [90, 90] }).sh, f = fwdFrom(20)(MACH, sh); machScene('Rudern Maschine einarmig', ['Rudern Maschine einarmig'], { to: torsoRel(24, 8), from: fwdFrom(20) }, 'h', { arm2: hd(f[0] - 4, f[1], 1) }); }
side('Überzüge', ['Überzüge / Pullover (Kurzhantel)'], BK, ['brust', 'trizeps'], { hip: [150, 133], ...SUP, leg: ft(184), arm: [206, 206] },  // v465 (User): größerer Weg, tiefer hinter den Kopf
  J => ({ back: benchFlat(48, 166, 146), front: dbSide(J.hand, 90) }));
// v460 (User): Überzüge an der Maschine – sitzend, Oberarme auf Polstern, Drehpunkt auf Schulterhöhe; Arme schwingen von über dem Kopf nach vorn unten
side('Überzüge Maschine', ['Überzüge Maschine (Pullover)'], BK, ['brust', 'trizeps'], { hip: [96, 140], torso: -94, leg: [2, 88], foot: 0, arm: [82, 10] },
  J => ({ back: rect(56, 90, 8, 100, 'eq2') + padR(82, 104, 9, 70, -4) + seat(70, 118, 144) + `<circle cx="${f1(J.sh[0])}" cy="${f1(J.sh[1])}" r="9" class="eq2"/>` + ln2(J.sh, J.el, 'lever'),
    front: padR(J.el[0], J.el[1], 8, 16, deg(sub(J.el, J.sh)) - 90) + rect(J.hand[0] - 2, J.hand[1] - 2, 4, 4, 'eq', 2) }));
side('Überzüge am Kabel (Straight-Arm Pulldown)', ['Überzüge Kabelzug (Straight-Arm Pulldown)', 'Überzüge Band (Türanker)'], BK, ['trizeps', 'schulter_hinten'],
  { ankle: [96, 182], leg: [74, 100], torso: -50, arm: [34, 34] }, J => ({ back: tower(206) + pulley([204, 22]), front: ln2([204, 22], J.hand) + grip(J.hand, 3.6) }));
side('Rudern umgekehrt', ['Rudern umgekehrt (Tisch oder Stange)', 'Rudern umgekehrt Untergriff (Tisch oder Stange)'], BK, BKs,
  { hip: [146, 152], torso: 212, farOff: [-2, -3], leg: [16, 16], foot: -70, arm: hd(118, 80, 1) },
  () => ({ back: rect(98, 76, 6, 114, 'eq2') + rect(98, 76, 24, 5, 'eq2') + rect(88, 186, 26, 4, 'eq') + `<circle cx="118" cy="80" r="4.5" class="eq"/>` }));
// v460 (User): Ring-Rudern – Ringe an Gurten statt Stange, Körper steiler, Neutralgriff
side('Ring-Rudern', ['Ring-Rudern'], BK, BKs, { hip: [150, 150], torso: 220, farOff: [-2, -3], leg: [28, 28], foot: -60, arm: hd(114, 92, 1) },
  J => ({ back: ln2([114, 0], [114, 86], 'cab') + `<circle cx="114" cy="92" r="6" class="kbh"/>` }));
side('Rudern mit Band sitzend', ['Rudern Band sitzend'], BK, BKs, { hip: [80, 176], torso: -88, leg: [2, 2], foot: -80, arm: hd(104, 144, 1) },
  J => ({ front: band(J.hand, [J.ankle[0] + 6, J.ankle[1] - 6]) }));
// v460: breit mit Band – Ellbogen hoch und abgespreizt, Zug zur Brust
rowScene('Rudern Band breit', ['Rudern Band breit'], { hip: [80, 176], torso: -88, leg: [2, 2], foot: -80 }, { to: torsoRel(8, 14), from: fwdFrom(24), k: .62, torso1: -80 },
  J => ({ front: band(J.hand, [J.ankle[0] + 6, J.ankle[1] - 6]) + grip(J.hand, 3) }), ['trapez'], ['schulter_hinten', 'lat']);
// ---------- Trapez (Rudern breit) ----------
// v465 (User: Ellbogen falsch herum): Ellbogen gehen hoch zur Seite (Oberarm zeigt zur Kamera, im Bild kurz), die Hände kommen zur oberen Brust
const WIDE_KF = [[0, { arm: [178, -18, .45, .9] }], [.5, { arm: [268, -8, .2, .95] }], [1, { arm: [361, 361, 1, 1] }]];
side('Rudern breit (oberer Rücken)', ['Rudern Kabelzug breit'], ['trapez'], ['schulter_hinten', 'lat'],
  kfPose({ hip: [80, 150], torso: -92, leg: { to: [146, 164], bend: -1 }, foot: -80, arm: [178, -18, .45, .9], T: [.4, .9, .3, 1.1], st: 1, kf: WIDE_KF }),  // v458: Hand zur Brust, Ellbogen hoch nach hinten (vorher arm [178, 4])
  J => ({ back: rect(50, 158, 64, 8, 'pad', 3) + rect(78, 166, 6, 24, 'eq2') + rect(152, 140, 6, 40, 'eq') + tower(196) + pulley([194, 100]), front: ln2([194, 100], J.hand) + rect(J.hand[0] - 2, J.hand[1] - 7, 4, 14, 'eq', 2) }));
// ---------- Hintere Schulter ----------
// v465 (User: zieht zu weit nach hinten, Arme verdrehen sich): am Ende stehen die Ellbogen seitlich hoch (zur Kamera, verkürzt), die Hände neben dem Kopf
const FACE_KF = [[0, { arm: [180, -72, .42, .85] }], [.5, { arm: [262, -40, .14, .8] }], [1, { arm: [363, 363, 1, 1] }]];
side('Face Pulls', ['Face Pulls'], ['schulter_hinten'], ['trapez', 'bizeps'], kfPose({ ankle: [100, 182], leg: [86, 94], torso: -88, arm: [180, -72, .42, .85], T: [.4, .9, .3, 1.1], st: 1, kf: FACE_KF }),
  J => ({ back: tower(204) + pulley([202, 52]), front: ln2([202, 52], J.hand) + `<path d="M${f1(J.hand[0])},${f1(J.hand[1])} l-2,8 M${f1(J.hand[0])},${f1(J.hand[1])} l3,7" class="rope"/>` + grip(J.hand, 3) }));
// v465 (User: Arme springen): Arme räumlich gerechnet (fbArm3), schwenken waagerecht von vorn zur Seite
const RFLY = (y, p = -2, b = 6) => fbArm3(sph(y, p), sph(y + b, p));
fb('Reverse Butterfly Maschine', ['Reverse Butterfly Maschine'], ['schulter_hinten'], ['trapez'], kfPose({ view: 'back', seated: true, at: [120, 211], s: .7, legR: [6, -6], ry: 0, T: [.4, .9, .3, 1.1], st: 1,
  kf: [[0, { ry: 0 }], [1, { ry: 84 }]], post: Q => ({ ...Q, armR: RFLY(Q.ry) }) }),
  J => ({ back: rect(116, 14, 8, 176, 'eq2') + rect(100, 186, 40, 4, 'eq') + `<circle cx="120" cy="${f1(J.shR[1] - 6)}" r="6" class="eq"/>` + ln2([120, J.shR[1] - 6], J.handR, 'lever') + ln2([120, J.shL[1] - 6], J.handL, 'lever') + rect(92, 140, 56, 9, 'pad', 3),
    front: rect(J.handR[0] - 3, J.handR[1] - 10, 6, 20, 'eq', 3) + rect(J.handL[0] - 3, J.handL[1] - 10, 6, 20, 'eq', 3) }));
// ---------- Vordere Schulter (Seite) ----------
const LM_A = [240, 188];
// v465 (User): tiefer in den Knien, längere Stange (Drehpunkt weiter weg, das Stangenende mit der Scheibe ragt über die Hand hinaus)
side('Landmine Press', ['Landmine Press'], ['schulter_vorne'], ['brust', 'trizeps'], { ankle: [92, 182], leg: [56, 112], leg2: [44, 118], torso: -78, arm: hd(140, 80, 1) },
  J => { const a = LM_A, d = [a[0] - J.hand[0], a[1] - J.hand[1]], L = Math.hypot(...d), u = [d[0] / L, d[1] / L], e = [J.hand[0] - u[0] * 14, J.hand[1] - u[1] * 14];
    return { back: ln2(e, a, 'lever') + rect(a[0] - 8, 184, 16, 6, 'eq'), front: pl([J.hand[0] - u[0] * 7, J.hand[1] - u[1] * 7], 12) + grip(J.hand, 3.5) }; });
// v465 (User): Oberkörper gerader – etwas steiler, die Arme verlängern die Linie des Oberkörpers (Schulter nicht abgeknickt)
side('Pike-Liegestütze', ['Pike-Liegestütze'], ['schulter_vorne'], ['trizeps', 'trapez'], { hip: [110, 94], torso: 64, leg: { to: [64, 182], bend: 1 }, foot: 20, arm: hd(158, 186, -1) }, () => ({}));
// ===== scC.js =====
const backBar = (J, P, r = 19) => { const d = d2(P.torso), n = [d[1], -d[0]]; return pl([J.sh[0] - d[0] * 9 + n[0] * 12, J.sh[1] - d[1] * 9 + n[1] * 12], r); };
const frontBar = (J, P) => { const d = d2(P.torso), n = [-d[1], d[0]]; return [J.sh[0] - d[0] * 4 + n[0] * 11, J.sh[1] - d[1] * 4 + n[1] * 11]; };
// ---------- Bizeps ----------
const BI = ['bizeps'], BIs = ['unterarme'];
/* v463 Etappe 5 (User 2026-12-03): Arme und Schultern bewegt, jede Variante mit eigenem Bild.
   Curls: der Oberarm bleibt am Körper (oben kommt der Ellbogen etwas nach vorn), der Unterarm beugt sich vom Hängen bis vor die Schulter. Standbild oben, Start unten */
const CURL_T = [.4, .9, .3, 1.2], ARMST = { ankle: [110, 182], leg: [90, 90], torso: -90 };
const curlKf = (top = [80, -48], bot = [90, 88], o0 = {}, o1 = {}) => [[0, { arm: top, ...o0 }], [1, { arm: bot, ...o1 }]];
const both = Q => ({ ...Q, arm2: Q.arm });
// SZ-Stange leicht schräg von der Seite: gewinkelte Stange zwischen naher und ferner Scheibe
// v465 (User: SZ-Stange andeuten): deutlich gewellte Stange zwischen naher und ferner Scheibe (Griffe an den schrägen Stücken)
const szBar = (c, r = 12) => { const o = [BB_OFF[0] * .8, BB_OFF[1] * .8], n = [c[0] + o[0], c[1] + o[1]], f = [c[0] - o[0], c[1] - o[1]];
  const q = (k, dy) => `${f1(c[0] + o[0] * k)},${f1(c[1] + o[1] * k + dy)}`;
  return { back: `<path d="M${f1(f[0])},${f1(f[1])} L${q(-.62, 0)} L${q(-.4, -6)} L${q(-.15, 5)} L${f1(c[0])},${f1(c[1])}" class="barS" fill="none"/>` + pl(f, r),
    front: `<path d="M${f1(c[0])},${f1(c[1])} L${q(.15, 5)} L${q(.4, -6)} L${q(.62, 0)} L${f1(n[0])},${f1(n[1])}" class="barS" fill="none"/>` + pl(n, r) }; };
// SZ-Stange von vorn: an den Griffen gewellt
const fbSZ = (a, b, over = 30) => { const y = (a[1] + b[1]) / 2, l = Math.min(a[0], b[0]), r = Math.max(a[0], b[0]), x0 = l - over, x1 = r + over;
  const w = (x, s) => `L${f1(x - 9)},${f1(y)} L${f1(x - 4)},${f1(y + 4 * s)} L${f1(x + 4)},${f1(y - 4 * s)} L${f1(x + 9)},${f1(y)}`;
  return `<path d="M${f1(x0 - 6)},${f1(y)} ${w(l, 1)} ${w(r, -1)} L${f1(x1 + 6)},${f1(y)}" class="barS" fill="none"/>`
    + rect(x0 - 4, y - 20, 6, 40, 'eq', 2) + rect(x1 - 2, y - 20, 6, 40, 'eq', 2) + rect(x0 - 11, y - 14, 6, 28, 'eq', 2) + rect(x1 + 5, y - 14, 6, 28, 'eq', 2); };
side('Bizepscurls Langhantel', ['Bizepscurls Langhantel'], BI, BIs, kfPose({ ...ARMST, T: CURL_T, kf: curlKf(), post: both }), J => bb3(J.hand, 14, .7));
side('Bizepscurls SZ-Stange', ['Bizepscurls SZ-Stange'], BI, BIs, kfPose({ ...ARMST, T: CURL_T, kf: curlKf(), post: both }), J => szBar(J.hand));
// Reverse Curls: Obergriff (Handrücken oben), Handgelenk bleibt gerade
side('Reverse Curls', ['Reverse Curls'], BI, ['unterarme'], kfPose({ ...ARMST, T: CURL_T, kf: curlKf([82, -40]), post: both }), J => ({ ...bb3(J.hand, 13, .7), mid: '' }));
// Drag Curls: die Stange schleift am Körper hoch, die Ellbogen gehen nach hinten
const DRAG_SH = [110, 46];
side('Drag Curls', ['Drag Curls'], BI, BIs, kfPose({ ...ARMST, arm: [90, 90], T: CURL_T, kf: [[0, { arm: hd(DRAG_SH[0] + 13, DRAG_SH[1] + 16, 1) }], [1, { arm: hd(DRAG_SH[0] + 7, DRAG_SH[1] + 58, 1) }]], post: both }), J => bb3(J.hand, 14, .7));
// Kurzhanteln: unten Neutralgriff (Hantel längs, von der Seite), oben eingedreht (Stirnseite)
const dbCurl = (J, P) => { const top = P.arm[1] < 30, d = p => top ? dbEnd(p, 7) : dbSide(p, 0); return { farFront: d([J.hand2[0] - 3, J.hand2[1] - 2]), front: d(J.hand) }; };
side('Bizepscurls Kurzhanteln', ['Bizepscurls Kurzhantel'], BI, BIs, kfPose({ ...ARMST, T: CURL_T, kf: curlKf(), post: both }), dbCurl);
// Schrägbank: zurückgelehnt, die Arme hängen hinter dem Oberkörper senkrecht nach unten
side('Bizepscurls Schrägbank', ['Bizepscurls Kurzhantel Schrägbank'], BI, BIs, kfPose({ hip: [118, 138], torso: -124, leg: { to: [168, 182], bend: -1 }, T: CURL_T, kf: curlKf([84, -30], [92, 90]), post: both }),
  (J, P) => ({ back: padR(93, 124, 9, 72, -124 + 90) + rect(78, 150, 5, 40, 'eq2') + seat(104, 140, 146), ...dbCurl(J, P) }));
// Konzentration: sitzend vorgebeugt, Ellbogen innen am Oberschenkel
// v465 (User: andere Perspektive): von vorn, sitzend mit gespreizten Beinen, der Ellbogen liegt innen am Oberschenkel, die Hantel kommt zur Brust
fb('Konzentrationscurls', ['Konzentrationscurls'], BI, BIs, kfPose({ view: 'front', seated: true, at: [120, 211], s: .7, legR: [26, -26], armL: [24, -40], T: CURL_T,
  kf: [[0, { armR: [-10, -146] }], [1, { armR: [-10, -4] }]] }),
  J => ({ back: rect(84, 140, 72, 9, 'pad', 3) + rect(117, 149, 6, 41, 'eq2'), front: fbDb(J.handR, 7) }));
side('Bizepscurls Kettlebell', ['Bizepscurls Kettlebell'], BI, BIs, kfPose({ ...ARMST, T: CURL_T, kf: curlKf(), post: both }), J => ({ farFront: kb([J.hand2[0] - 3, J.hand2[1]]), front: kb(J.hand) }));
side('Bizepscurls Band', ['Bizepscurls Band'], BI, BIs, kfPose({ ...ARMST, T: CURL_T, kf: curlKf(), post: both }), J => ({ front: band([J.ankle[0] + 6, J.ankle[1] + 7], J.hand) + grip(J.hand, 3) }));
// Kabel: Seilzug unten vorn; einarmig: der andere Arm hängt
side('Bizepscurls Kabelzug', ['Bizepscurls Kabelzug'], BI, BIs, kfPose({ ankle: [100, 182], leg: [90, 90], torso: -88, T: CURL_T, kf: curlKf(), post: both }),
  J => ({ back: tower(204) + pulley([202, 178]), front: ln2([202, 178], J.hand) + rect(J.hand[0] - 2, J.hand[1] - 6, 4, 12, 'eq', 2) }));
side('Bizepscurls Kabelzug einarmig', ['Bizepscurls Kabelzug einarmig'], BI, BIs, kfPose({ ankle: [100, 182], leg: [90, 90], torso: -88, arm2: [92, 90], T: CURL_T, kf: curlKf() }),
  J => ({ back: tower(204) + pulley([202, 178]), front: ln2([202, 178], J.hand) + grip(J.hand, 3.5) }));
// Bayesian: mit dem Rücken zum Seilzug, der Oberarm zeigt nach hinten unten, der Unterarm beugt sich nach vorn
side('Bayesian Curls (Kabel von hinten)', ['Bizepscurls Kabelzug hinter dem Körper (Bayesian)'], BI, BIs,
  kfPose({ ankle: [122, 182], leg: [96, 84], leg2: [80, 96], torso: -84, T: CURL_T, kf: curlKf([116, -18], [118, 116]) }),
  J => ({ back: tower(24) + pulley([36, 150]), front: ln2([36, 150], J.hand) + grip(J.hand, 3.5) }));
// Hammercurls: Hantel bleibt im Neutralgriff (quer zum Unterarm), mit dem Seil am Kabel die Seilenden
const hamDb = (J, P) => ({ farFront: dbSide([J.hand2[0] - 3, J.hand2[1] - 2], P.arm[1] - 90), front: dbSide(J.hand, P.arm[1] - 90) });
side('Hammercurls', ['Hammercurls Kurzhantel'], BI, ['unterarme'], kfPose({ ...ARMST, T: CURL_T, kf: curlKf(), post: both }), hamDb);
side('Hammercurls Kabelzug (Seil)', ['Hammercurls Kabelzug (Seil)'], BI, ['unterarme'], kfPose({ ankle: [100, 182], leg: [90, 90], torso: -88, T: CURL_T, kf: curlKf(), post: both }),
  (J, P) => { const d = d2(P.arm[1] - 90); return { back: tower(204) + pulley([202, 178]), front: ln2([202, 178], J.hand) + ln2([J.hand[0] - d[0] * 6, J.hand[1] - d[1] * 6], [J.hand[0] + d[0] * 6, J.hand[1] + d[1] * 6], 'rope') }; });
// Scottbank: Oberarm liegt auf dem Polster, der Unterarm streckt sich fast ganz und beugt sich hoch
const SCOTT = { hip: [100, 140], torso: -82, leg: ft(132), T: CURL_T, kf: curlKf([46, -58], [46, 36]) };
const scottPad = (J, a = 46) => { const d = d2(a), n = [d[1], -d[0]], c = [J.sh[0] + d[0] * 17 - n[0] * 9, J.sh[1] + d[1] * 17 - n[1] * 9];
  return { post: seat(82, 120, 152) + rect(c[0] - n[0] * 14 - 3, c[1] - n[1] * 14, 6, 190 - c[1] + n[1] * 14, 'eq2') + rect(c[0] - n[0] * 14 - 16, 186, 32, 4, 'eq'), pad: `<path d="M${f1(c[0] - d[0] * 22 - n[0] * 2)},${f1(c[1] - d[1] * 22 - n[1] * 2)} L${f1(c[0] + d[0] * 22 - n[0] * 2)},${f1(c[1] + d[1] * 22 - n[1] * 2)} L${f1(c[0] + d[0] * 22 - n[0] * 14)},${f1(c[1] + d[1] * 22 - n[1] * 14)} L${f1(c[0] - d[0] * 12 - n[0] * 22)},${f1(c[1] - d[1] * 12 - n[1] * 22)} Z" class="pad"/>` }; };
side('Scottcurls', ['Scottcurls SZ-Stange (Preacher Curls)'], BI, BIs, kfPose(SCOTT), J => { const b = szBar(J.hand, 11), q = scottPad(J); return { back: q.post + b.back, mid: q.pad, front: b.front }; });
side('Scottcurls Kurzhantel', ['Scottcurls Kurzhantel'], BI, BIs, kfPose(SCOTT), J => ({ back: scottPad(J).post, mid: scottPad(J).pad, front: dbEnd(J.hand, 7) }));
side('Hammercurls Scottbank', ['Hammercurls Scottbank'], BI, ['unterarme'], kfPose(SCOTT), (J, P) => ({ back: scottPad(J).post, mid: scottPad(J).pad, front: dbSide(J.hand, P.arm[1] - 90) }));
side('Scottcurls Kabelzug', ['Scottcurls Kabelzug'], BI, BIs, kfPose(SCOTT), J => ({ mid: scottPad(J).pad, back: scottPad(J).post + tower(214) + pulley([212, 176]), front: ln2([212, 176], J.hand) + grip(J.hand, 3.5) }));
// Maschine: Griff am Hebel, Drehpunkt auf Höhe des Ellbogens
side('Scottcurls Maschine', ['Scottcurls Maschine'], BI, BIs, kfPose(SCOTT), J => ({ mid: scottPad(J).pad, back: scottPad(J).post + ln2(J.el, J.hand, 'lever') + `<circle cx="${f1(J.el[0])}" cy="${f1(J.el[1])}" r="4" class="eq"/>`, front: rect(J.hand[0] - 2, J.hand[1] - 7, 4, 14, 'eq', 2) }));
// Bizepsmaschine: Oberarme fast waagerecht auf dem Polster, sitzend aufrecht
side('Bizepscurls Maschine', ['Bizepscurls Maschine'], BI, BIs, kfPose({ hip: [92, 140], torso: -92, leg: ft(126), T: CURL_T, kf: curlKf([18, -100], [18, 10]) }),
  J => ({ back: seat(72, 112, 148) + padR(J.sh[0] + 16, J.sh[1] + 11, 34, 8, 18) + rect(J.sh[0] + 26, J.sh[1] + 16, 6, GY - J.sh[1] - 16, 'eq2') + ln2(J.el, J.hand, 'lever') + `<circle cx="${f1(J.el[0])}" cy="${f1(J.el[1])}" r="4" class="eq"/>`,
    front: rect(J.hand[0] - 2, J.hand[1] - 7, 4, 14, 'eq', 2) }));
// Spider Curls: bäuchlings auf der Schrägbank, die Arme hängen senkrecht
side('Spider Curls', ['Spider Curls'], BI, BIs, kfPose({ hip: [92, 128], torso: -42, leg: { to: [64, 182], bend: 1 }, foot: 60, T: CURL_T, kf: curlKf([92, -30], [92, 90]), post: both }),
  J => ({ back: padR(122, 122, 8, 78, 48) + rect(96, 146, 6, 44, 'eq2'), front: bb3(J.hand, 11, .6).front, farFront: bb3(J.hand, 11, .6).back }));
// Handgelenkcurls: Unterarme liegen auf der Bank, nur das Handgelenk beugt sich (Untergriff hoch, Obergriff beim Reverse)
const wristBar = (J, P) => { const d = d2(J.arm[1] + (P.wrist || 0)); return [J.hand[0] + d[0] * 5, J.hand[1] + d[1] * 5]; };
const WRIST = { hip: [96, 136], torso: -55, leg: ft(140), arm: hd(150, 124, 1), T: [.4, .7, .3, .9] };
side('Handgelenkcurls', ['Handgelenkcurls (Unterarme)'], ['unterarme'], [], kfPose({ ...WRIST, kf: [[0, { wrist: -70 }], [1, { wrist: 55 }]], post: both }), (J, P) => ({ back: benchFlat(50, 120, 148), front: pl(wristBar(J, P), 12) }));
side('Reverse Handgelenkcurls', ['Reverse Handgelenkcurls (Unterarme)'], ['unterarme'], [], kfPose({ ...WRIST, kf: [[0, { wrist: -55 }], [1, { wrist: 45 }]], post: both }), (J, P) => ({ back: benchFlat(50, 120, 148), front: pl(wristBar(J, P), 12) }));
// ---------- Trizeps ----------
const TR = ['trizeps'];
/* Trizeps: der Oberarm bleibt stehen, nur der Unterarm streckt sich. Standbild gestreckt, Start gebeugt */
// v465 (User): näher am Seilzug, das Kabel läuft fast senkrecht
const PD = { ankle: [148, 182], leg: [92, 90], torso: -82, T: [.4, .8, .3, 1.1], kf: [[0, { arm: [96, 90] }], [1, { arm: [94, -40] }]] };
const pdEq = (h, H = [204, 18]) => J => ({ back: tower(206) + pulley(H), front: ln2(H, J.hand) + h(J) });
side('Trizepsdrücken am Kabel', ['Trizepsdrücken Kabelzug (Stange)'], TR, [], kfPose({ ...PD, post: both }), pdEq(J => rect(J.hand[0] - 7, J.hand[1] - 1.5, 14, 3, 'eq', 1.5)));
side('Trizepsdrücken Kabel Untergriff', ['Trizepsdrücken Kabelzug Untergriff'], TR, [], kfPose({ ...PD, post: both }), pdEq(J => rect(J.hand[0] - 7, J.hand[1] - 1.5, 14, 3, 'eq', 1.5) + grip(J.hand, 2.6)));
// Seil: unten gehen die Seilenden auseinander
side('Trizepsdrücken Seil', ['Trizepsdrücken Kabelzug (Seil)'], TR, [], kfPose({ ...PD, post: both }),
  pdEq(J => `<path d="M${f1(J.hand[0])},${f1(J.hand[1] - 9)} L${f1(J.hand[0] - 3)},${f1(J.hand[1] + 2)} M${f1(J.hand[0])},${f1(J.hand[1] - 9)} L${f1(J.hand[0] + 4)},${f1(J.hand[1] + 1)}" class="rope"/>`));
side('Trizepsdrücken V-Griff', ['Trizepsdrücken Kabelzug (V-Griff)'], TR, [], kfPose({ ...PD, post: both }),
  pdEq(J => `<path d="M${f1(J.hand[0] - 6)},${f1(J.hand[1] + 2)} L${f1(J.hand[0])},${f1(J.hand[1] - 8)} L${f1(J.hand[0] + 6)},${f1(J.hand[1] + 2)}" class="barS" fill="none"/>`));
side('Trizepsdrücken einarmig', ['Trizepsdrücken Kabelzug einarmig'], TR, [], kfPose({ ...PD, arm2: [92, 90] }), pdEq(J => grip(J.hand, 3.5)));
side('Trizepsdrücken Band', ['Trizepsdrücken Band (Türanker)'], TR, [], kfPose({ ...PD, post: both }), J => ({ back: rect(196, 0, 34, GY, 'wall') + rect(194, 14, 6, 6, 'eq', 1), front: band([196, 17], J.hand) + grip(J.hand, 3) }));
// Maschine: sitzend, Oberarme auf dem Polster, die Griffe gehen nach unten
side('Trizepsmaschine', ['Trizepsmaschine'], TR, [], kfPose({ hip: [92, 140], torso: -92, leg: ft(126), T: [.4, .8, .3, 1.1], kf: [[0, { arm: [62, 70] }], [1, { arm: [62, -50] }]], post: both }),
  J => ({ back: seat(72, 112, 148) + padR(J.sh[0] + 10, J.sh[1] + 20, 30, 8, 62) + rect(J.el[0] + 4, J.el[1] + 4, 6, GY - J.el[1] - 4, 'eq2') + ln2(J.el, J.hand, 'lever') + `<circle cx="${f1(J.el[0])}" cy="${f1(J.el[1])}" r="4" class="eq"/>`,
    front: rect(J.hand[0] - 2, J.hand[1] - 7, 4, 14, 'eq', 2) }));
// über Kopf: Oberarme zeigen nach oben, der Unterarm geht hinter den Kopf und streckt sich
const OH = { ankle: [112, 182], leg: [90, 90], torso: -90, zoom: .84, T: [.4, .9, .3, 1.1], kf: [[0, { arm: [-94, -92] }], [1, { arm: [-92, -246] }]], post: both };
side('Trizepsdrücken über Kopf', ['Trizepsdrücken über Kopf Kurzhantel'], TR, [], kfPose({ ...OH }), J => ({ front: dbSide(J.hand, 90) }));
side('Trizepsdrücken über Kopf Band', ['Trizepsdrücken über Kopf Band'], TR, [], kfPose({ ...OH }), J => ({ front: band([J.ankle[0] - 4, J.ankle[1] + 7], J.hand) + grip(J.hand, 3) }));
// Maschine über Kopf: sitzend, Ellbogen auf dem Polster vor dem Kopf
side('Trizepsdrücken über Kopf Maschine', ['Trizepsdrücken über Kopf Maschine'], TR, [], kfPose({ zoom: .88, hip: [96, 140], torso: -92, leg: ft(130), T: OH.T, kf: [[0, { arm: [-74, -78] }], [1, { arm: [-74, -232] }]], post: both }),
  J => ({ back: seat(76, 116, 148) + padR(86, 104, 9, 66, -2) + padR(J.el[0] + 3, J.el[1] + 6, 22, 7, -74 + 90) + ln2(J.el, J.hand, 'lever') + `<circle cx="${f1(J.el[0])}" cy="${f1(J.el[1])}" r="4" class="eq"/>`,
    front: rect(J.hand[0] - 2, J.hand[1] - 7, 4, 14, 'eq', 2) }));
// Kabel über Kopf: mit dem Rücken zum Seilzug, vorgebeugt; Oberarme neben dem Kopf nach vorn oben, das Seil kommt von hinten unten
side('Trizepsdrücken über Kopf Kabelzug', ['Trizepsdrücken über Kopf Kabelzug'], TR, [], kfPose({ ankle: [130, 182], leg: [80, 98], leg2: [100, 84], torso: -58, T: OH.T, kf: [[0, { arm: [-40, -36] }], [1, { arm: [-44, -196] }]], post: both }),
  J => ({ back: tower(20) + pulley([32, 160]), front: ln2([32, 160], J.hand) + `<path d="M${f1(J.hand[0])},${f1(J.hand[1])} l-3,7 M${f1(J.hand[0])},${f1(J.hand[1])} l4,6" class="rope"/>` }));
// Stirndrücken: liegend, Oberarme leicht nach hinten geneigt, der Unterarm geht bis zur Stirn bzw. hinter den Kopf
const SK = { hip: [150, 133], ...SUP, leg: ft(184), T: [.4, .9, .3, 1.1], kf: [[0, { arm: [-98, -96] }], [1, { arm: [-104, -214] }]], post: both };
side('Stirndrücken', ['Stirndrücken SZ-Stange (French Press)'], TR, [], kfPose(SK), J => { const b = szBar(J.hand, 11); return { back: benchFlat(48, 166, 146) + b.back, front: b.front }; });
side('Stirndrücken Langhantel', ['Stirndrücken Langhantel'], TR, [], kfPose(SK), J => { const b = bb3(J.hand, 13, .6); return { back: benchFlat(48, 166, 146) + b.back, front: b.front }; });
side('Stirndrücken Kurzhantel', ['Stirndrücken Kurzhantel'], TR, [], kfPose(SK), J => ({ back: benchFlat(48, 166, 146), front: dbEnd(J.hand, 7) }));
side('Stirndrücken Kabelzug', ['Stirndrücken Kabelzug'], TR, [], kfPose(SK), J => ({ back: benchFlat(48, 166, 146) + tower(14) + pulley([26, 150]), front: ln2([26, 150], J.hand) + rect(J.hand[0] - 2, J.hand[1] - 6, 4, 12, 'eq', 2) }));
// Bankdips: Hände auf der Bank hinter dem Körper, Fersen vorn am Boden; der Körper senkt sich senkrecht ab
side('Bankdips', ['Bankdips'], TR, ['brust', 'schulter_vorne'], kfPose({ torso: -88, leg: { to: [190, 182], bend: -1 }, foot: -70, arm: hd(96, 142, 1), T: [.4, .9, .3, 1], kf: [[0, { hip: [112, 136] }], [1, { hip: [114, 166] }]] }),
  () => ({ back: box(58, 142, 42) }));
// Kickbacks: vorgebeugt, Oberarm parallel zum Oberkörper, der Unterarm streckt sich nach hinten
side('Trizeps-Kickbacks', ['Trizeps-Kickbacks Kurzhantel'], TR, [], kfPose({ ankle: [130, 182], leg: [70, 96], torso: -18, arm2: [100, 70], T: [.4, .7, .4, 1], kf: [[0, { arm: [170, 172] }], [1, { arm: [166, 84] }]] }),
  J => ({ front: dbEnd(J.hand, 7) }));
side('Trizeps-Kickbacks Kabelzug', ['Trizeps-Kickbacks Kabelzug'], TR, [], kfPose({ ankle: [130, 182], leg: [70, 96], torso: -18, arm2: [100, 70], T: [.4, .7, .4, 1], kf: [[0, { arm: [170, 172] }], [1, { arm: [166, 84] }]] }),
  J => ({ back: tower(212) + pulley([210, 176]), front: ln2([210, 176], J.hand) + grip(J.hand, 3.5) }));
// ---------- Schultern (v463 Etappe 5) ----------
const SS = ['schulter_seite'], SV = ['schulter_vorne'], SH = ['schulter_hinten'];
const FRONT5 = { view: 'front', at: [120, 190], s: .72, legR: [3, 0] }, SEAT_F = { view: 'front', seated: true, at: [120, 211], s: .7, legR: [6, -6] };
const fbBench = () => rect(104, 60, 32, 82, 'pad', 4) + rect(94, 138, 52, 9, 'pad', 3) + rect(117, 147, 6, 43, 'eq2');
// Seitheben (von vorn): fast gestreckte Arme seitlich bis auf Schulterhöhe. Standbild oben, Start unten
// v465 (User): Ellbogen während der ganzen Bewegung leicht über den Händen (Unterarm etwas nach unten geneigt)
const LAT_KF = [[0, { armR: [86, -16] }], [1, { armR: [10, -8] }]], LAT_T = [.4, .9, .3, 1.2];
fb('Seitheben, Kurzhanteln', ['Seitheben Kurzhantel'], SS, ['trapez', 'schulter_vorne'], kfPose({ ...FRONT5, armR: [86, -16], T: LAT_T, kf: LAT_KF }), J => ({ front: fbDb(J.handR, 7) + fbDb(J.handL, 7) }));
fb('Seitheben sitzend', ['Seitheben Kurzhantel sitzend'], SS, ['trapez', 'schulter_vorne'], kfPose({ ...SEAT_F, armR: [86, -16], T: LAT_T, kf: LAT_KF }), J => ({ back: fbBench(), front: fbDb(J.handR, 7) + fbDb(J.handL, 7) }));
// Y-Raises: die Arme gehen schräg nach vorn oben in ein Y (Daumen oben)
fb('Y-Raises', ['Y-Raises'], SS, ['trapez', 'schulter_vorne'], kfPose({ ...FRONT5, armR: [140, 4], T: LAT_T, kf: [[0, { armR: [146, 4] }], [1, { armR: [10, 3] }]] }), J => ({ front: fbDb(J.handR, 6) + fbDb(J.handL, 6) }));
// v465 (User): Y-Raises am Kabel – beide Seilzüge unten, Kabel gekreuzt, die Arme gehen schräg nach vorn oben ins Y
fb('Y-Raises Kabelzug', ['Y-Raises Kabelzug'], SS, ['trapez', 'schulter_vorne'], kfPose({ ...FRONT5, armR: [146, -8], T: LAT_T, kf: [[0, { armR: [146, -8] }], [1, { armR: [-8, -6] }]] }),
  J => ({ back: tower(8) + tower(223) + pulley([20, 178]) + pulley([220, 178]), front: ln2([20, 178], J.handR) + ln2([220, 178], J.handL) + grip(J.handR) + grip(J.handL) }));
// Maschine: sitzend, die Polster liegen außen an den Oberarmen, Ellbogen gebeugt (Unterarme zeigen nach vorn)
fb('Seitheben Maschine', ['Seitheben Maschine'], SS, ['trapez'], kfPose({ ...SEAT_F, armR: [84, 0, 1, .35], T: LAT_T, kf: [[0, { armR: [84, 0, 1, .35] }], [1, { armR: [8, 0, 1, .35] }]] }),
  J => ({ back: fbBench() + rect(40, 20, 8, 170, 'eq2') + rect(192, 20, 8, 170, 'eq2'), front: padR(J.elR[0], J.elR[1], 10, 22, 0) + padR(J.elL[0], J.elL[1], 10, 22, 0) }));
// liegend auf der Schrägbank (seitlich): der obere Arm hebt sich vom Körper weg bis senkrecht
fb('Seitheben liegend', ['Seitheben liegend (Schrägbank)'], SS, ['schulter_hinten'], kfPose({ view: 'front', at: [136, 212], s: .64, rot: -52, legR: [2, 0], armL: [30, 30], T: LAT_T, kf: [[0, { armR: [96, -14] }], [1, { armR: [4, -6] }]] }),
  J => ({ front: fbDb(J.handR, 6), back: padR(118, 150, 120, 10, -38) + rect(80, 160, 6, 30, 'eq2') + rect(150, 128, 6, 62, 'eq2') }));
// Kabel: beidarmig mit gekreuzten Seilen von unten; einarmig mit einem Seil von der anderen Seite; Band unter den Füßen
fb('Seitheben, Kabelzug', ['Seitheben Kabelzug'], SS, ['trapez'], kfPose({ ...FRONT5, armR: [78, 10], T: LAT_T, kf: [[0, { armR: [82, -16] }], [1, { armR: [-6, -6] }]] }),
  J => ({ back: tower(8) + tower(223) + pulley([20, 178]) + pulley([220, 178]), front: ln2([20, 178], J.handR) + ln2([220, 178], J.handL) + grip(J.handR) + grip(J.handL) }));
fb('Seitheben Kabelzug einarmig', ['Seitheben Kabelzug einarmig'], SS, ['trapez'], kfPose({ ...FRONT5, at: [128, 190], armR: [78, 10], armL: [6, 0], T: LAT_T, kf: [[0, { armR: [82, -16] }], [1, { armR: [-14, -6] }]] }),
  J => ({ back: tower(12) + pulley([24, 178]), front: ln2([24, 178], J.handR) + grip(J.handR) }));
fb('Seitheben Band', ['Seitheben Band'], SS, ['trapez'], kfPose({ ...FRONT5, armR: [86, -16], T: LAT_T, kf: LAT_KF }), J => ({ front: band(J.footL, J.handR) + band(J.footR, J.handL) + grip(J.handR, 3) + grip(J.handL, 3) }));
// Aufrechtes Rudern: enger Griff, die Stange geht vom Oberschenkel bis unters Kinn, Ellbogen hoch und außen
const upPost = Q => { const T = [60, Q.hy]; return { ...Q, armR: fbIK3(T, [1, .1, -.3], 8) }; };
// v465 (User): mit SZ-Stange
fb('Aufrechtes Rudern', ['Aufrechtes Rudern Langhantel'], SS, ['trapez', 'bizeps'], kfPose({ ...FRONT5, T: [.4, .9, .3, 1.1], kf: [[0, { hy: 60 }], [1, { hy: 134 }]], post: upPost }), J => ({ front: fbSZ(J.handR, J.handL, 30) }));
fb('Aufrechtes Rudern Kabelzug', ['Aufrechtes Rudern Kabelzug'], SS, ['trapez', 'bizeps'], kfPose({ ...FRONT5, T: [.4, .9, .3, 1.1], kf: [[0, { hy: 60 }], [1, { hy: 134 }]], post: upPost }),
  J => ({ back: pulley([120, 184]), front: ln2([120, 184], [(J.handR[0] + J.handL[0]) / 2, J.handR[1]]) + rect(J.handL[0] - 8, J.handR[1] - 2, J.handR[0] - J.handL[0] + 16, 4, 'eq', 2) }));
// Shrugs: Arme hängen, nur die Schultern ziehen hoch
const SHRUG = { ...FRONT5, T: [.4, .6, .6, .8], kf: [[0, { shrug: 10 }], [1, { shrug: 0 }]] };
fb('Shrugs, Langhantel', ['Shrugs Langhantel'], ['trapez'], ['unterarme'], kfPose({ ...SHRUG, armR: [-4, 0] }), J => ({ front: fbBar(J.handR, J.handL, 36) }));
fb('Shrugs, Kurzhanteln', ['Shrugs Kurzhantel'], ['trapez'], ['unterarme'], kfPose({ ...SHRUG, armR: [7, 0] }), J => ({ front: dbEnd(J.handR, 8) + dbEnd(J.handL, 8) }));
fb('Shrugs Kabelzug', ['Shrugs Kabelzug'], ['trapez'], ['unterarme'], kfPose({ ...SHRUG, armR: [9, 0] }),
  J => ({ back: tower(8) + tower(223) + pulley([20, 178]) + pulley([220, 178]), front: ln2([20, 178], J.handL) + ln2([220, 178], J.handR) + grip(J.handR) + grip(J.handL) }));
fb('Shrugs Maschine', ['Shrugs Maschine'], ['trapez'], ['unterarme'], kfPose({ ...SHRUG, armR: [9, 0] }),
  J => ({ back: rect(48, 60, 8, 130, 'eq2') + rect(184, 60, 8, 130, 'eq2') + rect(40, 186, 160, 4, 'eq'), front: rect(J.handL[0] - 12, J.handL[1] - 2, 12, 4, 'eq', 2) + rect(J.handR[0], J.handR[1] - 2, 12, 4, 'eq', 2) }));
// Frontheben (Seite): gestreckter Arm vom Hängen nach vorn bis knapp über Schulterhöhe
const FR = { ankle: [104, 182], leg: [90, 90], torso: -90, T: [.4, .9, .3, 1.2], kf: [[0, { arm: [-8, -8] }], [1, { arm: [90, 88] }]] };
side('Frontheben', ['Frontheben Kurzhantel'], SV, ['schulter_seite', 'brust'], kfPose({ ...FR, arm2: [92, 90] }), (J, P) => ({ farFront: dbSide([J.hand2[0] - 3, J.hand2[1] - 2], 0), front: dbSide(J.hand, P.arm[1] - 90) }));
side('Frontheben Langhantel', ['Frontheben Langhantel'], SV, ['schulter_seite', 'brust'], kfPose({ ...FR, post: both }), J => bb3(J.hand, 13, .7));
side('Frontheben Hantelscheibe', ['Frontheben Hantelscheibe'], SV, ['schulter_seite', 'brust'], kfPose({ ...FR, post: both }), J => ({ front: pl(J.hand, 15) }));
side('Frontheben Kabelzug', ['Frontheben Kabelzug'], SV, ['schulter_seite', 'brust'], kfPose({ ...FR, ankle: [120, 182], post: both }),
  J => ({ back: tower(30) + pulley([42, 178]), front: ln2([42, 178], J.hand) + grip(J.hand, 3.5) }));
// Schulterdrücken: von den Schultern gerade nach oben bis fast gestreckt (gleiche Griffbreite)
const PRESS = (P0, eq, n, ex, s = ['trizeps', 'schulter_seite', 'trapez']) => fb(n, ex, SV, s, kfPose({ ...P0, T: [.4, .9, .3, 1.1], kf: [[0, { pp: 0 }], [1, { pp: 1 }]], st: 0, post: Q => fbPressAt({ ...Q, armR: P0.armR }, Q.pp) }), eq);
// v465 (User): Start tiefer – Stange bzw. Hanteln auf Kinnhöhe, Unterarme senkrecht (vorher Hände schon über dem Kopf)
const OHP = { ...FRONT5, s: .68, armR: [42, 138], legR: [4, 0] }, OHP_S = { ...SEAT_F, s: .66, armR: [42, 138] };
PRESS(OHP, J => ({ front: fbBar(J.handR, J.handL, 20) }), 'Schulterdrücken, Langhantel', ['Schulterdrücken Langhantel stehend (Military Press)']);
PRESS(OHP_S, J => ({ back: fbBench(), front: fbBar(J.handR, J.handL, 20) }), 'Schulterdrücken Langhantel sitzend', ['Schulterdrücken Langhantel sitzend']);
PRESS(OHP_S, J => ({ back: fbBench() + rails(J.handL[0] - 34) + rails(J.handR[0] + 34), front: fbBar(J.handR, J.handL, 20) }), 'Schulterdrücken Multipresse', ['Schulterdrücken Multipresse']);
PRESS(OHP_S, J => ({ back: fbBench(), front: fbDb(J.handR, 7) + fbDb(J.handL, 7) }), 'Schulterdrücken, Kurzhanteln', ['Schulterdrücken Kurzhantel sitzend'], ['trizeps', 'schulter_seite']);
PRESS(OHP, J => ({ front: fbDb(J.handR, 7) + fbDb(J.handL, 7) }), 'Schulterdrücken Kurzhantel stehend', ['Schulterdrücken Kurzhantel stehend'], ['trizeps', 'schulter_seite']);
// Kettlebell: die Kugel liegt außen auf dem Unterarm
PRESS(OHP, J => ({ front: `<circle cx="${f1(J.handR[0] + 6)}" cy="${f1(J.handR[1] + 4)}" r="7" class="eq"/><circle cx="${f1(J.handL[0] - 6)}" cy="${f1(J.handL[1] + 4)}" r="7" class="eq"/>` }), 'Schulterdrücken Kettlebell', ['Schulterdrücken Kettlebell'], ['trizeps', 'schulter_seite']);
PRESS(OHP, J => ({ front: band(J.footR, J.handR) + band(J.footL, J.handL) + grip(J.handR, 3) + grip(J.handL, 3) }), 'Schulterdrücken Band', ['Schulterdrücken Band'], ['trizeps', 'schulter_seite']);
// Arnold Press: Start mit den Händen vor dem Gesicht (Ellbogen vorn, Handflächen zum Körper), die Arme drehen nach außen und drücken nach oben
const ARN_TOP = fbPressAt(OHP_S, 1).armR;
fb('Arnold Press', ['Arnold Press'], SV, ['trizeps', 'schulter_seite'], kfPose({ ...OHP_S, armR: ARN_TOP, st: 1, T: [.4, 1.3, .3, 1.3],
  kf: [[0, { armR: ARN_TOP }], [.5, { armR: [42, 138, 1, 1] }], [1, { armR: [14, 160, .35, 1] }]] }), J => ({ back: fbBench(), front: fbDb(J.handR, 7) + fbDb(J.handL, 7) }));
// Face Pulls: Seil bzw. Band auf Kopfhöhe, die Hände ziehen bis neben das Gesicht (Standbild), Start mit gestreckten Armen
const FACE_A = [165, -70];
const faceAt = (Q, u) => { const J0 = pose3({ ...Q, arm: FACE_A }); return { ...Q, arm: u <= 0 ? FACE_A : hd(...lerp2(J0.hand, [J0.sh[0] + .95 * ARM3, J0.sh[1] - 12], u), -1) }; };
// Face Pulls mit Band: Band am Türanker auf Kopfhöhe
side('Face Pulls Band', ['Face Pulls Band (Türanker)'], SH, ['trapez', 'bizeps'], kfPose({ ankle: [100, 182], leg: [86, 94], torso: -88, arm: FACE_KF[0][1].arm, T: [.4, .9, .3, 1.1], st: 1, kf: FACE_KF }), J => ({ back: rect(196, 0, 34, GY, 'wall') + rect(194, 40, 6, 6, 'eq', 1), front: band([196, 43], J.hand) + grip(J.hand, 3) }));
/* Hintere Schulter (von hinten): Arme von vorn zusammen bis seitlich auf Schulterhöhe */
const RF_KF = [[0, { pp: 0 }], [1, { pp: 1 }]];
const rfPost = (T, us, fs) => Q => ({ ...Q, armR: Q.pp <= 0 ? Q.A0 : fbArmIK(lerp2(fbSide(Q.A0, Q.legR).hand, T, Q.pp), lerpN(Q.A0[2] || 1, us, Q.pp), lerpN(Q.A0[3] || 1, fs, Q.pp)) });
// v465 (User: Arme springen um): Arme gestreckt auf Schulterhöhe, räumlich gerechnet – von vorn (zur Kamera weg, im Bild kurz) zur Seite
const RFB = { view: 'back', at: [120, 190], s: .72, legR: [3, 0], ry: 0, T: [.4, .9, .3, 1.1], st: 1, kf: [[0, { ry: 0 }], [1, { ry: 84 }]] };
fb('Reverse Flys', ['Band Pull-Aparts'], SH, ['trapez'], kfPose({ ...RFB, post: Q => ({ ...Q, armR: RFLY(Q.ry) }) }), J => ({ front: band(J.handR, J.handL) + grip(J.handR, 3) + grip(J.handL, 3) }));
// Kabel auf Schulterhöhe (Seile gekreuzt); Reverse Butterfly am Kabel: Seilzüge oben, die Seile kommen von schräg oben
fb('Reverse Butterfly Kabelzug', ['Reverse Butterfly Kabelzug'], SH, ['trapez'], kfPose({ ...RFB, post: Q => ({ ...Q, armR: RFLY(Q.ry, 6, 14) }) }),
  J => ({ back: tower(8) + tower(223) + pulley([20, 16]) + pulley([220, 16]), front: ln2([20, 16], J.handR) + ln2([220, 16], J.handL) + grip(J.handR) + grip(J.handL) }));
// vorgebeugtes Seitheben (Seite): Oberkörper fast waagerecht, die Arme heben sich seitlich – zur Kamera hin, deshalb werden sie im Bild kürzer
side('Vorgebeugtes Seitheben', ['Vorgebeugtes Seitheben (Kurzhantel)'], SH, ['trapez'], kfPose({ ankle: [124, 182], leg: [62, 98], torso: -12, T: [.4, .9, .3, 1.1],
  kf: [[0, { arm: [84, 70, .3, .4] }], [1, { arm: [92, 86, 1, 1] }]], post: both }), J => ({ front: dbEnd(J.hand, 7) }));
// Y-T-W in Bauchlage auf der Schrägbank: Arme nach vorn oben (Y), seitlich (T, zur Kamera), Ellbogen nach hinten gezogen (W)
side('Y-T-W-Raises', ['Y-T-W-Raises (Bauchlage)'], SH, ['trapez'], kfPose({ hip: [92, 128], torso: -36, leg: { to: [64, 182], bend: 1 }, foot: 60, st: 0, T: [.3, 3, 0, 0],
  kf: [[0, { arm: [90, 90, 1, 1] }], [.17, { arm: [-30, -30, 1, 1] }], [.33, { arm: [90, 90, 1, 1] }], [.5, { arm: [80, 80, .2, .2] }], [.66, { arm: [90, 90, 1, 1] }], [.83, { arm: [150, 30, .5, .5] }], [1, { arm: [90, 90, 1, 1] }]], post: both }),
  () => ({ back: padR(110, 116, 8, 74, 54) + rect(84, 136, 6, 54, 'eq2') }));
// ---------- Halteübungen am Gerät (v463: je Stufe ein eigenes Bild, ohne Bewegung) ----------
const FL = { hip: [142, 72], torso: 180, farOff: [-2, -3], foot: -80, arm: [-90, -90] };
const flBar = () => ({ back: rect(50, 0, 6, 12, 'eq2') + rect(50, 6, 46, 5, 'eq2') + `<circle cx="90" cy="9" r="4" class="eq"/>` });
side('Front Lever', ['Front Lever'], BK, ['bauch', 'schulter_hinten'], { ...FL, leg: [0, 0] }, flBar);
side('Front Lever (Tuck)', ['Front Lever (Tuck)'], BK, ['bauch', 'schulter_hinten'], { ...FL, leg: [-146, 24], foot: 20 }, flBar);
side('Front Lever Advanced Tuck', ['Front Lever Advanced Tuck'], BK, ['bauch', 'schulter_hinten'], { ...FL, leg: [-92, 0], foot: -86 }, flBar);
side('Front Lever ein Bein', ['Front Lever ein Bein'], BK, ['bauch', 'schulter_hinten'], { ...FL, leg: [0, 0], leg2: [-146, 24], foot2: 20 }, flBar);
side('Front Lever gegrätscht', ['Front Lever gegrätscht'], BK, ['bauch', 'schulter_hinten'], { ...FL, leg: [-5, -5], leg2: [7, 7], farOff: [-2, 6] }, flBar);
// Back Lever: Brust nach unten (Kopf rechts), Knie zur Brust gezogen
side('Back Lever (Tuck)', ['Back Lever (Tuck)'], BK, ['bauch', 'schulter_vorne', 'bizeps'], { hip: [92, 72], torso: 0, farOff: [2, -3], leg: [40, 168], foot: 80, arm: [-92, -92] },
  () => ({ back: rect(184, 0, 6, 12, 'eq2') + rect(144, 6, 46, 5, 'eq2') + `<circle cx="144" cy="9" r="4" class="eq"/>` }));
const PLA = () => ({ back: rect(136, 176, 26, 6, 'eq', 2) + rect(140, 182, 4, 8, 'eq2') + rect(154, 182, 4, 8, 'eq2') });
// Tuck: Knie unter der Brust, Füße hinten hoch; Advanced Tuck: Rücken flach, Hüfte offener
side('Planche (Tuck)', ['Planche (Tuck)'], SV, ['brust', 'bauch', 'trizeps'], { hip: [106, 122], torso: -2, leg: [30, 176], foot: 100, arm: hd(146, 176, 1) }, PLA);
side('Planche Advanced Tuck', ['Planche Advanced Tuck'], SV, ['brust', 'bauch', 'trizeps'], { hip: [104, 120], torso: 0, leg: [122, 184], foot: 100, arm: hd(146, 176, 1) }, PLA);
side('Planche gegrätscht', ['Planche gegrätscht'], SV, ['brust', 'bauch', 'trizeps'], { hip: [104, 120], torso: 0, leg: [182, 182], leg2: [176, 176], foot: 90, farOff: [-2, 5], arm: hd(150, 176, 1) }, PLA);
// Planche Lean: Füße am Boden, gestreckter Körper, die Schultern weit vor den Händen
side('Planche Lean', ['Planche Lean'], SV, ['brust', 'bauch', 'trizeps'], { hip: [104, 156], torso: -16, leg: [166, 166], foot: 80, arm: hd(140, 186, 1) }, () => ({}));
// Handstand: an der Wand (Fersen an der Wand), frei; Handstand-Liegestütze: der Kopf geht bis knapp über den Boden
const HS = { torso: 90, leg: [-90, -90], foot: -90, zoom: .8 }, HS_H = pose3({ ...HS, hip: [120, 66], arm: [94, 94] }).hand;
side('Handstand an der Wand', ['Handstand an der Wand'], SV, ['trizeps', 'trapez', 'bauch'], { ...HS, hip: [120, 66], arm: [94, 94] }, () => ({ back: wall(134) }));
side('Freier Handstand', ['Freier Handstand'], SV, ['trizeps', 'trapez', 'bauch'], { ...HS, hip: [118, 66], torso: 92, leg: [-88, -88], arm: [92, 92] }, () => ({}));
side('Handstand-Liegestütze an der Wand', ['Handstand-Liegestütze an der Wand'], SV, ['trizeps', 'trapez', 'bauch'],
  kfPose({ ...HS, arm: hd(...HS_H, 1), T: [.4, 1.2, .3, 1], kf: [[0, { hip: [120, 66] }], [1, { hip: [120, 92] }]] }), () => ({ back: wall(134) }));
// ---------- Quadrizeps ----------
const QU = ['quadrizeps'], QUs = ['gesaess', 'beinbeuger'];
const SQ = { ankle: [122, 182], leg: [8, 112], torso: -55 };  // (auch für Good Mornings, Umsetzen)
const sqPrep = (P, back = true) => { const c = barAt(pose3({ ...P, arm: [90, 90] }), P, back); return back ? { to: [c[0] + BB_OFF[0] * .45, c[1] + BB_OFF[1] * .45], bend: -1 } : { to: [c[0] + 2, c[1] + 1], bend: 1 }; };
// v455: aufrecht (Oberkörper −90°) kaum schräg, sonst läge die ferne Scheibe im Nacken; bei −55° wie bisher
const barB = (J, P, back = true) => bb3(barAt(J, P, back), 11, Math.max(.3, Math.min(1, (90 - Math.abs(P.torso)) / 35)));
const FS = { ankle: [122, 182], leg: [10, 112], torso: -70 };
const ARM3 = L2.upper + L2.fore + GRIP;
/* v461 Etappe 3 (User 2026-12-03): Beinübungen bewegt, jede Variante mit eigenem Bild und eigenem Ablauf (Stützstellen kf, siehe kfAt in kit.js).
   Kniebeugen: Füße fest, Beine von unten (Standbild) nach oben überblendet; der Oberkörper neigt sich in jedem Bild so, dass die Last
   senkrecht über dem Mittelfuß bleibt (balTorso) – die Stange läuft also gerade auf und ab. */
const SQ_TOPL = [86, 93], SQT = [.5, 1.1, .25, .9];
// mit Zwischenstelle: auf halber Höhe ist der Oberschenkel halb aufgerichtet, das Schienbein steht noch fast so schräg wie unten (wie bei echten Kniebeugen)
const sqKf = (legB, legT, b = {}, t = {}) => [[0, { leg: legB, ...b }], [.5, { leg: [(legB[0] + legT[0]) / 2, legB[1] - (legB[1] - legT[1]) * .3], ...lerpPose(b, t, .5) }], [1, { leg: legT, ...t }]];
const barLoad = (back = true) => Q => barAt(pose3({ ...Q, arm: [90, 90] }), Q, back);
const sqBal = (load, lx, armF) => Q => { const R = balTorso(Q, load, Q.lx != null ? Q.lx : lx); return armF ? { ...R, arm: armF(R) } : R; };
const LX = (b, t) => [{ lx: b }, { lx: t }];  // Lastpunkt unten bzw. oben (oben steht die Hüfte über dem Knöchel, die Stange etwas dahinter)
side('Kniebeugen, Langhantel', ['Kniebeugen (Langhantel)'], QU, [...QUs, 'ruecken_unten'],
  kfPose({ ankle: [122, 182], torso: -55, arm: [90, 90], T: SQT, kf: sqKf([4, 123], SQ_TOPL, ...LX(127, 120)), post: sqBal(barLoad(), 127, R => sqPrep(R)) }), (J, P) => barB(J, P));  // v465: aufrechter (Knie weiter vor)
// Safety Bar: Stange höher auf dem Nacken, die Griffe kommen über die Schultern nach vorn, die Enden sind nach unten gekröpft (Scheiben tiefer, weiter vorn)
const ssbPts = Q => { const J = pose3({ ...Q, arm: [90, 90] }), d = d2(Q.torso), nb = [d[1], -d[0]], nf = [-d[1], d[0]];
  const bar = [J.sh[0] - d[0] * 2 + nb[0] * 8, J.sh[1] - d[1] * 2 + nb[1] * 8];
  return { bar, s1: [J.sh[0] + d[0] * 6 + nf[0] * 3, J.sh[1] + d[1] * 6 + nf[1] * 3], h: [J.sh[0] - d[0] * 7 + nf[0] * 17, J.sh[1] - d[1] * 7 + nf[1] * 17], pl: [bar[0] + 5, bar[1] + 15] }; };
side('Kniebeugen Safety Bar', ['Kniebeugen Safety Bar'], QU, [...QUs, 'ruecken_unten'],
  kfPose({ ankle: [122, 182], torso: -60, arm: [90, 90], T: SQT, kf: sqKf([2, 123], SQ_TOPL, ...LX(127, 122)), post: sqBal(Q => ssbPts(Q).pl, 127, R => hd(...ssbPts(R).h, 1)) }),
  (J, P) => { const S = ssbPts(P), b = bb3(S.pl, 12, .6); return { back: b.back, front: ln2(S.bar, S.pl, 'barS') + b.front + `<path d="M${f1(S.bar[0])},${f1(S.bar[1])} L${f1(S.s1[0])},${f1(S.s1[1])} L${f1(S.h[0])},${f1(S.h[1])}" class="barS" fill="none"/>` }; });
// Belt Squat: Gurt um die Hüfte, Kette zum Hebelarm vorn, Hände an den Griffen; der Oberkörper bleibt aufrecht
const BELT_H = [140, 88];
side('Belt Squat', ['Belt Squat'], QU, ['gesaess'],
  kfPose({ ankle: [112, 172], torso: -80, arm: hd(...BELT_H, 1), T: SQT, kf: sqKf([2, 112], SQ_TOPL, { torso: -78 }, { torso: -88 }) }),
  (J, P) => { const d = d2(P.torso), nf = [-d[1], d[0]], B = [J.hip[0] + d[0] * 7, J.hip[1] + d[1] * 7], Bf = [B[0] + nf[0] * 11, B[1] + nf[1] * 11], E = [Bf[0] + 8, J.hip[1] + 36], piv = [222, 172];
    return { back: rect(76, 180, 76, 10, 'eq2', 2) + rect(219, 172, 6, 18, 'eq2') + ln2(piv, E, 'lever') + `<circle cx="${piv[0]}" cy="${piv[1]}" r="5" class="eq"/>` + pl(lerp2(E, piv, .3), 13)
      + rect(146, 84, 6, 96, 'eq2') + ln2([138, 88], [149, 88], 'barS'),
      front: padR(B[0], B[1], 27, 6, P.torso + 90, 'eq') + ln2(Bf, E, 'cab') }; });
// Multipresse: Füße etwas vor der Stange, die Stange läuft in der Führung senkrecht (Oberkörper aufrechter)
side('Kniebeugen, Multipresse', ['Kniebeugen Multipresse'], QU, QUs,
  kfPose({ ankle: [130, 182], torso: -70, arm: [90, 90], T: SQT, kf: sqKf([8, 110], SQ_TOPL), post: sqBal(barLoad(), 118, R => sqPrep(R)) }),
  (J, P) => { const b = barB(J, P); return { back: rails(118) + b.back, front: b.front }; });
// Box: Hüfte weit nach hinten, Schienbein fast senkrecht, unten sitzt man kurz auf der Box (die Box steht fest)
const BOX_SQ = kfPose({ ankle: [124, 182], torso: -50, arm: [90, 90], T: SQT, kf: sqKf([2, 112], SQ_TOPL, ...LX(122, 119)), post: sqBal(barLoad(), 129, R => sqPrep(R)) }), BOX_H = pose3(BOX_SQ).hip;  // v465: aufrechter
side('Kniebeugen auf die Box', ['Kniebeugen Box'], QU, QUs, BOX_SQ, (J, P) => { const b = barB(J, P); return { back: box(BOX_H[0] - 26, BOX_H[1] + 11, 36) + b.back, front: b.front }; });
// Front: Stange vorn auf den Schultern, Ellbogen hoch; tiefer und mit aufrechtem Oberkörper
side('Frontkniebeugen', ['Frontkniebeugen'], QU, ['gesaess', 'bauch'],
  kfPose({ ankle: [122, 182], torso: -70, arm: [90, 90], T: SQT, kf: sqKf([-4, 122], SQ_TOPL, ...LX(127, 128)), post: sqBal(barLoad(false), 127, () => [-4, 176, 1, .45]) }), (J, P) => barB(J, P, false));  // v465 (User): Arme unter der Stange verschränkt
// Goblet: Kurzhantel senkrecht vor der Brust; Gleichgewicht über den Körperschwerpunkt mit Hantel
const gobPt = Q => frontBar(pose3({ ...Q, arm: [90, 90] }), Q);
side('Goblet Squats', ['Goblet Squats'], QU, QUs,
  kfPose({ ankle: [122, 182], torso: -70, arm: [90, 90], T: SQT, kf: sqKf([-6, 122], SQ_TOPL, ...LX(127, 123)),
    post: sqBal(Q => { const f = gobPt(Q); return comPt({ ...Q, arm: hd(...f, 1) }, [[f, .15]]); }, 127, R => hd(...gobPt(R), 1)) }),
  (J, P) => ({ front: dbSide(frontBar(J, P), 90) }));
// ohne Gewicht: Arme unten nach vorn gestreckt (Gleichgewicht), oben locker
side('Kniebeugen ohne Gewicht', ['Kniebeugen Eigengewicht'], QU, QUs,
  kfPose({ ankle: [122, 182], torso: -60, arm: [0, 0], T: SQT, kf: sqKf([0, 120], SQ_TOPL, { arm: [-4, -4], lx: 127 }, { arm: [74, 78], lx: 123 }), post: Q => balTorso(Q, comPt, Q.lx) }), () => ({}));
// Sprung: aus der Hocke (Arme hinten) explosiv hoch, oben in der Luft (Füße gestreckt), Landung zurück in die Hocke
side('Sprung-Kniebeugen', ['Sprung-Kniebeugen (Jump Squats)'], QU, [...QUs, 'waden'],
  kfPose({ ankle: [122, 182], torso: -50, arm: [128, 118], foot: 0, st: 0, T: [.5, .45, .06, .6], zoom: .86,
    kf: [[0, { ankle: [122, 182], leg: [0, 120], torso: -48, arm: [128, 118], foot: 0 }], [.45, { ankle: [122, 177], leg: [89, 92], torso: -84, arm: [-30, -40], foot: 30 }],
      [1, { ankle: [122, 164], leg: [91, 91], torso: -88, arm: [-74, -80], foot: 44 }]] }), () => ({}));
// Sissy: auf den Fußballen, eine Hand an der Stange; Knie weit nach vorn, Oberkörper und Oberschenkel bilden eine Linie nach hinten
const SISSY_H = [130, 86];  // v466 (User): die Hand bleibt fest am Pfosten (in jeder Stellung erreichbar)
// v465 (User): tiefer und flüssiger; Knie–Hüfte–Schulter bleiben eine Linie, die Hand gleitet nur zur Balance am Pfosten mit
side('Sissy Squats', ['Sissy Squats'], QU, [], kfPose({ ankle: [118, 178], foot: 30, torso: -122, arm: hd(...SISSY_H, 1), T: [.4, 1.3, .3, 1.3],
  kf: [[0, { leg: [40, 150] }], [.5, { leg: [64, 124] }], [1, { leg: [88, 94] }]],
  post: Q => ({ ...Q, torso: Q.leg[0] - 182, arm: hd(...SISSY_H, 1) }) }), () => ({ back: rect(SISSY_H[0] + 1, 62, 6, 128, 'eq2') + rect(SISSY_H[0] - 8, GY - 4, 24, 4, 'eq') }));
/* Maschinen mit Schlitten: die Füße stehen fest auf der Platte, Hüfte und Schultern laufen mit dem Polster die Schiene entlang (in Richtung des Rückens) */
const sledKf = (hip0, dir, ank, frac = .96) => [[0, { hip: hip0 }], [1, { hip: slideTo(hip0, dir, ank, frac * LEG_L) }]];
const HACK = { hip: [100, 130], torso: -112, leg: { to: [142, 166], bend: -1 }, foot: -22 }, hackD = d2(HACK.torso), hackB = d2(HACK.torso - 90), hackF = [-hackD[1], hackD[0]];
const hackC = J => [J.hip[0] + hackD[0] * 26 + hackB[0] * 15, J.hip[1] + hackD[1] * 26 + hackB[1] * 15], HACK_C0 = hackC(pose3({ ...HACK, arm: [90, 90] }));
// v466: Schiene bis zum Grundrahmen, Fußplatte steht auf demselben Rahmen
const hackRail = c => { const b = [c[0] + hackB[0] * 8, c[1] + hackB[1] * 8], t = (GY - 4 - b[1]) / hackD[1], F = [b[0] + hackD[0] * t, GY - 4];
  return ln2(F, [b[0] + hackD[0] * 96, b[1] + hackD[1] * 96], 'rail') + rect(F[0] - 6, GY - 5, 140 - F[0] + 6, 5, 'eq', 1.5) + rect(F[0] - 3, GY - 14, 6, 10, 'eq2'); };
const hackArm = Q => { const J = pose3({ ...Q, arm: [90, 90] }); return { ...Q, arm: hd(J.sh[0] + hackF[0] * 9 - hackD[0] * 3, J.sh[1] + hackF[1] * 9 - hackD[1] * 3, -1) }; };
const hackEq = (J, P) => { const c = hackC(J);
  return { back: hackRail(HACK_C0) + padR(c[0], c[1], 8, 76, P.torso + 90) + solePlate(J, P.foot) + rect(132, 176, 6, 14, 'eq2'), front: padR(J.sh[0] - 2, J.sh[1] - 8, 14, 7, P.torso + 90) }; };
side('Hackenschmidt-Kniebeugen', ['Hackenschmidt-Kniebeugen (Hack Squat)'], QU, QUs, kfPose({ ...HACK, arm: [90, 90], T: SQT, kf: sledKf(HACK.hip, hackD, HACK.leg.to), post: hackArm }), hackEq);
// rückwärts: Gesicht zum Polster, Brust am Polster, Oberkörper nach vorn geneigt; der Schlitten läuft schräg nach vorn oben
// v465 (User): Fußplatte andersherum – mit Blick zur Maschine stehen die Fersen höher als die Zehen
const RHACK = { hip: [92, 132], torso: -58, leg: { to: [140, 168], bend: -1 }, foot: 16 }, rhD = d2(RHACK.torso), rhF = [-rhD[1], rhD[0]];
const rhPad = J => [J.sh[0] - rhD[0] * 15 + rhF[0] * 12, J.sh[1] - rhD[1] * 15 + rhF[1] * 12], RH_P0 = rhPad(pose3({ ...RHACK, arm: [90, 90] }));
side('Hackenschmidt rückwärts', ['Hackenschmidt rückwärts (Reverse Hack)'], QU, ['gesaess', 'beinbeuger'],
  kfPose({ ...RHACK, arm: [90, 90], T: SQT, kf: sledKf(RHACK.hip, rhD, RHACK.leg.to),
    post: Q => { const J = pose3({ ...Q, arm: [90, 90] }); return { ...Q, arm: hd(J.sh[0] + rhF[0] * 13 + rhD[0] * 3, J.sh[1] + rhF[1] * 13 + rhD[1] * 3, 1) }; } }),
  (J, P) => { const p = rhPad(J), q = [RH_P0[0] + rhF[0] * 7, RH_P0[1] + rhF[1] * 7];
    // v466 (User): Schiene bis zum Boden, Fußplatte auf dem Grundrahmen der Maschine (vorher frei stehend)
    const tF = (GY - 4 - q[1]) / rhD[1], F = [q[0] + rhD[0] * tF, GY - 4];
    return { back: ln2(F, [q[0] + rhD[0] * 96, q[1] + rhD[1] * 96], 'rail') + rect(F[0] - 6, GY - 5, 150 - F[0] + 6, 5, 'eq', 1.5) + rect(F[0] - 3, GY - 14, 6, 10, 'eq2') + solePlate(J, P.foot) + rect(139, 176, 7, 10, 'eq2'),
      front: padR(p[0], p[1], 8, 40, P.torso + 90) + padR(J.sh[0] + rhD[0] * 7, J.sh[1] + rhD[1] * 7, 14, 7, P.torso + 90) }; });
// v491 (User 2026-12-08): Sissy Squats an der Hackenschmidt. Rücken am Polster, Füße tief und eng auf der Platte, Fersen angehoben
// (nur der Ballen steht auf). Die Füße stehen auf der Verlängerung der Schiene: der Schlitten fährt direkt auf sie zu, die Knie
// wandern weit über die Zehen, die Hüfte bleibt offen (Oberschenkel fast in einer Linie mit dem Oberkörper).
const SHACK = { B: [110, 177], foot: -55, frac: .66 };
const shackA = ankleOnBall(SHACK.B, SHACK.foot), SHACK_HIP = [shackA[0] + hackD[0] * .995 * LEG_L, shackA[1] + hackD[1] * .995 * LEG_L];
// Standbild (u = 0) wie bei der Hackenschmidt unten: Schlitten so weit Richtung Füße, bis Hüfte–Knöchel nur noch frac × Beinlänge
const SHACK_LOW = slideTo(SHACK_HIP, [-hackD[0], -hackD[1]], shackA, SHACK.frac * LEG_L);
const SHACK_P = { hip: SHACK_LOW, torso: HACK.torso, leg: { to: shackA, bend: -1 }, foot: SHACK.foot, arm: [90, 90] };
const SHACK_C0 = hackC(pose3({ ...SHACK_P, hip: SHACK_HIP }));
side('Sissy Squats Hackenschmidt', ['Sissy Squats Hackenschmidt'], QU, [],
  kfPose({ ...SHACK_P, T: [.5, 1.3, .3, 1.1], kf: sledKf(SHACK_LOW, hackD, shackA, .995), post: hackArm }),
  (J, P) => { const c = hackC(J);
    return { back: hackRail(SHACK_C0) + padR(c[0], c[1], 8, 76, P.torso + 90) + padR(SHACK.B[0] + 8, SHACK.B[1] + 3, 44, 6, -22) + rect(132, 178, 6, 12, 'eq2'),
      front: padR(J.sh[0] - 2, J.sh[1] - 8, 14, 7, P.torso + 90) }; });
// Pendulum: das Rückenpolster hängt an einem Pendelarm (Drehpunkt hinten oben) und schwingt auf einem Bogen
const PEND = { hip: [102, 136], torso: -90, leg: { to: [146, 170], bend: -1 }, foot: -18 }, PEND_PIV = [-70, 96];
const rotAb = (p, c, a) => { const r = r2(a), x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * Math.cos(r) - y * Math.sin(r), c[1] + x * Math.sin(r) + y * Math.cos(r)]; };
const PEND_A = (() => { const f = a => { const h = rotAb(PEND.hip, PEND_PIV, a); return Math.hypot(h[0] - PEND.leg.to[0], h[1] - PEND.leg.to[1]) - .96 * LEG_L; };
  let lo = 0, hi = -45; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (f(m) < 0) lo = m; else hi = m; } return (lo + hi) / 2; })();
const pendPad = (J, P) => { const d = d2(P.torso), b = d2(P.torso - 90); return [J.hip[0] + d[0] * 28 + b[0] * 14, J.hip[1] + d[1] * 28 + b[1] * 14]; };
side('Pendulum Squat', ['Pendulum Squat'], QU, QUs,
  kfPose({ ...PEND, pa: 0, arm: [90, 90], T: SQT, kf: [[0, { pa: 0 }], [1, { pa: PEND_A }]],
    post: Q => { const R = { ...Q, hip: rotAb(PEND.hip, PEND_PIV, Q.pa), torso: PEND.torso + Q.pa }, d = d2(R.torso), f = [-d[1], d[0]], J = pose3({ ...R, arm: [90, 90] });
      return { ...R, arm: hd(J.sh[0] + f[0] * 9 - d[0] * 3, J.sh[1] + f[1] * 9 - d[1] * 3, -1) }; } }),
  (J, P) => { const c = pendPad(J, P);
    return { back: rect(4, 70, 6, GY - 70, 'eq2') + ln2(PEND_PIV, c, 'lever')
      + padR(c[0], c[1], 8, 76, P.torso + 90) + solePlate(J, P.foot) + rect(138, 178, 6, 12, 'eq2'), front: padR(J.sh[0] - 2, J.sh[1] - 8, 14, 7, P.torso + 90) }; });
/* Beinpresse: Standbild unten (Knie zur Brust). 45°: Fußplatte auf der Schiene; Maschine (Gewichtsblock): der Sitz fährt nach hinten;
   horizontal: liegend, Platte waagerecht weg; vertikal: auf dem Rücken, Platte senkrecht nach oben */
const legTo = (a, bend = -1) => ({ leg: { to: a, bend } });
const soleC = (an, a) => { const r = r2(a); return [an[0] + 6 * Math.cos(r) - 10.5 * Math.sin(r), an[1] + 6 * Math.sin(r) + 10.5 * Math.cos(r)]; };
const LP45 = { hip: [104, 152], torso: 210, farOff: [-2, -3], foot: -128, arm: hd(112, 166, 1) }, lp45D = d2(-45), LP45_A0 = [148, 122];
const lp45Kf = A0 => [[0, legTo(A0)], [1, legTo(slideTo(A0, lp45D, LP45.hip, .95 * LEG_L))]];
const LP45_C0 = soleC(LP45_A0, -128);
const lp45Back = () => padR(78, 148, 66, 9, 30) + rect(96, 160, 30, 8, 'pad', 3) + rect(104, 168, 6, 22, 'eq2')
  + ln2([LP45_C0[0] + lp45D[0] * 8 - lp45D[0] * 50, LP45_C0[1] + lp45D[1] * 8 - lp45D[1] * 50], [LP45_C0[0] + lp45D[0] * 150, LP45_C0[1] + lp45D[1] * 150], 'rail') + rect(146, 150, 6, 40, 'eq2');
const lp45Eq = (J, P) => { const c = soleC(J.ankle, P.foot); return { back: lp45Back() + pl([c[0] + lp45D[0] * 16, c[1] + lp45D[1] * 16], 15), front: solePlate(J, P.foot, 48) }; };
side('Beinpresse 45°', ['Beinpresse 45°'], QU, QUs, kfPose({ ...LP45, T: [.4, 1, .3, 1.1], kf: lp45Kf(LP45_A0) }), lp45Eq);
// einbeinig: nur das nahe Bein drückt, das andere ist angewinkelt und ruht
side('Beinpresse einbeinig', ['Beinpresse einbeinig'], QU, QUs, kfPose({ ...LP45, leg2: [-52, 72], foot2: 0, T: [.4, 1, .3, 1.1], kf: lp45Kf(LP45_A0) }), lp45Eq);
// Maschine mit Gewichtsblock: Platte fest, der Sitz fährt auf der Schiene nach hinten, der Block hebt sich
const LPS = { torso: -124, foot: -90, leg: { to: [172, 124], bend: -1 } }, LPS_H0 = [128, 144], LPS_H1 = slideTo(LPS_H0, [-1, 0], LPS.leg.to, .95 * LEG_L);
side('Beinpresse', ['Beinpresse'], QU, QUs,
  kfPose({ ...LPS, hip: LPS_H0, arm: [90, 90], T: [.4, 1, .3, 1.1], kf: [[0, { hip: LPS_H0 }], [1, { hip: LPS_H1 }]], post: Q => ({ ...Q, arm: hd(Q.hip[0] + 10, Q.hip[1] + 10, 1) }) }),
  (J, P) => { const d = d2(P.torso), b = d2(P.torso - 90), c = [J.hip[0] + d[0] * 27 + b[0] * 13, J.hip[1] + d[1] * 27 + b[1] * 13], lift = LPS_H0[0] - J.hip[0], top = 128 - lift;
    return { back: rect(8, 20, 30, 170, 'wall') + pulley([23, 26]) + ln2([23, 26], [23, top]) + ln2([23, 26], [c[0] - 10, c[1] - 30]) + rect(12, top, 22, 34, 'eq', 2) + rect(12, 166, 22, 24, 'eq', 2)
      + ln2([40, 172], [178, 172], 'rail') + rect(J.hip[0] - 16, J.hip[1] + 8, 40, 8, 'pad', 3) + rect(J.hip[0] - 2, J.hip[1] + 16, 6, 172 - J.hip[1] - 16, 'eq2') + padR(c[0], c[1], 8, 58, P.torso + 90)
      + rect(186, 90, 6, 100, 'eq2'), front: solePlate(J, P.foot, 48) }; });
// horizontal: fast liegend, Platte steht senkrecht und läuft waagerecht weg (Scheiben am Schlitten)
const LPH = { hip: [92, 156], torso: 198, farOff: [-2, -3], foot: -90, arm: hd(100, 170, 1) }, LPH_A0 = [136, 126];
const LPH_C0 = soleC(LPH_A0, -90);
side('Beinpresse horizontal', ['Beinpresse horizontal'], QU, QUs, kfPose({ ...LPH, T: [.4, 1, .3, 1.1], kf: [[0, legTo(LPH_A0)], [1, legTo(slideTo(LPH_A0, [1, 0], LPH.hip, .95 * LEG_L))]] }),
  (J, P) => { const c = soleC(J.ankle, P.foot);
    return { back: padR(56, 148, 70, 9, 18) + rect(84, 164, 34, 8, 'pad', 3) + rect(96, 172, 6, 18, 'eq2') + rect(40, 160, 6, 30, 'eq2') + ln2([LPH_C0[0] - 20, LPH_C0[1] + 4], [236, LPH_C0[1] + 4], 'rail')
      + rect(LPH_C0[0] - 4, LPH_C0[1] + 6, 6, GY - LPH_C0[1] - 6, 'eq2') + pl([c[0] + 15, c[1]], 15), front: solePlate(J, P.foot, 48) }; });
// vertikal: auf dem Rücken, Beine nach oben, die waagerechte Platte läuft in senkrechten Schienen
const LPV = { hip: [104, 172], torso: 180, farOff: [-2, -3], foot: 180, arm: hd(92, 182, 1) }, LPV_A0 = [114, 116];
const LPV_C0 = soleC(LPV_A0, 180);
side('Beinpresse vertikal', ['Beinpresse vertikal'], QU, QUs, kfPose({ ...LPV, T: [.4, 1, .3, 1.1], kf: [[0, legTo(LPV_A0)], [1, legTo(slideTo(LPV_A0, [0, -1], LPV.hip, .95 * LEG_L))]] }),
  (J, P) => { const c = soleC(J.ankle, P.foot);
    return { back: rect(24, 182, 112, 8, 'pad', 3) + ln2([LPV_C0[0] - 26, 2], [LPV_C0[0] - 26, 150], 'rail') + ln2([LPV_C0[0] + 26, 2], [LPV_C0[0] + 26, 150], 'rail')
      + pl([c[0], c[1] - 16], 15), front: solePlate(J, P.foot, 50) }; });
// Wadenheben an der Beinpresse: Beine fast gestreckt, nur die Füße drücken die Platte mit den Fußballen weg
const lpCalfPost = Q => { const an = slideTo(ankleOnBall(LP45_A0, Q.foot), lp45D, LP45.hip, .97 * LEG_L); return { ...Q, leg: { to: an, bend: -1 } }; };
side('Wadenheben an der Beinpresse', ['Wadenheben an der Beinpresse'], ['waden'], [],
  kfPose({ ...LP45, T: [.4, .8, .5, 1], kf: [[0, { foot: -100 }], [1, { foot: -146 }]], post: lpCalfPost }),
  (J, P) => { const o = ballOff(P.foot), B = [J.ankle[0] + o[0], J.ankle[1] + o[1]], c = [B[0] + lp45D[0] * 3 - .707 * 14, B[1] + lp45D[1] * 3 - .707 * 14];
    return { back: lp45Back() + pl([c[0] + lp45D[0] * 16, c[1] + lp45D[1] * 16], 15), front: padR(c[0], c[1], 48, 6, 45) }; });
// Beinstrecker: Standbild gestreckt, Start mit hängenden Unterschenkeln; das Polster vorn am Knöchel hängt am Hebel (Drehpunkt auf Kniehöhe)
const extEq = (J, P) => { const p = shinPad(J, -1); return { back: seat(76, 130, 140) + padR(80, 106, 8, 56, -10) + rect(122, 148, 6, 42, 'eq2') + ln2(J.knee, p, 'lever') + `<circle cx="${f1(J.knee[0])}" cy="${f1(J.knee[1])}" r="4" class="eq"/>`,
  front: `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="6" class="pad"/>` }; };
side('Beinstrecker', ['Beinstrecker'], QU, [], kfPose({ hip: [96, 132], torso: -100, arm: hd(104, 140, 1), T: [.4, .9, .5, 1.1], kf: [[0, { leg: [0, 6], foot: -80 }], [1, { leg: [0, 96], foot: 4 }]] }), extEq);
side('Beinstrecker einbeinig', ['Beinstrecker einbeinig'], QU, [], kfPose({ hip: [96, 132], torso: -100, leg2: [0, 96], foot2: 4, arm: hd(104, 140, 1), T: [.4, .9, .5, 1.1],
  kf: [[0, { leg: [0, 6], foot: -80 }], [1, { leg: [0, 96], foot: 4 }]] }), extEq);
/* Ausfallschritte: Hüfte frei, Füße per Gelenkrechnung (Knie nach vorn); das hintere Bein steht auf dem Fußballen (Ferse hoch) */
const LU_B2 = [81, 189.5];  // Fußballen hinten
const luHands = (Q, w) => w === 'hip' ? { ...Q, arm: hd(Q.hip[0] + 3, Q.hip[1] - 8, -1) } : w === 'bar' ? { ...Q, arm: sqPrep(Q) } : Q;
// nach vorn: aus dem Stand macht das nahe Bein einen Schritt nach vorn, runter, und drückt sich zurück in den Stand
const luFwd = (w, o = {}) => kfPose({ torso: -88, arm: [92, 90], st: 1, T: [.4, 1.6, .25, 1.4],
  kf: [[0, { hip: [112, 133], leg: { to: [152, 182], bend: -1 }, foot: 0, foot2: 40 }], [.35, { hip: [110, 104], leg: { to: [152, 182], bend: -1 }, foot: 0, foot2: 28 }],
    [.7, { hip: [84, 100], leg: { to: [108, 168], bend: -1 }, foot: 8, foot2: 4 }], [1, { hip: [74, 99], leg: { to: [80, 182], bend: -1 }, foot: 0, foot2: 0 }]],
  post: Q => luHands({ ...Q, leg2: { to: ankleOnBall(LU_B2, Q.foot2), bend: -1 } }, w), ...o });
const dbHands = J => ({ farFront: dbLong([J.hand2[0] - 3, J.hand2[1] - 2]), front: dbLong(J.hand) });
side('Ausfallschritte, Kurzhanteln', ['Ausfallschritte Kurzhantel'], QU, QUs, luFwd(), dbHands);
side('Ausfallschritte Eigengewicht', ['Ausfallschritte Eigengewicht'], QU, QUs, luFwd('hip'), () => ({}));
side('Ausfallschritte, Langhantel', ['Ausfallschritte Langhantel'], QU, QUs, luFwd('bar'), (J, P) => barB(J, P));
// rückwärts: das vordere Bein bleibt stehen, das hintere geht einen Schritt zurück und wieder nach vorn
const luBack = (w, o = {}) => kfPose({ torso: -88, arm: [92, 90], leg: { to: [150, 182], bend: -1 }, foot: 0, st: 1, T: [.4, 1.5, .25, 1.4],
  kf: [[0, { hip: [110, 133], leg2: { to: ankleOnBall(LU_B2, 40), bend: -1 }, foot2: 40 }], [.35, { hip: [112, 104], leg2: { to: ankleOnBall(LU_B2, 28), bend: -1 }, foot2: 28 }],
    [.7, { hip: [134, 100], leg2: { to: [112, 168], bend: -1 }, foot2: 8 }], [1, { hip: [140, 99], leg2: { to: [136, 182], bend: -1 }, foot2: 0 }]],
  post: Q => luHands(Q, w), ...o });
side('Ausfallschritte rückwärts', ['Ausfallschritte rückwärts'], QU, QUs, luBack(), dbHands);
// Sandsack: rückwärts, der Sack wird vor der Brust umarmt
const bagC = (J, P) => { const d = d2(P.torso), f = [-d[1], d[0]]; return [J.sh[0] - d[0] * 16 + f[0] * 17, J.sh[1] - d[1] * 16 + f[1] * 17]; };
side('Ausfallschritte Sandsack', ['Sandsack-Ausfallschritte (Sandbag Lunges)'], QU, QUs,
  luBack('bag', { post: Q => { const c = bagC(pose3({ ...Q, arm: [90, 90] }), Q); return { ...Q, arm: hd(c[0] + 4, c[1] - 2, 1) }; } }),
  (J, P) => { const c = bagC(J, P); return { mid: padR(c[0], c[1], 18, 30, P.torso + 90, 'eq2') }; });
// gehend: die Kamera folgt der Figur (Bodenmarken laufen mit); zwei Schritte, dann beginnt die Schleife nahtlos von vorn
const WL = (a, b, g, hy, fa, fb) => ({ hip: [110, hy], leg: { to: a, bend: -1 }, leg2: { to: b, bend: -1 }, foot: fa, foot2: fb, g });
side('Ausfallschritte gehend', ['Ausfallschritte gehend'], QU, QUs,
  kfPose({ torso: -88, arm: [92, 90], st: 0, T: [.3, 4.2, 0, 0],
    kf: [[0, WL([150, 182], ankleOnBall([88, 189.5], 40), 0, 133, 0, 40)], [.25, WL([110, 182], [120, 160], 40, 100, 0, 10)], [.5, WL(ankleOnBall([88, 189.5], 40), [150, 182], 80, 133, 40, 0)],
      [.75, WL([120, 160], [110, 182], 120, 100, 10, 0)], [1, WL([150, 182], ankleOnBall([88, 189.5], 40), 160, 133, 0, 40)]] }),
  (J, P) => ({ back: floorTicks(P.g), ...dbHands(J) }));
// Multipresse: stehender Ausfallschritt (Split Squat), Füße bleiben, die Stange läuft senkrecht in der Führung
const LUM = kfPose({ torso: -88, leg: { to: [150, 182], bend: -1 }, leg2: { to: ankleOnBall(LU_B2, 40), bend: -1 }, foot: 0, arm: [90, 90], T: [.4, 1, .25, .9],
  kf: [[0, { hip: [108, 133], foot2: 40 }], [1, { hip: [108, 105], foot2: 28 }]], post: Q => ({ ...Q, leg2: { to: ankleOnBall(LU_B2, Q.foot2), bend: -1 }, arm: sqPrep(Q) }) });
const LUM_X = barAt(pose3(LUM), LUM)[0];
side('Ausfallschritte, Multipresse', ['Ausfallschritte Multipresse'], QU, QUs, LUM, (J, P) => { const b = barB(J, P); return { back: rails(LUM_X) + b.back, front: b.front }; });
// Bulgarian Split Squat: hinterer Fuß mit dem Spann auf der Bank, Hüfte gerade runter und hoch
const BSS = { torso: -84, leg: { to: [146, 182], bend: -1 }, leg2: { to: [46, 140], bend: -1 }, foot: 0, foot2: 185, T: [.4, 1, .25, 1], kf: [[0, { hip: [104, 132] }], [1, { hip: [112, 108] }]] };
side('Bulgarian Split Squats', ['Bulgarian Split Squats'], QU, QUs, kfPose({ ...BSS, arm: [92, 90] }), J => ({ back: box(10, 146, 44), ...dbHands(J) }));
side('Bulgarian Split Squats ohne Gewicht', ['Bulgarian Split Squats ohne Gewicht'], QU, QUs, kfPose({ ...BSS, arm: [90, 90], post: Q => luHands(Q, 'hip') }), () => ({ back: box(10, 146, 44) }));
// Step-ups: nahes Bein auf der Box, hochdrücken bis in den Stand auf der Box, das hintere Knie kommt nach vorn (verkleinert, damit der Kopf im Bild bleibt)
side('Step-ups', ['Step-ups'], QU, QUs, kfPose({ torso: -84, arm: [92, 90], zoom: .84, st: 1, T: [.4, 1.1, .3, 1.1], leg: { to: [140, 148], bend: -1 },
  kf: [[0, { hip: [138, 66], leg2: { to: [150, 118], bend: -1 }, foot2: 20, torso: -88 }], [.5, { hip: [124, 88], leg2: { to: [110, 170], bend: -1 }, foot2: 30, torso: -80 }],
    [1, { hip: [100, 100], leg2: { to: [96, 182], bend: -1 }, foot2: 0, torso: -80 }]] }), J => ({ back: box(120, 156, 52), ...dbHands(J) }));
// einbeinig (Pistol): das freie Bein vorn, Arme nach vorn; Gleichgewicht über den Körperschwerpunkt
side('Einbeinige Kniebeugen', ['Einbeinige Kniebeugen (Pistol Squats)'], QU, QUs,
  kfPose({ ankle: [118, 182], torso: -50, arm: [0, 0], T: [.4, 1.2, .25, 1.1], kf: sqKf([-4, 120], SQ_TOPL, { leg2: [-8, -8], arm: [-2, -2], lx: 124 }, { leg2: [64, 70], arm: [70, 72], lx: 121 }),
    post: Q => balTorso(Q, comPt, Q.lx) }), () => ({}));
// zum Stuhl: einbeinig hinsetzen auf einen Stuhl hinter sich (weniger tief)
const CHAIR_P = kfPose({ ankle: [120, 182], torso: -50, arm: [0, 0], T: [.4, 1.1, .3, 1.1], kf: sqKf([14, 108], SQ_TOPL, { leg2: [4, 30], arm: [-2, -2], lx: 121 }, { leg2: [64, 70], arm: [70, 72], lx: 121 }),
  post: Q => balTorso(Q, comPt, Q.lx) }), CHAIR_H = pose3(CHAIR_P).hip;
side('Einbeinige Kniebeugen zum Stuhl', ['Einbeinige Kniebeugen zum Stuhl'], QU, QUs, CHAIR_P,
  () => ({ back: rect(CHAIR_H[0] - 40, CHAIR_H[1] + 11, 40, 5, 'pad', 2) + rect(CHAIR_H[0] - 40, CHAIR_H[1] - 40, 5, GY - CHAIR_H[1] + 40, 'eq2') + rect(CHAIR_H[0] - 6, CHAIR_H[1] + 16, 4, GY - CHAIR_H[1] - 16, 'eq2') }));
// Shrimp: das freie Bein ist hinten angewinkelt, unten setzt das Knie fast auf
side('Shrimp Squats', ['Shrimp Squats'], QU, QUs,
  kfPose({ ankle: [118, 182], torso: -50, arm: [0, 0], foot2: 60, T: [.4, 1.1, .25, 1.1], kf: sqKf([4, 122], SQ_TOPL, { leg2: [112, 200], arm: [-2, -2], lx: 118 }, { leg2: [98, 186], arm: [40, 44], lx: 121 }),
    post: Q => balTorso(Q, comPt, Q.lx) }), () => ({}));
side('Wandsitzen', ['Wandsitzen (Wall Sit)'], QU, QUs, { hip: [66, 140], torso: -90, leg: [0, 90], arm: hd(100, 132, 1) }, () => ({ back: wall(46) }));
// ---------- Beinbeuger ----------
const HA = ['beinbeuger'], HAs = ['gesaess', 'waden'];
// liegend: Standbild gebeugt, Start mit gestrecktem Bein; Polster hinten am Knöchel, Hebel mit Drehpunkt auf Kniehöhe
const curlPad = (J, side = 1) => { const p = shinPad(J, side); return { lev: ln2(J.knee, p, 'lever') + `<circle cx="${f1(J.knee[0])}" cy="${f1(J.knee[1])}" r="4" class="eq"/>`, pad: `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="6" class="pad"/>` }; };
side('Beinbeuger liegend', ['Beinbeuger liegend'], HA, HAs, kfPose({ hip: [90, 106], torso: -4, arm: hd(162, 122, -1), T: [.4, .9, .4, 1.2], kf: [[0, { leg: [180, 286], foot: 210 }], [1, { leg: [180, 176], foot: 100 }]] }),
  J => { const c = curlPad(J); return { back: padR(110, 124, 120, 9, -2) + rect(70, 128, 6, 62, 'eq2') + rect(150, 126, 6, 64, 'eq2') + c.lev, front: c.pad }; });
// stehend einbeinig: Hüfte am Polster, Standbein gestreckt, der Unterschenkel des nahen Beins beugt sich nach hinten hoch
side('Beinbeuger stehend einbeinig', ['Beinbeuger stehend einbeinig'], HA, HAs,
  kfPose({ hip: [100, 99], torso: -82, leg2: { to: [96, 182], bend: -1 }, foot2: 0, arm: hd(146, 96, 1), T: [.4, .9, .4, 1.2], kf: [[0, { leg: [96, 206], foot: 116 }], [1, { leg: [96, 94], foot: 4 }]] }),
  J => { const c = curlPad(J); return { back: rect(150, 40, 8, 150, 'eq2') + rect(132, 186, 40, 4, 'eq') + padR(130, 72, 8, 30, 8) + ln2([140, 96], [152, 96], 'barS') + c.lev, front: c.pad + rect(J.knee[0] + 4, J.knee[1] - 22, 7, 16, 'pad', 3) }; });
// Band in Bauchlage: auf der Matte, Band vom Knöchel zu einem tiefen Anker hinter den Füßen
side('Beinbeuger Band', ['Beinbeuger Band (Bauchlage)'], HA, HAs, kfPose({ hip: [100, 179], torso: -2, arm: [-4, -2], T: [.4, .9, .4, 1.2], kf: [[0, { leg: [181, 286], foot: 210 }], [1, { leg: [181, 177], foot: 100 }]] }),
  J => ({ back: mat() + rect(10, 164, 7, 26, 'eq2'), front: band([16, 170], J.ankle) }));
// sitzend: Beine vorn, das Polster hinter dem Knöchel drückt nach unten-hinten, das Oberschenkelpolster hält die Beine auf dem Sitz
side('Beinbeuger sitzend', ['Beinbeuger sitzend'], HA, HAs, kfPose({ hip: [92, 132], torso: -98, arm: hd(112, 142, 1), T: [.4, .9, .4, 1.2], kf: [[0, { leg: [0, 112], foot: 22 }], [1, { leg: [0, 4], foot: -86 }]] }),
  J => { const c = curlPad(J); return { back: seat(72, 126, 140) + padR(76, 106, 8, 56, -8) + c.lev, front: c.pad + rect(J.knee[0] - 20, J.knee[1] - 18, 24, 7, 'pad', 3) }; });
// rumänisches Kreuzheben: Hüfte nach hinten, Knie leicht gebeugt; die Stange bleibt senkrecht über dem Mittelfuß (Arme hängen von der Schulter dorthin)
const rdlPost = (lx, two = false) => Q => { const J = pose3({ ...Q, arm: [90, 90] }), L = .97 * ARM3, dx = lx - J.sh[0], y = J.sh[1] + Math.sqrt(Math.max(0, L * L - dx * dx));
  return { ...Q, arm: hd(lx, y, 1), arm2: hd(lx - (two ? 0 : 3), y, 1) }; };
const RDL_KF = sqKf([60, 98], [86, 93], { torso: -22 }, { torso: -86 });
side('Kreuzheben rumänisch, Langhantel', ['Kreuzheben rumänisch (Langhantel)'], HA, ['gesaess', 'ruecken_unten'], kfPose({ ankle: [126, 182], torso: -22, arm: [90, 90], T: [.4, 1.2, .3, 1], kf: RDL_KF, post: rdlPost(131) }), J => ({ front: pl(J.hand) }));
// gestreckte Beine: Knie fast durchgestreckt, der Oberkörper geht bis waagerecht (tiefer als beim rumänischen)
side('Kreuzheben gestreckte Beine', ['Kreuzheben gestreckte Beine'], HA, ['gesaess', 'ruecken_unten'],
  kfPose({ ankle: [126, 182], torso: -4, arm: [90, 90], T: [.4, 1.2, .3, 1], kf: sqKf([82, 92], [88, 91], { torso: 2 }, { torso: -86 }), post: rdlPost(130) }), J => ({ front: pl(J.hand) }));
side('Kreuzheben rumänisch, Kurzhanteln', ['Kreuzheben rumänisch (Kurzhantel)'], HA, ['gesaess', 'ruecken_unten'], kfPose({ ankle: [126, 182], torso: -22, arm: [90, 90], T: [.4, 1.2, .3, 1], kf: RDL_KF, post: rdlPost(132) }),
  J => ({ farFront: dbEnd([J.hand2[0] - 3, J.hand2[1] - 2], 7), front: dbEnd(J.hand, 7) }));
// Kettlebell: eine Kugel mit beiden Händen zwischen den Beinen
side('Kreuzheben rumänisch, Kettlebell', ['Kreuzheben rumänisch (Kettlebell)'], HA, ['gesaess', 'ruecken_unten'], kfPose({ ankle: [126, 182], torso: -22, arm: [90, 90], T: [.4, 1.2, .3, 1], kf: RDL_KF, post: rdlPost(128, true) }),
  J => ({ front: kb([J.hand[0], J.hand[1] + 1]) }));
// einbeinig: Standbein leicht gebeugt, das freie Bein geht nach hinten in einer Linie mit dem Oberkörper; Kurzhantel in der nahen Hand
side('Kreuzheben einbeinig', ['Kreuzheben rumänisch einbeinig (Kurzhantel)'], HA, ['gesaess'],
  kfPose({ hip: [110, 100], leg: { to: [114, 182], bend: -1 }, arm: [92, 90], foot2: 100, T: [.4, 1.2, .3, 1.1],
    kf: [[0, { hip: [108, 101], torso: -6, leg2: [176, 178], foot2: 100, arm: [92, 90] }], [1, { hip: [112, 98], torso: -88, leg2: [96, 100], foot2: 10, arm: [92, 90] }]] }), J => ({ front: dbEnd(J.hand, 7) }));
// Nordic: kniend, Fersen unter dem Polster; der Körper kippt als gerade Linie um die Knie langsam nach vorn, die Hände fangen ab
const NOR_K = [90, 182];
side('Nordic Hamstring Curls', ['Nordic Hamstring Curls'], HA, ['gesaess'],
  kfPose({ hip: [111, 145], torso: -58, leg: [120, 180], foot: 180, arm: [70, 40], T: [.4, 2.4, .3, 1.2], kf: [[0, { lean: 56, arm: [62, 70] }], [1, { lean: 0, arm: [100, -64] }]],
    post: Q => { const th = 90 + Q.lean, k = d2(th); return { ...Q, leg: [th, 180], hip: [NOR_K[0] - k[0] * L2.thigh, NOR_K[1] - k[1] * L2.thigh], torso: -90 + Q.lean }; } }),
  J => ({ back: rect(36, 182, 70, 8, 'pad', 3), front: `<circle cx="${f1(J.ankle[0] - 2)}" cy="${f1(J.ankle[1] - 8)}" r="5" class="pad"/>` }));
// Handtuch: Rückenlage, Hüfte oben, die Fersen ziehen das Handtuch zum Po (Schultern bleiben am Boden)
side('Beincurls am Boden', ['Beincurls am Boden (Handtuch)'], HA, ['gesaess'],
  kfPose({ hip: [120, 148], torso: 150, farOff: [-2, -3], arm: [0, 0], T: [.4, .9, .4, 1.1], kf: [[0, { hip: [122, 146], leg: { to: [154, 180], bend: -1 }, foot: -66 }], [1, { hip: [104, 170], leg: { to: [196, 181], bend: -1 }, foot: -82 }]],
    post: Q => { const t = 180 - Math.asin(Math.max(-1, Math.min(1, (179 - Q.hip[1]) / L2.torso))) * 180 / Math.PI, R = { ...Q, torso: t }, J = pose3({ ...R, arm: [90, 90] });
      return { ...R, arm: hd(J.sh[0] + 52, 185, -1) }; } }),
  J => ({ back: mat(), front: rect(J.ankle[0] - 6, GY - 5, 24, 4, 'pad', 1.5) }));
// ---------- Gesäß ----------
const GL = ['gesaess'], GLs = ['beinbeuger', 'quadrizeps'];
/* v462 Etappe 4 (User 2026-12-03): Hüfte und Rumpf bewegt, jede Variante mit eigenem Bild.
   Hip Thrust / Glute Bridge: die Schultern liegen fest (S), die Hüfte läuft auf einem Bogen um die Schultern, die Füße stehen fest. Standbild oben, Start unten */
const thrust = (S, ank, tTop, tBot, post) => kfPose({ torso: tTop, arm: [90, 90], farOff: [-2, -3], T: [.4, .8, .5, 1], kf: [[0, { torso: tTop }], [1, { torso: tBot }]],
  post: Q => { const d = d2(Q.torso), R = { ...Q, hip: [S[0] - d[0] * L2.torso, S[1] - d[1] * L2.torso], leg: { to: ank, bend: -1 } }; return post ? post(R) : R; } });
const HT_S = [88, 126], HT_A = [172, 182];
const htBar = J => [J.hip[0], J.hip[1] - 17], htHands = R => ({ ...R, arm: hd(R.hip[0] - 5, R.hip[1] - 15, 1) });
side('Hip Thrust', ['Hip Thrust Langhantel'], GL, GLs, thrust(HT_S, HT_A, 180, 216, htHands), J => ({ back: benchFlat(36, 92, 140), front: pl(htBar(J)) }));
// Maschine: Polster über der Hüfte am Hebelarm, Drehpunkt vorn unten
side('Hip Thrust Maschine', ['Hip Thrust Maschine'], GL, GLs, thrust(HT_S, HT_A, 180, 216, R => ({ ...R, arm: hd(R.hip[0] - 18, R.hip[1] + 6, 1) })),
  J => ({ back: benchFlat(36, 92, 140) + rect(176, 150, 8, 40, 'eq2') + `<circle cx="180" cy="150" r="5" class="eq"/>`, front: ln2([180, 150], [J.hip[0] - 4, J.hip[1] - 12], 'lever') + padR(J.hip[0], J.hip[1] - 12, 30, 9, 0) + pl([158, 150 + (J.hip[1] - 150) * .3], 13) }));
// Multipresse: Stange in der senkrechten Führung über der Hüfte
const HT_RX = 138;
side('Hip Thrust Multipresse', ['Hip Thrust Multipresse'], GL, GLs, thrust(HT_S, HT_A, 180, 216, R => ({ ...R, arm: hd(HT_RX - 5, R.hip[1] - 15, 1) })),
  J => ({ back: benchFlat(36, 92, 140) + rails(HT_RX), front: pl([HT_RX, J.hip[1] - 17], 15) }));
side('Hip Thrust Kurzhantel', ['Hip Thrust Kurzhantel'], GL, GLs, thrust(HT_S, HT_A, 180, 216, R => ({ ...R, arm: hd(R.hip[0] - 3, R.hip[1] - 12, 1) })), J => ({ back: benchFlat(36, 92, 140), front: dbLong([J.hip[0], J.hip[1] - 10]) }));
// am Sofa: Schultern an der Sofakante, ohne Gewicht, Arme seitlich auf dem Sofa
side('Hip Thrust am Sofa', ['Hip Thrust am Sofa'], GL, GLs, thrust(HT_S, HT_A, 180, 216, R => ({ ...R, arm: hd(64, 128, -1) })),
  () => ({ back: rect(8, 130, 86, 26, 'pad', 6) + rect(8, 96, 22, 60, 'pad', 6) + rect(14, 156, 6, 34, 'eq2') + rect(80, 156, 6, 34, 'eq2') }));
// Glute Bridge: am Boden, Schulterblätter bleiben liegen
const GB_S = [90, 176], GB_A = [168, 182];
const gbArms = R => { const J = pose3({ ...R, arm: [90, 90] }); return { ...R, arm: hd(J.sh[0] + 38, 186, -1) }; };
side('Glute Bridge', ['Glute Bridge'], GL, GLs, thrust(GB_S, GB_A, 152, 178, gbArms), () => ({ back: mat() }));
// einbeinig: das freie Bein bleibt gestreckt in einer Linie mit dem Oberkörper
side('Glute Bridge einbeinig', ['Glute Bridge einbeinig'], GL, GLs, thrust(GB_S, GB_A, 152, 178, R => ({ ...gbArms(R), leg2: [R.torso - 180, R.torso - 180], foot2: R.torso - 250 })), () => ({ back: mat() }));
// Kickbacks: Oberkörper vorgeneigt, das Standbein bleibt, das nahe Bein streckt sich nach hinten oben. Standbild hinten oben, Start unter der Hüfte
const KB_KF = [[0, { leg: [160, 150], foot: 188 }], [1, { leg: [98, 116], foot: 154 }]];
const KICK = { hip: [114, 104], torso: -64, leg2: ft(116), arm: hd(176, 90, 1), T: [.4, .8, .4, 1], kf: KB_KF };
side('Gesäß-Kickbacks', ['Gesäß-Kickbacks Kabelzug'], GL, ['beinbeuger'], kfPose(KICK), J => ({ back: tower(190) + pulley([188, 178]), front: ln2([188, 178], J.ankle) }));
// Gesäßmaschine: Brust- und Unterarmpolster, der Fuß drückt die Platte am Hebel nach hinten oben
side('Gesäßmaschine', ['Gesäßmaschine (Glute Kickback)'], GL, ['beinbeuger'], kfPose({ ...KICK, torso: -40, hip: [112, 106], arm: [70, -20], kf: [[0, { leg: [166, 160], foot: 250 }], [1, { leg: [96, 122], foot: 212 }]] }),
  (J, P) => { const c = soleC(J.ankle, P.foot); return { back: padR(150, 92, 40, 9, -40) + rect(150, 100, 7, 90, 'eq2') + rect(170, 186, 30, 4, 'eq') + `<circle cx="100" cy="112" r="5" class="eq"/>` + ln2([100, 112], c, 'lever'),
    front: solePlate(J, P.foot, 30) }; });
// Band, Vierfüßlerstand: Band von den Händen um den Fuß, das Bein streckt sich nach hinten bis waagerecht
side('Kickbacks Band', ['Kickbacks Band (Gesäß)'], GL, ['beinbeuger'],
  kfPose({ hip: [96, 140], torso: -4, leg2: [92, 180], foot2: 180, T: [.4, .8, .4, 1], kf: [[0, { leg: [184, 176], foot: 244 }], [1, { leg: [104, 186], foot: 270 }]],
    post: Q => { const J = pose3({ ...Q, arm: [90, 90] }); return { ...Q, arm: hd(J.sh[0] + 2, 186, 1) }; } }),
  J => ({ back: mat(), front: band(J.hand, J.ankle) }));
// seitlich und diagonal am Kabel (von hinten): das Bein geht zur Seite bzw. schräg nach hinten außen (zur Kamera, verkürzt)
const KBK = { view: 'back', at: [118, 190], s: .72, armR: [10, 0], armL: [48, 8], legL: [0, 0] };
fb('Gesäß-Kickbacks seitlich', ['Gesäß-Kickbacks Kabelzug seitlich'], GL, ['abduktoren'], kfPose({ ...KBK, legR: [36, -6, .95], T: [.4, .8, .4, 1], kf: [[0, { legR: [36, -6, .95, 1] }], [1, { legR: [2, 0, 1, 1] }]] }),
  J => ({ back: tower(14) + pulley([26, 182]), front: ln2([26, 182], J.footR) }));
// v465 (User): Gesäß-Kickbacks diagonal gestrichen
// ---------- Waden ----------
/* v461: Wadenheben – der Fußballen steht fest auf der Kante, die Ferse geht unter die Kante und hoch; die Hüfte bleibt über dem Ballen,
   die gestreckten Beine heben und senken den Körper. Standbild oben, Start unten */
const calfPost = (B, hx, both = true, extra) => Q => { const a = ankleOnBall(B, Q.foot), dx = hx - a[0], R = { ...Q, hip: [hx, a[1] - Math.sqrt(Math.max(0, (.995 * LEG_L) ** 2 - dx * dx))], leg: { to: a, bend: -1 } };
  if (both) R.foot2 = Q.foot; return extra ? extra(R) : R; };
const CALF = { torso: -90, arm: [92, 90], T: [.4, .8, .5, 1], kf: [[0, { foot: 34 }], [1, { foot: -16 }]] };
side('Wadenheben stehend', ['Wadenheben stehend'], ['waden'], [], kfPose({ ...CALF, post: calfPost([116, 178], 112) }), J => ({ back: box(114, 178, 40), ...dbHands(J) }));
// v465 (User): stehende Wadenmaschine – Schulterpolster am Hebel, Fußballen auf der Kante
side('Wadenheben Maschine', ['Wadenheben Maschine'], ['waden'], [], kfPose({ ...CALF, post: calfPost([116, 178], 112, true, R => { const J = pose3({ ...R, arm: [90, 90] }); return { ...R, arm: hd(J.sh[0] + 6, J.sh[1] - 8, -1) }; }) }),
  J => ({ back: box(114, 178, 40) + rect(56, 20, 8, 170, 'eq2') + rect(46, 186, 28, 4, 'eq') + ln2([60, J.sh[1] - 6], [J.sh[0] - 4, J.sh[1] - 6], 'lever'),
    front: padR(J.sh[0] + 1, J.sh[1] - 6, 20, 7, 0) }));
// einbeinig: das freie Bein hinten angewinkelt, Kurzhantel in der nahen Hand, die andere Hand an der Wand
side('Wadenheben einbeinig', ['Wadenheben einbeinig'], ['waden'], [], kfPose({ ...CALF, leg2: [96, 172], foot2: 70, arm2: hd(170, 92, 1), post: calfPost([116, 178], 112, false) }),
  J => ({ back: box(114, 178, 40) + wall(174), front: dbLong(J.hand) }));
// Multipresse: Stange auf dem Rücken in der Führung, auf einem Block
const CALF_SM = kfPose({ ...CALF, post: calfPost([108, 176], 104, true, R => ({ ...R, arm: sqPrep(R) })) }), CALF_SMX = barAt(pose3(CALF_SM), CALF_SM)[0];
side('Wadenheben Multipresse', ['Wadenheben Multipresse'], ['waden'], [], CALF_SM, (J, P) => { const b = barB(J, P); return { back: rails(CALF_SMX) + box(106, 176, 50) + b.back, front: b.front }; });
// Hackenschmidt: Rücken am Polster, Fußballen auf der Plattenkante; der Schlitten fährt mit dem ganzen Körper die Schiene entlang
const HCALF_B = [136, 176];
const hcPost = Q => { const a = ankleOnBall(HCALF_B, Q.foot), L = .995 * LEG_L, R = { ...Q, foot2: Q.foot, leg: { to: a, bend: -1 }, hip: [a[0] - hackD[0] * -L, a[1] - hackD[1] * -L] };
  return hackArm(R); };
const HCALF = kfPose({ torso: HACK.torso, arm: [90, 90], T: CALF.T, kf: [[0, { foot: 12 }], [1, { foot: -36 }]], post: hcPost }), HCALF_C0 = hackC(pose3(HCALF));
side('Wadenheben Hackenschmidt', ['Wadenheben Hackenschmidt'], ['waden'], [], HCALF,
  (J, P) => { const c = hackC(J); return { back: hackRail(HCALF_C0) + padR(c[0], c[1], 8, 76, P.torso + 90)
    + padR(HCALF_B[0] + 6, HCALF_B[1] + 3, 40, 6, -22) + rect(134, 180, 6, 10, 'eq2'), front: padR(J.sh[0] - 2, J.sh[1] - 8, 14, 7, P.torso + 90) }; });
// an der Treppe: auf der untersten Stufe, eine Hand am Geländer, ohne Gewicht
const STAIR = `<path d="M114,${GY} L114,178 L150,178 L150,164 L186,164 L186,150 L222,150 L222,136 L240,136 L240,${GY} Z" class="eq2"/>`;
side('Wadenheben an der Treppe', ['Wadenheben an der Treppe'], ['waden'], [], kfPose({ ...CALF, arm2: hd(152, 94, 1), post: calfPost([116, 178], 112) }),
  () => ({ back: STAIR + ln2([96, 104], [240, 60], 'barS') + rect(98, 104, 4, 74, 'eq3') + rect(204, 70, 4, 80, 'eq3') }));
// sitzend: Polster auf den Knien, der Hebel hebt sich mit; Ballen auf dem Block
const SCALF_B = [146, 178];
side('Wadenheben sitzend', ['Wadenheben sitzend'], ['waden'], [], kfPose({ hip: [96, 132], torso: -88, arm: hd(130, 128, 1), T: CALF.T, kf: [[0, { foot: 32 }], [1, { foot: -18 }]],
  post: Q => ({ ...Q, leg: { to: ankleOnBall(SCALF_B, Q.foot), bend: -1 } }) }),
  J => ({ back: seat(74, 118, 140) + box(144, 178, 36) + ln2([J.knee[0] + 4, J.knee[1] - 12], [196, 170], 'lever') + rect(193, 166, 6, 24, 'eq2'), front: rect(J.knee[0] - 16, J.knee[1] - 16, 30, 8, 'pad', 3) }));
// ---------- Unterer Rücken ----------
const LB = ['ruecken_unten'], LBs = ['gesaess', 'beinbeuger', 'trapez'];
/* v462: Kreuzheben – die Stange läuft senkrecht über dem Mittelfuß (x = lx), die Arme hängen gestreckt; der Oberkörper wird je Bild so geneigt,
   dass die Hände genau auf Stangenhöhe by sind. Beine über Stützstellen. */
const hangY = (Q, lx) => { const J = pose3({ ...Q, arm: [90, 90] }), L = .97 * ARM3, dx = lx - J.sh[0]; return Math.abs(dx) > L ? Infinity : J.sh[1] + Math.sqrt(L * L - dx * dx); };
const dlSolve = (Q, lx) => { let lo = -94, hi = -2; for (let i = 0; i < 32; i++) { const m = (lo + hi) / 2; if (hangY({ ...Q, torso: m }, lx) < Q.by) lo = m; else hi = m; }
  const R = { ...Q, torso: (lo + hi) / 2 }, y = Math.min(hangY(R, lx), 999); return { ...R, arm: hd(lx, y, 1), arm2: hd(lx - 3, y, 1) }; };
const dlPost = lx => Q => dlSolve(Q, lx);
const DL_T = [.5, 1.1, .4, 1.3], BAR_FLOOR = GY - PLATE;
const dlKf = (legB, legT, byB, byT = 100, mid) => [[0, { leg: legB, by: byB }], ...(mid ? [[.45, mid]] : []), [1, { leg: legT, by: byT }]];
side('Kreuzheben', ['Kreuzheben'], LB, LBs, kfPose({ ankle: [122, 182], torso: -30, arm: [90, 90], st: 0, T: DL_T, kf: dlKf([24, 108], [88, 92], BAR_FLOOR, 100, { leg: [60, 98], by: 140 }), post: dlPost(128) }), J => ({ front: pl(J.hand) }));
// Sumo: Schienbeine fast senkrecht, Hüfte tiefer und näher an der Stange, Oberkörper aufrechter (breiter Stand, Hände zwischen den Knien)
side('Kreuzheben Sumo', ['Kreuzheben Sumo'], LB, LBs, kfPose({ ankle: [122, 182], torso: -40, arm: [90, 90], st: 0, T: DL_T, kf: dlKf([4, 96], [88, 92], BAR_FLOOR, 100, { leg: [50, 94], by: 140 }), post: dlPost(126) }),
  J => ({ front: pl(J.hand) }));
// Trap Bar: man steht in der Sechseckstange, die Griffe liegen seitlich am Körper; mehr Kniebeugung, aufrechter
const trapBar = h => ({ back: ln2([h[0] - 26, h[1]], [h[0] + 26, h[1]], 'barS'), front: rect(h[0] - 3, h[1] - 6, 6, 12, 'eq', 2) + pl([h[0] + 2, h[1]], 20) });
side('Kreuzheben Trap Bar', ['Kreuzheben Trap Bar'], LB, LBs, kfPose({ ankle: [124, 182], torso: -40, arm: [90, 90], st: 0, T: DL_T, kf: dlKf([12, 112], [88, 92], GY - 20, 100, { leg: [56, 100], by: 140 }), post: dlPost(122) }),
  J => trapBar(J.hand));
// Defizit: auf einer erhöhten Platte, die Stange liegt tiefer als die Füße – unten mehr Knie- und Hüftbeugung
side('Kreuzheben Defizit', ['Kreuzheben Defizit'], LB, LBs, kfPose({ ankle: [122, 174], torso: -30, arm: [90, 90], st: 0, T: DL_T, kf: dlKf([14, 112], [88, 92], BAR_FLOOR, 92, { leg: [56, 100], by: 132 }), post: dlPost(128) }),
  J => ({ back: rect(96, 182, 52, 8, 'eq2', 2), front: pl(J.hand) }));
// Rack Pulls: die Stange startet auf den Ablagen im Rack auf Kniehöhe
side('Rack Pulls', ['Rack Pulls'], LB, LBs, kfPose({ ankle: [122, 182], torso: -40, arm: [90, 90], st: 0, T: DL_T, kf: dlKf([70, 98], [88, 92], 140), post: dlPost(128) }),
  J => ({ back: rect(160, 30, 6, 160, 'eq2') + rect(118, 142, 46, 5, 'eq2'), front: pl(J.hand) }));
// Hyperextensions: Hüfte am Polster, der Oberkörper beugt sich nach unten und hebt sich bis in Linie mit den Beinen; Arme vor der Brust gekreuzt
const crossArms = Q => [Q.torso + 170, Q.torso + 50];
const hyperP = (o = {}) => kfPose({ hip: [112, 112], torso: -40, leg: [138, 138], foot: 50, arm: [90, 90], T: [.4, .9, .4, 1.1], kf: [[0, { torso: -40 }], [1, { torso: 44 }]],
  post: Q => ({ ...Q, arm: crossArms(Q) }), ...o });
const hyperEq = (J, P) => ({ back: padR(113, 131, 28, 9, -45) + ln2([60, 190], [130, 120], 'lever') + padR(J.ankle[0] - 2, J.ankle[1] + 9, 16, 7, -45) });
side('Hyperextensions', ['Hyperextensions (Rückenstrecker)'], LB, ['gesaess', 'beinbeuger'], hyperP(), hyperEq);
// mit Gewicht: Scheibe vor der Brust
const chestPt = (J, P, a = 14, n = 11) => { const d = d2(P.torso), f = [-d[1], d[0]]; return [J.sh[0] - d[0] * a + f[0] * n, J.sh[1] - d[1] * a + f[1] * n]; };
side('Hyperextensions mit Gewicht', ['Hyperextensions mit Gewicht'], LB, ['gesaess', 'beinbeuger'], hyperP({ post: Q => { const J = pose3({ ...Q, arm: [90, 90] }); return { ...Q, arm: hd(...chestPt(J, Q, 12, 13), 1) }; } }),
  (J, P) => ({ ...hyperEq(J, P), front: pl(chestPt(J, P, 12, 14), 13) }));
// Maschine: sitzend, das Polster am oberen Rücken wird nach hinten gedrückt (Drehpunkt auf Hüfthöhe)
side('Rückenstrecker Maschine', ['Rückenstrecker Maschine'], LB, ['gesaess'],
  kfPose({ hip: [104, 140], torso: -100, leg: [0, 92], arm: [90, 90], T: [.4, .9, .4, 1.1], kf: [[0, { torso: -104 }], [1, { torso: -52 }]], post: Q => ({ ...Q, arm: crossArms(Q) }) }),
  (J, P) => { const d = d2(P.torso), b = d2(P.torso - 90), c = [J.hip[0] + d[0] * 40 + b[0] * 13, J.hip[1] + d[1] * 40 + b[1] * 13];
    return { back: seat(82, 128, 148) + ln2([J.hip[0] - 14, J.hip[1] + 4], c, 'lever') + `<circle cx="${f1(J.hip[0] - 14)}" cy="${f1(J.hip[1] + 4)}" r="4" class="eq"/>` + padR(c[0], c[1], 8, 26, P.torso + 90) + rect(J.knee[0] - 10, J.knee[1] - 16, 22, 7, 'pad', 3) }; });
// Reverse Hyperextensions: Oberkörper liegt auf dem Polster, die gestreckten Beine schwingen von unten bis waagerecht nach hinten oben (Schlaufe am Pendelhebel)
side('Reverse Hyperextensions', ['Reverse Hyperextensions'], LB, ['gesaess', 'beinbeuger'],
  kfPose({ hip: [102, 100], torso: 0, arm: hd(164, 115, 1), T: [.4, .8, .4, 1], kf: [[0, { leg: [184, 180], foot: 100 }], [1, { leg: [76, 74], foot: -10 }]] }),
  J => ({ back: rect(98, 113, 70, 10, 'pad', 3) + rect(150, 123, 6, 67, 'eq2') + rect(104, 123, 6, 67, 'eq2') + rect(158, 107, 10, 16, 'pad', 3) + `<circle cx="96" cy="140" r="4" class="eq"/>` + ln2([96, 140], J.ankle, 'lever'),
    front: `<circle cx="${f1(J.ankle[0])}" cy="${f1(J.ankle[1])}" r="4.5" class="pad"/>` }));
// Good Mornings: Stange auf dem Rücken, Knie leicht gebeugt, Oberkörper bis fast waagerecht. Band: Band unter den Füßen, über den Nacken
const GM = { ankle: [122, 182], torso: -14, arm: [90, 90], T: [.4, 1, .3, 1.1], kf: [[0, { leg: [74, 94], torso: -14 }], [1, { leg: [86, 93], torso: -86 }]], post: Q => ({ ...Q, arm: sqPrep(Q) }) };
side('Good Mornings', ['Good Mornings'], LB, ['beinbeuger', 'gesaess'], kfPose(GM), (J, P) => barB(J, P));
side('Good Mornings Band', ['Good Mornings Band'], LB, ['beinbeuger', 'gesaess'], kfPose(GM), (J, P) => { const b = barAt(J, P); return { front: band([J.ankle[0] + 8, J.ankle[1] + 7], b) + `<circle cx="${f1(b[0])}" cy="${f1(b[1])}" r="3" class="band"/>` }; });
// Superman: Bauchlage, Arme und Beine heben sich gleichzeitig vom Boden, oben kurz halten
side('Superman', ['Superman (Bauchlage)'], LB, ['gesaess', 'schulter_hinten'],
  kfPose({ hip: [96, 176], foot: 180, T: [.4, .7, 1, .8], kf: [[0, { torso: -8, leg: [186, 186], arm: [-14, -14] }], [1, { torso: -1, leg: [180, 180], arm: [-1, -1] }]] }), () => ({ back: mat() }));
// ---------- Bauch ----------
const AB = ['bauch'];
// Arme folgen dem Oberkörper (Winkel aus dem Standbild, gedreht um die Änderung von Oberkörper + Krümmung)
const armFollow = P0 => { const J0 = pose3(P0), t0 = P0.torso + (P0.curl || 0); return Q => { const dt = Q.torso + (Q.curl || 0) - t0; return { ...Q, arm: [J0.arm[0] + dt, J0.arm[1] + dt], arm2: [J0.arm2[0] + dt, J0.arm2[1] + dt] }; }; };
const curlScene = (n, ex, s, P0, kf, eq = () => ({}), o = {}) => side(n, ex, AB, s, kfPose({ ...P0, T: [.4, .7, .4, .9], ...o, kf, post: armFollow(P0) }), eq);
// Crunches: nur der obere Rücken rollt sich ein, der untere bleibt am Boden
// v465 (User: Armhaltung): Arme vor der Brust verschränkt statt hinter dem Kopf
const CR0 = { hip: [134, 176], torso: 184, curl: 30, farOff: [-2, -3], leg: ft(166), arm: [214 + 168, 214 + 52] };
curlScene('Crunches', ['Crunches'], [], CR0, [[0, { curl: 30 }], [1, { curl: 2 }]], () => ({ back: mat() }));
// Maschine: sitzend, Brustpolster, Griffe über den Schultern; der Oberkörper rollt sich nach vorn ein
const CRM0 = { hip: [100, 138], torso: -84, curl: 34, leg: [0, 92], arm: [-50 + 168, -50 + 52] };
curlScene('Crunches Maschine', ['Crunches Maschine'], [], CRM0, [[0, { torso: -70, curl: 36 }], [1, { torso: -90, curl: 0 }]],
  (J, P) => { const d = d2(P.torso + P.curl), f = [-d[1], d[0]], m = J.mid, c = [J.sh[0] + f[0] * 12 - d[0] * 8, J.sh[1] + f[1] * 12 - d[1] * 8];
    return { back: seat(80, 124, 146) + padR(84, 112, 8, 44, -6) + rect(J.knee[0] - 10, J.knee[1] + 6, 8, 22, 'pad', 3), front: padR(c[0], c[1], 8, 26, P.torso + P.curl + 90) + `<circle cx="${f1(m[0] - 14)}" cy="${f1(m[1] - 2)}" r="4" class="eq"/>` }; });
// Negativbank: Kopf tiefer, Füße oben eingehakt
const CRD0 = { hip: [148, 120], torso: 160, curl: 32, farOff: [-2, -3], leg: { to: [196, 102], bend: -1 }, foot: -40, arm: [192 + 168, 192 + 52] };
const declBench = () => padR(130, 136, 120, 8, -20) + rect(80, 152, 5, 38, 'eq2') + rect(170, 122, 5, 68, 'eq2') + `<circle cx="${200}" cy="${110}" r="6" class="pad"/>`;
curlScene('Crunches Schrägbank', ['Crunches Schrägbank'], [], CRD0, [[0, { curl: 32 }], [1, { curl: 0 }]], () => ({ back: declBench() }));
// Sit-ups: der ganze Oberkörper richtet sich auf (Füße fest)
const SU0 = { hip: [128, 176], torso: 262, curl: 8, farOff: [-2, -3], leg: ft(160), arm: [-50, 100] };
// v465 (User): Oberkörper eingerundet – erst rollt sich der obere Rücken ein, oben bleibt er rund
curlScene('Sit-ups', ['Sit-ups'], ['hueftbeuger'], { ...SU0, curl: 22 }, [[0, { torso: 254, curl: 22 }], [.5, { torso: 208, curl: 34 }], [1, { torso: 182, curl: 0 }]], () => ({ back: mat() }), { T: [.4, .9, .3, 1] });
const SUD0 = { ...CRD0, torso: 246, curl: 6 };
curlScene('Sit-ups Schrägbank', ['Sit-ups Schrägbank'], ['hueftbeuger'], { ...SUD0, curl: 22 }, [[0, { torso: 238, curl: 22 }], [.5, { torso: 194, curl: 34 }], [1, { torso: 162, curl: 0 }]], () => ({ back: declBench() }), { T: [.4, .9, .3, 1] });
// Kabel kniend: das Seil an der Stirn, der Oberkörper rollt sich nach unten ein
const CK0 = { hip: [94, 140], torso: -4, curl: 52, leg: [90, 180], foot: 180, arm: hd(146, 160, -1) };
curlScene('Crunches am Kabel kniend', ['Crunches Kabelzug (kniend)'], [], CK0, [[0, { torso: -4, curl: 52 }], [1, { torso: -62, curl: 6 }]],
  J => ({ back: tower(204) + pulley([202, 20]), front: ln2([202, 20], J.hand) + grip(J.hand, 3) }));
// hängend an der Stange: die Hände bleiben an der Stange, der Körper hängt an gestreckten Armen (ad = Armrichtung)
const BAR_H = [118, 4];
const hangPost = Q => { const a = d2(Q.ad), L = .97 * ARM3, sh = [BAR_H[0] - a[0] * L, BAR_H[1] - a[1] * L], t = d2(Q.torso);
  return { ...Q, hip: [sh[0] - t[0] * L2.torso, sh[1] - t[1] * L2.torso], arm: hd(...BAR_H, -1) }; };
const hangBar = () => ({ back: rect(40, 0, 6, 6, 'eq2') + rect(40, 2, 84, 5, 'eq2') + barEnd(BAR_H) });
const hangScene = (n, ex, top, T = [.4, .9, .4, 1.1]) => side(n, ex, AB, ['hueftbeuger'], kfPose({ foot: 0, T, kf: [[0, top], [1, { torso: -92, ad: -92, leg: [92, 90], foot: 0 }]], post: hangPost }), hangBar);
hangScene('Beinheben hängend', ['Beinheben hängend'], { torso: -98, ad: -86, leg: [-6, -6], foot: -90 });
hangScene('Knieheben hängend', ['Knieheben hängend'], { torso: -100, ad: -86, leg: [-62, 50], foot: -10 });
// Toes to Bar: Oberkörper kippt nach hinten, die Füße kommen bis an die Stange
hangScene('Toes to Bar', ['Toes to Bar'], { torso: -128, ad: -70, leg: [-82, -82], foot: -160 }, [.4, 1, .3, 1.1]);
// Scheibenwischer (von vorn): die Beine sind bis waagerecht angehoben und schwingen zusammen von einer Seite zur anderen;
// in der Mitte zeigen sie zur Kamera (verkürzt)
const WW = { view: 'front', at: [120, 214], s: .6, armR: [170, 2], armL: [170, 2] };
fb('Scheibenwischer', ['Scheibenwischer (Windshield Wipers)'], AB, ['hueftbeuger'], kfPose({ ...WW, legR: [88, 0], legL: [-88, 0], T: [.3, 1.4, .3, 1.4], kf: [[0, { legR: [88, 0, 1, 1], legL: [-88, 0, 1, 1] }], [.5, { legR: [0, 0, .22, .22], legL: [0, 0, .22, .22] }], [1, { legR: [-88, 0, 1, 1], legL: [88, 0, 1, 1] }]] }),
  J => ({ back: rect(20, J.handR[1] - 3, 200, 5, 'eq2') + rect(20, 0, 6, J.handR[1], 'eq2') + rect(214, 0, 6, J.handR[1], 'eq2') }));
side('Knieheben an der Dipstation', ['Knieheben Dipstation'], AB, ['hueftbeuger'], kfPose({ hip: [110, 120], torso: -90, arm: [90, 0], T: [.4, .8, .4, 1], kf: [[0, { leg: [-24, 88], foot: 0 }], [1, { leg: [92, 90], foot: 0 }]] }),
  J => ({ back: padR(94, 90, 8, 60, 0) + rect(108, J.el[1] + 4, 40, 7, 'pad', 3) + rect(86, 60, 6, 130, 'eq2') }));
side('Beinheben liegend', ['Beinheben liegend'], AB, ['hueftbeuger'], kfPose({ hip: [128, 177], torso: 180, farOff: [-2, -3], arm: hd(118, 186, 1), T: [.4, .9, .3, 1.2], kf: [[0, { leg: [-68, -68], foot: -160 }], [1, { leg: [-8, -8], foot: -100 }]] }), () => ({ back: mat() }));
// v465 (User): fortgeschritten – erst die gestreckten Beine bis senkrecht, dann hebt sich das Becken zur Kerze (Schultern bleiben am Boden)
const KZ_S = [76, 177];
side('Beinheben liegend mit Hüftheben', ['Beinheben liegend mit Hüftheben (Kerze)'], AB, ['hueftbeuger'], kfPose({ farOff: [-2, -3], foot: -100, T: [.4, 1.6, .4, 1.6],
  kf: [[0, { torso: 116, leg: [-94, -94], foot: -170 }], [.5, { torso: 180, leg: [-88, -88], foot: -160 }], [1, { torso: 180, leg: [-6, -6], foot: -100 }]],
  post: Q => { const d = d2(Q.torso); return { ...Q, hip: [KZ_S[0] - d[0] * L2.torso, KZ_S[1] - d[1] * L2.torso], arm: hd(KZ_S[0] + 44, 186, 1) }; } }), () => ({ back: mat() }));
side('Plank', ['Plank (Unterarmstütz)'], AB, ['schulter_vorne'], { hip: [108, 162], torso: -8, leg: [170, 172], foot: 95, arm: [90, 0] }, () => ({}));
// Russian Twists (von vorn): sitzend, Füße vor dem Körper, die Hände mit der Scheibe wandern von einer Seite zur anderen
const twistArms = Q => { const T = [Q.hx, 118]; return { ...Q, armR: fbIK3(T, [.3, 1, .3], 26), armL: fbIK3([100 - T[0], T[1]], [.3, 1, .3], 26) }; };
fb('Russian Twists', ['Russian Twists'], AB, [], kfPose({ view: 'front', seated: true, at: [120, 252], s: .7, legR: [24, -40], legL: [24, -40], T: [.3, .8, .3, .8],
  kf: [[0, { hx: 88, headTurn: 30 }], [1, { hx: 12, headTurn: -30 }]], post: twistArms }),
  J => ({ front: pl([(J.handR[0] + J.handL[0]) / 2, (J.handR[1] + J.handL[1]) / 2], 10) }));
// Bauchroller: kniend, vom Rollen unter den Schultern bis weit nach vorn ausgestreckt (Knie bleiben am Boden)
const AW_K = [81, 181.5];
side('Bauchroller', ['Bauchroller (Ab Wheel)'], AB, ['lat', 'schulter_vorne'],
  kfPose({ hip: [118, 160], torso: -6, leg: [150, 180], foot: 180, arm: [90, 90], T: [.4, 1.2, .3, 1], kf: [[0, { th: 150, torso: -6 }], [1, { th: 110, torso: -22 }]],
    post: Q => { const k = d2(Q.th), hip = [AW_K[0] - k[0] * L2.thigh, AW_K[1] - k[1] * L2.thigh], J = pose3({ ...Q, hip, leg: [Q.th, 180], arm: [90, 90] }), L = .97 * ARM3, dy = 181 - J.sh[1];
      return { ...Q, hip, leg: [Q.th, 180], arm: hd(J.sh[0] + Math.sqrt(Math.max(0, L * L - dy * dy)), 181, -1) }; } }),
  J => ({ front: `<circle cx="${f1(J.hand[0] + 2)}" cy="181" r="8.5" class="eq"/><circle cx="${f1(J.hand[0] + 2)}" cy="181" r="2.5" class="eq3"/>` }));
// Dead Bug: Rückenlage, abwechselnd streckt sich ein Arm über den Kopf und das gegenüberliegende Bein nach vorn
side('Dead Bug', ['Dead Bug'], AB, [], kfPose({ hip: [130, 177], torso: 180, farOff: [-2, -3], T: [.3, 1, .3, 1],
  kf: [[0, { leg: [-90, 0], leg2: [-14, -14], arm: [-90, -90], arm2: [-170, -170] }], [1, { leg: [-14, -14], leg2: [-90, 0], arm: [-170, -170], arm2: [-90, -90] }]] }), () => ({ back: mat() }));
side('Hollow Body', ['Hollow Body Hold'], AB, ['hueftbeuger'], { hip: [128, 172], torso: 194, farOff: [-2, -3], leg: [-12, -12], foot: -20, arm: [194, 194] }, () => ({ back: mat() }));
// V-Sit (Halteübung): auf dem Gesäß, Oberkörper und gestreckte Beine bilden ein V, Arme parallel zu den Beinen
side('V-Sit', ['V-Sit'], AB, ['hueftbeuger'], { hip: [112, 178], torso: 232, farOff: [-2, -3], leg: [-46, -46], foot: -60, arm: [-36, -36] }, () => ({ back: mat() }));
const LSIT = J => ({ back: rect(J.hand[0] - 16, J.hand[1] + 2, 32, 5, 'eq', 2) + rect(J.hand[0] - 12, J.hand[1] + 7, 4, 190 - J.hand[1] - 7, 'eq2') + rect(J.hand[0] + 8, J.hand[1] + 7, 4, 190 - J.hand[1] - 7, 'eq2') });
side('L-Sit', ['L-Sit'], AB, ['hueftbeuger', 'trizeps'], { hip: [112, 148], torso: -90, leg: [0, 0], foot: -70, arm: [92, 92] }, LSIT);
side('Tuck L-Sit', ['Tuck L-Sit'], AB, ['hueftbeuger', 'trizeps'], { hip: [112, 148], torso: -90, leg: [-40, 100], foot: 10, arm: [92, 92] }, LSIT);
// Dragon Flag: Schultern auf der Bank, Hände halten hinter dem Kopf; der gestreckte Körper senkt sich aus der Senkrechten bis knapp über die Bank
const DF_S = [56, 148];
side('Dragon Flag', ['Dragon Flag'], AB, ['lat'], kfPose({ arm: hd(40, 152, 1), farOff: [-2, -3], st: 1, T: [.4, 2, .3, 1.1], kf: [[0, { ph: -22 }], [1, { ph: -70 }]],
  post: Q => { const d = d2(Q.ph), mid = [DF_S[0] + L2.torso / 2, DF_S[1]];  // v465 (User): Kopf und oberer Rücken bleiben auf der Bank
    return { ...Q, hip: [mid[0] + d[0] * L2.torso / 2, mid[1] + d[1] * L2.torso / 2], torso: Q.ph + 180, curl: -Q.ph, leg: [Q.ph, Q.ph], foot: Q.ph - 20 }; } }), () => ({ back: benchFlat(36, 120, 154) }));
// Holzhacker (von vorn): beide Hände am Griff, vom Seilzug oben rechts schräg über den Körper nach unten links; Kopf dreht mit
const chopArms = Q => { const T = [Q.hx, Q.hy], pole = [.2, 1, .3]; return { ...Q, armR: fbIK3(T, pole, Q.hz), armL: fbIK3([100 - T[0], T[1]], pole, Q.hz) }; };
fb('Holzhacker', ['Holzhacker Kabelzug'], AB, ['schulter_vorne'], kfPose({ view: 'front', at: [116, 190], s: .72, legR: [8, 0], st: 1, T: [.4, .9, .3, 1.1],
  kf: [[0, { hx: 30, hy: 122, hz: 12, headTurn: -24 }], [1, { hx: 88, hy: 22, hz: 24, headTurn: 20 }]], post: chopArms }),
  J => { const h = [(J.handR[0] + J.handL[0]) / 2, (J.handR[1] + J.handL[1]) / 2]; return { back: tower(223) + pulley([220, 24]), front: ln2([220, 24], h) + grip(h, 4) }; });
// Rotationsmaschine (von vorn, sitzend): Arme vor der Brust am Polster, Oberkörper dreht von einer Seite zur anderen
fb('Rotationsmaschine', ['Rotationsmaschine'], AB, ['schulter_vorne'], kfPose({ view: 'front', seated: true, at: [120, 228], s: .72, legR: [10, 0], T: [.3, .9, .3, .9],
  kf: [[0, { hx: 80, hy: 70, hz: 26, headTurn: 26 }], [1, { hx: 20, hy: 70, hz: 26, headTurn: -26 }]], post: chopArms }),
  J => { const h = [(J.handR[0] + J.handL[0]) / 2, (J.handR[1] + J.handL[1]) / 2]; return { back: rect(84, 150, 72, 12, 'pad', 4) + rect(116, 162, 8, 28, 'eq2'), front: padR(h[0], h[1], 34, 9, 0) }; });
fb('Seitstütz', ['Seitstütz'], AB, ['abduktoren'], { view: 'front', at: [126, 214], s: .64, rot: -58, armR: [0, 0], armL: [62, 70], legR: [2, 0] }, () => ({}));
// Copenhagen (Halteübung): das obere Bein liegt auf der Bank, das untere hängt frei darunter
fb('Copenhagen Plank', ['Copenhagen Plank'], ['adduktoren'], ['bauch'], { view: 'front', at: [126, 200], s: .64, rot: -66, armR: [0, 0], armL: [62, 70], legR: [2, 0], legL: [-14, 0] },
  J => ({ back: rect(J.footR[0] - 30, J.footR[1] + 4, 60, 8, 'pad', 3) + rect(J.footR[0] + 18, J.footR[1] + 12, 6, GY - J.footR[1] - 12, 'eq2') + rect(J.footR[0] - 26, J.footR[1] + 12, 6, GY - J.footR[1] - 12, 'eq2') }));
// ---------- Abduktoren, Adduktoren ----------
const kPad = (J, out) => [J.kneeR, J.kneeL].map(k => { const sg = (k[1] > 100.5 ? 1 : -1) * (out ? 1 : -1); return padR(k[0] - 4, k[1] + sg * 7, 24, 7, (k[1] > 100.5 ? 1 : -1) * 20); }).join('');
const topSeat = () => rect(64, 89, 84, 23, 'pad', 4) + rect(52, 84, 10, 33, 'eq2', 2) + rect(144, 84, 10, 33, 'eq2', 2);
// v465 (User: andere Perspektive): von vorn, sitzend; die Oberschenkel zeigen zur Kamera, die Knie gehen nach außen bzw. innen, die Unterschenkel hängen
const ABM = { view: 'front', seated: true, at: [120, 211], s: .7, armR: [22, -12], T: [.4, .8, .4, 1] };
const abmEq = out => J => { const pad = (k, sg) => padR(k[0] + sg * (out ? 9 : -9), k[1] + 4, 7, 22, 0);
  return { back: rect(96, 50, 48, 92, 'pad', 4) + rect(84, 140, 72, 9, 'pad', 3) + rect(117, 149, 6, 41, 'eq2') + rect(60, 186, 120, 4, 'eq'),
    front: pad(J.kneeR, 1) + pad(J.kneeL, -1) + ln2([J.kneeR[0] + (out ? 9 : -9), J.kneeR[1] + 14], [J.kneeR[0] + (out ? 9 : -9), 186], 'lever') + ln2([J.kneeL[0] - (out ? 9 : -9), J.kneeL[1] + 14], [J.kneeL[0] - (out ? 9 : -9), 186], 'lever') }; };
fb('Abduktoren Maschine', ['Abduktoren Maschine'], ['abduktoren'], ['gesaess'], kfPose({ ...ABM, legR: [48, -48], kf: [[0, { legR: [48, -48] }], [1, { legR: [6, -6] }]] }), abmEq(true));
fb('Adduktoren Maschine', ['Adduktoren Maschine'], ['adduktoren'], [], kfPose({ ...ABM, legR: [6, -6], kf: [[0, { legR: [6, -6] }], [1, { legR: [48, -48] }]] }), abmEq(false));
fb('Abduktoren am Kabel', ['Abduktoren Kabelzug'], ['abduktoren'], ['gesaess'], kfPose({ view: 'back', at: [112, 190], s: .72, armR: [6, 0], armL: [44, 4], legL: [0, 0], T: [.4, .8, .4, 1], kf: [[0, { legR: [28, 0] }], [1, { legR: [-3, 0] }]] }),
  J => ({ back: tower(14) + pulley([26, 182]), front: ln2([26, 182], J.footR) }));
fb('Adduktoren am Kabel', ['Adduktoren Kabelzug'], ['adduktoren'], [], kfPose({ view: 'front', at: [112, 190], s: .72, armR: [6, 0], armL: [30, 10], legL: [0, 0], T: [.4, .8, .4, 1], kf: [[0, { legR: [-10, 0] }], [1, { legR: [22, 0] }]] }),
  J => ({ back: tower(218) + pulley([220, 182]), front: ln2([220, 182], J.footR) }));
fb('Seitliches Beinheben liegend', ['Seitliches Beinheben liegend'], ['abduktoren'], ['gesaess'], kfPose({ view: 'back', at: [128, 244], s: .7, rot: -90, armR: [6, 0], armL: [170, 30], legL: [0, 0], T: [.4, .8, .4, 1],
  kf: [[0, { legR: [34, 0] }], [1, { legR: [1, 0] }]] }), () => ({ back: mat() }));
// Clamshells: in Seitenlage, Hüfte und Knie gebeugt (Oberschenkel zur Kamera verkürzt), die Füße bleiben zusammen, das obere Knie öffnet sich
fb('Clamshells', ['Clamshells'], ['abduktoren'], ['gesaess'], kfPose({ view: 'front', at: [128, 244], s: .7, rot: -90, armR: [6, 0], armL: [170, 30], legL: [0, 0, .55, .5], T: [.4, .8, .4, 1],
  kf: [[0, { legR: [58, -58, .5, .45] }], [1, { legR: [2, -2, .5, .45] }]] }), () => ({ back: mat() }));
// Monster Walk (von hinten): leicht gebeugt, Band über den Knien, abwechselnd ein Schritt zur Seite und wieder heran
fb('Monster Walk', ['Monster Walk (Band)'], ['abduktoren'], ['gesaess'], kfPose({ view: 'back', at: [120, 190], s: .72, armR: [8, 0], legR: [12, -12], legL: [12, -12], st: 0, T: [.2, 2.4, 0, 0],
  kf: [[0, { legR: [12, -12], legL: [12, -12] }], [.25, { legR: [26, -26], legL: [9, -9] }], [.5, { legR: [12, -12], legL: [12, -12] }], [.75, { legR: [9, -9], legL: [26, -26] }], [1, { legR: [12, -12], legL: [12, -12] }]] }),
  J => ({ front: band(J.kneeR, J.kneeL) }));
// ---------- Ganzkörper ----------
// Kettlebell Swings: Hüfte schiebt nach hinten, die Kugel schwingt zwischen den Beinen durch und mit gestreckten Armen bis auf Brusthöhe
side('Kettlebell Swings', ['Kettlebell Swings'], ['gesaess'], ['beinbeuger', 'ruecken_unten', 'schulter_vorne'],
  kfPose({ ankle: [112, 182], st: 0, T: [.3, .6, .15, .6], kf: [[0, { leg: [86, 94], torso: -86, arm: [-4, -4] }], [1, { leg: [58, 100], torso: -30, arm: [114, 116] }]] }), J => ({ front: kb([J.hand[0] + 6, J.hand[1]]) }));
/* Burpees: Stand → Hocke mit Händen am Boden → Füße nach hinten in den Stütz → zurück in die Hocke → Strecksprung → Stand (eine Schleife).
   Stützstellen mit Fußpunkt ank und Gelenkwinkeln; die Hüfte wird daraus berechnet */
const brpPost = Q => { const k = d2(Q.leg[1]), t = d2(Q.leg[0]), knee = [Q.ank[0] - k[0] * L2.shin, Q.ank[1] - k[1] * L2.shin]; return { ...Q, hip: [knee[0] - t[0] * L2.thigh, knee[1] - t[1] * L2.thigh] }; };
const BR = { stand: { ank: [100, 182], leg: [90, 90], torso: -88, arm: [92, 90], foot: 0, g: 0 }, squat: { ank: [100, 182], leg: [-4, 118], torso: -30, arm: [78, 78], foot: 0, g: 0 },
  plank: { ank: [22, 177], leg: [158, 158], torso: -22, arm: [86, 90], foot: 70, g: 0 }, air: { ank: [100, 166], leg: [91, 91], torso: -88, arm: [-80, -82], foot: 44, g: 0 } };
const brpKf = jumpG => [[0, BR.stand], [.18, BR.squat], [.36, BR.plank], [.5, BR.plank], [.66, BR.squat], [.83, { ...BR.air, ank: [100 + (jumpG ? 16 : 0), 166], g: jumpG / 2 }], [1, { ...BR.stand, g: jumpG }]];
side('Burpees', ['Burpees'], ['quadrizeps'], ['brust', 'trizeps', 'schulter_vorne'], kfPose({ st: 0, zoom: .9, T: [.3, 3.6, 0, 0], kf: brpKf(0), post: brpPost }), () => ({}));
side('Burpee-Weitsprünge', ['Burpee-Weitsprünge (Burpee Broad Jumps)'], ['quadrizeps'], ['gesaess', 'brust', 'schulter_vorne'], kfPose({ st: 0, zoom: .9, T: [.3, 3.8, 0, 0], kf: brpKf(80), post: brpPost }),
  (J, P) => ({ back: floorTicks(P.g) }));
/* Umsetzen, Reißen, Thruster: Phase ph 0 = Stange hängt an gestreckten Armen (Höhe by, wie Kreuzheben), 1 = Stange vorn auf den Schultern bzw. über dem Kopf;
   dazwischen wandern die Hände von einer Stellung in die andere */
const ohPt = Q => { const J = pose3({ ...Q, arm: [90, 90] }); return [J.sh[0] - 3, J.sh[1] - .96 * ARM3]; };
const liftPost = (lx, top) => Q => {
  const A = dlSolve(Q, lx), B = top === 'oh' ? balTorso(Q, ohPt, lx) : balTorso(Q, barLoad(false), lx), ph = Q.ph, R = { ...Q, torso: lerpN(A.torso, B.torso, ph) };
  const y = hangY(R, lx), ha = isFinite(y) ? [lx, y] : A.arm.to, hb = top === 'oh' ? ohPt(R) : sqPrep(R, false).to, h = ph <= 0 ? A.arm.to : lerp2(ha, hb, ph);
  return { ...R, arm: hd(...h, 1), arm2: hd(...h, 1) }; };
const liftBar = (J, P, r = 20) => bb3(J.hand, r, lerpN(1, .5, P.ph));  // v465 (User): Scheibe behält ihre Größe
side('Umsetzen (Power Clean)', ['Umsetzen (Power Clean)'], ['gesaess'], ['quadrizeps', 'trapez', 'schulter_vorne'],
  kfPose({ ankle: [120, 182], torso: -30, arm: [90, 90], st: 0, T: [.5, 1.3, .5, 1.3], post: liftPost(126, 'rack'),
    kf: [[0, { leg: [24, 108], by: BAR_FLOOR, ph: 0 }], [.3, { leg: [62, 98], by: 138, ph: 0 }], [.5, { leg: [88, 90], by: 104, ph: 0 }], [.72, { leg: [40, 106], by: 104, ph: 1 }], [1, { leg: [86, 93], by: 104, ph: 1 }]] }),
  liftBar);
side('Reißen (Snatch)', ['Reißen (Snatch)'], ['gesaess'], ['quadrizeps', 'schulter_vorne', 'trapez'],
  kfPose({ ankle: [122, 182], torso: -30, arm: [90, 90], st: 0, zoom: .86, T: [.5, 1.4, .5, 1.3], post: liftPost(127, 'oh'),
    kf: [[0, { leg: [24, 108], by: BAR_FLOOR, ph: 0 }], [.3, { leg: [62, 98], by: 138, ph: 0 }], [.48, { leg: [88, 90], by: 104, ph: 0 }], [.72, { leg: [6, 116], by: 104, ph: 1 }], [1, { leg: [86, 93], by: 104, ph: 1 }]] }),
  (J, P) => liftBar(J, P));
// Thruster: Frontkniebeuge, aus dem Hochkommen direkt über den Kopf drücken
side('Thruster', ['Thruster'], ['quadrizeps'], ['schulter_vorne', 'gesaess', 'trizeps'],
  kfPose({ ankle: [120, 182], torso: -70, arm: [90, 90], st: 0, zoom: .86, T: [.4, 1.1, .3, 1],
    kf: [[0, { leg: [-4, 122], ph: 0 }], [.5, { leg: [80, 95], ph: .15 }], [1, { leg: [88, 92], ph: 1 }]],
    post: Q => { const A = balTorso(Q, barLoad(false), 126), B = balTorso(Q, ohPt, 124), R = { ...Q, torso: lerpN(A.torso, B.torso, Q.ph) };
      return { ...R, arm: hd(...lerp2(sqPrep(R, false).to, ohPt(R), Q.ph), 1) }; } }),
  (J, P) => bb3(J.hand, lerpN(11, 15, P.ph), lerpN(.4, .5, P.ph)));
// Schlitten schieben: die Kamera geht mit (Bodenmarken), kräftige Schritte, Arme gestreckt an den Stangen
const SLED = `<path d="M170,188 L176,150 L222,150 L230,188 Z" class="eq"/>` + rect(166, 92, 6, 60, 'eq2') + pl([198, 140], 14);
const SL = (a, b, fa, fb, g) => ({ leg: { to: a, bend: -1 }, leg2: { to: b, bend: -1 }, foot: fa, foot2: fb, g });
side('Schlitten schieben', ['Schlitten schieben'], ['quadrizeps'], ['gesaess', 'waden'], kfPose({ hip: [100, 118], torso: -40, arm: hd(166, 98, 1), st: 0, T: [.1, 2, 0, 0],
  kf: [[0, SL([126, 182], ankleOnBall([70, 189.5], 40), 0, 40, 0)], [.25, SL([98, 182], [106, 164], 0, 20, 32)], [.5, SL(ankleOnBall([70, 189.5], 40), [126, 182], 40, 0, 64)],
    [.75, SL([106, 164], [98, 182], 20, 0, 96)], [1, SL([126, 182], ankleOnBall([70, 189.5], 40), 0, 40, 128)]] }),
  (J, P) => ({ back: SLED + floorTicks(P.g, 32) }));
// Schlitten ziehen: fester Stand, Hand über Hand am Seil, der Schlitten steht vorn
side('Schlitten ziehen', ['Schlitten ziehen (Sled Pull)'], ['ruecken_unten'], ['lat', 'bizeps', 'beinbeuger'],
  kfPose({ hip: [92, 112], torso: -58, leg: { to: [124, 182], bend: -1 }, leg2: { to: [64, 182], bend: -1 }, st: 0, T: [.1, 1.6, 0, 0],
    kf: [[0, { arm: hd(150, 130, 1), arm2: hd(110, 120, 1) }], [.5, { arm: hd(110, 120, 1), arm2: hd(150, 130, 1) }], [1, { arm: hd(150, 130, 1), arm2: hd(110, 120, 1) }]] }),
  J => ({ back: `<path d="M196,188 L202,160 L232,160 L238,188 Z" class="eq"/>` + ln2([198, 172], J.hand2, 'rope'), front: ln2([198, 172], J.hand, 'rope') + ln2(J.hand, [J.hand[0] - 8, J.hand[1] + 30], 'rope') }));
// Wall Balls: aus der tiefen Hocke mit dem Ball vor der Brust hochdrücken und den Ball an die Zielmarke werfen; Fangen und zurück in die Hocke
// v465 (User): Ball geht nach oben an die Zielmarke (Figur näher an der Wand)
const WB_T = [184, 14];
const wbHand = Q => { const J = pose3({ ...Q, arm: [90, 90] }), c = frontBar(J, Q), d = d2(Q.torso), up = [J.sh[0] + d2(-68)[0] * .95 * ARM3, J.sh[1] + d2(-68)[1] * .95 * ARM3]; return lerp2([c[0] + 4, c[1]], up, Q.ph); };
side('Wall Balls', ['Wall Balls'], ['quadrizeps'], ['schulter_vorne', 'gesaess'],
  kfPose({ ankle: [146, 182], arm: [90, 90], st: 0, zoom: .9, T: [.3, .9, .2, .9], kf: [[0, { leg: [-2, 118], torso: -62, ph: 0, bt: 0 }], [.5, { leg: [86, 93], torso: -86, ph: .5, bt: 0 }], [.7, { leg: [88, 91], torso: -88, ph: 1, bt: 0 }], [1, { leg: [88, 91], torso: -88, ph: 1, bt: 1 }]],
    post: Q => ({ ...Q, arm: hd(...wbHand(Q), 1) }) }),
  (J, P) => ({ back: wall(196) + rect(188, 2, 8, 3, 'eq'), front: ball(lerp2([J.hand[0] + 9, J.hand[1] - 4], WB_T, P.bt)) }));
// Farmer's Walk: gehen mit schweren Kurzhanteln, die Kamera geht mit (Bodenmarken); Schleife über zwei Schritte
const FW = (a, b, fa, fb, hy, g) => ({ hip: [110, hy], leg: { to: a, bend: -1 }, leg2: { to: b, bend: -1 }, foot: fa, foot2: fb, g });
side("Farmer's Walk", ["Farmer's Walk"], ['unterarme'], ['trapez', 'bauch'], kfPose({ torso: -90, arm: [92, 90], st: 0, T: [.1, 2, 0, 0],
  kf: [[0, FW([130, 182], ankleOnBall([102, 189.5], 26), -8, 26, 100, 0)], [.25, FW([110, 182], [116, 170], 0, 4, 98, 18)], [.5, FW(ankleOnBall([102, 189.5], 26), [130, 182], 26, -8, 100, 36)],
    [.75, FW([116, 170], [110, 182], 4, 0, 98, 54)], [1, FW([130, 182], ankleOnBall([102, 189.5], 26), -8, 26, 100, 72)]] }),
  (J, P) => ({ back: floorTicks(P.g, 36), farFront: dbLong([J.hand2[0] - 3, J.hand2[1] - 2], 1.35), front: dbLong(J.hand, 1.35) }));
// ===== scM.js =====
/* Mobility-Szenen (eine je Übung, Schlüssel = id aus MOB_EX). Rot = gedehnt/mobilisiert, orange = mit dabei. Blaue Pfeile = Bewegung. */
const SCM = {};
const ms = (id, p, s, pose, eq) => { SCM[id] = { n: id, ex: [id], p, s, view: 'side', pose, eq }; };
const mf = (id, p, s, pose, eq) => { SCM[id] = { n: id, ex: [id], p, s, view: pose.view, pose, eq }; };
const STAND = { ankle: [120, 182], leg: [90, 90], torso: -90, arm: [90, 90] };
const QUAD = { hip: [82, 141], torso: -18, leg: [90, 180], foot: 180, arm: hd(132, 186, 1), farOff: [-3, -2] };
const SUPN = { torso: 180, farOff: [-2, -3] };                       // Rückenlage, Kopf links
const PRONE = { hip: [92, 176], torso: -4, leg: [184, 184], foot: 180 };  // Bauchlage, Kopf rechts
const HK = { hip: [112, 144], torso: -90, leg: { to: [158, 182], bend: -1 }, leg2: [110, 180], foot2: 180 };  // Kniestand, vorderes Bein vorn
const DOG = { hip: [112, 104], torso: 48, leg: { to: [76, 182], bend: 1 }, foot: 0, arm: [48, 48] };
const DSQ = { ankle: [122, 182], leg: [-6, 114], torso: -62 };      // tiefe Hocke
const LUNGE = { hip: [108, 122], torso: -90, leg: ft(148), leg2: { to: [64, 176], bend: -1 }, foot2: 160 };
const FRONT = { view: 'front', at: [120, 190], s: .72, armR: [8, 0], legR: [3, 0] };
const BACK = { view: 'back', at: [120, 190], s: .72, armR: [8, 0], legR: [3, 0] };
const floorT = () => rect(12, 22, 216, 160, 'matT', 12);
const TOPQ = { view: 'back', at: [130, 168], s: .7, rot: -90, noGround: true, armR: [6, 0, .35, .35], legR: [0, 0, .3, 1] };  // Vierfüßler von oben, Kopf links
const SIDEL = { hip: [100, 110], torso: 0, leg: [90, 180], foot: 180, noGround: true, farOff: [-2, 3] };  // Seitlage von oben, Kopf rechts
const STICK = J => stick([J.hand[0] - 16, J.hand[1]], [J.hand[0] + 16, J.hand[1]]);

// ---------- Ganzkörper ----------
ms('worldsgreatest', ['hueftbeuger', 'gesaess'], ['brust', 'beinbeuger'], { hip: [106, 150], torso: -25, leg: ft(156), leg2: { to: [30, 180], bend: -1 }, foot2: 170, arm: hd(146, 186, 1), arm2: [-100, -100] },
  J => ({ front: arcA(J.sh[0], J.sh[1], 44, -20, -100) }));
ms('inchworm', ['beinbeuger'], ['bauch', 'schulter_vorne', 'waden'], { hip: [112, 100], torso: 62, leg: { to: [70, 182], bend: 1 }, foot: 0, arm: hd(176, 186, 1) },
  J => ({ front: lineA([J.hand[0] + 10, 172], [J.hand[0] + 34, 172]) }));
ms('squattostand', ['gesaess', 'adduktoren'], ['beinbeuger', 'waden'], { ankle: [122, 182], leg: [-8, 112], torso: -40, arm: hd(142, 178, 1) },
  J => ({ front: lineA([J.hip[0] - 24, J.hip[1] + 4], [J.hip[0] - 24, J.hip[1] - 40]) }));
ms('bearcrawl', ['bauch', 'schulter_vorne'], ['quadrizeps', 'trizeps'], { hip: [86, 126], torso: 0, leg: [90, 165], foot: 120, arm: hd(140, 186, 1) },
  () => ({ front: lineA([96, 96], [140, 96]) }));
ms('ohsquatstick', ['schulter_vorne', 'gesaess'], ['quadrizeps', 'lat', 'adduktoren'], { ankle: [122, 182], leg: [10, 112], torso: -66, arm: [-104, -104] },
  J => ({ front: STICK(J) }));
ms('lungetwist', ['bauch', 'hueftbeuger'], ['quadrizeps', 'gesaess'], { ...LUNGE, arm: [0, 0], arm2: [180, 180] },
  J => ({ front: turnA(J.mid[0], J.mid[1] - 6, 30) }));
ms('planktodog', ['beinbeuger', 'waden', 'lat'], ['schulter_vorne'], DOG,
  J => ({ front: lineA([J.hip[0], J.hip[1] + 40], [J.hip[0], J.hip[1] + 10]) }));
ms('crabreach', ['brust', 'schulter_vorne', 'hueftbeuger'], ['gesaess', 'trizeps'], { hip: [118, 150], torso: 204, farOff: [-2, -3], leg: ft(166), arm2: hd(66, 186, 1), arm: [-140, -140] },
  J => ({ front: arcA(J.sh[0], J.sh[1], 48, -90, -150) }));

// ---------- Sprunggelenk und Fuß ----------
ms('kneetowall', ['waden'], ['quadrizeps'], { ...HK, hip: [118, 144], leg: { to: [168, 182], bend: -1 }, arm: hd(180, 98, 1) },
  J => ({ back: wall(186), front: lineA([J.knee[0] + 4, J.knee[1] - 14], [J.knee[0] + 24, J.knee[1] - 14]) }));
ms('anklecircles', ['waden'], [], { hip: [96, 136], torso: -90, leg: [-8, 6], foot: -10, leg2: [2, 90], arm: hd(110, 140, 1) },
  J => ({ back: seat(66, 120, 140), front: arcA(J.ankle[0] + 12, J.ankle[1], 13, -160, 160) }));
ms('slowcalfraise', ['waden'], [], { ankle: [120, 168], leg: [90, 90], torso: -90, foot: 58, arm: [90, 90] },
  J => ({ front: lineA([J.ankle[0] - 26, 182], [J.ankle[0] - 26, 158]) }));
ms('bandankle', ['waden'], [], { ...HK, arm: hd(150, 140, 1) },
  J => ({ back: rect(14, 146, 6, 44, 'eq2'), front: band(J.ankle, [18, 176]) + lineA([J.knee[0] + 4, J.knee[1] - 14], [J.knee[0] + 24, J.knee[1] - 14]) }));
ms('heeltoewalk', ['waden'], [], { hip: [116, 96], torso: -90, leg: { to: [140, 176], bend: -1 }, foot: -35, leg2: { to: [92, 176], bend: -1 }, foot2: -35, arm: [70, 70], arm2: [110, 110] },
  () => ({ front: lineA([150, 60], [190, 60]) }));
ms('toeyoga', [], ['waden'], { hip: [96, 136], torso: -90, leg: [2, 90], foot: 0, arm: hd(112, 140, 1) },
  J => ({ back: seat(66, 120, 140), front: arcA(J.ankle[0] + 16, J.ankle[1] + 6, 9, 80, -40) }));
ms('shinstretch', [], ['quadrizeps'], { hip: [92, 170], torso: -118, leg: [16, 180], foot: 180, arm: hd(58, 186, 1) });
ms('ankleRock', ['waden'], ['adduktoren', 'gesaess'], { ...DSQ, arm: [10, 10] },
  J => ({ front: lineA([J.knee[0] + 6, J.knee[1] - 16], [J.knee[0] + 28, J.knee[1] - 16]) }));
ms('dogpedal', ['waden', 'beinbeuger'], ['lat'], { ...DOG, leg2: { to: [88, 176], bend: 1 }, foot2: 40 },
  J => ({ front: lineA([J.ankle[0] - 14, 180], [J.ankle[0] - 14, 156], true) }));
ms('wallcalf', ['waden'], [], { hip: [118, 100], torso: -74, leg: ft(150), leg2: { to: [70, 182], bend: -1 }, foot2: 0, arm: hd(184, 80, 1) },
  () => ({ back: wall(190) }));
ms('tibraise', [], ['waden'], { hip: [66, 100], torso: -96, leg: { to: [118, 178], bend: -1 }, foot: -40, arm: [90, 90] },
  J => ({ back: wall(46), front: arcA(J.ankle[0], J.ankle[1], 18, -8, -50) }));
ms('calfroll', ['waden'], [], { hip: [98, 170], torso: -124, leg: [2, 2], foot: -70, arm: hd(64, 186, 1) },
  () => ({ back: roll(160, 182, 8), front: lineA([138, 156], [178, 156], true) }));

// ---------- Knie ----------
ms('spanishsquat', ['quadrizeps'], ['gesaess'], { ankle: [124, 182], leg: [2, 90], torso: -66, arm: [0, 0] },
  J => ({ back: tower(214), front: band([J.knee[0] - 2, J.knee[1] + 4], [214, J.knee[1] + 4]) }));
ms('tke', ['quadrizeps'], [], { ankle: [110, 182], leg: [80, 100], torso: -90, arm: [90, 90] },
  J => ({ back: tower(214), front: band([J.knee[0] - 3, J.knee[1]], [214, J.knee[1]]) + lineA([J.knee[0] + 8, J.knee[1] - 16], [J.knee[0] - 8, J.knee[1] - 16]) }));
ms('quadrock', ['quadrizeps'], ['gesaess', 'ruecken_unten'], QUAD,
  J => ({ front: lineA([J.hip[0] + 14, J.hip[1] - 30], [J.hip[0] - 16, J.hip[1] - 30], true) }));
ms('pausesquat', ['quadrizeps'], ['gesaess'], { ankle: [122, 182], leg: [8, 112], torso: -60, arm: [0, 0] });
ms('reverselunge', ['quadrizeps', 'hueftbeuger'], ['gesaess'], { ...LUNGE, arm: hd(116, 122, 1) },
  J => ({ front: lineA([J.ankle2[0] + 12, 160], [J.ankle2[0] - 14, 160], true) }));
ms('wallsit', ['quadrizeps'], ['gesaess'], { hip: [66, 140], torso: -90, leg: [0, 90], arm: hd(100, 132, 1) }, () => ({ back: wall(46) }));
ms('petersonstep', ['quadrizeps'], ['waden'], { ankle: [118, 152], leg: [74, 106], torso: -86, foot: 26, leg2: [96, 92], arm: [70, 70] },
  J => ({ back: box(78, 160, 56), front: lineA([166, 110], [166, 140]) }));

// ---------- Hüfte ----------
mf('ninetyninety', ['gesaess', 'adduktoren'], ['abduktoren'], { view: 'front', at: [120, 258], s: .9, armR: [16, 0], legR: [24, -114, .4, 1], legL: [92, 70, 1, .4] },
  J => ({ front: turnA(J.hip[0], J.hip[1] - 40, 34) }));
mf('hipcars', ['gesaess', 'adduktoren', 'abduktoren'], ['hueftbeuger'], { ...TOPQ, legR: [70, -70, 1, 1], legL: [0, 0, .3, 1] },
  J => ({ back: floorT(), front: arcA(J.kneeR[0], J.kneeR[1], 18, -200, 60) }));
ms('legswingfront', ['beinbeuger', 'hueftbeuger'], ['gesaess'], { hip: [110, 98], torso: -90, leg: [40, 40], leg2: [92, 90], arm: [90, 90], arm2: hd(72, 112, 1) },
  J => ({ back: rect(66, 60, 6, 130, 'eq2'), front: arcA(J.hip[0], J.hip[1], 74, 130, 30) }));
mf('legswingside', ['adduktoren', 'abduktoren'], ['gesaess'], { ...BACK, armR: [150, 10], legR: [36, 0], legL: [2, 0] },
  J => ({ back: rect(16, 8, 208, 182, 'wall'), front: arcA(J.hip[0], J.hip[1], 80, 120, 60, true) }));
mf('cossack', ['adduktoren'], ['quadrizeps', 'gesaess'], { view: 'front', at: [120, 204], s: .72, armR: [-30, -60], legR: [55, -51], legL: [38, 0] });
mf('frogrock', ['adduktoren'], ['gesaess'], { ...TOPQ, legR: [80, -80, 1, 1] },
  J => ({ back: floorT(), front: lineA([J.hip[0] - 6, J.hip[1] - 50], [J.hip[0] + 24, J.hip[1] - 50], true) }));
ms('hipflexorreach', ['hueftbeuger'], ['quadrizeps', 'bauch'], { ...HK, torso: -94, arm: hd(140, 150, 1), arm2: [-96, -96] },
  J => ({ front: lineA([J.sh[0] - 22, J.sh[1] - 10], [J.sh[0] - 22, J.sh[1] - 50]) }));
ms('couchstretch', ['hueftbeuger', 'quadrizeps'], [], { hip: [88, 154], torso: -90, leg: [137, -90], foot: -100, leg2: ft(150), arm: hd(140, 150, 1) },
  () => ({ back: wall(44) }));
ms('pigeon', ['gesaess'], ['hueftbeuger', 'abduktoren'], { hip: [100, 168], torso: -76, leg: [178, 180], foot: 180, leg2: [12, 160], foot2: 90, arm: hd(150, 186, 1) });
ms('glutebridge', ['gesaess'], ['beinbeuger', 'ruecken_unten'], { hip: [136, 152], torso: 152, farOff: [-2, -3], leg: ft(168), arm: hd(126, 186, -1) },
  J => ({ front: lineA([J.hip[0], J.hip[1] + 32], [J.hip[0], J.hip[1] + 10]) }));
mf('monsterwalk', ['abduktoren'], ['gesaess'], { ...FRONT, legR: [12, -12] },
  J => ({ front: band(J.kneeR, J.kneeL) + lineA([J.hip[0] + 50, J.hip[1] + 20], [J.hip[0] + 86, J.hip[1] + 20]) }));
mf('clamshell', ['abduktoren'], ['gesaess'], { view: 'back', at: [128, 244], s: .7, rot: -90, armR: [6, 0], armL: [170, 30], legR: [35, 0, 1, .45], legL: [0, 0, 1, .45] },
  J => ({ front: band(J.kneeR, J.kneeL) }));
ms('hamsweep', ['beinbeuger'], ['waden', 'ruecken_unten'], { hip: [104, 111.7], torso: -40, leg: [56.8, 56.8], foot: -40, leg2: { to: [96, 182], bend: -1 }, arm: [70, 70] },
  J => ({ front: arcA(J.sh[0], J.sh[1], 54, 40, 110) }));
ms('bwgoodmorning', ['beinbeuger'], ['gesaess', 'ruecken_unten'], { ankle: [122, 182], leg: [74, 94], torso: -14, arm: hd(176, 76, -1) },
  J => ({ front: arcA(J.hip[0], J.hip[1], 50, -70, -20) }));
mf('firehydrant', ['abduktoren', 'gesaess'], [], { ...TOPQ, legR: [70, -70, 1, 1] },
  J => ({ back: floorT(), front: arcA(J.hip[0], J.hip[1], 40, 200, 250) }));
ms('deepsquathold', ['adduktoren', 'gesaess'], ['waden', 'quadrizeps'], { ...DSQ, torso: -74, arm: hd(146, 118, 1) });
mf('butterfly', ['adduktoren'], [], { view: 'front', at: [120, 246], s: .7, armR: [14, -20], legR: [105, -150, .9, .8] });
mf('shinbox', ['gesaess', 'adduktoren'], ['hueftbeuger', 'quadrizeps'], { view: 'front', at: [120, 236], s: .7, armR: [30, 0], legR: [24, -114, .4, 1], legL: [92, 70, 1, .4] },
  J => ({ front: lineA([J.hip[0] + 52, J.hip[1] + 10], [J.hip[0] + 52, J.hip[1] - 30]) }));
mf('adductorrock', ['adduktoren'], ['beinbeuger'], { ...TOPQ, legR: [90, 0, 1, 1] },
  J => ({ back: floorT(), front: lineA([J.hip[0] - 10, J.hip[1] - 46], [J.hip[0] + 22, J.hip[1] - 46], true) }));
ms('slrdl', ['beinbeuger', 'gesaess'], ['ruecken_unten'], { ankle: [122, 182], leg: [86, 94], leg2: [178, 178], foot2: 100, torso: -4, arm: [90, 90] });
ms('hipairplane', ['gesaess', 'abduktoren'], ['beinbeuger'], { ankle: [122, 182], leg: [86, 94], leg2: [178, 178], foot2: 100, torso: -4, arm: [-70, -70], arm2: [100, 100] },
  J => ({ front: turnA(J.mid[0], J.mid[1] + 18, 28) }));
ms('figurefour', ['gesaess'], ['abduktoren'], { hip: [136, 176], ...SUPN, leg: [-70, 8], foot: -80, leg2: ft(176), arm: hd(150, 150, -1) });
ms('strapham', ['beinbeuger'], ['waden'], { hip: [134, 177], ...SUPN, leg: [-95, -95], foot: -10, leg2: [0, 0], foot2: -80, arm: hd(112, 140, -1) },
  J => ({ front: band(J.hand, J.ankle) }));

// ---------- Wirbelsäule und Rumpf ----------
ms('catcow', ['ruecken_unten'], ['bauch', 'trapez'], { ...QUAD, torso: -36, curl: 34 },
  J => ({ front: lineA([J.mid[0], J.mid[1] - 40], [J.mid[0], J.mid[1] - 16], true) }));
ms('birddog', ['ruecken_unten', 'gesaess'], ['schulter_vorne', 'bauch'], { ...QUAD, arm: [-6, -6], arm2: hd(132, 186, 1), leg2: [180, 180], foot2: 180 });
ms('deadbug', ['bauch'], ['hueftbeuger'], { hip: [130, 177], ...SUPN, leg: [-90, 0], leg2: [-30, -30], arm: [-90, -90], arm2: [-160, -160] });
ms('pelvictilt', ['bauch', 'ruecken_unten'], ['gesaess'], { hip: [132, 177], ...SUPN, leg: ft(170), arm: hd(126, 186, -1) },
  J => ({ front: arcA(J.hip[0], J.hip[1] - 8, 16, 200, 330) }));
ms('scorpion', ['hueftbeuger', 'bauch'], ['brust', 'quadrizeps'], { ...PRONE, leg: [200, -80], foot: -60, arm: [10, 10] },
  J => ({ front: arcA(J.hip[0], J.hip[1], 50, 200, 270) }));
mf('standrot', ['bauch'], ['ruecken_unten', 'lat'], { ...FRONT, armR: [90, 0], headTurn: 25 },
  J => ({ front: turnA(J.hip[0], J.hip[1] - 26, 40) }));
ms('childpose', ['lat', 'ruecken_unten'], ['gesaess'], { hip: [80, 168], torso: 2, curl: 26, leg: [18, 180], foot: 180, arm: [172, 172], zoom: 1.4, zoomAt: [120, 188] });
ms('cobrapress', ['bauch'], ['ruecken_unten', 'brust'], { ...PRONE, hip: [90, 176], torso: -24, arm: hd(150, 186, 1) },
  J => ({ front: lineA([J.sh[0] + 22, J.sh[1] + 20], [J.sh[0] + 22, J.sh[1] - 10], true) }));
const SPL = { view: 'front', at: [116, 211], s: .64, rot: -50, armL: [40, 0], armR: [130, 0], legR: [2, 0] };  // Seitstütz auf der Hand
mf('sideplankthread', ['bauch'], ['schulter_vorne', 'abduktoren'], SPL,
  J => ({ front: arcA(J.handR[0], J.handR[1] + 40, 34, -110, 30) }));
mf('lyingtwist', ['ruecken_unten', 'bauch'], ['gesaess', 'brust'], { view: 'front', at: [128, 162], s: .6, rot: -90, noGround: true, armR: [90, 0], legR: [80, -80], legL: [-62, 62] },
  J => ({ back: floorT(), front: arcA(J.hip[0] + 34, J.hip[1], 34, 40, -50) }));
mf('pallof', ['bauch'], ['schulter_vorne'], { ...FRONT, armR: [12, -40, .6, .5] },
  J => ({ back: tower(16), front: band([(J.handR[0] + J.handL[0]) / 2, J.handR[1]], [24, J.handR[1]]) }));
mf('sidebend', ['lat', 'bauch'], [], { ...FRONT, lean: 16, armR: [10, 0], armL: [170, 10] },
  J => ({ front: arcA(J.hip[0], J.hip[1], 96, -120, -76) }));

// ---------- Brustwirbelsäule ----------
ms('openbook', ['brust', 'bauch'], ['schulter_vorne', 'lat'], { ...SIDEL, arm: [-90, -90], arm2: [90, 90] },
  J => ({ back: floorT(), front: arcA(J.sh[0], J.sh[1], 54, 80, -80) }));
ms('threadneedle', ['trapez', 'schulter_hinten'], ['lat', 'ruecken_unten'], { ...QUAD, torso: 0, curl: 10, arm: [120, 175], arm2: hd(150, 186, 1) },
  J => ({ front: arcA(J.sh[0], J.sh[1], 40, 140, 200) }));
ms('quadrot', ['trapez', 'lat'], ['brust'], { ...QUAD, arm: [-80, 140], arm2: hd(132, 186, 1) },
  J => ({ front: arcA(J.sh[0], J.sh[1], 36, -40, -130) }));
ms('rollerext', ['trapez'], ['bauch', 'brust'], { hip: [150, 177], ...SUPN, torso: 192, curl: -26, leg: ft(196), arm: [-150, 30] },
  () => ({ back: roll(116, 180, 9) }));
ms('benchtspine', ['lat', 'trapez'], ['trizeps'], { hip: [76, 140], torso: 8, curl: -14, leg: [90, 180], foot: 180, arm: { to: [136, 110], bend: -1 } },
  () => ({ back: benchFlat(142, 228, 136) }));
mf('wallangel', ['schulter_hinten', 'trapez'], ['brust'], { ...FRONT, armR: [90, 90] },
  J => ({ back: rect(16, 8, 208, 182, 'wall'), front: lineA([J.handR[0] + 14, J.handR[1] + 20], [J.handR[0] + 14, J.handR[1] - 16], true) }));
ms('sphinx', ['bauch'], ['ruecken_unten'], { ...PRONE, hip: [90, 176], torso: -22, arm: [90, 0] });
mf('seatedtwist', ['bauch', 'ruecken_unten'], ['gesaess'], { view: 'front', at: [120, 246], s: .7, headTurn: 35, armR: [20, -60], armL: [10, 0], legR: [105, -150, .9, .8] },
  J => ({ front: turnA(J.hip[0], J.hip[1] - 40, 34) }));
ms('reachroll', ['trapez', 'schulter_hinten'], ['lat'], { hip: [80, 170], torso: 0, curl: 18, leg: [16, 180], foot: 180, arm: [-14, -14], arm2: hd(190, 182, 1) },
  J => ({ front: lineA([J.hand[0] - 10, J.hand[1] + 16], [J.hand[0] - 10, J.hand[1] - 12]) }));
ms('windmill', ['brust', 'schulter_vorne'], ['lat'], { ...SIDEL, arm: [-30, -30], arm2: [90, 90] },
  J => ({ back: floorT(), front: arcA(J.sh[0], J.sh[1], 58, 100, -220) }));

// ---------- Schulter ----------
mf('armcircles', ['schulter_seite'], ['trapez', 'schulter_vorne'], { ...FRONT, armR: [90, 0] },
  J => ({ front: arcA(J.handR[0], J.handR[1], 9, -160, 160) + arcA(J.handL[0], J.handL[1], 9, -20, 300) }));
mf('pullapart', ['schulter_hinten'], ['trapez'], { ...BACK, armR: [86, 6] }, J => ({ front: band(J.handR, J.handL) }));
mf('dislocates', ['schulter_vorne', 'brust'], ['lat'], { ...FRONT, armR: [160, 6] },
  J => ({ front: stick([J.handL[0] - 10, J.handL[1]], [J.handR[0] + 10, J.handR[1]]) + arcA(J.hip[0], J.handR[1] + 30, 34, -150, -30) }));
ms('scappushup', ['trapez'], ['brust', 'schulter_vorne'], { hip: [108.6, 145.9], torso: -24.3, leg: [155.7, 155.7], foot: 100, arm: [90, 90] },
  J => ({ front: lineA([J.sh[0] - 6, J.sh[1] - 34], [J.sh[0] - 6, J.sh[1] - 14], true) }));
mf('scappull', ['trapez', 'lat'], ['unterarme'], { view: 'back', at: [120, 182], s: .62, armR: [168, 0], legR: [1, 0], shrug: -4 },
  J => ({ back: rect(28, 0, 6, 190, 'eq2') + rect(206, 0, 6, 190, 'eq2') + rect(28, J.handR[1] - 3, 184, 5, 'eq2'), front: lineA([J.hip[0] + 40, J.hip[1] - 30], [J.hip[0] + 40, J.hip[1] - 54]) }));
mf('deadhang', ['lat'], ['unterarme', 'schulter_vorne'], { view: 'back', at: [120, 182], s: .62, armR: [168, 0], legR: [1, 0] },
  J => ({ back: rect(28, 0, 6, 190, 'eq2') + rect(206, 0, 6, 190, 'eq2') + rect(28, J.handR[1] - 3, 184, 5, 'eq2') }));
mf('ytw', ['schulter_hinten', 'trapez'], ['ruecken_unten'], { view: 'back', at: [128, 162], s: .6, rot: -90, noGround: true, armR: [150, 0], legR: [2, 0] }, () => ({ back: floorT() }));
mf('bandextrot', ['schulter_hinten'], [], { ...FRONT, armR: [6, -50, 1, .55] }, J => ({ front: band(J.handR, J.handL) }));
ms('sleeper', ['schulter_hinten'], [], { ...SIDEL, arm: [90, 160], arm2: [-60, -60] },
  J => ({ back: floorT(), front: arcA(J.el[0], J.el[1], 26, 200, 150) }));
ms('doorchest', ['brust'], ['schulter_vorne'], { ankle: [120, 182], leg: [86, 94], torso: -82, arm: [180, -90] },
  J => ({ back: rect(J.el[0] - 9, 10, 6, 180, 'eq2') }));
mf('crossbody', ['schulter_hinten'], ['trapez'], { ...FRONT, armR: [-84, 0], armL: [-20, -120] });
mf('shouldercars', ['schulter_seite', 'schulter_vorne', 'schulter_hinten'], [], { ...FRONT, armR: [150, 0], armL: [6, 0] },
  J => ({ front: arcA(J.shR[0], J.shR[1], 52, -150, 120) }));
ms('wallslide', ['schulter_vorne', 'trapez'], ['lat'], { ankle: [110, 182], leg: [90, 90], torso: -90, arm: { to: [150, 46], bend: 1 } },
  J => ({ back: wall(154), front: lineA([J.hand[0] - 10, J.hand[1] + 30], [J.hand[0] - 10, J.hand[1] - 2]) }));
ms('latwall', ['lat'], ['beinbeuger', 'trizeps'], { ankle: [92, 182], leg: [90, 90], torso: 0, arm: [-6, -6] },
  J => ({ back: wall(J.hand[0] + 4) }));
mf('proneswimmer', ['schulter_hinten', 'trapez'], ['ruecken_unten'], { view: 'back', at: [128, 162], s: .6, rot: -90, noGround: true, armR: [170, 0], armL: [40, 60], legR: [2, 0] },
  J => ({ back: floorT(), front: arcA(J.shR[0], J.shR[1], 40, 0, 120) }));
mf('overheadpullapart', ['schulter_hinten', 'trapez'], ['lat'], { ...FRONT, armR: [165, 0] }, J => ({ front: band(J.handR, J.handL) }));
mf('halo', ['schulter_vorne', 'trapez'], ['trizeps'], { ...FRONT, armR: [150, -130], armL: [40, 140] },
  J => ({ front: kb([(J.handR[0] + J.handL[0]) / 2, Math.min(J.handR[1], J.handL[1]) - 10]) + arcA(J.head[0], J.head[1], 30, -200, 20) }));
mf('shoulderrolls', ['trapez'], ['schulter_hinten'], FRONT,
  J => ({ front: arcA(J.shR[0], J.shR[1] - 4, 9, -160, 160) + arcA(J.shL[0], J.shL[1] - 4, 9, -20, 300) }));

// ---------- Arme ----------
ms('wristcircles', ['unterarme'], [], { ...STAND, arm: [80, 0] }, J => ({ front: arcA(J.hand[0] + 6, J.hand[1], 9, -160, 160) }));
ms('wristflexor', ['unterarme'], [], QUAD, J => ({ front: lineA([J.hand[0] + 14, 180], [J.hand[0] - 6, 180]) }));
ms('wristextensor', ['unterarme'], [], { ...STAND, arm: [0, 0], arm2: [60, -10] }, J => ({ front: arcA(J.hand[0], J.hand[1], 12, -60, 60) }));
ms('wristrocks', ['unterarme'], [], QUAD, J => ({ front: lineA([J.sh[0] - 14, J.sh[1] - 22], [J.sh[0] + 14, J.sh[1] - 22], true) }));
ms('pronsup', ['unterarme'], ['bizeps'], { ...STAND, arm: [80, 0] }, J => ({ front: turnA(J.hand[0] - 6, J.hand[1] + 10, 12) }));
ms('fingerext', ['unterarme'], [], { ...STAND, arm: [80, 0] }, J => ({ front: `<circle cx="${f1(J.hand[0] + 5)}" cy="${f1(J.hand[1])}" r="5" class="band" fill="none"/>` }));
mf('tricepsoh', ['trizeps'], ['lat'], { ...FRONT, armR: [170, 168], armL: [140, 120] });
ms('bicepswall', ['bizeps'], ['brust', 'schulter_vorne'], { ankle: [120, 182], leg: [90, 90], torso: -90, arm: [172, 172] }, J => ({ back: wall(J.hand[0] - 10) }));
ms('fistspread', ['unterarme'], [], { ...STAND, arm: [80, 0] }, J => ({ front: arcA(J.hand[0] + 4, J.hand[1], 10, -70, 70, true) }));
mf('prayer', ['unterarme'], [], { ...FRONT, armR: [14, -152] });

// ---------- Nacken ----------
mf('neckrot', ['trapez'], [], { view: 'front', at: [120, 330], s: 1.5, noGround: true, armR: [8, 0], legR: [3, 0], headTurn: 40 }, J => ({ front: turnA(J.head[0], J.head[1] - 22, 22) }));
mf('necktilt', ['trapez'], [], { view: 'front', at: [120, 330], s: 1.5, noGround: true, armR: [8, 0], legR: [3, 0], headTilt: 24 }, J => ({ front: arcA(J.head[0], J.head[1] + 20, 34, -120, -70, true) }));
ms('chintuck', ['trapez'], [], { ...STAND, head: -6, zoom: 1.8, zoomAt: [122, 26] }, J => ({ front: lineA([J.sh[0] + 30, J.sh[1] - 18], [J.sh[0] + 16, J.sh[1] - 18]) }));
ms('nod', ['trapez'], [], { ...STAND, head: 20, zoom: 1.8, zoomAt: [122, 26] }, J => ({ front: arcA(J.sh[0] + 2, J.sh[1] - 22, 20, -50, 30, true) }));
mf('uppertrap', ['trapez'], [], { view: 'front', at: [120, 330], s: 1.5, noGround: true, armR: [8, 0], legR: [3, 0], headTilt: -28, armL: [145, 118] });
mf('levator', ['trapez'], [], { view: 'front', at: [120, 330], s: 1.5, noGround: true, armR: [8, 0], legR: [3, 0], headTilt: -18, headTurn: -40, armL: [145, 118] });
ms('chintuckwall', ['trapez'], [], { ankle: [96, 182], leg: [90, 90], torso: -90, arm: [90, 90], head: -6, zoom: 1.8, zoomAt: [98, 26] },
  J => ({ back: wall(78), front: lineA([J.sh[0] + 30, J.sh[1] - 18], [J.sh[0] + 16, J.sh[1] - 18]) }));

/* ---------- v464 Etappe 6: Bewegung der Mobility-Übungen ----------
   mAnim(id, kf, o): Stützstellen für u > 0; die Stützstelle bei u = 0 ist das bisherige Bild (Werte aus der Haltung).
   o = { T: Zeiten, st: Start (0 = Standbild), post, eq }. Kreisbewegungen: letzte Stützstelle = erste, T [halten, Dauer, 0, 0] (nahtlose Schleife).
   Reine Dehnhalten bleiben still. */
const M_DEF = P => ({ foot: 0, foot2: P.foot != null ? P.foot : 0, curl: 0, shrug: 0, headTurn: 0, headTilt: 0, head: 0, wrist: 0, wrist2: 0, lean: 0,
  legL: P.legR, armL: P.armR, leg2: P.leg, arm2: P.arm });
function mAnim(id, kf, o = {}) {
  const sc = SCM[id], P = sc.pose, D = M_DEF(P), k0 = {};
  for (const [, K] of kf) for (const k of Object.keys(K)) if (!(k in k0)) {
    let v = P[k] !== undefined ? P[k] : D[k];
    if (Array.isArray(v) && Array.isArray(K[k]) && v.length < K[k].length) v = [...v, ...Array(K[k].length - v.length).fill(1)];
    k0[k] = v;
  }
  sc.pose = kfPose({ ...P, kf: [[0, k0], ...kf], T: o.T || [.4, 1, .3, 1.1], st: o.st != null ? o.st : 0, ...(o.post ? { post: o.post } : {}) });
  if (o.eq) sc.eq = o.eq;
}
const LOOP = d => ({ T: [.1, d, 0, 0] });
// Ganzkörper
mAnim('worldsgreatest', [[1, { arm2: [72, 82] }]]);
mAnim('inchworm', [[1, { hip: [150, 150], torso: -12, arm: hd(214, 186, 1) }]], { T: [.4, 1.4, .3, 1.4] });
mAnim('squattostand', [[1, { leg: [78, 96], torso: 66 }]]);
mAnim('bearcrawl', [[1, { arm: hd(118, 186, 1), leg: [106, 172] }]], { T: [.1, .5, .1, .5] });
mAnim('ohsquatstick', [[1, { leg: [86, 93], torso: -88, arm: [-94, -94] }]]);
mAnim('lungetwist', [[1, { arm: [70, -100], arm2: [70, -100] }]]);
mAnim('planktodog', [[1, { hip: [151, 144], torso: -26.6, arm: [92, 92] }]], { T: [.4, 1.2, .3, 1.2] });
mAnim('crabreach', [[1, { arm: [60, 70], hip: [114, 162], torso: 188 }]]);
// Sprunggelenk und Fuß
mAnim('kneetowall', [[1, { hip: [102, 144] }]]);
mAnim('anklecircles', [[.25, { foot: 22 }], [.5, { foot: -10 }], [.75, { foot: -42 }], [1, { foot: -10 }]], LOOP(2.4));
const SCR_B = (() => { const P = SCM.slowcalfraise.pose, o = ballOff(P.foot); return [P.ankle[0] + o[0], P.ankle[1] + o[1]]; })();
mAnim('slowcalfraise', [[1, { foot: -4 }]], { T: [1, 1.6, .2, 1.6], post: Q => ({ ...Q, ankle: ankleOnBall(SCR_B, Q.foot), foot2: Q.foot }) });
mAnim('bandankle', [[1, { hip: [100, 144] }]]);
mAnim('heeltoewalk', [[1, { leg: { to: [92, 176], bend: -1 }, leg2: { to: [140, 176], bend: -1 }, arm: [110, 110], arm2: [70, 70] }]], { T: [.1, .6, .1, .6] });
mAnim('toeyoga', [[1, { foot: -14 }]], { T: [.4, .6, .4, .6] });
mAnim('ankleRock', [[1, { leg: [-4, 124] }]]);
mAnim('dogpedal', [[1, { leg: { to: [88, 176], bend: 1 }, foot: 40, leg2: { to: [76, 182], bend: 1 }, foot2: 0 }]], { T: [.2, .6, .2, .6] });
mAnim('tibraise', [[1, { foot: -2 }]], { T: [.4, .6, .3, .7] });
mAnim('calfroll', [[1, { hip: [76, 170] }]], { T: [.2, 1.2, .2, 1.2] });
// Knie
mAnim('spanishsquat', [[1, { leg: [86, 92], torso: -86 }]]);
mAnim('tke', [[1, { leg: [90, 90] }]], { T: [.4, .6, .5, .8] });
const QR_K = [82, 184];
SCM.quadrock.pose = { ...SCM.quadrock.pose, th: 90 };
mAnim('quadrock', [[1, { th: 36, torso: -2 }]], { post: Q => { const k = d2(Q.th != null ? Q.th : 90); return { ...Q, hip: [QR_K[0] - k[0] * L2.thigh, QR_K[1] - k[1] * L2.thigh], leg: [Q.th != null ? Q.th : 90, 180] }; } });
mAnim('pausesquat', [[1, { leg: [86, 93], torso: -86, arm: [80, 80] }]], { T: [1.2, 1, .2, 1] });
mAnim('reverselunge', [[.5, { hip: [126, 104], leg2: { to: [100, 168], bend: -1 }, foot2: 60 }], [1, { hip: [142, 99], leg2: { to: [136, 182], bend: -1 }, foot2: 0 }]], { T: [.4, 1.4, .3, 1.4] });
mAnim('petersonstep', [[1, { leg: [88, 92], foot: 6 }]]);
// Hüfte
mAnim('ninetyninety', [[1, { legR: [92, 70, 1, .4], legL: [24, -114, .4, 1] }]], { T: [.4, 1.2, .4, 1.2] });
mAnim('hipcars', [[.33, { legR: [30, -24, 1, .6] }], [.66, { legR: [0, 0, .3, 1] }], [1, { legR: [70, -70, 1, 1] }]], LOOP(2.6));
mAnim('legswingfront', [[1, { leg: [140, 140] }]], { T: [.05, .6, .05, .6] });
mAnim('legswingside', [[1, { legR: [-16, 0] }]], { T: [.05, .6, .05, .6] });
mAnim('cossack', [[1, { legR: [38, 0], legL: [55, -51] }]], { T: [.4, 1.2, .4, 1.2] });
mAnim('frogrock', [[1, { at: [150, 168] }]], { T: [.3, .9, .3, .9] });
mAnim('hipflexorreach', [[1, { arm2: [86, 88], hip: [104, 144] }]]);
mAnim('glutebridge', [[1, { hip: [142, 174], torso: 178 }]]);
mAnim('monsterwalk', [[.25, { legR: [26, -26], legL: [9, -9] }], [.5, { legR: [12, -12], legL: [12, -12] }], [.75, { legR: [9, -9], legL: [26, -26] }], [1, { legR: [12, -12], legL: [12, -12] }]], LOOP(2.4));
mAnim('clamshell', [[1, { legR: [2, 0, 1, .45] }]]);
mAnim('hamsweep', [[1, { torso: -86, arm: [100, 100] }]]);
mAnim('bwgoodmorning', [[1, { torso: -86, leg: [86, 93] }]], { post: armFollow(SCM.bwgoodmorning.pose) });
mAnim('firehydrant', [[1, { legR: [2, 0, .3, 1] }]]);
mAnim('shinbox', [[1, { legR: [92, 70, 1, .4], legL: [24, -114, .4, 1] }]], { T: [.4, 1.2, .4, 1.2] });
mAnim('adductorrock', [[1, { at: [150, 168] }]], { T: [.3, .9, .3, .9] });
mAnim('slrdl', [[1, { torso: -88, leg2: [96, 92], foot2: 0 }]]);
mAnim('hipairplane', [[1, { arm: [100, 100], arm2: [-70, -70] }]], { T: [.4, 1, .4, 1] });
// Wirbelsäule und Rumpf
mAnim('catcow', [[1, { torso: -6, curl: -30 }]], { T: [.5, 1.2, .5, 1.2] });
mAnim('birddog', [[1, { arm: [84, 90], leg2: [90, 180] }]]);
mAnim('deadbug', [[1, { leg: [-14, -14], leg2: [-90, 0], arm: [-170, -170], arm2: [-90, -90] }]], { T: [.3, 1, .3, 1] });
mAnim('pelvictilt', [[1, { torso: 175 }]], { T: [.4, .7, .4, .7] });
mAnim('scorpion', [[1, { leg: [184, 184], foot: 180 }]]);
mAnim('standrot', [[1, { headTurn: -25, armL: [90, 0, .45, .45] }]], { T: [.3, 1, .3, 1] });
SCM.standrot.pose = { ...SCM.standrot.pose, kf: [[0, { headTurn: 25, armR: [90, 0, .45, .45], armL: [90, 0, 1, 1] }], [1, { headTurn: -25, armR: [90, 0, 1, 1], armL: [90, 0, .45, .45] }]] };
SCM.standrot.pose = kfPose(SCM.standrot.pose);
mAnim('cobrapress', [[1, { torso: -4 }]]);
mAnim('sideplankthread', [[1, { armR: [-40, 10] }]]);
mAnim('lyingtwist', [[1, { legR: [-62, 62], legL: [80, -80] }]], { T: [.4, 1.3, .4, 1.3] });
mAnim('pallof', [[1, { armR: fbArm3(sph(88, -14), sph(88, -10)) }]], { T: [.3, .7, .8, .7] });
mAnim('sidebend', [[1, { lean: -16, armR: [170, 10], armL: [10, 0] }]], { T: [.4, 1.1, .4, 1.1] });
// Brustwirbelsäule
mAnim('openbook', [[1, { arm: [90, 90] }]]);
mAnim('threadneedle', [[1, { arm: [-80, -88], torso: -12 }]]);
mAnim('quadrot', [[1, { arm: [110, -60] }]]);
mAnim('rollerext', [[1, { curl: 4 }]]);
mAnim('wallangel', [[1, { armR: [160, 10] }]]);
mAnim('reachroll', [[1, { arm: [4, 4] }]]);
mAnim('windmill', [[.5, { arm: [-150, -150] }], [1, { arm: [-262, -262] }]], { T: [.3, 1.6, .3, 1.6] });
// Schulter
mAnim('armcircles', [[.25, { armR: [104, 6, 1, .8] }], [.5, { armR: [90, 0, 1, .6] }], [.75, { armR: [76, -6, 1, .8] }], [1, { armR: [90, 0, 1, 1] }]], LOOP(1.2));
mAnim('pullapart', [[1, { armR: fbArm3(sph(84, 0), sph(84, 0)) }]]);
mAnim('dislocates', [[1, { armR: [30, 4] }]], { T: [.3, 1.2, .3, 1.2] });
mAnim('scappushup', [[1, { hip: [108.6, 150], torso: -22 }]], { T: [.3, .6, .3, .6] });
const SCP_Y = fbPoints(SCM.scappull.pose).handR[1];
mAnim('scappull', [[1, { at: [120, 175] }]], { T: [.3, .6, .4, .7], eq: J => ({ back: rect(28, 0, 6, 190, 'eq2') + rect(206, 0, 6, 190, 'eq2') + rect(28, SCP_Y - 3, 184, 5, 'eq2'), front: lineA([J.hip[0] + 40, J.hip[1] - 30], [J.hip[0] + 40, J.hip[1] - 54]) }) });
mAnim('ytw', [[.5, { armR: [90, 0] }], [1, { armR: [60, 70] }]], { T: [.4, 1.6, .4, 1.6] });
mAnim('bandextrot', [[1, { armR: [6, 40, 1, .55] }]]);
mAnim('shouldercars', [[1, { armR: [10, 0] }]], { T: [.2, 1.4, .2, 1.4] });
mAnim('wallslide', [[1, { arm: { to: [146, 6], bend: 1 } }]]);
mAnim('proneswimmer', [[1, { armR: [20, 0], armL: [170, 0] }]], { T: [.3, 1.1, .3, 1.1] });
mAnim('overheadpullapart', [[1, { armR: [110, 0] }]]);
mAnim('halo', [[1, { armR: [40, 140], armL: [150, -130] }]], { T: [.2, 1.2, .2, 1.2] });
mAnim('shoulderrolls', [[.5, { shrug: 7 }], [1, { shrug: 0 }]], LOOP(1.4));
// Arme
mAnim('wristcircles', [[.25, { wrist: -40 }], [.5, { wrist: 0 }], [.75, { wrist: 40 }], [1, { wrist: 0 }]], LOOP(1.6));
mAnim('wristrocks', [[1, { hip: [96, 141], torso: -12 }]], { T: [.3, .8, .3, .8] });
// Nacken
mAnim('neckrot', [[1, { headTurn: -40 }]], { T: [.4, 1.2, .4, 1.2] });
mAnim('necktilt', [[1, { headTilt: -24 }]], { T: [.4, 1.2, .4, 1.2] });
mAnim('chintuck', [[1, { head: 6 }]], { T: [.6, .6, .4, .6] });
mAnim('nod', [[1, { head: -20 }]], { T: [.3, .8, .3, .8] });
mAnim('chintuckwall', [[1, { head: 6 }]], { T: [.6, .6, .4, .6] });
// ===== scY.js =====
/* Yoga-Szenen (eine je Haltung, Schlüssel = id aus YOGA_POSES). Rot = hier spürst du die Haltung, orange = hält und stabilisiert. */
const SCY = {};
const ys = (id, p, s, pose, eq) => { SCY[id] = { n: id, ex: [id], p, s, view: 'side', pose, eq }; };
const yf = (id, p, s, pose, eq) => { SCY[id] = { n: id, ex: [id], p, s, view: pose.view, pose, eq }; };
// aus einer Mobility-Szene übernehmen (Haltung ggf. angepasst)
const yr = (id, mob, p, s, patch = {}, eq) => { const m = SCM[mob]; SCY[id] = { ...m, n: id, ex: [id], p: p || m.p, s: s || m.s, pose: { ...m.pose, ...patch }, eq: eq === undefined ? m.eq : eq }; };
const SEATX = { view: 'front', at: [120, 246], s: .7, armR: [24, -40], legR: [100, -158, .9, .8] };   // Schneidersitz von vorn
const SEIZA = { hip: [92, 168], torso: -90, leg: [16, 180], foot: 180, arm: hd(128, 166, 1) };        // Fersensitz
const STAFF = { hip: [90, 178], torso: -90, leg: [0, 0], foot: -80, arm: hd(92, 186, 1) };             // Langsitz
const SAVA = { hip: [134, 177], ...SUPN, leg: [0, 0], foot: -70, arm: [4, 4] };                         // Rückenlage gestreckt
const W2 = { view: 'front', at: [120, 203], s: .72, armR: [90, 0], legR: [50, -50], legL: [40, 0] };  // Krieger II
const CROW = { hip: [108, 118], torso: 26, leg: [38, 200], foot: 200, arm: hd(150, 186, 1) };
const PLANK = { hip: [108.6, 145.9], torso: -24.3, leg: [155.7, 155.7], foot: 100, arm: [90, 90] };
const SHST = { hip: [100, 141], torso: 90, curl: 60, leg: [-90, -90], foot: -90, arm: hd(96, 146, 1) };  // Schulterstand
const breath = J => ({ front: lineA([J.hip[0] + 46, J.hip[1] - 50], [J.hip[0] + 46, J.hip[1] - 76], true) });

// ---------- Aufwärmen ----------
yr('catcow', 'catcow');
ys('tabletop', ['bauch'], ['schulter_vorne', 'ruecken_unten'], QUAD);
yr('threadneedle', 'threadneedle');
yr('birddog', 'birddog');
yr('hipcircles', 'hipcars');
yf('neckstretch', ['trapez'], [], { ...SEATX, headTilt: -24, armL: [145, 118] });
yr('shouldercircles', 'armcircles');
yr('wristmob', 'wristrocks');
yf('palmtree', ['lat', 'bauch'], [], { ...FRONT, lean: 14, armR: [172, 0], armL: [176, 0] }, J => ({ front: arcA(J.hip[0], J.hip[1], 96, -116, -78) }));

// ---------- Stehhaltungen ----------
yf('mountain', ['bauch'], ['quadrizeps', 'gesaess'], { ...FRONT, armR: [10, 0] });
ys('warrior1', ['hueftbeuger', 'quadrizeps'], ['schulter_vorne', 'gesaess'], { hip: [104, 128], torso: -90, leg: ft(156), leg2: { to: [40, 182], bend: -1 }, foot2: -20, arm: [-92, -92] });
yf('warrior2', ['quadrizeps', 'adduktoren'], ['schulter_seite', 'gesaess'], { ...W2, headTurn: 50 });
yf('reversewarrior', ['lat', 'bauch'], ['quadrizeps'], { ...W2, lean: -18, armR: [168, 0], armL: [20, 0], headTurn: 30 });
ys('humblewarrior', ['schulter_vorne', 'brust', 'beinbeuger'], ['quadrizeps'], { hip: [104, 128], torso: 72, leg: ft(156), leg2: { to: [40, 182], bend: -1 }, foot2: -20, arm: [-150, -150] });
yf('sideangle', ['lat', 'adduktoren'], ['quadrizeps'], { ...W2, lean: 50, armR: [50, 0], armL: [178, 0] });
yf('revsideangle', ['bauch', 'ruecken_unten'], ['quadrizeps', 'adduktoren'], { ...W2, lean: 45, armR: [135, 0], armL: [45, 0], headTurn: -30 }, J => ({ front: turnA(J.hip[0] + 30, J.hip[1] - 40, 22) }));
yf('triangle', ['beinbeuger', 'adduktoren', 'lat'], ['bauch'], { view: 'front', at: [120, 198], s: .72, lean: 60, armR: [60, 0], armL: [120, 0], legR: [30, 0], legL: [30, 0] });
yf('revtriangle', ['bauch', 'beinbeuger'], ['ruecken_unten'], { view: 'front', at: [120, 198], s: .72, lean: 60, armR: [120, 0], armL: [60, 0], legR: [30, 0], legL: [30, 0], headTurn: -30 },
  J => ({ front: turnA(J.hip[0] + 40, J.hip[1] - 30, 22) }));
ys('chair', ['quadrizeps'], ['gesaess', 'schulter_vorne'], { ankle: [124, 182], leg: [20, 108], torso: -60, arm: [-60, -60] });
ys('revchair', ['bauch'], ['quadrizeps'], { ankle: [124, 182], leg: [20, 108], torso: -60, arm: [60, -70] }, J => ({ front: turnA(J.mid[0], J.mid[1] - 10, 26) }));
ys('pyramid', ['beinbeuger'], ['waden'], { hip: [102, 113], torso: 64, curl: 14, leg: { to: [150, 182], bend: -1 }, leg2: { to: [54, 182], bend: -1 }, foot2: -20, arm: hd(146, 186, 1) });
ys('widefold', ['beinbeuger', 'adduktoren'], ['waden'], { ankle: [116, 182], leg: [90, 90], torso: 50, curl: 30, arm: hd(146, 186, 1) });
yf('goddess', ['adduktoren', 'quadrizeps'], ['gesaess', 'schulter_seite'], { view: 'front', at: [120, 206], s: .72, armR: [90, 90], legR: [60, -60] });
ys('highlunge', ['hueftbeuger', 'quadrizeps'], ['gesaess'], { hip: [108, 122], torso: -90, leg: ft(152), leg2: { to: [48, 178], bend: -1 }, foot2: 150, arm: [-92, -92] });
ys('lowlunge', ['hueftbeuger'], ['quadrizeps'], { hip: [104, 150], torso: -86, leg: ft(152), leg2: [125, 180], foot2: 180, arm: [-96, -96] });
yr('skandasana', 'cossack', ['adduktoren'], ['quadrizeps'], { armR: [18, -150] });

// ---------- Gleichgewicht ----------
yf('tree', ['gesaess', 'adduktoren'], ['waden', 'bauch'], { ...FRONT, armR: [165, -20], legR: [70, -150], legL: [2, 0] });
ys('warrior3', ['gesaess', 'beinbeuger'], ['ruecken_unten', 'schulter_vorne'], { ankle: [110, 182], leg: [86, 94], torso: -2, leg2: [178, 178], foot2: 100, arm: [-2, -2] });
yf('halfmoon', ['gesaess', 'abduktoren'], ['adduktoren', 'bauch'], { view: 'front', at: [128, 189], s: .72, lean: 85, armR: [85, 0], armL: [95, 0], legR: [8, 0], legL: [88, 0] });
yf('revhalfmoon', ['bauch', 'beinbeuger'], ['gesaess'], { view: 'front', at: [128, 189], s: .72, lean: 85, armR: [95, 0], armL: [85, 0], legR: [8, 0], legL: [88, 0], headTurn: -30 },
  J => ({ front: turnA(J.hip[0] - 30, J.hip[1] - 30, 20) }));
yf('eagle', ['schulter_hinten', 'abduktoren'], ['quadrizeps'], { ...FRONT, armR: [-50, -110, .9, .9], armL: [-30, -120], legR: [-14, -20], legL: [6, 4] });
ys('dancer', ['hueftbeuger', 'quadrizeps', 'brust'], ['gesaess', 'waden'], { ankle: [120, 182], leg: [88, 92], torso: -50, leg2: [150, -90], foot2: -100, arm: [-40, -40], arm2: [140, 150] });
ys('handtotoe', ['beinbeuger'], ['gesaess', 'bauch'], { hip: [110, 98], torso: -84, leg: [8, 8], foot: -70, leg2: [92, 90], arm: { to: [160, 96], bend: 1 } }, J => ({ front: band(J.hand, [J.ankle[0] + 10, J.ankle[1] - 4]) }));
ys('standsplit', ['beinbeuger'], ['hueftbeuger'], { ankle: [130, 182], leg: [90, 90], torso: 80, curl: 14, leg2: [-124, -124], foot2: -120, arm: hd(144, 186, 1) });
yf('sugarcane', ['quadrizeps', 'hueftbeuger'], ['gesaess'], { view: 'front', at: [128, 189], s: .72, lean: 85, armR: [85, 0], armL: [20, 0], legR: [8, 0], legL: [88, 0, 1, .35] });
ys('figurefour', ['gesaess'], ['quadrizeps'], { hip: [96, 128], torso: -58, leg: [0, 170], foot: 180, leg2: ft(128), arm: [-10, -10] });

// ---------- Rückbeugen ----------
ys('cobra', ['bauch'], ['ruecken_unten', 'brust'], { ...PRONE, torso: -30, arm: hd(144, 186, 1) });
yr('sphinx', 'sphinx');
ys('updog', ['bauch', 'brust', 'hueftbeuger'], ['ruecken_unten', 'trizeps'], { hip: [96, 166], torso: -45, leg: [176, 176], foot: 180, arm: [90, 90] });
ys('locust', ['ruecken_unten', 'gesaess'], ['beinbeuger', 'schulter_hinten'], { hip: [96, 174], torso: -10, leg: [188, 188], foot: 180, arm: [176, 176] });
ys('bow', ['brust', 'hueftbeuger', 'quadrizeps'], ['ruecken_unten', 'gesaess'], { hip: [100, 176], torso: -34, leg: [194, -45], foot: -60, arm: { to: [88, 136], bend: -1 } });
ys('bridge', ['hueftbeuger', 'brust'], ['gesaess'], { hip: [136, 148], torso: 150, farOff: [-2, -3], leg: ft(168), arm: [10, 10] });
ys('wheel', ['brust', 'hueftbeuger', 'bauch'], ['trizeps', 'gesaess'], { hip: [118, 110], torso: 150, curl: 20, farOff: [-2, -3], leg: ft(160), arm: hd(60, 186, -1) });
ys('camel', ['hueftbeuger', 'brust', 'bauch', 'quadrizeps'], ['ruecken_unten'], { hip: [110, 141], torso: -130, curl: -40, leg: [90, 180], foot: 180, arm: { to: [72, 178], bend: 1 } });
ys('fish', ['brust', 'bauch'], ['trapez'], { hip: [140, 178], ...SUPN, torso: 192, curl: -30, leg: [0, 0], foot: -80, arm: [4, 4] });
ys('reversetable', ['brust', 'schulter_vorne', 'hueftbeuger'], ['gesaess', 'trizeps'], { hip: [128, 140], ...SUPN, torso: 178, leg: [0, 90], foot: 0, arm: hd(72, 186, 1) });
ys('upwardplank', ['brust', 'schulter_vorne', 'hueftbeuger'], ['gesaess', 'trizeps'], { hip: [119.8, 146.8], ...SUPN, torso: 204.8, leg: [24.8, 24.8], foot: 60, arm: [90, 90] });
yf('wildthing', ['brust', 'hueftbeuger'], ['schulter_vorne'], { ...SPL, armR: [170, 0], legL: [-24, -70] });
ys('kingpigeon', ['hueftbeuger', 'quadrizeps', 'brust'], ['gesaess'], { hip: [100, 168], torso: -96, curl: -22, leg: [178, -96], foot: -90, leg2: [12, 160], foot2: 90, arm: [-120, -160] });
ys('puppy', ['lat', 'brust', 'schulter_vorne'], ['trizeps'], { hip: [84, 141], torso: 36.6, leg: [90, 180], foot: 180, arm: hd(186, 184, 1) });

// ---------- Vorbeugen ----------
ys('standfold', ['beinbeuger'], ['waden', 'ruecken_unten'], { ankle: [110, 182], leg: [90, 90], torso: 50, curl: 30, arm: hd(140, 186, 1) });
ys('halffold', ['beinbeuger'], ['ruecken_unten'], { ankle: [110, 182], leg: [90, 90], torso: 6, arm: hd(118, 146, 1) });
ys('seatedfold', ['beinbeuger'], ['waden', 'ruecken_unten'], { ...STAFF, torso: -58, curl: 42, zoom: 1.3, zoomAt: [120, 186], arm: hd(152, 172, 1) });
ys('headtoknee', ['beinbeuger'], ['ruecken_unten'], { ...STAFF, torso: -58, curl: 42, zoom: 1.3, zoomAt: [120, 186], leg2: [10, 176], foot2: 180, arm: hd(152, 172, 1) });
yf('revheadtoknee', ['lat', 'beinbeuger'], ['adduktoren'], { view: 'front', at: [120, 246], s: .7, lean: 40, armR: [40, 0], armL: [130, 0], legR: [88, 0], legL: [100, -158, .9, .8] });
yf('wideseatedfold', ['adduktoren', 'beinbeuger'], [], { view: 'front', at: [120, 246], s: .7, headTilt: 0, armR: [26, 0, .7, .7], legR: [78, 0] });
ys('tortoise', ['ruecken_unten', 'beinbeuger'], ['schulter_hinten'], { ...STAFF, torso: -8, curl: 30, leg: [-14, 14], arm: [150, 150] });
ys('rabbit', ['ruecken_unten', 'trapez'], ['schulter_hinten'], { hip: [84, 141], torso: 10, curl: 60, leg: [90, 180], foot: 180, arm: [170, 170] });
ys('halfboundlotusfold', ['beinbeuger', 'gesaess'], [], { hip: [110, 98], torso: 50, curl: 30, leg: [40, 170], foot: 170, leg2: [90, 90], arm: hd(142, 186, 1), arm2: [-160, -160] });
ys('foldclasp', ['beinbeuger', 'brust', 'schulter_vorne'], [], { ankle: [110, 182], leg: [90, 90], torso: 50, curl: 30, arm: [-112, -112] });

// ---------- Drehungen ----------
yr('halflordfishes', 'seatedtwist');
ys('marichi1', ['beinbeuger', 'ruecken_unten'], ['schulter_vorne'], { ...STAFF, torso: -26, curl: 24, leg: ft(136), leg2: [0, 0], foot2: -80, arm: [120, 60] });
ys('marichi3', ['bauch', 'ruecken_unten'], ['gesaess'], { ...STAFF, leg: ft(136), leg2: [0, 0], foot2: -80, arm: hd(140, 150, 1), arm2: hd(66, 186, 1) }, J => ({ front: turnA(J.mid[0], J.mid[1] - 10, 26) }));
yf('easytwist', ['bauch'], ['ruecken_unten'], { ...SEATX, headTurn: 35, armR: [30, -50], armL: [12, 0] }, J => ({ front: turnA(J.hip[0], J.hip[1] - 40, 34) }));
yr('supinetwist', 'lyingtwist');
yf('reclinedtwist', ['ruecken_unten', 'gesaess'], ['brust', 'beinbeuger'], { view: 'front', at: [128, 162], s: .6, rot: -90, noGround: true, armR: [90, 0], legR: [62, 0], legL: [-40, 0] },
  J => ({ back: floorT(), front: arcA(J.hip[0] + 34, J.hip[1], 34, 40, -50) }));
ys('revlowlunge', ['bauch', 'hueftbeuger'], ['quadrizeps'], { hip: [104, 150], torso: -60, leg: ft(152), leg2: [125, 180], foot2: 180, arm: [-90, -90], arm2: hd(150, 186, 1) }, J => ({ front: turnA(J.mid[0], J.mid[1] - 10, 26) }));
yf('bharadvaja', ['bauch'], ['ruecken_unten'], { view: 'front', at: [120, 246], s: .7, headTurn: 35, armR: [30, -50], legR: [-30, -110, .5, .9], legL: [96, 100, .9, .5] }, J => ({ front: turnA(J.hip[0], J.hip[1] - 40, 34) }));
ys('heelstwist', ['bauch'], ['ruecken_unten', 'quadrizeps'], { ...SEIZA, arm: hd(128, 160, 1), arm2: hd(66, 186, 1) }, J => ({ front: turnA(J.mid[0], J.mid[1] - 10, 26) }));

// ---------- Hüftöffner ----------
yr('halfpigeon', 'pigeon');
ys('lizard', ['hueftbeuger', 'adduktoren'], ['gesaess'], { hip: [104, 146], torso: 0, leg: ft(172), leg2: [125, 180], foot2: 180, arm: [90, 0] });
yr('boundangle', 'butterfly');
yf('firelog', ['gesaess', 'abduktoren'], ['adduktoren'], { ...SEATX, armR: [20, -20], legR: [80, -170, .5, 1] });
yf('cowface', ['trizeps', 'gesaess', 'schulter_vorne'], ['abduktoren'], { ...SEATX, armR: [172, 170], armL: [24, -150], legR: [-10, -150, .5, .9], legL: [60, -120, .6, .9] });
ys('happybaby', ['adduktoren', 'gesaess'], ['ruecken_unten'], { hip: [136, 177], ...SUPN, leg: [-124, -90], foot: -180, arm: { to: [124, 110], bend: -1 } });
yr('frog', 'frogrock', null, null, {}, J => ({ back: floorT() }));
ys('garland', ['adduktoren', 'waden'], ['gesaess'], { ...DSQ, torso: -80, arm: [70, -110] });
yr('reclinedfigurefour', 'figurefour');
ys('halfsplit', ['beinbeuger'], ['waden'], { hip: [104, 141], torso: -10, curl: 16, leg: [29, 29], foot: -70, leg2: [90, 180], foot2: 180, arm: hd(150, 186, 1) });
ys('splits', ['beinbeuger', 'hueftbeuger'], ['quadrizeps'], { hip: [110, 176], torso: -90, leg: [0, 0], foot: -80, leg2: [180, 180], foot2: 180, arm: [-90, -90] });
yf('gate', ['lat', 'adduktoren'], ['bauch'], { view: 'front', at: [120, 224], s: .72, lean: 30, armR: [40, 0], armL: [130, 0], legR: [60, 0], legL: [0, 0, 1, .3] });
yf('recboundangle', ['adduktoren'], ['brust'], { view: 'front', at: [128, 162], s: .6, rot: -90, noGround: true, armR: [40, 0], legR: [70, -140, .9, .9] }, () => ({ back: floorT() }));

// ---------- Sitzhaltungen ----------
yf('easyseat', [], ['ruecken_unten', 'bauch'], SEATX);
yf('lotus', ['gesaess', 'adduktoren'], ['waden'], { ...SEATX, legR: [95, -172, .9, .8] });
yf('halflotus', ['gesaess', 'adduktoren'], [], { ...SEATX, legR: [95, -172, .9, .8], legL: [100, -158, .9, .8] });
ys('thunderbolt', ['quadrizeps'], ['waden'], SEIZA);
ys('hero', ['quadrizeps'], [], { ...SEIZA, hip: [92, 172] });
ys('staff', ['beinbeuger'], ['ruecken_unten', 'bauch'], STAFF);
yf('accomplished', ['gesaess', 'adduktoren'], [], { ...SEATX, armR: [30, -30] });
ys('lion', [], ['trapez'], SEIZA, J => ({ front: lineA([J.sh[0] + 30, J.sh[1] - 22], [J.sh[0] + 52, J.sh[1] - 22]) }));

// ---------- Armbalancen ----------
ys('crow', ['bauch', 'schulter_vorne'], ['trizeps', 'unterarme'], CROW);
ys('sidecrow', ['bauch', 'schulter_vorne'], ['trizeps'], CROW, J => ({ front: turnA(J.hip[0], J.hip[1] - 26, 22) }));
yf('firefly', ['beinbeuger', 'adduktoren', 'bauch'], ['trizeps'], { view: 'front', at: [120, 243], s: .72, armR: [10, 0], legR: [100, 0] });
yf('eightangle', ['bauch'], ['trizeps', 'adduktoren'], { view: 'front', at: [120, 243], s: .72, lean: 30, armR: [10, 0], legR: [100, 0], legL: [-50, 0] });
yf('sideplank', ['bauch', 'schulter_seite'], ['abduktoren'], SPL);
yf('elephanttrunk', ['bauch', 'beinbeuger'], ['trizeps'], { view: 'front', at: [120, 243], s: .72, armR: [10, 0], legR: [100, 0], legL: [20, -10] });
ys('flyingpigeon', ['gesaess', 'bauch'], ['trizeps'], { hip: [98, 146], torso: 2, leg: [30, 180], foot: 180, leg2: [192, 192], foot2: 180, arm: { to: [150, 186], bend: -1 } });
ys('koundinya', ['bauch'], ['trizeps'], { ...CROW, leg: [10, 10], foot: 0, leg2: [190, 190], foot2: 180 });
ys('peacock', ['unterarme', 'bauch'], ['trizeps', 'ruecken_unten'], { hip: [96, 140], torso: 0, leg: [182, 182], foot: 180, arm: hd(146, 186, -1) });

// ---------- Umkehrhaltungen ----------
ys('downdog', ['beinbeuger', 'waden', 'lat'], ['schulter_vorne'], DOG);
ys('threeleggeddog', ['beinbeuger', 'hueftbeuger'], ['lat'], { ...DOG, leg2: [-150, -150], foot2: -150 });
ys('dolphin', ['schulter_vorne', 'beinbeuger'], ['lat'], { hip: [110, 110], torso: 58, leg: { to: [70, 182], bend: 1 }, foot: 0, arm: [90, 0] });
ys('headstand', ['schulter_vorne', 'bauch'], ['trapez', 'ruecken_unten'], { hip: [120, 104], torso: 90, leg: [-90, -90], foot: -90, arm: [60, 180] });
ys('tripodheadstand', ['schulter_vorne', 'bauch'], ['trizeps'], { hip: [120, 104], torso: 90, leg: [-90, -90], foot: -90, arm: [40, 90] });
ys('shoulderstand', ['trapez'], ['bauch', 'schulter_vorne'], SHST);
ys('plough', ['beinbeuger', 'ruecken_unten', 'trapez'], [], { ...SHST, leg: [155, 155], foot: 180 });
ys('forearmstand', ['schulter_vorne', 'bauch'], ['trizeps', 'ruecken_unten'], { hip: [120, 104], torso: 90, leg: [-90, -90], foot: -90, arm: [90, 0] });
ys('handstand', ['schulter_vorne'], ['trizeps', 'bauch'], { hip: [120, 66], torso: 90, leg: [-90, -90], foot: -90, arm: [94, 94], zoom: .8 });
ys('scorpion', ['brust', 'bauch', 'hueftbeuger'], ['schulter_vorne'], { hip: [130, 100], torso: 100, curl: -40, leg: [-70, 200], foot: 180, arm: [90, 0] });

// ---------- Rumpf ----------
ys('plank', ['bauch'], ['schulter_vorne', 'quadrizeps'], PLANK);
ys('forearmplank', ['bauch'], ['schulter_vorne'], { hip: [108, 162], torso: -8, leg: [170, 172], foot: 95, arm: [90, 0] });
ys('chaturanga', ['trizeps', 'brust'], ['bauch', 'schulter_vorne'], { hip: [106, 164], torso: -6, leg: [172, 172], foot: 100, arm: hd(152, 186, -1) });
ys('boat', ['bauch', 'hueftbeuger'], [], { hip: [110, 176], torso: -124, leg: [-46, -46], foot: -40, arm: [0, 0] });
ys('halfboat', ['bauch', 'hueftbeuger'], [], { hip: [110, 176], torso: -124, leg: [-46, 2], foot: 0, arm: [0, 0] });
ys('dolphinplank', ['bauch', 'schulter_vorne'], [], { hip: [108, 162], torso: -8, leg: [170, 172], foot: 95, arm: [90, 0] });
yf('forearmsideplank', ['bauch', 'abduktoren'], ['schulter_seite'], { ...SPL, at: [116, 222], rot: -72, armL: [18, 0, 1, .25], armR: [108, 0] });
ys('kneetonose', ['bauch'], ['schulter_vorne', 'hueftbeuger'], { ...PLANK, leg: [40, 150], foot: 100, leg2: [155.7, 155.7] });

// ---------- Boden und Entspannung ----------
yr('child', 'childpose');
ys('savasana', [], [], SAVA);
ys('recliningthero', ['quadrizeps', 'hueftbeuger'], ['bauch'], { hip: [118, 174], ...SUPN, torso: 204, leg: [4, 180], foot: 180, arm: [90, 180], zoom: 1.25, zoomAt: [118, 186] });
yr('supinebigtoe', 'strapham');
ys('kneestochest', ['ruecken_unten', 'gesaess'], [], { hip: [134, 177], ...SUPN, leg: [-112, -10], foot: -10, arm: { to: [148, 136], bend: -1 } });
ys('windrelieving', ['gesaess', 'ruecken_unten'], ['hueftbeuger'], { hip: [134, 177], ...SUPN, leg: [-112, -10], foot: -10, leg2: [0, 0], foot2: -70, arm: { to: [148, 136], bend: -1 } });
ys('crocodile', [], ['ruecken_unten'], { ...PRONE, arm: { to: [166, 176], bend: -1 } });
ys('onelegbridge', ['gesaess'], ['beinbeuger'], { hip: [136, 152], torso: 152, farOff: [-2, -3], leg: ft(168), leg2: [-60, -60], foot2: -60, arm: hd(126, 186, -1) });

// ---------- Yin ----------
ys('caterpillar', ['ruecken_unten', 'beinbeuger'], [], { ...STAFF, torso: -58, curl: 42, leg: [-6, 6], arm: hd(150, 172, 1), zoom: 1.3, zoomAt: [120, 186] });
yf('yinbutterfly', ['adduktoren', 'ruecken_unten'], [], { view: 'front', at: [120, 246], s: .7, headTilt: 0, armR: [14, -20], legR: [105, -150, .9, .8] });
ys('halfbutterfly', ['beinbeuger'], ['ruecken_unten'], { ...STAFF, torso: -58, curl: 42, leg: [-4, 4], leg2: [10, 176], foot2: 180, arm: hd(152, 172, 1), zoom: 1.3, zoomAt: [120, 186] });
ys('dragon', ['hueftbeuger'], ['adduktoren'], { hip: [104, 150], torso: -50, leg: ft(160), leg2: [125, 180], foot2: 180, arm: hd(150, 186, 1) });
ys('swan', ['gesaess', 'hueftbeuger'], [], { hip: [100, 168], torso: -94, leg: [178, 180], foot: 180, leg2: [12, 160], foot2: 90, arm: hd(126, 186, 1) });
SCY.saddle = { ...SCY.recliningthero, n: 'saddle', ex: ['saddle'] };
yf('shoelace', ['gesaess', 'abduktoren'], [], { ...SEATX, armR: [20, -30], legR: [-10, -150, .5, .9], legL: [60, -120, .6, .9] });
ys('seal', ['bauch', 'ruecken_unten'], [], { ...PRONE, torso: -40, arm: hd(150, 186, 1) });
SCY.dragonfly = { ...SCY.wideseatedfold, n: 'dragonfly', ex: ['dragonfly'] };
yf('banana', ['lat', 'abduktoren'], ['bauch'], { view: 'front', at: [128, 162], s: .6, rot: -90, noGround: true, lean: -18, armR: [170, 0], legR: [-14, 0], legL: [14, 0] }, () => ({ back: floorT() }));
ys('legsupwall', ['beinbeuger'], [], { hip: [150, 177], ...SUPN, leg: [-90, -90], foot: -180, arm: [4, 4] }, () => ({ back: wall(160) }));
ys('supportedbridge', ['hueftbeuger', 'ruecken_unten'], [], { hip: [136, 160], torso: 162, farOff: [-2, -3], leg: ft(170), arm: [10, 10] }, J => ({ back: rect(J.hip[0] - 12, J.hip[1] + 6, 24, 190 - J.hip[1] - 6, 'pad', 2) }));
ys('toesquat', ['waden'], [], { ...SEIZA, hip: [92, 160], foot: 120 });
ys('supportedchild', ['ruecken_unten', 'lat'], [], { hip: [80, 166], torso: -6, curl: 10, leg: [22, 180], foot: 180, arm: hd(180, 184, 1), zoom: 1.35, zoomAt: [120, 188] }, () => ({ back: rect(96, 168, 70, 18, 'eq3', 9) }));

// ---------- Atmung ----------
yf('nadishodhana', [], ['brust'], { ...SEATX, armR: [26, -170] });
yf('ujjayi', [], ['brust', 'bauch'], SEATX, breath);
yf('kapalabhati', ['bauch'], [], SEATX, J => ({ front: lineA([J.hip[0] + 44, J.hip[1] - 24], [J.hip[0] + 24, J.hip[1] - 24]) }));
yf('bhastrika', ['bauch'], ['brust'], { ...SEATX, armR: [170, 0] }, breath);
yf('bhramari', [], ['brust'], { ...SEATX, armR: [100, -150] });
yf('dirgha', ['bauch', 'brust'], [], { ...SEATX, armR: [20, -130], armL: [14, -100] }, breath);
yf('boxbreath', [], ['brust', 'bauch'], SEATX, J => { const x = J.hip[0] + 50, y = J.hip[1] - 80, d = 24;
  return { front: lineA([x, y + d], [x, y]) + lineA([x, y], [x + d, y]) + lineA([x + d, y], [x + d, y + d]) + lineA([x + d, y + d], [x, y + d]) }; });
yf('sitali', [], ['brust'], SEATX, breath);
yf('meditation', [], [], SEATX);
ys('bodyscan', [], [], SAVA, J => ({ front: lineA([J.sh[0] - 30, 150], [J.ankle[0] + 10, 150]) + `<circle cx="${f1(J.sh[0] - 22)}" cy="150" r="3" class="mvh"/>` }));

/* ---------- v464 Etappe 6: bewegte Yoga-Haltungen (Runden) ----------
   Aus Mobility übernommene Szenen (yr) bringen ihre Bewegung mit; angezeigt wird sie nur für die Haltungen in YOGA_MOVE (anim.js), Halteübungen bleiben still. */
const yAnim = (id, base, kf, T = [.4, 1.1, .4, 1.1]) => { const sc = SCY[id]; sc.pose = kfPose({ ...sc.pose, ...base, kf, T, st: 0 }); };
yAnim('reclinedtwist', {}, [[0, { legR: [62, 0], legL: [-40, 0] }], [1, { legR: [-40, 0], legL: [62, 0] }]], [.4, 1.3, .4, 1.3]);
// Delfin-Brett: Unterarme bleiben liegen, die Hüfte schiebt hoch in den Delfin und zurück ins Brett
yAnim('dolphinplank', { leg: { to: [25.1, 175.2], bend: 1 } }, [[0, { hip: [108, 162], torso: -8 }], [1, { hip: [126, 115], torso: 50 }]]);
// Knie zur Nase: aus dem Brett zieht das Knie nach vorn zur Brust und streckt sich wieder nach hinten
yAnim('kneetonose', {}, [[0, { leg: [40, 150], foot: 100 }], [1, { leg: [155.7, 155.7], foot: 100 }]], [.4, .8, .3, .8]);
// ===== anim.js =====
/* v454 (User 2026-12-02): Bewegung der Übungsfiguren – Prototyp mit 10 Übungen.
   ANIM[Szenenname] = { start, t, at }: at(P, u) liefert die Pose bei u (0 = Pose der Szene, also das bisherige Standbild,
   1 = die andere Endstellung); start (0/1) = wo eine Wiederholung beginnt; t = [halten am Start, hin, halten, zurück] in Sekunden.
   Zwischenbilder: alle Zahlen der Pose werden überblendet (lerpPose); wo Hand und Gerät gekoppelt sind, rechnet at() die Hand je Bild neu. */
function lerpPose(a, b, u) {
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * u;
  if (Array.isArray(a) && Array.isArray(b) && a.length === b.length) return a.map((x, i) => lerpPose(x, b[i], u));
  if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) {
    const o = { ...a };
    for (const k of Object.keys(b)) o[k] = k in a ? lerpPose(a[k], b[k], u) : b[k];
    return o;
  }
  return u < .5 ? a : b;
}
const ANIM = {};
const anim = (name, start, t, at) => { ANIM[name] = { start, t, at }; };
// lerp2 steht seit v460 in kit.js (wird schon für die Szenen gebraucht)

/* v455 (User): Front/Rücken – die Griffbreite bleibt gleich, die Hände gehen nur senkrecht; die Armwinkel kommen aus einer Gelenkrechnung.
   fbArmIK(T) → [Oberarm, Unterarm relativ] für die Hand im Punkt T (rechte Hälfte, Figur-Koordinaten wie fbSide), Ellbogen nach außen. */
function fbArmIK(T, us = 1, fs = 1) {  // us/fs = Verkürzung von Ober-/Unterarm (Arm zeigt zur Kamera), wie in fbSide
  const S = FB_PIV.sh, E0 = [FB_PIV.el[0], S[1] + (FB_PIV.el[1] - S[1]) * us], H0 = [FB_HAND[0], E0[1] + (FB_HAND[1] - FB_PIV.el[1]) * fs];
  const u0 = [E0[0] - S[0], E0[1] - S[1]], f0 = [H0[0] - E0[0], H0[1] - E0[1]], L1 = Math.hypot(...u0), L2 = Math.hypot(...f0);
  const t = [T[0] - S[0], T[1] - S[1]], d = Math.min(Math.hypot(...t), L1 + L2 - .01);
  const au = Math.atan2(u0[1], u0[0]), af = Math.atan2(f0[1], f0[0]), tT = Math.atan2(t[1], t[0]);
  const th = Math.acos(Math.max(-1, Math.min(1, (d * d - L1 * L1 - L2 * L2) / (2 * L1 * L2))));
  const cand = [1, -1].map(b => {
    const a1 = af - au - b * th, r = -a1, f = [f0[0] * Math.cos(r) - f0[1] * Math.sin(r), f0[0] * Math.sin(r) + f0[1] * Math.cos(r)];
    const a0 = Math.atan2(u0[1] + f[1], u0[0] + f[0]) - tT;
    const deg = [a0 * 180 / Math.PI, a1 * 180 / Math.PI, us, fs];
    return { deg, el: fbSide(deg, [0, 0]).el };
  });
  return (cand[0].el[0] >= cand[1].el[0] ? cand[0] : cand[1]).deg;  // Ellbogen weiter außen
}
// Hand von unten (Standbild) senkrecht nach oben bis fast gestreckt (97 % der Armlänge), gleiche Griffbreite
function fbPressAt(P, u, reach = .97) {
  const h = fbSide(P.armR, P.legR).hand, S = FB_PIV.sh;
  const L = Math.hypot(FB_PIV.el[0] - S[0], FB_PIV.el[1] - S[1]) + Math.hypot(FB_HAND[0] - FB_PIV.el[0], FB_HAND[1] - FB_PIV.el[1]);
  const dx = h[0] - S[0], top = S[1] - Math.sqrt(Math.max(0, (L * reach) ** 2 - dx * dx));
  return { ...P, armR: u <= 0 ? P.armR : fbArmIK([h[0], h[1] + (top - h[1]) * u]) };
}
// Latziehen (von hinten, sitzend): Standbild gezogen, Start mit Armen oben
anim('Latziehen', 1, [.4, .9, .3, 1.2], (P, u) => fbPressAt(P, u));
// Schulterdrücken: Standbild Stange vor den Schultern = Start, oben fast gestreckt
anim('Schulterdrücken, Langhantel', 0, [.4, .9, .3, 1.1], (P, u) => fbPressAt(P, u));
// Rudern vorgebeugt (Standard, eng im Untergriff, breit im Obergriff): Standbild gezogen, Start mit hängenden Armen
const rowAt = (P, u) => { const hang = pose3({ ...P, arm: [92, 90] }).hand, pull = P.arm.to; return { ...P, arm: hd(...lerp2(pull, hang, u), 1) }; };
for (const n of ['Rudern Langhantel vorgebeugt', 'Rudern Langhantel eng (Untergriff)', 'Rudern Langhantel breit (Obergriff)']) anim(n, 1, [.4, .8, .3, 1.1], rowAt);
// Curls: Standbild gebeugt, Start mit hängenden Armen
anim('Bizepscurls Langhantel', 1, [.4, .9, .3, 1.2], (P, u) => lerpPose(P, { ...P, arm: [88, 90] }, u));
// Seitheben (von vorn): Standbild oben, Start mit hängenden Armen
anim('Seitheben, Kurzhanteln', 1, [.4, .9, .3, 1.2], (P, u) => lerpPose(P, { ...P, armR: [9, 3] }, u));
// Bankdrücken (von oben): Standbild Stange auf der Brust; oben zeigen die Arme zur Kamera (verkürzt)
anim('Bankdrücken Flachbank, Langhantel (von oben)', 1, [.4, 1.1, .3, .9], (P, u) => lerpPose(P, { ...P, armR: [90, 0, .85, .12] }, u));

/* ---------- v456 Etappe 1: Drücken (Brust, Schulter, Trizeps-Grundübungen) ---------- */
const ARM_L = L2.upper + L2.fore + GRIP;  // Schulter bis Handmitte (Seitenansicht)
const distP = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
// Seitenansicht: Hand auf gerader Bahn vom Standbild zum Ziel top(J) (Gelenkrechnung über hd)
const sidePress = (top, bend = 1) => (P, u) => { const J = pose3(P); return { ...P, arm: hd(...lerp2(J.hand, top(J), u), bend) }; };
const aboveSh = J => [J.sh[0], J.sh[1] - .96 * ARM_L];             // im Liegen: über der Schulter
const fwdSh = (dy = 0) => J => [J.sh[0] + .95 * ARM_L, J.sh[1] + dy];  // sitzend nach vorn
// ganzen Körper um einen Punkt drehen (Hüfte, Rumpf, Beine), Hände bleiben, wo sie sind
function pivotPose(P, piv, deg) {  // Beine als Winkel drehen mit, Beine mit Zielpunkt (Füße) bleiben stehen
  const r = r2(deg), c = Math.cos(r), s = Math.sin(r), hx = P.hip[0] - piv[0], hy = P.hip[1] - piv[1];
  return { ...P, hip: [piv[0] + hx * c - hy * s, piv[1] + hx * s + hy * c], torso: P.torso + deg, leg: Array.isArray(P.leg) ? P.leg.map(a => a + deg) : P.leg };
}
// Liegestütz: so weit um Füße bzw. Knie drehen, bis die Arme fast gestreckt sind (95 %)
const pushUp = pivotKey => (P, u) => {
  const piv = pose3(P)[pivotKey], hand = P.arm.to;
  let lo = -40, hi = 0;
  for (let i = 0; i < 28; i++) { const m = (lo + hi) / 2; if (distP(pose3(pivotPose(P, piv, m)).sh, hand) > .95 * ARM_L) lo = m; else hi = m; }
  return pivotPose(P, piv, (lo + hi) / 2 * u);
};
const T_LIE = [.4, 1, .3, .9], T_UP = [.4, .9, .3, 1.1];
anim('Bankdrücken Flachbank, Kurzhanteln (von oben)', 1, [.4, 1.1, .3, .9], ANIM['Bankdrücken Flachbank, Langhantel (von oben)'].at);
anim('Bankdrücken Flachbank, Multipresse (von oben)', 1, [.4, 1.1, .3, .9], ANIM['Bankdrücken Flachbank, Langhantel (von oben)'].at);
for (const n of ['Bankdrücken Flachbank, Langhantel', 'Bankdrücken Flachbank, Kurzhanteln', 'Bankdrücken Flachbank, Multipresse', 'Bankdrücken enger Griff (seitlich)', 'Bankdrücken Schrägbank, Langhantel', 'Bankdrücken Schrägbank, Kurzhanteln', 'Bankdrücken Schrägbank, Multipresse',
  'Bankdrücken Negativbank, Langhantel', 'Bankdrücken Negativbank, Kurzhanteln', 'Floor Press']) anim(n, 1, T_LIE, sidePress(aboveSh));
anim('Brustpresse Maschine', 0, T_UP, sidePress(fwdSh(4)));
anim('Schulterdrücken Maschine', 0, T_UP, (P, u) => { const J = pose3(P), h = J.hand, dx = h[0] - J.sh[0];
  return { ...P, arm: hd(h[0], h[1] + (J.sh[1] - Math.sqrt((.96 * ARM_L) ** 2 - dx * dx) - h[1]) * u, 1) }; });
anim('Schulterdrücken, Kurzhanteln', 0, [.4, .9, .3, 1.1], (P, u) => fbPressAt(P, u));
anim('Dips', 1, [.4, 1, .3, .9], (P, u) => lerpPose(P, { ...P, hip: [117, 70], torso: -75 }, u));
for (const n of ['Liegestütze', 'Liegestütze erhöht', 'Liegestütze Füße erhöht']) anim(n, 1, [.4, 1, .3, .9], pushUp('ankle'));
anim('Liegestütze auf Knien', 1, [.4, 1, .3, .9], pushUp('knee'));
// Liegestütz, dessen Standbild schon oben ist (Arme gestreckt): nach unten drehen, bis der Abstand Schulter–Hand 62 % der Armlänge ist
const pushDown = pivotKey => (P, u) => {
  const piv = pose3(P)[pivotKey], hand = P.arm.to;
  let lo = 0, hi = 40;
  for (let i = 0; i < 28; i++) { const m = (lo + hi) / 2; if (distP(pose3(pivotPose(P, piv, m)).sh, hand) > .62 * ARM_L) lo = m; else hi = m; }
  return pivotPose(P, piv, (lo + hi) / 2 * u);
};
anim('Liegestütze Füße erhöht', 0, [.4, 1, .3, .9], pushDown('ankle'));
// Front/von oben: Hand auf gerader Bahn zum Endpunkt T (rechte Hälfte, Figur-Koordinaten); Verkürzung us/fs wächst mit (Arm zeigt zur Kamera)
const towardIK = (T, us1 = 1, fs1 = 1) => (P, u) => {
  const a = P.armR, h0 = fbSide(a, P.legR).hand, us = (a[2] || 1) + (us1 - (a[2] || 1)) * u, fs = (a[3] || 1) + (fs1 - (a[3] || 1)) * u;
  return { ...P, armR: u <= 0 ? a : fbArmIK(lerp2(h0, T, u), us, fs) };
};
anim('Fliegende (von oben)', 0, [.4, 1, .3, 1.1], towardIK([57, 64], .35, .3));
// Crossover von oben: Bogen mit fast gestreckten Armen – unten gekreuzt (Standbild), Mitte seitlich auf Brusthöhe, oben weit offen
anim('Fliegende Kabelzug', 1, [.4, .9, .3, 1.1], (P, u) => ({ ...P, armR: u < .5 ? lerpPose(P.armR, [62, -36], u * 2) : lerpPose([62, -36], [100, 12], u * 2 - 1) }));
// Pike-Liegestütze: Standbild oben (Arme fast gestreckt), Kopf geht um die Füße gedreht Richtung Boden
anim('Pike-Liegestütze', 0, [.4, 1, .3, .9], (P, u) => {
  const piv = P.leg.to, hand = P.arm.to;
  let lo = 0, hi = 40;
  for (let i = 0; i < 28; i++) { const m = (lo + hi) / 2; if (distP(pose3(pivotPose(P, piv, m)).sh, hand) > .62 * ARM_L) lo = m; else hi = m; }
  return pivotPose(P, piv, (lo + hi) / 2 * u);
});
// Landmine Press: die Stange behält ihre Länge, die Hand läuft auf einem Bogen um den Befestigungspunkt am Boden (224|188) nach oben
anim('Landmine Press', 0, [.4, .9, .3, 1.1], (P, u) => {
  const A = LM_A, h = P.arm.to, R = distP(A, h), t0 = Math.atan2(h[1] - A[1], h[0] - A[0]), sh = pose3(P).sh, at = t => [A[0] + R * Math.cos(t), A[1] + R * Math.sin(t)];
  let lo = t0, hi = t0 + .9;
  for (let i = 0; i < 28; i++) { const m = (lo + hi) / 2; if (distP(sh, at(m)) < .95 * ARM_L) lo = m; else hi = m; }
  return { ...P, arm: hd(...at(t0 + ((lo + hi) / 2 - t0) * u), 1) };
});
// v457: Multipresse – die Stange läuft in der Führung senkrecht (Schienen bleiben stehen): vom Standbild gerade nach oben bis fast gestreckt
const vertUp = J => { const dx = J.hand[0] - J.sh[0]; return [J.hand[0], J.sh[1] - Math.sqrt(Math.max(0, (.96 * ARM_L) ** 2 - dx * dx))]; };
for (const n of ['Bankdrücken Flachbank, Multipresse', 'Bankdrücken Schrägbank, Multipresse']) anim(n, 1, T_LIE, sidePress(vertUp));

/* ---------- v458 Etappe 2: Ziehen (Rücken, hintere Schulter) ---------- */
// Seitenansicht: Hand vom Standbild (Zug) nach vorn bis fast gestreckt auf Schulterhöhe + dy; optional lehnt sich der Rumpf dabei vor (torso1)
const pullFwd = (dy = 0, torso1 = null, bend = 1) => (P, u) => {
  const Q = torso1 == null ? P : lerpPose(P, { ...P, torso: torso1 }, u), J0 = pose3(P), sh = pose3(Q).sh;
  return { ...Q, arm: hd(...lerp2(J0.hand, [sh[0] + .95 * ARM_L, sh[1] + dy], u), bend) };
};
// Ganzen Körper um einen Punkt drehen, bis der Abstand Schulter–Hand das Ziel erreicht (Richtung wird selbst gefunden)
function pivotTo(P, piv, hand, frac) {
  const d = m => distP(pose3(pivotPose(P, piv, m)).sh, hand) - frac * ARM_L;
  let dir = d(5) > d(-5) ? 1 : -1;  // in welcher Richtung wird der Abstand größer?
  if (d(0) > 0) dir = -dir;           // schon zu weit: in die andere Richtung (kürzer)
  const sgn = d(0) > 0 ? -1 : 1;      // gesucht: d = 0, vorher negativ bzw. positiv
  let lo = 0, hi = 60;
  for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (sgn * d(m * dir) < 0) lo = m; else hi = m; }
  return (lo + hi) / 2 * dir;
}
const T_PULL = [.4, .9, .3, 1.1];
// Klimmzüge (von hinten): Hände bleiben an der Stange, der Körper sinkt, bis die Arme gestreckt sind (gleiche Griffbreite)
anim('Klimmzüge', 1, [.4, .9, .3, 1.1], (P, u) => {
  const Q = fbPressAt(P, u), s = P.s || .82, y0 = fbSide(P.armR, P.legR).hand[1], y1 = fbSide(Q.armR, Q.legR).hand[1];
  return { ...Q, at: [P.at[0], P.at[1] + (y0 - y1) * s] };
});
for (const n of ['Rudern Kurzhantel vorgebeugt', 'Rudern T-Bar', 'Rudern brustgestützt']) anim(n, 1, [.4, .8, .3, 1.1], rowAt);
// einarmig: die ferne Hand (arm2) zieht die Kurzhantel vom Hängen zur Hüfte, die nahe stützt auf der Bank
anim('Rudern Kurzhantel einarmig', 0, [.4, .8, .3, 1.1], (P, u) => ({ ...P, arm2: hd(...lerp2(P.arm2.to, [100, 124], u), 1) }));
anim('Rudern Kabelzug sitzend', 1, T_PULL, pullFwd(14, -76));
anim('Rudern Kabelzug stehend', 1, T_PULL, pullFwd(2));
anim('Rudern Maschine', 1, T_PULL, pullFwd(8));
anim('Rudern mit Band sitzend', 1, T_PULL, pullFwd(30, -80));
anim('Rudern breit (oberer Rücken)', 1, T_PULL, pullFwd(2, -80, -1));
anim('Face Pulls', 1, T_PULL, (P, u) => { const J0 = pose3(P), sh = J0.sh;
  return { ...P, arm: u <= 0 ? P.arm : hd(...lerp2(J0.hand, [sh[0] + .95 * ARM_L, sh[1] - 12], u), -1) }; });
// Überzüge liegend: Standbild Arme hinter dem Kopf, Start mit Armen senkrecht über der Brust; am Kabel: Standbild unten, Start vorn oben
anim('Überzüge', 1, [.4, 1.1, .3, 1], (P, u) => lerpPose(P, { ...P, arm: [270, 270] }, u));
anim('Überzüge am Kabel (Straight-Arm Pulldown)', 1, T_PULL, (P, u) => lerpPose(P, { ...P, arm: [-38, -38] }, u));
// Rudern umgekehrt: Körper dreht um die Fersen, bis die Arme fast gestreckt sind
// von „Brust nah an der Stange“ (62 % Armlänge) bis „Arme fast gestreckt“ (95 %)
anim('Rudern umgekehrt', 1, [.4, .8, .3, 1.1], (P, u) => { const piv = pose3(P).ankle, a0 = pivotTo(P, piv, P.arm.to, .62), a1 = pivotTo(P, piv, P.arm.to, .95);
  return pivotPose(P, piv, a0 + (a1 - a0) * u); });
// hintere Schulter (von hinten): Start mit den Armen vorn zusammen, Standbild seitlich geöffnet
anim('Reverse Flys', 1, [.4, .9, .3, 1.1], towardIK([57, 66], .4, .35));
anim('Reverse Butterfly Maschine', 1, [.4, .9, .3, 1.1], towardIK([57, 62], .4, .35));

/* ---------- v459 Nachbesserung Drücken (User 2026-12-03) ---------- */
// Kurzhanteln/Negativbank mit abgespreizten Ellbogen: der Oberarm ist unten verkürzt (zeigt zur Kamera) und wird beim Hochdrücken wieder lang
const sidePressK = top => (P, u) => {
  if (u <= 0) return P;
  const J = pose3(P), k = (P.arm[2] || 1) + (1 - (P.arm[2] || 1)) * u, T = lerp2(J.hand, top(J), u);
  const c = [1, -1].map(b => ik(J.sh, T, L2.upper * k, L2.fore + GRIP, b)).map(a => ({ a, el: ad(J.sh, d2(a[0]), L2.upper * k) }));
  const best = c[0].el[1] >= c[1].el[1] ? c[0] : c[1];  // Ellbogen nach unten (Richtung Boden)
  return { ...P, arm: [best.a[0], best.a[1], k, 1] };
};
for (const n of ['Bankdrücken Flachbank, Kurzhanteln', 'Bankdrücken Schrägbank, Kurzhanteln', 'Bankdrücken Negativbank, Langhantel', 'Bankdrücken Negativbank, Kurzhanteln']) anim(n, 1, T_LIE, sidePressK(aboveSh));
// Schräg- und Negativmaschine: Griff läuft in der Führung vom Brustpunkt zum Endpunkt
anim('Brustpresse Schrägmaschine', 0, T_UP, sidePress(() => INC_B));
anim('Brustpresse Maschine Negativ', 0, T_UP, sidePress(() => DEC_B));
// stehend am Kabel / mit Band: von der Brust gerade nach vorn
anim('Brustpresse Kabelzug stehend', 0, T_UP, sidePress(fwdSh(4)));
anim('Brustpresse Band', 0, T_UP, sidePress(fwdSh(4)));
// Fliegende von der Seite: Arm hebt sich im Bogen (flyArm), Start oben
const flyAt = (P, u) => ({ ...P, arm: flyArm(P, P.flyE[0] + (P.flyE[1] - P.flyE[0]) * u) });
for (const n of ['Fliegende Flachbank', 'Fliegende Schrägbank', 'Fliegende Negativbank', 'Fliegende am Boden', 'Kabelzug Fliegende Schrägbank']) anim(n, 1, [.4, 1.1, .3, 1], flyAt);
// Band (Türanker) und Butterfly: Arme schwenken in Schulterhöhe nach vorn zusammen
anim('Fliegende Band (Türanker)', 0, [.4, .9, .3, 1.1], (P, u) => ({ ...P, armR: BAND_FLY(-6 + 103 * u) }));
anim('Butterfly Maschine', 0, [.4, .9, .3, 1.1], (P, u) => ({ ...P, armR: PEC(-8 + 108 * u) }));
anim('Fliegende Kabelzug von unten', 0, [.4, .9, .3, 1.1], (P, u) => ({ ...P, armR: CXU(u) }));
// Ringe: oben Arme gestreckt und Oberkörper aufrecht; gerade Stange: oben steht die Stange vor der Hüfte
anim('Ring-Dips', 1, [.4, 1, .3, .9], (P, u) => lerpPose(P, { ...P, hip: ringP([127, 27], -84), torso: -84, leg: [100, 165] }, u));
anim('Dips an der geraden Stange', 1, [.4, 1, .3, .9], (P, u) => lerpPose(P, { ...P, hip: ringP([131, 23], -82), torso: -82, leg: [96, 140], foot: 70 }, u));

/* ---------- v460 Nachbesserung Ziehen (User 2026-12-03) ---------- */
// Szenen mit eigenem Rechenmodell: Klimmzüge (P.pu), Latzug (P.lp), Rudern (P.row); Start und Zeiten optional in der Pose (st, T)
for (const sc of SC) {
  const P = sc.pose;
  if (P.pu) anim(sc.n, P.st != null ? P.st : 1, P.T || [.4, 1, .3, 1.2], P.puAt || puAt);
  else if (P.lp) anim(sc.n, 1, [.4, .9, .3, 1.2], lpAt);
  else if (P.row) anim(sc.n, P.st != null ? P.st : 1, P.T || [.4, .8, .3, 1.1], rowSolve);
  else if (P.kf) anim(sc.n, P.st != null ? P.st : 1, P.T || [.4, 1, .3, 1.1], kfAt);  // v461: Abläufe über Stützstellen (Beine)
}
// Pendlay: explosiv hoch, kurz oben, ablegen und auf dem Boden kurz ruhen
anim('Rudern Langhantel Pendlay', 1, [.6, .45, .2, .8], rowSolve);
anim('Rudern Kettlebell einarmig', 0, [.4, .8, .3, 1.1], ANIM['Rudern Kurzhantel einarmig'].at);
anim('Überzüge Maschine', 1, [.4, 1.1, .3, 1.2], (P, u) => lerpPose(P, { ...P, arm: [-122, -62] }, u));  // v465: größerer Weg
anim('Ring-Rudern', 1, [.4, .8, .3, 1.1], (P, u) => { const piv = pose3(P).ankle, a0 = pivotTo(P, piv, P.arm.to, .6), a1 = pivotTo(P, piv, P.arm.to, .95);
  return pivotPose(P, piv, a0 + (a1 - a0) * u); });

/* ---------- v464 Etappe 6: Mobility (SCM) und bewegte Yoga-Haltungen (SCY) – eigene Tabellen, Schlüssel = id ---------- */
const ANIM_M = {}, ANIM_Y = {};
for (const id in SCM) { const P = SCM[id].pose; if (P.kf) ANIM_M[id] = { start: P.st != null ? P.st : 0, t: P.T || [.4, 1, .3, 1.1], at: kfAt }; }
const YOGA_MOVE = ['catcow', 'birddog', 'hipcircles', 'shouldercircles', 'wristmob', 'reclinedtwist', 'dolphinplank', 'kneetonose'];
for (const id of YOGA_MOVE) { const P = SCY[id] && SCY[id].pose; if (P && P.kf) ANIM_Y[id] = { start: P.st != null ? P.st : 0, t: P.T || [.4, 1, .3, 1.1], at: kfAt }; }

// ===== Schnittstelle für die App =====
// v450: Figur passend zum Geschlecht im Profil (female.js) – vor jedem Bild abgefragt
const figSync = () => { try { figBodySet(typeof profileSex === 'function' && profileSex() === 'f'); } catch (e) { /* ohne App: Männerfigur */ } };
const BYNAME = new Map();
SC.forEach(sc => sc.ex.forEach(n => BYNAME.set(String(n).trim().toLowerCase(), sc)));
let N = 0;
window.exFigHas = name => BYNAME.has(String(name || '').trim().toLowerCase());
// mus = { primary:Set, secondary:Set } aus der Muskelkarte (gleiche Farben wie dort) oder null = Muskeln der Szene
// v454: u = Stelle in der Bewegung (0 = Standbild, 1 = andere Endstellung, siehe anim.js); ohne u das Standbild
window.exFigSvg = (name, mus, label = '', u = null) => {
  const sc = BYNAME.get(String(name || '').trim().toLowerCase());
  if (!sc) return '';
  figSync();
  const A = u != null && ANIM[sc.n];
  let s2 = mus ? { ...sc, p: [...mus.primary], s: [...mus.secondary] } : sc;
  if (A) s2 = { ...s2, pose: A.at(sc.pose, Math.max(0, Math.min(1, u))) };
  let svg;
  try { svg = sceneSvg(s2); } catch (e) { return ''; }
  if (sc.pose && sc.pose.noGround) svg = svg.replace(/<line x1="6" y1="190"[^>]*\/>/, '');
  const id = 'xf' + (++N);
  return svg.replace(/(#|id=")t(lo|up|nk)\b/g, `$1${id}$2`)
    .replace('<svg ', `<svg class="xfig" role="img" aria-label="${String(label).replace(/"/g, '&quot;')}" `);
};
// v396: Mobility (SCM, Schlüssel = MOB_EX.id) und Yoga (SCY, Schlüssel = YOGA_POSES.id): Bild + Bereiche für die Legende
// v464: u = Stelle in der Bewegung (ANIM_M / ANIM_Y); in bewegten Bildern fallen die blauen Pfeile weg
const sceneOut = (sc, label, A = null, u = null) => {
  figSync();
  const mv = A && u != null;
  let svg;
  try { svg = sceneSvg(mv ? { ...sc, pose: A.at(sc.pose, Math.max(0, Math.min(1, u))) } : sc); } catch (e) { return null; }
  if (mv) svg = svg.replace(/<(path|line)[^>]*class="mvh?"[^>]*\/>/g, '');
  if (sc.pose && sc.pose.noGround) svg = svg.replace(/<line x1="6" y1="190"[^>]*\/>/, '');
  const id = 'xf' + (++N);
  svg = svg.replace(/(#|id=")t(lo|up|nk)\b/g, `$1${id}$2`).replace('<svg ', `<svg class="xfig" role="img" aria-label="${String(label).replace(/"/g, '&quot;')}" `);
  return { svg, p: sc.p || [], s: sc.s || [], arrows: svg.includes('class="mv"') };
};
// v454: Bewegung vorhanden? { start, t } (Zeiten in Sekunden) oder null
window.exFigAnimSpec = name => { const sc = BYNAME.get(String(name || '').trim().toLowerCase()), A = sc && ANIM[sc.n]; return A ? { start: A.start, t: A.t.slice() } : null; };
window.exFigMob = (id, label = '', u = null) => SCM[id] ? sceneOut(SCM[id], label, ANIM_M[id], u) : null;
window.exFigYoga = (id, label = '', u = null) => SCY[id] ? sceneOut(SCY[id], label, ANIM_Y[id], u) : null;
const specOf = A => A ? { start: A.start, t: A.t.slice() } : null;
window.exFigMobSpec = id => specOf(ANIM_M[id]);
window.exFigYogaSpec = id => specOf(ANIM_Y[id]);
})();
