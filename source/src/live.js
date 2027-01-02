/* ═══════════════════════════════════════════════════════════
   5-12. 실시간 연결
   Firebase 웹 SDK를 구글 주소에서 받아서 웹소켓 하나로 모든 것을 주고받는다
     online/{번호}       지금 사이트에 있는 사람 { n 이름, a 동물, f 층, w 어디, r 들어간 방, l 차림새, s 한마디, t }
     live/{방}/m/{번호}  같은 방에 있는 사람 { …, p "x,y,방향,뛰기,몇 판째", s 말, e "번호|몸짓;번호|몸짓", k 마지막 번호, g 게임 상태, j 들어온 때, t }
     live/{방}/o/{이름}  같이 쓰는 물건 { v 값, by 마지막으로 만진 사람, t }   방: p1~p6 광장, g번호 정원, t다섯 글자 놀이방
     mail/{받는 이}/{보낸 이}  친구 신청, 초대, 인사, 선물
   쓸 때마다 keys/{번호}에 내 열쇠를 함께 보내서 나라는 것을 보인다. 데이터베이스 규칙이 옛것이면 조용히 물러나고 광장은 net.js로 잇는다
   규칙이 '지금 막 보낸 열쇠'를 보기 때문에 끊길 때 할 일(onDisconnect)을 서버에 맡겨 둘 수 없다. 그래서 창을 닫는 순간 따로 한 통 보내고,
   그것도 못 하고 사라진 사람은 t가 오래된 것으로 안다 (STALE)
   ═══════════════════════════════════════════════════════════ */
const LIVE_URL = TOWN_URL, LIVE_SDK = 'https://www.gstatic.com/firebasejs/13.5.1/';
/* Firebase 콘솔의 웹 앱 설정. apiKey는 비밀번호가 아니라 사이트마다 공개되는 이름표다. 비어 있으면 구글 로그인 단추가 나오지 않는다 */
const FIREBASE = { apiKey: 'AIzaSyCKmW-F7JJdaJiTBm1MOFRrgUAzZ7Vtds0', authDomain: 'coding-577c0.firebaseapp.com', projectId: 'coding-577c0', appId: '1:460070983370:web:2123b4c9ed79271e058633' };

