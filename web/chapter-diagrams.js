// Flat diagrams for the Circulatory System chapter, drawn as SVG (our own drawings, in textbook style).
// Stage diagrams: fluids, groups, portal, lymph, pressure. Label-the-diagram sets: heart, vessels, cells.
// Blood-smear microscope field and the experiment step pictures.

const RED = '#c8392f', BLUE = '#4c5fae', PURPLE = '#8a4f8f', LYMPH = '#d7b640', MUSCLE = '#b9463a', INK = '#1d2433';
const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-family="Nunito,system-ui,sans-serif" font-weight="${o.w || 800}" font-size="${o.size || 18}" fill="${o.fill || INK}" text-anchor="${o.a || 'middle'}">${s}</text>`;
const arrowDefs = `<defs>${[['r', RED], ['b', BLUE], ['y', LYMPH], ['k', '#5d667a'], ['p', PURPLE]].map(([k, c]) => `<marker id="a${k}" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`).join('')}</defs>`;

// ---------------------------------------------------------------- stage diagrams
export function fluids(hl) {
  const on = hl === 'all';
  return `<svg viewBox="0 0 800 520" role="img" aria-label="Blood circulating through the heart, lungs and body capillaries, with tissue fluid around the cells and lymph vessels returning it">
  ${arrowDefs}
  <rect x="330" y="200" width="140" height="90" rx="18" fill="${MUSCLE}"/>${T(400, 252, 'HEART', { fill: '#fff' })}
  <ellipse cx="400" cy="70" rx="130" ry="44" fill="#f0b8bb"/>${T(400, 76, 'LUNGS')}
  <path d="M360 200 C300 140 300 110 330 92" stroke="${BLUE}" stroke-width="16" fill="none" marker-end="url(#ab)"/>
  <path d="M470 92 C500 110 500 140 440 200" stroke="${RED}" stroke-width="16" fill="none" marker-end="url(#ar)"/>
  <path d="M470 270 C620 300 640 380 560 420" stroke="${RED}" stroke-width="16" fill="none" marker-end="url(#ar)"/>
  <path d="M240 420 C160 380 180 300 330 270" stroke="${BLUE}" stroke-width="16" fill="none" marker-end="url(#ab)"/>
  <g>${[0, 1, 2, 3, 4].map(i => `<path d="M560 ${404 + i * 9} C480 ${370 + i * 18} 320 ${370 + i * 18} 240 ${404 + i * 9}" stroke="url(#capg)" stroke-width="5" fill="none"/>`).join('')}</g>
  <defs><linearGradient id="capg" x1="1" x2="0"><stop offset="0" stop-color="${RED}"/><stop offset="1" stop-color="${BLUE}"/></linearGradient></defs>
  <g fill="${LYMPH}" opacity="${on ? 0.9 : 0.6}">${Array.from({ length: 40 }, (_, i) => `<circle cx="${270 + (i * 53) % 260}" cy="${455 + (i * 17) % 40}" r="4"/>`).join('')}</g>
  <path d="M300 490 C200 500 120 420 130 300 C135 250 200 240 330 240" stroke="${LYMPH}" stroke-width="10" fill="none" marker-end="url(#ay)" opacity="${on ? 1 : 0.7}"/>
  <circle cx="148" cy="380" r="12" fill="${LYMPH}"/><circle cx="140" cy="330" r="10" fill="${LYMPH}"/>
  ${on ? T(620, 250, 'Blood', { fill: RED, size: 22 }) + T(420, 512, 'Tissue fluid around cells', { fill: '#9a7b12', size: 20 }) + T(95, 250, 'Lymph', { fill: '#9a7b12', size: 22, a: 'start' }) + T(400, 345, 'Capillaries', { size: 18 }) : T(400, 345, 'Body capillaries', { size: 18 })}
  </svg>`;
}

export function portal() {
  const box = (x, y, w, h, fill, label, tc = INK) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="${fill}"/>${T(x + w / 2, y + h / 2 + 6, label, { fill: tc })}`;
  return `<svg viewBox="0 0 800 520" role="img" aria-label="Hepatic portal system: blood from the stomach and intestine goes to the liver before returning to the heart; kidney vessels">
  ${arrowDefs}
  ${box(320, 20, 160, 70, MUSCLE, 'HEART', '#fff')}
  ${box(110, 190, 200, 90, '#8e3a2c', 'LIVER', '#fff')}
  ${box(110, 380, 200, 100, '#e2a68f', 'STOMACH + INTESTINE')}
  ${box(520, 300, 170, 80, '#7a2e2a', 'KIDNEY', '#fff')}
  <path d="M520 95 L520 470" stroke="${RED}" stroke-width="18"/>${T(560, 150, 'Aorta', { fill: RED, a: 'start' })}
  <path d="M440 470 L440 100" stroke="${BLUE}" stroke-width="18" marker-end="url(#ab)"/>${T(430, 500, 'Posterior vena cava', { fill: BLUE, a: 'end', size: 17 })}
  <path d="M511 220 L320 220" stroke="${RED}" stroke-width="8" marker-end="url(#ar)"/>${T(420, 210, 'Hepatic artery', { fill: RED, size: 16 })}
  <path d="M210 380 L210 290" stroke="${PURPLE}" stroke-width="14" marker-end="url(#ap)"/>${T(222, 345, 'Hepatic portal vein', { fill: PURPLE, a: 'start', size: 17 })}
  <path d="M310 250 L428 250" stroke="${BLUE}" stroke-width="9" marker-end="url(#ab)"/>${T(370, 275, 'Hepatic vein', { fill: BLUE, size: 16 })}
  <path d="M511 455 L320 455" stroke="${RED}" stroke-width="7" marker-end="url(#ar)"/>${T(415, 447, 'Intestinal artery', { fill: RED, size: 14 })}
  <path d="M529 320 L600 320" stroke="${RED}" stroke-width="8" marker-end="url(#ar)"/>${T(640, 292, 'Renal artery (in)', { fill: RED, size: 16 })}
  <path d="M600 360 L452 360" stroke="${BLUE}" stroke-width="8" marker-end="url(#ab)"/>${T(640, 410, 'Renal vein (out)', { fill: BLUE, size: 16 })}
  <g fill="none" stroke="#fff" stroke-width="2" opacity="0.7">${[0, 1, 2].map(i => `<path d="M${150 + i * 50} 215 q10 20 0 40 q-10 20 0 40"/>`).join('')}</g>
  ${T(210, 180, 'Portal vein ends in capillaries here', { size: 15, fill: '#5d667a' })}
  </svg>`;
}

