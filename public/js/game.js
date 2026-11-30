'use strict';
/* =========================================================
   Programitos — juego de programación secuencial de a dos
   ========================================================= */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const PER_WORLD = 6;
const DIRS = Engine.DIRS;
const ATOMS = ['j', 'c', 'g'];       // bloques sueltos que también van adentro de un repetir
const ROT = { r: 0, d: 90, l: 180, u: 270 };
const STICKERS1 = ['🦄', '🐸', '🦖', '🐙', '🦁', '🐼', '🐢', '🦀', '🐬', '🌴', '🍉', '🐳',
  '🐧', '⛄', '🦊', '🦉', '🦌', '🎿', '🚀', '👽', '🪐', '🛸', '🌟', '👑',
  '🦘', '🐊', '🦋', '🌺', '🐠', '🏅',
  '🦆', '🪷', '🐞', '🌈', '🦦', '🏆',
  '🍄', '🦔', '🐿️', '🌰', '🦡', '🌲', '🏔️', '🦅', '🐐', '🧗', '🌄', '🎖️'];
const FRUITS = { A: ['🍎', '🍌', '🍇'], B: ['🍓', '🍊', '🍉'] };
const THEMES1 = [
  { trees: ['🌳', '🌲', '🌳', '🌳', '🌲'], deco: ['🌷', '🌼', '🌸', '🍄', '🌻'] },
  { trees: ['🌴', '🌴', '🌵', '🌴', '🪨'], deco: ['🐚', '🦀', '🐚', '⛱️', '🐚'] },
  { trees: ['🌲', '🎄', '🌲', '⛄', '🌲'], deco: ['❄️', '🐧', '❄️', '⛄', '❄️'] },
  { trees: ['🪐', '☄️', '🌑', '🪐', '🛰️'], deco: ['✨', '🛸', '✨', '👽', '✨'] },
  { trees: ['🌴', '🌿', '🌳', '🌴', '🌿'], deco: ['🌺', '🦋', '🍀', '🐸', '🌺'] },
  { trees: ['🌳', '🌾', '🌳', '🪨', '🌾'], deco: ['🪷', '🦆', '🐞', '🪷', '🌼'] },
  { trees: ['🌲', '🌳', '🍄', '🌲', '🪵'], deco: ['🍄', '🦔', '🌰', '🐿️', '🍂'] },
  { trees: ['🪨', '⛰️', '🌲', '🪨', '🏔️'], deco: ['🌼', '🐐', '🪨', '🦅', '🌼'] }
];
// Manito guía: qué señalar en cada nivel que presenta algo nuevo
const TUTO1 = { 0: ['r', 'ready'], 4: ['pick', 'ready'], 18: ['rep', 'r', 'repn', 'ready'], 24: ['j', 'ready'] };

/* ---------- Grados: cada uno con sus niveles, mundos, figuritas, temas, manito y guardado ---------- */
// free: desde qué mundo se abren solos (1.º: el arroyo en adelante; 2.º: se abre en orden, nunca solo)
const GRADES = {
  1: { levels: window.LEVELS, worlds: window.WORLDS, stickers: STICKERS1, themes: THEMES1, tuto: TUTO1, key: 'programitos-v2', free: 4 },
  2: { levels: window.LEVELS2, worlds: window.WORLDS2, stickers: window.STICKERS2, themes: window.THEMES2, tuto: window.TUTO2, key: 'programitos-v2-g2', free: 99 }
};
const GRADE_KEY = 'programitos-grade';
let GRADE = 1, LEVELS, WORLDS, STICKERS, THEMES, TUTO, SAVE_KEY, FREE_FROM;
function readGrade() {
  try {
    const q = new URLSearchParams(location.search).get('grado');
    if (q === '1' || q === '2') { localStorage.setItem(GRADE_KEY, q); return +q; }
    const g = localStorage.getItem(GRADE_KEY); if (g === '1' || g === '2') return +g;
  } catch (e) {}
  return 1;
}
function applyGrade(n) {
  const g = GRADES[GRADE = n];
  ({ levels: LEVELS, worlds: WORLDS, stickers: STICKERS, themes: THEMES, tuto: TUTO, key: SAVE_KEY, free: FREE_FROM } = g);
  document.body.classList.toggle('g2', n === 2);
}

/* ---------- Dibujos (SVG estáticos, sin animaciones internas) ---------- */
function drawTito(wear) {
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <line x1="50" y1="20" x2="50" y2="8" stroke="#1f5fbf" stroke-width="4" stroke-linecap="round"/>
  <circle cx="50" cy="7" r="6" fill="#ffd23f" stroke="#e0a800" stroke-width="2"/>
  <rect x="4" y="42" width="14" height="9" rx="4.5" fill="#1f5fbf"/><rect x="82" y="42" width="14" height="9" rx="4.5" fill="#1f5fbf"/>
  <rect x="30" y="72" width="40" height="14" rx="7" fill="#1f5fbf"/>
  <circle cx="35" cy="89" r="7" fill="#33415c"/><circle cx="65" cy="89" r="7" fill="#33415c"/>
  <rect x="15" y="19" width="70" height="56" rx="22" fill="#4da3ff" stroke="#1f5fbf" stroke-width="4"/>
  <rect x="25" y="30" width="50" height="31" rx="14" fill="#eaf4ff"/>
  <circle cx="40" cy="44" r="6.5" fill="#1d2b45"/><circle cx="60" cy="44" r="6.5" fill="#1d2b45"/>
  <circle cx="42.5" cy="41.5" r="2.4" fill="#fff"/><circle cx="62.5" cy="41.5" r="2.4" fill="#fff"/>
  <path d="M42 53 Q50 59 58 53" stroke="#1d2b45" stroke-width="3" fill="none" stroke-linecap="round"/>
  <circle cx="30.5" cy="54" r="4" fill="#ff9ec7"/><circle cx="69.5" cy="54" r="4" fill="#ff9ec7"/>
  ${Wardrobe.layers('A', wear)}
</svg>`;
}
function drawLula(wear) {
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <path d="M74 84 Q96 80 90 60" stroke="#d94f93" stroke-width="7" fill="none" stroke-linecap="round"/>
  <ellipse cx="50" cy="86" rx="22" ry="11" fill="#ff8cc6" stroke="#d94f93" stroke-width="3.5"/>
  <path d="M19 42 L22 9 L44 27 Z" fill="#ff8cc6" stroke="#d94f93" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M81 42 L78 9 L56 27 Z" fill="#ff8cc6" stroke="#d94f93" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M25 32 L26 18 L36 27 Z" fill="#ffd6ea"/><path d="M75 32 L74 18 L64 27 Z" fill="#ffd6ea"/>
  <ellipse cx="50" cy="50" rx="35" ry="31" fill="#ff8cc6" stroke="#d94f93" stroke-width="4"/>
  <path d="M68 20 l9 -6 l1 10 z M68 20 l-3 -9 l9 4 z" fill="#ffd23f" stroke="#e0a800" stroke-width="2" stroke-linejoin="round"/>
  <ellipse cx="38" cy="46" rx="6" ry="7.5" fill="#2d2a4a"/><ellipse cx="62" cy="46" rx="6" ry="7.5" fill="#2d2a4a"/>
  <circle cx="40" cy="43" r="2.4" fill="#fff"/><circle cx="64" cy="43" r="2.4" fill="#fff"/>
  <path d="M47 55 L53 55 L50 59 Z" fill="#c93a82"/>
  <path d="M43 61 Q46.5 65 50 61 Q53.5 65 57 61" stroke="#2d2a4a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <g stroke="#c93a82" stroke-width="2" stroke-linecap="round"><line x1="22" y1="55" x2="34" y2="57"/><line x1="22" y1="62" x2="34" y2="60"/><line x1="78" y1="55" x2="66" y2="57"/><line x1="78" y1="62" x2="66" y2="60"/></g>
  <circle cx="28" cy="58" r="4.5" fill="#ffb3d6"/><circle cx="72" cy="58" r="4.5" fill="#ffb3d6"/>
  ${Wardrobe.layers('B', wear)}
</svg>`;
}
function drawCoco(wear) {
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <path d="M70 86 Q94 84 95 64" stroke="#1c7a3b" stroke-width="9" fill="none" stroke-linecap="round"/>
  <path d="M70 86 Q92 84 93 66" stroke="#5cc96f" stroke-width="4" fill="none" stroke-linecap="round"/>
  <ellipse cx="50" cy="86" rx="22" ry="11" fill="#5cc96f" stroke="#1c7a3b" stroke-width="3.5"/>
  <path d="M30 26 L36 9 L45 21 Z M44 20 L51 4 L58 20 Z M56 21 L65 9 L70 26 Z" fill="#ffd23f" stroke="#c99a00" stroke-width="2.5" stroke-linejoin="round"/>
  <rect x="80" y="52" width="14" height="9" rx="4.5" fill="#1c7a3b"/><rect x="6" y="52" width="14" height="9" rx="4.5" fill="#1c7a3b"/>
  <ellipse cx="50" cy="48" rx="34" ry="30" fill="#5cc96f" stroke="#1c7a3b" stroke-width="4"/>
  <ellipse cx="50" cy="61" rx="19" ry="11" fill="#c8f2c2"/>
  <circle cx="39" cy="43" r="6.5" fill="#1d2b45"/><circle cx="61" cy="43" r="6.5" fill="#1d2b45"/>
  <circle cx="41.5" cy="40.5" r="2.4" fill="#fff"/><circle cx="63.5" cy="40.5" r="2.4" fill="#fff"/>
  <circle cx="46" cy="56" r="1.8" fill="#1c7a3b"/><circle cx="54" cy="56" r="1.8" fill="#1c7a3b"/>
  <path d="M42 63 Q50 69 58 63" stroke="#1d2b45" stroke-width="3" fill="none" stroke-linecap="round"/>
  <circle cx="27" cy="55" r="4" fill="#ff9ec7"/><circle cx="73" cy="55" r="4" fill="#ff9ec7"/>
  ${Wardrobe.layers('coco', wear)}
</svg>`;
}
function drawKiwi(wear) {
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <path d="M38 88 L34 97 M38 88 L38 98 M38 88 L42 97 M62 88 L58 97 M62 88 L62 98 M62 88 L66 97" stroke="#ff7a1a" stroke-width="3.5" stroke-linecap="round"/>
  <ellipse cx="13" cy="60" rx="8" ry="14" transform="rotate(20 13 60)" fill="#ffb000" stroke="#c97a00" stroke-width="3"/>
  <ellipse cx="87" cy="60" rx="8" ry="14" transform="rotate(-20 87 60)" fill="#ffb000" stroke="#c97a00" stroke-width="3"/>
  <path d="M50 22 Q42 6 50 3 Q50 12 58 7 Q56 16 50 22 Z" fill="#ffc53d" stroke="#c97a00" stroke-width="2.5" stroke-linejoin="round"/>
  <circle cx="50" cy="56" r="36" fill="#ffc53d" stroke="#c97a00" stroke-width="4"/>
  <ellipse cx="50" cy="72" rx="20" ry="14" fill="#ffe59a"/>
  <circle cx="39" cy="46" r="6.5" fill="#2d2a4a"/><circle cx="61" cy="46" r="6.5" fill="#2d2a4a"/>
  <circle cx="41.5" cy="43.5" r="2.4" fill="#fff"/><circle cx="63.5" cy="43.5" r="2.4" fill="#fff"/>
  <path d="M42 54 L58 54 L50 64 Z" fill="#ff7a1a" stroke="#c94f00" stroke-width="2.5" stroke-linejoin="round"/>
  <circle cx="28" cy="58" r="4.5" fill="#ff9ec7"/><circle cx="72" cy="58" r="4.5" fill="#ff9ec7"/>
  ${Wardrobe.layers('kiwi', wear)}
</svg>`;
}
function titoSVG() { return P.A.svg(); }
function lulaSVG() { return P.B.svg(); }
function houseSVG(c, dark) {
  return `<svg viewBox="0 0 100 100"><path d="M50 8 L94 46 H81 V90 H19 V46 H6 Z" fill="${c}" stroke="${dark}" stroke-width="5" stroke-linejoin="round"/>
  <rect x="39" y="58" width="22" height="32" rx="5" fill="#fff8e1" stroke="${dark}" stroke-width="4"/>
  <path d="M50 46 C44 38 34 44 42 50 L50 56 L58 50 C66 44 56 38 50 46 Z" fill="#fff"/></svg>`;
}
function padSVG() {
  return `<svg viewBox="0 0 100 100"><ellipse cx="50" cy="66" rx="42" ry="20" fill="#7a7a8c"/><ellipse cx="50" cy="60" rx="42" ry="20" fill="#a3a3b8"/>
  <g class="cap"><ellipse cx="50" cy="52" rx="28" ry="13" fill="#b5132b"/><ellipse class="top" cx="50" cy="46" rx="28" ry="13" fill="#e63946"/></g></svg>`;
}
function gateSVG() {
  return `<svg viewBox="0 0 100 100"><g fill="#c47a3a" stroke="#7a4518" stroke-width="3">
  <rect x="10" y="14" width="14" height="78" rx="4"/><rect x="43" y="14" width="14" height="78" rx="4"/><rect x="76" y="14" width="14" height="78" rx="4"/>
  <rect x="4" y="30" width="92" height="12" rx="4"/><rect x="4" y="64" width="92" height="12" rx="4"/></g>
  <circle cx="50" cy="52" r="14" fill="#ffd23f" stroke="#c99a00" stroke-width="3"/><rect x="45" y="50" width="10" height="9" rx="2" fill="#7a4518"/><path d="M46 50 v-4 a4 4 0 0 1 8 0 v4" stroke="#7a4518" stroke-width="2.5" fill="none"/></svg>`;
}
const ICO = { j: '🧺', c: '<span class="cico"><b>👀⭐</b><b>🧺</b></span>', g: '<span class="cico"><b>👀👻</b><b>🔦</b></span>' };
function blkInner(d) { return ICO[d] ? (d === 'j' ? `<span class="jico">${ICO[d]}</span>` : ICO[d]) : arrowSVG(d); }
function arrowSVG(dir) {
  return `<svg viewBox="0 0 40 40" style="transform:rotate(${ROT[dir]}deg)"><path d="M5 15h17V7l14 13-14 13v-8H5z" fill="#fff" stroke="rgba(0,0,0,.25)" stroke-width="2" stroke-linejoin="round"/></svg>`;
}

