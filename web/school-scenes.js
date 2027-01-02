// 3D scenes for the NeuroLens Classroom: the real brain model here; the three animated teaching models
// (reflex arc, journey of food, heart and double circulation) in school-process.js.
// Every scene has the same shape:
//   scene        THREE.Scene to render
//   views        named camera views {dir, center, radius}
//   anchors      named points for labels: name -> () => {p: Vector3, off: [dx, dy] in pixels}
//   apply(show)  set up the scene for one lesson step (highlights, what is visible, which animation)
//   update(t)    called every frame with the seconds since the step started
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const C = c => new THREE.Color(c);
const NAMED = { fore: '#ef8a3c', mid: '#3fae6a', hind: '#4a7fd6' };
const hl = c => C(NAMED[c] || c);
const tissue = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.45, metalness: 0, clearcoat: 0.5, clearcoatRoughness: 0.2,
  sheen: 0.15, sheenColor: C(0xff9a88), ...o });
const glass = (color, opacity, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.35, metalness: 0, transparent: true, opacity,
  depthWrite: false, side: THREE.DoubleSide, clearcoat: 0.4, ...o });
const smooth = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
const seg = (t, a, b) => smooth((t - a) / (b - a));      // 0 before a, 1 after b, eased between
function lights(scene, env) {
  scene.environment = env; scene.environmentIntensity = 0.5;
  scene.add(new THREE.HemisphereLight(0xfff4ee, 0x484d55, 0.9));
  const k = new THREE.DirectionalLight(0xfff1e6, 2.2); k.position.set(2.5, 3, 3.5); scene.add(k);
  const r = new THREE.DirectionalLight(0xdfe9ff, 1.2); r.position.set(-3, 1.5, -2.5); scene.add(r);
}
// A tube whose radius changes along its length; also stores u (0..1 along the curve) for shaders
function varTube(curve, radiusAt, { seg: n = 200, rad = 18, colorAt } = {}) {
  const pos = [], nor = [], uu = [], rr = [], col = [], idx = [];
  const frames = curve.computeFrenetFrames(n, false);
  for (let i = 0; i <= n; i++) {
    const u = i / n, c = curve.getPoint(u), r = radiusAt(u), N = frames.normals[i], B = frames.binormals[i], cc = colorAt ? C(colorAt(u)) : null;
    for (let j = 0; j < rad; j++) {
      const a = j / rad * Math.PI * 2, nx = Math.cos(a) * N.x + Math.sin(a) * B.x, ny = Math.cos(a) * N.y + Math.sin(a) * B.y, nz = Math.cos(a) * N.z + Math.sin(a) * B.z;
      pos.push(c.x + r * nx, c.y + r * ny, c.z + r * nz); nor.push(nx, ny, nz); uu.push(u); rr.push(r); if (cc) col.push(cc.r, cc.g, cc.b);
    }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < rad; j++) {
    const a = i * rad + j, b = i * rad + (j + 1) % rad, c = a + rad, d = b + rad; idx.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('aU', new THREE.Float32BufferAttribute(uu, 1)); g.setAttribute('aR', new THREE.Float32BufferAttribute(rr, 1));
  if (col.length) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); return g;
}
const curveOf = (pts, closed = false) => new THREE.CatmullRomCurve3(pts.map(p => V(...p)), closed, 'centripetal');
const tube = (pts, r, mat, n = 80) => new THREE.Mesh(new THREE.TubeGeometry(curveOf(pts), n, r, 12, false), mat);
const ball = (r, mat, p) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 20), mat); if (p) m.position.set(...p); return m; };
// Little bright dots that drift and fade (saliva, absorbed food, water, signals)
class Particles {
  constructor(scene, n = 120, size = 0.018) {
    this.mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(size, 10, 8), new THREE.MeshBasicMaterial({ toneMapped: false }), n);
    this.mesh.frustumCulled = false; this.items = []; this.n = n; this.m = new THREE.Matrix4(); scene.add(this.mesh); this.clear();
  }
  clear() { this.items.length = 0; this.mesh.count = 0; }
  emit(p, v, color, life = 1.2) { if (this.items.length < this.n) this.items.push({ p: p.clone(), v: v.clone(), c: C(color), life, age: 0 }); }
  step(dt) {
    this.items = this.items.filter(o => (o.age += dt) < o.life);
    this.items.forEach((o, i) => {
      o.p.addScaledVector(o.v, dt); const s = 1 - smooth(o.age / o.life) * 0.8;
      this.m.makeScale(s, s, s).setPosition(o.p); this.mesh.setMatrixAt(i, this.m); this.mesh.setColorAt(i, o.c);
    });
    this.mesh.count = this.items.length; this.mesh.instanceMatrix.needsUpdate = true; if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }
}

