/* ═══════════════════════════════════════════════════════════
   5-10-1. 광장: 걸어 다니며 주민과 이웃을 만나고, 코드로 말하고 움직인다 (뼈대는 place.js)
   ═══════════════════════════════════════════════════════════ */
const Plaza = (() => {
  const M = PlazaMap, { W, H } = M, TILE = 16, SPEED = 84, { DOWN, UP, LEFT, RIGHT } = Folk;
  /* 광장에서 쓰는 이름과 동물. 마을에 탑을 세웠으면 그대로 쓴다 */
  const who = () => Store.d.me && Store.d.me.name ? Store.d.me : null, best = (k, v) => { const b = Store.d.best ||= {}; if (v === undefined) return b[k] || 0; if (v > (b[k] || 0)) { b[k] = v; Store.save(); return true; } return false; };
  const plus = k => { best(k, best(k) + 1); return best(k); };

  /* ── 물건 ── [이름, x 가운데, y 바닥, { 누르면 하는 말 }] */
  const PUT = [['벤치', 290, 266], ['벤치', 446, 266], ['벤치', 290, 358], ['벤치', 446, 358], ['가로등', 262, 250], ['가로등', 474, 250], ['가로등', 262, 376], ['가로등', 474, 376], ['가로등', 180, 176], ['가로등', 556, 176], ['가로등', 330, 500], ['가로등', 406, 500], ['가로등', 520, 340],
    ['우체통', 474, 222], ['표지판', 210, 282], ['표지판', 526, 444], ['표지판', 214, 448], ['비버동상', 456, 128], ['눈사람', 512, 232], ['텐트', 232, 556 - 20], ['모닥불', 284, 522], ['그네', 436, 424], ['개집', 462, 524], ['자전거', 196, 128], ['바위', 30, 372], ['바위', 196, 366], ['바위', 510, 392], ['버섯', 52, 234], ['버섯', 208, 404], ['호박', 306, 428],
    ['튤립', 318, 244], ['튤립', 326, 246], ['해바라기', 410, 246], ['해바라기', 418, 244], ['장미', 318, 376], ['장미', 326, 378], ['튤립', 410, 378], ['튤립', 418, 376], ['위더장미', 708, 372], ['덤불', 250, 206], ['덤불', 500, 196], ['덤불', 148, 210], ['덤불', 640, 190], ['덤불', 522, 540], ['덤불', 440, 548]];
  const TREES = [[24, 76], [24, 150], [22, 214], [20, 420], [22, 488], [24, 546], [714, 70], [716, 150], [714, 212], [716, 340], [716, 470], [714, 540], [212, 84], [300, 70], [286, 126], [420, 66], [500, 72], [226, 232], [70, 396], [150, 396], [530, 240], [536, 396], [676, 368], [590, 372], [474, 476], [320, 424], [252, 470]];
  /* 주민: 동물, 이름, 자리, 돌아다니는 폭, 하는 말 */
  const FOLKS = [
    { kind: 'beaver', name: '비버 반장', x: 404, y: 222, roam: 8, more: 'errand', says: ['어서 와요! 방향키로 걷고, 가까이 가면 말을 걸 수 있어요.', '아래 칸에 코드를 쓰면 코드대로 움직여요. say("안녕");부터 해 볼래요?', '코드를 못 외워도 괜찮아요. 저도 맨날 카드를 꺼내 봐요.', '안전모는 꼭 쓰고 다녀요. 벽돌이 떨어질지도 모르니까요.'] },
    { kind: 'cat', name: '나비', x: 306, y: 286, roam: 26, says: ['햇볕 드는 벤치가 제일 좋아요.', '상자를 보면 들어가고 싶어요. 변수도 상자래요.', '광장 어딘가에 금벽돌이 숨어 있대요. 일곱 개쯤?', '야옹. 쓰다듬어도 좋아요.'] },
    { kind: 'rabbit', name: '토토', x: 628, y: 290, roam: 0, more: 'music', says: ['무대 앞 건반을 밟아 봐요. 소리가 나요!', 'for로 돌리면 같은 춤을 백 번도 출 수 있어요.', '여기 서 있으면 꼭 가수가 된 것 같아요.'] },
    { kind: 'bear', name: '곰보', x: 232, y: 150, roam: 22, says: ['오늘 빵은 숫자만큼만 구웠어요.', '출출하면 자판기 옆으로 오세요.', '빵 냄새는 코드로 못 보내서 아쉬워요.'] },
    { kind: 'penguin', name: '얼음', x: 196, y: 302, roam: 6, more: 'fish', says: ['부두 끝에 서면 낚시를 할 수 있어요.', '찌가 쏙 들어갈 때 눌러야 해요. 너무 빠르면 놓쳐요.', '저는 물고기를 세는 게 좋아요. count += 1;'] },
    { kind: 'frog', name: '개굴', x: 420, y: 330, roam: 24, says: ['분수에 동전을 던지면 오늘의 운세가 나와요.', '개굴. 점프는 jump();라고 써요.', '비 오는 날에는 노래가 절로 나와요.'] },
    { kind: 'fox', name: '단풍', x: 226, y: 470, roam: 18, more: 'maze', says: ['저 미로는 발로 걷는 게 아니에요. 코드로 걸어요.', '오른쪽 벽만 따라가면 언젠가는 나온대요.', '막히면 한 칸씩만 생각해 봐요.'] },
    { kind: 'chick', name: '삐약', x: 148, y: 156, roam: 20, more: 'quiz', says: ['도서관에서 복습하고 오는 길이에요.', '저는 매일 다섯 문제씩 풀어요. 삐약!', '잊어버려도 괜찮아요. 다시 보면 되니까요.'] },
    { kind: 'duck', name: '오리온', x: 222, y: 340, roam: 18, says: ['연못 물이 딱 좋아요.', '줄 맞춰 걷는 건 배열을 닮았어요.', '꽥!'] },
    { kind: 'dog', name: '바둑', x: 440, y: 400, roam: 40, more: 'ball', says: ['공 차기 할래요? 몸으로 밀면 굴러가요.', '골대에 넣으면 제가 박수 쳐 줄게요!', '멍! 손님이다!'] },
    { kind: 'pig', name: '꿀돈', x: 580, y: 150, roam: 18, more: 'arcade', says: ['오락실에 새 게임이 들어왔대요.', '동전을 모아야 해요. sum += 500;', '술래잡기 기록 세우면 유령 인형을 준대요.'] },
    { kind: 'cat', name: '까망', x: 532, y: 470, roam: 8, more: 'duel', says: ['여기는 코드로 싸우는 대결장이에요. 주먹은 안 써요.', 'if를 잘 쓰는 쪽이 이겨요.', '체력이 낮을 때는 막는 것도 작전이에요.'] }
  ];
  const BRICKS = [[300, 56], [704, 204], [38, 364], [462, 540], [60, 222], [690, 548], [244, 548]];
  const PLACES = { 분수: [368, 344], 도서관: [116, 142], 오락실: [620, 142], 대결장: [544, 456], 무대: [628, 344], 건반: [628, 344], 낚시터: [170, 302], 부두: [170, 302], 미로: [206, 466], 마을: [368, 536], 탑: [368, 198], 게시판: [270, 240], 자판기: [534, 136], 모닥불: [284, 534], 종: [512, 412], 망원경: [420, 130], 그네: [436, 434] };

  /* 겨울에는 나무 위에 눈이 쌓인다: 세로줄마다 맨 위 도트를 하얗게 */
  function snow(g, c) { const d = g.getImageData(0, 0, c.width, c.height), a = d.data; for (let x = 0; x < c.width; x++) for (let y = 0; y < c.height - 24; y++) { const i = (y * c.width + x) * 4; if (a[i + 3] < 200) continue; const deep = 3 + (x * 7 % 3); for (let k = 0; k < deep && y + k < c.height; k++) { const j = ((y + k) * c.width + x) * 4; if (a[j + 3] > 200) { a[j] = 246; a[j + 1] = 250; a[j + 2] = 253; } } break; } g.putImageData(d, 0, 0); }
  /* 한 번만 만들어 두는 땅과 물건 */
  let made = null;
  function build() {
    const dark = Sky.dark, key = SEASON + dark; if (made && made.key === key) return made;
    const bg = M.ground(SEASON, false), things = [], solids = [];
    const thing = (name, x, base, draw, w, hh, o = {}) => { const pad = o.pad ?? 0, top = o.top ?? pad, c = canvas(w + pad * 2, hh + top + 4), T = { name, x: x - pad, y: base - hh - top, base: o.base ?? base, w: c.width, h: c.height, cx: x + w / 2, c, n: 0, hit: {}, at: -1, still: !!o.still, tall: hh > 30 && w < 80, paint(t) { if (T.at === t || (T.still && T.at >= 0 && !T.redo)) return; T.at = t; T.redo = false; const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); draw(Art.brush(g, t), pad, top, t, T); if (SEASON === '겨울' && (T.tree || name === '덤불')) snow(g, c); } }; things.push(T); if (o.solid) solids.push(o.solid); if (SEASON === '겨울' && /나무|덤불/.test(name)) c.getContext('2d', { willReadFrequently: true }); return T; };
    const house = (k, x, base, o = {}) => { const b = M.BUILD[k]; return thing(k, x - (b.w >> 1), base, (g, a, c, t, T) => b.draw(g, a, c, t, dark, T.n, T.hit), b.w, b.h, { still: true, ...o }); };
    const item = (k, x, base, o = {}) => { const it = Items.get(k), T = thing(k, x - (it.w >> 1), base, (g, a, c, t, T2) => it.draw(g, a, c, t, T2.n), it.w, it.h, { pad: 14, top: 18, solid: [x - (it.w >> 1) + 1, base - 6, it.w - 2, 6], ...o }); T.item = it; return T; };
    for (let x = 24; x < 712; x += 48) { if (x < 40 || x > 690 || (x > 180 && x < 560)) house('hedge', x + 24, 24, { solid: [x, 4, 48, 20] }); if (x < 300 || x > 400) house('hedge', x + 24, 558, { solid: [x, 540, 48, 20] }); }
    house('library', 116, 128, { solid: [52, 60, 128, 68] }); house('arcade', 620, 128, { still: false, solid: [556, 60, 128, 68] }); house('gate', 368, 556, { solid: [322, 540, 14, 16] }); solids.push([400, 540, 14, 16]);
    house('stage', 628, 298, { still: false, base: 270, solid: [554, 232, 148, 66] }); const piano = house('piano', 628, 330, { still: false, base: 0 }); house('vending', 520, 128, { solid: [507, 118, 26, 10] }); house('vending', 550, 128, { solid: [537, 118, 26, 10] }); house('board', 270, 230, { solid: [246, 222, 48, 8] });
    const fountain = house('fountain', 368, 336, { still: false, base: 322, solid: { e: [368, 314, 43, 20] } }); house('scope', 420, 122, { solid: [414, 117, 12, 5] }); house('cafe', 232, 120, { still: false, solid: [222, 112, 20, 8] }); house('cafe', 272, 100, { still: false, solid: [262, 92, 20, 8] });
    house('maze', 118, 518, { solid: [40, 430, 148, 20] }); solids.push([40, 430, 8, 88], [40, 506, 156, 12], [188, 430, 8, 32], [188, 484, 8, 34], [48, 450, 132, 56]); house('ring', 620, 412, { solid: [534, 402, 172, 8] }); const bell = house('bell', 512, 404, { still: false, solid: [501, 398, 24, 6] });
    solids.push([534, 402, 8, 38], [534, 470, 8, 42], [698, 402, 8, 110], [534, 504, 172, 8]); house('ring', 620, 514); house('logs', 258, 528, { solid: [248, 522, 20, 6] }); house('logs', 312, 528, { solid: [302, 522, 20, 6] });
    solids.push({ e: [108, 302, 86, 48], but: [148, 288, 90, 22] }); for (const [k, x, y] of PUT) { if (k === '눈사람' && SEASON !== '겨울') continue; if (k === '호박' && SEASON !== '가을') continue; const I = item(k, x, y, /튤립|장미|해바라기|버섯/.test(k) ? { solid: null } : k === '텐트' ? { solid: [x - 16, y - 12, 32, 12] } : {}); if (k === '가로등' && !dark) I.n = 1; }
    for (const [x, y] of TREES) { const T = item(M.TREE[SEASON], x, y, { solid: [x - 4, y - 5, 8, 5], still: true }); T.tree = true; } const goal = thing('goal', 388, 476, (g, x, y) => { g.r(x, y, 2, 24, '#fffdf6'); g.r(x + 38, y, 2, 24, '#fffdf6'); g.r(x, y, 40, 2, '#fffdf6'); g.a(0.5, () => { for (let i = 4; i < 38; i += 4) g.r(x + i, y + 2, 1, 20, '#fffdf6'); for (let j = 5; j < 22; j += 4) g.r(x + 2, y + j, 36, 1, '#fffdf6'); }); }, 40, 24, { still: true, solid: [388, 470, 2, 6] }); solids.push([426, 470, 2, 6], [388, 452, 40, 3]);
    const f = Math.max(0, Store.count()), tower = canvas(54, Art.miniHeight(f)), zones = FLOORS.map(F => [BAND[F.zone], ['#d2553a', '#1e9384', '#c98a1c', '#4f74bd', '#b04a68', '#5b5ca6', '#3f8fb3', '#8a5cb8', '#3f4f7a'][F.zone]]);
    const T = { name: 'tower', x: 352, y: 188 - tower.height, base: 186, w: 54, h: tower.height, cx: 368, c: tower, at: -1, n: 0, hit: {}, tall: true, paint(t) { if (t === this.at) return; this.at = t; Art.mini(tower, t, { n: f, total: FLOORS.length, zones, kind: (who() || {}).animal || 'beaver', night: dark, mine: false }); } }; things.push(T); solids.push([354, 176, 32, 10]);
    return made = { key, bg, things, piano, fountain, bell, goal, dark, land: makeGround(W, H, solids, 8), lights: [...PUT.filter(p => p[0] === '가로등').map(([, x, y]) => [x, y - 24, 48, '#c88a30']), [284, 512, 60, '#d07a28'], [116, 104, 56, '#c89038'], [620, 70, 76, '#b0467a'], [628, 250, 80, '#7a50b8'], [520, 110, 28, '#4a90b0'], [550, 110, 28, '#4a90b0']] };
  }

  const clean = Say.clean, program = (src, w = null) => Say.program(src, { places: PLACES, w });

  /* ── 오늘의 부탁: 날마다 세 가지 ── */
  const ERRANDS = { talk: ['주민 세 명과 이야기하기', 3], code: ['코드로 말하거나 움직이기', 3], quiz: ['주민이 내는 퀴즈 맞히기', 1], fish: ['낚시로 두 마리 낚기', 2], game: ['오락실에서 한 판 하기', 1], duel: ['대결장에서 이기기', 1], maze: ['코드 미로 한 단계 빠져나오기', 1], coin: ['분수에 동전 던지기', 1], ball: ['골대에 공 넣기', 1], piano: ['무대 앞 건반 밟기', 5] };
  const errands = () => { const k = dayKey(); let d = Store.d.errand; if (!d || d.k !== k) { let s = [...k].reduce((a, c) => Math.imul(a, 31) + c.charCodeAt(0) | 0, 7); const r = () => { s = Math.imul(s ^ (s >>> 15), 2246822519) + 1 | 0; return s >>> 0; }; d = Store.d.errand = { k, pick: Object.keys(ERRANDS).map(x => [r(), x]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(x => x[1]), n: {} }; } return d; };
  function did(k, n = 1) { const d = errands(); if (!d.pick.includes(k)) return; const [name, want] = ERRANDS[k], was = d.n[k] || 0; if (was >= want) return; d.n[k] = Math.min(want, was + n); if (d.n[k] >= want) { toast(Folk.still('beaver'), h('b', {}, '오늘의 부탁 하나를 해냈어요'), h('span', {}, name)); if (d.pick.every(x => (d.n[x] || 0) >= ERRANDS[x][1])) { plus('errand'); award('errand'); setTimeout(Sound.fanfare, 300); } } Store.save(); }

  return { M, TILE, SPEED, PUT, FOLKS, BRICKS, PLACES, HELP: Say.HELP.flatMap(x => x[1]), EMOTES: Say.EMOTES, ERRANDS, build, program, clean, errands, did, who, best, plus };
})();

