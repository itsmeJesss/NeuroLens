// NeuroLens Biology · chapter player. One page per chapter, six tabs, progress kept on this device.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CHAPTER as CH } from './chapters/circulatory.js';
import { heartScene } from './school-process.js';
import { cellsScene, vesselsScene, clotScene } from './chapter-scenes.js';
import * as D from './chapter-diagrams.js';
import { host, newCode } from './classlink.js';
import qrcode from './vendor/qrcode/qrcode.mjs';

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ------------------------------------------------------------ progress (this device only)
const PKEY = 'nl-progress-v1';
const loadP = () => { try { return JSON.parse(localStorage.getItem(PKEY) || '{}'); } catch { return {}; } };
const P = loadP(); P[CH.id] = P[CH.id] || { seen: [], labels: {}, test: null, smear: false };
const my = P[CH.id];
const saveP = () => { try { localStorage.setItem(PKEY, JSON.stringify(P)); } catch {} showProgress(); };
function showProgress() {
  const learn = my.seen.length / CH.steps.length, lab = Object.keys(D.LABELS).filter(k => (my.labels[k] || 0) >= 1).length / Object.keys(D.LABELS).length;
  const pct = Math.round(100 * (0.55 * learn + 0.15 * lab + 0.1 * (my.smear ? 1 : 0) + 0.2 * (my.test ? my.test.score / my.test.total : 0)));
  $('prog').textContent = `Progress ${pct}%`; $('prog').className = 'pill' + (pct >= 100 ? ' ok' : '');
}

