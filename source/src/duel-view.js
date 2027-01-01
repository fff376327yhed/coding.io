/* ── 대결 화면 ── */
const Foe = (() => {
  const ROWS = {
    m1: ['....k......k....', '.....k....k.....', '.....kkkkkk.....', '....kkwkkwkk....', '...aaakkkkaaa...', '..aahaakkaahaa..', '.aakkaakkaakkaa.', '.aakkaakkaakkaa.', 'kaaaaaakkaaaaaak', '.aaakkakkakkaaa.', '.AaakkakkakkaaA.', 'k.AaaaakkaaaaA.k', '...AAAAkkAAAA...', '..k..k....k..k..'],
    m2: ['................', '.....aaaaa......', '...aaahhhaaa....', '..aahhaaahhaa.w.', '..ahhaaAaahha.k.', '.aahaAAAaahaa.b.', '.aahaAAaahhaa.bb', '.aahhaaahhaaabbb', '..aahhhhhaaabbkb', '..AaaaaaaaAabbbb', '.bbAAAAAAAbbbbb.', 'bbbbbbbbbbbbbb..', '.BBBBBBBBBBBB...', '................'],
    m3: ['................', '.......aaaa.....', '......ahhaaa....', '......akaaka....', '......aaaaaa....', '......AakkaA....', '.......aaaa.....', '......AaaaaA....', '.aaa...aaaa.....', 'aahaa.AaaaaA....', 'aaaaaaaaaaA.....', '.aaAaaAaaA......', '..AA.AA.AA......', '................'],
    m4: ['................', '.a............a.', 'aaa..a....a..aaa', 'aaaa.aa..aa.aaaa', 'aAaaaaaaaaaaaaAa', 'aAAaahaaaahaaAAa', 'aA.aakkaakkaa.Aa', 'a..aakkaakkaa..a', '...aaaaaaaaaa...', '....aawaawaa....', '.....AaaaaA.....', '......AAAA......', '......A..A......', '................'],
    m5: ['.....aaaaaa.....', '...aaaaaaaaaa...', '..aahaaaaaaaaa..', '..ahaaaaaaaaaa..', '.aaakkaaakkaaaa.', '.aaakkaaakkaaaa.', '.aaaaaaaaaaaaaa.', '.aaaaakkkaaaaaa.', '.aaaakkkkkaaaaa.', '.aaaaakkkaaaaaA.', '.aaaaaaaaaaaaaA.', '.aaAaaaAaaaAaaA.', '.aA.aaA.aaA.aA..', '.A...A...A...A..'],
    m6: ['................', '.aa..........aa.', 'aa.a........a.aa', 'aaaa........aaaa', '.aa..k....k..aa.', '..a..k....k..a..', '..aaaaaaaaaaaa..', '...ahhaaaaaaaa..', '..aakkaaaakkaaa.', '..aaaaaaaaaaaaa.', '..AaaakkkkaaaaA.', '...AAaaaaaaAA...', '..a.a.a..a.a.a..', '.a..a......a..a.'],
    m7: ['................', '................', '......aaaa......', '....aaaaaaaa....', '...aahhaaaaaa...', '..aahhaaaaaaaa..', '..ahaaaaaaaaaa..', '.aaakkaaaakkaaa.', '.aaakkaaaakkaaa.', '.aaaaaaaaaaaaaa.', '.aaaaakkkkaaaaa.', '.AaaaaaaaaaaaaA.', '.AAaaaaaaaaaaAA.', '..AAAAAAAAAAAA..'],
    m8: ['k.....k..k.....k', '.k...k....k...k.', '.k..k.aaaa.k..k.', '..kk.aahhaa.kk..', '....aaaaaaaa....', 'kkkkakkaakkakkkk', '....akkaakka....', '.kkkaaaaaaaakkk.', 'k...aaakkaaa...k', '..kkAaaaaaaAkk..', '.k..kAAAAAAk..k.', 'k..k........k..k', '...k........k...', '................'],
    m9: ['.....aaaaaa.....', '...aahhaaaaaa...', '..aahhaaaaaaaa..', '..ahaaaaaaaaaa..', '..aakkaaaakkaa..', '..aakkaaaakkaa..', '..aaaaakkaaaaa..', '...aaaakkaaaa...', '..aaAaaaaaaAaa..', '.aa.aa.aa.aa.aa.', '.a..aa.aa.aa..a.', 'aa.aa..aa..aa.aa', 'A..A...AA...A..A', '................'],
    m10: ['....y..y..y.....', '....yyyyyyy.....', '....yryryry.....', '..k.aaaaaaa.k...', '...aahhaaaaa....', '..aaakkaakkaaa..', 'k.aaakkaakkaaa.k', 'kkaaaaaaaaaaaakk', '..aawkwkwkwaaa..', '.kaaakkkkkkaaak.', 'k.AaaaaaaaaaaA.k', '...AaaaaaaaaA...', '.kk.AAAAAAAA.kk.', 'k...k......k...k']
  };
  const INK = { m1: ['#e5533f', '#b93a2b', '#ff9b87'], m2: ['#f79448', '#c96a22', '#ffd08a'], m3: ['#7cc15a', '#4f8f38', '#c4eca6'], m4: ['#8a63c9', '#5f4296', '#c5a6f2'], m5: ['#eef3ff', '#b4c2e6', '#ffffff'], m6: ['#f0693f', '#b9432a', '#ffb08f'], m7: ['#6fd0e8', '#3c9dbb', '#d9f6ff'], m8: ['#6b5a86', '#463a5c', '#b8a6d6'], m9: ['#ef86ad', '#bd5680', '#ffc9dd'], m10: ['#9c2f4a', '#671c31', '#e0768f'] };
  const ink = id => { const [a, A, hh] = INK[id]; return { a, A, h: hh, k: '#2b2a3d', w: '#fffdf6', y: '#ffd44d', r: '#e5533f', b: '#eab676', B: '#b98550' }; }, cache = new Map();
  const sprite = id => { if (cache.has(id)) return cache.get(id); const c = document.createElement('canvas'), g = c.getContext('2d'), rows = ROWS[id], I = ink(id); c.width = 18; c.height = 16; for (let y = -1; y <= rows.length; y++) for (let x = -1; x < 17; x++) { const at = (i, j) => (rows[j] || '')[i] && rows[j][i] !== '.' ? rows[j][i] : '', v = at(x, y); if (v) { g.fillStyle = I[v]; g.fillRect(x + 1, y + 1, 1, 1); } else if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) { g.fillStyle = 'rgba(43,42,61,0.75)'; g.fillRect(x + 1, y + 1, 1, 1); } } cache.set(id, c); return c; };
  const still = id => { const c = canvas(18, 16, { class: 'folk' }); c.getContext('2d').drawImage(sprite(id), 0, 0); return c; };
  return { sprite, still };
})();

