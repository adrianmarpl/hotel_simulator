"""Eksportuje scenę z Web/src/resort.html (three.js) do plików dla Unreala.

Otwiera stronę w niewidocznym Chrome/Edge, dopisuje do niej poprawki dla Unreala
(dno laguny, pomosty, palmy z prawdziwymi listkami) i zapisuje GLB + scene.json + tekstury.

Użycie:  python Scripts/eksport_do_unreala.py <folder wyjściowy>
Potem:   Scripts/buduj_resort.py w Unrealu.
"""
import functools
import http.server
import json
import pathlib
import subprocess
import sys
import tempfile
import threading

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = pathlib.Path(sys.argv[1]).resolve()
OUT.mkdir(parents=True, exist_ok=True)
BROWSERS = ['C:/Program Files/Google/Chrome/Application/chrome.exe',
            'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
            '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']

src = (ROOT / 'Web/src/resort.html').read_text(encoding='utf-8')
site = json.loads((ROOT / 'Reference/model/site_data.json').read_text(encoding='utf-8'))
bridges = json.loads((ROOT / 'Reference/model/pomosty_propozycja.json').read_text(encoding='utf-8'))


def sub(old, new):
    global src
    assert src.count(old) == 1, 'Zmienił się resort.html, nie pasuje ({}x): {}'.format(src.count(old), old[:80])
    src = src.replace(old, new)


sub('/*SITE_DATA*/null', json.dumps(site, ensure_ascii=False))
sub('import { mergeGeometries }', 'import { mergeGeometries, mergeVertices }')
# znaczniki materiałów
sub("  if (o.normalScale !== undefined)", "  m.userData.tex = id; m.userData.meters = meters;\n  if (o.normalScale !== undefined)")
sub('function foliage(mat, amp) {', 'function foliage(mat, amp) { mat.userData.wind = amp;')
sub('function caustics(m) {', 'function caustics(m) { m.userData.caustics = true;')
# posadzka wokół basenów: terakota (zdj. 05, 06 i widok z góry); nawierzchnia pasażu jest w Scripts/pasaz.js
# dwa poziomy terenu (Scripts/dolny.js): add() przesuwa w dół wszystko, co powstaje przy DZ = -LOWH
sub("function heightAt(x, y) {", """const LOWH = 0.75, LOWY = -36, LOWS = -46, HIGH = [], LISTS = {}; let DZ = 0;   // różnica poziomów, granica poziomów, koniec stoku poza działką
const isHigh = (x, y) => HIGH.some(p => pip(x, y, p[0]) && !p.slice(1).some(h => pip(x, y, h)));
const groundAt = (x, y) => x > TEREN.x0 && x < TEREN.x1 && y > TEREN.y0 && y < TEREN.y1 ? (isHigh(x, y) ? 0 : -LOWH) : -LOWH * Math.max(0, Math.min(1, (LOWY - y) / (LOWY - LOWS)));
function heightAt(x, y) { const b = groundAt(x, y);""")
sub("  if (inThatch(x, y, -0.3)) return 0.35;", "  if (inThatch(x, y, -0.3)) return b + 0.35;")
sub("if (pip(x, y, i.ring)) return 0.4;", "if (pip(x, y, i.ring)) return b + 0.4;")
sub("pip(x, y, w.ring)) return -w.depth;\n  return 0; }", "pip(x, y, w.ring)) return b - w.depth;\n  return b; }")
sub("const add = (geo, mat, { cast = false, recv = true } = {}) => { const m", "const add = (geo, mat, { cast = false, recv = true } = {}) => { if (DZ) geo.translate(0, DZ, 0); const m")
sub("add(flatGeo([[-1500, -1500], [1500, -1500], [1500, 1500], [-1500, 1500]], 0, [OUTER]), M.grassOut);", "DZ = -LOWH;")
sub("add(flatGeo(OUTER, 0, WATERS.map(w => w.ring)), M.ground);", "")
sub("for (const p of PLAZAS) add(", "for (const p of PLAZAS) { DZ = p.name.startsWith('Plaza') ? -LOWH : 0; add(")
sub("const WATER_MATS = [];", "DZ = -LOWH;\nconst WATER_MATS = [];")
sub("const FLOORS = [3.4,", "DZ = 0;\nconst FLOORS = [3.4,")
sub("const PAVILIONS = [];", "const PAVILIONS = []; DZ = -LOWH;")
sub("function multi(parts) {", "DZ = 0;\nfunction multi(parts) {")
sub("y: t.cy + Math.cos(a) * t.ry * 0.58, z: 0.35, s: 1", "y: t.cy + Math.cos(a) * t.ry * 0.58, z: 0.35 - LOWH, s: 1")
sub("bar.translate(t.cx, 0.9, -t.cy);", "bar.translate(t.cx, 0.9 - LOWH, -t.cy);")
sub("p.name.startsWith('Plaza') ? M.plaza : M.terracotta);", "p.name.startsWith('Plaza') ? M.beach : M.plaza); }")
sub('M.soil = pbr(', "M.beach = pbr('sand_03', 2.5, { color: 0xf1ddb8 });\nM.leafGeo = foliage(std({ map: leafGradient(false), side: THREE.DoubleSide, roughness: 0.55 }), 0.06);\n"
    "M.deadLeaf = foliage(std({ map: leafGradient('dead'), side: THREE.DoubleSide, roughness: 0.9 }), 0.06);\nM.bushGeo = foliage(std({ map: leafGradient(true), side: THREE.DoubleSide, roughness: 0.5 }), 0.03);\nM.steel = std({ color: 0x5d6b66, roughness: 0.35, metalness: 0.7 });\nM.soil = pbr(")
