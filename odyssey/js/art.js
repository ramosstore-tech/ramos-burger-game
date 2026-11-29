'use strict';
/* ===== art: 타일 · 인물 도트 · 전투 그림 · 시네마틱 배경 (모두 코드로 그림) ===== */

/* ---------- 타일 ---------- */
const PAL = { grass: ['#7f9a4c', '#6e8a40', '#90a95a', '#a4b566'], sand: ['#dcc48a', '#cfb578', '#e8d4a0'], sea: ['#1f4f86', '#1a4274', '#2a62a0'],
  dirt: ['#b08a58', '#a07a4a', '#c09a68'], floor: ['#d9cdb4', '#cfc2a6', '#e3d8c0'], cave: ['#4a3c33', '#40332b', '#57483d'],
  ash: ['#4b4656', '#413c4c', '#5a5466'], plank: ['#8a6238', '#7a5530', '#9a7044'], river: ['#1b1838', '#231f48', '#141228'] };
const BASEPAL = { '.': 'grass', ',': 'sand', '~': 'sea', '_': 'dirt', '=': 'floor', 'o': 'cave', 'g': 'ash', 'p': 'plank', 'r': 'river' };
const UNDER = { T: '.', Y: '.', b: '.', f: '.', v: '.', c: '=', t: '=', B: '=', L: '=', H: 'u', x: 'g', h: '*', j: '*', a: '*', R: '*', F: '*', k: '*', '^': '*' };
const BLOCK = '~^TY#chjOFRbxtBaLmWrvHk';
const ANIM = '~rhF';
const TC = {};
function tileImg(ch, v, f) {
  const k = ch + v + (ANIM.indexOf(ch) >= 0 ? f : 0); if (TC[k]) return TC[k];
  const c = document.createElement('canvas'); c.width = c.height = 16; paintTile(c.getContext('2d'), ch, v, f); return TC[k] = c;
}
function paintTile(g, ch, v, f) {
  const r = srand(ch.charCodeAt(0) * 131 + v * 977 + 7);
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const base = n => { const p = PAL[n]; R(0, 0, 16, 16, p[0]); for (let i = 0; i < 46; i++) R((r() * 16) | 0, (r() * 16) | 0, 1, 1, p[1 + ((r() * (p.length - 1)) | 0)]); };
  if (BASEPAL[ch]) base(BASEPAL[ch]);
  switch (ch) {
    case '.': if (v === 1) { R(4, 9, 1, 3, '#5d7a34'); R(6, 8, 1, 4, '#5d7a34'); } if (v === 3) { R(11, 4, 1, 1, '#f0e8a0'); } break;
    case ',': if (v === 2) R(10, 5, 2, 1, '#b9a06a'); break;
    case '~': for (let i = 0; i < 3; i++) { const y = 2 + i * 5 + ((v + i) % 3), x = (i * 5 + v * 3 + f * 3) % 12; R(x, y, 4, 1, '#6fa3d6'); R(x + 1, y + 1, 2, 1, '#3f78b6'); } break;
    case 'r': for (let i = 0; i < 2; i++) { const y = 3 + i * 7 + (v % 3), x = (i * 7 + v * 3 + f * 2) % 12; R(x, y, 4, 1, '#4a3f7a'); } break;
    case '=': R(0, 15, 16, 1, '#bfb294'); R(15, 0, 1, 16, '#bfb294'); break;
    case 'p': R(0, 5, 16, 1, '#5e4020'); R(0, 11, 16, 1, '#5e4020'); break;
    case 'u': R(0, 0, 16, 16, '#8e2b2b'); R(0, 0, 16, 1, '#e2c26a'); R(0, 15, 16, 1, '#e2c26a'); for (let i = 1; i < 16; i += 4) { R(i, 7, 2, 2, '#c9a14a'); } break;
    case 'd': R(0, 0, 16, 16, '#1a1410'); R(0, 0, 2, 16, '#8a6a40'); R(14, 0, 2, 16, '#8a6a40'); R(0, 0, 16, 2, '#8a6a40'); break;
    case 'O': R(0, 0, 16, 16, '#2a211c'); for (let i = 0; i < 6; i++) R((r() * 13) | 0, (r() * 13) | 0, 3, 2, '#3a2e27'); R(0, 14, 16, 2, '#1c1512'); break;
    case '#': R(0, 0, 16, 16, '#b7ab94'); R(0, 7, 16, 1, '#8d826c'); R(0, 15, 16, 1, '#8d826c'); R(7, 0, 1, 7, '#8d826c'); R(3, 8, 1, 7, '#8d826c'); R(12, 8, 1, 7, '#8d826c'); R(0, 0, 16, 1, '#cfc4ad'); R(0, 8, 16, 1, '#cfc4ad'); break;
    case 'm': R(0, 0, 16, 16, '#d8ccb0'); R(0, 3, 16, 1, '#a8322c'); R(0, 4, 16, 6, '#2f5f9a'); R(0, 10, 16, 1, '#a8322c'); R(0, 12, 16, 4, '#8d826c');
      for (let i = 1; i < 16; i += 5) { R(i, 6, 3, 1, '#e8dcc0'); R(i + 2, 7, 1, 2, '#e8dcc0'); R(i, 8, 2, 1, '#e8dcc0'); } break;
    case 'W': R(0, 0, 16, 16, '#b0783a'); R(0, 0, 16, 2, '#d9a35a'); R(0, 14, 16, 2, '#7a4f20'); R(3, 4, 1, 1, '#f0c880'); R(11, 4, 1, 1, '#f0c880'); R(7, 9, 1, 1, '#f0c880'); R(0, 7, 16, 1, '#8f5f2a'); break;
    case '^': R(2, 6, 12, 9, '#8b8172'); R(4, 3, 8, 3, '#9a907f'); R(4, 4, 4, 2, '#b3a995'); R(2, 13, 12, 2, '#655c50'); R(9, 8, 3, 2, '#a59b88'); break;
    case 'T': R(7, 10, 2, 5, '#6b4a2a'); R(3, 3, 10, 7, '#7d9163'); R(2, 5, 12, 4, '#7d9163'); for (let i = 0; i < 9; i++) R(3 + ((r() * 10) | 0), 3 + ((r() * 6) | 0), 1, 1, r() < .5 ? '#a9ba90' : '#5d7048'); break;
    case 'Y': R(7, 13, 2, 2, '#5a3a1c'); R(6, 1, 4, 12, '#2f5a3a'); R(5, 4, 6, 8, '#2f5a3a'); R(7, 2, 1, 9, '#3f7550'); break;
    case 'b': R(3, 8, 10, 6, '#5d7a34'); R(5, 6, 6, 2, '#5d7a34'); R(5, 9, 1, 1, '#a8322c'); R(9, 11, 1, 1, '#a8322c'); R(7, 8, 2, 1, '#7e9a4c'); break;
    case 'f': [[3, 4], [10, 7], [5, 11]].forEach(([x, y]) => { R(x, y, 3, 1, '#f0a8cc'); R(x + 1, y - 1, 1, 3, '#f0a8cc'); R(x + 1, y, 1, 1, '#fff2a0'); }); break;
    case 'v': R(2, 2, 1, 13, '#6b4a2a'); R(13, 2, 1, 13, '#6b4a2a'); R(1, 3, 14, 4, '#4f7a3a'); R(2, 8, 12, 3, '#4f7a3a'); R(4, 7, 2, 3, '#5a2a6a'); R(9, 10, 2, 3, '#5a2a6a'); break;
    case 'c': R(4, 1, 8, 2, '#1a1410'); R(5, 3, 6, 5, '#a8322c'); R(6, 8, 4, 5, '#a8322c'); R(6, 3, 1, 10, '#c9523c'); R(4, 13, 8, 2, '#d8ccb0'); break;
    case 'h': R(2, 7, 12, 7, '#8d826c'); R(4, 9, 8, 3, '#2a1a10'); R(6, 5 + f, 4, 6 - f, '#f08a2a'); R(7, 4 + f, 2, 4, '#ffd95a'); break;
    case 'j': R(5, 3, 6, 2, '#8a5a30'); R(4, 5, 8, 8, '#b0703a'); R(5, 13, 6, 2, '#8a5a30'); R(4, 8, 8, 1, '#5a3418'); R(5, 6, 1, 5, '#c98a50'); break;
    case 'F': R(3, 9, 10, 6, '#c8401a'); R(5, 5 - f, 6, 9, '#f08a2a'); R(7, 3 + f, 3, 7, '#ffd95a'); R(2 + f * 10, 4, 1, 1, '#ffb040'); break;
    case 'R': R(2, 9, 5, 4, '#8b8172'); R(8, 6, 6, 5, '#9a907f'); R(5, 12, 7, 3, '#756c5e'); R(9, 7, 2, 1, '#b3a995'); break;
    case 'x': R(7, 6, 2, 9, '#2a2430'); R(4, 3, 1, 5, '#2a2430'); R(5, 7, 2, 1, '#2a2430'); R(11, 2, 1, 6, '#2a2430'); R(9, 7, 2, 1, '#2a2430'); R(7, 2, 1, 4, '#2a2430'); break;
    case 't': R(1, 5, 14, 6, '#8a6238'); R(1, 5, 14, 1, '#a57a48'); R(2, 11, 2, 4, '#5e4020'); R(12, 11, 2, 4, '#5e4020'); R(4, 6, 2, 2, '#e2c26a'); R(9, 7, 3, 2, '#d8ccb0'); break;
    case 'B': R(1, 2, 14, 13, '#6b4a2a'); R(2, 5, 12, 9, '#7a2f5a'); R(3, 3, 10, 2, '#e8dcc0'); R(2, 12, 12, 1, '#e2c26a'); break;
    case 'a': R(3, 6, 10, 9, '#c9bfa8'); R(3, 3, 2, 3, '#c9bfa8'); R(11, 3, 2, 3, '#c9bfa8'); R(3, 9, 10, 1, '#a8322c'); R(3, 14, 10, 1, '#8d826c'); break;
    case 'L': R(2, 1, 1, 14, '#6b4a2a'); R(13, 1, 1, 14, '#6b4a2a'); R(2, 1, 12, 1, '#6b4a2a'); R(3, 2, 10, 7, '#b8a8d8'); R(3, 4, 10, 1, '#7a5aa8'); R(3, 7, 10, 1, '#7a5aa8'); for (let i = 4; i < 13; i += 2) { R(i, 9, 1, 4, '#d8ccb0'); R(i, 13, 1, 1, '#8d826c'); } break;
    case 'H': R(4, 1, 8, 13, '#d8ccb0'); R(5, 2, 6, 6, '#c9bfa8'); R(4, 9, 8, 3, '#a8322c'); R(3, 9, 1, 5, '#8d826c'); R(12, 9, 1, 5, '#8d826c'); R(6, 3, 4, 1, '#e2c26a'); break;
    case 'k': R(0, 6, 16, 8, '#8d826c'); R(0, 6, 16, 1, '#b3a995'); R(5, 7, 1, 7, '#655c50'); R(11, 7, 1, 7, '#655c50'); R(0, 10, 16, 1, '#655c50'); break;
  }
}

