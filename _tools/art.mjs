// Inkvale Coding Systems — original illustration set (fictional brand).
// node art.mjs  -> writes every SVG into ../site/assets/img
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../site/assets/img');
mkdirSync(OUT, { recursive: true });

/* ------------------------------------------------------------------ tokens */
const C = {
  paper: '#f3f2ee', off: '#fbfaf7', ink: '#0d0e10', s1: '#16181c', s2: '#1f2228', s3: '#2a2e35',
  g1: '#5a5f69', g2: '#9a9ea6', red: '#d71920', red2: '#ff3b30', ok: '#2bd47d',
};
const FM = `font-family="'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace"`;
const FS = `font-family="Arial, Helvetica, sans-serif"`;
const n = v => Math.round(v * 10) / 10;
const n3 = v => Math.round(v * 1000) / 1000;

// oblique projection: depth axis goes back-right / up
let K = { x: .55, y: -.4 };
const setK = (x, y) => (K = { x, y });
const pd = d => [d * K.x, d * K.y];

/* ------------------------------------------------------------- shared defs */
let EXTRA = [];
const addDef = s => { if (!EXTRA.includes(s)) EXTRA.push(s); };
const lg = (id, stops, a = 'x1="0" y1="0" x2="0" y2="1"') =>
  `<linearGradient id="${id}" ${a}>${stops.map(([o, c, op]) => `<stop offset="${o}" stop-color="${c}"${op != null ? ` stop-opacity="${op}"` : ''}/>`).join('')}</linearGradient>`;
const rg = (id, stops, a = '') =>
  `<radialGradient id="${id}" ${a}>${stops.map(([o, c, op]) => `<stop offset="${o}" stop-color="${c}"${op != null ? ` stop-opacity="${op}"` : ''}/>`).join('')}</radialGradient>`;
const H = 'x1="0" y1="0" x2="1" y2="0"';

function baseDefs() {
  return [
    lg('ssF', [[0, '#b4b9c0'], [.18, '#eceef1'], [.5, '#c3c7cd'], [.78, '#e3e5e9'], [1, '#a6abb3']], H),
    lg('ssT', [[0, '#d2d5da'], [1, '#f7f8f9']], 'x1="0" y1="0" x2="0" y2="1"'),
    lg('ssS', [[0, '#8d939c'], [1, '#6c727b']], H),
    lg('ssV', [[0, '#f4f5f7'], [.35, '#d3d6db'], [.8, '#a9aeb6'], [1, '#8a9098']]),
    lg('dkF', [[0, '#3b4049'], [1, '#1a1c21']]),
    lg('dkT', [[0, '#4d535d'], [1, '#33373f']]),
    lg('dkS', [[0, '#1f2228'], [1, '#121418']], H),
    lg('scr', [[0, '#1d2127'], [1, '#0d0e10']]),
    lg('belt', [[0, '#1c1e23'], [1, '#30343c']]),
    lg('cylS', [[0, '#6f757e'], [.32, '#eef0f2'], [.6, '#b3b8bf'], [1, '#62676f']], H),
    lg('cylH', [[0, '#eef0f2'], [.45, '#b3b8bf'], [1, '#62676f']]),
    lg('cyl', [[0, '#000', .28], [.22, '#000', .04], [.36, '#fff', .45], [.5, '#fff', .05], [.8, '#000', .12], [1, '#000', .38]], H),
    lg('cartF', [[0, '#fdfcf9'], [1, '#e7e4dc']]),
    lg('cartT', [[0, '#e9e6df'], [1, '#ffffff']]),
    lg('cartS', [[0, '#d5d1c8'], [1, '#bfbbb1']], H),
    lg('redF', [[0, '#ef2a2f'], [1, '#b5141a']]),
    lg('glare', [[0, '#fff', .13], [1, '#fff', 0]], 'x1="0" y1="0" x2="1" y2="1"'),
    rg('gR', [[0, '#ffd2cc', 1], [.18, '#ff3b30', .95], [.5, '#d71920', .35], [1, '#d71920', 0]]),
    rg('gG', [[0, '#c9ffe2', 1], [.25, '#2bd47d', .8], [1, '#2bd47d', 0]]),
    rg('gW', [[0, '#ffffff', 1], [.3, '#ffe9e4', .7], [1, '#ff3b30', 0]]),
    rg('scw', [[0, '#ffffff'], [.6, '#c3c7cd'], [1, '#7c828b']], 'cx=".35" cy=".35" r=".7"'),
    rg('vig', [[0, '#000', 0], [.62, '#000', 0], [1, '#000', .55]]),
    `<filter id="sh" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="9"/></filter>`,
    `<filter id="bl" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3"/></filter>`,
    `<filter id="bl2" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="14"/></filter>`,
  ].join('');
}

