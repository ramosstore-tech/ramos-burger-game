'use strict';
/* ===== stage: Phaser 화면 (맵 · 움직이는 캐릭터 · 전투 연출). 글자와 창은 core.js의 덧그림 판(cv)에 그려 맨 위에 얹는다 ===== */
const STG = { scene: null, ovTex: null, camX: 0, camY: 0, field: { objs: [], npcs: [], pl: null, ready: false }, bt: { B: null, act: {}, objs: [] } };
const NEAREST = () => Phaser.Textures.FilterMode.NEAREST;
const ENSPR = { trojan: 'trojan', kikon: 'kikon', kikonJ: 'per', kikonC: 'eur', lotusman: 'lotus', polyphemos: 'cyclops', laes: 'giant', antiphates: 'giant', circe: 'circe', shade: 'shade', shadeW: 'achilles',
  iros: 'iros', suitor: 'suitor', suitorS: 'suitor2', melanthios: 'melanthios', eurymachos: 'eurymachos', amphinomos: 'antinoos', agelaos: 'trojan' };

function startStage(onReady) {
  new Phaser.Game({ type: Phaser.AUTO, parent: 'wrap', width: W, height: H, backgroundColor: '#000000', audio: { noAudio: true }, input: { keyboard: false },
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    fps: /[?&]bg=1/.test(location.search) ? { forceSetTimeOut: true, target: 60 } : {}, // ?bg=1: 창이 가려져 있어도 돌아가게 (검증용)
    scene: {
      preload() {
        const t = this.add.text(W / 2, H / 2, '그림을 불러오는 중…', { fontFamily: 'Malgun Gothic, sans-serif', fontSize: '22px', color: '#e2c26a' }).setOrigin(0.5);
        this.load.on('complete', () => t.destroy());
        TILE_SHEETS.forEach(n => this.load.image('TS_' + n, 'assets/tiles/' + n + '.png'));
        LPC_LAYERS.forEach(l => { for (const a in LPC_ANIMS) if (!LPC_MISSING[l + '_' + a]) this.load.image('L_' + l + '_' + a, 'assets/lpc/' + l + '/' + a + '.png'); });
      },
      create() {
        STG.scene = this; STG.ovTex = this.textures.addCanvas('overlay', cv);
        this.add.image(0, 0, 'overlay').setOrigin(0).setScrollFactor(0).setDepth(100000);
        const d = document.createElement('canvas'); d.width = d.height = 8; const g = d.getContext('2d'); g.fillStyle = '#fff'; g.beginPath(); g.arc(4, 4, 4, 0, 7); g.fill(); this.textures.addCanvas('dot', d);
        STG.spark = this.add.particles(0, 0, 'dot', { speed: { min: 120, max: 380 }, lifespan: 380, scale: { start: 1.3, end: 0 }, tint: [0xffffff, 0xffe28a, 0xff9a50], emitting: false }).setDepth(6000).setScrollFactor(0);
        STG.sparkW = this.add.particles(0, 0, 'dot', { speed: { min: 60, max: 220 }, lifespan: 320, scale: { start: 1, end: 0 }, tint: [0xffffff, 0xffe28a], emitting: false }).setDepth(900);
        if (G.map) stageBuildMap();
        onReady();
      },
      update(time) { tickFrame(time); syncField(); syncBattle(); syncSea(); STG.ovTex.refresh(); }
    } });
}