const Live = (() => {
  const NO = 'chagok.nolive', NOW = { '.sv': 'timestamp' }, GAP = 110, BEAT = 25000, STALE = 70000, NAP = 180000, KINDS = new Set(Town.ANIMALS.map(a => a[0]));
  let S = null, app = null, db = null, state = 'off', up = false, skew = 0, all = {}, spot = { w: '', r: '' }, room = null, beat = 0, nap = 0, soon = 0, hailed = 0, ears = new Set(), waits = [], post0 = null, offMail = null, away = false, other = false, barred = false;
  const tell = k => ears.forEach(f => f(k)), num = (v, a, b) => clamp(Math.round(Number(v)) || 0, a, b), time = () => Date.now() + skew;

  /* ── 나 ── 이름을 정하지 않은 사람에게는 귀여운 이름을 붙여 준다 */
  const MOOD = ['졸린', '신난', '배고픈', '느긋한', '수줍은', '씩씩한', '엉뚱한', '용감한', '포근한', '반짝이는', '궁금한', '심심한'];
  function me() {
    let m = Store.d.me; if (!m || !m.id || !m.key) m = Store.d.me = { ...(m || {}), id: Town.code(16), key: Town.code(32), on: false };
    if (!m.name && !m.guest) { const [k, t] = dice.pick(Town.ANIMALS); m.animal ||= k; m.guest = `${dice.pick(MOOD)} ${(Town.ANIMALS.find(a => a[0] === m.animal) || [k, t])[1]}`.slice(0, 10); Store.keep(); } return m;
  }
  const nameOf = m => m.name || m.guest || '새 이웃', card = () => { const m = me(); return { n: nameOf(m), a: m.animal || 'beaver', f: Store.count(), l: Look.code() }; };
  const neat = (id, v) => ({ id, n: Guard.name(id, v.n), a: KINDS.has(v.a) ? v.a : 'cat', f: num(v.f, 0, FLOORS.length), l: Look.read(v.l), t: Number(v.t) || 0 });
  const fresh = (v, old = STALE) => v && typeof v === 'object' && time() - (Number(v.t) || 0) < old, hidden = id => !!(Store.d.hide || {})[id] || Guard.has(id, 'w');

  /* ── 보내기: 모아 두었다가 한 번에. 같은 slot은 나중 것만 보낸다 ── */
  let queue = [], flying = 0, sentAt = 0, timer = 0;
  const put = (o, keys, v) => { const k = keys[0]; if (keys.length === 1) { o[k] = v; return o; } o[k] = put(o[k] && typeof o[k] === 'object' ? { ...o[k] } : {}, keys.slice(1), v); return o; };
  /* 겹치는 자리(한쪽이 다른 쪽의 안쪽)는 함께 보낼 수 없어서 바깥쪽에 합친다 */
  function lay(box, paths) {
    for (const [p, v] of Object.entries(paths)) {
      const over = Object.keys(box).find(q => p !== q && p.startsWith(q + '/')); if (over) { if (box[over] !== null) box[over] = put({ ...box[over] }, p.slice(over.length + 1).split('/'), v); continue; }
      for (const q of Object.keys(box)) if (q.startsWith(p + '/')) delete box[q]; box[p] = v;
    } return box;
  }
  function post(paths, slot = '') {
    return new Promise((ok, no) => {
      if (!S || state === 'no') { no(new Error('offline')); return; } const old = slot && queue.find(q => q.slot === slot && !q.solo);
      if (old) { lay(old.paths, paths); old.ends.push([ok, no]); } else queue.push({ paths: { ...paths }, slot, ends: [[ok, no]] }); pump();
    });
  }
  function pump() {
    if (timer || !queue.length || !up) return; const wait = GAP - (Date.now() - sentAt); if (wait > 0 || flying >= 4) { timer = setTimeout(() => { timer = 0; pump(); }, Math.max(15, wait)); return; }
    const one = queue.findIndex(q => q.solo), now = one >= 0 ? queue.splice(one, 1) : queue.splice(0), box = {}, m = me(); for (const q of now) lay(box, q.paths); sentAt = Date.now(); flying++;
    S.update(S.ref(db), { ...box, ['keys/' + m.id]: { s: m.key, t: NOW } }).then(() => now.forEach(q => q.ends.forEach(e => e[0]())), e => { /* 여럿을 묶어 보내다 막히면 하나씩 따로 보낸다 */ if (now.length > 1) now.forEach(q => queue.push({ ...q, solo: true })); else now[0].ends.forEach(x => x[1](e)); }).finally(() => { flying--; pump(); });
  }
  const send = (paths, slot) => post(paths, slot).then(() => true, () => false);

  /* ── 접속 알리기 ── */
  const quiet = () => !!Store.d.set.hush;
  async function announce() {
    clearTimeout(soon); soon = 0; if (!up || other || barred) return; hailed = Date.now(); const id = me().id;
    try { await post({ ['online/' + id]: quiet() ? null : { ...card(), w: away ? 'away' : spot.w, r: spot.r, s: String(Store.d.me.word || '').slice(0, 24), t: NOW } }, 'online'); if (state !== 'on') { state = 'on'; try { localStorage.removeItem(NO); } catch { /* 막힌 곳 */ } waits.splice(0).forEach(f => f(true)); tell('state'); } }
    catch (e) { if (/PERMISSION/i.test(e.code || e.message || '') && state !== 'on') { /* 관리자가 막은 것인지, 규칙이 옛것인지 가린다 */ await Guard.ready(); if (!barred && state !== 'on') deny(); } }
  }
  const change = () => { if (!S || state === 'no') return; clearTimeout(soon); soon = setTimeout(announce, 350); };
  /* 데이터베이스 규칙이 아직 옛것: 10분 뒤에 들어올 때 다시 해 본다 */
  function deny() { state = 'no'; try { localStorage.setItem(NO, String(Date.now())); } catch { /* 막힌 곳 */ } if (S) S.goOffline(db); queue = []; waits.splice(0).forEach(f => f(false)); tell('state'); }
  /* 관리자가 함께하기를 막은 사람은 잇지 않는다. 구글 로그인은 그대로 쓸 수 있게 준비만 해 둔다 */
  function bar(v) {
    if (v === barred) return; barred = v; if (v) { if (state === 'off') return; if (room) room.cut(); if (S) S.goOffline(db); state = 'no'; queue = []; waits.splice(0).forEach(f => f(false)); tell('state'); }
    else if (!S) { state = 'off'; start(); } else location.reload();
  }
  function onUp(v) {
    const was = up; up = !!v; if (!up) { if (was) tell('state'); return; } announce(); if (room) room.enter(); pump();
  }
  /* 창이 닫힐 때: 웹소켓으로 보낸 것은 버려지므로 따로 한 통 보낸다 */
  function farewell() {
    if (!S || state !== 'on') return; const m = me(), text = JSON.stringify({ ['keys/' + m.id]: { s: m.key, t: NOW }, ['online/' + m.id]: null, ...(room ? { [`live/${room.code}/m/${m.id}`]: null } : {}) }), url = `${LIVE_URL}/.json?x-http-method-override=PATCH&print=silent`, mail = t => { try { if (navigator.sendBeacon(url, new Blob([t], { type: 'text/plain' }))) return; } catch { /* 아래로 */ } fetch(url, { method: 'POST', body: t, keepalive: true }).catch(() => {}); };
    mail(text);
    /* 나만 쓰던 물건(own)은 늘 치우고, 마지막으로 나가는 사람은 방도 치운다. 하나가 거절돼도 나머지는 지워지도록 내가 둔 것만 하나씩 보낸다 */
    if (room) for (const k of [...room.own, ...(room.size <= 1 ? room.trash : [])]) { const o = /\/o\/(\w+)$/.exec(k); if (!o || (room.o.get(o[1]) || {}).by === m.id) mail(JSON.stringify({ ['keys/' + m.id]: { s: m.key, t: NOW }, [k]: null })); }
  }

  async function start() {
    if (!Town.on || S || state !== 'off') return; try { if (Date.now() - Number(localStorage.getItem(NO) || 0) < 600000) { state = 'no'; tell('state'); return; } } catch { /* 막힌 곳 */ } state = 'wait';
    try { const [A, D] = await Promise.all([import(LIVE_SDK + 'firebase-app.js'), import(LIVE_SDK + 'firebase-database.js')]); app = A.initializeApp({ ...FIREBASE, apiKey: FIREBASE.apiKey || undefined, databaseURL: LIVE_URL }); db = D.getDatabase(app); S = D; if (wire) wire.postMessage('me'); } catch { state = 'no'; waits.splice(0).forEach(f => f(false)); tell('state'); return; }
    if (barred) { S.goOffline(db); state = 'no'; waits.splice(0).forEach(f => f(false)); tell('state'); return; }
    S.onValue(S.ref(db, '.info/serverTimeOffset'), s => { skew = Number(s.val()) || 0; }); S.onValue(S.ref(db, '.info/connected'), s => onUp(s.val()));
    const set = s => { all[s.key] = s.val(); tell('online'); }, bad = () => deny(); S.onChildAdded(S.ref(db, 'online'), set, bad); S.onChildChanged(S.ref(db, 'online'), set, () => {}); S.onChildRemoved(S.ref(db, 'online'), s => { delete all[s.key]; tell('online'); /* 다른 창이 나가면서 내 것까지 지웠으면 다시 알린다 */ if (s.key === me().id && up && state === 'on' && !other && !quiet() && !document.hidden && Date.now() - hailed > 4000) change(); }, () => {});
    const box = S.ref(db, 'mail/' + me().id), got = s => { const v = s.val(); if (v && typeof v === 'object') People.receive(s.key, v); }; S.onChildAdded(box, got, () => {}); S.onChildChanged(box, got, () => {});
    beat = setInterval(() => { if (!up || state !== 'on') return; if (!quiet()) send({ [`online/${me().id}/t`]: NOW }, 'online'); tell('online'); sweep(); }, BEAT);
    setTimeout(() => { if (state === 'wait') waits.splice(0).forEach(f => f(false)); }, 9000);
  }
  /* 인사도 없이 사라진 사람의 자리는 누구나 치울 수 있다 (규칙이 90초 지난 것만 허락한다) */
  function sweep() { const old = Object.entries(all).find(([, v]) => v && time() - (Number(v.t) || 0) > STALE + 30000); if (old && Math.random() < 0.4) send({ ['online/' + old[0]]: null }); }

  /* ── 자리 비움: 다른 창을 보면 표시만 바꾸고, 오래 안 돌아오면 연결을 놓는다. 창을 두 개 열면 나중 것만 잇는다 ── */
  const rest = () => { if (S && state !== 'no') S.goOffline(db); }, bye = () => { farewell(); rest(); }, back = () => { if (S && state !== 'no' && !document.hidden && !other) S.goOnline(db); };
  addEventListener('visibilitychange', () => { clearTimeout(nap); if (!S) return; if (document.hidden) { nap = setTimeout(() => { if (!document.hidden) return; away = true; announce(); nap = setTimeout(bye, NAP); }, 15000); } else { other = false; if (wire) wire.postMessage('me'); back(); if (away) { away = false; change(); } } });
  addEventListener('pagehide', bye); addEventListener('pageshow', e => { if (e.persisted) back(); });
  let wire = null; try { wire = new BroadcastChannel('chagok.live'); wire.onmessage = () => { if (!S || other) return; other = true; if (room) send({ [`live/${room.code}/m/${me().id}`]: null }, 'seat'); setTimeout(() => { if (other) rest(); }, 400); tell('state'); }; } catch { /* 창이 하나뿐인 곳 */ }
  addEventListener('focus', () => { if (other && !document.hidden) { other = false; if (wire) wire.postMessage('me'); back(); if (up) { change(); if (room) room.enter(); } } });

  /* ── 방 ── on: { come(사람, 처음인지), gone(번호), thing(이름, 값, 누가, 언제), lost() } */
  function join(code, on = {}, { beat: pace = 22000, old = STALE } = {}) {
    if (room) room.leave(); const base = `live/${code}`, id = me().id, seat = `${base}/m/${id}`, offs = [], my = { p: '', s: '', e: '', k: 0, g: '', j: Math.round(time()) }; let sent = 0, again = 0, tries = 0, open = true; const sit = ms => { if (again || !open || !up || other || tries > 5) return; tries++; again = setTimeout(() => { again = 0; R.enter(); }, ms * tries); }, gone = new Map(), pulse = setInterval(() => R.sweep(), Math.min(2500, pace / 3));
    const many = () => [...R.m.values()].filter(v => fresh(v, old)).length, save = o => { sent = Date.now(); send(Object.fromEntries([...Object.entries(o).map(([k, v]) => [`${seat}/${k}`, v]), [seat + '/t', NOW]]), 'seat').then(ok => { if (!ok) sit(700); else tries = 0; }); };
    const R = room = {
      code, my, zone: 0, said: 0, trash: [], own: [], m: new Map(), o: new Map(), get open() { return open; }, get size() { return many() + 1; },
      enter() { if (!open || other) return; sent = Date.now(); send({ [seat]: { ...card(), ...my, t: NOW } }, 'seat'); },
      /* 사람이 많으면 조금 천천히 알린다 */
      move(x, y, d = 0, run = 0) { const p = [Math.round(x * 2) / 2, Math.round(y * 2) / 2, d, run, R.zone].join(); if (p === my.p) return; const gap = many() > 8 ? 300 : many() > 3 ? 190 : 120; if (Date.now() - sent < gap) { R.late ||= setTimeout(() => { R.late = 0; if (open && R.next) { const n = R.next; R.next = null; R.move(...n); } }, gap); R.next = [x, y, d, run]; return; } R.next = null; my.p = p; save({ p }); },
      /* 말과 몸짓. 잇달아 하면 한데 묶어 보내므로 번호를 붙여 둔다 (s는 말을 했다는 표시) */
      act({ s = '', e = '' }) { my.k++; const soon = Date.now() - R.said < 170 && my.e; R.said = Date.now(); if (s) my.s = String(s).slice(0, 60); const one = `${my.k}|${s ? 's' : String(e).slice(0, 180)}`, both = soon ? my.e + ';' + one : one; my.e = both.length > 200 ? one : both; save({ s: my.s, e: my.e, k: my.k }); },
      game(v) { const g = typeof v === 'string' ? v : JSON.stringify(v); if (g === my.g || g.length > 2000) return; my.g = g; save({ g }); },
      dress() { save(card()); },
      put: (key, v) => send({ [`${base}/o/${key}`]: { v: typeof v === 'string' ? v : JSON.stringify(v), by: id, t: NOW } }, 'o.' + key), drop: key => send({ [`${base}/o/${key}`]: null }),
      /* 살아 있다고 알리고, 소식이 끊긴 사람을 내보낸다 */
      sweep() { if (up && Date.now() - sent > pace) save({}); for (const [k, v] of R.m) if (!fresh(v, old)) { R.m.delete(k); gone.set(k, v); on.gone && on.gone(k); } for (const [k, v] of gone) if (time() - v.t > 95000) { gone.delete(k); if (up && Math.random() < 0.5) send({ [`${base}/m/${k}`]: null }); } },
      leave(fast) { if (!open) return; open = false; clearInterval(pulse); offs.forEach(f => f()); clearTimeout(again); clearTimeout(R.late); if (room === R) { room = null; spot.r = ''; /* 온라인 목록에서도 방에서 나온 것으로 보이게 */ if (!fast) change(); } const all = { [seat]: null, ...(fast ? { ['online/' + id]: null } : {}) }; send(all, 'seat'); for (const k of new Set(R.own)) if ((R.o.get(k.split('/').pop()) || {}).by === id) send({ [k]: null }); if (!many()) for (const k of R.trash) send({ [k]: null }); }
    };
    /* 놀이방에서는 가린 이웃도 자리는 보여야 한다. 빼 버리면 누가 방장인지 사람마다 달라진다. 이름과 차림새와 말만 가린다 */
    const last = new Map(), game = /^t/.test(code), seatOf = s => { const v = s.val(); if (!v || typeof v !== 'object' || s.key === id) return; const mute = hidden(s.key); if (mute && (!game || Guard.has(s.key, 'w'))) return; last.set(s.key, v); if (!fresh(v, old)) { if (Number(v.t)) gone.set(s.key, v); return; } gone.delete(s.key); const was = R.m.get(s.key), [x, y, d, run, z] = String(v.p || '').split(',').map(Number), o = { ...neat(s.key, v), x: clamp(x || 0, 0, 4000), y: clamp(y || 0, 0, 4000), d: num(d, 0, 3), run: !!run, z: num(z, 0, 1e9), has: !!v.p, s: Plaza.clean(v.s), e: String(v.e || '').slice(0, 200), k: num(v.k, 0, 1e9), g: String(v.g || ''), j: Number(v.j) || 0 }; if (mute) Object.assign(o, { n: '가린 이웃', l: null, s: '', e: '' }); R.m.set(s.key, o); on.come && on.come(o, !was); };
    const lost = () => { if (open) { open = false; clearInterval(pulse); offs.forEach(f => f()); if (room === R) room = null; on.lost && on.lost(); } }, M = S.ref(db, base + '/m'), O = S.ref(db, base + '/o'), thing = s => { const v = s.val(); if (!v || typeof v !== 'object') return; const o = { v: String(v.v ?? ''), by: String(v.by || ''), t: Number(v.t) || 0 }; R.o.set(s.key, o); on.thing && on.thing(s.key, o.v, o.by, o.t); };
    R.cut = lost; R.out = k => { if (game && !Guard.has(k, 'w')) { R.renew(k); return; } if (R.m.delete(k)) on.gone && on.gone(k); }; /* 이름이 가려지거나 풀리면 움직이지 않는 사람의 이름표도 바로 바뀌게 */ R.renew = k => { if (R.m.has(k) && last.has(k)) seatOf({ key: k, val: () => last.get(k) }); };
    offs.push(S.onChildAdded(M, seatOf, lost), S.onChildChanged(M, seatOf, () => {}), S.onChildRemoved(M, s => { if (s.key === id) { /* 다른 창이 내 자리를 치웠으면 다시 앉는다 */ sit(500); return; } gone.delete(s.key); if (R.m.delete(s.key)) on.gone && on.gone(s.key); }, () => {}), S.onChildAdded(O, thing, () => {}), S.onChildChanged(O, thing, () => {}), S.onChildRemoved(O, s => { R.o.delete(s.key); on.thing && on.thing(s.key, '', '', 0); }, () => {}));
    spot.r = code; change(); if (up) R.enter(); return R;
  }

  /* 사람이 너무 많지 않은 광장을 고른다. 친구가 있는 곳을 먼저 본다 */
  const plaza = want => { const n = {}; for (const [id, v] of Object.entries(all)) if (fresh(v) && id !== me().id && /^p[1-6]$/.test(v.r)) n[v.r] = (n[v.r] || 0) + 1 + (People.isPal(id) ? 0.01 : 0); const ok = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'].filter(r => (n[r] || 0) < 14); if (want && ok.includes(want)) return want; return ok.find(r => (n[r] || 0) % 1 > 0) || ok.sort((a, b) => (n[b] || 0) - (n[a] || 0))[0] || 'p1'; };

  return {
    start, join, post, send, time, me, nameOf, card, change, plaza, NOW, hear: f => { ears.add(f); return () => ears.delete(f); },
    get on() { return state === 'on' && up; }, get state() { return state; }, get other() { return other; }, get room() { return room; }, get app() { return app; }, get S() { return S; }, get db() { return db; },
    /* 쓸 수 있는지 기다린다. 오래 걸리면 아니라고 답한다 */
    ready() { start(); return state === 'on' ? Promise.resolve(up) : state === 'no' ? Promise.resolve(false) : new Promise(f => { waits.push(f); setTimeout(() => f(false), 9000); }); },
    where(w) { if (spot.w === w) return; spot.w = w; change(); },
    /* 지금 사이트에 있는 다른 사람들. 친구가 먼저, 그다음은 이름 차례 */
    people: () => Object.entries(all).filter(([id, v]) => fresh(v) && id !== me().id && !hidden(id)).map(([id, v]) => ({ ...neat(id, v), w: String(v.w || '').slice(0, 20), r: String(v.r || '').slice(0, 24), s: Guard.word(id, v.s) })).sort((a, b) => People.isPal(b.id) - People.isPal(a.id) || a.n.localeCompare(b.n, 'ko')),
    find: id => Live.people().find(p => p.id === id) || null, raw: id => fresh(all[id]) ? all[id] : null, bar,
    /* 이제 안 볼 사람을 지금 있는 방에서 바로 지운다 */
    forget: id => { if (room && room.out) room.out(id); }, renew: id => { if (room && room.renew) room.renew(id); },
    get: path => S ? S.get(S.ref(db, path)).then(s => s.val()) : Town.call(path + '.json'),
    /* 어떤 자리를 계속 지켜본다 */
    watch(path, f) { if (!S) return () => {}; return S.onValue(S.ref(db, path), s => f(s.val()), () => f(undefined)); },
    each(path, f) { if (!S) return () => {}; const r = S.ref(db, path), a = S.onChildAdded(r, s => f(s.key, s.val()), () => {}), b = S.onChildChanged(r, s => f(s.key, s.val()), () => {}), c = S.onChildRemoved(r, s => f(s.key, null), () => {}); return () => { a(); b(); c(); }; },
    mail: (to, m, v = '') => { const { n, a } = card(); return send({ [`mail/${to}/${me().id}`]: { m, n, a, v: String(v).slice(0, 80), t: NOW } }); }, unmail: from => send({ [`mail/${me().id}/${from}`]: null })
  };
})();
