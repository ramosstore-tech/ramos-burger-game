'use strict';
/* ===== battle: 턴제 전투 ===== */
function mkEnemy(id) {
  const d = EN[id], L = d.lv, hpM = d.hp || 1;
  const e = { id, name: d.n, en: true, lv: L, mhp: Math.round((18 + L * 11) * hpM), atk: Math.round((7 + L * 2.8) * (d.atk || 1)), def: Math.round((3 + L * 1.8) * (d.def || 1)),
    agi: Math.round((4 + L * 1.1) * (d.agi || 1)), exp: Math.round((5 + L * 3) * Math.min(hpM, 6)), gold: Math.round((3 + L * 1.5) * Math.min(hpM, 6) * (d.gold == null ? 1 : d.gold)),
    art: Object.assign({}, d.art), sk: d.sk || [], st: {}, drop: d.drop, fl: 0, x: 0, y: 0 };
  e.hp = e.mhp; return e;
}
const uName = u => u.en ? u.name : CH[u.id].n;
function uAtk(u) { let a = u.en ? u.atk : gs(u, 'str') + eqv(u, 'atk'); if (u.st.atkUp) a *= 1.3; if (u.st.atkDn) a *= 0.7; return a; }
function uDef(u) { let d = u.en ? u.def : gs(u, 'def') + eqv(u, 'def'); if (u.st.defUp) d *= 1.4; return d; }
function uAgi(u) { return u.en ? u.agi : gs(u, 'agi') + eqv(u, 'agi'); }
function uMhp(u) { return u.en ? u.mhp : gs(u, 'hp'); }
const ST_NAME = { poison: '독', stun: '기절', sleep: '잠', atkDn: '약화', atkUp: '공↑', defUp: '방↑', blind: '눈멂', guard: '방어' };
let B = null;

function bmsg(text, ms) { B.msg = text; return wait(ms || 850, true); }
function ppos(i) { return { x: 610 + i * 60, y: 380 + (i % 2) * 62 }; }
function bpos(u) {
  const d = B.duel; if (d && (d.u === u || d.tg === u)) return { x: u.en ? 300 : 660, y: 250 };
  if (u.en) return { x: u.x, y: u.y - 120 * (u.art.s || 1) * 0.72 }; const p = ppos(G.party.indexOf(u)); return { x: p.x, y: p.y - 130 };
}
function bfx(u, s, col) { const p = bpos(u); B.fx.push({ x: p.x + rnd(-14, 14), y: p.y, s: String(s), col: col || '#fff', t: 0 }); }
function hurt(u, d) { u.hp = Math.max(0, u.hp - d); u.fl = 1; bfx(u, d, u.en ? '#fff' : '#ff8a70'); if (!u.en) B.shake = 8; }
function cureSt(u) { ['poison', 'stun', 'sleep', 'atkDn'].forEach(k => delete u.st[k]); }
function foes(u) { return (u.en ? G.party : B.en).filter(x => x.hp > 0); }
function friends(u) { return (u.en ? B.en : G.party).filter(x => x.hp > 0); }

async function strike(u, tg, pow, sk) {
  if (tg.hp <= 0) return;
  B.duel = { u, tg, t: 0 }; try { await wait(240, true); await strike2(u, tg, pow, sk); if (B.duel) { B.duel.out = B.duel.t; await wait(170, true); } } finally { B.duel = null; }
}
async function strike2(u, tg, pow, sk) {
  B.duel.hitT = B.duel.t;
  if (u.st.blind && Math.random() < 0.45) { B.duel.miss = 1; sfx('miss'); bfx(tg, '빗나감', '#9cf'); await wait(380, true); return; }
  let d = (uAtk(u) * pow - uDef(tg) * 0.5) * rnd(0.88, 1.12); const crit = Math.random() < 0.06;
  if (crit) d *= 1.5; if (tg.st.guard) d *= 0.5; d = Math.max(1, Math.round(d));
  sfx(crit ? 'crit' : 'hit'); hurt(tg, d); if (crit) bfx(tg, '급소!', '#fd6');
  if (tg.st.sleep) delete tg.st.sleep;
  await wait(420, true);
  if (tg.hp <= 0) { sfx('die'); await bmsg(josa(uName(tg), '이/가') + ' 쓰러졌다!', 650); return; }
  if (sk && sk.st && sk.k === 'atk' && Math.random() < (sk.chance || 1)) { if (tg.boss && sk.st === 'stun' && Math.random() < 0.6) return; tg.st[sk.st] = sk.turns || 1; bfx(tg, ST_NAME[sk.st], '#c9f'); await wait(300, true); }
}
function healU(u, amt) { const m = uMhp(u); const v = Math.min(m - u.hp, Math.round(amt)); u.hp += v; bfx(u, '+' + v, '#8f8'); }

