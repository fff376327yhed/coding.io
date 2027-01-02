// 코딩 달리기 문제: 어떤 씨앗이든 정답은 통과하고, 처음 주는 코드는 통과하지 못해야 한다. 배운 문법만 쓰는지도 본다
globalThis.acorn = require('acorn'); globalThis.Engine = require('../src/engine.js'); globalThis.World = require('../src/world.js');
const L = require('../src/lessons.js'); globalThis.js = L.js; globalThis.isText = v => typeof v === 'string' && v.trim().length > 0;
const Q = require('../src/requests.js'); globalThis.asAsk = Q.asAsk; globalThis.times = Q.times; const Race = require('../src/race-bank.js');
let bad = 0, n = 0; const no = (...a) => { if (bad++ < 40) console.log('✗', ...a); };
/* 층마다 처음 나오는 문법. 그 층보다 아래 문제의 정답에 나오면 안 된다 */
const FIRST = [[2, /console\.log\(\d| [*/] /], [3, /\blet\b/], [4, /\+=|-=|\*=|\bconst\b/], [5, /`/], [7, /[=!]==|[<>]=?/], [8, /\bif\b/], [9, /\belse\b/], [10, /&&|\|\|/], [12, /\bfor\b/], [13, /i--/], [15, /\bwhile\b/], [16, /%/], [18, /\bfunction\b/], [20, /\breturn\b/], [21, /=>/], [23, /\.length|\[\d*\]|= \[/], [24, /\.push|\.shift|\bof\b/], [25, /\{ name|\.(?:price|count|hp|name|age)\b/], [26, /\.map|\.filter/], [27, /Math\./]];
Race.BANK.forEach((p, k) => { const seen = new Set(); for (let s = 1; s <= 60; s++) { n++; const q = Race.get(k, s * 7919), id = `${k}번(${p.f}층) ${q.title}`, R = World.exec(q, q.answer), j = World.judgeAll(q, R); seen.add(JSON.stringify([q.text, q.show, q.code, q.answer, q.calls]));
  if (!j.pass) { no(id, '정답이 통과 못 함', R.error ? R.error.raw || R.error.ko : j.goals.filter(g => !g.ok).map(g => g.why).join(' | '), '\n' + q.answer); break; }
  const R0 = World.exec(q, q.start || ''), j0 = World.judgeAll(q, R0); if (j0.pass) { no(id, '처음 코드가 통과됨'); break; } if (!R0.error) { const miss = j0.goals.find(g => !g.ok); if (!miss || !miss.why) no(id, '안내가 비어 있음'); }
  if (q.out === undefined && q.cases && JSON.stringify(R.texts) !== JSON.stringify(q.cases[0][1])) { no(id, '예시와 정답이 다름'); break; }
  if (!q.hint || !q.title || !q.text.length) no(id, '빠진 글'); if (/undefined|NaN|을를|이가|과와/.test(JSON.stringify([q.text, q.show, q.answer, q.hint])) && !/\[\[undefined\]\]/.test(JSON.stringify(q.text))) no(id, '이상한 글', q.text);
  const bare = q.answer.replace(/"(?:[^"\\]|\\.)*"/g, '""'); for (const [f, re] of FIRST) if (p.f < f && re.test(bare)) { no(id, `${f}층에서 배우는 문법이 정답에 있음: ${re}`); break; }
  if (q.answer.length > 420 || (q.start || '').length > 300) no(id, '너무 김');
  const again = Race.get(k, s * 7919); if (JSON.stringify(again.text) !== JSON.stringify(q.text) || again.answer !== q.answer) no(id, '같은 씨앗인데 문제가 다름');
} if (seen.size < 2 && !/모두 어린이|둘 중 큰|짝수인가요/.test(Race.get(k, 1).title)) no(k, '늘 똑같음'); });
for (let lv = 0; lv <= 30; lv++) for (const c of [3, 5, 7]) for (const how of ['easy', 'mid', 'hard']) { const s = Race.choose(lv, c, how, Race.roll(lv * 31 + c)); if (s.length !== c || s.some(([k]) => !Race.BANK[k] || Race.BANK[k].f > Math.max(1, lv))) no('고르기', lv, c, how, JSON.stringify(s)); if (lv > 6 && new Set(s.map(x => x[0])).size !== c) no('겹침', lv, c, how); }
const per = {}; Race.BANK.forEach(p => { per[p.f] = (per[p.f] || 0) + 1; }); console.log(`달리기 문제 ${Race.BANK.length}가지, ${n}번 돌려 봄, 문제 ${bad}건`, JSON.stringify(per)); if (bad) process.exit(1);
