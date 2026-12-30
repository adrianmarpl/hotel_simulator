// Food Market – restauracja główna na poziomie −1 (sala pod budynkami, otwarta na obniżony dziedziniec z Scripts/dolny.js).
// Wstawiane przez Scripts/eksport_do_unreala.py do dolny.js, przed scaleniem geometrii (LG). Wymaga stałych z dolny.js.
// Źródła: Reference/foodmarket/foodmarket_1–9 (bufet, regały z ceramiką, słupy, lampy, meble, szklany front), zejscie_poziomdolny.
// W tylnej ścianie dwa wejścia z korytarzy poziomu −1 prowadzących do schodów i wind pod recepcjami (fmDoors w Scripts/recepcja.js).
// ZASTĘPCZE (zdjęcia nie pokazują planu): układ stref, położenie bufetów, regałów i kanap, liczba stolików, wejścia w szklanej ścianie.
M.oakClad = pbr('weathered_planks', 1.0, { color: 0xe3c7a3 });
M.beam = pbr('weathered_planks', 1.4, { color: 0xc49a70 });
M.greyTile = pbr('granite_tile_04', 2.4, { color: 0xd2cfc8 });
M.taupe = std({ color: 0x9c9187, roughness: 0.55 });
M.tableTop = std({ color: 0xe8e3d8, roughness: 0.45 });
M.oakLight = std({ color: 0xd9b88f, roughness: 0.6 });
M.chairGrey = std({ color: 0x4f5450, roughness: 0.85, side: THREE.DoubleSide });
M.seatPattern = std({ color: 0xcbc6ba, roughness: 0.9 });
M.yellow = std({ color: 0xdcbb52, roughness: 0.8 });
M.beigeSofa = std({ color: 0xd2c3ad, roughness: 0.9 });
M.panelLit = std({ color: 0xfff6ea, emissive: 0xfff0dc, emissiveIntensity: 0.8 });
M.straw = std({ color: 0xd8b67e, roughness: 0.9, side: THREE.DoubleSide });
M.potDark = std({ color: 0x4b3a2e, roughness: 0.8 }); M.potGrey = std({ color: 0x9a968f, roughness: 0.85 }); M.potWhite = std({ color: 0xebe6dc, roughness: 0.6 });
M.food1 = std({ color: 0xc8743a, roughness: 0.6 }); M.food2 = std({ color: 0x7a9a3e, roughness: 0.6 }); M.food3 = std({ color: 0xe0c78f, roughness: 0.6 });
const FM = { round: [], big: [], sq: [], rect: [], grey: [], spindle: [], yellow: [], pots: [[], [], []], trays: [[], [], []], hat: [], globe: [], rattan: [], down: [], heat: [], plant: [] };
{ const z0 = -HL + .02, COL = [-24.4, -18.4, -12.4, -6.3, 6.3, 12.2, 18, 23.7], YC = -77.6, FY = YT + .02, ring = (L, x, y, n, r, a0) => { for (let k = 0; k < n; k++) { const a = a0 + k * 2 * Math.PI / n, px = x + Math.sin(a) * r, py = y + Math.cos(a) * r; L.push({ x: px, y: py, z: z0, rot: rotTo(x - px, y - py), s: 1 }); } };
  // podłoga: dębowa deska przy szybie (zdj. 3, 6), szare płyty w głębi (zdj. 2, 9)
  lp(M.greyTile, flatGeo(rect(HX0, HX1, -77.4, HY), z0 + .006));
  // szklana ściana bez ram od dziedzińca (zdj. 6, 7, 9); wejście na osi kładki i przy schodach, skrzydła rozsunięte na bok
  const doors = [[-1.6, 1.6], [19.4, 21.8]], cuts = [HX0, ...doors.flat(), HX1];
  for (let i = 0; i < cuts.length - 1; i += 2) { const a = cuts[i], b = cuts[i + 1]; lp(M.glass, wallAB([a, FY], [b, FY], z0, -.62)); lbox(M.black, a, b, FY - .03, FY + .03, -.66, -.62); lbox(M.black, a, b, FY - .03, FY + .03, z0, z0 + .03); }
  for (const [a, b] of doors) { lp(M.glass, wallAB([b, FY + .09], [b + 1.1, FY + .09], z0 + .03, -.66)); lp(M.glass, wallAB([a - 1.1, FY + .09], [a, FY + .09], z0 + .03, -.66)); }
  // słupy: przy szybie obłożone drewnem; w linii regałów białe, ryflowane, podświetlone; dwa przy osi z drewnianych listew z roślinami (zdj. 3, 5, 6)
  for (const x of COL) { lbox(M.oakClad, x - .33, x + .33, YT + .02, YT + .68, z0, -.62);
    if (Math.abs(Math.abs(x) - 6.3) < .1) { oakCol(x, YC); continue; }
    whiteCol(x, YC); }
  function oakCol(x, YC) { const c = new THREE.CylinderGeometry(.42, .42, -.32 - z0, 28); c.translate(x, (z0 - .32) / 2, -YC); { const u = c.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 2.6, u.getY(i) * 3); } lp(M.oakClad, c);
      for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12; lp(M.beam, uvBox(.035, -.32 - z0, .03, x + Math.sin(a) * .425, (z0 - .32) / 2, -(YC + Math.cos(a) * .425))); }
      lbox(M.oakClad, x - .5, x + .5, YC - .5, YC + .5, -1.25, -1.05); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; FM.plant.push({ x: x + Math.sin(a) * .38, y: YC + Math.cos(a) * .38, z: -1.05, s: R(.45, .6) }); } }
  function whiteCol(x, YC) { lbox(M.white, x - .36, x + .36, YC - .36, YC + .36, z0, -.32); for (let z = z0 + .12; z < -.4; z += .14) lbox(M.panelLit, x - .38, x + .38, YC - .38, YC + .38, z, z + .035); }
  // drewniane belki pod sufitem w strefie przy szybie (zdj. 5, 6, 9)
  for (let x = HX0 + .55; x < HX1 - .3; x += 1.05) if (Math.abs(x) > 2.1) lbox(M.beam, x - .1, x + .1, YT + .3, -78.6, -.62, -.32);
  // regały: drewniany murek, biała rama, półki z ceramiką (zdj. 2, 3)
  for (const [a, b] of [[-24.4, -18.4], [-12.4, -6.3], [-6.3, -2.6], [2.6, 6.3], [6.3, 12.2], [18, 23.7]]) { const p = a + (COL.includes(a) ? .55 : 0), q = b - (COL.includes(b) ? .55 : 0), y0 = YC - .23, y1 = YC + .23;
    lbox(M.oakClad, p, q, y0, y1, z0, z0 + 1.0); const n = Math.max(1, Math.round((q - p) / 1.1));
    for (let i = 0; i <= n; i++) { const x = p + (q - p) * i / n; for (const y of [y0 + .02, y1 - .02]) lbox(M.white, x - .02, x + .02, y - .02, y + .02, z0 + 1.0, z0 + 2.75); }
    for (const z of [z0 + 1.55, z0 + 2.1, z0 + 2.72]) lbox(M.white, p, q, y0, y1, z, z + .03);
    for (const z of [z0 + 1.0, z0 + 1.58, z0 + 2.13]) for (let x = p + .2; x < q - .15; x += R(.28, .45)) if (rnd() < .7) FM.pots[Math.floor(rnd() * 3)].push({ x, y: YC + R(-.08, .08), z, s: R(.7, 1.25) }); }
  // bufety: szarobeżowe lady z podświetlonymi niszami i listwą LED, kamienny filar, czarne ramy z szybami (zdj. 1)
  // ZASTĘPCZE: w głębi sali (do HY) trzy rzędy bufetów, siatka słupów, stoliki i kanapy pod ścianami – plan sali nieznany (P18)
  const YB1 = -73.4, YB2 = -59, YB3 = -46, buffet = (cx, yc) => { const a = cx - 4.2, b = cx + 4.2, y0 = yc - .55, y1 = yc + .55;
    lbox(M.taupe, a, b, y0, y1, z0 + .06, z0 + .9); lbox(M.lamp, a + .06, b - .06, y0 + .02, y1 - .02, z0, z0 + .05); lbox(M.white, a - .05, b + .05, y0 - .05, y1 + .05, z0 + .9, z0 + .95);
    for (let k = 1; k < 4; k++) for (const y of [y0 - .004, y1 + .004]) lbox(M.graphite, a + k * 2.1 - .01, a + k * 2.1 + .01, y - .003, y + .003, z0 + .06, z0 + .9);
    for (const x of [a + 1.05, b - 1.05]) for (const y of [y0 - .006, y1 + .006]) lbox(M.panelLit, x - .45, x + .45, y - .003, y + .003, z0 + .32, z0 + .64);
    lbox(M.taupe, cx - .7, cx + .7, y0 + .05, y1 - .05, z0 + .95, -.32);
    for (const [p, q] of [[a, cx - .7], [cx + .7, b]]) { const f0 = z0 + 1.4, f1 = z0 + 2.45;
      for (const y of [y0 + .12, y1 - .12]) { lp(M.glass, wallAB([p, y], [q, y], f0, f1)); for (let i = 0; i <= 3; i++) { const x = p + (q - p) * i / 3; lbox(M.black, x - .025, x + .025, y - .025, y + .025, z0 + .95, f1); }
        for (const z of [f0, (f0 + f1) / 2, f1]) lbox(M.black, p, q, y - .025, y + .025, z - .025, z + .025); }
      lp(M.glass, wallAB([p, (y0 + y1) / 2], [q, (y0 + y1) / 2], z0 + .97, z0 + 1.3));
      for (let x = p + .35; x < q - .25; x += .62) for (const y of [y0 + .3, y1 - .3]) FM.trays[Math.floor(rnd() * 3)].push({ x, y, z: z0 + .95, rot: 0, s: 1 }); } };
  for (const cx of [-9, 9]) for (const yc of [YB1, YB2, YB3]) buffet(cx, yc);
  // głąb sali: białe słupy w siatce, dwa słupy z listew z roślinami na osi
  for (const x of [-18.4, -12.4, -6.3, 6.3, 12.2, 18]) for (const y of [-61, -50]) whiteCol(x, y);
  for (const y of [-64.5, -52.5]) oakCol(0, y);
  // stoliki kwadratowe ze szczebelkowymi krzesłami między bufetami, okrągłe z szarymi krzesłami w pasach przy ścianach
  for (const sx of [-1, 1]) { for (const y of [-69.6, -66.6, -63.6, -56.5, -53.5]) for (const ax of [5.0, 7.3, 9.6, 11.9]) { const x = sx * ax;
      FM.sq.push({ x, y, z: z0, rot: 0, s: 1 }); for (const d of [-1, 1]) FM.spindle.push({ x, y: y + d * .62, z: z0, rot: rotTo(0, -d), s: 1 }); FM.hat.push({ x, y, z: -1.15, rot: 0, s: R(.9, 1.1) }); }
    for (let y = -70; y < HY - 3; y += 3.3) { const x = sx * 20.4; FM.round.push({ x, y, z: z0, rot: 0, s: 1 }); ring(FM.grey, x, y, 4, .85, Math.PI / 4); FM.globe.push({ x, y, z: -1.3, rot: 0, s: 1 }); }
    for (const y of [-58.5, -45.5]) { FM.big.push({ x: sx * 2.6, y, z: z0, rot: 0, s: 1 }); ring(FM.grey, sx * 2.6, y, 6, 1.05, 0); FM.rattan.push({ x: sx * 2.6, y, z: -1.35, rot: 0, s: 1 }); } }
  // tylna ściana: drewniane ramy z podświetlonymi panelami (zdj. 8, 9)
  const FD = fmDoors().sort((p, q) => p[0] - q[0]);   // przejścia do korytarzy pod skrzydłami (Scripts/recepcja.js)
  for (let x = HX0 + 1.4; x < HX1 - 1; x += 2.5) { if (FD.some(([a, b]) => x > a - .75 && x < b + .75)) continue; lbox(M.oakClad, x - .62, x + .62, HY - .08, HY, z0 + .95, -.62); lbox(M.panelLit, x - .5, x + .5, HY - .1, HY - .08, z0 + 1.08, -.75); }
  // beżowe kanapy pod ścianami, przed nimi stoliki z żółtymi krzesłami i szklane kule nad nimi (zdj. 2, 4, 9)
  const bench = (a, b, wallY, dir) => { lbox(M.beigeSofa, a, b, ...(dir > 0 ? [wallY, wallY + .55] : [wallY - .55, wallY]), z0, z0 + .45); lbox(M.beigeSofa, a, b, ...(dir > 0 ? [wallY, wallY + .15] : [wallY - .15, wallY]), z0 + .45, z0 + 1.0);
    for (let x = a + .75; x < b - .5; x += 1.45) { const ty = wallY + dir * 1.05; FM.rect.push({ x, y: ty, z: z0, rot: 0, s: 1 }); FM.yellow.push({ x, y: ty + dir * .72, z: z0, rot: rotTo(0, -dir), s: 1 }); FM.globe.push({ x, y: ty, z: -1.3, rot: 0, s: 1 }); } };
  bench(HX0 + .3, FD[0][0] - .6, HY - .06, -1); bench(FD[0][1] + .6, FD[1][0] - .6, HY - .06, -1); bench(FD[1][1] + .6, HX1 - .3, HY - .06, -1);
  for (const [xw, dir] of [[HX0 + .06, 1], [HX1 - .06, -1]]) { const xs = dir > 0 ? [xw, xw + .55] : [xw - .55, xw], xb = dir > 0 ? [xw, xw + .15] : [xw - .15, xw];
    lbox(M.beigeSofa, ...xs, -76.6, HY + .7, z0, z0 + .45); lbox(M.beigeSofa, ...xb, -76.6, HY + .7, z0 + .45, z0 + 1.0);
    for (let y = -76.0; y < HY + .9; y += 1.45) { const tx = xw + dir * 1.05; FM.rect.push({ x: tx, y, z: z0, rot: Math.PI / 2, s: 1 }); FM.yellow.push({ x: tx + dir * .72, y, z: z0, rot: rotTo(-dir, 0), s: 1 }); FM.globe.push({ x: tx, y, z: -1.3, rot: 0, s: 1 }); } }
  // stoliki: przy szybie okrągłe z szarymi krzesłami, dwa duże pod rattanowymi lampami; dalej kwadratowe z krzesłami ze szczebelkami (zdj. 3, 5, 6)
  for (const sx of [-1, 1]) { for (const ax of [3.3, 9.8, 13.7, 17.9, 22.1]) { const x = sx * ax; FM.round.push({ x, y: -82.8, z: z0, rot: 0, s: 1 }); ring(FM.grey, x, -82.8, 4, .85, Math.PI / 4); }
    FM.big.push({ x: sx * 6.3, y: -82.8, z: z0, rot: 0, s: 1 }); ring(FM.grey, sx * 6.3, -82.8, 6, 1.05, 0); FM.rattan.push({ x: sx * 6.3, y: -82.8, z: -1.35, rot: 0, s: 1 });
    for (const [y, x0, x1, st] of [[-79.9, 3.0, 23.5, 2.3], [-75.9, 3.0, 21.5, 2.6]]) for (let ax = x0; ax <= x1; ax += st) { const x = sx * ax;
      FM.sq.push({ x, y, z: z0, rot: 0, s: 1 }); for (const d of [-1, 1]) FM.spindle.push({ x, y: y + d * .62, z: z0, rot: rotTo(0, -d), s: 1 }); FM.hat.push({ x, y, z: -1.15, rot: 0, s: R(.9, 1.1) }); } }
  for (let x = HX0 + 1.3; x < HX1 - 1; x += 2.5) for (let y = -74.6; y < HY - .5; y += 2.7) FM.down.push({ x, y, z: -.33, rot: 0, s: 1 });
  for (const x of [-20.9, -10.4, 10.5, 21]) FM.heat.push({ x, y: -86.15, z: -HL + .02, rot: 0, s: 1 });
  WALKWAYS.push(rect(HX0, HX1, YT - 1, HY)); }