async function doAct(u, a) {
  if (u.hp <= 0) return;
  if (u.st.stun) { delete u.st.stun; await bmsg(josa(uName(u), '은/는') + ' 몸을 가누지 못한다!', 700); return; }
  if (u.st.sleep) { u.st.sleep--; if (u.st.sleep <= 0 || Math.random() < 0.34) { delete u.st.sleep; await bmsg(josa(uName(u), '이/가') + ' 정신을 차렸다.', 600); } else { await bmsg(josa(uName(u), '은/는') + ' 꿈결을 헤맨다…', 700); return; } }
  if (a.k === 'none') return;
  if (a.k === 'guard') { u.st.guard = 1; await bmsg(josa(uName(u), '은/는') + ' 방패 뒤로 몸을 낮췄다.', 550); return; }
  let tg = a.tg;
  if (a.k === 'atk') {
    if (!tg || tg.hp <= 0) tg = pick(foes(u)); if (!tg) return;
    await bmsg(uName(u) + '의 공격!', 380); await strike(u, tg, 1); return;
  }
  if (a.k === 'item') {
    const it = IT[a.item]; if (!G.inv[a.item]) { await bmsg(josa(it.n, '이/가') + ' 남아 있지 않다!', 600); return; }
    G.inv[a.item]--; if (!G.inv[a.item]) delete G.inv[a.item];
    await bmsg(josa(uName(u), '은/는') + ' ' + josa(it.n, '을/를') + ' 썼다.', 450); sfx('heal'); applyItem(a.item, tg, true); await wait(450, true); return;
  }
  if (a.k === 'sk') {
    const sk = SK[a.sk];
    if (!u.en) { if (u.mp < sk.mp) { await bmsg('기력이 모자라다!', 600); return; } u.mp -= sk.mp; }
    await bmsg(uName(u) + '의 ' + sk.n + '!', 520);
    if (sk.magic && u.en && F.moly) { sfx('miss'); await bmsg('몰리의 흰 꽃이 주문을 흩뜨린다!', 800); return; }
    if (sk.k === 'atk') {
      if (sk.tg === 'all') { for (const t2 of foes(u)) await strike(u, t2, sk.pow, sk); }
      else { if (!tg || tg.hp <= 0) tg = pick(foes(u)); if (tg) await strike(u, tg, sk.pow, sk); }
    } else if (sk.k === 'heal') {
      sfx('heal'); const amt = sk.pow * (22 + u.lv * 7);
      if (sk.tg === 'allies') friends(u).forEach(x => healU(x, amt)); else { if (!tg || tg.hp <= 0) tg = u; healU(tg, amt); }
      await wait(450, true);
    } else if (sk.k === 'cure') {
      sfx('heal'); if (!tg || tg.hp <= 0) tg = u; cureSt(tg); healU(tg, sk.pow * (22 + u.lv * 7)); await wait(450, true);
    } else if (sk.k === 'buff') {
      sfx('buff'); friends(u).forEach(x => { sk.st.forEach(s => x.st[s] = (sk.turns || 3) + 1); bfx(x, sk.st.map(s => ST_NAME[s]).join(' '), '#fd6'); }); await wait(450, true);
    } else if (sk.k === 'debuff') {
      sfx('buff'); const ts = sk.tg === 'all' ? foes(u) : [tg && tg.hp > 0 ? tg : pick(foes(u))];
      for (const x of ts) { if (!x) continue; if (Math.random() < (sk.chance || 1) && !(x.boss && sk.st === 'sleep')) { x.st[sk.st] = (sk.turns || 2) + (sk.st === 'atkDn' ? 1 : 0); bfx(x, ST_NAME[sk.st], '#c9f'); } else bfx(x, '버텼다', '#9cf'); }
      await wait(450, true);
    }
  }
}
function applyItem(id, tg, inBattle) {
  const it = IT[id];
  if (it.revive && tg.hp <= 0) tg.hp = Math.max(1, Math.round(uMhp(tg) * it.revive));
  if (tg.hp <= 0) return false;
  if (it.heal) { const v = Math.min(uMhp(tg) - tg.hp, it.heal); tg.hp += v; if (inBattle) bfx(tg, '+' + v, '#8f8'); }
  if (it.mp) { const m = gs(tg, 'mp'); const v = Math.min(m - tg.mp, it.mp); tg.mp += v; if (inBattle) bfx(tg, '기력+' + v, '#8cf'); }
  if (it.cure) { cureSt(tg); if (inBattle) bfx(tg, '회복', '#8f8'); }
  return true;
}
function enemyAct(e) {
  let r = Math.random();
  for (const [id, p] of e.sk) { if (r < p) return { k: 'sk', sk: id, tg: pick(foes(e)) }; r -= p; }
  return { k: 'atk', tg: pick(foes(e)) };
}
async function pickEnemy() {
  const al = B.en.filter(e => e.hp > 0); if (al.length === 1) return al[0];
  const i = await menu(al.map(e => e.name), { x: 500, y: 70, w: 290, title: '누구를?', onSel: s => { B.cur = al[s]; } }); B.cur = null; return i < 0 ? null : al[i];
}
async function pickAlly(title) {
  const i = await menu(G.party.map(c => ({ t: CH[c.id].n, r: c.hp + '/' + gs(c, 'hp') })), { x: 460, y: 70, w: 330, title: title || '누구에게?' }); return i < 0 ? null : G.party[i];
}
async function chooseItem() {
  const ids = Object.keys(G.inv).filter(id => IT[id].k === 'use' && G.inv[id] > 0);
  if (!ids.length) { await say(null, '쓸 수 있는 도구가 없다.'); return null; }
  const i = await menu(ids.map(id => ({ t: IT[id].n, r: '×' + G.inv[id], d: IT[id].d })), { x: 450, y: 70, w: 340, title: '도구', desc: true, rows: 7 }); return i < 0 ? null : ids[i];
}
async function chooseAct(c, o) {
  for (;;) {
    const m = await menu(['공격', '기술', '방어', '도구', '도주'], { x: 796, y: 70, w: 154, title: CH[c.id].n });
    if (m < 0) return 'back';
    if (m === 0) { const t = await pickEnemy(); if (t) return { k: 'atk', tg: t }; }
    else if (m === 1) {
      const sks = skillsOf(c);
      const s = await menu(sks.map(id => ({ t: SK[id].n, r: '기력 ' + SK[id].mp, off: c.mp < SK[id].mp, d: SK[id].d })), { x: 460, y: 70, w: 330, desc: true, title: '기술 (기력 ' + c.mp + ')' });
      if (s < 0) continue; const sk = SK[sks[s]]; let tg = null;
      if (sk.tg === 'one') { tg = await pickEnemy(); if (!tg) continue; } else if (sk.tg === 'ally') { tg = await pickAlly(); if (!tg) continue; }
      return { k: 'sk', sk: sks[s], tg };
    }
    else if (m === 2) return { k: 'guard' };
    else if (m === 3) { const id = await chooseItem(); if (!id) continue; const tg = await pickAlly(); if (!tg) continue; return { k: 'item', item: id, tg }; }
    else return { k: 'flee' };
  }
}

