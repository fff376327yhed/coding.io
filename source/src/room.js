/* ═══════════════════════════════════════════════════════════
   5-6. 내 방
   지은 층을 누르면 열린다. 그 층을 지은 내 코드를 미션 없이 고치고, 방과 배경을 코드나 마우스로 꾸민다.
     Store.d.mine[층] = { c: 고친 코드(웹 층은 파일들), t }
     Store.d.deco[층 또는 out] = { c: 꾸미기 코드, D: 그림 목록, t }
   ═══════════════════════════════════════════════════════════ */
const Free = (() => {
  const at = F => F.steps.findIndex(s => s.keep), step = F => F.steps[at(F)];
  /* 미션에서 통과한 코드. 기록이 없으면 정답 코드로 */
  const first = F => { const c = (Store.d.code[F.id] || {})[at(F)]; return F.web ? { ...step(F).files, ...(c || step(F).answer) } : c ?? step(F).answer; };
  const now = F => { const m = (Store.d.mine || {})[F.id]; return !m || m.c == null ? first(F) : F.web ? { ...step(F).files, ...m.c } : m.c; };
  /* 코드를 돌려서 방에 그릴 값(s)을 얻는다. 시계와 단추가 있는 층은 다 눌러 본 모습으로 */
  function build(F, code) {
    const s = step(F), R = World.exec({ ...s, dom: s.dom || F.dom, music: F.music }, code, { maxTrace: 0 }); if (R.error) return { error: R.error, R };
    if (F.id === 'f28') for (let i = 0; i < 3; i++) R.click('#bell'); else if (F.id !== 'f30') R.clock.tick(30000); if (R.error) return { error: R.error, R };
    const S = { outs: R.outs.map(o => o.text), vals: R.outs.map(o => o.vals[0]), events: R.events, v: n => R.vars[n], dom: R.dom ? Object.fromEntries(Object.entries(R.dom.els).map(([id, e]) => [id, e.textContent])) : null };
    const st = F.see(S); if (F.id === 'f28') Object.assign(st, { rings: 3, lit: true }); if (F.id === 'f30') st.done = true; return { s: Town.tidy(st), R, outs: S.outs };
  }
  function keep(F, c, s) { const f = Store.floor(F.id); (Store.d.mine ||= {})[F.id] = { c, t: Date.now() }; if (f) f.s = s; Store.save(); }
  return { at, step, first, now, build, keep };
})();
const decoOf = id => ((Store.d.deco || {})[id] || {}).D || null;