/* 광장에서 쓸 이름과 동물 정하기. 마을에 탑을 세우지 않아도 광장에는 올 수 있다 */
function nameDialog(done = () => {}) {
  const old = Store.d.me || {}; let animal = old.animal || 'beaver'; const name = h('input', { id: 'plaza-nick', type: 'text', maxlength: 10, value: old.name || '', placeholder: '예: 벽돌왕', autocomplete: 'off' }), note = h('div', { 'aria-live': 'polite' });
  const zoo = h('div', { class: 'zoo', role: 'group', 'aria-label': '동물 고르기' }, Town.ANIMALS.map(([k, t]) => h('button', { type: 'button', 'aria-pressed': String(k === animal), 'aria-label': t, title: t, onclick: e => { animal = k; [...zoo.children].forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); Sound.met(Town.ANIMALS.findIndex(a => a[0] === k) % 5); } }, Folk.still(k))));
  const ok = () => { const n = name.value.trim(); if (!n || Town.soft(n) !== n) { note.replaceChildren(h('div', { class: 'note px err' }, h('p', {}, n ? '다른 이름을 지어 주세요.' : '이름을 적어 주세요.'))); name.focus(); return; } Store.d.me = { on: false, ...(Store.d.me || { id: Town.code(16), key: Town.code(32) }), name: n, animal }; Store.save(); Sound.fanfare(); d.close(); done(); };
  const d = dialog(h('h2', {}, old.name ? '이름과 동물 바꾸기' : '광장에 온 걸 환영해요'), h('p', {}, '광장에서 쓸 이름과 동물을 골라 주세요. 마을에서도 똑같이 써요.'), h('label', { class: 'label', for: 'plaza-nick' }, '이름 (10글자까지)'), name, h('p', { class: 'small-print' }, '진짜 이름이나 학교, 전화번호는 적지 마세요.'), h('p', { class: 'label' }, '동물'), zoo, note, h('div', { class: 'go' }, h('button', { class: 'btn px', type: 'button', onclick: ok }, old.name ? '바꾸기' : '광장으로 들어가기'), h('button', { class: 'btn plain px', type: 'button', onclick: () => d.close() }, old.name ? '닫기' : '그냥 둘러보기')));
  name.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) ok(); });
}

