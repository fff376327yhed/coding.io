/* ═══════════════════════════════════════════════════════════
   5-14. 오락실: 술래잡기, 코드 비, 벌레 잡기, 짝 맞추기
   최고 점수는 Store.d.best[게임]에 남는다. 규칙에 scores가 있으면 점수판도 함께 쓴다
   ═══════════════════════════════════════════════════════════ */
const Arcade = (() => {
  const GAMES = {
    tag: { name: '버그 술래잡기', say: '버그에게 닿으면 물들어요. 끝까지 달아나세요.', unit: '초', how: '방향키나 막대로 달려요. 별을 먹으면 잠깐 빨라져요.' },
    rain: { name: '코드 비', say: '떨어지는 코드 가운데 말한 것만 받으세요.', unit: '점', how: '방향키로 움직이거나 바닥을 손가락으로 끌어요. 세 번 틀리면 끝나요.' },
    bug: { name: '벌레 잡기', say: '1분 동안 에러가 숨은 줄을 찾으세요.', unit: '마리', how: '틀린 줄을 누르세요. 잘못 누르면 3초가 줄어요.' },
    match: { name: '짝 맞추기', say: '코드와 그 결과를 짝지으세요.', unit: '점', how: '카드를 두 장씩 뒤집어요. 적게 뒤집을수록 점수가 높아요.' }
  };
  const P = Plaza, floor = () => Math.max(1, Store.count());
  /* 점수판 */
  const board = {
    async put(k, v) { const m = P.who(); if (!Town.on || !m) return; try { await Town.keyed({ [`scores/${k}/${m.id}`]: { n: m.name, a: m.animal, v, t: { '.sv': 'timestamp' } } }); } catch { /* 점수판이 아직 없음 */ } },
    async get(k) { try { const o = await Town.call(`scores/${k}.json?orderBy=%22v%22&limitToLast=10`); return Object.entries(o || {}).filter(([id, v]) => v && !(Store.d.hide || {})[id]).map(([id, v]) => ({ id, n: Town.soft(String(v.n || '이웃').slice(0, 10)), a: Town.ANIMALS.some(x => x[0] === v.a) ? v.a : 'cat', v: clamp(Math.floor(v.v) || 0, 0, 1e6) })).sort((a, b) => b.v - a.v); } catch { return null; } }
  };
  /* 한 판이 끝났을 때 */
  function over(k, v) { const was = P.best(k), fresh = v > was; P.best(k, v); P.did('game'); Store.attend(); Store.save(); if (fresh && v > 0) board.put(k, v); award('arcade'); if (k === 'tag' && v >= 60 && was < 60) toast(h('b', {}, '60초를 버텼어요'), h('span', {}, '꾸미기 물건 유령이 열렸어요')); return fresh; }

  /* ── 코드 조각: 값의 종류와 결과를 아는 것들 ── [코드, 값, 몇 층부터] */
  const SNIPS = () => { const a = dice.int(2, 9), b = dice.int(2, 9), c = dice.int(10, 40), w = dice.pick(['빵', '고양이', '비버', '떡볶이', '우산']), v = dice.pick(['별', '구름', '나비']); return [[`${c}`, 1], [`"${a}"`, 1], [`"${w}"`, 1], [`${a} + ${b}`, 2], [`${a} * ${b}`, 2], [`"${a}" + "${b}"`, 2], [`"${w}" + ${a}`, 2], [`(${a} + 1) * 2`, 2], [`\`${w} \${${a} + 1}개\``, 5], [`${a} > ${b}`, 7], [`${a} === ${a}`, 7], [`"${w}" === "${v}"`, 7], [`${a} !== ${b}`, 7], [`!(${a} > ${b})`, 10], [`true && ${a} < ${b}`, 10], [`${c} % ${a}`, 16], [`${a * 2} % 2 === 0`, 16], [`[${a}, ${b}]`, 23], [`["${w}"]`, 23], [`[${a}, ${b}].length`, 23], [`"${w}".length`, 23], [`[${a}, ${b}][1]`, 23], [`{ name: "${w}" }`, 25], [`[1, 2].map((n) => n * ${a})`, 26]].filter(x => floor() >= x[1]).map(([code]) => { const R = Engine.run(`const it = (${code});`, { maxTrace: 0, maxSteps: 400 }), it = R.vars.it; return { code, it, kind: kindOf(it)[1], text: Engine.fmt(it, false) }; }); };
  return { GAMES, board, over, SNIPS, floor };
})();

