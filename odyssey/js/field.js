'use strict';
/* ===== field: 맵 · 이동 · 메뉴 · 교환 · 저장 ===== */
const MAPS = {};
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const TILECH = '.,~^TY#=_chjoOFRfbpgxtBaLmdWrvuHk';
const SAVEKEY = 'odysseia_rpg_save_';

function buildMap(id) {
  const m = MAPS[id]; if (m.grid) return m;
  const w = Math.max(...m.rows.map(r => r.length)), h = m.rows.length, under = Object.assign({ S: '~', '5': 'p' }, m.under || {});
  m.w = w; m.h = h; m.grid = []; m.marks = {}; m.stepAt = {};
  for (let y = 0; y < h; y++) { const row = []; for (let x = 0; x < w; x++) { let ch = m.rows[y][x] || m.fill || '^';
    if (TILECH.indexOf(ch) < 0) { m.marks[ch] = { x, y }; ch = under[ch] || m.base; } row.push(ch); } m.grid.push(row); }
  (m.npcs || []).forEach(n => { const p = m.marks[n.at]; if (!p) console.warn('mark?', id, n.at); else { n.x = p.x; n.y = p.y; } });
  for (const k in (m.steps || {})) { const p = m.marks[k]; if (p) m.stepAt[p.x + ',' + p.y] = k; else console.warn('step mark?', id, k); }
  return m;
}
function loadMap(id, mark, dir) {
  const m = buildMap(id); G.map = m; G.mapId = id; const p = typeof mark === 'string' ? m.marks[mark] : mark;
  G.pl.x = p.x; G.pl.y = p.y; G.pl.mv = false; G.pl.t = 0; if (dir) G.pl.dir = dir; G.safe = 5; if (STG.scene) stageBuildMap();
}
async function gotoMap(id, mark, dir) {
  await fadeTo(1, 400); G.cine = null; loadMap(id, mark || '@', dir || 'up'); G.mode = 'field'; music(G.map.music || 'field');
  G.banner = { s: G.map.name, t: 0 }; await fadeTo(0, 500);
}
function npcVisible(n) { return n.x != null && (!n.if || n.if()) && !(B && B.hideNpc === n); }
function npcAt(x, y) { return (G.map.npcs || []).find(n => n.x === x && n.y === y && npcVisible(n)); }
function passable(x, y) {
  const m = G.map; if (x < 0 || y < 0 || x >= m.w || y >= m.h) return false;
  if (BLOCK.indexOf(m.grid[y][x]) >= 0) return false; const n = npcAt(x, y); return !(n && !n.walk);
}
async function run(fn) { G.busy++; try { await fn(); } catch (e) { console.error(e); } finally { G.busy--; } }

