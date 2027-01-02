// 3D scenes for the Circulatory System chapter: blood cells, blood vessels, and clot formation.
// Same shape as the classroom scenes: { scene, views, anchors, labelsFor(view), apply(show), update(t), info() }.
import * as THREE from 'three';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const C = c => new THREE.Color(c);
const smooth = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
const rnd = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
function lights(scene, env) {
  scene.environment = env; scene.environmentIntensity = 0.55;
  scene.add(new THREE.HemisphereLight(0xfff4ee, 0x43484f, 0.85));
  const k = new THREE.DirectionalLight(0xfff1e6, 2.3); k.position.set(2.5, 3, 3.5); scene.add(k);
  const r = new THREE.DirectionalLight(0xdfe9ff, 1.2); r.position.set(-3, 1.5, -2.5); scene.add(r);
}
const wet = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.38, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.15, sheen: 0.2, sheenColor: C(0xffb0a0), ...o });
const clear = (color, opacity, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.25, metalness: 0, transparent: true, opacity, depthWrite: false, clearcoat: 1, clearcoatRoughness: 0.08, side: THREE.DoubleSide, ...o });
function rbcGeometry(r = 0.35, phi = Math.PI * 2) {       // biconcave disc: thick rim, thin dimpled centre
  const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24, x = r * t; const h = r * 0.28 * (0.38 + 0.62 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.08) * 0.5 + 0.0), 1.0) * (1 - Math.pow(t, 8))) + 0.004; pts.push(new THREE.Vector2(x, h)); }
  for (let i = 24; i >= 0; i--) { const p = pts[i]; pts.push(new THREE.Vector2(p.x, -p.y)); }
  const g = new THREE.LatheGeometry(pts, 48, 0, phi); g.computeVertexNormals(); return g;
}
const lumpySphere = (r, amt, seed = 1, detail = 4) => { const g = new THREE.IcosahedronGeometry(r, detail), p = g.attributes.position, v = V();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = Math.sin(v.x * 17 / r * 0.3 + seed) * Math.sin(v.y * 19 / r * 0.3 + seed * 2) * Math.sin(v.z * 23 / r * 0.3 + seed * 3); v.multiplyScalar(1 + amt * n); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g; };