export function lymph() {
  return `<svg viewBox="0 0 800 520" role="img" aria-label="Tissue fluid leaks from a capillary, drains into lymph vessels with nodes, and returns to a vein near the heart; the spleen">
  ${arrowDefs}
  <path d="M60 330 C260 300 440 300 640 330" stroke="url(#lg)" stroke-width="26" fill="none"/>
  <defs><linearGradient id="lg"><stop offset="0" stop-color="${RED}"/><stop offset="1" stop-color="${BLUE}"/></linearGradient></defs>
  ${T(70, 300, 'Arterial end', { fill: RED, a: 'start', size: 16 })}${T(640, 300, 'Venous end', { fill: BLUE, a: 'end', size: 16 })}
  <g fill="#e8c7b0" stroke="#c9a088" stroke-width="2">${[0, 1, 2, 3, 4, 5].map(i => `<circle cx="${140 + i * 85}" cy="420" r="30"/>`).join('')}</g>
  <g fill="${LYMPH}">${Array.from({ length: 36 }, (_, i) => `<circle cx="${120 + (i * 37) % 460}" cy="${370 + (i * 13) % 90}" r="4"/>`).join('')}</g>
  ${T(360, 500, 'Tissue fluid bathes the cells', { fill: '#9a7b12' })}
  <path d="M600 450 C700 440 720 300 700 140 L690 80" stroke="${LYMPH}" stroke-width="12" fill="none" marker-end="url(#ay)"/>
  <circle cx="712" cy="320" r="16" fill="${LYMPH}"/><circle cx="708" cy="220" r="14" fill="${LYMPH}"/>${T(735, 280, 'Lymph nodes', { a: 'start', size: 16, fill: '#9a7b12' })}
  <path d="M520 80 L760 80" stroke="${BLUE}" stroke-width="18"/>${T(610, 60, 'Vein near the heart', { fill: BLUE, size: 16 })}
  <g><rect x="40" y="40" width="330" height="190" rx="18" fill="#fff" stroke="#e4dfd6"/>
  <path d="M80 80 C60 110 70 160 110 170 C150 180 170 140 160 110 C150 80 110 60 80 80 Z" fill="#8c3a52"/>${T(115, 200, 'Spleen', { size: 17 })}
  ${T(190, 90, 'Stores blood', { a: 'start', size: 16, w: 700 })}${T(190, 120, 'Makes lymphocytes', { a: 'start', size: 16, w: 700 })}${T(190, 150, 'Removes old red cells', { a: 'start', size: 16, w: 700 })}${T(190, 180, 'Makes red cells (embryo)', { a: 'start', size: 16, w: 700 })}</g>
  </svg>`;
}