function svg(name, w, h, body, o = {}) {
  const df = (o.bare ? '' : baseDefs()) + EXTRA.join('');
  const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${df ? `<defs>${df}</defs>` : ''}${body}</svg>`;
  writeFileSync(resolve(OUT, name), s);
  EXTRA = [];
  console.log(name.padEnd(42), `${w}x${h}`.padEnd(10), (s.length / 1024).toFixed(1) + ' KB');
  if (s.length > 62000) console.warn('  !! over budget');
}

/* ------------------------------------------------------------ dot matrix */
const FONT = {
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'], '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00010', '00100', '01000', '11111'], '3': ['11111', '00010', '00100', '00010', '00001', '10001', '01110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'], '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'], '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'], '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'], B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'], D: ['11100', '10010', '10001', '10001', '10001', '10010', '11100'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'], F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01111'], H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'], J: ['00111', '00010', '00010', '00010', '00010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'], L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'], N: ['10001', '10001', '11001', '10101', '10011', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'], P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'], R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'], T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'], V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '10101', '01010'], X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'], Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  ':': ['00000', '01100', '01100', '00000', '01100', '01100', '00000'], '/': ['00000', '00001', '00010', '00100', '01000', '10000', '00000'],
  '-': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'], '.': ['00000', '00000', '00000', '00000', '00000', '01100', '01100'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
};
const dotW = (s, p = 1) => (Math.max(...[].concat(s).map(l => l.length)) * 6 - 1) * p;
// path of zero-length round-capped segments (one per dot), unit pitch, origin top-left
function dotPath(lines, lh = 9) {
  let d = '', cx = 0, cy = 0, first = true;
  [].concat(lines).forEach((s, li) => [...s].forEach((ch, ci) => (FONT[ch] || FONT[' ']).forEach((row, ri) => {
    for (let k = 0; k < 5; k++) if (row[k] === '1') {
      const x = ci * 6 + k, y = li * lh + ri;
      d += first ? `M${x} ${y}h0` : `m${x - cx} ${y - cy}h0`; first = false; cx = x; cy = y;
    }
  })));
  return d;
}
// define a code once, reuse with <use>; returns id
function codeDef(lines, lh = 9) {
  const key = 'c' + [].concat(lines).join('|').replace(/[^A-Z0-9]/gi, '') + lh;
  addDef(`<path id="${key}" d="${dotPath(lines, lh)}" fill="none" stroke-linecap="round"/>`);
  return key;
}
// place a code: p = pitch, r = dot radius factor, m = extra matrix (string) for planes
function dots(lines, { x = 0, y = 0, p = 3, c = C.ink, r = .4, lh = 9, op = 1, m = '' } = {}) {
  const id = codeDef(lines, lh);
  const tf = m ? `${m} translate(${n(x)} ${n(y)}) scale(${n3(p)})` : `translate(${n(x)} ${n(y)}) scale(${n3(p)})`;
  return `<use href="#${id}" transform="${tf}" stroke="${c}" stroke-width="${n3(r * 2)}"${op < 1 ? ` opacity="${op}"` : ''}/>`;
}
// matrices that map flat local drawing (x right, y down) onto oblique planes
const topM = (x, y, d0) => `matrix(1 0 ${n3(-K.x)} ${n3(-K.y)} ${n(x + d0 * K.x)} ${n(y + d0 * K.y)})`;
const sideM = (x, y) => `matrix(${n3(K.x)} ${n3(K.y)} 0 1 ${n(x)} ${n(y)})`;

/* --------------------------------------------------------------- details */
function mark(x, y, s, c = C.red, dc = "#fff") {
  let d = '';
  for (const a of [.28, .5, .72]) for (const b of [.28, .5, .72]) d += `<circle cx="${n(x + s * a)}" cy="${n(y + s * b)}" r="${n3(s * .075)}"/>`;
  return `<rect x="${n(x)}" y="${n(y)}" width="${n(s)}" height="${n(s)}" rx="${n(s * .24)}" fill="${c}"/><g fill="${dc}">${d}</g>`;
}
const screw = (x, y, r = 3) => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="url(#scw)" stroke="#5a5f69" stroke-width=".6"/><path d="M${n(x - r * .6)} ${n(y + r * .3)}l${n(r * 1.2)} ${n(-r * .6)}" stroke="#5a5f69" stroke-width=".8"/>`;
function led(x, y, c = C.ok, r = 3, glow = true) {
  const g = c === C.ok ? 'gG' : 'gR';
  return (glow ? `<circle cx="${n(x)}" cy="${n(y)}" r="${r * 4.5}" fill="url(#${g})" opacity=".7"/>` : '') +
    `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${c}"/><circle cx="${n(x - r * .3)}" cy="${n(y - r * .35)}" r="${n(r * .35)}" fill="#fff" opacity=".8"/>`;
}
const shadow = (cx, cy, rx, ry, op = .28) => `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="#000" opacity="${op}" filter="url(#sh)"/>`;
function cable(d, w = 7, c = '#16181c') {
  return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="${d}" fill="none" stroke="#5a606b" stroke-width="${n(w * .28)}" stroke-linecap="round" opacity=".55" transform="translate(${n(-w * .18)} ${n(-w * .22)})"/>`;
}
function vents(x, y, w, nn, gap = 7, hh = 3, c = '#2a2e35', op = .55) {
  let s = ''; for (let i = 0; i < nn; i++) s += `<rect x="${n(x)}" y="${n(y + i * gap)}" width="${n(w)}" height="${hh}" rx="${hh / 2}"/>`;
  return `<g fill="${c}" opacity="${op}">${s}</g>`;
}
// slots on an oblique right side face (local u along depth, v down)
function sideVents(x, y, d0, d1, y0, nn, gap) {
  let s = '';
  for (let i = 0; i < nn; i++) {
    const yy = y0 + i * gap, a = [x + d0 * K.x, y + yy + d0 * K.y], b = [x + d1 * K.x, y + yy + d1 * K.y];
    s += `M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}`;
  }
  return `<path d="${s}" stroke="#2a2e35" stroke-width="3" stroke-linecap="round" opacity=".45"/>`;
}
function drop(x, y, r, c = C.ink, hi = true) {
  const d = `M${n(x)} ${n(y - 2.3 * r)}C${n(x + r * .55)} ${n(y - 1.3 * r)} ${n(x + r)} ${n(y - .7 * r)} ${n(x + r)} ${n(y)}A${r} ${r} 0 0 1 ${n(x - r)} ${n(y)}C${n(x - r)} ${n(y - .7 * r)} ${n(x - r * .55)} ${n(y - 1.3 * r)} ${n(x)} ${n(y - 2.3 * r)}Z`;
  return `<path d="${d}" fill="${c}"/>` + (hi ? `<ellipse cx="${n(x - r * .35)}" cy="${n(y - r * .25)}" rx="${n(r * .22)}" ry="${n(r * .38)}" fill="#fff" opacity=".7"/>` : '');
}
function glow(x, y, rx, ry, op = 1, id = 'gR') { return `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="url(#${id})" opacity="${op}"/>`; }

/* -------------------------------------------------------------- box prim */
const DK = { F: 'url(#dkF)', T: 'url(#dkT)', S: 'url(#dkS)', hlo: .18, st: 'rgba(0,0,0,.5)' };
function box(x, y, w, h, d, o = {}) {
  const [dx, dy] = pd(d), F = o.F || 'url(#ssF)', T = o.T || 'url(#ssT)', S = o.S || 'url(#ssS)';
  const st = o.st ?? 'rgba(13,14,16,.32)';
  let s = `<g stroke="${st}" stroke-width="${o.sw || 1}" stroke-linejoin="round">`;
  if (o.top !== false) s += `<path d="M${n(x)} ${n(y)}l${n(dx)} ${n(dy)}h${n(w)}l${n(-dx)} ${n(-dy)}z" fill="${T}"/>`;
  if (o.side !== false) s += `<path d="M${n(x + w)} ${n(y)}l${n(dx)} ${n(dy)}v${n(h)}l${n(-dx)} ${n(-dy)}z" fill="${S}"/>`;
  s += `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${o.rx || 0}" fill="${F}"/></g>`;
  if (o.hl !== false) s += `<path d="M${n(x + 1)} ${n(y + .8)}h${n(w - 2)}" stroke="#fff" stroke-opacity="${o.hlo ?? .8}" stroke-width="1.2"/>` +
    `<path d="M${n(x + w + .5)} ${n(y + .5)}l${n(dx)} ${n(dy)}" stroke="#fff" stroke-opacity="${(o.hlo ?? .8) * .6}" stroke-width="1"/>`;
  return s;
}
// extruded silhouette: id of a path def, stacked slices back->front
function extrude(id, d, c0, c1, steps) {
  const [dx, dy] = pd(d); steps = steps || Math.ceil(Math.hypot(dx, dy) / 1.6);
  let s = '';
  for (let i = steps; i >= 1; i--) {
    const t = i / steps;
    s += `<use href="#${id}" transform="translate(${n(dx * t)} ${n(dy * t)})" fill="${mix(c0, c1, 1 - t)}"/>`;
  }
  return s;
}
function mix(a, b, t) {
  const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

/* ---------------------------------------------------------- touch screen */
// UI drawn in a 320x200 frame, scaled to width w (or mapped with matrix m)
function screenUI(x, y, w, o = {}) {
  const s = w / 320, tf = o.m ? o.m : `translate(${n(x)} ${n(y)}) scale(${n3(s)})`;
  const lines = o.lines || ['B:IV2611A', 'MFG 12/26', 'EXP 12/28'];
  let g = `<g transform="${tf}">`;
  g += `<rect width="320" height="200" fill="url(#scr)"/>`;
  g += `<rect width="320" height="26" fill="#23272e"/>` + mark(10, 6, 14) +
    `<text x="31" y="17.5" ${FM} font-size="10" font-weight="700" letter-spacing="1.5" fill="#c9ccd1">INKVALE</text>` +
    `<circle cx="258" cy="13" r="3.5" fill="${C.ok}"/><text x="266" y="16.8" ${FM} font-size="9" font-weight="700" fill="${C.ok}">READY</text>`;
  g += `<rect x="12" y="36" width="200" height="104" rx="4" fill="#f3f2ee"/>` + dots(lines, { x: 26, y: 51, p: 2.55, lh: 10 });
  g += `<rect x="12" y="148" width="200" height="4" rx="2" fill="#2a2e35"/><rect x="12" y="148" width="${o.prog || 128}" height="4" rx="2" fill="${C.red2}"/>`;
  const tiles = [['COUNT', '04217'], ['RATE', '120/M'], ['INK', null]];
  tiles.forEach(([l, v], i) => {
    const ty = 36 + i * 36;
    g += `<rect x="222" y="${ty}" width="86" height="32" rx="3" fill="#2a2e35"/><text x="230" y="${ty + 11}" ${FM} font-size="7" fill="#9a9ea6">${l}</text>`;
    g += v ? `<text x="230" y="${ty + 26}" ${FM} font-size="12" font-weight="700" fill="#fbfaf7">${v}</text>`
      : `<rect x="230" y="${ty + 17}" width="70" height="6" rx="3" fill="#16181c"/><rect x="230" y="${ty + 17}" width="50" height="6" rx="3" fill="${C.ok}"/>`;
  });
  g += `<rect x="12" y="162" width="96" height="28" rx="4" fill="${C.red}"/><text x="60" y="180" text-anchor="middle" ${FM} font-size="10" font-weight="700" fill="#fff">PRINT</text>`;
  g += `<rect x="116" y="162" width="96" height="28" rx="4" fill="#2a2e35"/><text x="164" y="180" text-anchor="middle" ${FM} font-size="10" fill="#c9ccd1">EDIT</text>`;
  g += `<rect x="222" y="162" width="86" height="28" rx="4" fill="#2a2e35"/><text x="265" y="180" text-anchor="middle" ${FM} font-size="10" fill="#c9ccd1">MENU</text>`;
  g += `<path d="M0 0H150L70 200H0Z" fill="url(#glare)"/></g>`;
  return g;
}
// monochrome OLED for small coders, 200x110 frame
function monoUI(x, y, w, lines = ['B:IV2611A', 'EXP 12/28']) {
  const s = w / 200;
  return `<g transform="translate(${n(x)} ${n(y)}) scale(${n3(s)})"><rect width="200" height="110" rx="6" fill="#07080a"/>` +
    `<text x="12" y="20" ${FM} font-size="11" font-weight="700" fill="#e6efe9" letter-spacing="1">LOT 0417</text><rect x="150" y="10" width="38" height="12" rx="2" fill="none" stroke="#e6efe9" stroke-width="1.5"/><rect x="152" y="12" width="26" height="8" fill="#e6efe9"/>` +
    `<path d="M12 30H188" stroke="#e6efe9" stroke-opacity=".3"/>` + dots(lines, { x: 14, y: 40, p: 2.6, c: '#e6efe9', lh: 10 }) +
    `<path d="M0 0H90L40 110H0Z" fill="url(#glare)" opacity=".6"/></g>`;
}

/* -------------------------------------------------------------- machines */
// stainless controller with 7" touchscreen. returns {s, h}
function controller(x, y, w, d, o = {}) {
  const m = w * .07, bez = w * .035, sw = w - 2 * m - 2 * bez, sh = sw * .625, strip = w * .15, h = m + sh + 2 * bez + strip;
  let s = box(x, y, w, h, d, { rx: 2 });
  s += sideVents(x + w, y, d * .18, d * .82, h * .3, 6, h * .075);
  s += `<rect x="${n(x + m)}" y="${n(y + m)}" width="${n(w - 2 * m)}" height="${n(sh + 2 * bez)}" rx="${n(w * .03)}" fill="#0d0e10" stroke="#5a5f69" stroke-width="1"/>`;
  s += screenUI(x + m + bez, y + m + bez, sw, o);
  s += `<rect x="${n(x + m + bez)}" y="${n(y + m + bez)}" width="${n(sw)}" height="${n(sh)}" fill="none" stroke="#000" stroke-width="1.2"/>`;
  const sy = y + m + sh + 2 * bez + strip / 2, ms = strip * .42;
  s += mark(x + m, sy - ms / 2, ms) + `<text x="${n(x + m + ms * 1.35)}" y="${n(sy + ms * .32)}" ${FM} font-size="${n(ms * .78)}" font-weight="700" letter-spacing="${n(ms * .12)}" fill="#2a2e35">INKVALE</text>`;
  if (o.model) s += `<text x="${n(x + m + ms * 6.4)}" y="${n(sy + ms * .32)}" ${FM} font-size="${n(ms * .7)}" fill="${C.red}" font-weight="700">${o.model}</text>`;
  s += led(x + w - m - ms * .3, sy, C.ok, ms * .2) + led(x + w - m - ms * 1.3, sy, C.red2, ms * .2, false);
  s += `<circle cx="${n(x + w - m - ms * 2.6)}" cy="${n(sy)}" r="${n(ms * .42)}" fill="#2a2e35" stroke="#5a5f69"/><path d="M${n(x + w - m - ms * 2.6)} ${n(sy - ms * .22)}v${n(ms * .2)}" stroke="#9a9ea6" stroke-width="1.4" stroke-linecap="round"/>`;
  const r = Math.max(2, w * .011);
  s += screw(x + m * .5, y + m * .5, r) + screw(x + w - m * .5, y + m * .5, r) + screw(x + m * .5, y + h - m * .5, r) + screw(x + w - m * .5, y + h - m * .5, r);
  // cable glands on bottom
  for (const f of o.glands || [.3, .55]) s += gland(x + w * f, y + h, w * .045);
  return { s, h };
}
function gland(x, y, r) {
  return `<rect x="${n(x - r)}" y="${n(y)}" width="${n(2 * r)}" height="${n(r * .9)}" fill="url(#cylS)" stroke="rgba(0,0,0,.35)" stroke-width=".6"/>` +
    `<rect x="${n(x - r * .75)}" y="${n(y + r * .9)}" width="${n(r * 1.5)}" height="${n(r * .9)}" fill="#2a2e35"/>`;
}
// pole stand. xc = pole centre, y0 = pole top, yf = floor
function stand(xc, y0, yf, o = {}) {
  const bw = o.bw || 150, bd = o.bd || 110, bh = 12, [hx, hy] = pd(bd / 2);
  let s = shadow(xc + 10, yf - 4, bw * .62, bd * .2, .3);
  s += box(xc - bw / 2 - hx, yf - bh - hy, bw, bh, bd, { ...DK, rx: 2 });
  s += `<rect x="${n(xc - 9)}" y="${n(y0)}" width="18" height="${n(yf - bh - y0 + 2)}" fill="url(#cylS)" stroke="rgba(0,0,0,.25)" stroke-width=".6"/>`;
  s += `<rect x="${n(xc - 13)}" y="${n(yf - bh - 18)}" width="26" height="14" rx="2" fill="url(#cylS)" stroke="rgba(0,0,0,.3)" stroke-width=".6"/>`;
  if (o.collar) s += `<rect x="${n(xc - 14)}" y="${n(o.collar)}" width="28" height="22" rx="3" fill="url(#cylS)" stroke="rgba(0,0,0,.3)" stroke-width=".6"/>` + screw(xc, o.collar + 11, 3);
  return s;
}
// inline print head (box style), nozzle block points down. returns {s, nx (nozzle centre x), ny (nozzle bottom y), gx, gy (gland)}
function head(x, y, w, h, d, o = {}) {
  const nx = x + w * .1, nw = w * .36, nh = h * .34;
  let s = box(nx, y + h, nw, nh, d * .8, { ...DK });
  const ncx = nx + nw / 2 + d * .4 * K.x, ncy = y + h + nh + d * .4 * K.y;
  s += `<rect x="${n(nx + 2)}" y="${n(y + h + nh - 3)}" width="${n(nw - 4)}" height="3" fill="${C.red2}" opacity=".9"/>`;
  s += box(x, y, w, h, d, { rx: 2 });
  { const lx = x + w * .44, lw = w * .5, ms = h * .28, fs = Math.min(h * .17, (lw - ms - h * .3) / 4.6);
  s += `<rect x="${n(lx)}" y="${n(y + h * .22)}" width="${n(lw)}" height="${n(h * .56)}" rx="3" fill="#1f2228"/>` + mark(lx + h * .1, y + h * .5 - ms / 2, ms) +
    `<text x="${n(lx + h * .1 + ms + h * .1)}" y="${n(y + h * .5 + fs * .36)}" ${FM} font-size="${n(fs)}" font-weight="700" fill="#e3e5e9">${o.label || 'INKVALE'}</text>`; }
  s += led(x + w * .34, y + h * .5, C.ok, h * .06);
  s += screw(x + h * .14, y + h * .2, 2.2) + screw(x + h * .14, y + h * .8, 2.2);
  s += sideVents(x + w, y, d * .2, d * .8, h * .3, 3, h * .2);
  const gx = x + w * .82 + d * .5 * K.x, gy = y + d * .5 * K.y;
  s += `<ellipse cx="${n(gx)}" cy="${n(gy)}" rx="${n(h * .14)}" ry="${n(h * .07)}" fill="#2a2e35"/>`;
  return { s, nx: ncx, ny: ncy, gx, gy };
}
// glowing nozzle + droplets under a head
function jet(x, y, len = 16, o = {}) {
  let s = glow(x, y + 2, o.rx || 34, o.ry || 12, .95);
  for (let i = 0; i < (o.k || 3); i++) s += drop(x + (i - 1) * 5, y + 6 + i * len * .32 + (i % 2) * 3, 1.6, C.red2, false);
  return s;
}
// ink cartridge (TIJ). x,yb = base front-left
function cartridge(x, yb, w, h, d, o = {}) {
  const y = yb - h, [dx, dy] = pd(d);
  let s = box(x, y, w, h, d, { ...DK, rx: 2 });
  // grip ribs on top
  let rb = '';
  for (let i = 1; i < 6; i++) { const t = i / 6; rb += `M${n(x + w * .12 + dx * t)} ${n(y + dy * t)}h${n(w * .76)}`; }
  s += `<path d="${rb}" stroke="#16181c" stroke-width="1.6" opacity=".7"/>`;
  s += `<rect x="${n(x + 3)}" y="${n(y + h * .26)}" width="${n(w - 6)}" height="${n(h * .46)}" rx="2" fill="#f3f2ee"/>` +
    `<rect x="${n(x + 3)}" y="${n(y + h * .26)}" width="${n(w - 6)}" height="${n(h * .1)}" fill="${C.red}"/>` +
    mark(x + w * .5 - h * .07, y + h * .42, h * .14) +
    `<text x="${n(x + w / 2)}" y="${n(y + h * .66)}" text-anchor="middle" ${FM} font-size="${n(Math.min(w * .16, h * .085))}" font-weight="700" fill="#0d0e10">BLK</text>`;
  if (o.chip !== false) s += `<rect x="${n(x + w * .2)}" y="${n(yb - h * .1)}" width="${n(w * .6)}" height="${n(h * .06)}" fill="#9a9ea6"/>`;
  return s;
}
// slim TIJ head with cartridge on top. returns {s, nx, ny, gx, gy}
function tijHead(x, y, w, h, d, o = {}) {
  let s = '';
  const cw = w * .62, cd = d * .62, cx = x + (w - cw) / 2 + d * .19 * K.x, cyb = y + d * .19 * K.y + 2;
  s += box(x, y, w, h, d, { rx: 3 });
  s += cartridge(cx, cyb, cw, h * .48, cd, { chip: false });
  // latch
  s += `<rect x="${n(x + w * .2)}" y="${n(y - 3)}" width="${n(w * .6)}" height="9" rx="3" fill="${C.red}" stroke="rgba(0,0,0,.3)" stroke-width=".6"/>`;
  s += mark(x + w * .5 - w * .13, y + h * .18, w * .26);
  s += `<text x="${n(x + w / 2)}" y="${n(y + h * .44)}" text-anchor="middle" ${FM} font-size="${n(w * .12)}" font-weight="700" fill="#2a2e35">${o.label || 'T4'}</text>`;
  s += vents(x + w * .2, y + h * .52, w * .6, 4, h * .065, 2.4);
  s += led(x + w * .5, y + h * .8, C.ok, w * .04);
  s += sideVents(x + w, y, d * .2, d * .8, h * .3, 5, h * .1);
  s += `<rect x="${n(x - 1)}" y="${n(y + h - 7)}" width="${n(w + 2)}" height="7" rx="2" fill="#1f2228"/><rect x="${n(x + w * .2)}" y="${n(y + h - 2)}" width="${n(w * .6)}" height="2" fill="${C.red2}"/>`;
  const gx = x + w + d * .5 * K.x, gy = y + h * .35 + d * .5 * K.y;
  return { s, nx: x + w / 2 + d * .5 * K.x, ny: y + h + d * .5 * K.y, gx, gy };
}

/* -------------------------------------------------------------- conveyor */
function conveyor(x, y, len, d, o = {}) {
  const [dx, dy] = pd(d), fh = o.fh || 40, lh = o.lh ?? 120, P = (u, v) => [x + u + v * K.x, y + v * K.y];
  const legsU = o.legs || [45, len - 45];
  let back = '', front = '';
  if (o.shadow !== false) back += shadow(x + len / 2 + dx / 2, y + fh + lh + dy / 2, len * .58, Math.abs(dy) * .6 + 14, o.shop || .32);
  for (const u of legsU) {
    const [bx, by] = P(u, d);
    back += `<rect x="${n(bx - 10)}" y="${n(by + fh)}" width="20" height="${n(lh - 2)}" fill="url(#cylS)" opacity=".9"/><rect x="${n(bx - 14)}" y="${n(by + fh + lh - 6)}" width="28" height="6" rx="2" fill="#2a2e35"/>`;
    // side brace (depth)
    const [fx, fy] = P(u, 0);
    back += `<path d="M${n(fx)} ${n(fy + fh + lh * .72)}L${n(bx)} ${n(by + fh + lh * .72)}" stroke="#8d939c" stroke-width="8"/>`;
  }
  if (o.rails) back += rail(P, len, d - 8, o.rh || 28, 'b');
  // back frame lip
  const [bx0, by0] = P(0, d);
  back += `<rect x="${n(bx0)}" y="${n(by0 - 9)}" width="${n(len)}" height="10" fill="url(#ssV)" stroke="rgba(13,14,16,.3)" stroke-width=".8"/>`;
  back += `<path d="M${n(x)} ${n(y)}l${n(dx)} ${n(dy)}h${n(len)}l${n(-dx)} ${n(-dy)}z" fill="url(#belt)"/>`;
  let sm = '';
  for (let u = 24; u < len; u += 38) sm += `M${n(x + u)} ${n(y)}l${n(dx)} ${n(dy)}`;
  back += `<path d="${sm}" stroke="#fff" stroke-opacity=".045" stroke-width="2"/>`;
  back += `<path d="M${n(x)} ${n(y - 1)}h${n(len)}" stroke="#000" stroke-opacity=".5" stroke-width="2"/>`;
  back += `<path d="M${n(x + len)} ${n(y - 3)}l${n(dx)} ${n(dy)}v${n(fh)}l${n(-dx)} ${n(-dy)}z" fill="url(#ssS)" stroke="rgba(13,14,16,.3)" stroke-width=".8"/>`;
  // front frame
  front += `<rect x="${n(x - 4)}" y="${n(y - 4)}" width="${n(len + 8)}" height="${n(fh)}" rx="5" fill="url(#ssV)" stroke="rgba(13,14,16,.35)" stroke-width="1"/>`;
  front += `<path d="M${n(x + 10)} ${n(y + fh * .42)}h${n(len - 20)}" stroke="#5a5f69" stroke-width="2.4" opacity=".55"/><path d="M${n(x + 10)} ${n(y + fh * .42 + 2.4)}h${n(len - 20)}" stroke="#fff" stroke-width="1" opacity=".7"/>`;
  front += `<path d="M${n(x - 2)} ${n(y - 2.5)}h${n(len + 4)}" stroke="#fff" stroke-width="1.2" opacity=".9"/>`;
  for (const ex of [x + fh * .5, x + len - fh * .5]) front += `<circle cx="${n(ex)}" cy="${n(y + fh * .42)}" r="${n(fh * .26)}" fill="url(#scw)" stroke="#5a5f69"/><circle cx="${n(ex)}" cy="${n(y + fh * .42)}" r="${n(fh * .08)}" fill="#2a2e35"/>`;
  for (const u of legsU) {
    front += `<rect x="${n(x + u - 12)}" y="${n(y + fh - 4)}" width="24" height="${n(lh + 2)}" fill="url(#cylS)" stroke="rgba(13,14,16,.25)" stroke-width=".6"/>` +
      `<rect x="${n(x + u - 16)}" y="${n(y + fh + lh - 8)}" width="32" height="8" rx="2" fill="#2a2e35"/><ellipse cx="${n(x + u)}" cy="${n(y + fh + lh)}" rx="20" ry="4" fill="#16181c"/>` +
      `<rect x="${n(x + u - 15)}" y="${n(y + fh - 4)}" width="30" height="10" fill="url(#cylH)"/>`;
  }
  if (legsU.length > 1) front += `<rect x="${n(x + legsU[0])}" y="${n(y + fh + lh * .72 - 5)}" width="${n(legsU[legsU.length - 1] - legsU[0])}" height="10" fill="url(#cylH)" stroke="rgba(13,14,16,.25)" stroke-width=".6"/>`;
  if (o.motor) {
    const mx = x + len - 150, my = y + fh + 6;
    front += box(mx, my, 92, 58, d * .45, { ...DK, rx: 4 }) + vents(mx + 10, my + 12, 72, 5, 8, 3, '#000', .45) +
      `<rect x="${n(mx + 92)}" y="${n(my + 14)}" width="26" height="30" fill="url(#cylH)" stroke="rgba(0,0,0,.3)"/>` + mark(mx + 8, my + 44, 10);
  }
  let frontRail = o.rails ? rail(P, len, 6, o.rh || 28, 'f') : '';
  return { back, front, frontRail, P, floor: y + fh + lh };
}
function rail(P, len, v, rh, k) {
  let s = '';
  const [x0, y0] = P(8, v), [x1] = P(len - 8, v);
  for (let u = 30; u < len; u += 140) {
    const [sx, sy] = P(u, v);
    s += `<rect x="${n(sx - 3)}" y="${n(sy - rh)}" width="6" height="${n(rh)}" fill="url(#cylS)"/><rect x="${n(sx - 7)}" y="${n(sy - rh - 3)}" width="14" height="10" rx="2" fill="#5a5f69"/>`;
  }
  s += `<rect x="${n(x0)}" y="${n(y0 - rh - 3)}" width="${n(x1 - x0)}" height="6" rx="3" fill="url(#cylH)" stroke="rgba(13,14,16,.3)" stroke-width=".6"/>`;
  return `<g opacity="${k === 'b' ? .85 : 1}">${s}</g>`;
}
function photoEye(P, u, d, h = 46) {
  const [bx, by] = P(u, d), [fx, fy] = P(u, 4);
  let s = `<rect x="${n(bx - 3)}" y="${n(by - h)}" width="6" height="${n(h)}" fill="url(#cylS)"/>` + box(bx - 12, by - h - 18, 24, 18, 12, { ...DK }) + led(bx + 7, by - h - 13, C.red2, 1.6);
  s += `<circle cx="${n(bx - 2)}" cy="${n(by - h - 8)}" r="4" fill="#0d0e10" stroke="#5a5f69"/>`;
  return { back: s, beam: `<path d="M${n(bx - 2)} ${n(by - h - 8)}L${n(fx)} ${n(fy - h - 8)}" stroke="${C.red2}" stroke-width="1.2" opacity=".75"/><path d="M${n(bx - 2)} ${n(by - h - 8)}L${n(fx)} ${n(fy - h - 8)}" stroke="${C.red2}" stroke-width="5" opacity=".15"/>`,
    front: `<rect x="${n(fx - 2)}" y="${n(fy - h - 14)}" width="4" height="${n(h + 10)}" fill="url(#cylS)"/><rect x="${n(fx - 7)}" y="${n(fy - h - 16)}" width="14" height="14" rx="2" fill="#f3f2ee" stroke="#5a5f69"/><rect x="${n(fx - 4)}" y="${n(fy - h - 13)}" width="8" height="8" fill="${C.red}" opacity=".85"/>` };
}
function encoder(x, y, r = 17) {
  // wheel resting on the belt front edge at (x,y) with arm to a pivot on the frame
  const cy = y - r;
  let sp = '';
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; sp += `M${n(x)} ${n(cy)}l${n(Math.cos(a) * r * .7)} ${n(Math.sin(a) * r * .7)}`; }
  return `<path d="M${n(x)} ${n(cy)}L${n(x - 46)} ${n(y + 14)}" stroke="#5a5f69" stroke-width="7" stroke-linecap="round"/>` +
    `<circle cx="${n(x)}" cy="${n(cy)}" r="${r}" fill="#2a2e35" stroke="#0d0e10" stroke-width="2" stroke-dasharray="2 2"/><circle cx="${n(x)}" cy="${n(cy)}" r="${n(r * .78)}" fill="url(#cylS)"/>` +
    `<path d="${sp}" stroke="#5a5f69" stroke-width="2"/><circle cx="${n(x)}" cy="${n(cy)}" r="4" fill="#2a2e35"/>` +
    box(x - 62, y + 6, 30, 18, 10, { ...DK }) + `<circle cx="${n(x - 46)}" cy="${n(y + 14)}" r="4" fill="url(#scw)"/>`;
}
function stackLight(x, yb, h = 120, lit = 'g') {
  const seg = [['#ff3b30', 'r'], ['#f3f2ee', 'w'], ['#2bd47d', 'g']];
  let s = `<rect x="${n(x - 3)}" y="${n(yb - h)}" width="6" height="${n(h)}" fill="url(#cylS)"/>`;
  const sh = 18, top = yb - h - sh * 3;
  seg.forEach(([c, k], i) => {
    const on = k === lit, sy = top + i * sh;
    s += `<rect x="${n(x - 10)}" y="${n(sy)}" width="20" height="${sh - 1}" rx="2" fill="${c}" opacity="${on ? 1 : .32}"/><rect x="${n(x - 10)}" y="${n(sy)}" width="20" height="${sh - 1}" rx="2" fill="url(#cyl)"/>`;
    if (on) s += glow(x, sy + sh / 2, 46, 30, .8, k === 'g' ? 'gG' : 'gR');
  });
  s += `<rect x="${n(x - 11)}" y="${n(top - 5)}" width="22" height="6" rx="3" fill="#2a2e35"/>`;
  return s;
}