// ------------------------------------------------------------ 3D stage
const stage = $('stage');
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setClearColor(0, 0); renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95;
renderer.localClippingEnabled = true;
stage.prepend(renderer.domElement);
const env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
const camera = new THREE.PerspectiveCamera(35, 1, 0.01, 60);
const controls = new OrbitControls(camera, renderer.domElement); controls.enableDamping = true; controls.minDistance = 0.3; controls.maxDistance = 14;
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); }
new ResizeObserver(resize).observe(stage);
const MAKE = { heart: () => heartScene(env), cells: () => cellsScene(env), vessels: () => vesselsScene(env), clot: () => clotScene(env) };
const cache = {}, getScene = k => cache[k] || (cache[k] = Promise.resolve(MAKE[k]()));
let cur = null, curKey = '', curShow = {}, t0 = performance.now(), tween = null, labels = [], dynTimer = 0;
function goView(name, instant) {
  const v = cur?.views[name] || cur && Object.values(cur.views)[0]; if (!v) return;
  const fov = THREE.MathUtils.degToRad(camera.fov), dist = v.radius / Math.sin(fov / 2) * Math.max(1, 1 / camera.aspect);
  const to = v.center.clone().add(v.dir.clone().normalize().multiplyScalar(dist));
  if (instant) { camera.position.copy(to); controls.target.copy(v.center); tween = null; return; }
  tween = { p0: camera.position.clone(), t0: controls.target.clone(), p1: to, t1: v.center.clone(), s: performance.now() };
}
function setLabels(list = []) {
  $('labels').innerHTML = '';
  labels = list.filter(([k]) => cur?.anchors[k]).map(([k, text]) => { const el = document.createElement('div'); el.className = 'lbl';
    el.innerHTML = `<i class="ln"></i><i class="pin"></i><span class="tx">${esc(text)}</span>`; $('labels').appendChild(el); return { k, el, ln: el.children[0], tx: el.children[2] }; });
}
const tmp = new THREE.Vector3();
function placeLabels() {
  const w = stage.clientWidth, h = stage.clientHeight;
  for (const L of labels) { const a = cur.anchors[L.k](); tmp.copy(a.p).project(camera);
    const x = (tmp.x + 1) / 2 * w, y = (1 - tmp.y) / 2 * h; L.el.style.transform = `translate(${x}px,${y}px)`; L.el.style.display = tmp.z < 1 ? '' : 'none';
    const [dx0, dy0] = a.off || [0, -50], tw = L.tx.offsetWidth / 2 + 8, th = L.tx.offsetHeight / 2 + 6;
    const dx = Math.min(w - tw - x, Math.max(tw - x, dx0)), dy = Math.min(h - th - y, Math.max(th - y, dy0));
    L.tx.style.left = dx + 'px'; L.tx.style.top = dy + 'px'; L.ln.style.width = Math.hypot(dx, dy) + 'px'; L.ln.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`; }
}
const DIAGRAMS = { fluids: s => D.fluids(s?.hl), portal: D.portal, lymph: D.lymph, pressure: D.pressure, groups: D.groups };
async function show(sceneKey, s = {}) {
  curShow = s;
  const dg = $('diagram');
  if (DIAGRAMS[sceneKey]) {            // flat diagram
    cur = null; curKey = sceneKey; setLabels([]); dg.innerHTML = DIAGRAMS[sceneKey](s); dg.classList.add('on'); $('phase').classList.remove('on');
    if (sceneKey === 'groups') wireGroups(dg);
    return;
  }
  dg.classList.remove('on'); dg.innerHTML = '';
  $('loading').style.display = cache[sceneKey] ? 'none' : 'grid';
  const sc = await getScene(sceneKey); $('loading').style.display = 'none';
  const fresh = cur !== sc; cur = sc; curKey = sceneKey; cur.apply(s); t0 = performance.now();
  resize(); goView(s.view, fresh); setLabels(s.labels || (cur.labelsFor ? cur.labelsFor(s.view, s) : []));
}
function wireGroups(root) {
  root.querySelectorAll('.gc').forEach(b => b.onclick = () => { root.querySelectorAll('.gc').forEach(x => x.classList.remove('pick')); b.classList.add('pick');
    root.querySelector('.gmsg').textContent = D.groupWhy(b.dataset.d, b.dataset.r); });
}

// ------------------------------------------------------------ tabs
let tab = 'learn';
function setTab(t) {
  tab = t; document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === t));
  document.querySelectorAll('.tab').forEach(s => s.classList.toggle('on', s.id === 't-' + t));
  if (t === 'learn') { $('learnStage').append(stage, $('phase')); goStep(S.step, true); }
  if (t === 'watch') { $('watchStage').append(stage, $('phase')); playAnim(S.anim); }
  if (t === 'label') renderLabel(S.lab);
  if (t === 'exp') renderExp();
  if (t === 'revise' && !$('rev').innerHTML) renderRevise();
  if (t === 'test' && !$('test').innerHTML) renderTest();
  resize(); history.replaceState(null, '', '#' + t + (t === 'learn' ? '/' + (S.step + 1) : ''));
}
document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => setTab(b.dataset.tab));

// ------------------------------------------------------------ learn
const S = { step: 0, anim: 0, lab: 'heart', exp: 0 };
function goStep(i, force) {
  i = Math.max(0, Math.min(CH.steps.length - 1, i)); if (i === S.step && !force && tab === 'learn') {} S.step = i;
  const st = CH.steps[i], part = [...CH.parts].reverse().find(p => i >= p.from);
  $('part').textContent = part.name; $('stepn').textContent = `Step ${i + 1} of ${CH.steps.length}`;
  $('stitle').textContent = st.title; $('stext').textContent = st.text; $('ssay').textContent = st.say;
  $('sterms').innerHTML = (st.terms || []).map(t => `<span>${esc(t)}</span>`).join('');
  $('bPrev').disabled = i === 0; $('bNext').textContent = i === CH.steps.length - 1 ? 'Finish ✓' : 'Next ▶';
  if (!my.seen.includes(i)) { my.seen.push(i); saveP(); }
  $('steplist').innerHTML = CH.steps.map((s, k) => `<button class="${k === i ? 'cur' : my.seen.includes(k) ? 'seen' : ''}" data-i="${k}" title="${esc(s.title)}" aria-label="Step ${k + 1}: ${esc(s.title)}">${k + 1}</button>`).join('');
  $('cTitle').textContent = `${CH.title} · ${i + 1}/${CH.steps.length}`;
  show(st.scene, st.show || {});
  if (tab === 'learn') history.replaceState(null, '', `#learn/${i + 1}`);
  broadcast();
}
$('steplist').onclick = e => { const b = e.target.closest('button'); if (b) goStep(+b.dataset.i); };
$('bPrev').onclick = () => goStep(S.step - 1);
$('bNext').onclick = () => S.step === CH.steps.length - 1 ? setTab('label') : goStep(S.step + 1);

// ------------------------------------------------------------ watch
$('watchlist').innerHTML = CH.animations.map((a, i) => `<button data-i="${i}"><b>${esc(a.title)}</b><span>${esc(a.text)}</span></button>`).join('');
$('watchlist').onclick = e => { const b = e.target.closest('button'); if (b) playAnim(+b.dataset.i); };
function playAnim(i) { S.anim = i; const a = CH.animations[i]; [...$('watchlist').children].forEach((b, k) => b.classList.toggle('cur', k === i)); show(a.scene, { ...a.show, labels: a.show.labels || undefined }); }

// ------------------------------------------------------------ label the diagram
$('labSets').innerHTML = Object.entries(D.LABELS).map(([k, v]) => `<button data-k="${k}">${esc(v.title)}</button>`).join('');
$('labSets').onclick = e => { const b = e.target.closest('button'); if (b) renderLabel(b.dataset.k); };
let lab = null;
function renderLabel(k) {
  S.lab = k; const L = D.LABELS[k]; [...$('labSets').children].forEach(b => b.classList.toggle('on', b.dataset.k === k));
  const order = L.targets.map((t, i) => ({ ...t, n: i + 1 }));
  lab = { k, placed: {}, tries: 0, firstRight: 0, sel: null, order };
  $('labTitle').textContent = L.title;
  $('labSvg').innerHTML = `<svg viewBox="${L.vb}" role="img" aria-label="${esc(L.title)} with numbered spots to label">${L.svg}
    ${order.map(t => `<g class="tgt" data-id="${t.id}" tabindex="0" role="button" aria-label="Spot ${t.n}"><circle cx="${t.x}" cy="${t.y}" r="15"/><text x="${t.x}" y="${t.y + 5}" text-anchor="middle">${t.n}</text></g>`).join('')}
    <g id="placedLabels"></g></svg>`;
  const shuffled = [...order].sort((a, b) => ((a.id.charCodeAt(0) * 7 + a.id.length * 13) % 11) - ((b.id.charCodeAt(0) * 7 + b.id.length * 13) % 11));
  $('chips').innerHTML = shuffled.map(t => `<button class="chip" data-id="${t.id}">${esc(t.label)}</button>`).join('');
  labScore();
  const svg = $('labSvg').querySelector('svg');
  svg.querySelectorAll('.tgt').forEach(g => { g.onclick = () => lab.sel && tryPlace(lab.sel, g.dataset.id); g.onkeydown = e => (e.key === 'Enter' || e.key === ' ') && lab.sel && tryPlace(lab.sel, g.dataset.id); });
  $('chips').querySelectorAll('.chip').forEach(c => {
    c.onclick = () => { $('chips').querySelectorAll('.chip').forEach(x => x.classList.remove('sel')); c.classList.add('sel'); lab.sel = c.dataset.id; };
    c.onpointerdown = e => startDrag(e, c);
  });
}
function startDrag(e, chip) {
  const ghost = chip.cloneNode(true); ghost.style.cssText = `position:fixed;z-index:50;pointer-events:none;left:${e.clientX}px;top:${e.clientY}px;transform:translate(-50%,-50%);box-shadow:0 8px 20px rgba(0,0,0,.25)`;
  let moved = false; const sx = e.clientX, sy = e.clientY;
  const move = ev => { if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 6) { moved = true; document.body.appendChild(ghost); }
    if (moved) { ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px'; const t = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('.tgt');
      $('labSvg').querySelectorAll('.tgt').forEach(g => g.classList.toggle('hot', g === t)); } };
  const up = ev => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); ghost.remove();
    $('labSvg').querySelectorAll('.tgt').forEach(g => g.classList.remove('hot'));
    if (moved) { const t = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('.tgt'); if (t) tryPlace(chip.dataset.id, t.dataset.id); } };
  addEventListener('pointermove', move); addEventListener('pointerup', up);
}
function tryPlace(chipId, tgtId) {
  const chip = $('chips').querySelector(`.chip[data-id="${chipId}"]`); if (!chip || lab.placed[tgtId]) return;
  lab.tries++;
  if (chipId === tgtId) {
    if (!chip.dataset.missed) lab.firstRight++;
    lab.placed[tgtId] = true; chip.classList.add('used'); lab.sel = null;
    const t = lab.order.find(o => o.id === tgtId), g = $('labSvg').querySelector(`.tgt[data-id="${tgtId}"]`); g.classList.add('done');
    const vb = D.LABELS[lab.k].vb.split(' ').map(Number), right = t.x > vb[2] * 0.6, tx = right ? t.x - 20 : t.x + 20;
    $('labSvg').querySelector('#placedLabels').insertAdjacentHTML('beforeend', `<text class="placed" x="${tx}" y="${t.y + 5}" text-anchor="${right ? 'end' : 'start'}" paint-order="stroke" stroke="#fff" stroke-width="5" fill="#1f7a47">${esc(t.label)}</text>`);
  } else { chip.dataset.missed = 1; chip.classList.remove('bad'); void chip.offsetWidth; chip.classList.add('bad'); }
  labScore();
}
function labScore() {
  const n = lab.order.length, done = Object.keys(lab.placed).length;
  $('labScore').textContent = done === n ? `All ${n} placed · ${lab.firstRight} right first time` : `${done} of ${n} placed`;
  if (done === n) { my.labels[lab.k] = Math.max(my.labels[lab.k] || 0, lab.firstRight / n); saveP(); }
}
$('labReset').onclick = () => renderLabel(S.lab);
$('labShow').onclick = () => { lab.order.forEach(t => { if (!lab.placed[t.id]) { const c = $('chips').querySelector(`.chip[data-id="${t.id}"]`); c.dataset.missed = 1; tryPlace(t.id, t.id); } }); };

