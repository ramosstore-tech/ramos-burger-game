'use strict';
/* ===== tactics: 칸 이동 전술 전투 (아군 차례 → 적군 차례). 공격 계산과 기술은 battle.js의 것을 그대로 쓴다 ===== */
MAPS.arena_field = { name: '싸움터', base: '.', bg: 'field', rows: ['^^^^^^^^^^^^^^^^^^', '^....T.......T...^', '^................^', '^..b.............^', '^................^', '^.......@........^', '^............b...^', '^................^', '^..T.........T...^', '^^^^^^^^^^^^^^^^^^'] };
MAPS.arena_hall = { name: '대청', base: '=', fill: '#', bg: 'hall', rows: ['##################', '#mmmmmmmmmmmmmmmm#', '#==c========c====#', '#================#', '#================#', '#=======@========#', '#================#', '#==c========c====#', '#================#', '##################'] };
MAPS.arena_under = { name: '저승의 강가', base: 'g', bg: 'under', tint: 'rgba(60,40,120,.20)', rows: ['^^^^^^^^^^^^^^^^^^', '^ggxggggggggxgggg^', '^gggggggggggggggg^', '^gggggggggggggxgg^', '^gggggggggggggggg^', '^ggggggg@gggggggg^', '^gxgggggggggggggg^', '^gggggggggggggggg^', '^ggggggxgggggxggg^', '^^^^^^^^^^^^^^^^^^'] };
MAPS.arena_sea = { name: '검은 배의 갑판', base: 'p', fill: '~', bg: 'sea', rows: ['~~~~~~~~~~~~~~~~~~', '~~~~~~~~~~~~~~~~~~', '~~~pppppppppppp~~~', '~~pppppppppppppp~~', '~~pppppppppppppp~~', '~~ppppppp@pppppp~~', '~~pppppppppppppp~~', '~~~pppppppppppp~~~', '~~~~~~~~~~~~~~~~~~', '~~~~~~~~~~~~~~~~~~'] };