export function pressure() {
  return `<div class="bp">
  <svg viewBox="0 0 800 300" role="img" aria-label="A pulse wave travelling along an artery, and the normal range of blood pressure">
  <rect x="0" y="0" width="800" height="300" fill="none"/>
  <path class="pulse-line" d="M0 150 L120 150 L140 150 L160 80 L180 220 L200 150 L320 150 L340 150 L360 80 L380 220 L400 150 L520 150 L540 150 L560 80 L580 220 L600 150 L720 150 L740 150 L760 80 L780 220 L800 150" stroke="${RED}" stroke-width="5" fill="none" stroke-linejoin="round"/>
  ${T(400, 40, 'Each beat stretches the artery wall: the pulse', { size: 20 })}
  ${T(400, 280, 'Count for 15 seconds × 4 = beats per minute', { size: 17, fill: '#5d667a', w: 700 })}
  </svg>
  <div class="bprow"><div><b>Normal</b><span>100–140 / 60–80 mm</span></div><div><b>Systolic</b><span>upper value, as the ventricles push</span></div><div><b>Diastolic</b><span>lower value, between beats</span></div><div class="warn"><b>Hypertension</b><span>above 140 / 90</span></div></div>
  </div>`;
}

export function groups() {
  const G = ['A', 'B', 'AB', 'O'], can = (d, r) => d === 'O' || r === 'AB' || d === r;
  const cell = g => `<svg viewBox="0 0 90 90" width="78" height="78" aria-hidden="true"><circle cx="45" cy="45" r="32" fill="${RED}"/><circle cx="45" cy="45" r="13" fill="#e97e74"/>
    ${(g.includes('A') ? [[45, 6], [84, 45]] : []).map(([x, y]) => `<path d="M${x} ${y - 7} L${x + 7} ${y + 6} L${x - 7} ${y + 6} Z" fill="#f0b63a"/>`).join('')}
    ${(g.includes('B') ? [[6, 45], [45, 84]] : []).map(([x, y]) => `<rect x="${x - 6}" y="${y - 6}" width="12" height="12" fill="#2f7fd8"/>`).join('')}</svg>`;
  return `<div class="groups">
    <div class="gcells">${G.map(g => `<div><b>Group ${g}</b>${cell(g)}<span>${{ A: 'antigen A · anti-b in plasma', B: 'antigen B · anti-a in plasma', AB: 'antigens A + B · no antibodies', O: 'no antigen · anti-a and anti-b' }[g]}</span></div>`).join('')}</div>
    <p class="gkey"><span class="ka"></span> antigen A <span class="kb"></span> antigen B</p>
    <div class="ggrid" role="grid" aria-label="Which donor can give blood to which recipient">
      <div class="gh">Donor ↓ · Recipient →</div>${G.map(r => `<div class="gh">${r}</div>`).join('')}
      ${G.map(d => `<div class="gh">${d}</div>` + G.map(r => `<button class="gc ${can(d, r) ? 'ok' : 'no'}" data-d="${d}" data-r="${r}" aria-label="${d} to ${r}: ${can(d, r) ? 'can give' : 'cannot give'}">${can(d, r) ? '✓' : '✗'}</button>`).join('')).join('')}
    </div>
    <p class="gmsg" aria-live="polite">Tap a square to see why.</p>
  </div>`;
}
export function groupWhy(d, r) {
  if (d === r) return `Same group: ${d} to ${r} is safe.`;
  if (d === 'O') return `Group O red cells have no A or B antigen, so the recipient's antibodies have nothing to attack. O is the universal donor.`;
  if (r === 'AB') return `Group AB plasma has no anti-a or anti-b antibodies, so it can accept A, B or O red cells. AB is the universal recipient.`;
  const bad = d.includes('A') && !r.includes('A') ? 'A' : 'B';
  return `Group ${d} red cells carry antigen ${bad}. The recipient's plasma has anti-${bad.toLowerCase()} antibodies, which clump those cells: not safe.`;
}

