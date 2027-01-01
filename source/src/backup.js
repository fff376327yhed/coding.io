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
      try { const o = JSON.parse(data[MAIN]); if (!o.me && Store.d.me) o.me = Store.d.me; if (!o.vault && Store.d.vault) o.vault = Store.d.vault; data[MAIN] = JSON.stringify(o); } catch { return false; }
      for (const k of FROM) { if (data[k]) Store.put(k, data[k]); else localStorage.removeItem(k); }
      Store.hold(); /* 다시 열릴 때까지 지금 기록이 덮어쓰지 못하게 */ history.replaceState(null, '', location.pathname + location.search); location.reload(); return true;
    },
    /* 다른 곳에서 가져온 기록을 지금 기록에 합친다. 어느 쪽에서든 이룬 것은 잃지 않는다 */
    join(data) {
      let main; try { main = JSON.parse(data[MAIN]); } catch { return false; } if (!main || typeof main !== 'object' || !main.floors) return false; make('before'); Store.join(main);
      try { for (const [k, v] of Object.entries(JSON.parse(data['chagok.v1.draft'] || '{}'))) if (Store.draft(k) === undefined) Store.draft(k, v); Shelf.join(JSON.parse(data['chagok.projects'] || '{}')); } catch { /* 쓰던 글과 프로젝트가 없거나 깨졌음 */ } return true;
    },
    file() { return JSON.stringify({ app: 'chagok', v: 1, t: Date.now(), data: raw() }); },
    open(text) { let o; try { o = JSON.parse(text); } catch { return false; } return !!o && o.app === 'chagok' && !!o.data && Backup.join(o.data); }
  };
})();

