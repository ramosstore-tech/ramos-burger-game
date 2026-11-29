'use strict';
/* ===== anime: 일본 애니메이션풍 초상 (코드로 그린 오리지널). art2.js의 paintPortrait를 덮어쓴다 =====
   큰 눈과 눈동자 하이라이트, 뾰족한 턱, 덩어리진 앞머리와 윤기 띠, 두 톤 셀 채색. 100x100 설계 */
const AOUT = '#2a1610';
const A_MOOD = { eur: 'stern', pol: 'smile', antinoos: 'smirk', melanthios: 'smirk', suitor: 'smirk', eurymachos: 'smirk', iros: 'smirk', circe: 'smirk', hermes: 'smirk', youth: 'smirk',
  cyclops: 'angry', giant: 'angry', kikon: 'angry', trojan: 'angry', aias: 'angry', athena: 'stern', achilles: 'stern', agamemnon: 'stern', phi: 'stern',
  penelope: 'sad', mother: 'sad', elpenor: 'sad', calypso: 'sad', shade: 'sad', beggar: 'sad',
  nausicaa: 'smile', girl: 'smile', nymph: 'smile', boy: 'smile', lotus: 'smile', maron: 'smile', alkinoos: 'smile', eum: 'smile', arete: 'smile' };
const A_OLD = { maron: 1, aiolos: 1, alkinoos: 1, bard: 1, teiresias: 1, mother: 1, agamemnon: 1, eum: 1, eurykleia: 1, beggar: 1 };
const A_YOUNG = { pol: 1, tel: 1, nausicaa: 1, girl: 1, boy: 1, prince: 1, youth: 1, elpenor: 1, nymph: 1, hermes: 1, lotus: 1, suitor2: 1 };
const A_EYE = { athena: '#6f86a0', circe: '#9a45b0', calypso: '#2f86b8', nausicaa: '#9a6a22', penelope: '#5a5aa8', hermes: '#c89a20', ody: '#6a7a3a', tel: '#6a7a3a', nymph: '#3f9a8a', arete: '#3a6aa8', cyclops: '#a8401a', cyclopsZ: '#a8401a' };
const A_HAIR = { pol: 0, tel: 0, boy: 0, per: 2, antinoos: 1, eurymachos: 1, prince: 1, phi: 2, kikon: 0, suitor: 2, melanthios: 0, youth: 0, sailor: 1, elpenor: 0, iros: 2, giant: 0, cyclops: 0, cyclopsZ: 0 };
const A_ARMOR = { ody: 1, eur: 1, achilles: 1, athena: 1, aias: 1, trojan: 1 };

function aPath(c, d) {
  c.beginPath();
  for (const s of d) { const k = s[0];
    if (k === 'M') c.moveTo(s[1], s[2]); else if (k === 'L') c.lineTo(s[1], s[2]); else if (k === 'Q') c.quadraticCurveTo(s[1], s[2], s[3], s[4]);
    else if (k === 'C') c.bezierCurveTo(s[1], s[2], s[3], s[4], s[5], s[6]); else c.closePath(); }
}
function aFill(c, d, col, lw) { aPath(c, d); c.fillStyle = col; c.fill(); if (lw !== 0) { c.strokeStyle = AOUT; c.lineWidth = lw || 1.3; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); } }
function aLine(c, d, col, lw) { aPath(c, d); c.strokeStyle = col || AOUT; c.lineWidth = lw || 1.2; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); }
function aEll(c, x, y, rx, ry, col, lw) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fillStyle = col; c.fill(); if (lw) { c.strokeStyle = AOUT; c.lineWidth = lw; c.stroke(); } }