async function battle(ids, o) {
  o = o || {};
  const snap = JSON.stringify({ party: G.party, inv: G.inv }); o.prev = curTrack;
  for (;;) {
    const r = await runBattle(ids, o);
    if (r !== 'lose') return r;
    music('sad');
    const c = await menu(['다시 도전한다', '타이틀로 돌아간다'], { title: '눈앞이 어두워진다…', cancel: false });
    await fadeTo(1, 300); uiPop(B); B = null;
    if (c === 0) { const s = JSON.parse(snap); G.party = s.party; G.inv = s.inv; healAll(); continue; } // 다시 도전: 전투 직전 상태 + 전원 회복
    location.reload(); await new Promise(() => {});
  }
}
async function runBattle(ids, o) {
  B = { isBattle: true, en: ids.map(mkEnemy), msg: '', fx: [], bg: o.bg || (G.map && G.map.bg) || 'field', t: 0, cur: null, act: -1, shake: 0,
    update() {}, tick(dt) { this.t += dt; this.fx.forEach(f => f.t += dt); this.fx = this.fx.filter(f => f.t < 900); if (this.duel) this.duel.t += dt; this.en.forEach(e => { if (e.fl > 0) e.fl -= dt / 260; }); G.party.forEach(c => { if (c.fl > 0) c.fl -= dt / 260; }); if (this.shake > 0) this.shake -= dt / 30; },
    draw() { drawBattle(this); } };
  const cnt = {}; B.en.forEach(e => { cnt[e.id] = (cnt[e.id] || 0) + 1; }); const seen = {};
  B.en.forEach((e, i) => { if (cnt[e.id] > 1) { seen[e.id] = (seen[e.id] || 0) + 1; e.name += ' ' + 'ABCDE'[seen[e.id] - 1]; } if (o.boss && i === 0) e.boss = true;
    const n = B.en.length; e.x = n === 1 ? 350 : 236 + i * 96 + (4 - n) * 24; e.y = n === 1 ? 420 : 380 + (i % 2) * 62; });
  G.party.forEach(c => { c.st = {}; c.fl = 0; });
  sfx('enc'); await fadeTo(1, 260, '#fff'); music(o.music || (o.boss ? 'boss' : 'battle')); ui.push(B); await fadeTo(0, 300);
  await bmsg(o.intro || (josa(EN[ids[0]].n + (ids.length > 1 ? ' 무리' : ''), '이/가') + ' 나타났다!'), 900);
  let res = null, round = 0;
  if (o.pre) await o.pre(B);
  while (!res) {
    round++;
    const alive = G.party.filter(c => c.hp > 0), acts = []; let i = 0, fled = false;
    while (i < alive.length) {
      const c = alive[i]; B.act = G.party.indexOf(c); B.msg = '';
      if (c.st.stun || c.st.sleep) { acts[i] = { k: 'none' }; i++; continue; }
      const a = await chooseAct(c, o);
      if (a === 'back') { do { i--; } while (i > 0 && (alive[i].st.stun || alive[i].st.sleep)); if (i < 0) i = 0; continue; }
      if (a.k === 'flee') {
        if (o.boss || o.noFlee) { await bmsg('여기서는 물러설 수 없다!', 700); continue; }
        if (Math.random() < 0.7) { fled = true; break; }
        await bmsg('달아날 틈이 없다!', 700); for (let j = 0; j < alive.length; j++) acts[j] = { k: 'none' }; break;
      }
      acts[i] = a; i++;
    }
    B.act = -1;
    if (fled) { await bmsg('무사히 달아났다.', 700); res = 'flee'; break; }
    const q = [];
    alive.forEach((c, j) => { const a = acts[j] || { k: 'none' }; q.push({ u: c, a, s: uAgi(c) * rnd(0.8, 1.2) + (a.k === 'guard' ? 999 : 0) }); });
    B.en.filter(e => e.hp > 0).forEach(e => q.push({ u: e, a: enemyAct(e), s: uAgi(e) * rnd(0.8, 1.2) }));
    q.sort((a, b) => b.s - a.s);
    for (const it of q) {
      if (it.u.hp <= 0) continue; await doAct(it.u, it.a);
      if (!B.en.some(e => e.hp > 0)) { res = 'win'; break; } if (!G.party.some(c => c.hp > 0)) { res = 'lose'; break; }
    }
    if (res) break;
    for (const u of [...G.party, ...B.en]) {
      if (u.hp <= 0) continue;
      if (u.st.poison) { const d = Math.max(1, Math.round(uMhp(u) * 0.06)); hurt(u, d); await bmsg(josa(uName(u), '은/는') + ' 독에 시달린다!', 500); if (--u.st.poison <= 0) delete u.st.poison; }
      for (const k of ['atkUp', 'atkDn', 'defUp', 'guard']) if (u.st[k]) { if (--u.st[k] <= 0) delete u.st[k]; }
    }
    if (!B.en.some(e => e.hp > 0)) res = 'win'; else if (!G.party.some(c => c.hp > 0)) res = 'lose';
    if (!res && o.onRound) { const r = await o.onRound(B, round); if (r) res = r; }
    if (!res && o.turns && round >= o.turns) res = 'escape';
  }
  if (res === 'win') {
    music(null); sfx('lvl');
    let exp = 0, gold = 0; const drops = [];
    B.en.forEach(e => { exp += e.exp; gold += e.gold; if (e.drop && (e.boss || Math.random() < 0.35)) drops.push(e.drop); });
    await bmsg('이겼다! 경험 ' + exp + (gold ? ', 청동 ' + gold : '') + ' 획득.', 1300);
    G.gold += gold;
    for (const d of drops) { G.inv[d] = (G.inv[d] || 0) + 1; await bmsg(josa(IT[d].n, '을/를') + ' 손에 넣었다.', 900); }
    for (const c of G.party) {
      c.exp += exp; let up = false; const before = skillsOf(c);
      while (c.lv < 30 && c.exp >= needExp(c.lv)) { c.exp -= needExp(c.lv); c.lv++; up = true; }
      if (up) { c.hp = Math.max(c.hp, Math.round(gs(c, 'hp') * 0.6)); c.mp = gs(c, 'mp'); sfx('lvl'); await bmsg(CH[c.id].n + ' 레벨 ' + c.lv + '!', 800);
        for (const s of skillsOf(c)) if (before.indexOf(s) < 0) await bmsg(CH[c.id].n + ': 기술 「' + SK[s].n + '」' + '을 익혔다!', 1000); }
    }
  }
  G.party.forEach(c => { c.st = {}; if (c.hp <= 0 && res !== 'lose') c.hp = 1; });
  if (res === 'lose') { B.msg = '모두 쓰러졌다…'; return res; }
  await fadeTo(1, 300); uiPop(B); B = null; music(o.prev); await fadeTo(0, 300);
  return res;
}

