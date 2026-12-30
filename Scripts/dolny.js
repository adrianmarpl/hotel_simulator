// Poziomy: pasaż 0; laguna, ogrody, plaża i aquapark LOWH niżej; restauracja główna to obniżony dziedziniec HL poniżej pasażu,
// między budynkami a tarasem basenowym. Wstawiane przez Scripts/eksport_do_unreala.py za pasaz.js.
// Źródła: Reference/nowe/zejscie_poziomdolny_restauracjaglowna (widok na zachód ze schodów na wschodnim końcu dziedzińca),
// Maspalomas-Princess-General-view-23 (kładka nad dziedzińcem), użytkownik 2026-12-29 (schody z kładki do laguny).
// LOWH i HL oszacowane z perspektywy zdjęcia. ZASTĘPCZE: granica poziomów na y = LOWY, schody do ogrodów i boczne, wnętrze pod budynkiem.
const YT = -85.2, YB = -91, HW = 1.8, HX0 = -25.1, HX1 = at(INT.find(I => !I.isMP).cl, INT.find(I => !I.isMP).cl.len, INT.find(I => !I.isMP).cl.hc)[0], HY = -38, HL = 3.4, XE = 31;   // krawędź tarasu, koniec kładki, tył sali (Food Market ok. 3× większy niż pierwszy model – użytkownik 2026-12-30), głębokość dziedzińca, górna krawędź schodów
M.hallWood = pbr('weathered_planks', 1.8, { color: 0xc4a284 });
M.rockDS = pbr('rock_wall_08', 1.8, { side: THREE.DoubleSide }); M.pebble = std({ color: 0xe9e7e1, roughness: 0.95 });
M.stone = std({ color: 0x8d8f90, roughness: 0.7 });
M.stackStone = pbr('rock_wall_08', 0.9, { color: 0xf4f1ea, side: THREE.DoubleSide });   // biały kamień od strony sali (foodmarket_7, _9)
const LG = new Map(), lp = (m, g) => { if (!LG.has(m)) LG.set(m, []); LG.get(m).push(g.index ? g.toNonIndexed() : g); };
const rect = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], cl0 = r => [r.concat([r[0]])];
const lbox = (m, x0, x1, y0, y1, z0, z1) => lp(m, uvBox(x1 - x0, z1 - z0, y1 - y0, (x0 + x1) / 2, (z0 + z1) / 2, -(y0 + y1) / 2));
const wallAB = (a, b, z0, z1) => { const S = new Strip(), L = dist2(a, b), n = new THREE.Vector3((b[1] - a[1]) / L, 0, (b[0] - a[0]) / L); S.quad([V(a, z0), V(b, z0), V(b, z1), V(a, z1)], [n, n, n, n], [[0, z0], [L, z0], [L, z1], [0, z1]]); return S.build(); };
const railing = (a, b, z = 0) => { const L = dist2(a, b); if (L < .15) return; const n = Math.max(1, Math.round(L / 1.6)), at2 = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  lp(M.glass, wallAB(a, b, z + .06, z + 1.05)); for (let i = 0; i <= n; i++) { const p = at2(i / n); lp(M.steel, uvBox(.05, 1.1, .05, p[0], z + .55, -p[1])); } };

// --- górny poziom: północ działki, rzut budynków, pasaż z tarasami; bez ogrodów w podkowach ---
{ const north = polygonClipping.difference([cl0(rect(TEREN.x0, TEREN.x1, LOWY, TEREN.y1))], ...INT.map(I => [cl0(I.cl.pts.map(p => [p[0], p[1]]))]));
  HIGH.push(...polygonClipping.difference(polygonClipping.union(north, ...INT.map(I => [cl0(I.cores[0])]), [cl0(rect(-6.6, 6.6, YT, LOWY + 1))], [cl0(rect(HX0, HX1, YT, -77))]),
    ...lobbyWells().map(cl0))); }   // otwory na schody i windy z lobby na poziom −1 (Scripts/recepcja.js)
