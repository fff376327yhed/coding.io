/* ═══════════════════════════════════════════════════════════
   5-13. 사람들: 지금 사이트에 있는 사람, 친구, 알림, 구글 로그인
   친구는 Store.d.pals[번호] = { n 이름, a 동물, s 1 친구 / 2 내가 신청함 / 0 끊음, t 바뀐 때, seen 마지막으로 본 때 }
   ═══════════════════════════════════════════════════════════ */
/* 누를 수 있는 알림. 몇 초 뒤에 저절로 사라진다 */
function notice({ pic = '', title, text = '', acts = [], ms = 9000 }) {
  let box = $('#notice'); if (!box) { box = h('div', { id: 'notice', role: 'status', 'aria-live': 'polite' }); document.body.append(box); } while (box.children.length > 2) box.firstChild.remove();
  const shut = () => { clearTimeout(timer); el.remove(); }, el = h('div', { class: 'px' }, pic, h('div', {}, h('b', {}, title), text ? h('span', {}, text) : '', acts.length ? h('div', { class: 'go' }, acts.map(([label, f], i) => h('button', { class: 'btn small px' + (i ? ' plain' : ''), type: 'button', onclick: () => { shut(); if (f) f(); } }, label))) : ''), h('button', { class: 'icon', type: 'button', 'aria-label': '닫기', onclick: shut }, '×')); let timer = setTimeout(shut, ms); box.append(el); return shut;
}