function paintPortrait(c, o, key, bare) {
  const ghost = !!o.ghost, fem = !!(o.fem && !o.beard), old = !!A_OLD[key], young = !!A_YOUNG[key], big = key === 'cyclops' || key === 'cyclopsZ' || key === 'giant', fat = key === 'iros';
  const skin = o.skin || (fem || young ? '#f8d8b8' : '#efc49a'), s2 = shade(skin, 0.84), s3 = shade(skin, 0.62);
  const hair = o.hair || '#2b1b12', h2 = shade(hair, 1.55), hd = shade(hair, 0.6), tu = o.tunic || '#a33', tu2 = shade(tu, 0.7), trim = o.trim || '#e2c26a';
  const mood = A_MOOD[key] || 'calm', r = srand(key.length * 77 + key.charCodeAt(0) * 13 + key.charCodeAt(key.length - 1));
  const longHair = fem || o.long, helm = o.helm === 'boar' || o.helm === 'crest';
  if (!bare) { // 배경: 짙은 남색 + 집중선
    const g = c.createLinearGradient(0, 0, 100, 100); g.addColorStop(0, ghost ? '#2a2658' : '#3a4a86'); g.addColorStop(1, ghost ? '#0a0818' : '#141838'); c.fillStyle = g; c.fillRect(0, 0, 100, 100);
    c.strokeStyle = 'rgba(255,255,255,.07)'; c.lineWidth = 0.8; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + 0.1, r0 = 44 + r() * 14; c.beginPath(); c.moveTo(50 + Math.cos(a) * r0, 46 + Math.sin(a) * r0); c.lineTo(50 + Math.cos(a) * 90, 46 + Math.sin(a) * 90); c.stroke(); }
  }
  c.save(); if (ghost) c.globalAlpha = 0.9;
  // 뒷머리
  if (longHair) { aFill(c, [['M', 25, 30], ['C', 13, 50, 10, 80, 15, 100], ['L', 85, 100], ['C', 90, 80, 87, 50, 75, 30], ['Z']], hair);
    for (let i = 0; i < 5; i++) { aLine(c, [['M', 19 + i * 2.4, 52 + r() * 8], ['Q', 15 + i * 2, 76, 18 + i * 2.6, 98]], hd, 0.9); aLine(c, [['M', 81 - i * 2.4, 52 + r() * 8], ['Q', 85 - i * 2, 76, 82 - i * 2.6, 98]], hd, 0.9); } }
  // 어깨와 옷
  const sw = big || fat ? 6 : 0;
  aFill(c, [['M', 4 - sw, 100], ['Q', 8 - sw, 82, 30, 76], ['L', 43, 72], ['L', 57, 72], ['L', 70, 76], ['Q', 92 + sw, 82, 96 + sw, 100], ['Z']], tu);
  aFill(c, [['M', 4 - sw, 100], ['Q', 8 - sw, 82, 30, 76], ['L', 41, 73], ['L', 30, 100], ['Z']], tu2, 0);
  aLine(c, [['M', 68, 80], ['Q', 72, 90, 71, 100]], tu2, 1.2);
  aFill(c, [['M', 41, 72], ['L', 50, 87], ['L', 59, 72], ['L', 62.5, 74], ['L', 50, 92], ['L', 37.5, 74], ['Z']], trim, 1);
  if (o.cloak) { aFill(c, [['M', 2, 100], ['Q', 6, 82, 30, 75], ['L', 38, 73], ['Q', 26, 86, 26, 100], ['Z']], o.cloak); aFill(c, [['M', 98, 100], ['Q', 94, 82, 70, 75], ['L', 62, 73], ['Q', 74, 86, 74, 100], ['Z']], o.cloak); aEll(c, 36, 76, 2.6, 2.6, '#e8c860', 0.9); }
  if (A_ARMOR[key]) { [[17, 1], [83, -1]].forEach(([x, d]) => { aEll(c, x, 89, 14, 9.5, '#c9963c', 1.3); c.beginPath(); c.ellipse(x, 89, 10, 6, 0, 3.4, 5.4); c.strokeStyle = '#f6dc98'; c.lineWidth = 1.4; c.stroke(); c.beginPath(); c.ellipse(x, 90, 14, 9.5, 0, 0.3, 2.8); c.strokeStyle = '#7a5618'; c.lineWidth = 1.2; c.stroke(); }); }
  // 목
  aFill(c, [['M', 43, 58], ['L', 43, 74], ['Q', 50, 80, 57, 74], ['L', 57, 58], ['Z']], skin); aFill(c, [['M', 43.6, 60], ['L', 56.4, 60], ['L', 56.4, 67], ['Q', 50, 73, 43.6, 67], ['Z']], s2, 0);
  // 머리(넓은 얼굴은 가로로 늘린다)
  c.save(); const fw = fat ? 1.16 : big ? 1.1 : 1; c.translate(50, 0); c.scale(fw, 1); c.translate(-50, 0);
  const chin = big ? 73 : fem || young ? 69.5 : 71.5;
  const face = fem || young ? [['M', 30, 36], ['C', 29, 52, 38, 64, 50, chin], ['C', 62, 64, 71, 52, 70, 36], ['C', 70, 14, 30, 14, 30, 36], ['Z']]
    : [['M', 30, 36], ['C', 29.5, 55, 37, 66, 50, chin], ['C', 63, 66, 70.5, 55, 70, 36], ['C', 70, 14, 30, 14, 30, 36], ['Z']];
  if (!longHair) { aEll(c, 29.6, 46, 3, 5, skin, 1.2); aEll(c, 70.4, 46, 3, 5, skin, 1.2); aLine(c, [['M', 29, 44], ['Q', 30.6, 46, 29.4, 48.6]], s3, 0.7); aLine(c, [['M', 71, 44], ['Q', 69.4, 46, 70.6, 48.6]], s3, 0.7); }
  aFill(c, face, skin, 1.4);
  c.save(); aPath(c, face); c.clip(); // 셀 채색 그림자: 앞머리 아래와 얼굴 왼쪽
  aFill(c, [['M', 26, 12], ['L', 74, 12], ['L', 74, 30], ['Q', 50, 35, 26, 30], ['Z']], s2, 0);
  aFill(c, [['M', 26, 20], ['L', 35, 30], ['C', 31, 44, 34, 58, 47, 74], ['L', 26, 74], ['Z']], s2, 0);
  if (fem || young) { aEll(c, 37.5, 54, 5.2, 2.7, 'rgba(240,110,110,.30)'); aEll(c, 62.5, 54, 5.2, 2.7, 'rgba(240,110,110,.30)'); }
  c.restore();
  if (old) { aLine(c, [['M', 35.5, 51.5], ['Q', 39, 53.2, 43, 51.6]], s3, 0.7); aLine(c, [['M', 57, 51.6], ['Q', 61, 53.2, 64.5, 51.5]], s3, 0.7); aLine(c, [['M', 37, 57], ['Q', 37.6, 61, 40.4, 63.6]], s3, 0.7); aLine(c, [['M', 63, 57], ['Q', 62.4, 61, 59.6, 63.6]], s3, 0.7); }
  if (key === 'giant') aLine(c, [['M', 63, 36], ['L', 67, 56]], '#8a3a2a', 1.3);
  // 눈
  const ey = 45.5, w = 6.4, hh = (young || fem ? 6.6 : old ? 3.5 : 4.7) * (mood === 'stern' || mood === 'angry' || mood === 'smirk' ? 0.86 : 1);
  const eyeC = ghost ? '#8a94d0' : A_EYE[key] || (fem ? '#3f8a6a' : '#7a4a22');
  const eye = (x, out, close, W, Hh) => {
    W = W || w; Hh = Hh || hh;
    if (close) { aLine(c, [['M', x - W, ey - 0.4], ['Q', x, ey + 3.6, x + W, ey - 0.4]], AOUT, 1.8); for (let i = -1; i <= 1; i++) aLine(c, [['M', x + i * 3, ey + 1.5], ['L', x + i * 3.6, ey + 3.4]], AOUT, 0.8); return; }
    const shape = [['M', x - W, ey + 0.6], ['C', x - W * 0.6, ey - Hh * 1.05, x + W * 0.6, ey - Hh * 1.05, x + W, ey], ['C', x + W * 0.6, ey + Hh * 0.75, x - W * 0.6, ey + Hh * 0.75, x - W, ey + 0.6], ['Z']];
    c.save(); aFill(c, shape, '#fffaf2', 0); aPath(c, shape); c.clip();
    const rx = Math.min(W * 0.62, Hh * 0.8), ry = Hh * 0.95, ix = x + out * -0.5, iy = ey - Hh * 0.1, g = c.createLinearGradient(0, iy - ry, 0, iy + ry);
    g.addColorStop(0, shade(eyeC, 0.35)); g.addColorStop(0.55, eyeC); g.addColorStop(1, shade(eyeC, 1.5)); aEll(c, ix, iy, rx, ry, g); c.strokeStyle = shade(eyeC, 0.3); c.lineWidth = 0.7; c.beginPath(); c.ellipse(ix, iy, rx, ry, 0, 0, 7); c.stroke();
    aEll(c, ix, iy, rx * 0.42, ry * 0.46, '#0c0608'); c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(x - W, ey - Hh * 1.1, W * 2, Hh * 0.62);
    aEll(c, ix - rx * 0.36, iy - ry * 0.42, rx * 0.36, rx * 0.36, '#ffffff'); aEll(c, ix + rx * 0.42, iy + ry * 0.4, rx * 0.17, rx * 0.17, 'rgba(255,255,255,.92)');
    c.restore();
    aLine(c, [['M', x - W - 0.6, ey + 1], ['C', x - W * 0.6, ey - Hh * 1.14, x + W * 0.6, ey - Hh * 1.14, x + W + 0.6, ey - 0.2]], AOUT, fem ? 2.3 : 1.9);
    if (fem) aLine(c, [['M', x + out * (W + 0.4), ey - 0.4], ['L', x + out * (W + 3), ey - 2.6]], AOUT, 1.2);
    aLine(c, [['M', x - W * 0.5, ey + Hh * 0.64], ['Q', x, ey + Hh * 0.82, x + W * 0.6, ey + Hh * 0.56]], s3, 0.8);
    if (fem || young) aLine(c, [['M', x - W * 0.7, ey - Hh - 1.6], ['Q', x, ey - Hh * 1.2 - 2, x + W * 0.8, ey - Hh * 0.9 - 1.4]], s3, 0.6);
  };
  const closed = !!(o.blind || o.sleep || o.blinded);
  const brow = (x, inn) => { // inn: 안쪽이 +1(왼눈)인지 -1(오른눈)인지
    const by = ey - hh - 3.4, tilt = mood === 'angry' ? 3.6 : mood === 'stern' ? 2.2 : mood === 'smirk' ? 1.4 : mood === 'sad' ? -2.4 : 0.4, lw = fem ? 1.1 : old ? 2.2 : 1.9, col = old ? shade(hair, 0.8) : hd;
    if (mood === 'smile' || (fem && mood === 'calm')) aLine(c, [['M', x - 6, by + 0.8], ['Q', x, by - 2, x + 6, by + 0.8]], col, lw);
    else aLine(c, [['M', x - inn * 6.4, by - tilt * 0.35], ['Q', x, by - 0.8, x + inn * 6, by + tilt]], col, lw);
  };
  if (o.oneEye) { // 외눈
    if (closed) aLine(c, [['M', 40, 44], ['Q', 50, 49, 60, 44]], AOUT, 2.2); else eye(50, 0, false, 10, 7.4);
    aLine(c, [['M', 37, 33], ['Q', 50, 38, 63, 33]], hd, 3);
  } else { eye(40, -1, closed); eye(60, 1, closed); brow(40, 1); brow(60, -1); }
  // 코
  aLine(c, big ? [['M', 51, 52], ['L', 47.4, 58], ['L', 52.6, 58.6]] : fem || young ? [['M', 50.8, 54.4], ['L', 49.8, 56.6]] : [['M', 51.4, 50.6], ['L', 49.2, 56.6], ['L', 51.6, 57.2]], s3, fem || young ? 1 : 1.1);
  // 수염
  if (o.beard) { const bc = o.beard === 1 ? hair : o.beard, bl = old ? 86 : big ? 82 : 78.5;
    aFill(c, [['M', 30.6, 45], ['C', 30, 60, 36, 75, 50, bl], ['C', 64, 75, 70, 60, 69.4, 45], ['C', 66, 56, 60, 59, 56, 59], ['Q', 50, 57, 44, 59], ['C', 40, 59, 34, 56, 30.6, 45], ['Z']], bc, 1.3);
    for (let i = 0; i < 6; i++) { const x = 37 + i * 5.2; aLine(c, [['M', x, 63 + r() * 3], ['Q', x + (x < 50 ? 1.4 : -1.4), 70, 50 + (x - 50) * 0.5, bl - 4 - r() * 3]], shade(bc, i % 2 ? 1.5 : 0.65), 0.8); }
    aFill(c, [['M', 41, 59.4], ['Q', 46, 56.4, 50, 58.8], ['Q', 54, 56.4, 59, 59.4], ['Q', 54, 60.4, 50, 60], ['Q', 46, 60.4, 41, 59.4], ['Z']], shade(bc, 0.82), 0.9); }
  // 입
  const my = o.beard ? 63.4 : 62.6;
  if (mood === 'smile') { if (young && !o.beard) { aFill(c, [['M', 45, my - 0.4], ['Q', 50, my + 5.4, 55, my - 0.4], ['Z']], '#8a2a2a', 1.1); aLine(c, [['M', 46.4, my + 0.4], ['L', 53.6, my + 0.4]], '#fff', 1.1); } else aLine(c, [['M', 45, my - 0.4], ['Q', 50, my + 3.2, 55, my - 0.4]], AOUT, 1.3); }
  else if (mood === 'smirk') aLine(c, [['M', 45.4, my + 0.6], ['Q', 51, my + 2, 56.4, my - 1.6]], AOUT, 1.3);
  else if (mood === 'angry') { if (big) { aFill(c, [['M', 43, my - 0.6], ['L', 57, my - 0.6], ['Q', 56, my + 5, 50, my + 5], ['Q', 44, my + 5, 43, my - 0.6], ['Z']], '#5a1a1a', 1.2); aFill(c, [['M', 44, my - 0.2], ['L', 46, my + 2.4], ['L', 48, my - 0.2], ['L', 52, my - 0.2], ['L', 54, my + 2.4], ['L', 56, my - 0.2], ['Z']], '#fff8e8', 0.6); } else aLine(c, [['M', 45, my + 1.4], ['Q', 50, my - 1.4, 55, my + 1.4]], AOUT, 1.4); }
  else if (mood === 'sad') aLine(c, [['M', 46, my + 0.8], ['Q', 50, my - 0.6, 54, my + 0.8]], AOUT, 1.2);
  else if (mood === 'stern') { aLine(c, [['M', 45.6, my + 0.2], ['L', 54.4, my + 0.2]], AOUT, 1.4); aLine(c, [['M', 54.4, my + 0.2], ['L', 55.4, my + 1]], AOUT, 1); }
  else aLine(c, [['M', 46, my], ['Q', 50, my + 1.3, 54, my]], AOUT, 1.2);
  if (fem) aLine(c, [['M', 48.4, my + 2.2], ['L', 51.6, my + 2.2]], 'rgba(205,90,100,.75)', 1.1);
  // 앞머리
  const hl = () => { c.save(); c.setLineDash([6, 2.5, 3, 2.5]); aLine(c, [['M', 33, 20], ['Q', 50, 12.5, 67, 20]], h2, 2.2); c.restore(); };
  const zig = pts => pts.map(p => ['L', p[0] + (r() - 0.5) * 1.6, p[1] + (r() - 0.5) * 1.6]);
  if (helm) { // 투구 아래로 보이는 앞머리 조금
    aFill(c, [['M', 31, 33], ...zig([[36, 38], [41, 33], [46, 38], [51, 33], [56, 38], [61, 33], [65, 38], [69, 33]]), ['L', 69, 26], ['L', 31, 26], ['Z']], hair, 1.1);
  } else if (longHair) {
    aFill(c, [['M', 26, 50], ['C', 19, 6, 81, 4, 74, 50], ['L', 71, 36], ...zig([[67, 41], [62, 31.5], [56.5, 40], [50, 30.5], [44.5, 40], [39, 31.5], [34, 41], [29.5, 35]]), ['Z']], hair, 1.4);
    aFill(c, [['M', 26.4, 34], ['C', 23, 48, 26, 60, 30.6, 69], ['L', 33.4, 60], ['C', 30.6, 50, 31.6, 42, 33, 36], ['Z']], hair, 1.2); aFill(c, [['M', 73.6, 34], ['C', 77, 48, 74, 60, 69.4, 69], ['L', 66.6, 60], ['C', 69.4, 50, 68.4, 42, 67, 36], ['Z']], hair, 1.2);
    aLine(c, [['M', 50, 30.5], ['Q', 49, 20, 46, 12]], hd, 0.8); aLine(c, [['M', 39, 31.5], ['Q', 36, 22, 37, 14]], hd, 0.8); aLine(c, [['M', 62, 31.5], ['Q', 64, 22, 62, 14]], hd, 0.8); hl();
  } else {
    const st = old ? 3 : (A_HAIR[key] != null ? A_HAIR[key] : (key.charCodeAt(0) + key.length) % 3);
    const top = [['M', 27, 43], ['C', 21, 6, 79, 4, 73, 43]];
    if (st === 0) aFill(c, [...top, ['L', 71, 31], ...zig([[67, 38], [63, 27], [58, 36.5], [53, 25.5], [48, 35.5], [43, 25.5], [38, 36.5], [33.5, 28], [30, 37]]), ['Z']], hair, 1.4); // 삐죽 머리
    else if (st === 1) aFill(c, [...top, ['L', 71, 33], ...zig([[66, 38], [60, 30], [53, 34.5], [46, 27.5], [39, 25.5], [33, 29], [29.4, 36]]), ['Z']], hair, 1.4); // 옆 가르마
    else if (st === 2) { aFill(c, [...top, ['L', 71.4, 33], ['Q', 68, 39, 64, 32], ['Q', 60, 38, 56, 31], ['Q', 52, 37, 48, 30.5], ['Q', 44, 37, 40, 31], ['Q', 36, 38, 32.4, 32], ['Q', 30, 37, 28.6, 34], ['Z']], hair, 1.4); for (let i = 0; i < 7; i++) aLine(c, [['M', 33 + i * 5.4, 15 + r() * 8], ['Q', 36 + i * 5.4, 18 + r() * 6, 34 + i * 5.4, 22 + r() * 6]], hd, 0.8); } // 곱슬
    else aFill(c, [...top, ['L', 71, 30], ...zig([[66, 25], [58, 21.5], [50, 20.5], [42, 21.5], [34, 25], [29.5, 31]]), ['Z']], hair, 1.4); // 넘긴 머리(노인)
    if (st !== 2) { aLine(c, [['M', 53, 26], ['Q', 51, 17, 46, 11]], hd, 0.8); aLine(c, [['M', 43, 26], ['Q', 39, 19, 38, 13]], hd, 0.8); aLine(c, [['M', 63, 28], ['Q', 64, 20, 61, 13]], hd, 0.8); }
    hl();
  }
  // 머리에 쓴 것
  if (o.helm === 'boar' || o.helm === 'crest') { const hc = o.helm === 'boar' ? '#efe6c8' : '#c9963c', hc2 = o.helm === 'boar' ? '#a89e80' : '#7a5618';
    if (o.helm === 'crest') { aFill(c, [['M', 44, 9], ['C', 40, -8, 72, -10, 84, 10], ['C', 76, 3, 62, 3, 57, 12], ['Z']], '#c8301a', 1.4); for (let i = 0; i < 5; i++) aLine(c, [['M', 48 + i * 4, 8 - i * 0.4], ['Q', 56 + i * 5, -2, 62 + i * 5, 2 + i * 1.4]], '#f06a4a', 0.9); }
    aFill(c, [['M', 26.6, 37], ['C', 22, 6, 78, 6, 73.4, 37], ['Q', 50, 28, 26.6, 37], ['Z']], hc, 1.4);
    if (o.helm === 'boar') { for (let k = 0; k < 3; k++) { aLine(c, [['M', 29 + k * 2.4, 31 - k * 6.4], ['Q', 50, 23 - k * 6.6, 71 - k * 2.4, 31 - k * 6.4]], hc2, 0.9); for (let i = 0; i < 7 - k; i++) { const x = 33 + k * 2.6 + i * (34 - k * 5.2) / (6 - k); aLine(c, [['M', x - 1.6, 27 - k * 6.4], ['Q', x, 23.4 - k * 6.4, x + 1.6, 27 - k * 6.4]], hc2, 0.8); } } aEll(c, 50, 8.4, 2.6, 2.2, '#8a6a40', 1); }
    else { aLine(c, [['M', 36, 16], ['Q', 46, 10, 58, 12]], '#f6dc98', 1.6); aLine(c, [['M', 28, 33], ['Q', 50, 25, 72, 33]], hc2, 1.1); }
    aFill(c, [['M', 26.6, 36], ['L', 31, 36.4], ['L', 33.4, 55], ['L', 28, 50], ['Z']], hc, 1.2); aFill(c, [['M', 73.4, 36], ['L', 69, 36.4], ['L', 66.6, 55], ['L', 72, 50], ['Z']], hc, 1.2);
  }
  if (o.helm === 'wing') [[1, 27], [-1, 73]].forEach(([d, x]) => aFill(c, [['M', x, 31], ['L', x - d * 16, 15], ['L', x - d * 9, 25], ['L', x - d * 18, 25], ['L', x - d * 8, 30.6], ['L', x - d * 14, 34], ['L', x, 36], ['Z']], '#fbf6ea', 1.1));
  if (o.crown) { aFill(c, [['M', 30, 27], ['Q', 50, 20.6, 70, 27], ['L', 70, 21.6], ['L', 64.6, 24], ['L', 60, 15.6], ['L', 55, 21.6], ['L', 50, 13], ['L', 45, 21.6], ['L', 40, 15.6], ['L', 35.4, 24], ['L', 30, 21.6], ['Z']], '#e8c860', 1.2); aEll(c, 50, 21.6, 1.8, 1.8, '#c8301a', 0.7); aLine(c, [['M', 33, 24.6], ['Q', 50, 18.6, 67, 24.6]], '#fff2b0', 0.8); }
  if (key === 'lotus') for (let i = 0; i < 6; i++) { const x = 33 + i * 6.8, y = 27 - Math.sin(i / 5 * Math.PI) * 6; aEll(c, x, y, 3, 2.6, '#f4a8cc', 0.8); aEll(c, x, y, 1, 1, '#fff2a0'); }
  if (key === 'nausicaa' || key === 'nymph' || key === 'girl') aLine(c, [['M', 30, 27.4], ['Q', 50, 20.4, 70, 27.4]], key === 'nausicaa' ? '#c9523c' : trim === '#ffffff' ? '#f4f4ff' : trim, 2);
  if (key === 'penelope') aFill(c, [['M', 23, 56], ['C', 14, 2, 86, 2, 77, 56], ['L', 72, 32], ['Q', 50, 15, 28, 32], ['Z']], 'rgba(226,220,246,.5)', 0.9);
  c.restore();
  if (ghost) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(120,130,230,.22)'; c.fillRect(0, 0, 100, 100); c.globalCompositeOperation = 'source-over'; }
  c.restore();
}