/* ── 방에서 무엇이 무엇을 바꾸는지, 바로 해 볼 만한 것 ── */
const TWEAK = {
  f01: ['출력한 첫 두 줄이 전광판에 나와요.', [['간판 바꾸기', 'console.log("비버 극장");\nconsole.log("오늘도 상영 중");']]],
  f02: ['마지막에 출력한 숫자만큼 빵이 놓여요. 24개까지예요. 숫자 대신 글자를 출력하면 이름표가 돼요.', [['빵 10개', 'console.log(10);'], ['빵 가득', 'console.log(8 * 3);'], ['이름표 달기', 'console.log("오늘의 빵");']]],
  f03: ['[[wall]]은 벽 색, [[cat]]은 고양이가 하는 말이에요.', [['민트 벽', 'let wall = "민트";\nlet cat = "야옹";'], ['보라 벽', 'let wall = "보라";\nlet cat = "졸려";']]],
  f04: ['[[height]]는 화분의 키예요. 0에서 9까지 돼요. [[pot]]은 화분 색이에요.', [['끝까지 키우기', 'const pot = "하늘";\nlet height = 9;'], ['다시 새싹', 'const pot = "노랑";\nlet height = 1;']]],
  f05: ['마지막에 출력한 글자를 토끼가 방송해요.', [['점심 방송', 'const menu = "떡볶이";\nconsole.log(`오늘 점심은 ${menu}!`);']]],
  f06: ['[[menu]]는 메뉴 이름, [[count]]는 컵 개수(8까지), [[total]]은 칠판에 적히는 값이에요.', [['녹차 여덟 잔', 'const menu = "녹차";\nconst price = 3000;\nconst count = 8;\nconst total = price * count;']]],
  f07: ['출력한 [[true]]만큼 등불이 켜져요. 앞에서부터 네 개예요.', [['가운데만', 'console.log(1 > 2);\nconsole.log(5 > 3);\nconsole.log(7 === 7);\nconsole.log(3 === 4);'], ['하나 걸러', 'console.log(true);\nconsole.log(false);\nconsole.log(true);\nconsole.log(false);']]],
  f08: ['[["우산"]], [["선풍기"]], [["늦잠"]]이 든 글자를 출력하면 그것이 나와요. [[rain]]에 [[false]]를 담으면 비가 그쳐요.', [['맑은 날', 'const rain = false;\nconsole.log("선풍기 켜기");'], ['비 오는 날', 'const rain = true;\nconsole.log("우산 챙기기");\nconsole.log("늦잠 자기");']]],
  f09: ['[["냉방"]]이나 [["난방"]]을 출력하면 바람이 바뀌고, [[temp]]는 온도계 숫자예요.', [['한겨울', 'const temp = -12;\nconsole.log("난방");'], ['한여름', 'const temp = 35;\nconsole.log("냉방");']]],
  f10: ['[["열림"]]을 출력하면 금고가 열려요. [[card]], [[finger]], [[alarm]]은 벽에 달린 등이에요.', [['활짝 열기', 'const card = true;\nconst finger = true;\nconst alarm = false;\nconsole.log("열림");'], ['비상벨', 'const alarm = true;\nconsole.log("잠김");']]],
  f11: ['[[coin]]은 넣은 돈, 마지막에 출력한 글자는 자판기가 하는 말이에요. [["콜라"]]나 [["사이다"]]를 출력하면 캔이 나와요.', [['콜라 뽑기', 'const coin = 5000;\nconsole.log("콜라");']]],
  f12: ['출력한 줄 수만큼 창문이 생겨요. 12개까지예요.', [['창문 12개', 'for (let i = 0; i < 12; i++) {\n  console.log("창문");\n}']]],
  f13: ['출력한 숫자가 차례대로 계단 높이가 돼요. 14칸까지, 높이는 10까지예요.', [['물결 계단', 'for (let i = 0; i < 14; i++) {\n  console.log(i % 4 + 2);\n}'], ['높은 산', 'for (let i = 1; i <= 10; i++) {\n  console.log(i);\n}']]],
  f14: ['[[sum]]이 저금통에 모인 돈이에요.', [['부자 되기', 'let sum = 0;\nfor (let i = 1; i <= 100; i++) {\n  sum += i;\n}']]],
  f15: ['[[water]]가 물 높이예요. 24까지 차고, 깊을수록 물고기가 늘어요.', [['가득 채우기', 'let water = 0;\nwhile (water < 24) {\n  water += 4;\n}'], ['물 빼기', 'let water = 5;']]],
  f16: ['색 이름을 출력하면 전구가 하나씩 켜져요. 16개까지예요.', [['무지개', 'const colors = ["빨강", "주황", "노랑", "초록", "파랑", "남색", "보라"];\nfor (let i = 0; i < 14; i++) {\n  console.log(colors[i % 7]);\n}']]],
  f17: ['여덟 줄까지, 한 줄에 스무 칸이에요. [[*]]는 노랑, [[#]]은 파랑, [[o]]는 분홍, [[+]]는 초록으로 빛나요.', [['하트', 'console.log("   ooo   ooo");\nconsole.log("  ooooo ooooo");\nconsole.log("  ooooooooooo");\nconsole.log("   ooooooooo");\nconsole.log("    ooooooo");\nconsole.log("     ooooo");\nconsole.log("      ooo");\nconsole.log("       o");'], ['물결', 'for (let y = 0; y < 8; y++) {\n  let line = "";\n  for (let x = 0; x < 20; x++) {\n    line += (x + y) % 5 === 0 ? "#" : " ";\n  }\n  console.log(line);\n}']]],
  f18: ['마지막에 출력한 말을 로봇이 해요. [["왼쪽"]], [["오른쪽"]], [["빙글"]]은 몸짓도 해요. 많이 출력할수록 더 반짝여요.', [['인사하기', 'for (let i = 0; i < 12; i++) {\n  console.log("반가워");\n}']]],
  f19: ['[["팥 붕어빵"]]처럼 출력하면 진열대에 올라가요. 12개까지예요. 팥, 슈크림, 고구마, 초코, 치즈, 말차, 딸기, 민트는 속 색이 달라요.', [['골고루 굽기', 'for (const f of ["팥", "슈크림", "고구마", "초코", "치즈", "딸기"]) {\n  console.log(`${f} 붕어빵`);\n  console.log(`${f} 붕어빵`);\n}']]],
  f20: ['마지막 세 줄이 기계에서 나온 종이에 찍혀요.', [['제곱 계산', 'const square = (n) => n * n;\nconsole.log(square(7));\nconsole.log(square(8));\nconsole.log(square(9));']]],
  f21: ['출력한 숫자(0에서 10)가 과녁에 꽂혀요. 마지막 여섯 발만 보여요.', [['모두 만점', 'for (let i = 0; i < 6; i++) {\n  console.log(10);\n}']]],
  f22: ['[[play("도")]]로 음을 쌓아요. 도, 레, 미, 파, 솔, 라, 시, 높은도를 쓸 수 있고 64개까지예요.', [['오르락내리락', 'const up = ["도", "레", "미", "파", "솔", "라", "시", "높은도"];\nfor (const n of up) {\n  play(n);\n}\nfor (const n of up.reverse()) {\n  play(n);\n}']]],
  f23: ['[[box]] 배열에 든 것이 사물함에 들어가요. 여덟 칸이에요. 모자, 장갑, 열쇠, 책, 사과, 물고기, 별, 공, 우산, 화분, 선물, 전구, 음표를 넣을 수 있어요.', [['별로 채우기', 'const box = [];\nfor (let i = 0; i < 8; i++) {\n  box.push("별");\n}']]],
  f24: ['[[line]] 배열에 든 주민이 줄을 서요. 일곱까지예요.', [['일곱이 줄 서기', 'const line = ["토끼", "곰", "펭귄", "고양이", "여우", "오리", "돼지"];\nconsole.log("모두 타세요");']]],
  f25: ['[[me]]의 [[name]], [[color]], [[hobby]]가 주민 카드에 적혀요.', [['카드 바꾸기', 'const me = {\n  name: "꼬마 비버",\n  color: "노랑",\n  hobby: "코딩"\n};']]],
  f26: ['[[nums]]나 [[items]]가 왼쪽에, [[big]]이나 [[names]]가 오른쪽에 놓여요.', [['두 배 기계', 'const nums = [1, 2, 3, 4];\nconst big = nums.map((n) => n * 2);']]],
  f27: ['[[prizes]]에 상품을 넣고 뽑아요. 돌릴 때마다 다른 것이 나와요.', [['무조건 대박', 'const result = { name: "황금 비버", rare: true };']]],
  f28: ['벨을 세 번 누른 모습이 방에 남아요. [[sign]]에 적는 글자를 바꿔 보세요.', []],
  f29: ['시간이 다 지난 모습이 방에 남아요. 숫자와 마지막 말을 바꿔 보세요.', []],
  f30: ['이 코드가 옥상 오락실의 게임이 돼요. 점수나 값을 바꾸고 게임해 보세요.', []]
};

