/* ═══════════════════════════════════════════════════════════
   5-13-2. 관리자 화면 (#admin)
   규칙이 옛것이면 새 규칙을 붙여 넣는 방법을, 로그인 전이면 로그인 단추를, 주인 탑이면 관리자가 되는 단추를 차례로 보여 준다
   ═══════════════════════════════════════════════════════════ */
/* 데이터베이스 규칙 전체. 묶을 때 town-rules.json에서 가져온다 (build.js) */
const RULES = '__TOWN_RULES__', RULES_URL = `https://console.firebase.google.com/project/${FIREBASE.projectId}/database/${FIREBASE.projectId}-default-rtdb/rules`;
const countBy = list => { const m = new Map(); for (const k of list) m.set(k, (m.get(k) || 0) + 1); return [...m]; };

/* 한 사람에게 들어온 신고를 새것부터 */
const reportsOf = id => Object.entries(Guard.reports).filter(([k]) => Guard.keyOf(k).id === id).flatMap(([k, o]) => Object.entries(o || {}).filter(([, v]) => v && typeof v === 'object').map(([from, v]) => ({ what: Guard.keyOf(k).what, from, n: String(v.n || ''), s: Say.clean(String(v.s || ''), 160), t: Number(v.t) || 0 }))).sort((a, b) => b.t - a.t);