function placeFood() { const cyl = (r, h, x, y, z, m, seg = 10) => { const g = new THREE.CylinderGeometry(r, r, h, seg); g.translate(x, y, z); return { g, m }; };
  const legs = (m, h, dx, dz, r = .018) => [[-dx, -dz], [dx, -dz], [-dx, dz], [dx, dz]].map(([x, z]) => cyl(r, h, x, h / 2, z, m, 6));
  const pedestal = (top, base) => [cyl(.04, .7, 0, .37, 0, M.black), base === 'r' ? cyl(.28, .03, 0, .015, 0, M.black, 20) : { g: box(.45, .03, .45, 0, .015, 0), m: M.black }, top];
  const back = (r, h, y, m) => { const g = new THREE.CylinderGeometry(r, r * .92, h, 16, 1, true, Math.PI * .5, Math.PI); g.translate(0, y, .02); return { g, m }; };
  instanced(multi(pedestal(cyl(.6, .04, 0, .74, 0, M.tableTop, 32), 'r')), FM.round);
  instanced(multi(pedestal(cyl(.78, .04, 0, .74, 0, M.tableTop, 36), 'r')), FM.big);
  instanced(multi(pedestal({ g: box(.8, .04, .8, 0, .74, 0), m: M.oakLight }, 's')), FM.sq);
  instanced(multi(pedestal({ g: box(1.3, .04, .75, 0, .74, 0), m: M.oakLight }, 's')), FM.rect);
  instanced(multi([{ g: box(.48, .1, .46, 0, .47, .02), m: M.seatPattern }, back(.24, .36, .72, M.chairGrey), ...legs(M.black, .42, .19, .17)]), FM.grey);
  instanced(multi([{ g: box(.46, .04, .42, 0, .45, 0), m: M.oakLight }, { g: box(.42, .04, .38, 0, .49, .01), m: M.seatPattern }, ...legs(M.oakLight, .45, .19, .17, .02),
    { g: box(.5, .06, .05, 0, .82, -.2), m: M.oakLight }, ...[-.16, -.08, 0, .08, .16].map(x => cyl(.011, .33, x, .63, -.2, M.oakLight, 6))]), FM.spindle);
  instanced(multi([{ g: box(.5, .1, .48, 0, .46, .02), m: M.yellow }, { g: box(.52, .42, .07, 0, .74, -.22, -.15), m: M.yellow }, ...legs(M.oakLight, .42, .2, .18, .02)]), FM.yellow);
  const lathe = (pts, m) => ({ g: new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 16), m });
  [lathe([[0, 0], [.1, 0], [.15, .08], [.14, .18], [.08, .24], [.07, .26], [0, .26]], M.potDark), lathe([[0, 0], [.07, 0], [.11, .12], [.09, .3], [.04, .38], [.045, .4], [0, .4]], M.potWhite),
   lathe([[0, 0], [.1, 0], [.2, .12], [.19, .13], [0, .05]], M.potGrey)].forEach((p, i) => instanced(multi([p]), FM.pots[i]));
  [M.food1, M.food2, M.food3].forEach((m, i) => instanced(multi([{ g: box(.52, .05, .32, 0, .025, 0), m: M.steelHood }, { g: box(.47, .035, .27, 0, .06, 0), m }]), FM.trays[i]));
  const cord = h => cyl(.005, h, 0, h / 2, 0, M.black, 4), bulb = (r, y) => { const g = new THREE.SphereGeometry(r, 10, 8); g.translate(0, y, 0); return { g, m: M.lamp }; };
  { const c = new THREE.ConeGeometry(.42, .12, 28, 1, true); c.translate(0, .06, 0); instanced(multi([{ g: c, m: M.straw }, cord(.85), bulb(.05, -.02)]), FM.hat); }
  { const g = new THREE.SphereGeometry(.17, 18, 12); g.translate(0, -.17, 0); instanced(multi([{ g, m: M.glass }, cord(1.0), bulb(.045, -.17)]), FM.globe, { cast: false }); }
  { const parts = [cord(.9), bulb(.08, -.4)]; for (const s of [-1, 1]) { const g = new THREE.SphereGeometry(.36, 24, 16); g.scale(1, .85, 1); g.translate(s * .2, -.34, 0); parts.push({ g, m: M.straw }); } instanced(multi(parts), FM.rattan); }
  instanced(multi([cyl(.07, .012, 0, 0, 0, M.lamp, 14)]), FM.down, { cast: false });
  instanced(multi([{ g: box(.45, .1, .45, 0, .05, 0), m: M.black }, cyl(.1, 1.6, 0, .9, 0, M.glass, 14), cyl(.03, 1.6, 0, .9, 0, M.steelHood, 8), { g: box(.5, .12, .5, 0, 1.76, 0), m: M.steelHood }]), FM.heat);
  instanced(MODELS.clump, FM.plant); }
