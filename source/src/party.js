/* ═══════════════════════════════════════════════════════════
   5-15. 같이 놀기: 방 만들기, 기다리는 방, 한 판, 결과
   lobby/{방}           열려 있는 방 { g 게임, n 방장, a, c 몇 명, m 몇 명까지, s wait|play, by, t }
   live/{방}/o/s        한 판의 모습(st). 방장만 쓴다. 방장은 가장 먼저 들어온 사람이고, 나가면 다음 사람이 이어받는다
   live/{방}/o/b        빈자리를 채운 주민들의 자리. 방장의 화면이 움직인다
   live/{방}/m/{번호}/g 내 점수와 상태. 잡혔는지 맞았는지는 당한 사람의 화면이 정한다
   인터넷이 없거나 혼자일 때는 같은 코드를 혼자 쓰는 방(alone)으로 돌린다. 게임 하나하나는 play-*.js에 있다
   ═══════════════════════════════════════════════════════════ */
const Party = (() => {
  const GAMES = {}, MAX = 8, LATE = 60000, ears = new Set(); let all = {}, off = null;
  const safe = s => { try { const o = JSON.parse(s); return o && typeof o === 'object' ? o : {}; } catch { return {}; } }, kindOf2 = a => Town.ANIMALS.some(x => x[0] === a) ? a : 'cat';

  /* ── 열려 있는 방 ── */
  const rooms = () => Object.entries(all).filter(([c, v]) => v && /^t[a-z0-9]{5}$/.test(c) && GAMES[v.g] && Live.time() - (Number(v.t) || 0) < LATE).map(([code, v]) => ({ code, g: v.g, n: Town.soft(String(v.n || '이웃').slice(0, 10)), a: kindOf2(v.a), c: clamp(Math.round(v.c) || 1, 1, 20), m: clamp(Math.round(v.m) || MAX, 1, 20), s: v.s === 'play' ? 'play' : 'wait' })).sort((a, b) => (a.s === 'play') - (b.s === 'play') || b.c - a.c);
  const tell = () => ears.forEach(f => f());
  /* 보고 있는 화면이 있을 때만 목록을 받는다 */
  function watch(f) { ears.add(f); if (!off) { off = () => {}; Live.ready().then(ok => { if (ok && ears.size) { all = {}; const stop = Live.each('lobby', (k, v) => { if (v) all[k] = v; else delete all[k]; tell(); }), beat = setInterval(tell, 15000); off = () => { stop(); clearInterval(beat); }; tell(); } else off = null; }); } return () => { ears.delete(f); if (!ears.size && off) { off(); off = null; } }; }

  /* ── 혼자 쓰는 방 ── 실시간 방과 모양이 같다 */
  const alone = on => { const R = { code: 'solo', my: { g: '' }, zone: 0, trash: [], own: [], m: new Map(), o: new Map(), open: true, size: 1, enter() {}, move() {}, act() {}, dress() {}, sweep() {}, game(v) { R.my.g = typeof v === 'string' ? v : JSON.stringify(v); }, put(k, v) { const t = typeof v === 'string' ? v : JSON.stringify(v); R.o.set(k, { v: t, by: Live.me().id, t: Live.time() }); on.thing(k, t, Live.me().id, Live.time()); return Promise.resolve(true); }, drop(k) { R.o.delete(k); return Promise.resolve(true); }, leave() { R.open = false; } }; return R; };

  /* ── 방 하나에 앉기 ── 화면(hooks)이 바뀌어도 자리는 그대로다 */
  function sit(code, { g = 'tag', open = true, made = false } = {}) {
    const solo = code === 'solo', myId = Live.me().id, born = Date.now(), hooks = { state() {}, come() {}, gone() {}, thing() {}, tick() {}, lost() {} }; let st = null, mine = {}, left = false, lobbyAt = 0, lobbyWas = '', lastHost = ''; const since = Live.time();
    const X = {
      code, solo, hooks, get st() { return st; }, get left() { return left; }, id: myId, time: () => Live.time(), get R() { return R; },
      /* 들어온 차례대로. 맨 앞이 방장. 다른 창을 보고 있는 사람(zz)은 화면이 멈춰 있으므로 뒤로 보낸다 */
      list() { const m = Live.card(), me2 = { id: myId, n: m.n, a: m.a, l: Look.mine(), f: m.f, j: R.my.j || 0, g: mine, me: true }; return [...[...R.m.values()].map(v => ({ id: v.id, n: v.n, a: v.a, l: v.l, f: v.f, j: v.j, g: v.G || {} })), me2].sort((a, b) => !!a.g.zz - !!b.g.zz || a.j - b.j || (a.id < b.id ? -1 : 1)); },
      get hostId() { return X.list()[0].id; }, get isHost() { return X.list()[0].id === myId; },
      set(v) { st = { ...(st || { g, ph: 'wait', no: 0, open, fill: true, cup: {}, opt: {} }), ...v }; R.put('s', st); hooks.state(st); },
      /* 내 상태. 바뀐 것만 넣는다 */
      mine(v, fresh) { mine = fresh ? { ...v } : { ...mine, ...v }; if (document.hidden) mine.zz = 1; else delete mine.zz; R.game(mine); }, get my() { return mine; }, of: id => id === myId ? mine : (R.m.get(id) || {}).G || {},
      begin() { const G = GAMES[st.g], list = X.list(), n = st.fill ? clamp(G.fill - list.length, 0, 6) : clamp((G.need || 1) - list.length, 0, 6), no = st.no + 1, at = X.time() + (G.ready ?? 4200), bots = Folks.LIST.filter(f => f.name.length < 4); X.set({ ph: 'play', no, at, soon: 0, rank: null, bots: dice.mix(bots).slice(0, n).map(f => [f.name, f.kind, f.look ? Look.pack(f.look) : '']), ...G.open({ X, no, at, list, n, opt: st.opt || {} }) }); },
      /* 한 판 끝. rank = [[번호, 이름, 동물, 점수, 덧붙일 말], …] 점수가 높은 차례 */
      finish(rank) { if (!st || st.ph !== 'play') return; const list = rank.sort((a, b) => b[3] - a[3]), top = list[0], cup = { ...st.cup }; if (top && top[3] > 0) for (const r of list) if (r[3] === top[3]) cup[r[0]] = (cup[r[0]] || 0) + 1; X.set({ ph: 'end', rank: list, cup, over: X.time() }); },
      wait(v = {}) { X.set({ ph: 'wait', soon: 0, ...v }); },
      leave() { if (left) return; left = true; clearInterval(timer); document.removeEventListener('visibilitychange', away); R.leave(); }
    };
    const away = () => X.mine({}); document.addEventListener('visibilitychange', away);
    const on = {
      come(v, first) { v.G = safe(v.g); hooks.come(v, first); }, gone(id) { hooks.gone(id); },
      thing(k, v, by, t) { if (k === 's') { const o = safe(v); if (GAMES[o.g] && /^(wait|play|end)$/.test(o.ph) && (!st || by !== myId || solo)) { if (solo || (made && t < since - 400)) return; /* 새로 연 방에 남아 있던 옛 모습은 쓰지 않는다 */ st = { ...o, no: clamp(Math.round(o.no) || 0, 0, 1e6), cup: o.cup || {}, opt: o.opt || {} }; hooks.state(st); } return; } hooks.thing(k, v, by, t); }, lost() { hooks.lost(); }
    };
    const R = solo ? alone(on) : Live.join(code, on, { beat: 5000, old: 16000 }); if (!solo) R.trash = [`lobby/${code}`, ...['s', 'b', 'q', 'd', 'w'].map(k => `live/${code}/o/${k}`)];
    if (solo) X.set({ open: false }); else if (made) X.set({});
    /* 방장이 하는 일: 처음 모습 정하기, 목록에 올리기, 모두 준비되면 시작하기 */
    const timer = setInterval(() => {
      if (left) return; const list = X.list(), host = list[0].id === myId; if (host && !st && (!solo && Date.now() - born > 1400)) X.set({}); if (!st) { hooks.tick(list, host); return; }
      if (host) {
        if (lastHost !== myId && lastHost) R.put('s', st);
        const others = list.filter(v => !v.me), ready = others.length && others.every(v => v.g.ready === st.no + 1); if (st.ph !== 'play') { if (ready && !st.soon) X.set({ soon: X.time() + 5000 }); else if (!ready && st.soon) X.set({ soon: 0 }); else if (st.soon && X.time() > st.soon) X.begin(); if (st.ph === 'end' && X.time() - (st.over || 0) > 90000) X.wait(); }
        if (!solo && Live.on) { const sig = JSON.stringify([st.open, st.g, list.length, st.ph === 'play']); if (sig !== lobbyWas || Date.now() - lobbyAt > 20000) { lobbyWas = sig; lobbyAt = Date.now(); const m = Live.card(); Live.send({ ['lobby/' + code]: st.open ? { g: st.g, n: m.n, a: m.a, c: list.length, m: MAX, s: st.ph === 'play' ? 'play' : 'wait', by: myId, t: Live.NOW } : null }, 'lobby'); } }
      } else lobbyWas = ''; lastHost = list[0].id; hooks.tick(list, host);
    }, 250); return X;
  }

  /* 들어갈 방 고르기: 자리가 있는 방이 있으면 그리로, 없으면 새로 만든다 */
  const fresh = (g, open = true) => { Party.want = { g, open, made: true }; go('play-t' + Town.code(5)); };
  const quick = g => { const r = rooms().find(v => v.g === g && v.s === 'wait' && v.c < v.m) || rooms().find(v => v.g === g && v.c < v.m); if (r) go('play-' + r.code); else fresh(g); };
  const solo = g => { Party.want = { g }; if (location.hash === '#play-solo') render(); else go('play-solo'); };
  return { GAMES, MAX, add(k, o) { GAMES[k] = { k, max: MAX, fill: 5, ...o }; }, rooms, watch, sit, fresh, quick, solo, want: null, now: null, safe };
})();

