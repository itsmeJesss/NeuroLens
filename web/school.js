// NeuroLens Classroom: lesson player for the projector.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { LESSONS } from './lessons.js';
import { brainScene, reflexScene, digestionScene, heartScene } from './school-scenes.js';
import { host, newCode } from './classlink.js';
import qrcode from './vendor/qrcode/qrcode.mjs';

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const LITE_KEY = 'nl-lite';
const lite = () => { try { return localStorage.getItem(LITE_KEY) === '1'; } catch { return false; } };

// ------------------------------- renderer ---------------------------------------------
const stage = $('stage');
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setClearColor(0x000000, 0);
renderer.setPixelRatio(Math.min(devicePixelRatio, lite() ? 1 : 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95;
renderer.localClippingEnabled = true;          // the heart is shown cut open
stage.prepend(renderer.domElement);
const env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
const camera = new THREE.PerspectiveCamera(35, 1, 0.01, 60);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; controls.minDistance = 0.3; controls.maxDistance = 12;
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); }
new ResizeObserver(resize).observe(stage);

// ------------------------------- scenes -------------------------------------------------
const MAKERS = { brain: () => brainScene(env, { lite: lite() }), reflex: () => reflexScene(env), digestion: () => digestionScene(env), heart: () => heartScene(env) };
const cache = {};
const getScene = name => cache[name] || (cache[name] = Promise.resolve(MAKERS[name]()));
let cur = null, stepStart = 0, tween = null;

// Move the camera smoothly to a named view, framing its sphere whatever the screen shape
function goView(name, instant) {
  const v = cur?.views[name] || cur?.views[Object.keys(cur.views)[0]]; if (!v) return;
  const fov = THREE.MathUtils.degToRad(camera.fov), fit = Math.max(1, 1 / camera.aspect) * 1.02;
  const dist = v.radius / Math.sin(fov / 2) * fit;
  const to = v.center.clone().add(v.dir.clone().normalize().multiplyScalar(dist));
  if (instant) { camera.position.copy(to); controls.target.copy(v.center); tween = null; return; }
  tween = { p0: camera.position.clone(), t0: controls.target.clone(), p1: to, t1: v.center.clone(), s: performance.now() };
}

// ------------------------------- labels -------------------------------------------------
const labelBox = $('labels');
let labels = [];
function setLabels(list = []) {
  labelBox.innerHTML = '';
  labels = list.filter(([k]) => cur?.anchors[k]).map(([k, text]) => {
    const el = document.createElement('div'); el.className = 'lbl';
    el.innerHTML = `<i class="ln"></i><i class="pin"></i><span class="tx">${esc(text)}</span>`;
    labelBox.appendChild(el); return { k, el, ln: el.children[0], tx: el.children[2] };
  });
}
const tmp = new THREE.Vector3();
function placeLabels() {
  const w = stage.clientWidth, h = stage.clientHeight;
  for (const L of labels) {
    const a = cur.anchors[L.k](); tmp.copy(a.p).project(camera);
    const x = (tmp.x + 1) / 2 * w, y = (1 - tmp.y) / 2 * h;
    L.el.style.transform = `translate(${x}px, ${y}px)`; L.el.style.display = tmp.z < 1 ? '' : 'none';
    // keep the text box inside the screen
    const [dx0, dy0] = a.off || [0, -50]; const tw = L.tx.offsetWidth / 2 + 8, th = L.tx.offsetHeight / 2 + 6;
    const dx = Math.min(w - tw - x, Math.max(tw - x, dx0)), dy = Math.min(h - th - y, Math.max(th - y, dy0));
    L.tx.style.left = dx + 'px'; L.tx.style.top = dy + 'px';
    const len = Math.hypot(dx, dy); L.ln.style.width = len + 'px'; L.ln.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
  }
}

