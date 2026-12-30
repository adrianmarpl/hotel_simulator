// Dopisywane przez Scripts/eksport_do_unreala.py na koniec modułu Web/src/resort.html (widzi jego zmienne).
// Każda para (geometria, materiał) -> osobna siatka w GLB; instancje i opis materiałów -> scene.json.
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
const post = (name, body) => fetch('/zapis/' + name, { method: 'POST', body });
const matName = new Map(Object.entries(M).map(([k, m]) => [m, k]));
const canvasBlob = c => new Promise(r => c.toBlob(r, 'image/png'));
async function exportAll() {
  const root = new THREE.Scene(), out = { meshes: [], materials: {} }, cache = new Map();
  const split = (geo, mats) => {                       // geometria z grupami -> części po materiale
    const key = geo.uuid + '|' + mats.map(m => matName.get(m)).join();
    if (cache.has(key)) return cache.get(key);
    const g = geo.index ? geo.toNonIndexed() : geo, n = g.attributes.position.count;
    const groups = g.groups.length && mats.length > 1 ? g.groups : [{ start: 0, count: n, materialIndex: 0 }];
    const byMat = new Map();
    for (const gr of groups) { const m = mats[gr.materialIndex]; if (!byMat.has(m)) byMat.set(m, []); byMat.get(m).push(gr); }
    const parts = [];
    for (const [m, grs] of byMat) { const mn = matName.get(m); if (!mn) continue;
      const o = new THREE.BufferGeometry();
      for (const [a, s] of [['position', 3], ['normal', 3], ['uv', 2]]) { const arr = [];
        for (const gr of grs) for (let i = gr.start * s; i < (gr.start + gr.count) * s; i++) arr.push(g.attributes[a].array[i]);
        if (a === 'uv') for (let i = 1; i < arr.length; i += 2) arr[i] = 1 - arr[i];       // Unreal: V w dół
        o.setAttribute(a, new THREE.Float32BufferAttribute(arr, s)); }
      const name = `S${String(root.children.length).padStart(3, '0')}_${mn}`, mesh = new THREE.Mesh(mergeVertices(o), new THREE.MeshStandardMaterial({ name: mn }));
      mesh.name = name; mesh.geometry.name = name; root.add(mesh); parts.push({ name, mat: mn }); }
    cache.set(key, parts); return parts; };
  const E = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(), eu = new THREE.Euler();
  scene.traverse(o => { if (!o.isMesh) return; const mats = Array.isArray(o.material) ? o.material : [o.material];
    if (o.userData.mover) { for (const part of split(o.geometry, mats))       // winda: osobny aktor w punkcie obrotu, ruch z scene.json 'movers'
        out.meshes.push({ ...part, shadow: o.castShadow, instances: [[o.position.x, o.position.z, o.position.y, 0, 1, 1, 1].map(v => +v.toFixed(4))], mover: o.userData.mover }); return; }
    const inst = []; if (o.isInstancedMesh) for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, E); E.decompose(p, q, s);
        let flip = 1; if (E.determinant() < 0) flip = -1;
        eu.setFromRotationMatrix(E, 'YXZ'); const c = E.elements, yaw = Math.atan2(c[8], c[10]);   // obrót tylko wokół pionu
        const sx = Math.hypot(c[0], c[1], c[2]) * flip;
        inst.push([p.x, p.z, p.y, -yaw * 180 / Math.PI, sx, Math.hypot(c[8], c[9], c[10]), Math.hypot(c[4], c[5], c[6])].map(v => +v.toFixed(4))); }
    for (const part of split(o.geometry, mats)) out.meshes.push({ ...part, shadow: o.castShadow, instances: o.isInstancedMesh ? inst : null }); });
  const lin = c => [c.r, c.g, c.b].map(v => +v.toFixed(4));
  for (const [m, k] of matName) { const u = m.userData, d = { color: lin(m.color), rough: m.roughness, metal: m.metalness, opacity: m.transparent ? m.opacity : 1,
      masked: m.alphaTest > 0, twoSided: m.side === THREE.DoubleSide, tex: u.tex ?? null, meters: u.meters ?? null, wind: u.wind ?? 0, caustics: !!u.caustics,
      emissive: m.emissiveIntensity > 0 ? lin(m.emissive).map(v => v * m.emissiveIntensity) : null, canvas: false };
    if (!u.tex && m.map?.image instanceof HTMLCanvasElement) { d.canvas = true; const src = m.map.image, [c, g] = cnv(src.width, src.height);
      g.fillStyle = '#47702f'; g.fillRect(0, 0, c.width, c.height); g.drawImage(src, 0, 0); await post(`T_${k}_c.png`, await canvasBlob(c));
      if (d.masked) { const sd = src.getContext('2d').getImageData(0, 0, src.width, src.height); for (let i = 0; i < sd.data.length; i += 4) { sd.data[i] = sd.data[i + 1] = sd.data[i + 2] = sd.data[i + 3]; sd.data[i + 3] = 255; }
        g.putImageData(sd, 0, 0); await post(`T_${k}_a.png`, await canvasBlob(c)); } }
    out.materials[k] = d; }
  { const N = 256, [c, g] = cnv(N, N), id = g.createImageData(N, N); id.data.set(WATER_N.image.data); g.putImageData(id, 0, 0); await post('T_water_n.png', await canvasBlob(c)); }
  // kaustyka: promienie słońca załamane na losowej, kafelkującej się powierzchni wody i zliczone na dnie
  { const N = 512, M2 = 1792, T2 = Math.PI * 2, W = [], acc = new Float32Array(N * N); let curv = 0;
    while (W.length < 22) { const fx = Math.round(R(-6, 6)), fy = Math.round(R(-6, 6)), f = Math.hypot(fx, fy); if (f < 1.5) continue; const am = R(.6, 1) / Math.pow(f, 2.2); W.push([fx, fy, R(0, T2), am]); curv += (am * (T2 * f) ** 2) ** 2 / 2; }
    const k = .62 / Math.sqrt(curv);
    for (let j = 0; j < M2; j++) for (let i = 0; i < M2; i++) { const x = i / M2, y = j / M2; let gx = 0, gy = 0;
      for (const w of W) { const q = w[3] * T2 * Math.cos(T2 * (w[0] * x + w[1] * y) + w[2]); gx += q * w[0]; gy += q * w[1]; }
      const px = ((x - k * gx) % 1 + 1) % 1 * N, py = ((y - k * gy) % 1 + 1) % 1 * N, ix = Math.floor(px), iy = Math.floor(py), u = px - ix, v = py - iy, X = (ix + 1) % N, Y = (iy + 1) % N, x0 = ix % N, y0 = iy % N;
      acc[y0 * N + x0] += (1 - u) * (1 - v); acc[y0 * N + X] += u * (1 - v); acc[Y * N + x0] += (1 - u) * v; acc[Y * N + X] += u * v; }
    const mean = (M2 / N) ** 2, [c, g] = cnv(N, N), id = g.createImageData(N, N);
    for (let i = 0; i < N * N; i++) { id.data[i * 4] = id.data[i * 4 + 1] = id.data[i * 4 + 2] = Math.min(255, acc[i] / mean * 255 / 5); id.data[i * 4 + 3] = 255; }   // 0,2 = średnie oświetlenie
    g.putImageData(id, 0, 0); await post('T_caustics.png', await canvasBlob(c)); }
  const glb = await new GLTFExporter().parseAsync(root, { binary: true }); await post('resort.glb', new Blob([glb]));
  out.lights = PASL; out.routes = PAST; out.water = WATERS.map(w => ({ name: w.name, kind: w.kind }));
  out.movers = MOVERS; out.lifts = LIFTS; out.views = recViews();
  await post('scene.json', JSON.stringify(out)); await post('KONIEC', 'ok'); }
exportAll().catch(e => post('BLAD', String(e.stack || e)));
