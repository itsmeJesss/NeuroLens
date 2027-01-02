// NeuroLens Classroom: the three animated teaching models (reflex arc, journey of food, heart and
// double circulation), drawn to look like real tissue rather than a diagram.
// Same shape as every classroom scene: { scene, views, anchors, apply(show), update(t) }.
import * as THREE from 'three';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const C = c => new THREE.Color(c);
const smooth = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
const seg = (t, a, b) => smooth((t - a) / (b - a));
const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();   // repeatable "random"
function lights(scene, env) {
  scene.environment = env; scene.environmentIntensity = 0.55;
  scene.add(new THREE.HemisphereLight(0xfff4ee, 0x43484f, 0.8));
  const k = new THREE.DirectionalLight(0xfff1e6, 2.4); k.position.set(2.5, 3, 3.5); scene.add(k);
  const r = new THREE.DirectionalLight(0xdfe9ff, 1.3); r.position.set(-3, 1.5, -2.5); scene.add(r);
}

// ---------------------------------------------------------------------------------------------
// Fresh-tissue material. Everything is procedural (no image files):
//   bump   fine grain on the surface under a wet clear coat
//   blot   blotchy colour, because real tissue is never one flat colour
//   ves    a web of small surface blood vessels
//   stripe muscle fibres running along a lathe-shaped muscle
//   sss    light that soaks in and comes back out reddish
//   back   colour of the inside when the part is cut open
//   rim    see-through in the middle and solid at the edges, like a wet vessel wall or a membrane
const NOISE = `
float nlH(vec3 p){p=fract(p*0.3183099+0.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float nlN(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);
 return mix(mix(mix(nlH(i),nlH(i+vec3(1,0,0)),f.x),mix(nlH(i+vec3(0,1,0)),nlH(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(nlH(i+vec3(0,0,1)),nlH(i+vec3(1,0,1)),f.x),mix(nlH(i+vec3(0,1,1)),nlH(i+vec3(1,1,1)),f.x),f.y),f.z);}
float nlF(vec3 p){return 0.6*nlN(p)+0.3*nlN(p*2.13+7.1)+0.1*nlN(p*4.7+3.3);}
float nlRidge(vec3 p,float w){vec3 q=p+1.1*vec3(nlF(p*0.5),nlF(p*0.5+11.3),nlF(p*0.5+23.7));return 1.0-smoothstep(0.0,w,abs(nlF(q)-0.5));}
`;
let matId = 0;
function fresh(color, o = {}, base = {}) {
  const P = { bump: 0.18, freq: 40, blot: 0.08, ves: 0, vfreq: 6, stripe: 0, sfreq: 60, sss: 0.12, back: null, rim: 0, speck: 0, ...o };
  const mat = new THREE.MeshPhysicalMaterial({ color, roughness: 0.45, metalness: 0, clearcoat: 0.7, clearcoatRoughness: 0.16,
    sheen: 0.12, sheenColor: C(0xff9a88), ...base });
  if (P.rim) { mat.transparent = true; mat.depthWrite = false; }
  if (P.back) mat.side = THREE.DoubleSide;
  const back = C(P.back ?? 0), id = matId++;
  mat.userData.uni = { uBeat: { value: 0 }, uTime: { value: 0 } };
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, mat.userData.uni);
    if (P.pre) P.pre(sh);
    sh.vertexShader = 'varying vec3 vNlO;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vNlO = position;');
    sh.fragmentShader = 'varying vec3 vNlO;\n' + NOISE + sh.fragmentShader
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 p = vNlO * ${P.freq.toFixed(2)}; float e = 0.35, n0 = nlF(p);
          vec3 g = vec3(nlF(p + vec3(e,0,0)), nlF(p + vec3(0,e,0)), nlF(p + vec3(0,0,e))) - n0;
          ${P.stripe ? `float a0 = atan(vNlO.x, vNlO.z) * ${P.sfreq.toFixed(1)}; g.x += ${P.stripe.toFixed(2)} * 0.6 * cos(a0 + 3.0 * nlN(vNlO * 9.0));` : ''}
          g = mat3(viewMatrix) * (g / e); normal = normalize(normal - ${P.bump.toFixed(3)} * (g - dot(g, normal) * normal)); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        { float b = nlF(vNlO * 3.1 + 2.0);
          diffuseColor.rgb *= mix(vec3(1.0 - ${P.blot.toFixed(3)}, 1.0 - 0.4 * ${P.blot.toFixed(3)}, 1.0 + 0.3 * ${P.blot.toFixed(3)}),
                                  vec3(1.0 + ${P.blot.toFixed(3)}, 1.0 - 0.5 * ${P.blot.toFixed(3)}, 1.0 - 0.7 * ${P.blot.toFixed(3)}), smoothstep(0.3, 0.7, b));
          ${P.stripe ? `diffuseColor.rgb *= 0.86 + 0.14 * smoothstep(-0.4, 0.6, sin(atan(vNlO.x, vNlO.z) * ${P.sfreq.toFixed(1)} + 3.0 * nlN(vNlO * 9.0)));` : ''}
          ${P.speck ? `diffuseColor.rgb *= 1.0 - ${P.speck.toFixed(2)} * smoothstep(0.62, 0.8, nlN(vNlO * ${(P.freq * 1.7).toFixed(1)}));` : ''}
          ${P.ves ? `float v = max(0.8 * nlRidge(vNlO * ${P.vfreq.toFixed(2)}, 0.012), 0.55 * nlRidge(vNlO * ${(P.vfreq * 3.2).toFixed(2)} + 5.0, 0.014));
            float vein = step(0.55, nlF(vNlO * ${(P.vfreq * 0.5).toFixed(2)} + 40.0));
            diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.5, 0.05, 0.06), vec3(0.3, 0.1, 0.24), vein), clamp(v * ${P.ves.toFixed(2)}, 0.0, 1.0));` : ''}
          ${P.back !== null ? `if (!gl_FrontFacing) diffuseColor.rgb = vec3(${back.r.toFixed(3)}, ${back.g.toFixed(3)}, ${back.b.toFixed(3)}) * (0.85 + 0.3 * nlF(vNlO * 14.0));` : ''} }`)
      .replace('#include <opaque_fragment>', `
        { float ndv = clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0), f = 1.0 - ndv;
          outgoingLight += ${P.sss.toFixed(3)} * diffuseColor.rgb * vec3(1.0, 0.38, 0.28) * (0.3 + 0.9 * f * f);
          ${P.rim ? `diffuseColor.a *= mix(${P.rim.toFixed(2)}, 1.0, pow(f, 1.6));` : ''} }
        #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => 'fresh' + id;
  return mat;
}