// =============================================== BLOOD CELLS ===============================================
export function cellsScene(env) {
  const scene = new THREE.Scene(); lights(scene, env);
  // Settled blood in a test tube: plasma on top, a thin pale layer of white cells and platelets, red cells below
  const tube = new THREE.Group(); tube.position.set(-2.3, 0, 0); scene.add(tube);
  const glass = clear(0xeaf2f7, 0.22, { roughness: 0.05 });
  const tubeProf = []; for (let i = 0; i <= 12; i++) { const a = Math.PI / 2 * (i / 12); tubeProf.push(new THREE.Vector2(0.3 * Math.sin(a), -0.85 - 0.3 * Math.cos(a))); } tubeProf.push(new THREE.Vector2(0.3, 1.1));
  tube.add(new THREE.Mesh(new THREE.LatheGeometry(tubeProf, 48), glass));
  const fill = (y0, y1, color, o = {}) => { const prof = [];
    if (y0 <= -0.85) for (let i = 0; i <= 12; i++) { const a = Math.PI / 2 * (i / 12); prof.push(new THREE.Vector2(0.285 * Math.sin(a), -0.85 - 0.285 * Math.cos(a))); }
    else prof.push(new THREE.Vector2(0, y0), new THREE.Vector2(0.285, y0));
    prof.push(new THREE.Vector2(0.285, y1), new THREE.Vector2(0, y1)); const m = new THREE.Mesh(new THREE.LatheGeometry(prof, 48), wet(color, o)); tube.add(m); return m; };
  fill(-1.2, -0.12, 0x9c1b1b, { roughness: 0.3 });                      // red cells (40–45 %)
  fill(-0.12, -0.08, 0xf2eee4);                                         // white cells and platelets
  fill(-0.08, 0.9, 0xf2cf6a, { transparent: true, opacity: 0.82, transmission: 0.2 });     // plasma (55–60 %)
  // Red blood cells: a tumbling group, and one cut in half to show the thin middle
  const rbcMat = wet(0xc42222, { roughness: 0.32, sheen: 0.4 });
  const rbcs = Array.from({ length: 9 }, (_, i) => { const m = new THREE.Mesh(rbcGeometry(0.2), rbcMat);
    m.position.set((rnd() - 0.5) * 1.3, (rnd() - 0.5) * 1.0, (rnd() - 0.5) * 0.6); m.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6); m.userData.s = V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(0.6); scene.add(m); return m; });
  const halfRbc = new THREE.Mesh(rbcGeometry(0.42, Math.PI), wet(0xc42222, { side: THREE.DoubleSide })); halfRbc.position.set(0.15, -0.05, 0.6); halfRbc.rotation.set(0.25, -0.6, 0); scene.add(halfRbc);
  const platelets = Array.from({ length: 6 }, (_, i) => { const m = new THREE.Mesh(lumpySphere(0.05, 0.35, i + 1, 2), wet(0xd9b77a)); m.scale.set(1.3, 0.6, 1); m.position.set(0.9 + (rnd() - 0.5) * 0.5, -0.7 + (rnd() - 0.5) * 0.3, 0.2 + rnd() * 0.3); scene.add(m); return m; });
  // Five kinds of white blood cells, stained as under the microscope: clear cytoplasm with the nucleus inside
  const cyto = (c, op = 0.5) => clear(c, op, { roughness: 0.3, clearcoat: 0.6 });
  const nucMat = c => wet(c, { roughness: 0.5, clearcoat: 0.4 });
  const granules = (parent, n, r, color, size = 0.018) => { const g = new THREE.InstancedMesh(new THREE.SphereGeometry(size, 8, 6), new THREE.MeshStandardMaterial({ color, roughness: 0.5 }), n);
    const M = new THREE.Matrix4(); for (let i = 0; i < n; i++) { const v = V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize().multiplyScalar(r * Math.cbrt(rnd())); M.makeTranslation(v.x, v.y, v.z); g.setMatrixAt(i, M); } parent.add(g); };
  const wbcs = {};
  const cell = (name, x, r, body) => { const g = new THREE.Group(); g.position.set(x, 0, 0); scene.add(g); g.add(new THREE.Mesh(lumpySphere(r, 0.05, x * 3, 4), cyto(body))); wbcs[name] = g; return g; };
  const WX = 2.2;
  { const g = cell('neutrophil', WX, 0.36, 0xe9d6e6);          // lobed nucleus (3–4 lobes) + fine granules
    [[-0.12, 0.05, 0], [0.0, -0.08, 0.04], [0.13, 0.04, -0.02], [0.05, 0.14, 0.02]].forEach(p => { const m = new THREE.Mesh(lumpySphere(0.085, 0.15, p[0] * 20, 3), nucMat(0x5b2d7a)); m.position.set(...p); g.add(m); });
    granules(g, 70, 0.32, 0xc9a2c9, 0.012); }
  { const g = cell('eosinophil', WX + 1.0, 0.36, 0xf3dede);    // two-lobed nucleus + large red granules
    [[-0.1, 0.04, 0], [0.1, -0.02, 0]].forEach(p => { const m = new THREE.Mesh(lumpySphere(0.1, 0.12, p[0] * 30, 3), nucMat(0x5a3275)); m.position.set(...p); g.add(m); });
    granules(g, 90, 0.32, 0xd23c3c, 0.02); }
  { const g = cell('basophil', WX + 2.0, 0.33, 0xe4e0f2);      // large faint nucleus hidden by dark blue granules
    const m = new THREE.Mesh(lumpySphere(0.16, 0.2, 5, 3), nucMat(0x6e5aa8)); g.add(m); granules(g, 80, 0.3, 0x23236b, 0.024); }
  { const g = cell('lymphocyte', WX + 2.9, 0.24, 0xdbe6f4);    // smallest; one big round nucleus
    const m = new THREE.Mesh(lumpySphere(0.19, 0.04, 2, 3), nucMat(0x3b2f8f)); m.position.x = 0.02; g.add(m); }
  { const g = cell('monocyte', WX + 3.9, 0.42, 0xe3e3ef);      // largest; kidney-shaped nucleus
    const k = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.08, 20, 40, Math.PI * 1.25), nucMat(0x4c3a8a)); k.rotation.z = 0.9; g.add(k); }
  const views = {
    tube: { dir: V(0.15, 0.05, 1), center: V(-2.3, -0.1, 0), radius: 1.25 },
    rbc: { dir: V(0.1, 0.15, 1), center: V(0.2, -0.05, 0.1), radius: 0.95 },
    wbc: { dir: V(0, 0.1, 1), center: V(WX + 1.95, 0, 0), radius: 2.2 },
  };
  const anchors = {
    plasma: () => ({ p: V(-2.3 + 0.3, 0.45, 0), off: [120, -10] }), cells: () => ({ p: V(-2.3 + 0.3, -0.6, 0), off: [120, 10] }), buffy: () => ({ p: V(-2.3 + 0.3, -0.1, 0), off: [130, 0] }),
    rbc: () => ({ p: rbcs[0].position.clone(), off: [-90, -60] }), half: () => ({ p: halfRbc.position.clone().add(V(0.1, 0, 0)), off: [110, 60] }), platelet: () => ({ p: platelets[0].position.clone(), off: [90, 40] }),
    neutrophil: () => ({ p: wbcs.neutrophil.position.clone().add(V(0, 0.36, 0)), off: [0, -60] }), eosinophil: () => ({ p: wbcs.eosinophil.position.clone().add(V(0, -0.36, 0)), off: [0, 60] }),
    basophil: () => ({ p: wbcs.basophil.position.clone().add(V(0, 0.33, 0)), off: [0, -60] }), lymphocyte: () => ({ p: wbcs.lymphocyte.position.clone().add(V(0, -0.25, 0)), off: [0, 60] }),
    monocyte: () => ({ p: wbcs.monocyte.position.clone().add(V(0, 0.42, 0)), off: [0, -60] }),
  };
  const labelsFor = (view, show = {}) => view === 'tube' ? [['plasma', 'Plasma (55–60%)'], ['buffy', 'White cells and platelets'], ['cells', 'Red cells (40–45%)']]
    : view === 'rbc' ? (show.cut ? [['half', 'Cut open: thin middle, no nucleus'], ['rbc', 'Red blood cell']] : [['rbc', 'Red blood cells: biconcave discs'], ['platelet', 'Platelets']])
    : [['neutrophil', 'Neutrophil'], ['eosinophil', 'Eosinophil'], ['basophil', 'Basophil'], ['lymphocyte', 'Lymphocyte'], ['monocyte', 'Monocyte']];
  let cut = false;
  function apply(show = {}) { cut = !!show.cut; halfRbc.visible = cut; }
  function update(t) {
    rbcs.forEach((m, i) => { m.rotation.x += m.userData.s.x * 0.01; m.rotation.y += m.userData.s.y * 0.01; m.position.y += Math.sin(t * 0.6 + i) * 0.0008; });
    halfRbc.rotation.y = -0.6 + 0.25 * Math.sin(t * 0.5);
    Object.values(wbcs).forEach((g, i) => { g.rotation.y = t * 0.25 + i; g.children[0].scale.setScalar(1 + 0.025 * Math.sin(t * 2 + i)); });
    platelets.forEach((m, i) => m.rotation.y = t * 0.5 + i);
  }
  return { scene, views, anchors, labelsFor, apply, update, info: () => null };
}