// ------------------------------------------------------------ experiment: blood smear
const E = CH.experiment;
$('expTitle').textContent = E.title; $('expNote').textContent = E.note;
let hunt = null;
function renderExp() {
  const i = S.exp, st = E.steps[i];
  $('expPic').innerHTML = D.STEP_PICS[i] || ''; $('expT').textContent = `${i + 1}. ${st.t}`; $('expD').textContent = st.d;
  $('expList').innerHTML = E.steps.map((s, k) => `<li class="${k === i ? 'cur' : ''}">${esc(s.t)}</li>`).join('');
  $('ePrev').disabled = i === 0; $('eNext').textContent = i === E.steps.length - 1 ? 'Look at the slide ▶' : 'Next ▶';
  if (!$('scope').innerHTML) { $('scope').innerHTML = D.smear(); wireScope(); }
}
$('ePrev').onclick = () => { S.exp = Math.max(0, S.exp - 1); renderExp(); };
$('eNext').onclick = () => { if (S.exp < E.steps.length - 1) { S.exp++; renderExp(); } else startHunt(); };
function startHunt() { hunt = { i: 0, found: new Set(), count: 0 }; document.querySelectorAll('.scope .cell').forEach(c => c.classList.remove('found')); nextHunt(); }
function nextHunt() {
  if (hunt.i >= E.hunts.length) { $('hunt').textContent = 'Well done! You found every kind of blood cell.'; $('huntScore').textContent = ''; my.smear = true; saveP(); return; }
  const [, name, n] = E.hunts[hunt.i]; hunt.count = 0; $('hunt').textContent = `Tap ${n > 1 ? n + ' ' : ''}${name}`; $('huntScore').textContent = `0 of ${n}`;
}
function wireScope() {
  $('scope').onclick = e => { const c = e.target.closest('.cell'); if (!c || !hunt || hunt.i >= E.hunts.length) return;
    const [type, , n] = E.hunts[hunt.i];
    if (c.dataset.cell === type && !hunt.found.has(c.dataset.id)) { hunt.found.add(c.dataset.id); c.classList.add('found'); hunt.count++; $('huntScore').textContent = `${hunt.count} of ${n}`;
      if (hunt.count >= n) { hunt.i++; setTimeout(nextHunt, 500); } }
    else if (!hunt.found.has(c.dataset.id)) { c.classList.remove('miss'); void c.getBoundingClientRect(); c.classList.add('miss'); $('huntScore').textContent = `Not that one · ${hunt.count} of ${n}`; } };
  $('scope').onkeydown = e => { if (e.key === 'Enter') e.target.closest('.cell')?.dispatchEvent(new MouseEvent('click', { bubbles: true })); };
}