/* ── 어디서나 쓰는 말풍선: 화면의 한 점 위에 잠깐 뜬다 ── */
const Bubble = (() => {
  let el = null, timer = 0; const shut = () => { clearTimeout(timer); if (el) el.remove(); el = null; };
  return { shut, show(x, y, text, ms = 2600) { shut(); if (!text) return; el = h('div', { class: 'bubble', role: 'status', popover: 'manual' }, String(text)); document.body.append(el); try { el.showPopover(); /* 열려 있는 창 위에도 보이게 */ } catch { el.removeAttribute('popover'); } const w = el.offsetWidth; el.style.left = clamp(x - w / 2, 8, innerWidth - w - 8) + 'px'; el.style.top = Math.max(60, y - el.offsetHeight - 10) + 'px'; el.style.setProperty('--tip', clamp(x - parseFloat(el.style.left), 14, w - 14) + 'px'); timer = setTimeout(shut, ms); } };
})();
const CHAT = { cat: ['야옹, 어서 와요.', '햇볕이 좋아요.', '상자는 언제나 옳아요.'], rabbit: ['깡총!', '당근 있어요?', '오늘도 한 층 올려요?'], bear: ['빵 냄새 좋죠?', '천천히 해요.', '꿀 먹고 할까요?'], dog: ['멍! 반가워요.', '같이 놀아요!', '집은 제가 지킬게요.'], fox: ['좋은 생각이 났어요.', '단풍 보러 갈래요?', '그 코드 멋져요.'], penguin: ['여기 좀 덥네요.', '미끄럼 탈래요?', '얼음 있어요?'], frog: ['개굴!', '비 오면 불러 줘요.', '폴짝!'], chick: ['삐약!', '저도 키 클 거예요.', '별 봤어요?'], duck: ['꽥!', '물놀이 가요.', '줄 맞춰 걸어요.'], pig: ['저금했어요?', '꿀맛이에요.', '조금만 더 먹고요.'], beaver: ['안전모 챙겼죠?', '벽돌 한 장부터예요.', '잘하고 있어요!'] };

/* ── 지난 모습으로 돌아가기 ── */
function makeHistory(now) { const list = [now]; let i = 0; return { push(v) { if (v === list[i]) return; list.splice(i + 1); list.push(v); if (list.length > 80) list.shift(); i = list.length - 1; }, back: () => i > 0 ? list[--i] : null, next: () => i < list.length - 1 ? list[++i] : null, get can() { return [i > 0, i < list.length - 1]; } }; }

/* ── 꾸미기 상자: 누르면 코드에 한 줄이 생긴다 ── */
function makePalette({ where, add, set, drop }) {
  const yard = where === 'yard', grid = h('div', { class: 'stuff' }), groups = yard ? ['하늘색', '날씨', '벽돌', '야외', '식물', '장난감', '음식', '하늘', '특별', '주민'] : ['가구', '벽', '식물', '음식', '장난감', '야외', '하늘', '특별', '주민', '벽지', '바닥']; let now = groups[0], pat = '민무늬', fpat = '나무', zone = '모든 층';
  const colors = Object.entries(World.COLORS).map(([k, c]) => [k, c[0]]), fitThumb = k => { if (k.tagName === 'CANVAS') { const z = Math.min(2, 76 / k.width, 62 / k.height); k.style.width = Math.round(k.width * z) + 'px'; k.style.height = 'auto'; } return k; }, tile = (label, kid, run, o = {}) => h('button', { type: 'button', class: 'stuff-one' + (o.lock ? ' locked' : ''), title: o.lock || label, 'aria-label': label + (o.lock ? ', ' + o.lock : ''), onclick: run }, fitThumb(kid), h('span', {}, label));
  const swatch = (k, c, run) => tile(k, h('i', { class: 'chip-color', style: `background:${c}` }), run), picks = (list, cur, run) => h('div', { class: 'seg small' }, list.map(p => h('button', { type: 'button', 'aria-pressed': String(p === cur), onclick: () => { Sound.tap(); run(p); draw(); } }, p)));
  function draw() {
    [...seg.children].forEach(b => b.setAttribute('aria-pressed', String(b.textContent === now))); const out = [];
    if (now === '주민') for (const [k, en] of Object.entries({ 비버: 'beaver', ...Art.KIND })) { if (k === '개') continue; out.push(tile(k, animalCanvas(en), () => add(`pet("${k}", ${yard ? dice.int(-80, 80) : dice.int(20, 120)});`))); }
    else if (now === '벽지') { out.push(picks(Deco.PATTERN, pat, p => { pat = p; })); colors.forEach(([k, c]) => out.push(swatch(k, c, () => set('wall', pat === '민무늬' ? `wall("${k}");` : `wall("${k}", "${pat}");`)))); out.push(tile('원래 벽', h('i', { class: 'chip-color none' }), () => set('wall', '')), tile('원래 물건 치우기', Items.thumb('의자'), () => set('empty', 'empty();')), tile('다시 놓기', Items.thumb('책장'), () => set('empty', '')), tile('불 끄기', Items.thumb('달'), () => set('dark', 'dark(0.6);')), tile('불 켜기', Items.thumb('해'), () => set('dark', ''))); }
    else if (now === '바닥') { out.push(picks(['나무', '체크', '줄무늬', '점무늬', '민무늬'], fpat, p => { fpat = p; })); colors.forEach(([k, c]) => out.push(swatch(k, c, () => set('floor', fpat === '나무' ? `floor("${k}");` : `floor("${k}", "${fpat}");`)))); out.push(tile('원래 바닥', h('i', { class: 'chip-color none' }), () => set('floor', ''))); }
    else if (now === '하늘색') { for (const [k, [a, b]] of Object.entries(Deco.SKY)) out.push(tile(k, h('i', { class: 'chip-color tall', style: `background:linear-gradient(${a},${b})` }), () => set('sky', `sky("${k}");`))); out.push(tile('원래 하늘', h('i', { class: 'chip-color none' }), () => set('sky', ''))); }
    else if (now === '날씨') { for (const k of Deco.WEATHER) { const c = canvas(30, 24), g = c.getContext('2d'); g.fillStyle = '#35598a'; g.fillRect(0, 0, 30, 24); for (const t of [4, 9, 31, 47, 66, 83, 101, 128]) { const top = canvas(30, 24); Art.weather(top, t, k, false); g.drawImage(top, (t * 7) % 9 - 4, (t * 5) % 7 - 3); } out.push(tile(k, c, () => set('weather', `weather("${k}");`))); } out.push(tile('계절대로', h('i', { class: 'chip-color none' }), () => set('weather', ''))); }
    else if (now === '벽돌') { colors.forEach(([k, c]) => out.push(swatch(k, c, () => set('brick', `brick("${k}");`)))); out.push(tile('원래 벽돌', h('i', { class: 'chip-color none' }), () => set('brick', ''))); }
    else for (const k of Items.names.filter(k => Items.LIST[k].kind === now)) { const o = Items.LIST[k], free = Items.free(k); out.push(tile(k, Items.thumb(k), () => { if (!free) { Sound.oops(); toast(h('b', {}, `${k}: 아직 잠겨 있어요`), h('span', {}, o.lock[0])); return; } const x = yard ? dice.int(-96, 96) : dice.int(6, Math.max(8, 146 - o.w)); add(yard && now === '하늘' ? `fly("${k}", ${dice.int(-110, 110)}, ${dice.int(2, Math.max(3, Math.min(9, Store.count() + 2)))});` : `put("${k}", ${x}, ${o.y && !yard ? o.y : 0});`); }, { lock: free ? '' : o.lock[0] })); }
    grid.replaceChildren(...out);
  }
  const seg = h('div', { class: 'seg small', role: 'group', 'aria-label': '물건 종류' }, groups.map(k => h('button', { type: 'button', onclick: () => { now = k; Sound.tap(); draw(); grid.scrollTop = 0; } }, k)));
  draw(); void zone; void drop;
  return { el: h('section', { class: 'palette', 'aria-label': '꾸미기 상자' }, h('div', { class: 'palette-top' }, seg, h('button', { class: 'btn plain small px', type: 'button', onclick: () => dotDialog(rows => add(`draw(${yard ? 0 : 60}, ${yard ? 0 : 14}, [\n${rows.map(r => `  "${r}"`).join(',\n')}\n]);`)) }, '도트로 직접 그리기')), grid), draw };
}

