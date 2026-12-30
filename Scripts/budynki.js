// Strefa 2: fasady, tarasowe końce skrzydeł, pergole i dachy. Wstawiane przez Scripts/eksport_do_unreala.py
// w miejsce prostej obudowy z Web/src/resort.html. Źródła kształtu: zdj. 06, 11, 12; g03 i g07 tylko jako podgląd.
// Wymiary przy końcach skrzydeł odczytane na oko ze zdj. 12 i widoku z góry (Docs/strefy.md, „Strefa 2”).
// s = odległość wzdłuż osi skrzydła (0 = koniec wschodniego ramienia), o = odsunięcie od osi (+ = ogród wewnątrz podkowy).
const SH = { fin: [[], [], [], [], []], post: [], planter: [], clump: [], bush: [], chim: [], umb: [], ends: [] };
const uvBox = (w, h, d, x, y, z) => { const g = box(w, h, d, x, y, z), n = g.attributes.normal, u = g.attributes.uv;   // UV w metrach
  for (let i = 0; i < u.count; i++) { const ax = Math.abs(n.getX(i)) > .5, ay = Math.abs(n.getY(i)) > .5; u.setXY(i, u.getX(i) * (ax ? d : w), u.getY(i) * (ay ? d : h)); } return g; };
const boxSO = (cl, s, o0, o1, len, y0, y1) => { const p = at(cl, s, (o0 + o1) / 2), g = uvBox(len, y1 - y0, Math.abs(o1 - o0), 0, 0, 0);
  g.rotateY(Math.atan2(-p[2], p[3])); g.translate(p[0], (y0 + y1) / 2, -p[1]); return g; };
// przęsła co BAY wzdłuż ściany po danej stronie, licząc od szczytu łuku
function bays(cl, side) { const out = []; for (const dir of [1, -1]) { let s = cl.apexS, s0 = s, acc = 0, p = at(cl, s, side * cl.hc);
    while (s > 0 && s < cl.len) { s += dir * .05; const q = at(cl, s, side * cl.hc); acc += dist2(p, q); p = q;
      if (acc >= BAY) { out.push({ s0: Math.min(s0, s), s1: Math.max(s0, s) }); s0 = s; acc = 0; } } } return out; }