/* ── 같이 놀기 첫 화면 ── */
function playHall() {
  const P = Party, list = h('ul', { class: 'room-list' }), head = h('h2', {}, '열려 있는 방'), none = h('p', { class: 'lead' }, ''), draws = [], counts = new Map();
  const pic = G => { const c = canvas(96, 44); draws.push(t => { const g = c.getContext('2d'); g.clearRect(0, 0, 96, 44); G.art(Art.brush(g, t), g, t); }); return c; };
  function choose(G) {
    const n = P.rooms().filter(r => r.g === G.k && r.c < r.m).length, on = Live.on, d = dialog(h('h2', {}, G.name), h('p', {}, G.say), h('p', { class: 'small-print' }, G.how), h('div', { class: 'go col' },
      on ? h('button', { class: 'btn px', type: 'button', onclick: () => { d.close(); P.quick(G.k); } }, n ? `열린 방에 들어가기 (${n}개)` : '방 만들고 시작하기') : '', on ? h('button', { class: 'btn plain px', type: 'button', onclick: () => { d.close(); P.fresh(G.k, false); } }, '친구만 들어오는 방 만들기') : h('p', { class: 'note px' }, '지금은 다른 사람과 이어지지 않아요. 주민들과는 놀 수 있어요.'), h('button', { class: 'btn plain px', type: 'button', onclick: () => { d.close(); P.solo(G.k); } }, '혼자 주민들과 놀기'), h('button', { class: 'btn plain px', type: 'button', onclick: () => d.close() }, '닫기')));
  }
  const cards = h('div', { class: 'games' }, Object.values(P.GAMES).map(G => { const em = h('em', {}, ''); counts.set(G.k, em); return h('button', { type: 'button', class: 'game-card', onclick: () => choose(G) }, pic(G), h('b', {}, G.name), h('span', {}, G.say), em); }));
  const code = h('input', { type: 'text', id: 'room-code', maxlength: 60, placeholder: '예: t3k9a1', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' }), enter = e => { e.preventDefault(); const m = /t[a-z0-9]{5}(?![a-z0-9])/i.exec(code.value.trim()); if (m) go('play-' + m[0].toLowerCase()); else { Sound.oops(); code.select(); toast(h('b', {}, '방 번호를 확인해 주세요'), h('span', {}, 't로 시작하는 여섯 글자예요')); } };
  function draw() {
    const rs = P.rooms(), on = Live.on; none.textContent = on ? '지금은 열린 방이 없어요. 위에서 게임을 골라 먼저 열어 보세요.' : Live.state === 'no' ? '지금은 다른 사람과 이어지지 않아요. 주민들과 놀 수 있어요.' : '연결하는 중이에요…'; none.hidden = !!rs.length; list.hidden = !rs.length;
    list.replaceChildren(...rs.slice(0, 12).map(r => h('li', {}, Folk.still(r.a), h('div', {}, h('b', {}, P.GAMES[r.g].name), h('small', {}, `${r.n}님의 방, ${r.c} / ${r.m}명${r.s === 'play' ? ', 한 판 하는 중' : ''}`)), h('button', { class: 'btn small px', type: 'button', disabled: r.c >= r.m, onclick: () => go('play-' + r.code) }, r.c >= r.m ? '꽉 참' : '들어가기'))));
    for (const [k, em] of counts) { const n = rs.filter(r => r.g === k).reduce((a, r) => a + r.c, 0), b = Plaza.best('party.' + k); em.textContent = n ? `지금 ${n}명이 노는 중` : b ? `내 최고 ${b}점` : '첫 도전'; }
  }
  const el = h('div', { class: 'page play-hall' }, h('div', {}, h('h1', {}, '같이 놀기'), h('p', { class: 'lead' }, '방을 열거나 열려 있는 방에 들어가세요. 빈자리는 마을 주민이 채워 줘요.'), cards, h('section', { class: 'open-rooms' }, head, none, list, h('form', { class: 'code-row', onsubmit: enter }, h('label', { for: 'room-code' }, '방 번호로 들어가기'), code, h('button', { class: 'btn plain px', type: 'submit' }, '들어가기'))), h('div', { class: 'go' }, h('button', { class: 'btn plain px', type: 'button', onclick: () => go('plaza') }, '광장으로 나가기'), h('button', { class: 'btn plain px', type: 'button', onclick: () => go('arcade') }, '혼자 하는 오락실'))));
  const stop = P.watch(draw), ear = Live.hear(draw), off = Ticker.add(t => draws.forEach(f => f(t))); draw(); return { el, leave() { stop(); ear(); off(); } };
}

/* ── 방 안 ── */
function playView(code) {
  if (!code) return playHall(); const P = Party, want = P.want || {}, solo = code === 'solo', el = h('div', { class: 'party' }), veil = h('div', { class: 'veil', hidden: true }); P.want = null; let X = null, now = null, left = false, shown = '', dark = 0, offs = [];
  const show = (...kids) => { el.replaceChildren(h('div', { class: 'party-note' }, h('div', { class: 'px' }, ...kids))); }, button = (text, f, plain) => h('button', { class: 'btn px' + (plain ? ' plain' : ''), type: 'button', onclick: f }, text);
  const back = h('button', { class: 'icon', type: 'button', 'aria-label': '나가기', title: '나가기', onclick: () => go(solo ? 'play' : 'play') }, svg('back'));
  async function enter() {
    if (!solo) {
      show(h('p', {}, '방을 찾는 중이에요…')); if (!Plaza.who() && !Plaza.asked) { Plaza.asked = true; const d = nameDialog(() => Live.change(), { title: '무슨 이름으로 놀까요?', say: '같은 방 사람들에게 보일 이름과 동물이에요. 광장과 마을에서도 똑같이 써요.', yes: '방으로 들어가기', no: '이름 없이 놀기' }); await new Promise(f => d.addEventListener('close', f, { once: true })); if (left) return; }
      const ok = await Live.ready(); if (left) return;
      if (!ok) { show(h('h2', {}, '지금은 이어지지 않아요'), h('p', {}, '인터넷을 확인하고 다시 들어와 보세요. 주민들과는 지금 바로 놀 수 있어요.'), h('div', { class: 'go' }, button('주민들과 놀기', () => P.solo(want.g || 'tag')), button('돌아가기', () => go('play'), true))); return; }
      if (!want.made) { let m = null; try { m = await Live.get(`live/${code}/m`); } catch { /* 빈 방으로 본다 */ } if (left) return; const n = Object.entries(m || {}).filter(([id, v]) => id !== Live.me().id && v && Live.time() - v.t < 16000).length; if (n >= P.MAX) { show(h('h2', {}, '방이 꽉 찼어요'), h('p', {}, `한 방에 ${P.MAX}명까지 들어갈 수 있어요.`), h('div', { class: 'go' }, button('다른 방 찾기', () => go('play')), button('다시 들어가 보기', () => render(), true))); return; } if (!n) { want.made = true; toast(h('b', {}, '비어 있던 방이에요'), h('span', {}, '내가 새로 열었어요')); } }
    }
    X = P.sit(code, { g: want.g && P.GAMES[want.g] ? want.g : 'tag', open: want.open !== false, made: !!want.made }); P.now = X; X.hooks.state = draw; X.hooks.come = (v, first) => now && now.come && now.come(v, first); X.hooks.gone = id => now && now.gone && now.gone(id); X.hooks.thing = (k, v, by, t) => now && now.thing && now.thing(k, v, by, t); X.hooks.lost = () => { if (!left) show(h('h2', {}, '방에서 나왔어요'), h('div', { class: 'go' }, button('다시 들어가기', () => render()), button('돌아가기', () => go('play'), true))); };
    X.hooks.tick = (list, host) => { if (!solo) { const off2 = !Live.on; dark = off2 ? dark + 1 : 0; veil.hidden = dark < 8; } if (now && now.tick) now.tick(list, host); }; veil.replaceChildren(h('p', { class: 'px' }, '연결이 끊겼어요. 다시 잇는 중이에요…')); show(h('p', {}, '방에 들어가는 중이에요…')); if (X.st) draw(X.st);
  }
  /* 모습이 바뀌면 화면을 갈아 끼운다: 기다리는 방 → 한 판 → 결과 */
  function draw(st) {
    if (left || !X) return; const key = st.ph === 'wait' ? 'wait' : 'play' + st.no; if (key !== shown) {
      if (now) now.leave(); shown = key; X.R.zone = st.ph === 'wait' ? st.no * 2 : st.no * 2 + 1; now = st.ph === 'wait' ? waitRoom(X, back) : playRoom(X, st, back); P.view = now; el.replaceChildren(now.el, veil); el.classList.toggle('busy', st.ph !== 'wait'); now.enter();
    } else if (now.state) now.state(st);
  }
  return { el, keep: true, enter, leave() { left = true; if (now) now.leave(); if (X) X.leave(); offs.forEach(f => f()); P.now = null; P.view = null; } };
}

/* ── 기다리는 방: 걸어 다니며 친구를 기다린다 ── */
const Lounge = (() => {
  const W = 432, H = 288, K = '#2b2a3d'; let map = null;
  const PUT = [['소파', 92, 128], ['소파', 340, 128], ['책장', 40, 78], ['책장', 66, 78], ['옷장', 392, 78], ['화분', 132, 76], ['스탠드', 300, 78], ['기타', 366, 78], ['탁자', 92, 212], ['탁자', 340, 212], ['의자', 64, 214], ['의자', 120, 214], ['의자', 312, 214], ['의자', 368, 214]];
  function build() {
    if (map) return map; const bg = canvas(W, H), b = Art.brush(bg.getContext('2d')), solids = [], things = [];
    b.r(0, 0, W, H, '#33304f'); b.r(12, 12, W - 24, H - 24, '#b98a5a'); for (let y = 48; y < H - 12; y += 8) for (let x = 12 - (y / 8 % 3) * 14; x < W - 12; x += 42) { const a = Math.max(12, x), e = Math.min(W - 12, x + 42); if (e > a) { b.r(a, y, e - a, 8, (x + y) % 3 ? '#c79a68' : '#bf9160'); b.r(a, y + 7, e - a, 1, '#a67a4c'); b.r(e - 1, y, 1, 8, '#a67a4c'); } }
    /* 벽과 창문, 큰 화면 */
    b.r(12, 12, W - 24, 40, '#6fa9c9'); for (let x = 12; x < W - 12; x += 16) b.r(x, 12, 8, 40, '#78b2d1'); b.r(12, 49, W - 24, 4, '#f4ead7'); b.r(12, 52, W - 24, 2, '#8a6a45'); b.r(12, 12, W - 24, 3, '#4d7f9b');
    b.box(150, 12, 132, 44, [K, '#1b1a2a', '#4b4a66']); b.r(154, 16, 124, 36, '#1f4fa3');
    /* 깔개 */
    const rug = (x, y, w, hh, c, d) => { b.r(x, y, w, hh, d); b.r(x + 2, y + 2, w - 4, hh - 4, c); for (let i = x + 6; i < x + w - 6; i += 8) { b.r(i, y + 5, 4, 1, d); b.r(i, y + hh - 6, 4, 1, d); } }; rug(146, 104, 140, 92, '#e5735f', '#b5452f'); b.disc(216, 150, 26, '#f3c9a0'); b.disc(216, 150, 22, '#e5735f'); b.icon('별', 212, 146); rug(58, 196, 76, 40, '#7fb37a', '#4f8a52'); rug(302, 196, 76, 40, '#8f83c2', '#63559c');
    b.r(192, H - 16, 48, 16, '#8fd0ee'); b.r(192, H - 16, 48, 2, '#f4ead7');
    for (const [n, x, y] of PUT) { const o = Items.get(n); if (!o) continue; const c = canvas(o.w + 8, o.h + 14), T = { name: n, item: o, x: x - (o.w >> 1) - 4, y: y - o.h - 12, w: o.w + 8, h: o.h + 14, cx: x, base: y, c, n: 0, hit: {}, at: -1, paint(t) { if (this.at === t) return; this.at = t; const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); const q = Art.brush(g, t); q.a(0.18, () => q.r(4, o.h + 11, o.w, 2, '#000')); o.draw(q, 4, 12, t, this.n); } }; things.push(T); solids.push([x - (o.w >> 1), y - 8, o.w, 8]); }
    solids.push([12, 12, W - 24, 44]); return map = { W, H, bg, things, land: makeGround(W, H, solids, 16) };
  }
  return { build, PUT, W, H };
})();

function waitRoom(X, back) {
  const P = Party, map = Lounge.build(), solo = X.solo; let sig = '', T = null, left = false;
  const w = makePlace({
    W: map.W, H: map.H, land: map.land, start: map.land.near(180 + Math.random() * 72, 200 + Math.random() * 40), face: 0, bg: () => map.bg, sky: '#33304f', kind: 'party', label: '기다리는 방. 방향키로 걷고 아래 칸에 말을 적어요', link: X.R, zone: () => X.R.zone, noFight: true, inside: true, places: { 화면: [216, 72], 소파: [92, 140], 깔개: [216, 150], 문: [216, 262] }, extra: k => ({ toss: Toys.words(k).toss }),
    chips: [['말하기', 'say("|");'], ['춤', 'dance();'], ['인사', 'wave();'], ['그림', 'emote("하트");'], ['점프', 'jump();']], things: () => map.things, onHelp: () => placeHelp(w, w.o.places, [[Touch.on ? '던지기 단추' : 'F', '앞으로 던지기. 친구를 맞혀 보세요']]), idle: '던지기', onIdle: how => { if (how !== 'Enter') T.toss(); }, onKey: (k, e) => { if (k === 'KeyF') { e.preventDefault(); T.toss(); } }, more: [], stage: { near: [300, 200] },
    onStep: () => T.fly(), onTap: () => false, over: (g, b) => { screen(g, b); T.draw(g, b); }, onFolk: (g, b, p) => { const v = X.list().find(q => (p === w.me ? q.me : q.id === p.id)); if (!v) return; if (v.id === X.hostId) b.icon('별', Math.round(p.x) - 4, Math.round(p.y) - 46 - (p.look && p.look.hat ? 10 : 0) - (w.t >> 2) % 2); }
  }), { S, me, people, spots, land } = w;
  T = Toys.thrower(w, { struck() {} }); w.jobs = { toss: (a, k, n) => { T.toss(k, n); return 440; } }; w.onShare = (p, e) => { T.heard(p, e); };
  const poke = t2 => { t2.n++; t2.at = -1; Sound.tap(); w.hop.set(t2, w.now); if (t2.item.tune) t2.item.tune.forEach((k, j) => setTimeout(() => Sound.pluck(k), j * 130)); };
  for (const t2 of map.things) spots.push(t2.name === '소파' || t2.name === '의자' ? { x: t2.cx, y: t2.base + 6, r: 16, label: '앉기', run() { me.x = t2.cx; me.y = t2.base + 1; me.dir = 0; w.gesture(me, 'sit', 6e5); w.share({ e: 'sit' }); } } : { x: t2.cx, y: t2.base + 6, r: 15, label: `${t2.name} 만져 보기`, low: true, run: () => poke(t2) });
  /* 벽에 걸린 큰 화면에 지금 고른 게임이 나온다 */
  const tv = canvas(96, 44), screen = g => { const G = P.GAMES[(X.st || {}).g] || P.GAMES.tag, k = tv.getContext('2d'); if (tv.at !== w.t) { tv.at = w.t; k.clearRect(0, 0, 96, 44); G.art(Art.brush(k, w.t), k, w.t); } g.drawImage(tv, 0, 4, 96, 36, 168, 16, 96, 36); };
  for (const [, v] of X.R.m) w.arrive({ ...v, ...(v.z === X.R.zone ? {} : { x: 190 + Math.random() * 60, y: 200 + Math.random() * 40, has: false }) }, true);

  /* ── 옆 칸: 게임 고르기, 모인 사람, 시작 ── */
  const panel = h('aside', { class: 'wait-panel' }), stage = h('div', { class: 'plaza party-stage' }, S.box, h('div', { class: 'plaza-top' }, back, h('h1', {}, solo ? '주민들과 놀기' : '기다리는 방')), w.pad.stick, w.pad.more, w.pad.act, w.tray, w.bar.el), el = h('div', { class: 'wait' }, stage, panel);
  const link = () => `${location.protocol === 'https:' ? location.href.split('#')[0] : SITE_URL}#play-${X.code}`, copy = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(link()); b.textContent = '복사했어요'; } catch { dialog(h('h2', {}, '방 주소'), h('p', { style: 'overflow-wrap:anywhere;user-select:all' }, link())); } setTimeout(() => { b.textContent = '주소 복사'; }, 2200); };
  function draw(force) {
    const st = X.st; if (!st || left) return; const list = X.list(), host = list[0].me, G = P.GAMES[st.g], left2 = st.soon ? Math.max(0, Math.ceil((st.soon - X.time()) / 1000)) : 0, now = JSON.stringify([st.g, st.open, st.fill, st.opt, st.cup, left2, host, list.map(v => [v.id, v.n, v.a, v.f, v.g.ready])]); if (now === sig && !force) return; sig = now; const keep = panel.scrollTop, ready = X.my.ready === st.no + 1, n = st.fill ? Math.max(0, G.fill - list.length) : Math.max(0, (G.need || 1) - list.length);
    panel.replaceChildren(
      h('div', { class: 'pick-game', role: 'group', 'aria-label': '게임 고르기' }, Object.values(P.GAMES).map(x => h('button', { type: 'button', 'aria-pressed': String(x.k === st.g), disabled: !host && x.k !== st.g, onclick: () => { if (!host || x.k === st.g) return; Sound.tap(); X.set({ g: x.k, soon: 0 }); } }, x.name))), h('p', { class: 'how' }, G.say, ' ', h('span', {}, G.how)), G.opts ? G.opts(X, st, host) : '',
      h('ul', { class: 'seats' }, list.map((v, i) => h('li', { class: (v.me ? 'me' : '') + (i && v.g.ready === st.no + 1 ? ' ready' : '') }, h('button', { type: 'button', class: 'face', disabled: v.me, onclick: () => People.card({ id: v.id, n: v.n, a: v.a, l: v.l, f: v.f }) }, Folk.bust(v.a, v.l), h('span', {}, h('b', {}, v.n), h('small', {}, [i ? (v.g.ready === st.no + 1 ? '준비됐어요' : '기다리는 중') : '방장', st.cup[v.id] ? `, ${st.cup[v.id]}번 이김` : ''].join('')))))), n ? h('li', { class: 'bots' }, h('span', {}, `주민 ${n}명이 함께해요`)) : ''),
      h('div', { class: 'go wrap' }, host ? h('button', { class: 'btn px big', type: 'button', onclick: () => { Sound.met(3); X.begin(); } }, left2 ? `시작하기 (${left2})` : '시작하기') : h('button', { class: 'btn px big' + (ready ? ' plain' : ''), type: 'button', onclick: () => { Sound.tap(); X.mine({ ready: ready ? 0 : st.no + 1 }, true); draw(); } }, ready ? (left2 ? `곧 시작해요 (${left2})` : '준비 그만') : '준비됐어요')),
      solo ? '' : h('div', { class: 'go wrap' }, h('button', { class: 'btn small plain px', type: 'button', onclick: () => People.open('pal') }, '친구 부르기'), h('button', { class: 'btn small plain px', type: 'button', onclick: copy }, '주소 복사'), h('span', { class: 'room-no' }, '방 번호 ', h('b', {}, X.code))),
      host ? h('div', { class: 'checks' }, h('label', { class: 'check' }, h('input', { type: 'checkbox', ...(st.fill ? { checked: true } : {}), onchange: e => X.set({ fill: e.target.checked }) }), '빈자리를 주민으로 채우기'), solo ? '' : h('label', { class: 'check' }, h('input', { type: 'checkbox', ...(st.open ? { checked: true } : {}), onchange: e => X.set({ open: e.target.checked }) }), '누구나 들어올 수 있게 열어 두기')) : '');
    panel.scrollTop = keep;
  }
  return { el, w, state: () => draw(), tick: () => draw(), come(v, first) { w.arrive(v, first); draw(); }, gone(id) { w.gone(id); draw(); }, enter() { X.mine({}, true); w.enter(); draw(true); if (!Touch.on) setTimeout(() => { const b = panel.querySelector('.big'); if (b && !left && !document.querySelector('dialog[open]')) b.focus({ preventScroll: true }); }, 60); }, leave() { left = true; w.leave(); } };
}