/* ── 도트 그리기판: 그린 그림이 draw(...) 코드가 된다 ── */
function dotDialog(done) {
  const INKS = Object.entries(Deco.DOT), NAME = { r: '빨강', o: '주황', y: '노랑', l: '연두', g: '초록', m: '민트', c: '하늘', b: '파랑', v: '보라', p: '분홍', n: '갈색', k: '검정', s: '회색', w: '하양' }; let w = 16, hh = 12, ink = 'r', cells = [], down = false; const c = canvas(10, 10, { class: 'dots', 'aria-hidden': null, role: 'img', 'aria-label': '도트 그림판' });
  const blank = () => { cells = Array.from({ length: hh }, () => Array(w).fill('.')); }, draw = () => { c.width = w * 10; c.height = hh * 10; const g = c.getContext('2d'); for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) { g.fillStyle = Deco.DOT[cells[y][x]] || ((x + y) % 2 ? '#e6e0d2' : '#f5f1e6'); g.fillRect(x * 10, y * 10, 10, 10); } };
  const paint = e => { const r = c.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * w), y = Math.floor((e.clientY - r.top) / r.height * hh); if (x < 0 || y < 0 || x >= w || y >= hh || cells[y][x] === ink) return; cells[y][x] = ink; draw(); };
  c.addEventListener('pointerdown', e => { e.preventDefault(); down = true; c.setPointerCapture(e.pointerId); paint(e); }); c.addEventListener('pointermove', e => { if (down) paint(e); }); for (const k of ['pointerup', 'pointercancel']) c.addEventListener(k, () => { down = false; });
  const inks = h('div', { class: 'inks', role: 'group', 'aria-label': '색 고르기' }, [...INKS, ['.', '']].map(([k, v]) => h('button', { type: 'button', 'aria-pressed': String(k === ink), 'aria-label': k === '.' ? '지우개' : NAME[k], title: k === '.' ? '지우개' : `${NAME[k]} (${k})`, style: v ? `background:${v}` : '', onclick: e => { ink = k; [...inks.children].forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); Sound.tap(); } }, k === '.' ? '지우개' : '')));
  const sizes = h('div', { class: 'seg small' }, [[10, 10], [16, 12], [24, 18], [36, 24]].map(([a, b]) => h('button', { type: 'button', 'aria-pressed': String(a === w), onclick: e => { const old = cells; w = a; hh = b; blank(); old.forEach((r, y) => r.forEach((v, x) => { if (y < hh && x < w) cells[y][x] = v; })); [...sizes.children].forEach(x => x.setAttribute('aria-pressed', String(x === e.currentTarget))); draw(); } }, `${a}×${b}`)));
  blank(); draw();
  const d = dialog(h('h2', {}, '도트로 직접 그리기'), h('p', {}, '칸을 눌러 색을 칠하세요. 다 그리면 글자로 된 그림 코드가 생겨요.'), sizes, c, inks, h('div', { class: 'go' }, h('button', { class: 'btn px', type: 'button', onclick: () => { let rows = cells.map(r => r.join('')); while (rows.length && !/[^.]/.test(rows[0])) rows.shift(); while (rows.length && !/[^.]/.test(rows[rows.length - 1])) rows.pop(); if (!rows.length) return; const a = Math.min(...rows.map(r => { const i = r.search(/[^.]/); return i < 0 ? 99 : i; })), b = Math.max(...rows.map(r => r.replace(/\.+$/, '').length)); d.close(); done(rows.map(r => r.slice(a, b))); } }, '꾸미기에 놓기'), h('button', { class: 'btn plain px', type: 'button', onclick: () => { blank(); draw(); } }, '다 지우기'), h('button', { class: 'btn plain px', type: 'button', onclick: () => d.close() }, '닫기')));
}

