'use strict';
/* ===== art2: 극화풍 초상 · 측면 전투 캐릭터 (모두 코드로 그린 오리지널) ===== */
const OUT = '#1a0f0a';
function poly(c, pts, col, noOut) {
  c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = col; c.fill();
  if (!noOut) { c.strokeStyle = OUT; c.lineWidth = noOut === 0 ? 1.2 : 2.4; c.lineJoin = 'round'; c.stroke(); }
}
function limb(c, pts, w, col) {
  c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
  c.strokeStyle = OUT; c.lineWidth = w + 4.5; c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = w * 0.3; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0] + w * 0.18, p[1] - w * 0.1) : c.moveTo(p[0] + w * 0.18, p[1] - w * 0.1)); c.stroke();
}
function sline(c, pts, col, w) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.strokeStyle = col; c.lineWidth = w || 1.5; c.lineCap = 'round'; c.stroke(); }
const lerp = (a, b, k) => a + (b - a) * k;
const lp = (p, q, k) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)];

/* ---------- 측면 전투 캐릭터: 오른쪽을 보고 선 자세. flip이면 왼쪽을 본다 ---------- */
function fighter(c, x, y, s, o, t, pose, flip) {
  pose = pose || {}; const sw = pose.sw || 0, hit = pose.hit || 0;
  c.save(); c.translate(x, y); c.scale(flip ? -s : s, s);
  c.fillStyle = 'rgba(0,0,0,.38)'; c.beginPath(); c.ellipse(0, 3, 60, 10, 0, 0, 7); c.fill();
  if (o.ghost) c.globalAlpha *= 0.62;
  c.rotate(-hit * 0.17); c.translate(sw * 12 - hit * 10, Math.sin(t / 520 + x) * 1.6);
  const skin = o.skin || '#c98f62', sk2 = shade(skin, 0.74), tu = o.tunic || '#8a2f2f', tu2 = shade(tu, 0.66), trim = o.trim || '#e2c26a', hair = o.hair || '#2b1b12', bronze = '#c9963c', robe = o.fem || o.robe;
  if (o.cloak) { const w = Math.sin(t / 380 + x) * 7; poly(c, [[-12, -132], [-36, -96 + w * 0.4], [-58, -30 + w], [-40, -18 + w], [-22, -40], [-10, -86]], o.cloak); sline(c, [[-18, -118], [-44, -40 + w]], shade(o.cloak, 0.6), 2); }
  if (robe && (o.fem || o.long)) poly(c, [[-12, -170], [-22, -150], [-26, -110], [-14, -96], [-6, -130]], hair);
  // 뒷다리
  if (!robe) { limb(c, [[-6, -80], [-24, -42], [-34, -4]], 14, sk2); if (o.greaves) limb(c, [[-25, -36], [-33, -8]], 14, shade(bronze, 0.75)); poly(c, [[-46, -8], [-26, -9], [-23, 2], [-48, 2]], '#4a2e14'); }
  // 무기 든 팔(먼 쪽)과 무기
  const hand = lp([-20, -136], [46, -116], sw), elbow = lp([-30, -108], [14, -122], sw), wp = o.weapon;
  const drawWeapon = () => {
    const a = wp === 'spear' ? lerp(-1.15, -0.05, sw) : wp === 'staff' ? lerp(-1.5, -0.7, sw) : lerp(-1.9, 0.25, sw), dx = Math.cos(a), dy = Math.sin(a), hx = hand[0], hy = hand[1];
    c.lineCap = 'round';
    if (wp === 'spear') { sline(c, [[hx - dx * 70, hy - dy * 70], [hx + dx * 108, hy + dy * 108]], OUT, 8); sline(c, [[hx - dx * 70, hy - dy * 70], [hx + dx * 108, hy + dy * 108]], '#7a5632', 4.5);
      const tx = hx + dx * 108, ty = hy + dy * 108; poly(c, [[tx - dy * 7, ty + dx * 7], [tx + dx * 34, ty + dy * 34], [tx + dy * 7, ty - dx * 7]], '#e0bc68'); }
    else if (wp === 'sword') { const tx = hx + dx * 78, ty = hy + dy * 78; poly(c, [[hx - dy * 5, hy + dx * 5], [hx + dx * 30 - dy * 8, hy + dy * 30 + dx * 8], [tx, ty], [hx + dx * 30 + dy * 8, hy + dy * 30 - dx * 8], [hx + dy * 5, hy - dx * 5]], '#e0bc68'); sline(c, [[hx + dx * 8, hy + dy * 8], [tx - dx * 8, ty - dy * 8]], '#fff2c0', 1.5); sline(c, [[hx - dy * 12, hy + dx * 12], [hx + dy * 12, hy - dx * 12]], '#5a3a1c', 5); }
    else if (wp === 'club') { const tx = hx + dx * 86, ty = hy + dy * 86; poly(c, [[hx - dy * 5, hy + dx * 5], [tx - dy * 15, ty + dx * 15], [tx + dx * 12, ty + dy * 12], [tx + dy * 15, ty - dx * 15], [hx + dy * 5, hy - dx * 5]], '#6b4a2a'); sline(c, [[hx + dx * 30, hy + dy * 30], [tx, ty]], '#8a6238', 3); }
    else if (wp === 'rock') { c.beginPath(); c.arc(hx + 4, hy - 26, 30, 0, 7); c.fillStyle = '#8b8172'; c.fill(); c.strokeStyle = OUT; c.lineWidth = 2.5; c.stroke(); c.beginPath(); c.arc(hx - 6, hy - 36, 10, 0, 7); c.fillStyle = '#b3a995'; c.fill(); }
    else if (wp === 'staff') { sline(c, [[hx - dx * 60, hy - dy * 60], [hx + dx * 70, hy + dy * 70]], OUT, 7); sline(c, [[hx - dx * 60, hy - dy * 60], [hx + dx * 70, hy + dy * 70]], '#e2c26a', 4); c.save(); c.globalAlpha *= 0.55 + Math.sin(t / 180) * 0.3; c.beginPath(); c.arc(hx + dx * 78, hy + dy * 78, 13 + sw * 10, 0, 7); c.fillStyle = '#d070f0'; c.fill(); c.restore(); }
  };
  if (wp && wp !== 'bow') drawWeapon();
  limb(c, [[-10, -124], elbow, hand], 11, sk2);
  // 몸통
  const body = [[-18, -133], [17, -133], [17, -106], [13, -80], [-13, -80], [-17, -106]];
  poly(c, body, o.bare ? skin : tu); poly(c, [[-18, -133], [-3, -133], [-4, -80], [-13, -80], [-17, -106]], o.bare ? sk2 : tu2, 1);
  if (o.fat) { c.beginPath(); c.ellipse(4, -98, 30, 26, 0, 0, 7); c.fillStyle = o.bare ? skin : tu; c.fill(); c.strokeStyle = OUT; c.lineWidth = 2.4; c.stroke(); }
  if (o.bare) { sline(c, [[0, -122], [14, -118]], sk2, 2.5); sline(c, [[2, -106], [12, -104]], sk2, 2); sline(c, [[2, -96], [11, -94]], sk2, 2); }
  if (o.armor) { poly(c, body, bronze); for (let i = 0; i < 4; i++) sline(c, [[-16, -122 + i * 11], [16, -122 + i * 11]], '#7a5618', 2); c.beginPath(); c.arc(-12, -130, 10, 0, 7); c.fillStyle = '#e0b860'; c.fill(); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke(); sline(c, [[4, -130], [8, -84]], 'rgba(255,255,255,.35)', 3); }
  if (robe) { poly(c, [[-15, -86], [15, -86], [26, 0], [-28, 0]], tu); poly(c, [[-15, -86], [-4, -86], [-10, 0], [-28, 0]], tu2, 1); sline(c, [[4, -80], [10, -4]], tu2, 2); poly(c, [[-28, -8], [26, -8], [26, 0], [-28, 0]], trim, 0); }
  else { poly(c, [[-15, -86], [15, -86], [21, -52], [-21, -52]], tu); poly(c, [[-15, -86], [-4, -86], [-7, -52], [-21, -52]], tu2, 1); for (let i = -1; i <= 2; i++) sline(c, [[i * 6, -84], [i * 8, -54]], tu2, 1.5); poly(c, [[-21, -58], [21, -58], [21, -52], [-21, -52]], trim, 0); }
  sline(c, [[-15, -86], [15, -86]], '#3a2410', 5);
  // 앞다리
  if (!robe) { limb(c, [[5, -80], [22, -44], [20, -4]], 15, skin); if (o.greaves) { limb(c, [[22, -38], [20, -8]], 15, bronze); sline(c, [[24, -36], [22, -10]], '#f0d890', 2); } poly(c, [[9, -8], [33, -8], [39, 2], [9, 2]], '#5a3a1c'); }
  // 머리
  limb(c, [[2, -132], [4, -141]], 10, sk2);
  const hy = 0;
  poly(c, [[-12, -166], [2, -173], [14, -167], [17, -155], [23, -150], [17, -146], [16, -138], [8, -133], [-6, -136], [-13, -148]], skin);
  poly(c, [[-12, -166], [-2, -170], [-4, -150], [-2, -136], [-6, -136], [-13, -148]], sk2, 1);
  poly(c, [[-15, -168], [0, -177], [15, -171], [13, -162], [3, -165], [-5, -157], [-7, -141], [-17, -146]], hair);
  sline(c, [[-8, -168], [2, -172]], shade(hair, 1.7), 1.5);
  if (o.fem || o.long) { poly(c, [[-15, -166], [-6, -160], [-8, -112], [-22, -104], [-24, -140]], hair); sline(c, [[-14, -150], [-16, -114]], shade(hair, 1.6), 1.5); }
  if (o.oneEye) { c.beginPath(); c.ellipse(10, -156, 7, 6, 0, 0, 7); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.5; c.stroke(); c.beginPath(); c.arc(11, -156, o.blinded ? 6 : 3, 0, 7); c.fillStyle = o.blinded ? '#8a0a0a' : '#2a1a0a'; c.fill(); if (o.blinded) sline(c, [[8, -150], [10, -138]], '#8a0a0a', 2.5); }
  else { c.fillStyle = o.ghost ? '#fff' : '#fff8e8'; c.fillRect(8, -158, 7, 4); c.fillStyle = '#111'; c.fillRect(11, -158, 3, 4); sline(c, [[5, -162], [16, -159]], OUT, 2.6); }
  sline(c, [[12, -142], [17, -142]], '#5a2a1a', 1.6);
  if (o.beard) { const bc = o.beard === 1 ? hair : o.beard; poly(c, [[1, -147], [17, -146], [16, -136], [8, -127], [-4, -133], [-7, -143]], bc); sline(c, [[4, -142], [6, -131]], shade(bc, 1.6), 1.2); sline(c, [[11, -141], [11, -131]], shade(bc, 1.6), 1.2); }
  if (o.helm === 'boar') { poly(c, [[-16, -160], [-11, -175], [2, -181], [14, -175], [18, -162], [3, -165]], '#ece4c8'); for (let i = 0; i < 3; i++) sline(c, [[-12 + i * 2, -164 - i * 5], [14 - i * 2, -165 - i * 5]], '#a89e80', 1.5); poly(c, [[-13, -160], [-6, -161], [-5, -145], [-12, -147]], '#ece4c8'); poly(c, [[-2, -182], [6, -182], [5, -188], [-1, -188]], '#8a6a40', 0); }
  if (o.helm === 'crest') { poly(c, [[2, -181], [-6, -197], [-32, -190], [-48, -160], [-32, -172], [-12, -178]], '#c8301a'); sline(c, [[-8, -190], [-36, -174]], '#f06a4a', 2); poly(c, [[-16, -160], [-11, -175], [2, -181], [14, -175], [18, -162], [3, -165]], bronze); sline(c, [[-6, -174], [8, -176]], '#f0d890', 2); poly(c, [[-13, -160], [-6, -161], [-5, -145], [-12, -147]], bronze); }
  if (o.crown) { poly(c, [[-14, -168], [16, -168], [16, -175], [10, -172], [6, -180], [1, -173], [-4, -181], [-8, -173], [-14, -177]], '#e2c26a'); }
  if (o.wreath) for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(-12 + i * 6.5, -171 - Math.sin(i / 4 * Math.PI) * 5, 4, 0, 7); c.fillStyle = '#f0a8cc'; c.fill(); c.strokeStyle = OUT; c.lineWidth = 1; c.stroke(); }
  // 방패 든 팔(가까운 쪽)
  if (wp === 'bow') {
    limb(c, [[12, -124], [34, -123], [54, -124]], 11, skin);
    c.beginPath(); c.arc(40, -124, 44, -1.15, 1.15); c.strokeStyle = OUT; c.lineWidth = 7; c.stroke(); c.strokeStyle = '#8a6238'; c.lineWidth = 3.5; c.stroke();
    const pull = lerp(26, 0, sw), top = [40 + 44 * Math.cos(1.15), -124 - 44 * Math.sin(1.15)], bot = [top[0], -124 + 44 * Math.sin(1.15)];
    sline(c, [top, [58 - pull * 2, -124], bot], '#f4ecd8', 1.4);
    if (sw < 0.6) { sline(c, [[58 - pull * 2, -124], [100 - pull * 2, -124]], '#e8dcc0', 2.5); poly(c, [[98 - pull * 2, -128], [110 - pull * 2, -124], [98 - pull * 2, -120]], '#e0bc68', 0); }
  } else {
    limb(c, [[12, -124], [27, -104], [39, -112]], 11, skin);
    if (o.shield === 'round') { c.beginPath(); c.arc(42, -104, 27, 0, 7); c.fillStyle = bronze; c.fill(); c.strokeStyle = OUT; c.lineWidth = 2.5; c.stroke(); c.beginPath(); c.arc(42, -104, 19, 0, 7); c.strokeStyle = '#8a6420'; c.lineWidth = 2; c.stroke(); c.beginPath(); c.arc(42, -104, 7, 0, 7); c.fillStyle = '#f0d890'; c.fill(); c.beginPath(); c.arc(42, -104, 24, 3.6, 4.9); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2.5; c.stroke(); }
    else if (o.shield === 'fig8') { c.beginPath(); c.arc(40, -124, 21, 0, 7); c.arc(42, -86, 25, 0, 7); c.fillStyle = '#c8b090'; c.fill(); c.strokeStyle = OUT; c.lineWidth = 2.5; c.beginPath(); c.arc(40, -124, 21, 2.3, 7.1); c.stroke(); c.beginPath(); c.arc(42, -86, 25, -0.9, 4.0); c.stroke(); [[34, -128], [46, -118], [36, -90], [50, -80], [42, -70]].forEach(p => { c.beginPath(); c.ellipse(p[0], p[1], 6, 4, 0.5, 0, 7); c.fillStyle = '#5a3a1c'; c.fill(); }); sline(c, [[41, -140], [42, -64]], '#8a6238', 2.5); }
    else if (o.shield === 'tower') { poly(c, [[24, -140], [38, -148], [54, -140], [56, -50], [24, -50]], '#b89a70'); sline(c, [[40, -142], [40, -54]], '#5a3a1c', 2.5); sline(c, [[28, -110], [52, -110]], '#5a3a1c', 2); sline(c, [[28, -80], [52, -80]], '#5a3a1c', 2); }
    else if (wp === 'cup') { poly(c, [[34, -126], [48, -126], [45, -112], [37, -112]], '#e2c26a'); }
  }
  c.restore();
}
/* 조작 인물의 전투 모습 */
const PF = {
  ody: { tunic: '#a8322c', hair: '#5a3418', beard: 1, helm: 'boar', shield: 'fig8', weapon: 'sword', cloak: '#3a2a5a', greaves: 1 },
  eur: { tunic: '#2f5f9a', hair: '#1c1410', beard: 1, helm: 'crest', shield: 'tower', weapon: 'sword' },
  pol: { tunic: '#4f8a4a', hair: '#8a5a28', weapon: 'sword', cloak: '#c9b888' },
  per: { tunic: '#c9963c', trim: '#7a2f2f', hair: '#2b1b12', shield: 'round', weapon: 'spear' },
  tel: { tunic: '#c9523c', hair: '#5a3418', shield: 'round', weapon: 'spear', cloak: '#2f4a7a' },
  eum: { tunic: '#7a5a3a', trim: '#4f3a20', hair: '#8a8a8a', beard: 1, weapon: 'spear' },
  phi: { tunic: '#5a6a3a', trim: '#3a4a20', hair: '#2b1b12', beard: 1, weapon: 'club', bare: 1 }
};
function drawUnit(c, u, x, y, sc, t, pose) {
  if (u.en) {
    const a = u.art, s = (a.s || 1) * sc;
    if (a.k === 'fig') fighter(c, x, y, s, a, t, pose, false);
    else if (a.k === 'scylla') scyllaArt(c, x + 40 * sc, y + 20, sc * 0.78, a, t);
    else { c.save(); c.translate(x + (pose && pose.sw ? pose.sw * 14 : 0), y); c.scale(-1, 1); if (pose && pose.hit) c.rotate(pose.hit * 0.14); beast(c, 0, 0, s * 1.05, a, t); c.restore(); }
  } else {
    const o = Object.assign({}, PF[u.id]); if (u.eq.w === 'bowE') { o.weapon = 'bow'; o.shield = null; }
    if (u.id === 'ody' && F.beggar) { o.helm = null; o.tunic = '#6b6252'; o.trim = '#4f483c'; o.hair = '#9a948a'; o.cloak = '#57503f'; o.shield = null; o.weapon = null; o.greaves = 0; }
    fighter(c, x, y, sc, o, t, pose, true);
  }
}

