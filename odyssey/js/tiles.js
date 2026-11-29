'use strict';
/* ===== tiles: LPC 기본 타일 묶음(assets/tiles, 출처 assets/tiles/CREDITS.TXT)으로 맵을 그린다. stage.js의 bakeMap·stageBuildMap을 덮어쓴다 =====
   땅 그림은 96x192 시트: (1,0)(2,0)(1,1)(2,1)=안쪽 모서리, (0..2,2..4)=가장자리 3x3, (0..2,5)=채움 3종 */
const TILE_SHEETS = ['grass', 'dirt', 'dirt2', 'water', 'lavarock', 'cement', 'hole', 'treetop', 'trunk', 'rock', 'barrel', 'inside', 'castlefloors', 'mountains', 'cup', 'country'];
const TSC = {};
function tsImg(n) { return STG.scene.textures.get('TS_' + n).getSourceImage(); }
function tsTint(n, col, key, op) { // 시트 전체에 색을 입힌 사본
  if (TSC[key]) return TSC[key]; const i = tsImg(n), c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d');
  g.drawImage(i, 0, 0); g.globalCompositeOperation = op || 'multiply'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(i, 0, 0); return TSC[key] = c;
}
const GROUND = { '.': 'grass', ',': 'sand', '~': 'sea', '_': 'dirt', o: 'cave', g: 'ash', r: 'river', '=': 'floor', p: 'plank', u: 'carpet' };
const GRANK = { sand: 0, dirt: 1, cave: 1, ash: 1, grass: 2, sea: 3 }; // 높은 쪽이 낮은 쪽 위에 가장자리를 얹는다
const WALLCH = '#Wm';
function gsheet(t) {
  switch (t) {
    case 'grass': return tsImg('grass'); case 'sand': return tsTint('dirt', '#4a4020', 'sand', 'screen'); case 'dirt': return tsImg('dirt2'); case 'sea': return tsImg('water');
    case 'river': return tsTint('water', '#5a4a9a', 'river'); case 'ash': return tsTint('lavarock', '#c0b8e0', 'ash'); case 'cave': return tsTint('dirt2', '#8a7a72', 'cave');
  }
}
function groundCh(m, ch) { let u = UNDER[ch]; if (u === '*') u = m.base; return GROUND[ch] || GROUND[u] || null; }
function groundAt(m, x, y) { if (x < 0 || y < 0 || x >= m.w || y >= m.h) return null; return groundCh(m, m.grid[y][x]); }
function dT(c, img, sx, sy, x, y) { c.drawImage(img, sx * 32, sy * 32, 32, 32, x * T, y * T, T, T); }
function drawFill(c, t, x, y, vr) {
  if (t === 'floor') { if ((x * 5 + y * 3) % 13 === 0) dT(c, tsImg('cement'), vr % 2, 5, x, y); else dT(c, tsImg('cement'), 1, 3, x, y); return; }
  if (t === 'plank') { dT(c, tsImg('inside'), 0, 4, x, y); return; }
  if (t === 'carpet') { dT(c, tsImg('castlefloors'), 2, 7, x, y); return; }
  const s = gsheet(t); if (!s) return; if (vr === 3) dT(c, s, 1, 3, x, y); else dT(c, s, vr, 5, x, y);
}
function drawGround(c, m, x, y, vr) {
  const t = groundAt(m, x, y); if (!t) return; const rk = GRANK[t];
  const same = (ax, ay) => { const n = groundAt(m, ax, ay); return n == null || n === t || GRANK[n] == null || GRANK[n] >= rk; };
  let low = null; if (rk != null) for (let dy = -1; dy <= 1 && !low; dy++) for (let dx = -1; dx <= 1; dx++) if (!same(x + dx, y + dy)) { low = groundAt(m, x + dx, y + dy); break; }
  if (!low) { drawFill(c, t, x, y, vr); return; }
  drawFill(c, low, x, y, vr); const s = gsheet(t), h2 = T / 2;
  for (let qy = 0; qy < 2; qy++) for (let qx = 0; qx < 2; qx++) {
    const dx = qx ? 1 : -1, dy = qy ? 1 : -1, h = same(x + dx, y), v = same(x, y + dy), d = same(x + dx, y + dy); let tx, ty;
    if (h && v) { if (d) { tx = 1; ty = 3; } else { tx = qx ? 1 : 2; ty = qy ? 0 : 1; } }
    else if (!h && v) { tx = qx ? 2 : 0; ty = 3; } else if (h && !v) { tx = 1; ty = qy ? 4 : 2; } else { tx = qx ? 2 : 0; ty = qy ? 4 : 2; }
    c.drawImage(s, tx * 32 + qx * 16, ty * 32 + qy * 16, 16, 16, x * T + qx * h2, y * T + qy * h2, h2, h2);
  }
}
function isWall(m, x, y) { return x < 0 || y < 0 || x >= m.w || y >= m.h || WALLCH.indexOf(m.grid[y][x]) >= 0; }
function drawWall(c, m, x, y, ch) {
  const px = x * T, py = y * T, ins = tsImg('inside');
  if (ch !== 'm' && isWall(m, x, y + 1)) { // 벽 윗면
    c.fillStyle = '#bdb69e'; c.fillRect(px, py, T, T); c.fillStyle = '#ded8c2';
    if (!isWall(m, x - 1, y)) c.fillRect(px, py, 3, T); if (!isWall(m, x + 1, y)) c.fillRect(px + T - 3, py, 3, T); if (!isWall(m, x, y - 1)) c.fillRect(px, py, T, 3);
  } else { // 벽 앞면: 위 몰딩 + 아래 굽도리
    c.drawImage(ins, 32, 0, 32, 16, px, py, T, T / 2); c.drawImage(ins, 32, 80, 32, 16, px, py + T / 2, T, T / 2);
    if (ch === 'm') c.drawImage(tileImg('m', 0, 0), 0, 3, 16, 8, px, py + 10, T, 22); // 벽화 띠(코드 그림)
  }
  if (ch === 'W') { c.globalAlpha = 0.5; c.globalCompositeOperation = 'multiply'; c.fillStyle = '#d08a3a'; c.fillRect(px, py, T, T); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }
}
function drawObjTile(c, m, x, y, ch, vr, f) {
  const px = x * T, py = y * T;
  switch (ch) {
    case '#': case 'W': case 'm': drawWall(c, m, x, y, ch); return;
    case 'O': c.fillStyle = '#241c18'; c.fillRect(px, py, T, T); if (y + 1 < m.h && m.grid[y + 1][x] !== 'O') dT(c, tsTint('mountains', '#9a8a80', 'cavewall'), 1, 3, x, y); return;
    case '^': c.drawImage(tsImg('rock'), 0, 0, 32, 32, px - 5, py - 8, T + 10, T + 10); return;
    case 'R': dT(c, tsImg('rock'), 1, 0, x, y); c.drawImage(tsImg('rock'), 0, 0, 32, 32, px + 4, py + 2, T - 8, T - 8); return;
    case 'j': c.drawImage(tsImg('barrel'), 0, 0, 32, 48, px, py - T / 2, T, T * 1.5); return;
    case 'a': c.drawImage(tsImg('cup'), 0, 0, 32, 32, px, py - 4, T, T); return;
    case 'x': c.drawImage(tsImg('mountains'), 64, 256, 32, 32, px - 6, py - 14, T + 12, T + 12); return;
    case 'B': c.drawImage(tsImg('country'), 0, 0, 64, 96, px + 4, py - 14, T - 8, (T - 8) * 1.5); return;
    case 'b': c.drawImage(tsImg('treetop'), 0, 0, 96, 96, px - 2, py + 2, T + 4, T + 4); return;
    case 'f': { const r = srand(x * 91 + y * 57 + 3); for (let i = 0; i < 4; i++) { const fx = px + 6 + (r() * 34 | 0), fy = py + 6 + (r() * 34 | 0), col = ['#f4b8d8', '#fff2a0', '#ffffff', '#f08aa8'][(r() * 4) | 0];
      c.fillStyle = '#3f6a2a'; c.fillRect(fx + 1, fy + 4, 2, 5); c.fillStyle = col; c.fillRect(fx - 2, fy, 7, 3); c.fillRect(fx, fy - 2, 3, 7); c.fillStyle = '#e2a020'; c.fillRect(fx, fy, 3, 3); } return; }
    case 'h': case 'F': dT(c, tsImg('rock'), 1, 0, x, y); c.fillStyle = 'rgba(30,18,10,.75)'; c.beginPath(); c.ellipse(px + T / 2, py + T * 0.68, T * 0.3, T * 0.17, 0, 0, 7); c.fill(); return;
    case 'T': case 'Y': case 'c': return; // 따로 세우는 그림(깊이 정렬)
  }
  if (!GROUND[ch]) c.drawImage(tileImg(ch, vr, f), px, py, T, T); // 남은 것은 코드 그림
}
function bakeMap(c, m, f) {
  c.imageSmoothingEnabled = false;
  if (m.fill === 'O' || m.base === 'o') { c.fillStyle = '#241c18'; c.fillRect(0, 0, m.w * T, m.h * T); }
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const vr = (x * 7 + y * 13 + (f && ANIM.indexOf(m.grid[y][x]) >= 0 ? 1 : 0)) % 4; drawGround(c, m, x, y, vr); }
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) drawObjTile(c, m, x, y, m.grid[y][x], (x * 7 + y * 13) % 4, f);
  c.imageSmoothingEnabled = true; const sp = m.marks.S;
  if (sp && (!m.shipIf || m.shipIf())) drawShip(c, sp.x * T + T / 2, sp.y * T + T * 0.7, 0.95, f * 600, { oars: false, crew: false });
}
function standTexture(ch) { // 나무·기둥: 여러 칸 높이의 그림을 한 장으로
  const k = 'stand_' + ch, s = STG.scene; if (s.textures.exists(k)) return k; const c = document.createElement('canvas'), g = c.getContext('2d');
  if (ch === 'T') { c.width = 96; c.height = 150; g.drawImage(tsImg('trunk'), 0, 0, 96, 96, 0, 54, 96, 96); g.drawImage(tsImg('treetop'), 0, 0, 96, 96, 0, 0, 96, 96); }
  else if (ch === 'Y') { c.width = 96; c.height = 170; g.drawImage(tsImg('trunk'), 96, 0, 96, 96, 0, 74, 96, 96); g.drawImage(tsImg('treetop'), 0, 96, 96, 128, 0, 0, 96, 128); }
  else { const p = tsTint('inside', '#e0705a', 'pillar'); c.width = 16; c.height = 64; g.drawImage(p, 120, 0, 16, 24, 0, 0, 16, 24); g.drawImage(p, 120, 88, 16, 40, 0, 24, 16, 40); }
  s.textures.addCanvas(k, c).setFilter(NEAREST()); return k;
}
const _stageBuildMap0 = stageBuildMap;
stageBuildMap = function () {
  _stageBuildMap0(); const s = STG.scene, f = STG.field, m = G.map; if (!m) return;
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const ch = m.grid[y][x], cx = x * T + T / 2, by = y * T + T;
    if (ch === 'T' || ch === 'Y') f.objs.push(s.add.image(cx + ((x * 13 + y * 7) % 9) - 4, by + 26, standTexture(ch)).setOrigin(0.5, 1).setScale(ch === 'T' ? 1.2 : 1.1).setDepth(10 + by - 6));
    else if (ch === 'c') f.objs.push(s.add.image(cx, by - 2, standTexture('c')).setOrigin(0.5, 1).setScale(1.7).setDepth(10 + by - 6));
    else if (ch === 'h' || ch === 'F') f.objs.push(s.add.particles(cx, y * T + T * 0.66, 'dot', { speedY: { min: -85, max: -30 }, speedX: { min: -14, max: 14 }, x: { min: -9, max: 9 }, lifespan: { min: 320, max: 620 },
      scale: { start: ch === 'F' ? 1.9 : 1.4, end: 0 }, tint: [0xffd95a, 0xf08a2a, 0xc8401a], frequency: 38, blendMode: 'ADD' }).setDepth(10 + by - 5));
  }
};