for (const poly of HIGH) { const rs = poly.map(openRing); lp(M.terracotta, flatGeo(rs[0], 0, rs.slice(1)));
  for (const r of rs) for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; if (dist2(a, b) < .01) continue;
    if (a[1] < YT + .05 && b[1] < YT + .05) continue;                                                  // otwarty front dolnej sali
    if ([a, b].every(p => p[0] < TEREN.x0 + .05) || [a, b].every(p => p[0] > TEREN.x1 - .05) || [a, b].every(p => p[1] > TEREN.y1 - .05)) continue;
    lp(M.plasterDS, wallAB(a, b, -LOWH, 0)); } }
lp(M.terracotta, flatGeo(OUTER, -LOWH, [...WATERS.map(w => w.ring), rect(HX0, XE, YB, YT), ...lobbyWells()]));
// otoczenie działki: na północy wysoko, dalej łagodny stok
{ const big = 1500, cut = (y0, y1) => polygonClipping.difference([cl0(rect(-big, big, y0, y1))], [cl0(OUTER)]), up = new THREE.Vector3(0, 1, 0);
  for (const [y0, y1, z] of [[LOWY, big, 0], [-big, LOWS, -LOWH]]) for (const poly of cut(y0, y1)) { const rs = poly.map(openRing); lp(M.grassOut, flatGeo(rs[0], z, rs.slice(1))); }
  for (const [x0, x1, xe] of [[-big, TEREN.x0, TEREN.x0], [TEREN.x1, big, TEREN.x1]]) { const S = new Strip(), P = rect(x0, x1, LOWS, LOWY), W = new Strip(), n = new THREE.Vector3(xe < 0 ? 1 : -1, 0, 0);
    S.quad([V(P[0], -LOWH), V(P[1], -LOWH), V(P[2], 0), V(P[3], 0)], [up, up, up, up], P); lp(M.grassOut, S.build());
    W.quad([V([xe, LOWS], -LOWH), V([xe, LOWY], -LOWH), V([xe, LOWY], 0), V([xe, LOWS], -LOWH + .01)], [n, n, n, n], [[0, 0], [20, 0], [20, LOWH], [0, 0]]); lp(M.plasterDS, W.build()); } }

// --- schody: top = środek górnej krawędzi (na wysokości zt), d = kierunek w dół, H = różnica poziomów ---
function stairs(name, top, d, w, H, mat = M.coping, zt = 0) { const n = Math.round(H / .16), h1 = H / n, T = .32, RUN = (n - 1) * T, rot = rotTo(d[0], d[1]), put = (m, g) => { g.rotateY(rot); g.translate(top[0], zt, -top[1]); lp(m, g); };
  for (let i = 0; i < n - 1; i++) { const z = -(i + 1) * h1, h = H + z; put(mat, uvBox(w, h, T, 0, -H + h / 2, (i + .5) * T)); put(M.graphite, uvBox(w, .012, .05, 0, z + .002, (i + 1) * T - .03)); }
  for (const sd of [-1, 1]) { const x = sd * (w / 2 + .05), S = new Strip(), B = new Strip(), nn = new THREE.Vector3(sd, 0, 0), zb = -H + h1, q = (T2, a0, a1, b0, b1) => T2.quad([new THREE.Vector3(x, a0, 0), new THREE.Vector3(x, b0, RUN), new THREE.Vector3(x, b1, RUN), new THREE.Vector3(x, a1, 0)], [nn, nn, nn, nn], [[0, a0], [RUN, b0], [RUN, b1], [0, a1]]);
    q(S, .06, 1.02, zb + .06, zb + 1.02); q(B, -H, .05, -H, zb + .05); put(M.glass, S.build()); put(M.plasterDS, B.build()); const k = Math.max(1, Math.round(RUN / 1.5)); for (let i = 0; i <= k; i++) put(M.steel, uvBox(.05, 1.1, .05, x, zb * i / k + .55, RUN * i / k)); }
  const e = [top[0] + d[0] * RUN, top[1] + d[1] * RUN], px = [-d[1] * (w / 2 + .6), d[0] * (w / 2 + .6)], q = (p, k, t) => [p[0] + px[0] * k + d[0] * t, p[1] + px[1] * k + d[1] * t];
  WALKWAYS.push([q(top, 1, -1.5), q(e, 1, 2.4), q(e, -1, 2.4), q(top, -1, -1.5)]); PAST.push({ name: 'Schody ' + name, pts: [q(top, 0, -.9), q(top, 0, .2), q(e, 0, 1.4)] }); }