/* 게임 한 판의 겉모습: 위에 점수, 가운데 놀이판, 시작과 끝 화면 */
function gameShell(k, { stage, hud, start }) {
  const G = Arcade.GAMES[k], cover = h('div', { class: 'cover px' }), el = h('div', { class: 'playing ' + k }, h('header', {}, h('button', { class: 'icon', type: 'button', 'aria-label': '오락실로', title: '오락실로', onclick: () => go('arcade') }, svg('back')), h('h1', {}, G.name), h('div', { class: 'play-hud' }, hud)), h('div', { class: 'play-stage' }, stage, cover));
  const rows = h('ol', { class: 'ranks' }), ranks = () => Arcade.board.get(k).then(l => { if (!l || !l.length) { rows.replaceChildren(); return; } rows.replaceChildren(h('li', { class: 'label' }, '점수판'), ...l.slice(0, 5).map((v, i) => h('li', { class: (Store.d.me || {}).id === v.id ? 'me' : '' }, h('i', {}, String(i + 1)), Folk.still(v.a), h('b', {}, v.n), h('span', {}, `${v.v}${G.unit}`)))); });
  const show = (...kids) => { cover.hidden = false; cover.replaceChildren(...kids, rows); const b = cover.querySelector('.btn'); if (b) b.focus({ preventScroll: true }); }, play = () => { cover.hidden = true; Sound.met(3); start(); };
  const intro = () => { const b = Plaza.best(k); show(h('h2', {}, G.name), h('p', {}, G.say), h('p', { class: 'small-print' }, G.how), b ? h('p', {}, `내 최고 기록은 ${b}${G.unit}${World.josa(G.unit, '이에요', '예요')}.`) : '', h('div', { class: 'go' }, h('button', { class: 'btn px', type: 'button', onclick: play }, '시작'))); ranks(); };
  return { el, intro, show, end(v, ...more) { const fresh = Arcade.over(k, v); if (fresh && v) Sound.fanfare(); else Sound.oops(); show(h('h2', {}, fresh && v ? '새 기록이에요!' : '끝났어요'), h('p', { class: 'score-big' }, `${v}${G.unit}`), fresh ? '' : h('p', {}, `내 최고 기록은 ${Plaza.best(k)}${G.unit}`), ...more, h('div', { class: 'go' }, h('button', { class: 'btn px', type: 'button', onclick: play }, '한 판 더'), h('button', { class: 'btn plain px', type: 'button', onclick: () => go('arcade') }, '다른 게임'))); setTimeout(ranks, 900); } };
}

