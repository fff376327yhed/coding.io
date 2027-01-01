/* 코드 대결: 규칙, 결과가 늘 같은지, 버그 사다리의 어려운 정도 */
globalThis.acorn = require('acorn'); globalThis.Engine = require('../src/engine.js'); const D = require('../src/duel.js'); let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log(c ? '통과' : '✗ 실패', m); };
const N = 120, rate = (code, m) => { let w = 0; for (let s = 1; s <= N; s++) if (D.fight({ code }, m, s * 7919).win > 0) w++; return Math.round(w / N * 100); };
const danger = 'you.energy >= 3', S = {
  공격만: 'attack();', 강타: 'if (me.energy >= 3) {\n  smash();\n} else {\n  attack();\n}', 막고강타: `if (${danger} && me.last !== "guard") {\n  guard();\n} else if (me.energy >= 3) {\n  smash();\n} else {\n  attack();\n}`,
  회복강타: 'if (me.hp < 45 && me.energy >= 2) {\n  heal();\n} else if (me.energy >= 3) {\n  smash();\n} else {\n  attack();\n}', 막고회복: `if (${danger} && me.last !== "guard") {\n  guard();\n} else if (me.hp < 50 && me.energy >= 2) {\n  heal();\n} else if (me.energy >= 3) {\n  smash();\n} else {\n  attack();\n}`,
  막은뒤: 'if (me.energy >= 3 && you.last === "guard") {\n  smash();\n} else if (me.energy >= 6) {\n  smash();\n} else {\n  attack();\n}'
};
console.log('이길 확률(%)'); const T = {}; for (const m of D.MONSTERS) { T[m.id] = Object.fromEntries(Object.entries(S).map(([k, c]) => [k, rate(c, m)])); console.log(' ', m.id, m.name.padEnd(9, '　'), JSON.stringify(T[m.id])); }
if (process.argv[2] !== 'look') {
  ok(T.m1.공격만 === 100 && T.m2.공격만 >= 80, '앞의 두 마리는 공격만으로도 이긴다'); ok(D.MONSTERS.slice(2).every(m => T[m.id].공격만 <= 25), '셋째부터는 공격만으로 이기기 어렵다'); ok(D.MONSTERS.every(m => Math.max(...Object.values(T[m.id])) >= 85), '모두 이길 방법이 있다'); ok(T.m10.강타 <= 65 && T.m10.막은뒤 >= 85, '대왕은 막은 다음을 노려야 한다');
  const a = D.fight({ code: S.막고회복 }, D.MONSTERS[6], 5), b = D.fight({ code: S.막고회복 }, D.MONSTERS[6], 5); ok(JSON.stringify(a) === JSON.stringify(b), '같은 씨앗이면 같은 대결'); ok(D.MONSTERS.every(m => !D.fight({ code: S.막고회복 }, m, 3).turns.some(t => t.b.error)), '상대 코드에 에러가 없다');
  const e = D.fight({ code: 'atack();' }, D.MONSTERS[0], 1); ok(e.turns[0].a.error && e.turns[0].a.error.line === 1 && e.win < 1, '에러가 나면 아무것도 못 한다'); ok(D.fight({ code: 'smash();' }, D.MONSTERS[0], 1).turns[0].a.weak, '힘이 모자라면 강타가 안 나간다'); ok(D.fight({ code: 'while (true) { }' }, { code: 'while (true) { }' }, 1).turns.length === D.TURNS, '끝나지 않는 코드도 멈춘다');
  const t0 = Date.now(); for (let i = 0; i < 20; i++) D.fight({ code: S.막고회복 }, D.MONSTERS[9], i); ok(Date.now() - t0 < 3000, `한 판 ${Math.round((Date.now() - t0) / 20)}ms`); ok(D.fight({ code: 'me.hp = 999;\nyou.hp = 1;\nattack();' }, D.MONSTERS[0], 1).turns[0].a.error || D.fight({ code: 'me.hp = 999;\nattack();' }, D.MONSTERS[2], 1).win < 1, '체력을 코드로 못 바꾼다');
}
console.log('대결 문제', bad); if (bad) process.exit(1);
