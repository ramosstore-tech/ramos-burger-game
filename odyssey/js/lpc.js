'use strict';
/* ===== lpc: LPC(Liberated Pixel Cup) 부위 그림을 겹쳐 캐릭터 시트를 만든다 =====
   소재: github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator (출처는 assets/lpc/CREDITS.csv) */
const LPC_LAYERS = ['body_male', 'body_female', 'body_muscular', 'body_skeleton', 'head_male', 'head_female', 'head_elder', 'head_plump', 'head_skeleton', 'head_pig',
  'eyes', 'eyes_cyclops', 'beard_basic', 'beard_medium', 'hair_plain', 'hair_long', 'hair_messy', 'hair_curly', 'hair_bangs', 'hair_balding', 'tunic_male', 'tunic_female',
  'kilt', 'kilt_legion', 'skirt_f', 'robe_f', 'armour', 'helmet', 'sandals', 'sandals_f', 'cape_bg', 'cape_fg', 'shield', 'spear_bg', 'spear_fg'];
const LPC_ANIMS = { walk: [9, 4], slash: [6, 4], thrust: [8, 4], hurt: [6, 1] }; // [프레임 수, 줄 수]  줄 순서: 위·왼쪽·아래·오른쪽
const LPC_MISSING = { shield_hurt: 1, spear_bg_slash: 1, spear_fg_slash: 1 };
const DIRI = { up: 0, left: 1, down: 2, right: 3 };
const LPC_UNARMED = { lotus: 1, circe: 1, iros: 1, shade: 1, sailor: 0, penelope: 1 };
const LPC_EXTRA = { ody: { cape: '#b0392e', armour: 1 }, eur: {}, per: { shield: 1 }, tel: { cape: '#2f4a7a' }, athena: { armour: 1, cape: '#f0ead8' }, achilles: { armour: 1 }, antinoos: { cape: '#5a1a4a' }, penelope: { cape: '#2a2060' } };