/* -------------------------------------------------------------- products */
function upArrows(x, y, s, c = '#9a9ea6') {
  let p = '';
  for (const ox of [0, s * 1.1]) p += `M${n(x + ox)} ${n(y + s * .5)}L${n(x + ox + s * .4)} ${n(y)}L${n(x + ox + s * .8)} ${n(y + s * .5)}M${n(x + ox + s * .4)} ${n(y)}V${n(y + s * 1.2)}`;
  p += `M${n(x - s * .1)} ${n(y + s * 1.45)}h${n(s * 2.1)}`;
  return `<path d="${p}" fill="none" stroke="${c}" stroke-width="${n(Math.max(1.2, s * .12))}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
// carton: x,yb = front bottom-left
function carton(x, yb, w, h, d, o = {}) {
  const y = yb - h, [dx, dy] = pd(d);
  let s = '';
  if (o.shadow !== false) s += shadow(x + w / 2 + dx / 2, yb + dy / 2 + 4, w * .62 + dx * .3, Math.abs(dy) * .45 + 6, .22);
  s += box(x, y, w, h, d, { F: 'url(#cartF)', T: 'url(#cartT)', S: 'url(#cartS)', st: 'rgba(13,14,16,.22)', hlo: .9 });
  const md = d / 2;
  s += `<path d="M${n(x + (md - 7) * K.x)} ${n(y + (md - 7) * K.y)}h${n(w)}l${n(14 * K.x)} ${n(14 * K.y)}h${n(-w)}z" fill="#e3dccd" opacity=".9"/>`;
  s += `<path d="M${n(x + md * K.x)} ${n(y + md * K.y)}h${n(w)}" stroke="#bdb6a6" stroke-width="1"/>`;
  s += `<path d="M${n(x)} ${n(y + 7)}h${n(w)}" stroke="#d7d2c7" stroke-width="1"/>`; // flap fold on front
  // tape down the side face
  s += `<path d="M${n(x + w + (md - 7) * K.x)} ${n(y + (md - 7) * K.y)}l${n(14 * K.x)} ${n(14 * K.y)}v${n(h * .22)}l${n(-14 * K.x)} ${n(-14 * K.y)}z" fill="#d6cfbf" opacity=".85"/>`;
  if (o.arrows !== false) s += upArrows(x + w * .08, y + h * .2, Math.min(w, h) * .08);
  if (o.stripe) s += `<rect x="${n(x)}" y="${n(yb - h * .14)}" width="${n(w)}" height="${n(h * .035)}" fill="${C.red}" opacity=".85"/>`;
  if (o.code) s += dots(o.code, { x: x + w * (o.cx ?? .4), y: y + h * (o.cy ?? .25), p: o.p || 2, c: C.ink });
  if (o.topCode) s += dots(o.topCode, { x: o.tx ?? w * .1, y: o.ty ?? 0, p: o.tp || 1.8, m: topM(x, y, d * .88), c: C.ink, ...(o.topClip ? {} : {}) });
  if (o.sideCode) s += dots(o.sideCode, { x: d * (o.sx ?? .12), y: h * (o.sy ?? .32), p: o.sp || 2.2, m: sideM(x + w, y), c: C.ink });
  return s;
}
function bottle(xc, yb, h, o = {}) {
  const a = h * .19, nk = a * .42, r = a * .4;
  const id = 'btl' + Math.round(h);
  addDef(`<path id="${id}" d="M${n(-a + r)} 0Q${n(-a)} 0 ${n(-a)} ${n(-r)}V${n(-h * .56)}C${n(-a)} ${n(-h * .7)} ${n(-nk)} ${n(-h * .71)} ${n(-nk)} ${n(-h * .8)}V${n(-h * .875)}H${n(nk)}V${n(-h * .8)}C${n(nk)} ${n(-h * .71)} ${n(a)} ${n(-h * .7)} ${n(a)} ${n(-h * .56)}V${n(-r)}Q${n(a)} 0 ${n(a - r)} 0Z"/>`);
  const body = o.body || '#f4f3ef', cap = o.cap || C.red;
  let s = `<g transform="translate(${n(xc)} ${n(yb)})">`;
  if (o.shadow !== false) s += shadow(a * .3, 0, a * 1.25, a * .3, .3);
  s += `<use href="#${id}" fill="${body}"/>`;
  if (o.label !== false) {
    s += `<rect x="${n(-a)}" y="${n(-h * .5)}" width="${n(2 * a)}" height="${n(h * .3)}" fill="${o.labelC || '#fbfaf7'}"/>` +
      `<rect x="${n(-a)}" y="${n(-h * .5)}" width="${n(2 * a)}" height="${n(h * .045)}" fill="${o.band || C.red}"/>` +
      `<rect x="${n(-a)}" y="${n(-h * .215)}" width="${n(2 * a)}" height="${n(h * .015)}" fill="${o.band || C.red}" opacity=".6"/>`;
    if (o.code) { const p = (2 * a * .78) / dotW(o.code); s += dots(o.code, { x: -dotW(o.code, p) / 2, y: -h * .43, p, c: C.ink }); }
  }
  s += `<use href="#${id}" fill="url(#cyl)"/>`;
  s += `<rect x="${n(-nk * 1.22)}" y="${n(-h)}" width="${n(nk * 2.44)}" height="${n(h * .13)}" rx="${n(h * .015)}" fill="${cap}"/>`;
  let rb = ''; for (let i = 1; i < 9; i++) rb += `M${n(-nk * 1.22 + i * nk * 2.44 / 9)} ${n(-h * .985)}v${n(h * .1)}`;
  s += `<path d="${rb}" stroke="#000" stroke-opacity=".18" stroke-width="1"/><rect x="${n(-nk * 1.22)}" y="${n(-h)}" width="${n(nk * 2.44)}" height="${n(h * .13)}" rx="${n(h * .015)}" fill="url(#cyl)"/>`;
  s += `<rect x="${n(-nk * 1.1)}" y="${n(-h * .87)}" width="${n(nk * 2.2)}" height="${n(h * .02)}" fill="${cap}" opacity=".85"/>`;
  return s + '</g>';
}
function pouch(xc, yb, w, h, o = {}) {
  const hw = w / 2, id = 'pch' + Math.round(w) + 'x' + Math.round(h);
  addDef(`<path id="${id}" d="M${n(-hw * .8)} ${-h}H${n(hw * .8)}V${n(-h * .9)}C${n(hw * 1.1)} ${n(-h * .7)} ${n(hw * 1.14)} ${n(-h * .2)} ${n(hw * .98)} ${n(-h * .015)}Q${n(hw * .96)} 0 ${n(hw * .86)} 0H${n(-hw * .86)}Q${n(-hw * .96)} 0 ${n(-hw * .98)} ${n(-h * .015)}C${n(-hw * 1.14)} ${n(-h * .2)} ${n(-hw * 1.1)} ${n(-h * .7)} ${n(-hw * .8)} ${n(-h * .9)}Z"/>`);
  addDef(`<clipPath id="${id}c"><use href="#${id}"/></clipPath>`);
  const col = o.c || '#fbfaf7', band = o.band || C.red;
  let s = `<g transform="translate(${n(xc)} ${n(yb)})">`;
  if (o.shadow !== false) s += shadow(w * .08, 0, w * .62, w * .1, .3);
  s += `<use href="#${id}" fill="${col}"/><g clip-path="url(#${id}c)">`;
  s += `<path d="M${-hw - 6} ${n(-h * .42)}C${n(-hw * .3)} ${n(-h * .52)} ${n(hw * .3)} ${n(-h * .34)} ${hw + 6} ${n(-h * .46)}V6H${-hw - 6}Z" fill="${band}"/>`;
  s += `<path d="M${-hw - 6} ${n(-h * .36)}C${n(-hw * .3)} ${n(-h * .46)} ${n(hw * .3)} ${n(-h * .28)} ${hw + 6} ${n(-h * .4)}" stroke="#fff" stroke-opacity=".55" stroke-width="2" fill="none"/>`;
  s += `<path d="M${-hw} ${n(-h * .03)}Q0 ${n(-h * .13)} ${hw} ${n(-h * .03)}" stroke="#000" stroke-opacity=".25" stroke-width="1.5" fill="none"/>`;
  s += `<rect x="${-hw}" y="${-h}" width="${w}" height="${n(h * .1)}" fill="#000" opacity=".08"/>`;
  let cr = ''; for (let i = 1; i < w / 4.5; i++) cr += `M${n(-hw + i * 4.5)} ${n(-h + 2)}v${n(h * .08)}`;
  s += `<path d="${cr}" stroke="#000" stroke-opacity=".1" stroke-width="1"/>`;
  s += `<rect x="${n(-w * .09)}" y="${n(-h * .965)}" width="${n(w * .18)}" height="${n(h * .03)}" rx="${n(h * .015)}" fill="#0d0e10" opacity=".55"/>`;
  s += `<path d="M${n(-hw)} ${n(-h * .8)}H${n(hw)}" stroke="#000" stroke-opacity=".2" stroke-width="2" stroke-dasharray="3 2"/>`;
  s += mark(-w * .07, -h * .3, w * .14, '#fff', band);
  s += `</g>`;
  if (o.code) { const p = (w * .64) / dotW(o.code); s += dots(o.code, { x: -dotW(o.code, p) / 2, y: -h * .7, p, c: o.codeC || C.ink }); }
  s += `<use href="#${id}" fill="url(#cyl)" opacity=".75"/>`;
  return s + '</g>';
}

/* ------------------------------------------------------------- handhelds */
// H1 pistol-grip handheld. local frame ~ 0..360 x 0..350, nose faces left
const H1_PATH = 'M64 36Q64 26 76 26H292Q342 26 342 72V112Q342 150 304 152H292Q282 156 284 174L300 314Q304 342 276 344H238Q214 344 210 320L194 176Q192 156 172 154H76Q64 154 64 142Z';
function handheld(tx, ty, sc, o = {}) {
  const D = o.D || 110;
  addDef(`<path id="h1p" d="${H1_PATH}"/>`);
  addDef(lg('h1F', [[0, '#3c414a'], [.5, '#2a2e35'], [1, '#1b1d22']]));
  addDef(lg('h1T', [[0, '#3f444d'], [1, '#5b616b']]));
  const [dx, dy] = pd(D);
  let s = `<g transform="translate(${n(tx)} ${n(ty)}) scale(${n3(sc)})">`;
  if (o.shadow !== false) s += shadow(210, 360, 150, 26, .25);
  // roller cylinders (along depth), then nose block
  const L = Math.hypot(dx, dy), px = -dy / L * 13, py = dx / L * 13;
  for (const ry of [48, 140]) s += `<path d="M${n(26 + px)} ${n(ry + py)}l${n(dx)} ${n(dy)}l${n(-2 * px)} ${n(-2 * py)}l${n(-dx)} ${n(-dy)}z" fill="#16181c"/><circle cx="${n(26 + dx)}" cy="${n(ry + dy)}" r="13" fill="#16181c"/>`;
  s += box(22, 42, 44, 104, D, { ...DK });
  s += extrude('h1p', D, '#15171b', '#24272d');
  // flat top face over the stack
  s += `<path d="M76 26l${n(dx)} ${n(dy)}H${n(292 + dx)}l${n(-dx)} ${n(-dy)}z" fill="url(#h1T)"/>`;
  // screen on top face
  const u0 = 104, u1 = 284, v0 = 14, v1 = D - 12;
  const bez = `M${n(u0 + v1 * K.x)} ${n(26 + v1 * K.y)}H${n(u1 + v1 * K.x)}L${n(u1 + v0 * K.x)} ${n(26 + v0 * K.y)}H${n(u0 + v0 * K.x)}Z`;
  s += `<path d="${bez}" fill="#0d0e10" stroke="#5a5f69" stroke-width="1"/>`;
  const su0 = u0 + 6, su1 = u1 - 6, sv0 = v0 + 5, sv1 = v1 - 5, sa = (su1 - su0) / 320, sd = (sv1 - sv0) / 200;
  s += screenUI(0, 0, 0, { m: `matrix(${n3(sa)} 0 ${n3(-sd * K.x)} ${n3(-sd * K.y)} ${n(su0 + sv1 * K.x)} ${n(26 + sv1 * K.y)})`, lines: o.lines });
  // front profile face
  s += `<use href="#h1p" fill="url(#h1F)" stroke="rgba(0,0,0,.6)" stroke-width="1"/>`;
  s += `<path d="M78 27.5H290" stroke="#fff" stroke-opacity=".35" stroke-width="1.4"/>`;
  // grip rubber panel + texture
  s += `<path d="M222 190L236 318Q238 330 250 330H270Q284 330 282 316L268 190Q266 176 252 176H236Q220 176 222 190Z" fill="#16181c"/>`;
  let gt = ''; for (let i = 0; i < 9; i++) gt += `M${n(232 + i * 1.4)} ${n(196 + i * 14)}h${n(36)}`;
  s += `<path d="${gt}" stroke="#2f333b" stroke-width="3" stroke-linecap="round"/>`;
  // trigger
  s += `<path d="M196 176Q186 184 188 204Q190 214 198 212L204 210L200 180Z" fill="${C.red}" stroke="rgba(0,0,0,.4)"/>`;
  // side details
  s += `<path d="M92 50H186Q194 50 194 58V118Q194 126 186 126H92Q84 126 84 118V58Q84 50 92 50Z" fill="none" stroke="#000" stroke-opacity=".45" stroke-width="1.5"/>`;
  s += mark(98, 62, 22) + `<text x="128" y="79" ${FM} font-size="15" font-weight="700" fill="#e3e5e9" letter-spacing="1">INKVALE</text>` +
    `<text x="98" y="110" ${FM} font-size="12" font-weight="700" fill="${C.red2}">${o.model || 'H1'}</text><text x="124" y="110" ${FM} font-size="10" fill="#9a9ea6">HANDHELD</text>`;
  s += vents(232, 70, 84, 5, 9, 3, '#000', .5);
  s += led(322, 132, C.ok, 3);
  s += screw(76, 40, 2.4) + screw(76, 142, 2.4) + screw(326, 44, 2.4);
  // rollers on the nose
  for (const ry of [48, 140]) {
    s += `<circle cx="26" cy="${ry}" r="13" fill="#2a2e35" stroke="#0d0e10" stroke-width="2"/><circle cx="26" cy="${ry}" r="5" fill="url(#scw)"/>`;
  }
  s += `<rect x="16" y="66" width="8" height="56" rx="2" fill="#0d0e10"/>`;
  if (o.glow !== false) s += `<ellipse cx="16" cy="94" rx="18" ry="34" fill="url(#gR)" opacity=".9"/><rect x="15" y="70" width="3" height="48" fill="${C.red2}"/>`;
  return s + '</g>';
}
// H0 mini coder; local frame 0..240 x 0..330
const H0_PATH = 'M40 0H180Q220 0 220 40V280Q220 320 180 320H40Q0 320 0 280V40Q0 0 40 0Z';
function miniCoder(tx, ty, sc, o = {}) {
  const D = 96;
  addDef(`<path id="h0p" d="${H0_PATH}"/>`);
  addDef(lg('h0F', [[0, '#f7f7f5'], [.55, '#e4e3df'], [1, '#c9c8c3']], 'x1="0" y1="0" x2=".6" y2="1"'));
  let s = `<g transform="translate(${n(tx)} ${n(ty)}) scale(${n3(sc)})">`;
  if (o.shadow !== false) s += shadow(150, 326, 150, 22, .3);
  s += extrude('h0p', D, '#a9adb4', '#d5d6d6');
  s += `<use href="#h0p" fill="url(#h0F)" stroke="rgba(13,14,16,.3)"/>`;
  // dark face plate
  s += `<rect x="22" y="22" width="176" height="150" rx="22" fill="#1f2228"/>` + monoUI(36, 38, 148, o.lines);
  s += `<text x="110" y="160" text-anchor="middle" ${FM} font-size="10" fill="#9a9ea6" letter-spacing="2">INKVALE H0</text>`;
  // single button
  s += `<circle cx="110" cy="224" r="36" fill="#c9c8c3"/><circle cx="110" cy="222" r="30" fill="url(#redF)"/><circle cx="110" cy="222" r="30" fill="none" stroke="#000" stroke-opacity=".25"/>` +
    `<path d="M96 214Q110 202 124 214" stroke="#fff" stroke-opacity=".45" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  let gt = ''; for (let i = 0; i < 4; i++) gt += `M70 ${276 + i * 9}h80`;
  s += `<path d="${gt}" stroke="#9a9ea6" stroke-width="3" stroke-linecap="round" opacity=".6"/>`;
  s += mark(18, 290, 18);
  s += led(196, 296, C.ok, 3);
  // rollers + print slot at the bottom
  s += `<rect x="40" y="318" width="140" height="10" rx="3" fill="#2a2e35"/><circle cx="52" cy="328" r="9" fill="#16181c"/><circle cx="168" cy="328" r="9" fill="#16181c"/><circle cx="52" cy="328" r="3" fill="#9a9ea6"/><circle cx="168" cy="328" r="3" fill="#9a9ea6"/>`;
  if (o.glow) s += `<ellipse cx="110" cy="330" rx="50" ry="12" fill="url(#gR)"/>`;
  return s + '</g>';
}