for (const I of INT) { const { cl, ents, rooms, cores, cums, gaps, isMP } = I, plaster = [], milk = [], rail = [], L = cl.len, hw = cl.hc + 1.5;
  for (let f = 0; f < 5; f++) plaster.push(wallGaps(cores[f], cums[f], f ? FLOORS[f - 1] : 0, f < 4 ? FLOORS[f] : ROOF, gaps[f]));
  // stropy i balkony; w lobby (Scripts/recepcja.js) wycięta pustka atrium, na jej krawędzi zamiast balustrady stoją donice
  for (let f = 1; f < 5; f++) { const y = FLOORS[f - 1], yf = FLOOR_Y[f];
    for (const rs of cutLobby(I, foot(cl, T_END[f], cl.hc + BALC[f]))) { plaster.push(flatGeo(rs[0], y, rs.slice(1)), flatGeo(rs[0], yf, rs.slice(1)));
      for (const r of rs) for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length], L = dist2(a, b); if (L < .01) continue;
        plaster.push(segWall(a, b, y, yf)); if (lobbyEdge(I, a, b)) continue;
        rail.push(segBox(a, b, .035, .135, yf + 1.08, yf + 1.13)); if (f > 1) milk.push(segBox(a, b, .08, .09, yf + .1, yf + .95));
        const nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, n = Math.max(1, Math.round(L / 1.8));
        for (let k = 0; k < n; k++) { const t = (k + .5) / n; SH.post.push({ x: a[0] + (b[0] - a[0]) * t + nx * .06, y: a[1] + (b[1] - a[1]) * t + ny * .06, z: yf, rot: rotTo(-nx, -ny), s: 1 }); } } } }
  // strop najwyższego piętra, gzyms i attyki tarasów na końcach
  for (const rs of cutLobby(I, foot(cl, W_END[4], hw), 'roof')) { plaster.push(flatGeo(rs[0], ROOF, rs.slice(1))); for (const r of rs) plaster.push(wallGeo(r, ROOF, ROOF + .9)); }
  for (const [a, b] of [[T_END[4], W_END[4]], [L - W_END[4], L - T_END[4]]]) { const m = (a + b) / 2, out = m < L / 2 ? a + .1 : b - .1;
    add(flatGeo(ccw(quadZ(cl, a + .1, b - .1, 1, -hw + .1, hw - .1)), FLOOR_Y[4] + .02), M.terracotta);
    for (const o of [-hw + .12, hw - .12]) plaster.push(boxSO(cl, m, o - .12, o + .12, b - a, FLOOR_Y[4], FLOOR_Y[4] + 1.15));
    plaster.push(boxSO(cl, out, -hw, hw, .24, FLOOR_Y[4], FLOOR_Y[4] + 1.15)); }
  // dach: dachówka z kalenicą w osi; nad lobby od strony ulicy płaski biały dach atrium (Scripts/recepcja.js), poprzeczne ściany
  const { s0: wa, s1: wb } = lobbySpan(I);
  const zE = ROOF + .9, zR = ROOF + 2.5, tiles = new Strip();
  const cut = [W_END[4], wa, wb, L - W_END[4], ...cl.cum.filter(s => s > W_END[4] && s < L - W_END[4])].sort((a, b) => a - b);
  for (let k = 0; k < cut.length - 1; k++) { const a = cut[k], b = cut[k + 1]; if (b - a < 1e-3) continue; const inW = (a + b) / 2 > wa && (a + b) / 2 < wb;
    for (const sd of [1, -1]) { const P = [at(cl, a, sd * hw), at(cl, b, sd * hw), at(cl, b, 0), at(cl, a, 0)];
      if (sd < 0 && inW) continue;
      const n = p => new THREE.Vector3(sd * p[2] * .145, 1, -sd * p[3] * .145).normalize();
      tiles.quad([V(P[0], zE), V(P[1], zE), V(P[2], zR), V(P[3], zR)], P.map(n), [[a, 0], [b, 0], [b, hw], [a, hw]]); } }
  add(tiles.build(), M.roof, { cast: true });
  for (const s of [W_END[4] + 1.1, L - W_END[4] - 1.1, isMP ? L - 73 : 73]) plaster.push(boxSO(cl, s, -hw + .4, hw - .4, 2.2, ROOF, ROOF + 3.1));
  for (const [s, d] of [[wa, -1], [wb, 1]]) plaster.push(boxSO(cl, s + d * 1.6, -hw - .3, 1.2, 3.2, ROOF - .02, ROOF + 3.5));   // wieżyczki przy końcach lobby (g07)
  for (let s = W_END[4] + 6; s < L - W_END[4] - 4; s += 7.2) for (const o of [5, -5]) { if (o < 0 && s > wa - 2.5 && s < wb + 2.5) continue;
    const p = at(cl, s, o); SH.chim.push({ x: p[0], y: p[1], z: zE + (zR - zE) * (1 - 5 / hw) - .2, rot: rotTo(p[2], p[3]), s: 1 }); }
  // przęsła: okna, ścianki z filarami, donice na 1. piętrze
  for (const side of [1, -1]) { const B = bays(cl, side);
    const near = (f, s, m) => (f === 0 && side === -1 && I.pas.has(s)) || (side === -1 && inLobbyS(I, s, m)) || (f === 0 && ents.some(e => e.side === side && Math.abs(s - e.s) < HALL + m)) || rooms.some(r => r.side === side && s > r.s0 - m && s < r.s1 + m);
    const planter = (a, b) => { const w = cl.hc + BALC[1] - .1, p = at(cl, a, side * w), q = at(cl, b, side * w), len = dist2(p, q) - .16, m = at(cl, (a + b) / 2, side * w), rot = rotTo(side * m[2], side * m[3]); if (len < .5) return;
      SH.planter.push({ x: m[0], y: m[1], z: FLOOR_Y[1], rot, s: 1, sx: len }); plants(at(cl, a, side * (w - .15)), at(cl, b, side * (w - .15)), FLOOR_Y[1]); };
    for (let f = 0; f < 5; f++) { const ok = B.filter(b => b.s0 > W_END[f] + .15 && b.s1 < L - W_END[f] - .15), marks = new Set();
      for (const b of ok) { const sm = (b.s0 + b.s1) / 2, p = at(cl, sm, side * cl.hc), rot = rotTo(side * p[2], side * p[3]);
        if (!near(f, sm, 1.0)) (rnd() < .45 ? WINS_LIT : WINS).push({ x: p[0], y: p[1], z: FLOOR_Y[f], rot, s: 1, sx: 1.2 });
        if (f === 1 && !(side === -1 && inLobbyS(I, sm, 1))) planter(b.s0, b.s1);
        for (const s of [b.s0, b.s1]) { const k = s.toFixed(2); if (marks.has(k) || (f === 0 && near(0, s, .7)) || (side === -1 && inLobbyS(I, s, .3))) continue; marks.add(k);
          const q = at(cl, s, side * cl.hc); SH.fin[f].push({ x: q[0], y: q[1], z: FLOOR_Y[f], rot: rotTo(side * q[2], side * q[3]), s: 1 });
          if (f && rnd() < .45) { const u = at(cl, s, side * (cl.hc + BALC[f] - .45)); SH.bush.push({ x: u[0], y: u[1], z: FLOOR_Y[f] + 1.2, s: R(.22, .34) }); } } }
      if (f === 1) { const lo = Math.min(...ok.map(b => b.s0)), hi = Math.max(...ok.map(b => b.s1));
        for (const [a, b] of [[.1, lo], [hi, L - .1]]) { const n = Math.max(1, Math.round((b - a) / 3.4)); for (let i = 0; i < n; i++) planter(a + (b - a) * i / n, a + (b - a) * (i + 1) / n); } } } }
  // dwa końce skrzydeł: lokalnie x = w bok, +z = na zewnątrz, z = 0 to krawędź tarasu 1. piętra
  const spots = [0, L].map((s, i) => { const p = at(cl, s), d = i ? 1 : -1; return { x: p[0], y: p[1], z: 0, rot: rotTo(d * p[3], -d * p[2]), s: 1, dx: d * p[3], dy: -d * p[2] }; });
  for (const e of spots) { const loc = (x, z) => [e.x + Math.cos(e.rot) * x + Math.sin(e.rot) * z, e.y + Math.sin(e.rot) * x - Math.cos(e.rot) * z], W = cl.hc + BALC[1];
    for (let i = 0; i < 7; i++) { const w = (2 * W - .3) / 7, x = -W + .15 + (i + .5) * w, c = loc(x, -.1); SH.planter.push({ x: c[0], y: c[1], z: FLOOR_Y[1], rot: e.rot, s: 1, sx: w - .16 }); plants(loc(x - w / 2, -.25), loc(x + w / 2, -.25), FLOOR_Y[1]); }
    for (const f of [1, 2, 3]) for (const x of [-7.6, 7.6]) { const c = loc(x, -(W_END[f] + T_END[f]) / 2 + .1); SH.umb.push({ x: c[0], y: c[1], z: FLOOR_Y[f], s: .82 }); } }
  // koniec przy pasażu ma otwarte przeszklenie restauracji po stronie pasażu (local x)
  spots.forEach((e, i) => SH.ends.push({ hc: cl.hc, spots: [e], open: i === (isMP ? 0 : 1) ? Math.sign(Math.cos(e.rot)) * (isMP ? 1 : -1) : 0 }));
  add(mergeGeometries(plaster.map(g => g.index ? g.toNonIndexed() : g)), M.plasterDS, { cast: true }); add(mergeGeometries(milk), M.milk, { cast: true }); add(mergeGeometries(rail), M.white, { cast: true }); }