# dno laguny: łagodne zejście od plaży, potem głęboko (informacja od użytkownika, 2026-12-19)
sub('  add(flatGeo(w.ring, -w.depth), floor);', "  add(w.kind === 'laguna' ? lagoonFloor(w) : flatGeo(w.ring, -w.depth), floor);")
sub("const depth = kind === 'laguna' ? 1.1 :", "const depth = kind === 'laguna' ? LAGOON_DEPTH :")
sub('const WATER_MATS = [];', r'''const WATER_MATS = [];
function lagoonFloor(w) { const S = 0.5, bb = w.bb, beach = [], r = w.ring;
  for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; if (a[1] < -134 && b[1] < -134) beach.push([a, b]); }
  if (!beach.length) throw new Error('brak linii plaży');
  const depth = (x, y) => { const d = Math.min(...beach.map(s => nearest(x, y, s).d)), sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    return 0.5 * Math.min(1, d / 9) + (LAGOON_DEPTH - 0.5) * sm(7, 22, d); };
  const nx = Math.ceil(bb.w / S) + 2, ny = Math.ceil(bb.h / S) + 2, P = [], UVS = [], I = [], x0 = bb.x0 - S, y0 = bb.y0 - S;
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = x0 + i * S, y = y0 + j * S; P.push(x, -0.01 - depth(x, y), -y); UVS.push(x, y); }
  const near = (x, y) => pip(x, y, r) || nearest(x, y, r).d < S * 1.5;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { if (!near(x0 + (i + .5) * S, y0 + (j + .5) * S)) continue; const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; I.push(a, b, d, a, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UVS, 2)); g.setIndex(I); g.computeVertexNormals(); return g; }''')
sub('  WATER_MATS.push(wm);', "  WATER_MATS.push(wm); M['woda_' + w.kind] ??= wm; ")
sub("add(flatGeo(w.ring, -0.12), wm)", "add(flatGeo(w.ring, -0.12), M['woda_' + w.kind])")
sub("isl.name.startsWith('Wyspa wsch') ? M.soil", "!isl.name.startsWith('Wyspa centr') ? M.soil")
# liście jako geometria
sub('function windowTextures()', r'''function leafGradient(bush) { const [c, g] = cnv(256, 64);   // U = wzdłuż listka, V = losowy odcień
  for (let y = 0; y < 64; y++) { const q = y / 63, gr = g.createLinearGradient(0, 0, 256, 0), C = (h, s, l) => '#' + new THREE.Color().setHSL(h, s, l).getHexString();
    if (bush === 'dead') { gr.addColorStop(0, C(.08, .4, .16 + .06 * q)); gr.addColorStop(1, C(.1, .42, .3 + .12 * q)); }
    else if (bush) { gr.addColorStop(0, C(.27 - .06 * q, .5, .2 + .1 * q)); gr.addColorStop(1, C(.25 - .08 * q * q, .55, .27 + .2 * q * q)); }
    else { gr.addColorStop(0, C(.26, .45, .17 + .05 * q)); gr.addColorStop(.7, C(.26 - .04 * q, .5, .23 + .08 * q)); gr.addColorStop(1, C(.2 - .05 * q, .45, .3 + .1 * q)); }
    g.fillStyle = gr; g.fillRect(0, y, 256, 1); } return cTex(c); }
function windowTextures()''')
sub('function crown(n, top, o) {', r'''function frondLeaflets(len, elev, droop, o) { const S = new Strip(), N = o.n ?? 84;
  const spine = t => new THREE.Vector3(0, t * len * Math.sin(elev) - droop * len * t * t, t * len * Math.cos(elev));
  const nrm = v => v.clone().multiplyScalar(.45).add(new THREE.Vector3(0, .55, 0)).normalize();
  for (let k = 0; k < 10; k++) { const a = spine(k / 10), b = spine((k + 1) / 10), w0 = .035 * (1 - k / 11), w1 = .035 * (1 - (k + 1) / 11), up = new THREE.Vector3(0, 1, 0);
    S.quad([new THREE.Vector3(-w0, a.y, a.z), new THREE.Vector3(w0, a.y, a.z), new THREE.Vector3(w1, b.y, b.z), new THREE.Vector3(-w1, b.y, b.z)], [up, up, up, up], [[.95, .1], [.95, .1], [.95, .1], [.95, .1]]); }
  for (let i = 0; i < N; i++) { const t = .13 + .86 * i / N, c = spine(t), tan = spine(Math.min(1, t + .02)).sub(spine(t - .02)).normalize(), nor = new THREE.Vector3(1, 0, 0).cross(tan).negate().normalize(); if (nor.y < 0) nor.negate();
    const L = o.leaf * Math.pow(Math.sin(Math.PI * Math.min(.97, .12 + t * .83)), .55);
    for (const sd of [-1, 1]) { const tilt = R(-o.fluff, o.fluff), fw = .35 + .6 * t + R(-.08, .08), v = rnd();
      const dir = new THREE.Vector3(sd * Math.cos(tilt), 0, 0).addScaledVector(nor, Math.sin(tilt) + .12).addScaledVector(tan, fw).normalize(), l = L * R(.88, 1.08), w = tan.clone().multiplyScalar(o.w ?? .018);
      const m1 = c.clone().addScaledVector(dir, l * .5), tip = c.clone().addScaledVector(dir, l); m1.y -= o.hang * l * .12; tip.y -= o.hang * l * .5;
      const n = nrm(nor); S.quad([c.clone().sub(w), c.clone().add(w), m1.clone().addScaledVector(w, 1.1), m1.clone().addScaledVector(w, -1.1)], [n, n, n, n], [[0, v], [0, v], [.5, v], [.5, v]]);
      S.quad([m1.clone().addScaledVector(w, -1.1), m1.clone().addScaledVector(w, 1.1), tip.clone().addScaledVector(w, .12), tip.clone().addScaledVector(w, -.12)], [n, n, n, n], [[.5, v], [.5, v], [1, v], [1, v]]); } }
  return S.build(); }
function crown(n, top, o) {''')
sub('const g = frondGeo(R(o.len[0], o.len[1]), o.w, R(o.elev[0], o.elev[1]), R(o.droop[0], o.droop[1]), o.fold);',
    'const g = frondLeaflets(R(o.len[0], o.len[1]), R(o.elev[0], o.elev[1]), R(o.droop[0], o.droop[1]), o);')