const Vault = (() => {
  const GAP = 300000; let open = null, timer = 0, busy = false;
  const mine = () => Store.d.vault && Store.d.vault.on ? Store.d.vault : null, show = k => k.match(/.{1,5}/g).join('-'), plainKey = t => String(t).toLowerCase().replace(/[^a-z0-9]/g, '');
  /* 서버에 보관할 자리가 열려 있는지 (데이터베이스 규칙에 saves가 있는지) */
  const NO = 'chagok.novault';
  async function ready(again) {
    if (!Town.on) return false; if (open !== null) return open; try { if (!again && Date.now() - Number(localStorage.getItem(NO) || 0) < 216e5) return false; } catch { /* 막힌 곳 */ }
    try { await Town.call(`saves/${Town.code(40)}.json`); open = true; } catch (e) { if (!e || e.status !== 401) return false; open = false; try { localStorage.setItem(NO, String(Date.now())); } catch { /* 막힌 곳 */ } } return open;
  }
  function pack() { const data = Backup.raw(); for (const drop of ['', 'chagok.projects', 'chagok.v1.draft']) { if (drop) delete data[drop]; const t = JSON.stringify({ t: Date.now(), data }); if (t.length <= 290000) return t; } return ''; }
  async function push(force) {
    const v = mine(); clearTimeout(timer); timer = 0; if (!v || busy) return; const text = pack(), { 'chagok.v1': main, ...rest } = Backup.raw(), sum = Town.print(JSON.stringify([{ ...Store.d, vault: 0 }, rest])); if (!text || (!force && v.sent === sum)) return; busy = true;
    try { await Town.call('.json?print=silent', { ['saves/' + v.k]: text }); Object.assign(v, { t: Date.now(), sent: sum }); Store.keep(); } catch (e) { if (force) throw e; } finally { busy = false; }
  }
  return {
    ready, mine, show,
    later() { const v = mine(); if (!v || timer || busy) return; timer = setTimeout(push, Math.max(15000, GAP - (Date.now() - (v.t || 0)))); },
    async start() { const old = Store.d.vault; Store.d.vault = { k: (old && old.k) || Town.code(40), on: true }; try { await push(true); } catch (e) { if (old) Store.d.vault = old; else delete Store.d.vault; throw e; } Store.save(); },
    async stop() { const v = mine(); await Town.call('.json?print=silent', { ['saves/' + v.k]: null }); delete Store.d.vault; Store.save(); },
    async fetch(key) { const k = plainKey(key); if (k.length !== 40) return false; const o = JSON.parse(await Town.call(`saves/${k}.json`) || 'null'); if (!o || !o.data || !Backup.join(o.data)) return false; Store.d.vault = { k, on: true }; Store.save(); return true; }
  };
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
  async function drawCloud() {
    if (!await Vault.ready(true)) { cloud.replaceChildren(); return; } const v = Vault.mine();
    cloud.replaceChildren(h('p', { class: 'label' }, '서버에도 보관하기'), ...(v ? [h('p', {}, `${v.t ? whenOf(v.t) + '에 마지막으로 올렸어요. ' : ''}아래 코드를 적어 두면 브라우저 기록을 지우거나 기기를 바꿔도 되찾을 수 있어요.`), codeRow(v.k), h('button', { class: 'link', type: 'button', onclick: async e => { e.currentTarget.disabled = true; try { await Vault.stop(); msg.textContent = '서버에 있던 기록을 지웠어요. 이 브라우저의 기록은 그대로예요.'; } catch { msg.textContent = '지우지 못했어요. 잠시 뒤에 다시 눌러 주세요.'; } drawCloud(); } }, '서버에서 지우고 그만두기')]
      : [h('p', {}, '지금은 이 브라우저에만 있어요. 서버에도 올려 두면 기기를 바꿔도 되찾을 수 있어요.'), h('div', { class: 'go' }, h('button', { class: 'btn small px', type: 'button', onclick: () => vaultDialog(drawCloud) }, '서버에 보관하기'), h('button', { class: 'btn plain small px', type: 'button', onclick: () => findDialog(render) }, '되찾기 코드 넣기'))]));
  }
  draw(); drawCloud();
  return h('section', { class: 'backup' }, h('h2', {}, '기록 백업'), h('p', {}, '기록은 이 브라우저 안에 저장돼요. 날마다, 그리고 사이트가 바뀔 때마다 저절로 복사해 두니까 문제가 생기면 되돌릴 수 있어요.'), WIPES ? h('p', {}, '사파리는 일주일쯤 안 들어오면 이 안의 기록을 통째로 지우기도 해요. 서버에도 보관하거나 파일로 받아 두면 안전해요.') : '', list, h('div', { class: 'go' }, h('button', { class: 'btn plain small px', type: 'button', onclick: save }, '파일로 내려받기'), h('button', { class: 'btn plain small px', type: 'button', onclick: () => file.click() }, '파일에서 불러오기'), file), msg, cloud);
}
const codeRow = k => h('div', { class: 'vault-code' }, h('code', {}, Vault.show(k)), h('button', { class: 'btn plain small px', type: 'button', onclick: async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(Vault.show(k)); b.textContent = '복사했어요'; } catch { b.textContent = '직접 적어 주세요'; } } }, '코드 복사'));
function vaultDialog(done = () => {}) {
  const note = h('div', { 'aria-live': 'polite' }), ok = h('button', { class: 'btn px', type: 'button', onclick: async () => { ok.disabled = true; note.replaceChildren(h('p', {}, '올리는 중이에요…')); try { await Vault.start(); d.close(); const g = dialog(h('h2', {}, '서버에 보관했어요'), h('p', {}, '이 코드가 있어야 되찾을 수 있어요. 적어 두거나 나에게 보내 두세요. 다른 사람에게는 알려 주지 마세요.'), codeRow(Store.d.vault.k), h('div', { class: 'go' }, h('button', { class: 'btn px', onclick: () => g.close() }, '적어 뒀어요'))); done(); } catch (e) { ok.disabled = false; note.replaceChildren(h('p', {}, '올리지 못했어요. 인터넷을 확인하고 다시 눌러 주세요.')); } } }, '보관하기');
  const d = dialog(h('h2', {}, '내 기록을 서버에도 보관하기'), h('p', {}, '쌓은 층, 진행도, 내가 쓴 코드와 프로젝트를 올려 둬요. 앞으로 바뀐 기록도 저절로 올라가요.'), h('p', {}, '되찾기 코드를 가진 사람과 이 사이트를 운영하는 사람만 볼 수 있고, 언제든 지울 수 있어요.'), note, h('div', { class: 'go' }, ok, h('button', { class: 'btn plain px', onclick: () => d.close() }, '그만두기')));
}
function findDialog(done) {
  const box = h('input', { type: 'text', id: 'vault-key', autocomplete: 'off', placeholder: '예: ab3cd-9fk2e-…' }), note = h('p', { role: 'status' });
  const d = dialog(h('h2', {}, '되찾기 코드 넣기'), h('p', {}, '서버에 보관해 둔 기록을 가져와서 지금 기록에 합쳐요.'), h('label', { class: 'label', for: 'vault-key' }, '되찾기 코드'), box, note, h('div', { class: 'go' }, h('button', { class: 'btn px', type: 'button', onclick: async e => { const b = e.currentTarget; b.disabled = true; note.textContent = '찾는 중이에요…'; try { if (await Vault.fetch(box.value)) { d.close(); toast(h('b', {}, '기록을 되찾았어요'), h('span', {}, `${Store.count()}층까지 지은 기록이에요`)); done(); return; } note.textContent = '그 코드로 보관한 기록이 없어요. 빠진 글자가 없는지 확인해 주세요.'; } catch { note.textContent = '가져오지 못했어요. 인터넷을 확인하고 다시 눌러 주세요.'; } b.disabled = false; } }, '되찾기'), h('button', { class: 'btn plain px', onclick: () => d.close() }, '닫기')));
}
/* 이미 놀던 사람에게 한 번만 물어본다 */
async function vaultCard(side) {
  const set = Store.d.set; if (set.vaultAsked || Vault.mine() || Store.count() < 1 || !await Vault.ready() || !side.isConnected) return;
  const done = () => { set.vaultAsked = true; Store.save(); card.remove(); }, card = h('div', { class: 'crack lots px' + (WIPES ? ' tall' : '') }, h('div', {}, h('p', { class: 'label' }, '내 기록을 서버에도 보관할까요?'), WIPES ? h('p', {}, '사파리는 일주일쯤 안 들어오면 기록을 지우기도 해요.') : h('p', { class: 'more' }, '지금은 이 브라우저에만 있어서 방문 기록을 지우면 사라질 수 있어요.')), h('div', { class: 'go' }, h('button', { class: 'btn small px', type: 'button', onclick: () => vaultDialog(done) }, '보관하기'), h('button', { class: 'btn plain small px', type: 'button', onclick: done }, '괜찮아요')));
  const at = side.querySelector('.next'); if (at) at.after(card); else side.append(card);
}
