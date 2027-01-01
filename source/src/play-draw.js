/* ═══════════════════════════════════════════════════════════
   5-18. 그림 맞히기: 한 사람이 손이나 코드로 그리고, 나머지가 맞힌다
   live/{방}/o/w = 지금 차례 { i 몇 번째, who 그리는 사람, c 고를 낱말 셋, s 가려 적은 낱말, at, end, over, next } (방장이 쓴다)
   live/{방}/o/d = 지금 그림 (그리는 사람이 쓴다). 32×24칸을 색 글자로 적고, 이어지는 칸은 개수로 줄인다
   ═══════════════════════════════════════════════════════════ */
const Draw = (() => {
  const W = 32, H = 24, BLANK = '.'.repeat(W * H);
  /* 낱말, 갈래, 그렇게 답해도 되는 말 */
  const WORDS = `고양이 동물 냥이,야옹이|강아지 동물 개,멍멍이|토끼 동물|돼지 동물 꿀돼지|펭귄 동물 펭귄이|오리 동물|병아리 동물|개구리 동물|곰 동물 곰돌이|여우 동물|물고기 동물 생선,금붕어|나비 동물|거북이 동물 거북|달팽이 동물|뱀 동물|고래 동물|문어 동물 오징어|꽃게 동물 게|무당벌레 동물|꿀벌 동물 벌|공룡 동물|코끼리 동물|기린 동물|사과 먹을것|바나나 먹을것|수박 먹을것|포도 먹을것|딸기 먹을것|당근 먹을것|아이스크림 먹을것|피자 먹을것|햄버거 먹을것|케이크 먹을것 케익|붕어빵 먹을것|김밥 먹을것|계란프라이 먹을것 달걀프라이,계란후라이,달걀후라이,계란,달걀|사탕 먹을것|도넛 먹을것 도너츠|식빵 먹을것 빵|우산 물건|안경 물건|모자 물건|시계 물건|가위 물건|연필 물건|책 물건|컴퓨터 물건 노트북|휴대폰 물건 핸드폰,스마트폰,전화기,전화|전구 물건|열쇠 물건|의자 물건|침대 물건|칫솔 물건|양말 물건|신발 물건 운동화|가방 물건 책가방|풍선 물건|선물 물건 선물상자|축구공 물건 공|주사위 물건|기타 물건|피아노 물건|마이크 물건|망치 물건|빗자루 물건|양초 물건 촛불,초|로봇 물건|왕관 물건|반지 물건|해 자연 태양|달 자연 초승달|별 자연|구름 자연|무지개 자연|번개 자연|나무 자연|꽃 자연|산 자연|불 자연 모닥불|눈사람 자연|선인장 자연|버섯 자연|네잎클로버 자연 클로버|하트 모양 사랑|유령 모양 귀신|자동차 탈것 차|버스 탈것|기차 탈것|비행기 탈것|배 탈것|자전거 탈것|로켓 탈것|헬리콥터 탈것 헬기|잠수함 탈것|집 곳|학교 곳|성 곳|다리 곳|텐트 곳|등대 곳|탑 곳`.split('|').map(s => { const [w, k, a] = s.split(' '); return { w, k: k === '먹을것' ? '먹을 것' : k, a: a ? a.split(',') : [] }; });
  /* 주민이 그리는 그림은 꾸미기 물건에서 본떠 온다 */
  const SHOTS = `의자|책상|컴퓨터 노트북|텔레비전 티비,tv,테레비|피아노|선풍기|어항|전화기 전화|라디오|벽시계 시계|창문|선인장|튤립 꽃|해바라기 꽃|버섯|호박|케이크 케익|피자|라면|햄버거|아이스크림|수박|도넛 도너츠|붕어빵|식빵 빵|곰인형 곰,인형|로봇|풍선|기차|고무오리 오리|선물 선물상자|눈사람|우체통|모닥불 불|자전거|구름|해 태양|달 초승달|별|유에프오 ufo|비행기|열기구|하트|음표|다이아몬드 보석|트로피 우승컵|왕관|보물상자 상자|유령 귀신|나무|우산`.split('|').map(s => { const [w, a] = s.split(' '); return { w, k: '물건', a: a ? a.split(',') : [] }; });
  const norm = s => String(s).toLowerCase().replace(/[^가-힣a-z0-9]/g, ''), right = (say, it) => { const s = norm(say); return !!s && [it.w, ...it.a].some(x => norm(x) === s); }, tells = (say, it) => { const s = norm(say); return [it.w, ...it.a].some(x => norm(x).length > 1 ? s.includes(norm(x)) : s === norm(x)); };
  /* 한 글자만 다르면 거의 맞힌 것이다 */
  const close = (say, it) => { const a = norm(say), b = norm(it.w); if (b.length < 3 || Math.abs(a.length - b.length) > 1 || a.length < 2) return false; let i = 0, j = 0, d = 0; while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++d > 1) return false; if (a.length > b.length) i++; else if (a.length < b.length) j++; else { i++; j++; } } return d + (a.length - i) + (b.length - j) <= 1; };
  const CHO = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'], first = c => { const n = c.charCodeAt(0) - 0xac00; return n >= 0 && n < 11172 ? CHO[Math.floor(n / 588)] : c; };
  const hide = it => btoa(unescape(encodeURIComponent(JSON.stringify(it)))), show = s => { try { const o = JSON.parse(decodeURIComponent(escape(atob(s)))); return { w: String(o.w), k: String(o.k), a: (o.a || []).map(String) }; } catch { return null; } };
  const pack = g => g.replace(/(.)\1*/g, (m, c) => c + (m.length > 1 ? m.length : '')), unpack = s => { const out = String(s || '').replace(/([a-z.])(\d{0,3})/g, (m, c, n) => (c === '.' || Paint.INK[c] ? c : '.').repeat(Math.min(W * H, +n || 1))).replace(/[^a-z.]/g, ''); return (out + BLANK).slice(0, W * H); };
  /* 그림판: 글자 배열 하나와 그리는 법 */
  const plot = (g, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < H) g[y * W + x] = c; };
  const DO = {
    dot: (g, c, x, y, s = 1) => { const o = Math.floor((s - 1) / 2); for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) plot(g, x - o + i, y - o + j, c); },
    rect: (g, c, x, y, w, h2) => { for (let j = 0; j < Math.min(H * 2, h2); j++) for (let i = 0; i < Math.min(W * 2, w); i++) plot(g, x + i, y + j, c); },
    line: (g, c, x0, y0, x1, y1, s = 1) => { const n = Math.min(200, Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)); for (let i = 0; i <= n; i++) DO.dot(g, c, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, s); },
    circle: (g, c, x, y, r) => { r = Math.min(40, Math.abs(r)); for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r + r * 0.6) plot(g, x + i, y + j, c); },
    ring: (g, c, x, y, r) => { r = Math.min(40, Math.abs(r)); const n = Math.max(12, Math.ceil(r * 8)); for (let i = 0; i < n; i++) plot(g, x + Math.cos(i / n * 6.2832) * r, y + Math.sin(i / n * 6.2832) * r, c); },
    fill: (g, c, x, y) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const was = g[y * W + x]; if (was === c) return; const q = [[x, y]]; while (q.length) { const [a, b] = q.pop(); if (a < 0 || b < 0 || a >= W || b >= H || g[b * W + a] !== was) continue; g[b * W + a] = c; q.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]); } },
    clear: (g, c) => { g.fill(c); }
  };
  const HELP = [['color("빨강");', '색 고르기: ' + Paint.LIST.map(x => x[1]).join(', ')], ['dot(16, 12);', '점 하나. 가로 0~31, 세로 0~23'], ['line(2, 20, 29, 20);', '곧은 줄'], ['rect(10, 8, 12, 9);', '네모: 왼쪽 위 자리, 너비, 높이'], ['circle(16, 12, 6);', '속이 찬 동그라미: 가운데, 반지름'], ['ring(16, 12, 8);', '테두리만 있는 동그라미'], ['fill(0, 0);', '이어진 칸을 한꺼번에 칠하기'], ['clear();', '모두 지우기'], ['for (let i = 0; i < 8; i++) {\n  line(16, 12, i * 4, 0);\n}', '되풀이해서 그리기']];
  /* 코드로 그리기: 할 일을 차례로 모은다 */
  function program(src) {
    const wrong = (ko, tip) => { throw Object.assign(new Error(ko), { ko, tip }); }, need = (name, a, ex) => a.map(v => { const n = Number(v); if (!Number.isFinite(n)) wrong(`[[${name}]]의 괄호 안에는 숫자를 넣어요.`, `[[${ex}]]처럼 써 보세요.`); return n; });
    let c = 'k'; const ink = v => { const k = v === '지우개' ? '.' : Paint.letter(v); if (!k) wrong(`‘${String(v).slice(0, 12)}’ 색을 모르겠어요.`, Paint.LIST.map(x => x[1]).join(', ') + ' 가운데에서 골라 보세요.'); return k; };
    const api = ({ emit }) => { const put = (k, n, ex) => (...v) => { const a = need(k, v.slice(0, n), ex); if (a.length < n) wrong(`[[${k}]]에는 숫자가 ${n}개 있어야 해요.`, `[[${ex}]]처럼 써 보세요.`); emit('px', [k, v[n] === undefined ? c : ink(v[n]), ...a]); }; return { color: v => { c = ink(v); }, dot: put('dot', 2, 'dot(16, 12);'), line: put('line', 4, 'line(2, 20, 29, 20);'), rect: put('rect', 4, 'rect(10, 8, 12, 9);'), circle: put('circle', 3, 'circle(16, 12, 6);'), ring: put('ring', 3, 'ring(16, 12, 8);'), fill: put('fill', 2, 'fill(0, 0);'), clear: v => emit('px', ['clear', v === undefined ? '.' : ink(v)]), random: (a = 1, b = 6) => dice.int(Math.min(a, b), Math.max(a, b)) }; };
    const R = Engine.run(src, { globals: api, maxTrace: 0, maxSteps: 60000, maxMs: 600 }); R.ops = (R.events || []).filter(e => e.name === 'px').slice(0, 3000).map(e => e.args); return R;
  }
  /* 물건 그림을 판에 옮긴다. 색은 가장 가까운 물감으로 */
  const near = (() => { const memo = new Map(), list = Object.entries(Paint.INK).map(([k, v]) => [k, parseInt(v.slice(1, 3), 16), parseInt(v.slice(3, 5), 16), parseInt(v.slice(5, 7), 16)]); return (r, g, b) => { const key = r << 16 | g << 8 | b; if (memo.has(key)) return memo.get(key); let best = 'k', most = 1e9; for (const [k, x, y, z] of list) { const d = (x - r) ** 2 * 0.9 + (y - g) ** 2 * 1.2 + (z - b) ** 2; if (d < most) { most = d; best = k; } } memo.set(key, best); return best; }; })();
  function shot(name) {
    const o = Items.get(name); if (!o) return null; const a = document.createElement('canvas'), pad = 4; a.width = o.w + pad * 2; a.height = o.h + pad * 2; const g = a.getContext('2d', { willReadFrequently: true }); o.draw(Art.brush(g, 8), pad, pad, 8, 0); const k = Math.min(30 / o.w, 22 / o.h), s = k >= 1 ? Math.floor(k) : k, w = Math.round(o.w * s), hh = Math.round(o.h * s), b = document.createElement('canvas'); b.width = W; b.height = H; const q = b.getContext('2d', { willReadFrequently: true }); q.imageSmoothingEnabled = false; q.drawImage(a, pad, pad, o.w, o.h, Math.round((W - w) / 2), Math.round((H - hh) / 2), w, hh);
    const d = q.getImageData(0, 0, W, H).data, out = Array(W * H).fill('.'); for (let i = 0; i < W * H; i++) if (d[i * 4 + 3] > 120) out[i] = near(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]); return out;
  }
  const paintTo = (c, g) => { const k = c.getContext('2d'); k.clearRect(0, 0, W, H); for (let i = 0; i < W * H; i++) if (g[i] !== '.') { k.fillStyle = Paint.INK[g[i]]; k.fillRect(i % W, Math.floor(i / W), 1, 1); } };
  return { W, H, BLANK, WORDS, SHOTS, right, tells, close, first, hide, show, pack, unpack, DO, HELP, program, shot, paintTo, norm };
})();