/* ------------------------------------------------------------- R2 parts */
function roll(cx, cy, R, depth, o = {}) {
  // cylinder along depth: back face at +depth
  const [dx, dy] = pd(depth);
  let s = '';
  const steps = Math.ceil(Math.hypot(dx, dy) / 2);
  for (let i = steps; i >= 0; i--) { const t = i / steps; s += `<circle cx="${n(cx + dx * t)}" cy="${n(cy + dy * t)}" r="${R}" fill="${mix('#bdb9ae', '#e5e2da', 1 - t)}"/>`; }
  s += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${R}" fill="#fbfaf7" stroke="rgba(13,14,16,.25)"/>`;
  let rings = ''; for (let r = o.core + 8; r < R - 2; r += 7) rings += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${r}"/>`;
  s += `<g fill="none" stroke="#d9d5cc" stroke-width="1">${rings}</g>`;
  s += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${o.core}" fill="#cfc6b3" stroke="#a9a08c" stroke-width="2"/><circle cx="${n(cx)}" cy="${n(cy)}" r="${o.core * .72}" fill="#2a2e35"/>`;
  for (let i = 0; i < 3; i++) { const a = i * 2.094 - 1.57; s += `<circle cx="${n(cx + Math.cos(a) * o.core * .48)}" cy="${n(cy + Math.sin(a) * o.core * .48)}" r="${n(o.core * .12)}" fill="url(#scw)"/>`; }
  s += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(o.core * .2)}" fill="${C.red}"/>`;
  return s;
}

/* ============================================================ compositions */
// post at the back + horizontal depth arm + drop rod into a head's top centre
function mount(tx, ty, back, ya, base, o = {}) {
  const px = tx + back * K.x, ax = tx, ay = ya - back * K.y, ext = o.ext || 14;
  const behind = `<rect x="${n(px - 8)}" y="${n(ya - ext)}" width="16" height="${n(base - ya + ext)}" fill="url(#cylS)" stroke="rgba(0,0,0,.25)" stroke-width=".6"/>` +
    (o.foot !== false ? box(px - 15, base - 10, 30, 10, 16, { ...DK }) : '');
  const front = `<path d="M${n(px)} ${n(ya)}L${n(ax)} ${n(ay)}" stroke="#8f959e" stroke-width="13" stroke-linecap="round"/><path d="M${n(px)} ${n(ya - 3.5)}L${n(ax)} ${n(ay - 3.5)}" stroke="#eef0f2" stroke-width="3" stroke-linecap="round"/>` +
    `<rect x="${n(ax - 5)}" y="${n(ay)}" width="10" height="${n(ty - ay + 2)}" fill="url(#cylS)" stroke="rgba(0,0,0,.25)" stroke-width=".6"/>` +
    box(ax - 11, ay - 9, 22, 18, 12, {}) + box(px - 15, ya - 13, 30, 26, 14, {}) + screw(px, ya, 3);
  return { behind, front };
}
const headTop = (x, y, w, d) => [x + w / 2 + d / 2 * K.x, y + d / 2 * K.y];

