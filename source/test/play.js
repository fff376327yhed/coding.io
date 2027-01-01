// 1층부터 30층까지 사람처럼 눌러서 끝까지 가 본다
const { open, saved } = require('./pw.js'); saved(0);
const { FLOORS } = require('../src/lessons.js');
(async () => {
  const from = +process.argv[2] || 1, to = +process.argv[3] || 30;
  const p = await open({ calm: true, save: saved(from - 1), hash: 'floor-' + from, w: 1366, h: 900 }); let bad = 0;
  const no = m => { bad++; console.log('✗', m); };
  for (let n = from; n <= to; n++) {
    const F = FLOORS[n - 1];
    for (let i = 0; i < F.steps.length; i++) {
      const s = F.steps[i], id = `${n}층 ${i + 1}번 ${s.title}`;
      const title = await p.textContent('.talk h1'); if (title !== s.title) { no(`${id}: 화면 제목이 ${title}`); break; }
      if (s.kind === 'predict') { const wrong = i % 2; const t = s.options[wrong ? (s.pick + 1) % s.options.length : s.pick]; await p.evaluate(t => [...document.querySelectorAll('.pick button')].find(b => b.textContent === t).click(), t); }
      else if (s.kind === 'order') {
        await p.evaluate(lines => { const ol = document.querySelector('.order'); lines.forEach((t, i) => { let g = 0; while ([...ol.children].findIndex((li, j) => j >= i && li.dataset.text === t) > i && g++ < 30) { const k = [...ol.children].findIndex((li, j) => j >= i && li.dataset.text === t); ol.children[k].children[2].click(); } }); }, s.lines);
        await p.click('.runbar .btn');
      } else {
        if (s.kind !== 'run') {
          await p.click('.runbar .btn'); await p.waitForTimeout(60); // 시작 코드로 먼저 눌러 본다
          if (await p.$('.note.pass')) no(`${id}: 시작 코드가 통과됨`);
          await p.fill('#code', s.answer);
        }
        for (let r = 0; r < (s.again || 1); r++) { await p.click('.runbar .btn'); await p.waitForTimeout(40); }
        if (s.live) { if (s.dom) await p.click('.screen .btn'); else await p.waitForTimeout(1200); }
      }
      const btn = p.locator('.note > .btn:not(.plain)').last();
      try { await btn.waitFor({ timeout: 4000 }); } catch { no(`${id}: 다음 버튼이 안 나옴 → ${await p.evaluate(() => document.querySelector('.bench [aria-live]').innerText)}`); await p.done(); process.exit(1); }
      if (F.id === 'f30' && i === 5) { for (let c = 0; c < 4; c++) await p.click('.screen .btn >> nth=0'); console.log('게임 화면:', (await p.innerText('.screen')).replace(/\n+/g, ' | ')); await p.screenshot({ path: '/tmp/game.png' }); }
      const drive = await p.$$('.note .seg button, .note .say > .btn'); for (const d of drive.slice(0, 4)) await d.click();
      await p.locator('.note > .btn:not(.plain)').last().click();
    }
    const head = await p.textContent('.fin-side h1').catch(() => null);
    if (!head) { no(`${n}층: 완공 화면이 안 나옴`); break; }
    if (n % 6 === 0 || n === to) await p.screenshot({ path: `/tmp/fin${n}.png` });
    await p.locator('.fin-side .go .btn', { hasText: /다음은|완성한 탑/ }).click(); await p.waitForTimeout(60);
  }
  await p.waitForTimeout(500); await p.screenshot({ path: '/tmp/end.png' });
  const d = await p.evaluate(() => JSON.parse(localStorage.getItem('chagok.v1')));
  console.log('완공', Object.keys(d.floors).length, '업적', Object.keys(d.badges).join(','), '기록', JSON.stringify(d.stats), '저장 크기', JSON.stringify(d).length, '오류', p.errors.length, '문제', bad);
  await p.done();
})();