// =============================================== BLOOD VESSELS ===============================================
export function vesselsScene(env) {
  const scene = new THREE.Scene(); lights(scene, env);
  // A vessel as stacked layers, with a wedge cut away so the layers show
  const layerGeo = (rIn, rOut, L) => { const g = new THREE.LatheGeometry([new THREE.Vector2(rIn, -L / 2), new THREE.Vector2(rOut, -L / 2), new THREE.Vector2(rOut, L / 2), new THREE.Vector2(rIn, L / 2), new THREE.Vector2(rIn, -L / 2)], 64, 0.6, Math.PI * 2 - 1.2);
    g.rotateZ(Math.PI / 2); g.computeVertexNormals(); return g; };
  const vessel = (x, layers, L, lumenCol) => { const g = new THREE.Group(); g.position.set(x, 0.6, 0); scene.add(g);
    layers.forEach(([rIn, rOut, c]) => g.add(new THREE.Mesh(layerGeo(rIn, rOut, L), wet(c, { side: THREE.DoubleSide }))));
    const blood = new THREE.Mesh(new THREE.CylinderGeometry(layers[layers.length - 1][0] * 0.98, layers[layers.length - 1][0] * 0.98, L * 0.98, 40, 1, false, 0.6, Math.PI * 2 - 1.2), clear(lumenCol, 0.35));
    blood.rotation.z = Math.PI / 2; g.add(blood); return g; };
  // Artery: thick muscle + elastic layer, narrow lumen. Vein: thin wall, wide lumen, valve. Capillary: one cell thick.
  const artery = vessel(-1.4, [[0.34, 0.42, 0xe9dcc0], [0.2, 0.34, 0xb5382e], [0.17, 0.2, 0xf0c2b8]], 1.6, 0xc41f1f);
  const vein = vessel(0.2, [[0.38, 0.42, 0xe6dcc6], [0.33, 0.38, 0x7e4a78], [0.31, 0.33, 0xdcc3d3]], 1.6, 0x6a2a5a);
  const valveMat = wet(0xf0e4ec, { side: THREE.DoubleSide, transparent: true, opacity: 0.9 });
  const vflaps = [1, -1].map(s => { const f = new THREE.Mesh(new THREE.CircleGeometry(0.3, 20, 0, Math.PI), valveMat); f.position.set(0.15, 0, 0); f.rotation.set(0, Math.PI / 2, s > 0 ? 0 : Math.PI); vein.add(f); return f; });
  const capG = new THREE.Group(); capG.position.set(1.55, 0.6, 0); scene.add(capG);
  capG.add(new THREE.Mesh(layerGeo(0.075, 0.09, 1.6), wet(0xf2c8c0, { side: THREE.DoubleSide, transparent: true, opacity: 0.85 })));
  const rbcGeo = rbcGeometry(0.06), rbcMat = wet(0xc42222);
  const flowing = [[artery, 0.15, 18], [vein, 0.28, 22], [capG, 0.065, 8]].map(([g, r, n]) => Array.from({ length: n }, (_, i) => { const m = new THREE.Mesh(rbcGeo, rbcMat);
    m.userData = { x: rnd() * 1.6 - 0.8, y: (rnd() - 0.5) * r * (g === capG ? 0 : 1.2), z: (rnd() - 0.5) * r * (g === capG ? 0 : 1.2), g }; m.rotation.set(rnd() * 6, rnd() * 6, 0); g.add(m); return m; }));
  // Capillary bed: arteriole → network → venule, with tissue cells around and substances diffusing
  const bed = new THREE.Group(); bed.position.set(0, -1.3, 0); scene.add(bed);
  const tubeMat = c => wet(c, { roughness: 0.35 });
  const tube = (pts, r, c) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p))), 40, r, 12), tubeMat(c));
  bed.add(tube([[-2.2, 0.35, 0], [-1.6, 0.3, 0], [-1.2, 0.0, 0]], 0.09, 0xc0392b), tube([[1.2, 0.0, 0], [1.6, -0.3, 0], [2.2, -0.35, 0]], 0.1, 0x55559a));
  const capPaths = [];
  for (let i = 0; i < 6; i++) { const y = -0.45 + i * 0.18, pts = [[-1.2, 0, 0], [-0.7, y * 0.8, 0.05 * Math.sin(i)], [0, y + 0.04 * Math.sin(i * 2), 0.06 * Math.cos(i)], [0.7, y * 0.8, -0.04], [1.2, 0, 0]];
    const curve = new THREE.CatmullRomCurve3(pts.map(p => V(...p))); capPaths.push(curve);
    const g = new THREE.TubeGeometry(curve, 50, 0.028, 8), col = []; const P = g.attributes.position;
    for (let k = 0; k < P.count; k++) { const t = (P.getX(k) + 1.2) / 2.4, c = C(0xc0392b).lerp(C(0x55559a), Math.min(1, Math.max(0, t))); col.push(c.r, c.g, c.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); bed.add(new THREE.Mesh(g, wet(0xffffff, { vertexColors: true }))); }
  const tissueMat = clear(0xe8c7b0, 0.28, { roughness: 0.5 });
  for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(lumpySphere(0.13, 0.12, i + 3, 3), tissueMat); m.position.set(-0.9 + (i % 5) * 0.45, i < 5 ? 0.62 : -0.62, 0); bed.add(m); }
  const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.018, 8, 6), new THREE.MeshBasicMaterial({ toneMapped: false }), 80); dots.frustumCulled = false; bed.add(dots);
  const bedCells = Array.from({ length: 24 }, (_, i) => ({ c: i % 6, u: rnd() }));
  const bedRbc = new THREE.InstancedMesh(rbcGeometry(0.03), rbcMat, 24); bedRbc.frustumCulled = false; bed.add(bedRbc);
  const views = { all: { dir: V(0.25, 0.25, 1), center: V(0.05, 0.6, 0), radius: 1.75 }, bed: { dir: V(0, 0.15, 1), center: V(0, -1.3, 0), radius: 1.6 } };
  const anchors = {
    artery: () => ({ p: V(-1.4, 1.05, 0), off: [-60, -50] }), vein: () => ({ p: V(0.2, 1.05, 0), off: [40, -95] }), capillary: () => ({ p: V(1.55, 0.72, 0), off: [40, -70] }),
    muscle: () => ({ p: V(-1.4 + 0.8, 0.6 + 0.27, 0.12), off: [-140, 90] }), valve: () => ({ p: V(0.35, 0.6, 0.1), off: [70, 100] }), lumen: () => ({ p: V(0.2 + 0.8, 0.6, 0), off: [60, 110] }),
    arteriole: () => ({ p: V(-1.8, -1.0, 0), off: [-40, -60] }), venule: () => ({ p: V(1.8, -1.6, 0), off: [40, 60] }), caps: () => ({ p: V(0, -1.3 + 0.2, 0.06), off: [0, -140] }), tissue: () => ({ p: V(0.45, -1.3 - 0.62, 0), off: [110, 50] }),
  };
  const labelsFor = view => view === 'bed' ? [['arteriole', 'Arteriole'], ['caps', 'Capillaries: exchange with cells'], ['venule', 'Venule'], ['tissue', 'Tissue cells']]
    : [['artery', 'Artery: thick muscular wall, narrow lumen'], ['vein', 'Vein: thin wall, wide lumen'], ['capillary', 'Capillary: one cell thick'], ['valve', 'Valve in a vein']];
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  function apply() {}
  function update(t) {
    const beat = Math.pow(Math.max(0, Math.sin(t * 4.5)), 6);            // arteries: blood moves in spurts
    flowing.forEach((list, k) => list.forEach((m, i) => { const d = m.userData, sp = k === 0 ? 0.004 + 0.03 * beat : k === 1 ? 0.007 : 0.006;
      d.x += sp; if (d.x > 0.8) d.x -= 1.6; m.position.set(d.x, d.y, d.z); m.rotation.x += 0.02; }));
    artery.scale.set(1, 1 + 0.04 * beat, 1 + 0.04 * beat);
    vflaps.forEach((f, i) => f.rotation.x = (i ? -1 : 1) * (0.5 + 0.35 * Math.sin(t * 2)));
    bedCells.forEach((o, i) => { o.u = (o.u + 0.0035) % 1; const p = capPaths[o.c].getPointAt(o.u); e.set(t + i, t * 0.7, 0); q.setFromEuler(e); M.compose(p, q, V(1, 1, 1)); bedRbc.setMatrixAt(i, M); });
    bedRbc.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < 80; i++) { const ph = (t * 0.35 + i / 80) % 1, out = i % 2 === 0, c = capPaths[i % 6].getPointAt(out ? 0.15 + (i % 7) * 0.05 : 0.6 + (i % 7) * 0.05);
      const dir = c.y > 0 ? 1 : -1, y = out ? c.y + dir * ph * 0.5 : c.y + dir * (1 - ph) * 0.5;
      M.makeTranslation(c.x + (i % 3 - 1) * 0.05, y, c.z); dots.setMatrixAt(i, M); dots.setColorAt(i, C(out ? 0xe8433a : 0x6f8fd8)); }
    dots.instanceMatrix.needsUpdate = true; dots.instanceColor.needsUpdate = true;
  }
  return { scene, views, anchors, labelsFor, apply, update, info: () => null };
}