/* ── 꾸미기 코드에서 쓸 수 있는 말 ── */
const DECO_HELP = {
  room: [['put("의자", 20, 0);', '물건 놓기: 이름, 가로 자리(0~150), 바닥에서부터 높이'], ['put("표지판", 20, 0, "안녕");', '네 번째 글자는 누르면 하는 말'], ['pet("고양이", 60, "야옹");', '주민 데려오기'], ['wall("민트", "줄무늬");', '벽 색과 무늬: 줄무늬, 점무늬, 체크, 벽돌, 별무늬, 하트무늬, 물결, 나무, 타일'], ['floor("갈색", "체크");', '바닥 색과 무늬'], ['dark(0.6);', '불 끄기. 켜진 등만 환해져요'], ['empty();', '원래 있던 물건 치우기'], ['rect(10, 10, 30, 8, "빨강");', '네모: x, y, 너비, 높이, 색'], ['circle(80, 25, 6, "노랑");', '동그라미: x, y, 반지름, 색'], ['line(0, 0, 150, 40, "하양");', '선: 시작 x, y, 끝 x, y, 색'], ['write("내 방", 60, 36, "하양");', '글자: 내용, x, y, 색'], ['for (let i = 0; i < 6; i++) {\n  put("별", i * 25, 40);\n}', '반복해서 여러 개 놓기']],
  yard: [['sky("노을");', '하늘: 낮, 밤, 노을, 새벽, 오로라, 우주, 솜사탕, 바다, 숲, 불꽃'], ['sky("#101040", "#ff9a6b");', '위 색과 아래 색을 직접'], ['weather("비눗방울");', '날씨: 눈, 비, 꽃잎, 낙엽, 반딧불, 별똥별, 비눗방울, 없음'], ['brick("민트");', '탑의 벽돌 색'], ['brick(3, "분홍");', '3층만 다른 색'], ['for (let i = 1; i <= 45; i++) {\n  if (i % 2 === 0) {\n    brick(i, "하양");\n  }\n}', '한 층 걸러 칠하기'], ['put("나무", -90, 0);', '마당에 놓기: 탑 한가운데가 0, 왼쪽은 빼기'], ['fly("열기구", 80, 4, "안녕!");', '하늘에 띄우기: 이름, 가로 자리, 몇 층 높이, 누르면 하는 말'], ['pet("강아지", -40);', '마당에 주민 데려오기'], ['write("어서 오세요", 0, 30, "하양");', '글자 쓰기']]
};

/* 꾸미기 코드 편집기 한 벌. show(D, st)가 그림을 바꾼다 */
function makeDecorator({ id, where, show, st, onMark = () => {} }) {
  const cur = (Store.d.deco || {})[id] || {}, key = `deco.${id}`; let src = Store.draft(key) ?? cur.c ?? '', got = Deco.run(src, where), wait = 0, slow = 0; const hist = makeHistory(src), note = h('div', { 'aria-live': 'polite' }), count = h('span', { class: 'saved' });
  const ed = makeEditor({ value: src, min: 9, label: '꾸미기 코드 편집기', onRun: () => take(ed.value, { now: true }), onInput: v => { clearTimeout(wait); wait = setTimeout(() => take(v), 240); } });
  const bBack = h('button', { class: 'btn plain small px', type: 'button', title: '되돌리기 (Ctrl + Z)', onclick: () => turn(hist.back()) }, '되돌리기'), bNext = h('button', { class: 'btn plain small px', type: 'button', title: '다시 하기 (Ctrl + Y)', onclick: () => turn(hist.next()) }, '다시 하기'), buttons = () => { [bBack.disabled, bNext.disabled] = hist.can.map(x => !x); };
  const turn = v => { if (v == null) return; Sound.tap(); ed.value = v; take(v, { now: true, skip: true }); };
  ed.ta.addEventListener('keydown', e => { if (!(e.ctrlKey || e.metaKey) || e.isComposing) return; const k = e.key.toLowerCase(); if (k === 'z' && !e.shiftKey) { e.preventDefault(); turn(hist.back()); } else if (k === 'y' || k === 'z') { e.preventDefault(); turn(hist.next()); } });
  const fail = e => { ed.mark(e.line, '', 'err'); note.replaceChildren(h('div', { class: 'note err px' }, h('h2', {}, `${e.line}번째 줄에서 멈췄어요`), h('p', {}, rich(e.ko)), e.tip ? h('p', {}, rich(e.tip)) : '')); };
  /* 새 코드를 돌려 본다. 에러가 나면 마지막으로 잘된 모습을 그대로 두고, 쓰던 글은 따로 적어 둔다 */
  function take(v, { now, skip, flash } = {}) {
    clearTimeout(wait); clearTimeout(slow); src = v; const r = Deco.run(v, where); if (!skip) hist.push(v); buttons();
    if (r.error) { Store.draft(key, v); if (now) fail(r.error); else slow = setTimeout(() => fail(r.error), 900); return false; }
    ed.clear(); note.replaceChildren(); got = r; Store.draft(key, null); (Store.d.deco ||= {})[id] = { c: v, D: Deco.blank(r.D) ? null : r.D, t: Date.now() }; Store.save(); show(r.D); count.textContent = r.D.L.length ? `${r.D.L.length}개 놓음, 저장했어요` : '저장했어요'; onMark();
    if (flash) { const i = r.D.L.length - 1, f = r.from[i]; if (f) { ed.mark(f.line, ''); (st.hit ||= {})[i] = st.t || 0; setTimeout(() => ed.clear(), 1400); } } return true;
  }
  const addLine = line => { Sound.brick(); const v = Deco.Edit.add(ed.value, line); ed.value = v; if (!take(v, { now: true, flash: true })) return; const box = ed.el.firstChild; box.scrollTop = box.scrollHeight; };
  const setLine = (fn, line) => { const v = Deco.Edit.set(ed.value, fn, line); if (v == null) { take(ed.value, { now: true }); return; } Sound.met(2); ed.value = v; take(v, { now: true }); };
  const palette = makePalette({ where, add: addLine, set: setLine }), help = h('details', { class: 'fold' }, h('summary', {}, h('b', {}, '쓸 수 있는 말'), h('span', {}, '누르면 코드에 들어가요')), h('ul', { class: 'deco-help' }, DECO_HELP[where].map(([c, t]) => h('li', {}, h('button', { type: 'button', onclick: () => addLine(c) }, h('code', {}, c.split('\n')[0] + (c.includes('\n') ? ' …' : ''))), h('span', {}, t)))));
  const wipe = h('button', { class: 'link', type: 'button', onclick: () => { ed.value = ''; take('', { now: true }); } }, '꾸미기 다 지우기');
  buttons(); if (got.error) slow = setTimeout(() => fail(got.error), 50);
  return {
    get D() { return got.D; }, get from() { return got.from; }, ed, palette, take, addLine,
    el: h('div', { class: 'deco-desk' }, ed.el, h('div', { class: 'runbar' }, bBack, bNext, count, wipe), note, help),
    /* 끌어서 옮기기: 끄는 동안에도 코드의 숫자가 따라 바뀐다 */
    drag(i) { const base = ed.value, f = got.from[i]; if (got.error || Deco.Edit.move(base, f, 0, 0) === null) { ed.mark(f.line, '', 'on'); return null; } return { move(x, y) { const v = Deco.Edit.move(base, f, x, y); ed.value = v; ed.mark(f.line, ''); return v; }, end(v) { take(v, { now: true }); } }; },
    remove(i) { const v = Deco.Edit.drop(ed.value, got.from[i]); if (v == null) return false; ed.value = v; take(v, { now: true }); return true; },
    stop() { clearTimeout(wait); clearTimeout(slow); }
  };
}