/* ── 한 사람 다루기 ── 어디에서든 부를 수 있다 */
function adminCard(id) {
  const box = h('div', { class: 'case' }), d = dialog(box), mine = id === (Store.d.me || {}).id; let T = null, got = false, busy = false, say = ''; d.classList.add('wide-dlg');
  const draw = () => {
    if (!d.open) return; const o = Live.raw(id), F = Guard.of(id), R = reportsOf(id), raw = (o && o.n) || (T && T.n) || (R[0] && R[0].n) || '', n = Guard.plain(raw, '이름 없는 이웃'), w = Guard.wordOf(o && o.s), nameOn = !!F.n && F.n === Guard.mark(n), wordOn = !!F.s && F.s === Guard.mark(w), a = (o || T || {}).a, at = o ? People.whereOf(String(o.w || '')) : T ? `마지막으로 쌓은 때: ${agoOf(Number(T.t) || 0)}` : got ? '마을에 탑이 없어요' : '찾는 중이에요…';
    async function set(f, more) { if (busy) return; busy = true; say = ''; draw(); const v = { ...Guard.of(id) }; /* 이름이나 한마디를 이미 바꾼 사람의 옛 지문은 버린다 */ if (!nameOn) delete v.n; if (!wordOn) delete v.s; f(v); try { await Guard.put(id, v); if (more) await more(); Sound.met(3); } catch { say = '바꾸지 못했어요. 잠시 뒤에 다시 눌러 주세요.'; Sound.oops(); } busy = false; draw(); }
    const flip = (k, label, on, val = 1) => h('button', { type: 'button', disabled: busy, 'aria-pressed': String(on), onclick: () => set(v => { if (on) delete v[k]; else v[k] = val; }) }, on ? `${label} 가렸어요` : label), go3 = to => { d.close(); go(to); };
    const wipe = () => { const g = dialog(h('h2', {}, `${n}님의 것을 서버에서 지울까요?`), h('p', {}, '탑, 꾸민 방, 정원, 대결 코드, 점수가 사라지고 되돌릴 수 없어요.'), h('p', {}, '이 사람이 다시 들어오면 새로 올라올 수 있어요. 못 올리게 하려면 ‘함께하기 막기’도 눌러 주세요.'), h('div', { class: 'go' }, h('button', { class: 'btn px', type: 'button', onclick: () => g.close() }, '그대로 두기'), h('button', { class: 'btn plain px', type: 'button', onclick: async () => { g.close(); busy = true; draw(); try { await Guard.erase(id); T = null; say = '서버에서 지웠어요.'; } catch { say = '지우지 못했어요. 잠시 뒤에 다시 눌러 주세요.'; } busy = false; draw(); } }, '지우기'))); };
    box.replaceChildren(h('div', { class: 'mate-card' }, Folk.bust(Town.ANIMALS.some(x => x[0] === a) ? a : 'cat', Look.read((o || T || {}).l)), h('div', {}, h('h2', {}, n, mine ? h('small', {}, ' 나') : ''), h('p', { class: 'state' }, h('i', { class: 'dot' + (o ? '' : ' off') }), at), w ? h('p', { class: 'word' }, `“${w}”`) : '', h('p', { class: 'small-print' }, [T ? `${clamp(Math.floor(T.f) || 0, 0, FLOORS.length)}층까지 지었어요` : '', nameOn ? `다른 사람에게는 ‘${Guard.cover(id)}’로 보여요` : ''].filter(Boolean).join('. ')))),
      R.length ? h('div', {}, h('p', { class: 'label' }, `신고 ${R.length}건`), h('ul', { class: 'told' }, R.slice(0, 12).map(v => h('li', {}, h('b', {}, Guard.WHY[v.what] || '그 밖의 신고'), v.s ? h('span', {}, v.s) : '', h('small', {}, `${agoOf(v.t)}${v.n && Guard.plain(v.n) !== n ? `, 그때 이름은 ‘${Guard.plain(v.n)}’` : ''}, 보낸 사람 ${Guard.cover(v.from)}`))), R.length > 12 ? h('li', {}, h('small', {}, `그 밖에 ${R.length - 12}건`)) : '')) : '',
      h('div', { class: 'go wrap' }, T ? h('button', { class: 'btn plain small px', type: 'button', onclick: () => go3('visit-' + id) }, '탑 보기') : '', h('button', { class: 'btn plain small px', type: 'button', onclick: () => go3('garden-' + id) }, '정원 보기')),
      mine ? h('p', { class: 'small-print' }, '내 탑이라서 가리거나 막을 수 없어요.') : h('div', {}, h('p', { class: 'label' }, '모두에게서 가리기'), h('div', { class: 'seg flags' }, flip('n', '이름', nameOn, Guard.mark(n)), w || wordOn ? flip('s', '한마디', wordOn, Guard.mark(w)) : '', flip('h', '꾸민 방', !!F.h), flip('g', '정원', !!F.g), flip('d', '대결 코드', !!F.d)), h('p', { class: 'small-print' }, '이름과 한마디는 본인이 다른 것으로 바꾸면 저절로 다시 보여요. 나머지는 다시 누르면 보여요.')),
      mine ? '' : h('div', { class: 'ban' + (F.w ? ' on' : '') }, h('p', {}, h('b', {}, F.w ? '함께하기를 막은 사람이에요' : '함께하기 막기'), h('span', {}, '막으면 탑과 정원이 모두에게서 사라지고, 광장이나 마을에 들어올 수 없어요. 미션은 그대로 할 수 있어요.')), h('button', { class: 'btn plain small px', type: 'button', disabled: busy, onclick: () => set(v => { if (F.w) delete v.w; else v.w = 1; }, F.w ? null : () => Guard.kick(id)) }, F.w ? '풀어 주기' : '막기')),
      h('p', { class: 'small-print', role: 'status' }, say), h('div', { class: 'go wrap' }, R.length ? h('button', { class: 'btn px', type: 'button', disabled: busy, onclick: async () => { busy = true; draw(); try { await Guard.close(id); d.close(); toast(h('b', {}, '신고를 정리했어요'), h('span', {}, '목록에서 사라졌어요')); return; } catch { say = '정리하지 못했어요. 잠시 뒤에 다시 눌러 주세요.'; } busy = false; draw(); } }, '다 봤어요, 신고 정리하기') : '', h('button', { class: 'btn plain px', type: 'button', onclick: () => d.close() }, '닫기'), mine ? '' : h('button', { class: 'link', type: 'button', disabled: busy, onclick: wipe }, '서버에서 지우기')));
  };
  const off = Guard.hear(draw); d.off = off; draw(); Town.call(`towers/${id}.json`).then(t => { T = t && typeof t === 'object' ? t : null; }, () => {}).then(() => { got = true; draw(); }); return d;
}