// ---------------------------------------------------------------- blood cells in SVG (smear, labels)
export function cellSVG(type, x, y, s = 1, id = '') {
  const a = id ? ` data-cell="${type}" data-id="${id}" tabindex="0" role="button" aria-label="A cell"` : '';
  const g = inner => `<g transform="translate(${x} ${y}) scale(${s})" class="cell"${a}>${inner}</g>`;
  switch (type) {
    case 'rbc': return g(`<circle r="15" fill="#d9443b"/><circle r="6.5" fill="#ee8c80"/>`);
    case 'neutrophil': return g(`<circle r="20" fill="#ecd7ec" stroke="#cfb1cf"/><circle cx="-7" cy="-3" r="6" fill="#5b2d7a"/><circle cx="1" cy="4" r="6" fill="#5b2d7a"/><circle cx="8" cy="-4" r="5.5" fill="#5b2d7a"/><path d="M-3 -1 L3 2 M4 1 L6 -2" stroke="#5b2d7a" stroke-width="3"/>${[[-12, 9], [12, 10], [-2, -13], [13, -12], [-14, -8]].map(([u, v]) => `<circle cx="${u}" cy="${v}" r="1.3" fill="#c9a2c9"/>`).join('')}`);
    case 'eosinophil': return g(`<circle r="20" fill="#f4dcdc" stroke="#dcb4b4"/><circle cx="-6" cy="0" r="7" fill="#5a3275"/><circle cx="7" cy="-1" r="7" fill="#5a3275"/>${Array.from({ length: 16 }, (_, i) => `<circle cx="${Math.cos(i * 2.4) * (10 + (i % 3) * 3)}" cy="${Math.sin(i * 2.4) * (10 + (i % 3) * 3)}" r="2.2" fill="#d23c3c"/>`).join('')}`);
    case 'basophil': return g(`<circle r="19" fill="#e1dbf2" stroke="#c4bbe0"/><circle r="9" fill="#8a7bbf"/>${Array.from({ length: 22 }, (_, i) => `<circle cx="${Math.cos(i * 2.2) * (4 + (i % 4) * 3.5)}" cy="${Math.sin(i * 2.2) * (4 + (i % 4) * 3.5)}" r="2.3" fill="#23236b"/>`).join('')}`);
    case 'lymphocyte': return g(`<circle r="14" fill="#dbe6f4" stroke="#b8c9e2"/><circle cx="1" r="11" fill="#3b2f8f"/>`);
    case 'monocyte': return g(`<circle r="23" fill="#e6e3ef" stroke="#c9c4dc"/><path d="M-12 -6 C-8 -14 8 -14 12 -6 C14 2 8 10 2 8 C-2 6 -2 2 -6 4 C-12 7 -15 0 -12 -6 Z" fill="#4c3a8a"/>`);
    case 'platelet': return g(`<path d="M-4 -3 L3 -5 L5 1 L0 4 L-5 2 Z" fill="#b77fc2"/><path d="M6 4 L11 3 L10 8 L6 8 Z" fill="#b77fc2"/><path d="M-9 5 L-5 6 L-6 10 L-10 9 Z" fill="#b77fc2"/>`);
  }
  return '';
}
// The microscope field: many red cells, a few of each white cell, some platelets
export function smear() {
  const spots = [['neutrophil', -120, -80], ['neutrophil', 110, 100], ['lymphocyte', 40, -130], ['lymphocyte', -140, 90], ['monocyte', 150, -40], ['eosinophil', -30, 40], ['basophil', 60, 160], ['platelet', -60, -150], ['platelet', 150, 40], ['platelet', -170, 10]];
  const rbcs = []; let k = 0;
  for (let i = 0; i < 90 && rbcs.length < 38; i++) { const a = i * 2.399, r = 30 + Math.sqrt(i) * 24, x = Math.cos(a) * r, y = Math.sin(a) * r;
    if (x * x + y * y > 205 * 205 || spots.some(([, u, v]) => (u - x) ** 2 + (v - y) ** 2 < 36 ** 2)) continue; rbcs.push([x, y]); }
  return `<svg viewBox="-230 -230 460 460" class="scope" role="img" aria-label="View through the microscope: a stained blood smear">
    <defs><clipPath id="field"><circle r="215"/></clipPath><radialGradient id="vig"><stop offset="0.75" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.45"/></radialGradient></defs>
    <circle r="222" fill="#2b2f36"/><g clip-path="url(#field)"><circle r="215" fill="#f6efe9"/>
    ${rbcs.map(([x, y], i) => cellSVG('rbc', x, y, 0.95 + (i % 3) * 0.05, 'r' + i)).join('')}
    ${spots.map(([t, x, y], i) => cellSVG(t, x, y, 1.15, 's' + i)).join('')}
    <circle r="215" fill="url(#vig)" pointer-events="none"/></g></svg>`;
}