// Personajes: cada chico elige el suyo en el inicio (◀ ▶). A = izquierda, B = derecha.
// ui = color, oscuro y claro de su lado de la pantalla (paneles, botones).
const CHARS = {
  tito: { name: 'Tito', emo: '🤖', color: '#4da3ff', dark: '#1f5fbf', ui: ['#3b8cff', '#1f5fbf', '#dcebff'], draw: drawTito },
  lula: { name: 'Lula', emo: '🐱', color: '#ff8cc6', dark: '#c93a82', ui: ['#ff5fa8', '#c93a82', '#ffe0ef'], draw: drawLula },
  coco: { name: 'Coco', emo: '🦖', color: '#5cc96f', dark: '#1c7a3b', ui: ['#2fb35a', '#1c7a3b', '#d9f5e1'], draw: drawCoco },
  kiwi: { name: 'Kiwi', emo: '🐤', color: '#ffc53d', dark: '#c97a00', ui: ['#ff9f1c', '#c96f00', '#ffedd2'], draw: drawKiwi }
};
const CHARS_KEY = 'programitos-chars', CHOICE_DEF = { A: 'tito', B: 'lula' };
const CHOICE = (() => {
  try { const c = JSON.parse(localStorage.getItem(CHARS_KEY)); if (c && CHARS[c.A] && CHARS[c.B] && c.A !== c.B) return c; } catch (e) {}
  return Object.assign({}, CHOICE_DEF);
})();
function saveChars() { try { localStorage.setItem(CHARS_KEY, JSON.stringify(CHOICE)); } catch (e) {} }
function applyChars() {
  const r = document.documentElement.style;
  ['A', 'B'].forEach(s => { const [c, d, l] = CHARS[CHOICE[s]].ui, k = s.toLowerCase(); r.setProperty(`--${k}`, c); r.setProperty(`--${k}-dark`, d); r.setProperty(`--${k}-light`, l); });
}
const seatOf = s => ({
  get name() { return CHARS[CHOICE[s]].name; }, get emo() { return CHARS[CHOICE[s]].emo; },
  get color() { return CHARS[CHOICE[s]].color; }, get dark() { return CHARS[CHOICE[s]].dark; },
  svg: () => CHARS[CHOICE[s]].draw(PF.wear[s])
});
const P = { A: seatOf('A'), B: seatOf('B') };
// Los textos dicen "Tito" y "Lula" por el lado (izquierda/derecha): se cambian por los elegidos
const nm = t => String(t).replace(/Tito|Lula/g, m => P[m === 'Tito' ? 'A' : 'B'].name);

/* ---------- Guardado y sesión de la clase ---------- */
// El progreso vence a los 45 minutos de que la pareja empieza (ver session.js). El reloj se puede correr
// desde afuera con window.__skew (milisegundos) para probar sin esperar.
const clockNow = () => Date.now() + (window.__skew || 0);
const SESS = Session.create({ storage: (() => { try { return window.localStorage; } catch (e) { return null; } })(), now: clockNow });
function prefs() { const p = SESS.getPrefs() || {}; return { sound: p.sound !== false, voice: p.voice !== false }; }
function freshSave() { return Object.assign({ unlocked: 0, stars: {}, gems: {}, skipped: {}, custom: null }, prefs()); }
function load() {
  try {
    const d = JSON.parse(SESS.get(SAVE_KEY));
    if (d && d.stars) { d.gems = d.gems || {}; d.skipped = d.skipped || {}; return Object.assign(d, prefs()); }
  } catch (e) {}
  return freshSave();
}
function save() { if (SESS.state().status === 'none') SESS.start(); try { SESS.set(SAVE_KEY, JSON.stringify(S.save)); } catch (e) {} SESS.touch(); }
function savePrefs() { SESS.setPrefs({ sound: S.save.sound, voice: S.save.voice }); }
// ¿Hay algo ganado en la memoria de esta pestaña? (para no "resucitar" lo que otra pestaña borró)
function memProgress() { return Session.isProgress(JSON.stringify(S.save)) || Session.isProgress(JSON.stringify(PF)); }
function resetMemory() { S.save = freshSave(); resetPF(); }
// Monedas y ropero: por personaje (Tito y Lula), compartidos entre 1.º y 2.º. Se borran con el resto del progreso.
const PF_KEY = 'programitos-pf';
const COIN = '<i class="coin"></i>';   // moneda dibujada: el emoji es muy nuevo para las compus viejas
const freshPF = () => ({ coins: { A: 0, B: 0 }, owned: { A: [], B: [] }, wear: { A: {}, B: {} } });
function loadPF() {
  try { const d = JSON.parse(SESS.get(PF_KEY)); if (d && d.coins && d.owned && d.wear) return d; } catch (e) {}
  return freshPF();
}
let PF = loadPF();
function savePF() { if (SESS.state().status === 'none') SESS.start(); try { SESS.set(PF_KEY, JSON.stringify(PF)); } catch (e) {} SESS.touch(); }
function resetPF() { PF = freshPF(); }
// Se llama ANTES de sumar algo al progreso: si no hay sesión se arranca una (y lo de memoria que ya no existe en disco se descarta).
// Si está vencida pero la pareja sigue jugando, no se toca: se borra recién al volver al inicio o con el reloj parado.
function ensureSession() {
  const s = SESS.state();
  if (s.status === 'none') { if (memProgress()) resetMemory(); SESS.start(); }
  return s.status;
}

/* ---------- Sonido (sintetizado) ---------- */
const Snd = {
  ctx: null,
  init() {
    if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; } }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  },
  tone(f, d = .12, type = 'sine', v = .15, delay = 0, to) {
    const c = this.ctx; if (!c) return;
    const t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .01);
    g.gain.exponentialRampToValueAtTime(.001, t + d);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + .05);
  },
  noise(d = .1, v = .2, delay = 0) {
    const c = this.ctx; if (!c) return;
    const b = c.createBuffer(1, c.sampleRate * d, c.sampleRate), data = b.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.value = v;
    s.connect(g).connect(c.destination); s.start(c.currentTime + delay);
  },
  play(n, arg) {
    if (!S.save.sound) return; this.init(); if (!this.ctx) return;
    const T = this.tone.bind(this);
    switch (n) {
      case 'add': T({ u: 660, d: 440, l: 523, r: 587 }[arg] || 600, .12, 'triangle', .2); break;
      case 'rep': T(523, .1, 'square', .08); T(784, .12, 'square', .08, .08); break;
      case 'del': T(400, .15, 'sine', .15, 0, 200); break;
      case 'full': T(200, .2, 'square', .08); break;
      case 'ready': T(784, .1, 'triangle', .2); T(1046, .15, 'triangle', .2, .1); break;
      case 'step': T(arg === 'A' ? 330 : 392, .08, 'sine', .12); T(arg === 'A' ? 494 : 587, .08, 'sine', .1, .06); break;
      case 'star': [988, 1319, 1568, 2093].forEach((f, i) => T(f, .15, 'triangle', .14, i * .06)); break;
      case 'bump': T(160, .35, 'sawtooth', .15, 0, 60); this.noise(.15, .15); break;
      case 'gate': T(300, .5, 'triangle', .15, 0, 900); [1200, 1500].forEach((f, i) => T(f, .2, 'sine', .08, .4 + i * .1)); break;
      case 'press': T(220, .1, 'square', .1); break;
      case 'home': [523, 659, 784].forEach((f, i) => T(f, .15, 'triangle', .16, i * .08)); break;
      case 'tick': T(880, .12, 'sine', .2); break;
      case 'go': T(1320, .3, 'triangle', .22); break;
      case 'fail': [392, 349, 311, 262].forEach((f, i) => T(f, .25, 'triangle', .14, i * .18)); break;
      case 'win': [523, 659, 784, 1046, 784, 1046, 1319].forEach((f, i) => T(f, .2, 'square', .07, i * .12)); [262, 330, 392].forEach(f => T(f, .9, 'triangle', .1, .36)); break;
      case 'clap': this.noise(.12, .5); this.noise(.1, .35, .06); [1046, 1319, 1568, 2093].forEach((f, i) => T(f, .2, 'triangle', .12, .1 + i * .07)); break;
      case 'join': T(arg === 'A' ? 523 : 659, .2, 'triangle', .2); T(arg === 'A' ? 784 : 988, .25, 'triangle', .18, .1); break;
      case 'paint': T(500 + Math.random() * 300, .06, 'triangle', .1); break;
      case 'jump': T(380, .22, 'sine', .16, 0, 900); T(900, .12, 'triangle', .1, .2, 500); break;
      case 'click': T(700, .05, 'sine', .1); break;
      case 'lift': T(620, .06, 'sine', .09, 0, 760); break;
      case 'drop': T(520, .08, 'triangle', .16, 0, 380); T(760, .08, 'triangle', .1, .05); break;
    }
  }
};

/* ---------- Voz: reemplaza la lectura ---------- */
const Voice = {
  v: null,
  pick() {
    if (!window.speechSynthesis) return;
    const vs = speechSynthesis.getVoices();
    this.v = vs.find(v => /es[-_](AR|419|MX|US)/i.test(v.lang)) || vs.find(v => /^es/i.test(v.lang)) || null;
  },
  say(t) {
    if (!S.save.voice || !window.speechSynthesis || !t) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(nm(t).replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, ''));
      u.lang = 'es-AR'; if (this.v) u.voice = this.v; u.rate = .95; u.pitch = 1.15;
      speechSynthesis.speak(u);
    } catch (e) {}
  },
  stop() { try { window.speechSynthesis?.cancel(); } catch (e) {} }
};
if (window.speechSynthesis) { Voice.pick(); speechSynthesis.onvoiceschanged = () => Voice.pick(); }

/* ---------- Estado ---------- */
applyGrade(readGrade());
if (SESS.state().status === 'expired') SESS.wipe();     // una compu que pasa de una clase a otra arranca sin progreso viejo
PF = loadPF();
const S = {
  save: load(), idx: 0, L: null, custom: false, grid: null, cols: 0, rows: 0,
  prog: { A: [], B: [] }, loose: { A: [], B: [] }, ready: { A: false, B: false }, pick: { A: null, B: null }, running: false,
  pos: {}, start: {}, homes: {}, stars: [], pads: [], gates: [], fruits: [], gatesOpen: false,
  got: 0, fails: 0, fast: false, joined: { A: false, B: false }, hf: { A: false, B: false }, sw: { A: false, B: false },
  overlay: null, tuto: null
};
const isPredict = () => S.L.mode === 'predict';
const countOf = p => S.prog[p].reduce((s, it) => s + (it.t === 'rep' ? 1 + it.body.length : 1), 0);
const stepMs = () => S.fast ? 300 : 520;
const worldOf = i => Math.floor(i / PER_WORLD);
// Los mundos desde FREE_FROM (1.º: el arroyo) están abiertos desde el principio: avanzan solos con las estrellas
const lvOpen = i => i <= S.save.unlocked || (worldOf(i) >= FREE_FROM && (i % PER_WORLD === 0 || !!S.save.stars[i - 1] || !!(S.save.skipped || {})[i - 1]));
const workshopOpen = () => S.save.unlocked >= 2 * PER_WORLD;

const parseProg = Engine.parse;

/* ---------- Pantallas ---------- */
function show(id) { $$('.screen').forEach(s => s.classList.toggle('active', s.id === id)); }
function overlay(id) {
  $$('.overlay').forEach(o => o.classList.remove('show'));
  S.overlay = id || null;
  if (id) $('#' + id).classList.add('show');
}
function setWorld(w) { document.body.className = (GRADE === 2 ? 'g2 x' : 'w') + w; }