/* ---------- 인물 도트 (16x16) ---------- */
const SPR = {
  ody: { tunic: '#a8322c', hair: '#5a3418', beard: '#5a3418', helm: 'boar' },
  beggar: { tunic: '#6b6252', trim: '#4f483c', hair: '#9a948a', beard: '#9a948a', cloak: '#57503f' },
  eur: { tunic: '#2f5f9a', hair: '#1c1410', beard: '#1c1410', helm: 'crest' },
  pol: { tunic: '#4f8a4a', hair: '#8a5a28' },
  per: { tunic: '#c9963c', trim: '#7a2f2f', hair: '#2b1b12', spear: 1 },
  sailor: { tunic: '#b8a888', trim: '#7a6a4a', hair: '#3a2a1a' },
  trojan: { tunic: '#5a2a6a', hair: '#1c1410', helm: 'crest', spear: 1 },
  kikon: { tunic: '#3a6a5a', hair: '#8a3a1a', beard: '#8a3a1a', spear: 1 },
  maron: { tunic: '#f0ead8', trim: '#e2c26a', hair: '#d8d2c4', beard: '#d8d2c4', fem: 1 },
  lotus: { tunic: '#e8a8c8', trim: '#fff2a0', hair: '#2b1b12', skin: '#b8804f' },
  cyclops: { tunic: '#7a6a4a', trim: '#5a4a30', hair: '#3a2a1a', beard: '#3a2a1a', oneEye: 1, skin: '#b8906a' },
  cyclopsZ: { tunic: '#7a6a4a', trim: '#5a4a30', hair: '#3a2a1a', beard: '#3a2a1a', oneEye: 1, skin: '#b8906a', sleep: 1 },
  aiolos: { tunic: '#6a3a8a', trim: '#e2c26a', hair: '#e8e2d4', beard: '#e8e2d4', fem: 1, crown: 1 },
  prince: { tunic: '#3a7a9a', trim: '#e2c26a', hair: '#8a5a28' },
  girl: { tunic: '#f0ead8', trim: '#3a7a9a', hair: '#2b1b12', fem: 1, long: 1 },
  giant: { tunic: '#5a4a3a', trim: '#3a2a1a', hair: '#1c1410', beard: '#1c1410', skin: '#a87a54' },
  circe: { tunic: '#7a2f8a', trim: '#e2c26a', hair: '#c9762a', fem: 1, long: 1 },
  nymph: { tunic: '#9ad0c0', trim: '#ffffff', hair: '#5a3418', fem: 1, long: 1 },
  hermes: { tunic: '#f0ead8', trim: '#e2c26a', hair: '#e2c26a', helm: 'wing' },
  shade: { tunic: '#8a8aa8', trim: '#6a6a8a', hair: '#55556a', skin: '#b8b8cc', ghost: 1 },
  elpenor: { tunic: '#b8a888', trim: '#7a6a4a', hair: '#55556a', skin: '#b8b8cc', ghost: 1 },
  teiresias: { tunic: '#c8c8dd', trim: '#e2c26a', hair: '#e8e8f4', beard: '#e8e8f4', skin: '#b8b8cc', ghost: 1, fem: 1, spear: 1 },
  mother: { tunic: '#9a9ab8', trim: '#c8c8dd', hair: '#d8d8e8', skin: '#b8b8cc', ghost: 1, fem: 1, long: 1 },
  achilles: { tunic: '#b8a050', trim: '#e2c26a', hair: '#d8c070', skin: '#b8b8cc', ghost: 1, helm: 'crest' },
  agamemnon: { tunic: '#7a4a8a', trim: '#e2c26a', hair: '#55556a', beard: '#55556a', skin: '#b8b8cc', ghost: 1, crown: 1 },
  aias: { tunic: '#6a7a9a', trim: '#8a8aa8', hair: '#44445a', beard: '#44445a', skin: '#b8b8cc', ghost: 1, helm: 'boar' },
  calypso: { tunic: '#2f7a9a', trim: '#e2c26a', hair: '#1c1410', fem: 1, long: 1 },
  nausicaa: { tunic: '#f4f0e4', trim: '#c9523c', hair: '#8a5a28', fem: 1, long: 1 },
  alkinoos: { tunic: '#9a2f2f', trim: '#e2c26a', hair: '#8a8a8a', beard: '#8a8a8a', fem: 1, crown: 1 },
  arete: { tunic: '#3a5a9a', trim: '#e2c26a', hair: '#5a3418', fem: 1, long: 1, crown: 1 },
  bard: { tunic: '#e8dcc0', trim: '#7a5aa8', hair: '#d8d2c4', beard: '#d8d2c4', fem: 1, blind: 1 },
  youth: { tunic: '#c9523c', trim: '#f0ead8', hair: '#2b1b12' },
  athena: { tunic: '#f0ead8', trim: '#3a5a9a', hair: '#8a6a28', fem: 1, helm: 'crest', spear: 1 },
  boy: { tunic: '#8a7a5a', trim: '#5a4a30', hair: '#3a2a1a' },
  eum: { tunic: '#7a5a3a', trim: '#4f3a20', hair: '#8a8a8a', beard: '#8a8a8a' },
  tel: { tunic: '#c9523c', trim: '#e2c26a', hair: '#5a3418', spear: 1 },
  phi: { tunic: '#5a6a3a', trim: '#3a4a20', hair: '#2b1b12', beard: '#2b1b12' },
  suitor: { tunic: '#b87a2a', trim: '#f0ead8', hair: '#2b1b12', beard: '#2b1b12' },
  suitor2: { tunic: '#4a8a8a', trim: '#f0ead8', hair: '#8a5a28' },
  antinoos: { tunic: '#8a2f6a', trim: '#e2c26a', hair: '#1c1410', beard: '#1c1410' },
  eurymachos: { tunic: '#2f6a4a', trim: '#e2c26a', hair: '#5a3418' },
  melanthios: { tunic: '#4a4a3a', trim: '#2a2a20', hair: '#1c1410', beard: '#1c1410' },
  iros: { tunic: '#7a7262', trim: '#4f483c', hair: '#3a2a1a', beard: '#3a2a1a' },
  penelope: { tunic: '#4a3a8a', trim: '#e2c26a', hair: '#3a2418', fem: 1, long: 1, crown: 1 },
  eurykleia: { tunic: '#7a6a6a', trim: '#4f4444', hair: '#e8e2d4', fem: 1 },
  chest: { obj: 'chest' }, chestOpen: { obj: 'chestOpen' }, sheep: { obj: 'sheep' }, cow: { obj: 'cow' }, pig: { obj: 'pig' }, dog: { obj: 'dog' },
  poplar: { obj: 'poplar' }, boulder: { obj: 'boulder' }, log: { obj: 'log' }, pit: { obj: 'pit' }, stag: { obj: 'stag' }, raft: { obj: 'raft' }
};
const SC = {};
function spriteImg(key, dir, f) {
  const k = key + dir + f; if (SC[k]) return SC[k];
  const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d'), o = SPR[key] || SPR.sailor;
  if (o.obj) paintObj(g, o.obj, f); else paintChar(g, o, dir, f);
  return SC[k] = c;
}
function drawSprite(key, dir, f, x, y, size) {
  const o = SPR[key] || {}; ctx.imageSmoothingEnabled = false;
  if (o.ghost) ctx.globalAlpha = 0.6;
  ctx.drawImage(spriteImg(key, o.obj ? 'down' : dir, f), x, y, size, size);
  ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = true;
}
function paintChar(g, o, dir, f) {
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const skin = o.skin || '#dba878', hair = o.hair || '#2b1b12', tu = o.tunic || '#a33', trim = o.trim || '#e2c26a';
  R(4, 15, 8, 1, 'rgba(0,0,0,.28)');
  if (o.sleep) { R(2, 9, 12, 5, tu); R(11, 8, 4, 5, skin); R(13, 7, 2, 2, hair); R(12, 10, 2, 1, '#111'); R(2, 13, 12, 1, trim); return; }
  if (o.fem) { R(4, 11, 8, 4, tu); R(4, 14, 8, 1, trim); R(5 + f, 15, 2, 1, '#5a3a1c'); R(9 - f, 15, 2, 1, '#5a3a1c'); }
  else { const a = f ? 5 : 6, b = f ? 9 : 8; R(a, 12, 2, 3, skin); R(b, 12, 2, 3, skin); R(a, 14, 2, 1, '#5a3a1c'); R(b, 14, 2, 1, '#5a3a1c'); }
  R(4, 7, 8, 5, tu); R(4, 11, 8, 1, trim);
  if (o.cloak) { R(3, 7, 2, 6, o.cloak); R(11, 7, 2, 6, o.cloak); if (dir === 'up') R(4, 7, 8, 6, o.cloak); }
  if (dir !== 'up') { R(3, 8, 1, 3, skin); R(12, 8, 1, 3, skin); R(7, 7, 2, 1, skin); }
  R(5, 2, 6, 5, skin);
  if (dir === 'up') R(5, 1, 6, 5, hair);
  else if (dir === 'down') { R(5, 1, 6, 2, hair); R(4, 2, 1, 3, hair); R(11, 2, 1, 3, hair); }
  else if (dir === 'left') { R(5, 1, 6, 2, hair); R(9, 2, 2, 4, hair); }
  else { R(5, 1, 6, 2, hair); R(5, 2, 2, 4, hair); }
  if (o.long) { if (dir === 'up') R(4, 2, 8, 8, hair); else { R(4, 2, 1, 7, hair); R(11, 2, 1, 7, hair); } }
  if (dir === 'down') { if (o.oneEye) { R(7, 3, 2, 2, '#fff'); R(7, 4, 2, 1, '#111'); } else if (o.blind) { R(6, 4, 1, 1, '#aaa'); R(9, 4, 1, 1, '#aaa'); } else { R(6, 4, 1, 1, '#111'); R(9, 4, 1, 1, '#111'); } }
  else if (dir === 'left') R(5, 4, 1, 1, '#111'); else if (dir === 'right') R(10, 4, 1, 1, '#111');
  if (o.beard && dir !== 'up') { if (dir === 'down') { R(5, 5, 6, 2, o.beard); R(7, 5, 2, 1, skin); } else if (dir === 'left') R(5, 5, 3, 2, o.beard); else R(8, 5, 3, 2, o.beard); }
  if (o.helm === 'boar') { R(5, 0, 6, 3, '#ece4c8'); R(5, 1, 6, 1, '#b8ae8e'); R(7, 0, 2, 1, '#8a6a40'); }
  if (o.helm === 'crest') { R(5, 1, 6, 2, '#c9963c'); R(7, 0, 2, 1, '#c9963c'); R(6, 0, 4, 1, '#c8301a'); if (dir === 'left' || dir === 'right') R(dir === 'left' ? 9 : 4, 0, 3, 1, '#c8301a'); }
  if (o.helm === 'wing') { R(5, 1, 6, 1, '#e2c26a'); R(3, 0, 2, 2, '#fff'); R(11, 0, 2, 2, '#fff'); }
  if (o.crown) { R(5, 1, 6, 1, '#e2c26a'); R(5, 0, 1, 1, '#e2c26a'); R(7, 0, 2, 1, '#e2c26a'); R(10, 0, 1, 1, '#e2c26a'); }
  if (o.spear) { R(13, 2, 1, 13, '#6b4a2a'); R(13, 1, 1, 2, '#d9b25a'); }
}
function paintObj(g, k, f) {
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  switch (k) {
    case 'chest': R(3, 7, 10, 7, '#8a5a30'); R(3, 5, 10, 3, '#a06a3a'); R(7, 5, 2, 9, '#e2c26a'); R(3, 8, 10, 1, '#5a3418'); break;
    case 'chestOpen': R(3, 2, 10, 3, '#a06a3a'); R(3, 5, 10, 3, '#1a1410'); R(3, 8, 10, 6, '#8a5a30'); R(7, 8, 2, 6, '#e2c26a'); break;
    case 'sheep': R(3, 7, 10, 6, '#eee6d4'); R(4, 6, 8, 1, '#eee6d4'); R(11, 6 + f, 3, 4, '#3a2a20'); R(4, 13, 1, 2, '#3a2a20'); R(10, 13, 1, 2, '#3a2a20'); R(12, 5 + f, 2, 1, '#c9bfa8'); break;
    case 'cow': R(2, 6, 11, 6, '#f6f1e6'); R(11, 4 + f, 4, 5, '#f6f1e6'); R(11, 3 + f, 1, 1, '#e2c26a'); R(14, 3 + f, 1, 1, '#e2c26a'); R(13, 6 + f, 1, 1, '#111'); R(3, 12, 2, 3, '#d8cfb8'); R(10, 12, 2, 3, '#d8cfb8'); R(5, 7, 3, 2, '#e2c26a'); break;
    case 'pig': R(3, 8, 10, 5, '#e8a8a0'); R(11, 7 + f, 3, 4, '#e8a8a0'); R(14, 9 + f, 1, 1, '#c87a70'); R(12, 8 + f, 1, 1, '#111'); R(4, 13, 1, 2, '#c87a70'); R(10, 13, 1, 2, '#c87a70'); R(2, 8, 1, 1, '#c87a70'); break;
    case 'dog': R(3, 9, 9, 4, '#9a7a5a'); R(10, 6, 4, 4, '#9a7a5a'); R(10, 5, 1, 2, '#6a4a2a'); R(13, 7, 1, 1, '#111'); R(4, 13, 1, 2, '#6a4a2a'); R(10, 13, 1, 2, '#6a4a2a'); R(2, 8 - f, 1, 2, '#9a7a5a'); break;
    case 'stag': R(3, 8, 9, 4, '#a8703a'); R(11, 5, 3, 4, '#a8703a'); R(11, 1, 1, 4, '#e8dcc0'); R(13, 1, 1, 4, '#e8dcc0'); R(10, 2, 1, 1, '#e8dcc0'); R(14, 2, 1, 1, '#e8dcc0'); R(4, 12, 1, 3, '#7a4a20'); R(10, 12, 1, 3, '#7a4a20'); R(13, 6, 1, 1, '#111'); break;
    case 'poplar': R(7, 11, 2, 4, '#6b4a2a'); R(5, 1, 6, 11, '#5a8a4a'); R(6, 0, 4, 2, '#5a8a4a'); R(7, 2, 1, 8, '#7aaa60'); break;
    case 'boulder': R(1, 3, 14, 12, '#8b8172'); R(3, 1, 10, 3, '#9a907f'); R(4, 3, 5, 3, '#b3a995'); R(1, 13, 14, 2, '#655c50'); break;
    case 'log': R(1, 9, 14, 4, '#7a5a34'); R(1, 9, 2, 4, '#c9a878'); R(4, 9, 10, 1, '#94703f'); break;
    case 'pit': R(3, 8, 10, 6, '#0a0608'); R(4, 9, 8, 4, '#5a0a10'); R(2, 7, 12, 1, '#2a2430'); break;
    case 'raft': R(1, 9, 14, 5, '#8a6238'); R(1, 10, 14, 1, '#5e4020'); R(1, 12, 14, 1, '#5e4020'); R(7, 1, 1, 8, '#6b4a2a'); R(8, 2, 5, 5, '#e8dcc0'); break;
  }
}