/* ── 광장 화면 ── */
function plazaView() {
  const P = Plaza, M = P.M, map = P.build(), land = map.land, { DOWN, UP } = Folk, ball = { x: 470, y: 420, vx: 0, vy: 0, roll: 0 }; let fishing = null;
  const box = h('section', { class: 'chat px', hidden: true, 'aria-live': 'polite' }), many = h('button', { class: 'many', type: 'button', onclick: () => People.open() }), help = () => placeHelp(w, P.PLACES);
  const w = makePlace({
    W: M.W, H: M.H, land, start: P.at || [344 + Math.random() * 48, 458 + Math.random() * 24], bg: () => map.bg, sky: '#2e7439', label: '광장. 방향키로 걷고 E로 말을 걸어요', kind: 'plaza', old: true, room: () => Live.plaza(P.want), places: P.PLACES,
    chips: [['말하기', 'say("|");'], ['점프', 'jump();'], ['춤', 'dance();'], ['인사', 'wave();'], ['그림', 'emote("하트");'], ['가기', 'go("분수");'], ['오른쪽', 'right(3);'], ['위', 'up(3);']],
    things: () => [...map.things, ...gold], lights: () => map.lights, onHelp: help, onCode: () => P.did('code'), onLeave: p => { P.at = p; }, onCrowd: () => crowd(), onStep, list: (list, g, b) => balls(list, g, b), onFolk: (g, b, p) => rod(b, p), talk: p => talk(p)
  }), { S, me, people, spots, person, remove, speak, gesture, mood, at, walkTo } = w;
  P.FOLKS.forEach((f, i) => person({ type: 'npc', ...f, i })); P.want = '';

  /* ── 가까이 가면 할 수 있는 일 ── */
  const poke = T => { T.n++; T.hit.at = w.t; T.redo = true; const o = T.item; if (o && o.tune) o.tune.forEach((k, j) => setTimeout(() => Sound.pluck(k), j * 130)); else if (o && o.pop) Sound.pop(); else Sound.tap(); w.hop.set(T, w.now); if (o && o.say) speak(me, o.say, 1800); }, sit = (x, y, k) => { me.x = x; me.y = y; me.dir = DOWN; gesture(me, k, 6e5); w.share({ e: k }); };
  spots.push(...[
    [116, 138, 22, '도서관 들어가기', () => go('review')], [620, 138, 22, '오락실 들어가기', () => go('arcade')], [368, 196, 24, '내 탑으로', () => go('')], [368, 536, 26, '마을로 나가기', () => go('town')], [208, 472, 24, '코드 미로 들어가기', () => go('maze')], [560, 454, 46, '코드로 싸우기', () => go('duel')],
    [166, 302, 26, '낚시하기', () => startFishing()], [270, 242, 22, '게시판 보기', () => board()], [520, 136, 14, '음료수 뽑기', () => drink()], [550, 136, 14, '음료수 뽑기', () => drink()], [420, 130, 18, '망원경 보기', () => scope()],
    [512, 412, 18, '종 치기', () => { map.bell.hit[0] = w.t + 14; map.bell.redo = true; [7, 7].forEach((k, i) => setTimeout(() => Sound.pluck(k), i * 420)); people.forEach(p => { if (p.type === 'npc' && Math.hypot(p.x - 512, p.y - 404) < 200) { gesture(p, 'jump', 500); } }); }],
    ...[290, 446].flatMap(x => [266, 358].map(y => [x, y + 4, 15, '앉기', () => sit(x, y + 2, 'sit')])),
    [284, 530, 22, '장작 넣기', () => { const T = map.things.find(x => x.name === '모닥불'); T.warm = w.now + 12000; Sound.brick(); Fx.burst(at(284, 512), 14, ['별']); speak(me, '따뜻하다.', 1800); }], [436, 430, 18, '그네 타기', () => sit(436, 424, 'swing')]
  ].map(([x, y, r, label, run]) => ({ x, y, r, label, run })));
  [[368, 346], [320, 320], [416, 320], [368, 286]].forEach(([x, y]) => spots.push({ x, y, r: 20, label: '동전 던지기', run: coin }));
  for (const T of map.things) if (T.item && !/벤치|그네|모닥불/.test(T.name)) spots.push({ x: T.cx, y: T.base + 4, r: 15, label: T.tree ? '나무 흔들기' : T.name === '표지판' ? '표지판 읽기' : `${T.name} 만져 보기`, low: true, run: () => { poke(T); if (T.tree) { Fx.burst(at(T.cx, T.base - 24), 12, [SEASON === '봄' ? '꽃' : SEASON === '겨울' ? '별' : '물방울']); } if (T.name === '표지판') speak(me, { 210: '낚시터: 부두 끝에서 낚시해요', 526: '대결장: 코드로 겨뤄요', 214: '코드 미로: 말로 길을 알려 줘요' }[T.cx] || '', 3600); } });
  const gold = P.BRICKS.map(([x, y], i) => ({ x, y, i })).filter(b => !P.best('brick.' + b.i)).map(b => { const c = canvas(12, 9), T = { name: '금벽돌', x: b.x - 6, y: b.y - 9, base: b.y, w: 12, h: 9, cx: b.x, c, n: 0, hit: {}, at: -1, paint(k) { if (this.at === k) return; this.at = k; const g = c.getContext('2d'); g.clearRect(0, 0, 12, 9); M.BUILD.brick.draw(Art.brush(g, k), 0, 0, k); } }; T.spot = { x: b.x, y: b.y + 4, r: 18, label: '금벽돌 줍기', run() { P.best('brick.' + b.i, 1); gold.splice(gold.indexOf(T), 1); spots.splice(spots.indexOf(T.spot), 1); const n = P.BRICKS.filter((_, k) => P.best('brick.' + k)).length; Sound.fanfare(); Fx.burst(at(b.x, b.y), 20); toast(h('b', {}, `숨은 금벽돌 ${n} / ${P.BRICKS.length}`), h('span', {}, n === P.BRICKS.length ? '모두 찾았어요!' : '광장 어딘가에 더 숨어 있어요')); if (n === P.BRICKS.length) award('bricks'); } }; spots.push(T.spot); return T; });

  const FORTUNE = ['오늘은 코드가 한 번에 돌아가는 날이에요.', '에러가 나도 금방 찾을 수 있어요.', '새 친구를 만날지도 몰라요.', '빵을 먹으면 좋은 생각이 떠올라요.', '어제 못 푼 문제가 오늘은 풀려요.', '세미콜론을 조심하세요.', '복습하면 두 배로 좋은 날이에요.', '오늘 쓴 코드는 오래 기억에 남아요.'];
  function coin() { map.fountain.n++; Sound.pop(); setTimeout(() => Sound.pluck(6), 260); Fx.burst(at(368, 300), 12, ['물방울']); speak(me, FORTUNE[(Number(dayKey().replace(/-/g, '')) + map.fountain.n) % FORTUNE.length], 4200); P.did('coin'); }
  function drink() { const k = dice.pick(['콜라', '사이다', '포도 주스', '딸기 우유', '옥수수 수염차', '따뜻한 코코아', '빈 깡통']); Sound.brick(); setTimeout(() => { Sound.pop(); mood(me, k === '빈 깡통' ? '점점점' : '하트'); speak(me, k === '빈 깡통' ? '빈 깡통이 나왔어요…' : `${World.josa(k, k + '이', k + '가')} 나왔어요!`, 2400); }, 380); }
  function scope() { const f = Store.count(); dialog(h('h2', {}, '망원경으로 본 풍경'), (() => { const c = canvas(160, 60), g = Art.brush(c.getContext('2d'), w.t), dark = Sky.dark; g.r(0, 0, 160, 60, dark ? '#16204a' : '#84c9f2'); g.disc(128, 12, 6, dark ? '#fff2a8' : '#ffd44d'); for (let i = 0; i < 20; i++) if (dark) g.r(M.noise(i, 1) * 160, M.noise(i, 2) * 34, 1, 1, '#fff'); for (let i = 0; i < 9; i++) { const q = 12 + i * 5 % 9, hh = 10 + (i * 13) % 26; g.r(i * 18, 60 - hh, q, hh, dark ? '#26346e' : '#5d8fc0'); } const hh = 6 + f; g.r(74, 56 - hh, 12, hh, '#d2553a'); for (let i = 0; i < f; i += 2) g.r(76, 54 - i, 8, 1, '#ffe9a0'); g.r(0, 56, 160, 4, dark ? '#1e5a3a' : '#5bb35a'); return c; })(), h('p', {}, f ? `저 멀리 ${f}층짜리 내 탑이 보여요.` : '아직 내 탑이 안 보여요. 1층부터 지어 볼까요?'), h('div', { class: 'go' }, h('button', { class: 'btn px', type: 'button', onclick: () => go('') }, '탑으로 가기'), h('button', { class: 'btn plain px', type: 'button', onclick: e => e.currentTarget.closest('dialog').close() }, '닫기'))); }
  function board() {
    const d = P.errands(), list = Town.cached().slice().sort((a, b) => b.t - a.t).slice(0, 4);
    const g = dialog(h('h2', {}, '게시판'), h('p', { class: 'label' }, '오늘의 부탁'), h('ul', { class: 'errands' }, d.pick.map(k => { const [name, want] = P.ERRANDS[k], n = d.n[k] || 0; return h('li', { class: n >= want ? 'done' : '' }, h('span', { class: 'tick' }), h('span', {}, name), h('em', {}, `${Math.min(n, want)} / ${want}`)); })), h('p', { class: 'small-print' }, `모두 해낸 날 ${P.best('errand')}일`),
      h('p', { class: 'label' }, '마을 소식'), h('ul', { class: 'news' }, list.length ? list.map(v => h('li', {}, Folk.still(v.a), h('span', {}, `${v.n}, ${v.f}층까지 (${agoOf(v.t)})`))) : h('li', {}, h('span', {}, '아직 새 소식이 없어요.'))), h('p', { class: 'label' }, '숨은 금벽돌'), h('p', {}, `${P.BRICKS.filter((_, k) => P.best('brick.' + k)).length} / ${P.BRICKS.length}개 찾았어요.`), h('div', { class: 'go' }, h('button', { class: 'btn px', type: 'button', onclick: () => g.close() }, '닫기')));
  }

  /* ── 낚시: 찌가 쏙 들어갔을 때 누른다 ── */
  const FISH = [['붕어', 30], ['금붕어', 20], ['줄무늬 잉어', 16], ['장화', 12], ['세미콜론 물고기', 10], ['해마', 6], ['별 물고기', 4], ['황금 잉어', 2]];
  const reel = () => { fishing = null; w.busyLabel = ''; w.busy = ''; w.share({ e: 'stand' }); };
  function startFishing() { me.x = 158; me.y = 302; me.dir = Folk.LEFT; me.path = []; w.calmLegs(); fishing = { bite: w.now + 1600 + Math.random() * 3600, end: 0, got: 0 }; Sound.tap(); speak(me, '…', 1200); w.busyLabel = '낚아채기'; w.busy = 'fish'; w.share(); w.share({ e: 'fish' }); }
  function pull() {
    const f = fishing; if (!f) return; const ok = w.now > f.bite && w.now < f.bite + 1000, soon = w.now < f.bite; reel(); Touch.buzz(ok ? 30 : 8);
    if (!ok) { Sound.oops(); speak(me, soon ? '너무 빨랐어요.' : '놓쳤어요.', 1800); return; }
    let r = Math.random() * FISH.reduce((a, x) => a + x[1], 0), name = FISH[0][0]; for (const [k, v] of FISH) { if ((r -= v) <= 0) { name = k; break; } } const n = P.plus('fish.' + name), kinds = FISH.filter(([k]) => P.best('fish.' + k)).length; Sound.brick(); setTimeout(Sound.fanfare, 200); Fx.burst(at(130, 300), 16, ['물방울', '별']); gesture(me, 'jump', 500); speak(me, `${World.josa(name, name + '을', name + '를')} 낚았어요!`, 2800); w.share({ s: `${World.josa(name, name + '을', name + '를')} 낚았어요!` }); P.did('fish'); if (n === 1) toast(h('b', {}, `새로 낚은 것: ${name}`), h('span', {}, `낚시 도감 ${kinds} / ${FISH.length}`)); if (kinds === FISH.length) award('fish');
  }
  function rod(b, p) { const on = p === me ? fishing : p.act === 'fish' && w.now < p.until; if (!on) return; const dip = p === me && w.now > fishing.bite && w.now < fishing.bite + 1000, t = w.t; b.line(p.x - 6, p.y - 10, p.x - 30, p.y - 22, '#7f4a2b'); b.line(p.x - 30, p.y - 22, p.x - 40, p.y + (dip ? 4 : 0), '#fffdf6'); if (!dip) { b.r(p.x - 41, p.y - 1 + (t >> 2) % 2, 3, 2, '#fffdf6'); b.r(p.x - 41, p.y - 3 + (t >> 2) % 2, 3, 2, '#e5533f'); } else b.a(0.8, () => { b.r(p.x - 45, p.y + 2, 11, 1, '#fff'); b.r(p.x - 42, p.y + 4, 5, 1, '#fff'); }); }
  w.onBusy = how => { if (fishing) pull(); void how; };

  /* ── 주민과 이야기하기 ── */
  function talk(p) {
    w.talking = p; w.busy = 'talk'; p.said = p.said || []; Sound.met(dice.int(0, 4)); if (p.type === 'npc') P.did('talk');
    const heart = () => { const n = Math.min(5, P.best('pal.' + p.name)); return h('span', { class: 'hearts', title: `친한 정도 ${n} / 5` }, Array.from({ length: 5 }, (_, i) => h('i', { class: i < n ? 'on' : '' }))); };
    const end = () => { if (w.talking === p) { w.talking = null; w.busy = ''; } box.hidden = true; box.replaceChildren(); S.box.focus({ preventScroll: true }); }, btn = (text, run, plain = true) => h('button', { class: 'btn small px' + (plain ? ' plain' : ''), type: 'button', onclick: run }, text);
    const line = (text, ...acts) => { box.hidden = false; speak(p, text, 2600); box.replaceChildren(Folk.bust(p.kind, p.look), h('div', {}, h('p', { class: 'who' }, h('b', {}, p.name), p.type === 'npc' ? heart() : h('small', {}, p.type === 'live' ? '지금 광장에 있어요' : '산책 중인 이웃')), h('p', { class: 'text' }, text), h('div', { class: 'go' }, acts, btn('그만', end)))); const b = box.querySelector('.btn'); if (b && !Touch.on) b.focus({ preventScroll: true }); };
    if (p.type !== 'npc') {
      const see = () => go('visit-' + p.id), hi = ['안녕하세요! 놀러 와 줘서 고마워요.', `저는 지금 ${p.f || 0}층까지 지었어요.`, '제 방도 구경하고 가세요.']; line(p.type === 'live' ? '무엇을 할까요?' : dice.pick(hi), btn('인사하기', () => { end(); gesture(me, 'wave', 1400); gesture(p, 'wave', 1400); mood(me, '하트'); mood(p, '하트'); w.share({ e: 'wave' }); }, false), People.askButton(p, end), p.type === 'ghost' || Town.cached().some(c => c.id === p.id) ? btn('탑 구경 가기', see) : '', btn('코드로 싸우기', () => go('duel-' + p.id)), btn('안 보기', () => { end(); Town.hide(p.id); remove(p); toast(h('b', {}, '이 이웃을 가렸어요'), h('span', {}, '내 화면에는 더 나오지 않아요')); })); return;
    }
    const more = { errand: ['오늘의 부탁 보기', () => { end(); board(); }], music: ['노래 틀기', () => { end(); concert(); }], fish: ['낚시하러 가기', () => { end(); walkTo(166, 302, () => startFishing()); }], maze: ['코드 미로 가기', () => go('maze')], quiz: ['복습하러 가기', () => go('review')], ball: ['공 가져오기', () => { end(); ball.x = me.x + 14; ball.y = me.y + 4; ball.vx = ball.vy = 0; Sound.pop(); }], arcade: ['오락실 가기', () => go('arcade')], duel: ['대결하러 가기', () => go('duel')] }[p.more];
    const next = () => { const fresh = p.says.filter(s => !p.said.includes(s)), s = dice.pick(fresh.length ? fresh : p.says); p.said = [...p.said, s].slice(-p.says.length + 1); line(s, btn('더 이야기하기', next, false), btn('퀴즈 풀기', quiz), more ? btn(more[0], more[1]) : ''); };
    const quiz = () => {
      const built = FLOORS.filter(F => Store.floor(F.id)); if (!built.length) { line('1층을 지으면 퀴즈를 내 줄게요.', btn('1층 지으러 가기', () => go('floor-1'), false)); return; } const q = Quiz.make(dice.pick(built), dice.pick(['quiz', 'card', 'blank'])); if (!q) { next(); return; }
      let good = false; const it = Quiz.box({ q, last: true, word: ['닫기', '닫기'], next: () => d.close(), done: ok => { good = ok; Review.mark(q.F, ok, true); if (ok) { P.did('quiz'); const n = P.plus('pal.' + p.name); if (n === 5) { toast(Folk.still(p.kind), h('b', {}, `${World.josa(p.name, p.name + '과', p.name + '와')} 단짝이 됐어요`), h('span', {}, '하트 다섯 개를 모두 채웠어요')); award('pal'); } } } }), d = dialog(h('div', { class: 'quiz-who' }, Folk.still(p.kind), h('p', {}, h('b', {}, `${p.name}의 퀴즈`), h('span', {}, `${q.no}층 ${q.F.name}`))), it.el); d.off = () => { it.stop(); if (good) { mood(p, '하트'); gesture(p, 'jump', 500); } if (!w.left) line(good ? '정답이에요! 역시 대단해요.' : '괜찮아요. 다음에 또 풀어 봐요.', btn('하나 더', quiz, false)); };
    };
    next();
  }
  function concert() { const notes = [0, 2, 4, 5, 4, 2, 0, 2, 4, 7, 5, 4, 2, 4, 0]; map.things.filter(T => T.h > 80 && T.cx === 628).forEach(T => { T.n++; }); notes.forEach((k, i) => setTimeout(() => { if (w.left) return; Sound.pluck(k); map.piano.hit[k] = w.t + 2; if (i % 3 === 0) people.forEach(p => { if (p.type === 'npc' && Math.hypot(p.x - 628, p.y - 330) < 190) { gesture(p, 'dance', 900); mood(p, '음표'); } }); }, i * 300)); }

  /* ── 공, 건반 ── 공은 마지막으로 찬 사람의 화면에서 굴러가고, 그 자리를 모두에게 알려 준다 */
  let ballBy = '', ballAt = 0; w.onThing = (k, v, by) => { if (k === 'ball' && by !== Live.me().id) { const [x, y, vx, vy] = v.split(',').map(Number); if ([x, y, vx, vy].every(Number.isFinite)) { ball.x = clamp(x, 10, M.W - 10); ball.y = clamp(y, 10, M.H - 10); ball.vx = clamp(vx, -400, 400); ball.vy = clamp(vy, -400, 400); ballBy = by; } } };
  const tellBall = () => { if (!w.room || w.now - ballAt < 180) return; ballAt = w.now; w.room.put('ball', [ball.x, ball.y, ball.vx, ball.vy].map(Math.round).join()); };
  const keyOf = p => p.y > 314 && p.y < 334 && p.x > 572 && p.x < 684 ? clamp(Math.floor((p.x - 572) / 14), 0, 7) : -1;
  function onStep(dt) {
    const now = w.now, t = w.t;
    for (const p of people) { const d = Math.hypot(ball.x - p.x, ball.y - p.y); if (d < 11 && now - (p.moved || 0) < 120 && (p.type !== 'live' || !w.room)) { const a = Math.atan2(ball.y - p.y, ball.x - p.x), v = p === me && w.running ? 235 : 150; ball.vx = Math.cos(a) * v; ball.vy = Math.sin(a) * v; if (p === me) { ballBy = ''; tellBall(); if (now - (ball.beep || 0) > 300) { ball.beep = now; Sound.pop(); Touch.buzz(); } } } }
    if (Math.abs(ball.vx) + Math.abs(ball.vy) > 3) { const s = dt / 1000, nx = ball.x + ball.vx * s, ny = ball.y + ball.vy * s; if (land.free(nx, ball.y)) ball.x = nx; else ball.vx *= -0.7; if (land.free(ball.x, ny)) ball.y = ny; else ball.vy *= -0.7; const k = Math.exp(-s * 1.7); ball.vx *= k; ball.vy *= k; ball.roll += Math.hypot(ball.vx, ball.vy) * s; }
    if (ball.x > 391 && ball.x < 425 && ball.y > 454 && ball.y < 474 && !ball.in) { ball.in = true; Sound.fanfare(); Fx.burst(at(408, 460), 24); const mine = !ballBy; if (mine) P.did('ball'); const n = mine ? P.plus('goal') : P.best('goal'); people.forEach(p => { if (p.type === 'npc' && Math.hypot(p.x - 408, p.y - 460) < 160) { gesture(p, 'jump', 500); mood(p, '느낌표'); } }); const who = people.find(p => p.id && p.id === ballBy); speak(people.find(p => p.name === '바둑'), mine ? `골! 지금까지 ${n}골이에요.` : `${who ? who.name : '이웃'}님이 골을 넣었어요!`); setTimeout(() => { ball.x = 408; ball.y = 400; ball.vx = ball.vy = 0; ball.in = false; }, 1400); }
    const k = keyOf(me); if (k >= 0) { if (k !== me.key) { me.key = k; Sound.note(Say.NOTES[k]); map.piano.hit[k] = t + 3; P.did('piano'); } } else me.key = -1; for (const p of people) { if (p.type !== 'live') continue; const q = keyOf(p); if (q !== p.key && q >= 0) { map.piano.hit[q] = t + 3; if (S.sees(p.x, p.y, 0)) Sound.note(Say.NOTES[q]); } p.key = q; }
    if (fishing && now > fishing.bite + 1400) { reel(); speak(me, '놓쳤어요.', 1600); } if (fishing && !fishing.rang && now > fishing.bite) { fishing.rang = true; mood(me, '느낌표'); Sound.pluck(7); Touch.buzz(40); }
  }
  const balls = (list, g, b) => list.push([ball.y, () => { const q = S.q, x = Math.round(ball.x * q) / q, y = Math.round(ball.y * q) / q; g.save(); g.translate(x, y); g.fillStyle = 'rgba(20,22,46,0.24)'; g.fillRect(-4, 0, 8, 2); const o = Items.get('공'); o.draw(b, -(o.w >> 1), -o.h + 1, Math.floor(ball.roll / 6), Math.floor(ball.roll / 9)); g.restore(); }]);

  /* ── 겉모습 ── */
  const links = h('details', { class: 'goto' }, h('summary', {}, '바로 가기'), h('div', { class: 'goto-list px' }, [['대결장', 'duel'], ['코드 미로', 'maze'], ['오락실', 'arcade'], ['복습하기', 'review'], ['마을 구경', 'town'], ['내 탑', '']].map(([n, k]) => h('button', { type: 'button', onclick: () => go(k) }, n)), h('button', { type: 'button', onclick: () => { links.open = false; nameDialog(() => render()); } }, '이름과 동물 바꾸기'), h('button', { type: 'button', onclick: () => { links.open = false; padDialog(() => render()); } }, '조작 바꾸기'), h('button', { type: 'button', onclick: e => { Store.d.set.mute = !Store.d.set.mute; Store.save(); e.currentTarget.textContent = Store.d.set.mute ? '다른 사람 말 보기' : '다른 사람 말 가리기'; } }, Store.d.set.mute ? '다른 사람 말 보기' : '다른 사람 말 가리기')));
  const el = h('div', { class: 'plaza' }, S.box, h('div', { class: 'plaza-top' }, h('h1', {}, '광장'), many, links), People.corner(w), w.pad.stick, w.pad.more, w.pad.act, w.tray, box, w.bar.el);
  /* 마을에 탑을 세운 이웃 몇 명도 산책하러 나온다 */
  const ghosts = () => { const ids = new Set(people.map(p => p.id)), all = dice.mix(Town.cached().filter(v => !ids.has(v.id) && v.id !== (Store.d.me || {}).id)).slice(0, Math.max(0, 7 - people.filter(p => p.type !== 'npc').length)); all.forEach(v => { const [x, y] = land.near(120 + Math.random() * 500, 180 + Math.random() * 300); person({ type: 'ghost', id: v.id, kind: v.a, name: v.n, f: v.f, look: v.l, x, y, roam: 50 }); }); crowd(); };
  function crowd() { const live = people.filter(p => p.type === 'live').length, g = people.filter(p => p.type === 'ghost').length; many.textContent = live ? `지금 ${live + 1}명이 함께 있어요` : g ? `산책 나온 이웃 ${g}명` : '주민들과 놀아 보세요'; many.classList.toggle('on', !!live); }
  let calmDown = () => {}; crowd(); if (Town.on) Town.list().then(() => { if (!w.left) ghosts(); }).catch(() => {});
  P.now = Object.defineProperty(Object.assign(w, { ball, map, board, startFishing }), 'fishing', { get: () => fishing });
  return { el, enter() { calmDown = weatherOn(S.box); w.enter(); if (!P.who() && !P.asked) { P.asked = true; nameDialog(() => render()); } }, leave() { w.leave(); calmDown(); P.now = null; } };
}
/* 할 수 있는 것 */
function placeHelp(w, places = {}, more = []) {
  const d = dialog(h('h2', {}, '여기에서 할 수 있는 것'), h('ul', { class: 'deco-help tips' }, [[Touch.on ? '화면을 끌기' : '방향키, WASD', Touch.on ? '손가락을 댄 자리에 막대가 생겨요. 끝까지 밀면 뛰어요' : '걷기. Shift를 누르면 뛰어요. 마우스로 누르고 있어도 걸어요'], [Touch.on ? '노란 단추' : 'E, 스페이스', '가까이 있는 것과 이야기하거나 만지기. 아무것도 없으면 점프'], [Touch.on ? '얼굴 단추' : 'Q, 1부터 8', '표정과 몸짓'], [Touch.on ? '두 손가락으로 벌리기' : 'Ctrl + 마우스 휠', '크게 보기, 넓게 보기'], [Touch.on ? '아래 코드 칸' : 'T', '코드 쓰기. 그냥 말을 적어도 돼요'], ...more].map(([a, b]) => h('li', {}, h('b', {}, a), h('span', {}, b)))),
    Object.keys(places).length ? h('p', {}, h('b', {}, 'go로 갈 수 있는 곳: '), Object.keys(places).join(', ')) : '', helpList(c => { d.close(); if (c.includes('\n')) w.bar.wide(c); else w.bar.type(c); }, w.o.help), h('p', { class: 'small-print' }, '여기에서 한 말은 다른 사람에게도 보여요. 진짜 이름이나 학교, 전화번호는 말하지 마세요.'), h('div', { class: 'go' }, h('button', { class: 'btn px', type: 'button', onclick: () => d.close() }, '알겠어요'))); d.classList.add('wide-dlg'); const f = d.querySelector('details'); if (f) f.open = true;
}
/* 조작 바꾸기 */
function padDialog(done = () => {}) {
  const s = Store.d.set, seg = (key, list) => { const now = () => s[key] ?? list[0][0], e = h('div', { class: 'seg', role: 'group' }, list.map(([k, t]) => h('button', { type: 'button', 'aria-pressed': String(now() === k), onclick: b => { s[key] = k; Store.save(); Touch.show(); Sound.tap(); [...e.children].forEach(x => x.setAttribute('aria-pressed', String(x === b.currentTarget))); } }, t))); return e; };
  const d = dialog(h('h2', {}, '조작 바꾸기'), h('p', { class: 'label' }, '조이스틱'), seg('stick', [['auto', '손가락으로 쓸 때만'], ['on', '항상 보이기'], ['off', '숨기기']]), h('p', { class: 'small-print' }, '숨겨도 화면을 끌면 그 자리에 막대가 생겨요.'), h('p', { class: 'label' }, '크기'), seg('stickSize', [['', '보통'], ['big', '크게'], ['small', '작게']]), h('p', { class: 'label' }, '조이스틱 자리'), seg('lefty', [[false, '왼쪽'], [true, '오른쪽']]), h('p', { class: 'label' }, '누를 때 진동'), seg('buzz', [[true, '켜기'], [false, '끄기']]), h('div', { class: 'go' }, h('button', { class: 'btn px', type: 'button', onclick: () => d.close() }, '다 했어요'))); d.off = done;
}