// ---------------------------------------------------------------- label-the-diagram sets
// Each: { title, svg, targets: [{id, x, y, label}] } in the svg's coordinates
export const LABELS = {
  heart: { title: 'Internal structure of the heart', vb: '0 0 640 560', svg: `
    <path d="M180 135 C110 150 90 230 112 300 C140 395 240 480 330 505 C425 470 515 375 515 265 C520 185 480 135 430 128 Z" fill="${MUSCLE}"/>
    <path d="M140 165 L300 165 L300 252 L140 252 C132 215 132 190 140 165 Z" fill="#7f8ecb"/>
    <path d="M318 160 L470 160 C492 190 495 225 488 252 L318 252 Z" fill="#e58a82"/>
    <path d="M140 272 L300 272 L300 450 C240 430 175 380 150 320 Z" fill="#6b7cc0"/>
    <path d="M338 272 L470 272 C470 360 430 430 350 470 C344 400 340 330 338 272 Z" fill="#df7067"/>
    <path d="M300 160 L318 160 L338 470 L320 490 L300 455 Z" fill="#9c3328"/>
    <path d="M110 190 L160 190 L160 240 L110 240 Z" fill="${BLUE}"/><path d="M95 230 L135 230 L135 540 L95 540 Z" fill="${BLUE}"/>
    <path d="M170 20 L220 20 L220 175 L170 175 Z" fill="${BLUE}"/>
    <path d="M355 262 C355 160 348 100 340 75 C330 35 450 25 485 80 L495 150" stroke="${RED}" stroke-width="46" fill="none"/>
    <path d="M262 268 C262 200 268 140 275 110 C280 85 250 70 190 78 M275 110 C290 85 380 80 430 100" stroke="${BLUE}" stroke-width="38" fill="none"/>
    <path d="M488 180 L600 165 M488 225 L600 235" stroke="${RED}" stroke-width="22"/>
    <g fill="#f4ecdc" stroke="#cdb9a0" stroke-width="1.5"><path d="M180 252 L200 290 L215 252 Z"/><path d="M215 252 L232 292 L250 252 Z"/><path d="M250 252 L264 286 L280 252 Z"/><path d="M360 252 L385 298 L405 252 Z"/><path d="M405 252 L428 298 L450 252 Z"/>
      <path d="M340 262 q8 10 16 0 q8 10 16 0" /><path d="M246 272 q8 10 16 0 q8 10 16 0"/></g>
    <g stroke="#f4ecdc" stroke-width="2"><path d="M200 290 L205 370 M232 292 L228 370 M385 298 L392 390 M428 298 L420 390"/></g>
    <g fill="#8e2f25"><ellipse cx="216" cy="378" rx="22" ry="10"/><ellipse cx="406" cy="398" rx="24" ry="11"/></g>`,
    targets: [
      { id: 'svc', x: 195, y: 60, label: 'Anterior (superior) vena cava' }, { id: 'ivc', x: 115, y: 480, label: 'Posterior (inferior) vena cava' },
      { id: 'ra', x: 215, y: 200, label: 'Right atrium' }, { id: 'rv', x: 225, y: 410, label: 'Right ventricle' }, { id: 'la', x: 420, y: 200, label: 'Left atrium' }, { id: 'lv', x: 400, y: 340, label: 'Left ventricle' },
      { id: 'ao', x: 455, y: 50, label: 'Aorta' }, { id: 'pa', x: 215, y: 80, label: 'Pulmonary artery' }, { id: 'pv', x: 575, y: 200, label: 'Pulmonary veins' },
      { id: 'tri', x: 232, y: 268, label: 'Tricuspid valve' }, { id: 'bi', x: 405, y: 268, label: 'Bicuspid (mitral) valve' }, { id: 'sl', x: 356, y: 240, label: 'Semilunar valves' },
      { id: 'sep', x: 322, y: 360, label: 'Septum' }, { id: 'ct', x: 392, y: 350, label: 'Chordae tendineae' } ] },
  vessels: { title: 'Artery and vein in cross-section', vb: '0 0 640 360', svg: `
    <circle cx="170" cy="190" r="120" fill="#e9dcc0"/><circle cx="170" cy="190" r="100" fill="#b5382e"/><circle cx="170" cy="190" r="52" fill="#f0c2b8"/><circle cx="170" cy="190" r="44" fill="#fff6f4"/>
    <circle cx="470" cy="190" r="120" fill="#e6dcc6"/><circle cx="470" cy="190" r="108" fill="#7e4a78"/><circle cx="470" cy="190" r="92" fill="#dcc3d3"/><circle cx="470" cy="190" r="86" fill="#fff6f4"/>
    ${T(170, 345, 'A', { size: 22 })}${T(470, 345, 'B', { size: 22 })}`,
    targets: [ { id: 'art', x: 170, y: 40, label: 'Artery' }, { id: 'vein', x: 470, y: 40, label: 'Vein' }, { id: 'ext', x: 80, y: 105, label: 'External layer (connective tissue)' },
      { id: 'mid', x: 110, y: 250, label: 'Middle layer (muscle and elastic fibres)' }, { id: 'endo', x: 208, y: 168, label: 'Endothelium' },
      { id: 'nl', x: 170, y: 190, label: 'Narrow lumen' }, { id: 'wl', x: 470, y: 190, label: 'Wide lumen' } ] },
  cells: { title: 'Blood cells in a stained smear', vb: '0 0 640 360', svg: `
    <rect x="10" y="10" width="620" height="340" rx="24" fill="#f6efe9"/>
    ${cellSVG('rbc', 90, 120, 2.2)}${cellSVG('neutrophil', 250, 110, 2.4)}${cellSVG('eosinophil', 420, 110, 2.4)}${cellSVG('basophil', 560, 120, 2.2)}
    ${cellSVG('lymphocyte', 150, 265, 2.4)}${cellSVG('monocyte', 330, 260, 2.3)}${cellSVG('platelet', 510, 265, 3)}`,
    targets: [ { id: 'rbc', x: 90, y: 120, label: 'Red blood cell' }, { id: 'neu', x: 250, y: 110, label: 'Neutrophil' }, { id: 'eos', x: 420, y: 110, label: 'Eosinophil' },
      { id: 'bas', x: 560, y: 120, label: 'Basophil' }, { id: 'lym', x: 150, y: 265, label: 'Lymphocyte' }, { id: 'mon', x: 330, y: 260, label: 'Monocyte' }, { id: 'pla', x: 510, y: 265, label: 'Platelets' } ] },
};

