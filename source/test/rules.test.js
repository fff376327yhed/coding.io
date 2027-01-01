// 마을 규칙: 남의 탑은 고칠 수 없고 열쇠는 읽을 수 없어야 한다
let T; try { T = require('targaryen'); } catch { console.log('targaryen이 없어서 규칙 시험은 건너뜀'); process.exit(0); }
const fs = require('fs'), path = require('path'), rules = JSON.parse(fs.readFileSync(path.join(__dirname, '../town-rules.json'), 'utf8')); let fails = 0;
const now = 1800000000000, SV = { '.sv': 'timestamp' }, id = 'abcd1234efgh5678', bad = 'zzzz1234efgh5678', key = 'k'.repeat(32), tower = { n: '비버', a: 'beaver', f: 12, q: 8, g: 10, d: 3, p: 1, t: SV };
const empty = T.database(rules, null, now), full = T.database(rules, { keys: { [id]: { s: key, t: now - 60000 } }, towers: { [id]: { ...tower, t: now - 60000 } }, rooms: { [id]: 'j:{}' } }, now);
const up = (db, body, want, name) => { const r = db.update('/', body, now), ok = r.allowed === want; if (!ok) fails++; console.log(ok ? '통과' : '✗ 실패', name, ok ? '' : r.info.slice(0, 1500)); };
up(empty, { ['keys/' + id]: { s: key, t: SV }, ['towers/' + id]: tower, ['rooms/' + id]: 'j:{}' }, true, '처음 등록');
up(full, { ['keys/' + id]: { s: key, t: SV }, ['towers/' + id]: { ...tower, f: 13 }, ['rooms/' + id]: 'j:{}' }, true, '내 열쇠로 고치기');
up(full, { ['keys/' + id]: { s: 'x'.repeat(32), t: SV }, ['towers/' + id]: { ...tower, f: 45 } }, false, '남의 열쇠로 고치기');
up(full, { ['towers/' + id]: { ...tower, f: 45 } }, false, '열쇠 없이 고치기');
up(full, { ['rooms/' + id]: 'j:{}' }, false, '열쇠 없이 방 바꾸기');
up(full, { ['keys/' + id]: { s: key, t: SV }, ['towers/' + id]: null, ['rooms/' + id]: null }, true, '내 탑 지우기');
up(full, { ['towers/' + id]: null }, false, '남의 탑 지우기');
up(empty, { ['keys/' + id]: { s: key, t: SV }, ['towers/' + id]: { ...tower, n: '열한글자가넘는긴이름이에요' } }, false, '긴 이름');
up(empty, { ['keys/' + id]: { s: key, t: SV }, ['towers/' + id]: { ...tower, f: 100 } }, false, '없는 층수');
up(empty, { ['keys/' + id]: { s: key, t: SV }, ['towers/' + id]: { ...tower, x: 1 } }, false, '모르는 값 끼우기');
up(empty, { ['keys/BAD']: { s: key, t: SV }, ['towers/BAD']: tower }, false, '이상한 번호');
const rd = (p, want, name) => { const r = full.read(p); if (r.allowed !== want) fails++; console.log(r.allowed === want ? '통과' : '✗ 실패', name); };
rd('/towers', true, '탑 목록 읽기'); rd('/rooms/' + id, true, '방 읽기'); rd('/rooms', false, '방 통째로 읽기 막기'); rd('/keys/' + id, false, '열쇠 읽기 막기'); rd('/', false, '전부 읽기 막기');
up(full, { ['keys/' + bad]: { s: key, t: SV }, ['flowers/' + id + '/' + bad]: 3 }, true, '꽃 놓기');
up(full, { ['flowers/' + id + '/' + bad]: 3 }, false, '열쇠 없이 꽃 놓기');
up(full, { ['keys/' + id]: { s: key, t: SV }, ['flowers/' + id + '/' + id]: 3 }, false, '내 탑에 꽃 놓기 막기');
up(full, { ['keys/' + bad]: { s: key, t: SV }, ['flowers/' + id + '/' + bad]: '글자' }, false, '꽃 대신 글자 넣기 막기');
rd('/flowers/' + id, true, '꽃 읽기');
const vault = 'v'.repeat(40), kept = T.database(rules, { saves: { [vault]: '{}' } }, now), rk = (p, want, name) => { const r = kept.read(p); if (r.allowed !== want) fails++; console.log(r.allowed === want ? '통과' : '✗ 실패', name); };
up(empty, { ['saves/' + vault]: '{"t":1}' }, true, '되찾기 코드로 보관'); up(kept, { ['saves/' + vault]: null }, true, '보관한 기록 지우기'); up(empty, { 'saves/short': '{}' }, false, '짧은 코드 막기'); up(empty, { ['saves/' + vault]: 'x'.repeat(300001) }, false, '너무 큰 기록 막기');
rk('/saves/' + vault, true, '코드를 알면 읽기'); rk('/saves', false, '보관한 기록 통째로 읽기 막기');
/* 광장, 대결 코드, 점수 */
const spot = { n: '비버', a: 'cat', f: 3, x: 100, y: 200, d: 1, s: '안녕', e: 'jump', k: 2, t: SV }, mine2 = { ['keys/' + id]: { s: key, t: SV } }, old = T.database(rules, { keys: { [id]: { s: key, t: now - 60000 } }, plaza: { r1: { [bad]: { ...spot, t: now - 200000 }, [id]: { ...spot, t: now - 1000 } } } }, now);
up(full, { ...mine2, ['plaza/r1/' + id]: spot }, true, '광장에 내 자리 쓰기'); up(full, { ['plaza/r1/' + id]: spot }, false, '열쇠 없이 광장에 쓰기'); up(full, { ...mine2, ['plaza/r9/' + id]: spot }, false, '없는 방'); up(full, { ...mine2, ['plaza/r1/' + id]: { ...spot, s: '가'.repeat(41) } }, false, '너무 긴 말'); up(full, { ...mine2, ['plaza/r1/' + bad]: spot }, false, '남의 자리 쓰기'); up(full, { ...mine2, ['plaza/r1/' + id]: { ...spot, x: 99999 } }, false, '지도 밖');
up(old, { ['plaza/r1/' + bad]: null }, true, '오래 비운 자리는 누구나 치우기'); up(old, { ['plaza/r1/' + id]: null }, false, '아직 있는 사람은 못 치움'); up(old, { ...mine2, ['plaza/r1/' + id]: null }, true, '내 자리 비우기');
up(full, { ...mine2, ['duels/' + id]: { c: 'attack();', n: '비버', a: 'cat', f: 3, w: 2, t: SV } }, true, '대결 코드 올리기'); up(full, { ['duels/' + id]: { c: 'attack();', n: '비버', a: 'cat', f: 3, w: 2, t: SV } }, false, '열쇠 없이 대결 코드'); up(full, { ...mine2, ['duels/' + id]: { c: 'x'.repeat(3001), n: '비버', a: 'cat', t: SV } }, false, '너무 긴 대결 코드');
up(full, { ...mine2, ['scores/tag/' + id]: { n: '비버', a: 'cat', v: 42, t: SV } }, true, '점수 올리기'); up(full, { ...mine2, ['scores/tag/' + bad]: { n: '비버', a: 'cat', v: 42, t: SV } }, false, '남의 점수 쓰기'); up(full, { ...mine2, ['scores/TAG/' + id]: { n: '비버', a: 'cat', v: 42, t: SV } }, false, '이상한 게임 이름');
rd('/plaza/r1', true, '광장 읽기'); rd('/plaza', false, '광장 통째로 읽기 막기'); rd('/duels', true, '대결 코드 읽기'); rd('/scores/tag', true, '점수판 읽기'); rd('/scores', false, '점수 통째로 읽기 막기');
const quickly = T.database(rules, { keys: { [id]: { s: key, t: now - 100 } } }, now); up(quickly, { ...mine2, ['plaza/r1/' + id]: spot }, false, '너무 빨리 쓰기 막기');
console.log('마을 규칙 문제', fails); if (fails) process.exit(1);
