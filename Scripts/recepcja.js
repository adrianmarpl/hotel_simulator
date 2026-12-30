// Strefa 4: dwie recepcje (lobby w łukach obu budynków przy przejeździe), windy od poziomu −1 do 4. piętra,
// poziom −1 pod lobby (salon, zejście po schodach) i korytarze pod wewnętrznymi skrzydłami do Food Marketu.
// Wstawiane przez Scripts/eksport_do_unreala.py do dolny.js za foodmarket.js (przed scaleniem LG). Funkcje niżej
// (lobbySpan, cutLobby, lobbyWells, fmDoors …) wywołują wcześniej budynki.js, dolny.js i wnętrza z resort.html,
// dlatego są deklaracjami funkcji i nie korzystają ze stałych zdefiniowanych w tym pliku.
// Źródła: Reference/recepcja (12 zdjęć: atrium, lady, windy, galerie), Reference/budynek (fasady od ulicy, widoki z góry),
// Reference/poziom -1 (apteka i minimarket, salon ze schodami), g07 (białe dachy lobby – tylko podgląd).
// Od ulicy: po lewej Tabaiba, po prawej Maspalomas; w każdym budynku własna recepcja na łuku przy przejeździe.
// ZASTĘPCZE (Docs/pytania.md P19–P21): zasięg lobby na łuku, położenie lad, wind, schodów i baru, plan poziomu −1, salon gier w MP.
// u = odległość wzdłuż osi łuku od końca lobby przy przejeździe, o = odsunięcie od osi (+ = ogród w podkowie, − = ulica).

function LBK() { return { OG: 2.0, GAL: -2.1, LAND: -8.6, LD: 4.4, LIFT: [-4.4, -7.0], ST: { o0: 1.3, o1: 4.7, u0: 4.6, u1: 11.4, oc: 3.0 }, CW: 2.2, UE: 12 }; }
// lobby: od 52° (strona przejazdu) do 20° za szczytem łuku (białe dachy na g07)
function lobbySpan(I) { const cl = I.cl, rc = (cl.cum[49] - cl.cum[1]) / Math.PI, g = cl.apexS + (I.isMP ? -.91 : .91) * rc, f = cl.apexS + (I.isMP ? .35 : -.35) * rc;
  return { sG: g, sF: f, k: Math.sign(f - g), s0: Math.min(g, f), s1: Math.max(g, f), U: Math.abs(f - g) }; }
function inLobbyS(I, s, m = 0) { const L = lobbySpan(I); return s > L.s0 - m && s < L.s1 + m; }
function ringSO(cl, sa, sb, oa, ob) { const a = Math.min(sa, sb), b = Math.max(sa, sb), ss = [a, ...cl.cum.filter(s => s > a + .05 && s < b - .05), b];
  return ccw([...ss.map(s => at(cl, s, oa)), ...ss.slice().reverse().map(s => at(cl, s, ob))].map(p => [p[0], p[1]])); }
function secRing(I, oa, ob, ua = 0, ub) { const L = lobbySpan(I); if (ub === undefined) ub = L.U; return ringSO(I.cl, L.sG + L.k * ua, L.sG + L.k * ub, oa, ob); }
function shaftRings(I) { const K = LBK(), U = lobbySpan(I).U; return K.LIFT.map(oc => secRing(I, oc - 1.12, oc + 1.12, U - 2.42, U - .18)); }
// wycina z rzutu (stropu, korytarza) pustkę atrium: 'floor' – zostaje podest przy windach bez szybów, 'roof' – całe atrium, 'all' – całe lobby
function cutLobby(I, ring, mode = 'floor') { const K = LBK(), U = lobbySpan(I).U, c = r => [r.concat([r[0]])]; let voids;
  if (mode === 'all') voids = [c(secRing(I, -40, 12))];
  else if (mode === 'roof') voids = [c(secRing(I, -40, K.GAL))];
  else voids = polygonClipping.union(polygonClipping.difference(c(secRing(I, -40, K.GAL)), c(secRing(I, K.LAND, K.GAL, U - K.LD, U))), ...shaftRings(I).map(c));
  return polygonClipping.difference(c(ring), ...voids).map(poly => poly.map(openRing)); }
// krawędź stropu od strony atrium (bez balustrady balkonu – tam stoją donice)
function lobbyEdge(I, a, b) { const x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, s = projectCL(I.cl, x, y), p = at(I.cl, s);
  return inLobbyS(I, s, .05) && (x - p[0]) * p[2] + (y - p[1]) * p[3] < 0; }
function segWall(a, b, z0, z1) { const S = new Strip(), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = new THREE.Vector3((b[1] - a[1]) / L, 0, (b[0] - a[0]) / L);
  S.quad([V(a, z0), V(b, z0), V(b, z1), V(a, z1)], [n, n, n, n], [[0, z0], [L, z0], [L, z1], [0, z1]]); return S.build(); }
// prostopadłościan wzdłuż odcinka a→b, odsunięty w lewo (do wnętrza wielokąta) o i0…i1
function segBox(a, b, i0, i1, z0, z1) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, im = (i0 + i1) / 2;
  const g = uvBox(L, z1 - z0, Math.abs(i1 - i0), 0, 0, 0); g.rotateY(Math.atan2(dy, dx)); g.translate((a[0] + b[0]) / 2 + nx * im, (z0 + z1) / 2, -((a[1] + b[1]) / 2 + ny * im)); return g; }
// otwory w poziomie 0 i w terenie −LOWH: schody na poziom −1 i szyby wind
function lobbyWells() { const K = LBK(), W = []; for (const I of INT) W.push(secRing(I, K.ST.o0, K.ST.o1, K.ST.u0, K.ST.u1), ...shaftRings(I)); return W; }
// miejsce, w którym oś wewnętrznego skrzydła przecina tylną ścianę Food Marketu (y = HY)
function fmS(I) { const cl = I.cl;
  if (I.isMP) { for (let s = 0; s < cl.len / 2; s += .01) if (at(cl, s)[1] >= HY) return s; }
  else for (let s = cl.len; s > cl.len / 2; s -= .01) if (at(cl, s)[1] >= HY) return s;
  throw new Error('fmS: oś skrzydła nie przecina tylnej ściany Food Marketu'); }
function fmDoors() { const K = LBK(); return INT.map(I => { const s = fmS(I), a = at(I.cl, s, -K.CW)[0], b = at(I.cl, s, K.CW)[0]; return [Math.min(a, b), Math.max(a, b)]; }); }