/* ---------- Inicio: los dos tocan su personaje ---------- */
function initStart() {
  applyChars(); dressStart();
  $$('[data-join]').forEach(b => b.onclick = () => join(b.dataset.join));
  $$('[data-pick]').forEach(b => b.onclick = () => pickChar(b.dataset.pick, +b.dataset.d));
  $$('[data-grade]').forEach(b => b.onclick = () => { Snd.play('click'); switchGrade(+b.dataset.grade); });
  markGrade();
}
// El reloj de la clase arranca cuando los dos se suman; si ya hay una sesión viva no se alarga, se sigue donde estaban
function beginSession() {
  const st = SESS.state().status;
  if (st === 'expired') { SESS.wipe(); resetMemory(); }
  else ensureSession();
  SESS.start(); Idle.slept = false;
}
// Volver al inicio: acá se borra lo vencido, y también lo que otra pestaña borró (no se resucita desde la memoria)
function goStart() {
  overlay(null); Voice.stop(); leaveRace();
  const st = SESS.state().status;
  if (st === 'expired') { SESS.wipe(); resetMemory(); }
  else if (st === 'none' && memProgress()) resetMemory();
  S.L = null; S.duo = null; S.joined = { A: false, B: false }; $$('.join').forEach(b => b.classList.remove('on'));
  document.body.className = GRADE === 2 ? 'g2' : '';
  show('scr-start'); renderStart();
}
// Resumen en vivo del progreso (de los dos grados) y botón 🔄 que solo aparece si hay algo para borrar
function starsOf(key) { try { const d = JSON.parse(SESS.get(key)); return Object.values((d && d.stars) || {}).reduce((a, b) => a + b, 0); } catch (e) { return 0; } }
function dressStart() {
  ['A', 'B'].forEach(p => {
    const b = $('.join-' + p), old = b.querySelector('svg');
    if (old) old.remove();
    b.insertAdjacentHTML('afterbegin', P[p].svg());
  });
}
// Cambiar de personaje con ◀ ▶ (nunca el mismo que el compañero)
function pickChar(s, d) {
  const ids = Object.keys(CHARS), o = s === 'A' ? 'B' : 'A';
  let i = ids.indexOf(CHOICE[s]);
  do { i = (i + d + ids.length) % ids.length; } while (ids[i] === CHOICE[o]);
  CHOICE[s] = ids[i]; saveChars(); applyChars(); dressStart();
  Snd.play('click'); Voice.say('¡' + P[s].name + '!');
}
function renderStart() {
  dressStart();
  $('#sp-coins').innerHTML = ['A', 'B'].map(p => `<span>${COIN}${PF.coins[p]}</span>`).join('');
  const has = SESS.hasProgress(), box = $('#start-prog');
  box.hidden = !has;
  if (has) box.querySelector('.sp-stars').textContent = '⭐ ' + (starsOf('programitos-v2') + starsOf('programitos-v2-g2'));
}
function openReset() { Snd.play('click'); overlay('ov-reset'); Voice.say('¿Empezar de nuevo? Se borran las estrellas.'); }
function resetAll() {
  SESS.wipe(); resetMemory(); S.L = null; Snd.play('del');
  Object.assign(CHOICE, CHOICE_DEF); saveChars(); applyChars();
  goStart();
}
function markGrade() { $$('[data-grade]').forEach(b => b.classList.toggle('on', +b.dataset.grade === GRADE)); }
// Cambiar de grado: otros niveles y otro guardado. El guardado del grado anterior no se toca.
function switchGrade(n) {
  if (n === GRADE) return;
  try { localStorage.setItem(GRADE_KEY, String(n)); } catch (e) {}
  const { sound, voice } = S.save;
  applyGrade(n); S.save = load(); S.save.sound = sound; S.save.voice = voice;   // sonido y voz se mantienen
  S.L = null; S.duo = null;
  markGrade(); syncToggles(); renderStart();
}
function join(p) {
  if (S.joined.A && S.joined.B) return;
  S.joined[p] = !S.joined[p];
  $('.join-' + p).classList.toggle('on', S.joined[p]);
  if (S.joined[p]) Snd.play('join', p); else Snd.play('del');
  if (S.joined.A && S.joined.B) {
    Snd.play('clap'); confetti(60);
    Voice.say('¡Hola Tito y Lula! ¡A programar juntos!');
    setTimeout(() => { S.joined = { A: false, B: false }; $$('.join').forEach(b => b.classList.remove('on')); beginSession(); openMap(); }, 900);
  } else if (S.joined[p]) Voice.say(p === 'A' ? '¡Hola Tito! ¿Y Lula?' : '¡Hola Lula! ¿Y Tito?');
}

/* ---------- Mapa ---------- */
function openMap() {
  if (SESS.state().status === 'none' && memProgress()) resetMemory();      // otra pestaña borró el progreso
  leaveRace(); overlay(null); show('scr-map'); Voice.stop(); setWorld(Math.min(WORLDS.length - 1, worldOf(S.save.unlocked))); S.duo = null;
  const box = $('#levels'); box.innerHTML = '';
  WORLDS.forEach((W, w) => {
    const row = document.createElement('div');
    const wLocked = !lvOpen(w * PER_WORLD);
    row.className = 'world' + (wLocked ? ' locked' : '');
    row.innerHTML = `<div class="w-ico" title="${W.name}">${W.emoji}</div><div class="w-levels"></div>`;
    for (let i = w * PER_WORLD; i < (w + 1) * PER_WORLD && i < LEVELS.length; i++) {
      const L = LEVELS[i], b = document.createElement('button');
      const st = S.save.stars[i] || 0, locked = !lvOpen(i);
      b.className = 'lv' + (st ? ' done' : '') + (!locked && !st && (w >= FREE_FROM ? true : i === S.save.unlocked) ? ' current' : '');
      b.disabled = locked;
      const tag = L.mode === 'predict' ? '🤔' : L.pre ? '🐛' : '';
      const gem = L.par ? `<span class="gem-m${S.save.gems && S.save.gems[i] ? '' : ' no'}">💎</span>` : '';
      b.innerHTML = locked ? '<span class="lock">🔒</span>' :
        `<span class="n">${i + 1}</span><span class="st">${'⭐'.repeat(st)}<i>${'⭐'.repeat(3 - st)}</i>${gem}</span>${tag ? `<span class="tag">${tag}</span>` : ''}`;
      b.onclick = () => { Snd.play('click'); startLevel(i); };
      row.querySelector('.w-levels').appendChild(b);
    }
    box.appendChild(row);
  });
  $('#btn-workshop').classList.toggle('locked', !workshopOpen());
}

/* ---------- Paneles ---------- */
function buildPanel(p) {
  const el = $('#panel-' + p), isA = p === 'A';
  const k = isA ? { u: 'W', l: 'A', d: 'S', r: 'D', j: 'F', rep: 'R', h: 'T', c: 'G', g: 'V', back: 'Q', ready: 'E' }
                : { u: '↑', l: '←', d: '↓', r: '→', j: 'O', rep: 'Shift', h: 'P', c: 'L', g: 'K', back: '⌫', ready: 'Enter' };
  el.innerHTML = `
    <div class="p-head"><div class="avatar">${P[p].svg()}</div><div class="order" id="order-${p}"></div><div class="coin-ct" id="coin-${p}"></div>
      <div class="p-actions">
        <button class="act" data-act="back" title="Borrar el último">⌫<span class="key">${k.back}</span></button>
        <button class="act" data-act="clear" title="Borrar todo">🗑️</button>
      </div></div>
    <div class="p-main">
      <div class="palette">
        <button class="pal up d-u" data-act="u">${arrowSVG('u')}<span class="key">${k.u}</span></button>
        <button class="pal down d-d" data-act="d">${arrowSVG('d')}<span class="key">${k.d}</span></button>
        <button class="pal left d-l" data-act="l">${arrowSVG('l')}<span class="key">${k.l}</span></button>
        <button class="pal right d-r" data-act="r">${arrowSVG('r')}<span class="key">${k.r}</span></button>
        <button class="pal jp" data-act="j"><span class="jico">🧺</span><span class="key">${k.j}</span></button>
        <button class="pal rp" data-act="rep"><span class="rp-txt">🔁</span><span class="key">${k.rep}</span></button>
        <button class="pal hp" data-act="h" title="Repetir hasta la casita"><span class="rp-txt">🔁🏠</span><span class="key">${k.h}</span></button>
        <button class="pal cp" data-act="c" title="Si hay estrella, recoger">${ICO.c}<span class="key">${k.c}</span></button>
        <button class="pal gp" data-act="g" title="Si hay fantasma, alumbrar">${ICO.g}<span class="key">${k.g}</span></button>
      </div>
      <div class="prog" id="prog-${p}"></div>
    </div>
    <div class="predict">${FRUITS[p].map((f, i) => `<button class="pick-btn" data-pick="${i}">${f}</button>`).join('')}</div>
    <button class="ready" data-act="ready"><span class="ready-txt">▶</span><span class="key">${k.ready}</span></button>`;
  el.onclick = e => {
    const b = e.target.closest('button'); if (!b || isBusy(p) || S.overlay) return;
    if (b.dataset.act) return act(p, b.dataset.act);
    if (b.dataset.pick !== undefined) return pick(p, +b.dataset.pick);
    if (isPredict()) return;
    const s = +b.dataset.s;
    if (b.dataset.rm !== undefined) return stepRep(p, s, +b.dataset.rm, -1);
    if (b.dataset.rp !== undefined) return stepRep(p, s, +b.dataset.rp, 1);
    if (b.dataset.rclose !== undefined) return closeRep(p, s, +b.dataset.rclose);
    if (b.dataset.n !== undefined) return cycleRep(p, s, +b.dataset.n);
    // Tocar un bloque puesto no hace nada: para sacarlo se arrastra afuera o se usa ⌫
  };
}