/* ── 한 판: 게임의 화면에 시계, 점수, 결과를 얹는다 ── */
function playRoom(X, st0, back) {
  const P = Party, G = P.GAMES[st0.g], clock = h('b', {}, ''), side = h('span', { class: 'mine' }, ''), rank = h('ol', { class: 'party-rank' }), count = h('div', { class: 'party-count', 'aria-hidden': 'true' }), says = h('div', { class: 'party-says', role: 'status' }), over = h('div', { class: 'cover px party-end', hidden: true }); let st = st0, left = false, lastCount = -1, drawn = '', ended = false, closing = false, rankSig = '';
  const ui = { X, get st() { return st; }, get left() { return left; }, bar: '', side(t) { if (side.textContent !== t) side.textContent = t; }, clock(t) { if (clock.textContent !== t) clock.textContent = t; }, /* 가운데 위에 잠깐 뜨는 말 */ call(text, good = true, ms = 2200) { const e = h('p', { class: good ? '' : 'bad' }, text); while (says.children.length > 1) says.firstChild.remove(); says.append(e); setTimeout(() => e.remove(), ms); }, get started() { return X.time() >= st.at; }, get since() { return X.time() - st.at; }, get rest() { return Math.max(0, (st.end || 0) - X.time()); } };
  const play = G.play(X, st, ui), el = h('div', { class: 'plaza party-stage arena g-' + G.k }, ...play.nodes, h('div', { class: 'party-top' }, back, h('div', { class: 'party-clock' }, h('span', {}, G.name), clock, side)), rank, says, count, over);
  /* 점수 높은 차례. 내 점수는 늘 보인다 */
  function scores() { const list = play.board().sort((a, b) => b.v - a.v), at = list.findIndex(v => v.me), top = list.slice(0, 5); if (at > 4) top[4] = list[at]; const s = JSON.stringify(top.map(v => [v.id, v.n, v.v, v.sub, v.c])); if (s === rankSig) return; rankSig = s; rank.replaceChildren(...top.map(v => h('li', { class: (v.me ? 'me' : '') + (v.c ? ' ' + v.c : '') }, Folk.still(v.a), h('b', {}, v.n), h('span', {}, String(v.v))))); }
  function tick(list, host) {
    if (left) return; const s = Math.ceil((st.at - X.time()) / 1000); if (st.ph === 'play' && s !== lastCount) { lastCount = s; if (s > 0 && s <= 3) { count.replaceChildren(h('b', {}, String(s))); Sound.tap(); } else if (s === 0 && ui.since < 900) { count.replaceChildren(h('b', {}, '시작!')); Sound.met(7); setTimeout(() => count.replaceChildren(), 700); } else if (s < 0) count.replaceChildren(); }
    if (play.tick) play.tick(host); scores(); if (st.end && !play.ownClock) ui.clock(`${Math.ceil(Math.min(st.end - st.at, ui.rest) / 1000)}초`);
    /* 시간이 다 되면 저마다 마지막 점수를 알리고, 조금 뒤 방장이 모아서 끝낸다 */
    if (host && st.ph === 'play' && !closing && ui.started && (play.done ? play.done() : st.end && X.time() > st.end)) { closing = true; setTimeout(() => { closing = false; if (left || st.ph !== 'play') return; scores(); X.finish(play.board().map(v => [v.id, v.n, v.a, Math.round(v.v), v.sub || ''])); }, 1300); } if (st.ph === 'end') result();
  }
  function result() {
    const list = X.list(), host = list[0].me, left2 = st.soon ? Math.max(0, Math.ceil((st.soon - X.time()) / 1000)) : 0, ready = X.my.ready === st.no + 1, s = JSON.stringify([host, left2, ready, list.length, list.filter(v => v.g.ready === st.no + 1).length]); if (s === drawn) return; drawn = s; const R = st.rank || [], at = R.findIndex(r => r[0] === X.id), mine = R[at], looks = new Map(list.map(v => [v.id, v.l])), place = R.filter(r => mine && r[3] > mine[3]).length + 1;
    if (!ended) { ended = true; over.hidden = false; if (play.end) play.end(); const win = mine && place === 1 && mine[3] > 0; if (win) { Sound.fanfare(); Fx.burst([innerWidth / 2, innerHeight / 2], 36, ['별', '하트', '꽃']); } else Sound.met(4); Plaza.plus('party.play'); if (mine) Plaza.best('party.' + G.k, mine[3]); Plaza.did('game'); Store.attend(); award('party'); if (list.length > 1) { award('together'); if (win) { Plaza.plus('party.win'); award('partywin'); } } Store.save(); }
    const podium = canvas(132, 68), pg = podium.getContext('2d'), b = Art.brush(pg, 8), slot = [[1, 66, 36, '#ffd44d'], [2, 29, 44, '#cdd2dc'], [3, 103, 50, '#e0a272']]; for (const [n, x, y, c] of slot) { const r = R[n - 1]; b.box(x - 17, y, 34, 68 - y, [c, '#8a6a45', '#ffffff']); b.txt(String(n), x - 17, y + 2, '#2b2a3d', { align: 'center', w: 34, bold: true }); if (r) Folk.draw(pg, r[2], x, y + 1, { look: looks.get(r[0]) || null, t: 8 }); }
    over.replaceChildren(h('h2', {}, mine ? (place === 1 && mine[3] > 0 ? '1등이에요!' : `${place}등이에요`) : '끝났어요'), podium, h('ol', { class: 'ranks' }, R.slice(0, 8).map(r => h('li', { class: r[0] === X.id ? 'me' : '' }, h('i', {}, String(R.filter(q => q[3] > r[3]).length + 1)), Folk.still(r[2]), h('b', {}, r[1]), h('span', {}, `${r[3]}점`, r[4] ? h('small', {}, ' ' + r[4]) : '')))), play.after ? play.after() : '', h('div', { class: 'go wrap' }, host ? [h('button', { class: 'btn px', type: 'button', onclick: () => X.begin() }, left2 ? `한 판 더 (${left2})` : '한 판 더'), h('button', { class: 'btn plain px', type: 'button', onclick: () => X.wait() }, '다른 게임 고르기')] : h('button', { class: 'btn px' + (ready ? ' plain' : ''), type: 'button', onclick: () => { X.mine({ ready: ready ? 0 : st.no + 1 }); drawn = ''; result(); } }, ready ? (left2 ? `곧 시작해요 (${left2})` : '기다리는 중…') : '한 판 더 할래요'), h('button', { class: 'btn plain px', type: 'button', onclick: () => go('play') }, '나가기')));
    const first = over.querySelector('.btn'); if (first && !over.contains(document.activeElement)) first.focus({ preventScroll: true });
  }
  return { el, play, ui, w: play.w, tick, state(s) { st = s; if (play.state) play.state(s); tick(X.list(), X.isHost); }, come(v, first) { if (play.come) play.come(v, first); }, gone(id) { if (play.gone) play.gone(id); }, thing(k, v, by, t) { if (play.thing) play.thing(k, v, by, t); }, enter() { play.enter(); tick(X.list(), X.isHost); }, leave() { left = true; play.leave(); } };
}