/* ---------- 극화풍 초상 (100x100 설계, 고해상도로 캐시) ---------- */
const PCACHE = {};
function portraitImg(key, bare) {
  const ck = key + (bare ? '_b' : ''); if (PCACHE[ck]) return PCACHE[ck];
  const cv2 = document.createElement('canvas'); cv2.width = cv2.height = 300; const c = cv2.getContext('2d'); c.scale(3, 3);
  paintPortrait(c, SPR[key] || SPR.sailor, key, bare); return PCACHE[ck] = cv2;
}
/* 그림 파일로 바꿔 끼우기: img/manifest.json 에 { "portraits": ["ody", ...] } 를 적고 img/portraits/ody.png 를 두면 코드 그림 대신 그 파일을 쓴다 */
function loadArtOverrides() {
  fetch('img/manifest.json').then(r => r.ok ? r.json() : null).then(m => { if (!m) return; (m.portraits || []).forEach(fn => { const k = fn.replace(/\.\w+$/, ''), im = new Image(); /* "ody" → ody.png, "ody.jpg" → 그 파일 */
      im.onload = () => { PCACHE[k] = im; // 대화창용은 가장자리를 부드럽게 지운다
      const c = document.createElement('canvas'); c.width = c.height = 600; const g = c.getContext('2d'); g.drawImage(im, 0, 0, 600, 600); g.globalCompositeOperation = 'destination-in';
      const gr = g.createRadialGradient(300, 290, 170, 300, 290, 300); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 600, 600); PCACHE[k + '_b'] = c; }; im.src = 'img/portraits/' + (fn === k ? k + '.png' : fn); }); }).catch(() => {});
}
function drawPortrait(key, x, y, size) {
  ctx.drawImage(portraitImg(key), x, y, size, size);
  ctx.strokeStyle = '#c9a14a'; ctx.lineWidth = 3; ctx.strokeRect(x + 1.5, y + 1.5, size - 3, size - 3); ctx.strokeStyle = '#3a2a10'; ctx.lineWidth = 1; ctx.strokeRect(x + 5.5, y + 5.5, size - 11, size - 11);
}
function paintPortrait(c, o, key, bare) {
  const skin = o.skin || '#dba878', s2 = shade(skin, 0.8), s3 = shade(skin, 0.6), hi = shade(skin, 1.12), hair = o.hair || '#2b1b12', h2 = shade(hair, 1.6), hd = shade(hair, 0.6), tu = o.tunic || '#a33', trim = o.trim || '#e2c26a';
  const fem = o.fem && !o.beard, old = /^#(d8|e8|9a|8a8a)/i.test(hair) && !o.ghost, r = srand(key.length * 77 + key.charCodeAt(0) * 13 + key.charCodeAt(key.length - 1));
  const big = key === 'cyclops' || key === 'cyclopsZ' || key === 'giant';
  if (!bare) { const g = c.createLinearGradient(0, 0, 100, 100); g.addColorStop(0, o.ghost ? '#23204a' : '#34406e'); g.addColorStop(1, o.ghost ? '#07060f' : '#11132a'); c.fillStyle = g; c.fillRect(0, 0, 100, 100);
  c.strokeStyle = 'rgba(255,255,255,.05)'; c.lineWidth = 1; for (let i = -100; i < 100; i += 7) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 100, 100); c.stroke(); } }
  if (o.ghost) c.globalAlpha = 0.85;
  // 뒷머리
  if (fem || o.long) { poly(c, [[20, 34], [34, 10], [58, 5], [80, 18], [88, 50], [86, 100], [14, 100], [14, 60]], hair); for (let i = 0; i < 7; i++) sline(c, [[20 + i * 2, 40 + r() * 10], [16 + i * 3, 96]], hd, 1.2); for (let i = 0; i < 5; i++) sline(c, [[80 - i * 2, 34 + r() * 10], [84 - i * 2, 96]], h2, 1); }
  // 어깨와 옷
  poly(c, [[2, 100], [10, 80], [36, 70], [66, 70], [92, 80], [98, 100]], tu); poly(c, [[2, 100], [10, 80], [36, 70], [42, 76], [22, 100]], shade(tu, 0.65), 1);
  poly(c, [[36, 70], [51, 86], [66, 70], [62, 67], [51, 80], [40, 67]], trim, 0);
  sline(c, [[70, 76], [84, 100]], shade(tu, 0.65), 2); sline(c, [[60, 80], [66, 100]], shade(tu, 0.65), 1.5);
  if (o.cloak) { poly(c, [[2, 100], [10, 80], [34, 70], [28, 100]], o.cloak); poly(c, [[98, 100], [92, 80], [70, 71], [78, 100]], o.cloak); }
  if (key === 'ody' || key === 'eur' || key === 'achilles' || key === 'athena' || key === 'aias' || key === 'trojan') { poly(c, [[8, 100], [12, 82], [32, 73], [36, 100]], '#c9963c'); sline(c, [[14, 88], [34, 80]], '#7a5618', 1.5); sline(c, [[12, 96], [35, 90]], '#7a5618', 1.5); sline(c, [[16, 84], [30, 78]], '#f0d890', 1.2); }
  // 목
  poly(c, [[39, 56], [61, 56], [64, 73], [51, 82], [37, 73]], s2); poly(c, [[39, 56], [50, 62], [61, 56], [60, 66], [50, 72], [40, 66]], s3, 1);
  // 얼굴 (3/4)
  const jaw = big ? 4 : fem ? -2 : 0;
  poly(c, [[29, 24], [48, 13], [70, 20], [75, 40], [72, 56 + jaw], [62, 67 + jaw], [51, 71 + jaw], [41, 67 + jaw], [31, 56 + jaw], [27, 40]], skin);
  poly(c, [[29, 24], [40, 17], [35, 38], [38, 58 + jaw], [45, 69 + jaw], [41, 67 + jaw], [31, 56 + jaw], [27, 40]], s2, 1);
  poly(c, [[58, 46], [70, 44], [69, 56], [62, 63]], hi, 1);
  poly(c, [[25, 38], [30, 35], [31, 49], [27, 50]], s2, 0);
  // 눈
  const eyeC = o.ghost ? '#8a90c8' : fem ? '#3a5a3a' : '#3a2410';
  const eye = (x, y, w, close) => {
    if (close) { sline(c, [[x - w, y], [x, y + 1.5], [x + w, y]], OUT, 1.8); return; }
    c.beginPath(); c.moveTo(x - w, y + 0.5); c.quadraticCurveTo(x, y - 4.2, x + w, y); c.quadraticCurveTo(x, y + 3.2, x - w, y + 0.5); c.fillStyle = '#fbf6ea'; c.fill();
    c.beginPath(); c.arc(x + 0.8, y - 0.3, 2.5, 0, 7); c.fillStyle = eyeC; c.fill(); c.beginPath(); c.arc(x + 0.8, y - 0.3, 1.2, 0, 7); c.fillStyle = '#0a0606'; c.fill(); c.fillStyle = '#fff'; c.fillRect(x + 1.2, y - 1.8, 1.2, 1.2);
    c.beginPath(); c.moveTo(x - w - 0.8, y + 0.8); c.quadraticCurveTo(x, y - 5, x + w + 0.8, y - 0.4); c.strokeStyle = OUT; c.lineWidth = fem ? 1.8 : 1.5; c.stroke();
    if (fem) { sline(c, [[x + w + 0.8, y - 0.4], [x + w + 3, y - 2.4]], OUT, 1.2); }
    sline(c, [[x - w + 1, y + 2.6], [x + w - 1, y + 2.4]], s3, 0.8);
  };
  if (o.oneEye) {
    if (o.sleep || o.blinded) sline(c, [[42, 38], [51, 41], [60, 38]], OUT, 2.2);
    else { c.beginPath(); c.ellipse(51, 38, 10, 7, 0, 0, 7); c.fillStyle = '#fbf6ea'; c.fill(); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke(); c.beginPath(); c.arc(52, 38, 4.5, 0, 7); c.fillStyle = '#8a3a1a'; c.fill(); c.beginPath(); c.arc(52, 38, 2, 0, 7); c.fillStyle = '#0a0606'; c.fill(); c.fillStyle = '#fff'; c.fillRect(53, 35, 2, 2); }
    poly(c, [[38, 29], [64, 27], [66, 31], [38, 33]], hd, 0);
  } else {
    eye(41, 41, 5, o.blind); eye(62, 40.5, 5.4, o.blind);
    if (fem) { sline(c, [[35, 35], [41, 33.4], [47, 35]], hd, 1.5); sline(c, [[56, 34.5], [63, 33], [69, 35]], hd, 1.5); }
    else { poly(c, [[34, 36.5], [40, 33], [47, 35.5], [47, 37.5], [40, 35.6]], hd, 1); poly(c, [[56, 37], [56, 35], [63, 32.4], [70, 36], [63, 35]], hd, 1); sline(c, [[49, 34], [50, 38]], s3, 1); sline(c, [[53, 34], [53, 38]], s3, 1); }
  }
  // 코 · 입
  sline(c, [[53, 41], [57, 52], [52, 54.5]], s3, 1.6); sline(c, [[49, 55], [52, 54.5]], s3, 1.2); poly(c, [[52, 41], [55.5, 52], [51.5, 54], [50, 47]], s2, 1); if (!fem) for (let i = 0; i < 5; i++) sline(c, [[30 + i * 1.6, 45 + i * 2.6], [34 + i * 1.6, 42 + i * 2.6]], s3, 0.9);
  if (fem) { poly(c, [[46, 61], [50, 59.6], [52, 60.2], [54, 59.6], [59, 61], [52, 62]], '#b83a3a', 1); poly(c, [[47, 61.6], [58, 61.6], [53, 64.6]], '#d05050', 1); }
  else { sline(c, [[45, 61.5], [58, 61]], '#4a2018', 1.7); sline(c, [[48, 65], [56, 64.6]], s3, 1.3); }
  if (!fem) { sline(c, [[33, 50], [37, 58]], s3, 1.2); sline(c, [[70, 46], [68, 56]], s2, 1.2); }
  if (old || key === 'eurykleia' || key === 'beggar' || key === 'teiresias') { sline(c, [[35, 46], [40, 47.5]], s3, 1); sline(c, [[58, 46.5], [66, 46]], s3, 1); sline(c, [[42, 56], [44, 62]], s3, 1); sline(c, [[60, 55], [59, 62]], s3, 1); sline(c, [[38, 27], [62, 26]], s3, 1); sline(c, [[40, 30], [60, 29.5]], s3, 0.8); }
  // 수염
  if (o.beard) { const bc = o.beard === 1 ? hair : o.beard, b2 = shade(bc, 1.6), bd = shade(bc, 0.6);
    poly(c, [[30, 48], [36, 57], [44, 58], [51, 56.6], [59, 58], [68, 56], [74, 46], [73, 60 + jaw], [64, 74 + jaw], [51, 80 + jaw], [39, 74 + jaw], [30, 60 + jaw]], bc);
    for (let i = 0; i < 9; i++) sline(c, [[34 + i * 4.4, 60 + r() * 4], [38 + i * 3.2, 72 + r() * 6 + jaw]], i % 2 ? b2 : bd, 1.1);
    sline(c, [[45, 61.5], [58, 61]], '#3a1810', 1.8); poly(c, [[44, 57], [51, 55], [59, 57], [58, 60], [51, 58.4], [45, 60]], bc, 1); }
  // 앞머리
  if (!o.helm) {
    if (fem) { poly(c, [[26, 44], [24, 24], [36, 9], [56, 5], [76, 14], [79, 40], [73, 26], [60, 16], [50, 18], [40, 20], [32, 30], [30, 46]], hair); sline(c, [[50, 8], [50, 18]], hd, 1.2); for (let i = 0; i < 5; i++) sline(c, [[34 + i * 8, 10 + r() * 3], [30 + i * 9, 20 + r() * 4]], h2, 1.1); poly(c, [[72, 26], [79, 40], [80, 62], [74, 56]], hair); poly(c, [[30, 30], [26, 44], [25, 62], [31, 56]], hair); }
    else { poly(c, [[26, 42], [24, 24], [36, 9], [56, 5], [74, 13], [78, 32], [75, 40], [71, 26], [62, 19], [52, 22], [44, 18], [36, 25], [31, 40]], hair); for (let i = 0; i < 6; i++) sline(c, [[32 + i * 7, 10 + r() * 4], [36 + i * 6.4, 20 + r() * 3]], h2, 1.2); sline(c, [[28, 26], [31, 38]], hd, 1.5); }
    if (old && !fem && key !== 'beggar') poly(c, [[36, 25], [44, 18], [52, 22], [62, 19], [66, 22], [52, 26], [40, 28]], skin, 1);
  }
  if (o.helm === 'boar') { poly(c, [[24, 36], [27, 15], [42, 4], [60, 3], [75, 13], [78, 34], [68, 27], [51, 24], [34, 27]], '#ece4c8'); for (let j = 0; j < 3; j++) { c.beginPath(); c.moveTo(29 + j * 3, 30 - j * 7); c.quadraticCurveTo(51, 16 - j * 7, 75 - j * 3, 28 - j * 7); c.strokeStyle = '#a89e80'; c.lineWidth = 1.4; c.stroke(); for (let i = 0; i < 8 - j; i++) sline(c, [[33 + j * 4 + i * 5.4, 27 - j * 7], [34 + j * 4 + i * 5.4, 21 - j * 7]], '#c9c0a2', 1); }
    poly(c, [[24, 36], [31, 30], [33, 52], [28, 58]], '#ece4c8'); poly(c, [[78, 34], [72, 29], [72, 50], [76, 54]], '#ece4c8'); poly(c, [[47, 4], [55, 3.6], [54, -1], [48, -1]], '#8a6a40'); }
  if (o.helm === 'crest') { poly(c, [[44, 6], [40, -2], [62, -2], [86, 8], [96, 30], [84, 16], [62, 8]], '#c8301a'); for (let i = 0; i < 5; i++) sline(c, [[50 + i * 7, 1], [58 + i * 8, 9 + i * 2]], '#f06a4a', 1.2);
    poly(c, [[24, 36], [27, 15], [42, 5], [60, 4], [75, 13], [78, 34], [68, 27], [51, 24], [34, 27]], '#c9963c'); sline(c, [[32, 18], [46, 9]], '#f6e0a0', 2); sline(c, [[30, 28], [51, 21], [72, 26]], '#7a5618', 1.5); poly(c, [[24, 36], [31, 30], [33, 54], [28, 60]], '#c9963c'); poly(c, [[78, 34], [72, 29], [72, 52], [76, 56]], '#c9963c'); poly(c, [[49, 24], [54, 24], [53, 34], [50, 34]], '#c9963c', 0); }
  if (o.helm === 'wing') { poly(c, [[26, 30], [30, 16], [50, 9], [72, 15], [77, 30], [51, 23]], '#e2c26a'); poly(c, [[26, 26], [8, 8], [14, 24], [10, 30], [22, 32]], '#fbf6ea'); poly(c, [[77, 26], [94, 8], [89, 24], [93, 30], [80, 32]], '#fbf6ea'); poly(c, [[30, 16], [36, 6], [56, 3], [70, 10], [72, 15], [50, 9]], hair); }
  if (o.crown) { poly(c, [[27, 26], [30, 17], [36, 22], [42, 11], [48, 20], [53, 8], [58, 19], [64, 10], [69, 21], [75, 16], [77, 27], [52, 21]], '#e2c26a'); c.fillStyle = '#c8301a'; c.fillRect(51.5, 14, 3, 3); }
  if (key === 'lotus') for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(30 + i * 9, 20 - Math.sin(i / 5 * Math.PI) * 7, 4.2, 0, 7); c.fillStyle = '#f0a8cc'; c.fill(); c.strokeStyle = OUT; c.lineWidth = 1; c.stroke(); c.fillStyle = '#fff2a0'; c.fillRect(29 + i * 9, 19 - Math.sin(i / 5 * Math.PI) * 7, 2, 2); }
  if (key === 'maron' || key === 'bard' || key === 'teiresias') { sline(c, [[27, 27], [51, 21], [77, 27]], '#e2c26a', 2.4); }
  if (bare) { c.globalAlpha = 1; return; }
  if (o.ghost) { c.globalAlpha = 1; c.fillStyle = 'rgba(90,100,210,.22)'; c.fillRect(0, 0, 100, 100); }
  const vg = c.createRadialGradient(50, 45, 30, 50, 50, 78); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.45)'); c.fillStyle = vg; c.fillRect(0, 0, 100, 100);
}
