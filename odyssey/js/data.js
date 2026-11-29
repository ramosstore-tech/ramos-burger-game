'use strict';
/* ===== data: 인물 · 기술 · 도구 · 적 ===== */
const CHN = [['서장', '불타는 일리오스'], ['제1장', '키코네스의 땅'], ['제2장', '연꽃 먹는 사람들'], ['제3장', '외눈 거인의 동굴'], ['제4장', '바람의 왕 아이올로스'],
  ['제5장', '식인 거인의 항구'], ['제6장', '마녀 키르케의 섬'], ['제7장', '저승으로 가는 길'], ['제8장', '세이렌과 두 괴물'], ['제9장', '태양신의 소'],
  ['제10장', '칼립소와 파이아케스'], ['제11장', '이타카']];
const MINLV = [1, 2, 4, 5, 7, 8, 9, 11, 13, 13, 14, 15];

const CH = {
  ody: { n: '오디세우스', spr: 'ody', g: { hp: [46, 9], mp: [14, 3], str: [9, 2.2], def: [5, 1.6], agi: [8, 1.3] }, sk: [[1, 'stab'], [3, 'metis'], [5, 'rally'], [8, 'bow'], [11, 'athena'], [14, 'wrath']] },
  eur: { n: '에우릴로코스', spr: 'eur', g: { hp: [52, 10], mp: [8, 2], str: [10, 2.3], def: [6, 1.7], agi: [5, 1] }, sk: [[1, 'bash'], [6, 'warcry'], [10, 'cleave']] },
  pol: { n: '폴리테스', spr: 'pol', g: { hp: [38, 7.5], mp: [18, 4], str: [6, 1.7], def: [4, 1.4], agi: [7, 1.3] }, sk: [[1, 'bind'], [4, 'song'], [7, 'cure'], [10, 'paean']] },
  per: { n: '페리메데스', spr: 'per', g: { hp: [42, 8], mp: [10, 2.5], str: [8, 2.1], def: [5, 1.5], agi: [9, 1.5] }, sk: [[1, 'javelin'], [6, 'volley'], [9, 'pin']] },
  tel: { n: '텔레마코스', spr: 'tel', g: { hp: [42, 8.5], mp: [10, 2.6], str: [8, 2.15], def: [5, 1.5], agi: [9, 1.5] }, sk: [[1, 'javelin'], [1, 'twin'], [1, 'warcry']] },
  eum: { n: '에우마이오스', spr: 'eum', g: { hp: [50, 9.5], mp: [14, 3], str: [7, 1.9], def: [7, 1.8], agi: [5, 1] }, sk: [[1, 'bind'], [1, 'cure'], [1, 'guardall']] },
  phi: { n: '필로이티오스', spr: 'phi', g: { hp: [52, 10], mp: [8, 2], str: [10, 2.3], def: [6, 1.6], agi: [6, 1.1] }, sk: [[1, 'bash'], [1, 'cleave']] }
};
// 대화창 초상(도트)을 이름으로 찾는다
const NAME_SPR = { '오디세우스': 'ody', '에우릴로코스': 'eur', '폴리테스': 'pol', '페리메데스': 'per', '선원': 'sailor', '보급 담당': 'sailor', '엘페노르': 'sailor', '트로이 병사': 'trojan',
  '키코네스 전사': 'kikon', '키코네스 족장': 'kikon', '마론': 'maron', '연꽃 먹는 사람': 'lotus', '폴리페모스': 'cyclops', '아이올로스': 'aiolos', '왕자': 'prince', '공주': 'girl', '소녀': 'girl',
  '안티파테스': 'giant', '키르케': 'circe', '님프': 'nymph', '헤르메스': 'hermes', '엘페노르의 혼백': 'elpenor', '테이레시아스': 'teiresias', '안티클레이아': 'mother', '아킬레우스': 'achilles',
  '아가멤논': 'agamemnon', '아이아스': 'aias', '칼립소': 'calypso', '나우시카': 'nausicaa', '시녀': 'girl', '알키노오스': 'alkinoos', '아레테': 'arete', '데모도코스': 'bard', '에우리알로스': 'youth',
  '아테나': 'athena', '양치기 소년': 'boy', '에우마이오스': 'eum', '텔레마코스': 'tel', '필로이티오스': 'phi', '구혼자': 'suitor', '안티노오스': 'antinoos', '에우리마코스': 'eurymachos',
  '멜란티오스': 'melanthios', '이로스': 'iros', '페넬로페': 'penelope', '에우리클레이아': 'eurykleia', '람페티에': 'nymph', '레우코테아': 'nymph', '집사': 'prince' };

