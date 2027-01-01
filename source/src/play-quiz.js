/* ═══════════════════════════════════════════════════════════
   5-17. 퀴즈 운동장: 답이라고 생각하는 칸으로 달려가서 선다
   live/{방}/o/q = 지금 문제. 방장의 화면이 배운 층에서 뽑아 보낸다. 채점은 저마다 자기 자리로 한다
   ═══════════════════════════════════════════════════════════ */
Party.add('quiz', {
  name: '퀴즈 운동장', say: '코드를 읽고 답이 적힌 칸으로 달려가세요.', how: '답을 눌러도 그 칸으로 가요. 빨리 고르고 연달아 맞히면 점수가 더 높아요.', fill: 5, need: 2, ready: 3600,
  art(q, g, t) { q.r(0, 0, 96, 44, '#e6cf9c'); const C = Arenas.COLORS, on = (t >> 4) % 4; C.forEach((c, i) => { q.box(3 + i * 23, 8, 21, 28, i === on && t % 16 > 9 ? ['#fff2a8', '#ffd44d', '#ffffff'] : [c[0], c[1], c[2]]); q.txt(String(i + 1), 3 + i * 23, 15, '#fffdf6', { align: 'center', w: 21, bold: true }); }); ['beaver', 'rabbit', 'dog'].forEach((k, i) => { const x = 14 + ((on + (i ? i : 0)) % 4) * 23 - (i - 1) * 4; Folk.draw(g, k, x, 38 - i * 3, { dir: 1, step: t % 16 < 7 ? 1 + t % 2 : 0 }); }); },
  LEVELS: { easy: ['처음', () => 6], ours: ['모두 배운 데까지', X => clamp(Math.min(...X.list().map(v => v.f || 0)), 4, 30)], all: ['30층까지', () => 30] },
  opts(X, st, host) { const k = (st.opt || {}).lv || 'ours', L = this.LEVELS; return h('div', {}, h('p', { class: 'label' }, `문제 범위: 1층부터 ${L[k][1](X)}층까지`), h('div', { class: 'seg small', role: 'group', 'aria-label': '문제 범위' }, Object.entries(L).map(([id, [n]]) => h('button', { type: 'button', 'aria-pressed': String(id === k), disabled: !host && id !== k, onclick: () => { if (host) { Sound.tap(); X.set({ opt: { ...st.opt, lv: id } }); } } }, n)))); },
  open({ X, opt }) { return { total: 8, upto: this.LEVELS[opt.lv || 'ours'][1](X) }; },
  /* 화면에 다 들어가는 크기의 문제만 쓴다 */
  make(upto, used) {
    const pool = FLOORS.slice(0, upto).filter(F => !F.web), fits = q => q && q.options.length >= 2 && q.options.length <= 4 && q.options.every(o => String(o).length <= 46 && String(o).split('\n').length <= 4) && (!q.code || (q.code.split('\n').length <= 9 && q.code.split('\n').every(l => l.length <= 42)));
    for (let i = 0; i < 60; i++) { const F = dice.pick(pool), kind = dice.pick(['quiz', 'quiz', 'quiz', 'blank', 'card']), q = Quiz.make(F, kind, pool); if (!fits(q) || used.has(q.code || q.right)) continue; used.add(q.code || q.right); return { ask: q.ask, hint: q.hint || '', code: q.code || '', lang: q.lang || '', show: q.show || null, full: q.full || '', options: q.options, right: q.options.indexOf(q.right), prose: !!q.prose, blank: q.kind === 'blank', f: F.id, no: q.no }; } return null;
  },
  play(X, st, ui) {
    const G = this, used = new Set(), wrong = []; let q = null, graded = -1, ended = false, pts = 0, streak = 0, right = 0, spotAt = 0, spot = -1, zones = [], last = -1, rang = -1;
    const panel = h('section', { class: 'quiz-panel' }), shut = () => q && X.time() > q.end, zoneOf = p => zones.findIndex(([x, y, w2, h2]) => p.x > x && p.x < x + w2 && p.y > y && p.y < y + h2 + 2), ready = () => q && X.time() >= q.at;
    const goTo = i => { const z = zones[i]; if (!z || shut()) return; Sound.tap(); w.walkTo(z[0] + 14 + Math.random() * (z[2] - 28), z[1] + 46 + Math.random() * (z[3] - 60)); };
    const A = makeArena(X, st, ui, {
      map: Arenas.get('field'), chips: [['말하기', 'say("|");'], ['1번으로', 'answer(1);'], ['아무거나', 'answer(random(1, options().length));'], ['춤', 'dance();']], tips: [[Touch.on ? '답 누르기' : '1, 2, 3, 4', '그 칸으로 달려가기']],
      place: { label: '퀴즈 운동장. 답이 적힌 칸으로 가세요', onKeyFirst: (k, e) => { const m = /^(?:Digit|Numpad)([1-4])$/.exec(k); if (!m) return false; e.preventDefault(); goTo(m[1] - 1); return true; }, onTap: (x, y) => { const i = zones.findIndex(([a, b, c, d]) => x > a && x < a + c && y > b && y < b + d); if (i < 0) return false; if (!shut()) { w.walkTo(x, y); w.puff('ring', x, y); } return true; }, under: (g, b) => floor(g, b), over: (g, b) => marks(b), help: [['퀴즈 운동장에서 쓰는 말', [['answer(2);', '2번 칸으로 가기'], ['options()', '보기 글자들 (배열)'], ['question()', '문제의 코드'], ['timeLeft()', '남은 시간 (초)']]]] },
      words: ({ emit, wrong: bad }) => ({ answer: n => { const i = Math.round(Number(n)); if (!(i >= 1 && i <= 4)) bad('몇 번 칸인지 숫자로 적어 주세요.', '[[answer(2);]]처럼 써 보세요.'); emit('answer', [i - 1]); }, options: () => q ? q.options.map(String) : [], question: () => q ? q.full || q.code : '', timeLeft: () => q ? Math.max(0, Math.ceil((q.end - X.time()) / 1000)) : 0 }),
      step: dt => step(dt), botOut: p => [(p.G ||= { pts: 0 }).pts || 0], botIn: (p, [v]) => { (p.G ||= {}).pts = +v || 0; }
    }), { w, me, people, bots } = A; w.jobs = { answer: (a, i) => { goTo(i); return 120; } };
    zones = A.map.zones(4);

    /* ── 문제 보내기 (방장) ── */
    function send(i) { const Q = G.make(st.upto || 6, used); if (!Q) { st.total = i; return; } const at = X.time() + 700, ms = 13000 + Math.min(6000, (Q.code ? Q.code.split('\n').length : 1) * 900 + Q.options.join('').length * 20); const v = { ...Q, n: st.no, i, at, end: at + ms, next: at + ms + 5600 }; X.R.put('q', v); take(v); }
    function take(v) {
      if (!v || v.n !== st.no || !Array.isArray(v.options) || (q && v.i <= q.i)) return; q = { ...v, options: v.options.slice(0, 4).map(o => String(o).slice(0, 120)) }; used.add(q.code || q.options[q.right]); zones = A.map.zones(q.options.length); spot = -1; rang = -1; if (X.time() > v.end) graded = v.i; /* 답이 나온 뒤에 들어온 사람은 다음 문제부터 */ draw(); Sound.met(q.i % 6);
      for (const p of bots) { p.plan = null; p.tint = ''; } if (q.i && me.y < 268) { const [x, y] = A.spawn(X.id); me.path = []; w.walkTo(x, y); }
    }
    /* ── 문제판 ── */
    const code = () => { if (!q.code) return ''; const p = paper(q.code, q.lang || undefined); if (q.blank) for (const s of p.querySelectorAll('span')) if (s.textContent === '____') { s.textContent = shut() ? q.options[q.right] : '?'; s.className = 'hole' + (shut() ? ' found' : ''); } return p; };
    function draw() {
      const end = shut(), mine = zoneOf(me); panel.replaceChildren(h('h2', {}, h('i', {}, `${q.i + 1} / ${st.total}`), q.ask), h('div', { class: 'quiz-body' }, h('div', { class: 'quiz-q' }, q.hint ? h('p', { class: 'clue px' }, q.hint) : '', q.show ? h('div', { class: 'console px' }, q.show.slice(0, 5).map(t => h('p', {}, h('i', {}), h('span', {}, t === '' ? '(빈 글자)' : t)))) : '', code()), h('div', { class: 'answers' + (q.prose ? ' prose' : '') }, q.options.map((o, i) => h('button', { type: 'button', class: (end ? (i === q.right ? 'right' : 'no') : '') + (i === mine ? ' here' : ''), style: `--c:${Arenas.COLORS[i][0]};--d:${Arenas.COLORS[i][1]}`, onclick: () => goTo(i) }, h('i', {}, String(i + 1)), h('span', {}, o))))));
    }
    function step(dt) {
      A.lock(!ui.started || ended); w.pace = 1.15; if (!q) return; const now = X.time(), z = zoneOf(me); if (z !== spot && !shut()) { spot = z; spotAt = now; }
      if (z !== last) { last = z; panel.querySelectorAll('.answers button').forEach((b, i) => b.classList.toggle('here', i === z)); }
      const s = Math.ceil((q.end - now) / 1000); if (s !== rang && s <= 3 && s > 0) { rang = s; Sound.tap(); } if (shut() && graded < q.i) grade(z); if (A.host && ui.started && !ended) mind(dt);
    }
    /* 시간이 끝난 순간에 서 있던 칸이 내 답이다 */
    function grade(z) {
      graded = q.i; const ok = z === q.right; if (ok) { right++; streak++; const early = clamp(Math.floor((q.end - spotAt) / (q.end - q.at) * 6), 0, 5), add = 10 + early + Math.min(5, streak - 1); pts += add; Sound.brick(); w.mood(me, '별'); w.gesture(me, 'dance', 1500); w.share({ e: 'dance' }); Fx.burst(w.at(me.x, me.y - 10), 14, ['별']); ui.call(`맞았어요! +${add}${streak > 1 ? ` (${streak}번 연속)` : ''}`); }
      else { streak = 0; Sound.oops(); if (q.f && Store.d.floors[q.f]) { Store.d.miss ||= {}; Store.d.miss[q.f] = (Store.d.miss[q.f] || 0) + 1; } wrong.push({ q, z }); ui.call(z < 0 ? '칸 안에 들어가야 해요' : `답은 ${q.right + 1}번이에요`, false, 3200); if (z >= 0) { w.gesture(me, 'ouch', 700); w.shake(300); Touch.buzz(30); setTimeout(() => { if (w.left || ended) return; const [x, y] = A.spawn(X.id); w.puff('ring', me.x, me.y); me.x = x; me.y = y; w.gesture(me, 'jump', 460); Sound.pop(); }, 1500); } }
      X.mine({ no: st.no, pts, ok: right }); draw(); for (const p of bots) if (!p.net) { const k = zoneOf(p), B = p.G ||= { pts: 0 }; if (k === q.right) { B.pts = (B.pts || 0) + 11 + dice.int(0, 4); w.gesture(p, 'dance', 1500); w.mood(p, '별'); } else { w.gesture(p, 'ouch', 700); setTimeout(() => { if (w.left || p.net) return; const [x, y] = A.spawn(p.id); p.x = x; p.y = y; p.path = []; w.gesture(p, 'jump', 460); }, 1500); } }
    }
    /* 주민들도 생각하고 달려간다. 가끔은 마음을 바꾼다 */
    function mind() {
      const now = X.time(); if (shut()) return; for (const p of bots) { const n = q.options.length; if (!p.plan) { const knows = Math.random() < 0.6, a = knows ? q.right : dice.int(0, n - 1), b = Math.random() < 0.25 ? dice.int(0, n - 1) : -1, len = q.end - q.at; p.plan = { a, b, t1: q.at + len * (0.15 + Math.random() * 0.45), t2: q.at + len * 0.72, went: 0 }; } const to = i => { const z = zones[i]; A.head(p, z[0] + 12 + Math.random() * (z[2] - 24), z[1] + 30 + Math.random() * (z[3] - 40), 66 + Math.random() * 30); }, P2 = p.plan; if (!P2.went && now > (P2.b >= 0 ? P2.t1 * 0.5 + q.at * 0.5 : P2.t1)) { P2.went = 1; to(P2.b >= 0 ? P2.b : P2.a); } if (P2.went === 1 && P2.b >= 0 && now > P2.t2) { P2.went = 2; w.mood(p, '느낌표'); to(P2.a); } }
    }
    /* 바닥의 칸. 답이 나오면 틀린 칸은 꺼진다 */
    function floor(g, b) {
      const end = shut(), k = end ? clamp((X.time() - q.end) / 500, 0, 1) : 0; zones.forEach(([x, y, w2, h2], i) => { const [m, d, l] = Arenas.COLORS[i], on = q && i < q.options.length; if (!on) return; if (end && i !== q.right) { b.r(x, y, w2, h2, '#8a6d45'); const s = Math.round(k * 8); b.r(x + 2, y + 2, w2 - 4, h2 - 4, '#3a2c22'); b.r(x + 2, y + 2, w2 - 4, 4 + s, '#5b4633'); b.r(x + 6, y + 10 + s, w2 - 12, h2 - 16 - s, '#241b18'); return; } const lit = end && (w.t >> 1) % 2; b.r(x, y, w2, h2, d); b.r(x + 2, y + 2, w2 - 4, h2 - 5, lit ? l : m); b.r(x + 2, y + 2, w2 - 4, 2, l); b.a(0.16, () => { for (let j = 0; j < h2 - 8; j += 16) b.r(x + 2, y + 6 + j, w2 - 4, 8, '#fff'); }); g.save(); g.translate(x + w2 / 2, y + h2 / 2 - 24); g.scale(3, 3); b.a(0.92, () => { g.fillStyle = '#fffdf6'; g.font = 'bold 12px Galmuri11, sans-serif'; g.textAlign = 'center'; g.fillText(String(i + 1), 0, 11); g.textAlign = 'left'; }); g.restore(); });
    }
    const marks = b => { if (q && shut()) { const [x, y, w2] = zones[q.right]; for (let i = 0; i < 5; i++) b.icon('별', x + 8 + i * (w2 - 24) / 4, y - 12 - ((w.t + i * 3) >> 1) % 5); } };
    return {
      nodes: [...A.nodes, panel], w, arena: A, ownClock: true, get q() { return q; }, goTo, come: A.come, gone: A.gone, thing(k, v, by) { if (k === 'q') { if (by !== X.id || !q) take(Party.safe(v)); } else A.thing(k, v, by); },
      tick(host) { A.tick(); if (q) { const s = Math.max(0, Math.ceil((q.end - X.time()) / 1000)); ui.clock(shut() ? '정답' : `${s}초`); panel.classList.toggle('hurry', s <= 4 && !shut()); } else ui.clock(''); ui.side(`${right}개 맞힘`); if (host && st.ph === 'play' && ui.started && !ended) { if (!q) send(0); else if (X.time() > q.next && q.i + 1 < st.total) send(q.i + 1); } },
      enter() { X.mine({ no: st.no, pts: 0, ok: 0 }, true); panel.replaceChildren(h('h2', {}, '곧 첫 문제가 나와요'), h('div', { class: 'quiz-body' }, h('p', {}, '코드를 잘 읽고, 답이 적힌 색깔 칸으로 달려가세요.'))); w.enter(); const o = X.R.o.get('q'); if (o) take(Party.safe(o.v)); }, leave: () => w.leave(),
      end() { ended = true; w.halt(); A.lock(true); people.forEach(p => w.gesture(p, 'dance', 4000)); panel.hidden = true; if (wrong.length) Store.save(); }, done: () => q && q.i + 1 >= st.total && X.time() > q.end + 4200,
      board: () => A.everyone().map(v => ({ id: v.id, n: v.n, a: v.a, me: v.me, v: v.me ? pts : v.g.pts || 0, sub: '' })),
      after: () => wrong.length ? h('details', { class: 'fold wrongs' }, h('summary', {}, h('b', {}, `헷갈린 문제 ${wrong.length}개 다시 보기`)), wrong.map(({ q: x }) => h('div', {}, h('p', {}, h('b', {}, x.ask), x.hint ? ` ${x.hint}` : ''), x.code ? paper(x.full || x.code, x.lang || undefined) : '', h('p', {}, '답: ', h('code', {}, x.options[x.right])), x.code && !x.prose ? Quiz.reads(x.full || x.code, x.lang || undefined) : '', x.no ? h('p', {}, h('a', { href: '#floor-' + x.no }, `${x.no}층에서 배운 거예요`)) : ''))) : h('p', {}, '모두 맞혔어요!')
    };
  }
});
