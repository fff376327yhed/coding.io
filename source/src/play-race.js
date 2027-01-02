/* ═══════════════════════════════════════════════════════════
   5-19. 코딩 달리기: 같은 문제를 동시에 풀고, 끝나면 서로의 코드를 본다
   st.qs = [[문제 번호, 씨앗], …]  문제는 저마다의 화면에서 똑같이 만들어진다 (race-bank.js)
   내 상태 g = { no, d 푼 문제 수, f 지금 문제를 얼마나 썼는지(0~9), l 줄 수, s 지금 하는 일, pts, t 다 푼 때까지 걸린 초 }
   live/{방}/o/k{번호 앞 11자} = 지금까지 푼 코드 { n 몇 판째, c 코드들, s 걸린 초, h 도움 }   끝난 뒤 비교할 때 쓴다
   live/{방}/o/c{번호 앞 11자} = 지금 쓰고 있는 코드 { n, q 몇 번째 문제, t }                 먼저 끝난 사람이 볼 때만 보낸다
   둘 다 나갈 때 스스로 지운다 (live.js의 own)
   ═══════════════════════════════════════════════════════════ */
const RaceKit = (() => {
  const K = '#2b2a3d', H = 46, CHEER = ['화이팅!', '어렵다…', '우와!', '잠깐만!', '재밌다!'], HELP = ['괄호를 세어 봐요', '따옴표를 확인해요', '예시를 다시 읽어 봐요', '이름을 똑같이 썼나요?', '거의 다 왔어요!', '천천히 해도 돼요'], STICK = [['별', '깔끔해요'], ['느낌표', '배웠어요'], ['하트', '좋아해요']];
  const HOW = { easy: '쉽게', mid: '알맞게', hard: '어렵게' }, UPTO = [[0, '자동'], [6, '1구역'], [11, '2구역'], [17, '3구역'], [21, '4구역'], [27, '5구역']], LIMIT = 120;
  /* 층이 가장 낮은 사람에게 맞춘다. 방장이 정해 두면 그 층까지 */
  const pick = (opt = {}) => ({ n: [3, 5, 7].includes(opt.rn) ? opt.rn : 5, how: HOW[opt.rh] ? opt.rh : 'mid', top: UPTO.some(u => u[0] === opt.rt) ? opt.rt : 0 }), level = (list, opt) => pick(opt).top || Math.max(1, Math.min(Race.TOP, ...list.map(v => v.f || 0)));
  const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`, took = s => s < 60 ? `${Math.round(s)}초` : Math.round(s % 60) ? `${Math.floor(s / 60)}분 ${Math.round(s % 60)}초` : `${Math.round(s / 60)}분`;
  /* 한 문제의 점수: 빨리 풀면 최대 150점, 힌트를 보면 조금 줄고, 정답을 보고 따라 쓰면 30점 */
  const worth = (sec, hints, peek) => peek ? 30 : Math.max(40, 100 + clamp(Math.round(50 - sec / 4), 0, 50) - hints * 15), rows = t => String(t).split('\n').filter(x => x.trim()).length;
  const ko = a => a.map(x => typeof x === 'string' ? `"${x}"` : Engine.fmt(x, true)).join(', '), same = s => s.replace(/\s+/g, ' ').trim();

  /* 주민은 문제마다 걸릴 시간을 미리 정해 두고 달린다. 누구의 화면에서나 똑같이 움직인다 */
  const runner = ([n, a, look], i, st, qs) => { const d = Race.roll(st.qs[0][1] + i * 977), slow = d.int(85, 175) / 100; let sum = 0; const secs = qs.map(q => Math.round((20 + q.answer.length * 0.5 + q.f * 0.8) * slow * d.int(75, 130) / 100)), at = secs.map(s => sum += s); return { id: 'b' + i, n, a, l: look ? Look.read(look) : null, bot: true, secs, at, pts: secs.map(s => worth(s, 0)) }; };
  const pace = (B, t) => { const d = B.at.filter(x => x <= t).length, was = d ? B.at[d - 1] : 0; return { d, f: d < B.at.length ? (t - was) / (B.at[d] - was) : 0, pts: B.pts.slice(0, d).reduce((a, v) => a + v, 0), t: d >= B.at.length ? B.at[B.at.length - 1] : 0 }; };
  /* 한 번에 보낼 수 있는 크기를 넘으면 긴 코드부터 줄인다 */
  const fit = (v, max = 7600) => { let cut = 900, o; do { o = { ...v, c: v.c.map(c => c.slice(0, cut)) }; cut -= 100; } while (JSON.stringify(o).length > max && cut > 100); return o; };

  /* ── 달리는 길 ── run = [{ a 동물, x, lane 몇째 줄, go 달리는 중, up 뛴 높이, l 차림새 }] */
  const X0 = 18, END = 34, place = (W, k) => X0 + (W - X0 - END) * k;
  function track(g, W, t, run, N, mine) {
    const b = Art.brush(g, t), r = b.r; r(0, 0, W, H, '#bfe3f5'); for (let i = 0; i < W / 70 + 1; i++) { const x = ((i * 74 + t * 0.25) % (W + 60)) - 40, y = 4 + (i * 7) % 11; r(x, y + 2, 22, 4, '#fff'); r(x + 5, y, 11, 2, '#fff'); }
    for (let i = 0; i < W / 46 + 1; i++) b.disc(i * 46 + 10, 40, 17, i % 2 ? '#9fd6a0' : '#8ccb94');
    r(0, 33, W, H - 33, '#d9966a'); r(0, 33, W, 1, '#f0b98e'); for (let y = 37; y < H; y += 5) { r(0, y, W, 1, '#bf7c52'); for (let x = (y % 2) * 7; x < W; x += 14) r(x, y - 4, 1, 4, '#bf7c52'); }
    r(X0 - 5, 33, 2, H - 33, '#fffdf6');
    /* 문제 하나마다 깃발 하나 */
    for (let k = 1; k < N; k++) { const x = Math.round(place(W, k / N)), on = mine >= k; r(x, 19, 1, 15, K); r(x + 1, 19, 8, 5, on ? '#ffd400' : '#f4ead7'); r(x + 1, 23, 8, 1, on ? '#dba400' : '#d8cdb4'); }
    /* 벽돌로 쌓은 결승선 */
    const x = Math.round(place(W, 1)) + 8; for (let y = 31, j = 0; y >= 15; y -= 4, j++) for (let i = 0; i < 3; i++) r(x + i * 7 - (j % 2) * 2, y, 6, 3, ['#e5733f', '#d2553a', '#f0a15a'][(i + j) % 3]); r(x + 8, 5, 1, 10, K); r(x + 9, 5 + (t >> 2) % 2, 9, 5, '#ffd400');
    for (const v of [...run].sort((p, q) => p.lane - q.lane)) Folk.draw(g, v.a, v.x, 39 + v.lane * 3, { dir: v.done ? 0 : 3, step: v.go ? 1 + (t >> 1) % 2 : 0, up: v.up, look: v.l, t, b });
  }
  return { K, H, CHEER, HELP, STICK, HOW, UPTO, LIMIT, pick, level, mmss, took, worth, rows, ko, same, runner, pace, fit, place, track };
})();

Party.add('race', {
  name: '코딩 달리기', say: '같은 문제를 동시에 풀어요. 빨리 풀수록 점수가 높아요.', how: '문제는 층이 가장 낮은 사람에게 맞춰요. 끝나면 서로의 코드를 볼 수 있어요.', fill: 3, need: 1, ready: 4200,
  art(q, g, t) { const run = [['fox', 13, 1], ['rabbit', 31, 0], ['chick', 49, 2]].map(([a, x, lane], i) => ({ a, lane, x: x + Math.sin((t + i * 9) / 8) * 4, go: true, up: 0 })); g.save(); g.translate(0, -2); RaceKit.track(g, 96, t, run, 3, 1); g.restore(); },
  opts(X, st, host) {
    const o = RaceKit.pick(st.opt), seg = (label, list, now, key) => h('div', { class: 'opt-row' }, h('span', {}, label), h('div', { class: 'seg small', role: 'group', 'aria-label': label }, list.map(([v, t]) => h('button', { type: 'button', 'aria-pressed': String(v === now), disabled: !host && v !== now, onclick: () => { if (host && v !== now) { Sound.tap(); X.set({ opt: { ...st.opt, [key]: v } }); } } }, t))));
    return h('div', { class: 'race-opts' }, seg('문제', [[3, '3개'], [5, '5개'], [7, '7개']], o.n, 'rn'), seg('난이도', Object.entries(RaceKit.HOW), o.how, 'rh'), seg('범위', RaceKit.UPTO, o.top, 'rt'), h('p', { class: 'small-print' }, `${RaceKit.level(X.list(), st.opt)}층까지 배운 것으로 풀 수 있는 문제가 나와요.`));
  },
  open({ at, list, opt }) { const o = RaceKit.pick(opt), lv = RaceKit.level(list, opt); return { qs: Race.choose(lv, o.n, o.how), lv, rush: 0, end: at + o.n * RaceKit.LIMIT * 1000 }; },
  play(X, st, ui) {
    const R = RaceKit, N = st.qs.length, qs = st.qs.map(([k, s]) => Race.get(k, s)), bots = st.bots.map((b, i) => R.runner(b, i, st, qs)), my11 = X.id.slice(0, 11), KEEP = 'chagok.race';
    let now = st, ended = false, left = false, endAt = 0, at = 0, pts = 0, secs = [], codes = [], how = [], began = st.at, hints = 0, peek = false, fails = 0, state = 'w', text = '', doneAt = 0, ed = null, busy = false, pushAt = 0, later = 0, codeAt = 0, sentCode = '', dlg = null, stuck = () => {};
    const names = new Map(), heard = new Map(), sheets = new Map(), drafts = new Map(), last = new Map(), lanes = new Map(), pos = new Map(), stick = new Map(), hops = new Map(), talk = new Map(), gone = new Map();
    const since = () => Math.max(0, ((endAt || X.time()) - st.at) / 1000), mySec = () => Math.max(1, (X.time() - began) / 1000), q = () => qs[at], code = () => ed ? ed.value : text, lines = () => at < N ? R.rows(code()) : 0;
    /* 지금 문제를 얼마나 썼는지 글자 수로 어림한다. 고치는 문제는 손을 대면 반쯤 온 것으로 본다 */
    const part = () => { if (at >= N) return 0; const a = q().answer.length, s = (q().start || '').length, v = code(); if (v.trim() === (q().start || '').trim()) return 0; return clamp(Math.abs(a - s) < 14 ? 0.5 : (v.length - s) / (a - s), 0.08, 0.92); };
    /* 모두: 나, 다른 사람, 주민 */
    const everyone = () => [...X.list().map(v => { names.set(v.id, { n: v.n, a: v.a, l: v.l }); if (v.me) return { id: v.id, n: v.n, a: v.a, l: v.l, me: true, d: at, f: part(), pts, t: doneAt, s: state, r: lines() }; const g = v.g.no === st.no ? v.g : {}; return { id: v.id, n: v.n, a: v.a, l: v.l, d: clamp(g.d | 0, 0, N), f: clamp((g.f | 0) / 10, 0, 0.95), pts: clamp(Math.round(g.pts) || 0, 0, 2000), t: clamp(Math.round(g.t) || 0, 0, 9e4), s: g.s || '', r: clamp(g.l | 0, 0, 99) }; }), ...bots.map(b => ({ ...b, ...R.pace(b, since()), s: 'w', r: 0 }))];

    /* ── 화면 뼈대 ── */
    const road = canvas(320, R.H), tags = h('div', { class: 'race-tags' }), lane = h('div', { class: 'race-track', 'aria-hidden': 'true' }, road, tags), ask = h('section', { class: 'race-ask' }), work = h('section', { class: 'race-work' }), crowd = h('ul', { class: 'race-who', 'aria-label': '함께 달리는 사람' });
    const shout = h('div', { class: 'race-say', role: 'group', 'aria-label': '한마디' }, R.CHEER.map(t => h('button', { type: 'button', onpointerdown: e => e.preventDefault(), onclick: () => { Sound.tap(); bubble(X.id, t); X.R.act({ s: t }); } }, t))), folks = h('section', { class: 'race-folks' }, crowd, shout), main = h('div', { class: 'race-main' }, ask, work, folks), el = h('div', { class: 'race-game' }, lane, main);
    const hold = on => { main.classList.toggle('hold', on); work.inert = on; };

    /* ── 알리기 ── 1초에 한 번쯤만 */
    function push(soon) { const wait = 950 - (Date.now() - pushAt); if (!soon && wait > 0) { later ||= setTimeout(() => { later = 0; if (!left) push(true); }, wait); return; } pushAt = Date.now(); X.mine({ no: st.no, d: at, f: Math.round(part() * 10), l: lines(), s: state, pts, t: doneAt }); keep(); }
    /* 새로 고침을 해도 이어서 풀 수 있게 이 창에 적어 둔다 */
    const keep = () => { try { sessionStorage.setItem(KEEP, JSON.stringify({ room: X.code, no: st.no, go: st.at, at, pts, secs, codes, how, began, hints, peek, text: code(), doneAt })); } catch { /* 막힌 곳 */ } };
    function back() { try { const s = JSON.parse(sessionStorage.getItem(KEEP)); if (!s || s.room !== X.code || s.no !== st.no || s.go !== st.at) return false; at = clamp(s.at | 0, 0, N); pts = s.pts | 0; secs = s.secs || []; codes = s.codes || []; how = s.how || []; began = s.began || st.at; hints = s.hints | 0; peek = !!s.peek; text = String(s.text || ''); doneAt = s.doneAt | 0; return true; } catch { return false; } }
    const sheet = () => { const v = R.fit({ n: st.no, c: codes, s: secs, h: how }); sheets.set(X.id, v); if (!X.solo && codes.length) X.R.put('k' + my11, v); };
    /* 먼저 끝나서 구경하는 사람이 있을 때만 쓰고 있는 코드를 보낸다 */
    const watched = () => X.list().some(v => !v.me && v.g.no === st.no && v.g.d >= N), stream = () => { if (X.solo || at >= N || ended || Date.now() - codeAt < 1500 || !watched()) return; const v = code(); if (v + at === sentCode) return; sentCode = v + at; codeAt = Date.now(); X.R.put('c' + my11, { n: st.no, q: at, t: v.slice(0, 1500) }); };
    const bubble = (id, t) => talk.set(id, { t, until: Date.now() + 3600 });

    /* ── 문제 풀기 ── */
    const shot = list => h('div', { class: 'console px' }, list.length ? list.map(t => h('p', {}, h('i', {}), h('span', {}, t === '' ? '(빈 글자)' : t))) : h('p', { class: 'empty' }, '아무것도 안 나와요.'));
    const sample = p => p.calls ? h('div', { class: 'console px calls' }, p.calls.slice(0, 2).map(([n, a, v]) => p.prints ? [h('p', {}, h('i', {}, '›'), h('span', { class: 'call' }, `${n}(${R.ko(a)});`)), ...v.map(t => h('p', {}, h('i', {}), h('span', {}, t)))] : h('p', {}, h('i', {}, '›'), h('span', {}, h('span', { class: 'call' }, `${n}(${R.ko(a)})`), ' → ', Engine.fmt(v, true))))) : shot(p.show);
    function problem() {
      if (at >= N) { arrived(); return; }
      const p = q(), note = h('div', { class: 'race-note', 'aria-live': 'polite' }), cons = h('div', { class: 'race-out' }), help = h('button', { class: 'btn small plain px', type: 'button', onclick: () => hint() }, '힌트'), show = h('button', { class: 'btn small plain px', type: 'button', hidden: true, onclick: () => reveal() }, '정답 보기'), skip = h('button', { class: 'btn small plain px', type: 'button', hidden: true, onclick: () => next() }, '건너뛰기'); let fake = null;
      fails = 0; state = 'w'; busy = false;
      ask.replaceChildren(h('header', {}, h('span', { class: 'race-no' }, `${at + 1}번째 문제`), h('h2', {}, p.title)), ...p.text.map(t => h('p', {}, rich(t))), h('p', { class: 'label' }, p.sample ? '이런 모양으로 나와요. 할 때마다 달라요' : p.calls ? '이렇게 움직여야 해요' : '이렇게 나와야 해요'), sample(p), note);
      const chips = (FLOORS[p.f - 1] || {}).chips; ed = makeEditor({ value: text || p.start || '', min: 6, label: `${at + 1}번째 문제 코드`, onRun: run, onInput: () => { ed.clear(); state = 'w'; push(); } }); /* 채울 빈 줄이 있으면 거기서 시작한다 */ const gap = text ? -1 : (p.start || '').search(/^$/m); if (gap >= 0) ed.ta.setSelectionRange(gap, gap); text = '';
      work.replaceChildren(ed.el, chips ? chipRow(chips, ed) : '', h('div', { class: 'runbar' }, h('button', { class: 'btn px', type: 'button', onclick: () => run() }, svg('play'), '실행'), help, show, skip), cons);
      const put = (...kids) => note.replaceChildren(h('div', { class: 'note px' }, ...kids));
      /* 오래 걸리거나 여러 번 틀리면 정답 보기와 건너뛰기가 생긴다 */
      stuck = () => { const s = mySec(); show.hidden = peek || !(s > 50 || fails > 2); skip.hidden = !(s > 100 || fails > 5 || peek); }; stuck();
      function hint() { if (!hints) { hints = 1; state = 'h'; push(true); } put(h('h2', {}, '힌트'), h('p', {}, rich(p.hint))); help.disabled = true; Sound.pop(); reach(); }
      function reveal() { peek = true; stuck(); help.disabled = true; note.replaceChildren(h('div', { class: 'note px' }, h('h2', {}, '이렇게 쓸 수 있어요'), h('p', {}, '보면서 따라 써 보세요. 점수는 30점이에요.')), paper(p.answer)); push(true); reach(); }
      /* 좁은 화면에서는 안내가 편집기 위에 있으니 보이게 올려 준다 */
      const reach = () => { if (innerWidth < 861) note.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' }); }, miss = () => { fails++; state = 'x'; push(true); stuck(); Sound.oops(); };
      function run() {
        if (busy || ended || !ui.started) return; ed.clear(); if (fake) fake.stop(); fake = World.fakeClock(); const out = World.exec(p, ed.value, { maxTrace: 0, clock: fake }); out.src ??= ed.value; if (!out.error) fake.tick(5000); Store.d.stats.runs++;
        cons.replaceChildren(h('p', { class: 'label' }, '지금 나온 것'), shot(out.outs.slice(0, 30).map(o => o.text)));
        if (out.error) { miss(); ed.mark(out.error.line, '', 'err'); note.replaceChildren(h('div', { class: 'note err px' }, h('h2', {}, `${out.error.line}번째 줄에서 멈췄어요`), h('p', {}, rich(out.error.ko)), out.error.tip ? h('p', {}, rich(out.error.tip)) : '')); reach(); return; }
        const { goals, pass } = World.judgeAll(p, out); if (pass) { solved(); return; }
        miss(); const bad = goals.find(x => !x.ok); put(h('h2', {}, '아직이에요'), bad && bad.why ? h('p', {}, rich(bad.why)) : ''); reach();
      }
      function solved() {
        busy = true; const s = mySec(), add = R.worth(s, hints, peek); pts += add; secs.push(Math.round(s)); codes.push(ed.value.trim()); how.push(peek ? 'p' : hints ? 'h' : ''); if (!peek) { Store.d.stats.lines += R.rows(ed.value); Plaza.plus('race.q'); Pets.gain('race'); checkBadges(); }
        Sound.brick(); Sound.met(at + 2); hops.set(X.id, Date.now()); ui.call(peek ? `따라 썼어요. +${add}` : `맞았어요! +${add}`, true, 1500); Fx.burst(ed.el, 14, ['별', '하트']); note.replaceChildren(); step();
      }
      function next() { if (busy || ended) return; busy = true; secs.push(Math.round(mySec())); codes.push(ed.value.trim()); how.push('s'); Sound.tap(); step(); }
      function step() {
        at++; began = X.time(); hints = 0; peek = false; text = ''; if (at >= N) { doneAt = Math.max(1, Math.round((X.time() - st.at) / 1000)); state = 'z'; if (how.every(x => x !== 'p' && x !== 's')) award('race'); }
        ed.ta.blur(); work.inert = true; sheet(); push(true); draw(); setTimeout(() => { if (!left && !ended) { work.inert = false; problem(); } }, calm.matches ? 300 : 850);
      }
      if (hints) hint(); if (peek) reveal(); main.scrollTop = 0; focus(); push(true);
    }
    const focus = () => { if (!Touch.on && ui.started && ed && !document.querySelector('dialog[open]')) ed.ta.focus({ preventScroll: true }); };

    /* ── 다 풀고 나서: 아직 달리는 사람을 응원한다 ── */
    let seen = '', whoSig = '', textSig = null; const view = h('div', { class: 'race-watch' }), wSeg = h('div', { class: 'seg small', role: 'group', 'aria-label': '누구를 볼까요' }), wInfo = h('p', { class: 'small-print' }), wCode = h('div', {}), wHelp = h('div', { class: 'race-say', role: 'group', 'aria-label': '귀띔하기' });
    function arrived() {
      ed = null; stuck = () => {}; const clean = how.every(x => x === ''); ask.replaceChildren(h('header', {}, h('span', { class: 'race-no' }, '도착'), h('h2', {}, `다 풀었어요! ${R.took(doneAt)}`)), h('p', {}, clean ? '도움 없이 모두 풀었어요.' : '끝까지 달렸어요.', ' 다른 사람이 도착할 때까지 응원해 주세요.')); work.replaceChildren(view); main.scrollTop = 0; draw(true); push(true);
    }
    function watch(list) {
      const run = list.filter(v => !v.me && v.d < N); if (!run.length) { view.replaceChildren(h('p', { class: 'lead' }, '모두 도착했어요!')); return; } if (!run.some(v => v.id === seen)) seen = run[0].id;
      const v = run.find(x => x.id === seen), B = bots.find(b => b.id === v.id), d = drafts.get(v.id), t = B ? qs[v.d].answer.slice(0, Math.floor(qs[v.d].answer.length * v.f)) : d && d.n === st.no && d.q === v.d ? Say.code(d.t) : ''; if (!wSeg.isConnected) view.replaceChildren(h('h3', {}, '지금 쓰고 있는 코드'), wSeg, wInfo, wCode, wHelp);
      /* 누르는 사이에 단추가 바뀌지 않도록, 달라졌을 때만 새로 만든다 */
      const s = JSON.stringify([seen, run.map(x => [x.id, x.n])]); if (s !== whoSig) { whoSig = s; wSeg.replaceChildren(...run.map(x => h('button', { type: 'button', 'aria-pressed': String(x.id === seen), onclick: () => { seen = x.id; Sound.tap(); draw(true); } }, x.n))); wHelp.hidden = !!B; wHelp.replaceChildren(...R.HELP.map((x, k) => h('button', { type: 'button', onclick: () => { Sound.tap(); X.R.act({ e: `hp:${k},${v.id.slice(0, 11)}` }); ui.call(`${v.n}님에게 귀띔했어요`, true, 1200); } }, x))); }
      wInfo.textContent = `${v.d + 1}번째 문제, ${qs[v.d].title}`; if (t !== textSig) { textSig = t; wCode.replaceChildren(t.trim() ? paper(t) : h('p', { class: 'note px' }, '아직 쓰기 시작하지 않았어요.')); }
    }

    /* ── 다른 사람 소식 ── */
    const DOING = { x: '고치는 중', h: '힌트 보는 중' };
    function hear(v, e) {
      const m = /^hp:(\d),([a-z0-9]{11})$/.exec(e), s = /^st:(\d),(\d),([a-z0-9]{11})$/.exec(e);
      if (m && R.HELP[m[1]]) { if (m[2] === my11) { if (at < N && !ended) { ui.call(`${v.n}: ${R.HELP[m[1]]}`, true, 4200); Sound.met(3); } } else bubble(v.id, R.HELP[m[1]]); }
      else if (s && R.STICK[s[2]] && +s[1] < N) { const k = `${s[1]},${s[3]}`, o = stick.get(k) || { by: new Set() }; if (o.by.has(v.id)) return; o.by.add(v.id); o[s[2]] = (o[s[2]] || 0) + 1; stick.set(k, o); if (s[3] === my11) { Sound.met(5); toast(h('b', {}, `${v.n}님이 ‘${R.STICK[s[2]][1]}’를 붙였어요`), h('span', {}, `내 ${+s[1] + 1}번째 코드에요`)); } if (dlg) dlg.draw(); }
    }
    function come(v, first) {
      gone.delete(v.id); const was = heard.get(v.id); heard.set(v.id, v.k); if (first || was === undefined || v.k <= was) { draw(); return; }
      for (const tok of String(v.e || '').split(';')) { const [n, e] = tok.split('|'); if (+n <= was || !e) continue; if (e === 's') { if (v.s && !Store.d.set.mute) bubble(v.id, v.s); } else hear(v, e); } draw();
    }

    /* ── 그리기 ── */
    let drawn = ''; function draw(force) {
      const list = everyone().sort((a, b) => b.d - a.d || b.pts - a.pts), sig = JSON.stringify([at, list.map(v => [v.id, v.n, v.d, v.s, v.r, v.t, Math.round(v.f * (v.bot ? 20 : 10))]), at >= N ? [seen, Math.floor(since() * 1.4), [...drafts].map(([k, d]) => [k, d.q, d.t])] : 0]); if (sig === drawn && !force) return; drawn = sig;
      crowd.replaceChildren(...list.map(v => h('li', { class: (v.me ? 'me' : '') + (v.d >= N ? ' in' : '') }, Folk.bust(v.a, v.l), h('b', {}, v.n), h('span', { class: 'go-bar' }, h('i', { style: `width:${Math.round(Math.min(1, (v.d + v.f * 0.9) / N) * 100)}%` })), h('em', {}, `${v.d} / ${N}`), h('small', {}, v.d >= N ? (v.t ? `${R.mmss(v.t)}에 도착` : '도착') : v.bot ? '쓰는 중' : DOING[v.s] || (v.s !== 'w' ? '들어오는 중' : v.r ? `${v.r}줄 쓰는 중` : '읽는 중')))));
      for (const v of list) { const was = last.get(v.id); last.set(v.id, v.d); if (was === undefined || v.d <= was || v.me || ended) continue; hops.set(v.id, Date.now()); if (v.d >= N) { Sound.met(4); ui.call(list.filter(x => x.d >= N).length === 1 ? `${v.n}님이 가장 먼저 도착했어요!` : `${v.n}님 도착!`, true, 2200); } else Sound.tap(); }
      if (at >= N && !ended && view.isConnected) watch(list);
    }
    /* 길 위의 모습은 매끄럽게 따로 움직인다 */
    let W = 320, raf = 0, prev = 0; const tagOf = new Map();
    function frame(ms) {
      if (left) return; raf = requestAnimationFrame(frame); if (ms - prev < 45 || !lane.clientWidth) return; const dt = Math.min(200, ms - prev); prev = ms; const w = Math.max(160, Math.ceil(lane.clientWidth / 2)); if (w !== road.width) road.width = W = w;
      const t = Math.floor(ms / 125), all = everyone(), gap = Math.min(15, W * 0.32 / all.length), run = all.map(v => {
        if (!lanes.has(v.id)) lanes.set(v.id, lanes.size); const no = lanes.get(v.id), goal = v.d >= N ? 1 : (v.d + v.f * 0.86) / N, was = pos.get(v.id) ?? 0, p = was + (goal - was) * (1 - Math.exp(-dt / 420)); pos.set(v.id, p); const hop = Date.now() - (hops.get(v.id) || 0), home = v.d >= N && p > 0.985;
        /* 출발선과 결승선에서는 겹치지 않게 옆으로 늘어선다 */
        return { id: v.id, n: v.n, me: v.me, a: v.a, l: v.l, lane: no % 3, x: R.place(W, p) + no % all.length * gap * (1 - 2 * p), go: Math.abs(goal - p) > 0.004, done: home, up: hop < 700 ? Math.sin(hop / 700 * Math.PI) * 9 : home ? Math.max(0, Math.sin(ms / 130 + no) * 3) : 0 };
      });
      R.track(road.getContext('2d'), W, t, run, N, at); const used = new Set(), put = [];
      for (const v of run.sort((p, q) => !!q.me - !!p.me || p.x - q.x)) {
        let e = tagOf.get(v.id); if (!e) { e = h('div', { class: 'race-tag' + (v.me ? ' me' : '') }, h('span', { hidden: true }), h('b', {}, v.n)); tagOf.set(v.id, e); tags.append(e); } used.add(v.id); const s = talk.get(v.id), on = !!s && s.until > Date.now(), sp = e.firstChild; if (sp.hidden === on) sp.hidden = !on; if (on && sp.textContent !== s.t) sp.textContent = s.t;
        /* 이름표가 겹치면 위로 한 칸씩 비켜 준다 */
        const k = road.clientHeight / R.H, half = e.offsetWidth / 2, tall = e.offsetHeight, x = Math.round(clamp(v.x * 2, half + 2, Math.max(half + 2, W * 2 - half - 2))); let y = Math.round((23 + v.lane * 3 - (v.l && v.l.hat ? 6 : 0) - (v.go ? 0 : v.up)) * k); for (let i = 0, hit; i < 8 && (hit = put.find(o => Math.abs(o.x - x) < o.half + half + 2 && y > o.y - o.tall && y - tall < o.y)); i++) y = hit.y - hit.tall - 2;
        put.push({ x, y, half, tall }); e.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`; e.style.zIndex = v.me ? 9 : on ? 8 : v.lane;
      }
      for (const [id, e] of tagOf) if (!used.has(id)) { e.remove(); tagOf.delete(id); }
    }

    /* ── 서로의 코드 보기 ── */
    const people = () => { const T = since(), out = []; for (const [id, v] of sheets) { if (v.n !== st.no) continue; const who = id === X.id ? { ...Live.card(), l: Look.mine() } : names.get(id); if (who) out.push({ id, n: who.n, a: who.a, l: who.l, c: v.c, s: v.s, h: v.h, me: id === X.id }); } for (const b of bots) { const d = R.pace(b, T).d; out.push({ id: b.id, n: b.n, a: b.a, l: b.l, c: qs.slice(0, d).map(x => x.answer), s: b.secs.slice(0, d), h: [], bot: true }); } return out; };
    function compare() {
      let k = 0; const MARK = { p: '정답을 보고 씀', h: '힌트를 봄' }, tabs = h('div', { class: 'seg small', role: 'tablist', 'aria-label': '문제 고르기' }), body = h('div', { class: 'race-sheets' }), d = dialog(h('h2', {}, '서로의 코드'), tabs, body, h('div', { class: 'go' }, h('button', { class: 'btn plain px', type: 'button', onclick: () => d.close() }, '닫기'))); d.classList.add('wide-dlg'); d.off = () => { dlg = null; };
      const icon = n => { const c = canvas(9, 9, { class: 'ico' }); Art.emote(c, n); return c; };
      /* 한 사람의 코드 아래에 붙이는 칭찬 */
      const praise = (v, many) => { const key = `${k},${v.id.slice(0, 11)}`, o = stick.get(key) || { by: new Set() }, did = o.did; return h('div', {}, many ? h('small', {}, v.me ? '나' : v.n) : '', R.STICK.map(([pic, t], j) => v.me && !o[j] ? '' : h('button', { type: 'button', disabled: !!v.me || did !== undefined, 'aria-pressed': String(did === j), onclick: () => { if (v.me || did !== undefined) return; o.did = j; o[j] = (o[j] || 0) + 1; stick.set(key, o); Sound.met(4); X.R.act({ e: `st:${k},${j},${v.id.slice(0, 11)}` }); show(); } }, icon(pic), t, o[j] ? h('b', {}, String(o[j])) : ''))); };
      function show() {
        const p = qs[k], all = people().filter(v => v.c[k] !== undefined && v.h[k] !== 's'), group = new Map(); for (const v of all) { const key = R.same(v.c[k]); if (!group.has(key)) group.set(key, { c: v.c[k], by: [] }); group.get(key).by.push(v); }
        const list = [...group.values()], least = Math.min(...list.map(x => R.rows(x.c))), own = all.filter(v => !v.h[k]), fast = Math.min(...own.map(v => v.s[k] || 1e9));
        tabs.replaceChildren(...qs.map((x, i) => h('button', { type: 'button', role: 'tab', 'aria-selected': String(i === k), 'aria-pressed': String(i === k), onclick: () => { k = i; Sound.tap(); show(); body.scrollTop = 0; } }, `${i + 1}번`)));
        body.replaceChildren(h('div', { class: 'race-q' }, h('h3', {}, p.title), ...p.text.map(t => h('p', {}, rich(t)))), ...list.map(x => {
          const mine = x.by.some(v => v.me), to = x.by.filter(v => !v.bot), time = x.by.map(v => `${R.took(v.s[k] || 1)}${MARK[v.h[k]] ? `, ${MARK[v.h[k]]}` : ''}`);
          return h('article', { class: 'px' + (mine ? ' mine' : '') }, h('header', {}, h('div', { class: 'faces' }, x.by.slice(0, 4).map(v => Folk.bust(v.a, v.l))), h('div', {}, h('b', {}, x.by.map(v => v.me ? '나' : v.n).join(', ')), h('small', {}, time.join(' / '))), h('div', { class: 'marks' }, list.length > 1 && R.rows(x.c) === least ? h('em', {}, '가장 짧아요') : '', own.length > 1 && x.by.some(v => v.s[k] === fast && !v.h[k]) ? h('em', {}, '가장 빨라요') : '')), paper(mine ? x.c : Say.code(x.c)), to.length ? h('div', { class: 'sticks' }, to.map(v => praise(v, to.length > 1))) : '');
        }), list.some(x => R.same(x.c) === R.same(p.answer)) ? '' : h('article', { class: 'px' }, h('header', {}, h('div', { class: 'faces' }, Folk.bust('beaver', null)), h('div', {}, h('b', {}, '비버가 쓴 답'), h('small', {}, '이렇게도 쓸 수 있어요'))), paper(p.answer)));
      }
      dlg = { draw: show, d }; show();
    }

    const pulse = setInterval(() => { if (left) return; if (!ended) { if (ui.started && main.classList.contains('hold')) { hold(false); focus(); } if (at < N) stuck(); stream(); } draw(); }, 500);
    return {
      nodes: [el], ownClock: true, people, compare, everyone, get at() { return at; }, get qs() { return qs; }, get editor() { return ed; },
      tick(host) {
        const all = Math.round((now.end - st.at) / 1000), s = Math.max(0, Math.ceil((now.end - X.time()) / 1000)); ui.clock(R.mmss(Math.min(s, all))); ui.side(at < N ? `${at + 1} / ${N}번째` : '도착');
        /* 한 사람이 다 풀면 남은 시간을 줄인다 */
        if (host && !now.rush && now.ph === 'play' && ui.started && X.list().length > 1 && everyone().some(v => !v.bot && v.d >= N) && now.end - X.time() > 90000) X.set({ rush: 1, end: X.time() + 90000 });
      },
      state(s) { const was = now; now = s; if (s.rush && !was.rush && s.ph === 'play' && at < N) { ui.call('이제 90초 남았어요!', true, 2600); Sound.met(1); } },
      come, /* 새로 고치거나 잠깐 끊긴 것일 수 있으니, 다 못 풀고 나간 사람은 조금 기다려 준다 */ gone(id) { if ((last.get(id) ?? N) < N) gone.set(id, Date.now() + 12000); draw(); },
      thing(k, v, by) {
        if (!v || by === X.id || !/^[kc][a-z0-9]{11}$/.test(k) || !by.startsWith(k.slice(1))) return; const o = Party.safe(v), list = a => Array.isArray(a) ? a.slice(0, N) : []; if (o.n !== st.no) return;
        if (k[0] === 'c') { drafts.set(by, { n: o.n, q: o.q | 0, t: String(o.t || '').slice(0, 1500) }); draw(); return; }
        sheets.set(by, { n: o.n, c: list(o.c).map(c => String(c).slice(0, 900)), s: list(o.s).map(x => clamp(Math.round(x) || 1, 1, 9e4)), h: list(o.h).map(x => /^[phs]$/.test(x) ? x : '') }); if (dlg) dlg.draw();
      },
      enter() {
        if (!back()) began = Math.max(st.at, X.time()); if (!X.solo) X.R.own.push(`live/${X.code}/o/k${my11}`, `live/${X.code}/o/c${my11}`); X.mine({ no: st.no, d: at, pts, t: doneAt }, true); for (const [, v] of X.R.m) heard.set(v.id, v.k); for (const [k, o] of X.R.o) this.thing(k, o.v, o.by); if (codes.length) sheet();
        hold(!ui.started); if (at >= N) state = 'z'; problem(); draw(true); raf = requestAnimationFrame(frame);
      },
      leave() { left = true; clearInterval(pulse); clearTimeout(later); cancelAnimationFrame(raf); if (dlg) dlg.d.close(); },
      end() { ended = true; endAt = Math.min(X.time(), now.over || X.time()); if (ed) ed.ta.blur(); hold(true); sheet(); if (!X.solo && sentCode) X.R.drop('c' + my11); try { sessionStorage.removeItem(KEEP); } catch { /* 막힌 곳 */ } },
      /* 사람이 모두 도착하면 주민을 기다리지 않고 끝낸다 */
      done: () => X.time() > now.end || (everyone().filter(v => !v.bot).every(v => v.d >= N) && ![...gone.values()].some(t => t > Date.now())),
      board: () => everyone().map(v => ({ id: v.id, n: v.n, a: v.a, me: v.me, v: v.pts, sub: `${v.d}문제${v.t ? `, ${R.took(v.t)}` : ''}` })),
      after: () => h('div', { class: 'go' }, h('button', { class: 'btn plain px', type: 'button', onclick: compare }, '서로의 코드 보기'))
    };
  }
});