// ------------------------------- lesson state --------------------------------------------
const S = { lesson: null, step: 0, quiz: false, q: 0, revealed: false };
const L = () => LESSONS[S.lesson];
async function show(directive, { instantView = false } = {}) {
  const lesson = L(); if (!lesson) return;
  $('loading').style.display = cache[lesson.scene] ? 'none' : 'grid';
  const sc = await getScene(lesson.scene);
  $('loading').style.display = 'none';
  if (cur !== sc) { cur = sc; instantView = true; }
  cur.apply(directive || {}); stepStart = performance.now();
  goView(directive?.view, instantView); setLabels(directive?.labels);
}
function render() {
  const lesson = L(); if (!lesson) return;
  document.documentElement.style.setProperty('--accent', lesson.colour);
  const st = lesson.steps[S.step], n = lesson.steps.length;
  $('lessonTitle').textContent = `${lesson.title} · ${lesson.chapter}`;
  $('stepN').textContent = `Step ${S.step + 1} of ${n}`; $('count').textContent = `${S.step + 1} / ${n}`;
  $('stepT').textContent = st.title; $('stepX').textContent = st.text; $('stepS').textContent = st.say;
  $('bPrev').disabled = S.step === 0; $('bNext').textContent = S.step === n - 1 ? 'Start quiz ▶' : 'Next ▶';
  $('dots').innerHTML = lesson.steps.map((_, i) => `<i class="${i === S.step ? 'on' : ''}" data-i="${i}" title="Step ${i + 1}"></i>`).join('');
  document.body.classList.toggle('quizzing', S.quiz); document.body.classList.toggle('revealed', S.quiz && S.revealed);
  if (S.quiz) renderQuiz();
  history.replaceState(null, '', `#${lesson.id}/${S.quiz ? 'quiz' + (S.q + 1) : S.step + 1}`);
  broadcast();
}
function renderQuiz() {
  const q = L().quiz[S.q], n = L().quiz.length;
  $('qn').textContent = `Class quiz · question ${S.q + 1} of ${n}`; $('qq').textContent = q.q;
  $('opts').innerHTML = q.options.map((o, i) => `<div class="opt ${S.revealed ? (i === q.answer ? 'yes' : 'no') : ''}"><span class="L">${'ABCD'[i]}</span><span>${esc(o)}</span></div>`).join('');
  $('qmsg').textContent = S.revealed ? `Answer: ${'ABCD'[q.answer]}. ${q.options[q.answer]}` : 'Students: hold up your card or raise your hand.';
  $('qReveal').hidden = S.revealed; $('qNext').hidden = !S.revealed || S.q === n - 1; $('qPrev').disabled = S.q === 0;
}
function openLesson(i, step = 0) {
  S.lesson = i; S.step = Math.max(0, Math.min(step, LESSONS[i].steps.length - 1)); S.quiz = false;
  document.body.classList.add('inlesson'); $('bLessons').hidden = false; $('bScript').hidden = false;
  resize(); render(); show(L().steps[S.step].show);
}
function goStep(i) {
  const n = L().steps.length; if (i >= n) return startQuiz(); if (i < 0) return;
  S.step = i; S.quiz = false; render(); show(L().steps[i].show);
}
// Before the answer is shown, the model stays neutral (no highlight that would give the answer away)
function startQuiz(i = 0) { S.quiz = true; S.q = i; S.revealed = false; render(); show({ ...L().steps[0].show, labels: [] }); }
function reveal() { if (!S.quiz) return; S.revealed = true; render(); const q = L().quiz[S.q]; if (q.show) show(q.show); }
function nextQ() { if (S.q < L().quiz.length - 1) startQuiz(S.q + 1); }
function prevQ() { if (S.q > 0) startQuiz(S.q - 1); }
function endQuiz() { S.quiz = false; render(); show(L().steps[S.step].show); }
function home() {
  S.lesson = null; S.quiz = false; document.body.classList.remove('inlesson', 'quizzing', 'revealed');
  $('bLessons').hidden = true; $('bScript').hidden = true; $('lessonTitle').textContent = ''; history.replaceState(null, '', location.pathname + location.search); broadcast();
}
function replay() { stepStart = performance.now(); }
function rotate(a) { const off = camera.position.clone().sub(controls.target); off.applyAxisAngle(new THREE.Vector3(0, 1, 0), a); camera.position.copy(controls.target).add(off); tween = null; }
function zoom(f) { const off = camera.position.clone().sub(controls.target).multiplyScalar(f); camera.position.copy(controls.target).add(off); tween = null; }
const next = () => S.quiz ? (S.revealed ? nextQ() : reveal()) : goStep(S.step + 1);
const prev = () => S.quiz ? prevQ() : goStep(S.step - 1);