function adminView() {
  const box = h('div', { class: 'admin' }); let gone = false, off = null, towers = null, find = '', wallOn = false;
  const page = (...kids) => box.replaceChildren(h('h1', {}, '관리자 화면'), ...kids), lead = t => h('p', { class: 'lead', role: 'status' }, t), btn = (t, f, plain) => h('button', { class: 'btn px' + (plain ? ' plain' : ''), type: 'button', onclick: f }, t), mineId = () => (Store.d.me || {}).id, owner = () => mineId() === Guard.OWNER;
  const no = () => page(lead('관리자만 들어올 수 있는 화면이에요.'), h('div', { class: 'go' }, btn('탑으로 돌아가기', () => go(''))), h('p', { class: 'small-print' }, `이 기기의 탑 번호: ${mineId() || '아직 없어요'}`));

  async function open() {
    if (off) { off(); off = null; } page(lead('확인하는 중이에요…')); if (!Town.on) { no(); return; } await Guard.load(); if (gone) return;
    if (Guard.on === false) { if (owner() || Store.d.set.boss) setup(); else no(); return; } if (Guard.on !== true) { lost(); return; }
    const s = await Guard.check(); if (gone) return; if (s === 'fail') { lost(); return; } if (s === 'out') { const el = Login.box(true); page(lead('관리자 구글 계정으로 로그인해 주세요.'), el, owner() ? h('p', { class: 'small-print' }, '이 기기에는 주인 탑이 있어요. 로그인하면 이 화면이 다시 열리고, 그때 관리자로 등록할 수 있어요.') : ''); return; }
    if (s === 'no') { if (owner()) enroll(); else { no(); box.append(h('p', { class: 'small-print' }, `로그인한 계정 번호: ${Guard.uid}`)); } return; }
    page(lead('들어가는 중이에요…')); await Live.ready(); if (gone) return; main();
  }
  const lost = () => page(lead('서버에 물어보지 못했어요. 인터넷을 확인하고 다시 눌러 주세요.'), h('div', { class: 'go' }, btn('다시 해 보기', () => { Guard.again().then(() => { if (!gone) open(); }); })));

  /* ── 처음 준비 ── */
  function setup() {
    const say = h('p', { class: 'small-print', role: 'status' });
    page(lead('신고와 가리기를 쓰려면 데이터베이스 규칙을 새것으로 바꿔야 해요. 한 번만 하면 돼요.'), h('ol', { class: 'steps3' },
      h('li', {}, h('p', {}, '새 규칙을 복사해요.'), btn('새 규칙 복사하기', async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(RULES); b.textContent = '복사했어요'; } catch { const t = h('textarea', { readOnly: true, rows: 6, 'aria-label': '새 규칙' }); t.value = RULES; b.replaceWith(t); t.select(); say.textContent = '칸 안의 글을 모두 골라서 복사해 주세요.'; } })),
      h('li', {}, h('p', {}, 'Firebase의 규칙 화면에서 있던 글을 모두 지우고, 복사한 것을 붙여 넣어요. 위쪽에 나타나는 파란 단추를 누르면 저장돼요.'), h('a', { class: 'btn plain px', href: RULES_URL, target: '_blank', rel: 'noopener' }, 'Firebase 규칙 화면 열기')),
      h('li', {}, h('p', {}, '저장했으면 여기로 돌아와서 확인해요.'), btn('바꿨어요, 확인하기', async () => { say.textContent = '확인하는 중이에요…'; await Guard.again(); if (gone) return; if (Guard.on) open(); else say.textContent = '아직 옛 규칙이에요. 저장했는지 보고 몇 초 뒤에 다시 눌러 주세요.'; }, true))), say);
  }
  function enroll() {
    const say = h('p', { class: 'small-print', role: 'status' });
    page(lead('이 기기에 주인 탑이 있어요. 지금 로그인한 구글 계정을 관리자로 등록할까요?'), h('p', {}, '등록하면 이 계정으로 로그인한 어느 기기에서든 관리자 화면을 쓸 수 있어요. 관리자는 한 사람만 될 수 있어요.'), h('div', { class: 'go' }, btn('이 계정을 관리자로 등록하기', async e => { const b = e.currentTarget; b.disabled = true; say.textContent = '등록하는 중이에요…'; await Live.ready(); let s = ''; try { s = await Guard.claim(); } catch { /* 아래에서 알려 준다 */ } if (gone) return; if (s === 'yes') { Sound.fanfare(); open(); return; } b.disabled = false; say.textContent = '등록하지 못했어요. 이미 다른 계정이 관리자일 수 있어요. 그 계정으로 로그인하거나, Firebase 데이터 화면에서 admins를 지우고 다시 눌러 주세요.'; Sound.oops(); })), say);
  }

  /* ── 관리자 일 ── */
  function main() {
    const list = h('ul', { class: 'mates' }), kept = h('ul', { class: 'mates' }), found = h('ul', { class: 'mates' }), head = h('h2', {}, '신고'), head2 = h('h2', {}, '가린 이웃'), wallBox = h('div', { class: 'wall-case' }), pic = canvas(Toys.WW * 6, Toys.WH * 6, { class: 'wall-pic' }), say = h('p', { class: 'small-print', role: 'status' });
    const q = h('input', { id: 'admin-find', type: 'search', placeholder: '이름이나 탑 번호', 'aria-label': '이웃 찾기', autocomplete: 'off', oninput: () => { find = q.value.trim(); drawFound(); } });
    const person = id => { const o = Live.raw(id), t = (towers || {})[id], r = reportsOf(id)[0]; return { id, o, t, n: Guard.plain((o && o.n) || (t && t.n) || (r && r.n), '이름 없는 이웃'), a: (o || t || {}).a, l: (o || t || {}).l }; };
    const row = (id, sub, n) => { const p = person(id), kind = Town.ANIMALS.some(x => x[0] === p.a) ? p.a : 'cat'; return h('li', { class: 'mate' }, h('button', { type: 'button', class: 'face', onclick: () => adminCard(id) }, Folk.bust(kind, Look.read(p.l)), h('span', {}, h('b', {}, h('i', { class: 'dot' + (p.o ? '' : ' off') }), p.n, n ? h('em', {}, `신고 ${n}`) : ''), h('small', {}, sub)))); };
    const hidOf = F => [F.w && '함께하기 막음', F.n && '이름', F.s && '한마디', F.h && '꾸민 방', F.g && '정원', F.d && '대결 코드'].filter(Boolean).join(', ');
    function drawFound() {
      const t = find.toLowerCase(), all = new Set([...Object.keys(towers || {}), ...Live.people().map(p => p.id)]), hit = [...all].map(person).filter(p => t && (p.n.toLowerCase().includes(t) || p.id.startsWith(t))).slice(0, 30);
      found.replaceChildren(...(t ? hit.length ? hit.map(p => row(p.id, p.t ? `${clamp(Math.floor(p.t.f) || 0, 0, FLOORS.length)}층, ${agoOf(Number(p.t.t) || 0)}` : '지금 들어와 있어요')) : [h('li', {}, h('p', { class: 'lead' }, '찾는 이웃이 없어요.'))] : []));
    }
    function drawWall() {
      const R = Object.keys(Guard.reports).filter(k => Guard.keyOf(k).what === 'wall').flatMap(k => reportsOf(Guard.keyOf(k).id)), g = pic.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(Toys.Wall.pic, 0, 0, pic.width, pic.height);
      wallBox.replaceChildren(h('h2', {}, '이번 주 벽화', R.length ? h('em', {}, `신고 ${R.length}`) : ''), R.length ? h('ul', { class: 'told' }, R.slice(0, 8).map(v => h('li', {}, h('span', {}, v.s || '덧붙인 말은 없어요.'), h('small', {}, `${agoOf(v.t)}, 보낸 사람 ${Guard.cover(v.from)}`)))) : '', pic, h('div', { class: 'go wrap' }, btn('벽화 모두 지우기', () => { const d = dialog(h('h2', {}, '벽화를 모두 지울까요?'), h('p', {}, '이번 주에 그린 그림이 모두에게서 사라지고, 되돌릴 수 없어요.'), h('div', { class: 'go' }, h('button', { class: 'btn px', type: 'button', onclick: () => d.close() }, '그대로 두기'), h('button', { class: 'btn plain px', type: 'button', onclick: async () => { d.close(); try { await Live.post({ ['wall/' + Toys.week()]: null }); say.textContent = '벽화를 지웠어요.'; } catch { say.textContent = '벽화를 지우지 못했어요. 잠시 뒤에 다시 눌러 주세요.'; } } }, '모두 지우기'))); }, true), R.length ? btn('벽화 신고 정리하기', async () => { try { await Live.post(Object.fromEntries(Object.keys(Guard.reports).filter(k => Guard.keyOf(k).what === 'wall').map(k => ['reports/' + k, null]))); } catch { say.textContent = '정리하지 못했어요. 잠시 뒤에 다시 눌러 주세요.'; } }) : ''));
    }
    function draw() {
      if (gone) return; if (!Guard.boss) { open(); return; } const by = new Map(); for (const k of Object.keys(Guard.reports)) { const { what, id } = Guard.keyOf(k); if (what !== 'wall') by.set(id, reportsOf(id)); } const ids = [...by].filter(([, r]) => r.length).sort(([, x], [, y]) => y[0].t - x[0].t), hid = Object.entries(Guard.all).filter(([, F]) => Guard.FLAGS.some(k => F[k])).sort(([, x], [, y]) => (y.t || 0) - (x.t || 0));
      head.textContent = ids.length ? `신고 받은 이웃 ${ids.length}명` : '신고'; list.replaceChildren(...(ids.length ? ids.map(([id, r]) => row(id, `${countBy(r.map(v => Guard.WHY[v.what] || '그 밖의 신고')).map(([t, n]) => n > 1 ? `${t} ${n}번` : t).join(', ')}, ${agoOf(r[0].t)}`, r.length)) : [h('li', {}, h('p', { class: 'lead' }, '새 신고가 없어요.'))]));
      head2.textContent = hid.length ? `가린 이웃 ${hid.length}명` : '가린 이웃'; kept.replaceChildren(...(hid.length ? hid.map(([id, F]) => row(id, hidOf(F), reportsOf(id).length)) : [h('li', {}, h('p', { class: 'lead' }, '가린 이웃이 없어요.'))])); drawFound(); drawWall(); Guard.seen();
    }
    page(lead('신고를 보고, 나쁜 이름이나 방, 정원을 모두에게서 가릴 수 있어요. 이웃을 누르면 할 수 있는 일이 나와요.'), h('section', {}, head, list), h('section', {}, head2, kept), h('section', {}, h('h2', {}, '이웃 찾기'), q, found), h('section', {}, wallBox), say, h('button', { class: 'link', type: 'button', onclick: () => { const d = dialog(h('h2', {}, '관리자를 그만둘까요?'), h('p', {}, '이 계정으로는 관리자 화면을 쓸 수 없게 돼요. 주인 탑이 있는 기기에서 다시 등록할 수 있어요.'), h('div', { class: 'go' }, h('button', { class: 'btn px', type: 'button', onclick: () => d.close() }, '계속하기'), h('button', { class: 'btn plain px', type: 'button', onclick: async () => { d.close(); try { await Guard.resign(); } catch { say.textContent = '그만두지 못했어요. 잠시 뒤에 다시 눌러 주세요.'; } } }, '그만두기'))); } }, '관리자 그만두기'));
    let soon = 0; const later = () => { clearTimeout(soon); soon = setTimeout(draw, 60); }, stops = [Guard.hear(later), Live.hear(k => { if (k === 'online') later(); }), Toys.Wall.hear(() => { clearTimeout(drawWall.t); drawWall.t = setTimeout(() => { if (!gone) drawWall(); }, 80); })]; off = () => { stops.forEach(f => f()); clearTimeout(soon); if (wallOn) Toys.Wall.stop(); }; if (!Toys.Wall.on) { Toys.Wall.watch(); wallOn = true; } draw();
    Town.call('towers.json?orderBy=%22t%22&limitToLast=400').then(o => { towers = Object.fromEntries(Object.entries(o || {}).filter(([, v]) => v && typeof v === 'object')); if (!gone) draw(); }, () => {});
  }
  return { el: h('div', { class: 'page' }, box), keep: true, enter: open, leave() { gone = true; if (off) off(); } };
}