// widoki do porównania ze zdjęciami: nazwa -> [x, y, wysokość oczu, azymut od północy, pochylenie, kąt widzenia]
// (wysokość nad poziomem 0, a dla nazw 'sala_' nad podłogą poziomu −1) – trafiają do scene.json i do Scripts/zrzuty.py
function recViews() { const K = LBK(), V = {}, az = (dx, dy) => +(Math.atan2(dx, dy) * 180 / Math.PI).toFixed(1);
  for (const I of INT) { const L = lobbySpan(I), B = I.isMP ? 'MP' : 'TP', og = -(I.cl.halfW + K.OG), q = (u, o) => at(I.cl, L.sG + L.k * u, o), t = u => { const p = q(u, 0); return [L.k * p[3], -L.k * p[2]]; };
    const v = (name, u, o, h, dx, dy, pitch, fov) => { const p = q(u, o); V[name] = [+p[0].toFixed(2), +p[1].toFixed(2), h, az(dx, dy), pitch, fov]; };
    { const d = t(5); v(`rec_${B}_atrium`, 4, -7.5, 1.7, d[0], d[1], 12, 85); }            // jak 115157: wzdłuż atrium na windy
    { const p = q(28.2, 0); v(`rec_${B}_lady`, 28.2, -1.2, 1.6, -p[2], -p[3], 8, 75); }       // jak recepcja_3: na wprost lad
    { const p = q(14, 0); v(`rec_${B}_galerie`, 14, -10.5, 1.7, p[2], p[3], 22, 85); }        // jak 115129: na galerie z donicami
    { const p = q(K.UE, 0); v(`rec_${B}_fasada`, K.UE, og - 26, 1.6, p[2], p[3], 14, 80); }   // jak budynek 115338 / 115651
    { const d = t(4); v(`sala_${B}_salon`, 2.2, -5.5, 1.7, d[0], d[1], 2, 85); }              // jak poziom -1 115640
    { const sF = fmS(I), s = L.sG - L.k * 2.5, p = at(I.cl, s, 0); if (Math.abs(sF - L.sG) > 10) V[`sala_${B}_korytarz`] = [+p[0].toFixed(2), +p[1].toFixed(2), 1.7, az(-L.k * p[3], L.k * p[2]), 0, 80]; } }
  V.sala_fm_glab = [0, -76, 1.7, 0, -3, 85]; V.sala_fm_tyl = [-22, -41, 1.7, 145, -4, 85];   // powiększony Food Market (do HY)
  V.rec_z_gory = [0, -25, 115, 0, -72, 70]; V.rec_lot_SW = [-75, -175, 70, 28, -26, 70];       // jak budynek 115726 i 115354
  return V; }

// --- materiały ---
M.granite = pbr('granite_tile_04', 3.0, { color: 0xe8e5e0, side: THREE.DoubleSide });
M.marbleW = pbr('marble_01', 1.0, { color: 0xf3f2ef, roughness: .35 });
M.greyWall = std({ color: 0x8e877e, roughness: .9, side: THREE.DoubleSide });
M.velvet = std({ color: 0x435a4a, roughness: .95 });
M.cream = std({ color: 0xeee6d8, roughness: .9, side: THREE.DoubleSide });
M.coral = std({ color: 0xd07a5c, roughness: .9 });
M.copper = std({ color: 0xb97d4e, roughness: .35, metalness: .8 });
M.teal = std({ color: 0x2f9a8b, roughness: .85, side: THREE.DoubleSide, emissive: 0x3fb09e, emissiveIntensity: .3 });
M.rattanW = std({ color: 0xf2ede2, roughness: .9, side: THREE.DoubleSide, emissive: 0xfff2dc, emissiveIntensity: .35 });
M.strawLit = std({ color: 0xd9b57a, roughness: .9, side: THREE.DoubleSide, emissive: 0xffbe6a, emissiveIntensity: .4 });
M.rugGreen = std({ color: 0xa5ad92, roughness: 1 });
M.shoji = std({ color: 0xecdfc2, roughness: .9, side: THREE.DoubleSide, emissive: 0xfff0d8, emissiveIntensity: .12 });
M.tealPot = std({ color: 0x2b6b70, roughness: .45 });
M.felt = std({ color: 0x2c6b3c, roughness: .95 });
M.screen = std({ color: 0x223344, emissive: 0x6fb2ff, emissiveIntensity: 1.2 });
M.neon = std({ color: 0xff4fb8, emissive: 0xff3aa8, emissiveIntensity: 2.2 });
M.tileW = std({ color: 0xf1f0ec, roughness: .3 });
M.skyLit = std({ color: 0xffffff, side: THREE.DoubleSide, emissive: 0xfff6e8, emissiveIntensity: 1.0 });
{ const fit = (g, t, px, w, font) => { g.font = `${font} ${px}px Georgia, serif`; const k = Math.min(1, w * .94 / g.measureText(t).width); g.font = `${font} ${Math.floor(px * k)}px Georgia, serif`; };
  const name = t => std({ roughness: .4, alphaTest: .5, emissive: 0xffffff, emissiveIntensity: .45, side: THREE.DoubleSide, map: signTexture(2048, 256, 'rgba(0,0,0,0)', (g, w, h) => { g.fillStyle = '#f4f6f8'; fit(g, t, 160, w, '600'); g.fillText(t, w / 2, h * .55); }) });
  M.signLobbyMP = name('MASPALOMAS PRINCESS ★★★★'); M.signLobbyTP = name('TABAIBA PRINCESS ★★★★');
  const green = (w, t, px) => std({ roughness: .5, map: signTexture(w, 192, '#3d8b3d', (g, W, h) => { g.fillStyle = '#ffffff'; g.font = `700 ${px}px Arial, sans-serif`; g.fillText(t, W / 2, h * .56); }) });
  M.signFarma = green(512, 'FARMA', 120); M.signHB = green(1024, 'HEALTH & BEAUTY', 96);
  M.signCross = std({ roughness: .5, map: signTexture(256, 256, '#3d8b3d', (g, w) => { g.fillStyle = '#ffffff'; for (let k = 0; k < 4; k++) { g.save(); g.translate(w / 2, w / 2); g.rotate(k * Math.PI / 2); g.beginPath(); g.moveTo(-60, -112); g.lineTo(60, -112); g.lineTo(0, -10); g.closePath(); g.fill(); g.restore(); } }) });
  M.awningRW = std({ roughness: .6, map: signTexture(512, 128, '#ffffff', (g, w, h) => { g.fillStyle = '#b3202e'; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 32, h); }) });
  M.signMini = std({ roughness: .5, alphaTest: .5, side: THREE.DoubleSide, map: signTexture(256, 256, 'rgba(0,0,0,0)', (g, w) => { g.fillStyle = '#9e1b26'; g.beginPath(); g.arc(w / 2, w / 2, 120, 0, 6.3); g.fill(); g.fillStyle = '#ffffff'; g.font = '700 44px Arial, sans-serif'; g.fillText('MINI', w / 2, w * .42); g.fillText('MARKET', w / 2, w * .6); }) });
  M.signGames = std({ roughness: .5, map: signTexture(1024, 192, '#14101e', (g, w, h) => { g.fillStyle = '#ff5cc0'; g.font = '700 112px Arial, sans-serif'; g.fillText('GAME ZONE', w / 2, h * .56); }) });
  const paint = (bg, cols) => std({ roughness: .8, map: signTexture(384, 512, bg, (g, w, h) => { for (let k = 0; k < 70; k++) { g.strokeStyle = pick(cols); g.lineWidth = R(6, 26); g.beginPath(); g.moveTo(R(0, w), R(0, h)); g.quadraticCurveTo(R(0, w), R(0, h), R(0, w), R(0, h)); g.stroke(); } }) });
  M.paint1 = paint('#5a2f22', ['#c2873f', '#2f1a14', '#d9c4a0', '#8a3b2a']); M.paint2 = paint('#2a2c33', ['#b5654a', '#e0d2b8', '#6b4a3a', '#1a1a1e']);
  const [c, g] = cnv(256, 448); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(0, 448); g.lineTo(0, 128); g.arc(128, 128, 128, Math.PI, 0); g.lineTo(256, 448); g.closePath(); g.fill();
  M.archGlow = std({ map: cTex(c), alphaTest: .5, color: 0xfff3dd, emissive: 0xffe2b0, emissiveIntensity: 1.4 }); }

const MOVERS = [], LIFTS = [], REC = { arm: [], ctab: [], side: [], peacock: [], cream: [], screen: [], clu: [[], [], []], desk: [], stool: [], globe: [], pots: [], palms: [], plants: [], arcade: [], pool: [], hockey: [], rack: [] };
// ruchomy element (kabina, skrzydło drzwi): siatka wokół punktu obrotu, w Unrealu osobny aktor animowany sekwencją LS_Windy
const mover = (id, parts, pivot, keys, info = {}) => { const byMat = new Map();
  for (const { g, m } of parts) { if (!byMat.has(m)) byMat.set(m, []); byMat.get(m).push(g.index ? g.toNonIndexed() : g); }
  for (const [m, gs] of byMat) { const mesh = new THREE.Mesh(mergeGeometries(gs), m); mesh.position.set(pivot[0], pivot[2], -pivot[1]); mesh.userData.mover = id; mesh.castShadow = m !== M.glass; mesh.receiveShadow = true; scene.add(mesh); }
  MOVERS.push({ id, keys, ...info }); };