// ------------------------------- controls ------------------------------------------------
$('lessons').innerHTML = LESSONS.map((l, i) => `<button class="lesson" style="--c:${l.colour}" data-i="${i}">
  <span class="ch">${esc(l.chapter)}</span><span class="t">${esc(l.title)}</span><span class="g">${esc(l.goal)}</span>
  <span class="n">${l.steps.length} steps · ${l.quiz.length} quiz questions</span></button>`).join('');
$('lessons').onclick = e => { const b = e.target.closest('.lesson'); if (b) openLesson(+b.dataset.i); };
$('bNext').onclick = next; $('bPrev').onclick = prev; $('bQuiz').onclick = () => startQuiz(0);
$('dots').onclick = e => { const d = e.target.closest('i'); if (d) goStep(+d.dataset.i); };
$('qReveal').onclick = reveal; $('qNext').onclick = nextQ; $('qPrev').onclick = prevQ; $('qEnd').onclick = endQuiz;
$('bLessons').onclick = home;
$('bScript').onclick = () => { document.body.classList.toggle('noscript'); $('bScript').textContent = document.body.classList.contains('noscript') ? 'Show script' : 'Hide script'; };
$('bFull').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
$('lite').checked = lite();
$('lite').onchange = e => { try { localStorage.setItem(LITE_KEY, e.target.checked ? '1' : '0'); } catch {} delete cache.brain; renderer.setPixelRatio(Math.min(devicePixelRatio, e.target.checked ? 1 : 2)); resize(); };
addEventListener('keydown', e => {
  if (e.target.closest('input, textarea, select') || $('dRemote').open) return;
  if (S.lesson === null) return;
  const k = e.key;
  if (k === 'ArrowRight' || k === ' ' || k === 'PageDown' || k === 'Enter') { e.preventDefault(); next(); }
  else if (k === 'ArrowLeft' || k === 'PageUp' || k === 'Backspace') { e.preventDefault(); prev(); }
  else if (k === 'q' || k === 'Q') S.quiz ? endQuiz() : startQuiz(0);
  else if (k === 'a' || k === 'A') reveal();
  else if (k === 'r' || k === 'R') replay();
  else if (k === 'f' || k === 'F') $('bFull').click();
  else if (k === 's' || k === 'S') $('bScript').click();
  else if (k === 'Escape' && S.quiz) endQuiz();
});

// ------------------------------- phone remote -------------------------------------------
let link = null;
const CMDS = { next, prev, replay, quiz: () => S.lesson !== null && startQuiz(0), reveal, nextQ, prevQ, endQuiz, home,
  rotL: () => rotate(-0.5), rotR: () => rotate(0.5), zoomIn: () => zoom(0.8), zoomOut: () => zoom(1.25),
  lesson: i => openLesson(+i), step: i => goStep(+i), view: () => S.lesson !== null && goView((S.quiz ? (S.revealed ? L().quiz[S.q].show : L().steps[0].show) : L().steps[S.step].show)?.view) };