Party.add('draw', {
  name: '그림 맞히기', say: '한 사람이 그리고, 나머지는 무슨 그림인지 맞혀요.', how: '손으로 그려도 되고 코드로 그려도 돼요. 빨리 맞힐수록 점수가 높아요.', fill: 2, need: 2, ready: 2600,
  art(q, g, t) { q.r(0, 0, 96, 44, '#cfe3f2'); q.box(22, 3, 52, 38, ['#a9693f', '#7f4a2b', '#cf9058']); q.r(25, 6, 46, 32, '#fffdf6'); const n = Math.min(22, t % 34); for (let i = 0; i < n; i++) { const a = i / 22 * 6.28; q.disc(48 + Math.cos(a) * 11, 22 + Math.sin(a) * 10, 1, '#e5533f'); } if (n > 20) { q.disc(48, 22, 8, '#ffd44d'); q.r(45, 20, 2, 3, '#2b2a3d'); q.r(50, 20, 2, 3, '#2b2a3d'); q.r(46, 26, 5, 1, '#2b2a3d'); } Folk.draw(g, 'fox', 12, 40, { dir: 3, up: t % 8 < 2 ? 1 : 0 }); Folk.draw(g, 'chick', 85, 40, { dir: 2, up: n > 20 ? 2 : 0 }); },
  open({ list, n }) { const ids = dice.mix(list.map(v => v.id)), turns = ids.length < 2 ? Array(6).fill('b0') : Array.from({ length: ids.length < 4 ? 2 : 1 }, () => ids).flat(); void n; return { turns }; },
  play(X, st, ui) {
    const D = Draw, { W, H } = D; let T = null, grid = [...D.BLANK], undo = [], it = null, pts = 0, got = 0, ink = 'k', size = 1, tool = 'pen', ended = false, sentAt = 0, dirty = false, finished = false, painting = null, drawnBy = null, heard = new Map(), gallery = [], toldRight = new Set(), codeOn = false, ops = [], used = new Set(), sent = 0, sig = '', closeAt = 0;
    const face = canvas(W, H, { class: 'pixel' }), grid2 = h('div', { class: 'lines', 'aria-hidden': 'true' }), easel = h('div', { class: 'easel' }, face, grid2), word = h('p', { class: 'word', 'aria-live': 'polite' }), tools = h('div', { class: 'draw-tools' }), log = h('ul', { class: 'says', 'aria-live': 'polite' }), people = h('ul', { class: 'who' }), input = h('input', { type: 'text', id: 'guess', maxlength: 30, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: '무슨 그림일까요?', 'aria-label': '답 적기', enterkeyhint: 'send' }), form = h('form', { class: 'guess', onsubmit: e => { e.preventDefault(); guess(); } }, input, h('button', { class: 'btn px', type: 'submit' }, '보내기')), veil = h('div', { class: 'pick-word', hidden: true });
    const code = makeEditor({ value: Store.draft('draw') || 'color("노랑");\ncircle(16, 12, 8);\ncolor("까망");\ndot(13, 10);\ndot(19, 10);\nline(13, 15, 19, 15);', min: 6, label: '코드로 그리기', onRun: () => runCode(), onInput: v => { Store.draft('draw', v); code.clear(); err.replaceChildren(); } }), err = h('div', { 'aria-live': 'polite' }), lab = h('div', { class: 'draw-code', hidden: true }, code.el, h('div', { class: 'go' }, h('button', { class: 'btn small px', type: 'button', onclick: () => runCode() }, svg('play'), '이 코드로 그리기'), h('button', { class: 'btn small plain px', type: 'button', onclick: () => { change(g => g.fill('.')); } }, '판 비우기')), err, h('details', { class: 'fold' }, h('summary', {}, h('b', {}, '쓸 수 있는 말')), h('ul', { class: 'deco-help' }, D.HELP.map(([c, s]) => h('li', {}, h('button', { type: 'button', onclick: () => { const v = code.value.replace(/\s*$/, ''); code.value = (v ? v + '\n' : '') + c + '\n'; Store.draft('draw', code.value); } }, h('code', {}, c.split('\n')[0] + (c.includes('\n') ? ' …' : ''))), h('span', {}, s))))));
    const el = h('div', { class: 'draw-game' }, h('div', { class: 'draw-left' }, word, easel, tools, lab), h('div', { class: 'draw-right' }, people, log, form), veil);
    const mineTurn = () => !!T && T.who === X.id, drawing = () => !!T && T.s && !T.over && X.time() < T.end, nameOf = id => (everyone().find(v => v.id === id) || {}).n || '이웃', everyone = () => [...X.list().map(v => ({ id: v.id, n: v.n, a: v.a, l: v.l, me: v.me, g: v.g.no === st.no ? v.g : {} })), ...st.bots.map(([n, a, look], i) => ({ id: 'b' + i, n, a, l: look ? Look.read(look) : null, g: {} }))], guessers = () => X.list().filter(v => v.id !== T.who);
    const line = (who, text, cls = '') => { log.append(h('li', { class: cls }, who ? h('b', {}, who) : '', text)); while (log.children.length > 60) log.firstChild.remove(); log.scrollTop = log.scrollHeight; };

    /* ── 차례 돌리기 (방장) ── */
    function turn(i) { const who = st.turns[i], bot = /^b\d$/.test(who), at = X.time(); let t; if (bot) { const s = dice.pick(D.SHOTS.filter(v => !used.has(v.w) && Items.get(v.w))) || D.SHOTS[0]; used.add(s.w); t = { n: st.no, i, who, c: [], s: D.hide(s), at, end: at + 50000, over: 0, next: 0 }; } else { const c = dice.mix(D.WORDS.map((_, k) => k).filter(k => !used.has(D.WORDS[k].w))).slice(0, 3); c.forEach(k => used.add(D.WORDS[k].w)); t = { n: st.no, i, who, c, s: '', at, end: at + 11000, over: 0, next: 0 }; } tellTurn(t); }
    const tellTurn = t => { X.R.put('w', t); take(t); };
    function lead() {
      if (finished || ended || st.ph !== 'play' || !ui.started) return; const now = X.time(); if (!T) { turn(0); return; } const bot = /^b\d$/.test(T.who), here = bot || X.list().some(v => v.id === T.who);
      if (T.over) { if (now > T.next) { if (T.i + 1 < st.turns.length) turn(T.i + 1); else finished = true; } return; }
      if (!here) { tellTurn({ ...T, s: T.s || D.hide(D.WORDS[T.c[0] || 0]), over: now, next: now + 2500 }); return; }
      if (!T.s) { const p = String((T.who === X.id ? X.my : X.of(T.who)).pick || '').split(':').map(Number), k = p[0] === T.i && T.c[p[1]] !== undefined ? T.c[p[1]] : now > T.end ? T.c[0] : -1; if (k >= 0) tellTurn({ ...T, s: D.hide(D.WORDS[k]), at: now + 300, end: now + 75000 }); return; }
      const G = guessers(); if (now > T.end || (G.length && G.every(v => (v.me ? got : v.g.got) === T.i + 1))) tellTurn({ ...T, over: now, next: now + 6000 }); else if (bot) paintBot(now);
    }
    /* 주민은 색 하나씩 차례로 칠해 나간다 */
    let plan = null; function paintBot(now) { if (!plan || plan.i !== T.i) { const g = D.shot(it.w) || [...D.BLANK], by = {}; g.forEach((c, i) => { if (c !== '.') (by[c] ||= []).push(i); }); plan = { i: T.i, g, seq: Object.entries(by).sort((a, b) => b[1].length - a[1].length).flatMap(([, v]) => v), n: 0 }; } const n = Math.floor(plan.seq.length * clamp((now - T.at - 600) / 26000, 0, 1)); if (n > plan.n) { for (let k = plan.n; k < n; k++) grid[plan.seq[k]] = plan.g[plan.seq[k]]; plan.n = n; dirty = true; D.paintTo(face, grid); } }

    /* ── 새 소식 받기 ── */
    function take(t) {
      if (!t || t.n !== st.no || (T && (t.i < T.i || (t.i === T.i && T.over)))) return; const fresh = !T || t.i !== T.i, began = t.s && (fresh || !T.s), over = t.over && !(T && !fresh && T.over); T = { ...t, c: Array.isArray(t.c) ? t.c : [] }; it = (T.s && D.show(T.s)) || { w: '?', k: '', a: [] }; if (!T.s) it = null;
      if (fresh) { grid = [...D.BLANK]; undo = []; ops = []; dirty = false; codeOn = false; toldRight = new Set(); D.paintTo(face, grid); closeAt = 0; if (got !== t.i + 1) input.value = ''; line('', mineTurn() ? '내가 그릴 차례예요.' : `${nameOf(T.who)}님이 그릴 차례예요.`, 'sys'); Sound.met(T.i % 6); }
      if (began && !t.over) { Sound.met(5); if (mineTurn()) { ui.call(`${World.josa(it.w, it.w + '을', it.w + '를')} 그려 주세요`, true, 3000); dirty = true; } else if (!Touch.on) input.focus({ preventScroll: true }); }
      if (over) { const n = X.list().filter(v => v.id !== T.who && (v.me ? got : v.g.got) === T.i + 1).length; if (mineTurn() && n) { const add = Math.min(80, n * 25); pts += add; ui.call(`${n}명이 맞혔어요! +${add}`); } /* 주민의 그림은 다 그린 모습을 보여 준다 */ if (/^b\d$/.test(T.who)) { const g = D.shot(it.w); if (g) { grid = g; D.paintTo(face, grid); } } line('', `답은 ${World.josa(it.w, `‘${it.w}’이었어요`, `‘${it.w}’였어요`)}.`, 'ans'); Sound.brick(); gallery.push({ w: it ? it.w : '', who: nameOf(T.who), g: [...grid] }); push(); X.mine({ pts }); }
      draw(true);
    }
    const push = () => X.mine({ no: st.no, pts, got });
    function guess() {
      const s = Say.clean(input.value, 30); if (!s || !T) return; input.value = ''; const secret = it && T.s && !T.over;
      if (secret && mineTurn()) { if (D.tells(s, it)) { line('', '답은 말하면 안 돼요.', 'sys'); return; } } else if (secret && got === T.i + 1) { if (D.tells(s, it)) { line('', '아직 모르는 사람이 있으니 답은 비밀이에요.', 'sys'); return; } }
      else if (secret && D.right(s, it)) { const k = clamp((T.end - X.time()) / (T.end - T.at), 0, 1), add = 50 + Math.round(k * 50); got = T.i + 1; pts += add; push(); line('', `맞혔어요! 답은 ‘${it.w}’, +${add}점`, 'ans'); Sound.fanfare(); Fx.burst(face, 20, ['별', '하트']); ui.call(`맞혔어요! +${add}`); draw(true); return; }
      else if (secret && D.close(s, it) && X.time() - closeAt > 1000) { closeAt = X.time(); line('', `‘${s}’, 아주 비슷해요!`, 'sys'); Sound.met(2); }
      line(Live.card().n, s, 'mine'); X.R.act({ s }); Sound.tap();
    }
    /* 다른 사람이 적은 말과 맞힌 소식 */
    function come(v, first) {
      const was = heard.get(v.id); heard.set(v.id, v.k); if (T && v.G && v.G.no === st.no && v.G.got === T.i + 1 && !T.over && !toldRight.has(v.id)) { toldRight.add(v.id); line('', `${v.n}님이 맞혔어요!`, 'yes'); Sound.met(4); }
      if (!first && was !== undefined && v.k > was && v.s && !Store.d.set.mute && /\|s(;|$)/.test(v.e || '|s')) { const k = Number((/(\d+)\|s(?!.*\|s)/.exec(v.e || '') || [])[1]); if (!k || k > was) line(v.n, v.s); } draw();
    }

    /* ── 그리기 ── */
    const can = () => mineTurn() && drawing(), cell = e => { const r = face.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W - 0.5, (e.clientY - r.top) / r.height * H - 0.5]; };
    function change(f) { if (!can()) return; undo.push([...grid]); if (undo.length > 30) undo.shift(); f(grid); dirty = true; D.paintTo(face, grid); draw(); }
    const c2 = () => tool === 'wipe' ? '.' : ink;
    easel.addEventListener('pointerdown', e => { if (!can() || e.button) return; e.preventDefault(); ops = []; const [x, y] = cell(e); if (tool === 'fill') { change(g => D.DO.fill(g, ink, x, y)); Sound.pop(); return; } undo.push([...grid]); if (undo.length > 30) undo.shift(); painting = { id: e.pointerId, x, y }; try { easel.setPointerCapture(e.pointerId); } catch { /* 시험에서 만든 손가락 */ } D.DO.dot(grid, c2(), x, y, size); dirty = true; D.paintTo(face, grid); });
    easel.addEventListener('pointermove', e => { if (!painting || e.pointerId !== painting.id) return; for (const q of e.getCoalescedEvents ? [...e.getCoalescedEvents(), e] : [e]) { const [x, y] = cell(q); D.DO.line(grid, c2(), painting.x, painting.y, x, y, size); painting.x = x; painting.y = y; } dirty = true; D.paintTo(face, grid); });
    for (const k of ['pointerup', 'pointercancel']) easel.addEventListener(k, () => { if (painting) { painting = null; draw(true); } });
    function runCode() { err.replaceChildren(); code.clear(); if (!can()) return; const R = D.program(code.value); if (R.error) { code.mark(R.error.line, '', 'err'); err.replaceChildren(h('p', { class: 'bad' }, `${R.error.line}번째 줄: `, rich(R.error.ko), ' ', R.error.tip ? rich(R.error.tip) : '')); Sound.oops(); return; } if (!R.ops.length) { err.replaceChildren(h('p', { class: 'bad' }, '그리라는 말이 없어요. circle이나 rect를 써 보세요.')); return; } undo.push([...grid]); ops = R.ops; Sound.pop(); }

    /* ── 화면 ── */
    const hint = () => { if (!it) return ''; const k = clamp((X.time() - T.at) / (T.end - T.at), 0, 1); return [...it.w].map((c, i) => k > 0.72 || (k > 0.45 && i === 0) ? D.first(c) : '○').join(' '); };
    function draw(force) {
      if (!T || ended) return; const over = !!T.over, me2 = mineTurn(), s = JSON.stringify([T.i, !!T.s, over, me2, me2 || over || got === T.i + 1 ? 1 : hint(), tool, ink, size, codeOn, undo.length > 0, everyone().map(v => [v.id, v.n, v.me ? pts : v.g.pts, v.me ? got : v.g.got])]); if (s === sig && !force) return; sig = s;
      word.replaceChildren(...(!T.s ? [me2 ? '그릴 것을 골라 주세요' : `${nameOf(T.who)}님이 고르는 중이에요…`] : over ? ['답: ', h('b', {}, it.w)] : me2 ? ['그릴 것: ', h('b', {}, it.w)] : got === T.i + 1 ? ['맞혔어요! ', h('b', {}, it.w)] : [h('b', { class: 'blank' }, hint()), ` ${it.w.length}글자, ${it.k}`]));
      veil.hidden = !(me2 && !T.s); if (!veil.hidden) veil.replaceChildren(h('div', { class: 'px' }, h('h2', {}, '무엇을 그릴까요?'), h('div', { class: 'go col' }, T.c.map((k, i) => h('button', { class: 'btn px', type: 'button', onclick: () => { Sound.met(i); X.mine({ no: st.no, pts, got, pick: `${T.i}:${i}` }); veil.hidden = true; if (X.isHost) lead(); } }, D.WORDS[k] ? D.WORDS[k].w : '')))));
      el.classList.toggle('drawing', me2 && !!T.s && !over); lab.hidden = !(codeOn && can()); el.classList.toggle('coding', !lab.hidden); easel.classList.toggle('live', can()); easel.classList.toggle('over', over);
      tools.hidden = !can(); if (can()) tools.replaceChildren(h('div', { class: 'inks', role: 'group', 'aria-label': '색' }, Paint.LIST.map(([k, n, c]) => h('button', { type: 'button', title: n, 'aria-label': n, 'aria-pressed': String(ink === k && tool !== 'wipe'), style: `background:${c}`, onclick: () => { ink = k; if (tool === 'wipe') tool = 'pen'; Sound.tap(); draw(); } }))), h('div', { class: 'kit' }, [['pen', '펜'], ['fill', '채우기'], ['wipe', '지우개']].map(([k, n]) => h('button', { type: 'button', 'aria-pressed': String(tool === k), onclick: () => { tool = k; Sound.tap(); draw(); } }, n)), h('span', { class: 'sizes', role: 'group', 'aria-label': '굵기' }, [1, 2, 4].map(n => h('button', { type: 'button', 'aria-label': `굵기 ${n}`, 'aria-pressed': String(size === n), onclick: () => { size = n; Sound.tap(); draw(); } }, h('i', { style: `width:${4 + n * 4}px;height:${4 + n * 4}px` })))), h('button', { type: 'button', disabled: !undo.length, onclick: () => { const g = undo.pop(); if (!g) return; ops = []; grid = g; dirty = true; D.paintTo(face, grid); Sound.tap(); draw(true); } }, '되돌리기'), h('button', { type: 'button', onclick: () => { ops = []; change(g => g.fill('.')); Sound.pop(); } }, '비우기'), h('button', { type: 'button', class: 'by-code', 'aria-pressed': String(codeOn), onclick: () => { codeOn = !codeOn; Sound.tap(); draw(true); } }, '코드로 그리기')));
      input.placeholder = me2 ? '하고 싶은 말 (답은 비밀)' : got === T.i + 1 ? '맞혔어요. 이야기해요' : '무슨 그림일까요?';
      people.replaceChildren(...everyone().map(v => { const ok = T.i + 1 === (v.me ? got : v.g.got); return h('li', { class: (v.id === T.who ? 'pen' : '') + (ok ? ' ok' : '') + (v.me ? ' me' : '') }, Folk.bust(v.a, v.l), h('b', {}, v.n), h('small', {}, v.id === T.who ? '그리는 중' : ok ? '맞혔어요' : ''), h('span', {}, String((v.me ? pts : v.g.pts) || 0))); }));
    }
    const timer = setInterval(() => {
      if (ended) return; if (ops.length) { const n = Math.max(1, Math.ceil(ops.length / 40)); for (const [k, c, ...a] of ops.splice(0, n)) D.DO[k](grid, c, ...a); dirty = true; D.paintTo(face, grid); if (!ops.length) draw(true); }
      if (dirty && Date.now() - sentAt > 260 && T && (mineTurn() || (/^b\d$/.test(T.who) && X.isHost))) { dirty = false; sentAt = Date.now(); if (!X.solo) X.R.put('d', { n: st.no, i: T.i, g: D.pack(grid.join('')) }); } draw();
    }, 60);
    return {
      nodes: [el], ownClock: true, get T() { return T; }, get it() { return it; }, get grid() { return grid; }, guess(s) { input.value = s; guess(); }, runCode, editor: code,
      tick(host) { if (host) lead(); ui.clock(!T ? '' : T.over ? '정답' : `${Math.max(0, Math.ceil((T.end - X.time()) / 1000))}초`); ui.side(T ? `${T.i + 1} / ${st.turns.length}번째 그림` : ''); }, come, gone: () => draw(true),
      thing(k, v, by) { if (k === 'w' && by !== X.id) take(Party.safe(v)); else if (k === 'd' && by !== X.id) { const d = Party.safe(v); if (d.n === st.no && T && d.i === T.i && !mineTurn()) { grid = [...D.unpack(d.g)]; D.paintTo(face, grid); } } },
      enter() { X.mine({ no: st.no, pts: 0, got: 0 }, true); for (const [, v] of X.R.m) heard.set(v.id, v.k); word.replaceChildren('곧 시작해요'); const o = X.R.o.get('w'); if (o) take(Party.safe(o.v)); const d = X.R.o.get('d'); if (d && T) { const v = Party.safe(d.v); if (v.n === st.no && v.i === T.i) { grid = [...D.unpack(v.g)]; D.paintTo(face, grid); } } }, leave() { clearInterval(timer); }, end() { ended = true; clearInterval(timer); veil.hidden = true; },
      done: () => finished, board: () => everyone().filter(v => !/^b\d$/.test(v.id)).map(v => ({ id: v.id, n: v.n, a: v.a, me: v.me, v: v.me ? pts : v.g.pts || 0, sub: '' })),
      after: () => gallery.length ? h('div', { class: 'gallery' }, gallery.slice(-8).map(x => { const c = canvas(W, H, { class: 'pixel' }); D.paintTo(c, x.g); return h('figure', {}, c, h('figcaption', {}, h('b', {}, x.w), ` ${x.who}`)); })) : ''
    };
  }
});
