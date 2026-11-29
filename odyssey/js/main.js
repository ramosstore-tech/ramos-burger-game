'use strict';
/* ===== main: 타이틀 · 메인 루프 ===== */
function drawCine() {
  const c = G.cine, t = G.time - c.t0; ctx.save();
  const z = 1 + Math.min(t / 30000, 1) * 0.07; ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  P[c.p](ctx, t, c.o); ctx.restore();
  if (c.o.noBars) return;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, 40);
  const g = ctx.createLinearGradient(0, H - 190, 0, H - 120); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.92)'); ctx.fillStyle = g; ctx.fillRect(0, H - 190, W, 70);
  ctx.fillStyle = 'rgba(0,0,0,.92)'; ctx.fillRect(0, H - 120, W, 120);
}
let lastTs = 0;
function tickFrame(ts) {
  const dt = clamp((ts - lastTs) || 16, 1, 50); lastTs = ts; G.time += dt;
  const topc = ui[ui.length - 1];
  if (tap && !(topc && topc.wantsTap)) pressed.ok = true;
  const skipNow = pressed.ok && topc && topc.isBattle;
  for (let i = timers.length - 1; i >= 0; i--) { const tm = timers[i]; tm.t -= dt; if (tm.skip && skipNow) tm.t = Math.min(tm.t, 60); if (tm.t <= 0) { timers.splice(i, 1); tm.res(); } }
  if (G.fadeA) { const a = G.fadeA; a.t += dt; const k = Math.min(1, a.t / a.dur); G.fade = a.from + (a.to - a.from) * k; if (k >= 1) { G.fadeA = null; a.res(); } }
  if (topc) { if (topc.update) topc.update(dt); }
  else if (G.mode === 'field' && !G.busy && !G.fadeA) fieldUpdate(dt);
  for (const c of ui.slice()) if (c.tick) c.tick(dt);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  ctx.clearRect(0, 0, W, H);
  if (B) { /* 전투는 Phaser가 그린다 */ } else if (G.cine) drawCine(); else if (G.mode === 'field') drawFieldHud(); else if (G.mode === 'sea') drawSeaHud(); else { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }
  for (const c of ui.slice()) if (c.draw) c.draw();
  if (G.fade > 0) { ctx.globalAlpha = clamp(G.fade, 0, 1); ctx.fillStyle = G.fadeCol || '#000'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  for (const k in pressed) pressed[k] = false; tap = null;
}
async function titleScreen() {
  G.mode = 'cine'; G.cine = { p: 'sea', o: { sky: 'dusk', sail: 1, ships: 4, island: 1, noBars: 1 }, t0: G.time }; music('title');
  let cleared = false; try { cleared = !!localStorage.getItem('odysseia_rpg_clear'); } catch (e) {}
  const deco = { draw() {
    ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(0, 0, W, H);
    txt('호메로스의 서사시에서', W / 2, 104, { font: SERIF, size: 22, align: 'center', color: '#e2c26a' });
    txt('오디세이아', W / 2, 190, { font: SERIF, size: 86, align: 'center', bold: true, color: '#f8efd6' });
    ctx.fillStyle = '#c9a14a'; ctx.fillRect(W / 2 - 190, 212, 380, 2);
    txt('귀 향 의   노 래', W / 2, 256, { font: SERIF, size: 30, align: 'center', color: '#e2c26a' });
    if (cleared) txt('★ 귀향을 이루었다', W / 2, 292, { size: 16, align: 'center', color: '#f3d98a' });
    txt('방향키·Z·X  /  화면 버튼  ·  M: 소리', W / 2, H - 18, { size: 14, align: 'center', color: 'rgba(244,236,216,.6)' });
  } };
  ui.push(deco); await fadeTo(0, 900);
  for (;;) {
    const has = [0, 1, 2, 3].some(s => readSave(s));
    const c = await menu([{ t: '새 여정' }, { t: '이어하기', off: !has }], { cancel: false, y: 400, w: 230 });
    if (c === 0) { uiPop(deco); await fadeTo(1, 600); await newGame(); return; }
    const labels = [0, 1, 2, 3].map(saveLabel); labels.forEach(l => { if (l.empty) l.off = true; });
    const s = await menu(labels, { x: 170, y: 330, w: 620, title: '어느 기록에서 이어 갈까?' }); if (s < 0) continue;
    const d = readSave(s); uiPop(deco); await fadeTo(1, 500); applySave(d); music(G.map.music || 'field'); G.banner = { s: G.map.name, t: 0 }; await fadeTo(0, 500); return;
  }
}
(function boot() {
  loadArtOverrides();
  const m = /[?&]ch=(\d+)/.exec(location.search);
  startStage(() => { if (m && +m[1] < CHS.length) run(() => debugStart(+m[1])); else run(titleScreen); });
})();