function fieldUpdate(dt) {
  const p = G.pl, m = G.map; G.play += dt;
  if (p.mv) { p.t += dt / 165; if (p.t >= 1) { p.x = p.tx; p.y = p.ty; p.mv = false; p.t = 0; onStep(); } return; }
  if (hit('cancel')) { run(openMenu); return; }
  if (hit('ok')) { const d = DIRS[p.dir]; const n = npcAt(p.x + d[0], p.y + d[1]); if (n && n.talk) { run(() => n.talk(n)); return; } }
  let d = null; if (keys.up) d = 'up'; else if (keys.down) d = 'down'; else if (keys.left) d = 'left'; else if (keys.right) d = 'right';
  if (d) { p.dir = d; const v = DIRS[d], nx = p.x + v[0], ny = p.y + v[1]; if (passable(nx, ny)) { p.tx = nx; p.ty = ny; p.mv = true; p.t = 0; p.fr ^= 1; } }
}
function onStep() {
  const p = G.pl, m = G.map, k = m.stepAt[p.x + ',' + p.y];
  if (k) { run(m.steps[k]); return; }
  G.safe--;
  if (false && m.enc && G.safe <= 0 && (!m.enc.if || m.enc.if()) && Math.random() < m.enc.rate) { G.safe = 5; run(async () => { await battle(pick(m.enc.groups), {}); }); }
}
/* ---------- 이야기 도우미 ---------- */
async function give(id, n, quiet) { n = n || 1; G.inv[id] = (G.inv[id] || 0) + n; if (!quiet) { sfx('get'); await say(null, josa(IT[id].n, '을/를') + (n > 1 ? ' ' + n + '개' : '') + ' 얻었다.'); } }
function take(id) { delete G.inv[id]; }
async function getGold(n) { G.gold += n; sfx('get'); await say(null, '청동 ' + n + '탈란톤어치를 얻었다.'); }
function setGoal(s) { G.goal = s; }
async function breather(fr, msg) { // 연속 전투 사이의 숨 고르기
  G.party.forEach(c => { if (c.hp <= 0) c.hp = 1; c.hp = Math.min(gs(c, 'hp'), c.hp + Math.round(gs(c, 'hp') * fr)); c.mp = Math.min(gs(c, 'mp'), c.mp + Math.round(gs(c, 'mp') * fr)); });
  sfx('heal'); await say(null, msg || '잠깐 숨을 골랐다. (체력과 기력이 얼마간 돌아왔다.)');
}
function join(id, eq) { if (inParty(id)) return; const lv = Math.max(1, G.party[0] ? G.party[0].lv - (id === 'tel' ? 0 : 0) : 1); G.party.push(mkChar(id, lv, eq)); }
function leave(id) { G.party = G.party.filter(c => c.id !== id); }
async function chapter(n) {
  G.chapter = n; let up = false; G.party.forEach(c => { while (c.lv < MINLV[n]) { c.lv++; c.exp = 0; up = true; } }); healAll();
  music(null); await fadeTo(1, 300); G.cine = null; G.mode = 'cine'; G.fade = 0; await titleCard(CHN[n][0], CHN[n][1]); G.fade = 1; return up;
}
function chest(at, flag, fn) { return { at, spr: () => F[flag] ? 'chestOpen' : 'chest', still: 1, talk: async () => { if (F[flag]) { await say(null, '비어 있다.'); return; } F[flag] = 1; sfx('ok'); await fn(); } }; }
function QM(at) { return { at, spr: 'sailor', talk: async () => {
  for (;;) { const c0 = await menu(['물자를 교환한다', '쉬어 간다', '항해 보급을 채운다', '그만둔다'], { title: '보급 담당 선원', x: 60, y: 120 }); if (c0 === 2) { await resupply(); continue; } const c = c0 === 3 ? 2 : c0;
    if (c === 0) await shop(SHOPS[Math.min(G.chapter, SHOPS.length - 1)]);
    else if (c === 1) { await fadeTo(1, 400); healAll(); sfx('heal'); await wait(400); await fadeTo(0, 400); await say('보급 담당', '모두 한숨 돌렸습니다. 체력과 기력이 돌아왔습니다.'); }
    else return; } } }; }
const SHOPS = [['bread', 'oil', 'cap'], ['bread', 'oil', 'fig', 'sword1', 'linen', 'cap'], ['bread', 'cheese', 'oil', 'fig', 'sword1', 'linen', 'cap'], ['bread', 'cheese', 'oil', 'fig', 'sword1', 'spear1', 'linen', 'tower', 'cap'],
  ['bread', 'cheese', 'oil', 'fig', 'herb', 'spear1', 'tower', 'cap'], ['bread', 'cheese', 'oil', 'fig', 'herb', 'spear1', 'sword2', 'tower', 'greaves'], ['cheese', 'wine', 'oil', 'fig', 'herb', 'sword2', 'tower', 'fig8', 'greaves'],
  ['cheese', 'wine', 'oil', 'fig', 'honey', 'herb', 'sword2', 'fig8', 'greaves'], ['cheese', 'wine', 'oil', 'honey', 'herb', 'sword2', 'spear2', 'fig8', 'greaves'], ['cheese', 'wine', 'oil', 'honey', 'herb', 'spear2', 'fig8', 'bronze', 'greaves']];
async function shop(ids) {
  let sel = 0;
  for (;;) {
    const i = await menu(ids.map(id => ({ t: IT[id].n, r: IT[id].p + '', off: G.gold < IT[id].p, d: IT[id].d + '  (가진 수 ' + (G.inv[id] || 0) + ')' })), { x: 60, y: 60, w: 380, rows: 9, title: '교환  ·  가진 청동 ' + G.gold, desc: true, sel });
    if (i < 0) return; sel = i; const id = ids[i]; G.gold -= IT[id].p; G.inv[id] = (G.inv[id] || 0) + 1; sfx('get');
  }
}