sub('crown(18, top, { len: [3.6, 4.6], w: 1.3, elev: [-0.15, 0.85], droop: [0.3, 0.6], fold: -0.35 })) parts.push({ g, m: M.frond })',
    'crown(24, top, { len: [4.2, 5.4], elev: [-0.2, 1.3], droop: [0.4, 0.75], leaf: 1.0, fluff: 0.15, hang: 1.5 })) parts.push({ g, m: M.leafGeo });\n  for (const g of crown(4, top.clone().setY(H - .2), { len: [2.6, 3.4], elev: [-1.35, -1.0], droop: [0.0, 0.12], leaf: 0.5, fluff: 0.5, hang: 0.6 })) parts.push({ g, m: M.deadLeaf })')
sub('crown(15, top, { len: [3.8, 4.6], w: 1.5, elev: [0.2, 1.2], droop: [0.3, 0.6], fold: -0.2 }).map(g => ({ g, m: M.frond }))',
    'crown(20, top, { len: [3.8, 4.8], elev: [0.0, 1.35], droop: [0.5, 0.9], leaf: 0.9, fluff: 0.8, hang: 1.1 }).map(g => ({ g, m: M.leafGeo }))')
a = src.index('MODELS.bush = (() => {')
b = src.index('MODELS.lounger = multi(')
src = src[:a] + r'''MODELS.bush = (() => { const S = new Strip();
  for (let k = 0; k < 2000; k++) { const d = new THREE.Vector3(R(-1, 1), R(-.55, 1), R(-1, 1)).normalize(), r = R(.55, .8) * (1 + .18 * Math.sin(d.x * 7) * Math.cos(d.z * 6)), c = new THREE.Vector3(d.x * r, .62 + d.y * r * .85, d.z * r); if (c.y < .02) continue;
    const ax = new THREE.Vector3(R(-1, 1), R(-.4, .8), R(-1, 1)).add(d).normalize(), sdv = ax.clone().cross(d).normalize(), l = R(.07, .12), w = l * .3, v = rnd(), p = (a, b) => c.clone().addScaledVector(ax, a).addScaledVector(sdv, b);
    S.quad([p(0, 0), p(l * .5, w), p(l, 0), p(l * .5, -w)], [d, d, d, d], [[.1, v], [.5, v], [1, v], [.5, v]]); }
  return multi([{ g: S.build(), m: M.bushGeo }]); })();
MODELS.umbrellaClosed = (() => { const pole = new THREE.CylinderGeometry(.03, .03, 2.7, 8); pole.translate(0, 1.35, 0); const c = new THREE.ConeGeometry(.2, 1.7, 10, 1, true); c.translate(0, 1.85, 0); return multi([{ g: pole, m: M.alu }, { g: c, m: M.fabric }]); })();
''' + src[b:]
# proporcje ze zdj. 12: palmy królewskie na wyspie mają ok. 10-14 m razem z koroną
sub('MODELS.royal = [0, 1, 2].map(() => { const H = R(13, 17)', 'MODELS.royal = [0, 1, 2].map(() => { const H = R(7.5, 11.5)')
# Washingtonia: ogonki liściowe łączą wachlarze z pniem
sub('g.translate(0, 2.0, 0); g.rotateX(R(0.35, 1.4)); g.rotateY(k / 24 * Math.PI * 2 + R(-.1, .1)); g.translate(0, H, 0); parts.push({ g, m: M.fan }); }',
    'const pet = box(.05, 1.1, .03, 0, .55, 0); g.translate(0, 2.0, 0); const ax = R(0.2, 1.9), ay = k / 24 * Math.PI * 2 + R(-.1, .1); '
    'for (const [q, m] of [[g, M.fan], [pet, M.crownshaft]]) { q.rotateX(ax); q.rotateY(ay); q.translate(0, H - .1, 0); parts.push({ g: q, m }); } }')
# za plażą rosną palmy kokosowe (zdj. 08), nie Washingtonie
sub("plant(pick(['washingtonia', 'washingtonia', 'coconut', 'royal']), x, y); }",
    "plant(y < TEREN.y0 ? 'coconut' : pick(['washingtonia', 'washingtonia', 'coconut', 'royal']), x, y); }")
# kremowa opaska wyspy przy lustrze wody (zdj. 12)
sub('  add(ringStrip(isl.ring, -0.4, 0.41), M.coping); }',
    '  add(ringStrip(isl.ring, 0.35, -0.04), M.coping); add(wallGeo(offsetRing(isl.ring, 0.35), -0.3, -0.04), M.coping); }')