/* ── 내 방 화면 ── */
function roomView(no, tab = 'code') {
  const F = FLOORS[no - 1], rec = Store.floor(F.id), c = canvas(Art.W, Art.H), st = { t: 0 }; let state = rec.s || {}, D = decoOf(F.id), mode = tab, party = 0, tick = 0, left = false, song = 0, work = null, sel = -1; lastRoom = no;
  const stage = h('div', { class: 'room-stage' }, c), tray = h('div', { class: 'tray', hidden: true }), under = h('div', { class: 'room-under' }), desk = h('div', { class: 'room-desk' }); stage.append(tray);
  const off = Ticker.add(t => { tick = st.t = t; paint(); });
  function paint() { const s = F.web ? { ...state, deco: F.deco, who: whoOf(F)[0] } : state; Art.room(c, F.room, F.zone, s, tick, { seed: no, party: tick < party, deco: D, out: brickOf(no), st }); Art.lamps(c, lampsOf(F), tick); if (sel >= 0 && st.box && st.box[sel]) { const [x, y, w, hh] = st.box[sel], g = c.getContext('2d'); g.strokeStyle = tick % 4 < 2 ? '#ffd400' : '#2b2a3d'; g.lineWidth = 1; g.strokeRect(x - 1.5, y - 1.5, w + 3, hh + 3); } }
  const spot = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * Art.W, (e.clientY - r.top) / r.height * Art.H]; }, page = (x, y) => { const r = c.getBoundingClientRect(); return [r.left + x / Art.W * r.width, r.top + y / Art.H * r.height]; };
  function pick(i) { sel = i; tray.hidden = i < 0 || mode !== 'deco'; if (!tray.hidden) { const b = st.box[i], e = D.L[i]; tray.replaceChildren(h('b', {}, e[0] === 'i' ? e[1] : e[0] === 'p' ? '주민' : e[0] === 'm' ? '도트 그림' : '그림'), h('button', { type: 'button', onclick: () => { const ok = work.remove(i); if (!ok) toast(h('b', {}, '한 줄이 여러 개를 놓았어요'), h('span', {}, '반복문의 횟수를 줄이거나 코드에서 지워 보세요')); else Sound.pop(); pick(-1); } }, '치우기')); const [x] = page(b[0] + b[2] / 2, 0), r = stage.getBoundingClientRect(); tray.style.left = clamp(x - r.left, 70, r.width - 70) + 'px'; } }
  /* 누르면 반응하고, 꾸미기에서는 끌어서 옮긴다 */
  c.addEventListener('pointerdown', e => {
    const [x, y] = spot(e), i = D ? Deco.at(st, x, y) : -1;
    if (i < 0) { pick(-1); const p = (st.pals || []).find(([a, b]) => x >= a - 2 && x < a + 14 && y >= b - 6 && y < b + 16); party = tick + 12; if (p) { const kind = whoOf(F)[0], [px, py] = page(p[0] + 6, p[1]); Sound.met(dice.int(0, 4)); Bubble.show(px, py, dice.pick(CHAT[kind] || CHAT.cat)); Fx.burst([px, py], 6, ['하트']); } return; }
    const it = D.L[i], can = mode === 'deco' && work && /^[imp]$/.test(it[0]), k0 = it[0] === 'm' ? 1 : 2, [x0, y0] = [it[k0], it[k0 + 1] || 0]; let moved = false, grip = null, last = null;
    const tap = () => { const say = Deco.poke(D, st, i, tick), b = st.box[i], [px, py] = page(b[0] + b[2] / 2, b[1]); Bubble.show(px, py, say); pick(i); paint(); };
    if (!can) { tap(); return; } e.preventDefault(); c.setPointerCapture(e.pointerId);
    const move = m => { const [a, b] = spot(m), dx = a - x, dy = b - y; if (!moved && Math.hypot(dx, dy) < 1.6) return; if (!moved) { moved = true; Bubble.shut(); tray.hidden = true; grip = work.drag(i); if (!grip) { toast(h('b', {}, '이건 끌어서 옮길 수 없어요'), h('span', {}, '반복문이나 계산으로 놓은 것이라서, 표시된 줄의 숫자를 고쳐 주세요')); Sound.oops(); } sel = i; } if (!grip) return; const nx = Math.round(clamp(x0 + dx, -20, 160)), ny = Math.round(clamp(y0 - dy, -4, 56)); it[k0] = nx; if (it[0] !== 'p') it[k0 + 1] = ny; last = grip.move(nx, ny); paint(); };
    const end = () => { c.removeEventListener('pointermove', move); c.removeEventListener('pointerup', end); c.removeEventListener('pointercancel', end); if (!moved) tap(); else if (last != null) { Sound.brick(); grip.end(last); pick(i); } };
    c.addEventListener('pointermove', move); c.addEventListener('pointerup', end); c.addEventListener('pointercancel', end);
  });

  /* 이 층의 코드 */
  function codeDesk() {
    const key = `${F.id}.free`, note = h('div', { 'aria-live': 'polite' }), cons = h('div', { class: 'console px', role: 'log', 'aria-label': '출력' }), mark = h('span', { class: 'saved' }, '고치면 저절로 저장돼요'), [tip, tries] = TWEAK[F.id] || ['', []]; let wait = 0, slow = 0; const start = Free.now(F), hist = makeHistory(start);
    const outs = list => cons.replaceChildren(...(list.length ? list.slice(0, 60).map(t => h('p', {}, h('i', {}), h('span', {}, t === '' ? '(빈 글자)' : t))) : [h('p', { class: 'empty' }, '출력한 것이 없어요.')]));
    const fail = e => { ed.mark(e.line, '', 'err'); note.replaceChildren(h('div', { class: 'note err px' }, h('h2', {}, `${e.line}번째 줄에서 멈췄어요`), h('p', {}, rich(e.ko)), h('p', {}, rich(e.tip)))); };
    function take(v, now) {
      clearTimeout(wait); clearTimeout(slow); hist.push(v); const r = Free.build(F, v); outs(r.R.texts || []);
      if (r.error) { Store.draft(key, v); mark.textContent = '쓰던 코드를 적어 뒀어요'; if (now) { Sound.oops(); fail(r.error); } else slow = setTimeout(() => fail(r.error), 1000); return; }
      const was = JSON.stringify(state); note.replaceChildren(); ed.clear(); state = r.s; Store.draft(key, null); Free.keep(F, v, r.s); mark.textContent = '저장했어요'; if (JSON.stringify(state) !== was) { party = tick + 10; if (now) Sound.brick(); } else if (now) Sound.tap(); paint();
    }
    const swap = v => { ed.value = v; take(v, true); };
    const ed = makeEditor({ value: Store.draft(key) ?? start, min: 6, label: '이 층을 지은 내 코드', onRun: () => take(ed.value, true), onInput: v => { ed.clear(); clearTimeout(wait); clearTimeout(slow); wait = setTimeout(() => take(v), 300); } });
    outs(Free.build(F, start).outs || []); if (Store.draft(key) != null) setTimeout(() => !left && take(ed.value), 60);
    const back = h('button', { class: 'link', type: 'button', onclick: () => swap(Free.first(F)) }, '처음 지은 코드로');
    desk.replaceChildren(h('p', { class: 'label' }, '이 층을 지은 내 코드'), ed.el, F.chips ? chipRow(F.chips, ed) : '', h('div', { class: 'runbar' }, h('button', { class: 'btn px', type: 'button', onclick: () => take(ed.value, true) }, svg('play'), '실행'), mark, back), note, cons);
    under.replaceChildren(h('div', { class: 'tweak px' }, h('p', { class: 'label' }, '이 방에서는'), h('p', {}, rich(tip)), tries.length ? h('div', { class: 'seg small' }, tries.map(([t, v]) => h('button', { type: 'button', onclick: () => { Sound.tap(); swap(v); } }, t))) : ''), more());
    return { stop() { clearTimeout(wait); clearTimeout(slow); } };
  }
  function webDesk() {
    const S = Free.step(F), note = h('p', { class: 'saved', role: 'status' }, '고치면 저절로 저장돼요'); let wait = 0, n = 0, dead = false, code = null, tabs = null; const base = S.files;
    desk.replaceChildren(h('p', { class: 'lead' }, '편집기를 여는 중이에요…')); under.replaceChildren(h('div', { class: 'tweak px' }, h('p', { class: 'label' }, '이 방에서는'), h('p', {}, '여기서 만든 페이지가 방의 모니터에 그림으로 나와요. 글자, 색, 크기를 마음대로 바꿔 보세요.')), more());
    loadCM().then(() => {
      if (dead) return; const box = h('div', { class: 'free-web' });
      const go2 = async loud => { clearTimeout(wait); const me = ++n, files = code.files; await tabs.load(files, { quiet: true }); const shot = await Web.shot(files, S.shotStore); if (dead || me !== n) return; if (shot) { state = { shot }; party = tick + 8; Free.keep(F, Object.fromEntries(Object.entries(files).filter(([k, v]) => v !== base[k])), state); note.textContent = '저장했어요'; if (loud) Sound.brick(); } };
      code = makeCode({ onChange: () => { note.textContent = '쓰는 중…'; clearTimeout(wait); wait = setTimeout(go2, 900); }, onRun: () => go2(true) }); tabs = makeBrowser({ mode: S.wide || F.wide ? 'wide' : '' });
      box.append(code.el, h('div', { class: 'runbar' }, h('button', { class: 'btn px', type: 'button', onclick: () => go2(true) }, svg('play'), '실행'), note, h('button', { class: 'link', type: 'button', onclick: () => { code.load(Free.first(F), { show: code.active }); go2(true); } }, '처음 지은 코드로')), tabs.el, tabs.cons);
      desk.replaceChildren(h('p', { class: 'label' }, '이 층을 지은 내 파일'), box); code.load(Free.now(F), { show: S.show }); tabs.setMode(S.wide || F.wide ? 'wide' : ''); tabs.load(Free.now(F), { quiet: true });
    });
    return { stop() { dead = true; clearTimeout(wait); if (code) code.close(); if (tabs) tabs.close(); } };
  }
  /* 방에서 할 수 있는 다른 일 */
  function more() {
    const play = () => { clearInterval(song); const ns = state.notes || []; let i = -1; Music.hush(ns.length * 250 + 900); song = setInterval(() => { i++; state.at = i < ns.length ? i : null; if (i >= ns.length) { clearInterval(song); return; } Sound.note(ns[i]); }, 250); };
    return h('div', { class: 'go' }, F.music ? h('button', { class: 'btn plain small px', type: 'button', onclick: play }, '내 곡 듣기') : '', F.id === 'f30' ? h('button', { class: 'btn plain small px', type: 'button', onclick: () => go('game') }, '게임하기') : '', REQUESTS[F.id] ? h('button', { class: 'btn plain small px', type: 'button', onclick: () => go('ask-' + no) }, `의뢰 ${Object.keys(Store.asks(F.id)).length} / ${REQUESTS[F.id].length}`) : '', h('button', { class: 'btn plain small px', type: 'button', onclick: () => go('floor-' + no) }, '미션 다시 보기'), h('button', { class: 'btn plain small px', type: 'button', onclick: () => go('review-' + no) }, '이 층 복습'));
  }
  function decoDesk() {
    work = makeDecorator({ id: F.id, where: 'room', st, show: d => { D = d; if (sel >= d.L.length) pick(-1); paint(); } }); D = work.D;
    desk.replaceChildren(h('p', { class: 'label' }, '꾸미기 코드'), work.el); under.replaceChildren(h('p', { class: 'hint-line' }, '물건을 누르면 방에 놓이고 코드가 한 줄 생겨요. 방에 있는 물건은 끌어서 옮기세요.'), work.palette.el); return work;
  }
  let now = null; const seg = h('div', { class: 'seg', role: 'group', 'aria-label': '무엇을 할까요' }, [['code', '코드 고치기'], ['deco', '꾸미기']].map(([k, t]) => h('button', { type: 'button', 'data-k': k, onclick: () => { Sound.tap(); open(k); } }, t)));
  function open(k) { if (now) now.stop(); work = null; pick(-1); mode = k; root.dataset.tab = k; [...seg.children].forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === k))); history.replaceState(null, '', '#room-' + no + (k === 'deco' ? '-deco' : '')); now = k === 'deco' ? decoDesk() : F.web ? webDesk() : codeDesk(); }
  const built = FLOORS.map((X, i) => Store.floor(X.id) ? i + 1 : 0).filter(Boolean), at = built.indexOf(no), step = (d, t) => { const to = built[at + d]; return h('button', { class: 'icon', type: 'button', disabled: !to, 'aria-label': t, title: t, onclick: () => go('room-' + to + (mode === 'deco' ? '-deco' : '')) }, svg(d > 0 ? 'up' : 'down')); };
  const root = h('div', { class: 'rooms' }, h('section', { class: 'room-left', 'aria-label': `${F.name} 방` }, stage, under), h('section', { class: 'room-right' }, h('header', {}, h('div', {}, h('h1', {}, `${no}층 ${F.name}`), h('p', {}, F.topic)), h('div', { class: 'room-steps' }, step(1, '윗층'), step(-1, '아래층')), seg), desk));
  open(mode);
  return { el: root, leave() { left = true; off(); if (now) now.stop(); clearInterval(song); delete state.at; Bubble.shut(); } };
}
let lastRoom = 0;
/* 배경에서 고른 벽돌 색 */
const brickOf = no => { const b = (decoOf('out') || {}).b; const c = b && (b[no] || b[0]); return c ? Deco.trio(c) : null; };

