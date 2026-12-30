// Pasaż między budynkami i restauracje. Wstawiane przez Scripts/eksport_do_unreala.py za Scripts/budynki.js.
// Źródła: Reference/nowe (5 zdjęć) i g07 (położenie „Il Peccato”). Patrząc na lagunę: po lewej (Tabaiba) włoska,
// po prawej (Maspalomas) azjatycka. Wnętrza poza tym, co widać przez szyby, są ZASTĘPCZE (Docs/strefy.md, „Pasaż”).
// u = odległość od południowego końca skrzydła w stronę lobby, o = odsunięcie od osi skrzydła w stronę pasażu.
// Zakresy stref liczy pasZones() – wstawiane wcześniej, bo potrzebują go otwory w ścianach.
const PASG = new Map(), PASI = new Map(), PASL = [], PAST = [];
const pg = (m, g) => { if (!PASG.has(m)) PASG.set(m, []); PASG.get(m).push(g.index ? g.toNonIndexed() : g); };
const pin = (k, p) => { if (!PASI.has(k)) PASI.set(k, []); PASI.get(k).push(p); };

function crazyTexture() { // nieregularny łamany kamień z ciemną fugą, kafelkuje się co 6 m
  const N = 2048, C = 16, S = N / C, [c, g] = cnv(N, N), id = g.createImageData(N, N), pt = [];
  for (let i = 0; i < C * C; i++) pt.push([rnd(), rnd(), R(.8, 1), R(-5, 5)]);
  const noise = new Float32Array(N); for (let i = 0; i < N; i++) noise[i] = R(-4, 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const cx = Math.floor(x / S), cy = Math.floor(y / S); let b = 1e9, bx = 0, by = 0, bp = null; const near = [];
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const p = pt[((cy + j + C) % C) * C + (cx + i + C) % C], dx = (cx + i + p[0]) * S - x, dy = (cy + j + p[1]) * S - y, d = dx * dx + dy * dy; near.push(dx, dy); if (d < b) { b = d; bx = dx; by = dy; bp = p; } }
    let e = 1e9; for (let k = 0; k < near.length; k += 2) { const qx = near[k] - bx, qy = near[k + 1] - by, l = Math.hypot(qx, qy); if (l > .01) e = Math.min(e, ((near[k] + bx) * qx + (near[k + 1] + by) * qy) / (2 * l)); }
    const t = Math.max(0, Math.min(1, (e - 4.5) / 2.5)), v = 226 * bp[2] + noise[(x * 7 + y * 131) % N], k = (y * N + x) * 4;
    id.data[k] = 112 + (v + bp[3] - 112) * t; id.data[k + 1] = 106 + (v - 5 - 106) * t; id.data[k + 2] = 102 + (v - 13 - bp[3] - 102) * t; id.data[k + 3] = 255; }
  g.putImageData(id, 0, 0); const t = cTex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
function signTexture(w, h, bg, draw) { const [c, g] = cnv(w, h); g.fillStyle = bg; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; draw(g, w, h); return cTex(c); }
M.crazy = std({ map: crazyTexture(), roughness: 0.72 });
M.terraceTile = pbr('granite_tile_04', 2.4, { color: 0xe9dfd0 });
M.graphite = std({ color: 0x2b2e33, roughness: 0.6 });
M.awning = std({ color: 0x16161a, roughness: 0.95, side: THREE.DoubleSide });
M.wicker = std({ color: 0xe6d8b4, roughness: 0.8, side: THREE.DoubleSide });
M.cane = std({ color: 0xb08a55, roughness: 0.6 });
M.rope = std({ color: 0x33353a, roughness: 0.85, side: THREE.DoubleSide });
M.tableTop = std({ color: 0x5b4a40, roughness: 0.45 });
M.mustard = std({ color: 0xc99a3a, roughness: 0.9 });
M.plantPot = std({ color: 0x86a83e, roughness: 0.7 });
M.steelHood = std({ color: 0xc3c7c9, roughness: 0.3, metalness: 0.7 });
M.goodsA = std({ color: 0xb23a3a, roughness: 0.8 }); M.goodsB = std({ color: 0x3f8f95, roughness: 0.8 }); M.goodsC = std({ color: 0xe0b36a, roughness: 0.8 });
M.signItaly = std({ roughness: 0.5, map: signTexture(1024, 256, '#1c1c1e', (g, w, h) => { g.fillStyle = '#f3ead8'; g.font = '600 120px Georgia, serif'; g.fillText('IL PECCATO', w / 2, h * .43); g.font = '40px Georgia, serif'; g.fillText('RISTORANTE ITALIANO', w / 2, h * .8); }) });
M.signAsia = std({ roughness: 0.5, map: signTexture(1024, 512, '#f6f2ea', (g, w, h) => { g.fillStyle = '#17171a'; g.font = '700 190px Helvetica, Arial, sans-serif';
  const L = 'KOKORO', step = 158, x0 = w / 2 - step * 2.5; [...L].forEach((ch, i) => { const x = x0 + i * step; if (ch !== 'O') return g.fillText(ch, x, h * .42);
    g.lineWidth = 22; g.strokeStyle = '#17171a'; g.beginPath(); g.arc(x, h * .41, 58, 0, 6.3); g.stroke(); g.fillStyle = '#c0202a'; g.beginPath(); g.arc(x, h * .41, 24, 0, 6.3); g.fill(); g.fillStyle = '#17171a'; });
  g.font = '500 54px Helvetica, Arial, sans-serif'; g.fillText('ASIAN RESTAURANT', w / 2, h * .74); }) });

