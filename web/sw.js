// NeuroLens offline support. The first visit with internet saves the whole site (except the Scan Lab's
// AI runtime, which is saved the first time the Scan Lab is used). After that it opens without internet.
const VERSION = 'neurolens-v3';
const CORE = [
"./",
"index.html",
"explore.html",
"school.html",
"remote.html",
"cards.html",
"scan.html",
"atlas.js",
"medinfo.js",
"lessons.js",
"school.js",
"school-scenes.js",
"school-process.js",
"chapter.html",
"chapter.js",
"chapter-scenes.js",
"chapter-diagrams.js",
"chapters/circulatory.js",
"classlink.js",
"brain.glb",
"brain-lite.glb",
"manifest.webmanifest",
"icon-192.png",
"icon-512.png",
"vendor/peerjs/peerjs.min.js",
"vendor/qrcode/qrcode.mjs",
"vendor/dicomParser.min.js",
"vendor/three/examples/jsm/libs/draco/gltf/draco_wasm_wrapper.js",
"vendor/three/examples/jsm/libs/draco/gltf/draco_decoder.js",
"vendor/three/examples/jsm/libs/draco/gltf/draco_decoder.wasm",
"vendor/three/examples/jsm/controls/OrbitControls.js",
"vendor/three/examples/jsm/loaders/GLTFLoader.js",
"vendor/three/examples/jsm/loaders/DRACOLoader.js",
"vendor/three/examples/jsm/environments/RoomEnvironment.js",
"vendor/three/examples/jsm/shaders/VolumeShader.js",
"vendor/three/examples/jsm/renderers/CSS2DRenderer.js",
"vendor/three/examples/jsm/utils/BufferGeometryUtils.js",
"vendor/three/examples/jsm/geometries/RoundedBoxGeometry.js",
"vendor/three/build/three.module.min.js"
];
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(VERSION);
  await c.addAll(CORE);
  await caches.open('neurolens-offline-ready');           // marker: everything above is saved
  self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== VERSION && k !== 'neurolens-offline-ready') await caches.delete(k);
  await self.clients.claim();
})()));
// Serve from the saved copy straight away, and refresh it in the background when there is internet
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  const mine = url.origin === location.origin, font = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!mine && !font) return;                                // the phone remote's pairing server etc. go straight to the network
  e.respondWith((async () => {
    const c = await caches.open(VERSION);
    const hit = await c.match(req, { ignoreSearch: mine });       // ?v=6 style version tags and ?school=1 still find the saved file
    const net = fetch(req).then(r => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    return (await net) || (req.mode === 'navigate' ? (await c.match('school.html')) : Response.error());
  })());
});