{ const K = LBK(), LV = [-HL + .02, .02, ...FLOOR_Y.slice(1).map(y => y + .012)], DW = 6.5, zf = -HL + .02, ZC = -.32;
  // rozkład jazdy: postój DW s na każdym przystanku, kursy w górę i w dół; druga winda w przeciwfazie
  const plan = order => { const st = []; let t = 0; for (let i = 0; i < order.length; i++) { const a = order[i], b = order[(i + 1) % order.length];
      st.push({ lv: a, t0: +t.toFixed(2), t1: +(t + DW).toFixed(2) }); t += DW + Math.max(2.6, Math.abs(LV[b] - LV[a]) / 1.25); } return { st, P: +t.toFixed(2) }; };
  const PLANS = [plan([1, 2, 3, 4, 5, 4, 3, 2, 1, 0]), plan([5, 4, 3, 2, 1, 0, 1, 2, 3, 4])];
  const cyl = (r0, r1, h, y, m, seg = 24, open = false, a = 0, l = Math.PI * 2) => { const g = new THREE.CylinderGeometry(r0, r1, h, seg, 1, open, a, l); g.translate(0, y, 0); return { g, m }; };

  for (const I of INT) { const { cl, isMP } = I, L = lobbySpan(I), U = L.U, hc = cl.hc, og = -(cl.halfW + K.OG), B = isMP ? 'MP' : 'TP', ue = K.UE;
    const S = u => L.sG + L.k * u, P = (u, o) => { const p = at(cl, S(u), o); return [p[0], p[1]]; }, N = u => { const p = at(cl, S(u)); return [p[2], p[3]]; };
    const T = u => { const n = N(u); return [L.k * n[1], -L.k * n[0]]; };                                  // kierunek rosnącego u
    const sr = (u0, u1) => [Math.min(S(u0), S(u1)), Math.max(S(u0), S(u1))];
    const ring = (u0, u1, o0, o1) => secRing(I, o0, o1, u0, u1);
    const flat = (m, u0, u1, o0, o1, z, holes = []) => lp(m, flatGeo(ring(u0, u1, o0, o1), z, holes));
    const wallO = (m, o, u0, u1, z0, z1, gaps = []) => { const [a, b] = sr(u0, u1); lp(m, wallCL(cl, o < 0 ? -1 : 1, Math.abs(o), z0, z1, gaps.map(g => { const [ga, gb] = sr(g.u0, g.u1); return { a: ga, b: gb, g0: g.z0, g1: g.z1 }; }), a, b)); };
    const wallU = (m, u, o0, o1, z0, z1) => lp(m, wallS(cl, S(u), o0, o1, z0, z1));
    const knots = (u0, u1) => { const out = [u0, u1]; for (const s of cl.cum) { const u = (s - L.sG) * L.k; if (u > u0 + .05 && u < u1 - .05) out.push(u); } return out.sort((p, q) => p - q); };
    const band = (m, u0, u1, o0, o1, z0, z1) => { const ks = knots(u0, u1), om = Math.min(o0, o1); for (let i = 0; i < ks.length - 1; i++) { const a = ks[i], b = ks[i + 1]; lp(m, boxSO(cl, S((a + b) / 2), o0, o1, dist2(P(a, om), P(b, om)) + .01, z0, z1)); } };
    const bx = (m, u, o0, o1, len, z0, z1) => lp(m, boxSO(cl, S(u), o0, o1, len, z0, z1));
    const col = (m, u, o, r, z0, z1, seg = 18) => { const p = P(u, o), g = new THREE.CylinderGeometry(r, r, z1 - z0, seg); g.translate(p[0], (z0 + z1) / 2, -p[1]); lp(m, g); };
    const face = (u, sg) => { const n = N(u); return rotTo(sg * n[0], sg * n[1]); };                       // sg = 1: twarzą do ogrodu, −1: do ulicy
    const put = (list, u, o, z, rot, s = 1, extra = {}) => { const p = P(u, o); list.push({ x: p[0], y: p[1], z, rot, s, ...extra }); };
    const plane = (m, u, o, z0, w, h, sg) => { const p = P(u, o), g = new THREE.PlaneGeometry(w, h); g.rotateY(face(u, sg)); g.translate(p[0], z0 + h / 2, -p[1]); lp(m, g); };
    const light = (u, o, z, cd, c = [1, .82, .6]) => { const p = P(u, o); PASL.push({ x: p[0], y: p[1], z, cd, color: c }); };
    const wells = [secRing(I, K.ST.o0, K.ST.o1, K.ST.u0, K.ST.u1), ...shaftRings(I)];

    // ================= PARTER: atrium recepcji =================
    flat(M.marbleW, 0, U, og, hc, .02, wells);
    // zakrzywiona szklana ściana od ulicy: słupki, poziome lamele, ciemne żaluzje u góry, wejście w kamiennym portalu (zdj. budynek 115338, 115651)
    wallO(M.glass, og, 0, U, 0, 15.4, [{ u0: ue - 1.3, u1: ue + 1.3, z0: -1, z1: 2.85 }]);
    for (let u = .05; u < U; u += 1.45) bx(M.truss, u, og - .2, og + .08, .1, Math.abs(u - ue) < 1.35 ? 2.85 : 0, 15.4);
    for (const z of [2.85, 4.4, 5.95, 7.5, 9.05, 10.6, 12.15, 13.7]) band(M.truss, 0, U, og - .5, og, z - .035, z + .035);
    band(M.darkWood, 0, U, og + .06, og + .12, 13.75, 15.4); for (let z = 13.85; z < 15.4; z += .22) band(M.oak, 0, U, og + .12, og + .2, z, z + .05);
    for (const d of [-1.45, 1.45]) bx(M.coping, ue + d, og - 1.3, og + .3, .3, 0, 3.05);
    bx(M.coping, ue, og - 1.3, og + .3, 3.2, 2.85, 3.3);
    // daszek nad chodnikiem na słupkach, z listwą LED i napisem
    for (const z of [3.65, 3.95]) flat(M.plasterDS, -.2, U + .2, og - 3.8, og, z);
    wallO(M.white, og - 3.8, -.2, U + .2, 3.6, 4.2); flat(M.lamp, -.2, U + .2, og - 3.75, og - 3.62, 3.645); for (const u of [-.2, U + .2]) wallU(M.white, u, og - 3.8, og, 3.6, 4.2);
    for (let u = 1.5; u < U; u += 4.3) if (Math.abs(u - ue) > 2.2) col(M.white, u, og - 3.4, .13, 0, 3.65, 14);
    plane(isMP ? M.signLobbyMP : M.signLobbyTP, ue, og - 2.9, 3.95, 11.5, 1.44, -1);
    // dach atrium: płaski biały, gruby gzyms, skośny sufit z belek i trzciny (zdj. recepcja 115157, 115410)
    flat(M.plasterDS, -.3, U + .3, og - 1.2, .2, 17.15); flat(M.plasterDS, -.3, U + .3, og - 1.2, og, 15.4);
    wallO(M.white, og - 1.2, -.3, U + .3, 15.25, 17.35); for (const u of [-.3, U + .3]) wallU(M.plasterDS, u, og - 1.2, .2, 15.25, 17.35);
    wallO(M.plasterDS, -1.6, 0, U, 14.55, 17.0);
    const cz = o => 15.4 + (o - og) / (-1.6 - og) * 1.45;
    { const St = new THREE.Vector3(0, -1, 0), Sr = new Strip(), ks = knots(0, U), span = -1.6 - og;
      for (let i = 0; i < ks.length - 1; i++) { const a = ks[i], b = ks[i + 1]; Sr.quad([V(P(a, og), 15.4), V(P(b, og), 15.4), V(P(b, -1.6), 16.85), V(P(a, -1.6), 16.85)], [St, St, St, St], [[a, 0], [b, 0], [b, span], [a, span]]); }
      lp(M.reed, Sr.build()); }
    for (let u = .8; u < U; u += 1.7) { const a = P(u, og), b = P(u, -1.6), hx = b[0] - a[0], hy = b[1] - a[1], hl = Math.hypot(hx, hy), g = new THREE.BoxGeometry(Math.hypot(hl, 1.45), .32, .16);
      g.rotateZ(Math.atan2(1.45, hl)); g.rotateY(Math.atan2(hy, hx)); g.translate((a[0] + b[0]) / 2, (15.4 + 16.85) / 2 - .18, -(a[1] + b[1]) / 2); lp(M.beam, g); }
    for (let o = og + 1.2; o < -2.3; o += 1.25) band(M.beam, 0, U, o - .06, o + .06, cz(o) - .2, cz(o) - .06);
    // ściany końcowe: od strony wind szary granit, od przejazdu tynk; na parterze zamknięcie części pod pokojami
    wallU(M.granite, U, og, -CORR, 0, 17.1); wallU(M.plasterDS, 0, og, -CORR, 0, 17.1);
    for (const u of [0, U]) wallU(M.plasterDS, u, CORR, hc, 0, 3.4);
    for (const [z, m] of [[6.2, M.paint1], [9.4, M.paint2]]) { const n = T(U), p = P(U - .04, -11.0), g = new THREE.PlaneGeometry(2.0, 2.6); g.rotateY(rotTo(-n[0], -n[1])); g.translate(p[0], z + 1.3, -p[1]); lp(m, g); bx(M.darkWood, U - .02, -12.08, -9.92, .05, z - .05, z + 2.65); }
    // betonowe słupy z kołnierzami przy galeriach (zdj. 115129, 115443)
    for (const u of [3, 9.5, 16, 22.5, 29]) { col(M.stone, u, -2.75, .38, 0, ROOF);
      for (let f = 1; f < 5; f++) { const yf = FLOOR_Y[f]; bx(M.stone, u, -3.2, -2.3, .9, yf - .8, yf - .4); bx(M.stone, u, -2.75, -2.05, .5, yf - .6, yf - .25); } }
    // galerie pięter: donice z białego marmuru z roślinami, biały pas pod stropem; podest przy windach
    for (let f = 1; f < 5; f++) { const yf = FLOOR_Y[f], y = FLOORS[f - 1], top = yf + 1.0, pots = (u0, u1, o) => { for (let u = u0 + .3; u < u1 - .2; u += .55) if (rnd() < .85) put(rnd() < .5 ? SH.clump : SH.bush, u + R(-.1, .1), o, top - .05, R(0, 6.3), R(.34, .5)); };
      band(M.marbleW, 0, U - K.LD, K.GAL, K.GAL + .45, yf, top); pots(0, U - K.LD, K.GAL + .22);
      band(M.marbleW, U - K.LD, U, K.LAND, K.LAND + .45, yf, top); pots(U - K.LD, U, K.LAND + .22);
      bx(M.marbleW, U - K.LD + .225, K.LAND, K.GAL, .45, yf, top);
      band(M.white, 0, U - K.LD, K.GAL - .07, K.GAL, y - .4, y + .02); band(M.white, U - K.LD, U, K.LAND - .07, K.LAND, y - .4, y + .02); }
    // antresola nad recepcją wzdłuż szyby
    for (const z of [4.3, 4.6]) flat(M.plasterDS, .3, U - .3, og + .25, og + 3.6, z);
    wallO(M.white, og + 3.6, .3, U - .3, 3.95, 4.6); wallO(M.glass, og + 3.55, .3, U - .3, 4.6, 5.6); for (const u of [.3, U - .3]) wallU(M.plasterDS, u, og + .25, og + 3.6, 3.95, 4.6);
    for (const u of [3, 7.5, 16.5, 20.5, 35.5]) if (u < U - .5) col(M.stone, u, og + 3.4, .2, 0, 4.3);
    // recepcja: ściana z dębowych listew, trzy łukowe nisze z kwiatowym wzorem, lady, drewniana podłoga (zdj. recepcja_1, recepcja_3)
    { const r0 = 23.2, r1 = 33.2, ow = og + 3.62; wallO(M.darkWood, ow, r0, r1, 0, 3.95); for (let u = r0 + .05; u < r1; u += .12) bx(M.oakClad, u, ow + .02, ow + .08, .06, 0, 3.95);
      for (const u of [r0 - .15, r1 + .15]) wallU(M.plasterDS, u, og, ow, 0, 4.3);
      for (const ua of [24.7, 28.2, 31.7]) { plane(M.archGlow, ua, ow + .1, .98, 1.66, 2.9, 1); plane(M.floral, ua, ow + .12, 1.05, 1.5, 2.62, 1); put(REC.desk, ua, ow + 1.35, .03, face(ua, 1)); light(ua, ow + 2.6, 3.2, 26); }
      flat(M.hallWood, r0 - .5, r1 + .5, ow + .1, ow + 3.6, .03); }
    // środek: okrągła kanapa z palmami na zielonym dywanie, fotele, miedziane stoliki (zdj. 115031, 115419)
    { const uc = 18, oc = -5.8, c = P(uc, oc), at3 = (g, y) => { g.translate(c[0], y, -c[1]); return g; };
      lp(M.rugGreen, at3(new THREE.CircleGeometry(5.3, 48).rotateX(-Math.PI / 2), .028));
      lp(M.oak, at3(new THREE.CylinderGeometry(2.95, 2.95, .3, 48), .18)); lp(M.lamp, at3(new THREE.CylinderGeometry(2.97, 2.97, .04, 48), .05));
      lp(M.velvet, at3(new THREE.CylinderGeometry(2.9, 2.9, .14, 48), .4)); lp(M.cream, at3(new THREE.CylinderGeometry(2.26, 2.26, .62, 48, 1, true), .78));
      for (let k = 0; k < 28; k++) { const a = k / 28 * Math.PI * 2, g = new THREE.BoxGeometry(.07, .6, .05); g.rotateY(a); g.translate(Math.sin(a) * 2.29, 0, Math.cos(a) * 2.29); lp(M.cream, at3(g, .78)); }
      lp(M.oak, at3(new THREE.CylinderGeometry(2.33, 2.33, .08, 48), 1.12)); lp(M.soil, at3(new THREE.CylinderGeometry(2.22, 2.22, .05, 40), 1.08));
      for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2 + .2, g = new THREE.BoxGeometry(.45, .4, .14, 1, 1, 1); g.rotateY(a); g.translate(Math.sin(a) * 2.48, 0, Math.cos(a) * 2.48); lp(k % 3 ? M.coral : M.cream, at3(g, .66)); }
      for (const [dx, dy, s] of [[-.7, .4, 1.5], [.8, .3, 1.35], [0, -.8, 1.6], [.2, .9, 1.2]]) REC.palms.push({ x: c[0] + dx, y: c[1] + dy, z: 1.1, s, rot: R(0, 6.3) });
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; SH.clump.push({ x: c[0] + Math.sin(a) * 1.6, y: c[1] + Math.cos(a) * 1.6, z: 1.15, s: R(.45, .6) }); }
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + .5, x = c[0] + Math.sin(a) * 4.0, y = c[1] + Math.cos(a) * 4.0; REC.cream.push({ x, y, z: .03, rot: rotTo(c[0] - x, c[1] - y), s: 1 });
        const a2 = a + .32; REC.side.push({ x: c[0] + Math.sin(a2) * 4.0, y: c[1] + Math.cos(a2) * 4.0, z: .03, rot: 0, s: 1 }); }
      light(uc, oc, 4.5, 40); }
    // lampy z rattanu: słupki kul w kolorach słomy, bieli i morskiej zieleni (zdj. 115433, 115711)
    for (const [u, o, z, i] of [[15, -7.4, 6.6, 0], [18, -3.6, 7.6, 1], [21, -7.8, 6.2, 2], [9, -6.6, 7.0, 1], [26, -6.2, 7.2, 0], [5, -7.5, 7.8, 2], [31, -6.8, 8.0, 1], [12, -4.4, 8.2, 2], [24, -3.6, 8.6, 0]]) put(REC.clu[i], u, o, z, R(0, 6.3));
    // strefy wypoczynku: fotele z dębową ramą, „pawie” fotele z wikliny przy szybie, parawany z drewna i papieru
    for (const [u, o] of [[6.5, -6.0], [28.5, -4.2]]) { put(REC.ctab, u, o, .03, 0); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + .3, n = N(u), t = T(u), dx = Math.sin(a) * 1.3, dy = Math.cos(a) * 1.3, x = P(u, o)[0] + t[0] * dx + n[0] * dy, y = P(u, o)[1] + t[1] * dx + n[1] * dy; REC.arm.push({ x, y, z: .03, rot: rotTo(P(u, o)[0] - x, P(u, o)[1] - y), s: 1 }); } }
    for (const u of [4.2, 7.2, 15.6, 19.6]) { put(REC.peacock, u - .55, og + 1.4, .03, face(u, 1)); put(REC.peacock, u + .55, og + 1.4, .03, face(u, 1)); put(REC.ctab, u, og + 2.4, .03, 0, .7); }
    for (const [u, o, a] of [[9.5, -4.4, .4], [26.5, -2.9, -.3], [34.2, -10.2, .1]]) put(REC.screen, u, o, .03, face(u, 1) + a);
    for (const [u, o] of [[ue - 2.6, og + .8], [ue + 2.6, og + .8], [22.4, og + 4.2], [33.8, og + 4.2], [U - 3.1, -2.6], [2.2, -2.6], [14.3, -2.6]]) { put(REC.pots, u, o, .03, 0); put(REC.plants, u, o, .58, R(0, 6.3), R(.85, 1.05)); }
    // bar na parterze pod pokojami (ZASTĘPCZE położenie): lada z dębowym blatem, podświetlony regał z butelkami, hokery
    { const b0 = 14, b1 = 22; band(M.cream, b0, b1, 5.6, 6.4, 0, 1.05); band(M.oakLight, b0 - .1, b1 + .1, 5.5, 6.5, 1.05, 1.1); band(M.lamp, b0, b1, 5.55, 5.6, .02, .07);
      band(M.darkWood, b0, b1, 8.7, 9.3, 0, 1.0); wallO(M.panelLit, 9.32, b0, b1, 1.1, 2.9); for (const z of [1.5, 2.0, 2.5]) band(M.oakLight, b0, b1, 8.95, 9.3, z, z + .04);
      for (const z of [1.54, 2.04, 2.54]) for (let u = b0 + .15; u < b1 - .1; u += .17) if (rnd() < .8) { const p = P(u, 9.12), h = R(.24, .34), g = new THREE.CylinderGeometry(.035, .04, h, 8); g.translate(p[0], z + h / 2, -p[1]); lp(pick([M.goodsA, M.goodsB, M.goodsC, M.glass, M.black]), g); }
      for (let u = b0 + .5; u < b1 - .3; u += .9) put(REC.stool, u, 4.95, .03, face(u, 1)); for (let u = b0 + .8; u < b1; u += 1.6) put(REC.globe, u, 6.0, 2.42, 0);
      light((b0 + b1) / 2, 6.5, 2.9, 30); }
    for (const [u, o] of [[6, -8.5], [12, -8.5], [U - 3.5, -5.5]]) light(u, o, 3.4, 32);
    // zejście na poziom −1: schody z marmuru, balustrada wokół otworu (zdj. poziom -1 115640)
    { const top = P(K.ST.u1 - .05, K.ST.oc), bot = P(K.ST.u0 + .3, K.ST.oc), l = dist2(top, bot), d = [(bot[0] - top[0]) / l, (bot[1] - top[1]) / l];
      stairs('recepcja ' + B, top, d, 2.6, HL, M.marbleW, 0);
      const ks = knots(K.ST.u0, K.ST.u1); for (const o of [K.ST.o0, K.ST.o1]) for (let i = 0; i < ks.length - 1; i++) railing(P(ks[i], o), P(ks[i + 1], o));
      railing(P(K.ST.u0, K.ST.o0), P(K.ST.u0, K.ST.o1));
      band(M.rock, K.ST.u0 + .3, K.ST.u1, K.ST.o1 + .15, K.ST.o1 + 1.05, zf, -2.3); for (let u = K.ST.u0 + .6; u < K.ST.u1; u += .5) put(rnd() < .5 ? SH.clump : SH.bush, u, K.ST.o1 + .6, -2.35, R(0, 6.3), R(.4, .6)); }

    // ================= WINDY: dwa szyby z czarnego szkła przy granitowej ścianie, przeszklone kabiny (zdj. 115115, 115157) =================
    K.LIFT.forEach((oc, li) => { const uc = U - 1.3, p = at(cl, S(uc), oc), fwd = [-L.k * p[3], L.k * p[2]], lat = [-fwd[1], fwd[0]], rot = rotTo(fwd[0], fwd[1]), H = 1.1, zb = -HL, zt = 15.8;
      const W = (g, m) => { g.rotateY(rot); g.translate(p[0], 0, -p[1]); lp(m, g); }, pl = (w, h, x, y, z, ry = 0) => { const g = new THREE.PlaneGeometry(w, h); g.rotateY(ry); g.translate(x, y, z); return g; };
      W(pl(2 * H, zt - zb, 0, (zb + zt) / 2, -H), M.darkGlass); for (const sx of [-1, 1]) W(pl(2 * H, zt - zb, sx * H, (zb + zt) / 2, 0, Math.PI / 2), M.darkGlass);
      for (const sx of [-1, 1]) W(pl(.48, zt - zb, sx * .86, (zb + zt) / 2, H), M.glass);
      const cuts = [zb, ...LV.flatMap(z => [z, z + 2.3]), zt]; for (let i = 0; i < cuts.length; i += 2) if (cuts[i + 1] - cuts[i] > .02) W(pl(1.24, cuts[i + 1] - cuts[i], 0, (cuts[i] + cuts[i + 1]) / 2, H), M.glass);
      for (const z of LV) { W(box(2.3, .1, .1, 0, z + 2.35, H + .02), M.black); W(box(1.3, .04, .25, 0, z - .01, H + .1), M.steelHood); }
      for (const [x, z] of [[-H, -H], [H, -H], [-H, H], [H, H]]) W(box(.09, zt - zb, .09, x, (zb + zt) / 2, z), M.black);
      W(box(2.4, .3, 2.4, 0, zt + .15, 0), M.steelHood);
      // kabina i drzwi przystanków jeżdżą według rozkładu PLANS[li]
      const { st, P: per } = PLANS[li], z0 = LV[st[0].lv], id = `${B}_${'AB'[li]}`, info = { period: per, fwd, base: [p[0], p[1]] };
      const cab = [cyl(.84, .84, .06, -.03, M.steelHood, 32), cyl(.9, .7, .5, -.31, M.steelHood, 32), cyl(.85, .85, 1.95, 1.275, M.glass, 32, true, .7, Math.PI * 2 - 1.4),
        cyl(.86, .86, .3, .15, M.steelHood, 32, true, .7, Math.PI * 2 - 1.4), cyl(.88, .88, .45, 2.475, M.steelHood, 32), cyl(.5, .5, .02, 2.24, M.lamp, 24), cyl(.6, .9, .4, 2.9, M.steelHood, 32)];
      const BX = .588, BZ = .349, cabButtons = LV.map((_, i) => { const zb = .95 + i * .1, g = new THREE.SphereGeometry(.028, 12, 8); g.translate(BX, zb, BZ); cab.push({ g, m: M.lamp });
        return [+(lat[0] * BX + fwd[0] * BZ).toFixed(4), +(lat[1] * BX + fwd[1] * BZ).toFixed(4), zb]; });
      cab.push({ g: uvBox(.1, 1.6, .1, .64, .8, .38), m: M.steelHood });          // słupek z przyciskami pięter przy wejściu do kabiny
      for (const c of cab) c.g.rotateY(rot);
      // przyciski przywołania obok drzwi na każdym przystanku
      const callButtons = LV.map(z => { W(box(.14, .22, .03, .86, z + 1.1, H + .03), M.steelHood); const g = new THREE.SphereGeometry(.03, 12, 8); g.translate(.86, z + 1.1, H + .06); W(g, M.lamp);
        return [+(p[0] + lat[0] * .86 + fwd[0] * (H + .07)).toFixed(4), +(p[1] + lat[1] * .86 + fwd[1] * (H + .07)).toFixed(4), +(z + 1.1).toFixed(4)]; });
      const doors = [];
      LIFTS.push({ id, cab: id + '_kabina', levels: LV, names: ['-1', '0', '1', '2', '3', '4'], axis: [p[0], p[1]], fwd, cabButtons, callButtons, doors });
      mover(id + '_kabina', cab, [p[0], p[1], z0], [...st.flatMap(s => [[s.t0, 0, 0, LV[s.lv] - z0], [s.t1, 0, 0, LV[s.lv] - z0]]), [per, 0, 0, 0]], info);
      LV.forEach((z, lv) => { for (const sg of [-1, 1]) { const leaf = [{ g: uvBox(.6, 2.25, .02, 0, 1.125, 0), m: M.glass }, { g: uvBox(.6, .05, .04, 0, 2.225, 0), m: M.steelHood }, { g: uvBox(.6, .05, .04, 0, .025, 0), m: M.steelHood },
          { g: uvBox(.04, 2.25, .04, -.28, 1.125, 0), m: M.steelHood }, { g: uvBox(.04, 2.25, .04, .28, 1.125, 0), m: M.steelHood }]; for (const c of leaf) c.g.rotateY(rot);
        const dx = lat[0] * sg * .56, dy = lat[1] * sg * .56, keys = [[0, 0, 0, 0]];
        for (const s of st) if (s.lv === lv) keys.push([s.t0 + .4, 0, 0, 0], [s.t0 + 1.4, dx, dy, 0], [s.t1 - 1.6, dx, dy, 0], [s.t1 - .6, 0, 0, 0]);
        keys.push([per, 0, 0, 0]); doors.push({ id: `${id}_drzwi${lv}${sg < 0 ? 'L' : 'P'}`, lv, open: [dx, dy] }); mover(`${id}_drzwi${lv}${sg < 0 ? 'L' : 'P'}`, leaf, [p[0] + lat[0] * sg * .3 + fwd[0] * (H + .05), p[1] + lat[1] * sg * .3 + fwd[1] * (H + .05), z], keys.filter((k, i, a) => !i || k[0] > a[i - 1][0] + .01), info); } }); });

    // ================= POZIOM −1: salon pod lobby =================
    flat(M.marble, 0, U, -hc, hc, zf); flat(M.ceil, 0, U, -hc, hc, ZC, wells);
    wallU(M.wallIn, 0, -hc, -K.CW, zf, ZC); wallU(M.wallIn, 0, K.CW, hc, zf, ZC); wallU(M.granite, U, -hc, hc, zf, ZC); wallO(M.wallIn, -hc, 0, U, zf, ZC);
    // oszklenie do zielonego świetlika (zdj. 115746) – rośliny za szybą, jasny „świetlik” nad nimi
    { const og2 = hc - 2.2; wallO(M.glass, og2, 0, U, zf, ZC); for (let u = .1; u < U; u += 1.6) bx(M.white, u, og2 - .05, og2 + .05, .1, zf, ZC); band(M.white, 0, U, og2 - .06, og2 + .06, zf, zf + .1);
      wallO(M.rockDS, hc, 0, U, zf, ZC); flat(M.soil, 0, U, og2 + .05, hc, zf + .25); band(M.rock, 0, U, og2 + .05, og2 + .3, zf, zf + .4); flat(M.skyLit, 0, U, og2 + .05, hc, ZC - .03);
      for (let u = .9; u < U - .5; u += 1.3) put(REC.plants, u, og2 + R(.8, 1.6), zf + .25, R(0, 6.3), R(.9, 1.3), { kind: Math.floor(rnd() * 3) }); }
    for (const u of [8, 15.5, 23, 30.5]) for (const o of [-1.2, 6.8]) bx(M.marbleW, u, o - .32, o + .32, .64, zf, ZC);
    for (const [u, o] of [[14, -5.5], [21, -5.5], [27.5, -5.5], [19, 3.2], [26, 3.2]]) { put(REC.ctab, u, o, zf, 0); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + .4, n = N(u), t = T(u), c = P(u, o), x = c[0] + t[0] * Math.sin(a) * 1.3 + n[0] * Math.cos(a) * 1.3, y = c[1] + t[1] * Math.sin(a) * 1.3 + n[1] * Math.cos(a) * 1.3; REC.arm.push({ x, y, z: zf, rot: rotTo(c[0] - x, c[1] - y), s: 1 }); }
      const p = P(u, o); FM.rattan.push({ x: p[0], y: p[1], z: -1.35, rot: R(0, 6.3), s: 1 }); light(u, o, -1.1, 22); }
    for (const u of [12.5, 17, 24, 29.5]) put(REC.peacock, u, 6.3, zf, face(u, -1));
    for (const [u, o] of [[3.5, -7.8], [10.5, -8.6], [33, 3.5], [5, 6.2]]) { put(REC.pots, u, o, zf, 0); put(REC.plants, u, o, zf + .55, R(0, 6.3), R(.85, 1.05)); }
    for (let u = 2; u < U - 1; u += 2.6) for (const o of [-6.5, -2.5, 1.0, 5.2]) if (!(o > 0 && u > K.ST.u0 - .5 && u < K.ST.u1 + .5)) put(FM.down, u, o, ZC - .01, 0);
    light(2.5, 0, -1.0, 20);

    // ================= POZIOM −1: korytarz pod wewnętrznym skrzydłem do Food Marketu =================
    { const sF = fmS(I), Lc = Math.abs(L.sG - sF), sv = v => L.sG - L.k * v, CW = K.CW, Pv = (v, o) => { const q = at(cl, sv(v), o); return [q[0], q[1]]; };
      const vr = (v0, v1) => [Math.min(sv(v0), sv(v1)), Math.max(sv(v0), sv(v1))], vring = (v0, v1, o0, o1) => ringSO(cl, sv(v0), sv(v1), o0, o1);
      const vwall = (m, o, v0, v1, z0, z1, gaps = []) => { const [a, b] = vr(v0, v1); lp(m, wallCL(cl, o < 0 ? -1 : 1, Math.abs(o), z0, z1, gaps.map(([g0, g1, h0, h1]) => { const [ga, gb] = vr(g0, g1); return { a: ga, b: gb, g0: h0, g1: h1 }; }), a, b)); };
      const vbx = (m, v, o0, o1, len, z0, z1) => lp(m, boxSO(cl, sv(v), o0, o1, len, z0, z1)), vface = (v, sg) => { const q = at(cl, sv(v)); return rotTo(sg * q[2], sg * q[3]); };
      const vplane = (m, v, o, z0, w, h, sg) => { const q = Pv(v, o), g = new THREE.PlaneGeometry(w, h); g.rotateY(vface(v, sg)); g.translate(q[0], z0 + h / 2, -q[1]); lp(m, g); };
      const vlight = (v, o, z, cd, c = [1, .84, .64]) => { const q = Pv(v, o); PASL.push({ x: q[0], y: q[1], z, cd, color: c }); };
      lp(M.marble, flatGeo(vring(0, Lc, -CW, CW), zf)); lp(M.ceil, flatGeo(vring(0, Lc, -CW, CW), ZC));
      const shops = isMP ? [{ v0: 2.0, v1: 16.0, kind: 'gry' }] : [{ v0: 2.0, v1: 10.0, kind: 'apteka' }, { v0: 11.0, v1: 17.0, kind: 'sklep' }];
      vwall(M.greyWall, CW, 0, Lc, zf, ZC); vwall(M.greyWall, -CW, 0, Lc, zf, ZC, shops.map(s => [s.v0, s.v1, zf - 1, ZC + 1]));
      for (const o of [-CW + .02, CW - .02]) for (let v = 0; v < Lc; v += 2) vbx(M.marbleW, v + 1, o - .02, o + .02, 2.02, zf, zf + .1);
      for (let v = 3.5, i = 0; v < Lc - 2; v += 7, i++) { vplane(i % 2 ? M.paint1 : M.paint2, v, CW - .04, zf + 1.1, 1.1, 1.45, -1); vbx(M.darkWood, v, CW - .03, CW - .01, 1.2, zf + 1.05, zf + 2.6); }
      for (let v = 1.2; v < Lc; v += 2.5) { const q = Pv(v, 0); FM.down.push({ x: q[0], y: q[1], z: ZC - .01, rot: 0, s: 1 }); }
      for (let v = 4; v < Lc; v += 8) vlight(v, 0, -1.0, 16);
      for (const s of shops) { const { v0, v1, kind } = s, vm = (v0 + v1) / 2, games = kind === 'gry', BK = -7.6;
        lp(games ? M.graphite : M.tileW, flatGeo(vring(v0, v1, BK, -CW), zf + .004)); lp(M.ceil, flatGeo(vring(v0, v1, BK, -CW), ZC - .02));
        vwall(games ? M.graphite : M.plasterDS, BK, v0, v1, zf, ZC); for (const v of [v0, v1]) lp(M.plasterDS, wallS(cl, sv(v), BK, -CW, zf, ZC));
        // witryna: białe ramy, szyba z otwartym wejściem, pas szyldów nad szybą (zdj. poziom -1 115553)
        for (const v of [v0 + .12, v1 - .12, ...(kind === 'apteka' ? [v0 + 4] : [])]) vbx(M.white, v, -CW - .2, -CW + .02, .24, zf, ZC);
        vwall(M.glass, -CW - .08, v0 + .24, v1 - .24, zf + .08, -1.05, [[vm - .8, vm + .8, zf - 1, -1.0]]); for (const v of [vm - .82, vm + .82]) vbx(M.white, v, -CW - .16, -CW, .06, zf, -1.05);
        for (const [o0, o1, z0, z1] of [[-CW - .16, -CW, -1.1, -.95], [-CW - .16, -CW, zf, zf + .08]]) { const ks = [v0 + .2, vm - .8, vm + .8, v1 - .2]; for (let i = 0; i < 3; i++) if (z0 > -1.2 || i !== 1) vbx(M.white, (ks[i] + ks[i + 1]) / 2, o0, o1, ks[i + 1] - ks[i], z0, z1); }
        vwall(M.white, -CW - .02, v0, v1, -.95, ZC);
        if (kind === 'apteka') { vplane(M.signCross, v0 + 1.1, -CW + .01, -.92, .56, .56, 1); vplane(M.signHB, v0 + 6.2, -CW + .01, -.9, 3.0, .54, 1); vplane(M.signFarma, v0 + 5.2, -CW - .06, zf + 1.2, 1.2, .45, 1); vplane(M.signCross, v0 + 1.1, -CW - .06, zf + 1.25, .9, .9, 1); }
        if (kind === 'sklep') { vplane(M.awningRW, vm, -CW + .01, -.92, v1 - v0 - .4, .5, 1); for (const v of [v0 + 1.2, v1 - 1.2]) vplane(M.signMini, v, -CW - .06, zf + .7, .6, .6, 1); }
        if (games) { vplane(M.signGames, vm, -CW + .01, -.92, 3.4, .56, 1); for (const o of [BK + .05, -CW - .3]) vbx(M.neon, vm, o, o + .04, v1 - v0 - .6, -.72, -.68); }
        if (!games) { // regały z towarem pod ścianami i wyspa na środku
          const shelf = (va, vb, oa, ob) => { for (const z of [zf + .35, zf + .85, zf + 1.35, zf + 1.85]) { vbx(M.white, (va + vb) / 2, oa, ob, vb - va, z, z + .03); for (let v = va + .12; v < vb - .1; v += .22) if (rnd() < .78) { const h = R(.12, .34); vbx(pick([M.goodsA, M.goodsB, M.goodsC, M.white, M.food2, M.coral]), v, (oa + ob) / 2 - .1, (oa + ob) / 2 + .1, .16, z + .03, z + .03 + h); } }
            vbx(M.white, (va + vb) / 2, ob - .03, ob, vb - va, zf, zf + 2.2); };
          shelf(v0 + .4, v1 - .4, BK + .05, BK + .45); shelf(v0 + 1.6, vm - .9, -5.4, -4.9); shelf(vm + .9, v1 - 1.6, -5.4, -4.9);
          vbx(M.white, v0 + 1.1, -3.6, -2.9, 1.4, zf, zf + 1.0); vbx(M.oakLight, v0 + 1.1, -3.65, -2.85, 1.5, zf + 1.0, zf + 1.04);
          if (kind === 'sklep') { for (const v of [v0 + 1.4, v1 - 1.4]) put(REC.rack, 0, 0, zf, 0, 1, { x: Pv(v, -3.4)[0], y: Pv(v, -3.4)[1] }); vbx(M.steelHood, v1 - .8, BK + .05, BK + .8, 1.2, zf, zf + 2.0); vbx(M.lamp, v1 - .8, BK + .8, BK + .82, 1.1, zf + .2, zf + 1.9); } }
        else { for (let v = v0 + .9; v < v1 - .6; v += 1.05) { const q = Pv(v, BK + .5); REC.arcade.push({ x: q[0], y: q[1], z: zf, rot: vface(v, 1), s: 1 }); }
          const q = Pv(vm - 2.6, -4.6), h = Pv(vm + 2.6, -4.6); REC.pool.push({ x: q[0], y: q[1], z: zf, rot: vface(vm, 1) + Math.PI / 2, s: 1 }); REC.hockey.push({ x: h[0], y: h[1], z: zf, rot: vface(vm, 1) + Math.PI / 2, s: 1 }); }
        for (const v of [v0 + 2, v1 - 2]) vlight(v, -4.8, -.9, games ? 14 : 20, games ? [.85, .55, 1] : [1, .95, .88]); }
      WALKWAYS.push(vring(0, Lc, -CW, CW));
      // trasa testu Scripts/test_pasazu.py: z ulicy przez portal, schodami na poziom −1, korytarzem do Food Marketu
      const route = [P(ue, og - 6), P(ue, og + 1.6), P(12.6, -5), P(K.ST.u1 + 1.3, K.ST.oc), P(K.ST.u0 - .4, K.ST.oc), P(1.5, 0)];
      for (let v = 3; v < Lc - .5; v += 5) route.push(Pv(v, 0)); route.push(Pv(Lc, 0)); { const e = Pv(Lc, 0); route.push([e[0], HY - 1.6]); }
      PAST.push({ name: 'Recepcja ' + B + ' – poziom −1 – Food Market', pts: route }); }

    // wolne od roślin: lobby, daszek i dojście od ulicy
    WALKWAYS.push(ring(-1, U + 1, og - 7, hc));
  } }