function duelView(id = '') {
  const P = Plaza, D = Duel, rec = Store.d.duel ||= {}; rec.win ||= {}; const me = P.who() || { name: '나', animal: 'beaver' }, W = 200, H = 96, stage = canvas(W, H, { class: 'duel-stage' }), MON = D.MONSTERS;
  let foe = null, play = null, raf = 0, left = false, t = 8, tab = /^[a-z0-9]{16}$/.test(id) ? 'folk' : 'bug', fast = false, near = null, now = 0;
  const opened = m => { const i = MON.indexOf(m); return i === 0 || Store.d.set.open || !!rec.win[MON[i - 1].id]; }, first = () => MON.find(m => !rec.win[m.id] && opened(m)) || MON[MON.length - 1];
  const side = k => { const name = h('b', {}), hp = h('i', {}), n = h('span', {}), pips = h('div', { class: 'pips', role: 'img' }, Array.from({ length: 9 }, () => h('u', {}))); return { el: h('div', { class: 'duelist ' + k }, h('div', {}, name, n), h('div', { class: 'hpbar' }, hp), pips), set(o) { if (o.name) name.textContent = o.name; if (o.hp != null) { hp.style.width = `${Math.max(0, o.hp / o.max * 100)}%`; hp.className = o.hp / o.max < 0.3 ? 'low' : ''; n.textContent = `${o.hp} / ${o.max}`; } if (o.energy != null) { [...pips.children].forEach((u, i) => { u.className = i < o.energy ? 'on' : ''; }); pips.setAttribute('aria-label', `힘 ${o.energy}`); } } }; };
  const A = side('a'), B = side('b'), banner = h('div', { class: 'duel-end px', hidden: true, role: 'status' }), log = h('ol', { class: 'duel-log', 'aria-label': '대결 기록' }), note = h('div', { 'aria-live': 'polite' }), about = h('div', { class: 'duel-foe px' }), list = h('div', { class: 'duel-list' }), bubbles = { a: h('span', { class: 'talk', hidden: true }), b: h('span', { class: 'talk', hidden: true }) };

  /* ── 상대 고르기 ── */
  function pick(f) {
    foe = f; stop(); banner.hidden = true; log.replaceChildren(); note.replaceChildren(); A.set({ name: me.name, hp: D.FULL, max: D.FULL, energy: 1 }); B.set({ name: f.name, hp: f.hp || D.FULL, max: f.hp || D.FULL, energy: 1 }); draw();
    card(); drawList();
  }
  /* 상대 소개 */
  function card() { const f = foe, won = rec.win[f.id]; about.replaceChildren(f.mon ? Foe.still(f.id) : Folk.still(f.animal), h('div', {}, h('p', { class: 'label' }, f.name, won ? h('span', { class: 'rate' }, '★'.repeat(won), h('i', {}, '★'.repeat(3 - won))) : ''), h('p', {}, f.tip), h('details', { class: 'fold' }, h('summary', {}, h('b', {}, '상대 코드 보기')), paper(f.code)))); }
  const mon = m => ({ ...m, mon: true });
  function drawList() {
    if (tab === 'bug') { list.replaceChildren(...MON.map((m, i) => { const on = opened(m), won = rec.win[m.id] || 0; return h('button', { type: 'button', class: 'foe' + (foe && foe.id === m.id ? ' now' : ''), disabled: !on, onclick: () => { Sound.tap(); pick(mon(m)); }, 'aria-label': `${i + 1}번 ${m.name}${on ? won ? `, 별 ${won}개` : '' : ', 앞의 상대를 먼저 이겨야 해요'}` }, Foe.still(m.id), h('b', {}, on ? m.name : '???'), h('span', { class: 'rate' }, '★'.repeat(won), h('i', {}, '★'.repeat(3 - won)))); })); return; }
    if (!near) { list.replaceChildren(h('p', { class: 'lead' }, '겨룰 이웃을 찾는 중이에요…')); return; }
    list.replaceChildren(...(near.length ? near.map(f => h('button', { type: 'button', class: 'foe' + (foe && foe.id === f.id ? ' now' : ''), onclick: () => { Sound.tap(); pick(f); } }, Folk.still(f.animal), h('b', {}, f.name), h('small', {}, f.own ? `${f.f}층, 직접 쓴 코드` : `${f.f}층, 연습 코드`), rec.win[f.id] ? h('em', {}, '이김') : '')) : [h('p', { class: 'lead' }, '아직 겨룰 이웃이 없어요.')]));
  }
  async function findFolk() {
    let codes = {}; try { codes = await Town.call('duels.json?orderBy=%22t%22&limitToLast=30') || {}; pub.hidden = false; } catch { /* 아직 대결 코드 자리가 없다 */ } let towers = []; try { towers = await Town.list(); } catch { /* 마을에 못 감 */ } if (left) return;
    const mine = (Store.d.me || {}).id, hide = Store.d.hide || {}, all = new Map(), ok = a => Town.ANIMALS.some(x => x[0] === a) ? a : 'cat';
    for (const [k, v] of Object.entries(codes)) if (v && typeof v.c === 'string' && k !== mine && !hide[k]) all.set(k, { id: k, name: Town.soft(String(v.n || '이웃').slice(0, 10)), animal: ok(v.a), f: clamp(Math.floor(v.f) || 0, 0, 45), code: v.c.slice(0, 3000), own: true, t: v.t, tip: '이웃이 직접 쓴 코드예요. 코드를 읽어 보면 빈틈이 보일 거예요.' });
    for (const v of towers) if (v.id !== mine && !all.has(v.id)) all.set(v.id, { id: v.id, name: v.n, animal: v.a, f: v.f, code: D.practice(v.f), own: false, t: v.t, tip: '아직 대결 코드를 올리지 않은 이웃이에요. 지은 층에 맞는 연습 코드로 싸워요.' });
    near = [...all.values()].sort((x, y) => (y.own - x.own) || y.t - x.t).slice(0, 40); if (tab === 'folk') { const f = near.find(x => x.id === id) || (foe && !foe.mon ? null : near[0]); if (f) pick(f); else drawList(); }
  }
  const seg = h('div', { class: 'seg small', role: 'group', 'aria-label': '상대' }, [['bug', '버그 사다리'], ['folk', '이웃']].map(([k, n]) => h('button', { type: 'button', 'aria-pressed': String(k === tab), onclick: e => { tab = k; [...seg.children].forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); Sound.tap(); if (k === 'bug') pick(mon(first())); else if (near && near[0]) pick(near[0]); drawList(); } }, n)));

  /* ── 내 코드 ── */
  const ed = makeEditor({ value: rec.c ?? D.START, min: 9, label: '대결 코드 편집기', onRun: () => start(), onInput: v => { rec.c = v; rec.t = Date.now(); ed.clear(); Store.save(); } }), go2 = h('button', { class: 'btn px', type: 'button', onclick: () => start() }, svg('play'), h('span', {}, '싸우기')), quick = h('input', { type: 'checkbox', id: 'duel-fast', onchange: e => { fast = e.target.checked; } });
  const share = h('input', { type: 'checkbox', id: 'duel-pub', onchange: async e => { const on = e.target.checked; if (on && !P.who()) { e.target.checked = false; nameDialog(() => render()); return; } rec.pub = on; Store.save(); say.textContent = on ? '올리는 중이에요…' : '내리는 중이에요…'; try { await send(on); say.textContent = on ? '올렸어요. 이제 이웃이 내 코드와 겨룰 수 있어요.' : '내렸어요.'; } catch { rec.pub = !on; e.target.checked = !on; say.textContent = '지금은 할 수 없어요. 잠시 뒤에 다시 해 주세요.'; } } }), say = h('p', { class: 'small-print', role: 'status' }), pub = h('div', { class: 'duel-pub', hidden: true }, h('label', { class: 'check' }, share, h('span', {}, '내 코드를 올려서 이웃과 겨루기', h('small', {}, '올린 코드는 누구나 볼 수 있어요'))), say); share.checked = !!rec.pub; let sent = '';
  async function send(on) { const m = P.who(); await Town.keyed({ ['duels/' + m.id]: on ? { c: ed.value.slice(0, 3000) || 'attack();', n: m.name, a: m.animal, f: Store.count(), w: Object.keys(rec.win).length, t: { '.sv': 'timestamp' } } : null }, Net.live ? 320 : 1400); sent = on ? ed.value : ''; }

  /* ── 싸우기 ── */
  function start() {
    if (!window.acorn) return; stop(); const code = ed.value, test = D.think(code, { hp: 100, energy: 1, last: '' }, { hp: foe.hp || 100, energy: 1, last: '' }, 1, Math.random); ed.clear(); note.replaceChildren(); banner.hidden = true; log.replaceChildren();
    if (test.error) { ed.mark(test.error.line, '', 'err'); Sound.oops(); note.replaceChildren(h('div', { class: 'note err px' }, h('h2', {}, `${test.error.line}번째 줄에서 멈췄어요`), h('p', {}, rich(test.error.ko)), test.error.tip ? h('p', {}, rich(test.error.tip)) : '')); return; }
    Store.d.stats.runs++; Store.attend(); rec.n = (rec.n || 0) + 1; Store.save(); const sim = D.fight({ code }, foe, Math.floor(Math.random() * 1e9)); play = { sim, i: 0, at: now, hit: false }; go2.lastChild.textContent = '다시 싸우기'; if (innerWidth <= 860) stage.scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
    A.set({ hp: D.FULL, max: D.FULL, energy: 1 }); B.set({ hp: foe.hp || D.FULL, max: foe.hp || D.FULL, energy: 1 }); if (rec.pub && sent !== code) send(true).catch(() => {});
  }
  function stop() { play = null; for (const k of 'ab') bubbles[k].hidden = true; ed.clear(); }
  const word = (o, n) => o.error ? '에러가 나서 멍하니 있었어요' : o.weak ? `${D.SKILL[o.tried][0]}를 하려 했지만 힘이 모자라요` : !o.act ? '아무것도 안 했어요' : o.act === 'heal' ? `회복 +${o.heal}` : o.dmg ? `${D.SKILL[o.act][0]} ${o.dmg}` : D.SKILL[o.act][0];
  function land(T) {
    A.set({ hp: T.a.hp, max: play.sim.a.max, energy: T.a.energy }); B.set({ hp: T.b.hp, max: play.sim.b.max, energy: T.b.energy }); const big = Math.max(T.a.dmg, T.b.dmg); if (big > 24) Sound.thud(); else if (big) Sound.pop(); else if (T.a.heal || T.b.heal) Sound.met(4); else Sound.tap();
    log.prepend(h('li', {}, h('i', {}, `${T.turn}턴`), h('button', { type: 'button', onclick: () => T.a.line && ed.mark(T.a.line, '') }, h('span', {}, word(T.a)), h('span', {}, word(T.b)))));
  }
  function finish() {
    const s = play.sim, w = s.win, code = ed.value; let n = 0; for (let k = 1; k <= 100; k++) if (D.fight({ code }, foe, k * 7919).win > 0) n++; const stars = w > 0 ? n >= 95 ? 3 : n >= 70 ? 2 : 1 : 0, was = rec.win[foe.id] || 0; play = null; for (const k of 'ab') bubbles[k].hidden = true; ed.clear();
    if (w > 0) { rec.win[foe.id] = Math.max(was, stars); rec.t = Date.now(); Store.save(); P.did('duel'); award('duel1'); if (!foe.mon) award('rival'); if (MON.every(m => rec.win[m.id])) award('duel10'); Sound.fanfare(); const r = stage.getBoundingClientRect(); Fx.burst([r.x + r.width * 0.3, r.y + r.height * 0.5], 26); } else Sound.oops();
    const why = w > 0 ? '' : reason(s), next = foe.mon ? MON[MON.findIndex(m => m.id === foe.id) + 1] : null; banner.hidden = false;
    banner.replaceChildren(h('h2', {}, w > 0 ? '이겼어요!' : w < 0 ? '졌어요' : '비겼어요'), w > 0 ? h('p', { class: 'rate big' }, '★'.repeat(stars), h('i', {}, '★'.repeat(3 - stars))) : '', h('p', {}, `이 코드로 100번 싸우면 ${n}번 이겨요.`, w > 0 && stars < 3 ? ' 95번을 넘기면 별 세 개예요.' : ''), why ? h('p', { class: 'why' }, rich(why)) : '', h('div', { class: 'go' }, w > 0 && next ? h('button', { class: 'btn small px', type: 'button', onclick: () => pick(mon(next)) }, `다음 상대, ${next.name}`) : h('button', { class: 'btn small px', type: 'button', onclick: () => { banner.hidden = true; ed.ta.focus(); } }, '코드 고치기'), h('button', { class: 'btn plain small px', type: 'button', onclick: () => start() }, '다시 싸우기')));
    drawList(); if (w > 0) card(); if (w > 0 && foe.id === 'm10' && !was) toast(h('b', {}, '버그 대왕을 이겼어요'), h('span', {}, '꾸미기 물건 트로피가 열렸어요'));
  }
  /* 진 까닭을 기록에서 찾아 알려 준다 */
  function reason({ turns: T }) {
    const n = f => T.filter(f).length, err = T.find(x => x.a.error); if (err) return `${err.turn}턴에 에러가 났어요. ${err.a.error.ko}`; const weak = n(x => x.a.weak), idle = n(x => !x.a.act && !x.a.weak), blocked = n(x => x.a.dmg && x.b.act === 'guard'), smashed = n(x => x.b.act === 'smash' && x.a.act !== 'guard'), full = Math.max(...T.map(x => x.a.energy)), used = n(x => /smash|heal/.test(x.a.act));
    if (weak > 1) return `힘이 모자란데 큰 기술을 불러서 ${weak}턴을 그냥 보냈어요. [[me.energy >= 3]]인지 먼저 물어보세요.`; if (idle > 2) return `아무 기술도 안 부른 턴이 ${idle}번이에요. 마지막에 [[else]]로 [[attack();]]을 넣어 보세요.`; if (!used && full >= 5) return `힘이 ${full}까지 찼는데 한 번도 안 썼어요. 힘이 3이 되면 [[smash();]]를 써 보세요.`; if (smashed > 1) return `상대의 강타를 ${smashed}번 그대로 맞았어요. [[you.energy >= 3]]일 때 [[guard();]]로 막아 보세요.`; if (blocked > T.length / 4) return `상대가 막고 있을 때 때린 공격이 ${blocked}번이에요. [[you.last === "guard"]]인 다음 턴을 노려 보세요.`; if (!n(x => x.a.act === 'heal')) return '체력이 낮을 때 [[heal();]]로 회복하면 더 오래 버텨요.'; return '아깝게 졌어요. 숫자를 조금씩 바꿔 보세요.';
  }

  /* ── 그림 ── */
  function draw() {
    const g = stage.getContext('2d'), b = Art.brush(g, t); g.imageSmoothingEnabled = false; const dark = night(); b.r(0, 0, W, H, dark ? '#1a2350' : '#9fd6f2'); for (let i = 0; i < 9; i++) b.r(i * 24 + ((i * 7) % 5), 34 - (i * 11) % 9, 20, 30, dark ? '#26346e' : '#86c4e6'); for (let i = 0; i < 34; i++) { b.disc(i * 6, 47 + (i % 3), 3, ['#e5533f', '#ffd44d', '#5bb35a', '#3f7fd9', '#9a79d6', '#f6a6bb'][(i * 5) % 6]); b.r(i * 6 - 3, 50 + (i % 3) + (play && (t + i) % 6 < 2 ? -1 : 0), 7, 8, dark ? '#35386d' : '#5b6fa8'); }
    b.r(0, 56, W, H - 56, '#ecd6a0'); b.r(0, 56, W, 2, '#c9a866'); for (let i = 0; i < 40; i++) b.r((i * 37) % W, 60 + (i * 13) % 34, 3, 1, i % 2 ? '#dcc288' : '#f7e7bd'); for (const y of [50, 54]) b.r(0, y, W, 1, y === 50 ? '#fffdf6' : '#84c9f2');
    const T = play && play.sim.turns[play.i], k = play ? (now - play.at) / pace() : 0, body = (who, o, x, dir) => {
      let dx = 0, up = 0, tint = ''; if (T && o) { const go3 = k > 0.25 && k < 0.6 ? Math.sin((k - 0.25) / 0.35 * Math.PI) : 0; if (o.act === 'attack') dx = go3 * 34 * dir; if (o.act === 'smash') { dx = go3 * 56 * dir; up = go3 * 14; } const they = who === 'a' ? T.b : T.a; if (they.dmg && k > 0.42 && k < 0.75) { dx -= dir * 5; tint = Math.floor(k * 30) % 2 ? '#ffffff' : ''; } }
      const X = Math.round(x + dx), Y = 84 - Math.round(up) - ((t + x) % 12 < 2 ? 1 : 0); g.fillStyle = 'rgba(20,22,46,0.22)'; g.fillRect(X - 14, 84, 28, 3); const dead = play === null && !banner.hidden && ((who === 'a' && lost === 'a') || (who === 'b' && lost === 'b'));
      const img = who === 'a' ? Folk.sprite(me.animal, Folk.RIGHT, 0, tint) : foe.mon ? Foe.sprite(foe.id) : Folk.sprite(foe.animal, Folk.LEFT, 0, tint), z = who === 'b' && foe.id === 'm10' ? 3 : 2; g.save(); g.translate(X, Y); if (who === 'b' && foe.mon) g.scale(-1, 1); if (dead) { g.globalAlpha = 0.5; g.rotate(dir * -1.5); } g.drawImage(img, -img.width * z / 2, -img.height * z + 2, img.width * z, img.height * z); if (tint && foe.mon && who === 'b') { g.globalAlpha = 0.5; g.globalCompositeOperation = 'lighter'; g.drawImage(img, -img.width * z / 2, -img.height * z + 2, img.width * z, img.height * z); } g.restore();
      if (T && o && k > 0.2 && k < 0.9) { if (o.act === 'guard') { b.a(0.75, () => { for (let i = -3; i <= 3; i++) b.r(X + dir * (18 - Math.abs(i)), 66 + i * 4, 3, 4, '#84c9f2'); }); } if (o.act === 'charge') for (let i = 0; i < 6; i++) b.r(X - 14 + i * 5, 80 - ((t * 5 + i * 9) % 30), 2, 4, '#ffd44d'); if (o.act === 'heal') for (let i = 0; i < 4; i++) { const y = 78 - ((t * 4 + i * 11) % 28), q = X - 12 + i * 7; b.r(q, y, 1, 5, '#5bd07a'); b.r(q - 2, y + 2, 5, 1, '#5bd07a'); } }
      const they = T && (who === 'a' ? T.b : T.a); if (they && they.dmg && k > 0.44) { const y = 40 - (k - 0.44) * 16; if (they.act === 'smash' && k < 0.7) for (let i = 0; i < 8; i++) { const a = i * 0.785, r = (k - 0.44) * 90; b.r(X + Math.cos(a) * r, 64 + Math.sin(a) * r, 3, 3, i % 2 ? '#ffd44d' : '#ff7a3c'); } b.num(they.dmg, X - 5 + 1, y + 1, '#2b2a3d'); b.num(they.dmg, X - 5, y, they.act === 'smash' ? '#ffd44d' : '#ffffff'); } if (o && o.heal && k > 0.44) b.num(o.heal, X - 5, 40 - (k - 0.44) * 16, '#5bd07a');
    };
    body('a', T && T.a, 54, 1); if (foe) body('b', T && T.b, 146, -1); if (T) b.num(T.turn, 97, 4, dark ? '#fff' : '#2b2a3d');
  }
  let lost = ''; const pace = () => fast ? 170 : 760;
  function loop(ms) {
    if (left) return; raf = requestAnimationFrame(loop); now = ms; t = 8 + Math.floor(ms / 125); if (play) {
      const T = play.sim.turns[play.i], k = (now - play.at) / pace(); if (k > 0 && !play.shown) { play.shown = true; for (const s of 'ab') { const o = T[s], el = bubbles[s]; el.hidden = !(o.say || o.act || o.weak || o.error); el.textContent = o.say || (o.act ? D.SKILL[o.act][0] : o.weak ? '힘이 모자라!' : '?!'); } if (T.a.line && !fast) ed.mark(T.a.line, D.SKILL[T.a.act] ? D.SKILL[T.a.act][0] : ''); } if (k > 0.45 && !play.hit) { play.hit = true; land(T); }
      if (k >= 1) { if (play.i + 1 < play.sim.turns.length) { play.i++; play.at = now; play.hit = play.shown = false; } else { lost = play.sim.win > 0 ? 'b' : play.sim.win < 0 ? 'a' : ''; finish(); } }
    } draw();
  }
  const help = h('details', { class: 'fold' }, h('summary', {}, h('b', {}, '쓸 수 있는 말'), h('span', {}, '누르면 코드에 들어가요')), h('ul', { class: 'deco-help' }, D.WORDS.map(([c, s]) => h('li', {}, h('button', { type: 'button', onclick: () => { Sound.tap(); ed.insert(c); } }, h('code', {}, c.split('\n')[0] + (c.includes('\n') ? ' …' : ''))), h('span', {}, s)))));
  const el = h('div', { class: 'rooms duel' }, h('section', { class: 'room-left' }, h('div', { class: 'duel-top' }, A.el, B.el), h('div', { class: 'duel-box' }, stage, h('div', { class: 'duel-says', 'aria-hidden': 'true' }, bubbles.a, bubbles.b), banner), h('div', { class: 'room-under' }, seg, list, h('p', { class: 'label' }, '대결 기록'), log)),
    h('section', { class: 'room-right' }, h('header', {}, h('div', {}, h('h1', {}, '코드 대결'), h('p', {}, '주먹 대신 코드로 겨뤄요')), h('div', { class: 'room-steps' }, h('button', { class: 'icon', type: 'button', 'aria-label': '광장으로', title: '광장으로', onclick: () => go('plaza') }, svg('back')))), h('div', { class: 'room-desk' }, about, h('p', { class: 'label' }, '내 대결 코드'), ed.el, chipRow(['attack();', 'guard();', 'charge();', 'smash();', 'heal();', 'if (|) {\n  \n}', 'else {\n  |\n}', 'me.hp', 'me.energy', 'you.energy', 'you.last', 'turn'], ed), h('div', { class: 'runbar' }, go2, h('label', { class: 'check' }, quick, '빨리 보기'), h('button', { class: 'link', type: 'button', onclick: () => { ed.value = D.START; rec.c = D.START; Store.save(); } }, '처음 코드로')), note, help, pub)));
  pick(tab === 'bug' ? mon(first()) : { id: 'wait', name: '이웃', animal: 'cat', code: 'attack();', tip: '이웃을 찾는 중이에요…', f: 0 }); if (Town.on) findFolk(); else near = [];
  duelView.now = { get foe() { return foe; }, get playing() { return !!play; }, pick, MON, mon, ed };
  return { el, enter() { raf = requestAnimationFrame(loop); }, leave() { left = true; cancelAnimationFrame(raf); duelView.now = null; } };
}
