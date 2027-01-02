/* ═══════════════════════════════════════════════════════════
   5-4. 마을: 이웃의 탑 구경하기
   Firebase Realtime Database를 REST로만 쓴다. 규칙은 source/town-rules.json
     towers/{번호}               이름, 동물, 층, 미션, 의뢰, 금별, 출근일, 마지막으로 쌓은 때
     rooms/{번호}                꾸민 방들 (JSON을 글자로 바꾼 것)
     flowers/{받는 탑}/{놓은 탑}  꽃 종류
     keys/{번호}                 그 탑을 고칠 수 있는 비밀 열쇠. 아무도 읽을 수 없다
   ═══════════════════════════════════════════════════════════ */
const TOWN_URL = 'https://coding-577c0-default-rtdb.firebaseio.com', SITE_URL = 'https://fff376327yhed.github.io/coding.io/';
const Town = (() => {
  const on = !!TOWN_URL && !(window.claude && window.claude.use), NOW = { '.sv': 'timestamp' };
  const ANIMALS = [['beaver', '비버'], ['cat', '고양이'], ['rabbit', '토끼'], ['dog', '강아지'], ['bear', '곰'], ['fox', '여우'], ['penguin', '펭귄'], ['frog', '개구리'], ['chick', '병아리'], ['duck', '오리'], ['pig', '돼지']], KINDS = new Set(ANIMALS.map(a => a[0]));
  const code = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join('');
  const int = (v, max) => clamp(Math.floor(Number(v)) || 0, 0, max);
  const RUDE = /씨+발|시발(?!점)|ㅅㅂ|ㅆㅂ|병신|ㅂㅅ|좆|존나|개새|새끼야|지랄|ㅈㄹ|니애미|느금|섹스|창녀|fuck|shit|bitch|porn/gi, soft = t => String(t).replace(RUDE, '♥♥');
  let list = [], listAt = 0, timer = 0, busy = false, lastAt = 0, fails = 0, roomSent = '', bedAt = 0;
  const me = () => Store.d.me && Store.d.me.on ? Store.d.me : null;

  async function call(path, body) {
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 12000), text = body && JSON.stringify(body);
    try {
      const r = await fetch(`${TOWN_URL}/${path}`, { signal: stop.signal, ...(body ? { method: 'PATCH', body: text, keepalive: new Blob([text]).size < 60000 } : {}) });
      if (!r.ok) throw Object.assign(new Error('town'), { status: r.status }); return r.status === 204 ? null : await r.json();
    } finally { clearTimeout(t); }
  }

  /* ── 받은 것 다듬기: 남이 쓴 값이므로 크기와 종류를 믿지 않는다 ── */
  const NONE = '이름 없는 이웃', gone = id => !!(Store.d.hide || {})[id] || (Guard.has(id, 'w') && !(me() && me().id === id));
  const neat = (id, v) => ({ id, raw: v.n, n: Guard.name(id, v.n, NONE), a: KINDS.has(v.a) ? v.a : 'cat', f: int(v.f, FLOORS.length), q: int(v.q, 999), g: int(v.g, 99), d: int(v.d, 9999), p: int(v.p, MISSIONS), t: Number(v.t) || 0, l: Look.read(v.l), y: int(v.y, 999) });
  const CAP = { n: 24, h: 9, count: 8, water: 24 }, flat = v => typeof v === 'string' || typeof v === 'number' ? soft(String(v).slice(0, 80)) : '';
  const SHAPE = { num: 'n h count water total price coin temp sum rings', rows: 'lines rows cs did fish outs notes items line a b', dots: 'hs hits', flags: 'on', bool: 'rain umb fan zzz open card finger alarm rare lit go fire done' }, shapeOf = {};
  for (const [k, names] of Object.entries(SHAPE)) names.split(' ').forEach(n => { shapeOf[n] = k; });
  /* 방마다 쓰는 값의 이름은 정해져 있다. 이름에 맞는 꼴로 고치고 모자라거나 넘치는 것은 버린다 */
  const tidy = o => Object.fromEntries(Object.entries(o).slice(0, 16).map(([k, v]) => {
    const list = Array.isArray(v) ? v.slice(0, 64) : [];
    return [k, { num: () => v === null ? null : Number.isFinite(v) ? clamp(v, k in CAP ? 0 : -1e7, CAP[k] ?? 1e7) : 0, rows: () => list.map(flat), dots: () => list.map(x => clamp(Number(x) || 0, 0, 10)), flags: () => list.map(x => x === true), bool: () => v === true }[shapeOf[k]]?.() ?? (v === null || shapeOf[k] === 'num' ? null : flat(v))];
  }));
  const pixels = s => s && Array.isArray(s.items) ? { bg: String(s.bg || '').slice(0, 24), items: s.items.slice(0, 60).filter(Array.isArray).map(r => [String(r[0]).slice(0, 1), ...[1, 2, 3, 4].map(i => clamp(Number(r[i]) || 0, -1, 2)), String(r[5] ?? '').slice(0, 24)]) } : undefined;
  function unpack(text) {
    let o = null; try { o = JSON.parse(text); } catch { /* 깨진 값 */ } const { s = {}, q = {}, g = [], d = {}, y = null } = o && typeof o === 'object' ? o : {}, gold = new Set(Array.isArray(g) ? g : []);
    const rec = FLOORS.map((F, i) => s && s[F.id] && typeof s[F.id] === 'object' ? { s: F.web ? { shot: pixels(s[F.id].shot) } : tidy(s[F.id]), gold: gold.has(i + 1), lit: (REQUESTS[F.id] || []).map((x, k) => k < int((q || {})[F.id], 9)), d: Deco.tidy((d || {})[F.id]) } : null);
    return { rec, out: Deco.tidy(y, true) };
  }
  const bare = f => ({ rec: FLOORS.map((F, i) => i < f ? { s: {}, gold: false, lit: [], d: null } : null), out: null });
  /* ── 보낼 것 싸기 ── */
  const passed = () => FLOORS.reduce((a, F) => a + (Store.floor(F.id) ? F.steps.length : Math.min(Store.d.at[F.id] || 0, F.steps.length)), 0);
  const mine = () => ({ n: Store.d.me.name, a: Store.d.me.animal, f: Store.count(), q: Store.solved(), g: FLOORS.filter(F => (Store.floor(F.id) || {}).gold).length, d: Store.d.days.length, p: passed(), /* 차림새와 정원 물건 수는 새 규칙을 켠 서버만 받는다 */ ...(Live.on ? { l: Look.code().slice(0, 400), y: (Store.d.garden || {}).hide ? 0 : Math.min(999, (((Store.d.garden || {}).v || {}).i || []).length) } : {}) });
  const hex = c => { const m = /^rgba?\((\d+), (\d+), (\d+)/.exec(c); return m ? '#' + m.slice(1, 4).map(x => (+x).toString(16).padStart(2, '0')).join('') : String(c).slice(0, 24); }, r2 = x => Math.round(x * 100) / 100;
  const ROOM_MAX = 39500;
  function pack() {
    const decos = Object.entries(Store.d.deco || {}).filter(([id, v]) => v && v.D && (id === 'out' || Store.floor(id))).map(([id, v]) => [id, v.D, JSON.stringify(v.D).length]).sort((a, b) => a[2] - b[2]); let drop = 0;
    for (const most of [44, 44, 44, 28, 28, 16, 8]) {
      const s = {}, q = {}, g = [];
      FLOORS.forEach((F, i) => { const r = Store.floor(F.id); if (!r) return; const sh = F.web && r.s && r.s.shot; s[F.id] = F.web ? (sh ? { shot: { bg: hex(sh.bg), items: sh.items.slice(0, most).map(([k, x, y, w, hh, v]) => [k, r2(x), r2(y), r2(w), r2(hh), hex(v)]) } } : {}) : tidy(r.s || {}); const n = lampsOf(F).filter(Boolean).length; if (n) q[F.id] = n; if (r.gold) g.push(i + 1); });
      const kept = decos.slice(0, Math.ceil(decos.length * (1 - drop))), d = Object.fromEntries(kept.filter(([id]) => id !== 'out').map(([id, D]) => [id, D])), y = (kept.find(([id]) => id === 'out') || [])[1];
      const text = JSON.stringify({ s, q, g, ...(Object.keys(d).length ? { d } : {}), ...(y ? { y } : {}) }); if (text.length <= ROOM_MAX) return text; drop += 0.17;
    }
    return '{}';
  }
  const print = t => { let x = 5381; for (let i = 0; i < t.length; i++) x = (x * 33 ^ t.charCodeAt(i)) >>> 0; return x.toString(36); };

  /* 열쇠와 함께 보내기. 한 번에 하나씩, 정해진 틈을 두고 보낸다 */
  let line = Promise.resolve();
  const keyed = (more, gap = 1400) => line = line.catch(() => {}).then(async () => { const m = Store.d.me, wait = gap - (Date.now() - lastAt); if (wait > 0) await new Promise(r => setTimeout(r, wait)); lastAt = Date.now(); await call('.json?print=silent', { ['keys/' + m.id]: { s: m.key, t: NOW }, ...more }); });
  const send = more => keyed(more);
  /* 내 탑을 마을에 올린다 */
  async function push(force) {
    const m = me(); if (!on || !m || busy || (Guard.barred && !force)) return; clearTimeout(timer); timer = 0;
    const sum = mine(), rooms = pack(), a = print(JSON.stringify(sum)), b = print(rooms); if (!force && m.sent === a + b) return;
    busy = true;
    try { await send({ ['towers/' + m.id]: { ...sum, t: NOW }, ...(force || roomSent !== b ? { ['rooms/' + m.id]: rooms } : {}) }); roomSent = b; m.sent = a + b; fails = 0; Store.save(); const x = list.find(v => v.id === m.id); if (x) Object.assign(x, sum, { raw: sum.n, t: Date.now() }); }
    catch (e) { fails++; if (force) throw e; if (fails < 5) timer = setTimeout(push, 30000 * fails); }
    finally { busy = false; }
  }
  addEventListener('visibilitychange', () => { if (document.hidden && timer) push(); });

  return {
    on, ANIMALS, me, soft, tidy, pack, call, code, print, keyed, cached: () => list,
    later() { if (!on || !me() || busy) return; clearTimeout(timer); timer = setTimeout(push, 5000); },
    async list(force) {
      if (!force && Date.now() - listAt < 20000) return list;
      const [o] = await Promise.all([call('towers.json?orderBy=%22t%22&limitToLast=100'), Guard.ready()]); list = Object.entries(o || {}).filter(([id, v]) => v && typeof v === 'object' && !gone(id)).map(([id, v]) => neat(id, v)); listAt = Date.now(); return list;
    },
    /* 관리자가 가린 방은 층수만 남기고 빈 방으로 보여 준다. 본인과 관리자에게는 그대로 보인다 */
    async visit(id) { const [t, rooms, fl] = await Promise.all([call(`towers/${id}.json`), call(`rooms/${id}.json`), call(`flowers/${id}.json`), Guard.ready()]), self = (Store.d.me || {}).id === id, hid = Guard.has(id, 'h') || Guard.has(id, 'w'); return t && (self || Guard.boss || !Guard.has(id, 'w')) ? { info: neat(id, t), hid, ...(hid && !self && !Guard.boss ? bare(int(t.f, FLOORS.length)) : unpack(rooms)), flowers: Object.fromEntries(Object.entries(fl || {}).map(([k, v]) => [k, int(v, 9) || 1])) } : null; },
    async join(name, animal) { const old = Store.d.me; Store.d.me = { ...(old || { id: code(16), key: code(32) }), name, animal, on: true }; try { await push(true); listAt = 0; } catch (e) { Store.d.me = old; throw e; } Store.save(); },
    async leave() { const m = me(); await send({ ['towers/' + m.id]: null, ['rooms/' + m.id]: null }); m.on = false; m.sent = ''; roomSent = ''; list = list.filter(x => x.id !== m.id); listAt = 0; Store.save(); },
    async give(id, k) { await send({ [`flowers/${id}/${me().id}`]: k }); },
    /* 가린 것이 바뀌면 받아 둔 목록의 이름도 다시 본다 */
    review() { list = list.filter(x => !gone(x.id)); for (const x of list) x.n = Guard.name(x.id, x.raw, NONE); },
    /* 이름을 함께 적어 두면 나중에 다시 볼 사람을 고를 수 있다 */
    hide(id, n = '') { (Store.d.hide ||= {})[id] = n || 1; list = list.filter(x => x.id !== id); Store.save(); }, show(id) { if (Store.d.hide) Store.d.hide[id] = 0; listAt = 0; Store.save(); },
    /* 이웃이 내 탑 앞에 놓고 간 꽃 */
    async myBed(show, fresh) {
      const m = me(); if (!on || !m) return; const had = m.bed || []; if (had.length) show(had);
      if (Date.now() - bedAt < 60000) return; bedAt = Date.now();
      try {
        const now = Object.values(await call(`flowers/${m.id}.json`) || {}).map(v => int(v, 9) || 1); if (JSON.stringify(now) === JSON.stringify(had)) return; m.bed = now; Store.save(); show(now);
        if (now.length > had.length) { const c = canvas(9, 11); Art.flower(c, now[now.length - 1]); toast(c, h('b', {}, `새 꽃 ${now.length - had.length}송이가 피었어요`), h('span', {}, '이웃이 내 탑에 들러서 놓고 갔어요')); fresh(); }
      } catch { /* 꽃은 다음에 와서 봐도 된다 */ }
    }
  };
})();