function placeLobby() { const cyl = (r0, r1, h, x, y, z, m, seg = 16, open = false, a = 0, l = Math.PI * 2) => { const g = new THREE.CylinderGeometry(r0, r1, h, seg, 1, open, a, l); g.translate(x, y, z); return { g, m }; };
  const legs = (m, h, dx, dz, r = .018) => [[-dx, -dz], [dx, -dz], [-dx, dz], [dx, dz]].map(([x, z]) => cyl(r, r, h, x, h / 2, z, m, 6));
  // lada recepcji: kremowy front, dębowy blat i listwy, LED przy podłodze, lampka i monitor (lokalnie +Z = strona gościa)
  instanced(multi([{ g: box(1.9, .98, .7, 0, .51, 0), m: M.cream }, { g: box(2.0, .05, .84, 0, 1.025, 0), m: M.oakLight }, { g: box(.07, .98, .76, -.95, .51, 0), m: M.oakLight }, { g: box(.07, .98, .76, .95, .51, 0), m: M.oakLight },
    { g: box(1.8, .03, .02, 0, .03, .37), m: M.lamp }, cyl(.08, .11, .3, .62, 1.2, -.22, M.potWhite, 14), cyl(.13, .16, .2, .62, 1.45, -.22, M.lantern, 16, true), { g: box(.5, .32, .04, -.35, 1.25, -.2), m: M.black }]), REC.desk);
  // kremowy fotel w kształcie muszli
  instanced(multi([{ g: box(.66, .42, .6, 0, .21, .03), m: M.cream }, cyl(.37, .35, .62, 0, .7, 0, M.cream, 18, true, Math.PI * .5, Math.PI), { g: box(.6, .1, .52, 0, .46, .05), m: M.cream }]), REC.cream);
  instanced(multi([cyl(.23, .23, .02, 0, .55, 0, M.copper, 20), cyl(.21, .21, .015, 0, .12, 0, M.copper, 20), ...legs(M.copper, .55, .15, .15, .01)]), REC.side);
  // fotel z dębową ramą i beżową poduszką
  instanced(multi([{ g: box(.72, .14, .68, 0, .42, .02), m: M.beige }, { g: box(.72, .5, .14, 0, .72, -.3, -.2), m: M.beige }, { g: box(.06, .62, .76, -.41, .31, 0), m: M.oakLight }, { g: box(.06, .62, .76, .41, .31, 0), m: M.oakLight },
    { g: box(.86, .05, .05, 0, .3, -.35), m: M.oakLight }, { g: box(.86, .05, .05, 0, .3, .35), m: M.oakLight }]), REC.arm);
  instanced(multi([cyl(.46, .46, .05, 0, .42, 0, M.oakLight, 28), cyl(.07, .09, .4, 0, .2, 0, M.oakLight, 12), cyl(.3, .3, .03, 0, .015, 0, M.oakLight, 20)]), REC.ctab);
  // „pawi” fotel z wikliny z pomarańczową poduszką
  { const fan = new THREE.CircleGeometry(.78, 28, 0, Math.PI); fan.translate(0, .62, -.28); const base = new THREE.CylinderGeometry(.2, .32, .42, 18, 1, true); base.translate(0, .21, 0);
    instanced(multi([{ g: fan, m: M.wicker }, { g: base, m: M.wicker }, cyl(.36, .3, .08, 0, .46, 0, M.cane, 20), cyl(.31, .31, .07, 0, .53, .02, M.coral, 20)]), REC.peacock); }
  // parawan z trzech skrzydeł: dębowe ramy i jasne wypełnienie
  { const parts = []; for (const [x, a] of [[-.95, .45], [0, -.45], [.95, .45]]) { const p = [{ g: box(.92, 2.7, .03, 0, 1.38, 0), m: M.shoji }, { g: box(.05, 2.75, .06, -.46, 1.38, 0), m: M.oakLight }, { g: box(.05, 2.75, .06, .46, 1.38, 0), m: M.oakLight },
      ...[.03, .95, 1.85, 2.74].map(y => ({ g: box(.92, .04, .06, 0, y, 0), m: M.oakLight })), { g: box(.03, 2.7, .05, 0, 1.38, 0), m: M.oakLight }]; for (const q of p) { q.g.rotateY(a); q.g.translate(x, 0, 0); parts.push(q); } }
    instanced(multi(parts), REC.screen); }
  // lampy z kul rattanu
  REC.clu.forEach((list, i) => { const m = [M.strawLit, M.rattanW, M.teal][i], parts = [cyl(.006, .006, 9, 0, 3.0 + 4.5, 0, M.black, 4)]; let y = 0;
    for (const r of [.26, .34, .4, .36, .3, .24]) { const g = new THREE.SphereGeometry(r, 18, 10); g.scale(1, .78, 1); g.translate(0, y + r * .78, 0); parts.push({ g, m }); y += r * 1.5; }
    instanced(multi(parts), list, { cast: false }); });
  instanced(multi([cyl(.22, .17, .48, 0, .24, 0, M.tealPot, 18), cyl(.2, .2, .03, 0, .47, 0, M.soil, 14)]), REC.pots);
  REC.plants.forEach((p, i) => instanced([MODELS.schefflera[0], MODELS.strelitzia[0], MODELS.areca[1]][(p.kind ?? i) % 3], [{ ...p, s: p.s * [.55, .45, .6][(p.kind ?? i) % 3] }]));
  instanced(MODELS.areca[0], REC.palms);
  instanced(multi([cyl(.19, .19, .06, 0, .76, 0, M.cream, 16), cyl(.2, .2, .02, 0, .38, 0, M.copper, 16), ...legs(M.copper, .74, .13, .13, .013)]), REC.stool);
  instanced(multi([{ g: new THREE.SphereGeometry(.13, 14, 10), m: M.lamp }, cyl(.006, .006, .9, 0, .55, 0, M.black, 4)]), REC.globe, { cast: false });
  // salon gier: automaty, bilard, cymbergaj; obrotowy stojak z okularami w sklepie
  instanced(multi([{ g: box(.72, 1.75, .78, 0, .875, 0), m: M.black }, { g: box(.6, .45, .02, 0, 1.35, .36, -.25), m: M.screen }, { g: box(.72, .18, .05, 0, 1.82, .37), m: M.neon }, { g: box(.72, .06, .3, 0, 1.0, .42), m: M.graphite }]), REC.arcade);
  instanced(multi([{ g: box(2.5, .12, 1.4, 0, .78, 0), m: M.darkWood }, { g: box(2.3, .02, 1.2, 0, .85, 0), m: M.felt }, ...legs(M.darkWood, .72, 1.0, .5, .07)]), REC.pool);
  instanced(multi([{ g: box(2.1, .2, 1.1, 0, .75, 0), m: M.white }, { g: box(1.95, .02, .95, 0, .86, 0), m: M.screen }, { g: box(1.9, .65, 1.0, 0, .33, 0), m: M.graphite }]), REC.hockey);
  instanced(multi([cyl(.03, .03, 1.7, 0, .85, 0, M.steelHood, 8), cyl(.26, .26, .9, 0, 1.2, 0, M.goodsB, 12, true), cyl(.22, .22, .03, 0, .015, 0, M.steelHood, 12)]), REC.rack); }