function plants(a, b, z) { const n = Math.max(1, Math.round(dist2(a, b) / .55)); for (let i = 0; i < n; i++) { if (rnd() < .2) continue; const t = (i + .5) / n; (rnd() < .45 ? SH.clump : SH.bush).push({ x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, z: z + .62, s: R(.3, .48) }); } }

// --- modele (wywoływane, gdy zdefiniowane są MODELS i instanced) ---
function endModel(hc, open = 0) { const parts = [], put = (m, ...a) => parts.push({ g: uvBox(...a), m }), BX = 3.1;
  const pane = (m, w, h, x, y, z) => { const g = new THREE.PlaneGeometry(w, h); g.translate(x, y + h / 2, z); parts.push({ g, m }); };
  // parter: cofnięta ściana z ciemnymi przeszkleniami, filary pod tarasem
  for (const x of [-hc - 1.95, -BX, BX, hc + 1.95]) put(M.plaster, .8, FLOORS[0], .8, x, FLOORS[0] / 2, -.5);
  put(M.plaster, 2 * hc + 4.6, .45, .35, 0, FLOORS[0] - .22, -.5);
  for (const x of [-6.2, 6.2]) { if (x * open > 0) for (const d of [-1.6, 1.6]) pane(M.glass, 1.6, 2.55, x + d, .05, -W_END[0] + .03); else pane(M.darkGlass, 4.8, 2.55, x, .05, -W_END[0] + .03); for (const d of [-2.4, -.8, .8, 2.4]) put(M.white, .07, 2.6, .07, x + d, 1.3, -W_END[0] + .05); }
  pane(M.darkGlass, 2.2, 2.4, 0, .05, -W_END[0] + .03); for (const d of [-1.1, 0, 1.1]) put(M.white, .07, 2.45, .07, d, 1.22, -W_END[0] + .05);
  for (const f of [1, 2, 3]) { const y = FLOOR_Y[f], zw = -W_END[f], ze = -T_END[f], hw = hc + BALC[f], dep = ze - zw;
    for (const sd of [-1, 1]) { const x0 = BX, x1 = hw - .4, xm = sd * 6.3;
      for (const d of [-1.06, 1.06]) pane(M.win, 2.1, 2.2, xm + d, y + .04, zw + .04);                         // czteroskrzydłowe okno
      put(M.plaster, .28, 2.68, dep * .45, sd * BX, y + 1.34, zw + dep * .225);                               // ścianka między tarasami
      put(M.plaster, .16, 1.0, dep * .55, sd * BX, y + .5, zw + dep * .725);
      for (const x of [BX, hw - .4]) put(M.plaster, .72, 1.45, .7, sd * x, y + .7, ze - .36);                  // filarki przy balustradzie
      // pergola: belki wzdłuż fasady, na nich wystające krokwie
      const posts = f !== 2, zf = posts ? ze - .3 : zw + dep * .62, yb = posts ? 2.72 : 2.5, w = x1 - x0 + .5, xc = sd * (x0 + x1) / 2;
      if (posts) { for (const x of [x0, x1]) put(M.pergola, .16, yb - 1.4, .16, sd * x, y + (yb + 1.4) / 2, zf); put(M.pergola, w, .2, .14, xc, y + yb + .16, zf); }
      const zb = zw + dep * (posts ? .5 : .62); put(M.pergola, w, .2, .14, xc, y + yb - .1, zb); put(M.pergola, w, .14, .08, xc, y + yb - .1, zw + .05);
      const a = zw + .02, b = posts ? zf + .1 : zb + .45; for (let x = x0 + .1; x < x1 + .2; x += .46) put(M.pergola, .08, .15, b - a, sd * x, y + yb + .07, (a + b) / 2); 
      put(M.white, .3, .1, .12, xm, y + 2.46, zw + .06); }
    // środek: białe drzwi żaluzjowe
    pane(M.darkGlass, 1.9, 2.1, -1, y + .05, zw + .03); for (let x = -1.95; x < -.04; x += .19) put(M.white, .09, 2.1, .05, x + .045, y + 1.1, zw + .06);
    for (const x of [-1.98, -1, -.02]) put(M.white, .1, 2.2, .08, x, y + 1.1, zw + .07); for (const h of [.06, 1.1, 2.18]) put(M.white, 2.05, .1, .08, -1, y + h, zw + .07);
    put(M.white, .3, .1, .12, -1, y + 2.46, zw + .06); }
  for (const x of [-BX, BX]) { const c = new THREE.CylinderGeometry(.36, .36, 2.1, 18), k = new THREE.CylinderGeometry(.26, .2, .4, 14); c.translate(x, FLOOR_Y[4] + 1.05, -T_END[4] - 1.2); k.translate(x, FLOOR_Y[4] + 2.3, -T_END[4] - 1.2); parts.push({ g: c, m: M.plaster }, { g: k, m: M.black }); }
  return multi(parts); }