# smuklejsze pnie kokosów, mniejsze i mniej regularne wachlarze ravenali (zdj. 08, 10, 12)
sub('g: trunkGeo(H, 0.2, 0.15, lean, { swell: 0.8 })', 'g: trunkGeo(H, 0.16, 0.12, lean * 1.8, { swell: 0.9 })')
sub('top = new THREE.Vector3(lean * H, H, 0), parts = [];', 'top = new THREE.Vector3(lean * 1.8 * H, H, 0), parts = [];')
sub('...fanOfPaddles(22, H, 5.2, 1.3)', '...fanOfPaddles(15, H, R(3.4, 4.0), 1.25)')
# podszyt: areka, szeflera, kępy liści pasowych (zdj. 10, 11, 12)
sub('MODELS.lounger = multi(', r"""MODELS.areca = [0, 1, 2].map(() => { const parts = [];
  for (let k = 0; k < 9; k++) { const a = R(0, 6.28), r = R(.05, .45), H = R(.3, 1.7), base = new THREE.Vector3(Math.cos(a) * r, H, Math.sin(a) * r);
    const t = trunkGeo(H, .045, .035, 0); t.translate(base.x, 0, base.z); parts.push({ g: t, m: M.crownshaft });
    for (const g of crown(5, base, { len: [1.5, 2.3], elev: [.5, 1.4], droop: [.35, .7], leaf: .5, fluff: .25, hang: .8, n: 40, w: .015 })) parts.push({ g, m: M.leafGeo }); }
  return multi(parts); });
MODELS.schefflera = [0, 1].map(() => { const S = new Strip(), parts = [], H = R(3.2, 4.6);
  for (let k = 0; k < 4; k++) { const t = trunkGeo(H * .7, .06, .03, R(-.12, .12)); t.rotateY(k * 1.6); parts.push({ g: t, m: M.washTrunk }); }
  for (let k = 0; k < 230; k++) { const d = new THREE.Vector3(R(-1, 1), R(-1, 1), R(-1, 1)).normalize(), q = R(.65, 1), c = new THREE.Vector3(d.x * 1.35 * q, H * .56 + d.y * H * .44 * q, d.z * 1.35 * q), yaw = R(0, 6.28), v = rnd() * .5;
    for (let i = 0; i < 8; i++) { const a = yaw + i * .785, ax = new THREE.Vector3(Math.cos(a), -.35, Math.sin(a)).normalize(), sd = new THREE.Vector3(-Math.sin(a), 0, Math.cos(a)), l = R(.2, .28), w = l * .2, n = d.clone().add(new THREE.Vector3(0, .8, 0)).normalize(), p = (u, z) => c.clone().addScaledVector(ax, u).addScaledVector(sd, z);
      S.quad([p(.03, 0), p(l * .6, w), p(l, 0), p(l * .6, -w)], [n, n, n, n], [[.1, v], [.5, v], [1, v], [.5, v]]); } }
  parts.push({ g: S.build(), m: M.bushGeo }); return multi(parts); });
MODELS.clump = (() => { const S = new Strip();
  for (let k = 0; k < 70; k++) { const a = R(0, 6.28), L = R(.45, .8), e = R(.5, 1.35), dr = R(.4, .9), v = R(.3, 1), dx = Math.cos(a), dz = Math.sin(a), r = R(0, .1), w = .018;
    const at = t => new THREE.Vector3(dx * (r + t * L * Math.cos(e)), t * L * Math.sin(e) - dr * L * t * t * .6, dz * (r + t * L * Math.cos(e))), up = new THREE.Vector3(dx * .3, 1, dz * .3).normalize();
    for (let i = 0; i < 4; i++) { const A = at(i / 4), B = at((i + 1) / 4), wa = w * (1 - i / 4.4), wb = w * (1 - (i + 1) / 4.4), o = (P, q) => P.clone().add(new THREE.Vector3(-dz * q, 0, dx * q));
      S.quad([o(A, wa), o(A, -wa), o(B, -wb), o(B, wb)], [up, up, up, up], [[i / 4, v], [i / 4, v], [(i + 1) / 4, v], [(i + 1) / 4, v]]); } }
  return multi([{ g: S.build(), m: M.bushGeo }]); })();
MODELS.lounger = multi(""")
# gęste nasadzenia: wyspy, ogrody w podkowach, pasy przy skrzydłach, tło za plażą
sub('// krzewy (kępy liści)', r"""{ const UL = { areca: [], schefflera: [], clump: [], bush: [], coconut: [], washingtonia: [] }, put = (k, x, y, s) => UL[k].push({ x, y, s });
  const fill = (ring, n, k, gap, ok, s0, s1) => { const bb = bbox(ring), own = []; let i = 0, t = 0;
    while (i < n && t++ < n * 60) { const x = R(bb.x0, bb.x1), y = R(bb.y0, bb.y1); if (!pip(x, y, ring) || !ok(x, y) || own.some(o => (o[0] - x) ** 2 + (o[1] - y) ** 2 < gap * gap)) continue; own.push([x, y]); put(k, x, y, R(s0, s1)); i++; } };
  for (const isl of [iC, iM, iE]) { const rim = isl === iE ? 99 : 2.0, band = (a, b) => (x, y) => { const d = nearest(x, y, isl.ring).d; return d > a && d < Math.min(b, rim); };
    const per = ringParam(isl.ring).at(-1), E1 = isl === iE ? 1 : 0;
    for (const s of sampleRing(offsetRing(isl.ring, -.65), .62)) if (rnd() < .6) put('clump', s.x, s.y, R(.8, 1.25));
    fill(isl.ring, Math.round(per * 1.1), 'bush', .75, band(.75, 2.4), .6, 1.15);
    fill(isl.ring, E1 ? 16 : Math.round(per / 4.5), 'areca', 1.5, band(1.1, 99), .8, 1.3);
    if (E1) fill(isl.ring, 7, 'schefflera', 2.0, band(1.6, 99), .75, 1.1); }
  for (const gr of GARDENS) { const ok = (x, y) => isFree(x, y, 1.6, 1.6);
    fill(gr, 70, 'areca', 2.1, ok, .9, 1.6); fill(gr, 34, 'schefflera', 2.8, ok, .7, 1.15); fill(gr, 150, 'bush', 1.1, ok, .8, 1.5); fill(gr, 140, 'clump', .8, ok, .9, 1.5); }
  for (const st of [[[-64, -134], [-57.5, -134], [-57.5, -73], [-64, -73]], [[51, -138], [63.4, -138], [63.4, -83], [51, -83]]]) { const ok = (x, y) => isFree(x, y, 1.0, 3.2);
    fill(st, 34, 'areca', 2.2, ok, 1, 1.7); fill(st, 16, 'schefflera', 3, ok, .8, 1.2); fill(st, 80, 'bush', 1.2, ok, .9, 1.5); fill(st, 16, 'coconut', 3.2, ok, .8, 1.1); }
  for (const l of ['areca', 'schefflera']) for (const q of UL[l]) taken.push([q.x, q.y]);
  const back = [[-125, -190], [105, -190], [105, -157], [-125, -157]];
  fill(back, 90, 'coconut', 3.5, () => true, .7, 1.15); fill(back, 30, 'washingtonia', 5, () => true, .7, 1); fill(back, 110, 'schefflera', 2.4, (x, y) => y > -172, 1, 1.5); fill(back, 60, 'areca', 2.4, (x, y) => y > -168, 1.2, 2);
  for (const k of Object.keys(UL)) { const ms = [].concat(MODELS[k]); ms.forEach((m, vi) => instanced(m, UL[k].filter((_, i) => i % ms.length === vi))); } }

// krzewy (kępy liści)""")
# żywopłot za plażą ma ok. 1,8 m wysokości i jest zwarty (zdj. 08)
sub("for (let x = -53; x < 46; x += 1.1) list.push({ x, y: -152.0 + R(-.2, .2), s: R(1.0, 1.2), color: tint() });",
    "for (let x = -60; x < 60; x += .75) list.push({ x, y: -152.2 + R(-.25, .25), s: R(1.35, 1.6), color: tint() });")
