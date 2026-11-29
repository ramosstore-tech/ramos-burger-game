'use strict';
/* ===== sea: 해도 위에서 배를 직접 모는 항해 (바람 · 날짜 · 보급) ===== */
const SEA = { on: false, objs: [] };
const SEA_SCALE = 2;
const SEA_VIA = { 3: [[700, 250, '에게 해 남쪽'], 2] }; // 목적지 번호: 먼저 들러 돌아가야 하는 곳(말레아 곶을 돌아 남쪽으로)
function seaIsLand(x, y) { const d = SEA.px; if (!d) return false; const cx = Math.floor(x / SEA_SCALE), cy = Math.floor(y / SEA_SCALE); if (cx < 0 || cy < 0 || cx >= W || cy >= H) return true; const i = (cy * W + cx) * 4; return d[i] < 0xd0 && d[i + 2] < 0x8c && d[i] > 0xa0; }
async function resupply() {
  const need = 30 - (G.sup || 0); if (need <= 0) { await say('보급 담당', '물과 식량은 가득 실었습니다. 서른 날은 버팁니다.'); return; }
  const cost = need * 2;
  if ((await choice(['채운다 (청동 ' + Math.min(cost, G.gold) + ')', '그만둔다'], '보급 ' + (G.sup || 0) + '일분 → 30일분')) !== 0) return;
  const days = Math.min(need, Math.floor(G.gold / 2)); G.gold -= days * 2; G.sup = (G.sup || 0) + days; sfx('get');
  await say('보급 담당', days < need ? '청동이 모자라 ' + days + '일분만 실었습니다.' : '물 항아리와 보릿자루를 가득 실었습니다.');
}
async function voyage(to, lines) {
  const s = STG.scene, from = CHART[Math.min(G.seaAt || 0, to - 1)] || CHART[0], dest = CHART[to];
  await fadeTo(1, 450); G.cine = null; G.mode = 'sea';
  // 해도 굽기: 코드로 그린 양피지 지도를 두 배로 펼친다
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); P.chart(g, 0, { at: -1 }); SEA.px = g.getImageData(0, 0, W, H).data;
  g.fillStyle = 'rgba(40,90,150,.16)'; g.fillRect(0, 0, W, H);
  if (s.textures.exists('seachart')) s.textures.remove('seachart'); s.textures.addCanvas('seachart', c);
  const sc = document.createElement('canvas'); sc.width = 120; sc.height = 90; drawShip(sc.getContext('2d'), 60, 70, 0.36, 0, { sail: 1, oars: false, crew: false });
  if (s.textures.exists('seaship')) s.textures.remove('seaship'); s.textures.addCanvas('seaship', sc);
  SEA.objs = [s.add.image(0, 0, 'seachart').setOrigin(0).setScale(SEA_SCALE).setDepth(3000)];
  SEA.ship = s.add.image(0, 0, 'seaship').setOrigin(0.5, 0.78).setDepth(3002); SEA.objs.push(SEA.ship);
  SEA.wake = s.add.particles(0, 0, 'dot', { speed: 12, lifespan: 900, scale: { start: 0.9, end: 0 }, alpha: { start: 0.7, end: 0 }, frequency: 90, tint: 0xffffff }).setDepth(3001); SEA.objs.push(SEA.wake);
  Object.assign(SEA, { on: true, x: from[0] * SEA_SCALE, y: from[1] * SEA_SCALE, dx: dest[0] * SEA_SCALE, dy: dest[1] * SEA_SCALE, name: dest[2], day: 0, dayT: 0, wind: Math.random() * 6.28, windT: 0, face: 1, msg: '', msgT: 0, arrived: null, t: 0, ctrl: false, blockT: 0, via: (G.seaAt || 0) >= 2 ? [] : (SEA_VIA[to] || []).map(i => Array.isArray(i) ? i : CHART[i]) });
  syncSea(); music('field'); await fadeTo(0, 700);
  if (lines && lines.length) await narr(lines);
  SEA.msg = SEA.via.length ? '육지는 지나갈 수 없다. 붉은 표시를 따라 곶을 돌아 나가자.' : '방향키(십자 버튼)로 배를 몰아 ' + dest[2] + ' 쪽 붉은 표시까지 가세요.'; SEA.msgT = 5200; SEA.ctrl = true;
  await new Promise(res => { SEA.arrived = res; });
  SEA.ctrl = false; sfx('get'); SEA.msg = dest[2] + '에 닿았다. (' + SEA.day + '일 항해)'; SEA.msgT = 99999; await wait(1300);
  G.seaAt = to; await fadeTo(1, 500); SEA.on = false; SEA.objs.forEach(o => o.destroy()); SEA.objs = []; G.mode = 'cine'; s.cameras.main.setScroll(0, 0);
}
function syncSea() {
  if (!SEA.on) return; const s = STG.scene, cam = s.cameras.main, dt = 16; SEA.t += dt;
  if (SEA.ctrl && !ui.length) {
    let vx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), vy = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
    if (vx || vy) {
      const l = Math.hypot(vx, vy); vx /= l; vy /= l; const along = vx * Math.cos(SEA.wind) + vy * Math.sin(SEA.wind), sp = 2.1 * (1 + along * 0.45) * (G.sup > 0 ? 1 : 0.6);
      const nx = SEA.x + vx * sp, ny = SEA.y + vy * sp;
      if (!seaIsLand(nx, ny) || seaIsLand(SEA.x, SEA.y)) { SEA.x = clamp(nx, 20, W * SEA_SCALE - 20); SEA.y = clamp(ny, 20, H * SEA_SCALE - 20); }
      else if (!seaIsLand(nx, SEA.y)) SEA.x = nx; else if (!seaIsLand(SEA.x, ny)) SEA.y = ny;
      else if (Math.hypot(SEA.x - SEA.dx, SEA.y - SEA.dy) < 130 && SEA.arrived) { const r = SEA.arrived; SEA.arrived = null; r(); } // 목적지 해안에 배를 댔다
      else if ((SEA.blockT += dt) > 900 && SEA.msgT <= 0) { SEA.blockT = 0; SEA.msg = '육지에 막혔다. 해안을 따라 돌아가자.'; SEA.msgT = 2200; }
      if (vx) SEA.face = vx > 0 ? 1 : -1; SEA.dayT += dt;
      if (SEA.dayT > 2400) { SEA.dayT = 0; SEA.day++; G.play += 2400;
        if (G.sup > 0) { G.sup--; if (G.sup === 5) { SEA.msg = '보급이 닷새분밖에 남지 않았다.'; SEA.msgT = 3000; } }
        else { G.party.forEach(c => { c.hp = Math.max(1, c.hp - Math.ceil(gs(c, 'hp') * 0.08)); }); SEA.msg = '물과 식량이 떨어졌다! 선원들이 지쳐 간다.'; SEA.msgT = 2600; sfx('no'); }
        if (Math.random() < 0.12) { SEA.wind = Math.random() * 6.28; SEA.msg = '바람이 바뀌었다.'; SEA.msgT = 2000; }
        else if (Math.random() < 0.06) { sfx('thunder'); cam.shake(500, 0.01); const a = Math.random() * 6.28, px = SEA.x + Math.cos(a) * 70, py = SEA.y + Math.sin(a) * 70; if (!seaIsLand(px, py)) { SEA.x = clamp(px, 20, W * 2 - 20); SEA.y = clamp(py, 20, H * 2 - 20); } G.sup = Math.max(0, G.sup - 1); SEA.msg = '돌풍이다! 배가 밀려나고 물 항아리 하나가 깨졌다.'; SEA.msgT = 2800; }
      }
    }
    if (SEA.via.length && Math.hypot(SEA.x - SEA.via[0][0] * SEA_SCALE, SEA.y - SEA.via[0][1] * SEA_SCALE) < 120) { const v = SEA.via.shift(); SEA.msg = (SEA.via[0] ? SEA.via[0][2] : SEA.name) + ' 쪽으로 뱃머리를 돌린다.'; SEA.msgT = 3200; sfx('sel'); }
    if (Math.hypot(SEA.x - SEA.dx, SEA.y - SEA.dy) < 56 && SEA.arrived) { const r = SEA.arrived; SEA.arrived = null; r(); }
  }
  if (SEA.msgT > 0) SEA.msgT -= dt;
  SEA.ship.setPosition(SEA.x, SEA.y + Math.sin(SEA.t / 400) * 2).setFlipX(SEA.face < 0).setRotation(Math.sin(SEA.t / 600) * 0.04); SEA.wake.setPosition(SEA.x - SEA.face * 16, SEA.y + 2);
  STG.camX = clamp(SEA.x - W / 2, 0, W * SEA_SCALE - W); STG.camY = clamp(SEA.y - H / 2, 0, H * SEA_SCALE - H); cam.setScroll(Math.round(STG.camX), Math.round(STG.camY));
}
function drawSeaHud() {
  if (!SEA.on) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); return; }
  const c = ctx, vv = SEA.via && SEA.via[0], gx = vv ? vv[0] * SEA_SCALE : SEA.dx, gy = vv ? vv[1] * SEA_SCALE : SEA.dy, gname = vv ? vv[2] : SEA.name, x = gx - STG.camX, y = gy - STG.camY, p = 14 + Math.sin(SEA.t / 200) * 5;
  CHART.forEach((n, i) => { if (i > (G.seaAt || 0) && n !== vv && n !== CHART.find(q => q[0] * 2 === SEA.dx && q[1] * 2 === SEA.dy)) return; const nx = n[0] * 2 - STG.camX, ny = n[1] * 2 - STG.camY; if (nx < -50 || ny < -30 || nx > W + 50 || ny > H + 30) return; c.fillStyle = '#5a2a1a'; c.beginPath(); c.arc(nx, ny, 5, 0, 7); c.fill(); txt(n[2], nx + 10, ny - 8, { size: 17, font: SERIF, color: '#3a2410', shadow: false, bold: true }); });
  c.strokeStyle = '#c8301a'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, p + 10, 0, 7); c.stroke(); c.fillStyle = 'rgba(200,48,26,.35)'; c.beginPath(); c.arc(x, y, p, 0, 7); c.fill();
  if (x < 0 || y < 0 || x > W || y > H) { const a = Math.atan2(gy - SEA.y, gx - SEA.x), ex = W / 2 + Math.cos(a) * 230, ey = H / 2 + Math.sin(a) * 200; c.save(); c.translate(ex, ey); c.rotate(a); c.fillStyle = '#c8301a'; c.beginPath(); c.moveTo(22, 0); c.lineTo(-10, -12); c.lineTo(-10, 12); c.fill(); c.restore(); txt(gname, ex, ey - 20, { size: 15, align: 'center', color: '#fff0d0' }); }
  box(8, 8, 300, 84, 0.85); txt('항해 ' + SEA.day + '일째', 24, 38, { size: 19, bold: true, color: '#e2c26a' }); txt('목적지: ' + SEA.name, 24, 62, { size: 16 });
  txt('보급 ' + (G.sup || 0) + '일분', 24, 82, { size: 15, color: G.sup > 5 ? '#bfe4bf' : '#ff9a8a' }); txt('남은 거리 ' + Math.round(Math.hypot(SEA.x - SEA.dx, SEA.y - SEA.dy) / 10), 150, 82, { size: 15, color: '#d8c79a' });
  box(W - 118, 8, 110, 110, 0.85); txt('바람', W - 63, 32, { size: 15, align: 'center', color: '#e2c26a' }); c.save(); c.translate(W - 63, 74); c.rotate(SEA.wind); c.strokeStyle = '#bfe4ff'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-24, 0); c.lineTo(22, 0); c.moveTo(22, 0); c.lineTo(10, -9); c.moveTo(22, 0); c.lineTo(10, 9); c.stroke(); c.restore();
  if (SEA.msgT > 0 && SEA.msg) { box(170, H - 76, 620, 54, 0.85); txt(SEA.msg, W / 2, H - 42, { size: 18, align: 'center' }); }
}
