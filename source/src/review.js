/* ═══════════════════════════════════════════════════════════
   5-7. 복습
   Quiz    문제를 만든다: 결과 맞히기, 카드 떠올리기, 빈칸 채우기(내가 쓴 코드에서), 직접 쓰기
   Review  하루 몇 문제, 어느 층부터 어느 층까지, 무엇으로 복습할지 정하고 날마다 기록한다
     Store.d.set.rev   설정
     Store.d.rev[날짜] = { n: 푼 문제, good: 맞힌 문제, w: 그날 목표 }
     Store.d.miss[층]  틀린 횟수
   ═══════════════════════════════════════════════════════════ */
const Quiz = (() => {
  const say = R => R.error ? '에러' : (R.outs || []).map(o => o.text).join('\n') || '아무것도 안 나옴';
  /* 길게 돌거나 끝나지 않는 코드도 화면을 멈추지 않게 짧게만 돌려 본다 */
  const quick = src => { const clock = World.fakeClock(), R = Engine.run(src, { maxSteps: 4000, maxTrace: 0, timers: clock }); if (!R.error) clock.tick(5000); return R; };

  function result(F) {
    const q = F.quiz(dice), R = q.right ? null : World.exec({}, q.code, { maxTrace: 0 }); if (R) R.clock.tick(5000);
    const right = R ? say(R) : q.right, wrong = [...new Set(q.wrong)].filter(x => x !== right).slice(0, 3); if (!wrong.length) return null;
    return { kind: 'quiz', ask: q.ask || '이 코드를 실행하면 무엇이 나올까요?', code: q.code, lang: q.lang, right, options: dice.mix([right, ...wrong]), out: !!R };
  }
  /* 카드: 모양을 보고 하는 일을, 하는 일을 보고 모양을 떠올린다 */
  const usable = id => CARDS[id] && !/^work/.test(id);
  function card(F, pool) {
    const ids = F.cards.filter(usable); if (!ids.length) return null; const id = dice.pick(ids), c = CARDS[id];
    const near = x => Math.abs(floorNo(cardFloor(x)) - floorNo(F)), others = dice.mix([...new Set(pool.flatMap(X => X.cards))].filter(x => usable(x) && x !== id && CARDS[x][0] !== c[0] && CARDS[x][1] !== c[1])).sort((a, b) => near(a) - near(b)).slice(0, 6); if (others.length < 2) return null;
    const name = dice.int(0, 1) ? 0 : 1, rest = dice.mix(others).slice(0, 3).map(x => CARDS[x][name]);
    return { kind: 'card', id, ask: name ? `‘${c[0]}’ 카드가 하는 일은 무엇일까요?` : '이럴 때 꺼내 쓰는 카드는 무엇일까요?', hint: name ? '' : c[1], right: c[name], options: dice.mix([c[name], ...rest]), prose: !!name };
  }
  /* 빈칸: 통과한 내 코드에서 한 조각을 가린다. 다른 답을 넣어도 똑같이 나오면 보기에서 뺀다 */
  const KIN = [['<', '>', '<=', '>=', '===', '!=='], ['+', '-', '*', '/', '%'], ['+=', '-=', '*=', '='], ['&&', '||'], ['++', '--'], ['if', 'while', 'for', 'function'], ['else', 'if', 'return'], ['return', 'const', 'if'], ['of', 'in', '='], ['push', 'pop', 'shift', 'unshift', 'includes', 'join'], ['map', 'filter', 'push', 'includes'], ['length', 'push', 'log'], ['floor', 'random', 'max', 'log'], ['log', 'push', 'floor']];
  const jsSteps = F => F.web || F.dom || F.music ? [] : F.steps.map((s, i) => ({ s, i })).filter(({ s }) => !s.dom && /^(code|fix|order)$/.test(s.kind));
  function blank(F) {
    const own = Store.d.code[F.id] || {};
    for (const { s, i } of dice.mix(jsSteps(F))) {
      const src = String(own[i] || (s.kind === 'order' ? s.lines.join('\n') : s.answer) || '').trim(); if (!src || src.split('\n').length > 15 || /Math\.random|setTimeout|setInterval/.test(src)) continue;
      const R = quick(src), right = say(R); if (R.error || !(R.outs || []).length || R.outs.length > 12) continue;
      const toks = Engine.tokenize(src).filter(t => !/ws|com/.test(t.t)).map(t => ({ ...t, x: src.slice(t.s, t.e) })), names = [...new Set(toks.filter((t, k) => t.t === 'id' && toks[k - 1] && /^(let|const|,|\()$/.test(toks[k - 1].x)).map(t => t.x))];
      const kinOf = (t, k) => {
        if (t.t === 'num') { const n = Number(t.x); return Number.isInteger(n) ? dice.mix([...new Set([n + 1, n - 1, n + 2, n * 2, n + 10])].filter(v => v >= 0 && v !== n)).map(String) : []; }
        if (t.t === 'id' && names.includes(t.x) && !/^(let|const|function)$/.test((toks[k - 1] || {}).x)) return dice.mix([`"${t.x}"`, ...names.filter(x => x !== t.x)]);
        return dice.mix((KIN.find(a => a.includes(t.x)) || []).filter(x => x !== t.x));
      };
      let tried = 0;
      for (const [t, k] of dice.mix(toks.map((t, k) => [t, k]))) {
        const kin = kinOf(t, k); if (kin.length < (/^(&&|\|\||\+\+|--)$/.test(t.x) ? 1 : 2)) continue; if (++tried > 7) break;
        const wrong = []; for (const x of kin) { if (wrong.length >= 3) break; if (say(quick(src.slice(0, t.s) + x + src.slice(t.e))) !== right) wrong.push(x); } if (!wrong.length || (kin.length > 1 && wrong.length < 2)) continue;
        return { kind: 'blank', ask: '이렇게 나오게 하려면 빈칸에 무엇이 들어갈까요?', own: !!own[i], show: right.split('\n'), code: src.slice(0, t.s) + '____' + src.slice(t.e), full: src, at: [t.s, t.e], right: t.x, options: dice.mix([t.x, ...wrong]) };
      }
    }
    return null;
  }
  /* 직접 쓰기: 예전에 통과한 미션을 빈 화면에서 다시 */
  function write(F) {
    const own = Store.d.code[F.id] || {}, list = jsSteps(F).filter(({ s }) => s.kind === 'code' && s.goals && s.goals.length); if (!list.length) return null; const { s, i } = dice.pick(list);
    return { kind: 'write', ask: s.title, step: { ...s, start: s.prev ? own[i - 1] || F.steps[i - 1].answer : typeof s.code === 'function' ? s.code({ code: k => own[k] }) : s.code || '' }, i };
  }
  const MAKE = { quiz: result, card, blank, write };
  /* 고른 종류로 만들 수 없는 층이면 되는 종류로 바꿔 만든다 */
  function make(F, kind, pool = FLOORS.filter(X => Store.floor(X.id))) { for (const k of [kind, 'quiz', 'card']) { let q = null; try { q = MAKE[k](F, pool); } catch { /* 이 층에서는 못 만듦 */ } if (q) return { ...q, F, no: floorNo(F) }; } return null; }

  /* 코드를 한 줄씩 우리말로 */
  const reads = (src, lang) => { const rows = Reader.read(src, lang || 'js'), lines = src.split('\n'); return rows.length ? h('details', { class: 'fold', open: true }, h('summary', {}, h('b', {}, '한 줄씩 읽어 보기')), h('ol', { class: 'reads' }, rows.map(r => h('li', {}, h('i', {}, String(r.line)), paintLines(lines[r.line - 1], 1, lang)[0], h('p', {}, rich(r.say)))))) : ''; };
  const shot = lines => h('div', { class: 'console px' }, lines.map(t => h('p', {}, h('i', {}), h('span', {}, t === '' ? '(빈 글자)' : t))));
  const holed = (code, text, cls) => { const p = paper(code); for (const s of p.querySelectorAll('span')) if (s.textContent === '____') { s.textContent = text; s.className = 'hole ' + (cls || ''); } return p; };

  /* 문제 하나를 화면으로. 답을 고르면 done(맞았는지)을 한 번 부르고, 다음 단추는 next를 부른다 */
  function card2({ q, done, next, last, word = ['다음 문제', '마치기'] }) {
    const after = h('div', { class: 'after', 'aria-live': 'polite' }), box = h('div', { class: 'quiz' }, h('h2', { class: 'ask' }, q.ask)); let stop = () => {};
    const end = (ok, ...more) => {
      done(ok); if (ok) Sound.brick(); else Sound.oops(); const b = h('button', { class: 'btn px', type: 'button', onclick: next }, word[last ? 1 : 0]);
      after.replaceChildren(h('div', { class: 'note px' + (ok ? ' pass' : '') }, h('h2', {}, ok ? dice.pick(['맞았어요.', '잘 기억하고 있어요.', '튼튼해요.']) : '괜찮아요. 다시 떠올린 것만으로도 오래 남아요.'), ...more, ok ? '' : h('p', {}, h('a', { href: '#floor-' + q.no }, `${q.no}층 ${q.F.name} 다시 보기`)), b)); if (ok) Fx.burst(b, 12); b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
    };
    if (q.kind === 'write') { const w = writeBox(q, end); box.append(...w.el, after); stop = w.stop; return { el: box, stop }; }
    if (q.hint) box.append(h('p', { class: 'clue px' }, q.hint)); if (q.show) box.append(shot(q.show));
    const code = q.code ? (q.kind === 'blank' ? holed(q.code, '?') : paper(q.code, q.lang)) : null; if (code) box.append(code); if (q.own) box.append(h('p', { class: 'small-print' }, '예전에 내가 쓴 코드예요.'));
    const pick = h('div', { class: 'pick' + (q.prose ? ' prose' : '') + (q.kind === 'blank' ? ' tiles' : '') }, q.options.map(o => h('button', { type: 'button', class: 'px', onclick: e => {
      const ok = o === q.right; [...pick.children].forEach((b, j) => { b.disabled = true; if (q.options[j] === q.right) { b.classList.add('right'); b.append(h('em', {}, ok ? '맞았어요' : q.out ? '이게 나와요' : '이게 답이에요')); } }); if (!ok) { e.currentTarget.classList.add('wrong'); e.currentTarget.append(h('em', {}, '내가 고른 답')); }
      if (code && q.kind === 'blank') code.replaceWith(holed(q.code, q.right, 'found')); const c = q.id && CARDS[q.id];
      end(ok, c ? h('div', { class: 'recall' }, h('p', { class: 'code-name' }, c[0]), h('p', {}, c[1]), paper(c[2], c[3])) : '', !ok && q.kind !== 'card' && q.code ? reads(q.full || q.code, q.lang) : '');
    } }, o)));
    box.append(pick, after); return { el: box, stop };
  }
  function writeBox(q, end) {
    const s = q.step, own = (Store.d.code[q.F.id] || {})[q.i]; let peeked = false, tries = 0, over = false, clock = null; const note = h('div', { 'aria-live': 'polite' }), cons = h('div', { class: 'console px', role: 'log', 'aria-label': '출력' }, h('p', { class: 'empty' }, '실행하면 출력이 여기에 나와요.'));
    const goals = (s.goals || []).map(g => h('li', {}, h('span', { class: 'tick' }), h('div', {}, rich(g.t)))), ed = makeEditor({ value: s.start, min: 7, label: '코드 편집기', onRun: () => run(), onInput: () => { ed.clear(); note.replaceChildren(); } });
    function run() {
      if (over) return; Store.d.stats.runs++; note.replaceChildren(); ed.clear(); if (clock) clock.stop(); clock = World.fakeClock(); const R = World.exec(s, ed.value, { maxTrace: 0, clock }); R.src ??= ed.value; if (!R.error) clock.tick(5000);
      cons.replaceChildren(...(R.outs.length ? R.outs.slice(0, 80).map(o => h('p', {}, h('i', {}, String(o.line || '')), h('span', {}, o.text === '' ? '(빈 글자)' : o.text))) : [h('p', { class: 'empty' }, '출력된 것이 없어요.')]));
      if (R.error) { tries++; Sound.oops(); ed.mark(R.error.line, '', 'err'); note.replaceChildren(h('div', { class: 'note err px' }, h('h2', {}, `${R.error.line}번째 줄에서 멈췄어요`), h('p', {}, rich(R.error.ko)), h('p', {}, rich(R.error.tip || '')))); return; }
      const { goals: got, pass } = World.judgeAll(s, R); got.forEach((g, k) => { goals[k].classList.toggle('met', g.ok); goals[k].classList.toggle('unmet', !g.ok); });
      if (pass) { over = true; bar.remove(); end(!peeked, h('p', {}, peeked ? '정답을 보고 썼으니 나중에 한 번 더 물어볼게요.' : '빈 화면에서 다시 써냈어요.')); return; }
      tries++; Sound.oops(); const miss = got.find(g => !g.ok); note.replaceChildren(h('div', { class: 'note px' }, h('h2', {}, '아직이에요.'), miss && miss.why ? h('p', {}, rich(miss.why)) : '', tries > 1 ? Guide.calmly(q.no) : ''));
    }
    const look = h('button', { class: 'link', type: 'button', onclick: () => { peeked = true; look.replaceWith(h('span', { class: 'small-print' }, '보면서 따라 써도 좋아요.')); bar.after(paper(own || s.answer)); } }, own ? '예전에 쓴 코드 보기' : '정답 코드 보기');
    const bar = h('div', { class: 'runbar' }, h('button', { class: 'btn px', type: 'button', onclick: run }, svg('play'), '실행'), look);
    return { el: [...Guide.tell(q.F, q.i, s, { no: q.no }), s.list ? h('ul', { class: 'todo' }, s.list.map(t => h('li', {}, rich(t)))) : '', s.show ? shot(s.show) : '', h('ol', { class: 'goals', 'aria-label': '통과 조건' }, goals), ed.el, bar, note, cons].filter(Boolean), stop() { if (clock) clock.stop(); } };
  }
  return { make, box: card2, reads };
})();

const Review = (() => {
  const KINDS = { quiz: ['결과 맞히기', '코드를 보고 무엇이 나올지 골라요'], card: ['카드 떠올리기', '무엇을 하는 카드인지 떠올려요'], blank: ['빈칸 채우기', '내가 쓴 코드에서 빠진 곳을 채워요'], write: ['직접 쓰기', '예전 미션을 빈 화면에서 다시 써요'] };
  const ORDER = { due: ['잊을 때 된 층부터', '금이 간 층을 먼저, 그다음은 오래 안 본 층을 물어봐요.'], line: ['차례로 이어서', '아래층부터 한 층씩 차례로 가고, 내일은 오늘 멈춘 곳에서 이어 가요.'], miss: ['자주 틀린 층부터', '그동안 많이 틀린 층을 먼저 물어봐요.'], mix: ['골고루 섞어서', '고른 층에서 아무 데나 골라 물어봐요.'] };
  const conf = () => { const c = { n: 10, from: 1, to: 0, kinds: ['quiz', 'card', 'blank'], order: 'due', at: 0, ...(Store.d.set.rev || {}) }; c.kinds = c.kinds.filter(k => KINDS[k]); if (!c.kinds.length) c.kinds = ['quiz']; return c; };
  const put = o => { Store.d.set.rev = { ...conf(), ...o }; Store.save(); };
  /* 복습할 층: 지은 층 가운데 고른 범위 안에 있는 것 */
  const floors = (c = conf()) => FLOORS.filter((F, i) => Store.floor(F.id) && i + 1 >= c.from && (!c.to || i + 1 <= c.to));
  const today = () => (Store.d.rev || {})[dayKey()] || { n: 0, good: 0 }, isDone = (k, v) => v && v.n >= (v.w || 1);
  const wins = () => Object.entries(Store.d.rev || {}).filter(([k, v]) => isDone(k, v)).length, total = () => Object.values(Store.d.rev || {}).reduce((a, v) => a + (v.n || 0), 0);
  /* 오늘 물어볼 층을 차례대로 */
  function queue(n, c = conf()) {
    const all = floors(c); if (!all.length) return []; const due = F => Store.floor(F.id).due || 0, miss = F => (Store.d.miss || {})[F.id] || 0; let list = dice.mix(all);
    if (c.order === 'due') list.sort((a, b) => due(a) - due(b)); if (c.order === 'miss') list.sort((a, b) => miss(b) - miss(a) || due(a) - due(b));
    if (c.order === 'line') { const k = all.findIndex(F => floorNo(F) > (c.at || 0)), from = k < 0 ? 0 : k; list = [...all.slice(from), ...all.slice(0, from)]; }
    return Array.from({ length: n }, (_, i) => list[i % list.length]);
  }
  /* 종류를 고르게 나눈다. 직접 쓰기는 오래 걸리니까 다섯에 하나쯤만, 맨 뒤에 */
  function plan(n, c = conf()) { const list = queue(n, c), easy = c.kinds.filter(k => k !== 'write'), hard = c.kinds.includes('write') ? (easy.length ? Math.max(1, Math.round(n / 5)) : n) : 0; const kinds = []; for (let i = 0; i < n; i++) kinds.push(i >= n - hard ? 'write' : easy[i % easy.length]); const a = kinds.slice(0, n - hard); return list.map((F, i) => ({ F, kind: i < a.length ? a[i] : 'write' })); }
  function mark(F, ok, first) {
    if (first) { const k = dayKey(), r = Store.d.rev ||= {}, v = r[k] ||= { n: 0, good: 0 }, was = isDone(k, v); v.n++; if (ok) { v.good++; Pets.gain('review'); } v.w = conf().n; const keys = Object.keys(r).sort(); while (keys.length > 200) delete r[keys.shift()]; if (!was && isDone(k, v)) { award('rev1'); if (wins() >= 7) award('rev7'); } if (total() >= 200) award('rev200'); if (!ok) { const m = Store.d.miss ||= {}; m[F.id] = (m[F.id] || 0) + 1; } if (conf().order === 'line') Store.d.set.rev = { ...conf(), at: floorNo(F) }; }
    const f = Store.floor(F.id); if (f && first && (!ok || (f.due || 0) <= Date.now())) Store.review(F.id, ok); Store.attend(); checkBadges(); Store.save();
  }

  /* ── 설정: 복습 화면과 기록 화면에서 같이 쓴다 ── */
  function settings(onChange = () => {}) {
    const box = h('div', { class: 'rev-set' });
    const row = (t, ...kids) => h('div', { class: 'rev-row' }, h('p', { class: 'label' }, t), ...kids), change = o => { Sound.tap(); put(o); draw(); onChange(); };
    function draw() {
      const c = conf(), top = Math.max(1, Store.count()), have = floors(c).length, step = d => change({ n: clamp(c.n + d, 1, 60) }), pick = (v, set, label, extra = '') => h('select', { class: 'sel', 'aria-label': label, onchange: e => set(+e.target.value) }, extra, FLOORS.map((F, i) => h('option', { value: i + 1, selected: i + 1 === v }, `${i + 1}층 ${F.name}`)));
      const zones = ZONES.map((z, i) => { const f = FLOORS.findIndex(F => F.zone === i) + 1, l = FLOORS.findLastIndex(F => F.zone === i) + 1; return { name: `${i + 1}구역`, f, l }; }).filter(z => Store.floor(FLOORS[z.f - 1].id)), days = Math.ceil(have / Math.max(1, c.n));
      box.replaceChildren(
        row('하루에 몇 문제', h('div', { class: 'seg' }, h('div', { class: 'stepper' }, h('button', { type: 'button', 'aria-label': '한 문제 줄이기', onclick: () => step(-1) }, '−'), h('output', { 'aria-live': 'polite' }, `${c.n}문제`), h('button', { type: 'button', 'aria-label': '한 문제 늘리기', onclick: () => step(1) }, '+')), [5, 10, 20, 30].map(n => h('button', { type: 'button', 'aria-pressed': String(c.n === n), onclick: () => change({ n }) }, String(n))))),
        row('어디부터 어디까지', h('div', { class: 'span' }, pick(c.from, v => change({ from: v, to: c.to && c.to < v ? v : c.to }), '여기 층부터'), h('span', {}, '부터'), pick(c.to, v => change({ to: v, from: v && v < c.from ? v : c.from }), '여기 층까지', h('option', { value: 0, selected: !c.to }, `쌓은 데까지 (지금 ${top}층)`)), h('span', {}, '까지')),
          h('div', { class: 'seg small' }, h('button', { type: 'button', 'aria-pressed': String(c.from === 1 && !c.to), onclick: () => change({ from: 1, to: 0 }) }, '지은 층 모두'), zones.map(z => h('button', { type: 'button', 'aria-pressed': String(c.from === z.f && c.to === z.l), onclick: () => change({ from: z.f, to: z.l }) }, z.name)))),
        row('무엇으로', h('div', { class: 'kinds' }, Object.entries(KINDS).map(([k, [t, say]]) => { const i = h('input', { type: 'checkbox', id: 'rev-' + k, onchange: e => { const s = e.target.checked ? [...c.kinds, k] : c.kinds.filter(x => x !== k); if (!s.length) { e.target.checked = true; return; } change({ kinds: Object.keys(KINDS).filter(x => s.includes(x)) }); } }); i.checked = c.kinds.includes(k); return h('label', { class: 'check' }, i, h('span', {}, h('b', {}, t), h('small', {}, say))); }))),
        row('어떤 차례로', h('div', { class: 'seg' }, Object.entries(ORDER).map(([k, [t]]) => h('button', { type: 'button', 'aria-pressed': String(c.order === k), onclick: () => change({ order: k, at: 0 }) }, t))), h('p', { class: 'small-print' }, ORDER[c.order][1])),
        h('p', { class: 'rev-sum px' }, have ? (days <= 1 ? `고른 ${have}개 층을 날마다 모두 돌아봐요.` : `고른 ${have}개 층을 ${days}일에 한 바퀴 돌아봐요.`) : '고른 범위에 아직 지은 층이 없어요. 범위를 넓혀 주세요.'));
    }
    draw(); return box;
  }

  /* ── 복습 화면 ── */
  function view({ only = 0, due = false } = {}) {
    const root = h('div', { class: 'rev' }); let off = () => {}, q = null;
    const clean = () => { off(); off = () => {}; if (q) q.stop(); q = null; };
    function home() {
      clean(); delete root.dataset.run; const c = conf(), t = today(), have = floors(c), cracked = Store.due().filter(F => have.includes(F)).length, left = Math.max(0, c.n - t.n), days = Array.from({ length: 14 }, (_, i) => Date.now() - (13 - i) * 864e5), host = canvas(24, 26, { class: 'rev-host' }); off = Ticker.add(k => Art.face(host, k, left ? 'type' : 'happy'));
      const start = h('button', { class: 'btn px', type: 'button', disabled: !have.length, onclick: () => run(plan(left || c.n)) }, !left ? `${c.n}문제 더 풀기` : t.n ? '이어서 하기' : '오늘의 복습 시작');
      root.replaceChildren(h('section', { class: 'rev-top px' }, host, h('div', {}, h('h2', {}, left ? `오늘의 복습 ${t.n} / ${c.n}` : '오늘의 복습을 마쳤어요'), h('progress', { max: c.n, value: Math.min(t.n, c.n), 'aria-label': `오늘 ${c.n}문제 중 ${t.n}문제` }), h('p', {}, !Store.count() ? '1층을 지으면 복습할 수 있어요.' : !have.length ? '고른 범위에 지은 층이 없어요. 아래 설정에서 범위를 바꿔 주세요.' : !left ? `오늘 ${t.n}문제 중 ${t.good}문제를 맞혔어요. 내일 또 만나요.` : cracked ? `금이 간 층이 ${cracked}개 있어요. 잊을 때가 된 층이에요.` : `${have.length}개 층에서 물어봐요.`), h('div', { class: 'go' }, start))),
        h('h2', {}, '복습 도장'), h('ol', { class: 'cal' }, days.map(d => { const k = dayKey(d), v = (Store.d.rev || {})[k], on = isDone(k, v); return h('li', { class: 'stamp' + (on ? ' on' : ''), title: v ? `${v.n}문제 풀고 ${v.good}문제 맞힘` : '' }, on ? '참' : v ? `${v.n}` : String(new Date(d).getDate())); })), h('p', { class: 'small-print' }, `하루 목표를 채우면 도장이 찍혀요. 지금까지 ${wins()}일, 모두 ${total()}문제를 풀었어요.`),
        h('h2', {}, '복습 설정'), settings(() => { const o = root.querySelector('.rev-set'), y = o.getBoundingClientRect().top; home(); const n = root.querySelector('.rev-set'), page = root.closest('.page'); if (page) page.scrollTop += n.getBoundingClientRect().top - y; }),
        h('h2', {}, '층마다 얼마나 튼튼한가요'), h('p', { class: 'small-print' }, '맞힐 때마다 벽돌이 단단해져요. 누르면 그 층만 복습해요.'), h('div', { class: 'strong' }, FLOORS.map((F, i) => { const f = Store.floor(F.id), bad = f && f.due <= Date.now(), lv = f ? clamp(f.box || 0, 0, 5) : 0; return h('button', { type: 'button', disabled: !f, class: bad ? 'bad' : '', style: `--band:${BAND[F.zone]};--lv:${lv}`, title: f ? `${F.name}, 단단함 ${lv} / 5${bad ? ', 금이 감' : ''}` : '아직 짓지 않은 층', 'aria-label': `${i + 1}층 ${F.name}${f ? ` 복습, 단단함 ${lv} / 5` : ', 아직'}`, onclick: () => run(Array.from({ length: 3 }, (_, k) => ({ F, kind: conf().kinds[k % conf().kinds.length] }))) }, h('b', {}, String(i + 1)), h('i', {}, Array.from({ length: 5 }, (_, k) => h('u', { class: k < lv ? 'on' : '' })))); })));
    }
    function run(list) {
      const all = list.map(x => ({ ...x, first: true })), log = []; let i = 0; const bar = h('ol', { class: 'rev-bar', 'aria-hidden': 'true' });
      const drawBar2 = () => bar.replaceChildren(...all.map((x, k) => h('li', { class: (log[k] == null ? '' : log[k] ? 'ok' : 'no') + (k === i ? ' now' : '') + (x.first ? '' : ' again') })));
      function show() {
        clean(); if (i >= all.length) return finish(); const { F, kind, first } = all[i], it = Quiz.make(F, kind); if (!it) { all.splice(i, 1); show(); return; }
        const room = roomCanvas(F, Store.floor(F.id).s, null, { deco: decoOf(F.id) }); let bad = (Store.floor(F.id).due || 0) <= Date.now(), joy = 0, now = 0; off = Ticker.add(t => { now = t; room.draw(t, t < joy); if (bad) Art.crack(room.c, it.no); });
        q = Quiz.box({ q: it, last: i === all.length - 1, next: () => { i++; show(); }, done: ok => { log[i] = ok; if (ok) { bad = false; joy = now + 20; } mark(F, ok, first); if (!ok && first) { all.push({ F, kind: it.kind === 'write' ? 'quiz' : it.kind, first: false }); } drawBar2(); } });
        drawBar2(); root.dataset.run = 1; root.replaceChildren(h('div', { class: 'rev-head' }, h('p', { class: 'label' }, `${i + 1} / ${all.length}`, first ? '' : ', 한 번 더', h('span', {}, `${it.no}층 ${F.name}`)), h('button', { class: 'link', type: 'button', onclick: home }, '그만하기')), bar, h('div', { class: 'rev-body' }, h('div', { class: 'rev-room' }, room.c, h('p', {}, KINDS[it.kind][0]), h('button', { class: 'btn plain small px', type: 'button', onclick: () => Guide.drawer(it.no) }, '카드 꺼내 보기')), q.el));
        const page = root.closest('.page'); if (page) page.scrollTop = 0;
      }
      function finish() {
        const firsts = all.map((x, k) => [x, log[k]]).filter(([x]) => x.first), good = firsts.filter(([, ok]) => ok).length, weak = [...new Set(firsts.filter(([, ok]) => !ok).map(([x]) => x.F))], c = conf(), t = today(), full = t.n >= c.n, sky = canvas(160, 60, { class: 'rev-sky' }); let t0 = 0; off = Ticker.add(k => { t0 ||= k; Art.firework(sky, k, t0 + Math.floor((k - t0) / 40) * 40); }); if (full) Sound.fanfare();
        root.replaceChildren(h('section', { class: 'rev-top done px' }, full && !calm.matches ? sky : '', h('div', {}, h('h2', {}, full ? '오늘의 복습 끝!' : '여기까지 복습했어요'), h('p', {}, `${firsts.length}문제 중 ${good}문제를 바로 맞혔어요.`), weak.length ? h('p', {}, '다음에 또 물어볼 층이에요.') : h('p', {}, '모두 잘 기억하고 있어요.'), weak.length ? h('div', { class: 'seg small' }, weak.map(F => h('button', { type: 'button', onclick: () => go('floor-' + floorNo(F)) }, `${floorNo(F)}층 ${F.name}`))) : '', h('div', { class: 'go' }, h('button', { class: 'btn px', type: 'button', onclick: () => go('') }, '탑으로'), h('button', { class: 'btn plain px', type: 'button', onclick: home }, '복습 화면으로')))));
      }
      show();
    }
    const F = only ? FLOORS[only - 1] : null; if (F && Store.floor(F.id)) setTimeout(() => run(Array.from({ length: 3 }, (_, k) => ({ F, kind: conf().kinds[k % conf().kinds.length] }))), 0); else if (due && Store.due().length) setTimeout(() => run(Store.due().slice(0, 5).map((X, k) => ({ F: X, kind: conf().kinds[k % conf().kinds.length] }))), 0);
    home(); return { el: h('div', { class: 'page review' }, h('div', {}, h('h1', {}, '복습'), h('p', { class: 'lead' }, '잊을 때쯤 한 번 더 떠올리면 오래 남아요. 외우는 시험이 아니니까, 기억이 안 나면 카드를 보고 풀어도 돼요.'), root)), leave: clean };
  }
  /* 첫 화면 안내판에 붙는 칸 */
  function panel() { const c = conf(), t = today(), due = Store.due().length, over = t.n >= c.n; return h('div', { class: 'crack rev-card px' }, h('div', {}, h('p', { class: 'label' }, over ? '오늘의 복습을 마쳤어요' : `오늘의 복습 ${t.n} / ${c.n}`), over ? '' : h('progress', { max: c.n, value: Math.min(t.n, c.n), 'aria-label': `오늘 ${c.n}문제 중 ${t.n}문제` }), h('p', { class: 'more' }, over ? '내일 또 만나요.' : due ? `금이 간 층 ${due}개부터 물어봐요.` : '잊기 전에 한 번 더 떠올려요.')), h('button', { class: 'btn plain small px', onclick: () => go('review') }, over ? '더 하기' : t.n ? '이어서 하기' : '복습하기')); }
  return { view, settings, panel, conf, put, floors, plan, today, mark, wins, total };
})();