// En la carrera cada chico corre por su cuenta: ocupado es solo el que está corriendo
const isBusy = p => S.race ? !!S.race.busy[p] : S.running;
function act(p, a) {
  if (isBusy(p) || S.overlay || (WS && WS.dragging(p))) return;
  if (a === 'ready') return S.race ? raceGo(p) : toggleReady(p);
  if (isPredict()) return;
  const prog = S.prog[p], last = prog[prog.length - 1];
  const openRep = last && last.t === 'rep' && last.open ? last : null;
  unready(p);
  if (DIRS[a] || ATOMS.includes(a)) {
    if (!S.L.tools.includes(a)) return;
    if (countOf(p) >= S.L.max) return full(p);
    if (openRep) { openRep.body.push(a); S.flash = { p, s: 0, i: prog.length - 1, j: openRep.body.length - 1 }; if (openRep.body.length >= Workspace.MAX_BODY) openRep.open = false; }
    else { prog.push({ t: 'm', d: a }); S.flash = { p, s: 0, i: prog.length - 1 }; }
    Snd.play('add', a); pressFx(p, a);
  } else if (a === 'rep' || a === 'h') {
    if (!S.L.tools.includes(a)) return;
    if (openRep) { openRep.open = false; Snd.play('ready'); }
    else {
      if (countOf(p) >= S.L.max) return full(p);
      prog.push(a === 'h' ? { t: 'rep', u: true, n: 2, body: [], open: true } : { t: 'rep', n: 2, body: [], open: true });
      S.flash = { p, s: 0, i: prog.length - 1 }; Snd.play('rep');
      Voice.say(a === 'h' ? 'Poné adentro lo que se repite hasta llegar a la casita.' : 'Poné adentro lo que se repite.');
    }
  } else if (a === 'rep-' || a === 'rep+') {                  // teclado: menos / más veces en el último repetir
    let i = prog.length - 1; while (i >= 0 && !(prog[i].t === 'rep' && !prog[i].u)) i--;
    if (i >= 0) stepRep(p, 0, i, a === 'rep+' ? 1 : -1);
    return;
  } else if (a === 'back') {
    if (!last) return;
    if (last.t === 'rep' && last.body.length) { last.body.pop(); last.open = true; }
    else prog.pop();
    Snd.play('del');
  } else if (a === 'clear') {
    if (!prog.length && !S.loose[p].length) return;
    S.prog[p] = []; S.loose[p] = []; Snd.play('del');
  }
  tutoDone(p, a);
  renderProg(p);
}
function pressFx(p, a) {
  const b = $(`#panel-${p} [data-act="${a}"]`); if (!b) return;
  b.classList.add('press'); setTimeout(() => b.classList.remove('press'), 120);
}
function full(p) {
  Snd.play('full');
  const pr = $('#prog-' + p); pr.style.borderColor = '#e63946'; setTimeout(() => pr.style.borderColor = '', 400);
}
// Pila s de un chico: 0 = la del ▶, k = la suelta k
const stackOf = (p, s) => s === 0 ? S.prog[p] : (S.loose[p][s - 1] || {}).items || [];
function cycleRep(p, s, i) {
  const it = stackOf(p, s)[i]; if (!it) return;
  it.n = it.n >= 9 ? 2 : it.n + 1; unready(p);
  Snd.play('add', 'u'); tutoDone(p, 'repn'); renderProg(p);
}
// Botones − / + del repetir: cambian cuántas veces repite (de 2 a 9) y lo dicen en voz alta
function stepRep(p, s, i, k) {
  const it = stackOf(p, s)[i]; if (!it || it.u) return;
  const n = Math.max(2, Math.min(9, it.n + k));
  if (n === it.n) return Snd.play('full');
  it.n = n; unready(p); Snd.play('add', k > 0 ? 'u' : 'd'); tutoDone(p, 'repn'); Voice.say(n + ' veces'); renderProg(p);
}
// Botón ✔ al pie de un repetir abierto: lo que se agregue después va afuera
function closeRep(p, s, i) {
  const it = stackOf(p, s)[i]; if (!it || it.t !== 'rep') return;
  it.open = false; unready(p); Snd.play('ready'); renderProg(p);
}
// Vista previa: lo de adentro, repetido n veces, en chiquito
const MINI = { j: '🧺', c: '👀', g: '🔦' };
function repPreview(it) {
  if (!it.body.length) return '';
  const one = it.body.map(d => `<span class="mini">${MINI[d] || arrowSVG(d)}</span>`).join('');
  // El "hasta la casita" muestra su cuerpo una vez y puntitos hacia la casa
  if (it.u) return `<span class="rep-prev">${one}<span class="more">…🏠</span></span>`;
  return '<span class="rep-prev">' + Array.from({ length: it.n }, () => one).join('<span class="sep"></span>') + '</span>';
}
function pick(p, i) {
  if (!isPredict()) return;
  S.pick[p] = i; unready(p); Snd.play('add', 'r');
  $$(`#panel-${p} .pick-btn`).forEach((b, k) => b.classList.toggle('on', k === i));
  S.fruits.filter(f => f.p === p).forEach(f => { f.el.classList.toggle('pick', f.i === i); f.el.classList.toggle('dim', f.i !== i); });
  tutoDone(p, 'pick'); renderProg(p);
}
// Una pila: bloques sueltos y repetir con boca (s = número de pila; -1 = lo que se lleva en la mano)
function stackHTML(items, s, ro) {
  ro = ro || '';
  return items.map((it, i) => {
    if (it.t === 'm') return `<button class="blk d-${it.d}${ro}" data-s="${s}" data-i="${i}">${blkInner(it.d)}</button>`;
    return `<div class="rep${it.open ? ' open' : ''}${it.u ? ' until' : ''}" data-s="${s}" data-ri="${i}"><div class="rep-head"><span class="rep-ico">🔁</span>` +
      (it.u ? '<span class="rep-home">🏠</span>' : `<button class="rep-m" data-s="${s}" data-rm="${i}" title="Z ,">−</button><button class="rep-n" data-s="${s}" data-n="${i}">${it.n}</button><button class="rep-p" data-s="${s}" data-rp="${i}" title="X .">+</button>`) +
      '</div><div class="rep-body">' + it.body.map((d, j) => `<button class="blk d-${d}${ro}" data-s="${s}" data-i="${i}" data-j="${j}">${blkInner(d)}</button>`).join('') +
      '</div><div class="rep-foot">' + (it.open && it.body.length ? `<button class="rep-close" data-s="${s}" data-rclose="${i}">✔</button>` : repPreview(it)) + '</div></div>';
  }).join('');
}
function renderProg(p) {
  const prog = S.prog[p], max = S.L.max, n = countOf(p), ro = isPredict() ? ' ro' : '';
  const dots = isPredict() ? '' : `<span class="dots">${'●'.repeat(Math.min(n, 14))}<i>${'●'.repeat(Math.max(0, Math.min(max, 14) - n))}</i></span>`;
  const gem = !isPredict() && S.L.par ? `<span class="gem" title="Con ${S.L.par[p]} bloques o menos, ¡hay 💎!">💎 ${S.L.par[p]}</span>` : '';
  const last0 = prog[prog.length - 1];
  // Pila del ▶ (la única que corre) y, al lado, las sueltas: se ven apagadas y no cuentan
  let h = `<div class="ws-canvas"><div class="stack hat-stack" data-s="0" style="left:${Workspace.HAT.x}px;top:${Workspace.HAT.y}px"><div class="hat"><span class="hat-go">▶</span>${dots}${gem}</div>` + stackHTML(prog, 0, ro) +
    (!isPredict() && n < max && !(last0 && last0.t === 'rep' && last0.open) ? '<span class="slot"></span>' : '') + '</div>';
  S.loose[p].forEach((st, k) => { h += `<div class="stack loose" data-s="${k + 1}" style="left:${st.x}px;top:${st.y}px">${stackHTML(st.items, k + 1, ro)}</div>`; });
  WS.paint(p, h + '</div>');
  if (S.flash && S.flash.p === p) {
    const f = S.flash; S.flash = null;
    const q = `#prog-${p} [data-s="${f.s}"]`;
    const el = $(f.j !== undefined ? `${q}.blk[data-i="${f.i}"][data-j="${f.j}"]` : `${q}.blk[data-i="${f.i}"]:not([data-j]), #prog-${p} .rep[data-s="${f.s}"][data-ri="${f.i}"]`);
    if (el) el.classList.add('dropped');
  }
  const last = prog[prog.length - 1], open = last && last.t === 'rep' && last.open;
  [['.pal.rp', '🔁'], ['.pal.hp', '🔁🏠']].forEach(([sel, ico]) => {
    const b = $(`#panel-${p} ${sel}`);
    b.classList.toggle('closing', !!open);
    b.querySelector('.rp-txt').textContent = open ? '✔️' : ico;
  });
  $(`#panel-${p} .ready`).disabled = isBusy(p) || (isPredict() ? S.pick[p] === null : n === 0);
  placeTuto(p);
}
// Herramientas del nivel en una columna al costado del área; si no entran a lo alto, pasan a dos columnas
const PAL_ACTS = ['u', 'd', 'l', 'r', 'j', 'rep', 'h', 'c', 'g'];
function fitTools(p) {
  const main = $(`#panel-${p} .p-main`), tb = $(`#panel-${p} .palette`); if (!main || !S.L || !main.clientHeight) return;
  const n = S.L.tools.filter(t => PAL_ACTS.includes(t)).length || 1, cs = getComputedStyle(tb);
  const pb = parseFloat(cs.getPropertyValue('--pb')) || 44, gap = parseFloat(cs.getPropertyValue('--pg')) || 4;
  tb.style.setProperty('--trows', Math.max(1, Math.min(n, Math.floor((main.clientHeight + gap) / (pb + gap)))));
}
function setTools() {
  for (const p of ['A', 'B']) {
    PAL_ACTS.forEach(d => $(`#panel-${p} [data-act="${d}"]`).classList.toggle('hide', !S.L.tools.includes(d)));
    $('#panel-' + p).classList.toggle('mode-predict', isPredict());
    $$(`#panel-${p} .pick-btn`).forEach(b => b.classList.remove('on'));
    const first = (S.L.first || 'A') === p, coop = S.L.map.some(r => r.includes('o'));
    $('#order-' + p).textContent = coop ? (first ? '1️⃣' : '2️⃣') : '';
  }
  ['A', 'B'].forEach(fitTools);
}

/* ---------- Arrastrar y soltar: el área de trabajo vive en workspace.js ---------- */
let WS = null;                                         // se arma en init(), cuando ya existen los paneles
function attachWorkspace() {
  WS = Workspace.attach({
    S,
    busy: isBusy,                                      // en la carrera, por chico
    active: () => !S.overlay && !!S.L && $('#scr-game').classList.contains('active'),
    predict: isPredict,
    hasTool: a => S.L.tools.includes(a),
    max: () => S.L.max,
    html: stackHTML,
    render: renderProg,
    touched: unready,
    sound: n => Snd.play(n),
    full, done: tutoDone, say: Voice.say.bind(Voice),
    flash: f => { S.flash = f; }
  });
}

/* ---------- Manito guía ---------- */
function tutoTarget(p, step) {
  const panel = '#panel-' + p;
  return { r: `${panel} [data-act="r"]`, ready: `${panel} .ready`, pick: `${panel} .pick-btn`, rep: `${panel} .pal.rp`, j: `${panel} [data-act="j"]`,
    h: `${panel} .pal.hp`, c: `${panel} .pal.cp`, g: `${panel} .pal.gp`,
    repn: `${panel} .rep-n`, blk: `${panel} .prog .blk` }[step];
}
function placeTuto(p) {
  $$(`.tuto-hand[data-p="${p}"]`).forEach(h => h.remove());
  if (!S.tuto || S.running) return;
  const step = S.tuto[p][0]; if (!step) return;
  const t = $(tutoTarget(p, step)); if (!t) return;
  const panel = $('#panel-' + p), pr = panel.getBoundingClientRect(), br = t.getBoundingClientRect();
  if (!br.width) return;
  const h = document.createElement('div'); h.className = 'tuto-hand'; h.dataset.p = p; h.textContent = '👆';
  h.style.left = (br.left - pr.left + br.width / 2) + 'px'; h.style.top = (br.top - pr.top + br.height * .55) + 'px';
  panel.appendChild(h);
}
function tutoDone(p, step) {
  if (!S.tuto || S.tuto[p][0] !== step) return;
  S.tuto[p].shift(); placeTuto(p);
}

/* ---------- Listo (los dos tienen que apretar) ---------- */
function toggleReady(p) {
  if (isPredict() ? S.pick[p] === null : !countOf(p)) return;
  S.ready[p] = !S.ready[p];
  const b = $(`#panel-${p} .ready`);
  b.classList.toggle('on', S.ready[p]);
  b.querySelector('.ready-txt').textContent = S.ready[p] ? '✅' : '▶';
  if (S.ready[p]) {
    Snd.play('ready'); tutoDone(p, 'ready');
    const o = p === 'A' ? 'B' : 'A';
    if (S.ready[o]) run();
    else { setBubble(`✅ ⏳ ${P[o].emo}`); Voice.say(`¡Esperando a ${P[o].name}!`); }
  } else Snd.play('del');
}
function unready(p) {
  S.ready[p] = false;
  const b = $(`#panel-${p} .ready`); b.classList.remove('on'); b.querySelector('.ready-txt').textContent = '▶';
}

/* ---------- Nivel ---------- */
function startLevel(i, customL) {
  leaveRace();
  if (!customL) { S.duo = null; ensureSession(); }
  S.custom = !!customL; S.idx = i; S.L = customL || LEVELS[i]; S.fails = 0; S.ran = false;
  S.prog = { A: parseProg(S.L.pre?.A), B: parseProg(S.L.pre?.B) }; S.loose = { A: [], B: [] };
  S.ready = { A: false, B: false }; S.pick = { A: null, B: null };
  S.tuto = !S.custom && TUTO[i] ? { A: [...TUTO[i]], B: [...TUTO[i]] } : null;
  overlay(null); show('scr-game'); setWorld(S.custom ? 0 : worldOf(i));
  $('#lvl-num').textContent = S.custom ? '🛠️' : i + 1;
  $('#lvl-world').textContent = S.custom ? '' : WORLDS[worldOf(i)].emoji;
  $('#btn-hint').classList.remove('glow');
  setTools(); parseLevel(); renderBoard();
  ['A', 'B'].forEach(p => { unready(p); renderProg(p); });
  dressPanels(); setBubble(S.L.text);
  setTimeout(() => { Voice.say(S.L.say || S.L.text); ['A', 'B'].forEach(placeTuto); }, 250);
}
function setBubble(t) { $('#bubble-text').textContent = t; }
function parseLevel() {
  const m = Engine.parseMap(S.L.map);
  S.map = m; S.rows = m.rows; S.cols = m.cols; S.grid = m.grid;
  S.stars = m.stars.map(s => ({ ...s })); S.pads = m.pads.map(s => ({ ...s })); S.gates = m.gates.map(s => ({ ...s })); S.boxes = m.boxes.map(s => ({ ...s }));
  S.start = m.start; S.homes = { ...m.homes };
  // Casitas que se mueven: para la pista y para saber hacia dónde mira, vale la primera posible
  for (const p of ['A', 'B']) if (S.L.houses && S.L.houses[p]) { const [x, y] = S.L.houses[p][0]; S.homes[p] = { x, y }; }
}
const cellAt = (x, y) => Engine.cellAt(S.map, x, y);
const blocked = (x, y, gatesOpen) => Engine.blocked(S.map, x, y, gatesOpen);
function hash(x, y) { return (x * 7 + y * 13 + S.idx * 3) % 5; }