/* ── 술래잡기: 버그에게 닿은 주민은 버그가 되어 같이 쫓아온다 ── */
function tagGame() {
  const W = 512, H = 352, me0 = Plaza.who() || { name: '나', animal: 'beaver' }, S = makeStage(W, H, { near: [300, 190] }), sec = h('b', {}, '0초'), left2 = h('span', {}, ''), DESK = [[72, 88], [136, 88], [200, 88], [312, 88], [376, 88], [440, 88], [72, 160], [136, 160], [376, 160], [440, 160], [72, 248], [136, 248], [200, 248], [312, 248], [376, 248], [440, 248], [72, 312], [200, 312], [312, 312], [440, 312]], solids = [...DESK.map(([x, y]) => [x - 14, y - 9, 28, 9]), [228, 150, 56, 34]], land = makeGround(W, H, solids, 20);
  let raf = 0, last = 0, now = 0, t = 8, on = false, dead = false, all = [], me = null, stars = [], nextStar = 0, time = 0, boost = 0, gone = false, shake = 0; const bg = canvas(W, H);
  { const b = Art.brush(bg.getContext('2d')); b.r(0, 0, W, H, '#5b4b9a'); b.r(16, 16, W - 32, H - 32, '#e7d8b8'); for (let y = 16; y < H - 16; y += 16) for (let x = 16; x < W - 16; x += 16) if ((x + y) / 16 % 2) b.r(x, y, 16, 16, '#dbc9a4'); b.r(0, 0, W, 16, '#40346f'); b.r(16, 16, W - 32, 10, '#7c6bc0'); b.r(16, 26, W - 32, 2, '#2e2444'); for (const x of [60, 180, 300, 420]) { b.r(x, 2, 34, 20, '#a9693f'); b.r(x + 2, 4, 30, 16, '#a9dcf5'); b.r(x + 16, 4, 2, 16, '#a9693f'); } b.r(232, 148, 48, 3, '#7f4a2b'); }
  const desk = canvas(32, 24), shelf = canvas(56, 48); { const b = Art.brush(desk.getContext('2d')); Items.get('책상').draw(b, 2, 6, 0, 0); const c = Art.brush(shelf.getContext('2d')); Items.get('책장').draw(c, 2, 12, 0, 0); Items.get('책장').draw(c, 28, 12, 0, 0); }
  const pad = makePad({ zone: S.c, from: () => S.toBox(me ? me.x : 0, me ? me.y - 6 : 0) }), glide = makeGlide(); pad.act.hidden = true;
  function start() { const kinds = dice.mix(Town.ANIMALS.map(a => a[0]).filter(k => k !== me0.animal)).slice(0, 7), at = [[40, 60], [470, 60], [40, 210], [470, 210], [256, 60], [110, 330], [390, 330]]; all = []; me = { kind: me0.animal, look: Look.mine(), x: 256, y: 216, dir: 0, me: true, walk: 0 }; glide.stop(); all.push(me); kinds.forEach((kind, i) => { const [x, y] = land.near(...at[i]); all.push({ kind, x, y, dir: 0, walk: 0, path: [], think: 0 }); }); const b = dice.pick(all.slice(1, 3)); b.bug = true; stars = []; nextStar = 2500; time = 0; boost = 0; dead = false; on = true; last = 0; }
  const move = (p, dx, dy, dt) => { const [x, y] = land.slide(p.x, p.y, dx, dy), w = Math.hypot(x - p.x, y - p.y); p.dir = Folk.face(dx, dy, p.dir); p.x = x; p.y = y; if (w > 0.05) { p.walk += dt; p.moved = now; } return w; };
  function step(dt) {
    time += dt; pad.poll(); const [dx, dy] = pad.dir, [mx, my] = glide.to(dx, dy, boost > now ? 128 : 92, dt); if (mx || my) move(me, mx, my, dt); const bugs = all.filter(p => p.bug), safe = all.filter(p => !p.bug), pace = Math.min(88, 56 + time / 1000 * 0.55);
    for (const p of all) {
      if (p.me) continue; p.think -= dt; if (p.bug) { if (p.think <= 0) { p.think = 380 + Math.random() * 260; const to = safe.slice().sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) * (a.me ? 0.8 : 1) - Math.hypot(b.x - p.x, b.y - p.y) * (b.me ? 0.8 : 1))[0]; if (to) { p.path = land.path([p.x, p.y], [to.x, to.y]); p.to = to; } } } else if (p.think <= 0) { p.think = 500 + Math.random() * 700; const near = bugs.slice().sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]; let best = null, most = -1; for (let i = 0; i < 6; i++) { const q = land.near(40 + Math.random() * (W - 80), 50 + Math.random() * (H - 80)), d = near ? Math.hypot(q[0] - near.x, q[1] - near.y) : 1; if (d > most) { most = d; best = q; } } if (!near || Math.hypot(near.x - p.x, near.y - p.y) < 130) p.path = land.path([p.x, p.y], best); }
      let to = p.path[0]; if (p.bug && p.to && Math.hypot(p.to.x - p.x, p.to.y - p.y) < 40) to = [p.to.x, p.to.y]; if (to) { const a = to[0] - p.x, b = to[1] - p.y, d = Math.hypot(a, b) || 1, s = (p.bug ? pace * (p.first ? 1.08 : 0.94) : 62) * dt / 1000; if (d < s + 1) { if (to === p.path[0]) p.path.shift(); } else move(p, a / d * s, b / d * s, dt); }
    }
    for (const p of bugs) for (const q of all) if (!q.bug && Math.hypot(p.x - q.x, p.y - q.y) < 11) { if (q.me) { on = false; dead = true; shake = now + 400; Sound.thud(); Fx.burst([innerWidth / 2, innerHeight / 2], 20, ['별']); setTimeout(() => !gone && shell.end(Math.floor(time / 1000)), 700); return; } q.bug = true; q.path = []; q.think = 0; q.turned = now; Sound.oops(); }
    if (time > nextStar) { nextStar = time + 5200; const [x, y] = land.near(40 + Math.random() * (W - 80), 50 + Math.random() * (H - 80)); stars.push({ x, y }); if (stars.length > 3) stars.shift(); } stars = stars.filter(s => { if (Math.hypot(s.x - me.x, s.y - me.y) > 13) return true; boost = now + 3200; Sound.met(5); return false; });
    sec.textContent = `${Math.floor(time / 1000)}초`; left2.textContent = `남은 친구 ${all.filter(p => !p.bug && !p.me).length}명`;
  }
  function draw(dt) {
    S.look(me ? me.x : W / 2, me ? me.y : H / 2, dt); const g = S.begin('#2e2444', shake > now ? (t % 2 ? 2 : -2) : 0); g.drawImage(bg, 0, 0); const b = Art.brush(g, t), list = [[184, () => g.drawImage(shelf, 228, 136)], ...DESK.map(([x, y]) => [y, () => g.drawImage(desk, x - 16, y - 20)]), ...stars.map(s => [s.y, () => b.icon('별', Math.round(s.x) - 4, Math.round(s.y) - 10 - (t >> 1) % 2)])];
    for (const p of all) list.push([p.y, () => { const go3 = now - (p.moved || -999) < 110, n = Math.floor(p.walk / (p.me && boost > now ? 80 : 120)) % 2; Folk.draw(g, p.kind, p.x, p.y, { dir: p.dir, step: go3 ? 1 + n : 0, up: go3 ? n : 0, tint: p.bug ? '#7a2fb0' : p.me && dead ? '#7a2fb0' : '', look: p.look || null, q: S.q, t, b }); if (p.bug) { const X = Math.round(p.x), Y = Math.round(p.y) - 20; b.r(X - 4, Y, 1, 3, '#2b2a3d'); b.r(X + 3, Y, 1, 3, '#2b2a3d'); b.r(X - 5, Y - 1, 2, 2, '#c46bff'); b.r(X + 3, Y - 1, 2, 2, '#c46bff'); } if (p.me) { b.r(Math.round(p.x) - 2, Math.round(p.y) - 24 - (t >> 1) % 2, 5, 2, '#ffd400'); b.r(Math.round(p.x) - 1, Math.round(p.y) - 22 - (t >> 1) % 2, 3, 1, '#ffd400'); } if (p.me && boost > now) for (let i = 0; i < 3; i++) b.a(0.6, () => b.r(p.x - 8 + i * 7, p.y + 1 - (t * 3 + i * 5) % 9, 2, 2, '#ffd44d')); }]); list.sort((a, c) => a[0] - c[0]).forEach(x => x[1]()); g.setTransform(1, 0, 0, 1, 0, 0);
  }
  function loop(ms) { if (gone) return; raf = requestAnimationFrame(loop); if (last) Ease.feel(ms - last, S); const dt = Math.min(50, ms - last || 16); last = ms; now += dt; t = 8 + Math.floor(now / 125); if (on) step(dt); draw(dt); }
  const shell = gameShell('tag', { stage: [S.box, pad.stick], hud: [sec, left2], start }); tagGame.now = { get all() { return all; }, get on() { return on; }, get time() { return time; } };
  return { el: shell.el, enter() { S.fit(); shell.intro(); raf = requestAnimationFrame(loop); }, leave() { gone = true; cancelAnimationFrame(raf); pad.stop(); S.stop(); tagGame.now = null; } };
}