function lum(hex) { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11); }
function recipeFor(key, battle) {
  const o = SPR[key] || SPR.sailor, fem = !!(o.fem && !o.beard), ex = LPC_EXTRA[key] || {};
  const big = o.oneEye || key === 'giant' || key === 'iros';
  const r = { body: big ? 'muscular' : fem ? 'female' : (key === 'shade' ? 'skeleton' : 'male'), skin: o.skin || '#e2b088', alpha: o.ghost ? 0.66 : 1, sleep: !!o.sleep };
  r.head = r.body === 'skeleton' ? 'skeleton' : fem ? 'female' : key === 'iros' ? 'plump' : (lum(o.hair || '#222') > 140 && !o.ghost ? 'elder' : 'male');
  r.eyes = r.body === 'skeleton' ? null : o.oneEye ? 'eyes_cyclops' : 'eyes';
  if (r.body !== 'skeleton') { const h = (key.charCodeAt(0) + key.length * 7) % 4; r.hair = [fem || o.long ? 'long' : o.helm ? 'plain' : ['plain', 'messy', 'curly', 'bangs'][h], o.hair || '#2b1b12']; }
  if (o.beard && r.body !== 'skeleton') r.beard = [key === 'ody' || key === 'cyclops' ? 'medium' : 'basic', o.beard === 1 ? (o.hair || '#2b1b12') : o.beard];
  const tu = o.tunic || '#a33';
  if (fem) r.robe = tu; else if (big) r.kilt = '#6a5a40'; else if (r.body !== 'skeleton') { r.tunic = tu; r.kilt = shade(tu, 0.8); } else r.kilt = '#55556a';
  if (o.helm === 'crest') { r.helmet = null; r.armour = 1; r.kilt = null; r.kiltLegion = 1; r.helmetOn = 1; }
  if (o.helm === 'boar') { r.helmet = '#efe7cc'; r.helmetOn = 1; }
  if (o.cloak) r.cape = o.cloak; if (o.crown) r.cape = r.cape || shade(tu, 0.7);
  Object.assign(r, ex.cape ? { cape: ex.cape } : {}); if (ex.armour) r.armour = 1; if (ex.shield) r.shield = 1;
  r.sandals = 1;
  if (o.spear) r.spear = 1;
  if (battle && !LPC_UNARMED[key] && !big) { r.spear = 1; if (o.helm || key === 'kikon' || key === 'tel' || key === 'per' || key === 'suitor2') r.shield = 1; }
  return r;
}
function tintGray(img, color, sx, sy, w, h) { // 밝기만 남기고 지정한 색으로 다시 칠한다
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(img, sx, sy, w, h, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h), p = d.data, n = parseInt(color.slice(1), 16), R = n >> 16, Gc = (n >> 8) & 255, Bc = n & 255; let mx = 1;
  for (let i = 0; i < p.length; i += 4) if (p[i + 3] > 0) mx = Math.max(mx, p[i], p[i + 1], p[i + 2]);
  for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; const l = Math.max(p[i], p[i + 1], p[i + 2]) / mx, k = 0.18 + l * 0.92; p[i] = Math.min(255, R * k); p[i + 1] = Math.min(255, Gc * k); p[i + 2] = Math.min(255, Bc * k); }
  g.putImageData(d, 0, 0); return c;
}
const LPCS = {};
const LPC_HEAD = 1.3; // 머리 확대 배율(1이면 원래 LPC 비율)
function buildLpc(id, r) {
  const s = STG.scene, cvs = document.createElement('canvas'); cvs.width = 576; cvs.height = 256 * 3 + 64; const g = cvs.getContext('2d'); g.imageSmoothingEnabled = false; let oy = 0; const offs = {};
  const order = [['cape_bg', r.cape], ['spear_bg', r.spear ? 0 : null], ['body_' + r.body, r.skin], ['sandals' + (r.body === 'female' ? '_f' : ''), r.sandals ? 0 : null],
    ['head_' + r.head, r.body === 'skeleton' ? 0 : r.skin], [r.eyes, r.eyes ? 0 : null], [r.beard ? 'beard_' + r.beard[0] : null, r.beard ? r.beard[1] : null],
    ['kilt', r.kilt], ['kilt_legion', r.kiltLegion ? 0 : null], ['robe_f', r.robe], ['tunic_' + (r.body === 'female' ? 'female' : 'male'), r.tunic], ['armour', r.armour ? 0 : null],
    ['cape_fg', r.cape], [r.hair ? 'hair_' + r.hair[0] : null, r.hair ? r.hair[1] : null], ['helmet', r.helmetOn ? (r.helmet || 0) : null], ['shield', r.shield ? 0 : null], ['spear_fg', r.spear ? 0 : null]];
  for (const an in LPC_ANIMS) {
    const [nf, rows] = LPC_ANIMS[an], w = nf * 64, h = rows * 64; offs[an] = oy;
    for (const [layer, col] of order) {
      if (!layer || col == null) continue; const k = 'L_' + layer + '_' + an; if (!s.textures.exists(k)) continue;
      const img = s.textures.get(k).getSourceImage(); if (r.hair && layer === 'hair_' + r.hair[0] && r.helmetOn) continue;
      const src = col === 0 ? img : tintGray(img, col, 0, 0, w, h);
      if (an !== 'hurt' && /^(head_|eyes|beard_|hair_|helmet)/.test(layer)) { // 만화풍 비율: 머리 부위만 목을 중심으로 키운다
        for (let ry = 0; ry < rows; ry++) for (let fx = 0; fx < nf; fx++) { g.save(); g.beginPath(); g.rect(fx * 64, oy + ry * 64, 64, 64); g.clip();
          g.drawImage(src, fx * 64, ry * 64, 64, 64, fx * 64 - (LPC_HEAD - 1) * 32, oy + ry * 64 - (LPC_HEAD - 1) * 33, 64 * LPC_HEAD, 64 * LPC_HEAD); g.restore(); }
      } else g.drawImage(src, 0, 0, w, h, 0, oy, w, h);
    }
    oy += h;
  }
  { // 굵은 윤곽선: 실루엣을 사방으로 1픽셀씩 밀어 밑에 깐다
    const sil = document.createElement('canvas'); sil.width = cvs.width; sil.height = cvs.height; const sg = sil.getContext('2d'); sg.drawImage(cvs, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = '#1c100a'; sg.fillRect(0, 0, sil.width, sil.height);
    const cp = document.createElement('canvas'); cp.width = cvs.width; cp.height = cvs.height; cp.getContext('2d').drawImage(cvs, 0, 0);
    g.clearRect(0, 0, cvs.width, cvs.height); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => g.drawImage(sil, dx, dy)); g.drawImage(cp, 0, 0);
  }
  const tex = s.textures.addCanvas('lpc_' + id, cvs); tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
  for (const an in LPC_ANIMS) { const [nf, rows] = LPC_ANIMS[an]; for (let row = 0; row < rows; row++) for (let i = 0; i < nf; i++) tex.add(an + '_' + row + '_' + i, 0, i * 64, offs[an] + row * 64, 64, 64); }
  for (let d = 0; d < 4; d++) {
    s.anims.create({ key: id + '_walk_' + d, frames: [1, 2, 3, 4, 5, 6, 7, 8].map(i => ({ key: 'lpc_' + id, frame: 'walk_' + d + '_' + i })), frameRate: 11, repeat: -1 });
    s.anims.create({ key: id + '_slash_' + d, frames: [0, 1, 2, 3, 4, 5, 5, 0].map(i => ({ key: 'lpc_' + id, frame: 'slash_' + d + '_' + i })), frameRate: 16, repeat: 0 });
    s.anims.create({ key: id + '_thrust_' + d, frames: [0, 1, 2, 3, 4, 5, 6, 7, 4, 0].map(i => ({ key: 'lpc_' + id, frame: 'thrust_' + d + '_' + i })), frameRate: 18, repeat: 0 });
  }
  LPCS[id] = r; return id;
}
function lpcId(key, battle) { const id = key + (battle ? '_b' : ''); if (!LPCS[id]) buildLpc(id, recipeFor(key, battle)); return id; }
/* 코드로 그린 도트(상자·가축 등)와 짐승 그림을 Phaser 텍스처로 */
function objTexture(key) {
  const k = 'obj_' + key, s = STG.scene; if (s.textures.exists(k)) return k;
  const t = s.textures.addCanvas(k, spriteImg(key, 'down', 0)); t.setFilter(Phaser.Textures.FilterMode.NEAREST); return k;
}
function beastTexture(e) {
  const k = 'beast_' + e.id, s = STG.scene; if (s.textures.exists(k)) return k;
  const c = document.createElement('canvas'), a = e.art; c.width = a.k === 'scylla' ? 560 : 260; c.height = a.k === 'scylla' ? 320 : 200; const g = c.getContext('2d');
  if (a.k === 'scylla') scyllaArt(g, 280, 300, 1, a, 600); else { g.translate(130, 180); g.scale(-1, 1); beast(g, 0, 0, (a.s || 1) * 1.1, a, 0); }
  s.textures.addCanvas(k, c); return k;
}