/* ---------- 필드 ---------- */
function bakeMap(c, m, f) {
  c.imageSmoothingEnabled = false;
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const ch = m.grid[y][x], vr = (x * 7 + y * 13) % 4; let u = UNDER[ch];
    if (u) { if (u === '*') u = m.base; c.drawImage(tileImg(u, vr, f), x * T, y * T, T, T); } c.drawImage(tileImg(ch, vr, f), x * T, y * T, T, T); }
  c.imageSmoothingEnabled = true; const sp = m.marks.S;
  if (sp && (!m.shipIf || m.shipIf())) drawShip(c, sp.x * T + T / 2, sp.y * T + T * 0.7, 0.95, f * 600, { oars: false, crew: false });
}
function stageBuildMap() {
  const s = STG.scene, f = STG.field; f.objs.forEach(o => o.destroy()); f.objs = []; f.npcs = []; f.pl = null; f.ready = false; const m = G.map; if (!m) return;
  ['mapA', 'mapB'].forEach((k, fr) => { if (s.textures.exists(k)) s.textures.remove(k); const c = document.createElement('canvas'); c.width = m.w * T; c.height = m.h * T; bakeMap(c.getContext('2d'), m, fr); s.textures.addCanvas(k, c).setFilter(NEAREST()); });
  f.mapA = s.add.image(0, 0, 'mapA').setOrigin(0).setDepth(0); f.mapB = s.add.image(0, 0, 'mapB').setOrigin(0).setDepth(0); f.objs.push(f.mapA, f.mapB);
  (m.npcs || []).forEach(n => { if (n.x != null && n.spr) f.npcs.push({ n, key: null, sp: null }); });
  f.pl = { key: null, sp: null }; f.ready = true; STG.snapCam = true;
}
function ensureSprite(rec, key, scale) {
  if (rec.key === key) return rec.sp; const s = STG.scene; if (rec.sp) { rec.sp.destroy(); STG.field.objs = STG.field.objs.filter(o => o !== rec.sp); }
  rec.key = key; const o = SPR[key] || SPR.sailor;
  if (o.obj) { rec.sp = s.add.image(0, 0, objTexture(key)).setOrigin(0.5, 1).setScale(3 * (scale || 1)); rec.lid = null; }
  else { rec.lid = lpcId(key, false); rec.sp = s.add.sprite(0, 0, 'lpc_' + rec.lid, 'walk_2_0').setOrigin(0.5, 0.9).setScale(1.5 * (scale || 1)); if (LPCS[rec.lid].alpha < 1) rec.sp.setAlpha(LPCS[rec.lid].alpha); }
  STG.field.objs.push(rec.sp); return rec.sp;
}
function syncField() {
  const s = STG.scene, f = STG.field, m = G.map, cam = s.cameras.main; if (!f.ready || !m) return;
  const show = G.mode !== 'sea'; f.objs.forEach(o => { if (o !== f.mapA && o !== f.mapB) o.visible = show; });
  const fr = Math.floor(G.time / 480) % 2; f.mapA.visible = show && fr === 0; f.mapB.visible = show && fr === 1; if (!show) return;
  const p = G.pl, v = DIRS[p.dir], fx = p.x + (p.mv ? v[0] * p.t : 0), fy = p.y + (p.mv ? v[1] * p.t : 0);
  for (const r of f.npcs) { const n = r.n, key = typeof n.spr === 'function' ? n.spr() : n.spr, sp = ensureSprite(r, key, n.scale);
    sp.visible = npcVisible(n); sp.setPosition(n.x * T + T / 2, n.y * T + T - 4).setDepth(10 + n.y * T);
    if (r.lid) sp.setFrame(LPCS[r.lid].sleep ? 'hurt_0_5' : 'walk_' + DIRI[n.dir || 'down'] + '_0'); }
  const ps = ensureSprite(f.pl, F.beggar ? 'beggar' : 'ody'); ps.visible = !B; ps.setPosition(fx * T + T / 2, fy * T + T - 4).setDepth(11 + fy * T);
  if (p.mv) ps.play(f.pl.lid + '_walk_' + DIRI[p.dir], true); else { ps.anims.stop(); ps.setFrame('walk_' + DIRI[p.dir] + '_0'); }
  let tx = fx, ty = fy; if (B && B.tac && B.camT) { tx = B.camT.x; ty = B.camT.y; }
  let cx = tx * T + T / 2 - W / 2, cy = ty * T + T / 2 - H / 2;
  cx = m.w * T <= W ? (m.w * T - W) / 2 : clamp(cx, 0, m.w * T - W); cy = m.h * T <= H ? (m.h * T - H) / 2 : clamp(cy, 0, m.h * T - H);
  if (STG.snapCam || !(B && B.tac)) { STG.camX = cx; STG.camY = cy; STG.snapCam = false; } else { STG.camX += (cx - STG.camX) * 0.14; STG.camY += (cy - STG.camY) * 0.14; }
  cam.setScroll(Math.round(STG.camX), Math.round(STG.camY));
}
function drawFieldHud() {
  const m = G.map, c = ctx; if (!m) return;
  if (m.dark) { const p = G.pl, v = DIRS[p.dir], x = (p.x + (p.mv ? v[0] * p.t : 0)) * T + T / 2 - STG.camX, y = (p.y + (p.mv ? v[1] * p.t : 0)) * T + T / 2 - STG.camY; const g = c.createRadialGradient(x, y, 60, x, y, 330); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.88)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  if (m.tint) { c.fillStyle = m.tint; c.fillRect(0, 0, W, H); }
  if (G.banner) { const b = G.banner; b.t += 16; c.globalAlpha = clamp(Math.min(b.t / 400, (2600 - b.t) / 500), 0, 1); box(W / 2 - 170, 22, 340, 50, 0.8); txt(b.s, W / 2, 55, { align: 'center', font: SERIF, size: 23, color: '#f3d98a' }); c.globalAlpha = 1; if (b.t > 2600) G.banner = null; }
}

