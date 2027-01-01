/* ═══════════════════════════════════════════════════════════
   5-5. 기록 백업
   Backup  이 브라우저 안의 복사본. 사이트가 바뀐 뒤 처음 열 때와 날마다 한 번, 다른 일보다 먼저 원래 기록을 글자 그대로 복사한다
   Vault   원하는 사람만 서버에도 보관한다. saves/{되찾기 코드}에 들어가고, 코드를 모르면 찾을 수도 읽을 수도 없다
   ═══════════════════════════════════════════════════════════ */
const BUILD = '__BUILD__', UA = navigator.userAgent;
/* 사파리는 한동안 안 들어온 사이트의 저장 공간을 통째로 비우기도 한다. 홈 화면에 추가해서 쓰면 괜찮다 */
const WIPES = /Version\/[\d.]+.*Safari\//.test(UA) && !/Android|Chrom/.test(UA) && !navigator.standalone;
const Backup = (() => {
  const KEY = 'chagok.backup', MAIN = 'chagok.v1', FROM = [MAIN, 'chagok.v1.draft', 'chagok.projects'], KEEP = { update: 2, day: 3, before: 2 };
  const read = () => { try { const a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a.filter(b => b && b.data && b.data[MAIN]) : []; } catch { return []; } };
  const raw = () => { const o = {}; try { for (const k of FROM) { const v = localStorage.getItem(k); if (v) o[k] = v; } } catch { /* 막힌 곳 */ } return o; };
  const floors = b => { try { return Object.keys(JSON.parse(b.data[MAIN]).floors || {}).length; } catch { return 0; } };
  /* 처음 만든 백업은 늘 남기고, 나머지는 까닭마다 최근 것 몇 개만 남긴다 */
  const trim = list => { const seen = {}; return list.filter((b, i) => i === list.length - 1 || (seen[b.why] = (seen[b.why] || 0) + 1) <= KEEP[b.why]); };
  function write(list) { for (let a = trim(list); ; a = a.length > 1 ? a.slice(0, -2).concat(a.slice(-1)) : []) { try { if (a.length) localStorage.setItem(KEY, JSON.stringify(a)); else localStorage.removeItem(KEY); return a.length > 0; } catch { if (!a.length) return false; } } }
  function make(why) { const data = raw(), list = read(); if (!data[MAIN] || (list[0] && list[0].data[MAIN] === data[MAIN] && why !== 'update')) return false; return write([{ t: Date.now(), why, build: BUILD, data }, ...list]); }
  return {
    KEEP, list: read, floors, make, raw,
    /* 기록을 읽거나 고치기 전에 맨 먼저 부른다 */
    first() { try { const list = read(), was = localStorage.getItem('chagok.build'); if (was !== BUILD) make('update'); else if (!list.some(b => dayKey(b.t) === dayKey())) make('day'); localStorage.setItem('chagok.build', BUILD); } catch { /* 저장이 막힌 곳 */ } },
    /* 기기에 자리가 모자라도 이 기록은 지우지 말아 달라고 브라우저에 부탁한다. 파이어폭스는 창을 띄워 물어보니까 뺀다 */
    stay() { try { if (navigator.storage && navigator.storage.persist && !/Firefox/.test(UA)) navigator.storage.persist().catch(() => {}); } catch { /* 없는 브라우저 */ } },
    /* 저장할 자리가 모자라면 백업부터 줄인다. 지금 기록이 더 중요하다 */
    shrink() { const list = read(); if (!list.length) return false; try { if (list.length > 1) localStorage.setItem(KEY, JSON.stringify(list.slice(0, -1))); else localStorage.removeItem(KEY); return true; } catch { localStorage.removeItem(KEY); return true; } },
    restore(b) {
      make('before'); const data = { ...b.data };
      /* 마을에 세운 탑의 열쇠는 잃어버리지 않게 넘겨준다 */
      try { const o = JSON.parse(data[MAIN]); if (!o.me && Store.d.me) o.me = Store.d.me; const v = o.vault || Store.d.vault; if (v) o.vault = { ...v, t: Date.now(), sent: '' }; /* 서버에 있는 나중 기록과 다시 합쳐지지 않게 */ data[MAIN] = JSON.stringify(o); } catch { return false; }
      for (const k of FROM) { if (data[k]) Store.put(k, data[k]); else localStorage.removeItem(k); }
      Store.hold(); /* 다시 열릴 때까지 지금 기록이 덮어쓰지 못하게 */ history.replaceState(null, '', location.pathname + location.search); location.reload(); return true;
    },
    /* 다른 곳에서 가져온 기록을 지금 기록에 합친다. 어느 쪽에서든 이룬 것은 잃지 않는다 */
    join(data, quiet) {
      let main; try { main = JSON.parse(data[MAIN]); } catch { return false; } if (!main || typeof main !== 'object' || !main.floors) return false; if (!quiet) make('before'); Store.join(main);
      try { for (const [k, v] of Object.entries(JSON.parse(data['chagok.v1.draft'] || '{}'))) if (Store.draft(k) === undefined) Store.draft(k, v); Shelf.join(JSON.parse(data['chagok.projects'] || '{}')); } catch { /* 쓰던 글과 프로젝트가 없거나 깨졌음 */ } return true;
    },
    file() { return JSON.stringify({ app: 'chagok', v: 1, t: Date.now(), data: raw() }); },
    open(text) { let o; try { o = JSON.parse(text); } catch { return false; } return !!o && o.app === 'chagok' && !!o.data && Backup.join(o.data); }
  };
})();