/* k: atk(공격) heal(회복) buff debuff cure / tg: one all ally allies self */
const SK = {
  stab: { n: '급소 찌르기', mp: 4, k: 'atk', pow: 1.7, tg: 'one', d: '빈틈을 노려 적 하나에게 큰 피해' },
  metis: { n: '기만책', mp: 5, k: 'debuff', st: 'atkDn', turns: 3, tg: 'all', d: '꾀로 적 전체의 공격을 3턴 약화' },
  rally: { n: '격려의 말', mp: 7, k: 'heal', pow: 0.6, tg: 'allies', d: '동료 전원의 체력을 조금 회복' },
  bow: { n: '강궁 연사', mp: 9, k: 'atk', pow: 0.95, tg: 'all', d: '활로 적 전체를 쏜다' },
  athena: { n: '아테나의 가호', mp: 14, k: 'buff', st: ['atkUp', 'defUp'], turns: 3, tg: 'allies', d: '전원의 공격과 방어를 3턴 강화' },
  wrath: { n: '귀향의 일념', mp: 18, k: 'atk', pow: 2.9, tg: 'one', d: '집으로 돌아가겠다는 일념의 일격' },
  bash: { n: '방패 치기', mp: 4, k: 'atk', pow: 1.2, tg: 'one', st: 'stun', chance: 0.5, d: '적 하나를 치고 가끔 기절시킨다' },
  warcry: { n: '함성', mp: 6, k: 'buff', st: ['atkUp'], turns: 3, tg: 'allies', d: '전원의 공격을 3턴 강화' },
  cleave: { n: '내려찍기', mp: 8, k: 'atk', pow: 2.2, tg: 'one', d: '온 힘을 실은 일격' },
  bind: { n: '상처 싸매기', mp: 4, k: 'heal', pow: 1.0, tg: 'ally', d: '동료 하나의 체력을 회복' },
  song: { n: '뱃노래', mp: 6, k: 'buff', st: ['defUp'], turns: 3, tg: 'allies', d: '전원의 방어를 3턴 강화' },
  cure: { n: '약초 찜질', mp: 4, k: 'cure', pow: 0.5, tg: 'ally', d: '독·기절·잠·약화를 고치고 조금 회복' },
  paean: { n: '파이안', mp: 12, k: 'heal', pow: 1.0, tg: 'allies', d: '치유의 노래. 전원 회복' },
  javelin: { n: '투창', mp: 3, k: 'atk', pow: 1.45, tg: 'one', d: '창을 던져 적 하나에게 피해' },
  volley: { n: '창 세례', mp: 8, k: 'atk', pow: 0.85, tg: 'all', d: '적 전체에 창을 퍼붓는다' },
  pin: { n: '발 묶기', mp: 6, k: 'atk', pow: 1.0, tg: 'one', st: 'stun', chance: 0.75, d: '다리를 노려 기절시킨다' },
  twin: { n: '쌍창', mp: 6, k: 'atk', pow: 2.0, tg: 'one', d: '두 자루 창으로 연달아 찌른다' },
  guardall: { n: '충직한 방패', mp: 8, k: 'buff', st: ['defUp'], turns: 3, tg: 'allies', d: '전원의 방어를 3턴 강화' },
  // 적 전용
  e_rock: { n: '바위 던지기', k: 'atk', pow: 0.8, tg: 'all' },
  e_smash: { n: '내리치기', k: 'atk', pow: 1.6, tg: 'one' },
  e_volley: { n: '투창 세례', k: 'atk', pow: 0.7, tg: 'all' },
  e_poison: { n: '독니', k: 'atk', pow: 0.8, tg: 'one', st: 'poison', chance: 0.7, turns: 3 },
  e_lotus: { n: '연꽃 향기', k: 'debuff', st: 'sleep', turns: 2, tg: 'one', chance: 0.6 },
  e_spell: { n: '변신의 주문', k: 'debuff', st: 'sleep', turns: 2, tg: 'all', chance: 0.7, magic: 1 },
  e_charm: { n: '홀리는 눈길', k: 'debuff', st: 'atkDn', turns: 3, tg: 'all', magic: 1 },
  e_wail: { n: '망자의 통곡', k: 'debuff', st: 'atkDn', turns: 2, tg: 'all' },
  e_chill: { n: '저승의 냉기', k: 'atk', pow: 1.3, tg: 'one' },
  e_bite: { n: '여섯 아가리', k: 'atk', pow: 0.9, tg: 'all' },
  e_stool: { n: '발판 던지기', k: 'atk', pow: 1.3, tg: 'one', st: 'stun', chance: 0.3 }
};