function broadcast() {
  if (!link) return;
  const l = L();
  link.send({ lessons: LESSONS.map(x => x.title), lesson: S.lesson, lessonTitle: l?.title || '', step: S.step, steps: l?.steps.length || 0,
    title: l ? l.steps[S.step].title : '', text: l ? l.steps[S.step].text : '', say: l ? l.steps[S.step].say : '',
    quiz: S.quiz ? { i: S.q, n: l.quiz.length, q: l.quiz[S.q].q, options: l.quiz[S.q].options, answer: l.quiz[S.q].answer, revealed: S.revealed } : null });
}
function remoteURL(code) { return new URL(`remote.html#${code}`, location.href).href; }
function drawQR(code) {
  const qr = qrcode(0, 'M'); qr.addData(remoteURL(code)); qr.make();
  $('qr').innerHTML = qr.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
  $('code').textContent = code; $('rurl').textContent = new URL('remote.html', location.href).href.replace(/^https?:\/\//, '');
}
const STATUS = { ready: ['Waiting for your phone…', ''], connected: ['Phone connected ✓', 'ok'], offline: ['No internet: the phone remote cannot pair right now', ''], error: ['Could not start the remote', ''] };
$('bRemote').onclick = () => {
  if (!link) {
    let code = sessionStorage.getItem('nl-room') || newCode(); sessionStorage.setItem('nl-room', code);
    link = host(code, {
      onCmd: m => { const f = CMDS[m.cmd]; if (f) f(m.arg); },
      onStatus: s => { const [t, c] = STATUS[s] || [s, '']; $('rstat').textContent = t; $('rstat').className = 'pill ' + c; $('bRemote').textContent = s === 'connected' ? 'Phone connected ✓' : 'Phone remote'; if (s === 'connected') broadcast(); },
      onCode: c => { sessionStorage.setItem('nl-room', c); drawQR(c); },
    });
    drawQR(code); broadcast();
  }
  $('dRemote').showModal();
};
$('dClose').onclick = () => $('dRemote').close();

// ------------------------------- teacher's notes (print) ----------------------------------
$('printNotes').onclick = e => {
  e.preventDefault();
  const w = window.open('', '_blank'); if (!w) return;
  w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>NeuroLens teacher's notes</title><style>
    body{font-family:system-ui,sans-serif;max-width:800px;margin:24px auto;color:#1d2433;line-height:1.45} h1{font-size:24px} h2{font-size:20px;margin:28px 0 4px;page-break-before:auto}
    .ch{color:#666;font-weight:700} ol li{margin:8px 0} .s{color:#555} .q li{margin:4px 0} .ans{font-weight:800;color:#23774b} @media print{h2{page-break-before:always} h2:first-of-type{page-break-before:avoid}}</style></head><body>
    <h1>NeuroLens Classroom · Teacher's notes</h1>` + LESSONS.map(l => `<h2>${esc(l.title)}</h2><div class="ch">${esc(l.chapter)}</div><p><b>Goal:</b> ${esc(l.goal)}</p><ol>` +
    l.steps.map(s => `<li><b>${esc(s.title)}.</b> ${esc(s.text)}<br><span class="s"><i>Say:</i> ${esc(s.say)}</span></li>`).join('') +
    `</ol><b>Class quiz</b><ol class="q">` + l.quiz.map(q => `<li>${esc(q.q)} ` + q.options.map((o, i) => `(${'ABCD'[i]}) ${esc(o)}`).join(' &nbsp; ') +
    ` <span class="ans">Answer: ${'ABCD'[q.answer]}</span></li>`).join('') + '</ol>').join('') + '<script>print()<\/script></body></html>');
  w.document.close();
};

// ------------------------------- offline status ------------------------------------------
async function offlineStatus() {
  const pill = $('offline');
  if (!('serviceWorker' in navigator) || !window.caches) { pill.hidden = true; return; }
  try {
    const keys = await caches.keys(), ready = keys.includes('neurolens-offline-ready');
    pill.textContent = ready ? 'Works offline ✓' : 'Saving for offline…'; pill.className = 'pill' + (ready ? ' ok' : '');
    if (!ready) setTimeout(offlineStatus, 2500);
  } catch { pill.hidden = true; }
}
offlineStatus();

// ------------------------------- start --------------------------------------------------
{
  const [id, st] = location.hash.slice(1).split('/'); const i = LESSONS.findIndex(l => l.id === id);
  if (i >= 0) { if (st?.startsWith('quiz')) { openLesson(i); startQuiz(Math.max(0, (+st.slice(4) || 1) - 1)); } else openLesson(i, (+st || 1) - 1); }
}
const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  if (tween) {
    const k = Math.min(1, (performance.now() - tween.s) / 900), e = k * k * (3 - 2 * k);
    camera.position.lerpVectors(tween.p0, tween.p1, e); controls.target.lerpVectors(tween.t0, tween.t1, e); if (k >= 1) tween = null;
  }
  controls.update();
  if (cur && S.lesson !== null) { cur.update((performance.now() - stepStart) / 1000); renderer.render(cur.scene, camera); placeLabels(); }
  clock.getDelta();
});
window.Classroom = { openLesson, goStep, startQuiz, reveal, nextQ, endQuiz, home, next, prev, get state() { return { ...S }; }, get link() { return link; }, CMDS };
