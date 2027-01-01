globalThis.acorn = require('acorn');
globalThis.Engine = require('../src/engine.js');
globalThis.World = require('../src/world.js');
const { FLOORS, CARDS, ZONES } = require('../src/lessons.js');
let bad = 0; const no = (...a) => { bad++; console.log('✗', ...a); };
const answers = {};
const view = R => ({ // 마지막 순간의 모습
  outs: R.texts.length ? R.outs.map(o => o.text) : [], vals: R.outs.map(o => o.vals[0]), events: R.events, v: n => R.vars[n],
  dom: R.dom ? Object.fromEntries(Object.entries(R.dom.els).map(([k, e]) => [k, e.textContent])) : null
});
for (const f of FLOORS) {
  f.steps.forEach((s, i) => {
    const step = { ...s, dom: s.dom || f.dom, music: f.music };
    const id = `${f.id}.${i + 1} ${s.title}`;
    const ctx = { code: k => answers[`${f.id}.${k}`] };
    let start = s.prev ? answers[`${f.id}.${i - 1}`] : typeof s.code === 'function' ? s.code(ctx) : s.code;
    if (s.kind === 'order') start = s.mix.map(k => s.lines[k]).join('\n');
    step.start = start;
    const ans = s.kind === 'order' ? s.lines.join('\n') : s.answer;
    answers[`${f.id}.${i}`] = ans || start;
    if (s.kind === 'order' && [...s.mix].sort().join() !== s.lines.map((_, k) => k).join()) no(id, 'mix 번호 이상');
    if (s.kind === 'run') {
      const R = World.exec(step, start);
      if (R.error) no(id, '실행 에러', R.error.ko);
      if (s.live) { if (s.live.ok(R)) no(id, 'live 조건이 처음부터 참'); R.click('#bell'); R.clock.tick(2000); if (!s.live.ok(R)) no(id, 'live 조건 미통과'); }
      try { f.see(view(R)); } catch (e) { no(id, 'see 에러', e.message); }
    } else if (s.kind === 'predict') {
      const R = World.exec(step, start); R.clock.tick(3000);
      const got = R.error ? '에러' : R.outs.map(o => o.text).join('\n') || '아무것도 안 나옴';
      const ok = s.verify ? s.verify(R) : got === s.options[s.pick];
      if (!ok) no(id, '예측 정답 불일치', JSON.stringify(got), JSON.stringify(s.options[s.pick]));
      if (new Set(s.options).size !== s.options.length) no(id, '보기 중복');
      if (!s.why) no(id, '설명 없음');
    } else {
      const R = World.exec(step, ans), j = World.judgeAll(step, R);
      if (!j.pass) no(id, '정답이 통과하지 못함', R.error ? R.error.raw + ' ' + R.error.line : j.goals.filter(g => !g.ok).map(g => g.why).join(' | '));
      const R0 = World.exec(step, start), j0 = World.judgeAll(step, R0);
      if (j0.pass) no(id, '시작 코드가 그냥 통과됨');
      if (!R0.error) j0.goals.forEach((g, k) => { if (!g.ok && !g.why) no(id, `목표 ${k + 1} 실패 안내가 비어 있음`); });
      if (!s.hints || !s.hints.length) no(id, '힌트 없음');
      try { const v = typeof s.keep === 'function' ? s.keep(view(R), R) : f.see(view(R)); if (s.keep) console.log(f.id, JSON.stringify(v).slice(0, 150)); } catch (e) { no(id, 'see 에러', e.message); }
      try { f.see(view(R0)); } catch (e) { no(id, 'see(시작) 에러', e.message); }
    }
  });
  if (!f.steps.some(s => s.keep)) no(f.id, 'keep 없음');
  // 복습 문제
  const r = { int: (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick: a => a[Math.floor(Math.random() * a.length)], mix: a => [...a].sort(() => Math.random() - .5) };
  const seen = new Set();
  for (let k = 0; k < 200; k++) {
    const q = f.quiz(r), R = World.exec({}, q.code); R.clock.tick(3000);
    const right = R.error ? '에러' : R.outs.map(o => o.text).join('\n') || '아무것도 안 나옴';
    const wrong = q.wrong.filter((x, i, l) => x !== right && l.indexOf(x) === i);
    seen.add(q.code);
    if (wrong.length < 2) { no(f.id, '복습 오답이 2개 미만', JSON.stringify(q), JSON.stringify(right)); break; }
  }
}
for (const f of FLOORS) for (const c of f.cards) if (!CARDS[c]) no('카드 없음', c);
const used = new Set(FLOORS.flatMap(f => f.cards)); Object.keys(CARDS).forEach(c => used.has(c) || no('안 쓰는 카드', c));
for (const [k, c] of Object.entries(CARDS)) { const R = World.exec({}, c[2]); if (R.error && !['query', 'listen', 'textc'].includes(k)) no('카드 예시 에러', k, R.error.raw); }
console.log(`층 ${FLOORS.length}, 미션 ${FLOORS.reduce((a, f) => a + f.steps.length, 0)}, 카드 ${Object.keys(CARDS).length}, 문제 ${bad}건`);
