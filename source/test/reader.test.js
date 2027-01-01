// 우리말로 읽기와 쉬운 설명: 모든 미션 코드의 모든 줄에 알맞은 말이 붙는지
const { list, get } = require('./corpus.js'), R = get('Reader'), FLOORS = get('FLOORS'), EASY = get('EASY'), CORE = get('CORE'), WORDS = get('WORDS');
let bad = 0, n = 0; const no = (...a) => { bad++; console.log('✗', ...a); };
const broken = new Set(['1층-3 처음', '3층-3 처음']);
for (const o of list) {
  let rows; try { rows = R.raw[o.lang](o.src); } catch (e) { no(o.id, e.message); continue; }
  const lines = o.src.split('\n'); if (rows.length !== lines.filter(t => t.trim()).length) no(o.id, '줄 수가 다름');
  for (const r of rows) {
    n++; const t = r.say, where = `${o.id} ${r.line}줄 ${lines[r.line - 1].trim()} → ${t}`;
    if (!t || /undefined(?!\]\])|NaN|\[object|null(?!\]\])/.test(t)) no(where);
    if (!broken.has(o.id) && /읽을 수 없어요|못 읽는 곳/.test(t)) no('못 읽음', where);
    if ((t.match(/\[\[/g) || []).length !== (t.match(/\]\]/g) || []).length) no('괄호 짝', where);
    if (/윗줄에서 이어져요/.test(t) && !/^[(.)]/.test(lines[r.line - 1].trim())) no('설명이 빠진 줄', where);
  }
}
for (const src of ['', '   ', 'let', 'if (', 'const a = ;', '}', '<div', 'h1 {', 'a { color', 'for (const x of', '`${', 'class A { b() {} }', 'switch (a) { case 1: break; }', 'label: for (;;) {}', 'const { a, b } = c;', 'x?.y ?? z;', 'a ? b : c;', 'function* g() { yield 1; }', 'import a from "b";']) for (const lang of ['js', 'html', 'css']) { try { if (!Array.isArray(R.read(src, lang))) no('배열이 아님', src); } catch (e) { no('터짐', lang, src, e.message); } }
for (const F of FLOORS) { if (!CORE[F.id] || CORE[F.id].length !== 2) no(F.id, '핵심 없음'); if ((EASY[F.id] || []).length !== F.steps.length) no(F.id, '쉬운 설명 개수가 다름'); }
for (const t of Object.values(EASY).flat().concat(Object.values(CORE).flat())) if (/게시/.test(t) || (t.match(/\[\[/g) || []).length !== (t.match(/\]\]/g) || []).length) no('쉬운 설명', t.slice(0, 40));
for (const [re, a, b] of WORDS) if (!(re instanceof RegExp) || !a || !b) no('낱말', a);
console.log(`읽은 줄 ${n}, 쉬운 설명 ${Object.values(EASY).flat().length}, 낱말 ${WORDS.length}, 문제 ${bad}건`); if (bad) process.exit(1);
