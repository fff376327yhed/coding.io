// 의뢰를 모두 화면에서 직접 풀어 본다: node test/asks.js [from] [to]
const { open, saved } = require('./pw.js'); saved(0);
const L = require('../src/lessons.js'); globalThis.js = L.js; globalThis.isText = v => typeof v === 'string' && v.trim().length > 0;
const { REQUESTS } = require('../src/requests.js');
(async () => {
  const from = +process.argv[2] || 1, to = +process.argv[3] || 30; let bad = 0; const no = m => { bad++; console.log('✗', m); };
  const p = await open({ calm: true, save: saved(30), hash: 'ask-' + from, w: 1366, h: 900 });
  for (let n = from; n <= to; n++) {
    const F = L.FLOORS[n - 1]; await p.evaluate(h => { location.hash = h; }, 'ask-' + n); await p.waitForTimeout(60);
    for (let i = 0; i < REQUESTS[F.id].length; i++) {
      const q = REQUESTS[F.id][i], id = `${n}층 의뢰 ${i + 1} ${q.title}`, title = await p.textContent('.talk h1');
      if (title !== q.title) { no(`${id}: 화면 제목이 ${title}`); break; }
      if ((await p.inputValue('#code')) !== q.code) no(`${id}: 빈 화면이 아님`);
      await p.click('.runbar .btn'); await p.waitForTimeout(40); if (await p.$('.note.pass')) no(`${id}: 빈 답이 통과`);
      await p.fill('#code', q.answer); await p.click('.runbar .btn');
      try { await p.waitForSelector('.note.pass', { timeout: 4000 }); } catch { no(`${id}: 통과 안 됨 → ${await p.evaluate(() => document.querySelector('.bench [aria-live]').innerText)}`); break; }
      await p.click('.note .btn');
    }
    if (!/^#floor|^$|^#ask/.test(await p.evaluate(() => location.hash))) no(`${n}층: 끝난 뒤 이동이 이상함 ${await p.evaluate(() => location.hash)}`);
  }
  const d = await p.evaluate(() => ({ n: Store.solved(), a: Store.alone(), b: Object.keys(Store.d.badges), size: JSON.stringify(Store.d).length }));
  console.log('해결', d.n, '혼자', d.a, '업적', d.b.join(','), '저장 크기', d.size, '오류', p.errors.length, '문제', bad); await p.done();
})();