/* ── 코드 비: 실행한 값의 종류를 보고 받는다 ── */
function rainGame() {
  const want = h('strong', {}), pts = h('b', {}, '0점'), life = h('span', { class: 'hearts' }, [0, 1, 2].map(() => h('i', { class: 'on' }))), box = h('div', { class: 'rain-box' }), hero = h('div', { class: 'rain-me' }, Folk.still((Plaza.who() || {}).animal || 'beaver')), flash = h('div', { class: 'rain-flash', 'aria-hidden': 'true' }); box.append(hero, flash);
  let raf = 0, last = 0, on = false, gone = false, x = 0.5, drops = [], score = 0, hp = 3, next = 0, rule = '', change = 0, time = 0, drag = null, pool = []; const pad = makePad({}), NAME = { 숫자: '숫자만', 글자: '글자만', '참/거짓': '참이나 거짓만', 배열: '배열만', 객체: '객체만' };
  const pickRule = () => { const kinds = [...new Set(pool.map(s => s.kind))].filter(k => NAME[k] && k !== rule); rule = dice.pick(kinds.length ? kinds : ['숫자']); change = time + 13000; want.textContent = NAME[rule] + ' 받으세요'; want.classList.remove('new'); void want.offsetWidth; want.classList.add('new'); Sound.met(4); };
  function start() { drops.forEach(d => d.el.remove()); drops = []; score = 0; hp = 3; time = 0; next = 300; x = 0.5; rule = ''; pool = Arcade.SNIPS(); pickRule(); pts.textContent = '0점'; [...life.children].forEach(i => { i.className = 'on'; }); on = true; }
  function drop() { const good = Math.random() < 0.5, list = Arcade.SNIPS().filter(s => (s.kind === rule) === good && NAME[s.kind]), s = dice.pick(list.length ? list : pool), el = h('div', { class: 'drop-code' }, h('code', {}, s.code)); box.insertBefore(el, hero); const w = el.offsetWidth / box.clientWidth; drops.push({ el, s, x: clamp(Math.random(), w / 2 + 0.01, 0.99 - w / 2), y: -0.08, w, v: (0.17 + Math.min(0.2, time / 1e6 * 2.2)) * (0.85 + Math.random() * 0.3) }); }
  const say = (d, ok) => { const e = h('p', { class: ok ? 'yes' : 'nope' }, ok ? '+1' : `${d.s.kind}: ${d.s.text}`); e.style.left = d.x * 100 + '%'; flash.append(e); setTimeout(() => e.remove(), 1100); };
  function step(dt) {
    time += dt; if (time > change) pickRule(); next -= dt; if (next <= 0) { drop(); next = Math.max(520, 1250 - time / 90); } const [dx] = pad.dir; if (dx) x = clamp(x + dx * dt / 1000 * 0.95, 0.05, 0.95); const floorY = 1 - 62 / box.clientHeight;
    drops = drops.filter(d => { d.y += d.v * dt / 1000; d.el.style.transform = `translate(${d.x * box.clientWidth}px, ${d.y * box.clientHeight}px) translate(-50%, 0)`; if (d.y > floorY - 0.05 && d.y < floorY + 0.06 && Math.abs(d.x - x) < d.w / 2 + 30 / box.clientWidth) { d.el.remove(); const ok = d.s.kind === rule; say(d, ok); if (ok) { score++; pts.textContent = `${score}점`; Sound.met(score % 6); } else { hp--; [...life.children][hp].className = ''; Sound.oops(); box.classList.add('hurt'); setTimeout(() => box.classList.remove('hurt'), 260); if (!hp) { on = false; setTimeout(() => !gone && shell.end(score, h('p', { class: 'small-print' }, `마지막에 받은 [[${d.s.code}]]의 값은 ${d.s.text}, ${d.s.kind}예요.`.replace(/\[\[|\]\]/g, ''))), 600); } } return false; } if (d.y > 1) { d.el.remove(); return false; } return true; });
  }
  function loop(ms) { if (gone) return; raf = requestAnimationFrame(loop); const dt = Math.min(50, ms - last || 16); last = ms; if (on) step(dt); hero.style.transform = `translate(${x * box.clientWidth}px, 0) translate(-50%, 0)`; }
  const aim = e => { const r = box.getBoundingClientRect(); x = clamp((e.clientX - r.left) / r.width, 0.05, 0.95); }; box.addEventListener('pointerdown', e => { if (!on) return; drag = e.pointerId; box.setPointerCapture(e.pointerId); aim(e); }); box.addEventListener('pointermove', e => { if (on && (drag === e.pointerId || e.pointerType === 'mouse')) aim(e); }); for (const k of ['pointerup', 'pointercancel']) box.addEventListener(k, () => { drag = null; });
  const shell = gameShell('rain', { stage: [want, box], hud: [pts, life], start }); rainGame.now = { get rule() { return rule; }, get drops() { return drops; }, get score() { return score; }, get on() { return on; }, aim: v => { x = v; } };
  return { el: shell.el, enter() { shell.intro(); raf = requestAnimationFrame(loop); }, leave() { gone = true; cancelAnimationFrame(raf); pad.stop(); rainGame.now = null; } };
}

