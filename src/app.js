(() => {
'use strict';
/* =====================================================================
   Pressure-sensing wheel · companion app prototype
   One state object (S, persisted) + transient UI state (U). Every change
   calls render(), which rebuilds HTML strings and morphs them into the DOM.
   ===================================================================== */

const $ = (s, r = document) => r.querySelector(s);
const now = () => Date.now();
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const NUMW = ['no', 'one', 'two', 'three', 'four', 'five'];
const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);
const REMOTE = location.hash === '#facilitator';

/* ---------------- icons (Lucide-style, 24px, stroke 2) ---------------- */
const P = {
  chevL: '<path d="m15 18-6-6 6-6"/>',
  chevR: '<path d="m9 18 6-6-6-6"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  checkC: '<circle cx="12" cy="12" r="10"/><path d="m8.5 12.2 2.4 2.4 4.6-5"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  xC: '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6M9 9l6 6"/>',
  wheel: '<circle cx="12" cy="12" r="9.5"/><path d="M2.9 10.4c3-1.1 6-1.6 9.1-1.6s6.1.5 9.1 1.6"/><circle cx="12" cy="12.8" r="2"/><path d="m11 14.6-.8 6.8M13 14.6l.8 6.8"/>',
  battery: '<rect x="2" y="7" width="17" height="10" rx="2.5"/><path d="M22 11v2"/><path d="M6 10.5v3M9.5 10.5v3M13 10.5v3"/>',
  bell: '<path d="M10.27 21a2 2 0 0 0 3.46 0"/><path d="M3.26 15.33A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.67C19.41 13.96 18 12.5 18 8A6 6 0 0 0 6 8c0 4.5-1.41 5.96-2.74 7.33"/>',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  watch: '<rect x="6" y="6" width="12" height="12" rx="3"/><path d="M12 9.5V12l1.5 1.5"/><path d="m8.5 6 .6-3h5.8l.6 3M8.5 18l.6 3h5.8l.6-3"/>',
  car: '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
  house: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .71-1.53l7-6a2 2 0 0 1 2.58 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  sliders: '<path d="M4 6h9.5M18.5 6H20M4 12h1.5M10.5 12H20M4 18h9.5M18.5 18H20"/><circle cx="16" cy="6" r="2.5"/><circle cx="8" cy="12" r="2.5"/><circle cx="16" cy="18" r="2.5"/>',
  gear: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  vibrate: '<path d="m2 8 2 2-2 2 2 2-2 2"/><path d="m22 8-2 2 2 2-2 2 2 2"/><rect width="8" height="14" x="8" y="5" rx="1.5"/>',
  vol: '<path d="M11 4.7a.7.7 0 0 0-1.2-.5L6.4 7.6a1.4 1.4 0 0 1-1 .4H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.4a1.4 1.4 0 0 1 1 .4l3.4 3.4a.7.7 0 0 0 1.2-.5z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.36 18.36a9 9 0 0 0 0-12.73"/>',
  mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/>',
  rain: '<path d="M4 14.9A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.24"/><path d="M16 14v6M8 14v6M12 16v6"/>',
  sunset: '<path d="M12 10V2"/><path d="m4.93 10.93 1.41 1.41"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="m19.07 10.93-1.41 1.41"/><path d="M22 22H2"/><path d="m16 6-4 4-4-4"/><path d="M16 18a4 4 0 0 0-8 0"/>',
  thermo: '<path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  pulse: '<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  lock: '<rect width="16" height="11" x="4" y="11" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  nav: '<path d="M3 11 22 2l-9 19-2-8-8-2Z"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  hand: '<path d="M18 11V6a2 2 0 0 0-4 0"/><path d="M14 10V4a2 2 0 0 0-4 0v2"/><path d="M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  eyeOff: '<path d="M10.73 5.08a10.74 10.74 0 0 1 11.2 6.57 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-1.44 2.49"/><path d="M14.08 14.16a3 3 0 0 1-4.24-4.24"/><path d="M17.48 17.5a10.75 10.75 0 0 1-15.42-5.15 1 1 0 0 1 0-.7 10.75 10.75 0 0 1 4.45-5.14"/><path d="m2 2 20 20"/>',
  power: '<path d="M12 2v10"/><path d="M18.4 6.6a9 9 0 1 1-12.77.04"/>',
  sqL: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 5.94A7 7 0 0 0 8.5 18.06" stroke-width="4"/>',
  sqR: '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 5.94A7 7 0 0 1 15.5 18.06" stroke-width="4"/>',
  download: '<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  ext: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  phone: '<rect width="14" height="20" x="5" y="2" rx="2"/><path d="M12 18h.01"/>',
};
const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[n] || ''}</svg>`;

/* ---------------- constants ---------------- */
const STEPS = [['pair', 'Pair'], ['connect', 'Connect'], ['calibrate', 'Calibrate grip'], ['alerts', 'Alert feel'], ['practise', 'Practise']];
const STEP_KEYS = STEPS.map(s => s[0]);
const SCREEN_NAMES = {
  pair: '01 Pair', connect: '02 Connect', calibrate: '03 Calibrate grip', alerts: '04 Alert feel', practise: '05 Practise',
  home: '06 Home', config: '07 Configurations', settings: 'Settings', driving: '08 While driving', satnav: '09 Phone during a drive',
  finished: '12 Drive finished', tired: '13 How tired', aches: '14 Aches & pains', easy: '15 How easy', done: '16 Done',
};
const TIRED = [['Wide awake', 'Alert and focused'], ['Fine', 'Normal for me'], ['A bit tired', 'Could do with a rest soon'], ['Tired', 'Had to work to stay focused'], ['Very sleepy', 'Struggled to keep my eyes open']];
const TIRED_LC = ['wide awake', 'fine', 'a bit tired', 'tired', 'very sleepy'];
const SEV = ['', 'Very mild', 'Mild', 'Moderate', 'Strong', 'Severe'];
const EASE = ['', 'Very easy', 'Quite easy', 'Okay', 'Quite hard', 'Very hard'];
const FACTORS = [['rain', 'Rain', 'rain'], ['dark', 'Dark or glare', 'darkness'], ['traffic', 'Heavy traffic', 'heavy traffic'], ['route', 'Unfamiliar route', 'an unfamiliar route'],
  ['drivers', 'Other drivers', 'other drivers'], ['works', 'Roadworks', 'roadworks'], ['long', 'Long drive', 'the length of the drive']];
const AREA_ROWS = [['neck', 'Neck'], ['sh', 'Shoulders'], ['ub', 'Upper back'], ['lb', 'Lower back'], ['arms', 'Arms & hands'], ['legs', 'Hips & legs']];
const SEV_AREAS = [['neck', 'Neck', 'neck'], ['shL', 'Left shoulder', 'left-shoulder'], ['shR', 'Right shoulder', 'right-shoulder'], ['ub', 'Upper back', 'upper-back'],
  ['lb', 'Lower back', 'lower-back'], ['arms', 'Arms & hands', 'arm and hand'], ['legs', 'Hips & legs', 'hip and leg']];
const TIMEOUT_MS = 10000;
const KEY = 'wheel-companion-proto-v1';

/* ---------------- state ---------------- */
const blankCheckin = (drive = 3, occasional = false) => ({ drive, occasional, cond: 'Rain, dark', tired: null, aches: null, areas: {}, sev: {}, ease: null, factors: {}, note: '', t0: 0 });
const DEF = () => ({
  v: 1, screen: 'pair', ret: null, setupDone: false, setupT0: 0,
  mode: 'parked', phoneDrive: 'app', driveT0: 0, navTo: null,
  wheelOn: true, perms: { notif: false, weather: false }, conn: { car: false, wear: false },
  vib: 60, tone: 45, spoken: false, answer: 'squeeze', alerts: { tired: true, tension: true, road: true },
  drivesDone: 2, keptOut: 1, pending: false, ci: blankCheckin(3),
  weather: 'wet', hands: { l: true, r: true },
  cal: { normal: false, firm: false },
  demo: false, showCar: true, showWheel: true, hintSeen: false,
  pid: 'P01', t0: now(), log: [],
});
const U = {
  dir: 'u', sheet: null, toast: null, prompt: null, carRes: null, banner: null, flash: null, buzz: null,
  pairFound: false, pairing: false, busy: null, fx: null, warn: false, calRead: 0, calHold: null, calNoteEarly: false,
  prac: { st: 'idle', res: null, t0: 0, deadline: 0 }, wizOpen: false, wmsg: null, view: 'phone', confirmReset: false, csvText: null, remoteSeen: 0,
};
let S = load() || DEF();
function load() {
  try {
    const raw = localStorage.getItem(KEY); if (!raw) return null;
    const o = JSON.parse(raw); if (!o || o.v !== 1) return null;
    const d = DEF();
    return { ...d, ...o, perms: { ...d.perms, ...o.perms }, conn: { ...d.conn, ...o.conn }, alerts: { ...d.alerts, ...o.alerts }, hands: { l: true, r: true }, cal: { ...d.cal, ...o.cal }, ci: { ...blankCheckin(), ...o.ci } };
  } catch (e) { return null; }
}
let saveT = 0;
function save() {
  if (REMOTE) return;
  clearTimeout(saveT);
  saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage unavailable: state lives in memory */ } }, 150);
}

/* ---------------- event log ---------------- */
function phoneKey() { return S.mode === 'driving' ? (S.phoneDrive === 'satnav' ? 'satnav' : 'driving') : S.screen; }
function log(ev, det = '', val = '') {
  if (REMOTE) return;
  const t = now();
  S.log.push({ ts: new Date(t).toISOString(), t: t - S.t0, ev, scr: phoneKey(), det: String(det), val: val === '' ? '' : String(val) });
  if (S.log.length > 6000) S.log.splice(0, S.log.length - 6000);
}
function csv() {
  const q = v => { const s = String(v ?? ''); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const rows = [['timestamp', 'elapsed_s', 'participant', 'event', 'screen', 'detail', 'value']];
  for (const e of S.log) rows.push([e.ts, (e.t / 1000).toFixed(2), S.pid, e.ev, SCREEN_NAMES[e.scr] || e.scr, e.det, e.val]);
  return rows.map(r => r.map(q).join(',')).join('\n');
}

/* ---------------- alert channels (Web Audio, vibration, speech) ---------------- */
let AC = null;
function audio() {
  try {
    if (!AC) { const C = window.AudioContext || window.webkitAudioContext; if (C) AC = new C(); }
    if (AC && AC.state === 'suspended') AC.resume();
  } catch (e) { AC = null; }
  return AC;
}
const TONES = { road: [659, 880], tired: [784, 988, 784], tension: [523, 659], practise: [880, 1175], test: [880, 1175], ok: [988, 1319], pair: [740, 988] };
function tone(kind) {
  const vol = S.tone / 100; if (vol <= 0) return;
  const a = audio(); if (!a) return;
  const notes = TONES[kind] || TONES.test; let t = a.currentTime + 0.02;
  for (const f of notes) {
    const o = a.createOscillator(), g = a.createGain();
    o.type = 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, 0.4 * vol), t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + 0.18); t += 0.17;
  }
}
function buzz(kind, side = 'both') {
  const s = S.vib; if (s <= 0) return;
  const L = Math.round(50 + s * 2.2);
  const pat = { road: [Math.round(L * 1.3)], tired: [L, 110, L, 110, L], tension: [Math.round(L * 1.2)], pair: [120, 100, 120], ok: [L, 80, L] }[kind] || [L, 90, L];
  try { if (navigator.vibrate) navigator.vibrate(pat); } catch (e) { /* not supported (iOS) */ }
  U.buzz = { side, until: now() + pat.reduce((a, b) => a + b, 0) + 250 };
  const ws = $('#wheelSim .ws'); if (ws) { ws.classList.remove('bz'); void ws.offsetWidth; ws.classList.add('bz'); }
}
function speak(text) {
  if (!S.spoken) return;
  try {
    if (!window.speechSynthesis) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text); u.lang = 'en-GB'; u.rate = 1.02;
    setTimeout(() => { try { speechSynthesis.speak(u); } catch (e) { } }, 520);
  } catch (e) { }
}
const verb = () => (S.answer === 'tap' ? 'Tap' : 'Squeeze');
const verbLc = () => verb().toLowerCase();

/* ---------------- labels ---------------- */
const vibLabel = v => (v <= 0 ? 'Off' : v <= 25 ? 'Light' : v <= 50 ? 'Medium' : v <= 75 ? 'Medium-strong' : 'Strong');
const toneLabel = v => (v <= 0 ? 'Off' : v + '%');
const fmtT = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };

/* =====================================================================
   SCREENS
   ===================================================================== */
function setupHdr(i) {
  return `<div class="hdr"><div class="hdr-row"><button class="circ" data-a="back" aria-label="Back">${ic('chevL')}</button>
  <div class="hdr-lbl">Step ${i + 1} of 5 · ${STEPS[i][1]}</div></div>
  <div class="segbar" aria-hidden="true">${[0, 1, 2, 3, 4].map(k => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div></div>`;
}
function ciHdr(i) {
  return `<div class="hdr"><div class="hdr-row"><div class="hdr-lbl">Post-drive check-in · ${i} of 3</div>
  <button class="circ end" data-a="ciClose" aria-label="Close check-in">${ic('x')}</button></div>
  <div class="segbar" aria-hidden="true">${[1, 2, 3].map(k => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div></div>`;
}
const scrOpen = (k, cls = '') => `<div class="scr ${cls} enter-${U.dir}" data-k="${k}">`;
const ttl = (t, sub) => `<div class="ttl"><h1 class="t-title">${t}</h1>${sub ? `<p class="t-sub">${sub}</p>` : ''}</div>`;
const foot = (inner, withLink) => `<div class="foot ${withLink ? 'wl' : ''}">${inner}</div>`;

function wheelArt() {
  return `<svg class="wheelart" viewBox="0 0 100 112" aria-hidden="true">
  <circle cx="50" cy="47" r="40" fill="none" stroke="#1C2530" stroke-width="12"/>
  <circle cx="50" cy="47" r="40" fill="none" stroke="#7D8794" stroke-width="1.3" stroke-dasharray="1.6 3.6" stroke-linecap="round"/>
  <path d="M12 44c12-5.5 25-8 38-8s26 2.5 38 8" fill="none" stroke="#1C2530" stroke-width="8" stroke-linecap="round"/>
  <path d="M45.5 52 43 84h14l-2.5-32Z" fill="#1C2530"/>
  <circle cx="50" cy="48" r="11" fill="#1C2530"/><circle cx="50" cy="48" r="3.4" fill="#5A6470"/>
  <rect x="33" y="80" width="34" height="14" rx="4" fill="#2453E8"/>
  <g fill="#fff"><rect x="40.5" y="83.6" width="2.4" height="6.8" rx="1.2"/><rect x="45.5" y="83.6" width="2.4" height="6.8" rx="1.2"/><rect x="50.5" y="83.6" width="2.4" height="6.8" rx="1.2"/><rect x="55.5" y="83.6" width="2.4" height="6.8" rx="1.2"/></g>
  <path d="M50 109v-8.5M46.6 104l3.4-3.6 3.4 3.6" fill="none" stroke="#2453E8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

/* 01 Pair */
function scrPair() {
  const steps = ['Fit the cover all the way round', 'Click the battery cartridge into its slot', 'Turn on Bluetooth on your phone', 'Squeeze with both hands for 3 s. It buzzes twice when ready.'];
  const devRow = U.pairFound
    ? `<hr><div class="dev-row"><span class="tile blue">${ic('wheel')}</span><div class="tx"><div class="t-strong">Wheel cover · A1B2</div><div class="t-cap">Found nearby · battery 86%</div></div>
       <button class="btn sm pri ${U.pairing ? 'busy' : ''}" data-a="pair">${U.pairing ? 'Pairing…' : 'Pair'}</button></div>` : '';
  return `${scrOpen('pair')}${setupHdr(0)}<div class="body">
  ${ttl('Pair your wheel', 'Takes about two minutes, while parked.')}
  <div class="card hero">${wheelArt()}<div class="tx"><div class="t-head">Battery cartridge</div>
    <p class="t-cap">Clicks into the bottom of the cover. No cables: swap in the charged spare.</p>
    <span class="chip green">${ic('battery')}Cartridge 86%</span></div></div>
  <div class="card steps">${steps.map((t, k) => `<div class="step ${k === 1 ? 'cur' : ''}"><span class="num">${k + 1}</span><span>${t}</span></div>`).join('')}</div>
  <div class="card dev"><div class="search"><span class="spin" aria-hidden="true"></span><span>Searching for your wheel…</span></div>${devRow}</div>
  </div>${foot(`<button class="link" data-a="sheet" data-v="trouble">Having trouble pairing?</button>`, true)}</div>`;
}

/* 02 Connect */
function connRow(key, kind, tile, icon, title, capt) {
  const on = kind === 'allow' ? S.perms[key] : S.conn[key];
  const busy = U.busy === key;
  const btn = on ? `<span class="btn sm done">${ic('check')}${kind === 'allow' ? 'Allowed' : 'Connected'}</span>`
    : `<button class="btn sm ${kind === 'allow' ? 'pri' : 'sec'} ${busy ? 'busy' : ''}" data-a="${kind}" data-v="${key}">${busy ? (kind === 'allow' ? 'Allowing…' : 'Connecting…') : (kind === 'allow' ? 'Allow' : 'Connect')}</button>`;
  return `<div class="row"><span class="tile ${tile}">${ic(icon)}</span><div class="tx"><div class="t-strong">${title}</div><div class="t-cap">${capt}</div></div>${btn}</div>`;
}
function scrConnect() {
  return `${scrOpen('connect')}${setupHdr(1)}<div class="body">
  ${ttl('Connect your car and apps')}
  <span class="chip green">${ic('checkC')}Wheel A1B2 paired · battery 86%</span>
  <div class="t-over">Permissions</div>
  <div class="card list">${connRow('notif', 'allow', 'blue', 'bell', 'Notifications', 'For prompts on your phone and car screen.')}
  ${connRow('weather', 'allow', 'amber', 'rain', 'Weather &amp; location', 'Adapts alerts to rain, ice and fog on your route.')}</div>
  <div class="t-over">Connections · optional</div>
  <div class="card list">${connRow('car', 'connect', 'blue', 'car', 'Car screen', 'CarPlay or Android Auto, for hands-free prompts.')}
  ${connRow('wear', 'connect', 'violet', 'watch', 'Health / Wearable app', 'Sleep and recovery data, e.g. Garmin or Apple Watch.')}</div>
  <p class="note">${ic('shield')}<span>Drive data stays on your phone unless you connect an app. You can change these later in Settings.</span></p>
  </div>${foot(`<button class="btn pri" data-a="cont">Continue</button>`)}</div>`;
}

/* 03 Calibrate */
function calFirmPct() {
  if (S.cal.firm) return 79;
  if (!U.calHold) return 0;
  const el = now() - U.calHold;
  return Math.min(80, 18 + el / 1000 * 70 + Math.sin(el / 90) * 2.5);
}
function scrCal() {
  const n = S.cal.normal, f = S.cal.firm, holding = !!U.calHold;
  const c1 = `<div class="card ${n ? '' : 'act'}"><div class="cal-h">${n ? `<span class="okc">${ic('checkC')}</span>` : ''}<span class="t-strong">1. Hold the wheel normally</span>${n ? '<span class="done-t">Done</span>' : ''}</div>
    ${n ? '' : `<div class="cal-st">Reading your grip…</div>`}
    <div class="meter"><i style="width:${n ? 38 : U.calRead}%" data-tick="m1"></i></div>
    <div class="m-lbl"><span>Light</span><span>Your normal</span><span>Firm</span></div></div>`;
  const left = Math.max(1, Math.ceil((3000 - (holding ? now() - U.calHold : 0)) / 1000));
  const st = f ? '' : holding ? `<div class="cal-st" data-tick="calst">Keep squeezing… ${left} s</div>`
    : `<div class="cal-st idle">${U.calNoteEarly ? 'Hold a little longer: 3 s with both hands.' : `Squeeze and hold for 3 s. You can also press and hold this card.`}</div>`;
  const hands = holding || f;
  const c2 = `<div class="card hold ${f ? '' : (n ? 'act' : 'dim')}" data-hold="firm" aria-label="Press and hold to simulate a firm squeeze">
    <div class="cal-h">${f ? `<span class="okc">${ic('checkC')}</span>` : ''}<span class="t-strong">2. Now squeeze firmly with both hands</span>${f ? '<span class="done-t">Done</span>' : ''}</div>${st}
    <div class="meter"><i class="blue" style="width:${calFirmPct()}%" data-tick="m2"></i><b style="left:38%"></b></div>
    <div class="m-lbl"><span>Light</span><span>Firm</span></div>
    <div class="handchips"><span class="chip ${hands ? 'green' : 'dim'}">${hands ? ic('check') : ''}Left hand</span><span class="chip ${hands ? 'green' : 'dim'}">${hands ? ic('check') : ''}Right hand</span></div></div>`;
  return `${scrOpen('calibrate')}${setupHdr(2)}<div class="body">
  ${ttl('Show us your normal grip', 'Do this while parked. It gives the wheel a starting point before your first drive.')}
  ${c1}${c2}
  <div class="card hr-card">${ic('heart')}<div class="tx"><div class="t-strong">Resting heart rate</div><div class="t-cap">Measured through your palms by the wheel</div></div>
  <div class="bpm">${n ? '68' : '–'}<small>bpm</small></div></div>
  <div class="callout">${ic('info')}<span>A firm squeeze is how you’ll answer the wheel, so it learns your “firm”.</span></div>
  </div>${foot(`<button class="btn pri" data-a="cont">${S.ret ? 'Save' : 'Continue'}</button>`)}</div>`;
}

/* 04 Alert feel */
function vibCard() {
  return `<div class="card feel"><div class="feel-h"><span class="tile blue ${U.fx === 'vib' ? 'wiggle' : ''}">${ic('vibrate')}</span>
  <div class="tx"><div class="t-strong">Vibration in the rim</div><div class="t-cap">Default alert. Fires nearest your hands.</div></div>
  <button class="btn sm sec" data-a="vibTest">Test</button></div>
  <input id="rngVib" class="rng" type="range" min="0" max="100" step="1" value="${S.vib}" data-in="vib" aria-label="Vibration strength" style="--v:${S.vib / 100}">
  <div class="rng-lbl"><span>No vibration</span><b data-lbl="vib">${vibLabel(S.vib)}</b><span>Strong</span></div></div>`;
}
function toneCard() {
  return `<div class="card feel"><div class="feel-h"><span class="tile blue ${U.fx === 'tone' ? 'sing' : ''}">${ic('vol')}</span>
  <div class="tx"><div class="t-strong">Alert tone</div><div class="t-cap">Through your car speakers when connected.</div></div>
  <button class="btn sm sec" data-a="tonePlay">Play</button></div>
  <input id="rngTone" class="rng" type="range" min="0" max="100" step="1" value="${S.tone}" data-in="tone" aria-label="Alert tone volume" style="--v:${S.tone / 100}">
  <div class="rng-lbl"><span>Silent</span><b data-lbl="tone">${toneLabel(S.tone)}</b><span>Loud</span></div></div>`;
}
const constraintNote = () => `<p class="note ${U.warn ? 'warn shake' : ''}" data-note="both">${ic('sliders')}<span>${U.warn ? 'Vibration and tone can’t both be off. Turn one up first.' : 'Vibration and tone can’t both be off, so prompts always reach you. Retune any time in Configurations.'}</span></p>`;
function spokenRow(card = true) {
  const inner = `<span class="tile blue">${ic('mic')}</span><div class="tx"><div class="t-strong">Spoken prompts</div>${card ? '<div class="t-cap">Optional. A short voice message after the tone.</div>' : ''}</div>
  <button class="tog" role="switch" aria-checked="${S.spoken}" aria-label="Spoken prompts" data-a="spoken" tabindex="-1"></button>`;
  return card ? `<div class="card togrow" data-a="spoken">${inner}</div>` : `<div class="row tap" data-a="spoken">${inner}</div>`;
}
function scrAlerts() {
  return `${scrOpen('alerts')}${setupHdr(3)}<div class="body">
  ${ttl('Set how alerts feel', 'Alerts are a vibration in the rim plus a short tone. Set them so you’d notice, without being startled.')}
  ${vibCard()}${toneCard()}${spokenRow(true)}${constraintNote()}
  </div>${foot(`<button class="btn pri" data-a="cont">Continue</button>`)}</div>`;
}

/* 05 Practise */
function pracArt() {
  const p = U.prac, act = p.st === 'active', r = p.res;
  const gl = r === 'l' ? '#2453E8' : '#6B7480', gr = r === 'r' ? '#2453E8' : '#6B7480';
  const chip = act ? `<span class="chip">${ic('vibrate')}Wheel buzzes</span>` : p.st === 'done' ? `<span class="chip ans">${ic('check')}Answered</span>` : `<span class="chip idle">${ic('vibrate')}Get ready…</span>`;
  return `<div class="prac-art ${act ? 'buzz' : ''}">${chip}<span class="hands">Hands at quarter to three</span>
  <svg viewBox="0 0 350 166" aria-hidden="true">
    <g class="halo"><circle cx="175" cy="103" r="53" fill="#13213D"/><circle cx="175" cy="103" r="53" fill="none" stroke="#2453E8" stroke-opacity=".45" stroke-width="1.5"/><circle cx="175" cy="103" r="46" fill="none" stroke="#2453E8" stroke-opacity=".3" stroke-width="1"/></g>
    <g class="wheel-g">
    <circle cx="175" cy="103" r="35" fill="none" stroke="#C9D0D9" stroke-width="7.5"/>
    <path d="M141 100c11-4.4 22.6-6.6 34-6.6s23 2.2 34 6.6" fill="none" stroke="#C9D0D9" stroke-width="6" stroke-linecap="round"/>
    <path d="M171 108l-2 28h12l-2-28Z" fill="#C9D0D9"/><circle cx="175" cy="104" r="9" fill="#C9D0D9"/><circle cx="175" cy="104" r="3" fill="#7D8794"/>
    <rect x="134" y="87" width="15" height="31" rx="7.5" fill="${gl}" stroke="#0E141B" stroke-width="2.5"/>
    <rect x="201" y="87" width="15" height="31" rx="7.5" fill="${gr}" stroke="#0E141B" stroke-width="2.5"/></g>
    <path d="M125 91a19 19 0 0 0 0 24" fill="none" stroke="${r === 'l' ? '#FFFFFF' : '#6B7480'}" stroke-width="2.5" stroke-linecap="round"/>
    ${r === 'l' ? '<path d="M117 86a27 27 0 0 0 0 34" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/>' : ''}
    <path d="M225 91a19 19 0 0 1 0 24" fill="none" stroke="${r === 'r' ? '#FFFFFF' : '#6B7480'}" stroke-width="2.5" stroke-linecap="round"/>
    ${r === 'r' || r == null ? `<path d="M233 86a27 27 0 0 1 0 34" fill="none" stroke="${r === 'r' ? '#FFFFFF' : '#6B7480'}" stroke-width="2.5" stroke-linecap="round"/>` : ''}
    <path d="M92 96l12 12M104 96l-12 12" stroke="${r === 'l' ? '#FFFFFF' : '#7D8794'}" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M247 103l6 6 12-12" fill="none" stroke="${r === 'l' ? '#7D8794' : '#FFFFFF'}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
  </svg></div>`;
}
function scrPrac() {
  const p = U.prac, V = verb(), v = verbLc(), r = p.res;
  const card = (side, over, ttlTxt, tile) => `<button class="pc ${r === side ? 'sel' : ''}" data-a="pracTap" data-v="${side}">
    <span class="tile ${tile}">${ic(side === 'l' ? 'sqL' : 'sqR')}</span><span class="t-over" style="${side === 'r' ? 'color:var(--accent)' : ''}">${over}</span><span class="t-head">${ttlTxt}</span></button>`;
  let res;
  const other = S.answer === 'tap' ? 'Prefer squeezing?' : 'Prefer tapping?';
  if (p.st === 'done' && r === 'r') res = `<div class="res">${ic('checkC')}<div class="tx"><b>Right ${v} detected</b><span>${other} Switch in Configurations.</span></div><button class="btn sm sec" data-a="pracRetry">Try again</button></div>`;
  else if (p.st === 'done' && r === 'l') res = `<div class="res no">${ic('xC')}<div class="tx"><b>Left ${v} detected</b><span>That’s no, so the prompt is dismissed. ${V} right for yes.</span></div><button class="btn sm sec" data-a="pracRetry">Try again</button></div>`;
  else if (p.st === 'done') res = `<div class="res late">${ic('clock')}<div class="tx"><b>No answer in 10 s</b><span>That counts as no. Try again and ${v} right for yes.</span></div><button class="btn sm sec" data-a="pracRetry">Try again</button></div>`;
  else if (p.st === 'active') res = `<div class="res wait">${ic('vibrate')}<div class="tx"><b>The wheel is asking you something</b><span>${V} right for yes, left for no · <span data-tick="pracLeft">${Math.ceil(Math.max(0, p.deadline - now()) / 1000)}</span> s left</span></div></div>`;
  else res = `<div class="res wait">${ic('vibrate')}<div class="tx"><b>Get ready</b><span>Keep your hands at quarter to three. The wheel will buzz in a moment.</span></div></div>`;
  return `${scrOpen('practise')}${setupHdr(4)}<div class="body">
  ${ttl('Answer without letting go', 'When the wheel buzzes, it’s asking you something. Answer without moving your hands.')}
  ${pracArt()}
  <div class="pc-row">${card('l', 'No · dismiss', `${V} left`, 'grey')}${card('r', 'Yes · accept', `${V} right`, 'blue')}</div>
  <p class="note">${ic('clock')}<span>No answer? The prompt times out after 10 s and counts as no.</span></p>
  ${res}
  </div>${foot(`<button class="btn pri" data-a="${S.ret ? 'cont' : 'finishSetup'}">${S.ret ? 'Done' : 'Finish setup'}</button>`)}</div>`;
}

/* 06 Home and tab screens */
function tabbar(active) {
  const t = (k, icn, lbl) => `<button data-a="tab" data-v="${k}" ${active === k ? 'aria-current="page"' : ''}><span class="pill">${ic(icn)}</span>${lbl}</button>`;
  return `<nav class="tabbar" aria-label="Main">${t('home', 'house', 'Home')}${t('config', 'sliders', 'Configurations')}${t('settings', 'gear', 'Settings')}</nav>`;
}
function fatigueCard() {
  if (!S.conn.wear) {
    return `<div class="card"><div class="ch"><div class="t-head">How rested you are</div><span class="chip lg plain">${ic('watch')}No wearable</span></div>
    <p class="t-cap" style="margin-top:10px">Connect a wearable to see how rested you are before you drive, using your sleep and recovery data.</p>
    <button class="btn sm sec ${U.busy === 'wear' ? 'busy' : ''}" style="margin-top:14px;align-self:flex-start" data-a="connect" data-v="wear">${U.busy === 'wear' ? 'Connecting…' : 'Connect wearable'}</button></div>`;
  }
  const seg = [0.55, 0.78, 1, 0, 0].map(o => `<i style="${o ? `background:var(--tired);opacity:${o}` : ''}"></i>`).join('');
  return `<div class="card"><div class="ch"><div><div class="t-head">How rested you are</div><div class="src">${ic('watch')}From Garmin · last night</div></div>
  <span class="chip lg violet">${ic('moon')}A bit tired</span></div>
  <div class="scale5">${seg}</div><div class="scale-lbl"><span>Fresh</span><span>Very tired</span></div>
  <div class="stats"><div><b>61/100</b><span>Sleep score</span></div><div><b>34</b><span>Body Battery</span></div><div><b>+6 bpm</b><span>Resting HR</span></div></div>
  <p class="advice violet">${ic('info')}<span>You may tire sooner today. Plan a break on long drives.</span></p></div>`;
}
function condCard() {
  if (!S.perms.weather) {
    return `<div class="card"><div class="ch"><div class="t-head">Current conditions</div><span class="chip lg plain">${ic('rain')}Weather off</span></div>
    <p class="p-sec">Allow weather &amp; location so alerts can adapt to rain, ice and fog on your route.</p>
    <button class="btn sm sec" style="margin-top:12px;align-self:flex-start" data-a="allow" data-v="weather">Allow</button></div>`;
  }
  const wet = S.weather === 'wet';
  return `<div class="card"><div class="ch"><div class="t-head">Current conditions</div>${wet ? `<span class="chip lg amber">${ic('rain')}Wet roads</span>` : `<span class="chip lg green">${ic('sun')}Dry roads</span>`}</div>
  <div class="wchips">${wet ? `<span class="chip">${ic('rain')}Rain 17:00</span><span class="chip">${ic('thermo')}4°C</span>` : `<span class="chip">${ic('sun')}Dry until 22:00</span><span class="chip">${ic('thermo')}7°C</span>`}<span class="chip">${ic('sunset')}Sunset 15:58</span></div>
  <p class="p-sec">${wet ? 'Driving one-handed at speed? The rim pulses to ask for both hands.' : 'Roads are dry. If they turn wet, icy or foggy, the rim pulses to ask for both hands.'}</p></div>`;
}
function learnCard() {
  const n = S.drivesDone;
  const pend = S.pending ? `<div class="pending">${ic('clock')}<span>Check-in for drive ${S.ci.drive > 5 ? '' : S.ci.drive} is waiting.</span><button class="link inl" data-a="ciOpen">Start</button></div>` : '';
  if (n >= 5) {
    return `<div class="card"><div class="learn-h"><div class="t-head">Personal alerts are on</div><button class="link inl" data-a="sheet" data-v="learning">What is learning?</button></div>
    <div class="learn-sub">Learned from 5 drives · thresholds set</div><div class="bar thick"><i style="width:100%;background:var(--ok)"></i></div>
    <p class="advice ok">${ic('checkC')}<span>Check-ins now come now and then, to keep thresholds right as your habits change.</span></p>${pend}</div>`;
  }
  const kept = S.keptOut > 0 ? `<p class="kept">${ic('eyeOff')}<span>${S.keptOut} drive${S.keptOut > 1 ? 's' : ''} kept out of your normal: you said you felt tired.</span></p>` : '';
  return `<div class="card"><div class="learn-h"><div class="t-head">Learning how you drive</div><button class="link inl" data-a="sheet" data-v="learning">What is learning?</button></div>
  <div class="learn-sub">${n === 0 ? 'No drives yet' : `Drive ${n} of 5`} · alerts start after drive 5</div>
  <div class="bar thick"><i style="width:${n * 20}%"></i></div>${kept}${pend}</div>`;
}
function scrHome() {
  const on = S.wheelOn;
  return `${scrOpen('home')}<div class="body g10">
  <div class="ttl tab"><span class="t-eyebrow">Good evening</span><h1 class="t-title">Home</h1></div>
  <div class="card wheelcard"><div class="top"><span class="tile ${on ? 'green' : 'grey'}">${ic('wheel')}</span>
    <div class="tx"><div class="t-strong">${on ? 'Wheel connected' : 'Wheel disconnected'}</div><div class="t-cap">${on ? 'Battery cartridge 86%' : 'Tap the power button to reconnect'}</div></div>
    <button class="power ${on ? '' : 'off'}" data-a="power" aria-label="${on ? 'Disconnect the wheel' : 'Reconnect the wheel'}">${ic('power')}</button></div>
    <div class="bar"><i style="width:${on ? 86 : 0}%"></i></div></div>
  ${fatigueCard()}${condCard()}${learnCard()}
  </div>${tabbar('home')}</div>`;
}
function alertRow(key, tile, icon, title, capt) {
  return `<div class="row tap" data-a="alertTog" data-v="${key}"><span class="tile ${tile}">${ic(icon)}</span><div class="tx"><div class="t-strong">${title}</div><div class="t-cap">${capt}</div></div>
  <button class="tog" role="switch" aria-checked="${S.alerts[key]}" aria-label="${title}" tabindex="-1" data-a="alertTog" data-v="${key}"></button></div>`;
}
function scrConfig() {
  return `${scrOpen('config')}<div class="body g10">
  <div class="ttl tab"><h1 class="t-title">Configurations</h1></div>
  <div class="t-over">Alerts</div>
  <div class="card list">${alertRow('tired', 'violet', 'moon', 'Tiredness', 'Grip and heart-rate changes that suggest you’re tiring.')}
  ${alertRow('tension', 'red', 'pulse', 'Tension &amp; aches', 'Long spells of tight grip. Suggests a stretch.')}
  ${alertRow('road', 'amber', 'rain', 'Road conditions', 'Asks for both hands on wet, icy or foggy roads at speed.')}</div>
  <div class="t-over">How you answer</div>
  <div class="seg" role="group" aria-label="How you answer"><button data-a="answer" data-v="squeeze" aria-pressed="${S.answer === 'squeeze'}">Squeeze</button><button data-a="answer" data-v="tap" aria-pressed="${S.answer === 'tap'}">Tap</button></div>
  <p class="t-cap" style="margin-top:-2px">Right = yes, left = no, with one squeeze or tap. No answer times out after 10 s.</p>
  <div class="t-over">How alerts feel</div>
  <div class="card list">
    <div class="row tap" data-a="sheet" data-v="vib"><span class="tile blue">${ic('vibrate')}</span><div class="tx"><div class="t-strong">Vibration</div></div><span class="val">${vibLabel(S.vib)}</span>${ic('chevR', 'chev')}</div>
    <div class="row tap" data-a="sheet" data-v="tone"><span class="tile blue">${ic('vol')}</span><div class="tx"><div class="t-strong">Alert tone</div></div><span class="val">${toneLabel(S.tone)}</span>${ic('chevR', 'chev')}</div>
    ${spokenRow(false)}</div>
  </div>${tabbar('config')}</div>`;
}
function setRow(tile, icon, title, capt, right, a, v) {
  return `<div class="row ${a ? 'tap' : ''}" ${a ? `data-a="${a}" data-v="${v || ''}"` : ''}><span class="tile ${tile}">${ic(icon)}</span><div class="tx"><div class="t-strong">${title}</div>${capt ? `<div class="t-cap">${capt}</div>` : ''}</div>${right}</div>`;
}
function scrSettings() {
  const chev = ic('chevR', 'chev');
  const pill = (on, a, v, lbl) => on ? `<span class="btn sm done">${ic('check')}${lbl}</span>` : `<button class="btn sm sec ${U.busy === v ? 'busy' : ''}" data-a="${a}" data-v="${v}">${U.busy === v ? 'Connecting…' : (a === 'allow' ? 'Allow' : 'Connect')}</button>`;
  return `${scrOpen('settings')}<div class="body g10">
  <div class="ttl tab"><h1 class="t-title">Settings</h1></div>
  <div class="t-over">Wheel</div>
  <div class="card list">${setRow(S.wheelOn ? 'green' : 'grey', 'wheel', 'Wheel cover · A1B2', S.wheelOn ? 'Connected · battery cartridge 86%' : 'Disconnected', '')}
  ${setRow('blue', 'refresh', 'Recalibrate grip', 'Redo your normal and firm grip', chev, 'redo', 'calibrate')}
  ${setRow('blue', 'sqR', 'Practise answering', `${verb()} right for yes, left for no`, chev, 'redo', 'practise')}
  ${setRow('blue', 'vibrate', 'Alert feel', 'Vibration, tone and spoken prompts', chev, 'redo', 'alerts')}</div>
  <div class="t-over">Connections</div>
  <div class="card list">${setRow('blue', 'car', 'Car screen', 'CarPlay or Android Auto', pill(S.conn.car, 'connect', 'car', 'Connected'))}
  ${setRow('violet', 'watch', 'Health / Wearable app', S.conn.wear ? 'Garmin · sleep and recovery' : 'Sleep and recovery data', pill(S.conn.wear, 'connect', 'wear', 'Connected'))}</div>
  <div class="t-over">Permissions</div>
  <div class="card list">${setRow('blue', 'bell', 'Notifications', 'Prompts on your phone and car screen', pill(S.perms.notif, 'allow', 'notif', 'Allowed'))}
  ${setRow('amber', 'rain', 'Weather &amp; location', 'Adapts alerts to the roads', pill(S.perms.weather, 'allow', 'weather', 'Allowed'))}</div>
  <div class="t-over">Privacy</div>
  <div class="card list">${setRow('grey', 'shield', 'Drive data stays on your phone', 'Unless you connect an app', '')}
  ${setRow('grey', 'refresh', 'Run setup again', 'Pair, connect, calibrate and practise', chev, 'redo', 'pair')}</div>
  <p class="t-cap" style="text-align:center;margin-top:4px">Companion app prototype · for user testing</p>
  </div>${tabbar('settings')}</div>`;
}

/* 08 / 09 driving */
function scrDriving() {
  const wet = S.weather === 'wet' && S.perms.weather;
  return `${scrOpen('driving', 'dark')}<div class="body drv">
  <div class="halo-o"><div class="halo-i">${ic('wheel')}</div></div>
  <h1 class="t-title">You’re driving</h1>
  <p class="drv-p">The app pauses while the car is moving. Eyes on the road: the wheel will let you know if anything needs you.</p>
  <div class="dlist">
    <div class="row"><span style="color:${S.wheelOn ? '#2FB673' : 'var(--on-inv-muted)'}">${ic('wheel')}</span><div class="tx"><div class="t-strong">${S.wheelOn ? 'Wheel connected' : 'Wheel disconnected'}</div><div class="t-cap">${S.wheelOn ? 'Battery 86%' : 'Prompts paused until it reconnects'}</div></div></div>
    <div class="row"><span style="color:${wet ? 'var(--weather-bright)' : '#2FB673'}">${ic(wet ? 'rain' : 'sun')}</span><div class="tx"><div class="t-strong">${wet ? 'Wet roads' : 'Dry roads'}</div><div class="t-cap">${wet ? 'Alerts come a little earlier' : 'Road prompts on standby'}</div></div></div>
    <div class="row"><span style="color:var(--accent-bright)">${ic('sqR')}</span><div class="tx"><div class="t-strong">${verb()} right or left</div><div class="t-cap">Yes or no to any prompt</div></div></div>
  </div></div>
  <div class="foot drv-foot">${ic('lock')}<span>Unlocks automatically when you park</span></div></div>`;
}
function mapSVG(dark, w, h, rain) {
  const C = dark ? { bg: '#18202A', blk: '#212A35', park: '#1D2B23', road: '#2A3440', route: '#3D6BFF', rain: '#3A4756', edge: '#0E141B' }
    : { bg: '#E3E6E0', blk: '#D5D9D2', park: '#D1E3CB', road: '#FFFFFF', route: '#2453E8', rain: '#A9B8C6', edge: '#FFFFFF' };
  // layout in a 390×844 frame, scaled to (w,h)
  const sx = w / 390, sy = h / 844;
  const X = v => (v * sx).toFixed(1), Y = v => (v * sy).toFixed(1);
  const streaks = rain ? [[50, 230], [270, 222], [340, 330], [245, 520], [40, 600], [320, 640], [180, 300], [95, 470], [300, 760], [210, 120]]
    .map(([x, y]) => `<path d="M${X(x)} ${Y(y)}l${(-6 * sx).toFixed(1)} ${(22 * sy).toFixed(1)}" stroke="${C.rain}" stroke-width="2" stroke-linecap="round"/>`).join('') : '';
  return `<svg class="mapfill" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
   <rect width="${w}" height="${h}" fill="${C.bg}"/>
   <rect x="${X(196)}" y="${Y(318)}" width="${X(96)}" height="${Y(118)}" rx="${X(10)}" fill="${C.blk}"/>
   <rect x="${X(206)}" y="${Y(610)}" width="${X(150)}" height="${Y(166)}" rx="${X(10)}" fill="${C.blk}"/>
   <rect x="${X(18)}" y="${Y(360)}" width="${X(86)}" height="${Y(170)}" rx="${X(10)}" fill="${C.park}"/>
   <rect x="${X(18)}" y="${Y(36)}" width="${X(80)}" height="${Y(220)}" rx="${X(10)}" fill="${C.blk}" opacity=".6"/>
   <g stroke="${C.road}" stroke-width="${(15 * Math.min(sx, sy * 1.6)).toFixed(1)}" fill="none" stroke-linecap="butt">
     <path d="M${X(122)} 0L${X(152)} ${Y(844)}"/><path d="M${X(302)} 0L${X(280)} ${Y(844)}"/>
     <path d="M0 ${Y(298)}L${X(390)} ${Y(262)}"/><path d="M0 ${Y(612)}C${X(130)} ${Y(598)} ${X(260)} ${Y(600)} ${X(390)} ${Y(548)}"/></g>
   <path d="M${X(152)} ${Y(844)}L${X(146)} ${Y(560)}C${X(142)} ${Y(480)} ${X(170)} ${Y(466)} ${X(220)} ${Y(462)}L${X(390)} ${Y(448)}" fill="none" stroke="${C.route}" stroke-width="${(8 * Math.min(sx, sy * 1.6)).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>
   ${streaks}
   <g transform="translate(${X(148)} ${Y(703)})"><circle r="${(16 * Math.min(sx, sy * 1.6)).toFixed(1)}" fill="${C.edge}"/><circle r="${(12.5 * Math.min(sx, sy * 1.6)).toFixed(1)}" fill="${C.route}"/>
   <path d="M0 -6.5L5 5.5L0 3L-5 5.5Z" fill="#fff" transform="scale(${Math.min(sx, sy * 1.6).toFixed(2)})"/></g></svg>`;
}
function navText() {
  return S.navTo ? ['6 mi · Membury Services', 'Added as your next stop'] : ['400 yd · A34 north', 'Satnav keeps the screen while you drive'];
}
function scrSatnav() {
  const [a, b] = navText();
  return `${scrOpen('satnav', 'full')}${mapSVG(false, 390, 844, S.weather === 'wet')}
  <div class="navcard">${ic('nav')}<div><b>${a}</b><span>${b}</span></div></div></div>`;
}

/* 12–16 check-in */
function lpCard(n, sub) {
  return `<div class="card"><div class="lp-h"><div class="t-strong">Learning how you drive</div><span class="lp-n">${Math.min(n, 5)} of 5</span></div>
  <div class="bar thick" style="margin-top:12px"><i style="width:${Math.min(n, 5) * 20}%"></i></div>${sub ? `<p class="t-cap" style="margin-top:10px">${sub}</p>` : ''}</div>`;
}
function scrFinished() {
  const c = S.ci, n = c.drive;
  const title = c.occasional ? 'Drive done' : `Drive ${n} of 5 done`;
  const sub = c.occasional ? 'Three quick questions keep the wheel’s thresholds right as your habits change.' : 'Three quick questions help the wheel learn what’s normal for you.';
  return `${scrOpen('finished')}<div class="body">
  <div class="big-ok">${ic('checkC')}</div>
  <div class="ttl" style="padding-top:4px">${'<h1 class="t-title">' + title + '</h1>'}<p class="t-sub">${sub}</p></div>
  <div class="card stats3"><div><b>42 min</b><span>Duration</span></div><div><b>28 mi</b><span>Distance</span></div><div><b>${c.cond}</b><span>Conditions</span></div></div>
  ${c.occasional ? '' : lpCard(n, n >= 5 ? 'Personal alerts start after this check-in.' : 'Personal alerts start after drive 5.')}
  <div class="callout">${ic('info')}<span>Your answers are matched with this drive’s grip and heart-rate data. A model on your phone uses them to set how sensitive the wheel is before alerts begin. Nothing leaves your phone.</span></div>
  </div>${foot(`<button class="btn pri" data-a="ciStart">Start check-in</button><button class="link grey" data-a="ciNot">Not now</button>`, true)}</div>`;
}
function scrTired() {
  const c = S.ci;
  return `${scrOpen('tired')}${ciHdr(1)}<div class="body">
  ${ttl('How tired do you feel?', 'Right now, now that you’ve parked.')}
  <div class="radios" role="radiogroup" aria-label="How tired do you feel?">${TIRED.map(([a, b], k) => `<button class="rad ${c.tired === k ? 'sel' : ''}" role="radio" aria-checked="${c.tired === k}" data-a="tiredPick" data-v="${k}">
    <span class="dot"></span><span class="tx"><span class="t-strong">${a}</span><span class="t-cap">${b}</span></span>
    <span class="lvl" aria-hidden="true">${[1, 2, 3, 4, 5].map(j => `<i class="${j <= k + 1 ? 'on' : ''}" style="height:${8 + j * 2}px"></i>`).join('')}</span></button>`).join('')}</div>
  </div>${foot(`<button class="btn pri" data-a="ciNext" ${c.tired == null ? 'disabled' : ''}>Next</button><button class="link grey" data-a="ciSkip">Skip question</button>`, true)}</div>`;
}
function bodyMap() {
  const a = S.ci.areas, rg = (k, el) => el.replace('<', `<`).replace('/>', ` class="rg ${a[k] ? 'on' : ''}" data-a="bodyTap" data-v="${k}"/>`);
  return `<div class="bodymap"><svg viewBox="0 0 96 150" aria-label="Back view body map">
  <circle cx="48" cy="12" r="10.5" class="rg static"/>
  ${rg('neck', '<rect x="43" y="23" width="10" height="7" rx="2"/>')}
  ${rg('shL', '<path d="M46.6 31H30c-5.5 0-9 3.2-9 8.4V43h25.6Z"/>')}
  ${rg('shR', '<path d="M49.4 31H66c5.5 0 9 3.2 9 8.4V43H49.4Z"/>')}
  ${rg('ub', '<rect x="27" y="45" width="42" height="24" rx="4"/>')}
  ${rg('lb', '<rect x="29" y="71" width="38" height="17" rx="4"/>')}
  ${rg('arms', '<path d="M11 45h8v34h-8zM77 45h8v34h-8zM11.5 82h7v22h-7zM77.5 82h7v22h-7z"/>')}
  <circle cx="15" cy="110" r="4" class="rg ${a.arms ? 'on' : ''}" data-a="bodyTap" data-v="arms"/><circle cx="81" cy="110" r="4" class="rg ${a.arms ? 'on' : ''}" data-a="bodyTap" data-v="arms"/>
  ${rg('legs', '<path d="M30 91h17v57h-13a4 4 0 0 1-4-4ZM49 91h17v53a4 4 0 0 1-4 4H49Z"/>')}
  </svg><span class="cap">Back view · L | R</span></div>`;
}
function selectedSev() { const a = S.ci.areas; return SEV_AREAS.filter(([k]) => a[k]); }
function scrAches() {
  const c = S.ci, yes = c.aches === 'yes', a = c.areas;
  const shLbl = a.shL && a.shR ? 'Shoulders' : a.shR ? 'Shoulders (right)' : a.shL ? 'Shoulders (left)' : 'Shoulders';
  const on = k => (k === 'sh' ? (a.shL || a.shR) : a[k]);
  const checks = AREA_ROWS.map(([k, l]) => `<button class="cbx ${on(k) ? 'on' : ''}" role="checkbox" aria-checked="${!!on(k)}" data-a="area" data-v="${k}"><span class="bx">${ic('check')}</span>${k === 'sh' ? shLbl : l}</button>`).join('');
  const sel = selectedSev();
  const sev = sel.length ? `<div class="card"><div class="sev-h"><span class="t-over">How bad?</span><span class="sev-k">1 = mild · 5 = severe</span></div>
    ${sel.map(([k, l]) => `<div class="sev"><div class="sev-t"><b>${l}</b>${c.sev[k] ? `<span>${SEV[c.sev[k]]}</span>` : '<span class="q">Tap a number</span>'}</div>
    <div class="sev-b">${[1, 2, 3, 4, 5].map(j => `<button class="${c.sev[k] === j ? 'on' : ''}" data-a="sev" data-v="${k}:${j}" aria-label="${l} ${j} of 5">${j}</button>`).join('')}</div></div>`).join('')}</div>` : '';
  return `${scrOpen('aches')}${ciHdr(2)}<div class="body">
  ${ttl('Any aches or pains?')}
  <div class="seg" role="group" aria-label="Any aches or pains?"><button data-a="aches" data-v="no" aria-pressed="${c.aches === 'no'}">No</button><button data-a="aches" data-v="yes" aria-pressed="${yes}">Yes</button></div>
  ${yes ? `<div class="card bodycard">${bodyMap()}<div class="checks">${checks}</div></div>${sev}` : ''}
  </div>${foot(`<button class="btn pri" data-a="ciNext" ${c.aches == null ? 'disabled' : ''}>Next</button><button class="link grey" data-a="ciSkip">Skip question</button>`, true)}</div>`;
}
function scrEasy() {
  const c = S.ci;
  return `${scrOpen('easy')}${ciHdr(3)}<div class="body">
  ${ttl('How easy was that drive?')}
  <div class="card"><div class="ease-h"><div class="t-head">${c.ease ? EASE[c.ease] : 'Tap a number'}</div>${c.ease ? `<span class="lp-n">${c.ease} of 5</span>` : ''}</div>
  <div class="ease-c" role="radiogroup" aria-label="How easy was that drive?">${[1, 2, 3, 4, 5].map(j => `<button class="${c.ease === j ? 'on' : ''}" role="radio" aria-checked="${c.ease === j}" data-a="ease" data-v="${j}">${j}</button>`).join('')}</div>
  <div class="ends"><span>Very easy</span><span>Very hard</span></div></div>
  <div class="t-over">What made it harder? · optional</div>
  <div class="fchips">${FACTORS.map(([k, l]) => `<button class="fchip ${c.factors[k] ? 'on' : ''}" aria-pressed="${!!c.factors[k]}" data-a="factor" data-v="${k}">${c.factors[k] ? ic('check') : ''}${l}</button>`).join('')}</div>
  <div class="t-over">Anything else? · optional</div>
  <input id="ciNote" class="txin" type="text" data-in="note" value="${esc(c.note)}" placeholder="e.g. Low sun on the A34 made it hard to see" autocomplete="off" enterkeyhint="done">
  </div>${foot(`<button class="btn pri" data-a="ciFinish">Finish</button><button class="link grey" data-a="ciSkipLast">Skip question</button>`, true)}</div>`;
}
function joinAnd(list) { return list.length <= 1 ? (list[0] || '') : list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1]; }
function taughtLines() {
  const c = S.ci, L = [];
  if (c.tired != null) L.push(['violet', 'moon', c.tired >= 2 ? `You felt ${TIRED_LC[c.tired]}, so this drive helps it recognise tiredness instead of counting as your normal.` : `You felt ${TIRED_LC[c.tired]}, so this drive counts towards your normal.`]);
  if (c.aches === 'yes') {
    let names = selectedSev().map(x => x[2]);
    if (names.includes('left-shoulder') && names.includes('right-shoulder')) names = names.filter(x => !x.includes('shoulder')).concat('shoulder');
    if (names.length) L.push(['red', 'pulse', `${cap1(joinAnd(names))} ache after 42 min: it will watch for long spells of tight grip.`]);
  } else if (c.aches === 'no') L.push(['red', 'pulse', 'No aches after 42 min, so this grip counts as comfortable for you.']);
  const fs = FACTORS.filter(([k]) => c.factors[k]);
  if (fs.length) L.push(['amber', c.factors.rain ? 'rain' : c.factors.dark ? 'sunset' : 'car', `${cap1(joinAnd(fs.map(f => f[2])))} made it harder, so alerts will come a little earlier in those conditions.`]);
  else if (c.ease) L.push(['amber', 'car', c.ease >= 4 ? 'You found it hard going, so it will watch drives like this more closely.' : 'It felt manageable, so it counts as routine conditions for you.']);
  if (!L.length) L.push(['blue', 'info', 'You skipped the questions, so this drive is kept without labels.']);
  return L;
}
function scrDone() {
  const c = S.ci, n = c.drive, r = 5 - n;
  const title = c.occasional ? 'Thanks, that drive is logged' : `Thanks, drive ${n} is logged`;
  const sub = c.occasional ? 'Your answers keep the wheel’s thresholds right as your habits change.'
    : r > 1 ? `${cap1(NUMW[r])} more drives until personal alerts start.` : r === 1 ? 'One more drive until personal alerts start.' : 'That was the last learning drive. Personal alerts start on your next drive.';
  return `${scrOpen('done')}<div class="body">
  <div class="big-ok">${ic('checkC')}</div>
  <div class="ttl" style="padding-top:4px"><h1 class="t-title">${title}</h1><p class="t-sub">${sub}</p></div>
  ${c.occasional ? '' : lpCard(n, '')}
  <div class="card taught"><div class="t-over">What this drive taught the wheel</div>
  ${taughtLines().map(([t, i, txt]) => `<div class="it"><span class="tile ${t}">${ic(i)}</span><span>${txt}</span></div>`).join('')}</div>
  <p class="note">${ic('shield')}<span>Your answers stay on your phone.</span></p>
  </div>${foot(`<button class="btn pri" data-a="ciDone">Done</button>`)}</div>`;
}

const SCREENS = {
  pair: scrPair, connect: scrConnect, calibrate: scrCal, alerts: scrAlerts, practise: scrPrac,
  home: scrHome, config: scrConfig, settings: scrSettings, driving: scrDriving, satnav: scrSatnav,
  finished: scrFinished, tired: scrTired, aches: scrAches, easy: scrEasy, done: scrDone,
};
const DARK = { driving: 1 };

/* ---------------- overlays ---------------- */
const BN = {
  road: { over: 'Road conditions', icon: 'rain', col: 'var(--weather)', title: 'Wet roads · both hands, please', body: 'The rim is pulsing. Hold the wheel at quarter to three until the rain eases.', hint: () => 'Clears by itself once both hands are on' },
  tired: { over: 'Tiredness', icon: 'moon', col: 'var(--tired)', title: 'Signs of tiredness', body: 'Your grip and heart rate have changed over the last 20 min. Membury Services is 6 mi ahead.', hint: () => `${verb()} right: directions · ${verb()} left: dismiss` },
  tension: { over: 'Tension', icon: 'pulse', col: 'var(--tension)', title: 'Tight grip for 40 minutes', body: 'Try relaxing your hands on the next straight. A stretch at your next stop will help your shoulders.', hint: () => `${verb()} left, or just wait, to dismiss` },
  checkin: { over: 'Post-drive check-in', icon: 'clock', col: 'var(--accent)', title: 'How was that drive?', body: 'Three quick questions help the wheel learn what’s normal for you. About 30 seconds.', hint: () => 'Tap to start · only shown once you’ve parked' },
};
function bannerFor() {
  if (!S.perms.notif) return null;
  if (S.mode === 'driving' && U.prompt) return U.prompt.type;
  if (S.mode === 'parked' && U.banner) return 'checkin';
  return null;
}
function banner(type) {
  const d = BN[type];
  return `<button class="banner" data-a="bannerTap" data-v="${type}" data-k="bn-${type}" aria-live="polite"><span class="appic">${ic('wheel')}</span><span class="tx">
  <span class="bn-top"><span class="bn-over" style="color:${d.col}">${ic(d.icon)}${d.over}</span><span class="bn-now">now</span></span>
  <span class="bn-title" style="display:block">${d.title}</span><span class="bn-body" style="display:block">${d.body}</span><span class="bn-hint" style="display:block">${d.hint()}</span></span></button>`;
}
function sheetHTML(k) {
  let inner = '';
  if (k === 'learning') {
    const items = ['Drives 1–5: personal alerts stay off. The wheel records your grip, hand position and heart rate, and you answer 3 questions after each drive.',
      'Your answers label each drive (tired, aching, hard conditions), so the model learns the difference between “normal for you” and a warning sign.',
      'After drive 5, the model on your phone sets sensor sensitivity and alert thresholds. Personal alerts start.',
      'Check-ins become occasional, to keep thresholds right as habits change.'];
    inner = `<div class="sheet-h"><h2 class="t-title">How the answers are used</h2><button class="circ" data-a="closeSheet" aria-label="Close">${ic('x')}</button></div>
    <div class="numlist">${items.map((t, i) => `<div class="it"><span class="n">${i + 1}</span><span>${t}</span></div>`).join('')}</div>
    <p class="note">${ic('rain')}<span>Road-condition prompts work from your first drive.</span></p>
    <button class="btn pri" data-a="closeSheet">Got it</button>`;
  } else if (k === 'trouble') {
    const items = ['Check the cartridge has clicked into the bottom of the cover.', 'Keep your phone within a metre of the wheel, with Bluetooth on.', 'Squeeze with both hands for 3 s, until the wheel buzzes twice.', 'Still not found? Turn Bluetooth off and on again, then search again.'];
    inner = `<div class="sheet-h"><h2 class="t-title">Having trouble pairing?</h2><button class="circ" data-a="closeSheet" aria-label="Close">${ic('x')}</button></div>
    <div class="numlist">${items.map((t, i) => `<div class="it"><span class="n">${i + 1}</span><span>${t}</span></div>`).join('')}</div>
    <button class="btn pri" data-a="searchAgain">Search again</button>`;
  } else if (k === 'vib' || k === 'tone') {
    inner = `<div class="sheet-h"><h2 class="t-title">${k === 'vib' ? 'Vibration' : 'Alert tone'}</h2><button class="circ" data-a="closeSheet" aria-label="Close">${ic('x')}</button></div>
    ${k === 'vib' ? vibCard() : toneCard()}${constraintNote()}<button class="btn pri" data-a="closeSheet">Done</button>`;
  }
  return `<div class="scrim" data-a="closeSheet" data-k="scrim"></div><div class="sheet" role="dialog" aria-modal="true" data-k="sheet-${k}"><div class="grab"></div>${inner}</div>`;
}
function overlayHTML() {
  let h = '';
  const b = bannerFor(); if (b) h += banner(b);
  if (U.sheet && S.mode === 'parked') h += sheetHTML(U.sheet);
  if (U.toast) h += `<div class="toast" role="status" data-k="toast">${esc(U.toast.msg)}</div>`;
  return h;
}

/* ---------------- car screen ---------------- */
function carHTML() {
  const dock = `<div class="dock"><div class="tm">9:41</div><div class="di on">${ic('wheel')}</div><div class="di">${ic('nav')}</div><div class="di">${ic('vol')}</div><div class="di">${ic('gear')}</div></div>`;
  const map = `<div class="carmap">${mapCar()}</div>`;
  let card = '';
  const p = U.prompt, connected = S.conn.car;
  if (!connected) {
    card = `<div class="carmsg"><div><b>Car screen not connected</b><span>Connect CarPlay or Android Auto in the app’s setup or Settings to see prompts here.</span></div></div>`;
    return `<div class="car-root car-dim" data-k="car-off">${dock}${map}${card}</div>`;
  }
  if (S.mode !== 'driving') {
    card = `<div class="carmsg"><div><b>Parked</b><span>Prompts from the wheel appear here while you drive.</span></div></div>`;
    return `<div class="car-root car-dim" data-k="car-parked">${dock}${map}${card}</div>`;
  }
  const V = verb();
  if (p && p.type === 'road') {
    const hand = (side, lbl) => S.hands[side] ? `<span class="cc-chip on">${ic('check')}${lbl} hand on</span>` : `<span class="cc-chip off">${ic('hand')}${lbl} hand off</span>`;
    const miss = !S.hands.l && !S.hands.r ? 'on both sides' : !S.hands.l ? 'on the left' : 'on the right';
    card = `<div class="ccard" data-k="cc-road"><div class="cc-h"><span class="cc-t" style="background:rgba(242,165,22,.2);color:var(--weather-bright)">${ic('rain')}</span>
    <div><div class="cc-over" style="color:var(--weather-bright)">Road conditions</div><div class="cc-title">Both hands on the wheel</div></div></div>
    <p class="cc-body">Wet road at 62 mph. Hold at quarter to three until the rain eases.</p>
    <div class="cc-chips">${hand('l', 'Left')}${hand('r', 'Right')}</div>
    <p class="cc-hint">${ic('vibrate')}<span>Rim pulsing ${miss} · clears when both hands are on</span></p></div>`;
  } else if (p && p.type === 'tired') {
    card = `<div class="ccard" data-k="cc-tired"><div class="cc-h"><span class="cc-t" style="background:rgba(91,63,214,.25);color:var(--tired-bright)">${ic('moon')}</span>
    <div><div class="cc-over" style="color:var(--on-inv-muted)">Signs of tiredness</div><div class="cc-title">Take a break soon?</div></div></div>
    <p class="cc-body">Your grip has loosened and your heart rate has dropped over 20 min. Membury Services is 6 mi ahead.</p>
    <div class="cc-boxes"><div class="cc-box ${U.flash && U.flash.side === 'l' ? 'hit' : ''}" data-a="carTap" data-v="l">${ic('sqL')}<b>${V} left</b><span>No thanks</span></div>
    <div class="cc-box yes ${U.flash && U.flash.side === 'r' ? 'hit' : ''}" data-a="carTap" data-v="r">${ic('sqR')}<b>${V} right</b><span>Directions to Membury</span></div></div>
    ${timerHTML(p)}</div>`;
  } else if (p && p.type === 'tension') {
    card = `<div class="ccard" data-k="cc-tension"><div class="cc-h"><span class="cc-t" style="background:rgba(194,70,42,.25);color:var(--tension-bright)">${ic('pulse')}</span>
    <div><div class="cc-over" style="color:var(--tension-bright)">Tension</div><div class="cc-title">Tight grip for 40 minutes</div></div></div>
    <p class="cc-body">Try relaxing your hands on the next straight. A stretch at your next stop will help your shoulders.</p>
    <div class="cc-boxes one"><div class="cc-box" data-a="carTap" data-v="l">${ic('sqL')}<b>${V} left</b><span>Dismiss, or just wait</span></div></div>
    ${timerHTML(p, 'Dismisses by itself in')}</div>`;
  } else if (U.carRes) {
    const r = U.carRes;
    const tone = r.good ? ['rgba(26,135,84,.25)', '#3CC37F', r.icon || 'checkC'] : ['rgba(167,176,188,.16)', 'var(--on-inv-muted)', r.icon || 'info'];
    card = `<div class="ccard" data-k="cc-res-${r.id}"><div class="cc-h"><span class="cc-t" style="background:${tone[0]};color:${tone[1]}">${ic(tone[2])}</span>
    <div><div class="cc-over" style="color:var(--on-inv-muted)">${r.over}</div><div class="cc-title">${r.title}</div></div></div><p class="cc-body">${r.body}</p></div>`;
  }
  const [a, b] = navText();
  const nav = card ? '' : `<div class="carnav">${ic('nav')}<div><b>${a}</b><span>${S.navTo ? b : 'A34 · 62 mph'}</span></div></div>`;
  return `<div class="car-root" data-k="car-drive">${dock}${map}${card}${nav}</div>`;
}
function timerHTML(p, lbl = 'No answer? Times out in') {
  const left = Math.max(0, p.deadline - now());
  return `<div class="cc-timer"><i style="width:${(left / TIMEOUT_MS * 100).toFixed(1)}%" data-tick="ctbar"></i></div><p class="cc-tt">${lbl} <span data-tick="ctnum">${Math.ceil(left / 1000)}</span> s</p>`;
}
let carMapCache = { key: '', html: '' };
function mapCar() {
  const k = S.weather;
  if (carMapCache.key !== k) {
    const w = 728, h = 480, rain = S.weather === 'wet';
    const streaks = rain ? [[520, 60], [770, 110], [380, 300], [540, 420], [650, 220], [300, 170]].map(([x, y]) => `<path d="M${x - 72} ${y}l-7 24" stroke="#3A4756" stroke-width="2.4" stroke-linecap="round"/>`).join('') : '';
    carMapCache = { key: k, html: `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="${w}" height="${h}" fill="#18202A"/>
      <rect x="430" y="58" width="122" height="94" rx="10" fill="#212A35"/><rect x="623" y="298" width="140" height="110" rx="10" fill="#212A35"/>
      <rect x="420" y="318" width="90" height="120" rx="10" fill="#1D2B23"/><rect x="40" y="270" width="200" height="150" rx="10" fill="#1E2630"/>
      <g stroke="#2A3440" stroke-width="16" fill="none"><path d="M405 0 418 480"/><path d="M700 0 676 480"/><path d="M0 222C260 215 500 200 728 168"/><path d="M0 458C300 440 520 420 728 380"/></g>
      <path d="M420 480V300C420 230 440 205 520 200L728 182" fill="none" stroke="#3D6BFF" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      ${streaks}<g transform="translate(420 408)"><circle r="17" fill="#0E141B"/><circle r="13.5" fill="#3D6BFF"/><path d="M0 -7L5.5 6L0 3.2L-5.5 6Z" fill="#fff"/></g></svg>` };
  }
  return carMapCache.html;
}

/* ---------------- simulated wheel ---------------- */
function wheelHTML() {
  const p = U.prompt, road = p && p.type === 'road';
  const pl = road && !S.hands.l, pr = road && !S.hands.r;
  const fl = U.flash && U.flash.side === 'l', fr = U.flash && U.flash.side === 'r';
  let st, sm, warn = false;
  if (!S.wheelOn) { st = 'Wheel disconnected'; sm = 'Prompts are paused until it reconnects (Home → power button).'; }
  else if (road) { st = `Rim pulsing ${pl && pr ? 'on both sides' : pl ? 'on the left' : 'on the right'}`; sm = 'Put both hands back to clear the road-conditions prompt.'; warn = true; }
  else if (p) { st = `Asking: ${p.type === 'tired' ? 'take a break?' : 'relax your grip'}`; sm = `${verb()} right for yes, left for no. Times out after 10 s.`; warn = true; }
  else if (S.mode === 'driving') { st = S.hands.l && S.hands.r ? 'Both hands on · rim quiet' : `${!S.hands.l && !S.hands.r ? 'No hands' : !S.hands.l ? 'Left hand off' : 'Right hand off'} · rim quiet`; sm = S.weather === 'wet' ? 'Wet roads: one hand off at speed starts a road prompt.' : 'Dry roads: road prompts are on standby.'; }
  else { st = 'Parked'; sm = 'Click a grip to squeeze it. Hand toggles take effect while driving.'; }
  const grip = (side, x) => `<g class="grip ${S.hands[side] ? '' : 'off'} ${(side === 'l' ? fl : fr) ? 'sq' : ''}" data-a="w:gest" data-v="${side}" role="button" aria-label="${verb()} ${side === 'l' ? 'left' : 'right'}">
    <rect x="${x}" y="58" width="22" height="44" rx="11" fill="#6B7480" stroke="#0E141B" stroke-width="3"/></g>`;
  return `<div class="ws ${pl ? 'pl' : ''} ${pr ? 'pr' : ''}" data-k="ws">
  <svg viewBox="0 0 150 150" aria-hidden="false">
    <circle class="pulse-ring pulse-l" cx="75" cy="80" r="60" fill="none" stroke="#F2A516" stroke-width="6" stroke-dasharray="70 307" stroke-dashoffset="-153.5"/>
    <circle class="pulse-ring pulse-r" cx="75" cy="80" r="60" fill="none" stroke="#F2A516" stroke-width="6" stroke-dasharray="70 307" stroke-dashoffset="35"/>
    <g class="wsw"><circle cx="75" cy="80" r="52" fill="none" stroke="#1C2530" stroke-width="13"/>
    <circle cx="75" cy="80" r="52" fill="none" stroke="#7D8794" stroke-width="1.3" stroke-dasharray="1.6 3.6" stroke-linecap="round"/>
    <path d="M26 76c16-7 32.5-10.5 49-10.5S108 69 124 76" fill="none" stroke="#1C2530" stroke-width="10" stroke-linecap="round"/>
    <path d="M70 86l-3 42h16l-3-42Z" fill="#1C2530"/><circle cx="75" cy="80" r="14" fill="#1C2530"/><circle cx="75" cy="80" r="4.5" fill="#5A6470"/>
    ${grip('l', 12)}${grip('r', 116)}</g>
  </svg>
  <div class="ws-info"><div class="ws-st ${warn ? 'warn' : ''}">${st}<small>${sm}</small></div>
  <div class="ws-btns">
    <button class="wsb ${S.hands.l ? '' : 'offst'}" data-a="w:hand" data-v="l">${ic('hand')}Left hand ${S.hands.l ? 'on' : 'off'}</button>
    <button class="wsb ${S.hands.r ? '' : 'offst'}" data-a="w:hand" data-v="r">${ic('hand')}Right hand ${S.hands.r ? 'on' : 'off'}</button>
    <button class="wsb" data-a="w:gest" data-v="l">${ic('sqL')}${verb()} left</button>
    <button class="wsb go" data-a="w:gest" data-v="r">${ic('sqR')}${verb()} right</button>
  </div>
  <div class="ws-keys"><kbd>←</kbd> <kbd>→</kbd> answer · <kbd>Q</kbd> <kbd>E</kbd> left / right hand · <kbd>H</kbd> both hands on · <kbd>\`</kbd> facilitator</div></div></div>`;
}

/* ---------------- facilitator panel ---------------- */
function wizHTML() {
  const p = U.prompt, t = now();
  const promptTxt = p ? `${{ road: 'Road conditions', tired: 'Tiredness', tension: 'Tension' }[p.type]}${p.deadline ? ` · ${Math.ceil(Math.max(0, p.deadline - t) / 1000)} s left` : ' · until both hands on'}` : 'None';
  const seg = (a, opts, cur, cls = '') => `<div class="wseg ${cls}">${opts.map(([v, l]) => `<button data-a="${a}" data-v="${v}" aria-pressed="${String(cur) === String(v)}">${l}</button>`).join('')}</div>`;
  const learning = S.drivesDone < 5;
  const msg = U.wmsg ? `<div class="wz-msg ${U.wmsg.kind === 'info' ? 'info' : ''}"><span>${esc(U.wmsg.text)}</span>${U.wmsg.act ? `<button class="wb warn" style="height:34px" data-a="${U.wmsg.act[1]}" data-v="${U.wmsg.act[2] || ''}">${U.wmsg.act[0]}</button>` : ''}</div>` : '';
  const logRows = S.log.slice(-40).reverse().map(e => `<div><time>${fmtT(e.t)}</time><span><b>${esc(e.ev)}</b>${e.det ? ' · ' + esc(e.det) : ''}${e.val ? ' · ' + esc(e.val) : ''}</span></div>`).join('') || '<div><time>–</time><span>No events yet.</span></div>';
  const screens = Object.keys(SCREEN_NAMES).filter(k => k !== 'driving' && k !== 'satnav');
  return `<div class="wz-h"><h2>Facilitator</h2>${REMOTE ? '' : `<a class="wb" style="height:40px" href="#facilitator" target="_blank" rel="noopener" title="Open these controls in a second window">${ic('ext')}Second window</a>`}
  ${REMOTE ? '' : `<button class="wz-x" data-a="w:close" aria-label="Close facilitator panel">${ic('x')}</button>`}</div>
  ${REMOTE ? `<p class="wz-note" style="margin:-4px 0 10px">${U.remoteSeen && t - U.remoteSeen < 4000 ? 'Connected to the prototype window.' : 'Waiting for the prototype window… keep it open in this browser.'}</p>` : ''}
  <dl class="wz-stat"><dt>Participant</dt><dd>${esc(S.pid || '–')}</dd><dt>Session</dt><dd data-tick="wsess">${fmtT(t - S.t0)}</dd>
  <dt>Phone</dt><dd>${SCREEN_NAMES[phoneKey()]}</dd><dt>Car</dt><dd class="${S.mode === 'driving' ? 'live' : ''}">${S.mode === 'driving' ? `Driving · <span data-tick="wdrive">${fmtT(t - S.driveT0)}</span>` : 'Parked'}</dd>
  <dt>Prompt</dt><dd class="${p ? 'live' : ''}" data-tick="wprompt">${promptTxt}</dd><dt>Learning</dt><dd>${learning ? `${S.drivesDone} of 5 drives · personal alerts off` : 'Done · personal alerts on'}</dd></dl>
  ${msg}
  <section class="wz-sec"><h3>Drive</h3><div class="wz-grid">
    <button class="wb ${S.mode === 'driving' ? 'warn' : 'pri'} wide" data-a="w:drive">${S.mode === 'driving' ? 'Park (ends the drive)' : 'Start drive'} <kbd>D</kbd></button></div>
    <div class="wz-row"><span class="lb">Phone shows while driving</span>${seg('w:phoneDrive', [['app', 'App (locked)'], ['satnav', 'Satnav']], S.phoneDrive)}</div></section>
  <section class="wz-sec"><h3>Trigger a prompt</h3><div class="wz-grid g3">
    <button class="wb road" data-a="w:fire" data-v="road">Road <kbd>1</kbd></button><button class="wb tired" data-a="w:fire" data-v="tired">Tiredness <kbd>2</kbd></button><button class="wb tension" data-a="w:fire" data-v="tension">Tension <kbd>3</kbd></button></div>
    <div class="wz-grid" style="margin-top:8px"><button class="wb" data-a="w:clear">Clear prompt</button><button class="wb" data-a="w:offer">Offer check-in</button></div>
    <p class="wz-note">Road fires when it’s wet, the car is moving and a hand comes off. ${learning ? 'Tiredness and tension stay off during learning (drives 1–5).' : ''}</p></section>
  <section class="wz-sec"><h3>Wheel</h3>
    <div class="wz-row"><span class="lb">Left hand</span>${seg('w:handSet', [['l1', 'On'], ['l0', 'Off']], S.hands.l ? 'l1' : 'l0')}</div>
    <div class="wz-row"><span class="lb">Right hand</span>${seg('w:handSet', [['r1', 'On'], ['r0', 'Off']], S.hands.r ? 'r1' : 'r0')}</div>
    <div class="wz-grid g4" style="margin-top:6px"><button class="wb" data-a="w:gestK" data-v="squeeze:l">Squeeze L</button><button class="wb" data-a="w:gestK" data-v="squeeze:r">Squeeze R</button>
    <button class="wb" data-a="w:gestK" data-v="tap:l">Tap L</button><button class="wb" data-a="w:gestK" data-v="tap:r">Tap R</button></div>
    <div class="wz-grid" style="margin-top:8px"><button class="wb" data-a="w:both">Both hands on <kbd>H</kbd></button><button class="wb" data-a="w:firm">Firm squeeze 3 s <kbd>B</kbd></button></div>
    <p class="wz-note">Answers only count with the gesture set in Configurations (now: ${S.answer}). The other gesture is logged as a wrong gesture.</p></section>
  <section class="wz-sec"><h3>World</h3>
    <div class="wz-row"><span class="lb">Weather</span>${seg('w:weather', [['wet', 'Wet'], ['dry', 'Dry']], S.weather)}</div>
    <div class="wz-row"><span class="lb">Learning drives done</span>${seg('w:drives', [0, 1, 2, 3, 4, 5].map(n => [n, n === 5 ? '5 ✓' : n]), S.drivesDone)}</div>
    <div class="wz-row"><span class="lb">Wheel</span>${seg('w:wheel', [['1', 'Connected'], ['0', 'Off']], S.wheelOn ? '1' : '0')}</div>
    <div class="wz-row"><span class="lb">Wearable</span>${seg('w:conn', [['wear1', 'Connected'], ['wear0', 'None']], S.conn.wear ? 'wear1' : 'wear0')}</div>
    <div class="wz-row"><span class="lb">Car screen</span>${seg('w:conn', [['car1', 'Connected'], ['car0', 'Off']], S.conn.car ? 'car1' : 'car0')}</div>
    <div class="wz-row"><span class="lb">Notifications</span>${seg('w:perm', [['notif1', 'Allowed'], ['notif0', 'Off']], S.perms.notif ? 'notif1' : 'notif0')}</div>
    <div class="wz-row"><span class="lb">Weather &amp; location</span>${seg('w:perm', [['weather1', 'Allowed'], ['weather0', 'Off']], S.perms.weather ? 'weather1' : 'weather0')}</div></section>
  <section class="wz-sec"><h3>Jump</h3><div class="wz-grid">
    <button class="wb" data-a="w:preset" data-v="setup">Start of setup</button><button class="wb" data-a="w:preset" data-v="skip">Skip setup (Figma state)</button></div>
    <select class="wz-in" style="margin-top:8px" data-in="w:jump" aria-label="Jump to screen"><option value="">Go to a screen…</option>${screens.map(k => `<option value="${k}">${SCREEN_NAMES[k]}</option>`).join('')}</select>
    <div class="wz-row"><label for="wzDemo">Pre-fill check-in with the Figma answers</label>${seg('w:demo', [['1', 'On'], ['0', 'Off']], S.demo ? '1' : '0')}</div></section>
  <section class="wz-sec"><h3>View</h3>
    <div class="wz-row"><span class="lb">Car screen on stage</span>${seg('w:show', [['car1', 'Show'], ['car0', 'Hide']], S.showCar ? 'car1' : 'car0')}</div>
    <div class="wz-row"><span class="lb">Simulated wheel on stage</span>${seg('w:show', [['wheel1', 'Show'], ['wheel0', 'Hide']], S.showWheel ? 'wheel1' : 'wheel0')}</div>
    <div class="wz-row"><span class="lb">On a phone, show</span>${seg('w:view', [['phone', 'Phone'], ['car', 'Car screen']], U.view)}</div></section>
  <section class="wz-sec"><h3>Session &amp; log</h3>
    <div class="wz-row"><label for="wzPid">Participant ID</label><input id="wzPid" class="wz-in" style="width:140px" data-in="w:pid" value="${esc(S.pid)}" autocomplete="off"></div>
    <div class="wz-grid" style="margin-top:6px"><button class="wb" data-a="w:csvDl">${ic('download')}Download CSV</button><button class="wb" data-a="w:csvCopy">${ic('copy')}Copy CSV</button>
    ${U.confirmReset ? `<div class="wz-confirm"><b>Reset for the next participant?</b><span>This clears the app state and this session’s ${S.log.length} logged events. Export the CSV first if you need it.</span>
      <div class="wz-grid"><button class="wb" data-a="w:resetNo">Cancel</button><button class="wb danger" data-a="w:resetYes">Reset now</button></div></div>`
      : `<button class="wb danger wide" data-a="w:reset">${ic('refresh')}Reset for next participant</button>`}</div>
    ${U.csvText != null ? `<textarea class="wz-csv" readonly aria-label="CSV log">${esc(U.csvText)}</textarea><p class="wz-note">Select all and copy if the clipboard is blocked.</p>` : ''}
    <div class="wz-log" style="margin-top:10px">${logRows}</div></section>
  <section class="wz-sec"><h3>Keys</h3><div class="wz-keys">
    <kbd>\`</kbd><span>Open or close this panel (or triple-tap the top of the phone)</span><kbd>← →</kbd><span>Answer left / right with the current gesture</span>
    <kbd>D</kbd><span>Start drive / park</span><kbd>1 2 3</kbd><span>Road, tiredness, tension prompt</span><kbd>Q E</kbd><span>Toggle left / right hand</span>
    <kbd>H</kbd><span>Both hands on</span><kbd>B</kbd><span>Hold for a firm squeeze (calibration)</span><kbd>W</kbd><span>Toggle wet / dry</span><kbd>Esc</kbd><span>Close sheet or panel</span></div></section>`;
}

/* =====================================================================
   RENDER (string → DOM morph, so transitions, focus and scroll survive)
   ===================================================================== */
function morph(from, to) {
  if (from.nodeType !== to.nodeType || from.nodeName !== to.nodeName || (from.nodeType === 1 && from.getAttribute('data-k') !== to.getAttribute('data-k'))) { from.replaceWith(to); return; }
  if (from.nodeType === 3 || from.nodeType === 8) { if (from.nodeValue !== to.nodeValue) from.nodeValue = to.nodeValue; return; }
  if (from.nodeType !== 1) return;
  const fa = from.attributes, ta = to.attributes;
  for (let i = fa.length - 1; i >= 0; i--) { const n = fa[i].name; if (!to.hasAttribute(n)) from.removeAttribute(n); }
  for (let i = 0; i < ta.length; i++) { const { name, value } = ta[i]; if (from.getAttribute(name) !== value) from.setAttribute(name, value); }
  if (from.tagName === 'INPUT' || from.tagName === 'TEXTAREA') {
    const v = to.tagName === 'TEXTAREA' ? to.value : (to.getAttribute('value') ?? '');
    if (document.activeElement !== from && from.value !== v) from.value = v;
    if (from.tagName === 'TEXTAREA') return;
  }
  if (from.tagName === 'SELECT') { from.innerHTML = to.innerHTML; return; }
  const fc = Array.from(from.childNodes), tc = Array.from(to.childNodes);
  for (let i = 0; i < tc.length; i++) { if (i < fc.length) morph(fc[i], tc[i]); else from.appendChild(tc[i]); }
  for (let i = tc.length; i < fc.length; i++) fc[i].remove();
}
const tpl = document.createElement('template');
function patch(host, html) {
  if (!host) return;
  tpl.innerHTML = html;
  const next = document.createElement(host.tagName); next.append(...tpl.content.childNodes);
  const fc = Array.from(host.childNodes), tc = Array.from(next.childNodes);
  for (let i = 0; i < tc.length; i++) { if (i < fc.length) morph(fc[i], tc[i]); else host.appendChild(tc[i]); }
  for (let i = tc.length; i < fc.length; i++) fc[i].remove();
}
let rq = 0;
function render() { if (!rq) rq = requestAnimationFrame(doRender); }
function doRender() {
  rq = 0;
  if (!REMOTE) {
    const k = phoneKey();
    patch($('#screens'), SCREENS[k]());
    patch($('#ovl'), overlayHTML());
    const dark = !!DARK[k];
    $('#sbar').classList.toggle('light', dark); $('#hind').classList.toggle('light', dark);
    patch($('#car'), carHTML());
    if (S.showWheel) patch($('#wheelSim'), wheelHTML());
    $('#phoneTag').textContent = SCREEN_NAMES[k];
    $('#carTag').textContent = !S.conn.car ? 'not connected' : S.mode === 'driving' ? (U.prompt ? 'prompt on screen' : 'driving') : 'parked';
    $('#carTag').className = 'tag' + (U.prompt ? ' live' : '');
    const note = $('#stageNote'); if (note) note.hidden = S.hintSeen || U.wizOpen;
    layout();
    save();
    broadcast();
  }
  if (U.wizOpen || REMOTE) patch($('#wiz'), wizHTML());
  $('#wiz').classList.toggle('open', U.wizOpen || REMOTE);
}
function tickPatch() {
  const t = now(), p = U.prompt;
  document.querySelectorAll('[data-tick]').forEach(el => {
    switch (el.dataset.tick) {
      case 'ctbar': if (p && p.deadline) el.style.width = (Math.max(0, p.deadline - t) / TIMEOUT_MS * 100).toFixed(1) + '%'; break;
      case 'ctnum': if (p && p.deadline) el.textContent = Math.ceil(Math.max(0, p.deadline - t) / 1000); break;
      case 'pracLeft': el.textContent = Math.ceil(Math.max(0, U.prac.deadline - t) / 1000); break;
      case 'm1': if (!S.cal.normal) el.style.width = U.calRead + '%'; break;
      case 'm2': el.style.width = calFirmPct() + '%'; break;
      case 'calst': if (U.calHold) el.textContent = `Keep squeezing… ${Math.max(1, Math.ceil((3000 - (t - U.calHold)) / 1000))} s`; break;
      case 'wsess': el.textContent = fmtT(t - S.t0); break;
      case 'wdrive': el.textContent = fmtT(t - S.driveT0); break;
      case 'wprompt': if (p && p.deadline) el.textContent = `${{ road: 'Road conditions', tired: 'Tiredness', tension: 'Tension' }[p.type]} · ${Math.ceil(Math.max(0, p.deadline - t) / 1000)} s left`; break;
    }
  });
}

/* ---------------- layout / scaling ---------------- */
function layout() {
  const vw = window.innerWidth, vh = window.innerHeight;
  const coarse = window.matchMedia && matchMedia('(pointer:coarse)').matches;
  const mobile = vw < 640 || (coarse && Math.min(vw, vh) < 520);
  document.body.classList.toggle('mobile', mobile);
  document.body.classList.toggle('view-car', mobile && U.view === 'car');
  const rig = $('#rig'), side = $('#sideCol');
  side.style.display = mobile ? '' : (S.showCar || S.showWheel ? '' : 'none');
  $('#carBlock').style.display = S.showCar ? '' : 'none';
  $('#wheelBlock').style.display = S.showWheel ? '' : 'none';
  if (mobile) {
    rig.style.transform = '';
    const cs = $('#carScale');
    if (U.view === 'car') { const s = Math.min((vw - 16) / 816, (vh - 120) / 496); cs.style.transform = `scale(${s})`; }
    else cs.style.transform = '';
    return;
  }
  $('#carScale').style.transform = '';
  const W1 = 414, H1 = 868 + 34;
  const showSide = S.showCar || S.showWheel;
  const W2 = 816, H2 = (S.showCar ? 496 + 34 : 0) + (S.showWheel ? 230 : 0);
  const pad = 40;
  let s, col = false;
  if (!showSide) s = Math.min((vw - pad) / W1, (vh - pad) / H1);
  else {
    const sRow = Math.min((vw - pad) / (W1 + 40 + W2), (vh - pad) / Math.max(H1, H2));
    const sCol = Math.min((vw - pad) / Math.max(W1, W2), (vh - pad) / (H1 + 24 + H2));
    s = Math.max(sRow, sCol); col = sCol > sRow;
  }
  s = Math.min(1, s);
  rig.classList.toggle('col', col);
  rig.style.transform = `scale(${s.toFixed(4)})`;
}

/* =====================================================================
   BEHAVIOUR
   ===================================================================== */
function toast(msg, ms = 2600) { U.toast = { msg, until: now() + ms }; render(); }
function wizSay(text, kind = 'warn', act = null) {
  U.wmsg = { text, kind, act, t: now() };
  if (!U.wizOpen && !REMOTE) showWizToast(text, kind, act);
}
let wtT = 0;
function showWizToast(text, kind, act) {
  let el = $('#wizToast');
  if (!el) { el = document.createElement('div'); el.id = 'wizToast'; document.body.appendChild(el); }
  el.className = kind === 'warn' ? 'warn' : '';
  el.innerHTML = `<span>${esc(text)}</span>${act ? `<button data-a="${act[1]}" data-v="${act[2] || ''}">${act[0]}</button>` : ''}`;
  el.hidden = false; clearTimeout(wtT); wtT = setTimeout(() => { el.hidden = true; }, act ? 6000 : 3200);
}

function go(k, dir = 'f') {
  if (S.screen === k && S.mode === 'parked') return;
  S.screen = k; U.dir = dir; U.sheet = null;
  onEnter(k);
  log('screen_view', SCREEN_NAMES[k]);
  render();
}
let pairT = 0, calT = 0, pracT = 0;
function onEnter(k) {
  clearTimeout(pairT); clearInterval(calT); clearTimeout(pracT);
  if (k !== 'calibrate') { U.calHold = null; }
  if (k === 'pair') {
    if (!S.setupT0) S.setupT0 = now();
    U.pairFound = false; U.pairing = false;
    pairT = setTimeout(() => { U.pairFound = true; log('wheel_found', 'A1B2'); render(); }, 1600);
  }
  if (k === 'calibrate') {
    U.calNoteEarly = false;
    if (!S.cal.normal) {
      U.calRead = 0; const t0 = now();
      calT = setInterval(() => {
        const el = now() - t0; U.calRead = Math.min(38, el / 1800 * 38);
        if (el >= 2000) { clearInterval(calT); S.cal.normal = true; log('calibration', 'normal grip read', '38%'); log('calibration', 'resting heart rate', '68 bpm'); buzz('ok'); render(); }
      }, 60);
    }
  }
  if (k === 'practise') { U.prac = { st: 'wait', res: null, t0: 0, deadline: 0 }; pracT = setTimeout(startPractise, 1400); }
  if (k === 'tired' && S.demo && S.ci.tired == null) S.ci.tired = 2;
  if (k === 'aches' && S.demo && S.ci.aches == null) { S.ci.aches = 'yes'; S.ci.areas = { neck: true, shR: true }; S.ci.sev = { neck: 2, shR: 3 }; }
  if (k === 'easy' && S.demo && S.ci.ease == null) { S.ci.ease = 4; S.ci.factors = { rain: true, dark: true }; }
}
function startPractise() {
  if (S.screen !== 'practise' || S.mode !== 'parked') return;
  U.prac = { st: 'active', res: null, t0: now(), deadline: now() + TIMEOUT_MS };
  buzz('practise'); tone('practise'); speak(`Practice prompt. ${verb()} right for yes, or left for no.`);
  log('practise_prompt', 'wheel buzzes');
  render();
}
function nextSetup() {
  if (S.ret) { const r = S.ret; S.ret = null; go(r, 'b'); return; }
  const i = STEP_KEYS.indexOf(S.screen);
  go(STEP_KEYS[i + 1] || 'home');
}

/* prompts */
const PROMPT_NAME = { road: 'road conditions', tired: 'tiredness', tension: 'tension' };
function firePrompt(type, force = false) {
  if (S.mode !== 'driving') { wizSay('Start a drive first: prompts only fire while driving.', 'warn', ['Start drive', 'w:drive']); log('prompt_suppressed', PROMPT_NAME[type], 'parked'); render(); return false; }
  if (!S.wheelOn) { wizSay('The wheel is disconnected, so no prompts reach the driver.', 'warn', ['Reconnect', 'w:wheel', '1']); log('prompt_suppressed', PROMPT_NAME[type], 'wheel off'); render(); return false; }
  if (!S.alerts[type] && !force) { wizSay(`${cap1(PROMPT_NAME[type])} alerts are turned off in Configurations.`, 'warn', ['Fire anyway', 'w:force', type]); log('prompt_suppressed', PROMPT_NAME[type], 'turned off'); render(); return false; }
  if (type === 'road') {
    if (!S.perms.weather && !force) { wizSay('Weather & location is not allowed, so road prompts are off.', 'warn', ['Allow & fire', 'w:allowWeatherFire']); log('prompt_suppressed', 'road conditions', 'no weather permission'); render(); return false; }
    if (S.weather !== 'wet') { wizSay('Roads are dry. Road prompts only fire on wet, icy or foggy roads.', 'warn', ['Make wet & fire', 'w:wetFire']); log('prompt_suppressed', 'road conditions', 'dry roads'); render(); return false; }
  } else if (S.drivesDone < 5 && !force) {
    wizSay(`Still learning (${S.drivesDone} of 5 drives): ${PROMPT_NAME[type]} alerts are off.`, 'warn', ['Fire anyway', 'w:force', type]);
    log('prompt_suppressed', PROMPT_NAME[type], 'learning phase'); render(); return false;
  }
  if (U.prompt) { log('prompt_interrupted', PROMPT_NAME[U.prompt.type], `by ${PROMPT_NAME[type]}`); }
  if (type === 'road' && S.hands.l && S.hands.r) { S.hands.r = false; log('hands', 'right hand off', 'set by road trigger'); }
  const side = type === 'road' ? (!S.hands.l && !S.hands.r ? 'both' : !S.hands.l ? 'l' : 'r') : 'both';
  U.prompt = { type, t0: now(), deadline: type === 'road' ? 0 : now() + TIMEOUT_MS, id: now() };
  U.carRes = null;
  const ch = [S.conn.car ? 'car screen' : null, S.perms.notif ? 'phone banner' : null, 'wheel'].filter(Boolean).join(' + ');
  log('prompt_fired', PROMPT_NAME[type], ch + (force ? ' (forced)' : ''));
  buzz(type, side); tone(type);
  speak(type === 'road' ? 'Wet roads. Both hands on the wheel, please.' : type === 'tired' ? `Signs of tiredness. Take a break soon? ${verb()} right for directions to Membury Services, or left for no.` : `Tight grip for 40 minutes. Try relaxing your hands. ${verb()} left to dismiss.`);
  if (type === 'road') startRoadPulse();
  U.wmsg = null;
  render();
  return true;
}
let roadPulse = 0;
function startRoadPulse() {
  clearInterval(roadPulse);
  roadPulse = setInterval(() => {
    if (!U.prompt || U.prompt.type !== 'road') { clearInterval(roadPulse); return; }
    const side = !S.hands.l && !S.hands.r ? 'both' : !S.hands.l ? 'l' : 'r';
    buzz('road', side);
  }, 1800);
}
function resolvePrompt(outcome, extra = '') {
  const p = U.prompt; if (!p) return;
  const ms = now() - p.t0;
  U.prompt = null; clearInterval(roadPulse);
  try { navigator.vibrate && navigator.vibrate(0); } catch (e) { }
  const id = now();
  if (p.type === 'road') {
    log('prompt_cleared', 'road conditions', `${outcome} · ${(ms / 1000).toFixed(2)} s`);
    if (outcome === 'both hands on') U.carRes = { id, good: true, over: 'Road conditions', title: 'Both hands on · thanks', body: 'The rim has stopped pulsing. Keep at quarter to three until the rain eases.', until: now() + 3500 };
  } else {
    log(outcome === 'timeout' ? 'prompt_timeout' : 'prompt_answered', PROMPT_NAME[p.type], `${outcome}${extra ? ' · ' + extra : ''} · ${(ms / 1000).toFixed(2)} s`);
    if (p.type === 'tired') {
      if (outcome === 'yes') { S.navTo = 'membury'; U.carRes = { id, good: true, icon: 'nav', over: 'Signs of tiredness', title: 'Heading to Membury Services', body: '6 mi ahead. Added as your next stop.', until: now() + 4500 }; }
      else if (outcome === 'no') U.carRes = { id, good: false, over: 'Signs of tiredness', title: 'No break for now', body: 'The wheel will ask again if the signs continue.', until: now() + 3500 };
      else if (outcome === 'timeout') U.carRes = { id, good: false, icon: 'clock', over: 'Signs of tiredness', title: 'No answer, so that’s a no', body: 'The wheel will ask again if the signs continue.', until: now() + 3500 };
    } else if (p.type === 'tension') {
      if (outcome === 'no' || outcome === 'timeout') U.carRes = { id, good: false, icon: outcome === 'timeout' ? 'clock' : 'info', over: 'Tension', title: 'Dismissed', body: 'Loosen your grip when it’s safe. A stretch at your next stop will help.', until: now() + 3000 };
    }
  }
  if (outcome === 'yes' || outcome === 'both hands on') tone('ok');
  render();
}
function gesture(side, kind, source = 'facilitator') {
  audio();
  U.flash = { side, until: now() + 450 };
  if (kind !== S.answer) {
    log('wrong_gesture', `${kind} ${side === 'l' ? 'left' : 'right'}`, `setting is ${S.answer}`);
    wizSay(`Ignored: ${kind} ${side === 'l' ? 'left' : 'right'}. Answers are set to ${S.answer} in Configurations.`, 'info');
    render(); return;
  }
  const lbl = `${kind} ${side === 'l' ? 'left' : 'right'}`;
  if (S.mode === 'parked' && S.screen === 'practise') {
    if (U.prac.st === 'active') {
      const ms = now() - U.prac.t0;
      U.prac = { ...U.prac, st: 'done', res: side };
      log('practise_answer', lbl, `${side === 'r' ? 'yes' : 'no'} · ${(ms / 1000).toFixed(2)} s · ${source}`);
      buzz('ok'); render(); return;
    }
    log('gesture', lbl, `practise not active · ${source}`); render(); return;
  }
  const p = U.prompt;
  if (S.mode === 'driving' && p) {
    if (p.type === 'tired') { resolvePrompt(side === 'r' ? 'yes' : 'no', `${lbl} · ${source}`); return; }
    if (p.type === 'tension') {
      if (side === 'l') { resolvePrompt('no', `${lbl} · ${source}`); return; }
      log('gesture', lbl, 'no action: tension prompt only dismisses'); render(); return;
    }
    if (p.type === 'road') { log('gesture', lbl, 'road prompt needs no answer'); render(); return; }
  }
  log('gesture', lbl, `no prompt · ${source}`);
  render();
}
function handsChanged(why) {
  const p = U.prompt;
  if (S.mode !== 'driving') { render(); return; }
  const off = !S.hands.l || !S.hands.r;
  if (p && p.type === 'road' && !off) { resolvePrompt('both hands on'); return; }
  if (off && !(p && p.type === 'road') && S.alerts.road && S.wheelOn && S.perms.weather && S.weather === 'wet') { firePrompt('road'); return; }
  if (off && why === 'auto' && S.weather !== 'wet') log('hands', 'hand off on dry road', 'no prompt');
  render();
}
function setHand(side, on) {
  if (S.hands[side] === on) return;
  S.hands[side] = on; log('hands', `${side === 'l' ? 'left' : 'right'} hand ${on ? 'on' : 'off'}`);
  handsChanged('auto');
}

/* drive lifecycle */
function startDrive() {
  if (S.mode === 'driving') return;
  S.mode = 'driving'; S.driveT0 = now(); S.navTo = null; S.hands = { l: true, r: true };
  U.prompt = null; U.carRes = null; U.sheet = null; U.banner = null; U.dir = 'u'; U.calHold = null;
  clearTimeout(pracT);
  log('drive_start', S.drivesDone < 5 ? `learning drive ${S.drivesDone + 1}` : 'alerts active', S.weather);
  render();
}
function park() {
  if (S.mode !== 'driving') return;
  if (U.prompt) resolvePrompt('parked');
  const dur = now() - S.driveT0;
  S.mode = 'parked'; U.dir = 'u'; S.hands = { l: true, r: true };
  const learning = S.drivesDone < 5;
  log('park', `drive lasted ${fmtT(dur)}`, learning ? `learning drive ${S.drivesDone + 1} done` : '');
  if (learning) { S.drivesDone += 1; offerCheckin(false); }
  S.screen = 'home'; log('screen_view', SCREEN_NAMES.home);
  render();
}
function offerCheckin(occasional) {
  const n = S.drivesDone;
  S.ci = blankCheckin(occasional ? 6 : n, occasional);
  S.ci.cond = S.weather === 'wet' ? 'Rain, dark' : 'Dry, dark';
  S.pending = true; U.banner = { until: now() + 12000 };
  log('checkin_offered', occasional ? 'occasional' : `drive ${n}`, S.perms.notif ? 'banner' : 'home card only (notifications off)');
  if (S.perms.notif) { buzz('ok'); tone('ok'); }
}
function openCheckin() { U.banner = null; S.ci.t0 = now(); go('finished'); }
function finishCheckin() {
  const c = S.ci;
  S.pending = false;
  if (!c.occasional && c.tired != null && c.tired >= 2) S.keptOut += 1;
  const areas = selectedSev().map(([k, l]) => `${l}${c.sev[k] ? ' ' + c.sev[k] : ''}`).join('; ');
  log('checkin_complete', `drive ${c.occasional ? 'occasional' : c.drive}`,
    `tired=${c.tired == null ? 'skipped' : TIRED[c.tired][0]} | aches=${c.aches == null ? 'skipped' : c.aches}${areas ? ' (' + areas + ')' : ''} | ease=${c.ease == null ? 'skipped' : c.ease} | factors=${FACTORS.filter(([k]) => c.factors[k]).map(f => f[1]).join('; ') || 'none'} | note=${c.note || ''} | ${((now() - (c.t0 || now())) / 1000).toFixed(1)} s`);
  go('done');
}

/* reset & presets */
function resetAll() {
  const pid = S.pid, m = /^(.*?)(\d+)$/.exec(pid || '');
  const keep = { showCar: S.showCar, showWheel: S.showWheel, hintSeen: S.hintSeen, demo: S.demo };
  S = DEF(); Object.assign(S, keep);
  S.pid = m ? m[1] + String(+m[2] + 1).padStart(m[2].length, '0') : pid;
  Object.assign(U, { dir: 'u', sheet: null, toast: null, prompt: null, carRes: null, banner: null, flash: null, confirmReset: false, csvText: null, wmsg: null, prac: { st: 'idle', res: null } });
  clearInterval(roadPulse);
  log('session_start', 'reset for next participant', S.pid);
  onEnter('pair'); log('screen_view', SCREEN_NAMES.pair);
  render();
}
function presetSkip() {
  if (S.mode === 'driving') park();
  Object.assign(S, { setupDone: true, perms: { notif: true, weather: true }, conn: { car: true, wear: true }, wheelOn: true, weather: 'wet', drivesDone: 2, keptOut: 1, pending: false, cal: { normal: true, firm: true }, ret: null });
  log('preset', 'skip setup (Figma state)');
  go('home', 'u');
}

/* ---------------- actions ---------------- */
const ACT = {
  back() {
    if (S.ret) { const r = S.ret; S.ret = null; go(r, 'b'); return; }
    const i = STEP_KEYS.indexOf(S.screen);
    if (i > 0) go(STEP_KEYS[i - 1], 'b'); else if (S.setupDone) go('home', 'b');
  },
  sheet(v) { U.sheet = v; log('open', v === 'learning' ? 'What is learning?' : v === 'trouble' ? 'Having trouble pairing?' : v); },
  closeSheet() { U.sheet = null; U.warn = false; },
  searchAgain() { U.sheet = null; onEnter('pair'); log('action', 'search again'); },
  pair() {
    if (U.pairing) return; U.pairing = true; render();
    setTimeout(() => { buzz('pair'); tone('pair'); S.paired = true; log('paired', 'Wheel cover A1B2'); U.pairing = false; go('connect'); }, 1100);
    return false;
  },
  allow(v) {
    U.busy = v; render();
    setTimeout(() => { S.perms[v] = true; U.busy = null; log('permission', v === 'notif' ? 'notifications' : 'weather & location', 'allowed'); render(); }, 450);
    return false;
  },
  connect(v) {
    U.busy = v; render();
    setTimeout(() => { S.conn[v] = true; U.busy = null; log('connection', v === 'car' ? 'car screen' : 'wearable (Garmin)', 'connected'); if (S.screen === 'home') toast('Wearable connected: Garmin'); render(); }, 1000);
    return false;
  },
  cont() { nextSetup(); },
  vibTest() {
    audio(); buzz('test'); U.fx = 'vib'; log('test', 'vibration', vibLabel(S.vib));
    if (S.vib <= 0) toast('Vibration is off. Drag the slider to feel it.');
    else if (!('vibrate' in navigator)) toast('This phone can’t vibrate from a web page. On the wheel you’d feel it in the rim.');
    setTimeout(() => { U.fx = null; render(); }, 1100);
  },
  tonePlay() {
    audio(); tone('test'); U.fx = 'tone'; log('test', 'alert tone', toneLabel(S.tone));
    if (S.tone <= 0) toast('The tone is silent. Drag the slider up to hear it.');
    if (S.spoken) speak('Wet roads. Both hands on the wheel, please.');
    setTimeout(() => { U.fx = null; render(); }, 1000);
  },
  spoken() {
    S.spoken = !S.spoken; log('setting', 'spoken prompts', S.spoken ? 'on' : 'off');
    if (S.spoken) { audio(); speak('Spoken prompts are on.'); }
  },
  pracTap(v) { gesture(v, S.answer, 'screen tap'); return false; },
  pracRetry() { U.prac = { st: 'wait', res: null }; log('action', 'practise again'); clearTimeout(pracT); pracT = setTimeout(startPractise, 900); },
  finishSetup() {
    S.setupDone = true; S.ret = null;
    log('setup_complete', S.setupT0 ? `${((now() - S.setupT0) / 1000).toFixed(1)} s` : '');
    go('home', 'u');
  },
  tab(v) { go(v, 'u'); },
  power() {
    S.wheelOn = !S.wheelOn; log('wheel', S.wheelOn ? 'reconnected' : 'disconnected', 'home power button');
    toast(S.wheelOn ? 'Wheel reconnected' : 'Wheel disconnected. Tap the power button to reconnect.');
    if (!S.wheelOn && U.prompt) resolvePrompt('wheel disconnected');
  },
  alertTog(v) {
    S.alerts[v] = !S.alerts[v]; log('setting', `${PROMPT_NAME[v]} alerts`, S.alerts[v] ? 'on' : 'off');
  },
  answer(v) { if (S.answer === v) return; S.answer = v; log('setting', 'how you answer', v); },
  redo(v) {
    if (v === 'pair') { S.ret = null; S.cal = { normal: false, firm: false }; go('pair'); return; }
    if (v === 'calibrate') S.cal = { normal: false, firm: false };
    S.ret = 'settings'; go(v);
  },
  bannerTap(v) {
    if (v === 'checkin') { log('tap', 'check-in banner'); openCheckin(); return false; }
    log('tap', `${v} banner while driving`);
  },
  ciOpen() { log('tap', 'start check-in from Home'); openCheckin(); return false; },
  ciStart() { S.ci.t0 = now(); log('checkin_start', `drive ${S.ci.drive}`); go('tired'); },
  ciNot() { log('checkin_later', 'not now'); go('home', 'b'); },
  ciClose() { log('checkin_closed', SCREEN_NAMES[S.screen]); go('home', 'b'); },
  ciSkip() {
    const order = ['tired', 'aches', 'easy'], i = order.indexOf(S.screen);
    if (S.screen === 'tired') S.ci.tired = null;
    if (S.screen === 'aches') { S.ci.aches = null; S.ci.areas = {}; S.ci.sev = {}; }
    log('checkin_skip', SCREEN_NAMES[S.screen]);
    go(order[i + 1]);
  },
  ciSkipLast() { S.ci.ease = null; S.ci.factors = {}; log('checkin_skip', SCREEN_NAMES.easy); finishCheckin(); return false; },
  ciNext() {
    if (S.screen === 'tired') { log('answer', 'how tired', TIRED[S.ci.tired][0]); go('aches'); }
    else if (S.screen === 'aches') { log('answer', 'aches', S.ci.aches); go('easy'); }
  },
  ciFinish() { finishCheckin(); return false; },
  ciDone() { log('checkin_done'); go('home', 'u'); },
  tiredPick(v) { S.ci.tired = +v; },
  aches(v) { S.ci.aches = v; if (v === 'no') { S.ci.areas = {}; S.ci.sev = {}; } },
  area(v) {
    const a = S.ci.areas;
    if (v === 'sh') { const any = a.shL || a.shR; a.shL = !any; a.shR = !any; if (any) { delete S.ci.sev.shL; delete S.ci.sev.shR; } }
    else { a[v] = !a[v]; if (!a[v]) delete S.ci.sev[v]; }
  },
  bodyTap(v) { const a = S.ci.areas; a[v] = !a[v]; if (!a[v]) delete S.ci.sev[v]; },
  sev(v) { const [k, j] = v.split(':'); S.ci.sev[k] = +j; },
  ease(v) { S.ci.ease = +v; },
  factor(v) { S.ci.factors[v] = !S.ci.factors[v]; },
  carTap(v) { gesture(v, S.answer, 'car screen tap'); return false; },

  /* facilitator */
  'w:open'() { U.wizOpen = true; S.hintSeen = true; },
  'w:close'() { U.wizOpen = false; U.csvText = null; },
  'w:hint'() { S.hintSeen = true; },
  'w:drive'() { S.mode === 'driving' ? park() : startDrive(); return false; },
  'w:phoneDrive'(v) { S.phoneDrive = v; log('facilitator', 'phone shows', v); },
  'w:fire'(v) { firePrompt(v); return false; },
  'w:force'(v) { firePrompt(v, true); return false; },
  'w:wetFire'() { S.weather = 'wet'; log('facilitator', 'weather', 'wet'); firePrompt('road'); return false; },
  'w:allowWeatherFire'() { S.perms.weather = true; log('facilitator', 'weather & location', 'allowed'); firePrompt('road'); return false; },
  'w:clear'() { if (U.prompt) { if (U.prompt.type === 'road') S.hands = { l: true, r: true }; resolvePrompt('cleared by facilitator'); } else wizSay('No prompt is active.', 'info'); return false; },
  'w:offer'() {
    if (S.mode === 'driving') { wizSay('Park first: check-ins are only offered once parked.', 'warn', ['Park', 'w:drive']); return; }
    offerCheckin(S.drivesDone >= 5); if (S.screen !== 'home') go('home', 'u');
  },
  'w:handSet'(v) { setHand(v[0], v[1] === '1'); return false; },
  'w:hand'(v) { setHand(v, !S.hands[v]); return false; },
  'w:both'() { if (S.hands.l && S.hands.r) { wizSay('Both hands are already on.', 'info'); return; } S.hands = { l: true, r: true }; log('hands', 'both hands on'); handsChanged('auto'); return false; },
  'w:gest'(v) { gesture(v, S.answer, 'simulated wheel'); return false; },
  'w:gestK'(v) { const [k, s] = v.split(':'); gesture(s, k, 'facilitator'); return false; },
  'w:firm'() {
    if (S.screen !== 'calibrate' || S.mode !== 'parked') { wizSay('The firm squeeze is used on 03 Calibrate grip.', 'info'); return; }
    if (!S.cal.normal) { wizSay('Wait for step 1 (normal grip) to finish first.', 'info'); return; }
    holdStart('facilitator'); setTimeout(() => holdEnd(), 3300); return false;
  },
  'w:weather'(v) { if (S.weather === v) return; S.weather = v; log('facilitator', 'weather', v); if (v === 'dry' && U.prompt && U.prompt.type === 'road') { S.hands = { l: true, r: true }; resolvePrompt('roads dried'); } },
  'w:drives'(v) { S.drivesDone = +v; if (+v <= 0) S.keptOut = 0; log('facilitator', 'learning drives done', v); },
  'w:wheel'(v) { S.wheelOn = v === '1'; log('facilitator', 'wheel', S.wheelOn ? 'connected' : 'off'); if (!S.wheelOn && U.prompt) resolvePrompt('wheel disconnected'); },
  'w:conn'(v) { S.conn[v.slice(0, -1)] = v.endsWith('1'); log('facilitator', v.slice(0, -1) === 'car' ? 'car screen' : 'wearable', v.endsWith('1') ? 'connected' : 'off'); },
  'w:perm'(v) { S.perms[v.slice(0, -1)] = v.endsWith('1'); log('facilitator', v.slice(0, -1) === 'notif' ? 'notifications' : 'weather & location', v.endsWith('1') ? 'allowed' : 'off'); },
  'w:preset'(v) { if (v === 'skip') { presetSkip(); return false; } if (S.mode === 'driving') park(); S.ret = null; S.setupT0 = now(); S.cal = { normal: false, firm: false }; log('preset', 'start of setup'); go('pair', 'u'); return false; },
  'w:demo'(v) { S.demo = v === '1'; log('facilitator', 'pre-fill check-in', S.demo ? 'on' : 'off'); },
  'w:show'(v) { const k = v.slice(0, -1) === 'car' ? 'showCar' : 'showWheel'; S[k] = v.endsWith('1'); },
  'w:view'(v) { U.view = v; },
  'w:csvDl'() { saveCsv(csv()); },
  'w:csvCopy'() {
    const text = csv(); U.csvText = text;
    try { navigator.clipboard.writeText(text).then(() => { wizSay(`Copied ${S.log.length} events as CSV.`, 'info'); render(); }, () => { wizSay('Clipboard blocked: select the text below and copy it.', 'warn'); render(); }); }
    catch (e) { wizSay('Clipboard blocked: select the text below and copy it.', 'warn'); }
  },
  'w:reset'() { U.confirmReset = true; },
  'w:resetNo'() { U.confirmReset = false; },
  'w:resetYes'() { resetAll(); return false; },
};

/* CSV export: the claude.ai viewer offers files through its downloads capability; elsewhere (Netlify) a plain file link works */
let DL = null;
try { if (window.claude && typeof window.claude.use === 'function') window.claude.use('downloads').then(d => { DL = d; }, () => { DL = null; }); } catch (e) { DL = null; }
const csvName = () => `wheel-test-${(S.pid || 'session').replace(/[^\w-]/g, '') || 'session'}-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}.csv`;
function saveCsv(text) {
  U.csvText = text;
  if (DL) {
    DL.save({ filename: csvName(), data: text }).then(
      () => { wizSay('CSV saved.', 'info'); render(); },
      e => { wizSay(e && e.code === 'declined' ? 'Save cancelled. The CSV text is below if you need it.' : 'Saving isn’t available here: copy the CSV text below instead.', 'warn'); render(); });
    return;
  }
  try {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/csv' }));
    const a = document.createElement('a'); a.href = url; a.download = csvName();
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
    wizSay('Download started. If nothing saved, copy the text below instead.', 'info');
  } catch (e) { wizSay('Download blocked: copy the CSV text below instead.', 'warn'); }
}

/* calibration hold */
function holdStart(src) {
  if (S.screen !== 'calibrate' || S.cal.firm || !S.cal.normal || U.calHold) return;
  audio(); U.calHold = now(); U.calNoteEarly = false; log('calibration', 'firm squeeze started', src);
  clearInterval(calT);
  calT = setInterval(() => {
    if (!U.calHold) { clearInterval(calT); return; }
    if (now() - U.calHold >= 3000) { clearInterval(calT); U.calHold = null; S.cal.firm = true; log('calibration', 'firm grip saved', '79%'); buzz('ok'); tone('ok'); render(); return; }
    tickPatch();
  }, 80);
  render();
}
function holdEnd() {
  if (!U.calHold) return;
  if (now() - U.calHold < 3000) { U.calHold = null; U.calNoteEarly = true; clearInterval(calT); log('calibration', 'released early'); render(); }
}

/* ---------------- input wiring ---------------- */
function run(a, v, el) {
  const fn = ACT[a]; if (!fn) return;
  if (REMOTE && a.startsWith('w:') && !['w:csvDl', 'w:csvCopy'].includes(a)) { send({ t: 'cmd', a, v }); return; }
  if (REMOTE && (a === 'w:csvDl' || a === 'w:csvCopy')) { send({ t: 'csvReq', a }); return; }
  const r = fn(v, el);
  if (r !== false) render();
}
document.addEventListener('click', e => {
  audio();
  const el = e.target.closest('[data-a]'); if (!el) return;
  if (el.tagName === 'A') return;
  if (el.closest('[data-hold]') && el.dataset.a == null) return;
  e.preventDefault();
  const a = el.dataset.a, v = el.dataset.v;
  if (!a.startsWith('w:') && el.closest('#device')) {
    const lbl = (el.getAttribute('aria-label') || el.innerText || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 48);
    if (!['tab', 'bannerTap', 'pracTap', 'ciOpen'].includes(a)) log('tap', lbl || a, v || '');
  }
  run(a, v, el);
});
document.addEventListener('input', e => {
  const el = e.target, k = el.dataset && el.dataset.in; if (!k) return;
  if (k === 'vib' || k === 'tone') {
    let val = +el.value; const other = k === 'vib' ? S.tone : S.vib;
    if (val < 5 && other <= 0) { val = 5; el.value = 5; if (!U.warn) { U.warn = true; log('constraint', 'vibration and tone can’t both be off'); } }
    else if (U.warn && val >= 5) U.warn = false;
    S[k] = val; el.style.setProperty('--v', val / 100);
    document.querySelectorAll(`[data-lbl="${k}"]`).forEach(l => { l.textContent = k === 'vib' ? vibLabel(val) : toneLabel(val); });
    const n = document.querySelector('[data-note="both"]');
    if (n) { n.classList.toggle('warn', U.warn); n.classList.toggle('shake', U.warn); n.querySelector('span').textContent = U.warn ? 'Vibration and tone can’t both be off. Turn one up first.' : 'Vibration and tone can’t both be off, so prompts always reach you. Retune any time in Configurations.'; }
    save(); return;
  }
  if (k === 'note') { S.ci.note = el.value; save(); return; }
  if (k === 'w:pid') { if (REMOTE) send({ t: 'cmd', a: 'w:pidSet', v: el.value }); else { S.pid = el.value.trim(); save(); } return; }
  if (k === 'w:jump') {
    const v = el.value; el.value = ''; if (!v) return;
    if (REMOTE) { send({ t: 'cmd', a: 'w:jumpTo', v }); return; }
    ACT['w:jumpTo'](v); render();
  }
});
ACT['w:pidSet'] = v => { S.pid = String(v || '').trim(); };
ACT['w:jumpTo'] = v => {
  if (S.mode === 'driving') park();
  if (['finished', 'tired', 'aches', 'easy', 'done'].includes(v) && !S.pending && v === 'finished') { S.ci = blankCheckin(Math.max(1, Math.min(5, S.drivesDone || 1))); S.ci.cond = S.weather === 'wet' ? 'Rain, dark' : 'Dry, dark'; S.pending = true; }
  if (STEP_KEYS.includes(v)) S.ret = null;
  log('facilitator', 'jump to', SCREEN_NAMES[v]); go(v, 'u');
};
document.addEventListener('change', e => {
  const el = e.target, k = el.dataset && el.dataset.in;
  if (k === 'vib' || k === 'tone') { log('setting', k === 'vib' ? 'vibration' : 'alert tone', k === 'vib' ? vibLabel(S.vib) + ` (${S.vib})` : toneLabel(S.tone)); if (S.screen === 'config') render(); }
  if (k === 'note') log('answer', 'anything else', el.value);
});
document.addEventListener('pointerdown', e => {
  const h = e.target.closest('[data-hold]');
  if (h && !REMOTE) { holdStart('press on card'); const up = () => { holdEnd(); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); }; window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up); }
  tripleTap(e);
});
let taps = [];
function tripleTap(e) {
  if (REMOTE) return;
  const dev = $('#device'); if (!dev || !dev.contains(e.target)) return;
  const r = dev.getBoundingClientRect();
  const topZone = r.height * 0.075;
  if (e.clientY - r.top > Math.max(36, topZone)) { taps = []; return; }
  const t = now(); taps = taps.filter(x => t - x < 700); taps.push(t);
  if (taps.length >= 3) { taps = []; U.wizOpen = !U.wizOpen; S.hintSeen = true; render(); }
}
const typing = el => el && (el.tagName === 'INPUT' && el.type !== 'range' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);
const held = {};
document.addEventListener('keydown', e => {
  if (typing(e.target) && e.key !== 'Escape') return;
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key.toLowerCase();
  if (held[k] && k !== 'arrowleft' && k !== 'arrowright') return;
  held[k] = true;
  if (e.target.type === 'range' && (k === 'arrowleft' || k === 'arrowright')) return;
  const map = {
    '`': () => { U.wizOpen = !U.wizOpen; S.hintSeen = true; }, 'f': () => { U.wizOpen = !U.wizOpen; S.hintSeen = true; },
    'arrowleft': () => gesture('l', S.answer, 'key'), 'arrowright': () => gesture('r', S.answer, 'key'),
    'd': () => ACT['w:drive'](), '1': () => firePrompt('road'), '2': () => firePrompt('tired'), '3': () => firePrompt('tension'),
    'q': () => setHand('l', !S.hands.l), 'e': () => setHand('r', !S.hands.r), 'h': () => ACT['w:both'](),
    'w': () => ACT['w:weather'](S.weather === 'wet' ? 'dry' : 'wet'), 'b': () => holdStart('key B'),
    'escape': () => { if (U.sheet) U.sheet = null; else U.wizOpen = false; },
  };
  const fn = map[k]; if (!fn) return;
  if (REMOTE) return;
  e.preventDefault(); audio();
  fn(); render();
});
document.addEventListener('keyup', e => { const k = e.key.toLowerCase(); held[k] = false; if (k === 'b') holdEnd(); });
window.addEventListener('resize', () => layout());
window.addEventListener('orientationchange', () => setTimeout(layout, 200));

/* ---------------- second-window facilitator (same browser) ---------------- */
let bc = null;
try { bc = new BroadcastChannel('wheel-companion-proto'); } catch (e) { bc = null; }
function send(m) { try { bc && bc.postMessage(m); } catch (e) { } }
let bcT = 0;
function broadcast() {
  if (!bc || REMOTE) return;
  clearTimeout(bcT);
  bcT = setTimeout(() => {
    const snap = { ...S, log: S.log.slice(-40), logLen: S.log.length };
    send({ t: 'state', S: snap, U: { prompt: U.prompt, wmsg: U.wmsg, view: U.view, confirmReset: U.confirmReset } });
  }, 60);
}
if (bc) bc.onmessage = ev => {
  const m = ev.data || {};
  if (REMOTE) {
    if (m.t === 'state') { S = m.S; Object.assign(U, m.U); U.remoteSeen = now(); render(); }
    if (m.t === 'csv') {
      U.csvText = m.csv;
      if (m.a === 'w:csvCopy') { try { navigator.clipboard.writeText(m.csv).then(() => { U.wmsg = { text: 'Copied the CSV log.', kind: 'info' }; render(); }, () => render()); } catch (e) { } }
      else saveCsv(m.csv);
      render();
    }
  } else {
    if (m.t === 'hello') broadcast();
    if (m.t === 'cmd' && ACT[m.a]) { audio(); const r = ACT[m.a](m.v); if (r !== false) render(); }
    if (m.t === 'csvReq') send({ t: 'csv', csv: csv(), a: m.a });
  }
};

/* ---------------- clock ---------------- */
setInterval(() => {
  if (REMOTE) { tickPatch(); return; }
  const t = now(); let dirty = false;
  if (U.prompt && U.prompt.deadline && t >= U.prompt.deadline) { resolvePrompt('timeout'); dirty = true; }
  if (U.prac.st === 'active' && t >= U.prac.deadline) { U.prac = { ...U.prac, st: 'done', res: 'timeout' }; log('practise_timeout', 'no answer in 10 s', 'counts as no'); dirty = true; }
  if (U.carRes && t > U.carRes.until) { U.carRes = null; dirty = true; }
  if (U.toast && t > U.toast.until) { U.toast = null; dirty = true; }
  if (U.banner && t > U.banner.until) { U.banner = null; dirty = true; }
  if (U.flash && t > U.flash.until) { U.flash = null; dirty = true; }
  if (dirty) render(); else tickPatch();
}, 200);

/* ---------------- boot ---------------- */
if (REMOTE) {
  document.body.classList.add('remote');
  document.title = 'Facilitator · Wheel companion';
  send({ t: 'hello' });
  setInterval(() => { if (now() - U.remoteSeen > 3000) send({ t: 'hello' }); render(); }, 2000);
  render();
} else {
  if (!S.log.length) log('session_start', 'first load', S.pid);
  else log('reload', 'page reloaded', SCREEN_NAMES[phoneKey()]);
  if (S.mode === 'driving') S.hands = { l: true, r: true };
  onEnter(S.mode === 'parked' ? S.screen : 'driving');
  render();
}
})();