const agoOf = t => { const m = Math.max(0, (Date.now() - t) / 60000); return m < 10 ? '방금' : m < 60 ? `${Math.floor(m)}분 전` : m < 1440 ? `${Math.floor(m / 60)}시간 전` : m < 2880 ? '어제' : `${Math.floor(m / 1440)}일 전`; };
const animalCanvas = (kind, mood = 'idle') => { if (kind === 'beaver') { const c = canvas(24, 26, { class: 'pet boss' }); Art.face(c, 9, mood); return c; } const c = canvas(14, 16, { class: 'pet' }); Art.resident(c, kind, 9, mood); return c; };
const townError = e => h('div', { class: 'note err px' }, h('h2', {}, '마을에 가는 길이 막혔어요'), h('p', {}, Guard.barred ? '지금은 다른 사람과 함께하는 기능을 쓸 수 없어요. 내 진도는 그대로예요.' : e && e.status === 401 ? '마을에서 이 일을 허락하지 않았어요. 잠시 뒤에 다시 해 주세요.' : '인터넷 연결을 확인하고 다시 눌러 주세요.'));

/* ── 마을: 길가에 늘어선 작은 탑들과 이웃 목록 ── */
function townView() {
  const row = h('div', { class: 'street-row' }), street = h('div', { class: 'street', role: 'region', 'aria-label': '마을 길', tabindex: '0' }, row), folks = h('ol', { class: 'folks' }), count = h('p', { class: 'lead', role: 'status' }, '이웃들을 불러오는 중이에요…'), card = h('div', { class: 'my-lot' }), wrap = h('div', { class: 'street-box' }, street);
  let sort = 'high', gone = false, draws = [], io = null; const N = FLOORS.length, zones = FLOORS.map(F => [BAND[F.zone], ['#d2553a', '#1e9384', '#c98a1c', '#4f74bd', '#b04a68', '#5b5ca6', '#3f8fb3', '#8a5cb8', '#3f4f7a'][F.zone]]);
  const order = a => [...a].sort(sort === 'high' ? (x, y) => y.f - x.f || y.p - x.p || y.t - x.t : (x, y) => y.t - x.t);
  const where = v => v.f >= N ? '탑 완공' : `${v.f}층까지`;
  function drawCard() {
    const m = Town.me();
    card.replaceChildren(...(m ? [animalCanvas(m.animal), h('div', {}, h('p', { class: 'label' }, `${m.name}의 탑 (나)`), h('p', {}, `${where({ f: Store.count() })} 올렸고, 받은 꽃은 ${(m.bed || []).length}송이예요. 층을 올리면 마을에도 저절로 올라가요.`)), h('div', { class: 'go' }, h('button', { class: 'btn small px', onclick: () => go('visit-' + m.id) }, '내 탑 보기'), shareButton(m.id), h('button', { class: 'btn plain small px', onclick: () => joinDialog(() => { drawCard(); load(true); }) }, '바꾸기'))]
      : [animalCanvas('beaver'), h('div', {}, h('p', { class: 'label' }, '내 탑도 마을에 세워 보세요'), h('p', {}, '이웃이 내 방을 구경하고 꽃을 놓고 갈 수 있어요.')), h('div', { class: 'go' }, h('button', { class: 'btn small px', onclick: () => joinDialog(() => { drawCard(); load(true); }) }, '내 탑 세우기'))]));
  }
  function draw(all) {
    const m = Town.me(), list = order(all); draws = []; top.hidden = !list.length; if (io) io.disconnect();
    count.textContent = list.length ? `탑 ${list.length}채가 있어요. 눌러서 구경 가 보세요.` : '아직 아무도 없어요. 첫 번째 이웃이 되어 보세요.';
    io = new IntersectionObserver(es => es.forEach(e => { e.target.seen = e.isIntersecting; if (e.isIntersecting && e.target.paint) e.target.paint(9); }), { root: street, rootMargin: '0px 120px' });
    const kids = [], decor = name => { const c = canvas(name === 'empty' ? 40 : name === 'lamp' ? 18 : 30, 46, { class: 'decor' }); Art.plot(c, name, { night: night(), season: SEASON }); return c; };
    kids.push(decor('tree'));
    list.forEach((v, i) => {
      const c = canvas(54, Art.miniHeight(v.f)), b = h('button', { class: 'lot' + (m && m.id === v.id ? ' mine' : ''), type: 'button', onclick: () => go('visit-' + v.id), 'aria-label': `${v.n}, ${where(v)}. 구경 가기` }, c, h('b', {}, v.n), h('span', {}, where(v)));
      b.paint = t => Art.mini(c, t + i * 9, { n: v.f, total: N, zones, kind: v.a, night: night(), mine: m && m.id === v.id }); draws.push(t => b.seen && b.paint(t)); io.observe(b); kids.push(b); if (i % 3 === 1) kids.push(decor('lamp')); if (i % 3 === 2) kids.push(decor('tree'));
    });
    for (let i = list.length; i < 6; i++) { kids.push(decor('empty')); if (i % 2) kids.push(decor('tree')); } kids.push(decor('tree'));
    row.replaceChildren(...kids); row.style.setProperty('--tall', `${Math.max(120, ...list.map(v => Art.miniHeight(v.f))) * 2 + 76}px`);
    folks.replaceChildren(...list.map(v => h('li', {}, h('button', { type: 'button', class: m && m.id === v.id ? 'mine' : '', onclick: () => go('visit-' + v.id) }, animalCanvas(v.a), h('span', { class: 'who' }, h('b', {}, v.n, m && m.id === v.id ? h('i', {}, '나') : ''), h('small', {}, v.f >= N ? '45층 탑을 완공했어요' : `${v.f + 1}층 ${FLOORS[v.f].name} 짓는 중`)), h('span', { class: 'far' }, h('strong', {}, where(v)), h('progress', { max: MISSIONS, value: v.p, 'aria-label': `미션 ${MISSIONS}개 중 ${v.p}개` }), h('small', {}, `미션 ${Math.round(v.p / MISSIONS * 100)}%, 의뢰 ${v.q}개, ${agoOf(v.t)}`))))));
  }
  async function load(force) { try { const all = await Town.list(force); if (!gone) draw(all); } catch (e) { if (!gone && !Town.cached().length) { count.textContent = ''; folks.replaceChildren(h('li', {}, townError(e), h('button', { class: 'btn px', style: 'margin-top:12px', onclick: () => { folks.replaceChildren(); load(true); } }, '다시 가 보기'))); } } }
  const seg = h('div', { class: 'seg', role: 'group', 'aria-label': '차례' }, [['high', '높은 탑부터'], ['new', '최근에 쌓은 탑부터']].map(([k, t]) => h('button', { type: 'button', 'aria-pressed': String(k === sort), onclick: e => { sort = k; [...seg.children].forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); Sound.tap(); draw(Town.cached()); street.scrollLeft = 0; } }, t)));
  const top = h('div', { class: 'town-top' }, seg, h('button', { class: 'link', type: 'button', onclick: () => load(true) }, '새로 고침'));
  drawCard(); Town.myBed(() => { if (!gone) drawCard(); }, () => {}); if (Town.cached().length) draw(Town.cached()); load();
  const off = Ticker.add(t => draws.forEach(f => f(t))), calmDown = weatherOn(wrap);
  return { el: h('div', { class: 'page town' }, h('div', {}, h('h1', {}, '마을'), count, wrap, card, top, folks)), leave() { gone = true; off(); calmDown(); if (io) io.disconnect(); } };
}
function shareButton(id) {
  const url = (location.protocol === 'https:' ? location.href.split('#')[0] : SITE_URL) + '#visit-' + id;
  return h('button', { class: 'btn plain small px', type: 'button', onclick: async e => { const b = e.currentTarget, was = b.textContent; try { await navigator.clipboard.writeText(url); b.textContent = '주소를 복사했어요'; } catch { dialog(h('h2', {}, '내 탑 주소'), h('p', {}, url)); } setTimeout(() => { b.textContent = was; }, 2200); } }, '주소 복사');
}