// ------------------------------------------------------------ revise
function renderRevise() {
  const R = CH.revise, tbl = (head, rows) => `<div class="scroll"><table><thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => i ? `<td>${esc(c)}</td>` : `<td><b>${esc(c)}</b></td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  $('rev').innerHTML = `
    <div class="card wide"><h3>Key numbers</h3><div class="nums">${R.numbers.map(([k, v]) => `<div><b>${esc(v)}</b><span>${esc(k)}</span></div>`).join('')}</div></div>
    <div class="card wide"><h3>The five white blood cells</h3>${tbl(['Cell', 'Share', 'Looks like', 'Job'], R.wbc)}</div>
    <div class="card wide"><h3>Artery, vein, capillary</h3>${tbl(['', 'Artery', 'Vein', 'Capillary'], R.vessels)}</div>
    <div class="card wide"><h3>One heartbeat (0.85 s)</h3><div class="timeline"><div style="flex:15;background:#e0a020">Atria contract 0.15 s</div><div style="flex:30;background:var(--z)">Ventricles contract 0.30 s<br>LUBB at start</div><div style="flex:40;background:#5d667a">All relax 0.40 s · DUP at start</div></div>
      <p style="color:var(--muted);font-weight:700;margin:10px 0 0">Pacemaker path: SA node → AV node → bundle of His → Purkinje fibres.</p></div>
    <div class="card"><h3>Main blood vessels to know</h3>${tbl(['Organ', 'Vessels'], R.vesselsMain)}</div>
    <div class="card wide"><h3>Blood groups: who can give to whom</h3>${D.groups()}</div>
    <div class="card wide"><h3>Flashcards <span style="font-size:14px;color:var(--muted)">tap to flip</span></h3><div class="flash">${R.cards.map(([t, d]) => `<button data-t="${esc(t)}" data-d="${esc(d)}">${esc(t)}</button>`).join('')}</div></div>`;
  wireGroups($('rev'));
  $('rev').querySelectorAll('.flash button').forEach(b => b.onclick = () => { const f = b.classList.toggle('flip'); b.textContent = f ? b.dataset.d : b.dataset.t; });
}