function ent(cls, x, y, inner) {
  const e = document.createElement('div'); e.className = 'ent ' + cls;
  e.style.setProperty('--x', x); e.style.setProperty('--y', y); e.innerHTML = inner; $('#board').appendChild(e); return e;
}
const key = (x, y) => x + ',' + y;
function renderBoard() {
  const b = $('#board'), th = THEMES[S.custom ? 0 : worldOf(S.idx)];
  let html = '';
  S.grid.forEach((row, y) => row.forEach((c, x) => {
    const inner = c === '#' ? th.trees[hash(x, y)] : c === 'R' ? '🪨' : c === 'f' ? `<span class="flower">${th.deco[hash(x, y)]}</span>` : '';
    html += `<div class="tile ${c === '~' ? 'water' : 'g' + ((x + y) % 2)}" style="--x:${x};--y:${y}">${inner}</div>`;
  }));
  b.innerHTML = html;
  S.cands = {}; S.dyn = []; S.starEl = {};
  for (const p of ['A', 'B']) {
    if (!S.homes[p]) continue;
    const cands = S.L.houses && S.L.houses[p];
    // Casita que se mueve: se dibujan punteadas todas las posibles y la de verdad queda escondida hasta que arranca
    if (cands) S.cands[p] = cands.map(([x, y]) => ent('home cand', x, y, houseSVG(P[p].color, P[p].dark)));
    S.homes[p].el = ent('home' + (cands ? ' hide' : ''), S.homes[p].x, S.homes[p].y, houseSVG(P[p].color, P[p].dark));
  }
  S.pads.forEach(pd => pd.el = ent('pad', pd.x, pd.y, padSVG()));
  S.gates.forEach(g => g.el = ent('gate', g.x, g.y, gateSVG()));
  S.boxes.forEach(bx => bx.el = ent('box', bx.x, bx.y, '<span class="bx">🎁</span>'));
  S.stars.forEach(s => s.el = S.starEl[key(s.x, s.y)] = ent('star', s.x, s.y, '⭐'));
  S.fruits = [];
  if (isPredict()) for (const p of ['A', 'B']) S.L.opts[p].forEach(([x, y], i) => S.fruits.push({ p, i, x, y, el: ent('fruit f' + p, x, y, FRUITS[p][i]) }));
  for (const p of ['A', 'B']) {
    const r = ent('robot r-' + p, 0, 0, `<div class="sprite"><div class="flip">${P[p].svg()}</div></div><div class="fx"></div>`);
    S.pos[p] = { el: r };
  }
  resetRun();
  sizeBoard();
}
function sizeBoard() {
  if (!S.L || !$('#scr-game').classList.contains('active')) return;
  fitBoard($('#board'), $('#board-wrap'), S.cols, S.rows);
}
function fitBoard(b, w, cols, rows) {
  const cell = Math.max(30, Math.min(120, Math.floor(Math.min((w.clientWidth - 24) / cols, (w.clientHeight - 24) / rows))));
  b.style.setProperty('--cell', cell + 'px');
  b.style.width = cell * cols + 'px'; b.style.height = cell * rows + 'px';
}
// Huella del ropero: queda en la casilla que el personaje deja atrás
function dropTrail(p) {
  const it = Wardrobe.BY_ID[PF.wear[p].trail]; if (!it) return;
  const r = S.pos[p], e = document.createElement('div');
  e.className = 'ent trail'; e.dataset.p = p; e.textContent = it.emoji;
  e.style.setProperty('--x', r.x); e.style.setProperty('--y', r.y);
  $('#board').appendChild(e);
}
function placeRobot(p, x, y) {
  const r = S.pos[p]; r.x = x; r.y = y;
  r.el.style.setProperty('--x', x); r.el.style.setProperty('--y', y);
}
function initialLeft(p) {
  if (S.homes[p]) return S.homes[p].x < S.start[p].x;
  const firstH = Engine.flatten(S.prog[p]).find(s => s.d === 'l' || s.d === 'r');
  return firstH ? firstH.d === 'l' : S.start[p].x > S.cols / 2;
}
function resetRun() {
  for (const p of ['A', 'B']) {
    const r = S.pos[p]; r.el.style.transition = 'none';
    placeRobot(p, S.start[p].x, S.start[p].y);
    r.face = initialLeft(p) ? 'l' : 'r';
    r.el.className = 'ent robot r-' + p + (r.face === 'l' ? ' left' : '');
    void r.el.offsetWidth; r.el.style.transition = '';
    const h = S.homes[p];
    if (h && h.el) h.el.classList.remove('glow');
    // Vuelven las casitas punteadas y la de verdad se esconde
    if (S.cands && S.cands[p]) {
      const [cx, cy] = S.L.houses[p][0]; h.x = cx; h.y = cy;
      S.cands[p].forEach(c => c.classList.remove('hide')); h.el.classList.add('hide');
      h.el.style.setProperty('--x', cx); h.el.style.setProperty('--y', cy);
    }
  }
  // Cofres cerrados otra vez: lo que había adentro (estrella, fantasma, humito) desaparece
  (S.dyn || []).forEach(e => e.remove()); S.dyn = [];
  Object.keys(S.starEl || {}).forEach(k => { if (!S.stars.some(s => key(s.x, s.y) === k)) delete S.starEl[k]; });
  S.boxes.forEach(bx => bx.el.classList.remove('open'));
  S.stars.forEach(s => s.el.classList.remove('got'));
  S.pads.forEach(pd => pd.el.classList.remove('on'));
  S.gates.forEach(g => g.el.classList.remove('open'));
  $$('#board .foot, #board .trail').forEach(f => f.remove());
  $$('.panel').forEach(p => p.classList.remove('active', 'locked'));
}

/* ---------- Ejecución: el motor (engine.js) suelta eventos y acá se animan ---------- */
function markRun(p, st) {
  $$(`#prog-${p} .run`).forEach(e => e.classList.remove('run'));
  $$(`#prog-${p} .rep`).forEach(e => e.removeAttribute('data-iter'));
  if (!st) return;
  const sel = st.j === undefined ? `#prog-${p} [data-s="0"][data-i="${st.i}"]` : `#prog-${p} [data-s="0"][data-i="${st.i}"][data-j="${st.j}"]`;
  const el = $(sel); if (el) el.classList.add('run');
  if (st.j !== undefined) {
    const rep = $(`#prog-${p} [data-s="0"][data-ri="${st.i}"]`);
    if (rep) { rep.classList.add('run'); rep.dataset.iter = st.u ? `${st.k + 1}` : `${st.k + 1}/${st.n}`; }
  }
}
function fx(p, emoji) {
  const f = S.pos[p].el.querySelector('.fx');
  f.textContent = emoji; f.classList.remove('show'); void f.offsetWidth; f.classList.add('show');
}

async function run() {
  if (S.running) return;
  S.running = true; Voice.stop(); WS.cancelAll();
  $$('.tuto-hand').forEach(h => h.remove());
  resetRun();
  $$('.panel').forEach(p => p.classList.add('locked'));
  // La variante la elige el motor: si algún programa falla en alguna, juega esa (así no se gana de casualidad)
  S.W = Engine.world(S.L, Engine.pickVariant(S.L, S.prog, { pick: S.pick }));
  await countdown(S.ran);                  // 3-2-1 solo la primera vez; al reintentar, un "¡YA!" cortito
  S.ran = true;
  await shuffleHouses();
  $('#board').style.setProperty('--step', (stepMs() * .85) / 1000 + 's');
  for (const p of Engine.order(S.L)) {
    $$('.panel').forEach(el => el.classList.toggle('active', el.dataset.p === p));
    setBubble(P[p].emo + ' 👣');
    const res = await runRobot(p);
    markRun(p, null);
    if (!res.ok) return fail(p, res.reason);
    await sleep(250);
  }
  if (S.L.need && S.W.total && S.W.got < S.W.total) return fail('A', 'stars');
  win();
}
async function countdown(short) {
  overlay('ov-count'); const n = $('#count-num');
  for (const t of short ? ['¡YA!'] : ['3', '2', '1', '¡YA!']) {
    n.textContent = t; n.classList.remove('go'); void n.offsetWidth; n.classList.add('go');
    Snd.play(t === '¡YA!' ? 'go' : 'tick');
    await sleep(t === '¡YA!' ? 450 : 550);
  }
  overlay(null);
}
// Las casitas punteadas "barajan": la de verdad salta entre los lugares posibles y se queda en uno (~1,2 s)
async function shuffleHouses() {
  const ps = ['A', 'B'].filter(p => S.cands && S.cands[p]); if (!ps.length) return;
  const steps = 4, last = {};
  ps.forEach(p => { S.cands[p].forEach(c => c.classList.add('hide')); S.homes[p].el.classList.remove('hide'); last[p] = -1; });
  for (let n = 0; n < steps; n++) {
    ps.forEach(p => {
      const list = S.L.houses[p];
      let t;
      if (n === steps - 1) t = S.W.homes[p];
      else { let i; do i = Math.floor(Math.random() * list.length); while (list.length > 1 && i === last[p]); last[p] = i; t = { x: list[i][0], y: list[i][1] }; }
      S.homes[p].el.style.setProperty('--x', t.x); S.homes[p].el.style.setProperty('--y', t.y);
    });
    Snd.play('jump'); await sleep(300);
  }
  ps.forEach(p => { S.homes[p].x = S.W.homes[p].x; S.homes[p].y = S.W.homes[p].y; });
}
function openBox(ev) {
  const bx = S.boxes.find(b => b.x === ev.x && b.y === ev.y); if (bx) bx.el.classList.add('open');
  if (ev.what === 'star') { const el = ent('star', ev.x, ev.y, '⭐'); S.dyn.push(el); S.starEl[key(ev.x, ev.y)] = el; }
  else if (ev.what === 'ghost') S.dyn.push(ent('spook', ev.x, ev.y, '<span class="gh">👻</span>'));
  else S.dyn.push(ent('puff', ev.x, ev.y, '<span class="gh">💨</span>'));
}
const spookAt = (x, y) => S.dyn.find(e => e.classList.contains('spook') && +e.style.getPropertyValue('--x') === x && +e.style.getPropertyValue('--y') === y);
async function runRobot(p, w) {
  w = w || S.W; const R = S.race;
  const r = S.pos[p];
  const tgt = isPredict() ? S.L.opts[p][S.pick[p]] : null;
  const face = dir => { const dx = DIRS[dir][0]; if (dx) r.el.classList.toggle('left', dx < 0); };
  const hop = cls => { r.el.classList.remove('hop', 'jump', 'bump'); void r.el.offsetWidth; r.el.classList.add(cls); };
  for (const ev of Engine.run(w, p, S.prog[p], { target: tgt ? { x: tgt[0], y: tgt[1] } : null })) {
    if (R && S.race !== R) return { ok: false, reason: 'abort' };       // se fueron de la carrera en medio de la corrida
    switch (ev.e) {
      case 'op': markRun(p, ev); if (ev.d === 'j') hop('hop'); break;
      case 'cond':                                  // 👀 el robot "mira" y dice si sí (✔) o no (✖)
        if (ev.c === 'h') { $$(`#prog-${p} .run`).forEach(e => e.classList.remove('run')); const rp = $(`#prog-${p} [data-s="0"][data-ri="${ev.i}"]`); if (rp) { rp.classList.add('run'); rp.dataset.iter = `${ev.k + 1}`; } }
        fx(p, ev.yes ? '👀✔' : '👀✖'); Snd.play('tick'); await sleep(ev.c === 'h' ? 260 : (S.fast ? 260 : 380)); break;
      case 'star':
        S.starEl[key(ev.x, ev.y)]?.classList.add('got'); Snd.play('star');
        if (!ev.auto) { fx(p, '⭐'); await sleep(stepMs()); }
        break;
      case 'light': { const sp = spookAt(ev.x, ev.y); if (sp) sp.classList.add('lit'); Snd.play('ready'); fx(p, '🔦'); await sleep(S.fast ? 260 : 400); break; }
      case 'bump':
        face(ev.dir); r.el.classList.remove('hop', 'jump'); void r.el.offsetWidth; r.el.classList.add('bump');
        Snd.play('bump'); fx(p, '💫'); await sleep(600); r.el.classList.add('dizzy'); break;
      case 'move':
        face(ev.dir); hop('hop'); dropTrail(p); placeRobot(p, ev.x, ev.y); Snd.play('step', p); await sleep(stepMs()); break;
      case 'box': openBox(ev); Snd.play(ev.what === 'star' ? 'ready' : ev.what === 'ghost' ? 'full' : 'click'); await sleep(S.fast ? 220 : 340); break;
      case 'pad':
        S.pads.forEach(pd => pd.el.classList.add('on')); Snd.play('press'); await sleep(150);
        S.gates.forEach(g => g.el.classList.add('open')); Snd.play('gate'); fx(p, '✨'); await sleep(400); break;
      case 'home':
        if (R && S.L.need && w.stars.some(st => (st.x < Race.LANE ? 'A' : 'B') === p && !st.got)) {      // carrera: faltó su estrella
          r.el.classList.remove('hop', 'jump'); r.el.classList.add('sad'); fx(p, '⭐'); return { ok: false, reason: 'stars' };
        }
        r.el.classList.remove('hop', 'jump');
        S.homes[p]?.el.classList.add('glow'); r.el.classList.add('dance'); Snd.play('home'); fx(p, '❤️');
        return { ok: true };
      case 'fail':
        if (ev.reason === 'empty') { Snd.play('bump'); fx(p, '❓'); await sleep(600); r.el.classList.add('dizzy'); }
        else if (ev.reason === 'loop') { fx(p, '🌀'); Snd.play('bump'); await sleep(600); r.el.classList.add('dizzy'); }
        else if (ev.reason === 'ghost') { fx(p, '👻'); Snd.play('bump'); await sleep(600); r.el.classList.add('dizzy'); }
        else if (ev.reason === 'nohome' || ev.reason === 'guess') { r.el.classList.remove('hop', 'jump'); r.el.classList.add('sad'); fx(p, '❓'); }
        return { ok: false, reason: ev.reason };
    }
  }
  return { ok: false, reason: 'nohome' };
}