// --- kładka nad dziedzińcem i kilka stopni do laguny ---
lbox(M.plaster, -HW - .12, HW + .12, YB, YT, -.32, -.002);
for (const sd of [-1, 1]) { railing([sd * (HW + .05), YT], [sd * (HW + .05), YB]); railing([sd * (HW + .05), YT + .06], [sd < 0 ? HX0 : HX1, YT + .06]); lbox(M.plaster, sd * (HW + .12) - .12, sd * (HW + .12) + .12, YT - .1, YT + .14, 0, 1.15); }
for (const [x, y1] of [[HX0 + .06, -81], [HX1 - .06, -81.7]]) railing([x, YT], [x, y1]);
stairs('do laguny', [0, YB], [0, -1], 2 * HW, LOWH);

// --- restauracja główna (Food Market, wnętrze w Scripts/foodmarket.js): dziedziniec 5,8 m i sala pod budynkami, otwarta od południa ---
lp(M.hallWood, flatGeo(rect(HX0, XE, YB, HY), -HL + .02)); lp(M.ceil, flatGeo(rect(HX0, HX1, YT, HY), -.32)); for (const [a, b] of [[[HX0, YT], [HX0, HY]], [[HX1, YT], [HX1, HY]]]) lp(M.wallIn, wallAB(a, b, -HL, 0));
{ const D = fmDoors().sort((p, q) => p[0] - q[0]), xs = [HX0, ...D.flat(), HX1];   // tylna ściana z przejściami do korytarzy pod skrzydłami (Scripts/recepcja.js)
  for (let i = 0; i < xs.length; i += 2) lp(M.wallIn, wallAB([xs[i], HY], [xs[i + 1], HY], -HL, 0)); for (const [x0, x1] of D) lp(M.wallIn, wallAB([x0, HY], [x1, HY], -.32, 0)); }