// ------------------------------------------------------------ test
function renderTest() {
  const T = CH.test;
  $('test').innerHTML = `<p style="margin:0;color:var(--muted);font-weight:700">Part A is marked for you. In Part B, write your answer, compare it with the model answer, and mark yourself honestly.</p>
    <h3 style="margin:6px 0 0">Part A · Choose the correct answer</h3>
    ${T.mcq.map((q, i) => `<div class="q" data-i="${i}"><p>${i + 1}. ${esc(q.q)}</p>${q.o.map((o, k) => `<label><input type="radio" name="m${i}" value="${k}"> ${esc(o)}</label>`).join('')}</div>`).join('')}
    <h3 style="margin:6px 0 0">Part B · Answer in a few lines</h3>
    ${T.short.map((q, i) => `<div class="q" data-s="${i}"><p>${i + 1}. ${esc(q.q)}</p><textarea aria-label="Your answer"></textarea>
      <div style="margin-top:8px"><button class="show">Show model answer</button></div><div class="model">${esc(q.a)}</div>
      <div class="selfmark"><span style="font-weight:800;align-self:center">My answer was:</span><button data-m="1">Right</button><button data-m="0.5">Partly right</button><button data-m="0">Not yet</button></div></div>`).join('')}
    <div class="result" id="result"><span id="resTxt">Answer the questions to see your score.</span><button id="resSave" class="primary" style="margin-left:auto">Save my score</button><button id="resRetry">Try again</button></div>`;
  const root = $('test'), mcqScore = {}, shortScore = {};
  root.querySelectorAll('.q[data-i]').forEach(box => box.addEventListener('change', e => { const i = +box.dataset.i, k = +e.target.value, a = T.mcq[i].a;
    box.querySelectorAll('label').forEach((l, j) => { l.classList.toggle('right', j === a); l.classList.toggle('wrong', j === k && k !== a); l.querySelector('input').disabled = true; });
    mcqScore[i] = k === a ? 1 : 0; tally(); }));
  root.querySelectorAll('.q[data-s]').forEach(box => { box.querySelector('.show').onclick = () => { box.querySelector('.model').classList.add('on'); box.querySelector('.selfmark').classList.add('on'); };
    box.querySelectorAll('.selfmark button').forEach(b => b.onclick = () => { shortScore[box.dataset.s] = +b.dataset.m; box.querySelectorAll('.selfmark button').forEach(x => x.classList.toggle('primary', x === b)); tally(); }); });
  const total = T.mcq.length + T.short.length;
  function tally() { const s = Object.values(mcqScore).reduce((a, b) => a + b, 0) + Object.values(shortScore).reduce((a, b) => a + b, 0), n = Object.keys(mcqScore).length + Object.keys(shortScore).length;
    $('resTxt').textContent = `Score so far: ${s} out of ${n} answered (${total} questions in all)`; root.dataset.s = s; }
  $('resSave').onclick = () => { my.test = { score: +(root.dataset.s || 0), total, at: new Date().toISOString().slice(0, 10) }; saveP(); $('resTxt').textContent = `Saved: ${my.test.score} out of ${total}.`; };
  $('resRetry').onclick = () => { $('test').innerHTML = ''; renderTest(); };
  if (my.test) $('resTxt').textContent = `Your last saved score: ${my.test.score} out of ${my.test.total} (${my.test.at}).`;
}