function tdist(a, b) { return Math.abs(a.tx - b.tx) + Math.abs(a.ty - b.ty); }
function unitAt(x, y) { return [...G.party, ...B.en].find(u => u.hp > 0 && u.tx === x && u.ty === y); }
function foes(u) { const l = (u.en ? G.party : B.en).filter(x => x.hp > 0); return B.rangeLimit ? l.filter(x => tdist(x, u) <= B.rangeLimit) : l; }
function uMov(u) { if (u.en && u.art.k === 'scylla') return 0; if (u.en && (u.art.s || 1) > 1.4) return 3; return uAgi(u) >= 11 + u.lv ? 5 : 4; }
function uRange(u) { if (u.en) { if (u.art.k === 'scylla') return 99; const d = EN[u.id]; return d.rng || (/kikonJ|melanthios|laes|circe|shade$/.test(u.id) ? 3 : 1); } const w = u.eq.w; return w === 'bowE' ? 4 : (w === 'spear1' || w === 'spear2') ? 2 : 1; }
function skRange(u, sk) { return sk.rng || (/javelin|volley|bow|pin/.test(sk.id || '') ? 3 : sk.k === 'atk' ? Math.max(1, uRange(u)) : 3); }
function reach(u, mov) { // 너비 우선 탐색: 갈 수 있는 칸
  const res = new Map(), q = [{ x: u.tx, y: u.ty, d: 0, prev: null }]; res.set(u.tx + ',' + u.ty, q[0]);
  while (q.length) { const n = q.shift(); if (n.d >= mov) continue;
    for (const k in DIRS) { const v = DIRS[k], x = n.x + v[0], y = n.y + v[1], key = x + ',' + y; if (res.has(key) || !passable(x, y)) continue; const o = unitAt(x, y); if (o && o.en !== u.en) continue; const nn = { x, y, d: n.d + 1, prev: n }; res.set(key, nn); q.push(nn); } }
  return res;
}
function freeNear(cx, cy, minD) { // (cx,cy)에서 가까운 빈 칸
  const seen = new Set([cx + ',' + cy]), q = [{ x: cx, y: cy, d: 0 }]; let best = null;
  while (q.length) { const n = q.shift(); if (n.d >= (minD || 0) && passable(n.x, n.y) && !unitAt(n.x, n.y)) { best = n; break; }
    for (const k in DIRS) { const v = DIRS[k], x = n.x + v[0], y = n.y + v[1], key = x + ',' + y; if (seen.has(key) || !passable(x, y)) continue; seen.add(key); q.push({ x, y, d: n.d + 1 }); } }
  return best || { x: cx, y: cy };
}
function faceTo(u, t) { const dx = t.tx - u.tx, dy = t.ty - u.ty; u.dir = Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down'); }
async function walkTo(u, node) { const path = []; for (let n = node; n && n.prev; n = n.prev) path.unshift(n); for (const n of path) { u.dir = n.x < u.tx ? 'left' : n.x > u.tx ? 'right' : n.y < u.ty ? 'up' : 'down'; u.tx = n.x; u.ty = n.y; B.camT = { x: n.x, y: n.y }; await wait(110); } await wait(120); }
function bpos(u) { const d = B.duel; if (d && (d.u === u || d.tg === u)) return { x: u.en ? 300 : 660, y: 250 }; return { x: u.tx * T + T / 2 - STG.camX, y: u.ty * T - STG.camY - 26 }; }

function cursorPick(set) { // 칸 고르기. 취소하면 null
  return new Promise(res => { let rep = 0;
    const c = { isCursor: true, update(dt) { const m = G.map; let dx = 0, dy = 0; rep -= dt;
        const dirs = [['up', 0, -1], ['down', 0, 1], ['left', -1, 0], ['right', 1, 0]];
        for (const [k, x, y] of dirs) { if (hit(k)) { dx = x; dy = y; rep = 260; } else if (keys[k] && rep <= 0) { dx = x; dy = y; rep = 90; } }
        if (dx || dy) { B.cur.x = clamp(B.cur.x + dx, 0, m.w - 1); B.cur.y = clamp(B.cur.y + dy, 0, m.h - 1); B.camT = { x: B.cur.x, y: B.cur.y }; }
        if (tap) { B.cur.x = clamp(Math.floor((tap.x + STG.camX) / T), 0, m.w - 1); B.cur.y = clamp(Math.floor((tap.y + STG.camY) / T), 0, m.h - 1); }
        if (hit('ok') || tap) { if (set && !set.has(B.cur.x + ',' + B.cur.y)) sfx('no'); else { sfx('ok'); uiPop(c); res({ x: B.cur.x, y: B.cur.y }); } }
        else if (hit('cancel')) { sfx('sel'); uiPop(c); res(null); } },
      wantsTap: true, draw() {} };
    ui.push(c); });
}
async function pickUnit(list, title) { if (!list.length) return null; const i = await menu(list.map(u => ({ t: uName(u), r: u.hp + '/' + uMhp(u) })), { x: 640, y: 80, w: 300, title, onSel: s => { B.cur.x = list[s].tx; B.cur.y = list[s].ty; B.camT = { x: B.cur.x, y: B.cur.y }; B.sel = list[s]; } }); B.sel = null; return i < 0 ? null : list[i]; }
async function unitAction(u) {
  for (;;) {
    const inR = B.en.filter(e => e.hp > 0 && tdist(e, u) <= uRange(u));
    B.hi = { atk: rangeSet(u, uRange(u)) };
    const m = await menu([{ t: '공격', off: !inR.length }, '기술', '도구', '대기'], { x: 790, y: 80, w: 150, title: CH[u.id].n }); B.hi = null;
    if (m < 0) return 'back';
    if (m === 0) { const t = await pickUnit(inR, '누구를 칠까?'); if (t) return { k: 'atk', tg: t }; }
    else if (m === 1) {
      const sks = skillsOf(u);
      const s = await menu(sks.map(id => ({ t: SK[id].n, r: '기력 ' + SK[id].mp, off: u.mp < SK[id].mp, d: SK[id].d })), { x: 610, y: 80, w: 330, desc: true, title: '기술 (기력 ' + u.mp + ')' });
      if (s < 0) continue; const sk = SK[sks[s]]; sk.id = sks[s]; let tg = null;
      if (sk.tg === 'one') { const l = B.en.filter(e => e.hp > 0 && tdist(e, u) <= skRange(u, sk)); if (!l.length) { await say(null, '그 기술이 닿는 곳에 적이 없다.'); continue; } tg = await pickUnit(l, sk.n); if (!tg) continue; }
      else if (sk.tg === 'ally') { tg = await pickUnit(G.party.filter(c => c.hp > 0 && tdist(c, u) <= 3), sk.n + ' (3칸 안)'); if (!tg) continue; }
      return { k: 'sk', sk: sks[s], tg };
    }
    else if (m === 2) { const id = await chooseItem(); if (!id) continue; const tg = await pickUnit(G.party.filter(c => tdist(c, u) <= 2 && (c.hp > 0 || IT[id].revive)), IT[id].n + ' (2칸 안)'); if (!tg) continue; return { k: 'item', item: id, tg }; }
    else return { k: 'guard' };
  }
}
function rangeSet(u, r) { const s = new Set(); if (r > 20) return s; for (let y = u.ty - r; y <= u.ty + r; y++) for (let x = u.tx - r; x <= u.tx + r; x++) { const d = Math.abs(x - u.tx) + Math.abs(y - u.ty); if (d && d <= r) s.add(x + ',' + y); } return s; }
async function actWithCounter(u, a) {
  if (a.tg && a.tg !== u) faceTo(u, a.tg);
  const sk = a.k === 'sk' ? SK[a.sk] : null;
  if (sk && sk.tg === 'all') B.rangeLimit = (u.en && u.art.k === 'scylla') ? 99 : 4;
  await doAct(u, a); B.rangeLimit = 0;
  const t = a.tg; // 붙어서 친 보통 공격에는 반격이 돌아온다
  if (a.k === 'atk' && t && t.hp > 0 && u.hp > 0 && tdist(u, t) === 1 && !t.st.stun && !t.st.sleep && uRange(t) < 20) { faceTo(t, u); await bmsg(uName(t) + '의 반격!', 380); await strike(t, u, 0.35); }
}
function battleOver() { if (!B.en.some(e => e.hp > 0)) return 'win'; if (G.party[0].hp <= 0 || !G.party.some(c => c.hp > 0)) return 'lose'; return null; }
async function phaseBanner(s) { B.banner = { s, t: 0 }; sfx('buff'); await wait(900, true); B.banner = null; }

async function playerPhase(o) {
  B.phase = 'player'; G.party.forEach(c => { c.done = c.hp <= 0; });
  for (const c of G.party) if (c.hp > 0 && (c.st.stun || c.st.sleep)) { await doAct(c, { k: 'none' }); c.done = true; }
  await phaseBanner('아군 차례');
  const first = G.party.find(c => !c.done); if (first) { B.cur = { x: first.tx, y: first.ty }; B.camT = { x: first.tx, y: first.ty }; }
  for (;;) {
    if (G.party.every(c => c.done)) return null;
    B.showCur = true; B.msg = ''; const pk = await cursorPick(null);
    const u = pk && unitAt(pk.x, pk.y);
    if (!pk || !u) {
      const canFlee = !(o.boss || o.noFlee), items = ['계속한다', '차례를 마친다', '승패 조건'].concat(canFlee ? ['퇴각한다'] : []);
      const m = await menu(items, { x: 790, y: 80, w: 160, title: '전황' });
      if (m === 1) return null; if (m === 2) await say(null, B.cond); if (m === 3) { if (Math.random() < 0.8) return 'flee'; await bmsg('물러설 틈이 없다!', 700); return null; }
      continue;
    }
    if (u.en) { B.hi = { move: new Set([...reach(u, uMov(u)).keys()]), atk: null }; await cursorPick(null); B.hi = null; continue; }
    if (u.done) { sfx('no'); continue; }
    const R = reach(u, uMov(u)), free = new Set([...R.keys()].filter(k => { const n = R.get(k), o2 = unitAt(n.x, n.y); return !o2 || o2 === u; }));
    B.hi = { move: free }; const dest = await cursorPick(free); B.hi = null; if (!dest) continue;
    const ox = u.tx, oy = u.ty, od = u.dir; await walkTo(u, R.get(dest.x + ',' + dest.y));
    const a = await unitAction(u);
    if (a === 'back') { u.tx = ox; u.ty = oy; u.dir = od; u.snap = 1; B.cur = { x: ox, y: oy }; continue; }
    B.showCur = false; await actWithCounter(u, a); u.done = true;
    const r = battleOver(); if (r) return r;
  }
}
async function enemyPhase() {
  B.phase = 'enemy'; B.showCur = false; await phaseBanner('적군 차례');
  for (const e of B.en) {
    if (e.hp <= 0) continue; B.camT = { x: e.tx, y: e.ty }; await wait(220);
    if (e.st.stun || e.st.sleep) { await doAct(e, { k: 'none' }); continue; }
    const al = G.party.filter(c => c.hp > 0); if (!al.length) break;
    const rng = uRange(e), R = reach(e, uMov(e)), mv = uMov(e), near = al.filter(c => tdist(c, e) <= mv + rng); // 이번 차례에 닿는 상대 가운데 아무나 고른다
    const tg = near.length ? pick(near) : al.slice().sort((a, b) => tdist(a, e) - tdist(b, e))[0]; let best = null, bs = 1e9;
    for (const n of R.values()) { const o2 = unitAt(n.x, n.y); if (o2 && o2 !== e) continue; const d = Math.abs(n.x - tg.tx) + Math.abs(n.y - tg.ty), sc = d <= rng ? -d + n.d * 0.01 : 100 + d; if (sc < bs) { bs = sc; best = n; } }
    if (best && (best.x !== e.tx || best.y !== e.ty)) await walkTo(e, best);
    if (tdist(e, tg) <= rng) { const a = enemyAct(e); a.tg = tg; if (a.k === 'sk' && SK[a.sk].k === 'atk' && SK[a.sk].tg === 'one' && tdist(e, tg) > 1 && rng < 2) a.k = 'atk'; await actWithCounter(e, a); }
    const r = battleOver(); if (r) return r;
  }
  return null;
}
async function campMenu() { // 출진 준비
  for (;;) { const c = await menu(['출진한다', '장비', '도구', '상태'], { title: '출진 준비', x: 60, y: 120, w: 200, cancel: false, draw: drawPartyPanel });
    if (c === 0) return; if (c === 1) await equipMenu(); else if (c === 2) await itemMenu(); else await statusMenu(); }
}
async function runBattle(ids, o) {
  if ((o.boss || o.noFlee) && !o._camp) { o._camp = 1; await campMenu(); }
  sfx('enc'); await fadeTo(1, 260, '#fff');
  const needArena = !G.map || G.cine || G.mode !== 'field';
  if (needArena && !o._arena) { o._arena = { mapId: G.mapId, pl: Object.assign({}, G.pl), mode: G.mode, cine: G.cine }; loadMap('arena_' + ({ sea: 'sea', under: 'under', hall: 'hall' }[o.bg] || 'field'), '@', 'up'); G.mode = 'field'; G.cine = null; }
  B = { isBattle: true, tac: true, en: ids.map(mkEnemy), msg: '', fx: [], bg: o.bg || G.map.bg || 'field', t: 0, cur: { x: G.pl.x, y: G.pl.y }, camT: { x: G.pl.x, y: G.pl.y }, shake: 0, round: 0, phase: 'player',
    cond: '승리 조건: ' + (o.turns ? o.turns + '차례를 버틴다' : '적을 모두 물리친다') + '\n패배 조건: 오디세우스가 쓰러진다',
    update() {}, tick(dt) { this.t += dt; this.fx.forEach(f => f.t += dt); this.fx = this.fx.filter(f => f.t < 900); if (this.duel) this.duel.t += dt; if (this.banner) this.banner.t += dt; [...this.en, ...G.party].forEach(u => { if (u.fl > 0) u.fl -= dt / 260; }); },
    draw() { drawBattle(this); } };
  const cnt = {}, seen = {}; B.en.forEach(e => { cnt[e.id] = (cnt[e.id] || 0) + 1; });
  B.en.forEach((e, i) => { if (cnt[e.id] > 1) { seen[e.id] = (seen[e.id] || 0) + 1; e.name += ' ' + 'ABCDE'[seen[e.id] - 1]; } if (o.boss && i === 0) e.boss = true; e.tx = -9; e.ty = -9; });
  G.party.forEach(c => { c.st = {}; c.fl = 0; c.done = false; c.tx = -9; c.ty = -9; });
  G.party.forEach((c, i) => { const p = i === 0 ? freeNear(G.pl.x, G.pl.y, 0) : freeNear(G.pl.x, G.pl.y, 1); c.tx = p.x; c.ty = p.y; c.dir = G.pl.dir; c.snap = 1; });
  // 적은 주인공이 바라보는 쪽, 다섯 칸쯤 떨어진 곳에 선다
  const R = reach({ tx: G.pl.x, ty: G.pl.y, en: false }, 7), v = DIRS[G.pl.dir]; let anchor = null, bs = -1e9;
  for (const n of R.values()) { if (n.d < 3) continue; const sc = -Math.abs(n.d - 5) * 2 + ((n.x - G.pl.x) * v[0] + (n.y - G.pl.y) * v[1]) * 0.8; if (sc > bs && !unitAt(n.x, n.y)) { bs = sc; anchor = n; } }
  if (!anchor) anchor = freeNear(G.pl.x, G.pl.y, 2);
  const fn = npcAt(G.pl.x + v[0], G.pl.y + v[1]); // 말을 건 상대가 적이면 그 자리에서 싸움이 시작된다
  if (fn && fn.spr && !(SPR[typeof fn.spr === 'function' ? fn.spr() : fn.spr] || {}).obj && !needArena) { B.hideNpc = fn; anchor = { x: fn.x, y: fn.y }; }
  B.en.forEach(e => { const p = freeNear(anchor.x, anchor.y, 0); e.tx = p.x; e.ty = p.y; e.dir = { up: 'down', down: 'up', left: 'right', right: 'left' }[G.pl.dir]; e.snap = 1; });
  STG.snapCam = true; music(o.music || (o.boss ? 'boss' : 'battle')); ui.push(B); await fadeTo(0, 300);
  await bmsg(o.intro || (josa(EN[ids[0]].n + (ids.length > 1 ? ' 무리' : ''), '이/가') + ' 나타났다!'), 1000);
  await say(null, B.cond);
  let res = null; if (o.pre) await o.pre(B);
  while (!res) {
    B.round++;
    res = await playerPhase(o); if (res) break;
    res = battleOver() || await enemyPhase(); if (res) break;
    for (const u of [...G.party, ...B.en]) { if (u.hp <= 0) continue;
      if (u.st.poison) { const d = Math.max(1, Math.round(uMhp(u) * 0.06)); hurt(u, d); await bmsg(josa(uName(u), '은/는') + ' 독에 시달린다!', 500); if (--u.st.poison <= 0) delete u.st.poison; }
      for (const k of ['atkUp', 'atkDn', 'defUp', 'guard']) if (u.st[k]) { if (--u.st[k] <= 0) delete u.st[k]; } }
    res = battleOver();
    if (!res && o.onRound) { const r = await o.onRound(B, B.round); if (r) res = r; }
    if (!res && o.turns && B.round >= o.turns) res = 'escape';
  }
  if (res === 'flee') await bmsg('무사히 물러났다.', 700);
  if (res === 'win') {
    music(null); sfx('lvl'); let exp = 0, gold = 0; const drops = [];
    B.en.forEach(e => { exp += Math.round(e.exp * 1.6); gold += Math.round(e.gold * 1.5); if (e.drop && (e.boss || Math.random() < 0.5)) drops.push(e.drop); });
    await bmsg('승리! 경험 ' + exp + (gold ? ', 청동 ' + gold : '') + ' 획득.', 1300); G.gold += gold;
    for (const d of drops) { G.inv[d] = (G.inv[d] || 0) + 1; await bmsg(josa(IT[d].n, '을/를') + ' 손에 넣었다.', 900); }
    for (const c of G.party) { c.exp += exp; let up = false; const before = skillsOf(c);
      while (c.lv < 30 && c.exp >= needExp(c.lv)) { c.exp -= needExp(c.lv); c.lv++; up = true; }
      if (up) { c.hp = Math.max(c.hp, Math.round(gs(c, 'hp') * 0.6)); c.mp = gs(c, 'mp'); sfx('lvl'); await bmsg(CH[c.id].n + ' 레벨 ' + c.lv + '!', 800);
        for (const s of skillsOf(c)) if (before.indexOf(s) < 0) await bmsg(CH[c.id].n + ': 기술 「' + SK[s].n + '」을 익혔다!', 1000); } }
  }
  G.party.forEach(c => { c.st = {}; if (c.hp <= 0 && res !== 'lose') c.hp = 1; });
  if (res === 'lose') { B.msg = '오디세우스가 쓰러졌다…'; B.showCur = false; return res; }
  await fadeTo(1, 300); uiPop(B); B = null;
  if (o._arena) { const a = o._arena; o._arena = null; G.mode = a.mode; G.cine = a.cine; if (a.mapId) loadMap(a.mapId, { x: a.pl.x, y: a.pl.y }, a.pl.dir); else { G.map = null; G.mapId = null; stageBuildMap(); } }
  music(o.prev); await fadeTo(0, 300); return res;
}

/* ---------- 전투 화면의 글자·표시 (덧그림 판) ---------- */
function drawBattle(b) {
  const c = ctx;
  if (b.duel) drawDuel(b);
  else {
    const ox = -STG.camX, oy = -STG.camY, cell = (k, col) => { const [x, y] = k.split(',').map(Number); c.fillStyle = col; c.fillRect(x * T + ox + 2, y * T + oy + 2, T - 4, T - 4); };
    if (b.hi && b.hi.move) b.hi.move.forEach(k => cell(k, 'rgba(70,140,255,.34)'));
    if (b.hi && b.hi.atk) b.hi.atk.forEach(k => cell(k, 'rgba(255,80,60,.28)'));
    [...b.en, ...G.party].forEach(u => { if (u.hp <= 0) return; const x = u.tx * T + ox + 6, y = u.ty * T + oy + T - 2; bar(x, y, T - 12, 5, u.hp / uMhp(u), u.en ? '#e0503a' : '#5ad05a');
      if (b.sel === u) txt('▼', x + T / 2 - 6, u.ty * T + oy - 44 + Math.sin(b.t / 150) * 4, { size: 24, align: 'center', color: '#ffe28a' }); });
    if (b.showCur || b.sel) { const x = b.cur.x * T + ox, y = b.cur.y * T + oy, p = 2 + Math.sin(b.t / 160) * 2; c.strokeStyle = '#ffe28a'; c.lineWidth = 3; c.strokeRect(x + p, y + p, T - p * 2, T - p * 2); }
    box(8, 8, 190, 44, 0.85); txt((b.phase === 'player' ? '아군 차례' : '적군 차례') + ' · ' + b.round + '차례', 22, 37, { size: 17, color: b.phase === 'player' ? '#8ad0ff' : '#ff9a8a', bold: true });
    const hu = b.sel || unitAt(b.cur.x, b.cur.y);
    if (hu && !b.msg) { box(8, H - 118, 330, 110, 0.9); let x = 22;
      if (!hu.en) { drawPortrait(CH[hu.id].spr, 16, H - 110, 94); x = 122; }
      txt(uName(hu), x, H - 86, { size: 18, bold: true, color: hu.en ? '#ffc8b8' : '#f4ecd8' }); txt('Lv' + hu.lv, 326, H - 86, { size: 14, align: 'right', color: '#d8c79a' });
      bar(x, H - 76, 130, 10, hu.hp / uMhp(hu), hu.en ? '#c8402a' : '#5ab85a'); txt(hu.hp + '/' + uMhp(hu), 326, H - 66, { size: 13, align: 'right' });
      if (!hu.en) { const mm = gs(hu, 'mp'); bar(x, H - 58, 130, 8, hu.mp / mm, '#4a8ad8'); txt(hu.mp + '/' + mm, 326, H - 49, { size: 13, align: 'right', color: '#a8c8f0' }); }
      const sts = Object.keys(hu.st).filter(k => ST_NAME[k]).map(k => ST_NAME[k]).join(' ');
      txt('이동 ' + uMov(hu) + ' · 사거리 ' + (uRange(hu) > 20 ? '전체' : uRange(hu)) + (sts ? ' · ' + sts : ''), x, H - 26, { size: 14, color: '#d8c79a' }); }
    if (b.phase === 'player' && b.showCur && !b.msg) txt('A/Z 선택 · B/X 전황 메뉴', W - 14, H - 14, { size: 13, align: 'right', color: 'rgba(244,236,216,.7)' });
    if (b.banner) { const a = clamp(Math.min(b.banner.t / 200, (900 - b.banner.t) / 250), 0, 1); c.globalAlpha = a; c.fillStyle = 'rgba(10,8,24,.8)'; c.fillRect(0, 250, W, 90); c.fillStyle = '#c9a14a'; c.fillRect(0, 250, W, 2); c.fillRect(0, 338, W, 2);
      txt(b.banner.s, W / 2, 310, { size: 40, font: SERIF, align: 'center', bold: true, color: b.phase === 'player' ? '#bfe4ff' : '#ffb8a8' }); c.globalAlpha = 1; }
  }
  if (b.msg) { box(190, 10, 580, 50, 0.85); txt(b.msg, W / 2, 43, { align: 'center', size: 20 }); }
  b.fx.forEach(f => { c.globalAlpha = clamp(1.4 - f.t / 600, 0, 1); txt(f.s, f.x, f.y - f.t / 14, { size: 30, bold: true, align: 'center', color: f.col }); c.globalAlpha = 1; });
}
function drawUnit() { /* v2: 전투 캐릭터는 Phaser가 그린다 */ }