/* ---------- 메뉴 ---------- */
function drawPartyPanel() {
  const x = 250, y = 40; box(x, y, 670, 96 * Math.max(1, G.party.length) + 24);
  G.party.forEach((c, i) => { const yy = y + 16 + i * 96; drawPortrait(CH[c.id].spr, x + 16, yy + 8, 76);
    txt(CH[c.id].n, x + 104, yy + 32, { bold: true }); txt('Lv ' + c.lv, x + 300, yy + 32, { size: 19, color: '#d8c79a' }); txt('다음 레벨까지 ' + Math.max(0, needExp(c.lv) - c.exp), x + 380, yy + 32, { size: 16, color: '#a89c80' });
    const mh = gs(c, 'hp'), mm = gs(c, 'mp'); txt('체력', x + 104, yy + 62, { size: 16, color: '#d8c79a' }); bar(x + 150, yy + 50, 150, 12, c.hp / mh, '#5ab85a'); txt(c.hp + '/' + mh, x + 310, yy + 62, { size: 16 });
    txt('기력', x + 400, yy + 62, { size: 16, color: '#d8c79a' }); bar(x + 446, yy + 50, 110, 12, c.mp / mm, '#4a8ad8'); txt(c.mp + '/' + mm, x + 566, yy + 62, { size: 16 }); });
  box(40, 330, 190, 56); txt('청동 ' + G.gold, 60, 366, { size: 20, color: '#f3d98a' });
  box(250, H - 100, 670, 80); txt('여정', 272, H - 66, { size: 16, color: '#e2c26a', bold: true }); wrap(G.goal || '—', 620, '18px ' + SANS).slice(0, 2).forEach((s, i) => txt(s, 272, H - 42 + i * 22 - (i ? 0 : 0), { size: 18 }));
}
async function openMenu() {
  let s = 0; sfx('sel');
  for (;;) {
    const c = await menu(['상태', '도구', '장비', '저장', '닫기'], { x: 40, y: 40, w: 190, title: CHN[G.chapter][0], sel: s, draw: drawPartyPanel });
    if (c < 0 || c === 4) return; s = c;
    if (c === 0) await statusMenu(); else if (c === 1) await itemMenu(); else if (c === 2) await equipMenu(); else if (c === 3) await saveMenu();
  }
}
async function statusMenu() {
  await menu(G.party.map(c => CH[c.id].n), { x: 40, y: 40, w: 220, title: '상태', draw: i => { const c = G.party[i], x = 280, y = 40; box(x, y, 640, 520);
    drawPortrait(CH[c.id].spr, x + 24, y + 24, 100); txt(CH[c.id].n, x + 140, y + 60, { size: 26, bold: true }); txt('레벨 ' + c.lv, x + 140, y + 96, { color: '#d8c79a' });
    const rows = [['체력', c.hp + ' / ' + gs(c, 'hp')], ['기력', c.mp + ' / ' + gs(c, 'mp')], ['공격', gs(c, 'str') + eqv(c, 'atk')], ['방어', gs(c, 'def') + eqv(c, 'def')], ['민첩', gs(c, 'agi') + eqv(c, 'agi')]];
    rows.forEach((r, j) => { txt(r[0], x + 30, y + 160 + j * 32, { color: '#d8c79a', size: 20 }); txt(String(r[1]), x + 110, y + 160 + j * 32, { size: 20 }); });
    [['무기', c.eq.w], ['방어구', c.eq.a], ['장신구', c.eq.c]].forEach((r, j) => { txt(r[0], x + 300, y + 160 + j * 32, { color: '#d8c79a', size: 20 }); txt(r[1] ? IT[r[1]].n : '없음', x + 390, y + 160 + j * 32, { size: 20 }); });
    txt('기술', x + 30, y + 340, { color: '#e2c26a', size: 20, bold: true }); skillsOf(c).forEach((s, j) => { txt(SK[s].n + ' (' + SK[s].mp + ')', x + 30 + (j % 2) * 300, y + 374 + Math.floor(j / 2) * 30, { size: 18 }); });
  } });
}
async function itemMenu() {
  for (;;) {
    const ids = Object.keys(G.inv).filter(id => G.inv[id] > 0 && (IT[id].k === 'use' || IT[id].k === 'key'));
    if (!ids.length) { await say(null, '가진 도구가 없다.'); return; }
    const i = await menu(ids.map(id => ({ t: IT[id].n, r: IT[id].k === 'key' ? '중요' : '×' + G.inv[id], d: IT[id].d })), { x: 40, y: 40, w: 380, rows: 10, title: '도구', desc: true });
    if (i < 0) return; const id = ids[i]; if (IT[id].k === 'key') { sfx('no'); continue; }
    const tg = await pickAlly(); if (!tg) continue;
    if (!IT[id].revive && tg.hp <= 0) { sfx('no'); continue; }
    applyItem(id, tg, false); sfx('heal'); G.inv[id]--; if (!G.inv[id]) delete G.inv[id];
  }
}
async function equipMenu() {
  for (;;) {
    const ci = G.party.length > 1 ? await menu(G.party.map(c => CH[c.id].n), { x: 40, y: 40, w: 220, title: '누구의 장비?' }) : 0;
    if (ci < 0) return; const c = G.party[ci];
    for (;;) {
      const slots = [['w', '무기'], ['a', '방어구'], ['c', '장신구']];
      const si = await menu(slots.map(s => ({ t: s[1], r: c.eq[s[0]] ? IT[c.eq[s[0]]].n : '없음' })), { x: 40, y: 40, w: 400, title: CH[c.id].n + '  공격 ' + (gs(c, 'str') + eqv(c, 'atk')) + ' · 방어 ' + (gs(c, 'def') + eqv(c, 'def')) });
      if (si < 0) break; const sl = slots[si][0];
      const ids = Object.keys(G.inv).filter(id => IT[id].k === sl && G.inv[id] > 0);
      const opts = ids.map(id => ({ t: IT[id].n, r: '×' + G.inv[id], d: IT[id].d })); opts.push({ t: '(벗는다)', d: '장비를 벗어 짐에 넣는다' });
      const ii = await menu(opts, { x: 460, y: 40, w: 340, title: slots[si][1], desc: true, rows: 9 }); if (ii < 0) continue;
      if (c.eq[sl]) G.inv[c.eq[sl]] = (G.inv[c.eq[sl]] || 0) + 1;
      if (ii < ids.length) { c.eq[sl] = ids[ii]; G.inv[ids[ii]]--; if (!G.inv[ids[ii]]) delete G.inv[ids[ii]]; } else c.eq[sl] = null;
      sfx('get');
    }
    if (G.party.length === 1) return;
  }
}

