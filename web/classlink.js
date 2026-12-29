// Link between the classroom screen (host) and the teacher's phone (remote).
// Two routes run side by side:
//   * PeerJS (WebRTC): phone and computer talk directly. Only the first hello goes through the free
//     PeerJS server, so both devices need internet to pair.
//   * BroadcastChannel: two tabs on the same computer (useful for testing, and for a second window).
// Messages are small JSON objects: the host sends {type:'state', ...}, the remote sends {type:'cmd', cmd, arg}.

const PREFIX = 'neurolens-class-';
const loadPeer = () => window.Peer ? Promise.resolve(window.Peer) : new Promise((ok, no) => {
  const s = document.createElement('script'); s.src = new URL('vendor/peerjs/peerjs.min.js', import.meta.url).href;
  s.onload = () => ok(window.Peer); s.onerror = no; document.head.appendChild(s);
});
export const newCode = () => String(Math.floor(1000 + Math.random() * 9000));

export function host(code, { onCmd, onStatus, onCode }) {
  const conns = new Set(), bc = new BroadcastChannel(PREFIX + code);
  let peer = null, last = null, closed = false;
  const seen = new Set(), cmd = d => { if (seen.has(d.id)) return; seen.add(d.id); if (seen.size > 200) seen.clear(); onCmd(d); };   // the same command can arrive by both routes
  bc.onmessage = e => e.data?.type === 'cmd' ? cmd(e.data) : e.data?.type === 'hello' && last && bc.postMessage(last);
  const status = s => onStatus && onStatus(s);
  const start = c => loadPeer().then(Peer => {
    if (closed) return;
    peer = new Peer(PREFIX + c, { debug: 0 });
    peer.on('open', () => status('ready'));
    peer.on('connection', conn => {
      conn.on('open', () => { conns.add(conn); status('connected'); if (last) conn.send(last); });
      conn.on('data', d => { if (d?.type === 'cmd') cmd(d); if (d?.type === 'hello' && last) conn.send(last); });
      conn.on('close', () => { conns.delete(conn); status(conns.size ? 'connected' : 'ready'); });
    });
    peer.on('error', err => {
      if (err.type === 'unavailable-id') { peer.destroy(); code = newCode(); onCode && onCode(code); start(code); }   // code in use: pick another
      else status(err.type === 'network' || err.type === 'server-error' || err.type === 'socket-error' ? 'offline' : 'error');
    });
    peer.on('disconnected', () => { status('offline'); setTimeout(() => !closed && peer && !peer.destroyed && peer.reconnect(), 3000); });
  }).catch(() => status('offline'));
  start(code);
  return {
    send(state) { last = { type: 'state', ...state }; for (const c of conns) try { c.send(last); } catch {} bc.postMessage(last); },
    get code() { return code; },
    close() { closed = true; bc.close(); peer && peer.destroy(); },
  };
}

export function join(code, { onState, onStatus }) {
  const bc = new BroadcastChannel(PREFIX + code); let conn = null, peer = null;
  const status = s => onStatus && onStatus(s);
  bc.onmessage = e => { if (e.data?.type === 'state') { status('connected'); onState(e.data); } };
  bc.postMessage({ type: 'hello' });
  loadPeer().then(Peer => {
    peer = new Peer({ debug: 0 });
    peer.on('open', () => {
      status('connecting');
      conn = peer.connect(PREFIX + code, { reliable: true });
      conn.on('open', () => { status('connected'); conn.send({ type: 'hello' }); });
      conn.on('data', d => d?.type === 'state' && onState(d));
      conn.on('close', () => status('lost'));
    });
    peer.on('error', err => status(err.type === 'peer-unavailable' ? 'nohost' : 'offline'));
  }).catch(() => status('offline'));
  return { send(cmd, arg) { const m = { type: 'cmd', cmd, arg, id: Math.random().toString(36).slice(2) }; if (conn?.open) conn.send(m); bc.postMessage(m); } };
}