// All product comps draw into an 800x800 frame.
function compB200() {
  setK(.55, -.4);
  let s = '';
  s += stand(196, 300, 704, { collar: 316 });
  const c = controller(52, 120, 240, 78, { model: 'B200' });
  s += c.s;
  s += cable(`M110 ${n(120 + c.h + 9)}C110 ${n(120 + c.h + 60)} 186 ${n(120 + c.h + 30)} 190 ${n(120 + c.h + 110)}`, 6);
  const cv = conveyor(232, 580, 450, 150, { fh: 40, lh: 104, legs: [44, 406], rails: true, rh: 24, motor: true });
  s += cv.back;
  const HX = 458, HY = 384, HW = 128, HD = 52, [tx, ty] = headTop(HX, HY, HW, HD);
  const mt = mount(tx, ty, 74, 312, 522);
  s += mt.behind;
  const [ax, ay] = cv.P(196, 24), [bx2, by2] = cv.P(352, 24);
  s += carton(bx2, by2, 92, 84, 100, { topCode: ['B:IV2611A', 'EXP 12/28'], tp: 1.4, tx: 8, ty: 12 });
  const hd = head(HX, HY, HW, 50, HD);
  addDef(`<clipPath id="pc1"><rect x="${n(hd.nx - 4)}" y="0" width="400" height="800"/></clipPath>`);
  s += carton(ax, ay, 122, 100, 100, {});
  s += `<g clip-path="url(#pc1)">${dots(['B:IV2611A', 'EXP 12/28'], { x: 12, y: 14, p: 1.75, m: topM(ax, ay - 100, 88) })}</g>`;
  s += hd.s + jet(hd.nx, hd.ny, 14, { rx: 30, ry: 10 });
  s += mt.front;
  s += cable(`M${n(292 + 78 * K.x)} 214C420 200 ${n(hd.gx + 40)} ${n(hd.gy - 120)} ${n(hd.gx)} ${n(hd.gy)}`, 6);
  s += cv.front + cv.frontRail;
  return s;
}

function compH1() {
  setK(.6, -.38);
  let s = '';
  s += carton(44, 572, 226, 246, 200, { sideCode: ['B:IV2611A', 'MFG 12/26', 'EXP 12/28'], sx: .1, sy: .3, sp: 2.3, stripe: true });
  s += handheld(424, 330, .8, { lines: ['B:IV2611A', 'MFG 12/26', 'EXP 12/28'], shadow: false, D: 150 });
  s += shadow(596, 690, 150, 16, .14);
  s += drop(430, 410, 2, C.red2, false) + drop(424, 426, 1.5, C.red2, false) + drop(433, 440, 1.3, C.red2, false);
  return s;
}

function compT4() {
  setK(.55, -.4);
  let s = '';
  s += shadow(205, 420, 170, 24, .28);
  const c = controller(58, 196, 262, 72, { model: 'T4', glands: [] });
  s += `<rect x="78" y="${n(196 + c.h)}" width="26" height="8" rx="2" fill="#16181c"/><rect x="276" y="${n(196 + c.h)}" width="26" height="8" rx="2" fill="#16181c"/>`;
  s += c.s;
  // stand base
  s += shadow(590, 600, 150, 26, .3);
  s += box(440, 584, 250, 16, 130, { ...DK, rx: 2 });
  const px = 440 + 46 + 65 * K.x, pb = 584 + 65 * K.y;
  s += `<rect x="${n(px - 10)}" y="196" width="20" height="${n(pb - 196)}" fill="url(#cylS)" stroke="rgba(0,0,0,.25)" stroke-width=".6"/><rect x="${n(px - 12)}" y="190" width="24" height="8" rx="3" fill="#2a2e35"/>`;
  // cable from controller side into the back of the head
  s += cable(`M${n(320 + 36 * K.x)} ${n(196 + 36 * K.y + 150)}C420 380 520 250 610 286`, 6);
  // pouch sample on the base under the head
  const [qx, qy] = [440 + 150 + 60 * K.x, 584 + 60 * K.y];
  s += pouch(qx, qy, 104, 150, { code: ['B:IV2611A', 'EXP 12/28'] });
  // arm + head
  s += `<rect x="${n(px)}" y="276" width="90" height="15" rx="3" fill="url(#cylH)" stroke="rgba(0,0,0,.25)" stroke-width=".6"/>`;
  s += box(px - 17, 266, 34, 34, 22, {}) + screw(px, 283, 3.2);
  const t = tijHead(588, 236, 80, 150, 62, { label: 'T4' });
  s += t.s + jet(t.nx, t.ny + 2, 10, { rx: 28, ry: 9 });
  s += box(570, 270, 22, 26, 14, {}) + screw(581, 283, 2.6);
  // spare cartridge in front
  s += shadow(352, 700, 62, 12, .3);
  s += cartridge(312, 700, 72, 116, 44);
  return s;
}

function compH0() {
  setK(.5, -.38);
  let s = '';
  s += carton(86, 690, 300, 190, 160, { code: ['LOT 0417', 'EXP 12/28'], p: 3.2, cx: .3, cy: .36, stripe: true });
  s += miniCoder(394, 214, 1.1, { lines: ['B:IV2611A', 'EXP 12/28'] });
  return s;
}

function compC3() {
  setK(.55, -.4);
  let s = '';
  const cv = conveyor(52, 548, 600, 150, { fh: 38, lh: 150, legs: [46, 300, 556], rails: true, rh: 52, motor: true });
  const [qx, qy] = cv.P(40, 150);
  s += `<rect x="${n(qx - 8)}" y="250" width="16" height="${n(qy - 250)}" fill="url(#cylS)" stroke="rgba(0,0,0,.25)" stroke-width=".6"/>`;
  s += cv.back;
  const pe = photoEye(cv.P, 196, 150, 60);
  s += pe.back;
  const HX = cv.P(258, 52)[0] - 2, HY = 300, HW = 120, HD = 50, [tx, ty] = headTop(HX, HY, HW, HD);
  const mt = mount(tx, ty, 73, 246, 490, { ext: 18 });
  s += mt.behind + stackLight(tx + 73 * K.x, 230, 0, 'g');
  const cc = controller(40, 98, 196, 66, { model: 'C3', glands: [.5] });
  s += cc.s;
  s += pe.beam;
  const us = [80, 186, 292, 398, 504];
  us.forEach((u, i) => {
    const [bx, by] = cv.P(u, 75);
    s += bottle(bx, by, 150, { code: i > 2 ? ['LOT 0417', 'EXP 12/28'] : null, cap: i % 2 ? '#2a2e35' : C.red, body: i % 2 ? '#e7ecef' : '#f4f3ef' });
  });
  const hd = head(HX, HY, HW, 46, HD, {});
  s += hd.s + jet(hd.nx, hd.ny, 12, { rx: 26, ry: 9 }) + mt.front;
  s += cable(`M${n(236 + 66 * K.x)} 200C330 176 ${n(hd.gx + 20)} ${n(hd.gy - 110)} ${n(hd.gx)} ${n(hd.gy)}`, 5);
  s += cv.frontRail + cv.front + pe.front;
  s += encoder(cv.P(120, 0)[0], 548 - 4);
  return s;
}

function compR2() {
  setK(.55, -.4);
  let s = '';
  s += shadow(420, 662, 330, 34, .32);
  const pv = 96, [pdx, pdy] = pd(pv);
  s += box(96 + pdx, 236 + pdy, 540, 300, 16, { rx: 6 });
  s += mark(96 + pdx + 20, 236 + pdy + 18, 22) + `<text x="${n(96 + pdx + 52)}" y="${n(236 + pdy + 35)}" ${FM} font-size="15" font-weight="700" fill="#2a2e35" letter-spacing="1.5">INKVALE</text><text x="${n(96 + pdx + 140)}" y="${n(236 + pdy + 35)}" ${FM} font-size="13" font-weight="700" fill="${C.red}">R2</text>`;
  s += vents(96 + pdx + 420, 236 + pdy + 22, 100, 3, 8, 3);
  s += box(80, 560, 580, 92, 130, { rx: 3 });
  s += `<rect x="446" y="578" width="194" height="58" rx="5" fill="#1f2228"/>` + monoUI(456, 586, 76, ['120M/MIN']) +
    `<circle cx="554" cy="607" r="11" fill="${C.ok}"/><circle cx="554" cy="607" r="11" fill="url(#cyl)"/><circle cx="584" cy="607" r="11" fill="${C.red}"/><circle cx="584" cy="607" r="11" fill="url(#cyl)"/>` +
    `<circle cx="615" cy="607" r="12" fill="url(#scw)" stroke="#0d0e10"/><path d="M615 607l6 -7" stroke="#0d0e10" stroke-width="2.4" stroke-linecap="round"/>`;
  s += vents(100, 584, 120, 5, 9, 3) + screw(90, 570, 2.5) + screw(650, 570, 2.5) + screw(90, 642, 2.5) + screw(650, 642, 2.5);
  for (const fx of [100, 620]) s += `<rect x="${fx}" y="652" width="26" height="9" rx="2" fill="#16181c"/>`;
  // rolls (front plane), spindles along depth
  const L = [228, 396], RR = [596, 404], LR = 100, RRr = 74;
  s += roll(L[0], L[1], LR, 70, { core: 30 });
  s += roll(RR[0], RR[1], RRr, 70, { core: 30 });
  // web
  const g1 = [382, 470], g2 = [508, 470], wd = 56, [wx, wy] = pd(wd);
  const pts = [[L[0] + 10, L[1] + LR], [g1[0], g1[1] + 9], [g2[0], g2[1] + 9], [RR[0] - 6, RR[1] + RRr]];
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b] = [pts[i], pts[i + 1]];
    s += `<path d="M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}l${n(wx)} ${n(wy)}L${n(a[0] + wx)} ${n(a[1] + wy)}Z" fill="${i === 1 ? '#f3f2ee' : '#e6e3db'}" stroke="rgba(13,14,16,.25)" stroke-width=".8"/>`;
  }
  const head0 = 420, t = tijHead(head0, 352, 50, 104, 44, { label: 'R2' });
  for (let i = 0; i < 4; i++) {
    const u = g1[0] + 6 + i * 30, lw = 24;
    s += `<path d="M${n(u + 6 * K.x)} ${n(g1[1] + 9 + 6 * K.y)}h${lw}l${n((wd - 12) * K.x)} ${n((wd - 12) * K.y)}h${-lw}z" fill="#fff" stroke="${C.red}" stroke-width="1.2"/>`;
    if (u > t.nx - 4) s += dots(['0417', '12/28'], { x: 3, y: 9, p: .68, m: topM(u, g1[1] + 9, wd - 8) });
  }
  for (const g of [g1, g2]) s += `<circle cx="${g[0]}" cy="${g[1]}" r="10" fill="url(#scw)" stroke="#5a5f69"/><circle cx="${g[0]}" cy="${g[1]}" r="3" fill="#2a2e35"/>`;
  // bracket plate behind the head
  s += `<rect x="${head0 + 6}" y="318" width="${n(50 + 44 * K.x - 6)}" height="40" rx="3" fill="#2a2e35"/>` + screw(head0 + 16, 330, 2.6) + screw(head0 + 64, 330, 2.6);
  s += t.s + jet(t.nx, t.ny + 3, 8, { rx: 22, ry: 7, k: 2 });
  return s;
}