/* ---------- 전투용 그림 ---------- */
function beast(c, x, y, s, o, t) {
  c.save(); c.translate(x, y + Math.sin(t / 500 + x) * 2); c.scale(s, s);
  const col = o.col || '#6a6a6a', dk = o.dark || '#3a3a3a', k = o.kind;
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(0, 2, 70, 10, 0, 0, 7); c.fill();
  if (k === 'snake') {
    c.fillStyle = col; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(0, -10 - i * 16, 50 - i * 12, 12, 0, 0, 7); c.fill(); }
    c.strokeStyle = col; c.lineWidth = 16; c.lineCap = 'round'; const sw = Math.sin(t / 400) * 10; c.beginPath(); c.moveTo(0, -46); c.quadraticCurveTo(30 + sw, -80, 6 + sw, -116); c.stroke();
    c.fillStyle = col; c.beginPath(); c.ellipse(sw, -122, 18, 12, 0, 0, 7); c.fill(); c.fillStyle = '#fd0'; c.fillRect(sw - 10, -128, 5, 4); c.fillRect(sw + 4, -128, 5, 4);
    c.strokeStyle = '#c8301a'; c.lineWidth = 2; c.beginPath(); c.moveTo(sw - 2, -112); c.lineTo(sw - 8, -98); c.moveTo(sw, -112); c.lineTo(sw + 6, -98); c.stroke(); c.restore(); return;
  }
  if (k === 'bat') {
    const fl = Math.sin(t / 120) * 18; c.translate(0, -110 + Math.sin(t / 300) * 10); c.fillStyle = col;
    [-1, 1].forEach(d => { c.beginPath(); c.moveTo(0, 0); c.lineTo(d * 60, -20 - fl); c.lineTo(d * 48, 6); c.lineTo(d * 34, -4); c.lineTo(d * 20, 12); c.fill(); });
    c.beginPath(); c.ellipse(0, 0, 14, 18, 0, 0, 7); c.fill(); c.fillStyle = '#f33'; c.fillRect(-7, -6, 4, 4); c.fillRect(3, -6, 4, 4); c.restore(); return;
  }
  c.fillStyle = dk; [[-40, 0], [-22, 0], [26, 0], [44, 0]].forEach(p => c.fillRect(p[0] - 6, -34, 12, 34));
  c.fillStyle = col; c.beginPath(); c.ellipse(4, -52, 62, 30, 0, 0, 7); c.fill();
  c.strokeStyle = col; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(62, -58); c.quadraticCurveTo(88, -70 + Math.sin(t / 300) * 8, 84, -40); c.stroke();
  if (k === 'lion') { c.fillStyle = o.mane || '#8a5a20'; c.beginPath(); c.arc(-52, -72, 36, 0, 7); c.fill(); }
  c.fillStyle = col; c.beginPath(); c.ellipse(-62, -70, 24, 22, 0, 0, 7); c.fill();
  c.beginPath(); c.ellipse(-82, -62, 14, 10, 0, 0, 7); c.fill();
  if (k !== 'goat' && k !== 'boar') { c.beginPath(); c.moveTo(-74, -88); c.lineTo(-70, -108); c.lineTo(-60, -90); c.fill(); c.beginPath(); c.moveTo(-56, -90); c.lineTo(-48, -108); c.lineTo(-44, -86); c.fill(); }
  if (k === 'goat') { c.strokeStyle = '#e8dcc0'; c.lineWidth = 6; c.beginPath(); c.moveTo(-64, -90); c.quadraticCurveTo(-56, -124, -34, -116); c.stroke(); c.beginPath(); c.moveTo(-72, -90); c.quadraticCurveTo(-70, -122, -50, -124); c.stroke(); c.fillStyle = col; c.beginPath(); c.moveTo(-84, -54); c.lineTo(-80, -36); c.lineTo(-74, -54); c.fill(); }
  if (k === 'boar') { c.fillStyle = dk; c.beginPath(); c.moveTo(-50, -84); for (let i = 0; i < 8; i++) { c.lineTo(-44 + i * 14, -96 - (i % 2) * 8); } c.lineTo(60, -76); c.fill(); c.fillStyle = '#f4ecd8'; c.beginPath(); c.moveTo(-88, -58); c.lineTo(-96, -78); c.lineTo(-82, -62); c.fill(); }
  c.fillStyle = o.eye || '#fd0'; c.fillRect(-72, -76, 6, 5); c.fillStyle = '#111'; c.fillRect(-94, -64, 5, 4);
  if (k === 'wolf' || k === 'lion') { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-90, -56); c.lineTo(-86, -46); c.lineTo(-82, -56); c.fill(); }
  c.restore();
}
function scyllaArt(c, x, y, s, o, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#1a1a26'; c.beginPath(); c.moveTo(-260, 20); c.lineTo(-240, -200); c.lineTo(-120, -260); c.lineTo(60, -240); c.lineTo(200, -180); c.lineTo(260, 20); c.fill();
  c.fillStyle = '#05050a'; c.beginPath(); c.ellipse(0, -60, 110, 70, 0, 0, 7); c.fill();
  for (let i = 0; i < 6; i++) {
    const bx = -75 + i * 30, sw = Math.sin(t / 500 + i * 1.3) * 26, hx = -200 + i * 80 + sw, hy = -150 - (i % 2) * 70 + Math.cos(t / 420 + i) * 14;
    c.strokeStyle = '#4a6a5a'; c.lineWidth = 20; c.lineCap = 'round'; c.beginPath(); c.moveTo(bx, -50); c.bezierCurveTo(bx, -140, hx + 40, hy + 80, hx, hy); c.stroke();
    c.strokeStyle = '#6a8a7a'; c.lineWidth = 6; c.beginPath(); c.moveTo(bx - 4, -50); c.bezierCurveTo(bx - 4, -140, hx + 36, hy + 80, hx - 4, hy); c.stroke();
    c.fillStyle = '#4a6a5a'; c.beginPath(); c.ellipse(hx, hy, 30, 20, 0, 0, 7); c.fill();
    c.fillStyle = '#7a0a0a'; c.beginPath(); c.moveTo(hx - 26, hy + 4); c.lineTo(hx + 26, hy + 4); c.lineTo(hx, hy + 22 + Math.sin(t / 200 + i) * 6); c.fill();
    c.fillStyle = '#fff'; for (let j = -3; j <= 3; j++) { c.beginPath(); c.moveTo(hx + j * 7 - 3, hy + 4); c.lineTo(hx + j * 7, hy + 12); c.lineTo(hx + j * 7 + 3, hy + 4); c.fill(); }
    c.fillStyle = '#fd0'; c.fillRect(hx - 16, hy - 10, 7, 6); c.fillRect(hx + 9, hy - 10, 7, 6);
  }
  c.restore();
}
function battleBg(c, k, t) {
  const g = c.createLinearGradient(0, 0, 0, H);
  const set = { beach: ['#3f7fc4', '#bfe0f0', '#dcc48a', '#b89a60'], town: ['#c96a3a', '#f0c080', '#b08a58', '#806038'], field: ['#4f8fd0', '#cfe6f4', '#7f9a4c', '#55702c'],
    forest: ['#16321e', '#3a6a3a', '#4f7a3a', '#243a1c'], cave: ['#0a0706', '#2a1c14', '#4a3c33', '#1c1410'], hall: ['#3a1c1c', '#8a4a3a', '#d9cdb4', '#8a7c64'],
    under: ['#05040c', '#1c1838', '#4b4656', '#1c1a26'], sea: ['#0b0d14', '#2a3040', '#1a3050', '#0a1420'], fire: ['#1a0808', '#a8381a', '#7a6a5a', '#3a2a22'] }[k] || ['#4f8fd0', '#cfe6f4', '#7f9a4c', '#55702c'];
  g.addColorStop(0, set[0]); g.addColorStop(0.55, set[1]); g.addColorStop(0.56, set[2]); g.addColorStop(1, set[3]); c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (k === 'beach' || k === 'sea') { c.fillStyle = k === 'sea' ? '#1a3050' : '#2a62a0'; c.fillRect(0, 250, W, 84); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; for (let i = 0; i < 5; i++) { c.beginPath(); for (let x = 0; x <= W; x += 24) c.lineTo(x, 262 + i * 15 + Math.sin(x / 50 + t / 600 + i) * 3); c.stroke(); } }
  if (k === 'hall') { for (let i = 0; i < 4; i++) megaronCol(c, 120 + i * 240, 60, 270); c.fillStyle = '#2f5f9a'; c.fillRect(0, 40, W, 22); c.fillStyle = '#a8322c'; c.fillRect(0, 34, W, 6); c.fillRect(0, 62, W, 6); }
  if (k === 'forest') { for (let i = 0; i < 9; i++) { c.fillStyle = '#1c2a18'; c.fillRect(40 + i * 110, 60, 22, 280); c.fillStyle = '#244a2a'; c.beginPath(); c.arc(51 + i * 110, 90, 70, 0, 7); c.fill(); } }
  if (k === 'cave') { c.fillStyle = '#060404'; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(i * 90 - 20, 0); c.lineTo(i * 90 + 30, 70 + (i % 3) * 40); c.lineTo(i * 90 + 80, 0); c.fill(); } const fg = c.createRadialGradient(W / 2, 420, 20, W / 2, 420, 500); fg.addColorStop(0, 'rgba(240,138,42,.25)'); fg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = fg; c.fillRect(0, 0, W, H); }
  if (k === 'under') { for (let i = 0; i < 7; i++) { c.fillStyle = 'rgba(160,150,220,' + (0.05 + 0.03 * Math.sin(t / 900 + i)) + ')'; c.beginPath(); c.ellipse((i * 170 + t / 40) % (W + 300) - 150, 250 + i * 14, 180, 26, 0, 0, 7); c.fill(); } }
  if (k === 'fire' || k === 'town') { for (let i = 0; i < 6; i++) flame(c, 80 + i * 170, 330, 60, 120 + (i % 3) * 40, t, i); }
}
function megaronCol(c, x, y, h) { // 아래로 갈수록 가늘어지는 미케네식 붉은 기둥
  c.fillStyle = '#1a1410'; c.fillRect(x - 34, y, 68, 14); c.fillStyle = '#e2c26a'; c.fillRect(x - 30, y + 14, 60, 6);
  c.fillStyle = '#a8322c'; c.beginPath(); c.moveTo(x - 26, y + 20); c.lineTo(x + 26, y + 20); c.lineTo(x + 18, y + h); c.lineTo(x - 18, y + h); c.fill();
  c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.moveTo(x - 20, y + 20); c.lineTo(x - 10, y + 20); c.lineTo(x - 8, y + h); c.lineTo(x - 14, y + h); c.fill();
  c.fillStyle = '#c9bfa8'; c.fillRect(x - 24, y + h, 48, 10);
}
function flame(c, x, y, w, h, t, seed) {
  const k = 1 + Math.sin(t / 130 + seed * 2.1) * 0.12, k2 = 1 + Math.sin(t / 90 + seed) * 0.15;
  const g = c.createLinearGradient(0, y - h, 0, y); g.addColorStop(0, 'rgba(255,220,90,.9)'); g.addColorStop(0.5, 'rgba(240,120,30,.9)'); g.addColorStop(1, 'rgba(160,30,10,.85)');
  c.fillStyle = g; c.beginPath(); c.moveTo(x - w / 2, y);
  c.quadraticCurveTo(x - w * 0.6, y - h * 0.5, x - w * 0.2, y - h * 0.7 * k); c.quadraticCurveTo(x - w * 0.15, y - h * 0.5, x, y - h * k2);
  c.quadraticCurveTo(x + w * 0.1, y - h * 0.55, x + w * 0.25, y - h * 0.75 * k); c.quadraticCurveTo(x + w * 0.6, y - h * 0.4, x + w / 2, y); c.fill();
}
function sil(c, x, y, h, o) { // 사람 실루엣 (발 위치 y)
  o = o || {}; c.save(); c.translate(x, y); const s = h / 100; c.scale(s * (o.flip ? -1 : 1), s); c.fillStyle = o.col || '#0b0810';
  if (o.sit) { c.beginPath(); c.arc(0, -52, 9, 0, 7); c.fill(); c.beginPath(); c.moveTo(-10, -44); c.lineTo(8, -44); c.lineTo(12, -14); c.lineTo(30, -12); c.lineTo(32, 0); c.lineTo(-12, 0); c.fill(); c.restore(); return; }
  c.beginPath(); c.arc(0, -90, 9, 0, 7); c.fill();
  c.beginPath(); c.moveTo(-11, -80); c.lineTo(11, -80); c.lineTo(9, -40); c.lineTo(11, 0); c.lineTo(4, 0); c.lineTo(0, -34); c.lineTo(-4, 0); c.lineTo(-11, 0); c.lineTo(-9, -40); c.fill();
  if (o.dress) { c.beginPath(); c.moveTo(-10, -70); c.lineTo(10, -70); c.lineTo(16, 0); c.lineTo(-16, 0); c.fill(); }
  if (o.crest) { c.beginPath(); c.moveTo(-4, -98); c.quadraticCurveTo(2, -116, 16, -100); c.quadraticCurveTo(4, -104, 2, -96); c.fill(); }
  if (o.spear) { c.fillRect(15, -124, 2.5, 124); c.beginPath(); c.moveTo(12, -124); c.lineTo(16, -138); c.lineTo(20, -124); c.fill(); }
  if (o.shield) { c.beginPath(); c.arc(-12, -58, 15, 0, 7); c.fill(); }
  if (o.bow) { c.strokeStyle = c.fillStyle; c.lineWidth = 2.5; c.beginPath(); c.arc(22, -62, 26, -1.2, 1.2); c.stroke(); c.beginPath(); c.moveTo(11, -72); c.lineTo(30, -66); c.stroke(); }
  if (o.arms) { c.strokeStyle = c.fillStyle; c.lineWidth = 5; c.beginPath(); c.moveTo(-9, -76); c.lineTo(-22, -104); c.moveTo(9, -76); c.lineTo(22, -104); c.stroke(); }
  c.restore();
}
function drawShip(c, x, y, s, t, o) {
  o = o || {}; c.save(); c.translate(x, y + Math.sin(t / 700 + x) * 3 * s); c.scale(s, s); c.rotate(Math.sin(t / 900 + x) * 0.02);
  if (o.oars !== false) { c.strokeStyle = '#8a6a40'; c.lineWidth = 2.5; const ph = Math.sin(t / 350) * 9; for (let i = 0; i < 10; i++) { const ox = -96 + i * 20; c.beginPath(); c.moveTo(ox, -8); c.lineTo(ox - 14 + ph, 24); c.stroke(); } }
  c.fillStyle = '#17131a'; c.beginPath(); c.moveTo(-142, -78); c.quadraticCurveTo(-158, -6, -100, 12); c.lineTo(100, 12); c.quadraticCurveTo(138, 6, 146, -52);
  c.lineTo(132, -50); c.quadraticCurveTo(122, -18, 96, -18); c.lineTo(-100, -18); c.quadraticCurveTo(-124, -22, -130, -78); c.fill();
  c.fillStyle = '#a8322c'; c.beginPath(); c.moveTo(96, -18); c.quadraticCurveTo(122, -18, 132, -50); c.lineTo(146, -52); c.quadraticCurveTo(140, -2, 104, 8); c.lineTo(84, 8); c.fill();
  c.fillStyle = '#f4ecd8'; c.beginPath(); c.ellipse(114, -12, 8, 5, 0, 0, 7); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(115, -12, 3, 0, 7); c.fill();
  c.fillStyle = '#17131a'; c.beginPath(); c.arc(-136, -82, 8, 0, 7); c.fill();
  c.strokeStyle = '#5a3a1c'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -18); c.lineTo(0, -156); c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(-64, -146); c.lineTo(64, -146); c.stroke();
  if (o.sail) { const b = 10 + Math.sin(t / 800) * 4; c.fillStyle = '#e8dcc0'; c.beginPath(); c.moveTo(-60, -144); c.lineTo(60, -144); c.quadraticCurveTo(60 + b, -96, 56, -50); c.lineTo(-56, -50); c.quadraticCurveTo(-60 + b, -96, -60, -144); c.fill();
    c.fillStyle = '#a8523c'; c.fillRect(-58, -120, 118, 6); c.fillRect(-56, -80, 116, 6); c.strokeStyle = 'rgba(60,40,20,.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-56, -50); c.lineTo(-120, -20); c.moveTo(56, -50); c.lineTo(110, -20); c.stroke(); }
  else { c.fillStyle = '#d8ccb0'; c.fillRect(-60, -144, 120, 8); }
  if (o.crew !== false) { c.fillStyle = '#c98f62'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-88 + i * 20, -24, 5, 0, 7); c.fill(); } }
  c.restore();
}

