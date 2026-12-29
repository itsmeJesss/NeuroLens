// 3D scenes for the NeuroLens Classroom: the real brain model, and three animated teaching models
// (reflex arc, journey of food, heart and double circulation).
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

// ======================================= REFLEX ARC ======================================
export function reflexScene(env) {
  const scene = new THREE.Scene(); lights(scene, env);
  const skin = glass(0xe3b48f, 0.55, { side: THREE.FrontSide, depthWrite: true, transparent: true });
  const CORD = V(-1.75, 0.85, 0);
  // Spinal cord seen end-on (as in the textbook): white matter cylinder with the grey "butterfly" inside, in a vertebra
  const cordMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.5, 48), tissue(0xf1e7da, { transparent: true, opacity: 0.85 }));
  cordMesh.rotation.x = Math.PI / 2; cordMesh.position.copy(CORD); scene.add(cordMesh);
  const fly = new THREE.Shape();
  [[0, 0.05], [0.05, 0.16], [0.13, 0.2], [0.13, 0.12], [0.07, 0.03], [0.1, -0.1], [0.16, -0.17], [0.07, -0.18], [0.02, -0.06], [0, -0.05],
   [-0.02, -0.06], [-0.07, -0.18], [-0.16, -0.17], [-0.1, -0.1], [-0.07, 0.03], [-0.13, 0.12], [-0.13, 0.2], [-0.05, 0.16]].forEach(([x, y], i) => i ? fly.lineTo(x, y) : fly.moveTo(x, y));
  const grey = new THREE.Mesh(new THREE.ExtrudeGeometry(fly, { depth: 0.52, bevelEnabled: false, curveSegments: 4 }), tissue(0x9b8a86));
  grey.position.copy(CORD).add(V(0, 0, -0.26)); scene.add(grey);
  const vert = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.07, 16, 48), tissue(0xe8dcc2, { roughness: 0.7, clearcoat: 0 }));
  vert.position.copy(CORD); scene.add(vert);
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.26, 0.4), tissue(0xe8dcc2, { roughness: 0.7, clearcoat: 0 }));
  spine.position.copy(CORD).add(V(0, -0.52, 0)); scene.add(spine);
  // Arm: upper arm fixed, forearm and hand turn at the elbow
  const SH = V(-0.95, 0.25, 0), EL = V(-0.15, -0.3, 0);
  const upper = tube([[SH.x - 0.1, SH.y + 0.05, 0], SH.toArray(), [-0.55, -0.05, 0], EL.toArray()], 0.15, skin); scene.add(upper);
  const shoulder = ball(0.2, skin, [SH.x - 0.1, SH.y + 0.05, 0]); scene.add(shoulder);
  const biceps = ball(0.13, tissue(0xb5463e), [0, 0, 0]); biceps.scale.set(2.3, 1, 1);
  const bicepsPos = SH.clone().lerp(EL, 0.5).add(V(0.02, 0.1, 0.05)); biceps.position.copy(bicepsPos);
  biceps.rotation.z = Math.atan2(EL.y - SH.y, EL.x - SH.x); scene.add(biceps);
  const pivot = new THREE.Group(); pivot.position.copy(EL); scene.add(pivot);
  const fore = tube([[0, 0, 0], [0.5, 0.02, 0], [1.0, 0.0, 0]], 0.12, skin); pivot.add(fore);
  pivot.add(ball(0.13, skin, [0, 0, 0]));
  const hand = new THREE.Mesh(new THREE.SphereGeometry(0.16, 32, 20), skin); hand.scale.set(1.25, 0.55, 0.9); hand.position.set(1.15, -0.03, 0); pivot.add(hand);
  for (let f = 0; f < 4; f++) { const fg = tube([[1.28, -0.03, -0.09 + f * 0.06], [1.42, -0.07, -0.1 + f * 0.065], [1.5, -0.12, -0.1 + f * 0.065]], 0.028, skin, 12); pivot.add(fg); }
  // Hot object: a candle with a flickering flame
  const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.45, 24), tissue(0xf3ead6, { sheen: 0 })); candle.position.set(1.36, -1.03, 0); scene.add(candle);
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.2, 20), new THREE.MeshBasicMaterial({ color: 0xffa630, toneMapped: false }));
  flame.position.set(1.36, -0.68, 0); scene.add(flame);
  const flameCore = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.1, 16), new THREE.MeshBasicMaterial({ color: 0xfff3b0, toneMapped: false })); flameCore.position.set(1.36, -0.72, 0); scene.add(flameCore);
  const glowLight = new THREE.PointLight(0xffa040, 1.5, 1.2); glowLight.position.set(1.36, -0.6, 0.1); scene.add(glowLight);
  // Nerve cells (neurons): blue sensory, yellow relay, red motor; plus the path up to the brain
  const neuron = c => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.35, roughness: 0.4 });
  const F = 0.17;      // nerves run on the front of the arm, toward the viewer
  const sensoryForeLocal = curveOf([[1.5, -0.12, F], [1.15, -0.06, F], [0.6, 0.06, F], [0.0, 0.05, F]]);
  const sensoryFore = new THREE.Mesh(new THREE.TubeGeometry(sensoryForeLocal, 40, 0.017, 8), neuron(0x3b7ddd)); pivot.add(sensoryFore);
  const dorsal = CORD.clone().add(V(0.09, 0.14, 0.27)), ventral = CORD.clone().add(V(0.1, -0.12, 0.27));
  const sensoryUpper = curveOf([[EL.x, EL.y + 0.05, F], [-0.55, 0.12, F], [SH.x, SH.y + 0.22, F], [-1.35, 0.95, 0.2], [dorsal.x + 0.1, dorsal.y + 0.04, 0.27], dorsal.toArray()]);
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(sensoryUpper, 60, 0.017, 8), neuron(0x3b7ddd)));
  const ganglion = ball(0.045, neuron(0x3b7ddd), [-1.35, 0.95, 0.2]); scene.add(ganglion);
  const relay = curveOf([dorsal.toArray(), [CORD.x + 0.03, CORD.y + 0.02, 0.28], ventral.toArray()]);
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(relay, 20, 0.014, 8), neuron(0xe0a028)));
  scene.add(ball(0.03, neuron(0xe0a028), [CORD.x + 0.03, CORD.y + 0.02, 0.28]));
  const motor = curveOf([ventral.toArray(), [ventral.x + 0.2, ventral.y - 0.05, 0.24], [-1.25, 0.35, F], [SH.x, SH.y - 0.05, F], bicepsPos.clone().setZ(0.2).toArray()]);
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(motor, 60, 0.017, 8), neuron(0xd9453b)));
  scene.add(ball(0.04, neuron(0xd9453b), ventral.toArray()));
  const toBrain = curveOf([dorsal.toArray(), [dorsal.x - 0.05, dorsal.y + 0.3, 0.27], [CORD.x, CORD.y + 0.9, 0.2], [CORD.x, CORD.y + 1.45, 0.1]]);
  const upFibre = new THREE.Mesh(new THREE.TubeGeometry(toBrain, 40, 0.014, 8), neuron(0x8f73c9)); scene.add(upFibre);
  const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 16), neuron(0x8f73c9)); arrow.position.set(CORD.x, CORD.y + 1.5, 0.1); scene.add(arrow);
  // Signal: a glowing dot that runs along the nerves
  const pulse = ball(0.05, new THREE.MeshBasicMaterial({ color: 0xfff6a0, toneMapped: false })); scene.add(pulse);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.35, toneMapped: false, depthWrite: false })); pulse.add(halo);
  const pulse2 = pulse.clone(); scene.add(pulse2);
  const receptor = ball(0.04, new THREE.MeshBasicMaterial({ color: 0xffd34d, toneMapped: false }), [1.5, -0.12, F]); pivot.add(receptor);
  const sensoryAt = u => u < 0.42 ? sensoryForeLocal.getPoint(u / 0.42).applyMatrix4(pivot.matrixWorld) : sensoryUpper.getPoint((u - 0.42) / 0.58);
  const anchors = {
    flame: () => ({ p: flame.position.clone().add(V(0, -0.05, 0)), off: [90, 20] }),
    receptor: () => ({ p: receptor.getWorldPosition(V()), off: [70, -60] }),
    hand: () => ({ p: hand.getWorldPosition(V()), off: [60, -80] }),
    sensory: () => ({ p: sensoryUpper.getPoint(0.3), off: [10, -70] }),
    motor: () => ({ p: motor.getPoint(0.55), off: [-30, 70] }),
    relay: () => ({ p: relay.getPoint(0.5), off: [-150, -20] }),
    cord: () => ({ p: CORD.clone().add(V(-0.2, -0.1, 0.2)), off: [-90, 60] }),
    muscle: () => ({ p: biceps.position.clone(), off: [-20, 80] }),
    tobrain: () => ({ p: arrow.position.clone(), off: [110, 0] }),
  };
  const views = {
    side: { dir: V(0, 0.05, 1), center: V(-0.28, 0.02, 0), radius: 1.6 },
    hand: { dir: V(0.15, 0.1, 1), center: V(1.15, -0.55, 0), radius: 0.75 },
    cord: { dir: V(0, 0.02, 1), center: CORD.clone().add(V(0.05, 0, 0)), radius: 0.55 },
    wide: { dir: V(0, 0.05, 1), center: V(-0.35, 0.4, 0), radius: 1.85 },
  };
  let anim = 'idle';
  const HOVER = 0.32;     // forearm angle (radians) while the hand is held above the flame
  function apply(show = {}) { anim = show.anim || 'idle'; }
  function setPulse(p, at) { if (!at) { p.visible = false; return; } p.visible = true; p.position.copy(at); }
  // The whole reflex as one timeline (seconds): lower hand, detect, sensory, relay, motor, contract and pull away
  const T = { lower: [0, 0.9], detect: [0.9, 1.5], sensory: [1.5, 3.3], relay: [3.3, 3.9], motor: [3.9, 5.3], pull: [5.3, 6.0], end: 7.5 };
  function update(time) {
    const fl = 1 + 0.12 * Math.sin(time * 17) + 0.08 * Math.sin(time * 29); flame.scale.set(1, fl, 1); flameCore.scale.set(1, fl, 1); glowLight.intensity = 1.3 + 0.4 * Math.sin(time * 23);
    let ang = HOVER, contract = 0, glowR = 0, p1 = null, p2 = null;
    const loop = (P) => time % P;
    if (anim === 'idle') { ang = HOVER + 0.04 * Math.sin(time * 1.5); }
    else if (anim === 'stimulus') { const t = loop(3.2); ang = HOVER * (1 - seg(t, 0, 0.9)); glowR = t > 0.9 ? 0.5 + 0.5 * Math.sin(time * 12) : 0; }
    else if (anim === 'sensory') { const t = loop(2.8); ang = 0; glowR = 0.6; p1 = sensoryAt(Math.min(1, t / 2.2)); }
    else if (anim === 'relay') { const t = loop(2.2); ang = 0; p1 = relay.getPoint(Math.min(1, t / 1.5)); }
    else if (anim === 'motor') { const t = loop(2.6); ang = 0; p1 = motor.getPoint(Math.min(1, t / 2.0)); contract = seg(t, 2.0, 2.3) * (1 - seg(t, 2.4, 2.6)); }
    else if (anim === 'effector') { const t = loop(3); contract = seg(t, 0.2, 0.7) * (1 - seg(t, 2.3, 2.9)); ang = 0.75 * contract; }
    else if (anim === 'full' || anim === 'brain') {
      const t = loop(anim === 'brain' ? 9 : T.end);
      ang = HOVER * (1 - seg(t, ...T.lower));
      glowR = t > T.detect[0] && t < T.sensory[1] ? 0.5 + 0.5 * Math.sin(time * 12) : 0;
      if (t >= T.sensory[0] && t < T.sensory[1]) p1 = sensoryAt((t - T.sensory[0]) / (T.sensory[1] - T.sensory[0]));
      else if (t >= T.relay[0] && t < T.relay[1]) p1 = relay.getPoint((t - T.relay[0]) / (T.relay[1] - T.relay[0]));
      else if (t >= T.motor[0] && t < T.motor[1]) p1 = motor.getPoint((t - T.motor[0]) / (T.motor[1] - T.motor[0]));
      if (t >= T.pull[0]) { contract = seg(t, T.pull[0], T.pull[1]) * (1 - seg(t, T.end - 0.6, T.end)); ang = Math.max(ang, 0.75 * contract); }
      if (anim === 'brain' && t >= T.relay[0]) { const b = (t - T.relay[0]) / 4.2; if (b < 1) p2 = toBrain.getPoint(b); }    // slower trip up to the brain
    }
    pivot.rotation.z = ang; pivot.updateMatrixWorld(true);
    biceps.scale.set(2.3 * (1 - 0.18 * contract), 1 + 0.45 * contract, 1 + 0.35 * contract);
    receptor.scale.setScalar(1 + glowR); receptor.material.color.setHSL(0.13, 1, 0.5 + 0.2 * glowR);
    setPulse(pulse, p1); setPulse(pulse2, p2); halo.scale.setScalar(1 + 0.25 * Math.sin(time * 14));
  }
  return { scene, views, anchors, apply, update };
}