// mur oporowy z kamienia od strony basenu, biała czapka i pas żwiru, szklana balustrada (zdj. zejście)
for (const [a, b] of [[[HX0, YB], [XE, YB]], [[HX0, YB], [HX0, YT]], [[HX1, YT], [XE, YT]]]) lp(a[1] === YB && b[1] === YB ? M.stackStone : M.rockDS, wallAB(a, b, -HL, -LOWH + .01));
for (const [x0, x1] of [[HX0, -HW - .12], [HW + .12, XE]]) { lbox(M.white, x0, x1, YB - .12, YB + .1, -LOWH, -LOWH + .2); lbox(M.white, x0, x1, YB - .7, YB - .62, -LOWH, -LOWH + .2); lbox(M.pebble, x0, x1, YB - .62, YB - .12, -LOWH, -LOWH + .16); railing([x0, YB - .66], [x1, YB - .66], -LOWH + .18); }
lbox(M.rock, HX1 + .02, XE, YT, YT + .45, -LOWH, -LOWH + .55); railing([HX0 - .06, YB], [HX0 - .06, YT], -LOWH);
// szerokie schody z terakoty na wschodnim końcu, obok rabata w kamiennym murku
stairs('do restauracji głównej', [XE, -87.15], [-1, 0], 3.5, HL - LOWH, M.terracotta, -LOWH);
lbox(M.rock, 25.2, XE, YB, -89.2, -HL, -2.2); lbox(M.rock, XE - .02, XE + .4, YB - .1, -89.0, -HL, -LOWH + .6);
LISTS.bed = []; for (let x = 25.6; x < XE - .3; x += .75) { LISTS.bed.push([x, -90.1 + R(-.3, .3)]); SH.clump.push({ x, y: -89.45, z: -2.2, s: R(.9, 1.4) }); }
lbox(M.plaster, HX0, HX1, YT - .02, YT + .3, -.62, -.004);
{ const T = [], C = [], UM = [], SC = [], colX = [-24.4, -18.4, -12.4, -6.3, 6.3, 12.2, 18, 23.7];
  for (const x of colX) for (const y of [YT + .35, -77.6]) { lbox(M.plaster, x - .3, x + .3, y - .3, y + .3, -HL, -.32); for (const s of [-1, 1]) { lbox(M.steelHood, x - .06, x + .06, y + s * .34 - .04, y + s * .34 + .04, -1.45, -1.15); lbox(M.lamp, x - .05, x + .05, y + s * .34 - .03, y + s * .34 + .03, -1.15, -1.13); } }
  const seat = (x, y) => { if (colX.some(c => Math.abs(c - x) < 1.1) && Math.abs(-77.6 - y) < 1.2) return;
    T.push({ x, y, z: -HL + .02, rot: 0, s: 1 }); for (const dx of [-.42, .42]) for (const sy of [-1, 1]) C.push({ x: x + dx, y: y + sy * .72, z: -HL + .02, rot: rotTo(0, -sy), s: 1 }); };
  // stoliki w sali: Scripts/foodmarket.js
  for (let x = HX0 + 1.9; x < 20.5; x += 4.6) { seat(x, -89.5); seat(x + 1.5, -89.5); }                          // długie, zestawione stoły przy murze
  for (let x = HX0 + 2.4; x < 23; x += 3.5) if (Math.abs(x) > 4.4) UM.push({ x, y: -86.35, z: -HL + .02, s: 1, rot: Math.PI / 4 });
  LISTS.kids = [-90.2, -89.4, -88.6].map(y => ({ x: 23.6, y, z: -HL + .02, rot: rotTo(-1, 0), s: 1 }));
  for (const x of [-20, -12, -4, 4, 12, 20]) for (let y = -81; y > HY + 2; y -= 7) PASL.push({ x, y, z: -.9, cd: 14, color: [1, .8, .58] });
  LISTS.hall = { T, C, UM, SC };
}
WALKWAYS.push(rect(HX0 - .8, XE + 2.6, YB - 1.4, HY), rect(-3, 3, -100.6, -90));
PAST.push({ name: 'Restauracja główna', pts: [[32.6, -87.15], [30.8, -87.15], [25, -87.15], [22.5, -87.75], [0, -87.75], [0, -75]] });

// --- tarasy parteru nad ogrodem i nad aquaparkiem: cokół z balustradą; kilka stopni do ogrodu na szczycie łuku ---
for (const I of INT) { const { cl, isMP } = I, L = cl.len, W = cl.hc + 2.36, sOut = (() => { for (let s = isMP ? L : 0; ; s += isMP ? -.1 : .1) if (at(cl, s, -cl.hc)[1] > LOWY) return s; })();
  const runs = [[1, 0, L, [{ a: cl.apexS - 1.25, b: cl.apexS + 1.25, g0: 0, g1: 1.3 }]], isMP ? [-1, sOut, L, []] : [-1, 0, sOut, []]];
  for (const [side, a, b, gaps] of runs) { const cuts = [a, b, ...cl.cum.filter(s => s > a && s < b)].sort((p, q) => p - q);
    for (let i = 0; i < cuts.length - 1; i++) { if (cuts[i + 1] - cuts[i] < 1e-3) continue; const q = ccw(quadZ(cl, cuts[i], cuts[i + 1], side, cl.hc, W)); lp(M.terracotta, flatGeo(q, 0)); }
    lp(M.plasterDS, wallCL(cl, side, W, -LOWH, .1, gaps.map(g => ({ ...g, g1: .1 })), a, b)); lp(M.milk, wallCL(cl, side, W - .04, .1, .98, gaps, a, b)); lp(M.white, wallCL(cl, side, W - .02, .98, 1.04, gaps, a, b));
    for (const s of [a, b]) lp(M.plasterDS, wallS(cl, s, side * cl.hc, side * W, -LOWH, 1.04)); }
  { const e = isMP ? L : 0, k = isMP ? -1 : 1; lp(M.terracotta, flatGeo(ccw(quadZ(cl, e, e + k * W_END[0], 1, -W, W)), .001)); lp(M.plasterDS, wallS(cl, e, -W, W, -LOWH, .1)); lp(M.milk, wallS(cl, e + k * .04, -W, W, .1, .98)); lp(M.white, wallS(cl, e + k * .03, -W, W, .98, 1.04)); }
  const p = at(cl, cl.apexS, W); stairs('do ogrodu ' + (isMP ? 'MP' : 'TP'), [p[0], p[1]], [p[2], p[3]], 2.5, LOWH, M.terraceTile); }