# pomosty ze szklaną balustradą (zdj. 12) i wolne przejścia
sub("const D = new THREE.Object3D();", r'''const BR = window.POMOSTY;
// wolne dojście do wody na osi alei od lobby
const onAlley = p => Math.abs(p.x) < 2.2 && p.y > -104 && p.y < -84;
const nearBridge = p => onAlley(p) || BR.bridges.some(({ a, b }) => nearest(p.x, p.y, [a, b]).d < 1.7);
for (const { a, b } of BR.bridges) { const L = dist2(a, b), yaw = Math.atan2(b[1] - a[1], b[0] - a[0]), W = BR.width_m, place = g => { g.rotateY(yaw); g.translate((a[0] + b[0]) / 2, -LOWH, -(a[1] + b[1]) / 2); return g; };
  const deck = []; for (let x = -L / 2 + .07; x < L / 2; x += .145) { const g = box(.135, .04, W, x, .28 + R(-.003, .003), 0), uv = g.attributes.uv, ou = R(0, 2); for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * .135 + ou, uv.getY(i) * W); deck.push(place(g)); }
  add(mergeGeometries(deck), M.deck, { cast: true });
  add(place(box(L, .05, W, 0, .235, 0)), M.darkWood, { cast: true });
  for (const z of [-W / 2 + .06, W / 2 - .06]) add(place(box(L, .22, .12, 0, .12, z)), M.darkWood, { cast: true });
  const n = Math.max(1, Math.round(L / 1.3)), st = L / n, posts = [], gl = [];
  for (const z of [-W / 2 - .02, W / 2 + .02]) for (let k = 0; k <= n; k++) { posts.push(place(box(.06, 1.2, .06, -L / 2 + k * st, .72, z)));
    if (k < n) { const g = new THREE.PlaneGeometry(st - .12, .95); g.translate(-L / 2 + (k + .5) * st, .82, z); gl.push(place(g)); } }
  add(mergeGeometries(posts), M.steel, { cast: true }); add(mergeGeometries(gl), M.glass); }
const D = new THREE.Object3D();''')
sub("function instanced(model, list, { cast = true } = {}) { if (!list.length) return null;",
    "function instanced(model, list, { cast = true } = {}) { list = list.filter(p => p.z !== undefined || !nearBridge(p)); if (!list.length) return null;")
sub("  instanced(MODELS.lounger, L); instanced(MODELS.umbrellaWhite, UW);",
    "  instanced(MODELS.umbrellaClosed, L.filter((p, i) => p.y > -138 && i % 4 === 0).map(p => ({ x: p.x + .6, y: p.y, s: 1 })));\n  instanced(MODELS.lounger, L); instanced(MODELS.umbrellaWhite, UW);")
sub('window.SITE_DATA = ', 'window.POMOSTY = ' + json.dumps(bridges) + '; window.LAGOON_DEPTH = 1.5; window.SITE_DATA = ')
# --- strefa 2: budynki (Scripts/budynki.js) ---
sub("M.oak = std(", "M.milk = std({ color: 0xbccfc2, roughness: 0.25, side: THREE.DoubleSide });\n"
    "M.pergola = pbr('weathered_planks', 1.0, { color: 0x7a543c });\nM.darkGlass = std({ color: 0x20282b, roughness: 0.08, side: THREE.DoubleSide });\nM.oak = std(")