/* ---------- 시네마틱 배경 ---------- */
const SKY = { dawn: ['#2b2a55', '#c96a5a', '#f2c27a', '#3a3f78'], day: ['#3f7fc4', '#8fc0e8', '#d8ecf4', '#1f5f9a'], dusk: ['#2a1f4a', '#a8483c', '#f0a050', '#4a2a5a'],
  night: ['#05060f', '#101a3a', '#24345c', '#0b1430'], storm: ['#0b0d14', '#262b36', '#454b55', '#1a2430'] };
function skyFill(c, k, hy) { const s = SKY[k] || SKY.day, g = c.createLinearGradient(0, 0, 0, hy); g.addColorStop(0, s[0]); g.addColorStop(0.65, s[1]); g.addColorStop(1, s[2]); c.fillStyle = g; c.fillRect(0, 0, W, hy + 2); }
function stars(c, n, seed) { const r = srand(seed || 5); c.fillStyle = '#fff'; for (let i = 0; i < n; i++) { c.globalAlpha = 0.3 + r() * 0.6; c.fillRect(r() * W, r() * 300, 2, 2); } c.globalAlpha = 1; }
function waves(c, y0, col, t, L) { c.fillStyle = col; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 16) c.lineTo(x, y0 + Math.sin(x / (60 + L * 14) + t / (900 - L * 90) + L * 2) * (4 + L * 2)); c.lineTo(W, H); c.fill(); }
function shade(hex, k) { const n = parseInt(hex.slice(1), 16); const f = v => clamp(Math.round(v * k), 0, 255); return 'rgb(' + f(n >> 16) + ',' + f((n >> 8) & 255) + ',' + f(n & 255) + ')'; }
const P = {
  dark(c, t, o) { c.fillStyle = '#050308'; c.fillRect(0, 0, W, H);
    if (o.slits) { for (let i = 0; i < 7; i++) { c.fillStyle = 'rgba(240,170,90,' + (0.10 + 0.05 * Math.sin(t / 700 + i)) + ')'; c.fillRect(140 + i * 110, 90, 5, 330); }
      for (let i = 0; i < 6; i++) sil(c, 180 + i * 120, 470, 150, { sit: 1, col: '#120c14', flip: i % 2 }); } },
  troy(c, t, o) {
    skyFill(c, o.fire ? 'dusk' : 'night', 420); if (!o.fire) stars(c, 80, 3);
    if (o.fire) { const g = c.createRadialGradient(W / 2, 380, 40, W / 2, 380, 620); g.addColorStop(0, 'rgba(255,150,40,.7)'); g.addColorStop(1, 'rgba(120,20,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 5; i++) { c.fillStyle = 'rgba(30,20,20,.35)'; c.beginPath(); c.ellipse(140 + i * 180 + Math.sin(t / 1500 + i) * 30, 110 - ((t / 40 + i * 60) % 120), 120, 60, 0, 0, 7); c.fill(); } }
    else { c.fillStyle = '#f4ecd8'; c.beginPath(); c.arc(780, 100, 34, 0, 7); c.fill(); }
    // 언덕과 경사 성벽
    c.fillStyle = o.fire ? '#2a1410' : '#141a2c'; c.beginPath(); c.moveTo(0, 440); c.quadraticCurveTo(480, 300, W, 440); c.lineTo(W, H); c.lineTo(0, H); c.fill();
    if (o.fire) for (let i = 0; i < 9; i++) flame(c, 150 + i * 85, 330 + (i % 2) * 10, 70, 150 + (i % 3) * 60, t, i);
    c.fillStyle = o.fire ? '#1c0c0a' : '#0c1020';
    c.beginPath(); c.moveTo(90, 440); c.lineTo(130, 310); c.lineTo(830, 310); c.lineTo(870, 440); c.fill();
    for (let i = 0; i < 5; i++) { const x = 150 + i * 165; c.fillRect(x, 250, 60, 70); for (let j = 0; j < 3; j++) c.fillRect(x - 4 + j * 26, 238, 16, 14); }
    c.fillRect(380, 180, 200, 140); c.beginPath(); c.moveTo(370, 180); c.lineTo(480, 140); c.lineTo(590, 180); c.fill();
    c.fillStyle = o.fire ? '#ffb040' : '#0c1020'; c.fillRect(455, 350, 50, 90);
    if (o.fire) for (let i = 0; i < 4; i++) flame(c, 410 + i * 50, 200, 50, 120, t, i + 20);
    c.fillStyle = o.fire ? '#140806' : '#080a14'; c.fillRect(0, 440, W, 160);
    if (o.horse) { const hx = o.fire ? 700 : 480, hy = 500; c.fillStyle = '#0a0608'; c.fillRect(hx - 70, hy - 130, 140, 60); c.fillRect(hx - 62, hy - 72, 14, 62); c.fillRect(hx + 48, hy - 72, 14, 62); c.fillRect(hx - 30, hy - 72, 12, 62); c.fillRect(hx + 20, hy - 72, 12, 62);
      c.beginPath(); c.moveTo(hx + 40, hy - 130); c.lineTo(hx + 78, hy - 206); c.lineTo(hx + 126, hy - 186); c.lineTo(hx + 120, hy - 164); c.lineTo(hx + 94, hy - 170); c.lineTo(hx + 70, hy - 110); c.fill();
      c.beginPath(); c.moveTo(hx + 76, hy - 204); c.lineTo(hx + 70, hy - 226); c.lineTo(hx + 90, hy - 204); c.fill();
      c.beginPath(); c.arc(hx - 55, hy - 4, 14, 0, 7); c.arc(hx + 55, hy - 4, 14, 0, 7); c.fill(); c.fillRect(hx - 84, hy - 12, 168, 6);
      c.beginPath(); c.moveTo(hx - 70, hy - 120); c.quadraticCurveTo(hx - 100, hy - 90, hx - 92, hy - 50); c.lineTo(hx - 84, hy - 60); c.quadraticCurveTo(hx - 86, hy - 96, hx - 66, hy - 110); c.fill(); }
    if (o.army) for (let i = 0; i < 12; i++) sil(c, 60 + i * 78 + (i % 2) * 14, 560 + (i % 3) * 12, 110 + (i % 3) * 14, { crest: i % 2, spear: 1, shield: i % 3 !== 0, flip: i > 6, col: '#070406' });
    if (o.fire) { const r = srand(9); for (let i = 0; i < 50; i++) { const x = r() * W, sp = 20 + r() * 40; c.fillStyle = 'rgba(255,' + (150 + (r() * 80 | 0)) + ',60,.8)'; c.fillRect(x + Math.sin(t / 500 + i) * 20, H - ((t / sp + r() * H) % H), 3, 3); } }
  },
  sea(c, t, o) {
    const k = o.sky || 'day', hy = 320; skyFill(c, k, hy);
    if (k === 'night') { stars(c, 110, 11); c.fillStyle = '#f4ecd8'; c.beginPath(); c.arc(760, 90, 28, 0, 7); c.fill(); }
    if (k === 'dawn' || k === 'dusk') { c.fillStyle = k === 'dawn' ? '#fff2c0' : '#ffb060'; c.beginPath(); c.arc(o.sunX || 660, hy - 6, 44, Math.PI, 0); c.fill(); }
    if (k === 'day') { c.fillStyle = '#fffbe0'; c.beginPath(); c.arc(760, 80, 32, 0, 7); c.fill(); }
    if (k === 'storm') { for (let i = 0; i < 7; i++) { c.fillStyle = 'rgba(20,22,30,.6)'; c.beginPath(); c.ellipse((i * 180 + t / 25) % (W + 300) - 150, 70 + (i % 3) * 50, 190, 54, 0, 0, 7); c.fill(); }
      if (o.bolt && (t % 3400) < 160) { c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(0, 0, W, H); c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.moveTo(500, 0); c.lineTo(460, 130); c.lineTo(510, 150); c.lineTo(470, 330); c.stroke(); } }
    const sea = SKY[k][3];
    if (o.island) { c.fillStyle = shade(sea, 0.5); c.beginPath(); c.moveTo(560, hy + 4); c.quadraticCurveTo(640, hy - 90, 720, hy - 60); c.quadraticCurveTo(790, hy - 120, 900, hy + 4); c.fill();
      if (o.fires) { for (let i = 0; i < 5; i++) { c.fillStyle = 'rgba(255,190,80,' + (0.6 + 0.4 * Math.sin(t / 200 + i)) + ')'; c.fillRect(640 + i * 44, hy - 30 - (i % 2) * 22, 4, 4); } } }
    if (o.cliff) { c.fillStyle = '#12121c'; c.beginPath(); c.moveTo(0, 0); c.lineTo(250, 0); c.lineTo(300, 120); c.lineTo(250, 260); c.lineTo(310, hy + 60); c.lineTo(0, hy + 60); c.fill(); c.fillStyle = '#05050a'; c.beginPath(); c.ellipse(210, 170, 60, 40, 0, 0, 7); c.fill();
      c.fillStyle = '#12121c'; c.beginPath(); c.moveTo(W, 120); c.lineTo(760, 200); c.lineTo(700, hy + 40); c.lineTo(W, hy + 40); c.fill(); }
    waves(c, hy, shade(sea, 0.8), t, 0); waves(c, hy + 36, sea, t, 1);
    if (o.whirl) { for (let i = 0; i < 7; i++) { c.strokeStyle = 'rgba(200,220,255,' + (0.5 - i * 0.05) + ')'; c.lineWidth = 4; c.beginPath(); c.ellipse(700, 450, 200 - i * 26, 70 - i * 9, 0, t / 300 + i, t / 300 + i + 4.4); c.stroke(); } c.fillStyle = '#02040a'; c.beginPath(); c.ellipse(700, 452, 34, 12, 0, 0, 7); c.fill(); }
    const n = o.ships == null ? 1 : o.ships;
    for (let i = 1; i < n; i++) drawShip(c, 80 + ((i * 197) % 800), hy + 30 + (i % 3) * 14, 0.34 + (i % 3) * 0.06, t + i * 400, { sail: o.sail, crew: false });
    waves(c, hy + 84, shade(sea, 1.15), t, 2);
    if (o.rocks) { c.fillStyle = '#1c1a22'; c.beginPath(); c.moveTo(560, 470); c.lineTo(610, 330); c.lineTo(690, 300); c.lineTo(780, 360); c.lineTo(860, 470); c.fill();
      c.fillStyle = '#e8e2d0'; for (let i = 0; i < 9; i++) c.fillRect(600 + i * 26, 440 + (i % 3) * 8, 14, 4);
      [[660, 304], [740, 344]].forEach((p, i) => { c.fillStyle = '#3a2a3a'; c.beginPath(); c.ellipse(p[0], p[1] - 22, 14, 20, 0, 0, 7); c.fill(); c.fillStyle = '#e8c8a8'; c.beginPath(); c.arc(p[0], p[1] - 50, 9, 0, 7); c.fill(); c.fillStyle = '#5a4a3a'; c.beginPath(); c.moveTo(p[0] + 10, p[1] - 30); c.quadraticCurveTo(p[0] + 44, p[1] - 60 + Math.sin(t / 300 + i) * 8, p[0] + 40, p[1] - 14); c.fill(); }); }
    if (n > 0 && !o.wreck && !o.raft) drawShip(c, o.shipX || 400, hy + 120, 1.15, t, { sail: o.sail });
    if (o.raft) { c.save(); c.translate(430, hy + 126 + Math.sin(t / 600) * 5); c.rotate(Math.sin(t / 800) * 0.05); c.fillStyle = '#7a5530'; c.fillRect(-70, -8, 140, 14); c.strokeStyle = '#4a3018'; c.lineWidth = 2; for (let i = -60; i < 70; i += 20) { c.beginPath(); c.moveTo(i, -8); c.lineTo(i, 6); c.stroke(); } c.strokeStyle = '#5a3a1c'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -8); c.lineTo(0, -110); c.stroke(); c.fillStyle = '#d8ccb0'; c.fillRect(2, -106, 54, 60); c.restore(); sil(c, 400, hy + 118 + Math.sin(t / 600) * 5, 70, { col: '#140e10' }); }
    if (o.wreck) { c.save(); c.translate(430, hy + 130 + Math.sin(t / 600) * 6); c.rotate(-0.12 + Math.sin(t / 700) * 0.05); c.fillStyle = '#4a3018'; c.fillRect(-90, -6, 180, 10); c.restore(); sil(c, 420, hy + 126 + Math.sin(t / 600) * 6, 54, { sit: 1, col: '#140e10' }); }
    if (o.boulders) for (let i = 0; i < 5; i++) { const ph = ((t / 9 + i * 173) % 620); c.fillStyle = '#6a6258'; c.beginPath(); c.arc(120 + i * 180, -40 + ph, 26, 0, 7); c.fill(); }
    waves(c, hy + 150, shade(sea, 0.7), t, 3); waves(c, hy + 220, shade(sea, 0.5), t, 4);
    if (k === 'storm') { c.strokeStyle = 'rgba(200,210,230,.35)'; c.lineWidth = 1.5; const r = srand(21); for (let i = 0; i < 90; i++) { const x = (r() * W + t / 2) % W, y = (r() * H + t * 0.9) % H; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 10, y + 26); c.stroke(); } }
  },
  cave(c, t, o) {
    c.fillStyle = '#0a0706'; c.fillRect(0, 0, W, H);
    const g = c.createRadialGradient(300, 460, 20, 300, 460, 560); g.addColorStop(0, 'rgba(240,140,50,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = '#1a120e'; c.beginPath(); c.moveTo(0, H); c.lineTo(0, 200); c.quadraticCurveTo(200, 60, 480, 80); c.quadraticCurveTo(780, 60, W, 220); c.lineTo(W, H); c.fill();
    c.fillStyle = '#2a1c14'; c.fillRect(0, 480, W, 120);
    if (o.rams) { c.fillStyle = '#f4d890'; c.beginPath(); c.moveTo(620, 480); c.lineTo(640, 220); c.quadraticCurveTo(760, 160, 860, 240); c.lineTo(880, 480); c.fill();
      for (let i = 0; i < 4; i++) { const x = 380 + i * 110 + ((t / 30) % 110); c.fillStyle = '#e8e0cc'; c.beginPath(); c.ellipse(x, 440, 44, 26, 0, 0, 7); c.fill(); c.fillStyle = '#2a2018'; c.beginPath(); c.arc(x + 44, 426, 13, 0, 7); c.fill(); c.fillRect(x - 28, 460, 7, 24); c.fillRect(x + 20, 460, 7, 24); c.fillStyle = '#140e10'; c.fillRect(x - 24, 458, 48, 10); } }
    else flame(c, 300, 490, 90, 130, t, 3);
    if (o.eye) { c.fillStyle = '#080506'; c.beginPath(); c.moveTo(560, 480); c.lineTo(580, 250); c.quadraticCurveTo(700, 110, 820, 250); c.lineTo(850, 480); c.fill(); c.beginPath(); c.arc(700, 190, 70, 0, 7); c.fill();
      if (!o.blind) { c.fillStyle = '#f4ecd8'; c.beginPath(); c.ellipse(700, 180, 26, 16, 0, 0, 7); c.fill(); c.fillStyle = '#c8301a'; c.beginPath(); c.arc(700 + Math.sin(t / 900) * 8, 180, 9, 0, 7); c.fill(); }
      else { c.fillStyle = '#7a0a0a'; c.beginPath(); c.ellipse(700, 180, 26, 14, 0, 0, 7); c.fill(); }
      c.fillStyle = '#080506'; c.fillRect(540, 300, 60, 26); c.fillRect(800, 300, 60, 26); }
    for (let i = 0; i < 4; i++) sil(c, 90 + i * 60, 540 + (i % 2) * 20, 100, { spear: i === 1, col: '#050304' });
  },
  hall(c, t, o) {
    c.fillStyle = o.dark ? '#1a1014' : '#5a3028'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#d8ccb0'; c.fillRect(0, 70, W, 290); c.fillStyle = '#2f5f9a'; c.fillRect(0, 110, W, 60); c.fillStyle = '#a8322c'; c.fillRect(0, 100, W, 10); c.fillRect(0, 170, W, 10);
    c.strokeStyle = '#e8dcc0'; c.lineWidth = 4; for (let x = 20; x < W; x += 70) { c.beginPath(); c.arc(x, 140, 14, 0, 5); c.stroke(); }
    c.fillStyle = '#8a7c64'; c.fillRect(0, 360, W, 240); c.fillStyle = '#9a8c72'; for (let i = 0; i < 8; i++) c.fillRect(i * 130 - 20, 360 + (i % 2) * 60, 120, 56);
    megaronCol(c, 200, 40, 380); megaronCol(c, 760, 40, 380);
    if (!o.bed) { c.fillStyle = '#6a5a4a'; c.beginPath(); c.ellipse(480, 470, 130, 34, 0, 0, 7); c.fill(); c.fillStyle = '#1a1410'; c.beginPath(); c.ellipse(480, 466, 100, 22, 0, 0, 7); c.fill(); flame(c, 480, 470, 90, 110, t, 1); }
    if (o.axes) for (let i = 0; i < 12; i++) { const x = 250 + i * 42; c.strokeStyle = '#5a3a1c'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, 560); c.lineTo(x, 420); c.stroke(); c.strokeStyle = '#d9b25a'; c.lineWidth = 5; c.beginPath(); c.arc(x, 406, 13, 0, 7); c.stroke(); }
    if (o.bed) { c.fillStyle = '#5a4a2a'; c.fillRect(440, 150, 46, 330); c.fillStyle = '#7d9163'; c.beginPath(); c.arc(463, 130, 110, 0, 7); c.fill(); c.fillStyle = '#a9ba90'; const r = srand(4); for (let i = 0; i < 40; i++) c.fillRect(370 + r() * 190, 50 + r() * 150, 8, 4);
      c.fillStyle = '#6b4a2a'; c.fillRect(300, 430, 380, 30); c.fillRect(300, 380, 20, 120); c.fillRect(660, 400, 20, 100); c.fillStyle = '#7a2f5a'; c.fillRect(320, 410, 340, 26); c.fillStyle = '#e8dcc0'; c.fillRect(326, 396, 80, 20);
      sil(c, 560, 520, 150, { col: '#1a1018' }); sil(c, 620, 520, 140, { dress: 1, col: '#1a1018', flip: 1 }); }
    if (o.figs) for (let i = 0; i < o.figs; i++) sil(c, 70 + i * (820 / o.figs) + (i % 2) * 20, 560 + (i % 3) * 10, 130 + (i % 3) * 10, { col: '#120a0e', flip: i % 2, arms: o.panic && i % 2, spear: o.armed && i % 3 === 0 });
    if (o.archer) sil(c, 110, 570, 190, { bow: 1, col: '#080406' });
    if (o.dark) { c.fillStyle = 'rgba(10,6,20,.5)'; c.fillRect(0, 0, W, H); }
    if (o.blood) { c.fillStyle = 'rgba(120,10,10,.35)'; c.fillRect(0, 0, W, H); }
  },
  under(c, t, o) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#05040c'); g.addColorStop(0.6, '#1c1838'); g.addColorStop(1, '#0c0a18'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = '#231f48'; c.beginPath(); c.moveTo(0, 380); c.quadraticCurveTo(480, 330, W, 400); c.lineTo(W, 440); c.quadraticCurveTo(480, 380, 0, 430); c.fill();
    c.fillStyle = '#12101e'; c.fillRect(0, 430, W, 170);
    for (let i = 0; i < 6; i++) { const x = 60 + i * 170; c.strokeStyle = '#0a0812'; c.lineWidth = 8; c.beginPath(); c.moveTo(x, 440); c.lineTo(x + 6, 240); c.moveTo(x + 4, 320); c.lineTo(x - 30, 260); c.moveTo(x + 5, 290); c.lineTo(x + 40, 230); c.stroke(); }
    const pg = c.createRadialGradient(480, 500, 5, 480, 500, 200); pg.addColorStop(0, 'rgba(200,30,30,.6)'); pg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = pg; c.fillRect(0, 300, W, 300);
    c.fillStyle = '#05030a'; c.beginPath(); c.ellipse(480, 506, 70, 18, 0, 0, 7); c.fill();
    const n = o.shades || 0; for (let i = 0; i < n; i++) { c.globalAlpha = 0.28 + 0.18 * Math.sin(t / 700 + i * 1.7); sil(c, 80 + i * (800 / n) + Math.sin(t / 1200 + i) * 16, 470 - (i % 3) * 22, 150 + (i % 4) * 12, { col: '#b8b8e0', dress: i % 3 === 0, crest: i % 4 === 1, flip: i % 2 }); } c.globalAlpha = 1;
    sil(c, 480, 560, 130, { col: '#05030a', crest: 1 });
    for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(160,150,220,' + (0.05 + 0.03 * Math.sin(t / 900 + i)) + ')'; c.beginPath(); c.ellipse((i * 190 + t / 30) % (W + 300) - 150, 300 + i * 30, 220, 30, 0, 0, 7); c.fill(); }
  },
  shore(c, t, o) {
    const k = o.sky || 'day', hy = 300; skyFill(c, k, hy); if (k === 'night') stars(c, 90, 8);
    if (k === 'dawn' || k === 'dusk') { c.fillStyle = k === 'dawn' ? '#fff2c0' : '#ffb060'; c.beginPath(); c.arc(240, hy - 4, 42, Math.PI, 0); c.fill(); }
    const sea = SKY[k][3]; waves(c, hy, shade(sea, 0.8), t, 0); waves(c, hy + 40, sea, t, 1);
    if (o.palace) { c.fillStyle = shade(sea, 0.45); c.beginPath(); c.moveTo(430, 420); c.quadraticCurveTo(600, 120, 760, 220); c.quadraticCurveTo(860, 150, W, 260); c.lineTo(W, 420); c.fill();
      c.fillStyle = '#d8ccb0'; c.fillRect(640, 214, 110, 40); c.fillStyle = '#a8322c'; c.fillRect(634, 206, 122, 10); for (let i = 0; i < 4; i++) c.fillRect(650 + i * 28, 224, 8, 30);
      c.fillStyle = 'rgba(255,200,100,' + (0.5 + 0.3 * Math.sin(t / 400)) + ')'; c.fillRect(690, 232, 10, 14); }
    if (o.ship) drawShip(c, 300, hy + 70, 0.7, t, { sail: false });
    c.fillStyle = k === 'night' ? '#4a4438' : '#dcc48a'; c.beginPath(); c.moveTo(0, 470); c.quadraticCurveTo(300, 400, 620, 440); c.quadraticCurveTo(820, 460, W, 410); c.lineTo(W, H); c.lineTo(0, H); c.fill();
    c.fillStyle = k === 'night' ? '#2a2620' : '#b89a60'; c.beginPath(); c.moveTo(0, 540); c.quadraticCurveTo(400, 500, W, 540); c.lineTo(W, H); c.lineTo(0, H); c.fill();
    if (o.cave) { c.fillStyle = '#3a3a30'; c.beginPath(); c.moveTo(680, 470); c.quadraticCurveTo(700, 240, 840, 230); c.quadraticCurveTo(940, 240, W, 300); c.lineTo(W, 470); c.fill(); c.fillStyle = '#0a0808'; c.beginPath(); c.ellipse(830, 420, 60, 70, 0, Math.PI, 0); c.fill();
      c.fillStyle = '#4f7a3a'; for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(700 + i * 34, 250 + (i % 2) * 14, 30, 0, 7); c.fill(); } }
    if (o.olive) { c.fillStyle = '#5a4a2a'; c.fillRect(140, 330, 22, 140); c.fillStyle = '#7d9163'; c.beginPath(); c.arc(150, 300, 90, 0, 7); c.fill(); c.fillStyle = '#a9ba90'; const r = srand(6); for (let i = 0; i < 30; i++) c.fillRect(70 + r() * 160, 230 + r() * 130, 8, 4); }
    if (o.man) sil(c, 420, 500, 110, { sit: 1, col: '#1a1216' });
    if (o.woman) sil(c, 560, 500, 150, { dress: 1, col: '#1a1216', flip: 1 });
    if (o.stand) sil(c, 430, 510, 160, { col: '#1a1216' });
    if (o.goddess) { c.globalAlpha = 0.85; sil(c, 560, 506, 170, { dress: 1, crest: 1, spear: 1, col: '#f4ecd8', flip: 1 }); c.globalAlpha = 1; }
    if (o.girls) for (let i = 0; i < 3; i++) sil(c, 560 + i * 70, 500 + (i % 2) * 14, 130, { dress: 1, col: '#1a1216', flip: 1, arms: i === 1 });
  },
  chart(c, t, o) {
    c.fillStyle = '#d9c9a0'; c.fillRect(0, 0, W, H); const r = srand(77); for (let i = 0; i < 400; i++) { c.fillStyle = 'rgba(120,90,40,' + r() * 0.08 + ')'; c.fillRect(r() * W, r() * H, 30 * r(), 3); }
    c.fillStyle = '#c2ad7c'; c.strokeStyle = '#7a5a2a'; c.lineWidth = 2;
    const land = pts => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); c.stroke(); };
    land([[960, 60], [840, 90], [800, 140], [830, 200], [800, 260], [860, 330], [960, 340]]); // 아나톨리아
    land([[560, 60], [700, 70], [690, 130], [640, 160], [660, 230], [620, 300], [590, 340], [560, 290], [570, 230], [530, 170], [540, 110]]); // 그리스
    land([[250, 40], [330, 60], [380, 150], [430, 240], [400, 260], [370, 220], [340, 250], [300, 170], [270, 110]]); // 이탈리아
    land([[280, 300], [350, 290], [370, 330], [310, 350]]); // 시칠리아
    land([[0, 500], [200, 520], [420, 560], [700, 540], [960, 520], [960, 600], [0, 600]]); // 리비아
    const pts = CHART;
    c.setLineDash([8, 7]); c.strokeStyle = '#8a2a1a'; c.lineWidth = 3; c.beginPath();
    const at = o.at || 0, prog = clamp((t - 600) / 2200, 0, 1);
    for (let i = 0; i <= at; i++) { let p = pts[i]; if (i === at && at > 0) { const q = pts[i - 1]; p = [q[0] + (p[0] - q[0]) * prog, q[1] + (p[1] - q[1]) * prog]; } i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); if (i === at) { c.stroke(); c.setLineDash([]); c.save(); c.translate(p[0], p[1]); drawShip(c, 0, 0, 0.16, t, { sail: 1, oars: false, crew: false }); c.restore(); } }
    pts.forEach((p, i) => { if (i > at) return; c.fillStyle = '#8a2a1a'; c.beginPath(); c.arc(p[0], p[1], 5, 0, 7); c.fill(); if (i === at || i === at - 1 || i === 0) txt(p[2], p[0] + 10, p[1] + (p[3] || -10), { size: 17, color: '#3a2410', shadow: false, font: SERIF, bold: true }); });
    txt('오디세우스의 뱃길 (고대 전승의 추정 위치)', 24, 34, { size: 16, color: '#5a3a1a', shadow: false, font: SERIF });
  }
};
const CHART = [[812, 150, '트로이'], [726, 106, '이스마로스'], [612, 352, '말레아 곶', 22], [470, 500, '연꽃 먹는 사람들의 땅'], [330, 372, '외눈 거인의 땅', 24], [300, 262, '아이올리아', 22],
  [230, 320, '텔레필로스', 22], [262, 96, '아이아이에', -12], [60, 80, '세상의 끝', 24], [322, 196, '세이렌의 바위', 22], [392, 286, '스킬라의 해협', 22], [356, 372, '트리나키아', 26], [80, 420, '오기기아'], [520, 196, '스케리아', -12], [556, 262, '이타카', 22]];
