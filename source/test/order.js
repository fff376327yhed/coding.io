// 줄 순서 맞추기: 끌기. 위로 쭉 끌어도 줄이 사라지지 않아야 한다. node test/order.js
const { open, saved } = require('./pw.js'); let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log(c ? '통과' : '✗ 실패', m); };
(async () => {
  for (const mobile of [false, true]) {
    const p = await open({ ...(mobile ? { w: 390, h: 780, mobile: true } : {}), save: saved(5), hash: 'floor-6' }); await p.waitForSelector('.order li'); const name = mobile ? '휴대폰: ' : '마우스: ';
    const list = () => p.evaluate(() => [...document.querySelectorAll('.order li')].map(l => l.dataset.text)), grip = async i => { const b = await p.locator(`.order li >> nth=${i} >> .grip`).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
    const look = () => p.evaluate(() => { const o = document.querySelector('.order').getBoundingClientRect(); return [...document.querySelectorAll('.order li')].map(l => { const r = l.getBoundingClientRect(); return { in: r.top > o.top - 4 && r.bottom < o.bottom + 4, drag: l.classList.contains('drag'), moved: l.style.transform }; }); }), fine = s => s.every(x => x.in), still = s => s.every(x => !x.drag && !x.moved);
    await p.evaluate(() => document.querySelector('.order').scrollIntoView({ block: 'center' })); await p.waitForTimeout(200);
    const drag = async (i, steps, leave) => { const [x, y] = await grip(i); await p.mouse.move(x, y); await p.mouse.down(); for (const dy of steps) { await p.mouse.move(x + (dy % 7), y + dy, { steps: 3 }); } const s = await look(); if (!leave) await p.mouse.up(); await p.waitForTimeout(60); return s; };
    const a = await list(); let s = await drag(0, [-20, -80, -200, -320]); ok(fine(s), name + '첫 줄을 위로 쭉 끌어도 목록 안에 있음'); ok(still(await look()) && JSON.stringify(await list()) === JSON.stringify(a), name + '놓으면 제자리로');
    s = await drag(3, [-30, -90, -160, -260, -340]); const b = await list(); ok(fine(s) && b[0] === a[3] && still(await look()), name + '넷째 줄을 맨 위로 끌기'); s = await drag(0, [500]); const c = await list(); ok(fine(s) && c[c.length - 1] === b[0] && still(await look()), name + '한 번에 맨 아래로 끌기'); s = await drag(c.length - 1, [60, 240]); ok(fine(s) && still(await look()), name + '마지막 줄을 아래로 쭉 끌기');
    ok(c.slice().sort().join('|') === a.slice().sort().join('|'), name + '잃어버린 줄 없음'); await p.click('.order li >> nth=2 >> button >> nth=0'); ok((await list())[1] === c[2], name + '화살표 단추'); ok(p.errors.length === 0, name + '오류 없음 ' + p.errors.slice(0, 2)); await p.done();
  }
  console.log('문제', bad); if (bad) process.exit(1);
})().catch(e => { console.error(e); process.exit(1); });