sub("gr.addColorStop(0, '#53646e'); gr.addColorStop(1, '#27323a');", "gr.addColorStop(0, '#8fa5a2'); gr.addColorStop(1, '#62777a');")
sub("g.fillStyle = 'rgba(236,230,214,.9)'; g.fillRect(14, 12, 70, 238); g.fillStyle = 'rgba(0,0,0,.08)'; for (let x = 18; x < 84; x += 9) g.fillRect(x, 12, 3, 238);",
    "g.fillStyle = 'rgba(226,232,224,.62)'; g.fillRect(10, 10, 92, 238); g.fillRect(134, 10, 112, 238); g.fillStyle = 'rgba(40,60,60,.16)'; for (let x = 14; x < 246; x += 9) g.fillRect(x, 10, 3.5, 238);")
sub("g.fillStyle = '#9aa1a3'; g.fillRect(0, 0, 256, 8);", "g.fillStyle = '#f1f1ec'; g.fillRect(0, 0, 256, 8);")
# ściana i taras każdego piętra są cofnięte od końca skrzydła (zdj. 12); balkony niższych pięter głębsze (zdj. 06)
sub("const DIV = [], WINS = []", """const W_END = [2.5, 4.2, 7.9, 11.6, 19.0], T_END = [0, 0, 3.9, 7.6, 11.3], BALC = [0, 2.4, 1.95, 1.5, 1.5];
function foot(cl, e, w) { const ss = [e, ...cl.cum.filter(s => s > e + .05 && s < cl.len - e - .05), cl.len - e];
  return ccw([...ss.map(s => at(cl, s, w)), ...ss.map(s => at(cl, s, -w)).reverse()].map(p => [p[0], p[1]])); }
const DIV = [], WINS = []""")
sub("const core = offsetRing(b.ring, -DEPTH), cum = ringParam(core), total = cum[cum.length - 1];",
    "const cores = W_END.map(e => foot(cl, e, cl.hc)), cums = cores.map(ringParam), core = cores[0], cum = cums[0];")
sub("const cg = (sa, sb, side, f, h) => { const p1", "const cg = (sa, sb, side, f, h) => { const core = cores[f], cum = cums[f], total = cum[cum.length - 1], p1")
sub("INT.push({ b, cl,", "INT.push({ cores, cums, b, cl,")
a = src.index("for (const I of INT) { const b = I.b, core = I.core, slabs = []")
b = src.index("// --- wnętrza ---", a)
src = src[:a] + (ROOT / 'Scripts/budynki.js').read_text(encoding='utf-8') + (ROOT / 'Scripts/pasaz.js').read_text(encoding='utf-8') + (ROOT / 'Scripts/dolny.js').read_text(encoding='utf-8').replace('for (const [m, gs] of LG) add(', (ROOT / 'Scripts/foodmarket.js').read_text(encoding='utf-8') + (ROOT / 'Scripts/recepcja.js').read_text(encoding='utf-8') + '\nfor (const [m, gs] of LG) add(', 1) + src[b:]
sub("instanced(MODELS.divider, DIV);", "placeShell(); placePassage(); placeLower(); placeFood(); placeLobby();")
# pasaż: strefy na parterze (restauracja, sklepy) i otwory w ścianach pod przeszklenia
sub("const DIV = [], WINS = []", """function pasZones(cl, isMP, sL) { const S = u => isMP ? u : cl.len - u, U = s => isMP ? s : cl.len - s, uL = U(sL);
  const ub = [...new Set(bays(cl, -1).flatMap(b => [U(b.s0), U(b.s1)]).map(u => +u.toFixed(3)))].sort((a, b) => a - b).filter((u, i, r) => !i || u - r[i - 1] > .1);
  const snap = v => ub.reduce((q, u) => Math.abs(u - v) < Math.abs(q - v) ? u : q), r0 = W_END[0], r1 = snap(31), sh0 = snap(46), sh1 = Math.max(...ub.filter(u => u < uL - 6.6));
  const front = isMP ? ub[ub.indexOf(r1) - 1] : r1;       // ostatnie przęsło Kokoro to pełna ściana z szyldem
  return { S, U, ub, r0, r1, front, sh0, sh1, has: s => { const u = U(s); return (u > r0 - .05 && u < r1 + .05) || (u > sh0 - .05 && u < sh1 + .05); } }; }
const DIV = [], WINS = []""")
sub("for (const e of ents) cg(e.s - HALL, e.s + HALL, e.side, 0, 2.8);", """for (const e of ents) cg(e.s - HALL, e.s + HALL, e.side, 0, 2.8);
  const pas = pasZones(cl, isMP, sL); for (const [a, b] of [[pas.r0 + .02, pas.front], [pas.sh0, pas.sh1]]) cg(pas.S(a), pas.S(b), -1, 0, 2.8);
  { const core = cores[0], cum = cums[0], q = o => { const p = at(cl, pas.S(pas.r0), -o); return projectRing(core, cum, p[0], p[1]); }, [a, b] = [q(3.85), q(8.55)].sort((x, y) => x - y);   // szyby od strony laguny
    if (b - a > 6) throw new Error('zły otwór w szczycie'); gaps[0].push({ a, b, g0: 0, g1: 2.65 }); }""")
