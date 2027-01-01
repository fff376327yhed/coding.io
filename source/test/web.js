// 31층부터의 미션과 의뢰: 진짜 브라우저에서 정답은 통과하고 시작 코드는 통과하지 못해야 한다
const { open } = require('./pw.js');
(async () => {
  const p = await open({ w: 1366, h: 900 }); const only = process.argv[2] || '';
  const out = await p.evaluate(async only => {
    const bad = []; let n = 0, goals = 0;
    for (const F of FLOORS.filter(f => f.web && (!only || f.id === only))) for (const [list, kind] of [[F.steps, '미션'], [REQUESTS[F.id] || [], '의뢰']]) for (const [i, s] of list.entries()) {
      const id = `${F.id} ${kind} ${i + 1} ${s.title}`; n++;
      if (s.kind === 'guide') continue;
      if (s.kind === 'run') { const r = await Web.check(s.files, { ok: () => true }); if (!r.ok) bad.push(`${id}: 실행 에러 ${JSON.stringify(r.error || r.why)}`); continue; }
      if (s.kind === 'predict') { if (new Set(s.options).size !== s.options.length || !s.why) bad.push(id + ': 보기나 설명 문제'); const r = await Web.check(s.files, { ok: async q => { await q.wait(300); return 'LOG' + q.logs().join('\n'); } }); const log = (r.why || '').slice(3); if (log && log !== s.options[s.pick]) bad.push(`${id}: 콘솔 ${JSON.stringify(log)} ≠ ${JSON.stringify(s.options[s.pick])}`); if (r.error) bad.push(id + ': 에러 ' + r.error.raw); continue; }
      if (!s.hints || !s.hints.length || !s.goals) bad.push(id + ': 힌트나 목표 없음');
      const ans = { ...s.files, ...s.answer }, gs = s.goals.filter(g => g.ok); goals += gs.length;
      const rs = await Promise.all(gs.map(g => Web.check(ans, g))); rs.forEach((r, k) => { if (!r.ok) bad.push(`${id}: 정답이 목표 ${k + 1}에서 막힘 → ${r.why || ''} ${r.error ? r.error.raw : ''} ${r.broke || ''}`); });
      const r0 = await Promise.all(gs.map(g => Web.check(s.files, g))); if (r0.every(r => r.ok)) bad.push(id + ': 시작 코드가 통과됨'); r0.forEach((r, k) => { if (!r.ok && !r.error && !r.why && !gs[k].no) bad.push(`${id}: 목표 ${k + 1} 안내 없음`); });
    }
    return { bad, n, goals };
  }, only);
  out.bad.forEach(b => console.log('✗', b)); console.log(`웹 미션과 의뢰 ${out.n}개, 목표 ${out.goals}개, 문제 ${out.bad.length}건, 페이지 오류 ${p.errors.length}`); p.errors.slice(0, 5).forEach(e => console.log(e)); await p.done();
})();