// A tube whose radius changes along its length; stores u (0..1 along the curve) for shaders
function varTube(curve, radiusAt, { seg: n = 200, rad = 20, colorAt, caps = false } = {}) {
  const pos = [], nor = [], uu = [], rr = [], col = [], idx = [];
  const fr = curve.computeFrenetFrames(n, false);
  for (let i = 0; i <= n; i++) {
    // frames are spaced by arc length, so place each ring at the same arc-length point; u stays the curve parameter
    const s = i / n, u = curve.getUtoTmapping(s), c = curve.getPoint(u), r = radiusAt(u), N = fr.normals[i], B = fr.binormals[i], cc = colorAt ? C(colorAt(u)) : null;
    for (let j = 0; j < rad; j++) {
      const a = j / rad * Math.PI * 2, nx = Math.cos(a) * N.x + Math.sin(a) * B.x, ny = Math.cos(a) * N.y + Math.sin(a) * B.y, nz = Math.cos(a) * N.z + Math.sin(a) * B.z;
      pos.push(c.x + r * nx, c.y + r * ny, c.z + r * nz); nor.push(nx, ny, nz); uu.push(u); rr.push(r); if (cc) col.push(cc.r, cc.g, cc.b);
    }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < rad; j++) { const a = i * rad + j, b = i * rad + (j + 1) % rad, c = a + rad, d = b + rad; idx.push(a, b, c, b, d, c); }
  if (caps) for (const [end, i0] of [[0, 0], [1, n * rad]]) {       // close both ends
    const c = curve.getPoint(end), t = curve.getTangent(end).multiplyScalar(end ? 1 : -1), k = pos.length / 3;
    pos.push(c.x, c.y, c.z); nor.push(t.x, t.y, t.z); uu.push(end); rr.push(0); if (colorAt) { const cc = C(colorAt(end)); col.push(cc.r, cc.g, cc.b); }
    for (let j = 0; j < rad; j++) { const a = i0 + j, b = i0 + (j + 1) % rad; end ? idx.push(k, a, b) : idx.push(k, b, a); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('aU', new THREE.Float32BufferAttribute(uu, 1)); g.setAttribute('aR', new THREE.Float32BufferAttribute(rr, 1));
  if (col.length) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); return g;
}
const curveOf = (pts, closed = false) => new THREE.CatmullRomCurve3(pts.map(p => p.isVector3 ? p.clone() : V(...p)), closed, 'centripetal');
const tube = (pts, r, mat, n = 60, rs = 12) => new THREE.Mesh(new THREE.TubeGeometry(pts.getPoint ? pts : curveOf(pts), n, r, rs, false), mat);
const ball = (r, mat, p) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28), mat); if (p) m.position.set(...p); return m; };
// A lumpy ball (food, glands, fat): a sphere pushed in and out by noise
function lumpy(r, amt, detail = 4, seed = 1) {
  const g = new THREE.IcosahedronGeometry(r, detail), p = g.attributes.position, v = V();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = Math.sin(v.x * 37 + seed) * Math.sin(v.y * 41 + seed * 2) * Math.sin(v.z * 43 + seed * 3) + 0.5 * Math.sin(v.x * 91 + v.y * 77 + seed);
    v.multiplyScalar(1 + amt * n); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
}
// A spindle-shaped muscle (or gland) along the y axis, with thin tendons at both ends
function spindle(len, r, tendon = 0.1) {
  const pts = []; for (let i = 0; i <= 40; i++) { const t = i / 40, inT = t < tendon || t > 1 - tendon, s = (t - tendon) / (1 - 2 * tendon);
    pts.push(new THREE.Vector2(inT ? r * 0.16 : r * (0.16 + 0.84 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, s)))), 0.75)), (t - 0.5) * len)); }
  return new THREE.LatheGeometry(pts, 48);
}
// Glowing signal: a bright head with a fading tail that follows it
class Signal {
  constructor(scene, color = 0xfff3a0, n = 9) {
    this.parts = Array.from({ length: n }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(i ? 0.03 * (1 - i / n) + 0.008 : 0.042, 16, 12),
      new THREE.MeshBasicMaterial({ color: i ? 0xffd24a : color, transparent: true, opacity: i ? 0.75 * (1 - i / n) : 1, toneMapped: false, depthWrite: false }));
      scene.add(m); return m; });
    this.halo = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.28, toneMapped: false, depthWrite: false }));
    this.parts[0].add(this.halo); this.light = new THREE.PointLight(0xffd66a, 0.6, 0.45); this.parts[0].add(this.light);
  }
  // at(u) gives the world point; trail points sit a little behind along the same path
  set(at, u, flash = 0) {
    if (at === null) { this.parts.forEach(p => p.visible = false); return; }
    this.parts.forEach((p, i) => { const q = at(Math.max(0, u - i * 0.011)); p.visible = u - i * 0.011 > -0.005; if (q) p.position.copy(q); });
    this.halo.scale.setScalar(1 + 1.2 * flash); this.light.intensity = 0.5 + 1.2 * flash;
  }
}
// Myelinated nerve fibre along a curve: thin coloured axon, pale myelin sleeves, bare gaps (nodes of Ranvier)
function nerve(curve, color, { parent, nodes = 14, sheath = true, r = 0.0075 } = {}) {
  const g = new THREE.Group(); if (parent) parent.add(g);
  const axon = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, r, 8), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.55, roughness: 0.4 }));
  g.add(axon);
  if (sheath) {
    const L = curve.getLength() / nodes, cap = new THREE.CapsuleGeometry(0.017, L * 0.7, 6, 14);
    const tint = C(color).lerp(C(0xf3eee4), 0.72);
    const inst = new THREE.InstancedMesh(cap, fresh(tint, { bump: 0.05, freq: 90, blot: 0.03, sss: 0.08 }, { roughness: 0.3, clearcoat: 0.9 }), nodes);
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = V(0, 1, 0);
    for (let i = 0; i < nodes; i++) { const u = (i + 0.5) / nodes; q.setFromUnitVectors(up, curve.getTangentAt(u)); M.compose(curve.getPointAt(u), q, V(1, 1, 1)); inst.setMatrixAt(i, M); }
    g.add(inst);
  }
  return g;
}
// The signal hops from gap to gap along a myelinated fibre (saltatory conduction)
const hop = (u, n) => { const s = u * n, i = Math.floor(s), f = s - i, e = f < 0.5 ? 8 * f ** 4 : 1 - 8 * (1 - f) ** 4; return Math.min(1, (i + e) / n); };
const flashOf = (u, n) => { const f = (u * n) % 1; return Math.max(0, 1 - Math.min(f, 1 - f) * 8); };
// Little branching twigs (dendrites, nerve endings, small vessels) growing from a point
function twigs(from, dir, { n = 5, len = 0.1, depth = 2, spread = 1.1, r = 0.005, plane = null } = {}) {
  const out = [];
  const grow = (p, d, L, k) => {
    for (let i = 0; i < (k === depth ? n : 2); i++) {
      const a = (rnd() - 0.5) * spread * 2, nd = d.clone().applyAxisAngle(plane || V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(), a).normalize();
      const mid = p.clone().addScaledVector(nd, L * 0.5).add(V((rnd() - 0.5) * L * 0.2, (rnd() - 0.5) * L * 0.2, plane ? 0 : (rnd() - 0.5) * L * 0.2));
      const end = p.clone().addScaledVector(nd, L);
      out.push(new THREE.TubeGeometry(curveOf([p, mid, end]), 8, r * (k / depth + 0.3), 6));
      if (k > 1) grow(end, nd, L * 0.6, k - 1);
    }
  };
  grow(from.clone(), dir.clone().normalize(), len, depth);
  return out;
}
const mergeInto = (geos, mat) => { const g = new THREE.Group(); geos.forEach(x => g.add(new THREE.Mesh(x, mat))); return g; };