/* ── 벌레 잡기: 통과한 코드에 에러를 하나 심고 찾게 한다 ── */
const Bugs = (() => {
  const SPOIL = [
    [/console\.log/, () => dice.pick(['consol.log', 'console.lgo', 'Console.log', 'conosle.log'])], [/"([^"]+)"(?=\);?$)/, m => dice.pick([m.slice(0, -1), m.slice(1)])], [/\)\s*;?$/, () => ';'], [/^(\s*)(let|const) /, m => m.replace(/let|const/, k => k === 'let' ? 'lte' : 'cosnt')], [/^(\s*)if \((.+)\) \{$/, m => dice.pick([m.replace(') {', ' {'), m.replace('if', 'fi')])], [/^(\s*)for \(/, m => m.replace('for', 'fro')], [/^(\s*)while \(/, m => m.replace('while', 'whlie')], [/; (\w+)\+\+\) \{$/, m => m.replace('; ', ', ')], [/=>/, () => '->'], [/`([^`]*)`/, m => m.slice(0, -1)], [/\.push\(/, () => '.psuh('], [/return /, () => 'retrun ']
  ];
  function make() {
    const list = FLOORS.slice(0, 30).filter(F => Store.floor(F.id) && !F.dom && !F.music).flatMap(F => F.steps.filter(s => /^(code|fix)$/.test(s.kind) && !s.dom && typeof s.answer === 'string').map(s => [F, s.answer.trim()])).filter(([, a]) => { const n = a.split('\n').length; return n >= 2 && n <= 9; }), easy = ['let n = 3;\nn = n + 1;\nconsole.log(n);', 'const name = "비버";\nconsole.log("안녕");\nconsole.log(name);', 'console.log(1 + 2);\nconsole.log("3" + "4");\nconsole.log("끝");'];
    for (let k = 0; k < 160; k++) { const [F, src] = list.length ? dice.pick(list) : [null, dice.pick(easy)], rows = src.split('\n'), at = dice.int(0, rows.length - 1), [re, f] = dice.pick(SPOIL); if (!re.test(rows[at]) || /^\s*\/\//.test(rows[at])) continue; const bad = rows.map((r, i) => i === at ? r.replace(re, f) : r); if (bad[at] === rows[at]) continue; if (Engine.run(src, { maxTrace: 0, maxSteps: 4000 }).error) continue; const R = Engine.run(bad.join('\n'), { maxTrace: 0, maxSteps: 4000 }); if (!R.error || R.error.line !== at + 1) continue; return { rows: bad, at, right: rows[at], why: R.error.ko, F }; }
    return null;
  }
  return { make };
})();
function bugGame() {
  const time = h('b', {}, '60초'), got = h('span', {}, '0마리'), board = h('div', { class: 'bug-board' }), why = h('p', { class: 'bug-why', role: 'status' }); let end = 0, n = 0, timer = 0, q = null, gone = false, wait = false; const miss = [];
  function next() { q = Bugs.make(); if (!q) { shell.end(n); return; } wait = false; why.textContent = '에러가 숨은 줄을 누르세요'; board.replaceChildren(...paintLines(q.rows.join('\n')).map((ln, i) => h('button', { type: 'button', 'aria-label': `${i + 1}번째 줄 ${q.rows[i]}`, onclick: e => tap(i, e.currentTarget) }, ln))); }
  function tap(i, b) { if (wait || !end) return; if (i === q.at) { wait = true; n++; got.textContent = `${n}마리`; b.classList.add('right'); Sound.brick(); Fx.burst(b, 10, ['별']); why.replaceChildren(rich(q.why)); setTimeout(() => !gone && end && next(), 1100); } else { b.classList.add('wrong'); end -= 3000; Sound.oops(); if (!miss.includes(q)) miss.push(q); } }
  function start() { n = 0; miss.length = 0; got.textContent = '0마리'; end = performance.now() + 60000; clearInterval(timer); timer = setInterval(() => { const s = Math.max(0, Math.ceil((end - performance.now()) / 1000)); time.textContent = `${s}초`; if (!s) { clearInterval(timer); end = 0; board.querySelectorAll('button')[q.at].classList.add('right'); setTimeout(() => !gone && shell.end(n, miss.length ? h('div', { class: 'bug-miss' }, h('p', { class: 'label' }, '헷갈린 줄'), miss.slice(0, 3).map(m => h('div', {}, h('code', {}, m.rows[m.at].trim()), h('p', {}, rich(m.why))))) : ''), 900); } }, 100); next(); }
  const shell = gameShell('bug', { stage: [board, why], hud: [time, got], start }); bugGame.now = { get q() { return q; }, get n() { return n; }, hurry() { end = performance.now() + 400; } };
  return { el: shell.el, enter: () => shell.intro(), leave() { gone = true; clearInterval(timer); end = 0; bugGame.now = null; } };
}

/* ── 짝 맞추기: 코드와 결과 ── */
function matchGame() {
  const moves = h('b', {}, '0번'), left3 = h('span', {}, ''), grid = h('div', { class: 'match-grid' }); let open = [], n = 0, pairs = 0, lock = false, gone = false, t0 = 0;
  function start() {
    const seen = new Set(), list = dice.mix(Arcade.SNIPS().concat(Arcade.SNIPS())).filter(s => s.code !== s.text && !(s.kind === '글자' && s.code === `"${s.text}"`) && !/객체|배열/.test(s.kind)); let pick = list.filter(s => { if (seen.has(s.text) || seen.has(s.code)) return false; seen.add(s.text); seen.add(s.code); return true; }).slice(0, 6); for (let i = 2; pick.length < 6; i++) { const code = `${i * 3} + ${i}`, text = String(i * 4); if (!seen.has(text)) { seen.add(text); pick.push({ code, text, kind: '숫자' }); } }
    n = 0; pairs = 0; open = []; lock = false; t0 = performance.now(); moves.textContent = '0번'; left3.textContent = `남은 짝 ${pick.length}쌍`; grid.replaceChildren(...dice.mix(pick.flatMap((s, i) => [[i, s.code, 'code'], [i, s.text, s.kind]])).map(([i, text, kind]) => { const b = h('button', { type: 'button', class: 'flip', 'aria-label': '뒤집힌 카드', onclick: () => flip(b, i, text) }, h('span', { class: 'back' }, svg('brand')), h('span', { class: 'face' + (kind === 'code' ? ' is-code' : '') }, kind === 'code' ? h('code', {}, text) : h('b', {}, text), h('small', {}, kind === 'code' ? '코드' : kind))); b.pair = i; b.text = text; return b; }));
  }
  function flip(b, i, text) {
    if (lock || b.classList.contains('open')) return; b.classList.add('open'); b.setAttribute('aria-label', text); Sound.tap(); open.push(b); if (open.length < 2) return; n++; moves.textContent = `${n}번`; const [x, y] = open; open = [];
    if (x.pair === y.pair) { pairs++; x.classList.add('done'); y.classList.add('done'); Sound.met(pairs); Fx.burst(y, 8, ['별']); left3.textContent = `남은 짝 ${6 - pairs}쌍`; if (pairs === 6) { const s = Math.round((performance.now() - t0) / 1000), v = Math.max(10, 200 - Math.max(0, n - 6) * 8 - Math.max(0, s - 20)); setTimeout(() => !gone && shell.end(v, h('p', {}, `${n}번 뒤집었고 ${s}초 걸렸어요.`)), 800); } return; }
    lock = true; setTimeout(() => { for (const c of [x, y]) { c.classList.remove('open'); c.setAttribute('aria-label', '뒤집힌 카드'); } lock = false; }, 950);
  }
  const shell = gameShell('match', { stage: grid, hud: [moves, left3], start }); matchGame.now = { grid }; return { el: shell.el, enter: () => shell.intro(), leave() { gone = true; matchGame.now = null; } };
}

/* ── 오락실 안 ── */
function arcadeView(k) {
  const MAKE = { tag: tagGame, rain: rainGame, bug: bugGame, match: matchGame }; if (MAKE[k]) return MAKE[k]();
  const P = Plaza, b = P.best, animal = (P.who() || {}).animal || 'beaver', pic = (w, hh, f) => { const c = canvas(w, hh); return [c, t => { const g = c.getContext('2d'); g.clearRect(0, 0, w, hh); f(Art.brush(g, t), g, t); }]; }, draws = [];
  const art = {
    tag: (q, g, t) => { q.r(0, 0, 96, 44, '#e7d8b8'); for (let i = 0; i < 6; i++) q.r(i * 16 + (t >> 2) % 2 * 0, 0, 8, 44, '#dbc9a4'); const x = (t * 2) % 130 - 20; Folk.draw(g, animal, x + 30, 34, { dir: 3, step: 1 + t % 2 }); Folk.draw(g, 'cat', x, 34, { dir: 3, step: 1 + (t + 1) % 2, tint: '#7a2fb0' }); Folk.draw(g, 'pig', x - 18, 34, { dir: 3, step: 1 + t % 2, tint: '#7a2fb0' }); },
    rain: (q, g, t) => { q.r(0, 0, 96, 44, '#1f4fa3'); [['7', 12, 0], ['"빵"', 34, 17], ['true', 62, 31]].forEach(([s, x, o], i) => q.txt(s, x, (t + o) % 44 - 12, ['#9ff0c0', '#ffc2d4', '#ffd44d'][i])); Folk.draw(g, animal, 48 + Math.round(Math.sin(t / 5) * 26), 42, { dir: Math.cos(t / 5) > 0 ? 3 : 2, step: 1 + t % 2 }); },
    bug: (q, g, t) => { q.r(0, 0, 96, 44, '#1f4fa3'); for (let i = 0; i < 4; i++) { q.r(8, 7 + i * 9, 20 + (i * 17) % 30, 3, '#a9c3f2'); q.r(34 + (i * 17) % 30, 7 + i * 9, 16, 3, '#ffd44d'); } g.drawImage(Foe.sprite('m1'), 58 + Math.round(Math.sin(t / 4) * 8), 12 + (t >> 1) % 2); },
    match: (q, g, t) => { q.r(0, 0, 96, 44, '#2f7d5b'); for (let i = 0; i < 4; i++) { const on = ((t >> 3) + i) % 4 < 2; q.box(8 + i * 21, 9, 17, 26, on ? ['#fffdf6', '#d5cbb8', '#ffffff'] : ['#d2553a', '#a33d29', '#ea7a5a']); if (on) q.txt(['3+4', '7', '"7"', '7'][i].slice(0, 2), 9 + i * 21, 15, '#2b2a3d'); } },
    maze: (q, g, t) => { M0.BUILD.maze.draw(q, -24, -22, t, false); Folk.draw(g, animal, 34 + (t >> 1) % 30, 31, { dir: 3, step: 1 + t % 2 }); },
    duel: (q, g, t) => { q.r(0, 0, 96, 44, '#9fd6f2'); q.r(0, 28, 96, 16, '#ecd6a0'); const k = t % 16 < 4 ? 8 : 0; Folk.draw(g, animal, 28 + k, 38, { dir: 3 }); g.save(); g.translate(68, 38); g.scale(-1, 1); g.drawImage(Foe.sprite('m' + (1 + (t >> 5) % 10)), -9, -15); g.restore(); },
    fish: (q, g, t) => { q.r(0, 0, 96, 44, '#5fb0de'); q.r(0, 0, 30, 44, '#a9693f'); for (let i = 0; i < 5; i++) q.r(i * 6, 0, 1, 44, '#7f4a2b'); Folk.draw(g, 'penguin', 18, 30, { dir: 3 }); q.line(24, 20, 50, 10, '#7f4a2b'); q.line(50, 10, 62, 28 + (t >> 2) % 2, '#fffdf6'); q.r(61, 28 + (t >> 2) % 2, 3, 3, '#e5533f'); q.icon('물고기', 72 - (t >> 1) % 12, 30); },
    mine: (q, g, t) => { q.r(0, 0, 96, 44, '#1c2760'); for (let i = 0; i < 12; i++) q.r((i * 29) % 96, (i * 17) % 30, 1, 1, '#fff'); q.icon('별', 44, 10 + [0, 2, 3, 2][t % 4]); q.r(0, 36, 96, 8, '#35386d'); }
  }, M0 = PlazaMap, cards = [['tag', 'arcade-tag'], ['rain', 'arcade-rain'], ['bug', 'arcade-bug'], ['match', 'arcade-match'], ['maze', 'maze', '코드 미로', '코드로 길을 알려 줘서 빠져나와요.', () => `${Math.min(12, b('maze'))} / 12단계`], ['duel', 'duel', '코드 대결', '내가 짠 코드로 버그와 이웃을 이겨요.', () => `${Duel.MONSTERS.filter(m => ((Store.d.duel || {}).win || {})[m.id]).length} / 10마리`], ['fish', 'plaza', '낚시', '광장 부두에서 찌를 보고 낚아채요.', () => `도감 ${Object.keys(Store.d.best || {}).filter(x => x.startsWith('fish.')).length} / 8`], ...(Store.floor('f30') ? [['mine', 'game', '내가 만든 게임', '30층에서 직접 만든 게임이에요.', () => '']] : [])];
  const el = h('div', { class: 'page arcade-hall' }, h('div', {}, h('h1', {}, '오락실'), h('p', { class: 'lead' }, '놀면서 배운 걸 써먹어 보세요. 최고 기록은 저절로 저장돼요.'), (() => { const [c, draw] = pic(96, 44, (q, g, t) => { const a = Object.values(Party.GAMES); a[(t >> 5) % a.length].art(q, g, t); }); draws.push(draw); return h('section', { class: 'party-invite' }, c, h('div', {}, h('b', {}, '친구와 같이 놀기'), h('span', {}, Object.values(Party.GAMES).map(G => G.name).join(', '))), h('button', { class: 'btn px', type: 'button', onclick: () => go('play') }, '방 보러 가기')); })(), h('div', { class: 'games' }, cards.map(([id, to, name, say, rec]) => { const G = Arcade.GAMES[id] || { name, say }, [c, draw] = pic(96, 44, art[id]); draws.push(draw); const r = rec ? rec() : b(id) ? `최고 ${b(id)}${G.unit}` : '첫 도전'; return h('button', { type: 'button', class: 'game-card', onclick: () => { if (id === 'fish') P.at = [180, 302]; go(to); } }, c, h('b', {}, G.name), h('span', {}, G.say), h('em', {}, r)); })), h('button', { class: 'btn plain px', type: 'button', style: 'margin-top:24px', onclick: () => go('plaza') }, '광장으로 나가기')));
  const off = Ticker.add(t => draws.forEach(f => f(t))); return { el, leave: off };
}