// ---------------------------------------------------------------- experiment step pictures
const slide = (x, y, r = 0) => `<rect x="${x}" y="${y}" width="220" height="60" rx="6" fill="#dff0f8" stroke="#9cc3d6" stroke-width="3" transform="rotate(${r} ${x + 110} ${y + 30})"/>`;
export const STEP_PICS = [
  `${slide(60, 110)}${slide(110, 60)}<path d="M330 80 q20 -30 40 0" stroke="#5d667a" stroke-width="3" fill="none"/>`,
  `<path d="M200 60 L260 150" stroke="#8d96a8" stroke-width="5"/><path d="M250 150 C230 170 230 190 260 200 C300 200 310 170 290 150 Z" fill="#e0b090"/><circle cx="270" cy="160" r="7" fill="${RED}"/>${slide(80, 210)}<circle cx="120" cy="240" r="9" fill="${RED}"/>`,
  `${slide(60, 190)}<circle cx="100" cy="220" r="9" fill="${RED}"/><rect x="110" y="70" width="40" height="220" rx="6" fill="#dff0f8" stroke="#9cc3d6" stroke-width="3" transform="rotate(30 130 180)"/>${T(230, 130, 'about 60°', { size: 20, fill: '#5d667a' })}`,
  `${slide(60, 190)}<path d="M90 220 L260 220" stroke="${RED}" stroke-width="16" stroke-linecap="round" opacity="0.6"/><rect x="230" y="70" width="40" height="220" rx="6" fill="#dff0f8" stroke="#9cc3d6" stroke-width="3" transform="rotate(30 250 180)"/><path d="M160 150 L260 150" stroke="#5d667a" stroke-width="3" marker-end="url(#ak)"/>`,
  `${slide(60, 190)}<path d="M90 220 L260 220" stroke="#b07cc0" stroke-width="16" stroke-linecap="round"/><path d="M180 40 L180 130 M165 40 L195 40 L190 20 L170 20 Z" stroke="#5d667a" stroke-width="4" fill="#cfd5dd"/><circle cx="180" cy="150" r="7" fill="#7a3aa8"/>${T(300, 110, '2 min + 2 min', { size: 20, fill: '#5d667a' })}`,
  `<rect x="150" y="250" width="160" height="20" rx="6" fill="#5d667a"/><rect x="215" y="60" width="30" height="170" rx="8" fill="#8d96a8"/><rect x="200" y="40" width="60" height="30" rx="8" fill="#5d667a"/><path d="M245 120 L300 180 L300 250" stroke="#8d96a8" stroke-width="14" fill="none"/><rect x="170" y="225" width="120" height="14" fill="#dff0f8" stroke="#9cc3d6"/>`,
].map(inner => `<svg viewBox="0 0 400 300" aria-hidden="true">${arrowDefs}${inner}</svg>`);