/* ── 내 탑 세우기, 이름과 동물 바꾸기, 빼기 ── */
function joinDialog(done = () => {}) {
  const m = Town.me(), old = Store.d.me || {}; let animal = old.animal || 'beaver', busy = false;
  const name = h('input', { id: 'nick', type: 'text', maxlength: 10, value: old.name || '', placeholder: '예: 벽돌왕', autocomplete: 'off', 'aria-describedby': 'nick-say' }), note = h('div', { 'aria-live': 'polite' });
  const zoo = h('div', { class: 'zoo', role: 'group', 'aria-label': '동물 고르기' }, Town.ANIMALS.map(([k, t]) => h('button', { type: 'button', 'aria-pressed': String(k === animal), 'aria-label': t, title: t, onclick: e => { animal = k; [...zoo.children].forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); Sound.met(Town.ANIMALS.findIndex(a => a[0] === k) % 5); } }, animalCanvas(k))));
  const say = (t, err) => note.replaceChildren(h('div', { class: 'note px' + (err ? ' err' : '') }, h('p', {}, t)));
  const ok = h('button', { class: 'btn px', type: 'button', onclick: async () => {
    const n = name.value.trim(); if (busy) return; if (!n) { say('이름을 적어 주세요.', true); name.focus(); return; } if (Town.soft(n) !== n) { say('다른 이름을 지어 주세요.', true); name.focus(); return; }
    busy = true; ok.disabled = true; say(m ? '바꾸는 중이에요…' : '탑을 세우는 중이에요…');
    try { await Town.join(n, animal); Sound.fanfare(); d.close(); Fx.burst([innerWidth / 2, innerHeight / 2], 26); if (!m) toast(animalCanvas(animal, 'happy'), h('b', {}, '마을에 탑을 세웠어요'), h('span', {}, '이제 이웃이 구경 올 수 있어요')); done(); } catch (e) { note.replaceChildren(townError(e)); busy = false; ok.disabled = false; }
  } }, m ? '바꾸기' : '마을에 세우기');
  const d = Store.count() < 1 ? dialog(h('h2', {}, '먼저 1층을 지어 주세요'), h('p', {}, '1층을 완공하면 내 탑을 마을에 세울 수 있어요.'), h('div', { class: 'go' }, h('button', { class: 'btn px', onclick: () => { d.close(); go('floor-1'); } }, '1층 지으러 가기'), h('button', { class: 'btn plain px', onclick: () => d.close() }, '닫기')))
    : dialog(h('h2', {}, m ? '이름과 동물 바꾸기' : '내 탑을 마을에 세우기'), h('label', { class: 'label', for: 'nick' }, '마을에서 쓸 이름 (10글자까지)'), name, h('p', { id: 'nick-say', class: 'lead', style: 'margin:0' }, '진짜 이름이나 학교, 전화번호는 적지 마세요.'), h('p', { class: 'label' }, '나를 나타낼 동물'), zoo,
      h('div', { class: 'hands' }, h('p', { class: 'label' }, '이웃에게 보이는 것'), h('p', {}, '이름과 동물, 몇 층까지 올렸는지와 진행도, 내가 꾸민 방과 그 안에 적힌 글자예요. 내가 쓴 코드는 보이지 않아요.')), note,
      h('div', { class: 'go' }, ok, h('button', { class: 'btn plain px', onclick: () => d.close() }, '닫기'), m ? h('button', { class: 'link', type: 'button', onclick: async () => { if (busy) return; busy = true; say('탑을 옮기는 중이에요…'); try { await Town.leave(); d.close(); toast(h('b', {}, '마을에서 내 탑을 뺐어요'), h('span', {}, '내 진도는 그대로예요. 언제든 다시 세울 수 있어요')); done(); } catch (e) { busy = false; note.replaceChildren(townError(e)); } } }, '마을에서 내 탑 빼기') : ''));
  name.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) ok.click(); });
}

