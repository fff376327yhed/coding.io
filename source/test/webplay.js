// 31층부터 사람처럼 눌러서 끝까지 간다: node test/webplay.js [from] [to]
const { open, saved } = require('./pw.js');
(async () => {
  const from = +process.argv[2] || 31, to = +process.argv[3] || 45; let bad = 0; const no = m => { bad++; console.log('✗', m); };
  const p = await open({ calm: true, save: saved(Math.min(from - 1, 30)), hash: 'floor-' + from, w: 1366, h: 860 });
  if (from > 31) await p.evaluate(n => { FLOORS.slice(30, n - 1).forEach(F => { Store.d.floors[F.id] = { t: Date.now(), s: {}, box: 0, due: Date.now() + 1e9 }; Store.d.at[F.id] = F.steps.length; }); Store.save(); render(); }, from);
  const info = await p.evaluate(() => FLOORS.filter(F => F.web).map(F => ({ id: F.id, steps: F.steps.map(s => ({ kind: s.kind, title: s.title, act: s.act, options: s.options, pick: s.pick, answer: s.answer, acts: (s.goals || []).map(g => g.act).filter(Boolean), todo: (s.todo || []).length })), asks: REQUESTS[F.id] ? REQUESTS[F.id].map(q => ({ title: q.title, answer: q.answer, acts: q.goals.map(g => g.act).filter(Boolean) })) : [] })));
  const type = async files => { for (const [n, v] of Object.entries(files)) { await p.click(`.file-tabs [data-name="${n}"]`); await p.evaluate(v => { const view = CM.EditorView.findFromDOM(document.querySelector('.cm-editor')); view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: v } }); }, v); } };
  const acts = async list => { for (const a of list) { const key = { comment: 'Control+/', move: 'Alt+ArrowDown', multi: 'Control+d' }[a]; await p.click('.cm-content .cm-line >> nth=1'); if (a === 'complete') { await p.keyboard.press('End'); await p.keyboard.type('<h'); await p.waitForSelector('.cm-tooltip-autocomplete li'); await p.waitForTimeout(120); await p.keyboard.press('Enter'); } else { if (a === 'multi') await p.evaluate(() => { const v = CM.EditorView.findFromDOM(document.querySelector('.cm-editor')), t = v.state.doc.toString(), i = Math.max(t.indexOf('참치'), t.indexOf('낚시왕')); v.dispatch({ selection: { anchor: i + 1 } }); v.focus(); }); await p.keyboard.press(key); await p.keyboard.press(key); } await p.waitForTimeout(40); if (!(await p.$('.goals .met'))) no('동작이 인식되지 않음: ' + a); } };
  const passed = async id => { try { await p.waitForSelector('.note > .btn', { timeout: 9000 * (+process.env.CHAGOK_SLOW || 1) }); return true; } catch { no(`${id}: 통과 안 됨 → ${await p.evaluate(() => (document.querySelector('.bench > [aria-live]') || {}).innerText)}`); return false; } };
  for (let n = from; n <= to; n++) {
    const F = info[n - 31]; await p.waitForSelector('.code, .guide', { timeout: 15000 }); await p.waitForTimeout(80);
    for (const [i, s] of F.steps.entries()) {
      const id = `${n}층 ${i + 1}번 ${s.title}`, title = await p.textContent('.talk h1'); if (title !== s.title) { no(`${id}: 화면 제목이 ${title}`); await p.done(); process.exit(1); }
      if (s.kind === 'predict') { const t = s.options[i % 2 ? (s.pick + 1) % s.options.length : s.pick]; await p.evaluate(t => [...document.querySelectorAll('.pick button')].find(b => b.textContent === t).click(), t); }
      else if (s.kind === 'guide') { for (let j = 0; j < s.todo; j++) await p.click(`#todo${j}`); }
      else {
        if (s.kind !== 'run') { await p.click('.runbar .btn'); await p.waitForFunction(() => document.querySelector('.note'), null, { timeout: 9000 * (+process.env.CHAGOK_SLOW || 1) }).catch(() => no(id + ': 시작 코드에 대답이 없음')); if (await p.$('.note.pass')) no(`${id}: 시작 코드가 통과됨`); await acts(s.acts); await type(s.answer); }
        await p.click('.runbar .btn');
        if (s.act) { await p.waitForSelector('.note'); if (s.act === 'narrow') await p.click('.seg-mini button >> nth=2'); if (s.act === 'reload') await p.click('.again'); if (s.act === 'inspect') { await p.click('.browser-bar > button >> text=상자 보기'); const b = await p.locator('.glass iframe').boundingBox(); await p.mouse.move(b.x + 60, b.y + 70); await p.mouse.move(b.x + 90, b.y + 90); } }
      }
      if (!await passed(id)) { await p.screenshot({ path: '/tmp/fail.png' }); await p.done(); process.exit(1); }
      await p.locator('.note > .btn').last().click();
    }
    await p.waitForSelector('.fin-side h1'); if (n % 5 === 0) await p.screenshot({ path: `/tmp/wfin${n}.png` });
    const go = p.locator('.fin-side .go .btn'); if (F.asks.length) {
      await go.first().click(); await p.waitForSelector('.code'); await p.waitForTimeout(60);
      for (const q of F.asks) { const t = await p.textContent('.talk h1'); if (t !== q.title) no(`${n}층 의뢰 제목이 ${t}`); await acts(q.acts); await type(q.answer); await p.click('.runbar .btn'); if (!await passed(`${n}층 의뢰 ${q.title}`)) { await p.done(); process.exit(1); } await p.locator('.note > .btn').last().click(); await p.waitForTimeout(30); }
    } else await go.first().click();
  }
  await p.waitForTimeout(600); const d = await p.evaluate(() => ({ f: Store.count(), a: Store.solved(), b: Object.keys(Store.d.badges).join(','), r: Store.rank(), size: JSON.stringify(Store.d).length, rooms: Town.pack().length, lines: Store.d.stats.lines, hash: location.hash }));
  console.log('완공', d.f, '의뢰', d.a, '직급', d.r, '줄', d.lines, '저장 크기', d.size, '마을에 보낼 방', d.rooms, d.hash, '업적', d.b); const e = p.errors.filter(x => !/focus-without|404|reading 'addEventListener'|Failed to fetch/.test(x)); console.log('오류', e.length, e.slice(0, 4).join(' | '), '문제', bad); await p.done();
})();