/* k: use(소모품) w(무기) a(방어구) c(장신구) key(이야기 도구) / p: 값(청동) */
const IT = {
  bread: { n: '보리빵', k: 'use', heal: 45, p: 8, d: '체력 45 회복. 뱃사람의 기본 식량' },
  cheese: { n: '염소젖 치즈', k: 'use', heal: 100, p: 22, d: '체력 100 회복' },
  wine: { n: '꿀 섞은 포도주', k: 'use', heal: 240, p: 50, d: '체력 240 회복. 물을 타서 마신다' },
  fig: { n: '말린 무화과', k: 'use', mp: 20, p: 16, d: '기력 20 회복' },
  honey: { n: '꿀과자', k: 'use', mp: 50, p: 42, d: '기력 50 회복' },
  oil: { n: '올리브유', k: 'use', cure: 1, p: 12, d: '독·기절·잠·약화를 고친다' },
  herb: { n: '약초', k: 'use', revive: 0.5, p: 60, d: '쓰러진 동료를 체력 절반으로 일으킨다' },
  ambro: { n: '암브로시아', k: 'use', revive: 1, heal: 9999, mp: 999, p: 0, d: '신들의 음식. 쓰러진 자도 완전히 회복' },
  dagger: { n: '청동 단검', k: 'w', atk: 3, p: 20, d: '공격 +3' },
  sword1: { n: '청동 장검', k: 'w', atk: 6, p: 60, d: '공격 +6' },
  spear1: { n: '물푸레 창', k: 'w', atk: 9, p: 130, d: '공격 +9. 물푸레나무 자루' },
  sword2: { n: '은못 박은 검', k: 'w', atk: 13, p: 260, d: '공격 +13. 손잡이에 은못을 박았다' },
  spear2: { n: '청동날 장창', k: 'w', atk: 17, p: 420, d: '공격 +17' },
  sword3: { n: '파이아케스의 검', k: 'w', atk: 22, p: 0, d: '공격 +22. 은 손잡이에 상아 칼집' },
  bowE: { n: '에우리토스의 활', k: 'w', atk: 28, p: 0, d: '공격 +28. 오디세우스만 시위를 걸 수 있다' },
  linen: { n: '리넨 흉갑', k: 'a', def: 3, p: 50, d: '방어 +3. 여러 겹 누빈 아마포' },
  tower: { n: '소가죽 탑방패', k: 'a', def: 6, p: 120, d: '방어 +6. 몸을 다 가리는 큰 방패' },
  fig8: { n: '8자 방패', k: 'a', def: 9, p: 250, d: '방어 +9. 소가죽 일곱 겹' },
  bronze: { n: '청동 판갑', k: 'a', def: 13, p: 460, d: '방어 +13. 청동 띠를 두른 갑옷' },
  cap: { n: '가죽 투구', k: 'c', def: 1, p: 30, d: '방어 +1' },
  greaves: { n: '청동 정강이받이', k: 'c', def: 3, p: 150, d: '방어 +3' },
  boar: { n: '멧돼지 엄니 투구', k: 'c', def: 4, agi: 2, p: 0, d: '방어 +4 민첩 +2. 엄니 조각을 줄지어 꿰맸다' },
  owl: { n: '올빼미 부적', k: 'c', atk: 3, def: 2, p: 300, d: '공격 +3 방어 +2. 아테나의 새' },
  maronwine: { n: '마론의 포도주', k: 'key', d: '물 스무 잔을 타야 마실 수 있는 독한 술' },
  stake: { n: '올리브 말뚝', k: 'key', d: '끝을 깎아 불에 달군 말뚝' },
  windbag: { n: '바람 자루', k: 'key', d: '아이올로스가 역풍을 가둔 소가죽 자루' },
  moly: { n: '몰리', k: 'key', d: '뿌리는 검고 꽃은 젖빛인 신들의 풀' },
  wax: { n: '밀랍', k: 'key', d: '선원들의 귀를 막을 벌집 밀랍' },
  veil: { n: '레우코테아의 베일', k: 'key', d: '바다 여신이 건넨 불사의 베일' }
};