// =============================================== CLOTTING ===============================================
export function clotScene(env) {
  const scene = new THREE.Scene(); lights(scene, env);
  const L = 3.2, R = 0.5;
  // A blood vessel cut open along its length, with a tear in the wall
  const wallG = new THREE.CylinderGeometry(R, R, L, 80, 24, true, Math.PI * 0.05, Math.PI * 1.1); wallG.rotateZ(Math.PI / 2);
  const wallP = wallG.attributes.position;          // make a ragged tear in the middle of the back wall
  const wall = new THREE.Mesh(wallG, wet(0xb9463a, { side: THREE.DoubleSide, clearcoat: 0.9 })); wall.rotation.x = -Math.PI * 0.55; scene.add(wall);
  const tear = new THREE.Mesh(new THREE.CircleGeometry(0.22, 24), new THREE.MeshStandardMaterial({ color: 0x2b0f0f, roughness: 0.8, side: THREE.DoubleSide })); tear.scale.set(1.6, 0.7, 1); tear.position.set(0, R * 0.98, -0.05); tear.rotation.x = Math.PI / 2; scene.add(tear);
  const rbcGeo = rbcGeometry(0.07), rbcMat = wet(0xc42222), platMat = wet(0xe3c27a, { emissive: 0x3a2a00 });
  const N = 60, cells = Array.from({ length: N }, () => { const m = new THREE.Mesh(rbcGeo, rbcMat); m.userData = { x: rnd() * L - L / 2, y: (rnd() - 0.5) * R * 1.2, z: (rnd() - 0.5) * R * 1.2, trap: V((rnd() - 0.5) * 0.5, R * 0.75 + rnd() * 0.25, (rnd() - 0.5) * 0.3), caught: rnd() < 0.35, spin: rnd() * 6 }; scene.add(m); return m; });
  const plats = Array.from({ length: 26 }, (_, i) => { const m = new THREE.Mesh(lumpySphere(0.045, 0.4, i + 1, 2), platMat); m.userData = { x: rnd() * L - L / 2, y: (rnd() - 0.5) * R, z: (rnd() - 0.5) * R, plug: V((rnd() - 0.5) * 0.45, R * 0.88 + (rnd() - 0.5) * 0.08, (rnd() - 0.5) * 0.2) }; scene.add(m); return m; });
  // Fibrin threads that grow across the wound
  const fibrinMat = new THREE.MeshStandardMaterial({ color: 0xf4ecd8, roughness: 0.5, transparent: true, opacity: 0.95 });
  const threads = Array.from({ length: 30 }, () => { const a = V((rnd() - 0.5) * 0.9, R * 0.6 + rnd() * 0.5, (rnd() - 0.5) * 0.4), b = V((rnd() - 0.5) * 0.9, R * 0.6 + rnd() * 0.5, (rnd() - 0.5) * 0.4);
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(a, b), 2, 0.006, 5), fibrinMat); m.userData = { a, b }; scene.add(m); return m; });
  const views = { side: { dir: V(0, 0.35, 1), center: V(0, 0.2, 0), radius: 1.45 } };
  const anchors = {
    vessel: () => ({ p: V(-1.2, -R * 0.6, 0.2), off: [-60, 70] }), plug: () => ({ p: V(0, R * 0.9, 0), off: [-140, -60] }),
    fibrin: () => ({ p: V(0.25, R * 0.95, 0.1), off: [130, -70] }), trapped: () => ({ p: V(-0.15, R * 0.8, 0.1), off: [-150, 20] }),
  };
  let T = 0, stage = '';
  const labelsFor = () => [];
  function apply() {}
  function update(t) {
    T = t % 13;
    const plugK = smooth((T - 2.5) / 2.5), fib = smooth((T - 5.5) / 3), trap = smooth((T - 8) / 2.5);
    stage = T < 2.5 ? 'Blood flows normally, then the vessel is cut' : T < 5.5 ? 'Platelets stick at the cut and release thrombokinase' : T < 8.5 ? 'Thrombin turns fibrinogen into fibrin threads' : 'Threads trap red cells: a clot seals the wound';
    tear.visible = T > 1.8;
    cells.forEach((m, i) => { const d = m.userData; if (!(d.caught && trap > 0)) { d.x += 0.012; if (d.x > L / 2) d.x -= L; }
      const flowP = V(d.x, d.y, d.z), k = d.caught ? trap : 0; m.position.lerpVectors(flowP, d.trap, k); m.rotation.set(d.spin + t * (1 - k), d.spin * 0.5, 0); });
    plats.forEach(m => { const d = m.userData; d.x += 0.014; if (d.x > L / 2) d.x -= L; m.position.lerpVectors(V(d.x, d.y, d.z), d.plug, plugK); });
    threads.forEach((m, i) => { const k = Math.min(1, Math.max(0, fib * 1.3 - i / 45)); m.visible = k > 0.02; m.scale.setScalar(1); m.material.opacity = 0.95 * k; });
  }
  return { scene, views, anchors, dynamic: true, labelsFor: () => T < 5.5 ? [['vessel', 'Blood vessel'], ['plug', 'Platelet plug']] : [['plug', 'Platelet plug'], ['fibrin', 'Fibrin threads'], ['trapped', 'Trapped red cells']], apply, update, info: () => stage };
}