sub("INT.push({ cores,", "INT.push({ pas, cores,")
sub("const p = at(cl, s, side * (CORR - 0.02)); IL.doors", "if (f === 0 && side === -1 && I.pas.has(s)) continue; const p = at(cl, s, side * (CORR - 0.02)); IL.doors")
# korytarze kończą się tam, gdzie kończy się piętro
sub("zones[f].push(corr); G.fc", "const ef = W_END[f] + .15, corr = foot(cl, ef, CORR); zones[f].push(corr); G.fc")
sub("G.wall.push(wallCL(cl, side, CORR, y, yc, gaps));", "G.wall.push(wallCL(cl, side, CORR, y, yc, gaps, ef, cl.len - ef));")
sub("for (let s = 1.2; s < cl.len - 1; s += BAY)", "for (let s = ef + 1.2; s < cl.len - ef - 1; s += BAY)")
sub("for (const s of [0, cl.len]) G.wall", "for (const s of [ef, cl.len - ef]) G.wall")
sub("for (let s = 2; s < cl.len - 1; s += 4.5)", "for (let s = ef + 2; s < cl.len - ef - 1; s += 4.5)")
# --- strefa 4: recepcje w łukach obu budynków (Scripts/recepcja.js); parter bez pokoi; przejazd między budynkami bez szklanego lobby ---
sub("const ents = [{ s: sL, side: sideL, door, kind: 'lobby' }, { s: cl.apexS, side: 1, kind: 'ogród' }];", "const ents = [{ s: cl.apexS, side: 1, kind: 'ogród' }];")
sub("rooms.push({ s0: e.s + ds - BAY / 2, s1: e.s + ds + BAY / 2, side });", "if (!(side < 0 && inLobbyS({ cl, isMP }, e.s + ds, 2.5))) rooms.push({ s0: e.s + ds - BAY / 2, s1: e.s + ds + BAY / 2, side });")
sub("for (let f = 0; f < 5; f++) for (const r of rooms) cg(", "for (let f = 1; f < 5; f++) for (const r of rooms) cg(")
sub("INT.push({ pas, cores,", """{ const LS = lobbySpan({ cl, isMP }); for (let f = 0; f < 5; f++) { const n0 = gaps[f].length; cg(LS.s0 + .02, LS.s1 - .02, -1, f, 60); for (const g of gaps[f].slice(n0)) g.g0 = -60; } }   // fasada lobby od ulicy: Scripts/recepcja.js
  INT.push({ pas, cores,""")
sub("G.fc.push(flatGeo(ccw(corr), y + 0.012)); G.ceil.push(flatGeo(ccw(corr), yc));",
    "for (const rs of f ? [[corr]] : cutLobby(I, corr, 'all')) { G.fc.push(flatGeo(ccw(rs[0]), y + 0.012, rs.slice(1))); G.ceil.push(flatGeo(ccw(rs[0]), yc, rs.slice(1))); }")
sub("const gaps = ents.filter(e => e.side === side).map(e => ({ a: e.s - HALL, b: e.s + HALL, g0: y, g1: yc }))",
    "const gaps = ents.filter(e => e.side === side && !f).map(e => ({ a: e.s - HALL, b: e.s + HALL, g0: y, g1: yc })).concat(!f || side < 0 ? [{ a: lobbySpan(I).s0, b: lobbySpan(I).s1, g0: y - 1, g1: yc + 1 }] : [])")
sub("// zamknięte drzwi pokoi", "// zamknięte drzwi pokoi (parter bez pokoi)\n        if (!f || (side < 0 && inLobbyS(I, s, .8))) continue;")
sub("for (let s = ef + 2; s < cl.len - ef - 1; s += 4.5) { const p = at(cl, s);", "for (let s = ef + 2; s < cl.len - ef - 1; s += 4.5) { if (!f && inLobbyS(I, s, .4)) continue; const p = at(cl, s);")
sub("for (const e of ents) { const out = f === 0 ? cl.halfW + 0.05 : cl.hc - 0.05;", "for (const e of ents) { if (f) continue; const out = f === 0 ? cl.halfW + 0.05 : cl.hc - 0.05;")
sub("for (const [sx, dir] of [[e.s - HALL + 0.03, 1], [e.s + HALL - 0.03, -1]]) {", "for (const [sx, dir] of []) {")
sub("for (const r of rooms) { const sm = (r.s0 + r.s1) / 2;", "for (const r of rooms) { if (!f) continue; const sm = (r.s0 + r.s1) / 2;")
sub("roomTP(TPI, 2, 2,", "roomTP(TPI, 1, 2,")   # od strony ulicy w lobby nie ma już pokoi
a = src.index("// lobby z recepcją (wg g02"); b = src.index("// pawilony i altany pod strzechą", a)
src = src[:a] + """// przejazd między budynkami: ośmiokątne zadaszenie nad czerwonym brukiem (g07, tylko podgląd) – ZASTĘPCZE; recepcje są w budynkach
const LOBBY_WALLS = [];
{ const bb = LOBBY, cx = bb.cx, cy = bb.cy, R8 = Math.min(bb.w, bb.h) / 2 - .3;
  add(flatGeo(byName('Lobby / wejscie').ring, 0.015), M.terracotta);
  for (let k = 0; k < 8; k++) { const a = (k + .5) * Math.PI / 4, c = new THREE.CylinderGeometry(.16, .16, 3.6, 12); c.translate(cx + Math.cos(a) * (R8 - .4), 1.8, -(cy + Math.sin(a) * (R8 - .4))); add(c, M.white, { cast: true }); }
  const roof = new THREE.ConeGeometry(R8 + .8, 1.8, 8, 1, true); roof.rotateY(Math.PI / 8); roof.translate(cx, 4.5, -cy); add(roof, M.darkWood, { cast: true });
  const rim = new THREE.CylinderGeometry(R8 + .8, R8 + .8, .35, 8, 1, true); rim.rotateY(Math.PI / 8); rim.translate(cx, 3.5, -cy); add(rim, M.white, { cast: true });
  const ceil = new THREE.CircleGeometry(R8 + .8, 8); ceil.rotateX(Math.PI / 2); ceil.rotateY(Math.PI / 8); ceil.translate(cx, 3.66, -cy); add(ceil, M.ceil); }

""" + src[b:]
a = src.index("  // lobby: fotele, stoliki, rośliny w donicach"); b = src.index("instanced(MODELS.bush, PL2); }", a) + len("instanced(MODELS.bush, PL2); }")
src = src[:a] + " }" + src[b:]

