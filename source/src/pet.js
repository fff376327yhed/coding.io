/* ═══════════════════════════════════════════════════════════
   5-20. 펫 (1) 자라기, 재주 가르치기, 몸짓
   Store.d.pets = { on 지금 키우는 펫, t, list: { 종류: { n 이름, x 자란 점수, c 색, t 데려온 때, log [[자란 정도, 때], …] } },
                    c 펫 코드, ct 고친 때, food 간식, day 오늘, care 오늘 돌본 횟수, memo 펫 코드가 남긴 기록, off 미션 화면에서 쉬기 }
   미션, 의뢰, 복습, 코딩 달리기를 풀 때마다 점수를 얻고 자란다. 돌보지 않아도 아프거나 떠나지 않는다
   펫 코드는 내 화면에서만 돈다. 다른 사람에게는 결과인 몸짓만 짧은 글자(pt:)로 보낸다
   ═══════════════════════════════════════════════════════════ */
const Pets = (() => {
  const POINT = { mission: 3, floor: 10, ask: 5, review: 2, race: 2, care: 1 }, AGE = ['아기', '어린이', '어른'], FOODS = 30;
  /* 처음 데려올 때의 색, 우는 소리(음), 보기로 보여 줄 이름, 한마디 */
  const KIND = {
    꼬마고양이: { c: '#f79448', cry: [6, 7, 5], names: ['치즈', '호두', '감자'], say: '햇볕 드는 창가를 좋아해요.' }, 꼬마강아지: { c: '', cry: [2, 2], names: ['보리', '콩이', '초코'], say: '꼬리를 아주 빨리 흔들어요.' }, 병아리: { c: '', cry: [7, 7, 7], names: ['삐삐', '노랑이', '달걀'], say: '어디든 쪼르르 따라와요.' },
    슬라임: { c: '', cry: [1, 3], names: ['말랑이', '젤리', '푸딩'], say: '기분이 좋으면 더 말랑해져요.' }, 벽돌이: { c: '#d2553a', cry: [0, 0, 2], names: ['차곡이', '돌돌이', '네모'], say: '탑을 쌓다 남은 벽돌에서 태어났어요.' }, 유령: { c: '', cry: [4, 3, 4], names: ['몽실이', '후후', '구름이'], say: '놀라게 하는 데는 소질이 없어요.' },
    나비: { c: '', cry: [7, 6], names: ['팔랑이', '꽃잎이', '나풀이'], say: '꽃보다 사람을 좋아해요.' }, 꼬마로봇: { c: '', cry: [3, 5, 3], names: ['삐빅이', '나사', '볼트'], say: '코드를 먹으면 힘이 나요.' }, 거북이: { c: '', cry: [0, 1], names: ['느림보', '등딱이', '초록이'], say: '자라면 등에 집을 지어요.' },
    꼬마구름: { c: '', cry: [5, 4], names: ['뭉게', '솜이', '비비'], say: '자라면 무지개를 띄워요.' }, 별똥별: { c: '', cry: [7, 5, 7], names: ['반짝이', '별이', '소원이'], say: '밤에 더 씩씩해져요.' }, 고무오리: { c: '', cry: [6, 6], names: ['꽥꽥이', '둥둥이', '선장'], say: '고민을 말하면 잘 들어 줘요.' }, 알: { c: '#7fd6bd', cry: [1, 4, 6], names: ['불씨', '용용이', '비늘이'], say: '무엇이 나올지는 깨어나 봐야 알아요.' }
  };
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k), isEgg = k => k === '알', steps = k => isEgg(k) ? [15, 75, 215] : [60, 200], stageAt = (k, x) => steps(k).filter(n => x >= n).length;
  /* 나이: 알은 -1, 아기 0, 어린이 1, 어른 2 */
  const ageOf = (k, s) => isEgg(k) ? s - 1 : s, ageName = (k, s) => ageOf(k, s) < 0 ? '알' : AGE[ageOf(k, s)];
  const box = () => { const P = Store.d.pets ||= {}; P.list ||= {}; return P; }, ears = new Set(), tellAll = (...a) => ears.forEach(f => f(...a));
  /* 지금까지 푼 것의 점수. 첫 펫은 그 절반을 가지고 태어난다 */
  const past = () => { const d = Store.d, m = FLOORS.reduce((a, F) => a + (d.floors[F.id] ? F.steps.length : Math.min(d.at[F.id] || 0, F.steps.length)), 0); return m * POINT.mission + Store.count() * POINT.floor + Store.solved() * POINT.ask; };
  function take(k) { const P = box(); if (!has(P.list, k)) { const first = !Object.keys(P.list).length; P.list[k] = { n: '', x: first ? Math.min(isEgg(k) ? 12 : 190, Math.round(past() / 2)) : 0, c: (KIND[k] || {}).c || '', t: Date.now(), log: [] }; if (P.food === undefined) P.food = 3; award('pet'); } return P.list[k]; }
  /* 지금 키우는 펫 */
  function cur() { const P = box(); if (!P.on || !has(P.list, P.on) || !has(Look.PETS, P.on)) return null; const k = P.on, e = P.list[k], s = stageAt(k, e.x), S = steps(k), from = s ? S[s - 1] : 0, to = S[s]; return { k, e, s, age: ageOf(k, s), word: ageName(k, s), name: e.n || (isEgg(k) && !s ? '알' : k), named: !!e.n, x: e.x, to: to || 0, left: to ? to - e.x : 0, part: to ? (e.x - from) / (to - from) : 1 }; }
  const lookOf = (k = box().on) => { const e = box().list[k]; return { pet: k, petC: e ? e.c : (KIND[k] || {}).c || '', petS: e ? stageAt(k, e.x) : 0, petN: e ? e.n : '' }; };
  const tag = k => { const e = box().list[k]; return e ? { petC: e.c || '', petS: stageAt(k, e.x), petN: e.n || '' } : {}; };
  /* 옷장이나 코드에서 따라다닐 펫을 고르면 그 펫을 키운다. 색은 펫마다 따로 기억한다 */
  function worn(v) { if (!v.pet || !has(Look.PETS, v.pet)) return; const P = box(), was = (Store.d.look || {}).v || {}, e = take(v.pet); if (was.pet !== v.pet && !v.petC) { if (e.c) v.petC = e.c; } else e.c = v.petC || ''; if (P.on !== v.pet) { P.on = v.pet; P.t = Date.now(); tellAll('pick'); } }
  const follows = () => { const v = (Store.d.look || {}).v; return !!v && !!v.pet && v.pet === box().on; };
  function follow(on) { const v = { ...((Store.d.look || {}).v || {}) }, c = cur(); if (on && c) { v.pet = c.k; v.petC = c.e.c; } else { delete v.pet; delete v.petC; } Look.wear(v); }
  function pick(k) { if (!has(Look.PETS, k) || !Look.own('pet', k)) return; take(k); const P = box(); P.on = k; P.t = Date.now(); follow(true); Store.save(); tellAll('pick'); }
  const nameIt = n => { const c = cur(), t = String(n || '').trim().slice(0, 8).replace(/[~|;,]/g, ''); if (!c) return false; if (t && Town.soft(t) !== t) return false; c.e.n = t; box().t = Date.now(); Store.save(); if (follows()) Look.wear((Store.d.look || {}).v); tellAll('name'); return true; };
  const paint = c => { const p = cur(); if (!p) return; p.e.c = c; if (follows()) Look.wear({ ...Store.d.look.v, petC: c }); else Store.save(); tellAll('paint'); };

  /* ── 자라기 ── */
  let party = null, waiting = 0;
  function gain(why, n = 1) {
    const P = box(), p = cur(), add = (POINT[why] || 0) * n; if (/mission|ask/.test(why)) P.food = Math.min(FOODS, (P.food ?? 3) + 1); if (!p || !add) return 0; p.e.x += add; const s = stageAt(p.k, p.e.x);
    if (s > p.s) { (p.e.log ||= []).push([s, Date.now()]); party = { k: p.k, from: party && party.k === p.k ? party.from : p.s, to: s }; if (follows()) setTimeout(() => { if (Live.room) Live.room.dress(); Live.change(); Town.later(); }, 0); if (ageOf(p.k, s) === 2) award('petgrow'); if (isEgg(p.k) && p.s === 0) award('petegg'); cheer(900); } tellAll('gain', add, why); return add;
  }
  /* 자란 것을 축하하는 창은 한가할 때 띄운다: 다른 창이 없고, 여럿이 하는 게임 중이 아닐 때 */
  function cheer(ms) { clearTimeout(waiting); waiting = setTimeout(() => { if (!party) return; if (document.querySelector('dialog[open], .fin, .party.busy') || document.hidden) { cheer(1200); return; } const g = party; party = null; PetShow.grown(g); }, ms); }
  /* 오늘 세 번까지는 돌봐 주는 것만으로도 조금 자란다 */
  function care() { const P = box(), k = dayKey(); if (P.day !== k) { P.day = k; P.care = 0; } if (P.care >= 3) return 0; P.care++; const n = gain('care'); Store.save(); return n; }
  const eat = () => { const P = box(); if (!((P.food ?? 3) > 0)) return false; P.food = (P.food ?? 3) - 1; care(); Store.save(); return true; };

  /* ── 펫 코드 ── */
  const WHEN = { 부르면: '부르기 단추를 누르거나 이름을 부르면', 쓰다듬으면: '누가 쓰다듬으면. 이름을 받아요', '간식을 먹으면': '간식을 다 먹으면', '공을 잡으면': '던져 준 공을 잡으면', 말하면: '내가 말을 걸면. 무슨 말인지 받아요', '미션을 풀면': '미션이나 의뢰를 풀면. 제목을 받아요', 틀리면: '코드가 아직 안 맞으면. 몇 번째인지 받아요', 만나면: '광장에서 누가 가까이 오면. 이름을 받아요', 심심하면: '한동안 아무 일이 없으면', '오늘 처음 보면': '하루에 한 번, 처음 만났을 때' };
  const wrong = (ko, tip) => { throw Object.assign(new Error(ko), { ko, tip }); };
  /* 펫에게 시키는 말. put(몸짓, 값)으로 알려 준다. 아직 어려서 못 하는 재주는 해 보다가 넘어진다 */
  function verbs(put0) {
    const p = cur(), age = p ? p.age : 0, put = (k, ...a) => put0(age < 0 && k !== 'wait' ? 'lean' : k, ...a), can = (k, min) => () => put(age >= min ? k : 'fall'), side = (f, s) => n => { const v = Math.round(Number(n ?? 1)); if (!Number.isFinite(v)) wrong(`[[${f}]]의 괄호 안에는 몇 걸음인지 숫자를 넣어요.`, `[[${f}(3);]]처럼 써 보세요.`); put('walk', clamp(v, -12, 12) * s); };
    return {
      say: t => { if (t === undefined) wrong('무슨 말을 할지 비어 있어요.', '[[say("안녕");]]처럼 따옴표 안에 적어 보세요.'); put('say', Say.clean(t, 30)); }, jump: can('jump', 0), spin: can('spin', 0), sit: can('sit', 0), sleep: can('sleep', 0), wake: can('wake', 0), come: can('come', 0), roll: can('roll', 1), dance: can('dance', 1), flip: can('flip', 2), left: side('left', -1), right: side('right', 1),
      emote: k => { if (!Say.EMOTES.includes(k)) wrong(`‘${String(k).slice(0, 12)}’ 그림은 없어요.`, Say.EMOTES.join(', ') + ' 가운데에서 골라 보세요.'); put('emote', k); }, note: (...a) => { for (const k of a.flat().slice(0, 32)) { if (k !== '쉼' && !Say.NOTES.includes(k)) wrong(`‘${String(k).slice(0, 6)}’ 소리는 없어요.`, Say.NOTES.join(', ') + '와 쉼을 쓸 수 있어요.'); if (age < 1) { put('fall'); return; } put('note', k); } }, wait: s => put('wait', clamp(Number(s) || 1, 0, 10))
    };
  }
  function program(src, save = true) {
    const on = {}, every = [], tricks = [], p = cur(), memo = box().memo ||= {};
    const api = ({ emit }) => {
      const fn = (f, name, ex) => { if (typeof f !== 'function') wrong(`[[${name}]]에는 할 일을 함수로 적어 줘야 해요.`, `[[${ex}]]처럼 써 보세요.`); return f; };
      const F = {
        ...verbs((k, ...a) => emit(k, a)),
        when: (k, f) => { if (!has(WHEN, k)) wrong(`‘${String(k).slice(0, 12)}’ 때는 아직 알아차리지 못해요.`, Object.keys(WHEN).join(', ') + ' 가운데에서 골라 보세요.'); fn(f, 'when', 'when("부르면", () => jump());'); if ((on[k] ||= []).length < 6) on[k].push(f); }, every: (s, f) => { fn(f, 'every', 'every(10, () => jump());'); if (every.length < 6) { const ms = clamp(Number(s) || 10, 1, 600) * 1000; every.push({ ms, f, at: 0 }); } },
        teach: (n, f) => { const t = Say.clean(n, 8); if (!t) wrong('재주의 이름이 비어 있어요.', '[[teach("세 번 돌기", () => { spin(); });]]처럼 이름을 먼저 적어요.'); fn(f, 'teach', 'teach("인사", () => { jump(); say("안녕"); });'); const was = tricks.find(x => x.n === t); if (was) was.f = f; else if (tricks.length < 8) tricks.push({ n: t, f }); else wrong('재주는 여덟 가지까지 가르칠 수 있어요.', '잘 안 쓰는 재주를 지워 보세요.'); }, trick: n => { const t = tricks.find(x => x.n === String(n)); if (!t) wrong(`‘${String(n).slice(0, 8)}’ 재주를 아직 안 가르쳤어요.`, '먼저 [[teach("이름", 할 일);]]로 가르쳐 주세요.'); t.f(); },
        save: (k, v) => { if (!/^(string|number|boolean)$/.test(typeof v)) wrong('남겨 둘 값은 글자나 숫자여야 해요.', '[[save("간식", 3);]]처럼 써 보세요.'); const n = String(k).slice(0, 12); if (!save) return; if (!has(memo, n) && Object.keys(memo).length >= 20) wrong('기록은 스무 가지까지 남길 수 있어요.', '이미 쓰던 이름을 써 보세요.'); memo[n] = typeof v === 'string' ? v.slice(0, 60) : v; Store.keep(); }, load: (k, first = 0) => { const n = String(k).slice(0, 12); return has(memo, n) ? memo[n] : first; },
        petName: () => p ? p.name : '펫', myName: () => Live.nameOf(Live.me()), age: () => p ? p.word : '아기', hour: () => Math.floor(Sky.hour()), season: () => SEASON, random: (a = 1, b = 6) => { const x = Math.ceil(Number(a)), y = Math.floor(Number(b)); return dice.int(Math.min(x, y), Math.max(x, y)); }, pick: (...a) => dice.pick(a.flat())
      };
      return { ...F, pet: Object.freeze({ ...F }) };
    };
    const R = Engine.run(src, { globals: api, maxTrace: 0, maxSteps: 30000, maxMs: 300 }); R.src = src; R.on = on; R.every = every; R.tricks = tricks; R.take = () => R.events.splice(0).slice(0, 60).map(e => ({ do: e.name, a: e.args })); R.acts = R.take(); return R;
  }
  const SAMPLE = '// 여기에 적은 코드가 펫의 머릿속이 돼요.\n// 가르치기를 누르면 바로 배워요.\nsay("안녕!");\njump();\n\n// 재주에 이름을 붙이면 단추가 생겨요.\nteach("빙글빙글", () => {\n  for (let i = 0; i < 3; i++) {\n    spin();\n  }\n  emote("별");\n});\n\nwhen("쓰다듬으면", () => {\n  say("헤헤, 좋아요");\n  jump();\n});\n';
  /* 저장해 둔 코드를 읽어 둔 것. 자라거나 코드가 바뀌면 다시 읽는다 */
  let mind = null; const brain = () => { const c = box().c || '', p = cur(); if (!c || !p || !window.acorn) return null; const key = p.k + p.s + c; if (!mind || mind.key !== key) { const R = program(c); mind = { key, R: R.error ? null : R, bad: R.error || null }; } return mind.R; };
  function learn(src) { const R = program(src); if (R.error) return R; const P = box(); P.c = String(src).slice(0, 6000); P.ct = Date.now(); const p = cur(); mind = p ? { key: p.k + p.s + P.c, R, bad: null } : null; if (R.tricks.length || Object.keys(R.on).length) award('petcode'); Store.save(); tellAll('learn'); return R; }
  const fire = (f, args = []) => { const R = mind && mind.R; if (!R) return []; R.fire(f, args); if (R.error) { mind.bad = R.error; mind.R = null; tellAll('bad', R.error); return []; } return R.take(); };

  /* ── 타고난 버릇 ── 코드로 가르치지 않은 일에는 이렇게 한다 */
  const A = (k, ...a) => ({ do: k, a }), any = (...a) => dice.pick(a);
  const HABIT = {
    부르면: () => [A('come'), A('jump'), A('emote', '하트')], 쓰다듬으면: () => [A('emote', '하트'), any(A('jump'), A('spin'), A('say', '헤헤'))], '간식을 먹으면': () => [A('emote', '하트'), A('say', any('냠냠', '맛있어요!', '하나 더요?')), A('jump')], '공을 잡으면': () => [A('jump'), A('emote', '별')],
    '미션을 풀면': () => [A('jump'), A('emote', '별'), any(A('spin'), A('dance'), A('jump')), A('say', any('해냈어요!', '역시!', '최고예요!', '우와, 됐다!', '벽돌 하나 쌓았어요!'))], 틀리면: n => n < 2 ? [A('lean'), A('emote', '물방울')] : [A('say', any('천천히 해도 돼요', '거의 다 왔어요', '옆에 있을게요', '에러도 힌트예요', '한 줄씩 읽어 봐요')), A('emote', '하트')],
    심심하면: () => any([A('walk', 2)], [A('walk', -2)], [A('spin')], [A('sit')], [A('emote', '점점점')], [A('lean'), A('lean')], Sky.part() === '밤' || Sky.part() === '새벽' ? [A('sleep')] : [A('jump')]), 만나면: name => [A('emote', '느낌표'), any(A('jump'), A('say', `${name}, 안녕!`))], '오늘 처음 보면': () => [A('jump'), A('say', any('보고 싶었어요!', '왔다, 왔어요!', '오늘도 같이 해요!')), A('emote', '하트')]
  };
  const egg = k => k === '심심하면' ? (Math.random() < 0.6 ? [A('lean')] : [A('lean'), A('lean'), A('jump')]) : [A('lean'), A('lean'), A('emote', k === '틀리면' ? '점점점' : '느낌표')];
  /* 무슨 일이 생겼을 때 펫이 할 몸짓 목록 */
  function think(k, ...args) { const p = cur(); if (!p) return []; if (p.age < 0) return egg(k); const R = brain(); if (R && R.on[k]) { const out = []; for (const f of R.on[k]) { out.push(...fire(f, args)); if (!mind || !mind.R) break; } if (out.length || (mind && mind.R)) return out; } return HABIT[k] ? HABIT[k](...args) : []; }
  const tricks = () => { const p = cur(), R = p && p.age >= 0 ? brain() : null; return R ? R.tricks.map(t => t.n) : []; }, doTrick = n => { const R = brain(), t = R && R.tricks.find(x => x.n === n); return t ? fire(t.f) : []; };
  /* 몇 초마다 하기로 한 일 */
  function clock(now) { const p = cur(), R = p && p.age >= 0 ? brain() : null; if (!R) return []; const out = []; for (const e of R.every) { if (!e.at) { e.at = now + e.ms; continue; } if (now >= e.at) { e.at = now + e.ms; out.push(...fire(e.f)); if (!mind || !mind.R) break; } } return out; }

  /* ── 말 알아듣기 ── 가르친 재주 이름, 내 코드, 타고난 낱말 차례로 본다 */
  const CAN = { sit: 0, jump: 0, spin: 0, come: 0, wake: 0, sleep: 0, roll: 1, dance: 1, sing: 1, flip: 2 };
  const WORDS = [[/앉아|앉자|앉을|앉으/, 'sit'], [/공중제비|뒤집/, 'flip'], [/굴러|구르|빵!|빵야/, 'roll'], [/점프|뛰어|폴짝/, 'jump'], [/돌아|빙글|돌자/, 'spin'], [/이리|일루|와 ?봐|와라|따라와|가자/, 'come'], [/일어나|기상/, 'wake'], [/잘 ?자|자자|코 ?자|누워/, 'sleep'], [/춤/, 'dance'], [/노래|불러 ?줘/, 'sing'], [/안녕|반가|하이/, 'hi'], [/사랑|좋아|예뻐|예쁘|귀여|귀엽|착하|최고|고마|잘했/, 'love'], [/이름/, 'name'], [/배고|간식|맘마/, 'food']];
  function listen(text) {
    const p = cur(); if (!p) return []; if (p.age < 0) return egg('말하면'); const t = String(text), R = brain(), trick = R && [...R.tricks].sort((a, b) => b.n.length - a.n.length).find(x => t.replace(/\s/g, '').includes(x.n.replace(/\s/g, ''))); if (trick) return fire(trick.f);
    if (R && R.on.말하면) { const out = think('말하면', t); if (out.length) return out; } const w = (WORDS.find(([r]) => r.test(t)) || [])[1]; if (!w) return t.replace(/\s/g, '').startsWith(p.name) && t.trim().length <= p.name.length + 2 ? think('부르면') : [A('lean'), A('emote', '점점점')];
    if (w in CAN && p.age < CAN[w]) return [A('fall'), A('say', any('아직 어려워요', '더 크면 할래요'))]; if (w === 'sing') return [A('note', '도'), A('note', '미'), A('note', '솔'), A('note', '높은도'), A('note', '솔'), A('note', '미'), A('note', '도')]; if (w === 'hi') return [A('jump'), A('say', '안녕!')]; if (w === 'love') return [A('emote', '하트'), A('spin'), A('emote', '하트')]; if (w === 'name') return [A('say', p.named ? `${p.name}${World.josa(p.name, '이에요', '예요')}` : '이름을 지어 주세요')]; if (w === 'food') return [A('say', '간식 있어요?'), A('jump')]; return [A(w)];
  }

  /* ── 몸 ── q = { x, y, flip, acts, cur, … } 를 시킨 대로 움직인다. 펫 집, 미션 화면, 광장이 함께 쓴다
     env = { say(글), come(), walk(가로로 몇 도트), loud 소리를 낼지 } */
  const MS = { jump: 460, spin: 600, roll: 720, flip: 760, dance: 1900, sit: 420, sleep: 700, wake: 260, fall: 1300, emote: 620, say: 1000, note: 250, lean: 520, come: 200 };
  const order = (q, list) => { q.acts = [...(q.acts || []), ...list].slice(0, 60); };
  const cry = (k, loud) => { if (!loud) return; const c = (KIND[k] || {}).cry || [4]; c.forEach((n, i) => setTimeout(() => Sound.met(n), i * 90)); };
  function begin(q, a, now, env) {
    const [v] = a.a || []; a.on = now; a.end = now + (a.do === 'wait' ? (Number(v) || 0) * 1000 : MS[a.do] || 300); if (!/^(sit|emote|say|note|wait|sleep|lean)$/.test(a.do)) q.sit = false; if (!/^(sleep|wait|emote)$/.test(a.do)) q.nap = false;
    if (a.do === 'say') { env.say(String(v || '')); if (env.loud) Sound.met(dice.int(3, 6)); } else if (a.do === 'emote') { q.mood = v; q.moodAt = now; if (env.loud) Sound.met(1); } else if (a.do === 'sit') q.sit = true; else if (a.do === 'sleep') { q.sit = true; q.nap = true; } else if (a.do === 'note') { if (v !== '쉼' && env.loud) Sound.note(v); q.mood = '음표'; q.moodAt = now; } else if (a.do === 'dance') { q.mood = '음표'; q.moodAt = now; if (env.loud) [0, 2, 4, 2, 5, 4].forEach((k, i) => setTimeout(() => Sound.pluck(k), i * 180)); } else if (a.do === 'fall') { q.mood = '물방울'; q.moodAt = now; } else if (a.do === 'come') env.come && env.come(); else if (a.do === 'walk') { a.left = Math.abs(v) * 16; a.way = v < 0 ? -1 : 1; a.end = now + a.left * 26 + 500; q.flip = a.way > 0; } else if (/jump|flip|roll|spin/.test(a.do) && env.loud) Sound.tap(); return a;
  }
  function tick(q, now, dt, env) {
    let a = q.cur; if (a && (now >= a.end || (a.do === 'walk' && a.left <= 0))) a = q.cur = null; if (!a && q.acts && q.acts.length) { a = q.cur = begin(q, q.acts.shift(), now, env); q.busyAt = now; } q.step = false;
    if (a && a.do === 'walk') { const s = Math.min(a.left, 44 * dt / 1000); a.left -= s; env.walk(s * a.way); q.step = true; } else if (a && a.do === 'roll') env.walk((q.flip ? 1 : -1) * 20 * dt / MS.roll);
  }
  const resting = q => !q.cur && !(q.acts && q.acts.length);
  function pose(q, now) {
    const a = q.cur, k = a ? clamp((now - a.on) / (a.end - a.on), 0, 1) : 0, P = { shut: !!q.nap, sit: !!q.sit && (!a || /^(sit|emote|say|note|wait|sleep|lean)$/.test(a.do)), land: !!q.sit, flip: !!q.flip, up: 0 }; if (q.happy > now) { P.shut = true; } if (!a) return P;
    if (a.do === 'jump') P.up = Math.sin(k * Math.PI) * 11; else if (a.do === 'spin') { P.flip = Math.floor(k * 6) % 2 ? !P.flip : P.flip; P.up = Math.sin(k * Math.PI) * 4; } else if (a.do === 'roll') { P.turn = (q.flip ? 1 : 3) * Math.floor(k * 4) % 4; P.shut = true; } else if (a.do === 'flip') { P.up = Math.sin(k * Math.PI) * 20; P.turn = Math.floor(k * 4) % 4; } else if (a.do === 'dance') { P.flip = Math.floor(k * 8) % 2 ? !P.flip : P.flip; P.up = [0, 3, 0, 2][Math.floor(k * 16) % 4]; P.shut = k > 0.2; } else if (a.do === 'fall') { P.turn = k < 0.12 ? 1 : k < 0.74 ? 2 : k < 0.86 ? 1 : 0; P.up = k < 0.12 ? 5 : 0; P.shut = k < 0.8; } else if (a.do === 'lean') P.lean = [1, 0, -1, 0][Math.floor(k * 8) % 4]; else if (a.do === 'note') { P.up = k < 0.5 ? 2 : 0; P.shut = true; } else if (a.do === 'say') P.up = k < 0.3 && Math.floor(k * 20) % 2 ? 1 : 0; return P;
  }
  /* 머리 위의 표정과 잠든 표시 */
  function face(b, q, L, now) { const x = Math.round(q.x), y = Math.round(q.y) - Look.petTall(L) - 4; if (q.nap) { const k = (now / 900) % 1, i = Math.floor(now / 900) % 2; b.a(1 - k, () => b.txt('z', x + (q.flip ? -10 : 5) + i * 3, y - 6 - k * 8, '#ffffff')); } if (q.mood && now - q.moodAt < 1700) { const k = 1 - (now - q.moodAt) / 1700; b.a(Math.min(1, k * 3), () => b.emo(q.mood, x - 3, y - 7 - Math.round((1 - k) * 5))); } }

  /* ── 다른 사람에게 보내기 ── 몸짓 하나를 글자 하나와 값으로 줄인다 */
  const CODE = { jump: 'j', spin: 'p', roll: 'r', flip: 'f', dance: 'd', sit: 's', sleep: 'z', wake: 'k', fall: 'x', lean: 'n', walk: 'w', wait: 'i', emote: 'e', note: 'm', say: 't' }, BACK = Object.fromEntries(Object.entries(CODE).map(([k, v]) => [v, k]));
  const encode = list => { let s = ''; for (const a of list) { const c = CODE[a.do]; if (!c) continue; const one = c + (a.a && a.a[0] !== undefined ? String(a.a[0]).replace(/[,;|~]/g, ' ') : ''); if (s.length + one.length + 1 > 160) break; s += (s ? ',' : '') + one; } return s; };
  const decode = s => String(s).split(',').slice(0, 40).map(x => { const k = BACK[x[0]], v = x.slice(1); if (!k) return null; if (k === 'walk') return A(k, clamp(Math.round(+v) || 0, -12, 12)); if (k === 'wait') return A(k, clamp(+v || 0, 0, 10)); if (k === 'emote') return Say.EMOTES.includes(v) ? A(k, v) : null; if (k === 'note') return Say.NOTES.includes(v) ? A(k, v) : null; if (k === 'say') return A(k, Say.clean(v, 30)); return A(k); }).filter(Boolean);

  /* 예전부터 따라다니던 친구가 있으면 그 친구를 펫으로 삼는다. 색은 그대로 둔다 */
  function start() { const v = (Store.d.look || {}).v, B = box(); if (B.on || !v || !has(Look.PETS, v.pet || '')) return; if (!has(B.list, v.pet)) { const was = Store.d.badges.pet; Store.d.badges.pet ||= Date.now(); take(v.pet).c = v.petC || ''; if (!was) Store.d.badges.pet = Date.now(); } B.on = v.pet; B.t = Date.now(); Store.keep(); }
  const daily = () => { const P = box(), k = dayKey(); if (P.met === k) return []; P.met = k; Store.keep(); return think('오늘 처음 보면'); };
  /* 작은 그림 한 장 */
  const icon = (L, { w = 24, h: hh = 24, t = 4, flip = false, pose: ps } = {}) => { const c = canvas(w, hh, { class: 'pet-pic' }); Look.pet(c.getContext('2d'), L, w / 2, hh - 2 - ((Look.PETS[L.pet] || {}).fly ? 1 : 0), t, flip, false, { land: true, ...ps }); return c; };
  return { POINT, KIND, AGE, FOODS, WHEN, SAMPLE, steps, stageAt, ageOf, ageName, isEgg, box, cur, take, pick, tag, lookOf, worn, follow, follows, nameIt, paint, gain, care, eat, program, learn, brain, think, verbs, tricks, doTrick, clock, listen, order, tick, pose, face, resting, cry, encode, decode, daily, start, icon, past, CAN, A, get bad() { return mind && mind.bad; }, get code() { return box().c || ''; }, hear: f => { ears.add(f); return () => ears.delete(f); } };
})();