/* ------------------------------------------------------------ backgrounds */
function darkBg(w, h, o = {}) {
  const g = o.g || 46;
  addDef(lg('dbg', [[0, '#1c1f25'], [.55, '#14161a'], [1, '#0b0c0e']]));
  addDef(`<pattern id="grid" width="${g}" height="${g}" patternUnits="userSpaceOnUse"><path d="M${g} 0H0V${g}" fill="none" stroke="#fff" stroke-opacity=".04"/></pattern>`);
  addDef(lg('floorD', [[0, '#fff', .035], [.3, '#000', 0], [1, '#000', .5]]));
  let s = `<rect width="${w}" height="${h}" fill="url(#dbg)"/><rect width="${w}" height="${h}" fill="url(#grid)"/>`;
  if (o.floor) s += `<rect y="${o.floor}" width="${w}" height="${h - o.floor}" fill="url(#floorD)"/><path d="M0 ${o.floor}H${w}" stroke="#fff" stroke-opacity=".06"/>`;
  return s;
}
const vignette = (w, h, op = 1) => `<rect width="${w}" height="${h}" fill="url(#vig)" opacity="${op}"/>`;
function paperBg(w, h, o = {}) {
  addDef(rg('pbg', [[0, '#fbfaf7'], [1, '#e8e6e0']], 'cx=".5" cy=".4" r=".75"'));
  addDef(`<pattern id="pgrid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#0d0e10" stroke-opacity=".045"/></pattern>`);
  return `<rect width="${w}" height="${h}" fill="${o.white ? '#ffffff' : 'url(#pbg)'}"/>` + (o.grid !== false ? `<rect width="${w}" height="${h}" fill="url(#pgrid)"/>` : '');
}
const place = (s, x, y, sc) => `<g transform="translate(${n(x)} ${n(y)}) scale(${n3(sc)})">${s}</g>`;
const bokeh = list => list.map(([x, y, r, c, op]) => { const id = 'bk' + c.slice(1); addDef(rg(id, [[0, c, 1], [.45, c, .45], [1, c, 0]])); return `<circle cx="${x}" cy="${y}" r="${r * 1.5}" fill="url(#${id})" opacity="${n(Math.min(1, op * 2.4))}"/>`; }).join('');
function lightCone(x, y, w0, w1, h, op = .07) {
  addDef(lg('cone', [[0, '#fff', 1], [1, '#fff', 0]]));
  return `<path d="M${x - w0 / 2} ${y}H${x + w0 / 2}L${x + w1 / 2} ${y + h}H${x - w1 / 2}Z" fill="url(#cone)" opacity="${op}"/>`;
}
const spot = (x, y, rx, ry, op = .12) => { addDef(rg('spotW', [[0, '#fff', 1], [1, '#fff', 0]])); return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#spotW)" opacity="${op}"/>`; };

/* ------------------------------------------------------- production line */
// o: x,y,len,d, fh, lh, legs, rails, rh, motor, items:[{t,u,w,h,d,coded,under}], head:{type,w,h,d,gap,label}, mount:'post'|'top'
function line(o) {
  const cv = conveyor(o.x, o.y, o.len, o.d, { fh: o.fh, lh: o.lh, legs: o.legs, rails: o.rails, rh: o.rh, motor: o.motor, shadow: o.shadow, shop: o.shop });
  const D = o.d, vm = D / 2, H = { type: 'ink', w: 140, h: 52, d: 56, gap: 12, ...o.head };
  const it = o.items.find(i => i.under);
  const vf = vm - H.d / 2;
  // nozzle target
  let tgt;
  if (it.t === 'carton') {
    const cd = it.d, v0 = (D - cd) / 2, vn = H.type === 'tij' ? vf + H.d / 2 : vf + .4 * H.d, [bx, by] = cv.P(it.u, v0);
    tgt = [bx + it.w / 2 + (vn - v0) * K.x, by - it.h + (vn - v0) * K.y];
  } else { const [bx, by] = cv.P(it.u, vm); tgt = [bx, by - it.h]; }
  let hx, hy;
  if (H.type === 'tij') { hx = tgt[0] - H.w / 2 - H.d / 2 * K.x; hy = tgt[1] - H.gap - H.h - H.d / 2 * K.y; }
  else { hx = tgt[0] - .28 * H.w - .4 * H.d * K.x; hy = tgt[1] - H.gap - 1.34 * H.h - .4 * H.d * K.y; }
  let mt = null, post = null;
  if (o.mount !== false) {
    const [tx, ty] = H.type === 'tij' ? [hx + H.w / 2 + .85 * H.d * K.x, hy + .85 * H.d * K.y] : headTop(hx, hy, H.w, H.d);
    const vt = H.type === 'tij' ? vf + .85 * H.d : vm, back = (D - 6) - vt;
    if (o.mount === 'top') {
      mt = { behind: '', front: `<rect x="${n(tx - 7)}" y="-10" width="14" height="${n(ty + 12)}" fill="url(#cylS)" stroke="rgba(0,0,0,.3)" stroke-width=".6"/>` + box(tx - 13, ty - 26, 26, 22, 14, {}) };
    } else {
      const ya = o.ya || hy - 60;
      mt = mount(tx, ty, back, ya, cv.P(0, D - 6)[1] + 4, { ext: o.ext || 14 });
      post = [tx + back * K.x, ya - (o.ext || 14)];
    }
  }
  let s = cv.back + (o.afterBack || '');
  if (mt) s += mt.behind;
  if (o.behindItems) s += o.behindItems(cv, post);
  // head
  const hd = H.type === 'tij' ? tijHead(hx, hy, H.w, H.h, H.d, { label: H.label || 'T4' }) : head(hx, hy, H.w, H.h, H.d, { label: H.label });
  const clipId = 'pcl' + Math.round(hd.nx);
  addDef(`<clipPath id="${clipId}"><rect x="${n(hd.nx - 3)}" y="0" width="3000" height="3000"/></clipPath>`);
  for (const i of o.items) {
    const code = i.code || (i.t === 'carton' ? ['B:IV2611A', 'EXP 12/28'] : ['LOT 0417', 'EXP 12/28']);
    if (i.t === 'carton') {
      const v0 = (D - i.d) / 2, [bx, by] = cv.P(i.u, v0), tp = (i.w * .78) / dotW(code);
      s += carton(bx, by, i.w, i.h, i.d, { topCode: i.coded ? code : null, tp, tx: i.w * .11, ty: i.d * .12, stripe: i.stripe });
      if (i.under) s += `<g clip-path="url(#${clipId})">${dots(code, { x: i.w * .11, y: i.d * .12, p: tp, m: topM(bx, by - i.h, i.d * .88) })}</g>`;
    } else if (i.t === 'bottle') {
      const [bx, by] = cv.P(i.u, vm);
      s += bottle(bx, by, i.h, { code: i.coded ? code : null, cap: i.cap, body: i.body, band: i.band });
    } else if (i.t === 'pouch') {
      const [bx, by] = cv.P(i.u, vm);
      s += pouch(bx, by, i.w, i.h, { code: i.coded ? code : null, band: i.band, c: i.c });
    }
  }
  if (H.type === 'tij' && mt) s += mt.front;
  s += hd.s + jet(hd.nx, hd.ny + (H.type === 'tij' ? 2 : 0), H.h * .26, { rx: H.w * .24, ry: H.w * .08 });
  if (H.type !== 'tij' && mt) s += mt.front;
  if (o.cable) s += cable(o.cable(hd), o.cableW || 6);
  s += (o.beforeFront || '') + cv.frontRail + cv.front + (o.afterFront || '');
  return { s, hd, cv, post, hx, hy };
}

/* ---------------------------------------------------------------- laser */
const topPt = (x, y, d0, u, w) => [x + d0 * K.x + u - K.x * w, y + d0 * K.y - K.y * w];
function dataMatrix(x, y, nC, cs, seed = 7, c = C.ink) {
  let r = seed, d = '';
  const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < nC; i++) for (let j = 0; j < nC; j++) {
    const edge = i === nC - 1 || j === 0, alt = (i === 0 && j % 2 === 0) || (j === nC - 1 && i % 2 === 1);
    if (edge || alt || rnd() > .52) d += `M${n(x + j * cs)} ${n(y + i * cs)}h${cs}v${cs}h${-cs}z`;
  }
  return `<path d="${d}" fill="${c}"/>`;
}
function compLaser(o = {}) {
  setK(.5, -.52);
  let s = '';
  const bx = 190, by = 640, bw = 660, bh = 170, bd = 300, [bdx, bdy] = pd(bd), top = 250;
  s += shadow(bx + bw / 2 + bdx / 2, by + bh + bdy / 2 + 6, bw * .62, 70, o.dark ? .5 : .3);
  if (o.enclosure) {
    // back + left inner walls of the enclosure (seen through glass)
    s += `<path d="M${bx + bdx} ${top + bdy}H${bx + bw + bdx}V${by + bdy}H${bx + bdx}Z" fill="#e9ebee"/>`;
    s += `<path d="M${bx} ${top}L${bx + bdx} ${top + bdy}V${by + bdy}L${bx} ${by}Z" fill="#dfe2e6"/>`;
    s += vents(bx + bdx + 40, top + bdy + 30, 120, 4, 9, 3, '#9a9ea6', .6);
  }
  // cabinet
  s += box(bx, by, bw, bh, bd, { rx: 3 });
  s += `<rect x="${bx}" y="${by - 1}" width="${bw}" height="16" fill="#2a2e35"/>`;
  s += mark(bx + 26, by + 40, 30) + `<text x="${bx + 68}" y="${by + 62}" ${FM} font-size="20" font-weight="700" fill="#2a2e35" letter-spacing="2">INKVALE</text><text x="${bx + 68}" y="${by + 84}" ${FM} font-size="12" fill="#5a5f69" letter-spacing="1.5">FIBER MARKING</text>`;
  s += `<rect x="${bx + 420}" y="${by + 34}" width="210" height="86" rx="6" fill="#1f2228"/>` + monoUI(bx + 432, by + 44, 120, ['SN-04417']) +
    `<circle cx="${bx + 595}" cy="${by + 77}" r="20" fill="#2a2e35"/><circle cx="${bx + 595}" cy="${by + 75}" r="15" fill="url(#redF)"/><circle cx="${bx + 595}" cy="${by + 75}" r="15" fill="none" stroke="#000" stroke-opacity=".3"/>`;
  s += vents(bx + 30, by + 110, 200, 4, 10, 3) + led(bx + 400, by + 50, C.ok, 3.4);
  for (const fx of [bx + 20, bx + bw - 60]) s += `<rect x="${fx}" y="${by + bh}" width="40" height="10" rx="2" fill="#16181c"/>`;
  // fixture + part on the table
  const pv0 = 60, pw = 380, ph = 28, pdd = 190, [px0, py0] = [bx + 140 + pv0 * K.x, by + pv0 * K.y];
  s += box(px0 - 20, py0 - 10, pw + 40, 10, pdd + 10, { ...DK });
  s += box(px0, py0 - 10 - ph, pw, ph, pdd, { F: 'url(#ssF)', T: 'url(#ssT)', S: 'url(#ssS)' });
  // brushed lines on part top
  let bl = ''; for (let i = 1; i < 12; i++) { const t = i / 12; bl += `M${n(px0 + pdd * t * K.x)} ${n(py0 - 10 - ph + pdd * t * K.y)}h${pw}`; }
  s += `<path d="${bl}" stroke="#fff" stroke-opacity=".35" stroke-width="1"/>`;
  const tx0 = px0, ty0 = py0 - 10 - ph, d0 = pdd * .92, p = 5.4;
  s += `<g filter="url(#bl)" opacity=".75">${dots(['SN-0441'], { x: 26, y: 50, p, c: C.red2, r: .62, m: topM(tx0, ty0, d0) })}</g>` + dots(['SN-0441'], { x: 26, y: 50, p, c: '#3a2a28', r: .4, m: topM(tx0, ty0, d0) }) + dots(['SN-0441'], { x: 26, y: 50, p, c: '#ffb3a8', r: .2, m: topM(tx0, ty0, d0) });
  s += dataMatrix(0, 0, 12, 1, 11).replace('<path', `<path transform="${topM(tx0, ty0, d0)} translate(300 44) scale(4.2)"`).replace(`fill="${C.ink}"`, 'fill="#3a3f47"');
  // glowing last char
  s += `<g filter="url(#bl)">${dots(['7'], { x: 26 + 7 * 6 * p, y: 50, p, c: C.red2, r: .7, m: topM(tx0, ty0, d0) })}</g>` + dots(['7'], { x: 26 + 7 * 6 * p, y: 50, p, c: '#fff4f1', r: .36, m: topM(tx0, ty0, d0) });
  const [sx, sy] = topPt(tx0, ty0, d0, 26 + 7 * 6 * p + 2 * p, 50 + 6 * p);
  // column + carriage + galvo head
  const colX = sx + 40, headY = 330;
  s += box(colX, top + 18, 64, by + bdy * .86 - top - 18, 56, { rx: 2 });
  s += vents(colX + 14, top + 60, 36, 10, 14, 3);
  s += box(colX - 14, headY - 48, 92, 70, 76, { ...DK, rx: 3 }) + led(colX + 60, headY - 30, C.ok, 3);
  // galvo head: lens directly above spot
  const gw = 130, gh = 74, gd = 80, gx = sx - gw / 2 - gd / 2 * K.x, gy = headY;
  s += `<path d="M${n(colX + 10)} ${headY - 10}L${n(gx + gw)} ${n(gy + 20)}" stroke="#16181c" stroke-width="20"/>`;
  s += box(gx, gy, gw, gh, gd, { rx: 3 });
  s += `<rect x="${n(gx + 12)}" y="${n(gy + 14)}" width="${gw - 24}" height="${gh - 28}" rx="4" fill="#1f2228"/>` + mark(gx + 22, gy + 26, 22) +
    `<text x="${n(gx + 52)}" y="${n(gy + 42)}" ${FM} font-size="13" font-weight="700" fill="#e3e5e9">LX-20</text>`;
  const lx = sx, ly = gy + gh + gd / 2 * K.y;
  s += `<rect x="${n(lx - 22)}" y="${n(ly - 6)}" width="44" height="30" fill="url(#cylS)" stroke="rgba(0,0,0,.3)"/><ellipse cx="${n(lx)}" cy="${n(ly + 24)}" rx="22" ry="7" fill="#0d0e10"/><ellipse cx="${n(lx)}" cy="${n(ly + 24)}" rx="12" ry="4" fill="${C.red2}" opacity=".85"/>`;
  s += cable(`M${n(gx + gw + gd * K.x * .6)} ${n(gy + gd * K.y * .6 + 10)}C${n(colX + 120)} ${n(gy - 40)} ${n(colX + 140)} ${top + 10} ${n(colX + 90)} ${top - 10}`, 9);
  // beam + spark
  s += `<path d="M${n(lx)} ${n(ly + 26)}L${n(sx)} ${n(sy)}" stroke="${C.red2}" stroke-width="10" opacity=".35" filter="url(#bl)"/><path d="M${n(lx)} ${n(ly + 26)}L${n(sx)} ${n(sy)}" stroke="#ffe3de" stroke-width="2"/>`;
  s += glow(sx, sy, 70, 28, 1) + glow(sx, sy, 22, 9, 1, 'gW');
  let sp = '';
  for (let i = 0; i < 9; i++) { const a = -Math.PI * (.1 + .8 * i / 8), l = 16 + (i * 7) % 18; sp += `M${n(sx + Math.cos(a) * 6)} ${n(sy + Math.sin(a) * 4)}l${n(Math.cos(a) * l)} ${n(Math.sin(a) * l * .7)}`; }
  s += `<path d="${sp}" stroke="#ffd2cc" stroke-width="1.4" stroke-linecap="round" opacity=".9"/>`;
  if (o.enclosure) {
    // glass + profile frame
    addDef(lg('glass', [[0, '#cfe0ea', .22], [.5, '#ffffff', .05], [1, '#cfe0ea', .18]], 'x1="0" y1="0" x2="1" y2="1"'));
    s += `<path d="M${bx} ${top}l${bdx} ${bdy}h${bw}l${-bdx} ${-bdy}z" fill="url(#glass)"/>`;
    s += `<path d="M${bx + bw} ${top}l${bdx} ${bdy}V${by + bdy}L${bx + bw} ${by}Z" fill="url(#glass)"/>`;
    s += `<rect x="${bx}" y="${top}" width="${bw}" height="${by - top}" fill="url(#glass)"/>`;
    s += `<path d="M${bx + 90} ${top + 20}L${bx + 30} ${by - 30}M${bx + 130} ${top + 20}L${bx + 70} ${by - 30}M${bx + bw - 60} ${top + 30}L${bx + bw - 110} ${top + 190}" stroke="#fff" stroke-width="10" opacity=".35"/>`;
    const fr = (d) => `<path d="${d}" fill="none" stroke="#8d939c" stroke-width="7" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#e6e8eb" stroke-width="2" stroke-linejoin="round"/>`;
    s += fr(`M${bx} ${by}V${top}H${bx + bw}V${by}M${bx} ${top}l${bdx} ${bdy}h${bw}l${-bdx} ${-bdy}M${bx + bw + bdx} ${top + bdy}V${by + bdy}`);
    s += fr(`M${bx + bw / 2} ${top}V${by}`);
    s += `<rect x="${bx + bw / 2 - 30}" y="${top + 150}" width="10" height="90" rx="4" fill="#2a2e35"/><rect x="${bx + bw / 2 + 20}" y="${top + 150}" width="10" height="90" rx="4" fill="#2a2e35"/>`;
    s += stackLight(bx + bw + bdx - 40, top + bdy, 22, 'g');
  }
  return s;
}