// ======================================= REFLEX ARC ======================================
export function reflexScene(env) {
  const scene = new THREE.Scene(); lights(scene, env);
  const CORD = V(-1.75, 0.85, 0);
  // --- Backbone: one vertebra seen end-on, with the spinal cord through its canal (dorsal side up)
  const bone = fresh(0xe6d8bd, { bump: 0.35, freq: 70, blot: 0.1, sss: 0.05, speck: 0.12 }, { roughness: 0.7, clearcoat: 0.15, sheen: 0 });
  const ext = (shape, depth = 0.3) => { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 4, curveSegments: 32 }); g.translate(0, 0, -depth / 2); return g; };
  const vb = new THREE.Shape(); vb.absellipse(0, -0.56, 0.34, 0.2, 0, Math.PI * 2);
  const arch = new THREE.Shape(); arch.absarc(0, 0, 0.36, -0.35 * Math.PI, 1.35 * Math.PI, false); arch.absarc(0, 0, 0.3, 1.35 * Math.PI, -0.35 * Math.PI, true);
  const spin = new THREE.Shape(); spin.moveTo(-0.08, 0.3); spin.quadraticCurveTo(-0.05, 0.55, -0.02, 0.72); spin.lineTo(0.02, 0.72); spin.quadraticCurveTo(0.05, 0.55, 0.08, 0.3); spin.lineTo(-0.08, 0.3);
  const tp = s => { const t = new THREE.Shape(); t.moveTo(0.24 * s, 0.02); t.quadraticCurveTo(0.44 * s, 0.1, 0.56 * s, 0.16); t.lineTo(0.56 * s, 0.06); t.quadraticCurveTo(0.44 * s, -0.04, 0.26 * s, -0.14); t.lineTo(0.24 * s, 0.02); return t; };
  const ped = s => { const t = new THREE.Shape(); t.moveTo(0.2 * s, -0.22); t.lineTo(0.28 * s, -0.22); t.lineTo(0.22 * s, -0.42); t.lineTo(0.12 * s, -0.42); t.lineTo(0.2 * s, -0.22); return t; };
  const vert = new THREE.Group(); [vb, arch, spin, tp(1), tp(-1), ped(1), ped(-1)].forEach(s => vert.add(new THREE.Mesh(ext(s), bone)));
  vert.position.copy(CORD); scene.add(vert);
  // Spinal cord: white matter, pale pia with fine vessels, grey "butterfly" inside
  const cordMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.5, 64, 1, false),
    fresh(0xf2e9dd, { bump: 0.08, freq: 30, blot: 0.05, ves: 0.5, vfreq: 9, sss: 0.1 }));
  cordMesh.rotation.x = Math.PI / 2; cordMesh.position.copy(CORD); scene.add(cordMesh);
  const fly = new THREE.Shape();
  [[0, 0.05], [0.05, 0.16], [0.13, 0.2], [0.13, 0.12], [0.07, 0.03], [0.1, -0.1], [0.16, -0.17], [0.07, -0.18], [0.02, -0.06], [0, -0.05],
   [-0.02, -0.06], [-0.07, -0.18], [-0.16, -0.17], [-0.1, -0.1], [-0.07, 0.03], [-0.13, 0.12], [-0.13, 0.2], [-0.05, 0.16]].forEach(([x, y], i) => i ? fly.lineTo(x, y) : fly.moveTo(x, y));
  const grey = new THREE.Mesh(new THREE.ExtrudeGeometry(fly, { depth: 0.505, bevelEnabled: false, curveSegments: 6 }),
    fresh(0x9a8580, { bump: 0.12, freq: 80, blot: 0.12, sss: 0.08 }, { clearcoat: 0.4 }));
  grey.position.copy(CORD).add(V(0, 0, -0.2525)); scene.add(grey);
  const canal = ball(0.012, new THREE.MeshStandardMaterial({ color: 0x5a3c3c }), [CORD.x, CORD.y, CORD.z + 0.255]); scene.add(canal);

  // --- Arm: upper arm fixed, forearm and hand turn at the elbow. Skin is see-through so bones, muscles and nerves show.
  const SH = V(-0.95, 0.25, 0), EL = V(-0.15, -0.3, 0);
  const skin = fresh(0xd9a27e, { bump: 0.1, freq: 160, blot: 0.06, sss: 0.3, rim: 0.5 }, { transparent: true, opacity: 0.8, roughness: 0.55, clearcoat: 0.25 });
  const upperCurve = curveOf([[SH.x - 0.14, SH.y + 0.08, 0], SH, [-0.55, -0.04, 0], EL]);
  const upper = new THREE.Mesh(varTube(upperCurve, u => 0.15 - 0.045 * u + 0.03 * Math.exp(-(((u - 0.2) / 0.15) ** 2)), { seg: 80, rad: 32, caps: true }), skin);
  upper.renderOrder = 5; scene.add(upper);
  const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.2, 40, 28), skin); shoulder.position.set(SH.x - 0.16, SH.y + 0.08, 0); shoulder.renderOrder = 5; scene.add(shoulder);
  const humerus = tube([[SH.x - 0.1, SH.y + 0.06, 0], [-0.55, -0.03, 0], [EL.x - 0.03, EL.y + 0.02, 0]], 0.028, bone); scene.add(humerus);
  scene.add(ball(0.045, bone, [SH.x - 0.12, SH.y + 0.07, 0]));
  const muscle = c => fresh(c, { bump: 0.25, freq: 50, blot: 0.08, stripe: 1, sfreq: 70, sss: 0.18 }, { clearcoat: 0.8, clearcoatRoughness: 0.2 });
  const bicepsLen = SH.distanceTo(EL) * 0.92, bicepsPos = SH.clone().lerp(EL, 0.52).add(V(0.02, 0.055, 0.045));
  const biceps = new THREE.Mesh(spindle(bicepsLen, 0.085, 0.12), muscle(0xa8362f)); biceps.position.copy(bicepsPos);
  biceps.rotation.z = Math.atan2(EL.y - SH.y, EL.x - SH.x) - Math.PI / 2; scene.add(biceps);
  const triceps = new THREE.Mesh(spindle(bicepsLen * 0.95, 0.07, 0.14), muscle(0x8e2f2a)); triceps.position.copy(SH.clone().lerp(EL, 0.5).add(V(-0.02, -0.06, -0.05)));
  triceps.rotation.z = biceps.rotation.z; scene.add(triceps);
  const pivot = new THREE.Group(); pivot.position.copy(EL); scene.add(pivot);
  const foreCurve = curveOf([[-0.02, 0, 0], [0.45, 0.02, 0], [0.95, 0.0, 0]]);
  const fore = new THREE.Mesh(varTube(foreCurve, u => 0.072 + 0.04 * Math.pow(1 - u, 0.8) + 0.018 * Math.exp(-(((u - 0.25) / 0.16) ** 2)), { seg: 80, rad: 32, caps: true }), skin);
  fore.renderOrder = 5; pivot.add(fore);
  const elbowBall = new THREE.Mesh(new THREE.SphereGeometry(0.12, 32, 24), skin); elbowBall.renderOrder = 5; pivot.add(elbowBall);
  pivot.add(tube([[0.0, 0.015, 0.02], [0.5, 0.02, 0.025], [0.93, 0.0, 0.03]], 0.016, bone), tube([[0.0, -0.02, -0.02], [0.5, -0.02, -0.025], [0.93, -0.01, -0.03]], 0.015, bone));
  const flexor = new THREE.Mesh(spindle(0.62, 0.045, 0.2), muscle(0xa33a32)); flexor.rotation.z = -Math.PI / 2; flexor.position.set(0.36, 0.035, 0.03); pivot.add(flexor);
  // Hand: palm, four fingers and a thumb
  const palmG = new THREE.SphereGeometry(0.5, 48, 32), pp = palmG.attributes.position;
  for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), y = pp.getY(i), z = pp.getZ(i); pp.setXYZ(i, x * 0.34, y * (0.12 - 0.03 * x), z * (0.3 + 0.04 * x)); }
  palmG.computeVertexNormals();
  const palm = new THREE.Mesh(palmG, skin); palm.position.set(1.1, -0.02, 0); palm.renderOrder = 5; pivot.add(palm);
  const fingerTip = [];
  [[0.2, -0.108], [0.23, -0.036], [0.21, 0.036], [0.17, 0.104]].forEach(([L, z], i) => {
    const k = V(1.25, -0.025, z * 0.95), c = curveOf([k, k.clone().add(V(L * 0.5, -0.02, 0)), k.clone().add(V(L * 0.9, -0.07, 0)), k.clone().add(V(L, -0.1, 0))]);
    const f = new THREE.Mesh(varTube(c, u => 0.028 - 0.007 * u, { seg: 30, rad: 18, caps: true }), skin); f.renderOrder = 5; pivot.add(f);
    const tip = c.getPoint(1); const cap = new THREE.Mesh(new THREE.SphereGeometry(0.021, 20, 14), skin); cap.position.copy(tip); cap.renderOrder = 5; pivot.add(cap); fingerTip.push(tip);
  });
  const thumbC = curveOf([[1.0, -0.02, 0.12], [1.12, -0.05, 0.2], [1.24, -0.08, 0.22], [1.31, -0.1, 0.21]]);
  const thumb = new THREE.Mesh(varTube(thumbC, u => 0.034 - 0.01 * u, { seg: 30, rad: 18, caps: true }), skin); thumb.renderOrder = 5; pivot.add(thumb);
  const RTIP = fingerTip[3].clone();             // the fingertip nearest the viewer holds the heat receptors

  // --- Candle with a living flame
  const wax = fresh(0xf1e6cf, { bump: 0.05, freq: 30, blot: 0.04, sss: 0.35 }, { roughness: 0.5, clearcoat: 0.2, sheen: 0 });
  const FX = EL.x + RTIP.x, candle = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.075, 0.45, 40), wax); candle.position.set(FX, -1.06, 0.1); scene.add(candle);
  const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.04, 40), new THREE.MeshPhysicalMaterial({ color: 0xb8a68a, metalness: 0.6, roughness: 0.35 })); dish.position.set(FX, -1.3, 0.1); scene.add(dish);
  scene.add(tube([[FX, -0.83, 0.1], [FX, -0.79, 0.1]], 0.006, new THREE.MeshStandardMaterial({ color: 0x2a2320 })));
  const prof = []; for (let i = 0; i <= 24; i++) { const t = i / 24; prof.push(new THREE.Vector2(0.055 * Math.sin(Math.PI * Math.pow(t, 0.6)) * (1 - 0.3 * t), t * 0.24)); }
  const flameMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    uniforms: { uT: { value: 0 } },
    vertexShader: `uniform float uT; varying float vY; varying vec3 vN, vV;
      void main(){ vec3 p = position; vY = p.y / 0.24; float w = sin(uT * 11.0 + p.y * 30.0) * 0.012 * vY * vY + sin(uT * 23.0) * 0.006 * vY;
        p.x += w; p.z += cos(uT * 13.0 + p.y * 25.0) * 0.008 * vY; p.y *= 1.0 + 0.1 * sin(uT * 17.0);
        vN = normalMatrix * normal; vec4 mv = modelViewMatrix * vec4(p, 1.0); vV = -mv.xyz; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying float vY; varying vec3 vN, vV;
      void main(){ float core = abs(dot(normalize(vN), normalize(vV)));
        vec3 c = mix(vec3(0.25, 0.4, 1.0), vec3(1.0, 0.62, 0.15), smoothstep(0.0, 0.25, vY)); c = mix(c, vec3(1.0, 0.95, 0.75), core * core * smoothstep(0.1, 0.5, vY));
        gl_FragColor = vec4(c * (0.6 + 0.8 * core), (0.25 + 0.75 * core) * (1.0 - smoothstep(0.75, 1.0, vY))); }` });
  const flame = new THREE.Mesh(new THREE.LatheGeometry(prof, 32), flameMat); flame.position.set(FX, -0.82, 0.1); scene.add(flame);
  const glowLight = new THREE.PointLight(0xffa040, 1.6, 1.4); glowLight.position.set(FX, -0.62, 0.2); scene.add(glowLight);

  // --- Nerve cells. Sensory (blue) from the fingertip to the back of the cord, relay (yellow) inside the grey matter,
  //     motor (red) from the front of the cord to the biceps, and a fibre going up toward the brain (purple).
  const F = 0.19;
  const dorsal = CORD.clone().add(V(0.09, 0.14, 0.27)), ventral = CORD.clone().add(V(0.1, -0.12, 0.27));
  const sensoryForeLocal = curveOf([RTIP.clone().setZ(RTIP.z + 0.02), [1.2, -0.05, F], [0.6, 0.065, F], [0.0, 0.06, F]]);
  nerve(sensoryForeLocal, 0x3b7ddd, { parent: pivot, nodes: 9 });
  const DRG = V(-1.33, 0.98, 0.2);
  const sensoryUpper = curveOf([[EL.x, EL.y + 0.06, F], [-0.55, 0.13, F], [SH.x, SH.y + 0.24, F], DRG, [dorsal.x + 0.12, dorsal.y + 0.05, 0.27], dorsal]);
  scene.add(nerve(sensoryUpper, 0x3b7ddd, { nodes: 14 }));
  const ganglion = new THREE.Mesh(new THREE.SphereGeometry(0.05, 32, 24), fresh(0x6f8fc8, { bump: 0.2, freq: 60, blot: 0.1, sss: 0.15 })); ganglion.scale.set(1.4, 1, 1); ganglion.position.copy(DRG); scene.add(ganglion);
  const relayC = curveOf([dorsal, [CORD.x + 0.03, CORD.y + 0.02, 0.28], ventral]);
  scene.add(nerve(relayC, 0xe0a028, { sheath: false, r: 0.009 }));
  const relaySoma = ball(0.026, fresh(0xe0a028, { bump: 0.1, freq: 80, sss: 0.1 }), [CORD.x + 0.03, CORD.y + 0.02, 0.28]); scene.add(relaySoma);
  scene.add(mergeInto(twigs(relaySoma.position, V(-1, 0.3, 0), { n: 4, len: 0.05, depth: 2, r: 0.004, plane: V(0, 0, 1) }), new THREE.MeshStandardMaterial({ color: 0xe0a028, emissive: 0xe0a028, emissiveIntensity: 0.4 })));
  const motorC = curveOf([ventral, [ventral.x + 0.2, ventral.y - 0.05, 0.24], [-1.25, 0.35, F], [SH.x, SH.y - 0.02, F], bicepsPos.clone().setZ(0.13)]);
  scene.add(nerve(motorC, 0xd9453b, { nodes: 12 }));
  const motorSoma = ball(0.04, fresh(0xd9453b, { bump: 0.15, freq: 70, sss: 0.12 }), ventral.toArray()); scene.add(motorSoma);
  scene.add(mergeInto(twigs(ventral, V(-1, -0.4, 0), { n: 5, len: 0.07, depth: 2, r: 0.005, plane: V(0, 0, 1) }), new THREE.MeshStandardMaterial({ color: 0xd9453b, emissive: 0xd9453b, emissiveIntensity: 0.4 })));
  scene.add(mergeInto(twigs(bicepsPos.clone().setZ(0.13), V(0.3, -1, 0.2), { n: 4, len: 0.05, depth: 1, r: 0.005 }), new THREE.MeshStandardMaterial({ color: 0xd9453b, emissive: 0xd9453b, emissiveIntensity: 0.4 })));
  const endings = mergeInto(twigs(RTIP.clone().setZ(RTIP.z + 0.02), V(1, -0.3, 0), { n: 4, len: 0.035, depth: 2, r: 0.003 }), new THREE.MeshStandardMaterial({ color: 0x5b9bff, emissive: 0x5b9bff, emissiveIntensity: 0.6 }));
  pivot.add(endings);
  const toBrain = curveOf([dorsal, [dorsal.x - 0.05, dorsal.y + 0.3, 0.27], [CORD.x, CORD.y + 0.9, 0.2], [CORD.x, CORD.y + 1.45, 0.1]]);
  scene.add(nerve(toBrain, 0x8f73c9, { nodes: 10 }));
  const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.12, 24), new THREE.MeshStandardMaterial({ color: 0x8f73c9, emissive: 0x8f73c9, emissiveIntensity: 0.4 }));
  arrow.position.set(CORD.x, CORD.y + 1.5, 0.1); scene.add(arrow);
  // Receptor glow and the travelling signals
  const receptor = ball(0.03, new THREE.MeshBasicMaterial({ color: 0xffd34d, transparent: true, opacity: 0.85, toneMapped: false, depthWrite: false })); receptor.position.copy(RTIP).setZ(RTIP.z + 0.02); pivot.add(receptor);
  const sig = new Signal(scene), sig2 = new Signal(scene, 0xe9dcff);
  const SN = 9 + 14, MN = 12;                       // myelin gaps along the sensory and motor paths
  const sensoryAt = u => u < 0.42 ? sensoryForeLocal.getPoint(u / 0.42).applyMatrix4(pivot.matrixWorld) : sensoryUpper.getPoint((u - 0.42) / 0.58);

  const anchors = {
    flame: () => ({ p: flame.position.clone().add(V(0, 0.05, 0)), off: [110, 20] }),
    receptor: () => ({ p: receptor.getWorldPosition(V()), off: [70, -60] }),
    hand: () => ({ p: palm.getWorldPosition(V()), off: [60, -90] }),
    sensory: () => ({ p: sensoryUpper.getPoint(0.3), off: [10, -70] }),
    motor: () => ({ p: motorC.getPoint(0.55), off: [-30, 70] }),
    relay: () => ({ p: relayC.getPoint(0.5), off: [-150, -20] }),
    cord: () => ({ p: CORD.clone().add(V(-0.2, -0.1, 0.25)), off: [-90, 60] }),
    muscle: () => ({ p: biceps.position.clone().add(V(0, 0.02, 0.06)), off: [-20, 90] }),
    tobrain: () => ({ p: arrow.position.clone(), off: [110, 0] }),
  };
  const views = {
    side: { dir: V(0, 0.05, 1), center: V(-0.28, 0.02, 0), radius: 1.6 },
    hand: { dir: V(0.15, 0.1, 1), center: V(1.15, -0.55, 0), radius: 0.75 },
    cord: { dir: V(0, 0.02, 1), center: CORD.clone().add(V(0.05, 0, 0)), radius: 0.62 },
    wide: { dir: V(0, 0.05, 1), center: V(-0.35, 0.4, 0), radius: 1.85 },
  };
  let anim = 'idle';
  const HOVER = 0.32;
  function apply(show = {}) { anim = show.anim || 'idle'; }
  const T = { lower: [0, 0.9], detect: [0.9, 1.5], sensory: [1.5, 3.3], relay: [3.3, 3.9], motor: [3.9, 5.3], pull: [5.3, 6.0], end: 7.5 };
  function update(time) {
    flameMat.uniforms.uT.value = time; glowLight.intensity = 1.4 + 0.35 * Math.sin(time * 23) + 0.2 * Math.sin(time * 37);
    let ang = HOVER, contract = 0, glowR = 0, s1 = null, s2 = null;
    const loop = P => time % P;
    const sensoryS = u => [sensoryAt, hop(u, SN), flashOf(u, SN)], motorS = u => [x => motorC.getPoint(x), hop(u, MN), flashOf(u, MN)], relayS = u => [x => relayC.getPoint(x), u, 0];
    if (anim === 'idle') ang = HOVER + 0.04 * Math.sin(time * 1.5);
    else if (anim === 'stimulus') { const t = loop(3.2); ang = HOVER * (1 - seg(t, 0, 0.9)); glowR = t > 0.9 ? 0.5 + 0.5 * Math.sin(time * 12) : 0; }
    else if (anim === 'sensory') { const t = loop(2.8); ang = 0; glowR = 0.6; s1 = sensoryS(Math.min(1, t / 2.2)); }
    else if (anim === 'relay') { const t = loop(2.2); ang = 0; s1 = relayS(Math.min(1, t / 1.5)); }
    else if (anim === 'motor') { const t = loop(2.6); ang = 0; s1 = motorS(Math.min(1, t / 2.0)); contract = seg(t, 2.0, 2.3) * (1 - seg(t, 2.4, 2.6)); }
    else if (anim === 'effector') { const t = loop(3); contract = seg(t, 0.2, 0.7) * (1 - seg(t, 2.3, 2.9)); ang = 0.75 * contract; }
    else if (anim === 'full' || anim === 'brain') {
      const t = loop(anim === 'brain' ? 9 : T.end), k = ([a, b]) => (t - a) / (b - a);
      ang = HOVER * (1 - seg(t, ...T.lower));
      glowR = t > T.detect[0] && t < T.sensory[1] ? 0.5 + 0.5 * Math.sin(time * 12) : 0;
      if (t >= T.sensory[0] && t < T.sensory[1]) s1 = sensoryS(k(T.sensory));
      else if (t >= T.relay[0] && t < T.relay[1]) s1 = relayS(k(T.relay));
      else if (t >= T.motor[0] && t < T.motor[1]) s1 = motorS(k(T.motor));
      if (t >= T.pull[0]) { contract = seg(t, T.pull[0], T.pull[1]) * (1 - seg(t, T.end - 0.6, T.end)); ang = Math.max(ang, 0.75 * contract); }
      if (anim === 'brain' && t >= T.relay[0]) { const b = (t - T.relay[0]) / 4.2; if (b < 1) s2 = [x => toBrain.getPoint(x), hop(b, 10), flashOf(b, 10)]; }
    }
    pivot.rotation.z = ang; pivot.updateMatrixWorld(true);
    biceps.scale.set(1 + 0.42 * contract, 1 - 0.16 * contract, 1 + 0.35 * contract);
    receptor.scale.setScalar(1 + 1.6 * glowR); receptor.material.opacity = 0.35 + 0.6 * glowR;
    s1 ? sig.set(s1[0], s1[1], s1[2]) : sig.set(null); s2 ? sig2.set(s2[0], s2[1], s2[2]) : sig2.set(null);
  }
  return { scene, views, anchors, apply, update };
}