const People = (() => {
  const pals = () => Store.d.pals ||= {}, isPal = id => (pals()[id] || {}).s === 1, NOTE = () => Store.d.notes ||= [], born = Date.now(); let panel = null, tab = 'on', asks = {}, btn = null, corner = null, greeted = new Set(), seenOn = null;
  const whereOf = w => { const n = (/^(?:floor|ask|room|maze)-(\d+)/.exec(w) || [])[1]; if (w === 'away') return '자리 비움'; if (/^plaza/.test(w)) return '광장에 있어요'; if (/^floor-/.test(w)) return `${n}층 짓는 중`; if (/^ask-/.test(w)) return `${n}층 의뢰 푸는 중`; if (/^(room|yard)/.test(w)) return '방 꾸미는 중'; if (/^closet/.test(w)) return '차림새 고르는 중'; if (/^(asks)/.test(w)) return '의뢰 고르는 중'; if (/^(review|check)/.test(w)) return '복습하는 중'; if (/^(town|visit)/.test(w)) return '마을 구경 중'; if (w === 'cards') return '카드 보는 중'; if (w === 'record') return '기록 보는 중'; if (/^(workshop|studio)/.test(w)) return '작업실에서 만드는 중'; if (/^duel/.test(w)) return '코드 대결 중'; if (/^maze/.test(w)) return '코드 미로에 있어요'; if (/^(arcade|game)/.test(w)) return '오락실에 있어요'; if (/^play/.test(w)) return '같이 노는 중'; if (/^garden/.test(w)) return '정원에 있어요'; return '탑에 있어요'; };
  const dot = on => h('i', { class: 'dot' + (on ? '' : ' off') }), save = () => { Store.save(); draw(); }, face = p => Folk.bust(p.a, p.l);

  /* ── 친구 ── */
  function put(id, v) { pals()[id] = { ...(pals()[id] || {}), ...v, t: Date.now() }; save(); }
  const count = () => Object.values(pals()).filter(v => v.s === 1).length;
  async function ask(p) {
    if (!Live.on) { toast(h('b', {}, '지금은 연결이 안 돼요'), h('span', {}, '인터넷이 이어지면 다시 눌러 주세요')); return false; } if (asks[p.id]) { accept(p.id); return true; }
    const ok = await Live.mail(p.id, 'ask'); if (!ok) { toast(h('b', {}, '신청을 보내지 못했어요'), h('span', {}, '잠시 뒤에 다시 눌러 주세요')); return false; } put(p.id, { n: p.n, a: p.a, s: 2 }); toast(Folk.still(p.a), h('b', {}, `${p.n}님에게 친구 신청을 보냈어요`), h('span', {}, '받아 주면 알려 줄게요')); return true;
  }
  function accept(id) { const v = asks[id]; if (!v) return; delete asks[id]; put(id, { n: v.n, a: v.a, s: 1 }); Live.mail(id, 'yes'); Live.unmail(id); cheer(v); draw(); }
  function cheer(v) { Sound.fanfare(); Fx.burst([innerWidth / 2, innerHeight / 3], 24, ['하트', '별', '꽃']); toast(Folk.still(v.a, 0), h('b', {}, `${v.n}님과 친구가 됐어요`), h('span', {}, '온라인이면 목록 맨 위에 보여요')); award('friend'); }
  function drop(id) { put(id, { s: 0 }); Live.mail(id, 'bye'); }
  /* 이 사람 안 보기: 목록과 방에서 바로 사라진다 */
  function hide(p) { const n = p.n || p.name || ''; if (isPal(p.id)) drop(p.id); Town.hide(p.id, n); Live.forget(p.id); draw(); toast(h('b', {}, '이 이웃을 가렸어요'), h('span', {}, '내 화면에는 더 나오지 않아요')); }
  function hiddenList() {
    const box = h('ul', { class: 'mates' }), d = dialog(h('h2', {}, '가린 이웃'), h('p', {}, '다시 보기를 누르면 마을과 광장에 다시 나와요.'), box, h('div', { class: 'go' }, h('button', { class: 'btn plain px', type: 'button', onclick: () => d.close() }, '닫기')));
    const show = () => { const list = Object.entries(Store.d.hide || {}).filter(([, v]) => v); box.replaceChildren(...(list.length ? list.map(([id, v]) => h('li', { class: 'mate' }, h('b', { class: 'far-name' }, typeof v === 'string' ? Guard.name(id, v) : `이웃 ${id.slice(0, 3)}`), h('button', { class: 'btn small plain px', type: 'button', onclick: () => { Town.show(id); show(); draw(true); } }, '다시 보기'))) : [h('li', {}, h('p', { class: 'lead' }, '가린 이웃이 없어요.'))])); }; show(); return d;
  }

  /* ── 우체통에 온 것 ── */
  const KIND = new Set(Town.ANIMALS.map(a => a[0]));
  function receive(id, raw) {
    if (!/^[a-z0-9]{16}$/.test(id) || (Store.d.hide || {})[id]) { Live.unmail(id); return; } const v = { id, m: String(raw.m), n: Guard.name(id, raw.n), a: KIND.has(raw.a) ? raw.a : 'cat', v: String(raw.v || '').slice(0, 80), t: Number(raw.t) || 0 }, old = pals()[id], key = id + v.t;
    /* 신청해 둔 사람에게서 무엇이든 오면 받아 준 것이다 */
    if (old && old.s === 2 && /^(yes|hi|gift|call|ask)$/.test(v.m)) { put(id, { n: v.n, a: v.a, s: 1 }); cheer(v); if (/^(yes|ask)$/.test(v.m)) { Live.unmail(id); if (v.m === 'ask') Live.mail(id, 'yes'); return; } }
    if (v.m === 'ask') { if (isPal(id)) { Live.mail(id, 'yes'); Live.unmail(id); return; } const first = !asks[id]; asks[id] = v; draw(); if (first) notice({ pic: face(v), title: `${v.n}님이 친구가 되고 싶대요`, acts: [['받기', () => accept(id)], ['나중에', null]], ms: 14000 }); return; }
    Live.unmail(id); if (greeted.has(key)) return; greeted.add(key); if (v.m === 'bye') { if (isPal(id)) put(id, { s: 0 }); return; } if (v.m === 'yes' || !isPal(id)) return;
    if (v.m === 'call') { if (Live.time() - v.t > 240000) return; const to = routeOf(v.v); if (!to) return; log(v, to.text); notice({ pic: face(v), title: `${v.n}님이 ${to.text}`, acts: [['갈게요', to.go], ['다음에', null]], ms: 20000 }); Sound.met(5); return; }
    if (v.m === 'hi') { const k = Say.EMOTES.includes(v.v) ? v.v : '하트', c = canvas(9, 9); Art.emote(c, k); log(v, `인사를 보냈어요 (${k})`); notice({ pic: face(v), title: `${v.n}님이 인사를 보냈어요`, text: k, acts: [['나도 인사하기', () => Live.mail(id, 'hi', dice.pick(['하트', '별', '꽃']))]] }); Sound.met(3); return; }
    if (v.m === 'gift' && typeof Folks !== 'undefined') Folks.gift(v, text => { log(v, text); notice({ pic: face(v), title: `${v.n}님의 선물`, text, acts: [['고마워요', () => Live.mail(id, 'hi', '하트')]] }); Sound.fanfare(); });
  }
  function log(v, text) { const a = NOTE(); a.unshift({ id: v.id, n: v.n, a: v.a, text, t: Date.now() }); a.length = Math.min(a.length, 20); Store.d.set.unread = (Store.d.set.unread || 0) + 1; save(); }
  /* 초대에 적힌 곳. 아는 모양만 받아들인다 */
  function routeOf(v) { const [k, x] = v.split(':'); if (k === 'plaza' && /^p[1-6]$/.test(x)) return { text: '광장으로 불러요', go: () => { Plaza.want = x; go('plaza'); } }; if (k === 'garden' && /^[a-z0-9]{16}$/.test(x)) return { text: '정원으로 초대했어요', go: () => go('garden-' + x) }; if (k === 'play' && /^t[a-z0-9]{5}$/.test(x)) return { text: '같이 게임하재요', go: () => go('play-' + x) }; return null; }
  const here = () => { const r = Live.room && Live.room.code; return !r ? '' : /^p/.test(r) ? 'plaza:' + r : /^g/.test(r) ? 'garden:' + r.slice(1) : 'play:' + r; };
  async function call(p) { const at = here() || 'plaza:' + Live.plaza(), ok = await Live.mail(p.id, 'call', at); toast(Folk.still(p.a), h('b', {}, ok ? `${p.n}님을 불렀어요` : '부르지 못했어요'), h('span', {}, ok ? (here() ? '곧 올지도 몰라요' : '광장에서 기다려 보세요') : '잠시 뒤에 다시 눌러 주세요')); if (ok && !here()) go('plaza'); }

  /* ── 한 사람 카드 ── */
  /* first: 신고할 때 미리 골라 둘 까닭, then: 이 사람을 가렸을 때 할 일 */
  function card(p, { tower = Town.cached().some(c => c.id === p.id), first = '', then = null } = {}) {
    const on = Live.find(p.id), me = p.id === (Store.d.me || {}).id, d = dialog(h('div', { class: 'mate-card' }, Folk.bust(p.a, on ? on.l : p.l), h('div', {}, h('h2', {}, p.n, me ? h('small', {}, ' 나') : ''), h('p', { class: 'state' }, dot(!!on), on ? whereOf(on.w) : '지금은 사이트에 없어요'), on && on.s ? h('p', { class: 'word' }, `“${on.s}”`) : '', h('p', { class: 'small-print' }, `${(on || p).f || 0}층까지 지었어요`))),
      h('div', { class: 'go wrap' }, me ? '' : act('p', p, () => d.close()), on && /^p[1-6]$/.test(on.r) && !me ? h('button', { class: 'btn plain px', type: 'button', onclick: () => { d.close(); near(on); } }, '옆으로 가기') : '', on && isPal(p.id) && /^t[a-z0-9]{5}$/.test(on.r) && !(Live.room && Live.room.code === on.r) ? h('button', { class: 'btn px', type: 'button', onclick: () => { d.close(); go('play-' + on.r); } }, '놀이방에 들어가기') : '', isPal(p.id) ? [on ? h('button', { class: 'btn plain px', type: 'button', onclick: () => { d.close(); call(p); } }, '부르기') : '', h('button', { class: 'btn plain px', type: 'button', onclick: () => { Live.mail(p.id, 'hi', dice.pick(['하트', '별', '꽃', '음표'])); toast(Folk.still(p.a), h('b', {}, '인사를 보냈어요'), h('span', {}, on ? '' : '들어오면 볼 수 있어요')); d.close(); } }, '인사 보내기'), typeof Folks !== 'undefined' && Folks.sendGift ? h('button', { class: 'btn plain px', type: 'button', onclick: () => { d.close(); Folks.sendGift(p); } }, '선물 보내기') : ''] : '', typeof Garden !== 'undefined' && (on || tower || isPal(p.id)) ? h('button', { class: 'btn plain px', type: 'button', onclick: () => { d.close(); go('garden-' + p.id); } }, '정원 놀러 가기') : '', tower ? h('button', { class: 'btn plain px', type: 'button', onclick: () => { d.close(); go('visit-' + p.id); } }, '탑 구경 가기') : '', h('button', { class: 'btn plain px', type: 'button', onclick: () => d.close() }, '닫기')),
      me ? '' : h('div', { class: 'go wrap' }, isPal(p.id) ? h('button', { class: 'link', type: 'button', onclick: () => { d.close(); const g = dialog(h('h2', {}, `${p.n}님과 친구를 끊을까요?`), h('p', {}, '상대방의 친구 목록에서도 내가 사라져요.'), h('div', { class: 'go' }, h('button', { class: 'btn px', type: 'button', onclick: () => g.close() }, '그대로 두기'), h('button', { class: 'btn plain px', type: 'button', onclick: () => { drop(p.id); g.close(); } }, '친구 끊기'))); } }, '친구 끊기') : '', h('button', { class: 'link', type: 'button', onclick: () => { d.close(); hide(p); if (then) then(); } }, '이 이웃 안 보기'), Guard.on ? h('button', { class: 'link', type: 'button', onclick: () => { d.close(); Guard.report(p, { first, then }); } }, '신고하기') : '', Guard.boss ? h('button', { class: 'link', type: 'button', onclick: () => { d.close(); adminCard(p.id); } }, '관리하기') : '')); return d;
  }
  const near = on => { Plaza.want = on.r; Plaza.seek = on.id; if (Plaza.now && Live.room && Live.room.code === on.r) { const p = Plaza.now.people.find(q => q.id === on.id); if (p) { Plaza.now.walkTo(p.x, p.y + 14); Plaza.seek = ''; return; } } go('plaza'); };
  /* 친구 신청 단추. 상태에 따라 글자가 바뀐다 */
  function act(size, p, done = () => {}) { const s = (pals()[p.id] || {}).s, c = 'btn px' + (size === 's' ? ' small' : ''); if (s === 1) return size === 's' ? '' : h('button', { class: c, type: 'button', onclick: () => { done(); if (Live.find(p.id)) call(p); else toast(h('b', {}, `${p.n}님은 지금 없어요`), h('span', {}, '들어오면 알려 줄게요')); } }, '같이 놀기'); if (asks[p.id]) return h('button', { class: c, type: 'button', onclick: () => { accept(p.id); done(); } }, '친구 받기'); return h('button', { class: c + (s === 2 ? ' plain' : ''), type: 'button', disabled: s === 2, onclick: async e => { const b = e.currentTarget; b.disabled = true; if (await ask(p)) { b.textContent = '신청했어요'; done(); } else b.disabled = false; } }, s === 2 ? '신청했어요' : '친구 신청'); }

  /* ── 목록 창 ── */
  const row = (p, state, ...more) => h('li', { class: 'mate' + (isPal(p.id) ? ' pal' : '') }, h('button', { type: 'button', class: 'face', onclick: () => card(p) }, face(p), h('span', {}, h('b', {}, state, p.n, isPal(p.id) ? h('em', {}, '친구') : ''), h('small', {}, p.sub))), more), me = () => { const m = Live.me(); return { id: m.id, n: Live.nameOf(m), a: m.animal || 'beaver', l: Look.mine(), f: Store.count() }; };
  const agoText = t => t ? `마지막으로 본 때: ${agoOf(t)}` : '아직 만난 적 없어요';
  function onlineTab() {
    const list = Live.people(), m = me(), hush = h('input', { type: 'checkbox', onchange: e => { Store.d.set.hush = e.target.checked; Store.save(); Live.change(); } }); hush.checked = !!Store.d.set.hush; const word = h('input', { id: 'my-word', type: 'text', maxlength: 24, value: Store.d.me.word || '', placeholder: '예: 오늘은 10층까지!', autocomplete: 'off', onchange: () => { Store.d.me.word = Say.clean(word.value, 24); word.value = Store.d.me.word; Store.save(); Live.change(); Sound.tap(); }, onkeydown: e => { if (e.key === 'Enter' && !e.isComposing) word.blur(); } });
    return [...Guard.says().map(t => h('p', { class: 'note px' }, t)), Live.on || Guard.barred ? '' : h('p', { class: 'note px' }, Live.state === 'no' ? '지금은 다른 사람과 이어지지 않아요. 잠시 뒤에 다시 들어와 보세요.' : Live.other ? '다른 창에서 접속 중이에요. 이 창을 누르면 여기로 옮겨 와요.' : '연결하는 중이에요…'),
      h('ul', { class: 'mates' }, h('li', { class: 'mate me' }, h('button', { type: 'button', class: 'face', onclick: () => go('closet') }, face(m), h('span', {}, h('b', {}, dot(Live.on && !Store.d.set.hush), m.n, h('em', {}, '나')), h('small', {}, Store.d.set.hush ? '다른 사람에게는 안 보여요' : `${m.f}층까지 지었어요`))), h('button', { class: 'btn small plain px', type: 'button', onclick: () => nameDialog(() => { Live.change(); draw(); render(); }) }, '이름 바꾸기')), h('li', { class: 'word-row' }, h('label', { for: 'my-word' }, '한마디'), word),
        list.map(p => row({ ...p, sub: p.s ? `${whereOf(p.w)} · “${p.s}”` : whereOf(p.w) }, dot(true), act('s', p, draw)))), list.length || !Live.on ? '' : h('p', { class: 'lead' }, '지금은 나 혼자예요. 친구에게 사이트 주소를 보내서 불러 보세요.'), h('label', { class: 'check' }, hush, '온라인 목록에 나를 보이지 않기')];
  }
  function palTab() {
    const list = Object.entries(pals()).filter(([, v]) => v.s === 1).map(([id, v]) => { const on = Live.find(id); return { id, n: on ? on.n : Guard.name(id, v.n), a: on ? on.a : v.a, l: on ? on.l : null, f: on ? on.f : 0, on, sub: on ? whereOf(on.w) : agoText(v.seen) }; }).sort((a, b) => !!b.on - !!a.on || a.n.localeCompare(b.n, 'ko')), wait = Object.entries(pals()).filter(([, v]) => v.s === 2), link = `${location.protocol === 'https:' ? location.href.split('#')[0] : SITE_URL}#friend-${Live.me().id}`;
    return [list.length ? h('ul', { class: 'mates' }, list.map(p => row(p, dot(!!p.on), p.on ? h('button', { class: 'btn small px', type: 'button', onclick: () => call(p) }, '부르기') : h('button', { class: 'btn small plain px', type: 'button', onclick: e => { Live.mail(p.id, 'hi', dice.pick(['하트', '별', '꽃'])); e.currentTarget.textContent = '보냈어요'; e.currentTarget.disabled = true; } }, '인사')))) : h('p', { class: 'lead' }, '아직 친구가 없어요. 온라인 목록에서 친구 신청을 하거나, 아래 링크를 친구에게 보내 보세요.'),
      wait.length ? h('p', { class: 'small-print' }, `기다리는 중: ${wait.map(([id, v]) => Guard.name(id, v.n)).join(', ')}`) : '', h('div', { class: 'go' }, h('button', { class: 'btn plain px', type: 'button', onclick: async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(link); b.textContent = '복사했어요'; } catch { dialog(h('h2', {}, '내 친구 링크'), h('p', { style: 'overflow-wrap:anywhere;user-select:all' }, link)); } setTimeout(() => { b.textContent = '내 친구 링크 복사'; }, 2200); } }, '내 친구 링크 복사'), navigator.share ? h('button', { class: 'btn plain px', type: 'button', onclick: () => navigator.share({ title: '차곡차곡에서 친구 해요', url: link }).catch(() => {}) }, '보내기') : ''), Object.values(Store.d.hide || {}).some(Boolean) ? h('button', { class: 'link', type: 'button', onclick: hiddenList }, '가린 이웃 보기') : ''];
  }
  function noteTab() {
    const list = Object.values(asks); Store.d.set.unread = 0; Store.keep(); return [list.length ? h('ul', { class: 'mates' }, list.map(v => row({ ...v, sub: '친구가 되고 싶대요' }, '', h('button', { class: 'btn small px', type: 'button', onclick: () => accept(v.id) }, '받기'), h('button', { class: 'btn small plain px', type: 'button', onclick: () => { delete asks[v.id]; Live.unmail(v.id); draw(); } }, '거절')))) : '', NOTE().length ? h('ul', { class: 'mates' }, NOTE().map(v => row({ ...v, sub: `${v.text}, ${agoOf(v.t)}` }, ''))) : list.length ? '' : h('p', { class: 'lead' }, '새 소식이 없어요.')];
  }
  const news = () => Object.keys(asks).length + (Store.d.set.unread || 0);
  let drawn = '';
  function draw(force) {
    const n = Live.people().length; if (btn) { btn.replaceChildren(dot(Live.on), h('b', {}, Live.on ? String(n + (Store.d.set.hush ? 0 : 1)) : '–'), h('span', {}, '온라인'), news() ? h('u', {}, String(news())) : ''); btn.setAttribute('aria-label', `지금 온라인 ${n + 1}명${news() ? `, 새 알림 ${news()}개` : ''}`); btn.title = '지금 온라인'; }
    if (corner) corner(); if (!panel) return; const sig = JSON.stringify([tab, Live.state, Live.on, Live.other, Live.people().map(p => [p.id, p.n, p.a, p.w, p.s, p.f]), pals(), Object.keys(asks), NOTE().length, Store.d.set.hush, Store.d.me && [Store.d.me.name, Store.d.me.animal], Look.code(), Guard.says(), Object.values(Store.d.hide || {}).filter(Boolean).length]); if (sig === drawn && !force) return; drawn = sig; const keep = panel.querySelector('.body').scrollTop, typing = panel.contains(document.activeElement) && document.activeElement.tagName === 'INPUT' && document.activeElement.type === 'text'; if (typing) return;
    const seg = h('div', { class: 'seg', role: 'tablist' }, [['on', `온라인 ${n + 1}`], ['pal', `친구 ${count() || ''}`], ['note', `알림 ${news() || ''}`]].map(([k, t]) => h('button', { type: 'button', role: 'tab', 'aria-selected': String(tab === k), 'aria-pressed': String(tab === k), onclick: () => { tab = k; Sound.tap(); draw(true); } }, t.trim())));
    const body = h('div', { class: 'body' }, (tab === 'pal' ? palTab : tab === 'note' ? noteTab : onlineTab)(), Login.box()); panel.replaceChildren(h('header', {}, h('h2', {}, '사람들'), h('button', { class: 'icon', type: 'button', 'aria-label': '닫기', onclick: shut }, '×')), seg, body); body.scrollTop = keep;
  }
  function open(k) { if (k) tab = k; else if (news()) tab = 'note'; else if (tab === 'note') tab = 'on'; if (!panel) { panel = h('aside', { class: 'people', 'aria-label': '사람들' }, h('div', { class: 'body' })); document.body.append(panel); addEventListener('keydown', esc); } Login.warm(); drawn = ''; draw(true); }
  const esc = e => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) shut(); }, shut = () => { if (!panel) return; panel.remove(); panel = null; removeEventListener('keydown', esc); draw(); };
  /* 친구가 들어오면 알려 준다 */
  function greet() { const now = new Set(Live.people().map(p => p.id)); for (const id of now) if (isPal(id)) { const v = pals()[id], p = Live.find(id); v.seen = Date.now(); v.n = p.n; v.a = p.a; if (seenOn && !seenOn.has(id) && Date.now() - born > 7000 && !greeted.has('in' + id)) { greeted.add('in' + id); notice({ pic: face(p), title: `${p.n}님이 들어왔어요`, acts: [['부르기', () => call(p)], ['인사하기', () => Live.mail(id, 'hi', '하트')]], ms: 7000 }); Sound.met(4); } } seenOn = now; }
  let lazy = 0; Live.hear(k => { if (lazy) return; lazy = setTimeout(() => { lazy = 0; if (Live.on) greet(); draw(); }, k === 'state' ? 30 : 400); });

  return {
    isPal, pals, ask, accept, receive, card, hide, open, shut, draw, call, whereOf, count, routeOf, act, get asks() { return asks; }, get panel() { return panel; },
    button() { btn = h('button', { class: 'online', type: 'button', onclick: () => panel ? shut() : open() }); draw(); return btn; },
    askButton: (p, done) => act('s', { id: p.id, n: p.name, a: p.kind }, done),
    /* 광장 한쪽에 늘 보이는 온라인 목록 */
    corner(w) {
      const list = h('ul', {}), head = h('button', { type: 'button', 'aria-expanded': 'true' }), el = h('section', { class: 'corner', 'aria-label': '지금 온라인' }, head, list), small = () => Store.d.set.corner ?? !matchMedia('(min-width: 861px)').matches;
      head.addEventListener('click', () => { Store.d.set.corner = !small(); Store.keep(); Sound.tap(); corner(); });
      const stop = Party.watch(() => corner && corner()); corner = () => { if (w.left) { corner = null; stop(); return; } const all = Live.people(), shutNow = small(); el.hidden = !Live.on; head.replaceChildren(dot(true), `온라인 ${all.length + 1}명`); head.setAttribute('aria-expanded', String(!shutNow)); list.hidden = shutNow; if (shutNow) return; const rooms = Party.rooms().filter(r => r.c < r.m); list.replaceChildren(rooms.length ? h('li', { class: 'open' }, h('button', { type: 'button', onclick: () => rooms.length > 1 ? go('play') : go('play-' + rooms[0].code) }, rooms.length > 1 ? `열려 있는 놀이방 ${rooms.length}개` : `${Party.GAMES[rooms[0].g].name} 방에 들어가기 (${rooms[0].c}명)`)) : '', ...[{ ...me(), me: true, w: 'plaza' }, ...all].slice(0, 9).map(p => h('li', {}, h('button', { type: 'button', onclick: () => card(p) }, dot(true), h('b', {}, p.n), h('small', {}, p.me ? '나' : isPal(p.id) ? '친구, ' + whereOf(p.w) : whereOf(p.w))))), all.length > 8 ? h('li', {}, h('button', { type: 'button', onclick: () => open('on') }, `${all.length - 8}명 더 보기`)) : ''); }; corner(); return el;
    },
    /* 친구 링크로 들어왔을 때 */
    async link(id) {
      if (id === Live.me().id) { toast(h('b', {}, '내 친구 링크예요'), h('span', {}, '친구에게 보내면 그 친구가 나를 추가할 수 있어요')); return; } if (isPal(id)) { const v = pals()[id]; card({ id, n: v.n, a: v.a }); return; } await Live.ready(); let v = Live.find(id); if (!v) try { const t = await Town.call(`towers/${id}.json`); if (t) v = { id, n: Guard.name(id, t.n), a: KIND.has(t.a) ? t.a : 'cat', f: t.f }; } catch { /* 아래에서 기본 이름으로 */ }
      v ||= { id, n: '친구', a: 'cat', f: 0 }; const d = dialog(h('div', { class: 'mate-card' }, Folk.bust(v.a, v.l), h('div', {}, h('h2', {}, `${v.n}님과 친구 할까요?`), h('p', {}, '친구가 되면 서로 온라인인지 보이고, 광장이나 게임으로 부를 수 있어요.'))), h('div', { class: 'go' }, h('button', { class: 'btn px', type: 'button', onclick: async () => { d.close(); if (!Plaza.who()) { nameDialog(() => ask(v)); return; } ask(v); } }, '친구 신청'), h('button', { class: 'btn plain px', type: 'button', onclick: () => d.close() }, '다음에')));
    }
  };
})();