// ------------------------------------------------------------ classroom mode (anyone can use it)
function setClassroom(on) {
  document.body.classList.toggle('classroom', on); if (on) { setTab('learn'); $('notes').open = true; } resize();
  if (!on && document.fullscreenElement) document.exitFullscreen();
}
$('bClass').onclick = () => setClassroom(true); $('bExit').onclick = () => setClassroom(false);
$('bScript').onclick = () => { const h = document.body.classList.toggle('noscript'); $('bScript').textContent = h ? 'Show script' : 'Hide script'; };
$('bFull').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
addEventListener('keydown', e => {
  if (e.target.closest('input, textarea, select') || $('dRemote').open || tab !== 'learn') return;
  if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); goStep(S.step + 1); }
  else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); goStep(S.step - 1); }
  else if (e.key === 'f' || e.key === 'F') $('bFull').click();
  else if ((e.key === 's' || e.key === 'S') && document.body.classList.contains('classroom')) $('bScript').click();
  else if (e.key === 'r' || e.key === 'R') t0 = performance.now();
  else if (e.key === 'Escape' && document.body.classList.contains('classroom')) setClassroom(false);
});
let link = null;
function broadcast() {
  if (!link) return; const st = CH.steps[S.step];
  link.send({ lessons: [CH.title], lesson: 0, lessonTitle: CH.title, step: S.step, steps: CH.steps.length, title: st.title, text: st.text, say: st.say, quiz: null });
}
const rotate = a => { const off = camera.position.clone().sub(controls.target); off.applyAxisAngle(new THREE.Vector3(0, 1, 0), a); camera.position.copy(controls.target).add(off); tween = null; };
const zoom = f => { camera.position.copy(controls.target).add(camera.position.clone().sub(controls.target).multiplyScalar(f)); tween = null; };
const CMDS = { next: () => goStep(S.step + 1), prev: () => goStep(S.step - 1), replay: () => t0 = performance.now(), rotL: () => rotate(-0.5), rotR: () => rotate(0.5),
  zoomIn: () => zoom(0.8), zoomOut: () => zoom(1.25), view: () => goView(curShow.view), home: () => goStep(0), lesson: () => goStep(0) };