/* ---------- 전투 연출: 맵 위의 부대 + 공격 순간의 1대1 대결 장면 ---------- */
const _battleBg = battleBg;
function syncBattle() {
  const s = STG.scene, bt = STG.bt;
  if (bt.B && bt.B !== B) { bt.objs.forEach(o => o.destroy()); bt.objs = []; bt.act = {}; bt.B = null; }
  if (!B) return;
  if (!bt.B) { bt.B = B; if (s.textures.exists('duelbg')) s.textures.remove('duelbg');
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); _battleBg(g, B.bg, 0);
    g.fillStyle = 'rgba(8,6,16,.38)'; g.fillRect(0, 0, W, H); const gr = g.createRadialGradient(480, 450, 40, 480, 450, 460); gr.addColorStop(0, 'rgba(120,96,70,.95)'); gr.addColorStop(0.75, 'rgba(70,52,40,.95)'); gr.addColorStop(1, 'rgba(30,20,16,0)');
    g.fillStyle = gr; g.beginPath(); g.ellipse(480, 452, 440, 62, 0, 0, 7); g.fill();
    s.textures.addCanvas('duelbg', c); bt.bg = s.add.image(0, 0, 'duelbg').setOrigin(0).setScrollFactor(0).setDepth(5000); bt.objs.push(bt.bg); }
  const d = B.duel; bt.bg.visible = !!d;
  [...B.en, ...G.party].forEach(u => {
    const id = u.en ? 'e' + B.en.indexOf(u) : 'p' + u.id; let a = bt.act[id];
    if (!a) { a = bt.act[id] = { pfl: 0 }; const beastly = u.en && !ENSPR[u.id];
      if (beastly) { a.sp = s.add.image(0, 0, beastTexture(u)).setOrigin(0.5, u.art.k === 'scylla' ? 0.94 : 0.9); a.beast = u.art.k === 'scylla' ? 2 : 1; }
      else { a.lid = lpcId(u.en ? ENSPR[u.id] : (u.id === 'ody' && F.beggar ? 'beggar' : CH[u.id].spr), true); a.sp = s.add.sprite(0, 0, 'lpc_' + a.lid, 'walk_2_0').setOrigin(0.5, 0.9); }
      bt.objs.push(a.sp); }
    const sp = a.sp, sz = u.en ? Math.min(u.art.s || 1, 1.6) : 1, inDuel = d && (d.u === u || d.tg === u);
    let dir = u.dir || 'down', moving = false;
    if (d) {
      sp.visible = !!inDuel; if (!inDuel) return;
      let k = Math.min(1, d.t / 200); if (d.out != null) k = Math.max(0, 1 - (d.t - d.out) / 170);
      const lunge = d.u === u ? k * 120 : 0, x = u.en ? 270 + lunge : 690 - lunge; dir = u.en ? 'right' : 'left';
      sp.setScrollFactor(0).setDepth(5001 + (d.u === u ? 1 : 0)).setPosition(x - (u.fl > 0 && d.tg === u ? (u.en ? 1 : -1) * 16 * clamp(u.fl, 0, 1) : 0), 446);
      sp.setScale(a.beast === 2 ? 1 : a.beast ? 1.25 : 3.5 * Math.min(sz, 1.45));
      if (d.u === u && a.duel !== d) { a.duel = d; if (a.lid) sp.play(a.lid + '_' + (LPCS[a.lid].spear ? 'thrust' : 'slash') + '_' + DIRI[dir]); }
    } else {
      sp.visible = true; const px = u.tx * T + T / 2, py = u.ty * T + T - 4;
      if (a.x == null || u.snap) { a.x = px; a.y = py; u.snap = 0; } else { const dx = px - a.x, dy = py - a.y, dl = Math.hypot(dx, dy); if (dl > 2) { const st = Math.min(dl, 7); a.x += dx / dl * st; a.y += dy / dl * st; moving = true; } else { a.x = px; a.y = py; } }
      sp.setScrollFactor(1).setDepth(12 + a.y).setPosition(a.x, a.y).setScale(a.beast === 2 ? 0.5 : a.beast ? 0.46 * sz : 1.5 * sz);
    }
    if (a.beast) sp.setFlipX(!d && dir === 'left'); if (a.beast === 1 && !d) sp.y += Math.sin(G.time / 300 + u.tx) * 1.5;
    if (a.lid) {
      if (u.hp <= 0) { sp.anims.stop(); sp.setFrame('hurt_0_5'); }
      else if (moving) sp.play(a.lid + '_walk_' + DIRI[dir], true);
      else if (!(sp.anims.isPlaying && sp.anims.currentAnim && !/_walk_/.test(sp.anims.currentAnim.key))) { sp.anims.stop(); sp.setFrame('walk_' + DIRI[dir] + '_0'); }
    }
    const baseA = a.lid ? LPCS[a.lid].alpha : 1;
    sp.setAlpha(u.hp <= 0 ? (u.en ? clamp(u.fl, 0, 1) : 0.75) : baseA); if (u.hp <= 0 && u.en && u.fl <= 0) sp.visible = false;
    if (u.fl > 0.55 && u.hp > 0) sp.setTintFill(0xffffff); else if (!u.en && u.done && B.phase === 'player' && !d) sp.setTint(0x8a8aa8); else sp.clearTint();
    if (u.fl > a.pfl + 0.3) { s.cameras.main.shake(150, 0.008); if (d) STG.spark.explode(18, sp.x, 330); else STG.sparkW.explode(10, a.x, a.y - 40); }
    a.pfl = Math.max(0, u.fl);
  });
}