/* ── 구글 로그인 ──
   이름과 메일은 저장하지 않는다. accounts/{구글 번호}에 되찾기 열쇠만 적어 두고, 다른 기기에서 로그인하면 그 열쇠로 기록을 이어 받는다 */
const Login = (() => {
  let A = null, auth = null, busy = false, say = '', waiting = null; const on = () => !!FIREBASE.apiKey && Town.on, linked = () => !!Store.d.linked, INAPP = /KAKAOTALK|Instagram|FBAN|FBAV|NAVER\(|DaumApps|Line\/|; wv\)/i.test(navigator.userAgent);
  const warm = () => { if (!on() || A || waiting) return waiting; return waiting = (async () => { try { await Live.start(); for (let i = 0; i < 60 && !Live.app; i++) await new Promise(r => setTimeout(r, 100)); if (!Live.app) return; const M = await import(LIVE_SDK + 'firebase-auth.js'); auth = M.getAuth(Live.app); auth.languageCode = 'ko'; A = M; People.draw(); document.querySelectorAll('.login-box').forEach(e => e.fresh && e.fresh()); } catch { waiting = null; } })(); };
  const WHY = e => { const c = String(e && e.code || ''); if (/popup-closed|cancelled-popup|user-cancelled/.test(c)) return ''; if (/popup-blocked/.test(c)) return '팝업 창이 막혔어요. 주소창 옆에서 팝업을 허용하고 다시 눌러 주세요.'; if (/unauthorized-domain/.test(c)) return '이 주소에서는 아직 로그인할 수 없어요. (Firebase의 승인된 도메인에 이 사이트를 넣어야 해요)'; if (/operation-not-allowed|configuration-not-found|admin-restricted/.test(c)) return '구글 로그인이 아직 켜지지 않았어요. (Firebase의 로그인 방법에서 Google을 켜야 해요)'; if (/network/.test(c)) return '인터넷 연결을 확인하고 다시 눌러 주세요.'; if (/PERMISSION|denied/i.test(c + (e && e.message))) return '서버가 아직 로그인을 받지 못해요. (데이터베이스 규칙을 새것으로 바꿔야 해요)'; return '로그인하지 못했어요. 잠시 뒤에 다시 눌러 주세요.'; };
  /* 로그인 표가 데이터베이스 연결에도 닿을 때까지 몇 번 더 해 본다 */
  const tries = async f => { let last; for (let i = 0; i < 6; i++) { try { return await f(); } catch (e) { last = e; if (!/PERMISSION|denied/i.test(String(e.code) + e.message)) throw e; await new Promise(r => setTimeout(r, 350)); } } throw last; };
  const redraw = () => { document.querySelectorAll('.login-box').forEach(e => e.fresh && e.fresh()); };
  async function enter() {
    if (!A || busy) return; busy = true; say = '구글 창에서 계정을 골라 주세요.'; redraw(); let user = null;
    try { user = (await A.signInWithPopup(auth, new A.GoogleAuthProvider())).user; } catch (e) { busy = false; say = WHY(e); redraw(); return; }
    say = '기록을 확인하는 중이에요…'; redraw();
    try {
      const S = Live.S; S.goOnline(Live.db); const at = S.ref(Live.db, 'accounts/' + user.uid), got = await tries(async () => (await S.get(at)).val()), k = got && String(got.k || ''), v = Vault.mine();
      if (/^[a-z0-9]{40}$/.test(k) && (!v || v.k !== k)) { const before = Store.count(), old = Store.d.me; if (await Vault.fetch(k, true)) { adopt(old); finish(before < Store.count() ? `${Store.count()}층까지 지은 기록을 이어 받았어요.` : '두 기록을 하나로 합쳤어요.'); } else { await bind(at, S); finish('지금 기록을 계정에 연결했어요.'); } }
      else if (v && v.k === k) finish('이미 이 계정과 이어져 있어요.'); else { await bind(at, S); finish('다른 기기에서도 구글로 로그인하면 이어서 할 수 있어요.'); }
    } catch (e) { say = WHY(e); } busy = false; redraw();
  }
  async function bind(at, S) { if (!Vault.mine()) await Vault.start(); else await Vault.flush(); await tries(() => S.set(at, { k: Vault.mine().k, t: S.serverTimestamp() })); }
  /* 계정에 있던 이름과 번호를 쓴다. 이 기기에만 있던 탑은 마을에서 거둔다 */
  function adopt(old) { const m = Store.d.me; if (old && m && old.id !== m.id && old.on) Town.call('.json?print=silent', { ['keys/' + old.id]: { s: old.key, t: { '.sv': 'timestamp' } }, ['towers/' + old.id]: null, ['rooms/' + old.id]: null }).catch(() => {}); }
  function finish(text) { Store.d.linked = Date.now(); Store.d.set.linkKept = true; Store.save(); say = ''; Sound.fanfare(); toast(h('b', {}, '구글 계정으로 로그인했어요'), h('span', {}, text)); award('login'); setTimeout(() => location.reload(), 2600); }
  function out() {
    const d = dialog(h('h2', {}, '이 기기에서 로그아웃할까요?'), h('p', {}, '기록은 서버에 남아 있어서, 다시 로그인하면 이어서 할 수 있어요.'), h('p', {}, '학교나 피시방처럼 여럿이 쓰는 컴퓨터라면 이 기기의 기록도 지우세요.'), h('div', { class: 'go wrap' }, h('button', { class: 'btn px', type: 'button', onclick: async e => { const b = e.currentTarget; b.disabled = true; b.textContent = '서버에 저장하는 중…'; try { await Vault.flush(); } catch { b.disabled = false; b.textContent = '저장하지 못했어요. 다시 누르기'; return; } Store.hold(); try { for (const k of Object.keys(localStorage)) if (/^(chagok|firebase)/.test(k)) localStorage.removeItem(k); } catch { /* 막힌 곳 */ } try { if (A) await A.signOut(auth); } catch { /* 이미 나감 */ } location.hash = ''; location.reload(); } }, '기록 지우고 나가기'), h('button', { class: 'btn plain px', type: 'button', onclick: async () => { delete Store.d.linked; Store.save(); try { if (A) await A.signOut(auth); } catch { /* 이미 나감 */ } d.close(); redraw(); } }, '기록은 남기고 나가기'), h('button', { class: 'btn plain px', type: 'button', onclick: () => d.close() }, '그만두기')));
  }
  const KEY = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><circle cx="8" cy="8" r="4.6"/><path d="M11.5 11.5 20 20M16 16l2.5-2.5M19 19l1.5-1.5"/></svg>';
  /* 로그인 칸 */
  /* again: 이 기기의 기록은 이어져 있지만 로그인 표가 없을 때 다시 로그인하는 단추를 보여 준다 */
  function box(again = false) {
    if (!on()) return ''; const el = h('section', { class: 'login-box' }); el.fresh = () => {
      if (linked() && !again) { el.replaceChildren(h('p', {}, h('b', {}, '구글 계정과 이어져 있어요'), h('span', {}, '다른 기기에서도 구글로 로그인하면 이어서 할 수 있어요.')), h('button', { class: 'link', type: 'button', onclick: out }, '로그아웃')); return; }
      const t = document.createElement('template'); t.innerHTML = KEY; el.replaceChildren(h('p', {}, h('b', {}, '구글로 로그인'), h('span', {}, '기기를 바꿔도 내 탑, 친구, 차림새가 그대로 따라와요. 로그인하지 않아도 모두 쓸 수 있어요.')), INAPP ? h('p', { class: 'small-print' }, '앱 안의 브라우저에서는 구글 로그인이 막혀 있어요. 오른쪽 위 메뉴에서 ‘다른 브라우저로 열기’를 눌러 주세요.') : h('button', { class: 'btn plain px google', type: 'button', disabled: !A || busy, onclick: enter }, t.content.firstChild, A ? '구글로 로그인' : '준비하는 중…'), say ? h('p', { class: 'small-print', role: 'status' }, say) : '');
    }; el.fresh(); return el;
  }
  /* 지금 로그인해 있는 구글 계정. 새로 고친 뒤에도 남아 있는지 기다려 본다 */
  const user = async () => { await warm(); if (!auth) return null; try { if (auth.authStateReady) await auth.authStateReady(); } catch { /* 아래에서 본다 */ } return auth.currentUser || null; };
  return { on, warm, box, linked, user, tries, WHY };
})();