/* ---------- 전투 화면: 평소에는 양쪽 진영이 마주 서고, 공격할 때는 1대1 대결 장면으로 바뀐다 ---------- */
function unitChip(u, x, y, size) {
  if (!u.en) { ctx.drawImage(portraitImg(CH[u.id].spr), x, y, size, size); ctx.strokeStyle = '#6aa0e8'; }
  else { ctx.fillStyle = '#4a1414'; ctx.fillRect(x, y, size, size); txt(u.name[0], x + size / 2, y + size * 0.72, { size: size * 0.6, align: 'center', color: '#ffb0a0', bold: true, shadow: false }); ctx.strokeStyle = '#e06a50'; }
  ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, size - 2, size - 2);
}
function drawDuel(b) {
  const d = b.duel, c = ctx, en = d.u.en ? d.u : d.tg, pc = d.u.en ? d.tg : d.u;
  let k = Math.min(1, d.t / 200); if (d.out != null) k = Math.max(0, 1 - (d.t - d.out) / 170);
  const es = Math.min(1.5, 2.3 / (en.art.s || 1)), pe = { sw: d.u === en ? k : 0, hit: d.tg === en && en.fl > 0 ? clamp(en.fl, 0, 1) : 0 }, pp = { sw: d.u === pc ? k : 0, hit: d.tg === pc && pc.fl > 0 ? clamp(pc.fl, 0, 1) : 0 };
  const ex = 270 + (d.u === en ? k * 120 : 0), px = 690 - (d.u === pc ? k * 120 : 0);
  c.save(); if (en.hp <= 0) c.globalAlpha = clamp(en.fl, 0, 1); drawUnit(c, en, ex, 440, es, b.t, pe); c.restore();
  c.save(); if (pc.hp <= 0) c.globalAlpha = 0.35; drawUnit(c, pc, px, 440, 1.5, b.t, pp); c.restore();
  if (d.hitT != null && d.t - d.hitT < 190 && !d.miss) { const tx = d.tg === en ? 310 : 650, a = (d.t - d.hitT) / 190; c.save(); c.globalAlpha = 1 - a; c.strokeStyle = '#fff'; c.lineWidth = 9 - a * 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(tx - 80, 200 + a * 30); c.quadraticCurveTo(tx + 20, 280, tx + 70, 400 - a * 20); c.stroke(); c.strokeStyle = '#ffe28a'; c.lineWidth = 3; c.beginPath(); c.moveTo(tx - 60, 230); c.lineTo(tx + 60, 370); c.stroke(); c.restore(); }
  // 모서리 상태창
  box(646, 78, 300, 96, 0.9); drawPortrait(CH[pc.id].spr, 654, 86, 80); const mh = gs(pc, 'hp'), mm = gs(pc, 'mp');
  txt(CH[pc.id].n, 744, 108, { size: 18, bold: true }); txt('Lv' + pc.lv, 934, 108, { size: 15, align: 'right', color: '#d8c79a' });
  bar(744, 118, 120, 11, pc.hp / mh, pc.hp / mh < 0.3 ? '#e05a3a' : '#5ab85a'); txt(pc.hp + '/' + mh, 934, 129, { size: 14, align: 'right' });
  bar(744, 140, 120, 11, pc.mp / mm, '#4a8ad8'); txt(pc.mp + '/' + mm, 934, 151, { size: 14, align: 'right' });
  box(14, 478, 320, 74, 0.9); txt(en.name, 32, 508, { size: 18, bold: true, color: '#ffc8b8' }); txt('Lv' + en.lv, 322, 508, { size: 15, align: 'right', color: '#d8c79a' });
  bar(32, 520, 200, 12, en.hp / en.mhp, '#c8402a'); txt(Math.max(0, en.hp) + '/' + en.mhp, 322, 532, { size: 14, align: 'right' });
}
function drawBattle(b) {
  const c = ctx; c.save();
  if (b.shake > 0) c.translate(rnd(-b.shake, b.shake), rnd(-b.shake, b.shake) * 0.5);
  if (b.duel) drawDuel(b);
  else {
    const list = [];
    b.en.forEach(e => { if (e.hp > 0 || e.fl > 0) list.push({ y: e.y, u: e }); });
    G.party.forEach((p, i) => { const q = ppos(i); list.push({ y: q.y, u: p, x: q.x, i }); });
    list.sort((a, z) => a.y - z.y);
    for (const it of list) {
      const u = it.u; c.save();
      if (u.en) { if (u.hp <= 0) c.globalAlpha = clamp(u.fl, 0, 1); drawUnit(c, u, u.x, u.y, 0.72, b.t, { hit: u.fl > 0 ? clamp(u.fl, 0, 1) : 0 }); }
      else { if (u.hp <= 0) c.globalAlpha = 0.3; drawUnit(c, u, it.x, it.y, 0.72, b.t, { hit: u.fl > 0 ? clamp(u.fl, 0, 1) : 0, sw: u.st.guard ? 0 : 0 });
        if (b.act === it.i) txt('▼', it.x, it.y - 150 + Math.sin(b.t / 150) * 4, { size: 22, align: 'center', color: '#8ad0ff' }); }
      c.restore();
    }
    b.en.forEach(e => { if (e.hp <= 0) return; const lw = 96, ly = e.y + 20;
      txt(e.name, e.x, ly, { size: 14, align: 'center', color: b.cur === e ? '#ffe28a' : '#f4ecd8' }); bar(e.x - lw / 2, ly + 5, lw, 6, e.hp / e.mhp, '#c8402a');
      const sts = Object.keys(e.st).filter(k => ST_NAME[k]).map(k => ST_NAME[k]).join(' '); if (sts) txt(sts, e.x, ly + 28, { size: 13, align: 'center', color: '#c9a0ff' });
      if (b.cur === e) txt('▼', e.x, e.y - 150 * (e.art.s || 1) * 0.72 - 20 + Math.sin(b.t / 150) * 5, { size: 26, align: 'center', color: '#ffe28a' }); });
  }
  c.restore();
  if (b.msg) { box(190, 10, 580, 50, 0.85); txt(b.msg, W / 2, 43, { align: 'center', size: 20 }); }
  if (!b.duel) {
    G.party.forEach((p, i) => { // 왼쪽 파티 목록
      const x = 8, y = 72 + i * 92, w = 184, h = 86; box(x, y, w, h, 0.86);
      if (b.act === i) { ctx.strokeStyle = '#8ad0ff'; ctx.lineWidth = 3; rr(x + 1.5, y + 1.5, w - 3, h - 3, 7); ctx.stroke(); }
      if (p.fl > 0) { ctx.fillStyle = 'rgba(220,40,30,' + clamp(p.fl, 0, 1) * 0.45 + ')'; rr(x, y, w, h, 8); ctx.fill(); }
      ctx.globalAlpha = p.hp > 0 ? 1 : 0.4; ctx.drawImage(portraitImg(CH[p.id].spr), x + 8, y + 8, 46, 46); ctx.globalAlpha = 1;
      txt(CH[p.id].n, x + 60, y + 26, { size: 15, bold: true, color: p.hp > 0 ? '#f4ecd8' : '#8a7a7a' }); txt('Lv' + p.lv, x + 60, y + 46, { size: 13, color: '#d8c79a' });
      const sts = Object.keys(p.st).filter(k => ST_NAME[k]).map(k => ST_NAME[k]).join(' '); if (sts) txt(sts, x + w - 8, y + 46, { size: 12, align: 'right', color: '#c9a0ff' });
      const mh = gs(p, 'hp'), mm = gs(p, 'mp');
      bar(x + 10, y + 58, 76, 8, p.hp / mh, p.hp / mh < 0.3 ? '#e05a3a' : '#5ab85a'); txt(p.hp + '/' + mh, x + w - 8, y + 67, { size: 13, align: 'right' });
      bar(x + 10, y + 71, 76, 7, p.mp / mm, '#4a8ad8'); txt(p.mp + '/' + mm, x + w - 8, y + 81, { size: 12, align: 'right', color: '#a8c8f0' });
    });
    const ord = [...G.party, ...b.en].filter(u => u.hp > 0).sort((a, z) => uAgi(z) - uAgi(a)).slice(0, 8); // 아래쪽 행동 순서
    const ow = ord.length * 46 + 96; box(W / 2 - ow / 2, 540, ow, 54, 0.82); txt('행동 순서', W / 2 - ow / 2 + 14, 573, { size: 14, color: '#e2c26a' });
    ord.forEach((u, i) => unitChip(u, W / 2 - ow / 2 + 86 + i * 46, 547, 40));
  }
  b.fx.forEach(f => { ctx.globalAlpha = clamp(1.4 - f.t / 600, 0, 1); txt(f.s, f.x, f.y - f.t / 14, { size: 30, bold: true, align: 'center', color: f.col }); ctx.globalAlpha = 1; });
}