// =================================== DIGESTION ===========================================
export function digestionScene(env) {
  const scene = new THREE.Scene(); lights(scene, env);
  // A faint body outline so pupils can see where everything sits
  const ghost = glass(0xe9c3a3, 0.07, { side: THREE.FrontSide });
  const head = ball(0.34, ghost, [0, 2.1, 0]); head.scale.set(0.9, 1.1, 1); scene.add(head);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.3, 24), ghost); neck.position.set(0, 1.68, 0); scene.add(neck);
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.62, 1.55, 12, 32), ghost); torso.position.set(0, 0.42, 0); torso.scale.set(1.12, 1, 0.55); scene.add(torso);
  // Control points of the alimentary canal: [x, y, z, radius, colour, region]
  const P = [];
  const add = (x, y, z, r, c, reg) => P.push({ p: [x, y, z], r, c, reg });
  add(0, 2.02, 0.26, 0.06, 0xc86a6a, 'mouth'); add(0, 1.9, 0.12, 0.045, 0xc97c78, 'mouth'); add(0, 1.72, 0.05, 0.034, 0xcf8a82, 'oesophagus');
  add(0.02, 1.4, 0.02, 0.03, 0xcf8a82, 'oesophagus'); add(0.04, 1.08, 0.0, 0.03, 0xcf8a82, 'oesophagus'); add(0.08, 0.9, 0.0, 0.035, 0xcf8a82, 'oesophagus');
  add(0.16, 0.8, 0.02, 0.07, 0xd48478, 'stomach'); add(0.34, 0.82, 0.05, 0.14, 0xd48478, 'stomach'); add(0.48, 0.65, 0.08, 0.18, 0xd48478, 'stomach');
  add(0.46, 0.44, 0.08, 0.17, 0xd48478, 'stomach'); add(0.3, 0.32, 0.07, 0.13, 0xd48478, 'stomach'); add(0.1, 0.33, 0.05, 0.09, 0xd48478, 'stomach');
  add(-0.03, 0.37, 0.04, 0.05, 0xdc9a86, 'small'); add(-0.16, 0.33, 0.02, 0.04, 0xdc9a86, 'small'); add(-0.22, 0.2, 0.0, 0.038, 0xdc9a86, 'small');
  const rows = 6;
  for (let i = 0; i < rows; i++) {
    const y = 0.0 - i * 0.11, dir = i % 2 ? -1 : 1, z = 0.03 + 0.04 * Math.sin(i * 1.7);
    add(-0.32 * dir, y, z, 0.036, 0xe2a48e, 'small'); add(0, y - 0.015, z + 0.03, 0.036, 0xe2a48e, 'small'); add(0.32 * dir, y, z, 0.036, 0xe2a48e, 'small');
  }
  add(-0.46, -0.66, 0.03, 0.04, 0xe2a48e, 'small');
  add(-0.58, -0.63, 0.04, 0.08, 0xc99a7e, 'large'); add(-0.64, -0.35, 0.05, 0.07, 0xc99a7e, 'large'); add(-0.65, 0.0, 0.07, 0.07, 0xc99a7e, 'large');
  add(-0.55, 0.13, 0.12, 0.068, 0xc99a7e, 'large'); add(-0.25, 0.12, 0.2, 0.066, 0xc99a7e, 'large'); add(0.05, 0.1, 0.22, 0.066, 0xc99a7e, 'large');
  add(0.35, 0.12, 0.2, 0.066, 0xc99a7e, 'large'); add(0.6, 0.1, 0.12, 0.068, 0xc99a7e, 'large'); add(0.66, -0.2, 0.06, 0.066, 0xc99a7e, 'large');
  add(0.64, -0.58, 0.04, 0.062, 0xc99a7e, 'large'); add(0.42, -0.8, 0.04, 0.058, 0xc99a7e, 'large'); add(0.15, -0.8, 0.04, 0.058, 0xc99a7e, 'large');
  add(0.03, -0.92, 0.03, 0.062, 0xc4927a, 'anus'); add(0.0, -1.05, 0.03, 0.05, 0xc4927a, 'anus'); add(0.0, -1.16, 0.03, 0.03, 0xb98270, 'anus');
  const n = P.length, curve = curveOf(P.map(o => o.p));
  const at = u => { const f = u * (n - 1), i = Math.min(n - 2, Math.floor(f)), k = f - i; return [i, k]; };
  const radiusAt = u => { const [i, k] = at(u); return P[i].r * (1 - k) + P[i + 1].r * k; };
  const colourAt = u => { const [i, k] = at(u); return C(P[i].c).lerp(C(P[i + 1].c), k).getHex(); };
  const U = reg => { const ids = P.map((o, i) => o.reg === reg ? i : -1).filter(i => i >= 0); return [ids[0] / (n - 1), ids[ids.length - 1] / (n - 1)]; };
  const R = { mouth: U('mouth'), oesophagus: U('oesophagus'), stomach: U('stomach'), small: U('small'), large: U('large'), anus: U('anus') };
  // Peristalsis in the shader: a squeezing ring just behind the food and a bulge around it
  const canalMat = tissue(0xffffff, { vertexColors: true, roughness: 0.4, clearcoat: 0.7 });
  const uni = { uB: { value: -1 }, uSq: { value: 0 }, uBR: { value: 0.045 }, uStom: { value: 0 } };
  canalMat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, uni);
    sh.vertexShader = 'attribute float aU; attribute float aR; uniform float uB, uSq, uBR, uStom;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float d = aU - uB;
      float bulge = max(0.0, uBR * 1.15 - aR) * exp(-d * d / 0.00006);
      float squeeze = uSq * aR * 0.55 * exp(-pow(d + 0.012, 2.0) / 0.00004);
      float churn = uStom * aR * 0.08 * sin(aU * 140.0 - uB * 0.0) * step(${R.stomach[0].toFixed(4)}, aU) * step(aU, ${R.stomach[1].toFixed(4)});
      transformed += objectNormal * (bulge - squeeze + churn);`);
  };
  canalMat.customProgramCacheKey = () => 'canal';
  const canal = new THREE.Mesh(varTube(curve, radiusAt, { seg: 700, rad: 20, colorAt: colourAt }), canalMat); scene.add(canal);
  // Helper organs
  // Liver: thick on the body's right (screen left), thin wedge toward the left, flat underside
  const lg = new THREE.SphereGeometry(0.5, 64, 40), lp = lg.attributes.position;
  for (let i = 0; i < lp.count; i++) { let x = lp.getX(i), y = lp.getY(i), z = lp.getZ(i); const t = x + 0.5;
    y *= 1.0 - 0.72 * t; z *= 1.0 - 0.45 * t; if (y < 0) y *= 0.45; lp.setXYZ(i, x, y + 0.05 * Math.sin(z * 9), z); }
  lg.computeVertexNormals();
  const liver = new THREE.Mesh(lg, tissue(0x7d2f27)); liver.scale.set(0.9, 0.62, 0.5); liver.rotation.z = -0.25; liver.position.set(-0.3, 0.68, 0.04); scene.add(liver);
  const gall = ball(0.06, tissue(0x5f8a3c), [-0.2, 0.46, 0.2]); gall.scale.set(0.8, 1.4, 0.8); scene.add(gall);
  const pancreas = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.4, 8, 16), tissue(0xe6c07c)); pancreas.rotation.z = Math.PI / 2 - 0.15; pancreas.position.set(0.12, 0.3, -0.12); scene.add(pancreas);
  const salivary = [-0.16, 0.16].map(x => ball(0.05, tissue(0xe3b48c), [x, 1.92, 0.12])); salivary.forEach(s => scene.add(s));
  const bileDuct = tube([[-0.2, 0.42, 0.18], [-0.18, 0.35, 0.08], [-0.17, 0.3, 0.03]], 0.012, tissue(0x6f9a3e)); scene.add(bileDuct);
  // The food
  const food = ball(0.045, tissue(0xc79a58, { roughness: 0.7, clearcoat: 0.2 })); scene.add(food);
  const fx = new Particles(scene, 160, 0.016);
  const anchors = {
    mouth: () => ({ p: V(...P[0].p), off: [-110, -30] }),
    saliva: () => ({ p: salivary[1].position.clone(), off: [110, -20] }),
    oesophagus: () => ({ p: curve.getPoint((R.oesophagus[0] + R.oesophagus[1]) / 2), off: [-140, 0] }),
    stomach: () => ({ p: V(0.5, 0.55, 0.2), off: [130, -20] }),
    small: () => ({ p: V(0.1, -0.3, 0.1), off: [150, 40] }),
    large: () => ({ p: V(-0.65, -0.25, 0.1), off: [-130, 0] }),
    anus: () => ({ p: V(...P[n - 1].p), off: [-110, 10] }),
    liver: () => ({ p: V(-0.45, 0.78, 0.2), off: [-120, -40] }),
    pancreas: () => ({ p: V(0.32, 0.27, 0.0), off: [140, -50] }),
  };
  const views = {
    front: { dir: V(0, 0.02, 1), center: V(0, 0.46, 0), radius: 1.66 },
    mouth: { dir: V(0.35, 0.05, 1), center: V(0, 1.85, 0.1), radius: 0.5 },
    upper: { dir: V(0.25, 0.05, 1), center: V(0.05, 1.3, 0), radius: 0.85 },
    stomach: { dir: V(0.1, 0.1, 1), center: V(0.25, 0.55, 0.05), radius: 0.6 },
    middle: { dir: V(0, 0.05, 1), center: V(0, -0.05, 0), radius: 1.0 },
    lower: { dir: V(0, 0.05, 1), center: V(0.1, -0.7, 0), radius: 0.7 },
  };
  let anim = 'none', last = 0;
  const RUN = {     // [start u, end u, seconds]
    oesophagus: [R.mouth[1], R.stomach[0] + 0.01, 2.4], small: [R.stomach[1], R.small[1], 7], large: [R.large[0], R.large[1], 6],
    anus: [R.anus[0] - 0.02, 1.02, 2.5], full: [0, 1.02, 20],
  };
  function apply(show = {}) {
    anim = show.anim || 'none'; fx.clear(); uni.uSq.value = 0; uni.uStom.value = 0;
    const see = anim === 'stomach';                     // see the food churning inside the stomach
    canalMat.transparent = see; canalMat.opacity = see ? 0.55 : 1; canalMat.depthWrite = !see; canalMat.needsUpdate = true;
  }
  const foodColour = u => u < R.stomach[0] ? 0xc79a58 : u < R.small[0] ? 0xd9b47a : u < R.large[0] ? 0xc9a066 : 0x7a5530;
  function update(time) {
    const dt = Math.min(0.05, Math.max(0, time - last)); last = time;
    let u = -1, scale = 1;
    if (anim === 'mouth') {
      u = 0.004; scale = 1 + 0.15 * Math.sin(time * 9);
      if (Math.random() < 0.35) { const s = salivary[Math.random() < 0.5 ? 0 : 1].position; fx.emit(s, V(-s.x * 1.2, 0.5, 0.6).multiplyScalar(0.35), 0xbfe3ff, 0.7); }
    } else if (anim === 'stomach') {
      const a = time * 1.3, c = V(0.4, 0.58, 0.07); food.position.set(c.x + 0.05 * Math.cos(a), c.y + 0.09 * Math.sin(a), c.z);
      food.visible = true; food.scale.setScalar(1.1 + 0.1 * Math.sin(time * 5)); food.material.color.set(0xd9b47a);
      uni.uStom.value = 1; uni.uB.value = -1;
      if (Math.random() < 0.3) fx.emit(V(0.4 + (Math.random() - 0.5) * 0.2, 0.58 + (Math.random() - 0.5) * 0.26, 0.07), V(0, 0, 0.02), 0xe8f07a, 0.9);
      fx.step(dt); return;
    } else if (RUN[anim]) {
      const [a, b, s] = RUN[anim]; u = a + (b - a) * ((time % (s + 0.8)) / s);
      if (u > b) u = -1;
    }
    food.visible = u >= 0 && u <= 1;
    uni.uB.value = u; uni.uSq.value = u > R.mouth[1] && u < R.stomach[0] || u > R.small[0] && u < 1 ? 1 : 0;
    if (food.visible) {
      food.position.copy(curve.getPoint(Math.min(1, u))); food.material.color.set(foodColour(u));
      const shrink = u > R.large[0] ? 1 - 0.35 * (u - R.large[0]) / (1 - R.large[0]) : 1;
      food.scale.setScalar(scale * shrink); uni.uBR.value = 0.045 * shrink;
      const here = food.position;
      if (u > R.small[0] + 0.02 && u < R.small[1] && Math.random() < 0.6)          // digested food into the blood (red)
        fx.emit(here, V((Math.random() - 0.5), (Math.random() - 0.5), 0.6 + Math.random()).normalize().multiplyScalar(0.25), 0xd9343a, 1.0);
      if (u > R.small[0] && u < R.small[0] + 0.04 && Math.random() < 0.5) { fx.emit(gall.position, V(0.02, -0.35, -0.3), 0x7cb342, 0.6); fx.emit(V(0.0, 0.3, -0.08), V(-0.3, 0.05, 0.1), 0xf0c75e, 0.6); }
      if (u > R.large[0] && u < R.large[1] && Math.random() < 0.45)               // water back into the body (blue)
        fx.emit(here, V((Math.random() - 0.5), (Math.random() - 0.5), 0.6).normalize().multiplyScalar(0.22), 0x4aa3e8, 0.9);
    }
    fx.step(dt);
  }
  return { scene, views, anchors, apply, update };
}

// ============================ HEART AND DOUBLE CIRCULATION ===============================
export function heartScene(env) {
  const scene = new THREE.Scene(); lights(scene, env);
  const wall = c => glass(c, 0.3, { roughness: 0.4 });
  const chamber = (pos, s, c) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.5, 48, 32), wall(c)); m.position.set(...pos); m.scale.set(...s); m.userData.s = s; scene.add(m); return m; };
  // Drawn facing the class: the heart's right side is on the screen's left
  const RA = chamber([-0.33, 0.27, 0], [0.5, 0.46, 0.42], 0xb0574e), LA = chamber([0.33, 0.3, -0.06], [0.46, 0.4, 0.4], 0xb0574e);
  const RV = chamber([-0.26, -0.32, 0.05], [0.58, 0.72, 0.5], 0xa8443a), LV = chamber([0.26, -0.36, 0], [0.62, 0.84, 0.54], 0xa8443a);
  const LVwall = new THREE.Mesh(new THREE.SphereGeometry(0.5, 48, 32), glass(0x9c3b31, 0.22)); LVwall.position.copy(LV.position); LVwall.scale.set(0.74, 0.96, 0.66); scene.add(LVwall);
  const septum = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.15, 0.42), tissue(0xa8443a, { transparent: true, opacity: 0.75 })); septum.position.set(0, -0.08, 0); scene.add(septum);
  const outer = new THREE.Mesh(new THREE.SphereGeometry(0.5, 48, 32), glass(0xb24c40, 0.1)); outer.scale.set(1.55, 1.7, 1.0); outer.position.set(0, -0.12, 0); outer.rotation.z = 0.35; scene.add(outer);
  const vessel = (pts, r, c, op = 0.38) => { const m = tube(pts, r, glass(c, op)); scene.add(m); return m; };
  vessel([[-0.38, 1.15, 0], [-0.37, 0.8, 0], [-0.35, 0.5, 0]], 0.075, 0x5a63a8);                         // superior vena cava
  vessel([[-0.47, -1.25, -0.2], [-0.46, -0.6, -0.2], [-0.44, -0.15, -0.16], [-0.38, 0.1, -0.05]], 0.08, 0x5a63a8);   // inferior vena cava
  vessel([[-0.14, -0.05, 0.16], [-0.06, 0.4, 0.22], [0, 0.66, 0.16], [-0.35, 0.86, 0.06], [-0.75, 0.86, 0.0]], 0.07, 0x6b6fb5);   // pulmonary artery (to right lung)
  vessel([[0, 0.66, 0.16], [0.35, 0.86, 0.06], [0.75, 0.86, 0.0]], 0.065, 0x6b6fb5);                               // (to left lung)
  vessel([[-0.92, 0.52, -0.16], [-0.6, 0.42, -0.18], [-0.1, 0.36, -0.2], [0.25, 0.32, -0.12]], 0.05, 0xc0463a);    // pulmonary veins
  vessel([[0.92, 0.52, -0.16], [0.6, 0.42, -0.15], [0.42, 0.34, -0.1]], 0.05, 0xc0463a);
  vessel([[0.12, -0.05, 0.12], [0.06, 0.45, 0.1], [0.08, 0.92, 0.0], [0.28, 1.02, -0.18], [0.38, 0.65, -0.38], [0.38, -0.3, -0.38], [0.36, -1.25, -0.34]], 0.085, 0xc0392b);   // aorta
  const lungMat = glass(0xe7a3aa, 0.42, { roughness: 0.8 });
  const lungs = [-1, 1].map(s => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.5, 48, 32), lungMat); m.scale.set(0.62, 1.0, 0.5); m.position.set(s * 1.12, 0.72, -0.1); scene.add(m); return m; });
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.12, 0.6), glass(0xd39b84, 0.35)); body.position.set(-0.05, -1.48, -0.27); scene.add(body);
  for (let i = 0; i < 6; i++) vessel([[0.36, -1.42, -0.34 + i * 0.03 - 0.06], [0.1 - i * 0.05, -1.5 + 0.03 * Math.sin(i), -0.2 + i * 0.04], [-0.47, -1.42, -0.2 + i * 0.01]], 0.012, 0x9c4a6c, 0.6);
  // Valves: small white flaps between the chambers and at the exits
  const valveMat = new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.5, side: THREE.DoubleSide });
  const valves = [[-0.28, -0.02, 0.03], [0.28, -0.01, -0.02], [-0.13, 0.02, 0.16], [0.12, 0.0, 0.12]].map(p => {
    const g = new THREE.Group(); g.position.set(...p);
    for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16, 0, Math.PI), valveMat); f.position.x = s * 0.03; f.rotation.z = s > 0 ? Math.PI : 0; f.userData.s = s; g.add(f); }
    scene.add(g); return g; });
  // Blood: dots that travel one closed loop (two versions, one through each lung)
  const loop = s => [[0.3, -1.46, -0.3], [-0.3, -1.46, -0.25], [-0.47, -1.2, -0.2], [-0.46, -0.6, -0.2], [-0.42, -0.1, -0.12], [-0.36, 0.15, -0.02],
    [-0.34, 0.3, 0.02], [-0.28, 0.0, 0.04], [-0.26, -0.42, 0.08], [-0.16, -0.12, 0.15], [-0.06, 0.4, 0.22], [0, 0.66, 0.16], [s * 0.4, 0.86, 0.06],
    [s * 1.0, 0.95, -0.05], [s * 1.2, 0.72, -0.1], [s * 1.0, 0.5, -0.15], [s * 0.55, 0.42, -0.15], [0.33, 0.32, -0.08], [0.28, 0.0, -0.01], [0.24, -0.45, 0.02],
    [0.12, -0.05, 0.11], [0.06, 0.45, 0.1], [0.08, 0.92, 0.0], [0.28, 1.02, -0.18], [0.38, 0.65, -0.38], [0.38, -0.3, -0.38], [0.36, -1.25, -0.34]];
  const loops = [curveOf(loop(-1), true), curveOf(loop(1), true)];
  const NPTS = loop(1).length;
  // Waypoints (control-point indices) that mark the lesson segments: 0 vena cava, 1 right atrium, 2 lung, 3 lung exit, 4 left atrium, 5 aorta, 6 body
  const W = [2, 6, 13, 15, 17, 21, 0 + NPTS].map(i => i / NPTS);
  const inSeg = (u, a, b) => { const x = W[a], y = W[b]; return y > 1 ? (u >= x || u <= y - 1) : u >= x && u <= y; };
  const oxygen = u => {            // 0 = oxygen-poor (blue), 1 = oxygen-rich (red)
    const lung = [13.3 / NPTS, 14.6 / NPTS], cap = [0.25 / NPTS, 1.4 / NPTS];
    if (u >= lung[0] && u <= lung[1]) return (u - lung[0]) / (lung[1] - lung[0]);
    if (u > lung[1]) return 1;
    if (u >= cap[0] && u <= cap[1]) return 1 - (u - cap[0]) / (cap[1] - cap[0]);
    return u < cap[0] ? 1 : 0;
  };
  const N = 150, dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 12, 10), new THREE.MeshStandardMaterial({ roughness: 0.4, emissive: 0x222222 }), N);
  dots.frustumCulled = false; scene.add(dots);
  const off = Array.from({ length: N }, (_, i) => ({ u: i / N, l: i % 2, j: V((Math.random() - 0.5) * 0.05, (Math.random() - 0.5) * 0.05, (Math.random() - 0.5) * 0.05) }));
  const blue = C(0x3b55c4), red = C(0xd42a2a), dim = C(0x8a8f96), M = new THREE.Matrix4(), col = new THREE.Color();
  const anchors = {
    RA: () => ({ p: V(-0.5, 0.4, 0.15), off: [-110, -40] }), LA: () => ({ p: V(0.5, 0.42, 0.05), off: [110, -40] }),
    RV: () => ({ p: V(-0.45, -0.45, 0.2), off: [-120, 30] }), LV: () => ({ p: V(0.48, -0.5, 0.15), off: [120, 30] }),
    vc: () => ({ p: V(-0.38, 1.12, 0), off: [-100, -20] }), pa: () => ({ p: V(-0.04, 0.5, 0.25), off: [-130, -60] }),
    lungs: () => ({ p: V(-1.12, 1.15, 0), off: [0, -50] }), pv: () => ({ p: V(0.7, 0.44, -0.15), off: [80, 50] }),
    aorta: () => ({ p: V(0.15, 1.0, -0.05), off: [90, -50] }), body: () => ({ p: V(-0.05, -1.5, 0.05), off: [0, 50] }),
    valve: () => ({ p: V(-0.28, -0.02, 0.1), off: [-130, 10] }),
  };
  const views = { front: { dir: V(0, 0.05, 1), center: V(0, -0.05, 0), radius: 1.15 }, wide: { dir: V(0, 0.05, 1), center: V(0, -0.2, 0), radius: 1.85 } };
  let anim = 'beat', segR = null;
  function apply(show = {}) { anim = show.anim || 'beat'; segR = show.seg || null; }
  function update(time) {
    const ph = (time % 1.1) / 1.1, atria = Math.sin(Math.PI * seg(ph, 0, 0.18)) * (1 - seg(ph, 0.18, 0.3)), vent = Math.sin(Math.PI * Math.min(1, Math.max(0, (ph - 0.2) / 0.35)));
    for (const [m, k] of [[RA, atria], [LA, atria], [RV, vent], [LV, vent]]) { const s = m.userData.s, f = 1 - 0.07 * k; m.scale.set(s[0] * f, s[1] * f, s[2] * f); }
    LVwall.scale.set(0.74 * (1 - 0.06 * vent), 0.96 * (1 - 0.06 * vent), 0.66 * (1 - 0.06 * vent));
    valves.forEach((g, i) => { const open = i < 2 ? 1 - vent : vent; g.children.forEach(f => f.rotation.x = open * 1.2 * f.userData.s); });
    const speed = anim === 'beat' ? 0 : 0.055;
    off.forEach((o, i) => {
      const u = (o.u + time * speed * (0.85 + 0.3 * vent)) % 1, p = loops[o.l].getPoint(u).add(o.j);
      const lit = !segR || inSeg(u, segR[0], segR[1]);
      col.copy(blue).lerp(red, oxygen(u)); if (!lit) col.lerp(dim, 0.65);
      const s = anim === 'beat' ? 0.7 : lit ? 1.15 : 0.6;
      M.makeScale(s, s, s).setPosition(p); dots.setMatrixAt(i, M); dots.setColorAt(i, col);
    });
    dots.instanceMatrix.needsUpdate = true; dots.instanceColor.needsUpdate = true;
  }
  return { scene, views, anchors, apply, update };
}
