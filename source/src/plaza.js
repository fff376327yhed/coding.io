/* ═══════════════════════════════════════════════════════════
   5-10. 광장: 걸어 다니며 주민과 이웃을 만나고, 코드로 말하고 움직인다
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
    const dark = night(), key = SEASON + dark; if (made && made.key === key) return made;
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
    solids.push({ e: [108, 302, 86, 48], but: [148, 288, 90, 22] }); for (const [k, x, y] of PUT) { if (k === '눈사람' && SEASON !== '겨울') continue; if (k === '호박' && SEASON !== '가을') continue; item(k, x, y, /튤립|장미|해바라기|버섯/.test(k) ? { solid: null } : k === '텐트' ? { solid: [x - 16, y - 12, 32, 12] } : {}); }
    for (const [x, y] of TREES) { const T = item(M.TREE[SEASON], x, y, { solid: [x - 4, y - 5, 8, 5], still: true }); T.tree = true; } const goal = thing('goal', 388, 476, (g, x, y) => { g.r(x, y, 2, 24, '#fffdf6'); g.r(x + 38, y, 2, 24, '#fffdf6'); g.r(x, y, 40, 2, '#fffdf6'); g.a(0.5, () => { for (let i = 4; i < 38; i += 4) g.r(x + i, y + 2, 1, 20, '#fffdf6'); for (let j = 5; j < 22; j += 4) g.r(x + 2, y + j, 36, 1, '#fffdf6'); }); }, 40, 24, { still: true, solid: [388, 470, 2, 6] }); solids.push([426, 470, 2, 6], [388, 452, 40, 3]);
    const f = Math.max(0, Store.count()), tower = canvas(54, Art.miniHeight(f)), zones = FLOORS.map(F => [BAND[F.zone], ['#d2553a', '#1e9384', '#c98a1c', '#4f74bd', '#b04a68', '#5b5ca6', '#3f8fb3', '#8a5cb8', '#3f4f7a'][F.zone]]);
    const T = { name: 'tower', x: 352, y: 188 - tower.height, base: 186, w: 54, h: tower.height, cx: 368, c: tower, at: -1, n: 0, hit: {}, tall: true, paint(t) { if (t === this.at) return; this.at = t; Art.mini(tower, t, { n: f, total: FLOORS.length, zones, kind: (who() || {}).animal || 'beaver', night: dark, mine: false }); } }; things.push(T); solids.push([354, 176, 32, 10]);
    return made = { key, bg, things, piano, fountain, bell, goal, dark, land: makeGround(W, H, solids, 8), lights: [...PUT.filter(p => p[0] === '가로등').map(([, x, y]) => [x, y - 24, 48, '#c88a30']), [284, 512, 60, '#d07a28'], [116, 104, 56, '#c89038'], [620, 70, 76, '#b0467a'], [628, 250, 80, '#7a50b8'], [520, 110, 28, '#4a90b0'], [550, 110, 28, '#4a90b0']] };
  }

  /* ── 코드로 움직이기: 쓸 수 있는 말 ── */
  const HELP = [['say("안녕하세요");', '말하기. 40글자까지예요'], ['right(3);', '오른쪽으로 세 걸음. left, up, down도 있어요'], ['jump();', '폴짝'], ['dance();', '춤추기'], ['spin();', '빙글 돌기'], ['wave();', '손 흔들기'], ['emote("하트");', '머리 위에 그림: 하트, 별, 음표, 꽃, 느낌표, 점점점, 졸음, 물방울'], ['go("분수");', '그곳까지 걸어가기: ' + Object.keys(PLACES).join(', ')], ['talk();', '가까이 있는 주민에게 말 걸기'], ['fight();', '가까이 있는 주민이나 이웃과 코드로 싸우기'], ['sit();', '앉기'], ['wait(1);', '1초 기다리기'], ['for (let i = 0; i < 4; i++) {\n  right(2);\n  jump();\n}', '되풀이해서 움직이기']];
  const EMOTES = ['하트', '별', '음표', '꽃', '느낌표', '점점점', '졸음', '물방울'];
  /* 남에게 보이는 말은 나쁜 말, 전화번호, 주소를 가린다 */
  const clean = t => Town.soft(String(t ?? '').replace(/\s+/g, ' ').trim()).replace(/(https?:\/\/|www\.)\S+/gi, '(주소)').replace(/[\d０-９][\d０-９\s.\-]{6,}[\d０-９]/g, '(번호)').replace(/\S+@\S+/g, '(주소)').slice(0, 40);
  function program(src) {
    const wrong = (ko, tip) => { throw Object.assign(new Error(ko), { ko, tip }); }, steps = (v, f) => { const n = Math.round(Number(v ?? 1)); if (!Number.isFinite(n)) wrong(`[[${f}]]의 괄호 안에는 몇 걸음인지 숫자를 넣어요.`, `[[${f}(3);]]처럼 써 보세요.`); return clamp(n, -30, 30); };
    const acts = R => R.events.slice(0, 80).map(e => ({ do: e.name, args: e.args, line: e.line })), api = ({ emit }) => {
      const walk = (f, dx, dy) => v => { const n = steps(v, f); emit('walk', [dx * Math.sign(n || 1), dy * Math.sign(n || 1), Math.abs(n)]); }, plain = k => () => { emit(k, []); };
      return { say: t => { if (t === undefined) wrong('무슨 말을 할지 비어 있어요.', '[[say("안녕");]]처럼 따옴표 안에 적어 보세요.'); emit('say', [clean(t)]); }, right: walk('right', 1, 0), left: walk('left', -1, 0), up: walk('up', 0, -1), down: walk('down', 0, 1), jump: plain('jump'), dance: plain('dance'), spin: plain('spin'), wave: plain('wave'), sit: plain('sit'), talk: plain('talk'), fight: plain('fight'), wait: s => emit('wait', [clamp(Number(s) || 1, 0, 10)]),
        emote: k => { if (!EMOTES.includes(k)) wrong(`‘${String(k).slice(0, 12)}’ 그림은 없어요.`, EMOTES.join(', ') + '를 쓸 수 있어요.'); emit('emote', [k]); }, go: k => { if (!PLACES[k]) wrong(`‘${String(k).slice(0, 12)}’이라는 곳을 모르겠어요.`, Object.keys(PLACES).join(', ') + '에 갈 수 있어요.'); emit('go', [k]); } };
    };
    const R = Engine.run(src, { globals: api, maxTrace: 0, maxSteps: 20000, maxMs: 400 }); R.acts = acts(R); R.said = (R.outs || []).map(o => o.text); return R;
  }

  /* ── 오늘의 부탁: 날마다 세 가지 ── */
  const ERRANDS = { talk: ['주민 세 명과 이야기하기', 3], code: ['코드로 말하거나 움직이기', 3], quiz: ['주민이 내는 퀴즈 맞히기', 1], fish: ['낚시로 두 마리 낚기', 2], game: ['오락실에서 한 판 하기', 1], duel: ['대결장에서 이기기', 1], maze: ['코드 미로 한 단계 빠져나오기', 1], coin: ['분수에 동전 던지기', 1], ball: ['골대에 공 넣기', 1], piano: ['무대 앞 건반 밟기', 5] };
  const errands = () => { const k = dayKey(); let d = Store.d.errand; if (!d || d.k !== k) { let s = [...k].reduce((a, c) => Math.imul(a, 31) + c.charCodeAt(0) | 0, 7); const r = () => { s = Math.imul(s ^ (s >>> 15), 2246822519) + 1 | 0; return s >>> 0; }; d = Store.d.errand = { k, pick: Object.keys(ERRANDS).map(x => [r(), x]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(x => x[1]), n: {} }; } return d; };
  function did(k, n = 1) { const d = errands(); if (!d.pick.includes(k)) return; const [name, want] = ERRANDS[k], was = d.n[k] || 0; if (was >= want) return; d.n[k] = Math.min(want, was + n); if (d.n[k] >= want) { toast(Folk.still('beaver'), h('b', {}, '오늘의 부탁 하나를 해냈어요'), h('span', {}, name)); if (d.pick.every(x => (d.n[x] || 0) >= ERRANDS[x][1])) { plus('errand'); award('errand'); setTimeout(Sound.fanfare, 300); } } Store.save(); }

  return { M, TILE, SPEED, PUT, FOLKS, BRICKS, PLACES, HELP, EMOTES, ERRANDS, build, program, clean, errands, did, who, best, plus };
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
  const P = Plaza, M = P.M, map = P.build(), land = map.land, S = makeStage(M.W, M.H), { DOWN, UP } = Folk, tags = h('div', { class: 'tags', 'aria-hidden': 'true' }), prompt = h('button', { class: 'prompt px', type: 'button', hidden: true, tabindex: '-1', onclick: () => act() });
  let raf = 0, last = 0, t = 8, left = false, queue = [], now = 0, near = null, talking = null, fishing = null, bloom = null; const people = [], ball = { x: 470, y: 420, vx: 0, vy: 0, roll: 0 }, start = P.at || [368, 470];
  /* 사람 하나: 나, 주민, 이웃이 모두 같은 꼴이다 */
  function person(o) { const p = { dir: DOWN, step: 0, walk: 0, path: [], up: 0, act: '', until: 0, say: '', sayUntil: 0, emote: '', emoteUntil: 0, wait: 800 + Math.random() * 4000, hx: o.x, hy: o.y, ...o }; p.tag = h('div', { class: 'who-tag ' + (p.type || '') }, h('b', {}, p.name)); tags.append(p.tag); people.push(p); return p; }
  const remove = p => { p.tag.remove(); const i = people.indexOf(p); if (i >= 0) people.splice(i, 1); };
  const id = P.who() || { name: '나', animal: 'beaver' }, me = person({ type: 'me', kind: id.animal, name: id.name, x: start[0], y: start[1], dir: UP });
  P.FOLKS.forEach((f, i) => person({ type: 'npc', ...f, i }));

  /* ── 말풍선과 몸짓 ── */
  const speak = (p, text, ms = 3600) => { if (!text) return; p.say = text; p.sayUntil = now + Math.max(ms, text.length * 110); let b = p.tag.querySelector('.talk'); if (!b) p.tag.append(b = h('span', { class: 'talk' })); b.textContent = text; };
  const gesture = (p, k, ms) => { p.act = k; p.actAt = now; p.until = now + ms; }, mood = (p, k) => { p.emote = k; p.emoteUntil = now + 2200; }, free = () => !talking && !fishing;

  /* ── 가까이 가면 할 수 있는 일 ── */
  const poke = T => { T.n++; T.hit.at = t; T.redo = true; const o = T.item; if (o && o.tune) o.tune.forEach((k, j) => setTimeout(() => Sound.pluck(k), j * 130)); else if (o && o.pop) Sound.pop(); else Sound.tap(); hop.set(T, now); if (o && o.say) speak(me, o.say, 1800); }, hop = new Map();
  const spots = [
    [116, 138, 22, '도서관 들어가기', () => go('review')], [620, 138, 22, '오락실 들어가기', () => go('arcade')], [368, 196, 24, '내 탑으로', () => go('')], [368, 536, 26, '마을로 나가기', () => go('town')], [208, 472, 24, '코드 미로 들어가기', () => go('maze')], [560, 454, 46, '코드로 싸우기', () => go('duel')],
    [166, 302, 26, '낚시하기', () => startFishing()], [270, 242, 22, '게시판 보기', () => board()], [520, 136, 14, '음료수 뽑기', () => drink()], [550, 136, 14, '음료수 뽑기', () => drink()], [420, 130, 18, '망원경 보기', () => scope()],
    [512, 412, 18, '종 치기', () => { map.bell.hit[0] = t + 14; map.bell.redo = true; [7, 7].forEach((k, i) => setTimeout(() => Sound.pluck(k), i * 420)); people.forEach(p => { if (p.type === 'npc' && Math.hypot(p.x - 512, p.y - 404) < 200) { gesture(p, 'jump', 500); } }); }],
    ...[290, 446].flatMap(x => [266, 358].map(y => [x, y + 4, 15, '앉기', () => { me.x = x; me.y = y + 2; me.dir = DOWN; gesture(me, 'sit', 6e5); }])),
    [284, 530, 22, '장작 넣기', () => { const T = map.things.find(x => x.name === '모닥불'); T.warm = now + 12000; Sound.brick(); Fx.burst(at(284, 512), 14, ['별']); speak(me, '따뜻하다.', 1800); }], [436, 430, 18, '그네 타기', () => { me.x = 436; me.y = 424; me.dir = DOWN; gesture(me, 'swing', 6e5); }]
  ].map(([x, y, r, label, run]) => ({ x, y, r, label, run }));
  [[368, 346], [320, 320], [416, 320], [368, 286]].forEach(([x, y]) => spots.push({ x, y, r: 20, label: '동전 던지기', run: coin }));
  for (const T of map.things) if (T.item && !/벤치|그네|모닥불/.test(T.name)) spots.push({ x: T.cx, y: T.base + 4, r: 15, label: T.tree ? '나무 흔들기' : T.name === '표지판' ? '표지판 읽기' : `${T.name} 만져 보기`, low: true, run: () => { poke(T); if (T.tree) { Fx.burst(at(T.cx, T.base - 24), 12, [SEASON === '봄' ? '꽃' : SEASON === '겨울' ? '별' : '물방울']); } if (T.name === '표지판') speak(me, { 210: '낚시터: 부두 끝에서 낚시해요', 526: '대결장: 코드로 겨뤄요', 214: '코드 미로: 말로 길을 알려 줘요' }[T.cx] || '', 3600); } });
  const gold = P.BRICKS.map(([x, y], i) => ({ x, y, i })).filter(b => !P.best('brick.' + b.i)).map(b => { const c = canvas(12, 9), T = { name: '금벽돌', x: b.x - 6, y: b.y - 9, base: b.y, w: 12, h: 9, cx: b.x, c, n: 0, hit: {}, at: -1, paint(k) { if (this.at === k) return; this.at = k; const g = c.getContext('2d'); g.clearRect(0, 0, 12, 9); M.BUILD.brick.draw(Art.brush(g, k), 0, 0, k); } }; T.spot = { x: b.x, y: b.y + 4, r: 18, label: '금벽돌 줍기', run() { P.best('brick.' + b.i, 1); gold.splice(gold.indexOf(T), 1); spots.splice(spots.indexOf(T.spot), 1); near = null; const n = P.BRICKS.filter((_, k) => P.best('brick.' + k)).length; Sound.fanfare(); Fx.burst(at(b.x, b.y), 20); toast(h('b', {}, `숨은 금벽돌 ${n} / ${P.BRICKS.length}`), h('span', {}, n === P.BRICKS.length ? '모두 찾았어요!' : '광장 어딘가에 더 숨어 있어요')); if (n === P.BRICKS.length) award('bricks'); } }; spots.push(T.spot); return T; });
  function at(x, y) { const r = S.c.getBoundingClientRect(), [a, b] = S.toBox(x, y); return [r.left + a, r.top + b]; }

  const FORTUNE = ['오늘은 코드가 한 번에 돌아가는 날이에요.', '에러가 나도 금방 찾을 수 있어요.', '새 친구를 만날지도 몰라요.', '빵을 먹으면 좋은 생각이 떠올라요.', '어제 못 푼 문제가 오늘은 풀려요.', '세미콜론을 조심하세요.', '복습하면 두 배로 좋은 날이에요.', '오늘 쓴 코드는 오래 기억에 남아요.'];
  function coin() { map.fountain.n++; Sound.pop(); setTimeout(() => Sound.pluck(6), 260); Fx.burst(at(368, 300), 12, ['물방울']); speak(me, FORTUNE[(Number(dayKey().replace(/-/g, '')) + map.fountain.n) % FORTUNE.length], 4200); P.did('coin'); }
  function drink() { const k = dice.pick(['콜라', '사이다', '포도 주스', '딸기 우유', '옥수수 수염차', '따뜻한 코코아', '빈 깡통']); Sound.brick(); setTimeout(() => { Sound.pop(); mood(me, k === '빈 깡통' ? '점점점' : '하트'); speak(me, k === '빈 깡통' ? '빈 깡통이 나왔어요…' : `${World.josa(k, k + '이', k + '가')} 나왔어요!`, 2400); }, 380); }
  function scope() { const f = Store.count(); dialog(h('h2', {}, '망원경으로 본 풍경'), (() => { const c = canvas(160, 60), g = Art.brush(c.getContext('2d'), t), dark = night(); g.r(0, 0, 160, 60, dark ? '#16204a' : '#84c9f2'); g.disc(128, 12, 6, dark ? '#fff2a8' : '#ffd44d'); for (let i = 0; i < 20; i++) if (dark) g.r(M.noise(i, 1) * 160, M.noise(i, 2) * 34, 1, 1, '#fff'); for (let i = 0; i < 9; i++) { const w = 12 + i * 5 % 9, hh = 10 + (i * 13) % 26; g.r(i * 18, 60 - hh, w, hh, dark ? '#26346e' : '#5d8fc0'); } const hh = 6 + f; g.r(74, 56 - hh, 12, hh, '#d2553a'); for (let i = 0; i < f; i += 2) g.r(76, 54 - i, 8, 1, '#ffe9a0'); g.r(0, 56, 160, 4, dark ? '#1e5a3a' : '#5bb35a'); return c; })(), h('p', {}, f ? `저 멀리 ${f}층짜리 내 탑이 보여요.` : '아직 내 탑이 안 보여요. 1층부터 지어 볼까요?'), h('div', { class: 'go' }, h('button', { class: 'btn px', type: 'button', onclick: () => go('') }, '탑으로 가기'), h('button', { class: 'btn plain px', type: 'button', onclick: e => e.currentTarget.closest('dialog').close() }, '닫기'))); }
  function board() {
    const d = P.errands(), list = Town.cached().slice().sort((a, b) => b.t - a.t).slice(0, 4);
    const g = dialog(h('h2', {}, '게시판'), h('p', { class: 'label' }, '오늘의 부탁'), h('ul', { class: 'errands' }, d.pick.map(k => { const [name, want] = P.ERRANDS[k], n = d.n[k] || 0; return h('li', { class: n >= want ? 'done' : '' }, h('span', { class: 'tick' }), h('span', {}, name), h('em', {}, `${Math.min(n, want)} / ${want}`)); })), h('p', { class: 'small-print' }, `모두 해낸 날 ${P.best('errand')}일`),
      h('p', { class: 'label' }, '마을 소식'), h('ul', { class: 'news' }, list.length ? list.map(v => h('li', {}, Folk.still(v.a), h('span', {}, `${v.n}, ${v.f}층까지 (${agoOf(v.t)})`))) : h('li', {}, h('span', {}, '아직 새 소식이 없어요.'))), h('p', { class: 'label' }, '숨은 금벽돌'), h('p', {}, `${P.BRICKS.filter((_, k) => P.best('brick.' + k)).length} / ${P.BRICKS.length}개 찾았어요.`), h('div', { class: 'go' }, h('button', { class: 'btn px', type: 'button', onclick: () => g.close() }, '닫기')));
  }

  /* ── 낚시: 찌가 쏙 들어갔을 때 누른다 ── */
  const FISH = [['붕어', 30], ['금붕어', 20], ['줄무늬 잉어', 16], ['장화', 12], ['세미콜론 물고기', 10], ['해마', 6], ['별 물고기', 4], ['황금 잉어', 2]];
  function startFishing() { me.x = 158; me.y = 302; me.dir = Folk.LEFT; me.path = []; queue = []; fishing = { bite: now + 1600 + Math.random() * 3600, end: 0, got: 0 }; Sound.tap(); speak(me, '…', 1200); ready('낚아채기'); }
  function pull() {
    const f = fishing; if (!f) return; const ok = now > f.bite && now < f.bite + 1000; fishing = null; ready();
    if (!ok) { Sound.oops(); speak(me, now < f.bite ? '너무 빨랐어요.' : '놓쳤어요.', 1800); return; }
    let r = Math.random() * FISH.reduce((a, x) => a + x[1], 0), name = FISH[0][0]; for (const [k, w] of FISH) { if ((r -= w) <= 0) { name = k; break; } } const n = P.plus('fish.' + name), kinds = FISH.filter(([k]) => P.best('fish.' + k)).length; Sound.brick(); setTimeout(Sound.fanfare, 200); Fx.burst(at(130, 300), 16, ['물방울', '별']); gesture(me, 'jump', 500); speak(me, `${World.josa(name, name + '을', name + '를')} 낚았어요!`, 2800); P.did('fish'); if (n === 1) toast(h('b', {}, `새로 낚은 것: ${name}`), h('span', {}, `낚시 도감 ${kinds} / ${FISH.length}`)); if (kinds === FISH.length) award('fish');
  }

  /* ── 주민과 이야기하기 ── */
  const box = h('section', { class: 'chat px', hidden: true, 'aria-live': 'polite' });
  function talk(p) {
    queue = []; me.path = []; talking = p; p.path = []; p.dir = Folk.face(me.x - p.x, me.y - p.y); me.dir = Folk.face(p.x - me.x, p.y - me.y); p.said = p.said || []; Sound.met(dice.int(0, 4)); if (p.type === 'npc') P.did('talk'); ready(); hud();
    const heart = () => { const n = Math.min(5, P.best('pal.' + p.name)); return h('span', { class: 'hearts', title: `친한 정도 ${n} / 5` }, Array.from({ length: 5 }, (_, i) => h('i', { class: i < n ? 'on' : '' }))); };
    const end = () => { if (talking === p) talking = null; box.hidden = true; box.replaceChildren(); hud(); S.box.focus({ preventScroll: true }); }, btn = (text, run, plain = true) => h('button', { class: 'btn small px' + (plain ? ' plain' : ''), type: 'button', onclick: run }, text);
    const line = (text, ...acts) => { box.hidden = false; speak(p, text, 2600); box.replaceChildren(Folk.still(p.kind), h('div', {}, h('p', { class: 'who' }, h('b', {}, p.name), p.type === 'npc' ? heart() : h('small', {}, p.type === 'live' ? '지금 광장에 있어요' : '산책 중인 이웃')), h('p', { class: 'text' }, text), h('div', { class: 'go' }, acts, btn('그만', end)))); const b = box.querySelector('.btn'); if (b && !coarse.matches) b.focus({ preventScroll: true }); };
    if (p.type !== 'npc') {
      const see = () => { P.at = [me.x, me.y]; go('visit-' + p.id); }, hi = ['안녕하세요! 놀러 와 줘서 고마워요.', `저는 지금 ${p.f || 0}층까지 지었어요.`, '제 방도 구경하고 가세요.']; line(p.type === 'live' ? '무엇을 할까요?' : dice.pick(hi), btn('인사하기', () => { end(); gesture(me, 'wave', 1400); gesture(p, 'wave', 1400); mood(me, '하트'); mood(p, '하트'); share({ e: 'wave' }); }, false), p.tower !== false ? btn('탑 구경 가기', see) : '', btn('코드로 싸우기', () => { P.at = [me.x, me.y]; go('duel-' + p.id); }), btn('안 보기', () => { end(); Town.hide(p.id); remove(p); toast(h('b', {}, '이 이웃을 가렸어요'), h('span', {}, '내 화면에는 더 나오지 않아요')); })); return;
    }
    const more = { errand: ['오늘의 부탁 보기', () => { end(); board(); }], music: ['노래 틀기', () => { end(); concert(); }], fish: ['낚시하러 가기', () => { end(); walkTo(166, 302, () => startFishing()); }], maze: ['코드 미로 가기', () => go('maze')], quiz: ['복습하러 가기', () => go('review')], ball: ['공 가져오기', () => { end(); ball.x = me.x + 14; ball.y = me.y + 4; ball.vx = ball.vy = 0; Sound.pop(); }], arcade: ['오락실 가기', () => go('arcade')], duel: ['대결하러 가기', () => go('duel')] }[p.more];
    const next = () => { const fresh = p.says.filter(s => !p.said.includes(s)), s = dice.pick(fresh.length ? fresh : p.says); p.said = [...p.said, s].slice(-p.says.length + 1); line(s, btn('더 이야기하기', next, false), btn('퀴즈 풀기', quiz), more ? btn(more[0], more[1]) : ''); };
    const quiz = () => {
      const built = FLOORS.filter(F => Store.floor(F.id)); if (!built.length) { line('1층을 지으면 퀴즈를 내 줄게요.', btn('1층 지으러 가기', () => go('floor-1'), false)); return; } const q = Quiz.make(dice.pick(built), dice.pick(['quiz', 'card', 'blank'])); if (!q) { next(); return; }
      let good = false; const it = Quiz.box({ q, last: true, word: ['닫기', '닫기'], next: () => d.close(), done: ok => { good = ok; Review.mark(q.F, ok, true); if (ok) { P.did('quiz'); const n = P.plus('pal.' + p.name); if (n === 5) { toast(Folk.still(p.kind), h('b', {}, `${World.josa(p.name, p.name + '과', p.name + '와')} 단짝이 됐어요`), h('span', {}, '하트 다섯 개를 모두 채웠어요')); award('pal'); } } } }), d = dialog(h('div', { class: 'quiz-who' }, Folk.still(p.kind), h('p', {}, h('b', {}, `${p.name}의 퀴즈`), h('span', {}, `${q.no}층 ${q.F.name}`))), it.el); d.off = () => { it.stop(); if (good) { mood(p, '하트'); gesture(p, 'jump', 500); } if (!left) line(good ? '정답이에요! 역시 대단해요.' : '괜찮아요. 다음에 또 풀어 봐요.', btn('하나 더', quiz, false)); };
    };
    next();
  }
  function concert() { const notes = [0, 2, 4, 5, 4, 2, 0, 2, 4, 7, 5, 4, 2, 4, 0]; map.things.filter(T => T.h > 80 && T.cx === 628).forEach(T => { T.n++; }); notes.forEach((k, i) => setTimeout(() => { if (left) return; Sound.pluck(k); map.piano.hit[k] = t + 2; if (i % 3 === 0) people.forEach(p => { if (p.type === 'npc' && Math.hypot(p.x - 628, p.y - 330) < 190) { gesture(p, 'dance', 900); mood(p, '음표'); } }); }, i * 300)); }

  /* ── 코드 칸 ── */
  const input = h('input', { type: 'text', id: 'plaza-code', spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', autocorrect: 'off', maxlength: 300, placeholder: 'say("안녕");', 'aria-label': '코드로 말하고 움직이기' }), err = h('div', { class: 'cmd-err', role: 'status' }), past = Store.draft('plaza.past') ? JSON.parse(Store.draft('plaza.past')) : []; let back = -1;
  function run(src) {
    src = String(src).trim(); err.replaceChildren(); if (!src) return true; if (!window.acorn) return false;
    /* 코드가 아니라 그냥 말을 적었으면 say로 바꿔 준다 */
    if (!/[()=;{}]/.test(src)) { src = `say(${JSON.stringify(src.replace(/^["'`]|["'`]$/g, ''))});`; err.replaceChildren(h('p', {}, '이렇게 바꿔서 말했어요. ', h('code', {}, src))); }
    const R = P.program(src); if (R.error) { Sound.oops(); err.replaceChildren(h('p', { class: 'bad' }, src.includes('\n') ? `${R.error.line}번째 줄: ` : '', rich(R.error.ko), ' ', R.error.tip ? rich(R.error.tip) : '')); return false; }
    if (past[0] !== src) { past.unshift(src); past.length = Math.min(past.length, 20); Store.draft('plaza.past', JSON.stringify(past)); } back = -1; stand(); queue = [...R.acts]; for (const s of R.said.slice(0, 1)) speak(me, `(혼잣말) ${Plaza.clean(s)}`); if (queue.length) P.did('code'); Store.attend(); return true;
  }
  const enter = () => { if (run(input.value)) { input.value = ''; } }, type = s => { Sound.tap(); const i = s.indexOf('|'); input.value = s.replace('|', ''); input.focus(); if (i >= 0) input.setSelectionRange(i, i); };
  input.addEventListener('keydown', e => { if (e.isComposing || e.keyCode === 229) return; if (e.key === 'Enter') { e.preventDefault(); enter(); } else if (e.key === 'Escape') { input.blur(); S.box.focus({ preventScroll: true }); } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { const k = clamp(back + (e.key === 'ArrowUp' ? 1 : -1), -1, past.length - 1); if (k !== back) { e.preventDefault(); back = k; input.value = k < 0 ? '' : past[k].replace(/\n\s*/g, ' '); } } else if (e.key === '"' && input.selectionStart === input.selectionEnd) { const a = input.selectionStart, v = input.value; if (v[a] === '"') { e.preventDefault(); input.setSelectionRange(a + 1, a + 1); } else if (!v[a] || /[\s)]/.test(v[a])) { e.preventDefault(); input.setRangeText('""', a, a, 'start'); input.setSelectionRange(a + 1, a + 1); } } });
  const CHIPS = [['말하기', 'say("|");'], ['오른쪽', 'right(3);'], ['왼쪽', 'left(3);'], ['위', 'up(3);'], ['아래', 'down(3);'], ['점프', 'jump();'], ['춤', 'dance();'], ['인사', 'wave();'], ['그림', 'emote("하트");'], ['가기', 'go("분수");']];
  const cmd = h('div', { class: 'cmd' }, err, h('div', { class: 'cmd-chips' }, CHIPS.map(([n, s]) => h('button', { type: 'button', title: s.replace('|', ''), onclick: () => { if (s.includes('|') || /go|emote/.test(s)) type(s); else { Sound.tap(); run(s); } } }, n)), h('button', { type: 'button', onclick: () => wide() }, '길게 쓰기'), h('button', { type: 'button', onclick: () => help() }, '도움말')), h('div', { class: 'cmd-row' }, h('span', { class: 'sign', 'aria-hidden': 'true' }, '›'), input, h('button', { class: 'btn small px', type: 'button', onclick: enter }, svg('play'), h('span', {}, '실행'))));
  /* 여러 줄로 길게 쓰기 */
  function wide() {
    const note = h('div', { 'aria-live': 'polite' }), ed = makeEditor({ value: Store.draft('plaza') ?? 'for (let i = 0; i < 4; i++) {\n  right(2);\n  jump();\n}\nsay("짜잔!");', min: 8, label: '광장에서 실행할 코드', onRun: () => doRun(), onInput: v => { Store.draft('plaza', v); ed.clear(); note.replaceChildren(); } });
    const doRun = () => { const R = P.program(ed.value); if (R.error) { ed.mark(R.error.line, '', 'err'); note.replaceChildren(h('div', { class: 'note err px' }, h('h2', {}, `${R.error.line}번째 줄에서 멈췄어요`), h('p', {}, rich(R.error.ko)), h('p', {}, rich(R.error.tip || '')))); Sound.oops(); return; } d.close(); run(ed.value); };
    const d = dialog(h('h2', {}, '코드로 움직이기'), h('p', {}, '반복문이나 함수도 쓸 수 있어요. 쓰던 코드는 저절로 저장돼요.'), ed.el, note, h('div', { class: 'go' }, h('button', { class: 'btn px', type: 'button', onclick: doRun }, svg('play'), '실행'), h('button', { class: 'btn plain px', type: 'button', onclick: () => d.close() }, '닫기')), h('details', { class: 'fold' }, h('summary', {}, h('b', {}, '쓸 수 있는 말')), h('ul', { class: 'deco-help' }, P.HELP.map(([c, s]) => h('li', {}, h('button', { type: 'button', onclick: () => { const v = ed.value.replace(/\s*$/, ''); ed.value = (v ? v + '\n' : '') + c + '\n'; Store.draft('plaza', ed.value); Sound.tap(); } }, h('code', {}, c.split('\n')[0] + (c.includes('\n') ? ' …' : ''))), h('span', {}, s)))))); d.classList.add('wide-dlg');
  }
  const help = () => { const d = dialog(h('h2', {}, '광장에서 할 수 있는 것'), h('ul', { class: 'deco-help tips' }, [[coarse.matches ? '왼쪽 아래 막대' : '방향키, WASD', '걷기. 땅을 눌러도 그리로 걸어가요'], [coarse.matches ? '오른쪽 아래 단추' : 'E, 스페이스', '가까이 있는 것과 이야기하거나 만지기'], [coarse.matches ? '아래 코드 칸' : 'T', '코드 쓰기']].map(([a, b]) => h('li', {}, h('b', {}, a), h('span', {}, b)))), h('p', { class: 'label' }, '코드로 할 수 있는 말'), h('ul', { class: 'deco-help' }, P.HELP.map(([c, s]) => h('li', {}, h('button', { type: 'button', onclick: () => { d.close(); if (c.includes('\n')) { Store.draft('plaza', c); wide(); } else type(c); } }, h('code', {}, c.split('\n')[0] + (c.includes('\n') ? ' …' : ''))), h('span', {}, s)))), h('p', { class: 'small-print' }, '광장에서 한 말은 다른 사람에게도 보여요. 진짜 이름이나 학교, 전화번호는 말하지 마세요.'), h('div', { class: 'go' }, h('button', { class: 'btn px', type: 'button', onclick: () => d.close() }, '알겠어요'))); };

  /* ── 걷기 ── */
  const stand = () => { if (/sit|swing/.test(me.act)) { me.act = ''; me.until = 0; const [x, y] = land.near(me.x, me.y + 6); me.x = x; me.y = y; } };
  function walkTo(x, y, then) { stand(); if (fishing) { fishing = null; ready(); } me.path = land.path([me.x, me.y], [x, y]); me.then = then || null; }
  function moveBy(p, dx, dy, dt) { const [x, y] = land.slide(p.x, p.y, dx, dy), went = Math.hypot(x - p.x, y - p.y); p.dir = Folk.face(dx, dy, p.dir); p.x = x; p.y = y; if (went > 0.05) { p.walk += dt; p.moved = now; } return went; }
  function follow(p, speed, dt) { const to = p.path[0]; if (!to) return false; const dx = to[0] - p.x, dy = to[1] - p.y, d = Math.hypot(dx, dy), s = speed * dt / 1000; if (d <= s) { p.x = to[0]; p.y = to[1]; p.path.shift(); p.moved = now; p.walk += dt; return true; } const went = moveBy(p, dx / d * s, dy / d * s, dt); if (went < s * 0.2) { p.stuck = (p.stuck || 0) + dt; if (p.stuck > 500) { p.path = []; p.stuck = 0; } } else p.stuck = 0; return true; }
  /* 코드에서 나온 일을 하나씩 한다 */
  function doNext(dt) {
    const a = queue[0]; if (!a) return; if (!a.on) {
      a.on = now; const [x, y, z] = a.args; if (a.do === 'say') { speak(me, x); Sound.met(dice.int(0, 4)); share({ s: x }); a.for = 700; } else if (a.do === 'walk') { a.left = z * P.TILE; stand(); } else if (a.do === 'jump') { gesture(me, 'jump', 460); Sound.tap(); share({ e: 'jump' }); a.for = 500; } else if (a.do === 'dance') { gesture(me, 'dance', 2200); mood(me, '음표'); share({ e: 'dance' }); [0, 2, 4, 2, 5, 4].forEach((k, i) => setTimeout(() => !left && Sound.pluck(k), i * 190)); a.for = 2200; } else if (a.do === 'spin') { gesture(me, 'spin', 700); share({ e: 'spin' }); a.for = 720; } else if (a.do === 'wave') { gesture(me, 'wave', 1200); share({ e: 'wave' }); a.for = 900; people.forEach(p => { if (p.type === 'npc' && Math.hypot(p.x - me.x, p.y - me.y) < 70) { gesture(p, 'wave', 1200); mood(p, '하트'); } }); } else if (a.do === 'emote') { mood(me, x); share({ e: x }); Sound.met(1); a.for = 900; } else if (a.do === 'sit') { gesture(me, 'sit', 6e5); share({ e: 'sit' }); a.for = 300; } else if (a.do === 'wait') a.for = x * 1000; else if (a.do === 'go') walkTo(...P.PLACES[x]); else if (a.do === 'talk' || a.do === 'fight') { const p = closest(a.do === 'fight' ? 90 : 90); queue.shift(); if (!p) { speak(me, '가까이에 아무도 없어요.', 1800); return; } if (a.do === 'talk') talk(p); else { P.at = [me.x, me.y]; go(p.type === 'npc' ? 'duel' : 'duel-' + p.id); } return; }
    }
    if (a.do === 'walk') { const s = Math.min(a.left, P.SPEED * dt / 1000), went = moveBy(me, a.args[0] * s, a.args[1] * s, dt); a.left -= s; if (went < s * 0.2) a.stuck = (a.stuck || 0) + dt; if (a.left <= 0.01 || a.stuck > 260) queue.shift(); } else if (a.do === 'go') { if (!me.path.length) queue.shift(); } else if (now - a.on >= a.for) queue.shift();
  }
  const closest = r => people.filter(p => p !== me).map(p => [Math.hypot(p.x - me.x, p.y - me.y), p]).filter(([d]) => d < r).sort((a, b) => a[0] - b[0]).map(x => x[1])[0];
  function act() { if (talking) return; if (fishing) { pull(); return; } if (/sit|swing/.test(me.act)) { stand(); return; } if (near) near.run(); }
  function ready(text) { if (text) { pad.act.textContent = text; pad.act.hidden = false; } else pad.act.textContent = ''; }

  /* ── 한 장면 ── */
  function step(dt) {
    t = 8 + Math.floor(now / 125); const [dx, dy] = free() ? pad.dir : [0, 0];
    if (dx || dy) { stand(); queue = []; me.path = []; me.then = null; const s = P.SPEED * dt / 1000; moveBy(me, dx * s, dy * s, dt); } else if (queue.length && free()) doNext(dt); if (me.path.length && free()) { follow(me, P.SPEED, dt); if (!me.path.length && me.then) { const f = me.then; me.then = null; f(); } }
    for (const p of people) {
      if (p === me) continue; if (p.type === 'live') { if (p.path.length) follow(p, P.SPEED * (p.path.length > 1 ? 1.5 : 1), dt); else if (now - (p.moved || 0) > 120) p.dir = p.face; continue; } if (talking === p || now < p.until) continue;
      if (p.path.length) { follow(p, 34, dt); continue; } p.wait -= dt; if (p.wait > 0 || !p.roam) { if (!p.roam && Math.random() < dt / 5000) p.dir = DOWN; continue; } p.wait = 1500 + Math.random() * 6000; const a = Math.random() * 6.28, r = Math.random() * p.roam, to = [p.hx + Math.cos(a) * r, p.hy + Math.sin(a) * r * 0.7]; if (land.free(...to) && Math.hypot(to[0] - p.x, to[1] - p.y) < 90) p.path = [to];
    }
    /* 공: 몸에 닿으면 굴러간다 */
    for (const p of people) { const d = Math.hypot(ball.x - p.x, ball.y - p.y); if (d < 11 && now - (p.moved || 0) < 120) { const a = Math.atan2(ball.y - p.y, ball.x - p.x); ball.vx = Math.cos(a) * 150; ball.vy = Math.sin(a) * 150; if (p === me && now - (ball.beep || 0) > 300) { ball.beep = now; Sound.pop(); } } }
    if (Math.abs(ball.vx) + Math.abs(ball.vy) > 3) { const s = dt / 1000, nx = ball.x + ball.vx * s, ny = ball.y + ball.vy * s; if (land.free(nx, ball.y)) ball.x = nx; else ball.vx *= -0.7; if (land.free(ball.x, ny)) ball.y = ny; else ball.vy *= -0.7; const k = Math.exp(-s * 1.7); ball.vx *= k; ball.vy *= k; ball.roll += Math.hypot(ball.vx, ball.vy) * s; }
    if (ball.x > 391 && ball.x < 425 && ball.y > 454 && ball.y < 474 && !ball.in) { ball.in = true; Sound.fanfare(); Fx.burst(at(408, 460), 24); P.did('ball'); const n = P.plus('goal'); people.forEach(p => { if (p.type === 'npc' && Math.hypot(p.x - 408, p.y - 460) < 160) { gesture(p, 'jump', 500); mood(p, '느낌표'); } }); speak(people.find(p => p.name === '바둑'), `골! 지금까지 ${n}골이에요.`); setTimeout(() => { ball.x = 408; ball.y = 400; ball.vx = ball.vy = 0; ball.in = false; }, 1400); }
    /* 건반 */
    if (me.y > 314 && me.y < 334 && me.x > 572 && me.x < 684) { const k = clamp(Math.floor((me.x - 572) / 14), 0, 7); if (k !== me.key) { me.key = k; Sound.note(['도', '레', '미', '파', '솔', '라', '시', '높은도'][k]); map.piano.hit[k] = t + 3; P.did('piano'); } } else me.key = -1; for (const p of people) { if (p.type !== 'live') continue; const k = p.y > 314 && p.y < 334 && p.x > 572 && p.x < 684 ? clamp(Math.floor((p.x - 572) / 14), 0, 7) : -1; if (k !== p.key && k >= 0) map.piano.hit[k] = t + 3; p.key = k; }
    /* 가장 가까운 것 하나에 이름표를 띄운다 */
    let found = null, most = 1e9; if (free()) { for (const s of spots) { const d = Math.hypot(s.x - me.x, s.y - me.y) + (s.low ? 6 : 0); if (d < s.r + (s.low ? 6 : 0) && d < most) { most = d; found = s; } } for (const p of people) { if (p === me) continue; const d = Math.hypot(p.x - me.x, p.y - me.y) - 12; if (d < 14 && d < most) { most = d; found = p.spot ||= { get x() { return p.x; }, get y() { return p.y; }, label: `${p.name}에게 말 걸기`, run: () => talk(p), p }; } } }
    if (found !== near) { near = found; hud(); } if (fishing && now > fishing.bite + 1400) { fishing = null; speak(me, '놓쳤어요.', 1600); ready(); hud(); } if (fishing && !fishing.rang && now > fishing.bite) { fishing.rang = true; mood(me, '느낌표'); Sound.pluck(7); }
    share();
  }
  function hud() { const text = /sit|swing/.test(me.act) ? '일어나기' : near ? near.label : ''; prompt.hidden = !near || coarse.matches || !free(); if (near && !coarse.matches) prompt.replaceChildren(h('kbd', {}, 'E'), near.label); if (!fishing) { pad.act.textContent = text; pad.act.hidden = !text || !free(); } }
  const pose = p => { const k = now - (p.actAt || 0), on = now < p.until; if (on && p.act === 'jump') return { up: Math.sin(Math.min(1, k / 460) * Math.PI) * 12 }; if (on && p.act === 'dance') return { up: [0, 3, 0, 2][(k >> 7) % 4], dir: [0, 2, 0, 3][(k >> 8) % 4], step: 1 + ((k >> 7) % 2) }; if (on && p.act === 'spin') return { dir: [0, 2, 1, 3][Math.floor(k / 88) % 4] }; if (on && p.act === 'wave') return { up: (k >> 7) % 2 * 2 }; if (on && p.act === 'sit') return { up: 3, sit: true }; if (on && p.act === 'swing') return { up: 5 + Math.cos(k / 380) * 1.5, off: Math.round(Math.sin(k / 380) * 4), sit: true }; const going = now - (p.moved || -999) < 110; return { step: going ? 1 + (Math.floor(p.walk / 130) % 2) : 0, up: going ? Math.floor(p.walk / 130) % 2 : (t + p.x) % 26 < 2 ? 1 : 0 }; };
  function draw(dt) {
    S.look(me.x, me.y - 10, dt); const g = S.c.getContext('2d'), X = S.x, Y = S.y; g.imageSmoothingEnabled = false; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#2e7439'; g.fillRect(0, 0, S.w, S.h); g.setTransform(1, 0, 0, 1, -X, -Y); g.drawImage(map.bg, 0, 0);
    const b = Art.brush(g, t), list = [], far = 60;
    for (const T of [...map.things, ...gold]) { if (T.x > X + S.w || T.x + T.w < X || T.y > Y + S.h || T.y + T.h < Y) continue; T.paint(t); const up = hop.has(T) ? Math.max(0, Math.sin(Math.min(1, (now - hop.get(T)) / 260) * Math.PI) * 4) : 0; list.push([T.base, () => { const hide = T.tall && me.y < T.base && me.y > T.y + 14 && Math.abs(me.x - T.cx) < T.w / 2 - 4; if (hide) g.globalAlpha = 0.45; g.drawImage(T.c, Math.round(T.x), Math.round(T.y - up)); g.globalAlpha = 1; if (T.warm > now) b.glow(T.cx, T.base - 10, 22 + t % 3, '#ffb13d', 0.16); }]); }
    for (const p of people) { if (!S.sees(p.x, p.y, far)) continue; list.push([p.y, () => { const o = pose(p); Folk.draw(g, p.kind, p.x + (o.off || 0), p.y, { dir: o.dir ?? p.dir, step: o.step || 0, up: o.up || 0, alpha: p.type === 'ghost' ? 0.92 : 1 }); if (now < p.emoteUntil) { const k = (p.emoteUntil - now) / 2200; b.a(Math.min(1, k * 3), () => b.emo(p.emote, Math.round(p.x) - 3, Math.round(p.y) - 26 - Math.round((1 - k) * 6))); } if (p === me && fishing) { const dip = now > fishing.bite && now < fishing.bite + 1000; b.line(p.x - 6, p.y - 10, p.x - 30, p.y - 22, '#7f4a2b'); b.line(p.x - 30, p.y - 22, p.x - 40, p.y + (dip ? 4 : 0), '#fffdf6'); if (!dip) { b.r(p.x - 41, p.y - 1 + (t >> 2) % 2, 3, 2, '#fffdf6'); b.r(p.x - 41, p.y - 3 + (t >> 2) % 2, 3, 2, '#e5533f'); } else { b.a(0.8, () => { b.r(p.x - 45, p.y + 2, 11, 1, '#fff'); b.r(p.x - 42, p.y + 4, 5, 1, '#fff'); }); } } }]); }
    list.push([ball.y, () => { g.fillStyle = 'rgba(20,22,46,0.24)'; g.fillRect(Math.round(ball.x) - 4, Math.round(ball.y), 8, 2); const o = Items.get('공'); o.draw(b, Math.round(ball.x) - (o.w >> 1), Math.round(ball.y) - o.h + 1, Math.floor(ball.roll / 6), Math.floor(ball.roll / 9)); }]); list.sort((a, c) => a[0] - c[0]).forEach(x => x[1]());
    /* 밤에는 어둡게 덮고 등불 자리만 밝힌다 */
    if (map.dark) { g.globalCompositeOperation = 'multiply'; g.fillStyle = '#6f78b8'; g.fillRect(X, Y, S.w, S.h); g.globalCompositeOperation = 'lighter'; for (const [x, y, r, col] of [...map.lights, [me.x, me.y - 8, 36, '#6a5630']]) { if (!S.sees(x, y, r)) continue; const k = g.createRadialGradient(x, y, 2, x, y, r); k.addColorStop(0, col + 'a8'); k.addColorStop(0.45, col + '50'); k.addColorStop(1, col + '00'); g.fillStyle = k; g.fillRect(x - r, y - r, r * 2, r * 2); } g.globalCompositeOperation = 'source-over'; }
    g.setTransform(1, 0, 0, 1, 0, 0);
    for (const p of people) { const see = S.sees(p.x, p.y, 30); p.tag.hidden = !see; if (!see) continue; const [x, y] = S.toBox(p.x, p.y - 17 - (pose(p).up || 0)); p.tag.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, -100%)`; p.tag.style.zIndex = Math.round(p.y); const bubble = p.tag.querySelector('.talk'); if (bubble && now > p.sayUntil) bubble.remove(); }
    if (near && !prompt.hidden) { const [x, y] = S.toBox(near.x, near.y + 8); prompt.style.transform = `translate(${Math.round(clamp(x, 70, S.box.clientWidth - 70))}px, ${Math.round(Math.min(y, S.box.clientHeight - 150))}px) translate(-50%, 0)`; }
  }
  /* 다른 사람에게 내 움직임 알리기 (연결돼 있을 때만) */
  const share = o => { if (!Net.live) return; if (o) Net.act(o); else Net.move(me.x, me.y, me.dir); };
  /* 흘러온 사람들을 화면의 사람들과 맞춘다 */
  function meet(list) {
    if (left) return; const seen = new Set(list.map(v => v.id)); people.filter(p => p.type === 'live' && !seen.has(p.id)).forEach(remove);
    for (const v of list) {
      let p = people.find(q => q.id === v.id); if (p && p.type === 'ghost') { remove(p); p = null; }
      if (!p) { p = person({ type: 'live', id: v.id, kind: v.a, name: v.n, f: v.f, x: v.x, y: v.y, dir: v.d, k: Date.now() - v.t < 5000 ? -1 : v.k, tower: Town.cached().some(c => c.id === v.id) }); if (people.length > 1 && met) { gesture(p, 'jump', 460); } }
      if (p.name !== v.n || p.kind !== v.a) { p.name = v.n; p.kind = v.a; p.tag.firstChild.textContent = v.n; } p.f = v.f;
      const to = p.path[p.path.length - 1] || [p.x, p.y]; if (to[0] !== v.x || to[1] !== v.y) { if (Math.hypot(v.x - p.x, v.y - p.y) > 260) { p.x = v.x; p.y = v.y; p.path = []; } else { p.path.push([v.x, v.y]); if (p.path.length > 4) p.path.splice(0, p.path.length - 4); } if (/sit|swing/.test(p.act)) p.until = 0; } p.face = v.d;
      if (v.k !== p.k) { p.k = v.k; if (v.s && !Store.d.set.mute) { speak(p, v.s); if (S.sees(p.x, p.y, 0)) Sound.tap(); } if (P.EMOTES.includes(v.e)) mood(p, v.e); else if (v.e) { gesture(p, v.e, { jump: 460, dance: 2200, spin: 700, wave: 1200, sit: 6e5 }[v.e]); if (v.e === 'dance') mood(p, '음표'); } }
    }
    met = true; crowd();
  }
  let met = false;
  const pad = makePad({ onAct: act, onKey: (k, e) => { if (k === 'KeyT' || k === 'Slash') { e.preventDefault(); input.focus(); } } });
  /* 땅을 누르면 걸어가고, 주민이나 물건을 누르면 가서 말을 건다 */
  S.c.addEventListener('pointerdown', e => {
    if (e.button) return; if (document.activeElement === input) input.blur(); S.box.focus({ preventScroll: true }); if (fishing) { pull(); return; } if (!free()) return; const [x, y] = S.toWorld(e), p = people.filter(q => q !== me).find(q => Math.abs(q.x - x) < 10 && y < q.y + 4 && y > q.y - 20); queue = [];
    if (p) { walkTo(p.x, p.y + 14, () => { if (Math.hypot(p.x - me.x, p.y - me.y) < 40) talk(p); }); return; } const s = spots.filter(q => Math.hypot(q.x - x, q.y - 10 - y) < (q.low ? 14 : 26)).sort((a, c) => Math.hypot(a.x - x, a.y - y) - Math.hypot(c.x - x, c.y - y))[0]; if (s) { walkTo(s.x, s.y, () => s.run()); return; } walkTo(x, y);
  });
  const many = h('span', { class: 'many' }), links = h('details', { class: 'goto' }, h('summary', {}, '바로 가기'), h('div', { class: 'goto-list px' }, [['대결장', 'duel'], ['코드 미로', 'maze'], ['오락실', 'arcade'], ['복습하기', 'review'], ['마을 구경', 'town'], ['내 탑', '']].map(([n, k]) => h('button', { type: 'button', onclick: () => { P.at = [me.x, me.y]; go(k); } }, n)), h('button', { type: 'button', onclick: () => { links.open = false; nameDialog(() => render()); } }, '이름과 동물 바꾸기'), h('button', { type: 'button', onclick: e => { Store.d.set.mute = !Store.d.set.mute; Store.save(); e.currentTarget.textContent = Store.d.set.mute ? '다른 사람 말 보기' : '다른 사람 말 가리기'; } }, Store.d.set.mute ? '다른 사람 말 보기' : '다른 사람 말 가리기')));
  S.box.tabIndex = 0; S.box.setAttribute('role', 'application'); S.box.setAttribute('aria-label', '광장. 방향키로 걷고 E로 말을 걸어요'); S.box.append(tags, prompt);
  const el = h('div', { class: 'plaza' }, S.box, h('div', { class: 'plaza-top' }, h('h1', {}, '광장'), many, links), pad.stick, pad.act, box, cmd); pad.act.hidden = true;
  /* 마을에 탑을 세운 이웃 몇 명도 산책하러 나온다 */
  const ghosts = () => { const ids = new Set(people.map(p => p.id)), all = dice.mix(Town.cached().filter(v => !ids.has(v.id) && v.id !== (Store.d.me || {}).id)).slice(0, Math.max(0, 7 - people.filter(p => p.type !== 'npc').length)); all.forEach(v => { const [x, y] = land.near(120 + Math.random() * 500, 180 + Math.random() * 300); person({ type: 'ghost', id: v.id, kind: v.a, name: v.n, f: v.f, x, y, roam: 50 }); }); crowd(); };
  const crowd = () => { const live = people.filter(p => p.type === 'live').length, g = people.filter(p => p.type === 'ghost').length; many.textContent = live ? `지금 ${live + 1}명이 함께 있어요` : g ? `산책 나온 이웃 ${g}명` : '주민들과 놀아 보세요'; };
  let calmDown = () => {};
  function loop(ms) { if (left) return; raf = requestAnimationFrame(loop); const dt = Math.min(60, ms - last || 16); last = ms; now += dt; step(dt); draw(dt); }
  crowd(); hud(); if (Town.on) Town.list().then(() => { if (!left) ghosts(); }).catch(() => {});
  const join = () => { if (left || document.hidden || !P.who()) return; Net.open(meet).then(on => { if (on && !left) Net.move(me.x, me.y, me.dir); }); }, away = () => { if (document.hidden) Net.close(); else join(); }, bye = () => Net.close(true); document.addEventListener('visibilitychange', away); addEventListener('pagehide', bye);
  P.now = { me, people, run, S, ball, talk, get near() { return near; }, get fishing() { return fishing; }, get queue() { return queue; }, walkTo, act, map, spots };
  return { el, enter() { S.fit(); calmDown = weatherOn(S.box); S.box.focus({ preventScroll: true }); raf = requestAnimationFrame(loop); join(); if (!P.who() && !P.asked) { P.asked = true; nameDialog(() => render()); } void bloom; }, leave() { left = true; Net.close(); document.removeEventListener('visibilitychange', away); removeEventListener('pagehide', bye); cancelAnimationFrame(raf); P.at = [me.x, me.y]; pad.stop(); S.stop(); calmDown(); Bubble.shut(); P.now = null; } };
}
