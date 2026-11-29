'use strict';
/* ===== core: 입력 · 소리 · 글자 · 공통 UI ===== */
const W = 960, H = 600, T = 48;
const cv = document.createElement('canvas'); cv.width = 960; cv.height = 600; const ctx = cv.getContext('2d'); // 글자·창을 그리는 덧그림 판 (Phaser 화면 위에 얹는다)
const SANS = "'Malgun Gothic','Apple SD Gothic Neo','Noto Sans KR',sans-serif";
const SERIF = "'Batang','Nanum Myeongjo','AppleMyungjo','Noto Serif KR',serif";
const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = a => a[Math.floor(Math.random() * a.length)];
function srand(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

const G = { mode: 'boot', time: 0, fade: 1, fadeA: null, busy: 0, cine: null, flags: {}, party: [], inv: {}, gold: 0,
  map: null, mapId: null, pl: { x: 0, y: 0, dir: 'down', mv: false, t: 0, fr: 0 }, chapter: 0, play: 0, goal: '', safe: 0, banner: null };
const F = new Proxy({}, { get: (_, k) => G.flags[k], set: (_, k, v) => { G.flags[k] = v; return true; } });
const ui = [];
const timers = [];
const keys = {}, pressed = {};
let tap = null;

/* ---------- 입력 ---------- */
const KEYMAP = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  KeyZ: 'ok', Enter: 'ok', Space: 'ok', NumpadEnter: 'ok', KeyX: 'cancel', Escape: 'cancel', Backspace: 'cancel' };
function pressKey(k) { if (!keys[k]) pressed[k] = true; keys[k] = true; audioInit(); }
function releaseKey(k) { keys[k] = false; }
function hit(k) { if (pressed[k]) { pressed[k] = false; return true; } return false; }
addEventListener('keydown', e => {
  if (e.code === 'KeyM') { toggleMute(); return; }
  const k = KEYMAP[e.code]; if (k) { pressKey(k); e.preventDefault(); }
});
addEventListener('keyup', e => { const k = KEYMAP[e.code]; if (k) releaseKey(k); });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
document.querySelectorAll('#pad button').forEach(b => {
  const k = b.dataset.k;
  b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('on'); pressKey(k); });
  const up = e => { b.classList.remove('on'); releaseKey(k); };
  b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up);
  b.addEventListener('contextmenu', e => e.preventDefault());
});
addEventListener('touchstart', () => document.body.classList.add('touch'), { passive: true });
if (window.matchMedia && matchMedia('(pointer:coarse)').matches) document.body.classList.add('touch'); // 터치 기기에서는 처음부터 버튼을 보인다
addEventListener('pointerdown', e => {
  const pc = document.querySelector('#wrap canvas'); if (!pc || e.target !== pc) return; const r = pc.getBoundingClientRect();
  tap = { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
  audioInit(); e.preventDefault();
});
document.getElementById('bM').addEventListener('click', () => { audioInit(); toggleMute(); });

/* ---------- 소리 ---------- */
let AC = null, master = null, muted = false, curTrack = null, musId = 0;
function audioInit() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    master = AC.createGain(); master.gain.value = muted ? 0 : 0.5; master.connect(AC.destination);
    const n = curTrack; curTrack = null; if (n) music(n);
  } catch (e) { AC = null; }
}
function toggleMute() { muted = !muted; if (master) master.gain.value = muted ? 0 : 0.5; document.getElementById('bM').style.opacity = muted ? 0.4 : 1; }
function tone(f, t0, dur, type, vol) {
  const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
  o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.05);
}
let noiseBuf = null;
function noise(t0, dur, vol, freq) {
  if (!noiseBuf) { noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = AC.createBufferSource(); s.buffer = noiseBuf; const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq || 1200;
  const g = AC.createGain(); g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
  s.connect(f); f.connect(g); g.connect(master); s.start(t0); s.stop(t0 + dur + 0.05);
}
function noteNum(n) { const m = /^([a-g])(#|b)?(\d)$/.exec(n); const b = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); return 12 * (+m[3] + 1) + b; }
function parseNotes(s) { return s.trim().split(/\s+/).map(tk => { const p = tk.split(':'); return [p[0] === '-' ? 0 : noteNum(p[0]), p[1] ? +p[1] : 1]; }); }
const N2F = n => 440 * Math.pow(2, (n - 69) / 12);
const TRACKS = {
  // 세이킬로스 비문 선율(기원후 1~2세기, 공유 저작물)을 바탕으로 한 편곡
  title: { bpm: 132, mel: 'a4:2 e5:2 e5:2 c#5 d5 e5:2 d5:4 c#5 d5 e5 d5 c#5 b4 a4:2 b4 g4:3 -:2 a4 c#5 e5:2 d5 c#5 d5 c#5 a4:2 b4 g4:3 -:2 a4 c#5 b4 d5 e5 c#5 a4 a4 a4 f#4 e4:4 -:4', bass: 'a2:6 e3:6 a2:6 g2:6', vol: 0.17 },
  field: { bpm: 104, mel: 'd4 f4 a4:2 g4 f4 e4:2 d4 e4 f4 g4 a4:2 c5:2 d5:2 c5 a4 g4:2 f4 e4 d4:4 -:2 a4 c5 d5:2 c5 a4 g4 f4 e4:2 f4 g4 a4:2 g4 e4 d4:4 -:2', bass: 'd3:4 a2:4 d3:4 c3:4', vol: 0.14 },
  town: { bpm: 92, mel: 'g4:2 b4 d5 e5:2 d5:2 b4 a4 g4:2 a4:2 b4:2 d5:2 e5 d5 b4 a4 g4:4 -:2 e5:2 d5 b4 a4:2 g4:2 a4 b4 d5:2 b4 a4 g4:4 -:2', bass: 'g2:4 d3:4 e3:4 d3:4', vol: 0.14 },
  battle: { bpm: 168, mel: 'e4 e4 f4 e4 g4 f4 e4 d4 e4 e4 f4 g4 a4:2 g4 f4 e4 f4 g4 a4 b4 a4 g4 f4 e4:2 d4:2 e4:2 -:2 b4 b4 c5 b4 a4 g4 a4 b4 a4 g4 f4 e4 f4:2 d4:2 e4:4', bass: 'e2 e3 e2 e3 f2 f3 f2 f3 e2 e3 e2 e3 d2 d3 d2 d3', drum: 1, vol: 0.14 },
  boss: { bpm: 176, mel: 'd4 d4 a4 d4 bb4 a4 g4 f4 d4 d4 a4 d4 c5 bb4 a4:2 d5 c5 bb4 a4 g4 f4 e4 f4 g4:2 e4:2 d4:2 -:2 f4 f4 g4 a4 bb4:2 a4 g4 f4 e4 f4 g4 a4:2 d4:2', bass: 'd2 d2 d3 d2 bb1 bb1 bb2 bb1 c2 c2 c3 c2 a1 a1 a2 a1', drum: 1, vol: 0.14, wave: 'sawtooth' },
  sad: { bpm: 66, mel: 'a4:2 c5:2 e5:4 d5:2 c5:2 b4:4 a4:2 b4:2 c5:4 b4:2 a4:2 g#4:4 a4:6 -:2 e5:2 d5:2 c5:4 b4:2 c5:2 d5:4 c5:2 b4:2 a4:6 -:2', bass: 'a2:8 e2:8 f2:8 e2:8', vol: 0.15 },
  under: { bpm: 54, mel: 'e3:4 f3:4 e3:4 b2:4 e3:4 g3:4 f3:6 -:2 b3:4 a3:4 g3:4 f3:4 e3:8', bass: 'e2:16 b1:16', vol: 0.16, wave: 'sine' }
};
function music(nm) {
  if (curTrack === nm) return; curTrack = nm; const id = ++musId;
  if (!AC || !nm || !TRACKS[nm]) return;
  const tr = TRACKS[nm], mel = parseNotes(tr.mel), bass = parseNotes(tr.bass), beat = 60 / tr.bpm;
  let mi = 0, bi = 0, mt = AC.currentTime + 0.15, bt = mt, dt = mt;
  (function sched() {
    if (id !== musId) return; const now = AC.currentTime;
    if (mt < now - 1) { mt = bt = dt = now + 0.1; }
    while (mt < now + 0.5) { const [n, d] = mel[mi++ % mel.length]; if (n) tone(N2F(n), mt, Math.min(1.6, d * beat * 1.5), tr.wave || 'triangle', tr.vol); mt += d * beat; }
    while (bt < now + 0.5) { const [n, d] = bass[bi++ % bass.length]; if (n) tone(N2F(n), bt, d * beat * 0.95, 'sine', tr.vol * 0.9); bt += d * beat; }
    if (tr.drum) while (dt < now + 0.5) { noise(dt, 0.09, 0.12, 300); noise(dt + beat, 0.05, 0.05, 2500); dt += beat * 2; }
    setTimeout(sched, 120);
  })();
}
function sfx(n) {
  if (!AC) return; const t = AC.currentTime;
  switch (n) {
    case 'sel': tone(880, t, 0.06, 'square', 0.04); break;
    case 'ok': tone(660, t, 0.07, 'square', 0.05); tone(990, t + 0.06, 0.09, 'square', 0.05); break;
    case 'no': tone(160, t, 0.15, 'square', 0.06); break;
    case 'hit': noise(t, 0.14, 0.35, 1800); tone(140, t, 0.1, 'square', 0.08); break;
    case 'crit': noise(t, 0.25, 0.5, 2600); tone(90, t, 0.22, 'sawtooth', 0.12); break;
    case 'miss': tone(520, t, 0.08, 'sine', 0.06); tone(380, t + 0.06, 0.1, 'sine', 0.05); break;
    case 'heal': [660, 880, 1100, 1320].forEach((f, i) => tone(f, t + i * 0.07, 0.25, 'sine', 0.07)); break;
    case 'buff': [440, 554, 659].forEach((f, i) => tone(f, t + i * 0.06, 0.3, 'triangle', 0.08)); break;
    case 'lvl': [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.11, 0.35, 'square', 0.06)); break;
    case 'get': tone(784, t, 0.1, 'triangle', 0.1); tone(1175, t + 0.09, 0.25, 'triangle', 0.1); break;
    case 'enc': [300, 420, 300, 420, 560].forEach((f, i) => tone(f, t + i * 0.07, 0.09, 'sawtooth', 0.07)); break;
    case 'thunder': noise(t, 1.6, 0.7, 500); noise(t + 0.05, 0.3, 0.5, 4000); break;
    case 'die': tone(300, t, 0.3, 'sawtooth', 0.08); tone(150, t + 0.15, 0.5, 'sawtooth', 0.08); break;
  }
}

/* ---------- 글자 · 상자 ---------- */
function txt(s, x, y, o) {
  o = o || {}; ctx.font = (o.bold ? 'bold ' : '') + (o.size || 22) + 'px ' + (o.font || SANS);
  ctx.textAlign = o.align || 'left'; ctx.textBaseline = o.base || 'alphabetic';
  if (o.shadow !== false) { ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.fillText(s, x + 2, y + 2); }
  ctx.fillStyle = o.color || '#f4ecd8'; ctx.fillText(s, x, y);
}
const wrapCache = {};
function wrap(s, maxW, font) {
  const key = font + '|' + maxW + '|' + s; if (wrapCache[key]) return wrapCache[key];
  ctx.font = font; const out = [];
  for (const para of String(s).split('\n')) {
    let line = '';
    for (let w of para.split(' ')) {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width <= maxW) { line = test; continue; }
      if (line) { out.push(line); line = ''; }
      while (ctx.measureText(w).width > maxW) { let i = 1; while (i < w.length && ctx.measureText(w.slice(0, i + 1)).width <= maxW) i++; out.push(w.slice(0, i)); w = w.slice(i); }
      line = w;
    }
    out.push(line);
  }
  return wrapCache[key] = out;
}
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function box(x, y, w, h, a) {
  ctx.fillStyle = 'rgba(16,13,30,' + (a == null ? 0.93 : a) + ')'; rr(x, y, w, h, 8); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#c9a14a'; rr(x + 1.5, y + 1.5, w - 3, h - 3, 7); ctx.stroke();
  ctx.lineWidth = 1; ctx.strokeStyle = '#6b4f1c'; rr(x + 6.5, y + 6.5, w - 13, h - 13, 4); ctx.stroke();
}
function bar(x, y, w, h, r, col) { ctx.fillStyle = '#1b1528'; ctx.fillRect(x, y, w, h); ctx.fillStyle = col; ctx.fillRect(x, y, Math.max(0, w * clamp(r, 0, 1)), h); ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 1; ctx.strokeRect(x + .5, y + .5, w - 1, h - 1); }
function josa(w, pair) { // '을/를' 등
  const [a, b] = pair.split('/'); const c = w.charCodeAt(w.length - 1);
  if (c < 0xAC00 || c > 0xD7A3) return w + a; const jong = (c - 0xAC00) % 28;
  if (pair === '으로/로') return w + (jong && jong !== 8 ? a : b);
  return w + (jong ? a : b);
}
function uiPop(c) { const i = ui.indexOf(c); if (i >= 0) ui.splice(i, 1); }

/* ---------- 기다림 · 페이드 ---------- */
function wait(ms, skip) { return new Promise(res => timers.push({ t: ms, res, skip: !!skip })); }
function fadeTo(v, ms, col) {
  if (col) G.fadeCol = col; else if (G.fade === 0) G.fadeCol = '#000';
  if (G.fade === v) return Promise.resolve();
  return new Promise(res => { G.fadeA = { from: G.fade, to: v, t: 0, dur: ms || 400, res }; });
}

/* ---------- 선택 메뉴 ---------- */
function menu(items, o) {
  o = o || {};
  items = items.map(it => typeof it === 'string' ? { t: it } : it);
  return new Promise(res => {
    const rows = Math.min(o.rows || 8, Math.ceil(items.length / (o.cols || 1))), cols = o.cols || 1, rh = 36;
    ctx.font = '22px ' + SANS;
    let w = o.w; if (!w) { w = 80; items.forEach(it => { w = Math.max(w, ctx.measureText(it.t + (it.r ? '   ' + it.r : '')).width + 70); }); if (o.title) w = Math.max(w, ctx.measureText(o.title).width + 50); w = w * cols; }
    const h = rows * rh + 24 + (o.title ? 34 : 0);
    const x = o.x == null ? (W - w) / 2 : o.x, y = o.y == null ? (H - h) / 2 : o.y;
    const m = { wantsTap: true, sel: clamp(o.sel || 0, 0, items.length - 1), top: 0,
      done(v) { uiPop(m); res(v); },
      update() {
        const n = items.length; let s = m.sel;
        if (hit('up')) s -= cols; if (hit('down')) s += cols;
        if (cols > 1) { if (hit('left')) s -= 1; if (hit('right')) s += 1; }
        if (s !== m.sel) { s = (s + n * 4) % n; m.sel = s; sfx('sel'); if (o.onSel) o.onSel(s); }
        let ok = hit('ok');
        if (tap) { for (let i = 0; i < n; i++) { const r = m.rect(i); if (r && tap.x >= r.x && tap.x < r.x + r.w && tap.y >= r.y && tap.y < r.y + rh) { m.sel = i; if (o.onSel) o.onSel(i); ok = true; } } }
        const row = Math.floor(m.sel / cols); if (row < m.top) m.top = row; if (row >= m.top + rows) m.top = row - rows + 1;
        if (ok) { if (items[m.sel].off) sfx('no'); else { sfx('ok'); m.done(m.sel); } }
        else if (hit('cancel') && o.cancel !== false) { sfx('sel'); m.done(-1); }
      },
      rect(i) { const r = Math.floor(i / cols) - m.top; if (r < 0 || r >= rows) return null; return { x: x + 12 + (i % cols) * ((w - 24) / cols), y: y + 12 + (o.title ? 34 : 0) + r * rh, w: (w - 24) / cols }; },
      draw() {
        box(x, y, w, h);
        if (o.title) { txt(o.title, x + 22, y + 34, { size: 19, color: '#e2c26a', bold: true }); ctx.fillStyle = '#6b4f1c'; ctx.fillRect(x + 14, y + 44, w - 28, 1); }
        items.forEach((it, i) => {
          const r = m.rect(i); if (!r) return;
          if (i === m.sel) { ctx.fillStyle = 'rgba(201,161,74,.25)'; ctx.fillRect(r.x, r.y + 2, r.w, rh - 4); txt('▶', r.x + 6, r.y + 26, { size: 16, color: '#f3d98a' }); }
          txt(it.t, r.x + 28, r.y + 26, { color: it.off ? '#7d7688' : '#f4ecd8' });
          if (it.r) txt(it.r, r.x + r.w - 10, r.y + 26, { align: 'right', color: it.off ? '#7d7688' : '#d8c79a', size: 20 });
        });
        if (items.length > rows * cols) txt(m.top + rows < Math.ceil(items.length / cols) ? '▼' : '▲', x + w - 24, y + h - 10, { size: 14, color: '#c9a14a' });
        if (o.desc && items[m.sel].d) { box(20, H - 78, W - 40, 62); txt(items[m.sel].d, 44, H - 40, { size: 20, color: '#e8dcc0' }); }
        if (o.draw) o.draw(m.sel);
      } };
    if (o.onSel) o.onSel(m.sel);
    ui.push(m);
  });
}
function choice(opts, title) { return menu(opts, { cancel: false, title: title, y: 190 }); }

/* ---------- 대화 ---------- */
function say(who, text) {
  return new Promise(res => {
    const spr = who && typeof NAME_SPR !== 'undefined' ? NAME_SPR[who] : null;
    const font = (who ? '22px ' + SANS : '22px ' + SERIF);
    const lines = wrap(text, 850, font), pages = [];
    for (let i = 0; i < lines.length; i += 3) pages.push(lines.slice(i, i + 3));
    let pg = 0, n = 0;
    const d = { update(dt) {
        n += dt * 0.07; const len = pages[pg].join('').length;
        if (hit('ok') || hit('cancel')) { if (n < len) n = len; else if (pg < pages.length - 1) { pg++; n = 0; sfx('sel'); } else { uiPop(d); sfx('sel'); res(); } }
      },
      draw() {
        const y = H - 168, x = 48;
        if (spr) { // 장면 위로 크게 뜨는 상반신 그림
          const ps = 300, px = W - ps - 30, py = y - ps + 8, g = ctx.createRadialGradient(px + ps / 2, py + ps * 0.6, 30, px + ps / 2, py + ps * 0.6, ps * 0.62);
          g.addColorStop(0, 'rgba(10,8,24,.55)'); g.addColorStop(1, 'rgba(10,8,24,0)'); ctx.fillStyle = g; ctx.fillRect(px - 40, py - 20, ps + 80, ps + 20);
          ctx.drawImage(portraitImg(spr, true), px, py, ps, ps);
        }
        box(20, y, W - 40, 152, 0.8);
        let ty = y + 50;
        if (who) { ctx.fillStyle = 'rgba(16,13,30,.95)'; rr(40, y - 22, Math.max(120, who.length * 22 + 44), 40, 6); ctx.fill(); ctx.strokeStyle = '#c9a14a'; ctx.lineWidth = 2; ctx.stroke(); txt(who, 62, y + 6, { size: 20, color: '#e2c26a', bold: true }); ty = y + 58; }
        let left = Math.floor(n);
        for (const L of pages[pg]) { const s = L.slice(0, Math.max(0, left)); left -= L.length; txt(s, x, ty, { font: who ? SANS : SERIF, color: who ? '#f4ecd8' : '#e9dfc4' }); ty += 31; }
        if (n >= pages[pg].join('').length && Math.floor(G.time / 400) % 2) txt('▼', W - 56, y + 134, { size: 16, color: '#e2c26a' });
      } };
    ui.push(d);
  });
}
async function talk(list) { for (const [a, b] of list) await say(a, b); }

/* ---------- 시네마틱 ---------- */
function narr(lines) {
  return new Promise(res => {
    const font = '25px ' + SERIF; let i = 0, n = 0, L = wrap(lines[0], 820, font);
    const d = { update(dt) {
        n += dt * 0.04; const len = L.join('').length;
        if (hit('cancel')) { uiPop(d); res(); return; }
        if (hit('ok')) { if (n < len) n = len; else if (++i < lines.length) { L = wrap(lines[i], 820, font); n = 0; } else { uiPop(d); res(); } }
      },
      draw() {
        let left = Math.floor(n), y = H - 92 - (L.length - 1) * 17;
        for (const s of L) { txt(s.slice(0, Math.max(0, left)), W / 2, y, { font: SERIF, size: 25, align: 'center', color: '#f1e7cc' }); left -= s.length; y += 36; }
        txt('Z/A 다음 · X/B 건너뛰기', W - 20, 24, { size: 13, align: 'right', color: 'rgba(240,230,200,.45)', shadow: false });
      } };
    ui.push(d);
  });
}
async function scene(p, o, lines) {
  await fadeTo(1, 450); G.cine = { p, o: o || {}, t0: G.time }; await fadeTo(0, 800);
  if (lines && lines.length) await narr(lines);
}
async function endCine() { await fadeTo(1, 450); G.cine = null; await fadeTo(0, 450); }
function titleCard(a, b) {
  return new Promise(res => {
    let t = 0; const d = { update(dt) { t += dt; if (t > 3200 || (t > 500 && (hit('ok') || hit('cancel')))) { uiPop(d); res(); } },
      draw() { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = clamp(Math.min(t / 700, (3200 - t) / 700), 0, 1);
        ctx.fillStyle = '#c9a14a'; ctx.fillRect(W / 2 - 150, H / 2 + 8, 300, 2);
        txt(a, W / 2, H / 2 - 16, { font: SERIF, size: 28, align: 'center', color: '#c9a14a' });
        txt(b, W / 2, H / 2 + 62, { font: SERIF, size: 42, align: 'center', color: '#f4ecd8', bold: true }); ctx.globalAlpha = 1; } };
    ui.push(d);
  });
}

/* ---------- 타이밍 미니게임: 0~1 정확도 ---------- */
function meter(title, desc, speed) {
  return new Promise(res => {
    let p = 0, dir = 1, done = false, val = 0, tt = 0;
    const d = { update(dt) {
        if (done) { tt += dt; if (tt > 900) { uiPop(d); res(val); } return; }
        p += dir * dt * (speed || 0.0016); if (p > 1) { p = 1; dir = -1; } if (p < 0) { p = 0; dir = 1; }
        if (hit('ok')) { done = true; val = 1 - Math.abs(p - 0.5) * 2; sfx(val > 0.7 ? 'ok' : 'no'); }
      },
      draw() {
        box(180, 190, 600, 190); txt(title, W / 2, 236, { align: 'center', size: 24, color: '#e2c26a', bold: true }); txt(desc, W / 2, 270, { align: 'center', size: 18 });
        const bx = 240, bw = 480, by = 300; ctx.fillStyle = '#1b1528'; ctx.fillRect(bx, by, bw, 30);
        ctx.fillStyle = '#6b4f1c'; ctx.fillRect(bx + bw * 0.35, by, bw * 0.3, 30); ctx.fillStyle = '#e2c26a'; ctx.fillRect(bx + bw * 0.45, by, bw * 0.1, 30);
        ctx.fillStyle = '#fff'; ctx.fillRect(bx + bw * p - 3, by - 8, 6, 46);
        if (done) txt(val > 0.9 ? '완벽하다!' : val > 0.7 ? '좋다!' : val > 0.4 ? '조금 빗나갔다' : '빗나갔다…', W / 2, 362, { align: 'center', size: 20, color: '#f3d98a' });
      } };
    ui.push(d);
  });
}
