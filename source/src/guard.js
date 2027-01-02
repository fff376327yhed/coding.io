/* ═══════════════════════════════════════════════════════════
   5-13-1. 지킴이: 신고하기와 모두에게서 가리기
     mods/{번호}                     관리자가 가린 것. 누구나 읽고 관리자만 쓴다
                                     { n 가린 이름의 지문, s 가린 한마디의 지문, h 방, g 정원, d 대결 코드, w 함께하기까지 막음, t 때 }
     reports/{무엇}_{번호}/{보낸 이}  신고. 누구나 보내고 관리자만 읽는다 { n 그때 보인 이름, s 덧붙인 말, t 때 }
     admins/{구글 번호}              관리자. 아직 아무도 없을 때 주인 탑(OWNER)의 열쇠를 가진 사람이 스스로 적는다
   이름과 한마디는 지문만 적어 두므로 주인이 다른 것으로 바꾸면 저절로 다시 보인다.
   데이터베이스 규칙이 옛것이면 mods를 읽을 수 없다. 그러면 on이 false이고 신고 단추도 나오지 않는다
   ═══════════════════════════════════════════════════════════ */
const Guard = (() => {
  const OWNER = 'd5asxs3385jxnirg', NOW = { '.sv': 'timestamp' }, DAY = 864e5, FLAGS = ['n', 's', 'h', 'g', 'd', 'w'];
  let all = {}, on = null, wait = null, failed = 0, off = null, barred = false; const ears = new Set();
  const tell = () => { Town.review(); mine(); ears.forEach(f => f()); People.draw(); }, hear = f => { ears.add(f); return () => ears.delete(f); };

  /* ── 가린 것 ── */
  const mark = t => { let x = 2166136261; for (const c of String(t)) x = Math.imul(x ^ c.codePointAt(0), 16777619) >>> 0; return x || 1; };
  const tidy = v => { const o = {}; for (const k of [...FLAGS, 't']) if (v && Number(v[k]) > 0) o[k] = Number(v[k]); return o; }, has = (id, k) => !!(all[id] && all[id][k]);
  const plain = (raw, none = '') => Town.soft(String(raw ?? '').slice(0, 10)).trim() || none, wordOf = raw => Plaza.clean(raw).slice(0, 24), cover = id => `이웃 ${String(id).slice(0, 3)}`;
  /* 남의 이름과 한마디는 모두 여기를 거쳐서 나온다 */
  const name = (id, raw, none = '이웃') => { const t = plain(raw, none); return has(id, 'n') && all[id].n === mark(t) ? cover(id) : t; }, word = (id, raw) => { const t = wordOf(raw); return t && has(id, 's') && all[id].s === mark(t) ? '' : t; };
  /* 처음 한 번은 글로 받아 오고, 실시간으로 이어지면 바뀔 때마다 받는다 */
  function load() {
    if (!Town.on || on === false) return Promise.resolve(); if (wait) return wait; if (Date.now() - failed < 20000) return Promise.resolve();
    return wait = Town.call('mods.json').then(o => { on = true; all = {}; for (const [id, v] of Object.entries(o || {})) all[id] = tidy(v); tell(); }, e => { if (e && e.status === 401) { on = false; tell(); } else { wait = null; failed = Date.now(); } });
  }
  const ready = () => Promise.race([load(), new Promise(r => setTimeout(r, 2500))]), again = () => { on = null; wait = null; failed = 0; return load(); };
  Live.hear(async k => { if (k !== 'state' || !Live.on || off) return; await load(); if (on && !off && Live.on) off = Live.each('mods', (id, v) => { if (v) all[id] = tidy(v); else delete all[id]; if (v && v.w) Live.forget(id); else Live.renew(id); tell(); }); });

  /* ── 내 것이 가려졌으면 나에게도 알려 준다 ── */
  const named = () => { const me = Store.d.me || {}; return !!me.id && has(me.id, 'n') && all[me.id].n === mark(plain(Live.nameOf(me))); };
  function says() {
    const me = Store.d.me || {}, m = me.id && all[me.id]; if (!m) return [];
    if (m.w) return ['지금은 광장, 마을, 친구처럼 다른 사람과 함께하는 기능을 쓸 수 없어요. 미션과 의뢰, 내 방 꾸미기는 그대로 할 수 있어요.'];
    const out = [], hid = [m.h && '방', m.g && '정원', m.d && '대결 코드'].filter(Boolean).join(', ');
    if (named()) out.push(`내 이름이 다른 사람에게는 ‘${cover(me.id)}’로 보여요. 이름을 바꾸면 다시 보여요.`);
    if (m.s && m.s === mark(wordOf(me.word))) out.push('내 한마디가 다른 사람에게는 보이지 않아요. 다른 말로 바꾸면 다시 보여요.');
    if (hid) out.push(`내 ${World.josa(hid, hid + '이', hid + '가')} 다른 사람에게 보이지 않아요. 나쁜 말이나 그림이 있으면 고쳐 주세요. 관리자가 보고 다시 열어 줘요.`);
    return out;
  }
  function mine() {
    barred = !!(Store.d.me && has(Store.d.me.id, 'w')); Live.bar(barred); const list = says(), key = list.length ? String(mark(list.join())) : ''; if ((Store.d.set.modSeen || '') === key) return;
    Store.d.set.modSeen = key; Store.keep(); if (list.length) notice({ title: '관리자가 알려요', text: list.join(' '), acts: !barred && named() ? [['이름 바꾸기', () => nameDialog(() => { Live.change(); Town.later(); People.draw(); })], ['나중에', null]] : [['알겠어요', null]], ms: 40000 });
  }

  /* ── 신고하기 ── */
  const WHY = { name: '이름이 나빠요', word: '한마디가 나빠요', talk: '나쁜 말이나 그림을 보여 줘요', act: '놀이를 일부러 망쳐요', room: '꾸민 방이 나빠요', yard: '정원이 나빠요', duel: '대결 코드가 나빠요', wall: '벽화에 나쁜 그림이 있어요' };
  async function send(kind, id, n, s) {
    const m = Live.me(), body = { [`reports/${kind}_${id}/${m.id}`]: { n: String(n || '').slice(0, 10), s: String(s || '').slice(0, 160), t: NOW } };
    if (Live.on && await Live.send(body)) return true; try { await Town.keyed(body, 320); return true; } catch { return false; }
  }
  const sent = () => { const T = Store.d.told ||= {}; for (const [k, t] of Object.entries(T)) if (Date.now() - t > DAY) delete T[k]; return T; };
  /* p: { id, n } 또는 벽화 { id: 'w2957', wall: true }.  first: 미리 골라 둘 까닭, then: 내 화면에서도 가렸을 때 할 일 */
  function report(p, { first = '', kinds = null, then = null } = {}) {
    if (!on || !p || !p.id) return null; const live = p.wall ? null : Live.find(p.id), seat = !p.wall && Live.room && Live.room.m.get(p.id), said = (seat && seat.s) || '', says2 = (live && live.s) || '', did = k => !!sent()[`${k}_${p.id}`];
    const list = p.wall ? ['wall'] : (kinds || ['name', says2 && 'word', 'talk', 'act', 'room', 'yard']).filter(Boolean); let pick = (first || p.wall) && !did(first || 'wall') ? first || 'wall' : '', busy = false;
    const more = h('textarea', { id: 'why-more', maxlength: 80, rows: 2, placeholder: p.wall ? '예: 오른쪽 아래에 욕이 적혀 있어요' : '예: 문패에 욕이 적혀 있어요' }), hide = h('input', { type: 'checkbox', id: 'why-hide' }), say = h('p', { class: 'small-print', role: 'status' }), ok = h('button', { class: 'btn px', type: 'button', disabled: !pick, onclick: go2 }, '보내기'); hide.checked = true;
    const choices = h('div', { class: 'why', role: 'radiogroup', 'aria-label': '무엇이 문제인가요?' }, list.map(k => { const r = h('input', { type: 'radio', name: 'why', value: k, disabled: did(k), onchange: () => { pick = k; ok.disabled = false; Sound.tap(); } }); r.checked = pick === k; return h('label', { class: 'check' + (did(k) ? ' did' : '') }, r, WHY[k] + (did(k) ? ' (이미 알렸어요)' : '')); }));
    async function go2() {
      if (!pick || busy) return; busy = true; ok.disabled = true; say.textContent = '보내는 중이에요…'; const extra = pick === 'talk' ? said && `방금 한 말: ${said}` : pick === 'word' ? says2 && `한마디: ${says2}` : '';
      if (!await send(pick, p.id, p.n, [more.value.trim(), extra].filter(Boolean).join(' / '))) { busy = false; ok.disabled = false; say.textContent = '보내지 못했어요. 인터넷을 확인하고 다시 눌러 주세요.'; Sound.oops(); return; }
      sent()[`${pick}_${p.id}`] = Date.now(); const gone = !p.wall && hide.checked; if (gone) People.hide(p); Store.save(); Sound.met(4);
      d.firstChild.replaceChildren(h('h2', {}, '알려 줘서 고마워요'), h('p', {}, '관리자가 보고 정리할게요.'), gone ? h('p', {}, '이 이웃은 이제 내 화면에 나오지 않아요.') : '', h('div', { class: 'go' }, h('button', { class: 'btn px', type: 'button', onclick: () => d.close() }, '닫기'))); if (gone && then) d.addEventListener('close', () => then(), { once: true });
    }
    const d = dialog(h('h2', {}, p.wall ? '벽화 신고하기' : `${p.n || '이웃'}님 신고하기`), h('p', {}, p.wall ? '관리자에게 이번 주 벽화를 봐 달라고 알려요. 보기 싫은 그림은 덮어 칠해도 돼요.' : '무엇이 문제인지 하나를 골라 주세요. 관리자만 볼 수 있고, 상대방에게는 알려지지 않아요.'), p.wall ? '' : choices, h('label', { class: 'label', for: 'why-more' }, '더 알려 줄 것 (안 적어도 돼요)'), more, p.wall ? '' : h('label', { class: 'check' }, hide, '내 화면에서도 이 이웃 가리기'), say, h('div', { class: 'go' }, ok, h('button', { class: 'btn plain px', type: 'button', onclick: () => d.close() }, '그만두기')));
    if (p.wall && did('wall')) { ok.disabled = true; say.textContent = '이 벽화는 이미 알렸어요.'; } d.classList.add('why-dlg'); return d;
  }

  /* ── 관리자 ── */
  let boss = false, uid = '', offR = null, reports = {}, fresh = 0;
  const keyOf = k => { const [what, ...id] = k.split('_'); return { what, id: id.join('_') }; };
  /* 로그인한 구글 계정이 관리자인지 본다. 답: 'out' 로그인 전, 'no' 아님, 'yes' 맞음, 'fail' 물어보지 못함 */
  async function check() {
    const u = await Login.user(); uid = u ? u.uid : ''; if (!u) { boss = false; return Live.S ? 'out' : 'fail'; }
    try { if (!Live.on) Live.S.goOnline(Live.db); const v = await Login.tries(() => Live.get('admins/' + uid)); boss = !!v; Store.d.set.boss = boss ? 1 : 0; Store.keep(); if (boss) listen(); ears.forEach(f => f()); return boss ? 'yes' : 'no'; } catch { return 'fail'; }
  }
  const newest = () => Math.max(0, ...Object.values(reports).flatMap(o => Object.values(o || {}).map(v => Number(v && v.t) || 0)));
  function listen() {
    if (offR) return; offR = Live.each('reports', (k, v) => { if (v && typeof v === 'object') reports[k] = v; else delete reports[k]; ears.forEach(f => f()); clearTimeout(fresh); fresh = setTimeout(() => { const t = newest(); if (t > (Store.d.set.bossSeen || 0) && !/^#admin/.test(location.hash) && !document.querySelector('dialog[open]')) notice({ title: '새 신고가 있어요', text: `신고 ${Object.keys(reports).length}건이 기다려요.`, acts: [['보러 가기', () => go('admin')], ['나중에', null]], ms: 15000 }); }, 900); });
  }
  const seen = () => { const t = newest(); if (t > (Store.d.set.bossSeen || 0)) { Store.d.set.bossSeen = t; Store.keep(); } };
  /* 주인 탑이 있는 기기에서 로그인한 계정을 관리자로 적는다. 내 열쇠는 Live.post가 함께 보낸다 */
  const claim = async () => { await Login.tries(() => Live.post({ ['admins/' + uid]: { t: NOW } })); return check(); }, resign = async () => { await Live.post({ ['admins/' + uid]: null }); boss = false; Store.d.set.boss = 0; Store.keep(); if (offR) offR(); offR = null; reports = {}; ears.forEach(f => f()); };
  const put = (id, v) => { const o = {}; for (const k of FLAGS) if (v[k]) o[k] = v[k]; return Live.post({ ['mods/' + id]: Object.keys(o).length ? { ...o, t: NOW } : null }); };
  /* 지금 들어와 있는 자리도 함께 치운다 */
  const seatOf = id => { const r = (Live.raw(id) || {}).r; return { ['online/' + id]: null, ...(/^[a-z0-9]{2,17}$/.test(r || '') ? { [`live/${r}/m/${id}`]: null } : {}) }; };
  const kick = id => Live.send(seatOf(id)), close = id => { const list = Object.keys(reports).filter(k => keyOf(k).id === id); return list.length ? Live.post(Object.fromEntries(list.map(k => ['reports/' + k, null]))) : Promise.resolve(); };
  const erase = id => Live.post({ ...seatOf(id), ...Object.fromEntries(['towers', 'rooms', 'gardens', 'duels', ...Object.keys(Arcade.GAMES).map(g => 'scores/' + g)].map(p => [`${p}/${id}`, null])) });
  const start = () => { load(); if (Store.d.set.boss) setTimeout(() => check().catch(() => {}), 3500); };

  return { OWNER, WHY, FLAGS, mark, plain, wordOf, cover, name, word, has, load, ready, again, hear, says, report, send, check, claim, resign, put, kick, close, erase, seen, start, keyOf, get on() { return on; }, get barred() { return barred; }, get boss() { return boss; }, get uid() { return uid; }, get reports() { return reports; }, get all() { return all; }, of: id => all[id] || {} };
})();