/* ------------------------------------------------------------ hand ghost */
// stylised right hand on the H1 grip, in handheld-local coordinates
function hand(o = {}) {
  const f = o.fill || '#efe9e1', st = o.stroke || '#bdb5a8', sl = o.sleeve || '#3a3f47';
  let s = '';
  // forearm + cuff, entering from the lower right
  s += `<path d="M262 304L322 266L520 520L400 600Z" fill="${sl}"/><path d="M290 286L450 520" stroke="#fff" stroke-opacity=".07" stroke-width="10"/>`;
  s += `<path d="M256 308L324 262L342 288L276 336Z" fill="#2a2e35"/>`;
  // palm / back of hand behind the fingers
  s += `<path d="M228 180C252 160 300 162 314 188L330 268C334 296 312 318 284 322L256 324C236 324 228 306 226 290Z" fill="${f}" stroke="${st}" stroke-width="2"/>`;
  s += `<path d="M300 210C306 236 310 260 308 284" stroke="${st}" stroke-width="1.5" fill="none" opacity=".7"/>`;
  // four fingers wrapped around the grip front
  for (let i = 0; i < 4; i++) {
    const y = 188 + i * 30, w = 88 - i * 6, x = 170 + i * 3;
    s += `<g transform="rotate(7 ${x} ${y})"><rect x="${x}" y="${y}" width="${w}" height="27" rx="13.5" fill="${f}" stroke="${st}" stroke-width="2"/>` +
      `<path d="M${x + 24} ${y + 4}C${x + 20} ${y + 10} ${x + 20} ${y + 17} ${x + 24} ${y + 23}" stroke="${st}" stroke-width="1.4" fill="none"/>` +
      `<path d="M${x + 6} ${y + 8}C${x + 4} ${y + 12} ${x + 4} ${y + 16} ${x + 6} ${y + 19}" stroke="${st}" stroke-width="1.2" fill="none" opacity=".8"/></g>`;
  }
  // thumb resting along the body
  s += `<path d="M304 196C282 178 238 170 206 170C190 170 186 184 198 190C222 198 258 206 292 216Z" fill="${f}" stroke="${st}" stroke-width="2"/>`;
  s += `<path d="M206 174C198 176 196 184 202 188" stroke="${st}" stroke-width="1.4" fill="none"/>`;
  return s;
}
function compHandheldScene() {
  setK(.55, -.4);
  let s = '';
  s += carton(150, 700, 270, 230, 200, { stripe: true });
  s += carton(420, 700, 220, 230, 200, { stripe: true, sideCode: ['B:IV2611A', 'MFG 12/26', 'EXP 12/28'], sx: .08, sy: .3, sp: 2.3 });
  s += carton(196, 470, 290, 190, 180, { stripe: true, sideCode: ['B:IV2611A', 'MFG 12/26', 'EXP 12/28'], sx: .1, sy: .3, sp: 2.2, shadow: false });
  const sc = .92, tx = 712, ty = 486;
  s += handheld(tx, ty, sc, { shadow: false, D: 110, lines: ['B:IV2611A', 'MFG 12/26', 'EXP 12/28'] });
  s += `<g transform="translate(${tx} ${ty}) scale(${sc})">${hand()}</g>`;
  s += drop(tx + 4, ty + 98, 2.4, C.red2, false) + drop(tx - 3, ty + 116, 1.8, C.red2, false);
  return s;
}

/* ================================================================= files */
// ---- products
svg('product-b200-batch-coder.svg', 800, 800, place(compB200(), -14, 6, 1.0));
svg('product-h1-handheld-printer.svg', 800, 800, compH1());
svg('product-t4-inline-tij-printer.svg', 800, 800, compT4());
svg('product-h0-mini-hand-coder.svg', 800, 800, compH0());
svg('product-c3-conveyor-coding-station.svg', 800, 800, compC3());
svg('product-r2-roll-rewinder.svg', 800, 800, compR2());

// ---- hero
{
  setK(.55, -.4);
  const W = 1474, Hh = 1067;
  let s = darkBg(W, Hh, { floor: 880 });
  s += bokeh([[770, 430, 210, C.red, .22], [1200, 300, 120, C.ok, .07], [280, 200, 140, '#ffffff', .04]]);
  s += lightCone(780, 0, 160, 620, 900, .05);
  // back wall panels
  for (let i = 0; i < 6; i++) s += `<rect x="${60 + i * 240}" y="120" width="226" height="520" rx="4" fill="#fff" opacity=".018" stroke="#fff" stroke-opacity=".04"/>`;
  const items = [
    { t: 'carton', u: 30, w: 150, h: 128, d: 130 },
    { t: 'bottle', u: 250, h: 196, cap: C.red },
    { t: 'carton', u: 384, w: 156, h: 132, d: 130, under: true },
    { t: 'bottle', u: 712, h: 196, cap: '#2a2e35', body: '#e7ecef', coded: true },
    { t: 'carton', u: 800, w: 150, h: 128, d: 130, coded: true },
    { t: 'bottle', u: 1022, h: 196, cap: C.red, coded: true },
    { t: 'carton', u: 1076, w: 112, h: 104, d: 116, coded: true },
  ];
  let ctl = '';
  const L = line({
    x: 140, y: 720, len: 1200, d: 200, fh: 52, lh: 196, legs: [70, 600, 1130], rails: true, rh: 40, motor: true, shop: .6,
    items, head: { w: 206, h: 74, d: 80, gap: 14 }, ya: 350, ext: 16,
    behindItems: (cv, post) => {
      const pe = photoEye(cv.P, 300, 200, 70);
      ctl = pe.front;
      return stackLight(post[0], post[1] + 2, 0, 'g') + pe.back + pe.beam;
    },
    cable: hd => `M${n(470 + 90 * K.x)} 300C640 270 ${n(hd.gx + 50)} ${n(hd.gy - 150)} ${n(hd.gx)} ${n(hd.gy)}`,
    afterFront: '',
  });
  // controller on stand (behind the line)
  s += stand(330, 420, 860, { collar: 452, bw: 170 });
  const c = controller(200, 196, 270, 90, { model: 'B200' });
  s += c.s + cable(`M281 ${n(196 + c.h + 10)}C281 ${n(196 + c.h + 70)} 326 ${n(196 + c.h + 50)} 328 ${n(196 + c.h + 140)}`, 7);
  s += L.s + ctl + encoder(L.cv.P(196, 0)[0], 716);
  // floating droplets
  const dx0 = L.hd.nx;
  s += drop(dx0 - 26, L.hd.ny + 14, 2.4, C.red2, false) + drop(dx0 + 24, L.hd.ny + 24, 2, C.red2, false) + drop(dx0 + 8, L.hd.ny + 36, 1.6, C.red2, false);
  s += glow(dx0, L.hd.ny + 40, 260, 40, .3) + glow(dx0 + 40, 772, 420, 60, .22);
  s += vignette(W, Hh, .9);
  svg('hero-line.svg', W, Hh, s);
}

// ---- fig: production cell (paper, close-up on bottles)
{
  setK(.55, -.4);
  const W = 1200, Hh = 900;
  let s = paperBg(W, Hh);
  // machine guard back panel
  s += `<rect x="0" y="150" width="${W}" height="520" fill="url(#ssF)" opacity=".55"/>` + `<path d="M300 150V670M600 150V670M900 150V670" stroke="#9a9ea6" stroke-width="2" opacity=".6"/>` +
    `<rect x="0" y="142" width="${W}" height="14" fill="url(#cylH)"/>` + vents(60, 190, 170, 4, 10, 3, '#5a5f69', .35) + mark(940, 190, 34) +
    `<text x="986" y="215" ${FM} font-size="20" font-weight="700" fill="#2a2e35" letter-spacing="2">INKVALE</text>`;
  const items = [
    { t: 'bottle', u: 70, h: 320, cap: '#2a2e35', body: '#e7ecef' },
    { t: 'bottle', u: 330, h: 320, cap: C.red },
    { t: 'bottle', u: 590, h: 320, cap: '#2a2e35', body: '#e7ecef', under: true },
    { t: 'bottle', u: 850, h: 320, cap: C.red, coded: true },
    { t: 'bottle', u: 1110, h: 320, cap: '#2a2e35', body: '#e7ecef', coded: true },
  ];
  const L = line({ x: -60, y: 760, len: 1330, d: 250, fh: 74, lh: 220, legs: [200, 1000], rails: true, rh: 96, items, head: { w: 250, h: 92, d: 96, gap: 16 }, mount: 'top', shadow: false });
  s += L.s;
  s += glow(L.hd.nx, L.hd.ny + 10, 120, 30, .5);
  svg('fig-production-cell.svg', W, Hh, s);
}

// ---- fig: laser station (white)
{
  const W = 1200, Hh = 900;
  let s = paperBg(W, Hh, { white: true, grid: false });
  s += `<ellipse cx="600" cy="840" rx="560" ry="60" fill="#f3f2ee"/>`;
  s += place(compLaser({ enclosure: true }), 30, 10, .95);
  svg('fig-laser-station.svg', W, Hh, s);
}

// ---- fig: coding station (dark, wide)
{
  setK(.55, -.4);
  const W = 1200, Hh = 900;
  let s = darkBg(W, Hh, { floor: 760 });
  s += bokeh([[560, 380, 200, C.red, .18], [980, 220, 120, C.ok, .06]]);
  s += lightCone(560, 0, 140, 520, 760, .05);
  const items = [
    { t: 'carton', u: 20, w: 120, h: 104, d: 110 },
    { t: 'carton', u: 178, w: 120, h: 104, d: 110 },
    { t: 'carton', u: 336, w: 126, h: 108, d: 110, under: true },
    { t: 'carton', u: 520, w: 120, h: 104, d: 110, coded: true },
    { t: 'carton', u: 680, w: 120, h: 104, d: 110, coded: true },
  ];
  let pf = '';
  const L = line({
    x: 90, y: 600, len: 860, d: 170, fh: 46, lh: 150, legs: [60, 430, 800], rails: true, rh: 32, motor: true, shop: .6,
    items, head: { w: 150, h: 56, d: 60, gap: 12 }, ya: 330,
    behindItems: (cv, post) => { const pe = photoEye(cv.P, 250, 170, 60); pf = pe.front; return stackLight(post[0], post[1] + 2, 0, 'g') + pe.back + pe.beam; },
    cable: hd => `M${n(860)} 270C760 250 ${n(hd.gx + 60)} ${n(hd.gy - 130)} ${n(hd.gx)} ${n(hd.gy)}`,
  });
  s += stand(1000, 380, 740, { collar: 400, bw: 150 });
  const c = controller(870, 150, 240, 80, { model: 'C3' });
  s += c.s + cable(`M942 ${n(150 + c.h + 10)}C942 ${n(150 + c.h + 60)} 996 ${n(150 + c.h + 40)} 998 ${n(150 + c.h + 120)}`, 6);
  s += L.s + pf;
  s += glow(L.hd.nx, L.hd.ny + 30, 200, 34, .25) + drop(L.hd.nx + 90, 400, 6, C.red2) + drop(L.hd.nx - 110, 360, 4, C.red2);
  s += vignette(W, Hh, .85);
  svg('fig-coding-station.svg', W, Hh, s);
}

// ---- fig: handheld in use (white)
{
  const W = 1200, Hh = 900;
  let s = paperBg(W, Hh, { white: true, grid: false });
  s += `<ellipse cx="540" cy="752" rx="520" ry="50" fill="#f3f2ee"/>`;
  s += place(compHandheldScene(), -40, -36, 1);
  svg('fig-handheld.svg', W, Hh, s);
}

// ---- blog: TIJ vs CIJ
{
  setK(.55, -.4);
  const W = 1024, Hh = 576;
  addDef(lg('bgL', [[0, '#1c1f25'], [1, '#0d0e10']]));
  addDef(lg('bgR', [[0, '#16181c'], [1, '#0a0b0d']]));
  let s = `<rect width="512" height="${Hh}" fill="url(#bgL)"/><rect x="512" width="512" height="${Hh}" fill="url(#bgR)"/>` + darkBg(0, 0).replace(/<rect[^>]*>/g, '') + `<rect width="${W}" height="${Hh}" fill="url(#grid)"/>`;
  s += bokeh([[270, 420, 120, C.red, .2], [780, 420, 130, C.red, .2]]);
  // TIJ side
  const t = tijHead(216, 170, 92, 176, 66, { label: 'TIJ' });
  s += t.s;
  // straight-down drops onto a substrate
  for (let i = 0; i < 5; i++) s += drop(t.nx + (i % 2 ? 4 : -4), t.ny + 22 + i * 18, 2.6 - i * .2, C.red2, false);
  s += glow(t.nx, t.ny + 4, 70, 14, .9);
  s += `<path d="M120 476H420l40 -24H160Z" fill="#f3f2ee"/><path d="M120 476H420v12H120Z" fill="#c9c6bf"/>` + dots(['B:IV2611A'], { x: 0, y: 0, p: 2.6, r: .42, m: topM(196, 476, 24) });
  // CIJ side: long cylindrical head + deflected stream
  const cx = 742;
  s += `<rect x="${cx - 34}" y="70" width="68" height="220" rx="10" fill="url(#cylS)" stroke="rgba(0,0,0,.4)"/><rect x="${cx - 38}" y="64" width="76" height="30" rx="6" fill="#2a2e35"/>` +
    cable(`M${cx} 66C${cx} 30 ${cx + 80} 20 ${cx + 160} 0`, 12) + mark(cx - 14, 118, 28) +
    `<text x="${cx}" y="172" text-anchor="middle" ${FM} font-size="13" font-weight="700" fill="#2a2e35">CIJ</text>` + vents(cx - 20, 190, 40, 5, 10, 3);
  s += `<path d="M${cx - 34} 290H${cx + 34}L${cx + 24} 318H${cx - 24}Z" fill="#1f2228"/>`;
  // inner schematic under the cap
  s += `<rect x="${cx - 26}" y="330" width="10" height="26" rx="2" fill="#5a5f69"/><rect x="${cx + 16}" y="330" width="10" height="26" rx="2" fill="#5a5f69"/>`; // charge electrode
  s += `<path d="M${cx - 30} 368L${cx - 22} 452" stroke="${C.red}" stroke-width="8" stroke-linecap="round"/><path d="M${cx + 30} 368L${cx + 40} 452" stroke="#5a5f69" stroke-width="8" stroke-linecap="round"/>`; // deflection plates
  let st = '';
  for (let i = 0; i < 7; i++) st += `<circle cx="${cx}" cy="${322 + i * 7}" r="2.3" fill="${C.red2}"/>`;
  // fan of charged drops
  for (let k = 0; k < 5; k++) {
    const ex = cx + 46 + k * 24, ey = 502;
    for (let i = 1; i < 9; i++) { const t2 = i / 9, x = cx + (ex - cx) * Math.pow(t2, 1.7), y = 372 + (ey - 372) * t2; st += `<circle cx="${n(x)}" cy="${n(y)}" r="2.1" fill="${C.red2}" opacity="${n(.55 + .45 * t2)}"/>`; }
  }
  for (let i = 0; i < 6; i++) st += `<circle cx="${cx}" cy="${376 + i * 10}" r="2" fill="#9a9ea6"/>`;
  s += st + glow(cx + 60, 470, 120, 40, .35);
  s += `<rect x="${cx - 15}" y="440" width="21" height="36" rx="3" fill="#2a2e35" stroke="#5a5f69"/><path d="M${cx - 4} 476V512" stroke="#2a2e35" stroke-width="8"/>`; // gutter
  s += `<path d="M640 516H960l30 -18H670Z" fill="#f3f2ee"/><path d="M640 516H960v12H640Z" fill="#c9c6bf"/>` + dots(['LOT 0417'], { x: 0, y: 0, p: 2.6, r: .42, m: topM(760, 516, 22) });
  // divider
  s += `<path d="M512 0V${Hh}" stroke="${C.red}" stroke-width="2" opacity=".8"/><circle cx="512" cy="288" r="30" fill="${C.red}"/><text x="512" y="296" text-anchor="middle" ${FS} font-size="22" font-weight="700" fill="#fff">VS</text>`;
  s += vignette(W, Hh, .7);
  s += `<text x="56" y="104" ${FS} font-size="76" font-weight="700" fill="#fbfaf7" letter-spacing="-2">TIJ</text><rect x="58" y="120" width="60" height="6" fill="${C.red}"/>`;
  s += `<text x="968" y="104" text-anchor="end" ${FS} font-size="76" font-weight="700" fill="#fbfaf7" letter-spacing="-2">CIJ</text><rect x="908" y="120" width="60" height="6" fill="${C.red}"/>`;
  svg('blog-tij-vs-cij.svg', W, Hh, s);
}