// --- krawędź poziomów na zachodzie (scena / aquapark) i wschodzie ---
for (const [name, a, b, xs] of [['do aquaparku', TEREN.x0, INT[0].isMP ? at(INT[0].cl, INT[0].cl.len, -INT[0].cl.hc)[0] - 2.4 : -87, -92.5], ['wschodnie', 87.3, TEREN.x1, 93]]) {
  railing([a, LOWY + .06], [xs - 1.3, LOWY + .06]); railing([xs + 1.3, LOWY + .06], [b, LOWY + .06]); stairs(name, [xs, LOWY], [0, -1], 2.5, LOWH, M.terraceTile); }
for (const [m, gs] of LG) add(mergeGeometries(gs), m, { cast: m !== M.glass && m !== M.lamp && m !== M.ceil });

function placeLower() { const { T, C, UM, SC } = LISTS.hall, cy = (r, h, x, y, z) => { const g = new THREE.CylinderGeometry(r, r, h, 8); g.translate(x, y, z); return g; };
  instanced(multi([{ g: box(1.5, .04, .75, 0, .74, 0), m: M.white }, ...[-.5, .5].map(x => ({ g: cy(.035, .72, x, .37, 0), m: M.white })), ...[-.5, .5].map(x => ({ g: box(.08, .03, .6, x, .015, 0), m: M.white })), ...[[-.42, -.2], [.42, -.2], [-.42, .2], [.42, .2]].map(([x, z]) => ({ g: box(.34, .008, .26, x, .764, z), m: M.graphite }))]), T);
  const back = new THREE.CylinderGeometry(.29, .26, .34, 16, 1, true, Math.PI * .5, Math.PI); back.translate(0, .66, .02);
  instanced(multi([{ g: box(.5, .05, .46, 0, .44, 0), m: M.rope }, { g: back, m: M.rope }, ...[[-.2, -.18], [.2, -.18], [-.2, .18], [.2, .18]].map(([x, z]) => ({ g: cy(.014, .44, x, .22, z), m: M.steelHood }))]), C);
  { const top = new THREE.ConeGeometry(1.95, .55, 4, 1, true); top.translate(0, 2.65, 0); const fr = new THREE.CylinderGeometry(1.95, 1.95, .16, 4, 1, true); fr.translate(0, 2.3, 0);   // kwadratowe parasole
    instanced(multi([{ g: cy(.035, 2.8, 0, 1.4, 0), m: M.white }, { g: top, m: M.fabric }, { g: fr, m: M.fabric }, { g: box(.8, .07, .8, 0, .035, 0), m: M.white }]), UM); }
  instanced(multi([{ g: box(.36, .04, .34, 0, .56, 0), m: M.graphite }, { g: box(.36, .4, .04, 0, .78, -.17), m: M.graphite }, { g: box(.4, .04, .2, 0, .76, .2), m: M.graphite }, ...[[-.22, -.24], [.22, -.24], [-.22, .24], [.22, .24]].map(([x, z]) => ({ g: box(.05, .76, .05, x, .38, z), m: M.graphite }))]), LISTS.kids);
  LISTS.bed.forEach(([x, y], i) => instanced([MODELS.schefflera[0], MODELS.strelitzia[0], MODELS.areca[1]][i % 3], [{ x, y, z: -2.2, s: [.5, .36, .5][i % 3] }])); instanced(multi([{ g: cy(.22, .08, 0, .04, 0), m: M.white }, { g: cy(.18, .03, 0, .09, 0), m: M.goodsC }]), SC); }