const pasEdge = [];
for (const I of INT) { const { cl, isMP, pas } = I, { S, ub, r0, r1, front, sh0, sh1 } = pas, hc = cl.hc, L = cl.len;
  // układ lokalny
  const P = (u, o) => { const p = at(cl, S(Math.max(0, u)), -o); return u < 0 ? [p[0], p[1] + u] : [p[0], p[1]]; };
  const dirO = u => { const p = at(cl, S(u)); return [-p[2], -p[3]]; };                 // zwrot do pasażu
  const dirU = u => { const a = P(u, 0), b = P(u + .1, 0), l = dist2(a, b); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const bx = (m, u0, u1, o0, o1, y0, y1) => pg(m, boxSO(cl, S((u0 + u1) / 2), -o0, -o1, Math.abs(u1 - u0), y0, y1));
  const span = (u0, u1, o, y0, y1) => wallCL(cl, -1, o, y0, y1, [], Math.min(S(u0), S(u1)), Math.max(S(u0), S(u1)));
  const quad = (u0, u1, o0, o1) => ccw([P(u0, o0), P(u1, o0), P(u1, o1), P(u0, o1)]);
  const put = (k, u, o, face, z = .02, s = 1, extra = {}) => { const p = P(u, o), d = face === 'o' ? dirO(Math.max(0, u)) : face === '-o' ? dirO(Math.max(0, u)).map(v => -v) : face === '-u' ? dirU(Math.max(0, u)).map(v => -v) : dirU(Math.max(0, u));
    pin(k, { x: p[0], y: p[1], z, rot: rotTo(d[0], d[1]), s, ...extra }); };
  const sign = (m, uc, o, w, h, yc) => { const p = P(uc, o), d = dirO(uc), g = new THREE.PlaneGeometry(w, h); g.rotateY(rotTo(d[0], d[1])); g.translate(p[0], yc, -p[1]); pg(m, g); };
  const light = (u, o, z, cd, c) => { const p = P(u, o); PASL.push({ x: p[0], y: p[1], z, cd, color: c }); };
  const set = (chair, u, o, z = .02, n = 2) => { put('table', u, o, 'u', z); put(chair, u - .72, o, 'u', z); put(chair, u + .72, o, '-u', z); if (n > 2) { put(chair, u, o - .72, 'o', z); put(chair, u, o + .72, '-o', z); } };

  // --- krawędź pasażu (do nawierzchni) ---
  const sd = isMP ? -1 : 1, uT = isMP ? -4.2 : -3.5, edge = [[sd * 1.8, -91], [sd * 1.8, -85.2], P(uT, hc), P(0, hc)];   // uT = krawędź tarasu, dalej kładka szer. 3,6 m (Scripts/dolny.js)
  for (let u = 2; u < 90; u += 1.5) { const p = P(u, hc); if (p[1] > -4.6) break; edge.push(p); } pasEdge.push(edge);

  // --- fasada restauracji: słupy, składane szyby w czarnych ramach, wsporniki pod tarasem ---
  const CH = isMP ? 'chairDark' : 'chairWicker', marks = [r0, ...ub.filter(u => u > r0 + .8 && u < r1 - .1), r1], door = isMP ? marks.length - 3 : Math.floor((marks.length - 1) / 2);
  const uDoor = (marks[door] + marks[door + 1]) / 2, Ho = 2.8;
  marks.forEach((u, i) => { if (i) bx(M.plaster, u - .22, u + .22, hc - .4, hc + .12, 0, 3.4); if (i) bx(M.plaster, u - .2, u + .2, hc, hc + 2.2, 2.95, 3.42); });
  for (let i = 0; i < marks.length - 1; i++) { const a = marks[i] + (i ? .22 : .05), b = marks[i + 1] - .22; if (b > front + .1) continue;          // pełna ściana z szyldem
    bx(M.black, a, b, hc - .16, hc - .06, Ho - .12, Ho); const n = Math.max(1, Math.round((b - a) / .85)), st = (b - a) / n;
    if (i === door) { for (const [u, d] of [[a + .05, 1], [b - .05, -1]]) for (let k = 0; k < 2; k++) { const v = u + d * k * .09; bx(M.black, v - .015, v + .015, hc - .95, hc - .9, .05, Ho - .12); bx(M.black, v - .015, v + .015, hc - .13, hc - .08, .05, Ho - .12); pg(M.glass, wallS(cl, S(v), -(hc - .9), -(hc - .13), .06, Ho - .12)); } continue; }
    pg(M.glass, span(a, b, hc - .11, .05, Ho - .12)); bx(M.black, a, b, hc - .14, hc - .08, .012, .06);
    for (let k = 1; k < n; k++) bx(M.black, a + k * st - .012, a + k * st + .012, hc - .13, hc - .09, .05, Ho - .12); }
  // --- skorupa wnętrza ---
  const ci = CORR + .04;
  pg(M.terraceTile, flatGeo(quad(r0, r1, CORR, hc), .024)); pg(M.ceil, flatGeo(quad(r0, r1, CORR, hc), 3.1));
  pg(M.wallIn, wallS(cl, S(r1), -CORR, -hc, 0, 3.1)); pg(M.wallIn, wallS(cl, S(r0 + .06), -CORR, -3.75, 0, 3.1)); pg(M.wallIn, span(r0, r1, ci, 0, 3.1));
  const slat = isMP ? M.darkWood : M.oak; for (let u = r0 + .5; u < r1 - .3; u += isMP ? .6 : .34) bx(slat, u, u + .07, ci + .1, hc - .5, 2.9, 3.02);
  for (let u = r0 + 3; u < r1 - 1; u += 5.2) for (const o of [3.2, 7.0]) light(u, o, 2.5, 16, isMP ? [1, .74, .48] : [1, .82, .6]);

  if (!isMP) { // --- WŁOSKA: bufet z czarną, ryflowaną ladą przy szybie i kuchnia za nim (zdj. wloska) ---
    const b0 = marks[door + 1] + 1.2, b1 = r1 - 1.4;
    bx(M.black, b0, b1, 6.7, 7.5, .1, .92); for (let u = b0; u < b1; u += .09) bx(M.graphite, u, u + .045, 7.5, 7.53, .12, .9); bx(M.lamp, b0, b1, 7.42, 7.47, .03, .1); bx(M.white, b0 - .05, b1 + .05, 6.6, 7.6, .92, .98);
    for (const y of [1.75, 2.3, 2.75]) for (const o of [6.75, 7.4]) bx(M.black, b0, b1, o, o + .04, y, y + .04);
    for (let u = b0; u <= b1 + .01; u += (b1 - b0) / 8) for (const o of [6.75, 7.4]) bx(M.black, u - .02, u + .02, o, o + .04, .98, 2.95);
    bx(M.glass, b0, b1, 7.41, 7.42, 1.25, 1.75); for (let u = b0 + .6; u < b1; u += 1.1) { put('globe', u, 7.1, 'o', 1.62); put('dish', u + .3, 7.1, 'o', .98); }
    bx(M.white, b0, b1, ci, 1.95, 0, .92); bx(M.steelHood, b0, b1, ci, 2.0, .92, .96); bx(M.steelHood, b0 + .4, b1 - .4, ci, 2.2, 2.05, 2.75); bx(M.steelHood, b0, b1, 4.0, 4.7, .0, .9);
    // szachownica przy wejściu, ława z musztardowym siedziskiem, zieleń
    for (let i = 0; i < 12; i++) for (let j = 0; j < 26; j++) pg((i + j) % 2 ? M.black : M.white, flatGeo(quad(uDoor - 1.5 + i * .25, uDoor - 1.25 + i * .25, hc - .6 - (j + 1) * .25, hc - .6 - j * .25), .032));
    bx(M.oak, r0 + 1.2, marks[door] - .6, ci, 1.75, 0, .42); bx(M.mustard, r0 + 1.2, marks[door] - .6, ci + .02, 1.8, .42, .54); bx(M.mustard, r0 + 1.2, marks[door] - .6, ci, 1.3, .6, 1.15); bx(M.oak, r0 + .8, marks[door] - .2, ci, 1.17, 1.15, 2.1);
    for (let u = r0 + 2; u < marks[door] - .9; u += 1.9) { put('table', u, 2.45, 'u'); put(CH, u, 3.2, '-o'); put('globe', u, 2.45, 'o', 1.95); }
    for (const o of [4.9, 6.9]) for (let u = r0 + 2.6; u < marks[door] - .9; u += 2.5) { set(CH, u, o); put('globe', u, o, 'o', 1.95); }
    for (const [u, o] of [[r0 + .7, 2.6], [r0 + .7, 8.6], [marks[door] - .2, 5.9], [r1 - .7, 8.6], [b0 - .4, 2.6]]) put('potPlant', u, o, 'o');
    bx(M.oak, uDoor - .6, uDoor + .6, 3.4, 3.9, .03, 1.1); sign(M.signItaly, uDoor, hc + .14, 2.6, .5, 3.12);
    sign(M.signItaly, (marks.at(-2) + r1) / 2, hc - .04, 2.4, .6, 1.5); }
  else { // --- AZJATYCKA: ciemne drewno, bar z hokerami, lampiony; podświetlony szyld na pełnej ścianie (zdj. azjatycka) ---
    const uS = (front + r1) / 2; bx(M.lamp, uS - 1.22, uS + 1.22, hc + .02, hc + .05, 1.18, 2.42); bx(M.white, uS - 1.18, uS + 1.18, hc + .05, hc + .1, 1.22, 2.38); sign(M.signAsia, uS, hc + .105, 2.36, 1.16, 1.8);
    const b0 = r0 + 3, b1 = b0 + 11;
    bx(M.darkWood, b0, b1, 3.3, 3.9, 0, 1.05); for (let u = b0; u < b1; u += .14) bx(M.oak, u, u + .05, 3.9, 3.94, .08, 1.0); bx(M.black, b0 - .1, b1 + .1, 3.2, 4.1, 1.05, 1.11); bx(M.lamp, b0, b1, 3.84, 3.89, .02, .07);
    bx(M.darkWood, r0 + .3, r1 - .3, ci, ci + .05, 0, 2.9); for (const y of [1.2, 1.65, 2.1]) { bx(M.oak, b0, b1, ci, 1.6, y, y + .04); for (let u = b0 + .2; u < b1; u += .22) if (rnd() < .75) pg(pick([M.white, M.goodsA, M.goodsB, M.black, M.plantPot]), boxSO(cl, S(u), -1.3, -1.42, .1, y + .04, y + .04 + R(.14, .32))); }
    bx(M.white, b0, b1, ci, 1.85, 0, .92); for (let u = b0 + .6; u < b1; u += .95) put('stool', u, 4.5, '-o'); for (let u = b0 + .9; u < b1; u += 1.8) put('lantern', u, 3.7, 'o', 2.1);
    for (const o of [6.1, 8.0]) for (let u = r0 + 2.6; u < marks[door] - .9; u += 2.5) { set(CH, u, o); put('lantern', u, o, 'o', 2.05); }
    for (let u = b1 + 1.6; u < r1 - 1.2; u += 2.5) { set(CH, u, 2.7); put('lantern', u, 2.7, 'o', 2.05); }
    for (const [ua, oa, ob] of [[b1 + .5, 1.5, 4.4], [marks[door] - .15, 5.2, 6.4]]) for (let o = oa; o < ob; o += .13) bx(M.oak, ua, ua + .05, o, o + .05, .02, 2.9);   // ażurowe przegrody
    for (const [u, o] of [[r0 + .7, 2.4], [r0 + .7, 8.7], [r1 - .7, 8.6], [r1 - .7, 5.6]]) put('potPlant', u, o, 'o');
    bx(M.darkWood, uDoor - .6, uDoor + .6, 4.6, 5.1, .03, 1.1); sign(M.signAsia, uDoor, hc + .14, .9, .45, 3.12); }

  // --- ogródek przed restauracją: płytki, stoliki, złożone parasole, żywopłot w donicach ---
  const oc = Math.abs(P(10, 0)[0]), HX = 1.72, oH = oc - HX - .25, oT = oc - HX - .5;                                  // oc = odległość osi skrzydła od osi pasażu
  pg(M.terraceTile, flatGeo(quad(uT, r1, hc, oT), .024)); pg(M.terraceTile, flatGeo(quad(uT, r0, -hc, hc), .024));
  const uGap = r0 + 5.2, gaps = [[uDoor - 1.35, uDoor + 1.35], [uGap - .7, uGap + .7]], free = (u, m = 0) => gaps.every(([a, b]) => u < a - m || u > b + m);
  { const cuts = [uT + .5, gaps[1][0], gaps[1][1], gaps[0][0], gaps[0][1], r1]; for (let k = 0; k < 6; k += 2) { const a = cuts[k], b = cuts[k + 1], n = Math.round((b - a) / 1.2);
      for (let i = 0; i < n; i++) { const p0 = a + (b - a) * i / n, p1 = a + (b - a) * (i + 1) / n, c = P((p0 + p1) / 2, oH), g = uvBox(.48, .55, p1 - p0 - .02, 0, 0, 0); g.translate(c[0], .275, -c[1]); pg(M.graphite, g); }
      for (let u = a + .2; u < b - .1; u += .42) { const c = P(u, oH + R(-.05, .05)); (rnd() < .4 ? SH.clump : SH.bush).push({ x: c[0], y: c[1], z: .5, s: R(.36, .5) }); } } }
  for (const o of [oT - .95, hc + 1.15]) for (let u = 1.9; u < r1 - (isMP ? 4 : 1); u += 2.45) if (free(u, 1.2)) set(CH, u, o, .026);
  for (let u = 3.1; u < r1 - 1; u += 4.9) if (free(u, .4)) put('parasol', u, oT - .35, 'o', .026);
  for (const u of [uDoor + 2.0, r0 + 12.4]) if (free(u, .3)) bx(M.oak, u - .3, u + .3, oT - .55, oT - .1, .026, 1.05);
  for (const o of [-7.6, -4.6, 4.4, 8.1, 10.1]) { set(CH, .9, o, .026); set(CH, -2.2, o, .026); }                                      // taras od strony laguny (zdj. widok ogólny)

  // trasa dla Scripts/test_pasazu.py: z pasażu drzwiami do środka, przez salę i wyjściem na taras od strony laguny
  { const oi = isMP ? 7.05 : 8.2; PAST.push({ name: isMP ? 'Kokoro' : 'Il Peccato', pts: [P(uDoor, oc - .4), P(uDoor, hc + 1.5), P(uDoor, oi), P(r0 + 1.1, oi), P(r0 + 1.0, 6.2), P(-1, 6.2)] }); }

  // --- sklepy przy lobby: witryny i czarne markizy (zdj. tbp-services) ---
  const sm = [sh0, ...ub.filter(u => u > sh0 + .1 && u < sh1 - .1), sh1], back = hc - 1.9;
  pg(M.wallIn, span(sh0, sh1, back, 0, 3.0)); { const S2 = new Strip(), up = new THREE.Vector3(0, 1, 0), dn = new THREE.Vector3(0, -1, 0), A = new Strip(), n = 24;
    for (let i = 0; i < n; i++) { const a = sh0 + (sh1 - sh0) * i / n, b = sh0 + (sh1 - sh0) * (i + 1) / n, q = (o0, h0, o1, h1) => [V(P(a, o0), h0), V(P(b, o0), h0), V(P(b, o1), h1), V(P(a, o1), h1)], uv = [[0, 0], [1, 0], [1, 1], [0, 1]];
      S2.quad(q(back, .03, hc, .03), [up, up, up, up], uv.map(([x, y]) => [x, y * 1.9])); pg(M.ceil, flatGeo(quad(a, b, back, hc), 2.95));
      A.quad(q(hc + .05, 3.3, hc + 2.75, 2.8), [up, up, up, up], uv); const d = dirO(a), nn = new THREE.Vector3(d[0], 0, -d[1]); A.quad(q(hc + 2.75, 2.8, hc + 2.75, 2.5), [nn, nn, nn, nn], uv); }
    pg(M.roomFloor, S2.build()); pg(M.awning, A.build()); }
  sm.forEach((u, i) => { bx(M.plaster, u - .28, u + .28, hc - .45, hc + .1, 0, 3.4); pg(M.wallIn, wallS(cl, S(u), -back, -(hc - .1), 0, 3.0)); if (i) { const a = sm[i - 1] + .28, b = u - .28; if (b - a < .6) return;
      pg(M.glass, span(a, b, hc - .1, .05, 2.78)); bx(M.black, a, b, hc - .15, hc - .05, 2.76, 2.84); bx(M.black, a, b, hc - .15, hc - .05, .0, .07); for (const v of [a + .02, (a + b) / 2, b - .02]) bx(M.black, v - .02, v + .02, hc - .13, hc - .07, .05, 2.8);
      const gm = [[M.goodsA, M.goodsC, M.white], [M.goodsB, M.white, M.black], [M.goodsC, M.goodsB, M.goodsA]][i % 3];
      for (const y of [.45, 1.0, 1.55, 2.05]) { bx(M.white, a + .1, b - .1, back + .02, back + .4, y, y + .03); for (let v = a + .25; v < b - .2; v += .24) if (rnd() < .8) bx(pick(gm), v - .08, v + .08, back + .1, back + .3, y + .03, y + R(.15, .4)); }
      put('mannequin', a + .6, hc - .75, 'o', .03); put('mannequin', b - .6, hc - .75, 'o', .03); bx(M.lamp, a + .2, b - .2, hc - .5, hc - .42, 2.9, 2.94); light((a + b) / 2, hc - .8, 2.5, 9, [1, .85, .65]);
      put('potPlant', u, hc + .55, 'o', .012, .7); } }); }

// --- nawierzchnia: łamany kamień od lobby do laguny ---
{ const [A, B] = pasEdge, poly = ccw([...A, ...B.slice().reverse()]), g = flatGeo(poly, .012), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 6, uv.getY(i) / 6); pg(M.crazy, g);
  WALKWAYS.push(poly, [[-20, -87], [20, -87], [20, -78], [-20, -78]]); }