// ======================================= BRAIN ==========================================
export async function brainScene(env, { lite = false } = {}) {
  const scene = new THREE.Scene(); lights(scene, env);
  const loader = new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath('./vendor/three/examples/jsm/libs/draco/gltf/'));
  const gltf = await loader.loadAsync(lite ? 'brain-lite.glb' : 'brain.glb');
  const root = gltf.scene; root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root), centre = box.getCenter(V());
  root.position.sub(centre); scene.add(root); root.updateMatrixWorld(true);
  const meshes = {}; root.traverse(o => { if (o.isMesh) meshes[o.name] = o; });
  const items = [];               // { mesh, base, groups:Set }
  const keep = new Set(['Frontal_L', 'Frontal_R', 'Parietal_L', 'Parietal_R', 'Temporal_L', 'Temporal_R', 'Occipital_L', 'Occipital_R',
    'Cerebellum', 'PituitaryRegion', 'Arteries', 'Veins']);
  for (const [name, m] of Object.entries(meshes)) {
    if (name === 'Brainstem' || !keep.has(name)) { m.visible = false; continue; }
    const vessel = /Arter|Vein/.test(name);
    m.material = tissue(m.material.color.clone(), { vertexColors: !!m.geometry.attributes.color, roughness: vessel ? 0.35 : 0.45 });
    const lobe = name.split('_')[0], groups = new Set([name]);
    if (/_[LR]$/.test(name)) groups.add(lobe).add('FB');
    if (name === 'PituitaryRegion') groups.add('Pituitary');
    if (vessel) groups.add('Vessels');
    items.push({ mesh: m, base: m.material.color.clone(), groups });
  }
  // Split the brainstem into midbrain, pons and medulla by height (top 27 %, next 34 %, the rest)
  const bs = meshes.Brainstem;
  if (bs) {
    const g = bs.geometry.index ? bs.geometry.toNonIndexed() : bs.geometry.clone(); g.applyMatrix4(bs.matrixWorld);
    const P = g.attributes.position, Cl = g.attributes.color; g.computeBoundingBox();
    const top = g.boundingBox.max.y, h = top - g.boundingBox.min.y, cuts = [top - 0.27 * h, top - 0.61 * h];
    const parts = [[], [], []], cols = [[], [], []];
    for (let i = 0; i < P.count; i += 3) {
      const y = (P.getY(i) + P.getY(i + 1) + P.getY(i + 2)) / 3, k = y > cuts[0] ? 0 : y > cuts[1] ? 1 : 2;
      for (let j = 0; j < 3; j++) { parts[k].push(P.getX(i + j), P.getY(i + j), P.getZ(i + j)); if (Cl) cols[k].push(Cl.getX(i + j), Cl.getY(i + j), Cl.getZ(i + j)); }
    }
    ['MB', 'Pons', 'Medulla'].forEach((name, k) => {
      const ng = new THREE.BufferGeometry(); ng.setAttribute('position', new THREE.Float32BufferAttribute(parts[k], 3));
      if (Cl) ng.setAttribute('color', new THREE.Float32BufferAttribute(cols[k], 3));
      ng.computeVertexNormals();
      const m = new THREE.Mesh(ng, tissue(bs.material.color.clone(), { vertexColors: !!Cl })); m.name = name; scene.add(m);
      items.push({ mesh: m, base: m.material.color.clone(), groups: new Set([name]) });
    });
  }
  // Spinal cord: continues down from the bottom of the medulla
  const med = items.find(i => i.mesh.name === 'Medulla');
  const mb = new THREE.Box3().setFromObject(med ? med.mesh : root), mc = mb.getCenter(V());
  const cordPts = [[mc.x, mb.min.y + 0.03, mc.z], [mc.x, mb.min.y - 0.2, mc.z - 0.02], [mc.x, mb.min.y - 0.5, mc.z - 0.06], [mc.x, mb.min.y - 0.75, mc.z - 0.07]];
  const cord = tube(cordPts, 0.04, tissue(0xe9d9c6)); cord.name = 'Spinal'; scene.add(cord);
  items.push({ mesh: cord, base: C(0xe9d9c6), groups: new Set(['Spinal']) });
  // Skull: a see-through bony shell, with a thin fluid layer inside
  const bb = new THREE.Box3().setFromObject(root), bsz = bb.getSize(V()), bc = bb.getCenter(V());
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.5, 64, 40), glass(0xeadfc8, 0.28, { roughness: 0.6 }));
  skull.scale.set(bsz.x * 1.16, bsz.y * 1.2, bsz.z * 1.13); skull.position.copy(bc).add(V(0, 0.03, 0.01));
  const fluid = new THREE.Mesh(new THREE.SphereGeometry(0.5, 64, 40), glass(0x9cc8e8, 0.12));
  fluid.scale.set(bsz.x * 1.07, bsz.y * 1.1, bsz.z * 1.05); fluid.position.copy(skull.position);
  scene.add(skull, fluid);
  // Label anchors: a point on the outer (patient's left, +X) surface of each part
  const outerPoint = (meshesOf, side = 1) => {
    const pts = []; for (const m of meshesOf) { const P = m.geometry.attributes.position; m.updateMatrixWorld(true);
      const step = Math.max(1, Math.floor(P.count / 3000)); for (let i = 0; i < P.count; i += step) pts.push(V().fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld)); }
    if (!pts.length) return V();
    const maxX = Math.max(...pts.map(p => p.x * side)), near = pts.filter(p => p.x * side > maxX - 0.08);
    return near.reduce((a, p) => a.add(p), V()).divideScalar(near.length);
  };
  const centreOf = ms => new THREE.Box3().setFromObject(ms[0]).getCenter(V());
  const by = n => items.filter(i => i.groups.has(n)).map(i => i.mesh);
  const L = n => items.filter(i => i.groups.has(n) && /_L$/.test(i.mesh.name)).map(i => i.mesh);
  const A = {
    FB: { p: outerPoint(L('Parietal')), off: [0, -70] },
    Frontal: { p: outerPoint(L('Frontal')), off: [-40, -60] }, Parietal: { p: outerPoint(L('Parietal')), off: [20, -80] },
    Temporal: { p: outerPoint(L('Temporal')), off: [-30, 60] }, Occipital: { p: outerPoint(L('Occipital')), off: [70, -30] },
    Cerebellum: { p: outerPoint(by('Cerebellum')), off: [80, 30] },
    MB: { p: centreOf(by('MB')), off: [-110, -50] }, Pons: { p: centreOf(by('Pons')), off: [-120, 0] },
    Medulla: { p: centreOf(by('Medulla')), off: [-140, 40] }, Pituitary: { p: centreOf(by('Pituitary')), off: [-110, 30] },
    Spinal: { p: V(...cordPts[2]), off: [-90, 0] }, Skull: { p: bc.clone().add(V(bsz.x * 0.4, bsz.y * 0.45, 0)), off: [40, -50] },
  };
  const anchors = Object.fromEntries(Object.entries(A).map(([k, v]) => [k, () => v]));
  const r = bb.getSize(V()).length() * 0.4;
  const views = {
    left: { dir: V(1, 0.08, 0.02), center: bc.clone(), radius: r },
    leftfront: { dir: V(1, 0.15, 0.8), center: bc.clone(), radius: r * 1.1 },
    leftlow: { dir: V(1, -0.42, 0.05), center: bc.clone().add(V(0, -0.15, 0)), radius: r * 1.12 },
    leftback: { dir: V(0.9, 0.05, -0.75), center: bc.clone().add(V(0, -0.08, -0.1)), radius: r },
    front: { dir: V(0.05, 0.1, 1), center: bc.clone(), radius: r },
  };
  function apply(show = {}) {
    const lit = show.hl || {}, ghost = show.ghost, fade = show.fade || {};
    for (const it of items) {
      const m = it.mesh, mat = m.material, key = Object.keys(lit).find(k => it.groups.has(k));
      const vessel = it.groups.has('Vessels'), spinal = it.groups.has('Spinal');
      m.visible = vessel ? !!show.vessels : spinal ? !!(show.spinal || key) : true;
      if (key) { const f = fade[key] ?? 1; mat.color.copy(it.base).lerp(hl(lit[key]), 0.72); mat.emissive.copy(hl(lit[key])).multiplyScalar(0.22); mat.opacity = f; mat.transparent = f < 1; mat.depthWrite = f >= 1; m.renderOrder = f < 1 ? 2 : 1; }
      else {
        mat.color.copy(it.base); mat.emissive.setRGB(0, 0, 0);
        const g = ghost && !vessel ? ghost : 1; mat.opacity = g; mat.transparent = g < 1; mat.depthWrite = g >= 1; m.renderOrder = g < 1 ? 2 : 0;
      }
      mat.needsUpdate = true;
    }
    skull.visible = fluid.visible = !!show.skull;
  }
  return { scene, views, anchors, apply, update() {} };
}

// The animated process models (reflex arc, digestion, heart) live in school-process.js
export { reflexScene, digestionScene, heartScene } from './school-process.js';
