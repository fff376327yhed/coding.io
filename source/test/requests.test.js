// 의뢰: 정답은 통과하고, 빈 화면과 준비된 자료만으로는 통과하지 못해야 한다
globalThis.acorn = require('acorn'); globalThis.Engine = require('../src/engine.js'); globalThis.World = require('../src/world.js');
const L = require('../src/lessons.js'); globalThis.js = L.js; globalThis.isText = v => typeof v === 'string' && v.trim().length > 0;
const { REQUESTS, TAGS, tagsOf } = require('../src/requests.js');
let bad = 0, n = 0; const no = (...a) => { bad++; console.log('✗', ...a); }, tags = {}, use = {};
for (const F of L.FLOORS.slice(0, 30)) {
  const list = REQUESTS[F.id]; if (!list || list.length < 2) { no(F.id, '의뢰가 2개보다 적음'); continue; }
  list.forEach((q, i) => {
    n++; const id = `${F.id}.${i + 1} ${q.title}`, step = { ...q, music: F.music, start: q.code };
    const R = World.exec(step, q.answer), j = World.judgeAll(step, R);
    if (!j.pass) no(id, R.error ? R.error.raw : j.goals.filter(g => !g.ok).map(g => g.why).join(' | '));
    const R0 = World.exec(step, q.code), j0 = World.judgeAll(step, R0); if (j0.pass) no(id, '빈 답이 통과됨');
    if (!R0.error) j0.goals.forEach((g, k) => { if (!g.ok && !g.why) no(id, `목표 ${k + 1} 안내가 비어 있음`); });
    if (!q.plan || !q.hints) no(id, '순서나 힌트 없음');
    if (/=== undefined|xx/.test(q.answer)) no(id, '이상한 정답');
    tagsOf(q).forEach(t => tags[t] = (tags[t] || 0) + 1);
    for (const [k, re] of [['while', /\bwhile\b/], ['map', /\.map\(/], ['filter', /\.filter\(/], ['객체', /\{\n? *name:|= \{ hp/], ['배열', /= \[/], ['&& ||', /&&|\|\|/], ['for of', /for \(const/]]) if (re.test(q.answer)) use[k] = (use[k] || 0) + 1;
    /* 사람이 흔히 하는 다른 답도 받아 주는지: 첫 줄에 주석을 넣고, let과 const를 바꿔 본다 */
    const alt = '// 내 답\n' + q.answer.replace(/\blet (?=\w+ = )/g, m => m), A = World.exec(step, alt); if (!World.judgeAll(step, A).pass) no(id, '주석이 있으면 통과 못 함');
  });
}
console.log(`의뢰 ${n}개, 문제 ${bad}건`, JSON.stringify(tags), JSON.stringify(use));