function placeShell() {
  for (let f = 0; f < 5; f++) { const d = BALC[f] || BALC[1]; instanced(multi(f ? [{ g: uvBox(.14, 1.2, d - .4, 0, .6, (d - .4) / 2), m: M.plaster }, { g: uvBox(.4, 1.75, .5, 0, .42, d - .23), m: M.plaster }]
    : [{ g: uvBox(.42, FLOORS[0], d - .15, 0, FLOORS[0] / 2, (d - .15) / 2), m: M.plaster }]), SH.fin[f]); }
  instanced({ geo: box(.05, 1.1, .05, 0, .55, 0), mats: [M.white] }, SH.post);
  const pl = new THREE.CylinderGeometry(.33, .33, 1, 14, 1, false, 0, Math.PI); pl.rotateZ(Math.PI / 2); pl.rotateX(0);   // zaokrąglone czoło donicy
  { pl.computeBoundingBox(); const b = pl.boundingBox; if (b.max.z - b.min.z > b.max.y - b.min.y) pl.rotateX(Math.PI / 2); pl.computeBoundingBox(); if (Math.abs(pl.boundingBox.min.z) > .1) pl.rotateY(Math.PI); pl.translate(0, .33, -.05); }
  instanced(multi([{ g: pl, m: M.plaster }, { g: uvBox(1, .66, .4, 0, .33, -.25), m: M.plaster }]), SH.planter);
  instanced(MODELS.clump, SH.clump); instanced(MODELS.bush, SH.bush); instanced(MODELS.umbrellaWhite, SH.umb);
  const tube = x => { const g = new THREE.CylinderGeometry(.13, .13, .5, 10); g.translate(x, 1.35, 0); return { g, m: M.white }; };
  instanced(multi([{ g: uvBox(1, 1.1, .7, 0, .55, 0), m: M.plaster }, tube(-.22), tube(.22)]), SH.chim);
  for (const e of SH.ends) instanced(endModel(e.hc, e.open), e.spots); }