/* ── 이웃의 탑 구경하기 ── */
const FLOWER_NAME = ['튤립', '해바라기', '들국화', '제비꽃', '벚꽃', '위더장미'];
function visitView(id) {
  const box = h('div', { class: 'home' }, h('div', { class: 'scene-box going' }, h('p', { role: 'status' }, '이웃집에 가는 중이에요…'))); let T = null, gone = false, tour = 0;
  const lost = (...kids) => box.replaceChildren(h('div', { class: 'scene-box going' }, h('div', {}, ...kids, h('button', { class: 'btn px', onclick: () => go('town') }, '마을로 돌아가기'))));
  Town.visit(id).then(v => {
    if (gone) return; if (!v) { lost(h('p', {}, '이 탑은 이제 마을에 없어요.')); return; }
    const { info, rec, out, flowers } = v, m = Town.me(), self = !!m && m.id === id, done = rec.filter(Boolean).length, i = rec.findIndex(r => !r), next = i < 0 ? FLOORS.length + 1 : i + 1, N = FLOORS.length;
    T = towerScene({ rec, out, next, label: `${info.n}의 탑`, host: info.a, pet: info.l && info.l.pet ? { L: info.l } : null, tap: no => roomDialog(no, rec[no - 1], info), foot: `${info.n}의 마당이에요. 이웃이 놓고 간 꽃 ${Object.keys(flowers).length}송이가 피어 있어요.`, rideText: '1층부터 올라가며 구경하기' });
    const foot = T.view.querySelector('.soil'), bed = () => { const l = Object.values(flowers); T.plant(l); foot.textContent = l.length ? `${info.n}의 마당에 이웃이 놓고 간 꽃 ${l.length}송이가 피어 있어요.` : `${info.n}의 마당이에요. 아직 꽃이 없어요.`; };
    const say = h('p', { 'aria-live': 'polite', class: 'gave' }, m && flowers[m.id] ? '내가 놓은 꽃이 피어 있어요. 다른 꽃을 누르면 바뀌고, 같은 꽃을 누르면 거둬요.' : ''); let busy = false;
    const pots = h('div', { class: 'pots', role: 'group', 'aria-label': '꽃 고르기' }, FLOWER_NAME.map((t, k) => { const c = canvas(9, 11); Art.flower(c, k + 1); return h('button', { type: 'button', 'aria-label': t, title: t, 'aria-pressed': String(!!m && flowers[m.id] === k + 1), onclick: e => give(k + 1, e.currentTarget) }, c); }));
    async function give(k, b) {
      const now = Town.me(); if (!now) { joinDialog(() => render()); return; } if (busy) return; busy = true; const back = flowers[now.id] === k; say.textContent = back ? '꽃을 거두는 중이에요…' : '꽃을 심는 중이에요…';
      if (back) { try { await Town.give(id, null); delete flowers[now.id]; b.setAttribute('aria-pressed', 'false'); say.textContent = '꽃을 거뒀어요.'; if (!gone) bed(); } catch { say.textContent = '꽃을 거두지 못했어요. 잠시 뒤에 다시 눌러 주세요.'; } busy = false; return; }
      try { await Town.give(id, k); flowers[now.id] = k; [...pots.children].forEach(x => x.setAttribute('aria-pressed', String(x === b))); if (gone) return; bed(); T.toGround(); T.cheer(); Sound.fanfare(); Fx.burst(b, 18, ['꽃', '하트']); say.textContent = `${World.josa(FLOWER_NAME[k - 1], FLOWER_NAME[k - 1] + '을', FLOWER_NAME[k - 1] + '를')} 놓았어요. ${info.n}의 마당에 피었어요.`; award('flower'); }
      catch { say.textContent = '꽃을 놓지 못했어요. 잠시 뒤에 다시 눌러 주세요.'; } busy = false;
    }
    const all = [...Town.cached()].sort((x, y) => y.f - x.f || y.p - x.p), at = all.findIndex(x => x.id === id), to = all.length > 1 ? all[(at + 1) % all.length] : null;
    const side = h('aside', { class: 'side visit' }, h('div', { class: 'host' }, animalCanvas(info.a, 'happy'), h('div', {}, h('h1', {}, info.n), h('p', {}, self ? '이웃에게는 내 탑이 이렇게 보여요.' : `마지막으로 쌓은 때: ${agoOf(info.t)}`))), v.hid ? h('p', { class: 'note px' }, self ? '지금은 꾸민 방이 이웃에게 보이지 않아요.' : Guard.boss ? '가려 둔 방이에요. 관리자에게만 이렇게 보여요.' : '관리자가 이 탑의 꾸민 방을 가렸어요.') : '',
      h('div', { class: 'way' }, h('p', {}, h('b', {}, done >= N ? `${N}층 완공` : `${done}층까지 올렸어요`), done < N ? h('span', {}, `${next}층 ${FLOORS[next - 1].name} 짓는 중`) : ''), h('progress', { max: MISSIONS, value: info.p, 'aria-label': `미션 ${MISSIONS}개 중 ${info.p}개` }), h('p', { class: 'small' }, `미션 ${MISSIONS}개 중 ${info.p}개 통과 (${Math.round(info.p / MISSIONS * 100)}%)`)),
      h('dl', { class: 'nums more' }, [['푼 의뢰', `${info.q}개`], ['금별 층', `${info.g}개`], ['출근한 날', `${info.d}일`], ['받은 꽃', `${Object.keys(flowers).length}송이`]].map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, b)))),
      self ? h('div', { class: 'go' }, shareButton(id), h('button', { class: 'btn plain small px', onclick: () => joinDialog(() => go('town')) }, '이름과 동물 바꾸기')) : h('div', { class: 'gift' }, h('p', { class: 'label' }, '꽃 놓고 가기'), pots, say),
      h('div', { class: 'go' }, to && to.id !== id ? h('button', { class: 'btn px', onclick: () => go('visit-' + to.id) }, `다음 집, ${to.n}`) : '', h('button', { class: 'btn plain px', onclick: () => go(self ? 'garden' : 'garden-' + id) }, self ? '내 정원' : '정원 구경'), h('button', { class: 'btn plain px', onclick: () => go('town') }, '마을로')),
      self ? '' : h('div', { class: 'quiet' }, h('button', { class: 'link', type: 'button', onclick: () => { People.hide(info); go('town'); } }, '이 이웃 안 보기'), Guard.on ? h('button', { class: 'link', type: 'button', onclick: () => Guard.report(info, { kinds: ['room', 'name', 'yard', 'act'], then: () => go('town') }) }, '신고하기') : '', Guard.boss ? h('button', { class: 'link', type: 'button', onclick: () => adminCard(id) }, '관리하기') : ''));
    box.replaceChildren(T.view, side); T.toGround(); bed(); if (!self) award('visit');
    /* 잠깐 마당을 보여 준 다음 꼭대기까지 올라가며 구경시켜 준다 */
    const stay = () => { clearTimeout(tour); tour = 0; }; for (const k of ['wheel', 'pointerdown', 'keydown', 'touchstart']) box.addEventListener(k, stay, { passive: true, once: true });
    if (done > 1 && !calm.matches) tour = setTimeout(() => { if (!gone) T.ride(); }, 1500);
  }).catch(e => { if (!gone) lost(townError(e)); });
  return { el: box, leave() { gone = true; clearTimeout(tour); if (T) T.stop(); } };
}
/* 이웃의 방을 크게 보고 내 방과 견주어 본다 */
function roomDialog(no, r, info) {
  const F = FLOORS[no - 1], my = Store.floor(F.id), st = { t: 0 }, a = roomCanvas(F, r.s, r.lit, { deco: r.d, st }), b = my && Town.me()?.id !== info.id ? roomCanvas(F, my.s, null, { deco: decoOf(F.id) }) : null;
  const d = dialog(h('h2', {}, `${no}층 ${F.name}`), h('p', { class: 'label' }, `${info.n}의 방`), a.c, r.d ? h('p', { class: 'hint-line' }, '꾸민 물건과 주민을 눌러 보세요.') : '', b ? h('p', { class: 'label' }, '내 방') : '', b ? b.c : '', h('p', {}, my ? `${F.topic}에서 배운 것으로 꾸미는 방이에요.` : `${F.topic}에서 배우는 것으로 꾸미는 방이에요. 나도 여기까지 올라가면 지을 수 있어요.`),
    h('div', { class: 'go' }, my ? h('button', { class: 'btn px', onclick: () => { d.close(); go('room-' + no + '-deco'); } }, '내 방 꾸미기') : '', h('button', { class: 'btn plain px', onclick: () => d.close() }, '닫기')));
  a.c.style.cursor = 'pointer'; a.c.addEventListener('click', e => { const q = a.c.getBoundingClientRect(), x = (e.clientX - q.left) / q.width * Art.W, y = (e.clientY - q.top) / q.height * Art.H, i = r.d ? Deco.at(st, x, y) : -1; if (i >= 0) { Bubble.show(e.clientX, e.clientY - 24, Deco.poke(r.d, st, i, st.t)); return; } const p = (st.pals || []).find(([m, n]) => x >= m - 2 && x < m + 14 && y >= n - 6 && y < n + 16); if (p) { Sound.met(dice.int(0, 4)); Bubble.show(e.clientX, e.clientY - 24, dice.pick(CHAT[whoOf(F)[0]] || CHAT.cat)); } });
  const off = Ticker.add(t => { st.t = t; a.draw(t); if (b) b.draw(t); }); d.off = () => { off(); Bubble.shut(); };
}