// =================================== DIGESTION ===========================================
export function digestionScene(env) {
  const scene = new THREE.Scene(); lights(scene, env);
  const ghost = new THREE.MeshStandardMaterial({ color: 0xe9c3a3, transparent: true, opacity: 0.07, depthWrite: false, roughness: 0.8, envMapIntensity: 0.2 });
  const head = ball(0.34, ghost, [0, 2.1, 0]); head.scale.set(0.9, 1.1, 1); scene.add(head);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.3, 32), ghost); neck.position.set(0, 1.68, 0); scene.add(neck);
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.62, 1.55, 16, 48), ghost); torso.position.set(0, 0.42, 0); torso.scale.set(1.12, 1, 0.55); scene.add(torso);
  [head, neck, torso].forEach(m => m.renderOrder = 9);
  // The alimentary canal: [x, y, z, radius, colour, region]
  const P = [], add = (x, y, z, r, c, reg) => P.push({ p: [x, y, z], r, c, reg });
  const OE = 0xc98a80, ST = 0xd49a8a, SI = 0xdcaa94, LI = 0xceab96, RE = 0xc59a88;
  add(0, 2.02, 0.26, 0.06, 0xb8605e, 'mouth'); add(0, 1.9, 0.12, 0.045, 0xc07a74, 'mouth'); add(0, 1.72, 0.05, 0.034, OE, 'oesophagus');
  add(0.02, 1.4, 0.02, 0.03, OE, 'oesophagus'); add(0.04, 1.08, 0.0, 0.03, OE, 'oesophagus'); add(0.08, 0.9, 0.0, 0.035, OE, 'oesophagus');
  add(0.16, 0.8, 0.02, 0.07, ST, 'stomach'); add(0.34, 0.83, 0.05, 0.145, ST, 'stomach'); add(0.48, 0.66, 0.08, 0.185, ST, 'stomach');
  add(0.46, 0.44, 0.08, 0.17, ST, 'stomach'); add(0.3, 0.32, 0.07, 0.13, ST, 'stomach'); add(0.1, 0.33, 0.05, 0.085, ST, 'stomach');
  add(-0.03, 0.37, 0.04, 0.05, SI, 'small'); add(-0.16, 0.33, 0.02, 0.04, SI, 'small'); add(-0.22, 0.2, 0.0, 0.038, SI, 'small');
  // Small intestine: loose coils packed into the middle of the belly
  for (let i = 0; i < 7; i++) {
    const y0 = 0.02 - i * 0.094, dir = i % 2 ? -1 : 1, w = 0.3 + 0.07 * Math.sin(i * 2.3);
    for (let k = 0; k < 6; k++) { const t = k / 5, x = (-w + 2 * w * t) * dir + 0.03 * Math.sin(i * 1.9);
      add(x, y0 + 0.042 * Math.sin(t * Math.PI * 2.5 + i * 1.7), 0.04 + 0.06 * Math.sin(t * Math.PI * 3 + i * 1.3), 0.035, SI, 'small'); }
  }
  add(-0.46, -0.66, 0.03, 0.04, SI, 'small');
  add(-0.58, -0.63, 0.04, 0.085, LI, 'large'); add(-0.64, -0.35, 0.05, 0.072, LI, 'large'); add(-0.65, 0.0, 0.07, 0.072, LI, 'large');
  add(-0.55, 0.13, 0.12, 0.068, LI, 'large'); add(-0.25, 0.12, 0.2, 0.066, LI, 'large'); add(0.05, 0.1, 0.22, 0.066, LI, 'large');
  add(0.35, 0.12, 0.2, 0.066, LI, 'large'); add(0.6, 0.1, 0.12, 0.068, LI, 'large'); add(0.66, -0.2, 0.06, 0.066, LI, 'large');
  add(0.64, -0.58, 0.04, 0.062, LI, 'large'); add(0.42, -0.8, 0.04, 0.058, LI, 'large'); add(0.15, -0.8, 0.04, 0.058, LI, 'large');
  add(0.03, -0.92, 0.03, 0.062, RE, 'anus'); add(0.0, -1.05, 0.03, 0.05, RE, 'anus'); add(0.0, -1.16, 0.03, 0.03, 0xb07c6e, 'anus');
  const n = P.length, curve = curveOf(P.map(o => o.p));
  const at = u => { const f = u * (n - 1), i = Math.min(n - 2, Math.floor(f)), k = f - i; return [i, k]; };
  const U = reg => { const ids = P.map((o, i) => o.reg === reg ? i : -1).filter(i => i >= 0); return [ids[0] / (n - 1), ids[ids.length - 1] / (n - 1)]; };
  const R = { mouth: U('mouth'), oesophagus: U('oesophagus'), stomach: U('stomach'), small: U('small'), large: U('large'), anus: U('anus') };
  // Large intestine bulges into pouches (haustra) along its length
  const HK = 28 / (R.large[1] - R.large[0]);
  const radiusAt = u => { const [i, k] = at(u); let r = P[i].r * (1 - k) + P[i + 1].r * k;
    if (u > R.large[0] + 0.01 && u < R.large[1]) r *= 1 + 0.2 * Math.pow(0.5 + 0.5 * Math.sin((u - R.large[0]) * HK * Math.PI * 2), 2.5);
    return r; };
  const colourAt = u => { const [i, k] = at(u); return C(P[i].c).lerp(C(P[i + 1].c), k).getHex(); };
  // Peristalsis in the shader: a squeezing ring just behind the food and a bulge around it
  const uni = { uB: { value: -1 }, uSq: { value: 0 }, uBR: { value: 0.045 }, uStom: { value: 0 }, uTm: { value: 0 } };
  const canalMat = fresh(0xffffff, { bump: 0.16, freq: 55, blot: 0.1, ves: 0.55, vfreq: 7, sss: 0.15,
    pre: sh => { Object.assign(sh.uniforms, uni);
      sh.vertexShader = 'attribute float aU; attribute float aR; uniform float uB, uSq, uBR, uStom, uTm;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        float d = aU - uB;
        float bulge = max(0.0, uBR * 1.15 - aR) * exp(-d * d / 0.00006);
        float squeeze = uSq * aR * 0.55 * exp(-pow(d + 0.012, 2.0) / 0.00004);
        float churn = uStom * aR * 0.09 * sin(aU * 160.0 - uTm * 6.0) * step(${R.stomach[0].toFixed(4)}, aU) * step(aU, ${R.stomach[1].toFixed(4)});
        transformed += objectNormal * (bulge - squeeze + churn);`); } },
    { vertexColors: true, roughness: 0.38, clearcoat: 0.85, clearcoatRoughness: 0.12 });
  const canal = new THREE.Mesh(varTube(curve, radiusAt, { seg: 900, rad: 24, colorAt: colourAt, caps: true }), canalMat); scene.add(canal);
  // Mouth: teeth, tongue and a jaw that chews
  const enamel = new THREE.MeshPhysicalMaterial({ color: 0xf3eee2, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.05 });
  const teethRow = y => { const g = new THREE.Group(); for (let i = 0; i < 10; i++) { const a = (i / 9 - 0.5) * 2.2, t = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.014, 4, 10), enamel);
    t.position.set(Math.sin(a) * 0.07, y, 0.19 + Math.cos(a) * 0.07); g.add(t); } return g; };
  const upperTeeth = teethRow(2.045), lowerJaw = new THREE.Group(); lowerJaw.add(teethRow(2.0));
  const tongue = new THREE.Mesh(lumpy(0.05, 0.03, 4, 3), fresh(0xd06f72, { bump: 0.5, freq: 140, blot: 0.08, sss: 0.25 }, { clearcoat: 1, clearcoatRoughness: 0.08 }));
  tongue.scale.set(1.1, 0.4, 1.5); tongue.position.set(0, 1.99, 0.19); lowerJaw.add(tongue); scene.add(upperTeeth, lowerJaw);
  // Helper organs
  const liverMat = fresh(0x6e2a22, { bump: 0.08, freq: 45, blot: 0.07, sss: 0.08 }, { roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 });
  const lobe = (sx, sy, sz, taper) => { const g = new THREE.SphereGeometry(0.5, 72, 48), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const t = x + 0.5; y *= 1 - taper * t; z *= 1 - 0.45 * t; if (y < 0) y *= 0.42; p.setXYZ(i, x * sx, y * sy, z * sz); }
    g.computeVertexNormals(); return g; };
  const liver = new THREE.Group();
  const liverMesh = new THREE.Mesh(lobe(0.98, 0.52, 0.5, 0.62), liverMat); liverMesh.position.set(-0.2, 0.72, 0.05);
  liver.add(liverMesh); liver.rotation.z = -0.1; scene.add(liver);
  const gbProf = []; for (let i = 0; i <= 24; i++) { const t = i / 24; gbProf.push(new THREE.Vector2(0.055 * Math.sin(Math.PI * Math.pow(t, 0.7)) * (1 - 0.45 * t) + 0.004, -t * 0.2)); }
  const gall = new THREE.Mesh(new THREE.LatheGeometry(gbProf, 32), fresh(0x4f7a2e, { bump: 0.05, freq: 40, blot: 0.12, sss: 0.2, ves: 0.3, vfreq: 12 }, { roughness: 0.25, clearcoat: 1, transparent: true, opacity: 0.92 }));
  gall.position.set(-0.2, 0.56, 0.2); gall.rotation.z = 0.35; scene.add(gall);
  const pancC = curveOf([[-0.14, 0.24, -0.08], [0.05, 0.3, -0.12], [0.25, 0.33, -0.13], [0.42, 0.38, -0.1]]);
  const pancreas = new THREE.Mesh(varTube(pancC, u => 0.05 - 0.02 * u + 0.006 * Math.sin(u * 60), { seg: 80, rad: 20, caps: true }), fresh(0xe2b978, { bump: 0.6, freq: 150, blot: 0.12, sss: 0.15 }, { clearcoat: 0.6 }));
  scene.add(pancreas);
  const glandMat = fresh(0xd9a08a, { bump: 0.5, freq: 120, blot: 0.1, sss: 0.2 });
  const salivary = [[-0.22, 1.99, 0.06, 0.038], [0.22, 1.99, 0.06, 0.038], [-0.11, 1.89, 0.14, 0.026], [0.11, 1.89, 0.14, 0.026]].map(([x, y, z, r], i) => {
    const m = new THREE.Mesh(lumpy(r, 0.12, 3, i + 2), glandMat); m.position.set(x, y, z); scene.add(m); return m; });
  scene.add(tube([[-0.2, 0.43, 0.18], [-0.18, 0.35, 0.08], [-0.17, 0.3, 0.03]], 0.011, fresh(0x6f9a3e, { bump: 0.05, sss: 0.1 })));
  // Food: a lumpy, moist ball
  const food = new THREE.Mesh(lumpy(0.045, 0.16, 3, 5), fresh(0xc79a58, { bump: 0.6, freq: 180, blot: 0.2, sss: 0.15, speck: 0.25 }, { roughness: 0.55, clearcoat: 0.6 }));
  scene.add(food);
  const fx = new Particles(scene, 180, 0.015);
  const anchors = {
    mouth: () => ({ p: V(...P[0].p), off: [-110, -30] }),
    saliva: () => ({ p: salivary[1].position.clone(), off: [110, -20] }),
    oesophagus: () => ({ p: curve.getPoint((R.oesophagus[0] + R.oesophagus[1]) / 2), off: [-140, 0] }),
    stomach: () => ({ p: V(0.5, 0.55, 0.22), off: [130, -20] }),
    small: () => ({ p: V(0.1, -0.3, 0.1), off: [150, 40] }),
    large: () => ({ p: V(-0.66, -0.25, 0.1), off: [-130, 0] }),
    anus: () => ({ p: V(...P[n - 1].p), off: [-110, 10] }),
    liver: () => ({ p: V(-0.5, 0.8, 0.22), off: [-120, -40] }),
    pancreas: () => ({ p: V(0.34, 0.35, -0.02), off: [140, -50] }),
  };
  const views = {
    front: { dir: V(0, 0.02, 1), center: V(0, 0.46, 0), radius: 1.66 },
    mouth: { dir: V(0.35, 0.05, 1), center: V(0, 1.9, 0.1), radius: 0.42 },
    upper: { dir: V(0.25, 0.05, 1), center: V(0.05, 1.3, 0), radius: 0.85 },
    stomach: { dir: V(0.1, 0.1, 1), center: V(0.25, 0.55, 0.05), radius: 0.6 },
    middle: { dir: V(0, 0.05, 1), center: V(0, -0.05, 0), radius: 1.0 },
    lower: { dir: V(0, 0.05, 1), center: V(0.1, -0.7, 0), radius: 0.7 },
  };
  let anim = 'none', last = 0;
  const RUN = { oesophagus: [R.mouth[1], R.stomach[0] + 0.01, 2.4], small: [R.stomach[1], R.small[1], 7], large: [R.large[0], R.large[1], 6], anus: [R.anus[0] - 0.02, 1.02, 2.5], full: [0, 1.02, 20] };
  function apply(show = {}) {
    anim = show.anim || 'none'; fx.clear(); uni.uSq.value = 0; uni.uStom.value = 0;
    const see = anim === 'stomach';
    canalMat.transparent = see; canalMat.opacity = see ? 0.5 : 1; canalMat.depthWrite = !see; canalMat.needsUpdate = true;
  }
  const foodColour = u => u < R.stomach[0] ? 0xc79a58 : u < R.small[0] ? 0xdcbb84 : u < R.large[0] ? 0xcaa068 : 0x6e4a2a;
  function update(time) {
    const dt = Math.min(0.05, Math.max(0, time - last)); last = time; uni.uTm.value = time;
    let u = -1, scale = 1;
    const chew = anim === 'mouth' ? Math.max(0, Math.sin(time * 7)) : 0;
    lowerJaw.position.y = -0.028 * chew; tongue.rotation.x = 0.15 * Math.sin(time * 7);
    if (anim === 'mouth') {
      u = 0.002; scale = 1 + 0.12 * Math.sin(time * 7 + 1);
      if (Math.random() < 0.4) { const s = salivary[Math.floor(Math.random() * 4)].position; fx.emit(s, V(-s.x * 1.4, 2.0 - s.y + 0.02, 0.6).multiplyScalar(0.6), 0xbfe3ff, 0.55); }
    } else if (anim === 'stomach') {
      const a = time * 1.3, c = V(0.4, 0.58, 0.07); food.position.set(c.x + 0.05 * Math.cos(a), c.y + 0.09 * Math.sin(a), c.z);
      food.visible = true; food.scale.setScalar(1.1 + 0.1 * Math.sin(time * 5)); food.material.color.set(0xdcbb84); food.rotation.y = time;
      uni.uStom.value = 1; uni.uB.value = -1;
      if (Math.random() < 0.35) fx.emit(V(0.4 + (Math.random() - 0.5) * 0.2, 0.58 + (Math.random() - 0.5) * 0.26, 0.07), V(0, 0.03, 0.02), 0xe8f07a, 0.9);
      fx.step(dt); return;
    } else if (RUN[anim]) { const [a, b, s] = RUN[anim]; u = a + (b - a) * ((time % (s + 0.8)) / s); if (u > b) u = -1; }
    food.visible = u >= 0 && u <= 1;
    uni.uB.value = u; uni.uSq.value = (u > R.mouth[1] && u < R.stomach[0]) || (u > R.small[0] && u < 1) ? 1 : 0;
    if (food.visible) {
      food.position.copy(curve.getPoint(Math.min(1, u))); food.material.color.set(foodColour(u)); food.rotation.set(time * 1.7, time * 1.3, 0);
      const shrink = u > R.large[0] ? 1 - 0.35 * (u - R.large[0]) / (1 - R.large[0]) : 1;
      food.scale.setScalar(scale * shrink); uni.uBR.value = 0.045 * shrink;
      const here = food.position;
      if (u > R.small[0] + 0.02 && u < R.small[1] && Math.random() < 0.6) fx.emit(here, V(Math.random() - 0.5, Math.random() - 0.5, 0.6 + Math.random()).normalize().multiplyScalar(0.25), 0xd9343a, 1.0);
      if (u > R.small[0] && u < R.small[0] + 0.04 && Math.random() < 0.5) { fx.emit(gall.position, V(0.02, -0.35, -0.3), 0x7cb342, 0.6); fx.emit(V(-0.1, 0.25, -0.08), V(-0.3, 0.05, 0.1), 0xf0c75e, 0.6); }
      if (u > R.large[0] && u < R.large[1] && Math.random() < 0.45) fx.emit(here, V(Math.random() - 0.5, Math.random() - 0.5, 0.6).normalize().multiplyScalar(0.22), 0x4aa3e8, 0.9);
    }
    fx.step(dt);
  }
  return { scene, views, anchors, apply, update };
}
class Particles {
  constructor(scene, n = 120, size = 0.018) {
    this.mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(size, 12, 10), new THREE.MeshBasicMaterial({ toneMapped: false }), n);
    this.mesh.frustumCulled = false; this.items = []; this.n = n; this.m = new THREE.Matrix4(); scene.add(this.mesh); this.clear();
  }
  clear() { this.items.length = 0; this.mesh.count = 0; }
  emit(p, v, color, life = 1.2) { if (this.items.length < this.n) this.items.push({ p: p.clone(), v: v.clone(), c: C(color), life, age: 0 }); }
  step(dt) {
    this.items = this.items.filter(o => (o.age += dt) < o.life);
    this.items.forEach((o, i) => { o.p.addScaledVector(o.v, dt); const s = 1 - smooth(o.age / o.life) * 0.8;
      this.m.makeScale(s, s, s).setPosition(o.p); this.mesh.setMatrixAt(i, this.m); this.mesh.setColorAt(i, o.c); });
    this.mesh.count = this.items.length; this.mesh.instanceMatrix.needsUpdate = true; if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }
}

// ============================ HEART AND DOUBLE CIRCULATION ===============================
export function heartScene(env) {
  const scene = new THREE.Scene(); lights(scene, env);
  // The heart is shown cut open from the front (as in the textbook), facing the class: its right side is on the screen's left.
  const CUT = new THREE.Plane(V(0, 0, -1), 0.05);           // removes everything in front of z = 0.05
  const beatU = { uA: { value: 0 }, uV: { value: 0 } };
  const beatPre = sh => { Object.assign(sh.uniforms, beatU);
    sh.vertexShader = 'uniform float uA, uV;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      { float top = smoothstep(-0.05, 0.15, position.y); float k = mix(uV * 0.055, uA * 0.05, top); transformed.xz *= 1.0 - k; transformed.y *= 1.0 - 0.3 * k; }`); };
  const myo = (o = {}) => fresh(0xa63a30, { bump: 0.28, freq: 38, blot: 0.1, ves: 0.5, vfreq: 5, sss: 0.15, back: 0x8c2a24, pre: beatPre, ...o },
    { clippingPlanes: [CUT], clearcoat: 0.85, clearcoatRoughness: 0.14 });
  // Outer heart: a rounded cone with its tip (apex) pointing down to the body's left
  const hg = new THREE.SphereGeometry(0.5, 96, 64), hp = hg.attributes.position;
  for (let i = 0; i < hp.count; i++) {
    let x = hp.getX(i), y = hp.getY(i), z = hp.getZ(i);
    if (y < 0) { const k = 1 + y * 1.15; x *= k; z *= k; y *= 1.35; }
    else { y *= 0.9; x *= 1.08; }
    x += 0.04 * Math.sin(y * 9); z *= 0.72;
    hp.setXYZ(i, x * 1.55, y * 1.5, z * 1.55);
  }
  hg.computeVertexNormals();
  const heart = new THREE.Mesh(hg, myo()); heart.rotation.z = 0.32; heart.position.set(0.02, -0.08, -0.02); scene.add(heart);
  // Inside walls: the septum between right and left, and the floor between atria and ventricles (with valve openings)
  const inner = myo({ ves: 0, back: 0x8c2a24 });
  const septum = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.1, 0.5), inner); septum.position.set(0.0, -0.12, -0.08); septum.rotation.z = 0.2; scene.add(septum);
  const lvWall = new THREE.Mesh(new THREE.SphereGeometry(0.5, 64, 48, 0, Math.PI * 2, 0.55, 2.2), inner); lvWall.scale.set(0.5, 0.78, 0.38); lvWall.position.set(0.3, -0.4, -0.08); lvWall.rotation.z = 0.32; scene.add(lvWall);
  const avFloor = [-1, 1].map(s => { const ring = new THREE.Mesh(new THREE.RingGeometry(0.075, 0.2, 40), inner); ring.rotation.x = -Math.PI / 2; ring.position.set(s * 0.28, 0.0, -0.06); scene.add(ring); return ring; });
  // Great vessels: wet, see-through walls so the blood inside shows
  const vMat = (c) => fresh(c, { bump: 0.1, freq: 60, blot: 0.06, ves: 0.35, vfreq: 14, sss: 0.15, rim: 0.2 }, { transparent: true, opacity: 0.85, side: THREE.DoubleSide });
  const vessel = (pts, r, c) => { const m = tube(pts, r, vMat(c), 90, 20); scene.add(m); return m; };
  const BLUE = 0x5a5fa0, RED = 0xb83a32;
  vessel([[-0.38, 1.18, 0], [-0.37, 0.8, 0], [-0.35, 0.5, 0]], 0.075, BLUE);
  vessel([[-0.47, -1.25, -0.2], [-0.46, -0.6, -0.2], [-0.44, -0.15, -0.16], [-0.38, 0.1, -0.05]], 0.08, BLUE);
  vessel([[-0.14, -0.05, 0.16], [-0.06, 0.4, 0.22], [0, 0.66, 0.16], [-0.35, 0.86, 0.06], [-0.75, 0.86, 0.0]], 0.07, 0x6d6cb0);
  vessel([[0, 0.66, 0.16], [0.35, 0.86, 0.06], [0.75, 0.86, 0.0]], 0.065, 0x6d6cb0);
  vessel([[-0.92, 0.52, -0.16], [-0.6, 0.42, -0.18], [-0.1, 0.36, -0.2], [0.25, 0.32, -0.12]], 0.05, RED);
  vessel([[0.92, 0.52, -0.16], [0.6, 0.42, -0.15], [0.42, 0.34, -0.1]], 0.05, RED);
  vessel([[0.12, -0.05, 0.12], [0.06, 0.45, 0.1], [0.08, 0.92, 0.0], [0.28, 1.02, -0.18], [0.38, 0.65, -0.38], [0.38, -0.3, -0.38], [0.36, -1.25, -0.34]], 0.085, 0xc0392b);
  [[0.1, 0.98, -0.02], [0.19, 1.03, -0.08], [0.27, 1.03, -0.15]].forEach(([x, y, z], i) => vessel([[x, y, z], [x - 0.03 + i * 0.03, y + 0.18, z], [x - 0.06 + i * 0.05, y + 0.34, z]], 0.028 - i * 0.002, 0xc0392b));
  // Lungs: spongy, mottled pink, with the airway tree inside
  const lungMat = fresh(0xe2a2a4, { bump: 0.55, freq: 110, blot: 0.22, sss: 0.3, speck: 0.35, rim: 0.35 }, { transparent: true, opacity: 0.8, roughness: 0.75, clearcoat: 0.3 });
  const lungs = [-1, 1].map(s => { const g = new THREE.SphereGeometry(0.5, 64, 48), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (x * -s > 0.18) x = -s * (0.18 + (x * -s - 0.18) * 0.3); if (y < -0.3) y = -0.3 - (y + 0.3) * 0.25 + 0.08 * (x * x + z * z); p.setXYZ(i, x * 0.62, y * 1.0, z * 0.5); }
    g.computeVertexNormals(); const m = new THREE.Mesh(g, lungMat); m.position.set(s * 1.12, 0.72, -0.1); m.renderOrder = 6; scene.add(m); return m; });
  const airway = fresh(0xe9d6c6, { bump: 0.3, freq: 160, blot: 0.05, stripe: 0, sss: 0.1 }, { roughness: 0.5 });
  scene.add(tube([[0, 1.55, -0.16], [0, 1.25, -0.16], [0, 1.02, -0.16]], 0.04, airway));
  [-1, 1].forEach(s => { scene.add(tube([[0, 1.02, -0.16], [s * 0.35, 0.95, -0.14], [s * 0.85, 0.82, -0.1]], 0.028, airway));
    twigs(V(s * 0.85, 0.82, -0.1), V(s, -0.6, 0), { n: 4, len: 0.2, depth: 3, spread: 0.9, r: 0.012 }).forEach(g => scene.add(new THREE.Mesh(g, airway))); });
  // Body: a patch of tissue where arteries branch into fine capillaries and gather again into veins
  const bodyMat = fresh(0xd6a08a, { bump: 0.2, freq: 50, blot: 0.12, sss: 0.25, rim: 0.4 }, { transparent: true, opacity: 0.55, roughness: 0.6 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.16, 0.6, 1, 1, 1), bodyMat); body.position.set(-0.05, -1.48, -0.27); body.renderOrder = 6; scene.add(body);
  const artMat = new THREE.MeshStandardMaterial({ color: 0xc0392b, roughness: 0.4 }), veinMat = new THREE.MeshStandardMaterial({ color: 0x4f5aa8, roughness: 0.4 }), capMat = new THREE.MeshStandardMaterial({ color: 0x9c4a78, roughness: 0.4 });
  twigs(V(0.36, -1.42, -0.32), V(-1, -0.15, 0.2), { n: 3, len: 0.3, depth: 3, spread: 0.7, r: 0.014, plane: V(0, 1, 0) }).forEach(g => scene.add(new THREE.Mesh(g, artMat)));
  twigs(V(-0.47, -1.42, -0.22), V(1, -0.15, -0.1), { n: 3, len: 0.3, depth: 3, spread: 0.7, r: 0.014, plane: V(0, 1, 0) }).forEach(g => scene.add(new THREE.Mesh(g, veinMat)));
  for (let i = 0; i < 9; i++) scene.add(tube([[0.12 - i * 0.01, -1.48 + 0.02 * Math.sin(i), -0.5 + i * 0.06], [-0.05, -1.5, -0.45 + i * 0.055], [-0.2 + i * 0.01, -1.48, -0.5 + i * 0.06]], 0.005, capMat, 12, 6));
  // Valves: pale, slightly see-through flaps
  const valveMat = fresh(0xe8cfc0, { bump: 0.1, freq: 80, blot: 0.05, sss: 0.3 }, { side: THREE.DoubleSide, transparent: true, opacity: 0.75, clearcoat: 0.9 });
  const valves = [[-0.28, -0.0, -0.02], [0.28, 0.01, -0.03], [-0.13, 0.02, 0.16], [0.12, 0.0, 0.12]].map(p => {
    const g = new THREE.Group(); g.position.set(...p);
    for (let k = 0; k < 3; k++) { const f = new THREE.Mesh(new THREE.CircleGeometry(0.05, 20, 0, Math.PI * 0.66), valveMat); f.rotation.z = k * Math.PI * 0.66; f.rotation.x = -Math.PI / 2; f.userData.k = k; g.add(f); }
    scene.add(g); return g; });
  // Blood: red blood cells (little dimpled discs) tumbling along one closed loop, one version through each lung
  const loop = s => [[0.3, -1.46, -0.3], [-0.3, -1.46, -0.25], [-0.47, -1.2, -0.2], [-0.46, -0.6, -0.2], [-0.42, -0.1, -0.12], [-0.36, 0.15, -0.02],
    [-0.34, 0.3, 0.02], [-0.28, 0.0, 0.04], [-0.26, -0.42, 0.08], [-0.16, -0.12, 0.15], [-0.06, 0.4, 0.22], [0, 0.66, 0.16], [s * 0.4, 0.86, 0.06],
    [s * 1.0, 0.95, -0.05], [s * 1.2, 0.72, -0.1], [s * 1.0, 0.5, -0.15], [s * 0.55, 0.42, -0.15], [0.33, 0.32, -0.08], [0.28, 0.0, -0.01], [0.24, -0.45, 0.02],
    [0.12, -0.05, 0.11], [0.06, 0.45, 0.1], [0.08, 0.92, 0.0], [0.28, 1.02, -0.18], [0.38, 0.65, -0.38], [0.38, -0.3, -0.38], [0.36, -1.25, -0.34]];
  const loops = [curveOf(loop(-1), true), curveOf(loop(1), true)], NPTS = loop(1).length;
  const W = [2, 6, 13, 15, 17, 21, NPTS].map(i => i / NPTS);
  const inSeg = (u, a, b) => { const x = W[a], y = W[b]; return y > 1 ? (u >= x || u <= y - 1) : u >= x && u <= y; };
  const oxygen = u => { const lung = [13.3 / NPTS, 14.6 / NPTS], cap = [0.25 / NPTS, 1.4 / NPTS];
    if (u >= lung[0] && u <= lung[1]) return (u - lung[0]) / (lung[1] - lung[0]); if (u > lung[1]) return 1;
    if (u >= cap[0] && u <= cap[1]) return 1 - (u - cap[0]) / (cap[1] - cap[0]); return u < cap[0] ? 1 : 0; };
  const rbcProf = []; for (let i = 0; i <= 16; i++) { const t = i / 16, r = 0.026 * t, h = 0.008 * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, t * 1.15)) ** 0.6) * (t > 0.97 ? 0.4 : 1); rbcProf.push(new THREE.Vector2(r, h)); }
  for (let i = 16; i >= 0; i--) { const p = rbcProf[i]; rbcProf.push(new THREE.Vector2(p.x, -p.y)); }
  const N = 170, cells = new THREE.InstancedMesh(new THREE.LatheGeometry(rbcProf, 24), new THREE.MeshPhysicalMaterial({ roughness: 0.35, clearcoat: 0.6, sheen: 0.3, sheenColor: C(0xff8080) }), N);
  cells.frustumCulled = false; scene.add(cells);
  const off = Array.from({ length: N }, (_, i) => ({ u: i / N, l: i % 2, j: V((rnd() - 0.5) * 0.05, (rnd() - 0.5) * 0.05, (rnd() - 0.5) * 0.05), r: V(rnd() * 6, rnd() * 6, rnd() * 6), s: 0.8 + rnd() * 1.6 }));
  const blue = C(0x4a3f9a), red = C(0xc8201f), dim = C(0x8a8f96), M = new THREE.Matrix4(), col = new THREE.Color(), q = new THREE.Quaternion(), e = new THREE.Euler();
  const anchors = {
    RA: () => ({ p: V(-0.5, 0.4, 0.05), off: [-110, -40] }), LA: () => ({ p: V(0.5, 0.42, 0.0), off: [110, -40] }),
    RV: () => ({ p: V(-0.42, -0.45, 0.05), off: [-120, 30] }), LV: () => ({ p: V(0.42, -0.55, 0.05), off: [120, 30] }),
    vc: () => ({ p: V(-0.38, 1.14, 0), off: [-100, -20] }), pa: () => ({ p: V(-0.04, 0.5, 0.25), off: [-130, -60] }),
    lungs: () => ({ p: V(-1.12, 1.15, 0), off: [0, -50] }), pv: () => ({ p: V(0.7, 0.44, -0.15), off: [80, 50] }),
    aorta: () => ({ p: V(0.15, 1.0, -0.05), off: [90, -50] }), body: () => ({ p: V(-0.05, -1.5, 0.05), off: [0, 50] }),
    valve: () => ({ p: V(-0.28, -0.0, 0.0), off: [-130, 10] }),
    tri: () => ({ p: V(-0.28, 0.0, 0.0), off: [-150, 40] }), bi: () => ({ p: V(0.28, 0.01, -0.03), off: [150, 50] }),
    psl: () => ({ p: V(-0.13, 0.05, 0.16), off: [-140, -70] }), asl: () => ({ p: V(0.12, 0.03, 0.12), off: [140, -80] }),
    san: () => ({ p: SAN.clone(), off: [-140, -50] }), avn: () => ({ p: AVN.clone(), off: [-150, 30] }), his: () => ({ p: V(0.02, -0.55, 0.05), off: [130, 60] }),
  };
  // Conduction system: SA node (pacemaker) → AV node → bundle of His → Purkinje fibres
  const SAN = V(-0.4, 0.5, 0.04), AVN = V(-0.1, 0.02, 0.0);
  const condMat = new THREE.MeshStandardMaterial({ color: 0xffd34d, emissive: 0xffb000, emissiveIntensity: 0.6, roughness: 0.4 });
  const cond = [curveOf([SAN, [-0.3, 0.3, 0.03], AVN]), curveOf([AVN, [-0.02, -0.25, 0.02], [0.0, -0.6, 0.03], [-0.18, -0.78, 0.03], [-0.42, -0.5, 0.03], [-0.5, -0.2, 0.03]]),
    curveOf([[0.0, -0.6, 0.03], [0.22, -0.88, 0.03], [0.5, -0.62, 0.03], [0.58, -0.25, 0.03]])];
  const condMeshes = cond.map(c => { const m = tube(c, 0.012, condMat, 60, 8); scene.add(m); return m; });
  const nodes = [SAN, AVN].map(p => { const m = ball(0.035, condMat, p.toArray()); scene.add(m); return m; });
  const spark = ball(0.04, new THREE.MeshBasicMaterial({ color: 0xfff6b0, toneMapped: false })), spark2 = spark.clone(); scene.add(spark, spark2);
  const views = { front: { dir: V(0, 0.05, 1), center: V(0, -0.05, 0), radius: 1.15 }, wide: { dir: V(0, 0.05, 1), center: V(0, -0.2, 0), radius: 1.85 } };
  let anim = 'beat', segR = null, phaseInfo = null;
  function apply(show = {}) { anim = show.anim || 'beat'; segR = show.seg || null; const pc = anim === 'pacemaker'; condMeshes.concat(nodes).forEach(m => m.visible = pc); spark.visible = spark2.visible = false; }
  function update(time) {
    // 'cycle' plays one 0.85 s heartbeat three times slower, with the real proportions: atria 0.15 s, ventricles 0.30 s, rest 0.40 s
    const slow = anim === 'cycle' || anim === 'pacemaker', P = slow ? 2.55 : 1.1, ph = (time % P) / P;
    let atria, vent;
    if (slow) { const a = 0.15 / 0.85, v = 0.45 / 0.85; atria = Math.sin(Math.PI * Math.min(1, ph / a)) * (ph < a ? 1 : 0); vent = ph >= a && ph < v ? Math.sin(Math.PI * (ph - a) / (v - a)) : 0;
      phaseInfo = ph < a ? { phase: 'Atrial systole: atria contract, blood drops into the ventricles', sound: '' } : ph < v ? { phase: 'Ventricular systole: ventricles pump blood out', sound: ph < a + 0.09 ? 'LUBB' : '' } : { phase: 'Diastole: all chambers relax and fill', sound: ph < v + 0.09 ? 'DUP' : '' };
      if (anim === 'pacemaker') { const k = ph / a; spark.visible = ph < a * 1.6; spark2.visible = ph > a * 0.9 && ph < v;
        if (spark.visible) spark.position.copy(cond[0].getPointAt(Math.min(1, k / 1.6)));
        if (spark2.visible) { const w = (ph - a * 0.9) / (v - a * 0.9); spark2.position.copy(w < 0.35 ? cond[1].getPointAt(w / 0.35 * 0.45) : cond[w < 0.68 ? 1 : 2].getPointAt(w < 0.68 ? 0.45 + (w - 0.35) / 0.33 * 0.55 : (w - 0.68) / 0.32)); }
        condMat.emissiveIntensity = 0.4 + 1.2 * Math.max(atria, vent); }
    } else { atria = Math.sin(Math.PI * seg(ph, 0, 0.18)) * (1 - seg(ph, 0.18, 0.3)); vent = Math.sin(Math.PI * Math.min(1, Math.max(0, (ph - 0.2) / 0.35))); phaseInfo = null; }
    beatU.uA.value = atria; beatU.uV.value = vent;
    valves.forEach((g, i) => { const open = i < 2 ? 1 - vent : vent; g.children.forEach(f => f.rotation.x = -Math.PI / 2 + open * 1.1); });
    const speed = anim === 'beat' ? 0 : slow ? 0.02 : 0.055;
    off.forEach((o, i) => {
      const u = (o.u + time * speed * (0.85 + 0.3 * vent)) % 1, p = loops[o.l].getPoint(u).add(o.j);
      const lit = !segR || inSeg(u, segR[0], segR[1]);
      col.copy(blue).lerp(red, oxygen(u)); if (!lit) col.lerp(dim, 0.65);
      const s = anim === 'beat' ? 0.75 : lit ? 1.1 : 0.6;
      e.set(o.r.x + time * o.s, o.r.y + time * o.s * 0.7, o.r.z); q.setFromEuler(e);
      M.compose(p, q, V(s, s, s)); cells.setMatrixAt(i, M); cells.setColorAt(i, col);
    });
    cells.instanceMatrix.needsUpdate = true; cells.instanceColor.needsUpdate = true;
  }
  return { scene, views, anchors, apply, update, info: () => phaseInfo };
}