/* 적: 능력치는 lv와 배율로 계산 (battle.js mkEnemy) */
const fig = (o) => Object.assign({ k: 'fig' }, o);
const EN = {
  trojan: { n: '트로이 패잔병', lv: 1, art: fig({ tunic: '#5a2a6a', helm: 'crest', shield: 'round', weapon: 'spear', beard: 1 }) },
  kikon: { n: '키코네스 전사', lv: 2, art: fig({ tunic: '#3a6a5a', hair: '#8a3a1a', beard: 1, shield: 'tower', weapon: 'sword' }) },
  kikonJ: { n: '키코네스 투창병', lv: 3, hp: 0.9, art: fig({ tunic: '#6a6a3a', hair: '#8a3a1a', weapon: 'spear' }), sk: [['e_volley', 0.35]] },
  kikonC: { n: '키코네스 족장', lv: 4, hp: 3.2, atk: 1.1, art: fig({ tunic: '#7a2a2a', hair: '#8a3a1a', beard: 1, helm: 'crest', shield: 'fig8', weapon: 'spear', armor: 1, s: 1.15 }), sk: [['e_smash', 0.3], ['e_volley', 0.2]], drop: 'spear1' },
  viper: { n: '모래살무사', lv: 4, hp: 0.7, art: { k: 'snake', col: '#b89a50' }, sk: [['e_poison', 0.5]], drop: 'oil' },
  jackal: { n: '자칼', lv: 4, hp: 0.9, agi: 1.3, art: { k: 'wolf', col: '#b8905a', dark: '#7a5a34', s: 0.85 } },
  lotusman: { n: '연꽃에 취한 선원', lv: 5, hp: 1.5, atk: 0.8, art: fig({ tunic: '#b8a888', wreath: 1 }), sk: [['e_lotus', 0.4]], gold: 0 },
  goat: { n: '들염소', lv: 5, hp: 0.9, art: { k: 'goat', col: '#d8ccb0', dark: '#8a7c64', s: 0.9 }, drop: 'cheese' },
  bat: { n: '동굴박쥐', lv: 5, hp: 0.6, agi: 1.5, art: { k: 'bat', col: '#3a2a3a' } },
  polyphemos: { n: '폴리페모스', lv: 8, hp: 6, atk: 1.15, def: 1.1, agi: 0.6, art: fig({ tunic: '#7a6a4a', trim: '#5a4a30', skin: '#b8906a', beard: 1, oneEye: 1, bare: 1, weapon: 'club', s: 1.9 }), sk: [['e_smash', 0.35], ['e_rock', 0.25]] },
  laes: { n: '라이스트리고네스 거인', lv: 8, hp: 1.9, agi: 0.7, art: fig({ tunic: '#5a4a3a', skin: '#a87a54', beard: 1, bare: 1, weapon: 'rock', s: 1.5 }), sk: [['e_rock', 0.35]] },
  antiphates: { n: '안티파테스', lv: 10, hp: 6, atk: 1.15, agi: 0.7, art: fig({ tunic: '#6a2a2a', skin: '#a87a54', beard: 1, crown: 1, weapon: 'club', s: 1.9 }), sk: [['e_smash', 0.4], ['e_rock', 0.3]] },
  wolf: { n: '홀린 늑대', lv: 9, hp: 0.8, atk: 0.8, agi: 1.2, art: { k: 'wolf', col: '#7a7a86', dark: '#4a4a56' } },
  lion: { n: '홀린 사자', lv: 9, hp: 1.1, atk: 0.85, art: { k: 'lion', col: '#c9963c', dark: '#8a6420', mane: '#7a4a1a', s: 1.1 } },
  circe: { n: '키르케', lv: 10, hp: 1.9, atk: 0.75, art: fig({ tunic: '#7a2f8a', hair: '#c9762a', fem: 1, weapon: 'staff', s: 1.15 }), sk: [['e_spell', 0.4], ['e_charm', 0.3]] },
  shade: { n: '떠도는 망령', lv: 11, hp: 0.8, art: fig({ tunic: '#8a8aa8', skin: '#b8b8cc', hair: '#55556a', ghost: 1, robe: 1 }), sk: [['e_wail', 0.25], ['e_chill', 0.25]], gold: 0 },
  shadeW: { n: '전사의 망령', lv: 12, hp: 1.2, art: fig({ tunic: '#7a7a9a', skin: '#b8b8cc', hair: '#55556a', ghost: 1, helm: 'crest', shield: 'fig8', weapon: 'spear' }), sk: [['e_chill', 0.35]], gold: 0 },
  scylla: { n: '스킬라', lv: 15, hp: 30, atk: 0.75, def: 1.5, art: { k: 'scylla', s: 1 }, sk: [['e_bite', 0.6]] },
  boar: { n: '멧돼지', lv: 13, hp: 1.1, art: { k: 'boar', col: '#5a4a3a', dark: '#3a2a20', eye: '#f33' }, drop: 'cheese' },
  viper2: { n: '살무사', lv: 13, hp: 0.7, art: { k: 'snake', col: '#4a6a3a' }, sk: [['e_poison', 0.5]] },
  iros: { n: '거지 이로스', lv: 12, hp: 2.0, atk: 0.75, def: 0.7, art: fig({ tunic: '#7a7262', bare: 1, fat: 1, beard: 1 }), gold: 0 },
  suitor: { n: '구혼자', lv: 15, hp: 0.9, atk: 0.85, art: fig({ tunic: '#b87a2a', beard: 1, weapon: 'sword' }), sk: [['e_stool', 0.2]] },
  suitorS: { n: '방패 든 구혼자', lv: 15, hp: 1.0, def: 1.2, atk: 0.85, art: fig({ tunic: '#4a8a8a', shield: 'round', weapon: 'spear', helm: 'crest' }) },
  melanthios: { n: '멜란티오스', lv: 15, hp: 1.1, agi: 1.2, art: fig({ tunic: '#4a4a3a', beard: 1, weapon: 'spear' }), sk: [['e_volley', 0.3]] },
  eurymachos: { n: '에우리마코스', lv: 16, hp: 3.0, atk: 1.05, art: fig({ tunic: '#2f6a4a', hair: '#5a3418', weapon: 'sword', shield: 'round', s: 1.1 }), sk: [['e_smash', 0.3]] },
  amphinomos: { n: '암피노모스', lv: 16, hp: 2.4, art: fig({ tunic: '#6a5a9a', beard: 1, weapon: 'sword', s: 1.05 }), sk: [['e_smash', 0.25]] },
  agelaos: { n: '아겔라오스', lv: 17, hp: 3.4, atk: 1.05, art: fig({ tunic: '#8a2f2f', beard: 1, helm: 'crest', shield: 'fig8', weapon: 'spear', armor: 1, greaves: 1, s: 1.15 }), sk: [['e_smash', 0.3], ['e_volley', 0.25]] }
};

/* 인물 수치 */
function gs(c, k) { const g = CH[c.id].g[k]; return Math.round(g[0] + g[1] * (c.lv - 1)); }
function eqv(c, k) { let v = 0; for (const s of ['w', 'a', 'c']) { const it = c.eq[s] && IT[c.eq[s]]; if (it && it[k]) v += it[k]; } return v; }
function needExp(lv) { return Math.round(8 + lv * lv * 2.2); }
function skillsOf(c) { return CH[c.id].sk.filter(s => c.lv >= s[0]).map(s => s[1]); }
function mkChar(id, lv, eq) { const c = { id, lv: lv || 1, exp: 0, eq: Object.assign({ w: null, a: null, c: null }, eq || {}), st: {} }; c.hp = gs(c, 'hp'); c.mp = gs(c, 'mp'); return c; }
function healAll() { G.party.forEach(c => { c.hp = gs(c, 'hp'); c.mp = gs(c, 'mp'); c.st = {}; }); }
function inParty(id) { return G.party.some(c => c.id === id); }
