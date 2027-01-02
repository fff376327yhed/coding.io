/* ═══════════════════════════════════════════════════════════
   5-10. 걸어 다니는 곳: 광장과 정원이 같이 쓰는 뼈대
   Sky        시계에 맞춰 밝아지고 어두워지는 하늘
   Say        코드로 쓸 수 있는 말 (광장에서도 정원에서도)
   makePlace  사람들, 걷기, 말풍선, 몸짓, 코드 칸, 함께 있는 사람
   ═══════════════════════════════════════════════════════════ */
const Sky = (() => {
  /* [시각, 덮는 색, 얼마나 어두운지] 사이는 부드럽게 잇는다 */
  const DAY = [[0, '#727bbd', 1], [4.6, '#7780c2', 1], [6, '#d3a9c4', 0.45], [7.4, '#ffe9d6', 0.08], [8.4, '#ffffff', 0], [16.2, '#ffffff', 0], [17.4, '#fff0e0', 0.1], [18.4, '#f4cdbf', 0.4], [19.4, '#8f83c2', 0.8], [20.6, '#7b83c4', 1], [24, '#727bbd', 1]];
  let fixed = null; const hour = () => { if (fixed !== null) return fixed; const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
  const at = (x = hour()) => { let i = 1; while (DAY[i][0] < x) i++; const [a, p, u] = DAY[i - 1], [b, q, v] = DAY[i], k = (x - a) / (b - a); return { color: Paint.mix(p, q, k), dark: u + (v - u) * k }; };
  const glow = new Map();
  /* 불빛 한 장을 미리 그려 두고 늘려서 쓴다 */
  function light(g, x, y, r, col, a = 1) { let c = glow.get(col); if (!c) { c = document.createElement('canvas'); c.width = c.height = 64; const k = c.getContext('2d'), q = k.createRadialGradient(32, 32, 2, 32, 32, 32); q.addColorStop(0, col + 'a8'); q.addColorStop(0.45, col + '50'); q.addColorStop(1, col + '00'); k.fillStyle = q; k.fillRect(0, 0, 64, 64); glow.set(col, c); } const o = g.globalAlpha; g.globalAlpha = o * a; g.imageSmoothingEnabled = true; g.drawImage(c, x - r, y - r, r * 2, r * 2); g.imageSmoothingEnabled = false; g.globalAlpha = o; }
  return { at, hour, light, set(v) { fixed = v; }, get fixed() { return fixed; }, get dark() { return at().dark > 0.5; }, part() { const x = hour(); return x < 5 ? '새벽' : x < 11 ? '아침' : x < 17 ? '낮' : x < 21 ? '저녁' : '밤'; } };
})();

/* ── 코드로 쓸 수 있는 말 ── */
const Say = (() => {
  const EMOTES = ['하트', '별', '음표', '꽃', '느낌표', '점점점', '졸음', '물방울'], NOTES = ['도', '레', '미', '파', '솔', '라', '시', '높은도'];
  /* 남에게 보이는 말은 나쁜 말, 전화번호, 주소를 가린다 */
  const mask = t => Town.soft(t).replace(/(https?:\/\/|www\.)[^\s"'`]+/gi, '(주소)').replace(/[\d０-９][\d０-９\s.\-]{6,}[\d０-９]/g, '(번호)').replace(/[^\s"'`]+@[^\s"'`]+/g, '(주소)'), clean = (t, n = 40) => mask(String(t ?? '').replace(/\s+/g, ' ').trim()).slice(0, n);
  /* 남의 코드를 보여 줄 때는 설명 글과 따옴표 안의 말을 가린다. 계산식은 그대로 둔다 */
  const code = t => Town.soft(String(t ?? '').replace(/\/\/.*|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`[^`]*`/g, x => mask(x)));
  const WHEN = { 만나면: '누가 가까이 오면. 이름을 받아요', 말하면: '둘레의 누가 말하면. 이름과 말을 받아요', 맞으면: '던진 것에 맞으면. 던진 사람을 받아요', 점프하면: '내가 점프하면', 걸으면: '내가 걷기 시작하면', 멈추면: '내가 걷다가 서면', 인사하면: '누가 손을 흔들면. 이름을 받아요' };
  /* 내가 만든 명령: 어느 코드 칸에서든 불러 쓸 수 있다 */
  const Spell = { get src() { return (Store.d.spell || {}).c || ''; }, set(c) { Store.d.spell = { c: String(c).slice(0, 6000), t: Date.now() }; Store.save(); }, names(src = Spell.src) { try { return window.acorn.parse(src, { ecmaVersion: 2022 }).body.flatMap(n => n.type === 'FunctionDeclaration' ? [[n.id.name, n.params.map(p => p.name || '')]] : n.type === 'VariableDeclaration' ? n.declarations.filter(d => d.init && /Function/.test(d.init.type)).map(d => [d.id.name, d.init.params.map(p => p.name || '')]) : []); } catch { return []; } } };

  const wrong = (ko, tip) => { throw Object.assign(new Error(ko), { ko, tip }); }, count = (v, f) => { const n = Math.round(Number(v ?? 1)); if (!Number.isFinite(n)) wrong(`[[${f}]]의 괄호 안에는 몇 걸음인지 숫자를 넣어요.`, `[[${f}(3);]]처럼 써 보세요.`); return clamp(n, -30, 30); };
  /* src를 돌려서 할 일(acts)을 모은다. places: 갈 수 있는 곳, extra: 그곳에서만 쓰는 말, w: 지금 있는 곳 */
  function program(src, { places = {}, extra = null, w = null } = {}) {
    const on = {}, every = [], keys = {}, buttons = [], need = (f, name, ex) => { if (typeof f !== 'function') wrong(`[[${name}]]에는 할 일을 함수로 적어 줘야 해요.`, `[[${ex}]]처럼 써 보세요.`); };
    const api = ({ emit }) => {
      const walk = (f, dx, dy) => v => { const n = count(v, f); emit('walk', [dx * Math.sign(n || 1), dy * Math.sign(n || 1), Math.abs(n)]); }, plain = k => () => { emit(k, []); }, folk = () => w ? w.people.filter(p => p !== w.me).map(p => [Math.hypot(p.x - w.me.x, p.y - w.me.y) / 16, p]).sort((a, b) => a[0] - b[0]) : [], find = n => folk().find(([, p]) => p.name === n);
      const mine = w ? w.me : { x: 0, y: 0, name: '나' }, words = Look.words(v => emit('look', [v]), wrong);
      return {
        say: t => { if (t === undefined) wrong('무슨 말을 할지 비어 있어요.', '[[say("안녕");]]처럼 따옴표 안에 적어 보세요.'); emit('say', [clean(t)]); }, right: walk('right', 1, 0), left: walk('left', -1, 0), up: walk('up', 0, -1), down: walk('down', 0, 1), run: v => emit('fast', [clamp(Number(v) || 5, 1, 20)]),
        jump: plain('jump'), dance: plain('dance'), spin: plain('spin'), wave: plain('wave'), sit: plain('sit'), talk: plain('talk'), fight: plain('fight'), wait: s => emit('wait', [clamp(Number(s) || 1, 0, 10)]), stop: () => emit('stop', []),
        emote: k => { if (Array.isArray(k)) { const a = Look.artOf(k); if (!a) wrong('그림이 비어 있어요.', '[[emote(["r.r", "rrr", ".r."]);]]처럼 색 글자로 그려 보세요.'); emit('emote', ['art:' + a]); return; } if (!EMOTES.includes(k)) wrong(`‘${String(k).slice(0, 12)}’ 그림은 없어요.`, EMOTES.join(', ') + '를 쓰거나, 배열로 직접 그릴 수 있어요.'); emit('emote', [k]); },
        note: (...a) => { for (const k of a.flat().slice(0, 32)) { if (k !== '쉼' && !NOTES.includes(k)) wrong(`‘${String(k).slice(0, 6)}’ 소리는 없어요.`, NOTES.join(', ') + '와 쉼을 쓸 수 있어요.'); emit('note', [k]); } },
        go: (k, y) => { if (typeof k === 'number') { if (typeof y !== 'number') wrong('어디로 갈지 숫자가 하나 모자라요.', '[[go(20, 18);]]처럼 가로와 세로를 적어요. 지금 자리는 [[say(`${x()}, ${y()}`);]]로 볼 수 있어요.'); emit('goto', [k * 16 + 8, y * 16 + 12]); return; } const who = !places[k] && find(k); if (who) { emit('goto', [who[1].x, who[1].y + 14]); return; } if (!places[k]) wrong(`‘${String(k).slice(0, 12)}’${World.josa(String(k), '이라는', '라는')} 곳을 모르겠어요.`, Object.keys(places).length ? Object.keys(places).join(', ') + '에 갈 수 있어요.' : '[[go(10, 8);]]처럼 숫자로 적어 보세요.'); emit('go', [k]); },
        /* 둘레 살펴보기 */
        x: () => Math.floor(mine.x / 16), y: () => Math.floor(mine.y / 16), near: (n, far = 4) => { if (n === undefined) { const a = folk()[0]; return a && a[0] <= 4 ? a[1].name : ''; } const a = find(n); return !!a && a[0] <= Number(far); }, distance: n => { const a = find(n); return a ? Math.round(a[0]) : 999; }, people: (far = 6) => folk().filter(([d]) => d <= Number(far)).map(([, p]) => p.name), hour: () => Math.floor(Sky.hour()), season: () => SEASON, myName: () => mine.name, random: (a = 1, b = 6) => { const p = Math.ceil(Number(a)), q = Math.floor(Number(b)); return dice.int(Math.min(p, q), Math.max(p, q)); }, pick: (...a) => dice.pick(a.flat()),
        /* 계속 지켜보다가 하기 */
        when: (k, f) => { if (!WHEN[k]) wrong(`‘${String(k).slice(0, 10)}’ 때는 아직 알아차리지 못해요.`, Object.keys(WHEN).join(', ') + ' 가운데에서 골라 보세요.'); need(f, 'when', 'when("만나면", (name) => say(name + " 안녕!"));'); if ((on[k] ||= []).length < 6) on[k].push(f); },
        every: (s, f) => { need(f, 'every', 'every(3, () => jump());'); if (every.length < 6) every.push({ ms: clamp(Number(s) || 1, 0.5, 120) * 1000, f, at: 0 }); },
        key: (k, f) => { const c = String(k).toLowerCase(); if (!/^[0-9a-z]$/.test(c) || /[wasde]/.test(c)) wrong('그 글쇠는 쓸 수 없어요.', 'W, A, S, D, E는 걷고 말 거는 데 쓰고 있어요. [[key("g", () => dance());]]처럼 다른 글자나 숫자를 골라 보세요.'); need(f, 'key', 'key("g", () => dance());'); keys[c] = f; },
        button: (n, f) => { need(f, 'button', 'button("춤", () => dance());'); if (buttons.length < 6) buttons.push({ name: clean(n, 8) || '단추', f }); },
        ...words, pet: Object.assign((...a) => words.pet(...a), Pets.verbs((k, v) => emit('pet', v === undefined ? [k] : [k, v])), { trick: n => { const a = Pets.doTrick(String(n)); if (!a.length) wrong(`‘${String(n).slice(0, 8)}’ 재주를 아직 안 배웠어요.`, Pets.tricks().length ? Pets.tricks().join(', ') + '을 할 수 있어요.' : '펫 집에서 코드로 가르쳐 주세요.'); a.forEach(x => emit('pet', [x.do, ...(x.a || [])])); } }), ...(extra ? extra({ emit, wrong, clean, count }) : {})
      };
    };
    const spell = Spell.src, off = spell ? spell.split('\n').length : 0, R = Engine.run(spell ? spell + '\n' + src : src, { globals: api, maxTrace: 0, maxSteps: 30000, maxMs: 400 });
    /* 내 명령이 잘못돼 있으면 그것만 빼고 다시 돌린다 */
    if (spell && R.error && R.error.line <= off) { const was = Spell.src; Store.d.spell.c = ''; const Q = program(src, { places, extra, w }); Store.d.spell.c = was; Q.spell = R.error; return Q; }
    /* 줄 번호는 내가 지금 쓴 코드만 센다 */
    if (R.error && off) { const less = x => String(x || '').replace(/(\d+)번째 줄/g, (m, n) => n > off ? `${n - off}번째 줄` : m); R.error.line -= off; R.error.ko = less(R.error.ko); R.error.tip = less(R.error.tip); }
    R.take = () => { const out = []; for (const e of R.events.splice(0)) { const was = out[out.length - 1]; if (e.name === 'paint' && was && was.do === 'paint' && was.args[0].length < 1200) { was.args[0].push(...e.args[0]); continue; } if (out.length >= 80) break; out.push({ do: e.name, args: e.name === 'paint' ? [[...e.args[0]]] : e.args, line: Math.max(1, e.line - off) }); } return out; }; R.on = on; R.every = every; R.keys = keys; R.buttons = buttons; R.live = !!(Object.keys(on).length || every.length || Object.keys(keys).length || buttons.length); R.acts = R.take(); R.said = (R.outs || []).map(o => o.text); return R;
  }
  const HELP = [
    ['움직이기', [['right(3);', '오른쪽으로 세 걸음. left, up, down도 있어요'], ['go("분수");', '그곳까지 걸어가기. 사람 이름을 적으면 그 사람에게 가요'], ['run(5);', '5초 동안 빨리 걷기'], ['jump();', '폴짝'], ['dance();', '춤추기'], ['spin();', '빙글 돌기'], ['sit();', '앉기'], ['wait(1);', '1초 기다리기'], ['for (let i = 0; i < 4; i++) {\n  right(2);\n  jump();\n}', '되풀이해서 움직이기']]],
    ['말하고 놀기', [['say("안녕하세요");', '말하기. 40글자까지예요'], ['wave();', '손 흔들기'], ['emote("하트");', '머리 위에 그림: ' + EMOTES.join(', ')], ['emote([\n  ".r.r.",\n  "rrrrr",\n  ".rrr.",\n  "..r.."\n]);', '그림을 직접 그려서 띄우기'], ['note("도", "미", "솔");', '소리 내기. 쉼도 쓸 수 있어요'], ['talk();', '가까이 있는 주민에게 말 걸기'], ['fight();', '가까이 있는 주민이나 이웃과 코드로 싸우기']]],
    ['차림새', [['hat("비니", "파랑");', '모자 쓰기. 배열로 직접 그릴 수도 있어요'], ['face("하트안경");', '얼굴 꾸미기'], ['neck("목도리", "초록");', '목에 두르기'], ['hold("풍선", "노랑");', '손에 들기'], ['pet("꼬마고양이");', '친구 데리고 다니기'], ['trail("별");', '걸을 때 발자국 남기기'], ['color("하늘");', '털 색 바꾸기. 없음이면 원래대로']]],
    ['내 펫', [['pet.jump();', '폴짝. spin, sit, sleep, come, left, right도 돼요'], ['pet.say("안녕");', '펫이 말하기'], ['pet.dance();', '춤추기. roll은 구르기, flip은 공중제비. 자라면 할 수 있어요'], ['pet.emote("하트");', '펫 머리 위에 그림'], ['pet.trick("빙글빙글");', '펫 집에서 가르친 재주']]],
    ['알아보기', [['near("나비")', '가까이 있으면 true. 괄호를 비우면 가장 가까운 이름'], ['people()', '둘레에 있는 이름들 (배열)'], ['distance("곰보")', '몇 걸음 떨어져 있는지'], ['x()', '지금 자리의 가로. 세로는 y()'], ['hour()', '지금 몇 시인지'], ['random(1, 6)', '1부터 6까지 아무 숫자'], ['pick("빵", "떡")', '아무거나 하나']]],
    ['계속 돌아가게 하기', [['when("만나면", (name) => {\n  say(name + " 안녕!");\n});', Object.entries(WHEN).map(([k, v]) => `${k}: ${v}`).join(' / ')], ['every(3, () => {\n  jump();\n});', '3초마다 하기'], ['button("춤", () => {\n  dance();\n});', '화면에 내 단추 만들기'], ['key("g", () => {\n  emote("별");\n});', '글쇠에 할 일 넣기'], ['stop();', '돌아가던 것을 모두 멈추기']]]
  ];
  return { EMOTES, NOTES, WHEN, HELP, Spell, mask, clean, code, program };
})();

/* 배열로 그린 작은 그림을 사람 머리 위에 띄운다 */
const artPic = (() => { const cache = new Map(); return code => { if (cache.has(code)) return cache.get(code); const rows = code.split('/'), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = rows[0].length || 1; c.height = rows.length; rows.forEach((r, j) => [...r].forEach((k, i) => { if (Paint.INK[k]) { g.fillStyle = Paint.INK[k]; g.fillRect(i, j, 1, 1); } })); if (cache.size > 80) cache.clear(); cache.set(code, c); return c; }; })();

/* ── 걸어 다니는 곳 하나 ──
   o: { W, H, land, start, bg(), sky, label, title, kind, room(), places, extra, help, chips, things(), under(), list(), over(), lights(), onStep(), onAct(), onTap(), talk(p), menu, tint, noFight } */
function makePlace(o) {
  const SPEED = 84, TILE = 16, { DOWN, UP, LEFT, RIGHT } = Folk, land = o.land, S = makeStage(o.W, o.H + (o.foot || 0), { zoom: true, ...(o.stage || {}) }), glide = makeGlide(), D = () => window.devicePixelRatio || 1;
  const tags = h('div', { class: 'tags', 'aria-hidden': 'true' }), prompt = h('button', { class: 'prompt px', type: 'button', hidden: true, tabindex: '-1', onclick: () => act('button') }), people = [], spots = [], hop = new Map(), parts = [], log = [];
  let raf = 0, last = 0, t = 8, now = 0, left = false, lanes = [], near = null, busy = '', script = null, shake = 0, runNow = false, room = null, metAt = new Map(), stillAt = 0, going = false;

  /* ── 사람 하나: 나, 주민, 이웃이 모두 같은 꼴이다 ── */
  function person(v) { const p = { dir: DOWN, walk: 0, path: [], act: '', until: 0, say: '', sayUntil: 0, emote: '', emoteUntil: 0, wait: 800 + Math.random() * 4000, hx: v.x, hy: v.y, look: null, buf: [], ...v }; p.tag = h('div', { class: 'who-tag ' + (p.type || '') }, h('b', {}, p.type === 'live' ? h('i', { class: 'dot' }) : '', h('span', {}, p.name))); tags.append(p.tag); people.push(p); return p; }
  const rename = (p, n) => { p.name = n; p.tag.querySelector('b > span').textContent = n; }, remove = p => { p.tag.remove(); if (p.petAt && p.petAt.tag) p.petAt.tag.remove(); const i = people.indexOf(p); if (i >= 0) people.splice(i, 1); };
  const id = Plaza.who() || { name: Live.nameOf(Live.me()), animal: Live.me().animal || 'beaver' }, me = person({ type: 'me', kind: id.animal, name: id.name, x: o.start[0], y: o.start[1], dir: o.face ?? UP, look: Look.mine() });
  const free = () => !busy, at = (x, y) => { const r = S.c.getBoundingClientRect(), [a, b] = S.toBox(x, y); return [r.left + a, r.top + b]; }, byName = n => people.find(p => p.name === n), closest = r => people.filter(p => p !== me).map(p => [Math.hypot(p.x - me.x, p.y - me.y), p]).filter(([d]) => d < r).sort((a, b) => a[0] - b[0]).map(x => x[1])[0];

  /* ── 말풍선과 몸짓 ── */
  const speak = (p, text, ms = 3600) => { if (!p || !text) return; p.say = text; p.sayUntil = now + Math.max(ms, text.length * 110); let b = p.tag.querySelector('.talk'); if (!b) p.tag.append(b = h('span', { class: 'talk' })); b.textContent = text; };
  const gesture = (p, k, ms) => { p.act = k; p.actAt = now; p.until = now + ms; }, mood = (p, k) => { p.emote = k; p.emoteUntil = now + 2200; }, LONG = { jump: 460, dance: 2200, spin: 700, wave: 1200, sit: 6e5, swing: 6e5, fish: 6e5, ouch: 420 };
  const note = (p, text) => { log.push({ n: p.name, me: p === me, s: text, t: Date.now() }); if (log.length > 40) log.shift(); w.onLog && w.onLog(); };
  const stand = () => { if (/sit|swing/.test(me.act) && now < me.until) { me.act = ''; me.until = 0; const [x, y] = land.near(me.x, me.y + 6); me.x = x; me.y = y; share({ e: 'stand' }); } };

  /* ── 걷기 ── */
  function moveBy(p, dx, dy, dt, face) { const [x, y] = land.slide(p.x, p.y, dx, dy), went = Math.hypot(x - p.x, y - p.y); p.dir = Folk.face(...(face || [dx, dy]), p.dir); p.x = x; p.y = y; if (went > 0.02) { p.walk += Math.max(went / SPEED * 1000, dt * 0.55); p.moved = now; } return went; }
  function follow(p, speed, dt) { const to = p.path[0]; if (!to) return false; const dx = to[0] - p.x, dy = to[1] - p.y, d = Math.hypot(dx, dy), s = speed * dt / 1000; if (d <= s) { p.x = to[0]; p.y = to[1]; p.path.shift(); p.moved = now; p.walk += dt; return true; } const went = moveBy(p, dx / d * s, dy / d * s, dt); if (went < s * 0.2) { p.stuck = (p.stuck || 0) + dt; if (p.stuck > 500) { p.path = []; p.stuck = 0; } } else p.stuck = 0; return true; }
  function walkTo(x, y, then) { stand(); if (w.onLeaveSpot) w.onLeaveSpot(); me.path = land.path([me.x, me.y], [x, y]); me.then = then || null; }

  /* ── 코드에서 나온 일을 하나씩 한다 ── */
  const JOB = {
    say: (a, x) => { if (!x) return 60; speak(me, x); note(me, x); Sound.met(dice.int(0, 4)); share({ s: x }); tell('나', x); petHears(x); return 700; }, pet: (a, k, v) => { petDo([Pets.A(k, v)]); return 30; }, walk: (a, x, y, n) => { a.left = n * TILE; stand(); return -1; }, jump: () => { jump(); return 500; }, spin: () => { gesture(me, 'spin', 700); share({ e: 'spin' }); return 720; }, wait: (a, s) => s * 1000, fast: (a, s) => { me.fast = now + s * 1000; return 30; }, stop: a => { const rest = lanes.find(l => l[0] === a); halt(); if (rest) lanes = [rest]; return 10; },
    dance: () => { gesture(me, 'dance', 2200); mood(me, '음표'); share({ e: 'dance' }); o.onAct && o.onAct('dance'); [0, 2, 4, 2, 5, 4].forEach((k, i) => setTimeout(() => !left && Sound.pluck(k), i * 190)); return 2200; }, sit: () => { gesture(me, 'sit', 6e5); share({ e: 'sit' }); return 300; }, emote: (a, x) => { mood(me, x); share({ e: x }); Sound.met(1); return 900; }, note: (a, k) => { if (k !== '쉼') { Sound.note(k); mood(me, '음표'); share({ e: 'note:' + k }); } return 260; },
    wave: () => { gesture(me, 'wave', 1200); share({ e: 'wave' }); people.forEach(p => { if (p.type === 'npc' && Math.hypot(p.x - me.x, p.y - me.y) < 70) { gesture(p, 'wave', 1200); mood(p, '하트'); } }); return 900; }, go: (a, k) => { walkTo(...o.places[k]); return -2; }, goto: (a, x, y) => { walkTo(clamp(x, 8, o.W - 8), clamp(y, 8, o.H - 8)); return -2; }, look: (a, v) => { const L = { ...(Look.mine() || {}), ...v }; Look.wear(L); me.look = Look.mine(); return 40; },
    talk: () => { const p = closest(90); if (!p) speak(me, '가까이에 아무도 없어요.', 1800); else talk(p); return 0; }, fight: () => { const p = closest(90); if (o.noFight || !p) { speak(me, '가까이에 아무도 없어요.', 1800); return 0; } leaveMark(); go(p.type === 'npc' ? 'duel' : 'duel-' + p.id); return 0; }
  };
  /* 할 일은 줄(lane)마다 차례로 한다. 걷는 일은 한 번에 한 줄만 할 수 있고, 나머지는 여러 줄이 함께 돌아간다 */
  const WALKS = /^(walk|go|goto)$/, lane = (acts, by) => { if (!acts.length || lanes.length > 12) return; const l = [...acts]; l.by = by; lanes.push(l); }, calmLegs = () => { lanes = lanes.map(l => { const k = l.filter(a => !WALKS.test(a.do)); k.by = l.by; return k; }).filter(l => l.length); };
  function doLanes(dt, hands) { let legs = false; for (const l of [...lanes]) { const a = l[0]; if (!a) continue; if (WALKS.test(a.do)) { if (hands || legs) continue; legs = true; } doNext(l, dt); } lanes = lanes.filter(l => l.length); }
  function doNext(l, dt) {
    const a = l[0]; if (!a.on) { a.on = now; const f = JOB[a.do] || (w.jobs && w.jobs[a.do]); a.for = f ? f(a, ...a.args) ?? 0 : 0; if (l[0] !== a || !lanes.includes(l)) return; }
    if (a.for === -1) { const s = Math.min(a.left, SPEED * (me.fast > now && !o.noRun ? 1.6 : 1) * (w.pace || 1) * dt / 1000), went = moveBy(me, a.args[0] * s, a.args[1] * s, dt); a.left -= s; if (went < s * 0.2) a.stuck = (a.stuck || 0) + dt; if (a.left <= 0.01 || a.stuck > 260) l.shift(); } else if (a.for === -2) { if (!me.path.length) l.shift(); } else if (now - a.on >= a.for) l.shift();
  }
  const jump = () => { if (now < me.until && me.act === 'jump') return; stand(); gesture(me, 'jump', 460); Sound.tap(); share({ e: 'jump' }); tell('점프하면'); o.onAct && o.onAct('jump'); };
  /* ── 펫 ── 몸짓은 pet.js가 정하고, 여기서는 따라다니게 하고 다른 사람에게 알린다 */
  const me11 = Live.me().id.slice(0, 11), petWalk = new WeakMap(); let petSent = 0, petBuf = [], petTimer = 0, petBored = 20000 + Math.random() * 20000;
  function petSay(p, text, ms = 2600) { const q = p.petAt; if (!q || !text) return; if (!q.tag) tags.append(q.tag = h('div', { class: 'who-tag pet' })); q.tag.replaceChildren(h('span', { class: 'talk' }, text)); q.sayUntil = now + Math.max(ms, text.length * 120); }
  /* 내 펫에게 시킨다. 잇달아 시킨 것은 모아서 한 번에 알린다 */
  const petSend = () => { petTimer = 0; const code = Pets.encode(petBuf); petBuf = []; petSent = Date.now(); if (code && !left) share({ e: 'pt:' + code }); };
  function petDo(list) { const q = me.petAt; if (!q || !list || !list.length) return; Pets.order(q, list); petBored = now + 25000 + Math.random() * 30000; petBuf.push(...list); petTimer ||= setTimeout(petSend, Math.max(80, 700 - (Date.now() - petSent))); }
  function petHears(x) { const p = Pets.cur(); if (!p || !me.petAt) return; const t = String(x).replace(/\s/g, ''); if ((p.named && t.includes(p.e.n.replace(/\s/g, ''))) || t.startsWith('펫')) { petDo(Pets.listen(x)); return; } const R = Pets.brain(); if (R && R.on.말하면) petDo(Pets.think('말하면', x)); }
  /* 펫을 누르면 쓰다듬는다. 남의 펫이면 그 사람에게도 알린다 */
  const petAt = (x, y) => people.find(p => p.look && p.look.pet && p.petAt && Math.abs(p.petAt.x - x) < 10 && y < p.petAt.y + 3 && y > p.petAt.y - Look.petTall(p.look) - 3);
  function pat(p) { const q = p.petAt; q.happy = now + 1100; Pets.cry(p.look.pet, true); if (p === me) { petDo(Pets.think('쓰다듬으면', me.name)); Pets.care(); } else { Pets.order(q, [Pets.A('emote', '하트')]); petSay(p, p.look.petN ? `${p.look.petN}, ${Pets.ageName(p.look.pet, p.look.petS || 0)}` : p.look.pet, 1800); share({ e: 'pp:' + p.id.slice(0, 11) }); } Touch.buzz(); }
  function petStep(p, dt) {
    const L = p.look, q = p.petAt ||= { x: p.x - 12, y: p.y + 2, flip: false }, d = Math.hypot(p.x - q.x, p.y + 2 - q.y), mine = p === me; let env = petWalk.get(q); if (!env) petWalk.set(q, env = { say: t2 => petSay(p, t2), come() { q.sit = q.nap = false; }, walk: dx => { const x = q.x + dx; if (Math.abs(x - p.x) < 96) q.x = clamp(x, 6, o.W - 6); }, get loud() { return p === me; } });
    if (d > 120) { q.x = p.x; q.y = p.y; } if (d > 64) q.sit = q.nap = false; Pets.tick(q, now, dt, env); const act2 = q.cur && /^(walk|roll|fall|sleep|sit)$/.test(q.cur.do); q.on = d > 15 && !q.sit && !(act2 && d < 60); if (q.on) { const s = Math.min(d - 14, (40 + d * 2.6) * dt / 1000), a = Math.atan2(p.y + 2 - q.y, p.x - q.x); q.x += Math.cos(a) * s; q.y += Math.sin(a) * s; if (Math.abs(Math.cos(a)) > 0.25) q.flip = Math.cos(a) > 0; }
    if (!mine || !Pets.cur() || L.pet !== Pets.cur().k) return; if (Pets.resting(q)) { const due = Pets.clock(now); if (due.length) petDo(due); else if (now > petBored && !q.on) petDo(Pets.think('심심하면')); }
    for (const v of people) { if (v === me) continue; const near2 = Math.hypot(v.x - me.x, v.y - me.y) < 46; if (near2 && !(q.met ||= new Map()).has(v)) { q.met.set(v, now); if (now > 2500 && v.type !== 'npc') petDo(Pets.think('만나면', v.name)); } else if (!near2 && q.met && q.met.has(v) && now - q.met.get(v) > 45000) q.met.delete(v); }
  }
  /* when으로 적어 둔 일 부르기 */
  function tell(k, ...args) { if (k === '나' || !script || !script.on[k]) return; script.on[k].forEach(f => hand(script, f, args)); }
  /* 먼저 시킨 일이 아직 안 끝났으면 같은 일은 건너뛴다 */
  function hand(R, f, args = [], skip) { if (skip && lanes.some(l => l.by === f)) return; R.fire(f, args); if (R.error) { bar.bad(R); halt(); return; } lane(R.take(), f); }
  const halt = () => { script = null; lanes = []; bar.live(); };
  /* 코드 실행. 계속 도는 것이 들어 있으면 그것도 켠다 */
  function start(R) { stand(); lanes = lanes.filter(l => l.by); if (R.live) lanes = []; lane(R.acts); if (R.live) { script = R; R.every.forEach(e => { e.at = now + e.ms; }); } bar.live(); if (R.acts.length || R.live) o.onCode && o.onCode(R); Store.attend(); }

  /* ── 가까이 가면 할 수 있는 일 ── */
  function act(how) { if (busy) { w.onBusy && w.onBusy(how); return; } if (/sit|swing/.test(me.act) && now < me.until) { stand(); return; } if (near) { Touch.buzz(); near.run(); return; } if (o.onIdle) { o.onIdle(how); return; } if (how !== 'Enter' && how !== 'KeyE') jump(); }
  function hud() {
    const sit = /sit|swing/.test(me.act) && now < me.until, text = busy ? w.busyLabel || '' : sit ? '일어나기' : near ? near.label : ''; prompt.hidden = !near || sit || Touch.on || !free(); if (!prompt.hidden) prompt.replaceChildren(h('kbd', {}, 'E'), near.label);
    pad.act.textContent = text || o.idle || '점프'; pad.act.classList.toggle('idle', !text); pad.act.hidden = !!busy && !text;
  }
  function talk(p) { if (o.talk) { calmLegs(); me.path = []; glide.stop(); p.path = []; p.dir = Folk.face(me.x - p.x, me.y - p.y); me.dir = Folk.face(p.x - me.x, p.y - me.y); o.talk(p); } }

  /* ── 함께 있는 사람 ── 새 연결(Live)이 안 되면 예전 방식(Net)으로 잇는다 */
  const share = v => { if (room) { if (v) room.act(v); else room.move(me.x, me.y, me.dir, runNow ? 1 : 0); } else if (Net.live) { if (v) Net.act({ s: v.s ? Plaza.clean(v.s) : '', e: /^(jump|dance|spin|wave|sit)$/.test(v.e) || Say.EMOTES.includes(v.e) ? v.e : '' }); else Net.move(me.x, me.y, me.dir); } };
  /* 묶여 온 것 가운데 아직 못 본 번호만 차례로 한다 */
  function hear(p, v, was) {
    const E = v.e || '', list = /^\d+\|/.test(E) ? E.split(';').map(x => { const i = x.indexOf('|'); return [+x.slice(0, i), x.slice(i + 1)]; }).filter(([n]) => n > was) : [[v.k, v.s ? 's' : E]];
    for (const [, e] of list) react(p, e === 's' ? { s: v.s } : { e });
  }
  function react(p, v) {
    if (v.s) { if (!Store.d.set.mute) { speak(p, v.s); note(p, v.s); if (S.sees(p.x, p.y, 0)) Sound.tap(); } if (Math.hypot(p.x - me.x, p.y - me.y) < 190) tell('말하면', p.name, v.s); w.onSay && w.onSay(p, v.s); return; } const e = v.e; if (!e) return;
    if (Say.EMOTES.includes(e)) mood(p, e); else if (e.startsWith('art:')) { const a = Look.artOf(e.slice(4)); if (a) mood(p, 'art:' + a); } else if (e === 'stand') { p.until = 0; p.act = ''; } else if (e.startsWith('note:')) { mood(p, '음표'); if (S.sees(p.x, p.y, 0)) Sound.note(e.slice(5)); } else if (LONG[e]) { gesture(p, e, LONG[e]); if (e === 'dance') mood(p, '음표'); if (e === 'wave' && Math.hypot(p.x - me.x, p.y - me.y) < 120) tell('인사하면', p.name); } else if (e.startsWith('pt:')) { if (p.petAt) Pets.order(p.petAt, Pets.decode(e.slice(3))); } else if (e.startsWith('pp:')) { if (e.slice(3) === me11 && me.petAt && Pets.cur()) { me.petAt.happy = now + 1100; petDo(Pets.think('쓰다듬으면', p.name)); } else { const q = people.find(x => x.id && x.id !== p.id && x.id.slice(0, 11) === e.slice(3)); if (q && q.petAt) q.petAt.happy = now + 1100; } } else if (w.onShare) w.onShare(p, e);
  }
  /* 새 자리를 받아 두었다가 trace가 매끄럽게 잇는다 */
  const feed = (p, v) => { const last1 = p.buf[p.buf.length - 1] || { x: p.x, y: p.y, d: p.dir, t: now - 400 }; if (last1.x !== v.x || last1.y !== v.y || last1.d !== v.d) { if (Math.hypot(v.x - last1.x, v.y - last1.y) > 220) { p.buf = [{ x: v.x, y: v.y, d: v.d, t: now }]; p.x = v.x; p.y = v.y; } else { /* 한참 서 있다가 움직였으면 방금 떠난 것으로 친다 */ if (now - last1.t > 380) p.buf = [{ ...last1, t: now - 150 }]; p.buf.push({ x: v.x, y: v.y, d: v.d, run: v.run, t: Math.max(now, (p.buf[p.buf.length - 1] || { t: 0 }).t + 40) }); if (p.buf.length > 12) p.buf.shift(); if (/sit|swing|fish/.test(p.act) && Math.hypot(v.x - last1.x, v.y - last1.y) > 2) p.until = 0; } } };
  function arrive(v, first) {
    if (left || !v) return; let p = people.find(q => q.id === v.id); if (p && p.type === 'ghost') { remove(p); p = null; }
    if (!p) { p = person({ type: 'live', id: v.id, kind: v.a, name: v.n, f: v.f, x: v.x, y: v.y, dir: v.d, k: Live.time() - v.t < 6000 && v.k ? v.k - 1 : v.k, look: v.l, pal: People.isPal(v.id) }); if (p.pal) p.tag.classList.add('pal'); if (!first) gesture(p, 'jump', 460); o.onCome && o.onCome(p, first); crowd(); }
    if (p.name !== v.n) rename(p, v.n); p.kind = v.a; p.f = v.f; p.look = v.l; p.g = v.g;
    if (v.has !== false && (o.zone === undefined || v.z === o.zone())) feed(p, v);
    if (v.k !== p.k) { const was = v.k > p.k ? p.k : v.k - 1; p.k = v.k; hear(p, v, was); }
  }
  const gone = id2 => { const p = people.find(q => q.id === id2 && q.type === 'live'); if (!p) return; if (w.onGone) w.onGone(p); remove(p); crowd(); };
  const meet = list => { const seen = new Set(list.map(v => v.id)), first = !meet.done; people.filter(p => p.type === 'live' && !seen.has(p.id)).forEach(p => gone(p.id)); list.forEach(v => arrive(v, first)); meet.done = true; };
  /* 조금 전 모습을 이어 그려서, 드문드문 오는 자리가 매끄럽게 이어지게 한다 */
  function trace(p, dt) { const b = p.buf, when = now - 230; while (b.length > 1 && b[1].t <= when) b.shift(); if (!b.length) return; const a = b[0], c = b[1]; let x = a.x, y = a.y, d = a.d; if (c && when > a.t) { const k = clamp((when - a.t) / Math.max(1, c.t - a.t), 0, 1); x += (c.x - a.x) * k; y += (c.y - a.y) * k; d = c.d; } const went = Math.hypot(x - p.x, y - p.y); p.x = x; p.y = y; p.dir = d; if (went > 0.05) { p.walk += Math.max(went / SPEED * 1000, dt * 0.5); p.moved = now; p.run = !!(c && c.run); } }
  let trying = false;
  async function join() {
    if (left || document.hidden || room || trying || !(o.room || o.link)) return; /* 놀이방처럼 이미 들어가 있는 방 */ if (o.link) { room = w.room = o.link; room.move(me.x, me.y, me.dir); return; } trying = true; const ok = await Live.ready(); trying = false; if (left || document.hidden) return;
    if (ok) { const code = o.room(); if (!code) return; let first = true; room = w.room = Live.join(code, { come: v => arrive(v, first), gone, thing: (k, v, by, when) => w.onThing && w.onThing(k, v, by, when), lost: () => { room = w.room = null; } }); setTimeout(() => { first = false; }, 1500); room.move(me.x, me.y, me.dir); w.onRoom && w.onRoom(room); crowd(); }
    else if (o.old && Plaza.who()) Net.open(meet).then(on => { if (on && !left) Net.move(me.x, me.y, me.dir); });
  }
  const away = () => { if (document.hidden) { Net.close(); return; } join(); }, bye = () => { if (o.link) return; Net.close(true); if (room) room.leave(true); };
  document.addEventListener('visibilitychange', away); addEventListener('pagehide', bye); const crowd = () => { o.onCrowd && o.onCrowd(people.filter(p => p.type === 'live').length, people.filter(p => p.type === 'ghost').length); };

  /* ── 코드 칸 ── */
  const bar = (() => {
    const input = h('input', { type: 'text', id: o.kind + '-code', spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', autocorrect: 'off', maxlength: 400, placeholder: 'say("안녕");', 'aria-label': '코드로 말하고 움직이기' }), err = h('div', { class: 'cmd-err', role: 'status' }), K = o.kind, past = Store.draft(K + '.past') ? JSON.parse(Store.draft(K + '.past')) : [], chips = h('div', { class: 'cmd-chips' }), mine = h('div', { class: 'my-keys' }); let back = -1;
    const why = R => h('p', { class: 'bad' }, R.src && R.src.includes('\n') ? `${R.error.line}번째 줄: ` : '', rich(R.error.ko), ' ', R.error.tip ? rich(R.error.tip) : ''), make = src => Say.program(src, { places: o.places, extra: o.extra, w });
    function run(src) {
      src = String(src).trim(); err.replaceChildren(); if (!src) return true; if (!window.acorn) return false;
      /* 코드가 아니라 그냥 말을 적었으면 say로 바꿔 준다 */
      if (!/[()=;{}]/.test(src)) { src = `say(${JSON.stringify(src.replace(/^["'`]|["'`]$/g, ''))});`; err.replaceChildren(h('p', {}, '이렇게 바꿔서 말했어요. ', h('code', {}, src))); }
      const R = make(src); R.src = src; if (R.error) { Sound.oops(); err.replaceChildren(why(R)); o.onError && o.onError(R); return false; } if (R.spell) err.replaceChildren(h('p', { class: 'bad' }, `내 명령의 ${R.spell.line}번째 줄이 잘못돼서 빼고 실행했어요.`));
      if (past[0] !== src) { past.unshift(src); past.length = Math.min(past.length, 20); Store.draft(K + '.past', JSON.stringify(past)); } back = -1; start(R); for (const s of R.said.slice(0, 1)) speak(me, `(혼잣말) ${Say.clean(s)}`); return true;
    }
    /* 알림은 읽을 만큼만 두었다가 치운다 */
    let wipe = 0; new MutationObserver(() => { clearTimeout(wipe); if (err.firstChild) wipe = setTimeout(() => err.replaceChildren(), 12000); }).observe(err, { childList: true });
    const enter = () => { if (run(input.value)) input.value = ''; }, type = s => { Sound.tap(); const i = s.indexOf('|'); input.value = s.replace('|', ''); input.focus(); if (i >= 0) input.setSelectionRange(i, i); };
    input.addEventListener('keydown', e => { if (e.isComposing || e.keyCode === 229) return; if (e.key === 'Enter') { e.preventDefault(); const had = !!input.value.trim(); enter(); if (!had) { input.blur(); S.box.focus({ preventScroll: true }); } } else if (e.key === 'Escape') { input.blur(); S.box.focus({ preventScroll: true }); } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { const k = clamp(back + (e.key === 'ArrowUp' ? 1 : -1), -1, past.length - 1); if (k !== back) { e.preventDefault(); back = k; input.value = k < 0 ? '' : past[k].replace(/\n\s*/g, ' '); } } else if (e.key === '"' && input.selectionStart === input.selectionEnd) { const a = input.selectionStart, v = input.value; if (v[a] === '"') { e.preventDefault(); input.setSelectionRange(a + 1, a + 1); } else if (!v[a] || /[\s)]/.test(v[a])) { e.preventDefault(); input.setRangeText('""', a, a, 'start'); input.setSelectionRange(a + 1, a + 1); } } });
    /* 여러 줄로 길게 쓰기 */
    function wide(text) {
      const note2 = h('div', { 'aria-live': 'polite' }), ed = makeEditor({ value: text ?? Store.draft(K) ?? (o.sample || 'for (let i = 0; i < 4; i++) {\n  right(2);\n  jump();\n}\nsay("짜잔!");'), min: 8, label: '여기에서 실행할 코드', onRun: () => doRun(), onInput: v => { Store.draft(K, v); ed.clear(); note2.replaceChildren(); } }), auto = h('input', { type: 'checkbox', onchange: () => { Store.d.set.auto = { ...(Store.d.set.auto || {}), [K]: auto.checked }; Store.save(); } }); auto.checked = !!(Store.d.set.auto || {})[K]; if (text != null) Store.draft(K, text);
      const doRun = () => { const R = make(ed.value); if (R.error) { ed.mark(R.error.line, '', 'err'); note2.replaceChildren(h('div', { class: 'note err px' }, h('h2', {}, `${R.error.line}번째 줄에서 멈췄어요`), h('p', {}, rich(R.error.ko)), h('p', {}, rich(R.error.tip || '')))); Sound.oops(); return; } d.close(); run(ed.value); };
      const put = c => { const v = ed.value.replace(/\s*$/, ''); ed.value = (v ? v + '\n' : '') + c + '\n'; Store.draft(K, ed.value); Sound.tap(); ed.clear(); };
      const d = dialog(h('h2', {}, '코드로 움직이기'), h('p', {}, '반복문, 함수, when과 every도 쓸 수 있어요. 쓰던 코드는 저절로 저장돼요.'), ed.el, note2, h('div', { class: 'go' }, h('button', { class: 'btn px', type: 'button', onclick: doRun }, svg('play'), '실행'), h('button', { class: 'btn plain px', type: 'button', onclick: () => { d.close(); spellBook(); } }, '내 명령 만들기'), h('button', { class: 'btn plain px', type: 'button', onclick: () => d.close() }, '닫기')), h('label', { class: 'check' }, auto, '여기에 들어올 때마다 이 코드를 저절로 켜기'), helpList(put, o.help)); d.classList.add('wide-dlg');
    }
    /* 내가 만든 명령 */
    function spellBook() {
      const note2 = h('div', { 'aria-live': 'polite' }), ed = makeEditor({ value: Say.Spell.src || 'function 인사(name) {\n  wave();\n  say(name + " 안녕!");\n}\n\nfunction 신나() {\n  for (let i = 0; i < 3; i++) {\n    jump();\n    emote("별");\n  }\n}', min: 10, label: '내가 만든 명령', onRun: () => keep(), onInput: () => { ed.clear(); note2.replaceChildren(); } });
      const keep = () => { let e = null; try { const R = Engine.run(ed.value, { globals: () => ({}), maxTrace: 0, maxSteps: 2000 }); if (R.error && R.error.name === 'SyntaxError') e = R.error; } catch { /* 아래에서 알려 준다 */ } if (e) { ed.mark(e.line, '', 'err'); note2.replaceChildren(h('div', { class: 'note err px' }, h('h2', {}, `${e.line}번째 줄을 읽을 수 없어요`), h('p', {}, rich(e.ko)))); Sound.oops(); return; } Say.Spell.set(ed.value); Sound.fanfare(); d.close(); draw(); const n = Say.Spell.names(); toast(h('b', {}, '내 명령을 저장했어요'), h('span', {}, n.length ? n.slice(0, 3).map(x => x[0] + '()').join(', ') + '를 어디서든 쓸 수 있어요' : '함수를 만들면 단추가 생겨요')); };
      const d = dialog(h('h2', {}, '내 명령'), h('p', {}, '여기에 함수를 만들어 두면 광장과 정원의 코드 칸에서 바로 부를 수 있어요. 괄호가 빈 함수는 단추로도 나와요.'), ed.el, note2, h('div', { class: 'go' }, h('button', { class: 'btn px', type: 'button', onclick: keep }, '저장하기'), h('button', { class: 'btn plain px', type: 'button', onclick: () => d.close() }, '닫기'))); d.classList.add('wide-dlg');
    }
    function draw() {
      chips.replaceChildren(...Say.Spell.names().slice(0, 12).map(([n, ps]) => h('button', { type: 'button', class: 'own', title: `내 명령 ${n}`, onclick: () => { const s = `${n}(${ps.length ? '|' : ''});`; if (ps.length) type(s); else { Sound.tap(); run(s); } } }, n)), ...o.chips.map(([n, s]) => h('button', { type: 'button', title: s.replace('|', ''), onclick: () => { if (s.includes('|') || /^(go|emote)/.test(s)) type(s); else { Sound.tap(); run(s); } } }, n)), h('button', { type: 'button', onclick: () => wide() }, '길게 쓰기'), h('button', { type: 'button', onclick: () => spellBook() }, '내 명령'), h('button', { type: 'button', onclick: () => o.onHelp(w) }, '도움말'));
    }
    const live = () => { mine.replaceChildren(...(script ? [h('button', { type: 'button', class: 'halt px', onclick: () => { halt(); Sound.tap(); } }, h('i', {}), '내 코드 멈추기'), ...script.buttons.map(b => h('button', { type: 'button', class: 'mine px', onclick: () => { Touch.buzz(); if (script) hand(script, b.f); } }, b.name))] : [])); };
    draw(); const el = h('div', { class: 'cmd' }, mine, err, chips, h('div', { class: 'cmd-row' }, h('span', { class: 'sign', 'aria-hidden': 'true' }, '›'), input, h('button', { class: 'btn small px', type: 'button', onclick: enter }, svg('play'), h('span', {}, '실행'))));
    return { el, input, err, run, type, wide, spellBook, draw, live, bad(R) { err.replaceChildren(h('p', { class: 'bad' }, '돌아가던 코드가 멈췄어요. ', rich(R.error.ko))); Sound.oops(); }, auto() { if (!(Store.d.set.auto || {})[K]) return; const c = Store.draft(K); if (!c || !window.acorn) return; const R = make(c); if (!R.error) start(R); } };
  })();

  /* ── 표정 고르기 ── */
  const tray = h('div', { class: 'tray px', hidden: true, role: 'group', 'aria-label': '표정과 몸짓' }, Say.EMOTES.map((k, i) => { const c = canvas(9, 9); Art.emote(c, k); return h('button', { type: 'button', title: `${k} (${i + 1})`, 'aria-label': k, onclick: () => { feel(k); tray.hidden = true; } }, c); }), [['춤', 'dance'], ['인사', 'wave'], ['빙글', 'spin'], ['앉기', 'sit']].map(([n, k]) => h('button', { type: 'button', class: 'word', onclick: () => { lane([{ do: k, args: [] }]); tray.hidden = true; } }, n)));
  const feel = k => { mood(me, k); share({ e: k }); Sound.met(1); }, trayOpen = () => { tray.hidden = !tray.hidden; Sound.tap(); };

  /* ── 조작 ── */
  const EYE = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M4 4h16v16H4z"/><path d="M9 9v2M15 9v2M8 15h8"/></svg>', pic = s => { const q = document.createElement('template'); q.innerHTML = s; return q.content.firstChild; };
  const pad = makePad({
    zone: S.c, from: () => S.toBox(me.x, me.y - 6), onAct: act, more: [...(o.more || []), ['표정과 몸짓', pic(EYE), () => trayOpen()]],
    onKey: (k, e) => { if (k === 'move') { tray.hidden = true; return; } if (k === 'jump') { jump(); return; } const c = /^(?:Key|Digit)(\w)$/.exec(k), own = c && script && script.keys[c[1].toLowerCase()]; if (own) { e.preventDefault(); hand(script, own); return; } if (o.onKeyFirst && o.onKeyFirst(k, e)) return; if ((k === 'KeyT' || k === 'Slash') && !o.nobar) { e.preventDefault(); bar.input.focus(); } else if (k === 'KeyQ') trayOpen(); else if (/^Digit[1-8]$/.test(k)) feel(Say.EMOTES[+k.slice(5) - 1]); else if (k === 'Escape') tray.hidden = true; else if (o.onKey) o.onKey && o.onKey(k, e); },
    /* 땅을 누르면 걸어가고, 사람이나 물건을 누르면 가서 말을 건다 */
    onTap: e => {
      if (document.activeElement === bar.input) bar.input.blur(); S.box.focus({ preventScroll: true }); tray.hidden = true; if (busy) { w.onBusy && w.onBusy('tap'); return; } const [x, y] = S.toWorld(e); if (o.onTap && o.onTap(x, y, e)) return; const p = people.filter(q => q !== me).find(q => Math.abs(q.x - x) < 10 && y < q.y + 4 && y > q.y - 20), pet = !p && petAt(x, y); if (pet) { pat(pet); return; } calmLegs();
      if (p && o.talk) { walkTo(p.x, p.y + 14, () => { if (Math.hypot(p.x - me.x, p.y - me.y) < 40) talk(p); }); return; } const s = spots.filter(q => Math.hypot(q.x - x, q.y - 10 - y) < (q.low ? 14 : 26)).sort((a, c) => Math.hypot(a.x - x, a.y - y) - Math.hypot(c.x - x, c.y - y))[0]; if (s) { walkTo(s.x, s.y, () => s.run()); return; } walkTo(x, y); puff('ring', x, y);
    }
  });
  S.box.addEventListener('wheel', e => { if (e.ctrlKey || Math.abs(e.deltaY) < 2) { if (!e.ctrlKey) return; } e.preventDefault(); S.zoomBy(e.deltaY < 0 ? 1.08 : 0.926); }, { passive: false });
  /* 두 손가락으로 벌리면 커진다 */
  { const pts = new Map(); let d0 = 0; S.c.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') { pts.set(e.pointerId, [e.clientX, e.clientY]); d0 = 0; } }); S.c.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size !== 2) return; const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d0 && Math.abs(d / d0 - 1) > 0.1) { S.zoomBy(d / d0); d0 = d; } else if (!d0) d0 = d; }); for (const k of ['pointerup', 'pointercancel']) S.c.addEventListener(k, e => { pts.delete(e.pointerId); d0 = 0; }); }

  /* ── 잠깐 나타났다 사라지는 것들 ── */
  const puff = (k, x, y, v = {}) => { parts.push({ k, x, y, at: now, ms: 900, ...v }); if (parts.length > 260) parts.shift(); };
  const PUFF = {
    dust: (b, p, k) => b.a(0.5 * (1 - k), () => { const r = 1 + k * 2; b.r(p.x - r, p.y - 1 - k * 3, r * 2, r * 1.4, '#fffaf0'); }), ring: (b, p, k) => b.a(0.7 * (1 - k), () => { const r = 3 + k * 7; for (let i = 0; i < 12; i++) { const a = i * 0.5236; b.r(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * 0.6, 1, 1, '#fffdf6'); } }), step: (b, p, k) => b.a(0.35 * (1 - k), () => b.r(p.x, p.y, 2, 1, p.c || '#7c8ea6')),
    trail: (b, p, k) => b.a(Math.min(1, (1 - k) * 1.6), () => Look.TRAILS[p.n](b, Math.round(p.x), Math.round(p.y), k, p.i)), bit: (b, p, k) => b.a(Math.min(1, (1 - k) * 2), () => { const s = k * p.ms / 1000; b.r(p.x + p.vx * s, p.y + p.vy * s + 90 * s * s, p.s || 2, p.s || 2, p.c); })
  };
  const spray = (x, y, colors, n = 10, v = 46) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, q = v * (0.4 + Math.random() * 0.8); puff('bit', x, y, { vx: Math.cos(a) * q, vy: Math.sin(a) * q - 30, c: colors[i % colors.length], ms: 500 + Math.random() * 400, s: 1 + i % 2 }); } };

  /* ── 한 장면 ── */
  function step(dt) {
    t = 8 + Math.floor(now / 125); pad.poll(); const [dx, dy] = free() ? pad.dir : [0, 0], hands = !!(dx || dy);
    if (hands) { stand(); me.path = []; me.then = null; calmLegs(); if (!going) { going = true; tell('걸으면'); } stillAt = now; } else if (going && now - stillAt > 900) { going = false; tell('멈추면'); }
    runNow = hands && !o.noRun && (pad.run || me.fast > now); const speed = SPEED * (runNow ? 1.62 : 1) * (w.pace || 1), [mx, my] = glide.to(dx, dy, speed, dt); if (mx || my) { const went = moveBy(me, mx, my, dt, hands ? [dx, dy] : null); if (went < Math.hypot(mx, my) * 0.1) glide.stop(); if (runNow && went > 0.4 && now - (me.dust || 0) > 130) { me.dust = now; puff('dust', me.x - Math.sign(dx) * 5, me.y, { ms: 420 }); } }
    if (lanes.length && free()) doLanes(dt, hands); if (me.path.length && free() && !hands) { follow(me, SPEED * (me.fast > now && !o.noRun ? 1.6 : 1.12) * (w.pace || 1), dt); if (!me.path.length && me.then) { const f = me.then; me.then = null; f(); } }
    for (const p of people) {
      if (p === me) continue; if (p.type === 'live' || p.net) { trace(p, dt); continue; } if (w.talking === p || now < p.until) continue; if (p.path.length) { follow(p, p.pace || 34, dt); continue; } if (o.roam && o.roam(p, dt)) continue;
      p.wait -= dt; if (p.wait > 0 || !p.roam) { if (!p.roam && Math.random() < dt / 5000) p.dir = DOWN; continue; } p.wait = 1500 + Math.random() * 6000; const a = Math.random() * 6.28, r = Math.random() * p.roam, to = [p.hx + Math.cos(a) * r, p.hy + Math.sin(a) * r * 0.7]; if (land.free(...to) && Math.hypot(to[0] - p.x, to[1] - p.y) < 90) p.path = [to];
    }
    /* 따라다니는 친구와 발자국 */
    for (const p of people) { const L = p.look; if (!L) continue; if (L.pet) petStep(p, dt); if (L.trail) { const q = p.mark ||= { x: p.x, y: p.y, i: 0 }; if (Math.hypot(p.x - q.x, p.y - q.y) > 9) { puff('trail', p.x, p.y, { n: L.trail, i: q.i++, ms: 1500 }); q.x = p.x; q.y = p.y; } } }
    /* 때가 되면 하기 */
    if (script) { for (const e of script.every) if (now >= e.at) { e.at = now + e.ms; hand(script, e.f, [], true); if (!script) break; } } if (script && script.on.만나면) for (const p of people) { if (p === me) continue; const d = Math.hypot(p.x - me.x, p.y - me.y), m = metAt.get(p) || 0; if (d < 44 && now - m > 9000) { metAt.set(p, now); tell('만나면', p.name); } else if (d < 60 && m) metAt.set(p, Math.max(m, now - 6000)); }
    /* 가장 가까운 것 하나에 이름표를 띄운다 */
    let found = null, most = 1e9; if (free()) { for (const s of spots) { const d = Math.hypot(s.x - me.x, s.y - me.y) + (s.low ? 6 : 0); if (d < s.r + (s.low ? 6 : 0) && d < most) { most = d; found = s; } } if (o.talk) for (const p of people) { if (p === me) continue; const d = Math.hypot(p.x - me.x, p.y - me.y) - 12; if (d < 14 && d < most) { most = d; found = p.spot ||= { get x() { return p.x; }, get y() { return p.y; }, get label() { return p.label || `${p.name}에게 말 걸기`; }, run: () => talk(p), p }; } } }
    const word = found ? found.label : ''; if (found !== near || word !== w.word) { near = found; w.word = word; hud(); } else if ((now < me.until && /sit|swing/.test(me.act)) !== w.sat) { w.sat = !w.sat; hud(); }
    o.onStep && o.onStep(dt); share();
  }
  const pose = p => { const k = now - (p.actAt || 0), on = now < p.until; if (on && p.act === 'jump') return { up: Math.sin(Math.min(1, k / 460) * Math.PI) * 12, step: 1 }; if (on && p.act === 'dance') return { up: [0, 3, 0, 2][(k >> 7) % 4], dir: [0, 2, 0, 3][(k >> 8) % 4], step: 1 + ((k >> 7) % 2) }; if (on && p.act === 'spin') return { dir: [0, 2, 1, 3][Math.floor(k / 88) % 4] }; if (on && p.act === 'wave') return { up: (k >> 7) % 2 * 2 }; if (on && p.act === 'ouch') return { off: (k >> 5) % 2 ? 2 : -2 }; if (on && p.act === 'sit') return { up: 3 }; if (on && p.act === 'swing') return { up: 5 + Math.cos(k / 380) * 1.5, off: Math.round(Math.sin(k / 380) * 4) }; const moving = now - (p.moved || -999) < 110; return { step: moving ? 1 + (Math.floor(p.walk / 130) % 2) : 0, up: moving ? Math.floor(p.walk / 130) % 2 : (t + Math.round(p.hx || 0)) % 26 < 2 ? 1 : 0 }; };
  function folk(g, b, p) {
    const v = pose(p); Folk.draw(g, p.kind, p.x + (v.off || 0), p.y, { dir: v.dir ?? p.dir, step: v.step || 0, up: v.up || 0, alpha: p.type === 'ghost' ? 0.86 : 1, tint: p.tint || '', look: p.look, q: S.q, t, b });
    if (now < p.emoteUntil) { const k = (p.emoteUntil - now) / 2200, up = Math.round((1 - k) * 6); if (p.emote.startsWith('art:')) { const c = artPic(p.emote.slice(4)); b.a(Math.min(1, k * 3), () => g.drawImage(c, Math.round(p.x - c.width / 2), Math.round(p.y) - 20 - c.height - up)); } else b.a(Math.min(1, k * 3), () => b.emo(p.emote, Math.round(p.x) - 3, Math.round(p.y) - (p.look && p.look.hat ? 33 : 26) - up)); }
  }
  function draw(dt) {
    const [vx, vy] = glide.v, sh = shake > now ? (Math.floor(now / 34) % 2 ? 2 : -2) : 0; const cam = o.camera && o.camera(); if (cam) S.look(cam[0], cam[1], dt, 60); else S.look(me.x + vx * 0.16, me.y - 10 + vy * 0.12, dt); const g = S.begin(o.sky || '#2e7439', sh), X = S.x, Y = S.y, b = Art.brush(g, t), list = []; g.drawImage(o.bg(), 0, 0); const show = (x, y, r) => S.sees(x, y, r);
    for (let i = parts.length - 1; i >= 0; i--) if (now - parts[i].at > parts[i].ms) parts.splice(i, 1);
    o.under && o.under(g, b); for (const p of parts) if (/dust|ring|step|trail/.test(p.k) && show(p.x, p.y, 20)) PUFF[p.k](b, p, (now - p.at) / p.ms);
    for (const T of o.things()) { if (T.x > X + S.w || T.x + T.w < X || T.y > Y + S.h || T.y + T.h < Y) continue; T.paint(t); const up = hop.has(T) ? Math.max(0, Math.sin(Math.min(1, (now - hop.get(T)) / 260) * Math.PI) * 4) : 0; list.push([T.base, () => { const hide = T.tall && me.y < T.base && me.y > T.y + 14 && Math.abs(me.x - T.cx) < T.w / 2 - 4; if (hide) g.globalAlpha = 0.45; g.drawImage(T.c, Math.round(T.x), Math.round(T.y - up)); g.globalAlpha = 1; if (T.warm > now) b.glow(T.cx, T.base - 10, 22 + t % 3, '#ffb13d', 0.16); }]); }
    for (const p of people) { if (!show(p.x, p.y, 60)) continue; list.push([p.y, () => { folk(g, b, p); o.onFolk && o.onFolk(g, b, p); }]); if (p.look && p.look.pet && p.petAt) list.push([p.petAt.y, () => { g.save(); const q = p.petAt, v = Pets.pose(q, now); g.translate(Math.round(q.x * S.q) / S.q, Math.round(q.y * S.q) / S.q); Look.pet(g, p.look, 0, 0, t + Math.round(p.hx || 0), v.flip, q.on || q.step, v); g.restore(); Pets.face(b, q, p.look, now); }]); }
    o.list && o.list(list, g, b); list.sort((a, c) => a[0] - c[0]).forEach(x => x[1]()); for (const p of parts) if (p.k === 'bit') PUFF.bit(b, p, (now - p.at) / p.ms); o.over && o.over(g, b);
    /* 시간에 맞춰 어둡게 덮고 불빛 자리만 밝힌다 */
    const sky = o.inside ? { color: '#ffffff', dark: 0 } : Sky.at(o.hour ? o.hour() : undefined); if (sky.color !== '#ffffff') { g.globalCompositeOperation = 'multiply'; g.fillStyle = sky.color; g.fillRect(X - 2, Y - 2, S.w + 4, S.h + 4); g.globalCompositeOperation = 'source-over'; }
    if (sky.dark > 0.3) { g.globalCompositeOperation = 'lighter'; const a = clamp((sky.dark - 0.3) / 0.5, 0, 1); for (const [x, y, r, c] of o.lights ? o.lights() : []) if (show(x, y, r)) Sky.light(g, x, y, r, c, a); for (const p of people) { const c = Look.light(p.look); if (c && show(p.x, p.y, 60)) Sky.light(g, p.x + [0, 0, -16, 16][p.dir], p.y - 8 + [12, -12, 0, 0][p.dir], 58, '#a8853c', a); } Sky.light(g, me.x, me.y - 8, 36, '#6a5630', a); g.globalCompositeOperation = 'source-over'; } o.shine && o.shine(g, b, sky.dark);
    g.setTransform(1, 0, 0, 1, 0, 0); const d = D(), px = v => Math.round(v * d) / d, hatUp = { 마법사모자: 9, 고깔모자: 6, 요리사모자: 6, 토끼귀: 5, 우주헬멧: 4 };
    for (const p of people) { const see = show(p.x, p.y, 30) && !p.hush; p.tag.hidden = !see; if (!see) continue; const v = pose(p), tall = p.look ? (p.look.hat ? 5 + (hatUp[p.look.hat] || 0) : 0) + (p.look.hand && Look.HANDS[p.look.hand].over ? 5 : 0) + (p.look.art ? p.look.art.split('/').length - 2 : 0) : 0, [x, y] = S.toBox(p.x, p.y - 17 - tall - (v.up || 0)); p.tag.style.transform = `translate(${px(x)}px, ${px(y)}px) translate(-50%, -100%)`; p.tag.style.zIndex = Math.round(p.y); const q = p.tag.querySelector('.talk'); if (q && now > p.sayUntil) q.remove(); }
    for (const p of people) { const q = p.petAt; if (!q || !q.tag) continue; if (now > q.sayUntil || !p.look || !p.look.pet) { q.tag.remove(); q.tag = null; continue; } const see = show(q.x, q.y, 30) && !p.hush; q.tag.hidden = !see; if (!see) continue; const [x, y] = S.toBox(q.x, q.y - Look.petTall(p.look) - 5); q.tag.style.transform = `translate(${px(x)}px, ${px(y)}px) translate(-50%, -100%)`; q.tag.style.zIndex = Math.round(q.y) + 1; }
    if (near && !prompt.hidden) { const [x, y] = S.toBox(near.x, near.y + 8); prompt.style.transform = `translate(${Math.round(clamp(x, 70, S.bw - 70))}px, ${Math.round(Math.min(y, S.bh - 150))}px) translate(-50%, 0)`; }
  }
  function loop(ms) { if (left) return; raf = requestAnimationFrame(loop); if (last) Ease.feel(ms - last, S); const dt = Math.min(60, ms - last || 16); last = ms; now += dt; step(dt); draw(dt); }
  const leaveMark = () => { o.onLeave && o.onLeave([me.x, me.y]); };

  S.box.tabIndex = 0; S.box.setAttribute('role', 'application'); S.box.setAttribute('aria-label', o.label); S.box.append(tags, prompt);
  const w = {
    o, S, me, people, spots, land, parts, log, pad, glide, bar, tray, hop, JOB, person, feed, remove, rename, speak, gesture, mood, at, walkTo, moveBy, stand, jump, talk, act, hud, share, puff, spray, closest, byName, arrive, gone, tell, halt, feel, join, folk, pose, petDo, pat, petSay, room: null, talking: null, busyLabel: '', word: '', sat: false,
    get now() { return now; }, get t() { return t; }, get left() { return left; }, get near() { return near; }, get queue() { return lanes.flat(); }, set queue(v) { lanes = []; lane(v); }, lane, calmLegs, get busy() { return busy; }, set busy(v) { busy = v; hud(); }, get script() { return script; }, run: bar.run, shake(ms = 300) { shake = now + ms; }, get running() { return runNow; },
    enter() { Touch.show(); S.fit(); S.box.focus({ preventScroll: true }); raf = requestAnimationFrame(loop); hud(); join(); if (!o.nobar) bar.auto(); },
    leave() { left = true; if (room && !o.link) room.leave(); room = w.room = null; Net.close(); document.removeEventListener('visibilitychange', away); removeEventListener('pagehide', bye); cancelAnimationFrame(raf); leaveMark(); pad.stop(); S.stop(); Bubble.shut(); }
  };
  return w;
}
/* 쓸 수 있는 말 목록. 누르면 넣는다 */
function helpList(put, more = []) {
  return h('details', { class: 'fold' }, h('summary', {}, h('b', {}, '쓸 수 있는 말')), [...more, ...Say.HELP].map(([name, list]) => h('div', {}, h('p', { class: 'label' }, name), h('ul', { class: 'deco-help' }, list.map(([c, s]) => h('li', {}, h('button', { type: 'button', onclick: () => put(c) }, h('code', {}, c.split('\n')[0] + (c.includes('\n') ? ' …' : ''))), h('span', {}, s)))))));
}