/* ---------- Resultado ---------- */
function fail(p, reason) {
  S.running = false; S.fails++;
  const n = P[p].name;
  const why = { bump: '💥', edge: '🚫', water: '💦', gate: '🔒', nohome: '🏠 ❓', guess: `${FRUITS[p][S.pick[p]] || ''} ❌`, stars: '⭐ ❓', empty: '🧺 ❓', loop: '🌀 🏠 ❓', ghost: '👻 😱' }[reason] || '💥';
  const say = {
    bump: `¡Ups! ${n} se chocó. ¡Prueben otra vez!`,
    edge: `¡Ups! ${n} se quiso salir del mapa.`,
    water: `¡Splash! ${n} se cayó al agua.`,
    gate: '¡La puerta está cerrada! Primero hay que pisar el botón rojo.',
    nohome: `¡Casi! ${n} no llegó a su casita.`,
    guess: `¡Uy! ${n} terminó en otro lugar. ¡Miren las flechas otra vez!`,
    stars: '¡Faltaron estrellas! Hay que juntarlas todas con la canasta.',
    empty: `¡Ups! ${n} quiso juntar, pero ahí no había estrella.`,
    loop: `¡Uf! ${n} dio muchas vueltas sin encontrar su casita y se mareó. ¡Fíjense hacia dónde está!`,
    ghost: `¡Buuu! ${n} se fue y dejó un fantasma sin alumbrar. ¡Hay que alumbrarlo!`
  }[reason];
  Snd.play('fail');
  setTimeout(() => {
    const face = $('#fail-face'); face.innerHTML = P[p].svg();
    face.classList.remove('bump'); void face.offsetWidth; face.classList.add('bump');
    $('#fail-why').textContent = why;
    overlay('ov-fail'); Voice.say(say);
    if (S.fails >= 2) $('#btn-hint').classList.add('glow');
  }, 700);
}
function retry() {
  overlay(null); resetRun();
  ['A', 'B'].forEach(unready);
  setBubble(S.L.text);
}
async function win() {
  S.running = false;
  $$('.panel').forEach(p => p.classList.remove('active'));
  Snd.play('win'); confetti(90);
  const total = S.W.total, rating = (total === 0 || S.W.got === total) ? 3 : 2;
  // 💎: premio extra por usar pocos bloques (nunca resta; las estrellas no dependen de esto)
  const par = !isPredict() && !S.custom && S.L.par, gem = !!par && countOf('A') <= par.A && countOf('B') <= par.B;
  let coins = 0;
  if (!S.custom) {
    ensureSession();
    coins = Wardrobe.levelCoins(!S.save.stars[S.idx], rating, gem && !(S.save.gems || {})[S.idx]);
    ['A', 'B'].forEach(p => addCoins(p, coins));
    S.save.stars[S.idx] = Math.max(S.save.stars[S.idx] || 0, rating);
    if (gem) (S.save.gems = S.save.gems || {})[S.idx] = true;
    if (worldOf(S.idx) < FREE_FROM) S.save.unlocked = Math.max(S.save.unlocked, Math.min(S.idx + 1, LEVELS.length - 1));
    save();
  }
  await sleep(900);
  $('#win-stars').innerHTML = [0, 1, 2].map(k => `<span class="${k < rating ? '' : 'empty'}" style="animation-delay:${.15 + k * .25}s">⭐</span>`).join('');
  const gi = $('#win-gem'); gi.hidden = !par; gi.className = 'win-gem' + (gem ? '' : ' empty');
  gi.innerHTML = par ? `<span>💎</span><small>${par.A}·${par.B}</small>` : '';
  $('#win-A').innerHTML = titoSVG(); $('#win-B').innerHTML = lulaSVG();
  $('#win-coins').innerHTML = COIN.repeat(coins);
  $('#win-sticker').textContent = S.custom ? '🛠️' : STICKERS[S.idx];
  S.hf = { A: false, B: false };
  $$('#ov-win .hf').forEach(h => h.classList.remove('on')); $('#ov-win .hf-btns').classList.remove('clap');
  overlay('ov-win');
  [0, 1, 2].forEach(k => k < rating && setTimeout(() => Snd.play('star'), 150 + k * 250));
  Voice.say(['¡Genial!', '¡Excelente!', '¡Bravo!', '¡Súper!'][Math.floor(Math.random() * 4)] +
    (rating < 3 ? ' Les faltaron estrellas.' : '') + (gem ? ' ¡Y ganaron el diamante!' : '') + ' ¡Chóquenla!');
}
function highFive(p) {
  if (S.overlay !== 'ov-win' || S.hf[p]) return;
  S.hf[p] = true; $('#ov-win .hf-' + p).classList.add('on'); Snd.play('join', p);
  if (!(S.hf.A && S.hf.B)) return;
  $('#ov-win .hf-btns').classList.add('clap'); Snd.play('clap'); confetti(60);
  setTimeout(() => {
    if (S.custom && S.duo) {
      if (S.duo.i + 1 < S.duo.levels.length) { S.duo.i++; return startLevel(0, S.duo.levels[S.duo.i]); }
      return openMap();
    }
    if (S.custom) return openEditor();
    goNext();
  }, 800);
}
// Lo que viene después de un nivel (ganado o saltado): el siguiente, el festejo del mundo o el final
function goNext() {
  const next = S.idx + 1;
  if (next >= LEVELS.length) return finale();
  if (next % PER_WORLD === 0) return worldDone(worldOf(next));
  startLevel(next);
}
// Fin de mundo: festejo + cambian de lugar (cada chico prueba el otro personaje)
function worldDone(w) {
  $('#world-next').textContent = WORLDS[w].emoji;
  $('#swap-A').innerHTML = titoSVG(); $('#swap-B').innerHTML = lulaSVG();
  const sw = $('#swap'); sw.classList.remove('go'); void sw.offsetWidth; sw.classList.add('go');
  S.sw = { A: false, B: false }; $$('#ov-world .hf').forEach(h => h.classList.remove('on'));
  overlay('ov-world'); Snd.play('win'); confetti(120);
  Voice.say(`¡Terminaron un mundo! Ahora, ¡cambien de lugar! El que era Tito ahora es Lula. Cuando estén sentados, toquen el pulgar.`);
}
function swapReady(p) {
  if (S.overlay !== 'ov-world' || S.sw[p]) return;
  S.sw[p] = true; $('#ov-world .hf-' + p).classList.add('on'); Snd.play('join', p);
  if (S.sw.A && S.sw.B) { Snd.play('clap'); setTimeout(() => startLevel(S.idx + 1), 600); }
}
function finale() {
  $('#final-A').innerHTML = titoSVG(); $('#final-B').innerHTML = lulaSVG();
  overlay('ov-final'); Snd.play('win'); confetti(150);
  Voice.say('¡Felicitaciones! ¡Son programadores! Ahora pueden inventar sus propios niveles en el taller.');
}

/* ---------- Pista: huellitas ---------- */
function bfs(from, to, gatesOpen) {
  const key = (x, y) => x + ',' + y, prev = { [key(from.x, from.y)]: null }, q = [from];
  while (q.length) {
    const c = q.shift();
    if (c.x === to.x && c.y === to.y) {
      const path = []; let k = key(c.x, c.y);
      while (k) { const [x, y] = k.split(',').map(Number); path.unshift({ x, y }); k = prev[k]; }
      return path;
    }
    const steps = Object.values(DIRS).map(([dx, dy]) => [dx, dy]);
    for (const [dx, dy] of steps) {
      const nx = c.x + dx, ny = c.y + dy, k = key(nx, ny);
      if (k in prev || blocked(nx, ny, gatesOpen)) continue;
      prev[k] = key(c.x, c.y); q.push({ x: nx, y: ny });
    }
  }
  return [];
}
function hint() {
  if (S.race) return S.overlay ? null : raceHint(['A', 'B']);
  if (S.running || S.overlay) return;
  Snd.play('star'); $('#btn-hint').classList.remove('glow');
  $$('#board .foot').forEach(f => f.remove());
  for (const p of ['A', 'B']) {
    let path, skip = new Set();
    if (isPredict()) {
      path = [S.start[p]]; let { x, y } = S.start[p];
      for (const st of Engine.flatten(parseProg(S.L.pre[p]))) if (DIRS[st.d]) { x += DIRS[st.d][0]; y += DIRS[st.d][1]; path.push({ x, y }); }
      path.push({});
    } else {
      // Camino de verdad: pasa por las estrellas y los cofres que le tocan, el botón en orden y la casita más lejana
      const r = Engine.route(S.L, p); path = r.cells;
      [...S.stars, ...S.boxes, ...S.pads].forEach(t => skip.add(key(t.x, t.y)));
    }
    footprints(p, path.slice(1, -1), skip);
  }
  setBubble('👣 🐾');
  Voice.say('¡Sigan las huellitas y cuenten los pasos!');
  setTimeout(() => $$('#board .foot').forEach(f => f.remove()), 6000);
}
// Huellitas: una por casilla (sin tapar estrellas, cofres ni botones, que ya se ven)
function footprints(p, cells, skip) {
  const done = new Set();
  cells.forEach(c => {
    const k = key(c.x, c.y); if (done.has(k) || (skip && skip.has(k))) return; done.add(k);
    const f = document.createElement('div'); f.className = 'ent foot'; f.dataset.p = p;
    f.style.setProperty('--x', c.x); f.style.setProperty('--y', c.y);
    f.textContent = p === 'A' ? '👣' : '🐾';
    $('#board').appendChild(f);
  });
}

/* ---------- Taller: inventar niveles ---------- */
const ED_COLS = 7, ED_ROWS = 5;
const ED_TOOLS = [
  { c: '#', ico: () => '🌳' }, { c: '~', ico: () => '🌊' }, { c: '*', ico: () => '⭐' }, { c: '.', ico: () => '🧽' },
  { c: 'A', ico: titoSVG }, { c: 'a', ico: () => houseSVG(P.A.color, P.A.dark) },
  { c: 'B', ico: lulaSVG }, { c: 'b', ico: () => houseSVG(P.B.color, P.B.dark) },
  { c: 'o', ico: padSVG }, { c: 'D', ico: gateSVG }
];
const ED = { tool: '#', grid: null, painting: false };
function edDefault() {
  return ['A.....a', '.......', '.......', '.......', 'B.....b'].map(r => r.split(''));
}
function openEditor() {
  if (!workshopOpen()) { Snd.play('full'); Voice.say('El taller se abre cuando terminen la playa.'); return; }
  overlay(null); Voice.stop(); setWorld(0); show('scr-editor');
  ED.grid = S.save.custom ? S.save.custom.map(r => r.split('')) : edDefault();
  $('#ed-tools').innerHTML = ED_TOOLS.map(t => `<button class="ed-tool${t.c === ED.tool ? ' on' : ''}" data-c="${t.c}">${t.ico()}</button>`).join('') +
    '<button class="ed-tool wide" id="ed-clear">🗑️</button><button class="ed-tool wide ed-play" id="ed-play">▶</button>';
  $$('#ed-tools [data-c]').forEach(b => b.onclick = () => {
    ED.tool = b.dataset.c; Snd.play('click');
    $$('#ed-tools [data-c]').forEach(x => x.classList.toggle('on', x === b));
  });
  $('#ed-clear').onclick = () => { ED.grid = edDefault(); Snd.play('del'); edRender(); };
  $('#ed-play').onclick = edPlay;
  edRender();
  Voice.say('¡Inventen un nivel! Elijan un dibujo y toquen el tablero. Después, ¡a jugar!');
}
function edIcon(c, x, y) {
  if (c === '#') return '🌳'; if (c === '*') return '⭐';
  if (c === 'A') return titoSVG(); if (c === 'B') return lulaSVG();
  if (c === 'a') return houseSVG(P.A.color, P.A.dark); if (c === 'b') return houseSVG(P.B.color, P.B.dark);
  if (c === 'o') return padSVG(); if (c === 'D') return gateSVG();
  return '';
}
function edRender() {
  const b = $('#ed-board');
  b.innerHTML = ED.grid.map((row, y) => row.map((c, x) =>
    `<div class="tile ${c === '~' ? 'water' : 'g' + ((x + y) % 2)}" data-x="${x}" data-y="${y}" style="--x:${x};--y:${y}">${edIcon(c, x, y)}</div>`).join('')).join('');
  fitBoard(b, $('#ed-wrap'), ED_COLS, ED_ROWS);
  S.save.custom = ED.grid.map(r => r.join('')); save();
}
function edPaint(t) {
  const x = +t.dataset.x, y = +t.dataset.y, c = ED.tool;
  if (ED.grid[y][x] === c) return;
  if ('AaBb'.includes(c)) ED.grid.forEach(r => r.forEach((v, i) => { if (v === c) r[i] = '.'; }));
  ED.grid[y][x] = c; Snd.play('paint'); edRender();
}
// Devuelve null si el nivel se puede jugar, o lo que hay que decir si no
function edValidate(map, jump) {
  const has = c => map.some(r => r.includes(c));
  if (!has('A') || !has('a')) return 'Falta Tito o su casita.';
  if (!has('B') || !has('b')) return 'Falta Lula o su casita.';
  // Probamos que se pueda resolver: Tito camina primero (puede abrir la puerta)
  S.L = { map, mode: null, tools: jump ? ['j'] : [] }; parseLevel(); S.idx = 0;
  const A = bfs(S.start.A, S.homes.A, false).length, B = bfs(S.start.B, S.homes.B, true).length;
  if (!A) return '¡Tito no puede llegar a su casita!';
  if (!B) return '¡Lula no puede llegar a su casita!';
  if (S.gates.length && (!S.pads.length || !bfs(S.start.A, S.pads[0], false).length)) return 'Tito tiene que poder pisar el botón rojo.';
  return null;
}
function edPlay() {
  const map = ED.grid.map(r => r.join(''));
  const say = edValidate(map, false);
  if (say) { Snd.play('fail'); Voice.say(say); const b = $('#ed-board'); b.animate([{ transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'none' }], 300); return; }
  Snd.play('go');
  startLevel(0, { custom: true, text: '🛠️ ⭐', say: '¡A jugar su nivel!', tools: ['u', 'd', 'l', 'r', 'rep'], max: 12, first: 'A', map });
}