// ---- blog: choosing a batch coder
{
  const W = 1024, Hh = 576, ink = '#2a2e35';
  let s = paperBg(W, Hh);
  s += `<rect x="472" y="34" width="80" height="80" rx="18" fill="${C.ink}"/><text x="512" y="92" text-anchor="middle" ${FS} font-size="52" font-weight="700" fill="${C.red2}">?</text>`;
  s += `<path d="M512 114V150M200 150H824M200 150V196M512 150V196M824 150V196" fill="none" stroke="${C.g1}" stroke-width="3" stroke-linecap="round"/>`;
  for (const x of [200, 512, 824]) s += `<path d="M${x - 8} 190L${x} 202L${x + 8} 190" fill="none" stroke="${C.g1}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
  const cards = [[200, 'HANDHELD'], [512, 'INLINE TIJ'], [824, 'CONVEYOR']];
  cards.forEach(([x, l], i) => {
    const hi = i === 1;
    s += `<rect x="${x - 136}" y="214" width="272" height="318" rx="16" fill="#fbfaf7" stroke="${hi ? C.red : '#d6d3cb'}" stroke-width="${hi ? 3 : 1.5}"/>`;
    s += `<text x="${x}" y="446" text-anchor="middle" ${FM} font-size="15" font-weight="700" fill="${C.ink}" letter-spacing="2">${l}</text>`;
    for (let k = 0; k < 3; k++) {
      const yy = 470 + k * 18, on = k < (i === 0 ? 1 : i === 1 ? 3 : 2);
      s += `<circle cx="${x - 96}" cy="${yy}" r="6" fill="${on ? (hi ? C.red : C.g1) : 'none'}" stroke="${on ? 'none' : '#9a9ea6'}" stroke-width="1.5"/>` +
        (on ? `<path d="M${x - 99} ${yy}l2.4 2.4l4 -4.4" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/>` : '') +
        `<rect x="${x - 82}" y="${yy - 3}" width="${[150, 120, 136][k] - (i * 9) % 30}" height="6" rx="3" fill="#d6d3cb"/>`;
    }
    if (hi) s += `<circle cx="${x + 118}" cy="232" r="18" fill="${C.red}"/><path d="M${x + 110} 232l6 6l10 -12" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  });
  // silhouettes
  addDef(`<path id="h1p" d="${H1_PATH}"/>`);
  s += `<g transform="translate(118 248) scale(.5)"><use href="#h1p" fill="${ink}"/><rect x="22" y="42" width="44" height="104" fill="${ink}"/><rect x="14" y="70" width="6" height="48" fill="${C.red2}"/><rect x="100" y="38" width="170" height="10" rx="3" fill="${C.red}"/></g>`;
  s += `<rect x="94" y="412" width="212" height="4" rx="2" fill="#d6d3cb"/>`;
  // inline TIJ: stand + head + cartridge + small controller
  s += `<rect x="404" y="260" width="66" height="50" rx="4" fill="${ink}"/><rect x="410" y="266" width="54" height="30" rx="2" fill="#5a5f69"/><rect x="410" y="300" width="20" height="4" fill="${C.red}"/>` +
    `<rect x="538" y="250" width="10" height="160" fill="${ink}"/><rect x="500" y="404" width="90" height="10" rx="2" fill="${ink}"/><rect x="548" y="268" width="26" height="10" fill="${ink}"/>` +
    `<rect x="572" y="290" width="40" height="76" rx="4" fill="${ink}"/><rect x="580" y="262" width="24" height="30" rx="2" fill="${ink}"/><rect x="580" y="276" width="24" height="6" fill="${C.red}"/><rect x="578" y="364" width="28" height="3" fill="${C.red2}"/>` +
    `<path d="M470 290C500 300 520 270 540 280" stroke="${ink}" stroke-width="3" fill="none"/>`;
  // conveyor coder
  s += `<rect x="716" y="350" width="216" height="18" rx="9" fill="${ink}"/><rect x="730" y="368" width="10" height="44" fill="${ink}"/><rect x="908" y="368" width="10" height="44" fill="${ink}"/><rect x="722" y="408" width="24" height="5" fill="${ink}"/><rect x="902" y="408" width="24" height="5" fill="${ink}"/>`;
  for (const bx of [752, 800, 848, 896]) s += `<path d="M${bx - 12} 350V316Q${bx - 12} 304 ${bx - 5} 300V290H${bx + 5}V300Q${bx + 12} 304 ${bx + 12} 316V350Z" fill="${ink}"/><rect x="${bx - 6}" y="284" width="12" height="7" rx="1" fill="${C.red}"/>`;
  s += `<rect x="786" y="244" width="56" height="22" rx="3" fill="${ink}"/><rect x="806" y="266" width="16" height="8" fill="${ink}"/><rect x="806" y="274" width="16" height="3" fill="${C.red2}"/><rect x="842" y="250" width="70" height="8" fill="${ink}"/><rect x="904" y="250" width="8" height="100" fill="${ink}"/>`;
  svg('blog-choose-batch-coder.svg', W, Hh, s);
}

// ---- video posters (800x680, centred, cinematic dark)
function vid(name, body, o = {}) {
  const W = 800, Hh = 680;
  let s = darkBg(W, Hh, { floor: o.floor || 560, g: 40 });
  s += lightCone(400, 0, 120, 520, 600, .06) + bokeh(o.bokeh || [[400, 330, 170, C.red, .2]]);
  s += body;
  addDef(rg('vig2', [[0, '#000', 0], [.5, '#000', 0], [1, '#000', .75]]));
  s += `<rect width="${W}" height="${Hh}" fill="url(#vig2)"/>`;
  svg(name, W, Hh, s);
}
{
  setK(.55, -.4);
  // 1 conveyor coding cartons
  const L1 = line({
    x: 66, y: 470, len: 600, d: 160, fh: 42, lh: 130, legs: [50, 550], rails: true, rh: 28, shop: .6,
    items: [{ t: 'carton', u: 0, w: 118, h: 104, d: 110 }, { t: 'carton', u: 150, w: 128, h: 110, d: 110, under: true }, { t: 'carton', u: 312, w: 118, h: 104, d: 110, coded: true }, { t: 'carton', u: 462, w: 118, h: 104, d: 110, coded: true }],
    head: { w: 150, h: 56, d: 60, gap: 12 }, ya: 200,
    behindItems: (cv, post) => stackLight(post[0], post[1] + 2, 0, 'g'),
  });
  vid('vid-1.svg', L1.s + glow(L1.hd.nx, L1.hd.ny + 30, 180, 30, .3) + drop(L1.hd.nx + 70, 250, 5, C.red2));
  // 2 handheld on cartons
  vid('vid-2.svg', spot(400, 360, 300, 220, .08) + place(compH1(), 58, -36, .85), { bokeh: [[470, 330, 150, C.red, .22]] });
  // 3 TIJ on pouches
  setK(.55, -.4);
  const L3 = line({
    x: 70, y: 480, len: 620, d: 150, fh: 40, lh: 120, legs: [50, 570], rails: false, shop: .6,
    items: [{ t: 'pouch', u: 56, w: 96, h: 140 }, { t: 'pouch', u: 182, w: 96, h: 140, band: '#2a2e35' }, { t: 'pouch', u: 308, w: 96, h: 140, under: true }, { t: 'pouch', u: 434, w: 96, h: 140, band: '#2a2e35', coded: true }, { t: 'pouch', u: 560, w: 96, h: 140, coded: true }],
    head: { type: 'tij', w: 66, h: 124, d: 56, gap: 10, label: 'T4' }, ya: 150,
  });
  vid('vid-3.svg', L3.s + glow(L3.hd.nx, L3.hd.ny + 20, 140, 26, .35));
  // 4 laser marking metal
  vid('vid-4.svg', place(compLaser({ enclosure: false, dark: true }), -66, -66, .78), { bokeh: [[390, 420, 160, C.red, .25]], floor: 600 });
  // 5 rewinder
  vid('vid-5.svg', spot(400, 400, 320, 200, .07) + place(compR2(), 18, -46, .95), { bokeh: [[400, 380, 170, C.red, .16]], floor: 600 });
  // 6 bottles
  setK(.55, -.4);
  const L6 = line({
    x: 70, y: 490, len: 620, d: 150, fh: 40, lh: 120, legs: [50, 570], rails: true, rh: 50, shop: .6,
    items: [{ t: 'bottle', u: 50, h: 170, cap: '#2a2e35', body: '#e7ecef' }, { t: 'bottle', u: 178, h: 170, cap: C.red }, { t: 'bottle', u: 306, h: 170, cap: '#2a2e35', body: '#e7ecef', under: true }, { t: 'bottle', u: 434, h: 170, cap: C.red, coded: true }, { t: 'bottle', u: 562, h: 170, cap: '#2a2e35', body: '#e7ecef', coded: true }],
    head: { w: 130, h: 50, d: 54, gap: 12 }, ya: 160,
    behindItems: (cv, post) => stackLight(post[0], post[1] + 2, 0, 'g'),
  });
  vid('vid-6.svg', L6.s + glow(L6.hd.nx, L6.hd.ny + 24, 160, 26, .3));
}

// ---- client logos (fictional)
const LOGOS = [
  ['Brindlewood', 'FOODS', '#2f7d4f', 'leaf'],
  ['Quollo', 'DAIRY', '#2c6fb7', 'drop'],
  ['Halvory', 'PHARMA', '#0f8a8a', 'cross'],
  ['Nimbusk', 'BEVERAGES', '#e0662b', 'wave'],
  ['Orrinflex', 'PIPES', '#3b4a6b', 'ring'],
  ['Tessaly', 'COSMETICS', '#b4487a', 'petal'],
  ['Vantroe', 'CABLES', '#c99a12', 'bolt'],
  ['Pellucid', 'AGRO', '#6b8e23', 'sprout'],
];
function logoSym(k, c) {
  switch (k) {
    case 'leaf': return `<path d="M40 82C14 72 12 40 30 24C42 14 62 14 72 18C74 42 68 76 40 82Z" fill="${c}"/><path d="M40 82C44 60 52 42 66 26" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
    case 'drop': return `<path d="M42 16C54 34 68 48 68 62A26 26 0 0 1 16 62C16 48 30 34 42 16Z" fill="${c}"/><path d="M30 64A12 12 0 0 0 42 76" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    case 'cross': return `<rect x="14" y="14" width="56" height="56" rx="16" fill="${c}"/><path d="M42 28V56M28 42H56" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`;
    case 'wave': return `<circle cx="42" cy="42" r="28" fill="${c}"/><path d="M18 46C26 38 34 38 42 46S58 54 66 46" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M22 34C30 27 36 28 42 34" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>`;
    case 'ring': return `<circle cx="42" cy="42" r="26" fill="none" stroke="${c}" stroke-width="10"/><circle cx="42" cy="42" r="9" fill="${c}"/>`;
    case 'petal': return [0, 72, 144, 216, 288].map(a => `<ellipse cx="42" cy="26" rx="9" ry="16" fill="${c}" opacity=".9" transform="rotate(${a} 42 42)"/>`).join('') + `<circle cx="42" cy="42" r="7" fill="#fff"/>`;
    case 'bolt': return `<rect x="14" y="14" width="56" height="56" rx="10" fill="${c}" transform="rotate(45 42 42)"/><path d="M46 20L30 46H42L38 64L56 36H44Z" fill="#fff"/>`;
    case 'sprout': return `<path d="M42 72V40" stroke="${c}" stroke-width="6" stroke-linecap="round"/><path d="M42 44C40 26 26 18 12 20C14 36 26 46 42 44Z" fill="${c}"/><path d="M42 40C46 24 58 16 72 18C70 34 58 42 42 40Z" fill="${c}" opacity=".75"/><path d="M26 74H58" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`;
  }
}
LOGOS.forEach(([name, sub, c, k], i) => {
  const fs = Math.min(34, 186 / (name.length * .6));
  const body = `<g transform="translate(10 13)">${logoSym(k, c)}</g>` +
    `<text x="104" y="58" ${FS} font-size="${n(fs)}" font-weight="700" fill="${C.ink}" letter-spacing="-.5">${name}</text>` +
    `<text x="106" y="82" ${FS} font-size="13" font-weight="700" fill="${c}" letter-spacing="4.5">${sub}</text>`;
  svg(`logo-client-${i + 1}.svg`, 300, 110, body, { bare: true });
});