# zamiast uruchamiać grę – eksport
end = src.index('applyQuality(SHOT ? 2 : 1);')
src = src[:end] + (ROOT / 'Scripts/unreal_eksport.js').read_text(encoding='utf-8') + '</script></body></html>'

# --podglad: oprócz eksportu szybkie obrazy pasażu z przeglądarki (podglad_*.png), do sprawdzenia geometrii bez Unreala
if '--podglad' in sys.argv:
    sub("await post('KONIEC', 'ok');", """await new Promise(r => setTimeout(r, 2500));
  scene.fog = null; for (const m of Object.values(M)) { m.polygonOffset = false; m.needsUpdate = true; } hemi.intensity = 1.6; sun.intensity = 2.5; sun.position.set(-60, 90, 130); sun.castShadow = false; scene.background = new THREE.Color(0x9cc4e8); renderer.toneMappingExposure = .8; renderer.setPixelRatio(1); renderer.setSize(1400, 850);
  const VW = { ogolny: [0, -90.5, 1.9, 0, -8, 75], schody: [0, -89, 1.7, 180, -18, 80], od_laguny: [5, -101, .85, -8, 4, 80], zejscie: [32.2, -88.9, .8, 272, -9, 66], dolna: [19, -87.7, -1.7, 285, 0, 85], przekroj: [50, -112, 14, -55, -14, 60], ogrod: [-45, -40, 1, 0, -4, 80], aquapark: [-104, -50, 4, 20, -8, 80], z_gory: [0, -8, 7.5, 180, -14, 75], sklepy: [0, -10, 1.7, 180, 6, 80], wloska_zewn: [1.2, -58, 1.7, 140, 2, 75], azjat_zewn: [-1.4, -46, 1.7, 205, 4, 70],
    wloska_wejscie: [0.5, -66, 1.7, 90, 0, 80], azjat_wejscie: [-0.5, -57, 1.7, 270, 0, 80], wloska_wn: [9, -77.5, 1.7, 20, -3, 85], azjat_wn: [-9, -77, 1.7, -20, -3, 85], plan: [0, -52, 95, 0, -89.9, 50],
    fm_wejscie: [0, -84.4, -1.7, 0, -4, 85], fm_stol: [6.3, -84.6, -2.2, 0, -3, 80], fm_bufet: [-1.2, -75.2, -1.7, 78, -6, 80], fm_kanapy: [-14, -73.2, -1.7, 250, -5, 85], fm_z_dziedzinca: [10, -89.2, -1.7, -15, 0, 80], ...Object.fromEntries(Object.entries(recViews()).map(([k, v]) => [k, [v[0], v[1], v[2] - (k.startsWith('sala_') ? 3.4 : 0), v[3], v[4], v[5]]])) };
  for (const [k, [x, y, z, az, pit, fov]] of Object.entries(VW)) { const c = new THREE.PerspectiveCamera(fov, 1400 / 850, .05, 900); c.rotation.order = 'YXZ'; c.position.set(x, z, -y); c.rotation.set(pit * Math.PI / 180, -az * Math.PI / 180, 0);
    renderer.render(scene, c); renderer.render(scene, c); await post('podglad_' + k + '.png', await canvasBlob(renderer.domElement)); }
  await post('KONIEC', 'ok');""")

# błąd składni lub wyjątek na stronie zgłaszamy od razu, bez czekania na limit czasu
src = src.replace('<head>', "<head><script>addEventListener('error', e => fetch('/zapis/BLAD', { method: 'POST', body: e.message + ' @' + e.lineno }))</script>", 1)
if '--zrodlo' in sys.argv:          # do szukania błędów: strona po wszystkich poprawkach
    (OUT / 'eksport.html').write_text(src, encoding='utf-8')
done = threading.Event()
error = []


class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def do_GET(self):
        if self.path.split('?')[0] == '/eksport.html':
            body = src.encode('utf-8')
            self.send_response(200)
            self.send_header('Content-Type', 'text/html; charset=utf-8')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        else:
            super().do_GET()

    def do_POST(self):
        name = pathlib.PurePosixPath(self.path).name
        body = self.rfile.read(int(self.headers['Content-Length']))
        self.send_response(200)
        self.send_header('Content-Length', '0')
        self.end_headers()
        if name == 'KONIEC':
            done.set()
        elif name == 'BLAD':
            error.append(body.decode('utf-8'))
            done.set()
        else:
            (OUT / name).write_bytes(body)
            print('  {} {} KB'.format(name, len(body) // 1024))


server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Handler, directory=str(ROOT / 'Web')))
threading.Thread(target=server.serve_forever, daemon=True).start()
browser = next(b for b in BROWSERS if pathlib.Path(b).exists())
with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as profile:
    log = open(OUT / 'przegladarka.log', 'w', encoding='utf-8')
    proc = subprocess.Popen([browser, '--headless=new', '--no-first-run', '--enable-logging=stderr', '--user-data-dir=' + profile,
                             'http://127.0.0.1:{}/eksport.html'.format(server.server_port)], stderr=log, stdout=log)
    ok = done.wait(240)
    proc.terminate()
    proc.wait()
if error or not ok:
    sys.exit('BŁĄD eksportu: ' + (error[0] if error else 'przekroczono czas, zobacz ' + str(OUT / 'przegladarka.log')))
print('Gotowe:', OUT)