/* ---------- Inventores: pantalla dividida, cada chico inventa un nivel ---------- */
const DUO_TOOLS = [
  { c: 'A', ico: titoSVG }, { c: 'a', ico: () => houseSVG(P.A.color, P.A.dark) },
  { c: 'B', ico: lulaSVG }, { c: 'b', ico: () => houseSVG(P.B.color, P.B.dark) },
  { c: '#', ico: () => '🌳' }, { c: '~', ico: () => '💦' }, { c: '*', ico: () => '⭐' }, { c: '.', ico: () => '🧽' }
];
const DUO = { A: null, B: null };
function duoDefault() {
  return ['A.....a', '.......', '.......', '.......', 'B.....b'].map(r => r.split(''));
}
function duoCell(c) {
  return c === '#' ? '🌳' : c === '*' ? '⭐' : c === 'A' ? titoSVG() : c === 'B' ? lulaSVG()
    : c === 'a' ? houseSVG(P.A.color, P.A.dark) : c === 'b' ? houseSVG(P.B.color, P.B.dark) : '';
}
function duoDraw(p) {
  const st = DUO[p];
  $$(`#duo-board-${p} .tile`).forEach(t => {
    const c = st.grid[+t.dataset.y][+t.dataset.x], x = +t.dataset.x, y = +t.dataset.y;
    t.className = 'tile ' + (c === '~' ? 'water' : 'g' + ((x + y) % 2));
    t.innerHTML = duoCell(c);
  });
}
function duoFit() {
  ['A', 'B'].forEach(p => { const w = $('#duo-wrap-' + p); if (w && w.clientWidth) fitBoard($('#duo-board-' + p), w, ED_COLS, ED_ROWS); });
}
function duoBuild(p) {
  const k = p === 'A' ? 'E' : 'Enter';
  DUO[p] = { grid: duoDefault(), tool: '#', ready: false };
  const half = $('#duo-' + p);
  half.className = 'duo-half h-' + p;
  half.innerHTML = `<div class="duo-head"><div class="avatar">${P[p].svg()}</div>
      <button class="duo-ready" data-duo-ready="${p}"><span class="ready-txt">✅</span><span class="key">${k}</span></button></div>
    <div class="duo-tools">${DUO_TOOLS.map(t => `<button class="ed-tool${t.c === '#' ? ' on' : ''}" data-c="${t.c}">${t.ico()}</button>`).join('')}</div>
    <div class="board-wrap" id="duo-wrap-${p}"><div class="board duo-board" id="duo-board-${p}"></div></div>`;
  const b = $('#duo-board-' + p);
  let tiles = '';
  for (let y = 0; y < ED_ROWS; y++) for (let x = 0; x < ED_COLS; x++) tiles += `<div class="tile" data-x="${x}" data-y="${y}" style="--x:${x};--y:${y}"></div>`;
  b.innerHTML = tiles;
  half.querySelectorAll('[data-c]').forEach(t => t.onclick = () => {
    DUO[p].tool = t.dataset.c; Snd.play('click');
    half.querySelectorAll('[data-c]').forEach(x => x.classList.toggle('on', x === t));
  });
  half.querySelector('[data-duo-ready]').onclick = () => duoReady(p);
  // Pintar tocando o arrastrando; cada dedo/puntero va por su cuenta, así los dos chicos pintan a la vez
  const painting = new Set();
  const paintAt = e => {
    const t = document.elementFromPoint(e.clientX, e.clientY);
    const tile = t && t.closest && t.closest('.tile');
    if (!tile || tile.parentNode !== b) return;
    const x = +tile.dataset.x, y = +tile.dataset.y, c = DUO[p].tool, g = DUO[p].grid;
    if (g[y][x] === c) return;
    if ('AaBb'.includes(c)) g.forEach(r => r.forEach((v, i) => { if (v === c) r[i] = '.'; }));
    g[y][x] = c; duoUnready(p); Snd.play('paint'); duoDraw(p);
  };
  b.addEventListener('pointerdown', e => { try { b.setPointerCapture(e.pointerId); } catch (err) {} painting.add(e.pointerId); paintAt(e); });
  b.addEventListener('pointermove', e => { if (painting.has(e.pointerId)) paintAt(e); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => b.addEventListener(n, e => painting.delete(e.pointerId)));
  duoDraw(p);
}
function duoUnready(p) {
  DUO[p].ready = false;
  const h = $('#duo-' + p); h.classList.remove('ready'); h.querySelector('.ready-txt').textContent = '✅';
}
function openDuo() {
  overlay(null); Voice.stop(); setWorld(0); S.duo = null; show('scr-duo');
  duoBuild('A'); duoBuild('B'); duoFit();
  Voice.say('¡Inventores! Cada uno inventa su nivel. Elijan un dibujo y toquen el tablero. Cuando terminen, toquen el botón verde.');
}
function duoReady(p) {
  if (!$('#scr-duo').classList.contains('active') || !DUO[p]) return;
  if (DUO[p].ready) { duoUnready(p); Snd.play('del'); return; }
  const say = edValidate(DUO[p].grid.map(r => r.join('')), true);
  const h = $('#duo-' + p);
  if (say) {
    Snd.play('fail'); Voice.say(say);
    h.animate([{ transform: 'translateX(-10px)' }, { transform: 'translateX(10px)' }, { transform: 'translateX(-6px)' }, { transform: 'none' }], 350);
    return;
  }
  DUO[p].ready = true; h.classList.add('ready'); h.querySelector('.ready-txt').textContent = '👍'; Snd.play('ready');
  if (DUO.A.ready && DUO.B.ready) duoPlay();
  else { const o = p === 'A' ? 'B' : 'A'; Voice.say(`¡Esperando a ${P[o].name}!`); }
}
function duoPlay() {
  const mk = (p, who) => ({ custom: true, text: '🎨 ' + who, say: `¡Ahora el nivel que inventó ${P[p].name}!`, tools: ['u', 'd', 'l', 'r', 'j', 'rep'], max: 14, need: true, first: 'A', map: DUO[p].grid.map(r => r.join('')) });
  const levels = [mk('A', P.A.emo), mk('B', P.B.emo)];
  setTimeout(() => { Snd.play('go'); startLevel(0, levels[0]); S.duo = { levels, i: 0 }; }, 500);
}

/* ---------- 👕 Ropero: cada chico viste a su personaje con sus monedas ---------- */
function openWard() {
  overlay(null); Voice.stop(); ensureSession(); setWorld(0); show('scr-ward');
  wardDraw('A'); wardDraw('B');
  Voice.say('¡El ropero! Cada uno viste a su personaje con sus monedas.');
}
function wardItem(p, it) {
  const s = Wardrobe.status(PF, p, it.id);
  const cls = (s.worn ? ' on' : '') + (s.owned ? ' mine' : s.affordable ? '' : ' poor');
  const tag = s.worn ? '<b class="wd-ok">✅</b>' : s.owned ? '' : `<b class="wd-price">${COIN}${it.price}</b>`;
  return `<button class="wd-item${cls}" data-wd="${it.id}">${Wardrobe.icon(it.id)}${tag}</button>`;
}
function wardDraw(p) {
  const half = $('#ward-' + p), old = half.querySelector('.wd-list'), top = old ? old.scrollTop : 0;
  const trail = Wardrobe.BY_ID[PF.wear[p].trail];
  const rows = Wardrobe.SLOTS.map(slot => `<div class="wd-row">${Wardrobe.ITEMS.filter(i => i.slot === slot).map(i => wardItem(p, i)).join('')}</div>`).join('');
  half.className = 'duo-half h-' + p;
  half.innerHTML = `<div class="wd-top"><div class="wd-me">${P[p].svg()}</div><span class="wd-trail">${trail ? trail.emoji.repeat(3) : ''}</span><span class="wd-coins">${COIN}${PF.coins[p]}</span></div><div class="wd-list">${rows}</div>`;
  half.querySelector('.wd-list').scrollTop = top;
}
function wardTap(p, b) {
  ensureSession();
  const r = Wardrobe.tap(PF, p, b.dataset.wd);
  if (r.action === 'poor') {
    Snd.play('full');
    b.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], 260);
    return;
  }
  savePF();
  Snd.play(r.action === 'buy' ? 'star' : r.action === 'off' ? 'del' : 'join', p);
  wardDraw(p);
  $(`#ward-${p} .wd-me`).animate([{ transform: 'scale(.85)' }, { transform: 'scale(1.1)' }, { transform: 'none' }], 300);
}

/* ---------- 🏁 Carrera: cada chico corre por su cuenta, 5 rondas, monedas ---------- */
let RACE_ID = 0;
function renderCoins() { ['A', 'B'].forEach(p => { const e = $('#coin-' + p); if (e) e.innerHTML = COIN + PF.coins[p]; }); }
function dressPanels() { ['A', 'B'].forEach(p => { const e = $(`#panel-${p} .avatar`); if (e) e.innerHTML = P[p].svg(); }); renderCoins(); }
function addCoins(p, n) { ensureSession(); PF.coins[p] += n; savePF(); renderCoins(); }
function startRace() {
  ensureSession();
  leaveRace();
  S.race = { id: ++RACE_ID, n: 0, busy: { A: false, B: false }, fails: { A: 0, B: 0 }, arrived: [], won: { A: 0, B: 0 }, timer: null, flag: null, dead: false };
  S.duo = null; S.custom = true; S.idx = 0;
  raceRound(1);
}
function leaveRace() {
  const R = S.race; if (!R) return;
  R.dead = true; clearTimeout(R.timer); S.race = null; S.custom = false;
  document.body.classList.remove('race');
}
function raceRound(n) {
  const R = S.race; if (!R) return;
  clearTimeout(R.timer);
  const r = Race.round(GRADE, n);
  R.n = n; R.arrived = []; R.fails = { A: 0, B: 0 }; R.busy = { A: false, B: false }; R.flag = null; R.rd = r;
  S.L = r.L; S.fails = 0; S.ran = true;
  S.prog = { A: [], B: [] }; S.loose = { A: [], B: [] }; S.ready = { A: false, B: false }; S.pick = { A: null, B: null }; S.tuto = null;
  overlay(null); show('scr-game'); setWorld(0); document.body.classList.add('race');
  $('#lvl-num').textContent = '🏁'; $('#lvl-world').textContent = '●'.repeat(n) + '○'.repeat(Race.ROUNDS - n);
  setTools(); parseLevel(); renderBoard();
  $('#board').style.setProperty('--step', (stepMs() * .85) / 1000 + 's');
  ['A', 'B'].forEach(p => { unready(p); renderProg(p); }); dressPanels();
  setBubble('🏁');
  Voice.say(n === 1 ? '¡Carrera! Cada uno corre con su propio botón. ¡El primero en llegar gana más monedas!' : `¡Ronda ${n}!`);
  const id = R.id;
  R.timer = setTimeout(() => { if (S.race && S.race.id === id && S.race.n === n) raceHint(['A', 'B'].filter(q => !R.arrived.includes(q))); }, 60000);   // 60 s sin llegar: huellitas
}
function resetRobot(p) {
  const r = S.pos[p]; r.el.style.transition = 'none';
  placeRobot(p, S.start[p].x, S.start[p].y);
  r.face = initialLeft(p) ? 'l' : 'r';
  r.el.className = 'ent robot r-' + p + (r.face === 'l' ? ' left' : '');
  void r.el.offsetWidth; r.el.style.transition = '';
  if (S.homes[p] && S.homes[p].el) S.homes[p].el.classList.remove('glow');
  S.stars.forEach(st => { if ((st.x < Race.LANE ? 'A' : 'B') === p) st.el.classList.remove('got'); });
  $$(`#board .foot[data-p="${p}"], #board .trail[data-p="${p}"]`).forEach(f => f.remove());
}
async function raceGo(p) {
  const R = S.race; if (!R || R.busy[p] || R.arrived.includes(p) || S.overlay || !countOf(p)) return;
  const id = R.id, n = R.n, alive = () => S.race && S.race.id === id && S.race.n === n;
  Voice.stop(); WS.cancel(p); $$(`.tuto-hand[data-p="${p}"]`).forEach(h => h.remove());
  resetRobot(p);
  R.busy[p] = true; $('#panel-' + p).classList.add('locked'); $(`#panel-${p} .ready`).disabled = true;
  const w = Engine.world(S.L, Engine.variants(S.L)[0]);
  const res = await runRobot(p, w);
  if (!alive()) return;
  markRun(p, null);
  if (res.ok) return raceArrive(p);
  await sleep(res.reason === 'bump' || res.reason === 'edge' || res.reason === 'water' ? 400 : 700);
  if (!alive()) return;
  // Si algo no sale, el robot vuelve a la salida y el programa se queda para probar otra vez
  resetRobot(p); R.busy[p] = false; $('#panel-' + p).classList.remove('locked'); renderProg(p);
  if (++R.fails[p] >= 3) raceHint([p]);
}
async function raceArrive(p) {
  const R = S.race, id = R.id, n = R.n, alive = () => S.race && S.race.id === id && S.race.n === n;
  R.arrived.push(p);
  const coins = R.arrived.length === 1 ? 2 : 1;
  R.won[p] += coins; addCoins(p, coins);
  fx(p, '🎉'); Snd.play('star');
  $(`#board .foot[data-p="${p}"]`) && $$(`#board .foot[data-p="${p}"]`).forEach(f => f.remove());
  if (R.arrived.length === 1) {                       // una banderita amistosa para el que todavía no llegó, sin apuro
    const o = p === 'A' ? 'B' : 'A', h = S.homes[o];
    R.flag = ent('flag', h.x, h.y, '<span class="fl">🏁</span>'); Snd.play('ready');
    return;
  }
  if (R.flag) R.flag.remove();
  await sleep(1100); if (!alive()) return;
  const last = n >= Race.ROUNDS;
  if (last) return raceFinish();
  const vs = ['A', 'B'].map(q => `<div class="rc"><div class="ch">${P[q].svg()}</div><div class="rc-coins">${COIN.repeat(R.arrived.indexOf(q) === 0 ? 2 : 1)}</div></div>`).join('');
  $('#round-body').innerHTML = `<div class="rc-dots">${'●'.repeat(n)}${'○'.repeat(Race.ROUNDS - n)}</div><div class="rc-row">${vs}</div>`;
  overlay('ov-round'); Snd.play('clap');
  await sleep(2000); if (!alive()) return;
  raceRound(n + 1);
}
function raceFinish() {
  const R = S.race;
  $('#race-A').innerHTML = P.A.svg(); $('#race-B').innerHTML = P.B.svg();
  $('#race-coins').innerHTML = ['A', 'B'].map(q => `<span>${COIN.repeat(Math.min(R.won[q], 10)) || '·'}<b>${R.won[q]}</b></span>`).join('');
  overlay('ov-race-end'); Snd.play('win'); confetti(150);
  Voice.say('¡Terminó la carrera! ¡Los dos son campeones!');
}
function raceAgain() { if (S.overlay === 'ov-race-end') startRace(); }
// Huellitas en el carril de quien se trabó (3 intentos o 60 s)
function raceHint(ps) {
  if (!S.race) return;
  Snd.play('star');
  ps.forEach(p => {
    if (S.race.arrived.includes(p)) return;
    $$(`#board .foot[data-p="${p}"]`).forEach(f => f.remove());
    footprints(p, Engine.route(S.L, p).cells.slice(1, -1), new Set(S.stars.map(t => key(t.x, t.y))));
  });
}