// fotele i niskie stoliki na placyku przed lobby
for (const y of [-15, -18.6, -22.2]) { pin('coffee', { x: 0, y, z: .012, rot: 0, s: 1 }); for (const sd of [-1, 1]) pin('lounge', { x: sd * 1.75, y, z: .012, rot: rotTo(-sd, 0), s: 1 }); }
for (const sd of [-1, 1]) for (const y of [-30, -33, -36]) { const g = uvBox(.6, .55, 2.6, sd * 2.0, .287, -y); pg(M.graphite, g); for (let k = -1.1; k < 1.2; k += .42) (rnd() < .4 ? SH.clump : SH.bush).push({ x: sd * 2.0, y: y + k, z: .5, s: R(.38, .52) }); }
for (const [m, gs] of PASG) add(mergeGeometries(gs), m, { cast: m !== M.glass && m !== M.lamp });

function placePassage() { const cyl = (r0, r1, h, x, y, z, n = 12, open = false, a = 0, l = 6.2832) => { const g = new THREE.CylinderGeometry(r0, r1, h, n, 1, open, a, l); g.translate(x, y, z); return g; };
  const legs = (m, w, h, t) => [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => ({ g: cyl(t, t, h, x * w, h / 2, z * w, 6), m }));
  const T = {   // lokalne +Z = przód siedziska
    chairWicker: [{ g: cyl(.24, .23, .05, 0, .45, 0, 18), m: M.wicker }, { g: cyl(.27, .25, .34, 0, .68, 0, 16, true, Math.PI * .55, Math.PI * .9), m: M.wicker }, { g: cyl(.285, .285, .03, 0, .86, 0, 16, true, Math.PI * .5, Math.PI), m: M.cane }, ...legs(M.cane, .17, .45, .016), ...[-1, 1].map(s => ({ g: cyl(.014, .014, .42, s * .27, .65, -.03, 6), m: M.cane }))],
    chairDark: [{ g: box(.48, .04, .46, 0, .44, 0), m: M.rope }, { g: cyl(.3, .27, .32, 0, .68, .02, 16, true, Math.PI * .55, Math.PI * .9), m: M.rope }, ...legs(M.black, .2, .44, .012)],
    table: [{ g: cyl(.4, .4, .035, 0, .745, 0, 24), m: M.tableTop }, { g: cyl(.03, .03, .72, 0, .37, 0, 8), m: M.black }, { g: box(.55, .03, .07, 0, .02, 0), m: M.black }, { g: box(.07, .03, .55, 0, .02, 0), m: M.black }, { g: cyl(.045, .035, .07, .08, .8, .05, 8), m: M.white }, { g: (() => { const g = new THREE.IcosahedronGeometry(.055, 1); g.translate(.08, .86, .05); return g; })(), m: M.plantPot }],
    stool: [{ g: cyl(.19, .19, .06, 0, .76, 0, 16), m: M.rope }, ...legs(M.black, .14, .74, .013)],
    globe: [{ g: (() => { const g = new THREE.SphereGeometry(.11, 14, 10); return g; })(), m: M.lamp }, { g: cyl(.006, .006, .95, 0, .58, 0, 4), m: M.black }],
    lantern: [{ g: (() => { const g = new THREE.SphereGeometry(.21, 14, 10); g.scale(1, .85, 1); return g; })(), m: M.lantern }, { g: cyl(.006, .006, .8, 0, .57, 0, 4), m: M.black }],
    dish: [{ g: cyl(.2, .14, .07, 0, .035, 0, 16), m: M.white }, { g: cyl(.17, .17, .02, 0, .075, 0, 12), m: M.goodsC }],
    parasol: [{ g: box(.5, .05, .5, 0, .025, 0), m: M.graphite }, { g: cyl(.025, .025, 2.7, 0, 1.35, 0, 8), m: M.graphite }, { g: cyl(.05, .2, 1.65, 0, 1.75, 0, 10, true), m: M.fabric }],
    mannequin: [{ g: cyl(.15, .1, .55, 0, 1.2, 0, 10), m: M.goodsA }, { g: cyl(.1, .2, .5, 0, .72, 0, 10), m: M.black }, { g: cyl(.015, .015, .5, 0, .25, 0, 6), m: M.steelHood }, { g: cyl(.14, .14, .02, 0, .01, 0, 12), m: M.steelHood }, { g: (() => { const g = new THREE.SphereGeometry(.09, 10, 8); g.translate(0, 1.62, 0); return g; })(), m: M.white }],
    lounge: [{ g: box(1.5, .08, .95, 0, .2, 0), m: M.cane }, ...[[-.65, -.4], [.65, -.4], [-.65, .4], [.65, .4]].map(([x, z]) => ({ g: box(.06, .18, .06, x, .09, z), m: M.cane })), ...[-.37, .37].flatMap(x => [{ g: box(.7, .16, .78, x, .32, .05), m: M.graphite }, { g: box(.7, .5, .16, x, .6, -.36, -.25), m: M.graphite }])],
    coffee: [{ g: box(1.15, .05, .6, 0, .32, 0), m: M.cane }, ...[[-.5, -.22], [.5, -.22], [-.5, .22], [.5, .22]].map(([x, z]) => ({ g: box(.05, .3, .05, x, .15, z), m: M.graphite }))] };
  for (const [k, list] of PASI) { if (k === 'potPlant') { instanced(multi([{ g: uvBox(.42, .5, .42, 0, .25, 0), m: M.graphite }]), list); instanced(MODELS.bush, list.map(p => ({ ...p, z: p.z + .4 * p.s, s: .55 * p.s }))); continue; }
    instanced(multi(T[k]), list); } }