/* 서버 보관: 들어와서 무언가를 하면 저절로 시작된다. 되찾기 링크로 다른 기기에서 이어 할 수 있고, 기록 화면에서 끌 수 있다 */
const Vault = (() => {
  const GAP = 60000; let open = null, timer = 0, busy = false, checked = false, checking = null; const seen = new Set(), tell = () => seen.forEach(f => f());
  const mine = () => !Store.d.set.novault && Store.d.vault && Store.d.vault.k ? Store.d.vault : null, show = k => k.match(/.{1,5}/g).join('-'), plainKey = t => (/back-([a-z0-9]{40})/.exec(String(t)) || [0, String(t).toLowerCase().replace(/[^a-z0-9]/g, '')])[1];
  const worth = () => { const d = Store.d; return Object.keys(d.at).length + Object.keys(d.floors).length + (d.stats.runs || 0) > 0; }, link = k => (location.protocol === 'https:' ? location.href.split('#')[0].split('?')[0] : SITE_URL) + '#back-' + k;
  /* 서버에 보관할 자리가 열려 있는지 (데이터베이스 규칙에 saves가 있는지) */
  const NO = 'chagok.novault';
  async function ready(again) {
    if (!Town.on) return false; if (open !== null) return open; try { if (!again && Date.now() - Number(localStorage.getItem(NO) || 0) < 216e5) return false; } catch { /* 막힌 곳 */ }
    try { await Town.call(`saves/${Town.code(40)}.json`); open = true; } catch (e) { if (!e || e.status !== 401) return false; open = false; try { localStorage.setItem(NO, String(Date.now())); } catch { /* 막힌 곳 */ } } return open;
  }
  function pack() { const data = Backup.raw(); for (const drop of ['', 'chagok.projects', 'chagok.v1.draft']) { if (drop) delete data[drop]; const t = JSON.stringify({ t: Date.now(), by: mine().me ||= Town.code(8), data }); if (t.length <= 290000) return t; } return ''; }
  /* 기록이 그대로면 보내지 않는다 (보관한 때만 바뀐 것은 세지 않는다) */
  const print = () => { const { 'chagok.v1': main, ...rest } = Backup.raw(); return Town.print(JSON.stringify([{ ...Store.d, vault: 0, me: { ...Store.d.me, sent: 0 } }, rest])); };
  async function push(force, fast) {
    const v = mine(); clearTimeout(timer); timer = 0; if (!v || busy) return; const same = () => !force && v.sent === print(); if (same()) { tell(); return; } if (fast && stale(v)) return; /* 창이 닫히는 중이라 확인할 틈이 없으면 다음에 들어와서 올린다 */ busy = true; tell();
    try { if (!force && !await ready()) return; if (!force && !await sync()) { if (!timer && v === mine()) timer = setTimeout(push, GAP); return; } if (same()) return; const sum = print(), text = pack(); if (!text) return; await Town.call('.json?print=silent', { ['saves/' + v.k]: text }); Object.assign(v, { t: Date.now(), sent: sum, on: true }); Store.keep(); if (!Store.d.set.vaultTold) { Store.d.set.vaultTold = true; Store.keep(); toast(h('b', {}, '기록을 서버에도 저장했어요'), h('span', {}, '이제부터 저절로 저장돼요. 기록 탭에서 볼 수 있어요')); } } catch (e) { if (force) throw e; } finally { busy = false; tell(); }
  }
  function later(ms = 4000) { if (!mine() && !Store.d.set.novault && Town.on && worth()) { Store.d.vault = { k: Town.code(40), on: true }; Store.keep(); } const v = mine(); if (!v || timer || busy) return; timer = setTimeout(push, Math.max(ms, GAP - (Date.now() - (v.t || 0)))); }
  /* 다른 기기에서 이 기록을 이어 했으면 그동안 늘어난 것을 가져와 합친다.
     혼자 쓰는 기록은 들어와서 한 번만, 되찾기 링크로 여러 기기가 같이 쓰는 기록은 올리기 전마다 확인한다 */
  const stale = v => !checked || v.shared || !!Store.d.set.linkKept;
  const sync = () => { const v = mine(); return !v || !v.t || !stale(v) ? Promise.resolve(true) : checking ||= (async () => {
    try {
      const o = JSON.parse(await Town.call(`saves/${v.k}.json`) || 'null'); checked = true; if (!o || !o.data) return true; if (o.by && v.me && o.by !== v.me) v.shared = true; if (!(o.t > v.t + 2000)) return true; const before = Store.count();
      if (Backup.join(o.data, true)) { v.t = o.t; if (Store.count() > before) toast(h('b', {}, '다른 기기에서 하던 기록을 가져왔어요'), h('span', {}, `${Store.count()}층까지 지은 기록이에요`)); if (!document.querySelector('dialog[open], .fin') && /^(#|)$/.test(location.hash)) render(); } return true;
    } catch { return false; } finally { checking = null; }
  })(); };
  addEventListener('visibilitychange', () => { if (document.hidden && timer) push(); }); addEventListener('pagehide', () => { if (timer) push(false, true); });
  return {
    ready, mine, show, link, later, sync, get busy() { return busy; }, get waiting() { return !!timer; }, watch: f => { seen.add(f); return () => seen.delete(f); },
    /* 처음부터 다시 할 때: 서버의 옛 기록은 지우고 다음부터 새 자리에 보관한다 */
    forget() { const v = mine(); clearTimeout(timer); timer = 0; if (v && v.t) Town.call('.json?print=silent', { ['saves/' + v.k]: null }).catch(() => {}); },
    async start() { Store.d.set.novault = false; if (!Store.d.vault) Store.d.vault = { k: Town.code(40), on: true }; await push(true); Store.save(); },
    async stop() { const v = mine(); clearTimeout(timer); timer = 0; if (v) await Town.call('.json?print=silent', { ['saves/' + v.k]: null }); delete Store.d.vault; Store.d.set.novault = true; Store.save(); tell(); },
    /* 지금 기록을 기다리지 않고 바로 올린다 */
    async flush() { const v = mine(); if (!v) return; await push(true); },
    /* me가 참이면 그 기록의 이름과 번호를 내 것으로 쓴다 (로그인) */
    async fetch(key, me) { checked = true; const k = plainKey(key); if (k.length !== 40) return false; const o = JSON.parse(await Town.call(`saves/${k}.json`) || 'null'); const fresh = !worth(); if (!o || !o.data || !Backup.join(o.data)) return false; if (me) try { const was = JSON.parse(o.data['chagok.v1']).me; if (was && was.id && was.key) Store.d.me = was; } catch { /* 이름 없는 기록 */ } /* 새 기기라면 설명 단계와 복습 설정도 이어받는다 */ if (fresh) try { const set = JSON.parse(o.data['chagok.v1']).set || {}; for (const x of ['talk', 'rev', 'slow', 'open', 'mute']) if (x in set) Store.d.set[x] = set[x]; } catch { /* 설정 없음 */ } Store.d.set.novault = false; Store.d.vault = { k, on: true, t: o.t, shared: true }; Store.save(); return true; }
  };
})();

/* ── 윗줄의 저장 표시 ── */
const SaveMark = (() => {
  let el = null, timer = 0, busy = false; const draw = () => { if (!el) return; el.replaceChildren(h('i', {}), busy ? '저장 중' : '저장됨'); el.classList.toggle('busy', busy); const v = Vault.mine(); el.title = busy ? '저장하는 중이에요' : v && v.t ? `이 브라우저와 서버에 저장했어요. 서버에는 ${whenOf(v.t)}에 올렸어요` : '이 브라우저에 저장했어요'; };
  return { hit() { if (!el) return; if (!busy) { busy = true; draw(); } clearTimeout(timer); timer = setTimeout(() => { busy = false; draw(); }, 700); }, el() { el = h('a', { class: 'save-mark', href: '#record', 'aria-label': '저절로 저장돼요. 기록 보기' }); busy = false; draw(); return el; } };
})();

/* ── 기록 화면의 백업 칸 ── */
const whenOf = t => { const d = new Date(t); return `${d.getMonth() + 1}월 ${d.getDate()}일 ${d.getHours()}시 ${String(d.getMinutes()).padStart(2, '0')}분`; }, WHY = { update: '사이트가 바뀌기 전', day: '그날 처음 열었을 때', before: '되돌리거나 합치기 전' };
function backupBox() {
  const msg = h('p', { role: 'status', class: 'gave' }), list = h('ul', { class: 'saves' }), cloud = h('div', { class: 'cloud' }), file = h('input', { type: 'file', accept: '.json,application/json', hidden: true, 'aria-label': '기록 파일 고르기', onchange: async () => { const f = file.files[0]; if (!f) return; const text = await f.text(); file.value = ''; if (Backup.open(text)) { render(); toast(h('b', {}, '파일에 있던 기록을 합쳤어요'), h('span', {}, `이제 ${Store.count()}층까지 지은 기록이에요`)); } else msg.textContent = '기록 파일이 아니에요. 여기에서 내려받은 파일을 골라 주세요.'; } });
  const save = () => { const name = `차곡차곡 기록 ${dayKey()}.json`, a = h('a', { href: URL.createObjectURL(new Blob([Backup.file()], { type: 'application/json' })), download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 8000); msg.textContent = '기록을 파일로 내려받았어요.'; };
  function draw() {
    const all = Backup.list(); list.replaceChildren(...all.map(b => h('li', {}, h('div', {}, h('b', {}, whenOf(b.t)), h('span', {}, `${WHY[b.why] || ''}, ${Backup.floors(b)}층까지 지은 기록`)), h('button', { class: 'btn plain small px', type: 'button', onclick: () => ask(b) }, '이때로 되돌리기'))), all.length ? '' : h('li', {}, h('span', {}, '아직 복사해 둔 기록이 없어요. 내일 다시 열면 생겨요.')));
  }
  const ask = b => { const g = dialog(h('h2', {}, '이때로 되돌릴까요?'), h('p', {}, `${whenOf(b.t)} 기록으로 돌아가요. 지금 기록도 복사해 두니까 다시 돌아올 수 있어요.`), h('div', { class: 'go' }, h('button', { class: 'btn px', onclick: () => { if (!Backup.restore(b)) { g.close(); msg.textContent = '이 백업은 읽을 수 없어요.'; } } }, '되돌리기'), h('button', { class: 'btn plain px', onclick: () => g.close() }, '그만두기'))); };
  const keepLink = async b => { const url = Vault.link(Vault.mine().k), was = b.textContent; Store.d.set.linkKept = true; Store.save(); try { await navigator.clipboard.writeText(url); b.textContent = '복사했어요'; } catch { dialog(h('h2', {}, '되찾기 링크'), h('p', { style: 'overflow-wrap:anywhere;user-select:all' }, url)); } setTimeout(() => { b.textContent = was; }, 2200); };
  async function drawCloud() {
    if (!await Vault.ready(true)) { cloud.replaceChildren(); return; } const v = Vault.mine(), off = Store.d.set.novault;
    cloud.replaceChildren(h('p', { class: 'label' }, '서버 자동 저장'), ...(v ? [h('p', {}, v.t ? `켜져 있어요. ${whenOf(v.t)}에 마지막으로 저장했어요.` : '켜져 있어요. 곧 처음으로 저장해요.'), h('p', {}, '아래 링크를 열면 다른 기기에서도 이어서 할 수 있어요. 내 기록이 모두 들어 있으니 나만 가지고 있어야 해요.'),
      h('div', { class: 'go' }, h('button', { class: 'btn small px', type: 'button', onclick: e => keepLink(e.currentTarget) }, '되찾기 링크 복사'), navigator.share ? h('button', { class: 'btn plain small px', type: 'button', onclick: () => { Store.d.set.linkKept = true; Store.save(); navigator.share({ title: '차곡차곡 내 기록 되찾기', url: Vault.link(v.k) }).catch(() => {}); } }, '나에게 보내기') : '', h('button', { class: 'btn plain small px', type: 'button', onclick: () => findDialog(render) }, '다른 링크로 되찾기')),
      h('button', { class: 'link', type: 'button', onclick: async e => { e.currentTarget.disabled = true; try { await Vault.stop(); msg.textContent = '서버에 있던 기록을 지웠어요. 이 브라우저의 기록은 그대로예요.'; } catch { msg.textContent = '지우지 못했어요. 잠시 뒤에 다시 눌러 주세요.'; } drawCloud(); } }, '서버에서 지우고 끄기')]
      : [h('p', {}, off ? '꺼 두었어요. 지금은 이 브라우저에만 저장돼요.' : '미션을 하나 풀면 서버에도 저절로 저장돼요. 기기를 바꿔도 이어서 할 수 있어요.'), h('div', { class: 'go' }, off ? h('button', { class: 'btn small px', type: 'button', onclick: async e => { const b = e.currentTarget; b.disabled = true; try { await Vault.start(); msg.textContent = '다시 켰어요. 기록을 서버에 저장했어요.'; } catch { msg.textContent = '저장하지 못했어요. 인터넷을 확인하고 다시 눌러 주세요.'; } drawCloud(); } }, '다시 켜기') : '', h('button', { class: 'btn plain small px', type: 'button', onclick: () => findDialog(render) }, '링크로 기록 되찾기'))]));
  }
  draw(); drawCloud();
  return h('section', { class: 'backup' }, h('h2', {}, '기록 백업'), h('p', {}, '기록은 이 브라우저 안에 저장돼요. 날마다, 그리고 사이트가 바뀔 때마다 저절로 복사해 두니까 문제가 생기면 되돌릴 수 있어요.'), WIPES ? h('p', {}, '사파리는 일주일쯤 안 들어오면 이 안의 기록을 통째로 지우기도 해요. 아래 되찾기 링크를 나에게 보내 두면 언제든 되찾을 수 있어요.') : '', list, h('div', { class: 'go' }, h('button', { class: 'btn plain small px', type: 'button', onclick: save }, '파일로 내려받기'), h('button', { class: 'btn plain small px', type: 'button', onclick: () => file.click() }, '파일에서 불러오기'), file), msg, cloud);
}
function findDialog(done) {
  const box = h('input', { type: 'text', id: 'vault-key', autocomplete: 'off', placeholder: '되찾기 링크나 코드' }), note = h('p', { role: 'status' });
  const d = dialog(h('h2', {}, '기록 되찾기'), h('p', {}, '다른 기기에서 복사한 되찾기 링크를 붙여 넣으면, 그 기록을 지금 기록에 합쳐요.'), h('label', { class: 'label', for: 'vault-key' }, '되찾기 링크'), box, note, h('div', { class: 'go' }, h('button', { class: 'btn px', type: 'button', onclick: async e => { const b = e.currentTarget; b.disabled = true; note.textContent = '찾는 중이에요…'; try { if (await Vault.fetch(box.value)) { d.close(); toast(h('b', {}, '기록을 되찾았어요'), h('span', {}, `${Store.count()}층까지 지은 기록이에요`)); done(); return; } note.textContent = '그 링크로 저장된 기록이 없어요. 빠진 글자가 없는지 확인해 주세요.'; } catch { note.textContent = '가져오지 못했어요. 인터넷을 확인하고 다시 눌러 주세요.'; } b.disabled = false; } }, '되찾기'), h('button', { class: 'btn plain px', onclick: () => d.close() }, '닫기')));
}
/* 되찾기 링크로 들어왔을 때 */
function backDialog(k) {
  const note = h('p', { role: 'status' }), b = h('button', { class: 'btn px', type: 'button', onclick: async () => { b.disabled = true; note.textContent = '가져오는 중이에요…'; try { if (await Vault.fetch(k)) { d.close(); toast(h('b', {}, '기록을 되찾았어요'), h('span', {}, `${Store.count()}층까지 지은 기록이에요`)); Sound.fanfare(); go(''); return; } note.textContent = '이 링크로 저장된 기록이 없어요.'; } catch { note.textContent = '가져오지 못했어요. 인터넷을 확인하고 다시 눌러 주세요.'; } b.disabled = false; } }, '이어서 하기');
  const d = dialog(h('h2', {}, '저장해 둔 기록을 불러올까요?'), h('p', {}, Store.count() ? `이 기기에는 ${Store.count()}층까지 지은 기록이 있어요. 두 기록을 합치고, 어느 쪽에서든 이룬 것은 사라지지 않아요.` : '쌓은 층, 코드, 꾸민 방을 이 기기로 가져와요.'), note, h('div', { class: 'go' }, b, h('button', { class: 'btn plain px', type: 'button', onclick: () => d.close() }, '그만두기')));
}
/* 사파리는 저장 공간을 비우기도 해서, 되찾기 링크를 챙겨 두라고 한 번만 알려 준다 */
function linkCard(side) {
  const set = Store.d.set, v = Vault.mine(); if (!WIPES || set.linkKept || Store.count() < 1 || !v || !v.t) return; const done = () => { set.linkKept = true; Store.save(); card.remove(); };
  const card = h('div', { class: 'crack lots px tall' }, h('div', {}, h('p', { class: 'label' }, '되찾기 링크를 챙겨 두세요'), h('p', {}, '사파리는 일주일쯤 안 들어오면 기록을 지우기도 해요. 링크가 있으면 언제든 되찾아요.')), h('div', { class: 'go' }, h('button', { class: 'btn small px', type: 'button', onclick: async e => { const url = Vault.link(v.k); if (navigator.share) { try { await navigator.share({ title: '차곡차곡 내 기록 되찾기', url }); done(); } catch { /* 그만둠 */ } return; } try { await navigator.clipboard.writeText(url); e.target.textContent = '복사했어요'; setTimeout(done, 1200); } catch { go('record'); } } }, '나에게 보내기'), h('button', { class: 'btn plain small px', type: 'button', onclick: done }, '괜찮아요')));
  const at = side.querySelector('.next'); if (at) at.after(card); else side.append(card);
}