/* ---------- 저장 ---------- */
function saveData() { return { v: 1, party: G.party, inv: G.inv, gold: G.gold, flags: G.flags, mapId: G.mapId, x: G.pl.x, y: G.pl.y, dir: G.pl.dir, chapter: G.chapter, play: G.play, goal: G.goal, sup: G.sup, seaAt: G.seaAt, when: Date.now() }; }
function writeSave(slot) { try { localStorage.setItem(SAVEKEY + slot, JSON.stringify(saveData())); return true; } catch (e) { return false; } }
function readSave(slot) { try { const s = localStorage.getItem(SAVEKEY + slot); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
function autosave() { writeSave(0); }
function saveLabel(slot) { const d = readSave(slot), nm = slot === 0 ? '자동 저장' : '저장 ' + slot; if (!d) return { t: nm, r: '비어 있음', empty: true };
  const mins = Math.floor((d.play || 0) / 60000); return { t: nm + '  ' + CHN[d.chapter][0] + ' ' + CHN[d.chapter][1], r: 'Lv' + d.party[0].lv + ' · ' + mins + '분' }; }
async function saveMenu() {
  const i = await menu([1, 2, 3].map(saveLabel), { x: 240, y: 180, w: 620, title: '어디에 저장할까?' }); if (i < 0) return;
  if (writeSave(i + 1)) { sfx('get'); await say(null, '여정을 기록했다.'); } else await say(null, '이 브라우저에서는 저장할 수 없다.');
}
function applySave(d) {
  G.party = d.party; G.inv = d.inv; G.gold = d.gold; G.flags = d.flags; G.chapter = d.chapter; G.play = d.play || 0; G.goal = d.goal || ''; G.sup = d.sup == null ? 20 : d.sup; G.seaAt = d.seaAt || 0;
  G.party.forEach(c => { c.st = {}; }); loadMap(d.mapId, { x: d.x, y: d.y }, d.dir); G.mode = 'field'; G.cine = null;
}