/* ── 배경 꾸미기: 탑을 보면서 하늘, 날씨, 벽돌, 마당을 바꾼다 ── */
function yardView() {
  const st = { t: 0 }, T = myTower({ st, tap: no => go('room-' + no) }); let sel = -1; const tray = h('div', { class: 'tray', hidden: true });
  const work = makeDecorator({ id: 'out', where: 'yard', st, show: d => { T.dress(d); if (sel >= d.L.length) { sel = -1; tray.hidden = true; } } }); T.dress(work.D); T.view.append(tray);
  /* 마당에 놓은 것은 끌어서 옮긴다 */
  T.props.classList.add('edit'); const spot = e => { const r = T.props.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 440, (e.clientY - r.top) / r.height * 86]; };
  const pick = (i, e) => { sel = i; tray.hidden = i < 0; if (i < 0) return; const it = work.D.L[i], r = T.view.getBoundingClientRect(); tray.replaceChildren(h('b', {}, /^[if]$/.test(it[0]) ? it[1] : '그림'), h('button', { type: 'button', onclick: () => { if (!work.remove(i)) toast(h('b', {}, '한 줄이 여러 개를 놓았어요'), h('span', {}, '반복문의 횟수를 줄이거나 코드에서 지워 보세요')); else Sound.pop(); pick(-1); } }, '치우기')); tray.style.left = clamp(e.clientX - r.left, 70, r.width - 70) + 'px'; };
  T.props.addEventListener('pointerdown', e => {
    const [x, y] = spot(e), i = Deco.at(st, x, y); if (i < 0) { pick(-1); return; } e.preventDefault(); e.stopPropagation(); const it = work.D.L[i], k0 = it[0] === 'm' ? 1 : 2, [x0, y0] = [it[k0], it[k0 + 1] || 0]; let moved = false, grip = null, last = null; T.props.setPointerCapture(e.pointerId);
    const move = m => { const [a, b] = spot(m), dx = a - x, dy = b - y; if (!moved && Math.hypot(dx, dy) < 1.6) return; if (!moved) { moved = true; grip = /^[imp]$/.test(it[0]) ? work.drag(i) : null; if (!grip) { toast(h('b', {}, '이건 끌어서 옮길 수 없어요'), h('span', {}, '표시된 줄의 숫자를 고쳐 주세요')); Sound.oops(); } } if (!grip) return; const nx = Math.round(clamp(x0 + dx, -215, 215)), ny = Math.round(clamp(y0 - dy, -18, 60)); it[k0] = nx; if (it[0] !== 'p') it[k0 + 1] = ny; last = grip.move(nx, ny); T.paintYard(); };
    const end = () => { T.props.removeEventListener('pointermove', move); T.props.removeEventListener('pointerup', end); T.props.removeEventListener('pointercancel', end); if (!moved) { const say = Deco.poke(work.D, st, i, st.t); Bubble.show(e.clientX, e.clientY - 20, say); pick(i, e); } else if (last != null) { Sound.brick(); grip.end(last); } };
    T.props.addEventListener('pointermove', move); T.props.addEventListener('pointerup', end); T.props.addEventListener('pointercancel', end);
  });
  const root = h('div', { class: 'rooms yard', 'data-tab': 'deco' }, h('section', { class: 'room-left' }, h('div', { class: 'yard-stage' }, T.view)), h('section', { class: 'room-right' }, h('header', {}, h('div', {}, h('h1', {}, '배경 꾸미기'), h('p', {}, '하늘, 날씨, 벽돌 색, 마당을 코드로 바꿔요'))), h('div', { class: 'room-desk' }, h('p', { class: 'hint-line' }, '아래에서 고르면 코드가 생겨요. 마당에 놓은 것은 끌어서 옮기세요.'), work.palette.el, h('p', { class: 'label' }, '꾸미기 코드'), work.el)));
  return { el: root, enter() { T.toGround(); }, leave() { work.stop(); T.stop(); Bubble.shut(); } };
}