/* ---------- Confeti (liviano) ---------- */
const cv = $('#confetti'), cx = cv.getContext('2d');
let parts = [], confRAF = null;
function confetti(n) {
  cv.width = innerWidth; cv.height = innerHeight;
  const cols = ['#3b8cff', '#ff5fa8', '#ffd23f', '#2ec27e', '#9b5de5', '#ff9f1c'];
  for (let i = 0; i < n; i++) parts.push({
    x: innerWidth / 2 + (Math.random() - .5) * innerWidth * .6, y: innerHeight * .35,
    vx: (Math.random() - .5) * 14, vy: -Math.random() * 14 - 4, s: Math.random() * 8 + 6,
    c: cols[i % cols.length], life: 90 + Math.random() * 30
  });
  parts = parts.slice(-150);
  if (!confRAF) confRAF = requestAnimationFrame(tickConf);
}
function tickConf() {
  cx.clearRect(0, 0, cv.width, cv.height);
  parts = parts.filter(p => p.life-- > 0 && p.y < cv.height);
  for (const p of parts) {
    p.vy += .4; p.x += p.vx; p.y += p.vy;
    cx.fillStyle = p.c; cx.fillRect(p.x, p.y, p.s, p.s * .6);
  }
  confRAF = parts.length ? requestAnimationFrame(tickConf) : (cx.clearRect(0, 0, cv.width, cv.height), null);
}

/* ---------- Álbum y docente ---------- */
function openAlbum() {
  $('#album').innerHTML = STICKERS.map((s, i) => S.save.stars[i] ? `<div>${s}</div>` : `<div class="no">${i + 1}</div>`).join('');
  overlay('ov-album'); Snd.play('click');
}
let tAns = 0;
function openTeacher() {
  const a = 3 + Math.floor(Math.random() * 7), b = 3 + Math.floor(Math.random() * 7); tAns = a * b;
  $('#t-q').textContent = `${a} × ${b}`; $('#t-ans').value = '';
  $('#teacher-lock').hidden = false; $('#teacher-panel').hidden = true;
  overlay('ov-teacher'); setTimeout(() => $('#t-ans').focus(), 100);
}
// Panel del docente: el selector 1°/2° y la lista de niveles del grado elegido
function renderTeacher() {
  $('#t-levels').innerHTML = LEVELS.map((_, i) => `<button data-go="${i}">${i + 1}</button>`).join('');
  $$('[data-tgrade]').forEach(b => b.classList.toggle('on', +b.dataset.tgrade === GRADE));
  syncToggles();
}
function checkTeacher() {
  if (+$('#t-ans').value === tAns) {
    $('#teacher-lock').hidden = true; $('#teacher-panel').hidden = false;
    renderTeacher();
  } else { const i = $('#t-ans'); i.classList.add('bad'); setTimeout(() => i.classList.remove('bad'), 500); }
}

/* ---------- Teclado (dos jugadores en la misma compu) ---------- */
// Z / X y , / . : menos y más veces en el último repetir
const KEYS_A = { KeyW: 'u', KeyA: 'l', KeyS: 'd', KeyD: 'r', KeyR: 'rep', KeyF: 'j', KeyT: 'h', KeyG: 'c', KeyV: 'g', KeyZ: 'rep-', KeyX: 'rep+', KeyQ: 'back', KeyE: 'ready' };
const KEYS_B = { ArrowUp: 'u', ArrowLeft: 'l', ArrowDown: 'd', ArrowRight: 'r', ShiftRight: 'rep', KeyO: 'j', KeyP: 'h', KeyL: 'c', KeyK: 'g', Comma: 'rep-', Period: 'rep+', Backspace: 'back', Enter: 'ready', NumpadEnter: 'ready' };
document.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') { if (e.key === 'Enter') checkTeacher(); return; }
  if (e.ctrlKey || e.metaKey || e.altKey) {          // Ctrl+A seleccionaba toda la página y Ctrl+D/S/F/P/G abrían ventanas del navegador
    if (['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyP'].includes(e.code)) e.preventDefault();
    return;
  }
  if (e.repeat) return;
  Snd.init();
  const scr = $('.screen.active').id, pA = KEYS_A[e.code], pB = KEYS_B[e.code];
  if (pB) e.preventDefault();
  const A = e.code === 'KeyE', B = pB === 'ready';
  if (scr === 'scr-start') { if (A) join('A'); if (B) join('B'); return; }
  if (scr === 'scr-duo' && !S.overlay) { if (A) duoReady('A'); if (B) duoReady('B'); return; }
  if (S.overlay === 'ov-win') { if (A) highFive('A'); if (B) highFive('B'); return; }
  if (S.overlay === 'ov-world') { if (A) swapReady('A'); if (B) swapReady('B'); return; }
  if (S.overlay === 'ov-race-end') { if (A || B) raceAgain(); return; }
  if (S.overlay === 'ov-fail') { if (A || B || e.code === 'Space') retry(); return; }
  if (S.overlay) { if (e.code === 'Escape') overlay(null); return; }
  if (scr !== 'scr-game' || S.running) return;
  if (pA) act('A', pA); else if (pB) act('B', pB);
});

/* ---------- Vigilante de la sesión: reloj parado y pantalla dormida ---------- */
// Vencida + 3 minutos sin tocar nada (o la compu volvió de dormida/oculta tras 3+ minutos) = otra clase: se borra y vuelve el inicio.
// Nunca en medio de una corrida, de un arrastre ni mientras alguien toca (el tiempo "sin tocar" se mide con reloj propio, no con el de la sesión).
const Idle = { last: performance.now(), tick: clockNow(), hiddenAt: 0, ms: 3 * 60 * 1000, sleepMs: 3 * 60 * 1000, slept: false };
const quiet = () => !S.running && !(WS && ['A', 'B'].some(p => WS.dragging(p))) && !(S.race && (S.race.busy.A || S.race.busy.B));
function endClass() {
  Idle.last = performance.now(); Idle.tick = clockNow(); Idle.slept = false;
  goStart();
}
// Una compu dormida (o con la tapa cerrada) no avanza los temporizadores pero el reloj sí: si entre dos "latidos" el reloj saltó
// 3+ minutos es porque estuvo dormida. Esa evidencia queda pegada (aunque los nuevos chicos toquen enseguida) hasta que se resuelva.
function noteClock() {
  const t = clockNow(); if (t - Idle.tick >= Idle.sleepMs) Idle.slept = true; Idle.tick = t;
  return Idle.slept;
}
// Vencida y (dormida o 3 min sin tocar) = otra clase: se borra y vuelve el inicio, salvo en plena corrida/arrastre (apenas pase, se borra)
function judge() {
  if (SESS.state().status !== 'expired') { Idle.slept = false; return false; }
  if (!quiet() || S.overlay === 'ov-count') return false;
  if (Idle.slept || performance.now() - Idle.last >= Idle.ms) { endClass(); return true; }
  return false;
}
function sessionTick() { noteClock(); if (!judge()) SESS.touch(); }
function sessionWatch() {
  const touched = () => { if (noteClock()) judge(); Idle.last = performance.now(); };
  ['pointerdown', 'pointermove', 'keydown', 'touchstart', 'wheel'].forEach(n => addEventListener(n, touched, { capture: true, passive: true }));
  ['focus', 'pageshow'].forEach(n => addEventListener(n, () => { if (noteClock()) judge(); }));
  setInterval(sessionTick, 15000);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { Idle.hiddenAt = clockNow(); return; }
    if (clockNow() - Idle.hiddenAt >= Idle.sleepMs) Idle.slept = true;
    noteClock(); judge();
  });
  // Otra pestaña borró el progreso (🔄, vencimiento): esta no lo resucita desde su memoria
  addEventListener('storage', e => {
    if (e.key !== null && !Session.PROGRESS_KEYS.concat(Session.SESSION_KEY).includes(e.key)) return;
    if (SESS.state().status === 'none' && memProgress()) {
      resetMemory();
      if ($('#scr-map').classList.contains('active')) openMap(); else if ($('#scr-start').classList.contains('active')) renderStart();
    }
  });
}

/* ---------- Arranque ---------- */
function syncToggles() {
  $$('.snd-toggle').forEach(b => { b.textContent = S.save.sound ? '🔊' : '🔇'; b.classList.toggle('off', !S.save.sound); });
  $('#btn-speed').textContent = S.fast ? '🐇' : '🐢';
  $('#t-voice').textContent = '🗣️ Voz: ' + (S.save.voice ? 'sí' : 'no');
}
function init() {
  initStart(); buildPanel('A'); buildPanel('B'); attachWorkspace(); syncToggles();
  document.addEventListener('pointerdown', () => Snd.init(), { once: true });
  $('#map-back').onclick = goStart;
  $('#btn-reset').onclick = openReset; $('#start-reset').onclick = openReset;
  $('#reset-yes').onclick = resetAll; $('#reset-no').onclick = () => { Snd.play('click'); overlay(null); };
  $('#btn-map').onclick = () => { if (S.race) return openMap(); if (S.running) return; S.custom && !S.duo ? openEditor() : openMap(); };
  $('#btn-race').onclick = () => { Snd.play('click'); startRace(); };
  $('#race-again').onclick = raceAgain; $('#race-map').onclick = openMap;
  $('#btn-hint').onclick = hint;
  $('#btn-say').onclick = () => Voice.say(S.L?.say || $('#bubble-text').textContent);
  $('#btn-speed').onclick = () => { S.fast = !S.fast; syncToggles(); Snd.play('click'); };
  $$('.snd-toggle').forEach(b => b.onclick = () => { S.save.sound = !S.save.sound; savePrefs(); syncToggles(); Snd.play('click'); });
  $('#t-voice').onclick = () => { S.save.voice = !S.save.voice; savePrefs(); syncToggles(); if (S.save.voice) Voice.say('¡Hola!'); else Voice.stop(); };
  $('#btn-full').onclick = () => { if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {}); else document.exitFullscreen?.(); };
  $('#btn-retry').onclick = retry;
  $$('[data-hf]').forEach(b => b.onclick = () => highFive(b.dataset.hf));
  $$('[data-sw]').forEach(b => b.onclick = () => swapReady(b.dataset.sw));
  $('#btn-album').onclick = openAlbum;
  $('#btn-workshop').onclick = openEditor;
  $('#btn-duo').onclick = () => { Snd.play('click'); openDuo(); };
  $('#duo-back').onclick = openMap;
  $('#btn-ward').onclick = () => { Snd.play('click'); openWard(); };
  $('#ward-back').onclick = openMap;
  ['A', 'B'].forEach(p => { $('#ward-' + p).onclick = e => { const b = e.target.closest('[data-wd]'); if (b) wardTap(p, b); }; });
  $('#final-album').onclick = openAlbum;
  $('#final-workshop').onclick = openEditor;
  $('#final-map').onclick = openMap;
  $('#ed-back').onclick = openMap;
  $('#btn-teacher').onclick = openTeacher;
  $('#t-ok').onclick = checkTeacher;
  $('#t-unlock').onclick = () => { ensureSession(); S.save.unlocked = LEVELS.length - 1; save(); openMap(); };
  $('#t-reset').onclick = resetAll;
  $('#t-levels').onclick = e => { const b = e.target.closest('[data-go]'); if (b) startLevel(+b.dataset.go); };
  $$('[data-tgrade]').forEach(b => b.onclick = () => { Snd.play('click'); switchGrade(+b.dataset.tgrade); renderTeacher(); if ($('#scr-map').classList.contains('active')) openMap(); overlay('ov-teacher'); });
  $$('[data-close]').forEach(b => b.onclick = () => overlay(null));
  // Taller: tocar o arrastrar para pintar
  const eb = $('#ed-board');
  eb.addEventListener('pointerdown', e => { const t = e.target.closest('.tile'); if (!t) return; ED.painting = true; edPaint(t); });
  eb.addEventListener('pointermove', e => { if (!ED.painting) return; const t = document.elementFromPoint(e.clientX, e.clientY)?.closest('#ed-board .tile'); if (t) edPaint(t); });
  window.addEventListener('pointerup', () => ED.painting = false);
  renderStart(); renderCoins(); sessionWatch();
  const onResize = () => {
    sizeBoard(); ['A', 'B'].forEach(fitTools);
    if ($('#scr-duo').classList.contains('active')) duoFit();
    if ($('#scr-editor').classList.contains('active')) fitBoard($('#ed-board'), $('#ed-wrap'), ED_COLS, ED_ROWS);
    if (S.tuto) ['A', 'B'].forEach(placeTuto);
  };
  window.addEventListener('resize', onResize);
  new ResizeObserver(onResize).observe($('#board-wrap'));
  $$('.duo-half').forEach(h => new ResizeObserver(duoFit).observe(h));
}
init();