$('bRemote').onclick = () => {
  if (!link) { const code = sessionStorage.getItem('nl-room') || newCode(); sessionStorage.setItem('nl-room', code);
    const draw = c => { const q = qrcode(0, 'M'); q.addData(new URL(`remote.html#${c}`, location.href).href); q.make(); $('qr').innerHTML = q.createSvgTag({ cellSize: 6, margin: 2, scalable: true }); $('code').textContent = c; };
    link = host(code, { onCmd: m => CMDS[m.cmd]?.(m.arg), onCode: c => { sessionStorage.setItem('nl-room', c); draw(c); },
      onStatus: s => { $('rstat').textContent = { ready: 'Waiting for your phone…', connected: 'Phone connected ✓', offline: 'No internet: cannot pair right now', error: 'Could not start' }[s] || s; if (s === 'connected') broadcast(); } });
    draw(code); broadcast(); }
  $('dRemote').showModal();
};
$('dClose').onclick = () => $('dRemote').close();

// ------------------------------------------------------------ start
$('unit').textContent = `${CH.unit} · Chapter ${CH.number}`; $('title').textContent = CH.title; document.title = `${CH.title} · NeuroLens Biology`;
showProgress();
{ const [t, n] = location.hash.slice(1).split('/'); if (t === 'learn' && n) S.step = Math.max(0, (+n || 1) - 1);
  setTab(['learn', 'watch', 'label', 'exp', 'revise', 'test'].includes(t) ? t : 'learn'); }
renderer.setAnimationLoop(() => {
  if (tween) { const k = Math.min(1, (performance.now() - tween.s) / 900), e = k * k * (3 - 2 * k); camera.position.lerpVectors(tween.p0, tween.p1, e); controls.target.lerpVectors(tween.t0, tween.t1, e); if (k >= 1) tween = null; }
  controls.update();
  if (!cur) return;
  cur.update((performance.now() - t0) / 1000); renderer.render(cur.scene, camera); placeLabels();
  const inf = cur.info && cur.info();
  $('phase').classList.toggle('on', !!inf);
  if (inf) { $('phaseTxt').textContent = typeof inf === 'string' ? inf : inf.phase; $('phaseSnd').textContent = typeof inf === 'string' ? '' : inf.sound; }
  if (cur.dynamic && !curShow.labels && performance.now() - dynTimer > 400) { dynTimer = performance.now(); const want = cur.labelsFor(curShow.view, curShow); if (want.map(x => x[0]).join() !== labels.map(x => x.k).join()) setLabels(want); }
});
window.Chapter = { goStep, setTab, playAnim, renderLabel, tryPlace, setClassroom, get state() { return { ...S, progress: my }; } };
