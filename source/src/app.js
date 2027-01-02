/* ═══════════════════════════════════════════════════════════
   6. 화면과 진행
   ═══════════════════════════════════════════════════════════ */
const $ = (sel, root = document) => root.querySelector(sel);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const h = (tag, at, ...kids) => {
  const e = document.createElement(tag);
  for (const k in at || {}) {
    const v = at[k];
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'style') e.style.cssText = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...kids.flat(9).filter(x => x != null && x !== false));
  return e;
};
const canvas = (w, hh, at) => { const c = h('canvas', { 'aria-hidden': 'true', ...at }); c.width = w; c.height = hh; return c; };
/* [[코드]]와 **굵게**를 화면 요소로 */
const rich = s => {
  const out = []; let last = 0;
  for (const m of String(s).matchAll(/\[\[(.+?)\]\](?!\])|\*\*(.+?)\*\*/gs)) {
    if (m.index > last) out.push(s.slice(last, m.index));
    out.push(m[1] != null ? h('code', {}, m[1]) : h('b', {}, m[2]));
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push(s.slice(last));
  return out;
};
const SVG = {
  brand: '<svg viewBox="0 0 30 27" aria-hidden="true"><path fill="#d2553a" d="M0 18h14v9H0z"/><path fill="#a33d29" d="M16 18h14v9H16z"/><path fill="#ffd400" d="M8 9h14v8H8z"/><path fill="#63b4ea" d="M13 0h11v8H13z"/></svg>',
  play: '<svg viewBox="0 0 14 16" aria-hidden="true"><path fill="currentColor" d="M0 0h3v2h3v2h3v2h3v4H9v2H6v2H3v2H0z"/></svg>',
  prev: '<svg viewBox="0 0 14 16" aria-hidden="true"><path fill="currentColor" d="M12 0v16H9v-2H6v-2H3v-2H1V6h2V4h3V2h3V0z"/></svg>',
  next: '<svg viewBox="0 0 14 16" aria-hidden="true"><path fill="currentColor" d="M2 0v16h3v-2h3v-2h3v-2h2V6h-2V4H8V2H5V0z"/></svg>',
  on: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path fill="currentColor" d="M3 9h4l5-4v14l-5-4H3z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>',
  off: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path fill="currentColor" d="M3 9h4l5-4v14l-5-4H3z"/><path d="m16 9 6 6m0-6-6 6"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M14 5l-7 7 7 7"/></svg>',
  grip: '<svg viewBox="0 0 12 16" width="12" height="16" aria-hidden="true"><path fill="currentColor" d="M1 1h3v3H1zM8 1h3v3H8zM1 7h3v3H1zM8 7h3v3H8zM1 13h3v3H1zM8 13h3v3H8z"/></svg>',
  again: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M19 12a7 7 0 1 1-2.2-5.1M19 3v5h-5"/></svg>',
  left: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  right: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
  up: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M5 15l7-7 7 7"/></svg>',
  down: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg>'
};
const svg = k => { const t = document.createElement('template'); t.innerHTML = SVG[k]; return t.content.firstChild; };
const BAND = ['#a33d29', '#14655e', '#8f5c08', '#335191', '#80344a', '#35386d', '#2a6b88', '#65418f', '#28324a'];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dayKey = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const night = () => { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; };
const floorNo = F => FLOORS.indexOf(F) + 1;
const clone = o => JSON.parse(JSON.stringify(o));
const dice = { int: (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick: a => a[Math.floor(Math.random() * a.length)], mix: a => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; } };

/* ── 저장: 이 브라우저 + (가능하면) 로그인한 계정 ── */
const Store = (() => {
  const KEY = 'chagok.v1', DAY = 864e5, GAPS = [1, 3, 7, 14, 30, 60];
  const blank = () => ({ v: 1, epoch: 0, floors: {}, at: {}, code: {}, keep: {}, mod: {}, seen: {}, asks: {}, mine: {}, deco: {}, best: {}, duel: {}, rev: {}, miss: {}, badges: {}, days: [], stats: { runs: 0, errors: 0, fixed: 0, lines: 0, guess: 0, guessBest: 0, repaired: 0, shop: 0, rewind: 0 }, set: { sound: true, music: true, vol: 50, slow: false, open: false, talk: 0 } });
  let d = blank(), drafts = {}, cloud = null, ready = false, busy = false, dirty = false, timer = 0;
  const watchers = new Set();

  /* 두 기록을 합친다. 어느 쪽에서든 이룬 것은 잃지 않는다 */
  function merge(a, b) {
    if (!b || typeof b !== 'object') return a;
    if ((b.epoch || 0) > (a.epoch || 0)) return merge({ ...blank(), epoch: b.epoch }, b);
    if ((b.epoch || 0) < (a.epoch || 0)) return a;
    const r = clone(a);
    for (const [id, f] of Object.entries(b.floors || {})) { const m = r.floors[id]; r.floors[id] = !m ? f : { ...(f.t > m.t ? f : m), gold: !!(m.gold || f.gold), box: Math.max(m.box || 0, f.box || 0), due: Math.max(m.due || 0, f.due || 0) }; }
    for (const [id, n] of Object.entries(b.at || {})) r.at[id] = Math.max(r.at[id] || 0, n);
    r.mod ||= {};
    for (const k of ['code', 'keep']) for (const [id, v] of Object.entries(b[k] || {})) if (!(id in r[k]) || ((b.mod || {})[id] || 0) > (r.mod[id] || 0)) r[k][id] = v;
    for (const [id, t] of Object.entries(b.mod || {})) r.mod[id] = Math.max(r.mod[id] || 0, t);
    for (const id of Object.keys(b.seen || {})) r.seen[id] = 1;
    r.asks ||= {};
    for (const [id, m] of Object.entries(b.asks || {})) { const t = r.asks[id] ||= {}; for (const [i, v] of Object.entries(m)) t[i] = Math.max(t[i] || 0, v); }
    /* 방 꾸미기와 고친 코드는 나중 것, 미니게임은 높은 점수, 싸움은 이긴 것을 모두, 복습은 많이 한 날을 남긴다 */
    for (const k of ['mine', 'deco']) for (const [id, v] of Object.entries(b[k] || {})) { const m = (r[k] ||= {})[id]; if (v && (!m || (v.t || 0) > (m.t || 0))) r[k][id] = v; }
    for (const [id, v] of Object.entries(r.mine || {})) { const from = v.t === ((b.mine || {})[id] || {}).t ? b : a, f = (from.floors || {})[id]; if (v.c != null && f && f.s && r.floors[id]) r.floors[id] = { ...r.floors[id], s: f.s }; } /* 고친 코드와 방의 모습은 같은 쪽 것으로 */
    for (const k of ['best', 'miss']) for (const [id, v] of Object.entries(b[k] || {})) { const m = r[k] ||= {}; m[id] = Math.max(m[id] || 0, v || 0); }
    { const x = b.duel || {}, y = r.duel ||= {}; if (x.c != null && (y.c == null || (x.t || 0) > (y.t || 0))) { y.c = x.c; y.t = x.t; } y.win ||= {}; for (const [k, v] of Object.entries(x.win || {})) y.win[k] = Math.max(y.win[k] || 0, v || 0); y.n = Math.max(y.n || 0, x.n || 0); }
    for (const [k, v] of Object.entries(b.rev || {})) { const m = (r.rev ||= {})[k]; if (!m || (v && v.n || 0) > (m.n || 0)) r.rev[k] = v; }
    if (b.errand && (!r.errand || b.errand.k > r.errand.k)) r.errand = b.errand; else if (b.errand && b.errand.k === r.errand.k) for (const [k, v] of Object.entries(b.errand.n || {})) r.errand.n[k] = Math.max(r.errand.n[k] || 0, v);
    for (const [id, t] of Object.entries(b.badges || {})) r.badges[id] = Math.min(r.badges[id] || Infinity, t);
    for (const [k, v] of Object.entries(b.stats || {})) r.stats[k] = Math.max(r.stats[k] || 0, v || 0);
    r.days = [...new Set([...r.days, ...(b.days || [])])].sort().slice(-120);
    /* 차림새, 내 명령, 정원처럼 통째로 바뀌는 것은 나중 것. 친구는 한 사람씩 나중 것 */
    for (const k of ['look', 'outfits', 'spell', 'bag', 'garden', 'find', 'favor']) if (b[k] && (!r[k] || (b[k].t || 0) > (r[k].t || 0))) r[k] = b[k];
    /* 펫: 많이 자란 쪽을 남기고, 지금 키우는 펫과 간식은 나중 것, 펫 코드는 나중에 고친 것 */
    if (b.pets) { const x = b.pets, y = r.pets ||= {}, later = !y.on || (x.t || 0) > (y.t || 0); y.list ||= {}; for (const [k, v] of Object.entries(x.list || {})) { const m = y.list[k]; if (v) y.list[k] = !m ? v : { ...(later ? v : m), x: Math.max(m.x || 0, v.x || 0), log: (m.log || []).length >= (v.log || []).length ? m.log : v.log }; } if (x.c != null && (y.c == null || (x.ct || 0) > (y.ct || 0))) { y.c = x.c; y.ct = x.ct; y.memo = x.memo; } if (later) for (const k of ['on', 't', 'food', 'day', 'care', 'met', 'off']) if (x[k] !== undefined) y[k] = x[k]; }
    for (const [id, v] of Object.entries(b.pals || {})) { const m = (r.pals ||= {})[id]; if (v && (!m || (v.t || 0) > (m.t || 0))) r.pals[id] = v; }
    for (const [id, v] of Object.entries(b.know || {})) { const m = (r.know ||= {})[id]; if (v && (!m || (v.t || 0) > (m.t || 0))) r.know[id] = v; }
    if (b.mailbox) { const has = new Map((r.mailbox || []).map(x => [x.id, x])); for (const x of b.mailbox) if (x && x.id) has.set(x.id, { ...x, ...(has.get(x.id) || {}), read: !!(x.read || (has.get(x.id) || {}).read) }); r.mailbox = [...has.values()].sort((x, y) => y.t - x.t).slice(0, 60); }
    if (!r.notes && b.notes) r.notes = b.notes; if (b.linked) r.linked = Math.max(r.linked || 0, b.linked);
    if (b.me && (!r.me || (!r.me.name && b.me.name))) r.me = b.me; if (!r.vault && b.vault) r.vault = b.vault; if (b.hide) r.hide = { ...b.hide, ...r.hide };
    return r;
  }
  /* 저장이 막힌 곳에서는 이번 방문 동안만 기억한다. 자리가 모자라면 백업을 줄이고 다시 한다 */
  let held = false;
  function put(k, v) { if (held) return; for (;;) try { localStorage.setItem(k, v); return; } catch (e) { if (!/quota/i.test(e.name + e.message) || !Backup.shrink()) return; } }
  function local() { put(KEY, JSON.stringify(d)); }
  function save() { local(); SaveMark.hit(); Town.later(); Vault.later(); dirty = true; clearTimeout(timer); timer = setTimeout(push, 1500); }
  async function push() {
    if (!cloud || !ready || busy || !dirty) return;
    busy = true; dirty = false;
    try { await cloud.set(clone(d)); } catch (e) { if (e && e.code !== 'unavailable') ready = false; else { dirty = true; timer = setTimeout(push, 8000); } }
    busy = false; if (dirty) { clearTimeout(timer); timer = setTimeout(push, 1500); }
  }
  async function connect() {
    try {
      const c = window.claude; if (!c || !c.use) return;
      const [db, user] = await Promise.all([c.use('db'), c.use('user')]);
      const id = db && user && await user.id(); if (!id) return;
      cloud = db.doc(`data/users/${id}/progress`);
      cloud.onSnapshot(s => {
        if (s.metadata.fromCache || s.metadata.hasPendingWrites) return;
        const before = JSON.stringify(d);
        if (s.exists) d = merge(d, clone(s.data()));
        ready = true; local();
        if (JSON.stringify(d) !== before) watchers.forEach(f => f());
        if (!s.exists ? Object.keys(d.floors).length + Object.keys(d.at).length : JSON.stringify(merge(clone(s.data()), d)) !== JSON.stringify(s.data())) { dirty = true; push(); }
      }, () => { ready = false; });
    } catch { /* 계정 저장을 쓸 수 없는 곳 */ }
  }
  return {
    get d() { return d; }, drafts, blank, save, put, keep: local, hold() { held = true; }, join(o) { d = merge(d, o); save(); },
    load(extra) {
      try { d = merge(d, JSON.parse(localStorage.getItem(KEY) || 'null')); const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.set) d.set = { ...d.set, music: s.set.sound !== false, ...s.set }; Object.assign(drafts, JSON.parse(localStorage.getItem(KEY + '.draft') || '{}')); } catch { /* 첫 방문 */ }
      if (extra && extra.d) { d = merge(d, extra.d); d.set = { ...d.set, ...extra.d.set }; Object.assign(drafts, extra.drafts || {}); }
      connect();
    },
    onChange: f => watchers.add(f),
    draft(k, v) { if (v === undefined) return drafts[k]; if (v === null) delete drafts[k]; else drafts[k] = v; put(KEY + '.draft', JSON.stringify(drafts)); SaveMark.hit(); Vault.later(); },
    floor: id => d.floors[id],
    /* 의뢰: 0 안 함, 1 정답 봄, 2 힌트 봄, 3 혼자 해결 */
    asks: id => (d.asks || {})[id] || {},
    solved: () => Object.values(d.asks || {}).reduce((a, m) => a + Object.keys(m).length, 0),
    alone: () => Object.values(d.asks || {}).reduce((a, m) => a + Object.values(m).filter(v => v === 3).length, 0),
    waiting: () => FLOORS.filter(F => d.floors[F.id]).flatMap(F => (REQUESTS[F.id] || []).map((q, i) => [F, q, i])).filter(([F, , i]) => !Store.asks(F.id)[i]),
    next() { const i = FLOORS.findIndex(F => !d.floors[F.id]); return i < 0 ? FLOORS.length + 1 : i + 1; },
    count: () => FLOORS.filter(F => d.floors[F.id]).length,
    canOpen: no => d.set.open || no <= Store.next(),
    zones: () => ZONES.filter((z, i) => FLOORS.filter(F => F.zone === i).every(F => d.floors[F.id])).length,
    rank: () => { const n = Store.zones(); return n ? ZONES[n - 1].rank : '견습'; },
    cards: () => FLOORS.filter(F => d.floors[F.id]).flatMap(F => F.cards),
    due: () => FLOORS.filter(F => { const f = d.floors[F.id]; return f && f.due && f.due <= Date.now(); }),
    streak() { const on = new Set(d.days); let t = Date.now(), n = 0; if (!on.has(dayKey(t))) t -= DAY; while (on.has(dayKey(t))) { n++; t -= DAY; } return n; },
    attend() { const k = dayKey(); if (!d.days.includes(k)) d.days.push(k); },
    finish(F, lines) {
      const old = d.floors[F.id];
      d.floors[F.id] = { ...(old || { box: 0, due: Date.now() + GAPS[0] * DAY }), t: Date.now(), gold: !!(old && old.gold) || !d.seen[F.id], s: d.keep[F.id] || {}, lines };
      if ((d.mine || {})[F.id]) d.mine[F.id] = { c: null, t: Date.now() }; /* 미션을 다시 깨면 그 코드로 새로 짓는다 */ save();
    },
    review(id, ok) { const f = d.floors[id]; f.box = ok ? Math.min((f.box || 0) + 1, GAPS.length - 1) : Math.max((f.box || 0) - 1, 0); f.due = Date.now() + GAPS[ok ? f.box : 0] * DAY; if (ok) d.stats.repaired++; save(); },
    reset() { Backup.make('before'); Vault.forget(); const e = d.epoch + 1, { set, me, hide } = d, mine = Object.fromEntries(['pals', 'look', 'outfits', 'spell', 'linked', 'pets'].filter(k => d[k]).map(k => [k, d[k]])); d = blank(); d.epoch = e; Object.assign(d, mine); if (me) d.me = me; if (hide) d.hide = hide; d.set = { ...set, open: false }; for (const k in drafts) delete drafts[k]; try { localStorage.removeItem(KEY + '.draft'); } catch { /* 무시 */ } save(); },
    out: () => 'CHAGOK1.' + btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(d)))),
    paste(text) { const t = text.trim().replace(/\s+/g, ''); if (!t.startsWith('CHAGOK1.')) return false; try { Backup.make('before'); d = merge(d, JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.slice(8)), c => c.charCodeAt(0))))); save(); return true; } catch { return false; } }
  };
})();

/* ── 소리: 파일 없이 만들어 낸다 ── */
const Speaker = (() => { let ac = null; return () => { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume().catch(() => {}); return ac; } catch { return null; } }; })();

/* 배경음. 화음 진행 위에 다섯 음 음계로 짧은 가락을 지어 조금씩 바꿔 가며 연주한다.
   key 으뜸음, prog 화음 번호, arp 분산화음 순서, knock 나무 두드리는 박자, swing 박자를 흔드는 정도 */
const SONGS = [
  { key: 65, bpm: 90, prog: [[1, 3, 4, 5], [1, 6, 2, 5]], arp: [0, 2, 1, 2, 3, 2, 1, 2], knock: [4, 7, 12] },   // 1구역: 뚝딱뚝딱
  { key: 67, bpm: 86, prog: [[6, 4, 1, 5], [6, 4, 2, 5]], arp: [0, 1, 2, 3, 2, 1, 0, 2], knock: [6, 14] },
  { key: 62, bpm: 98, prog: [[1, 2, 4, 1], [6, 2, 4, 5]], arp: [0, 1, 2, 3, 0, 1, 2, 3], knock: [0, 8] },       // 3구역: 되풀이되는 무늬
  { key: 60, bpm: 102, prog: [[6, 5, 4, 5], [6, 3, 4, 5]], arp: [0, 0, 2, 1, 0, 0, 3, 2], knock: [2, 6, 10, 14] }, // 4구역: 기계 돌아가는 박자
  { key: 58, bpm: 82, prog: [[1, 4, 3, 6], [2, 5, 1, 1]], arp: [0, 2, 3, 2, 1, 2, 3, 1], knock: [12], swing: 0.34 },
  { key: 63, bpm: 72, prog: [[4, 1, 5, 6], [4, 3, 2, 5]], arp: [3, 2, 1, 0, 1, 2, 3, 2], knock: [] },             // 6구역: 밤의 옥상
  { key: 64, bpm: 84, prog: [[1, 5, 6, 4], [1, 3, 6, 5]], arp: [0, 2, 3, 1, 2, 3, 1, 2], knock: [8], swing: 0.2 }, // 7구역: 구름 위
  { key: 61, bpm: 94, prog: [[4, 5, 3, 6], [4, 5, 1, 1]], arp: [0, 1, 3, 2, 1, 3, 2, 3], knock: [4, 12] },
  { key: 59, bpm: 76, prog: [[6, 4, 1, 5], [2, 4, 6, 5]], arp: [0, 3, 1, 3, 2, 3, 1, 3], knock: [] },            // 9구역: 우주
  { key: 60, bpm: 124, prog: [[1, 6, 4, 5], [1, 3, 4, 5]], arp: [0, 1, 2, 3, 2, 1, 2, 3], knock: [4, 12] }        // 오락실
];
const Music = (() => {
  const MAJOR = [0, 2, 4, 5, 7, 9, 11], FIVE = [0, 2, 4, 7, 9], hz = m => 440 * 2 ** ((m - 69) / 12);
  const tone = (S, i) => S.key + 12 * Math.floor(i / 7) + MAJOR[i % 7];
  const chord = (S, bar) => { const d = S.prog[(bar >> 2) % S.prog.length][bar % 4] - 1; return [d, d + 2, d + 4, d + 6].map(i => tone(S, i)); };
  const near = (m, mid) => { while (m < mid - 6) m += 12; while (m > mid + 6) m -= 12; return m; };
  const dice2 = seed => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  /* 여덟 마디 가락. 같은 모양(A B A 끝)을 되풀이해야 노래처럼 들린다 */
  function compose(S, seed) {
    const r = dice2(seed), pick = a => a[Math.floor(r() * a.length)], scale = [];
    for (let m = S.key + 7; m <= S.key + 24; m++) if (FIVE.includes((m - S.key) % 12)) scale.push(m);
    const beats = [[0, 4, 6, 10], [0, 3, 6, 8, 12], [0, 6, 8, 14], [0, 4, 8, 11], [0, 2, 6, 12]], forms = [pick(beats), pick(beats), [0, 8]];
    const shape = forms.map(f => f.map(() => pick([-2, -1, -1, 1, 1, 2]))), notes = []; let at = scale.length >> 1;
    for (let bar = 0; bar < 8; bar++) {
      const k = [0, 1, 0, 2][bar % 4], f = forms[k], inChord = chord(S, bar).slice(0, 3).map(m => m % 12);
      f.forEach((step, i) => {
        at = clamp(at + shape[k][i], 0, scale.length - 1);
        if (step % 8 === 0) for (let d = 0; d < scale.length; d++) { const c = [at - d, at + d].find(x => scale[x] !== undefined && inChord.includes(scale[x] % 12)); if (c !== undefined) { at = c; break; } }
        notes.push({ bar, step, m: scale[at], len: (f[i + 1] ?? 16) - step });
      });
    }
    return notes;
  }

  /* 악기 묶음. 소리 길: 악기 → 거르개 → (메아리) → 크기 → 스피커 */
  function rig(ac) {
    const out = ac.createGain(), press = ac.createDynamicsCompressor(), echo = ac.createDelay(1.5), back = ac.createGain(), dull = ac.createBiquadFilter();
    out.gain.value = 0; press.threshold.value = -22; press.ratio.value = 3; out.connect(press).connect(ac.destination);
    dull.type = 'lowpass'; dull.frequency.value = 1500; back.gain.value = 0.32; echo.connect(dull); dull.connect(back).connect(echo); dull.connect(out);
    const line = (cut, send) => { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cut; f.connect(out); if (send) { const s = ac.createGain(); s.gain.value = send; f.connect(s).connect(echo); } return f; };
    const pad = line(900, 0.12), pluck = line(1600, 0.4), lead = line(2200, 0.45), low = line(420), hit = line(6000);
    const hush = ac.createBuffer(1, ac.sampleRate * 0.05, ac.sampleRate), x = hush.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length) ** 3;
    const note = (to, type, m, t, len, vol, slow, off = 0) => {
      const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = hz(m); o.detune.value = off;
      o.connect(g).connect(to); o.start(t); g.gain.setValueAtTime(0.0001, t);
      if (slow) { g.gain.linearRampToValueAtTime(vol, t + 0.5); g.gain.setValueAtTime(vol, t + len - 0.1); g.gain.linearRampToValueAtTime(0.0001, t + len + 0.8); o.stop(t + len + 0.85); }
      else { g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.stop(t + len + 0.02); }
    };
    const thump = (t, vol) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(115, t); o.frequency.exponentialRampToValueAtTime(44, t + 0.13); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18); o.connect(g).connect(hit); o.start(t); o.stop(t + 0.2); };
    const tick = (t, vol) => { const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(); s.buffer = hush; f.type = 'highpass'; f.frequency.value = 5200; g.gain.value = vol; s.connect(f).connect(g).connect(hit); s.start(t); };
    /* 한 마디를 t부터 예약한다. 네 단락(8마디씩)마다 악기 편성이 바뀐다 */
    function bar(S, n, mode, t, tune) {
      const d = 60 / S.bpm / 4, part = (n >> 3) % 4, b = n % 8, ch = chord(S, b), full = mode !== 'calm', fun = mode === 'arcade';
      const at = step => t + step * d + (step % 2 ? (S.swing || 0) * d : 0);
      echo.delayTime.setValueAtTime(Math.min(1.4, d * 3), t);
      ch.slice(1).forEach((m, i) => { const p = near(m, 62 + i); note(pad, 'triangle', p, t, d * 16, 0.05, true, -5); note(pad, 'triangle', p, t, d * 16, 0.05, true, 5); });
      if (part !== 2 || fun) { const up = [0, 1, 2].map(i => near(ch[i], 75)).sort((a, c) => a - c); up.push(up[0] + 12); S.arp.forEach((k, i) => { if (full || i % 2 === 0) note(pluck, 'square', up[k], at(i * 2), d * 3.2, full ? 0.05 : 0.036); }); }
      if (part || fun) for (const [st, m, len] of full ? [[0, 0, 5], [6, 2, 2], [8, 0, 4], [14, 2, 2]] : [[0, 0, 7], [8, 0, 6]]) note(low, 'triangle', near(ch[m], 43), at(st), d * len, 0.17);
      if ((full && (part === 1 || part === 2)) || fun) { for (const st of fun ? [0, 4, 8, 12] : [0, 8]) thump(at(st), fun ? 0.2 : 0.13); for (const st of [2, 6, 10, 14]) tick(at(st), 0.05); }
      if (full) S.knock.forEach(st => note(hit, 'triangle', near(ch[0], 84), at(st), 0.06, 0.035));
      if ((full && part > 0 && part < 3) || fun) tune.forEach(k => { if (k.bar === b) { note(lead, 'triangle', k.m, at(k.step), Math.min(k.len * d + 0.25, 1.4), 0.11); note(lead, 'square', k.m, at(k.step), Math.min(k.len * d, 0.5), 0.018); } });
      return d * 16;
    }
    return { out, bar, stop: () => press.disconnect() };
  }

  const LOUD = 0.62, MODE = { full: 1, calm: 0.62, arcade: 0.9 };
  let want = null, now = null, timer = 0, open = false, quiet = 0;
  const level = () => LOUD * (Store.d.set.vol / 100) ** 1.5 * MODE[want.mode] * (quiet > Date.now() ? 0.12 : 1);
  function feed() {
    const ac = Speaker(); if (!now || !ac) return;
    if (now.next < ac.currentTime - 0.2) now.next = ac.currentTime + 0.1;
    while (now.next < ac.currentTime + 0.9) {
      if (now.n % 32 === 0) now.tune = compose(SONGS[now.song], now.seed + now.n);
      now.next += now.bar(SONGS[now.song], now.n++, want.mode, now.next, now.tune);
    }
  }
  function sync() {
    if (!open) return; const ac = Speaker(); if (!ac) return;
    const on = want && want.mode !== 'off' && Store.d.set.music && !document.hidden, t = ac.currentTime;
    clearInterval(timer);
    if (now && (!on || now.song !== want.song)) { const old = now; now = null; old.out.gain.cancelScheduledValues(t); old.out.gain.setTargetAtTime(0, t, 0.25); setTimeout(old.stop, 1800); }
    if (!on) return;
    now ||= { ...rig(ac), song: want.song, n: 0, next: t + 0.2, seed: Math.floor(Math.random() * 1e6) };
    now.out.gain.cancelScheduledValues(t); now.out.gain.setTargetAtTime(level(), t, quiet > Date.now() ? 0.08 : 0.6);
    feed(); timer = setInterval(feed, 250);
  }
  /* 브라우저는 사람이 한 번 누르기 전에는 소리를 막는다 */
  const wake = () => {
    const ac = Speaker(); if (!ac || open) return;
    ac.resume().then(() => { if (open || ac.state !== 'running') return; open = true; EVENTS.forEach(e => removeEventListener(e, wake, true)); sync();
      if (Store.d.set.music && !Store.d.set.met) { Store.d.set.met = 1; Store.save(); const c = canvas(9, 9); Art.brush(c.getContext('2d')).icon('음표', 0, 0); toast(c, h('b', {}, '배경음이 켜졌어요'), h('span', {}, '오른쪽 위 스피커에서 끄거나 줄일 수 있어요.')); } }).catch(() => {});
  };
  const EVENTS = ['click', 'keydown', 'touchend']; EVENTS.forEach(e => addEventListener(e, wake, true));
  document.addEventListener('visibilitychange', () => sync());
  return {
    sync, compose, rig,
    scene(song, mode) { want = { song, mode }; sync(); },
    hush(ms) { quiet = Date.now() + ms; sync(); setTimeout(sync, ms + 60); },
    /* 지금 곡의 음계에서 i번째 음: 효과음이 배경음과 어울리게 */
    pitch(i) { const key = want ? SONGS[want.song].key : 60; return hz(key + 12 + FIVE[i % 5] + 12 * Math.floor(i / 5)); }
  };
})();

const Sound = (() => {
  /* 아직 아무것도 누르지 않았으면 소리를 내지 않는다 (브라우저가 어차피 막는다) */
  const ready = () => Store.d.set.sound && (!navigator.userActivation || navigator.userActivation.hasBeenActive) ? Speaker() : null;
  const tone = (f, at, dur, type = 'square', vol = 0.035, to) => {
    const a = ready(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
  };
  const noise = (at, dur, vol) => {
    const a = ready(); if (!a) return;
    const b = a.createBuffer(1, a.sampleRate * dur, a.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length) ** 2;
    const s = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter(); s.buffer = b; f.type = 'lowpass'; f.frequency.value = 420; g.gain.value = vol; s.connect(f).connect(g).connect(a.destination); s.start(a.currentTime + at);
  };
  const NOTE = { 도: 523.25, 레: 587.33, 미: 659.25, 파: 698.46, 솔: 783.99, 라: 880, 시: 987.77, 높은도: 1046.5 }, P = i => Music.pitch(i);
  return {
    step: () => tone(620, 0, 0.035, 'square', 0.012),
    out: i => tone(P(i % 8), 0, 0.1, 'triangle', 0.07),
    tap: () => tone(330, 0, 0.05, 'square', 0.025),
    met: i => tone(P(3 + i % 5), 0, 0.14, 'triangle', 0.09),
    brick: () => { tone(180, 0, 0.12, 'square', 0.05, 90); noise(0, 0.1, 0.25); [0, 2, 3, 5].forEach((k, i) => tone(P(k), 0.1 + i * 0.07, 0.2, 'triangle', 0.08)); },
    pluck: i => { tone(P(i), 0, 0.3, 'triangle', 0.1); tone(P(i) * 2, 0, 0.12, 'square', 0.01); },
    pop: () => { tone(520, 0, 0.07, 'square', 0.05, 140); noise(0, 0.06, 0.3); },
    oops: () => { tone(230, 0, 0.14, 'triangle', 0.07, 170); tone(170, 0.12, 0.2, 'triangle', 0.06, 130); },
    thud: () => { tone(95, 0, 0.35, 'sine', 0.35, 38); noise(0, 0.35, 0.7); },
    fanfare: () => { Music.hush(2200); [[0, 0], [2, 0.1], [3, 0.2], [5, 0.32], [3, 0.46], [5, 0.56], [7, 0.7]].forEach(([k, t]) => { tone(P(k), t, 0.26, 'square', 0.035); tone(P(k) / 2, t, 0.26, 'triangle', 0.06); }); },
    note: n => NOTE[n] && (tone(NOTE[n], 0, 0.34, 'triangle', 0.12), tone(NOTE[n] * 2, 0, 0.16, 'square', 0.012))
  };
})();

/* ── 그림을 움직이는 시계: 1초에 여덟 장 ── */
const Ticker = (() => {
  const fns = new Set(); let t = 8;
  setInterval(() => { if (document.hidden || calm.matches) return; t++; fns.forEach(f => f(t)); }, 125);
  const poke = () => fns.forEach(f => f(t));
  if (document.fonts) { document.fonts.load('12px Galmuri11', '가').then(poke, () => {}); document.fonts.ready.then(poke, () => {}); }
  return { add(f) { fns.add(f); f(t); return () => fns.delete(f); }, poke };
})();

/* ── 업적 ── */
const BADGES = [
  ['first', '첫 실행', '첫 코드를 실행했어요', '별'],
  ['error', '첫 에러', '에러 쪽지를 처음 받았어요. 에러를 만난 적 없는 개발자는 없어요', '우산'],
  ['fix', '수리공', '에러 난 코드를 10번 고쳤어요', '장갑', s => [s.stats.fixed, 10]],
  ['clean', '단번에', '한 층의 쓰기 미션을 모두 첫 실행에 통과했어요', '공'],
  ['guess', '눈썰미', '결과 맞히기를 5번 연속으로 맞혔어요', '사과', s => [s.stats.guessBest, 5]],
  ['line50', '50줄', '내 손으로 쓴 코드가 50줄을 넘었어요', '책', s => [s.stats.lines, 50]],
  ['line200', '200줄', '내 손으로 쓴 코드가 200줄을 넘었어요', '책', s => [s.stats.lines, 200]],
  ['self', '내 힘으로', '정답을 한 번도 보지 않고 한 구역을 끝냈어요', '열쇠'],
  ['ask1', '첫 의뢰', '빈 화면에서 시작해 주민의 의뢰를 해결했어요', '전구'],
  ['ask20', '믿을 만한 일꾼', '의뢰를 20개 해결했어요', '전구', () => [Store.solved(), 20]],
  ['ask60', '동네 해결사', '의뢰를 60개 해결했어요', '전구', () => [Store.solved(), 60]],
  ['alone', '맨땅에서', '힌트도 정답도 보지 않고 의뢰를 15개 해결했어요', '열쇠', () => [Store.alone(), 15]],
  ['web', '첫 웹페이지', '진짜 브라우저에서 내 페이지를 열었어요', '책'],
  ['project', '주문 완료', '작업실 주문서 한 장을 끝까지 해냈어요', '선물'],
  ['day3', '사흘 출근', '사흘 연속으로 벽돌을 쌓았어요', '화분', () => [Store.streak(), 3]],
  ['day7', '개근', '이레 연속으로 벽돌을 쌓았어요', '화분', () => [Store.streak(), 7]],
  ['visit', '첫 나들이', '마을에서 이웃의 탑을 구경했어요', '우산'],
  ['flower', '꽃 한 송이', '이웃의 탑 앞에 꽃을 놓고 왔어요', '화분'],
  ['repair', '보수반장', '금이 간 층을 5번 고쳤어요', '모자', s => [s.stats.repaired, 5]],
  ['rev1', '첫 복습', '하루 복습 목표를 처음으로 채웠어요', '책'],
  ['rev7', '이레 복습', '복습 목표를 채운 날이 7일이 됐어요', '책', () => [Review.wins(), 7]],
  ['rev200', '단단한 기초', '복습 문제를 200개 풀었어요', '책', () => [Review.total(), 200]],
  ['duel1', '첫 승리', '코드 대결에서 처음으로 이겼어요', '공'],
  ['duel10', '버그 사냥꾼', '버그 사다리의 열 마리를 모두 이겼어요', '모자', s => [Duel.MONSTERS.filter(m => ((s.duel || {}).win || {})[m.id]).length, 10]],
  ['rival', '좋은 맞수', '이웃의 코드와 겨뤄서 이겼어요', '장갑'],
  ['maze', '미로 박사', '코드 미로 열두 단계를 모두 빠져나왔어요', '열쇠', () => [Plaza.best('maze'), 12]],
  ['arcade', '오락실 손님', '오락실에서 한 판 놀았어요', '동전'],
  ['errand', '심부름 대장', '광장에서 오늘의 부탁 세 가지를 모두 해냈어요', '선물'],
  ['pal', '단짝', '주민 한 명과 하트 다섯 개를 채웠어요', '사과'],
  ['bricks', '보물 사냥꾼', '광장에 숨은 금벽돌 일곱 개를 모두 찾았어요', '별'],
  ['fish', '강태공', '낚시 도감을 모두 채웠어요', '물고기'],
  ['pal10', '둘도 없는 친구', '주민 한 명과 하트 열 개를 모두 채웠어요', '사과'],
  ['favor', '좋은 이웃', '주민의 작은 부탁을 들어줬어요', '선물'],
  ['favor10', '마을 해결사', '주민의 작은 부탁을 열 번 들어줬어요', '선물', () => [Plaza.best('favor'), 10]],
  ['water', '꽃 도우미', '다른 사람이 심은 꽃에 물을 다섯 번 줬어요', '화분', () => [Plaza.best('water'), 5]],
  ['fest', '깜짝 손님', '광장의 깜짝 행사에 함께했어요', '별'],
  ['friend', '첫 친구', '다른 사람과 친구가 됐어요', '사과'],
  ['party', '신나는 한 판', '같이 놀기에서 한 판을 마쳤어요', '공'],
  ['together', '여럿이서', '다른 사람과 같은 방에서 놀았어요', '사과'],
  ['partywin', '오늘의 1등', '다른 사람과 놀아서 1등을 했어요', '별'],
  ['race', '완주', '코딩 달리기에서 모든 문제를 내 힘으로 풀었어요', '우산'],
  ['race30', '달리기 선수', '코딩 달리기에서 문제를 서른 개 풀었어요', '별', () => [Plaza.best('race.q'), 30]],
  ['pet', '첫 펫', '함께 자랄 펫을 데려왔어요', '빵'],
  ['petgrow', '쑥쑥', '펫이 어른이 됐어요', '별'],
  ['petcode', '재주 선생님', '펫에게 코드로 재주를 가르쳤어요', '전구'],
  ['petegg', '알에서 나온 것', '수수께끼 알을 깨웠어요', '선물', null, true],
  ['garden', '정원사', '내 정원에 물건을 스무 개 넘게 놓았어요', '화분'],
  ['gardencode', '살아 있는 정원', '정원 코드로 물건을 움직였어요', '전구'],
  ['gardenvisit', '정원 나들이', '다른 사람의 정원을 구경했어요', '우산'],
  ['login', '내 자리', '구글 계정으로 로그인했어요', '열쇠'],
  ['rewind', '시간 여행자', '되감기 막대를 30번 움직였어요', '물고기', s => [s.stats.rewind, 30]],
  ['shop', '작업실 단골', '작업실에서 코드를 10번 실행했어요', '선물', s => [s.stats.shop, 10]],
  ['loop', '무한 반복', '끝나지 않는 반복을 만들어 봤어요', '공', null, true],
  ['owl', '올빼미', '자정이 넘어서 벽돌을 쌓았어요', '별', null, true],
  ['chat', '수다쟁이', '한 번에 50줄 넘게 출력했어요', '물고기', null, true],
  ...ZONES.map((z, i) => ['z' + i, `${i + 1}구역 완공`, z.learned, ['모자', '열쇠', '별', '장갑', '선물', '우산', '책', '화분', '별'][i]])
];
function award(id) {
  if (Store.d.badges[id]) return;
  Store.d.badges[id] = Date.now(); Store.save();
  const b = BADGES.find(x => x[0] === id), c = canvas(9, 9); Art.brush(c.getContext('2d')).icon(b[3], 0, 0);
  toast(c, h('b', {}, `업적: ${b[1]}`), h('span', {}, b[2]));
}
function checkBadges() {
  const s = Store.d.stats;
  if (s.fixed >= 10) award('fix'); if (s.guessBest >= 5) award('guess'); if (s.lines >= 50) award('line50'); if (s.lines >= 200) award('line200');
  if (s.repaired >= 5) award('repair'); if (s.shop >= 10) award('shop'); if (s.rewind >= 30) award('rewind');
  const n = Store.solved(); if (n) award('ask1'); if (n >= 20) award('ask20'); if (n >= 60) award('ask60'); if (Store.alone() >= 15) award('alone');
  const k = Store.streak(); if (k >= 3) award('day3'); if (k >= 7) award('day7');
}
/* 알림은 한 번에 하나씩 */
const waiting = [];
function toast(...kids) {
  waiting.push(h('div', { class: 'px' }, ...kids)); if (waiting.length > 1) return;
  const next = () => { const d = waiting[0]; if (!d) return; $('#toast').replaceChildren(d); setTimeout(() => { d.remove(); waiting.shift(); next(); }, 3600); };
  next();
}

/* ── 청사진 편집기 ── */
function paintLines(src, min = 1, lang) {
  const lines = [[]];
  for (const t of tokensOf(src, lang)) src.slice(t.s, t.e).split('\n').forEach((part, i) => { if (i) lines.push([]); if (part) lines[lines.length - 1].push(t.t === 'ws' ? part : h('span', { class: 't-' + t.t }, part)); });
  while (lines.length < min) lines.push([]);
  return lines.map(p => h('div', { class: 'ln' }, p.length ? p : '\u200b'));
}
const paper = (src, lang) => h('div', { class: 'paper px' }, ...paintLines(src, 1, lang));
function makeEditor({ value = '', min = 5, label = '코드 편집기', onRun, onInput, readOnly }) {
  const hl = h('div', { class: 'ed-hl', 'aria-hidden': 'true' });
  const ta = h('textarea', { id: 'code', spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', autocorrect: 'off', wrap: 'off', 'aria-label': label, readonly: readOnly });
  const el = h('div', { class: 'ed px' }, h('div', { class: 'ed-scroll' }, h('div', { class: 'ed-in' }, hl, ta)));
  const rows = () => ta.value.split('\n').length, paint = () => hl.replaceChildren(...paintLines(ta.value, readOnly ? min : Math.max(min, rows() + 1)));
  const write = (text, back = 0) => {
    ta.focus();
    if (!document.execCommand('insertText', false, text)) { ta.setRangeText(text, ta.selectionStart, ta.selectionEnd, 'end'); changed(); }
    if (back) ta.setSelectionRange(ta.selectionStart - back, ta.selectionStart - back);
  };
  const changed = () => {
    /* 모양만 비슷한 따옴표와 ₩(한글 상태의 백틱)를 바로잡는다 */
    const fixed = ta.value.replace(/[“”]/g, '"').replace(/[‘’]/g, "'");
    let v = fixed;
    for (const m of fixed.matchAll(/₩/g)) if (!Engine.tokenize(fixed).some(t => /str|com/.test(t.t) && t.s < m.index && t.e > m.index)) v = v.slice(0, m.index) + '`' + v.slice(m.index + 1);
    if (v !== ta.value) { const p = ta.selectionStart; ta.value = v; ta.setSelectionRange(p, p); }
    paint(); onInput && onInput(ta.value);
  };
  /* 번호가 보이는 빈 줄은 눌러서 바로 쓸 수 있다. 아직 없는 줄이면 줄바꿈을 채워 만든다 */
  const toRow = row => { const n = rows(); if (row < n) return false; ta.setSelectionRange(ta.value.length, ta.value.length); write('\n'.repeat(row - n + 1)); return true; };
  ta.addEventListener('click', e => { if (readOnly || !e.clientY || ta.selectionStart !== ta.selectionEnd) return; toRow(Math.min(hl.children.length - 1, Math.floor((e.clientY - ta.getBoundingClientRect().top - 12) / 28))); });
  const move = d => {
    ta.focus(); const v = ta.value, p = ta.selectionStart, from = v.lastIndexOf('\n', p - 1) + 1, col = p - from, end = v.indexOf('\n', p); let to = p;
    if (d === 'left') to = Math.max(0, p - 1); if (d === 'right') to = Math.min(v.length, p + 1);
    if (d === 'up') to = from ? Math.min(v.lastIndexOf('\n', from - 2) + 1 + col, from - 1) : 0;
    if (d === 'down') { if (end < 0) { if (rows() < hl.children.length && toRow(rows())) return; to = v.length; } else { const next = v.indexOf('\n', end + 1); to = Math.min(end + 1 + col, next < 0 ? v.length : next); } }
    ta.setSelectionRange(to, to);
  };
  const PAIR = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'", '`': '`' };
  ta.addEventListener('input', changed);
  if (!readOnly) { ta.addEventListener('focus', () => TouchBar.show({ move, insert: s => api.insert(s), run: onRun && (() => { ta.blur(); onRun(); }) })); ta.addEventListener('blur', () => TouchBar.hide()); }
  ta.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); onRun && onRun(); return; }
    if (e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey || readOnly) return;
    const { value: v, selectionStart: a, selectionEnd: b } = ta, line = v.slice(v.lastIndexOf('\n', a - 1) + 1, a), pad = /^ */.exec(line)[0];
    if (e.key === 'Tab' && !el.dataset.esc) {
      e.preventDefault();
      if (e.shiftKey) { const s = a - line.length, n = Math.min(2, pad.length); if (n) { ta.setSelectionRange(s, s + n); write(''); ta.setSelectionRange(Math.max(s, a - n), Math.max(s, a - n)); } } else write('  ');
    } else if (e.key === 'ArrowDown' && !e.shiftKey && a === b && !v.includes('\n', a) && rows() < min) { e.preventDefault(); toRow(rows()); }
    else if (e.key === 'Escape') { el.dataset.esc = 1; setTimeout(() => delete el.dataset.esc, 1500); }
    else if (e.key === 'Enter') {
      e.preventDefault();
      const open = /[{([]\s*$/.test(line), close = /^[})\]]/.test(v.slice(b));
      if (open && close) write(`\n${pad}  \n${pad}`, pad.length + 1); else write(`\n${pad}${open ? '  ' : ''}`);
    } else if (PAIR[e.key] || /^[)\]}]$/.test(e.key)) {
      if (v[a] === e.key && a === b && /^[)\]}"'`]$/.test(e.key)) { e.preventDefault(); ta.setSelectionRange(a + 1, a + 1); return; }
      if (e.key === '}' && /^ +$/.test(line) && a === b) { e.preventDefault(); ta.setSelectionRange(a - Math.min(2, line.length), a); write('}'); return; }
      const quote = /["'`]/.test(e.key);
      if (PAIR[e.key] && a !== b) { e.preventDefault(); write(e.key + v.slice(a, b) + PAIR[e.key]); return; }
      if (PAIR[e.key] && (!v[b] || /[\s)\]};,]/.test(v[b])) && !(quote && /[\w가-힣"'`]/.test(v[a - 1] || ''))) { e.preventDefault(); write(e.key + PAIR[e.key], 1); }
    } else if (e.key === 'Backspace' && a === b && PAIR[v[a - 1]] && PAIR[v[a - 1]] === v[a]) { e.preventDefault(); ta.setSelectionRange(a - 1, a + 1); write(''); }
  });
  ta.value = value; paint();
  const api = {
    el, ta, paint,
    get value() { return ta.value; },
    set value(v) { ta.value = v; paint(); },
    clear() { hl.querySelectorAll('.on,.err').forEach(x => x.classList.remove('on', 'err')); hl.querySelectorAll('.aside').forEach(x => x.remove()); },
    mark(n, note, kind) {
      this.clear(); const ln = hl.children[n - 1]; if (!ln) return;
      ln.classList.add(kind === 'err' ? 'err' : 'on');
      if (note) ln.append(h('span', { class: 'aside' + (kind === 'false' ? ' false' : '') }, note));
      const box = el.firstChild, y = ln.offsetTop; if (y < box.scrollTop || y > box.scrollTop + box.clientHeight - 56) box.scrollTop = y - box.clientHeight / 2;
    },
    insert(snippet) {
      const { value: v, selectionStart: a, selectionEnd: b } = ta, pad = /^ */.exec(v.slice(v.lastIndexOf('\n', a - 1) + 1, a))[0];
      const s = snippet.replace(/\n/g, '\n' + pad), i = s.indexOf('|'), lone = snippet === '||';
      if (i < 0 || lone) write(s); else write(s.slice(0, i) + v.slice(a, b) + s.slice(i + 1), s.length - i - 1);
    }
  };
  return api;
}
const chipName = c => {
  if (c === '||') return c;
  const s = c.replace('|', '').replace(/\s+/g, ' ').trim();
  if (/^for .* of /.test(s)) return 'for ( of ) { }';
  const block = /^(for|if|else if|while|function)\b/.exec(s);
  return block ? `${block[1]} ( ) { }` : s.length > 17 && s.includes('(') ? s.slice(0, s.indexOf('(')) + '( )' : s;
};
/* 터치 화면에서는 기호 치기가 번거로우니 기호만 단추로 준다. 문법은 스스로 떠올려야 한다 */
const coarse = matchMedia('(pointer: coarse)'), KEYS = ['"|"', '`|`', '${|}', '(|)', '{\n  |\n}', '[|]', ';', '=', '+', '-', '*', '/', '%', '<', '>', '!', '&&', '||'];
/* 휴대폰에서 글을 쓰는 동안 키보드 바로 위에 뜨는 줄: 커서 옮기기, 기호, 실행 */
const TouchBar = (() => {
  let bar = null, timer = 0;
  const place = () => { const v = window.visualViewport; if (bar && v) bar.style.bottom = Math.max(0, innerHeight - v.height - v.offsetTop) + 'px'; };
  const key = (label, name, f) => h('button', { type: 'button', 'aria-label': name, onpointerdown: e => e.preventDefault(), onclick: () => { Sound.tap(); f(); } }, label);
  function drop() { if (!bar) return; bar.remove(); bar = null; document.body.classList.remove('typing'); }
  return {
    show(to, keys = KEYS) {
      clearTimeout(timer); if (!coarse.matches) return; drop();
      bar = h('div', { class: 'touchbar', role: 'toolbar', 'aria-label': '커서와 기호' }, h('div', {}, [['left', '왼쪽'], ['right', '오른쪽'], ['up', '윗줄'], ['down', '아랫줄']].map(([d, n]) => key(svg(d), `커서를 ${n}으로`.replace('줄으로', '줄로'), () => to.move(d))), keys.map(c => key(chipName(c), chipName(c), () => to.insert(c)))),
        to.run ? h('button', { class: 'btn small', type: 'button', onpointerdown: e => e.preventDefault(), onclick: () => to.run() }, svg('play'), '실행') : '');
      document.body.append(bar); document.body.classList.add('typing'); place();
    },
    hide() { clearTimeout(timer); timer = setTimeout(drop, 120); },
    start() { const v = window.visualViewport; if (v) { v.addEventListener('resize', place); v.addEventListener('scroll', place); } }
  };
})();
const chipRow = (list, ed) => h('div', { class: 'chips', role: 'group', 'aria-label': '코드 조각 넣기' }, list.map(c => h('button', { type: 'button', onpointerdown: e => e.preventDefault(), onclick: () => { Sound.tap(); ed.insert(c); } }, chipName(c))));

/* 줄 순서 맞추기 */
function makeOrder(lines, mix, onChange) {
  const ol = h('ol', { class: 'order px' });
  const refresh = () => { [...ol.children].forEach((li, i, a) => { li.children[2].disabled = i === 0; li.children[3].disabled = i === a.length - 1; }); onChange && onChange(); };
  mix.forEach(k => {
    const text = lines[k], li = h('li', {}, h('span', { class: 'grip' }, svg('grip')), paintLines(text)[0],
      h('button', { 'aria-label': `위로: ${text.trim()}`, onclick: e => { li.previousSibling && ol.insertBefore(li, li.previousSibling); Sound.tap(); refresh(); e.currentTarget.focus(); } }, svg('up')),
      h('button', { 'aria-label': `아래로: ${text.trim()}`, onclick: e => { li.nextSibling && ol.insertBefore(li.nextSibling, li); Sound.tap(); refresh(); e.currentTarget.focus(); } }, svg('down')));
    li.dataset.text = text;
    /* 끌고 있는 줄은 문서에서 떼지 않고 옆의 줄을 옮긴다. 떼었다 붙이면 브라우저가 손가락을 놓쳐서 줄이 밖으로 나간 채 멈춘다 */
    const down = e => {
      if (e.button || ol.querySelector('.drag')) return; e.preventDefault(); let y0 = e.clientY; const id = e.pointerId, grab = e.currentTarget, GAP = 6; li.classList.add('drag'); try { grab.setPointerCapture(id); } catch { /* 이미 놓은 손가락 */ }
      const move = m => {
        if (m.pointerId !== id) return; let dy = m.clientY - y0;
        for (let up; (up = li.previousElementSibling) && dy < -up.offsetHeight * 0.6;) { const s = up.offsetHeight + GAP; li.after(up); y0 -= s; dy += s; Sound.step(); }
        for (let dn; (dn = li.nextElementSibling) && dy > dn.offsetHeight * 0.6;) { const s = dn.offsetHeight + GAP; li.before(dn); y0 += s; dy -= s; Sound.step(); }
        /* 맨 위와 맨 아래에서는 목록 밖으로 나가지 않는다 */
        if (!li.previousElementSibling) dy = Math.max(dy, -GAP); if (!li.nextElementSibling) dy = Math.min(dy, GAP); li.style.transform = `translateY(${dy}px)`;
      };
      const end = m => { if (m.pointerId !== undefined && m.pointerId !== id) return; li.classList.remove('drag'); li.style.transform = ''; for (const k of ['pointermove', 'pointerup', 'pointercancel', 'blur']) removeEventListener(k, k === 'pointermove' ? move : end, true); grab.removeEventListener('lostpointercapture', end); refresh(); };
      addEventListener('pointermove', move, true); for (const k of ['pointerup', 'pointercancel', 'blur']) addEventListener(k, end, true); grab.addEventListener('lostpointercapture', end);
    };
    li.children[0].addEventListener('pointerdown', down); li.children[1].addEventListener('pointerdown', down);
    ol.append(li);
  });
  refresh();
  return { el: ol, get value() { return [...ol.children].map(li => li.dataset.text).join('\n'); } };
}

/* ── 실행 결과를 한 줄씩 되살려 보여 주는 판 ── */
const plain = p => p.t === 'num' ? Number(p.s) : p.t === 'bool' ? p.s === 'true' : p.t === 'null' ? null : p.t === 'arr' ? p.items.map(plain) : p.t === 'obj' ? Object.fromEntries(p.items.map(([k, v]) => [k, plain(v)])) : p.t === 'str' ? p.s : undefined;
const kindOf = v => typeof v === 'number' ? ['num', '숫자'] : typeof v === 'string' ? ['str', '글자'] : typeof v === 'boolean' ? ['bool', '참/거짓'] : v === undefined ? ['undef', '없음'] : v === null ? ['null', '비어 있음'] : Array.isArray(v) ? ['arr', '배열'] : typeof v === 'function' ? ['fn', '함수'] : ['obj', '객체'];
function peekText(p) { return p.t === 'str' ? JSON.stringify(p.s) : p.t === 'arr' ? `[${p.items.map(peekText).join(', ')}]` : p.t === 'obj' ? `{ ${p.items.map(([k, v]) => `${k}: ${peekText(v)}`).join(', ')} }` : p.s; }
function boxFor(name, p, kind, fresh) {
  if (p.t === 'fn') return h('span', { class: 'fnbox' }, `${name}( ) 함수`);
  let inner;
  if (p.t === 'arr') inner = h('div', { class: 'cells' }, p.items.length ? p.items.map((x, i) => h('span', {}, peekText(x), h('small', {}, String(i)))) : h('span', {}, '빈 배열'), p.n > p.items.length ? h('span', {}, '…') : null);
  else if (p.t === 'obj') inner = h('div', { class: 'props' }, p.items.length ? p.items.map(([k, v]) => h('span', {}, h('small', {}, k), peekText(v))) : h('span', {}, '빈 객체'));
  else { const t = peekText(p); inner = h('span', { class: 'v' + (t.length > 12 ? ' long' : '') }, t); }
  return h('div', { class: 'box' + (kind === 'const' ? ' locked' : '') + (fresh ? ' new' : ''), title: kind === 'const' ? '잠긴 상자(const)' : null }, h('b', {}, name), inner);
}
function makeBoard({ ed, timeline = true, boxes = true, types = true, onFrame, onDone, onScrub, more }) {
  const cons = h('div', { class: 'console px', role: 'log', 'aria-label': '출력' }), crates = h('div', { class: 'boxes' });
  const range = h('input', { type: 'range', id: 'rewind', min: 0, max: 0, value: 0, 'aria-label': '되감기' }), say = h('output', {});
  const bPrev = h('button', { type: 'button', 'aria-label': '한 줄 앞으로 되감기', onclick: () => scrub(k - 1) }, svg('prev')), bNext = h('button', { type: 'button', 'aria-label': '다음 줄 보기', onclick: () => scrub(k + 1) }, svg('next'));
  const time = h('div', { class: 'time px', hidden: true }, bPrev, range, bNext, say);
  const el = [time, cons, crates];
  let R = null, k = 0, timer = 0, drawn = 0, clock = null, sig = {};
  const idle = text => { cons.replaceChildren(h('p', { class: 'empty' }, text)); drawn = -1; };
  const reset = (text = '실행하면 출력이 여기에 나와요.') => { stop(); idle(text); crates.replaceChildren(); time.hidden = true; R = null; sig = {}; };
  const stop = () => { clearTimeout(timer); timer = 0; if (clock) { clock.stop(); clock = null; } };

  function outs(n) {
    if (drawn < 0) { cons.replaceChildren(); drawn = 0; }
    while (drawn > n) { cons.lastChild.remove(); drawn--; }
    for (; drawn < Math.min(n, 400); drawn++) {
      const o = R.outs[drawn], [cls, word] = o.vals.length === 1 ? kindOf(o.vals[0]) : ['', ''];
      cons.append(h('p', { class: `${cls} fresh` }, h('i', {}, String(o.line || '')), h('span', {}, o.kind === 'alert' ? '알림: ' + o.text : o.text === '' ? '(빈 글자)' : o.text), types && word ? h('em', {}, word) : null));
    }
    if (!n && !cons.firstChild) { idle(R && R.error ? '에러 때문에 아직 나온 게 없어요.' : '출력된 것이 없어요.'); }
    cons.scrollTop = cons.scrollHeight;
  }
  function crate(frames) {
    if (!boxes) return;
    const now = {}, kids = [];
    frames.forEach((f, i) => {
      if (i && f.vars.length) kids.push(h('h3', {}, `${f.label} 함수 안`));
      f.vars.forEach(([name, p, kind]) => { const id = `${f.label}/${name}`, s = JSON.stringify(p); now[id] = s; kids.push(boxFor(name, p, kind, sig[id] !== undefined ? sig[id] !== s : true)); });
    });
    sig = now; crates.replaceChildren(...kids);
  }
  const snap = i => {
    const T = i == null ? null : R.trace[i], n = T ? T.outN : R.outs.length, vars = T ? Object.fromEntries(T.frames[0].vars.map(([a, p]) => [a, p])) : null;
    return { outs: R.outs.slice(0, n).map(o => o.text), vals: R.outs.slice(0, n).map(o => o.vals[0]), events: T ? R.events.slice(0, T.evN) : R.events, v: a => vars ? (vars[a] ? plain(vars[a]) : undefined) : R.vars[a], dom: R.dom ? Object.fromEntries(Object.entries(R.dom.els).map(([id, e]) => [id, e.textContent])) : null };
  };
  function show(i, by) {
    k = i; const T = R.trace[i]; if (!T) return;
    ed && ed.mark && ed.mark(T.line, T.note, T.kind === 'test' ? String(T.value) : T.kind);
    const said = more && more.speak(T.line); say.replaceChildren(`${i + 1} / ${R.trace.length}번째 순간, ${T.line}번째 줄`, said ? h('span', { class: 'said' }, rich(said)) : ''); if (more) more.now(T.line);
    range.value = i; range.style.setProperty('--p', `${R.trace.length > 1 ? i / (R.trace.length - 1) * 100 : 0}%`);
    bPrev.disabled = i === 0; bNext.disabled = i === R.trace.length - 1;
    const before = drawn; outs(T.outN); crate(T.frames);
    if (by !== 'scrub' && T.outN > Math.max(before, 0)) Sound.out(T.outN); else Sound.step();
    onFrame && onFrame(snap(i), R);
  }
  function scrub(i) { if (!R || !R.trace.length) return; clearTimeout(timer); if (timer) { timer = 0; done(true); } show(clamp(i, 0, R.trace.length - 1), 'scrub'); Store.d.stats.rewind++; onScrub && onScrub(); }
  range.addEventListener('input', () => scrub(+range.value));
  function done(quiet) {
    timer = 0; if (more) more.now(0);
    if (!quiet) { outs(R.outs.length); crate(R.snapshot()); ed && ed.clear && ed.clear(); if (R.error && ed && ed.mark) ed.mark(R.error.line, '', 'err'); onFrame && onFrame(snap(null), R); }
    onDone && onDone(R);
  }
  /* 실행. 클릭이나 타이머가 있는 코드는 실제 시간으로, 나머지는 기록을 되살려 보여 준다 */
  function run(step, src, { set, quick, drill, onDom } = {}) {
    stop(); sig = {}; drawn = 0; cons.replaceChildren(); crates.replaceChildren(); ed && ed.clear && ed.clear(); if (more) more.learn(src);
    const live = !!step.dom || /\bset(Timeout|Interval)\s*\(/.test(src);
    if (live) clock = World.liveClock();
    R = World.exec(step, src, { set, clock: live ? clock : undefined, onDom: el2 => onDom && onDom(el2), maxTrace: 700 }); R.drill = drill; // drill: 채점하지 않는 실행
    if (live) {
      const mine = R;
      R.onChange = () => { if (R !== mine) return; outs(R.outs.length); crate(R.snapshot()); onFrame && onFrame(snap(null), R, true); };
      R.onError = () => { if (R === mine) { clock && clock.stop(); ed && ed.mark && ed.mark(R.error.line, '', 'err'); } };
      time.hidden = true; done(); return R;
    }
    const n = R.trace.length;
    time.hidden = !timeline || n < 2; range.max = Math.max(0, n - 1);
    if (!n || calm.matches || quick) { done(); if (n) { k = n - 1; range.value = k; range.style.setProperty('--p', '100%'); bPrev.disabled = false; bNext.disabled = true; say.textContent = '막대를 끌면 한 줄씩 되감아 볼 수 있어요.'; } return R; }
    const slow = Store.d.set.slow, hop = slow ? Math.ceil(n / 160) : Math.ceil(n / 34), gap = slow ? clamp(9000 / (n / hop), 240, 900) : clamp(2600 / (n / hop), 70, 420);
    let i = 0, heard = 0;
    const next = () => {
      show(i);
      const T = R.trace[i]; let wait = gap;
      if (step.music) { wait = 12; if (T.evN > heard) { heard = T.evN; Sound.note(R.events[heard - 1].args[0]); wait = 250; } }
      if (i >= n - 1) { timer = setTimeout(() => { say.textContent = '막대를 끌면 한 줄씩 되감아 볼 수 있어요.'; done(); }, Math.max(wait, 260)); return; }
      i = step.music ? i + 1 : Math.min(i + hop, n - 1); timer = setTimeout(next, wait);
    };
    next(); return R;
  }
  reset();
  return { el, run, stop, reset, get R() { return R; }, get playing() { return !!timer; } };
}

/* ── 윗줄 ── */
const TABS = [['', '탑'], ['asks', '의뢰'], ['review', '복습'], ['plaza', '광장'], ['town', '마을'], ['cards', '카드'], ['record', '기록'], ['workshop', '작업실']];
const shopHome = () => Store.zones() >= 6 || Shelf.list().length ? 'studio' : 'workshop';
function soundButton() {
  const set = Store.d.set, b = h('button', { class: 'icon', type: 'button', 'aria-haspopup': 'dialog', 'aria-expanded': 'false', 'aria-label': '소리 설정', title: '소리 설정' }), wrap = h('div', { class: 'sound' }, b);
  let pop = null;
  const draw = () => b.replaceChildren(svg(set.sound || (set.music && set.vol > 0) ? 'on' : 'off'));
  const box = (id, key, text) => { const i = h('input', { type: 'checkbox', id, onchange: e => { set[key] = e.target.checked; Store.save(); draw(); Music.sync(); Sound.tap(); } }); i.checked = set[key]; return h('label', { class: 'check' }, i, text); };
  const away = e => { if (e.type === 'keydown' ? e.key === 'Escape' : !wrap.contains(e.target)) shut(e.type === 'keydown'); };
  const shut = back => { pop.remove(); pop = null; b.setAttribute('aria-expanded', 'false'); removeEventListener('pointerdown', away, true); removeEventListener('keydown', away, true); if (back) b.focus(); };
  b.addEventListener('click', () => {
    if (pop) return shut();
    const vol = h('input', { type: 'range', id: 'musicvol', min: 0, max: 100, step: 5, value: set.vol, 'aria-label': '배경음 크기', oninput: () => { set.vol = +vol.value; paint(); Music.sync(); }, onchange: () => { Store.save(); draw(); } }), paint = () => vol.style.setProperty('--p', vol.value + '%');
    paint(); pop = h('div', { class: 'pop', role: 'dialog', 'aria-label': '소리 설정' }, box('music', 'music', '배경음'), h('label', { class: 'vol' }, '배경음 크기', vol), box('sfx', 'sound', '효과음'));
    wrap.append(pop); b.setAttribute('aria-expanded', 'true'); addEventListener('pointerdown', away, true); addEventListener('keydown', away, true);
  });
  draw(); return wrap;
}
function drawBar(route, lesson) {
  const bar = $('#bar');
  if (lesson) { bar.replaceChildren(h('a', { class: 'icon', href: '#', 'aria-label': '탑으로 돌아가기', title: '탑으로' }, svg('back')), h('div', { class: 'where' }, h('b', {}, `${lesson.no}층 ${lesson.F.name}`), h('span', {}, lesson.topic || lesson.F.topic)), lesson.bricks, SaveMark.el(), Town.on ? People.button() : '', soundButton()); return; }
  bar.replaceChildren(h('a', { class: 'brand', href: '#', 'aria-label': '차곡차곡 자바스크립트 첫 화면' }, svg('brand'), h('span', {}, '차곡차곡')),
    h('nav', { 'aria-label': '화면 고르기' }, TABS.filter(([k]) => k !== 'town' || Town.on).map(([k, name]) => h('a', { href: '#' + (k === 'workshop' ? shopHome() : k), 'aria-current': k === route ? 'page' : null }, name))), SaveMark.el(), Town.on ? People.button() : '', soundButton(), h('claude-share', {}));
  const on = bar.querySelector('nav [aria-current]'), nav = on && on.parentNode; if (nav && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = on.offsetLeft - nav.clientWidth / 2;
}

/* ── 첫 화면: 탑 ── */
const go = k => { if (location.hash.slice(1) === k) render(); else location.hash = k; };
function roomCanvas(F, state, lit, { deco = null, out = () => null, st } = {}) {
  const c = canvas(Art.W, Art.H), paint = (s, t, party) => Art.room(c, F.room, F.zone, F.web ? { ...s, deco: F.deco, who: whoOf(F)[0] } : s, t, { seed: floorNo(F), party, deco, out: out(), st });
  return { c, draw: (t, party) => { try { paint(state || {}, t, party); } catch { state = {}; paint(state, t, party); } Art.lamps(c, lit || lampsOf(F), t); } };
}
const lampsOf = F => (REQUESTS[F.id] || []).map((q, i) => !!Store.asks(F.id)[i]);
const whoOf = F => F.who || ['beaver', '비버 반장'];

/* 탑 한 채와 그 둘레: 하늘, 마당, 산책하는 주민, 층 눈금. 내 탑과 이웃의 탑이 같이 쓴다
   rec[i] = i + 1층의 { s, gold, lit } 또는 null, next = 공사 중인 층 번호 */
function towerScene({ rec, next, label, tap, onSite = null, onGhost = null, siteText = '공사 중', cracked = new Set(), host = 'beaver', foot = '', rideText = '1층부터 올라가며 보기', out = null, st = { t: 0 }, pet = null }) {
  const brick = no => { const b = out && out.b, c = b && (b[no] || b[0]); return c ? Deco.trio(c) : null; }, bands = [];
  const N = FLOORS.length, draws = [], tower = h('div', { class: 'tower' }), spots = Array(N + 1).fill(null), done = rec.filter(Boolean).length;
  /* 아직 짓지 않은 층은 청사진으로 */
  const later = FLOORS.filter((F, i) => !rec[i] && i + 1 !== next);
  if (later.length) {
    const plan = h('div', { class: 'plan px' }, h('h2', {}, '설계도'), h('p', {}, `남은 층 ${later.length}개`)); let z = -1;
    [...later].reverse().forEach(F => {
      const no = floorNo(F); if (F.zone !== z) { z = F.zone; plan.append(h('h3', {}, `${z + 1}구역 ${ZONES[z].name}: ${ZONES[z].topic}`)); }
      plan.append(spots[no] = h(onGhost ? 'button' : 'div', { class: 'ghost', onclick: onGhost && (() => onGhost(no)) }, h('b', {}, `${no}층`), F.name, h('span', {}, F.topic)));
    });
    tower.append(plan);
  }
  let site = null;
  const watch = new Map(), io = new IntersectionObserver(es => es.forEach(e => { const w = watch.get(e.target); if (e.isIntersecting && !w.on) w.joy = w.t + 14; w.on = e.isIntersecting; if (w.on) w.draw(w.t); }), { rootMargin: '60px' });
  for (let no = N; no >= 1; no--) {
    const F = FLOORS[no - 1], r = rec[no - 1];
    if (no === next) {
      const cr = canvas(Art.W, 60), st = canvas(Art.W, Art.H);
      tower.append(cr, spots[no] = site = h(onSite ? 'button' : 'div', { class: 'floor site', onclick: onSite, 'aria-label': `${no}층 ${F.name} ${siteText}` }, st, h('div', { class: 'band' }, h('b', {}, `${no}층`), F.name, h('span', {}, siteText))));
      draws.push(t => { Art.crane(cr, t); Art.site(st, F.zone, t); });
    } else if (r) {
      const { c, draw } = roomCanvas(F, r.s, r.lit, { deco: r.d, out: () => brick(no) }), bad = cracked.has(F.id);
      const b = h('button', { class: 'floor', style: `--band:${BAND[F.zone]}`, onclick: () => tap(no), 'aria-label': `${no}층 ${F.name} 자세히 보기${bad ? ', 금이 감' : ''}` }, c, h('div', { class: 'band' }, h('b', {}, `${no}층`), F.name, r.gold ? h('i', { class: 'gold', title: '정답을 보지 않고 완공' }) : null, h('span', {}, bad ? '금이 갔어요' : F.topic)));
      const w = { on: false, t: 8, joy: 0, draw: t => { w.t = t; draw(t, t < w.joy); if (bad) Art.crack(c, no); } };
      b.addEventListener('pointerenter', () => { w.joy = w.t + 12; }); spots[no] = b; bands.push([no, b, F]);
      watch.set(b, w); io.observe(b); draws.push(t => { w.t = t; if (w.on) w.draw(t); }); tower.append(b);
    }
  }
  const props = canvas(440, 86, { class: 'props' }), paintYard = () => { if (out) Deco.yardPaint(props, out, st.t, st); };
  const land = canvas(440, 86, { class: 'land' }); draws.push(t => (t % 8 === 0 || !land.dataset.ok) && (land.dataset.ok = 1, Art.ground(land, t, night(), SEASON)));
  /* 탑 앞을 산책하는 주민들. 누르면 좋아한다 */
  const kinds = [...new Set([host, ...FLOORS.filter((F, i) => rec[i]).reverse().map(F => whoOf(F)[0])])].slice(0, 7), walk = canvas(440, 32, { class: 'walk' });
  const small = innerWidth <= 560, pals = kinds.slice(0, small ? 4 : 7).map((kind, i, all) => { const a = small ? 132 : 70, w = (small ? 172 : 286) / all.length; return { kind, a: Math.round(a + i * w * 0.72), b: Math.round(a + (i + 1) * w * 1.05) }; }); let walkT = 0;
  const buddy = pet ? PetShow.yard(pet.L, pet.mine) : null;
  walk.addEventListener('click', e => { const r = walk.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 440; if (buddy && buddy.hit(x, (e.clientY - r.top) / r.height * 32)) { buddy.poke(e.clientX, e.clientY, walkT); return; } const p = pals.find(p => Math.abs(p.x + 7 - x) < 13); if (p) { p.joy = walkT + 12; Sound.met(dice.int(0, 4)); Fx.burst([e.clientX, e.clientY - 20], 6, ['하트']); } });
  draws.push(t => { walkT = t; Art.stroll(walk, t, pals); if (buddy) buddy.draw(walk.getContext('2d'), t); });
  /* 이웃이 놓고 간 꽃 */
  const bed = canvas(440, 24, { class: 'bed' }); let flowers = []; draws.push(t => t % 4 === 0 && flowers.length && Art.flowers(bed, flowers, t));
  const sky = h('div', { class: 'heaven' }, h('div', { class: 'stars' }), tower, h('div', { class: 'earth' }, land, props, walk, bed), h('footer', { class: 'soil' }, foot));
  const bits = [['cloud', 12, '7%', 1], ['cloud', 30, '70%', 1], ['bird', 9, '0', 2], ['bird', 24, '0', 2], ['bird', 41, '0', 2], ['cloud', 48, '12%', 1], ['balloon', 58, '80%'], ['cloud', 66, '64%', 1], ['plane', 74, '8%', 1], ['star', 86, '14%'], ['star', 91, '82%'], ['satellite', 94, '74%'], ['star', 97, '30%'], ['moon', 98, '9%']];
  bits.forEach(([name, up, x, drift], i) => { const c = name === 'bird' ? canvas(9, 6, { class: 'air fly' }) : canvas(1, 1, { class: 'air' + (drift ? ' drift' : '') }); if (name === 'bird') { draws.push(t => Art.bird(c, t + i * 2)); c.style.setProperty('--w', `${-i * 7}s`); } else Art.floating(c, name); c.style.cssText += `;left:${x};bottom:${up}%;width:${c.width * (name === 'moon' ? 6 : 4)}px`; sky.insertBefore(c, tower); });
  const scene = h('div', { class: 'scene', tabindex: '0', role: 'region', 'aria-label': label }, sky);
  const rail = makeRail(scene, { spots, built: [false, ...rec.map(Boolean)], next: next <= N ? next : 0, titles: ['', ...FLOORS.map(F => F.name)] });
  const ride = () => rail.ride(Math.min(next, N));
  const view = h('div', { class: 'scene-box' }, scene, rail.el, done > 2 ? h('button', { class: 'ride', type: 'button', 'aria-label': rideText, title: rideText, onclick: () => { Sound.met(2); ride(); } }, svg('play'), h('span', {}, rideText)) : ''), calmDown = weatherOn(view, () => tower.offsetWidth, () => out && out.wt);
  /* 꾸민 배경: 하늘색, 벽돌 색, 마당의 물건, 하늘에 띄운 것 */
  let flies = []; const yardSeen = new IntersectionObserver(es => es.forEach(e => { props.seen = e.isIntersecting; })); yardSeen.observe(props);
  function place() { if (!flies.length) return; const k = tower.offsetWidth / Art.W, y0 = sky.getBoundingClientRect().top; for (const f of flies) { const s = spots[f.no] || site || tower, r = s.getBoundingClientRect(); f.c.style.width = f.c.width * k + 'px'; f.c.style.top = r.top - y0 + r.height / 2 - f.c.height * k / 2 + 'px'; f.c.style.left = `calc(50% + ${(f.x - f.c.width / 2) * k}px)`; } }
  function dress(D) {
    out = D && !Deco.blank(D) ? D : null; sky.style.background = out && out.s ? `linear-gradient(to bottom, ${out.s[0]}, ${out.s[1]})` : ''; props.hidden = !out; props.getContext('2d').clearRect(0, 0, 440, 86); paintYard();
    for (const [no, b, F] of bands) { const c = brick(no), m = c && Deco.mix(c[0], '#1a1426', 0.3); b.style.setProperty('--band', m || BAND[F.zone]); b.classList.toggle('pale', !!m && Deco.light(m) > 0.5); } watch.forEach(w => { if (w.on) w.draw(w.t); });
    flies.forEach(f => f.c.remove()); flies = (out ? out.L : []).map((e, i) => e[0] === 'f' && Items.get(e[1]) ? { i, x: e[2], no: clamp(Math.round(e[3]), 1, N), o: Items.get(e[1]) } : null).filter(Boolean).map(f => { f.c = canvas(f.o.w + 6, f.o.h + 30, { class: 'air fly-thing' }); f.c.addEventListener('click', ev => { const say = Deco.poke(out, st, f.i, st.t); Bubble.show(ev.clientX, ev.clientY - 20, say); Fx.burst([ev.clientX, ev.clientY], 5, ['별']); }); sky.insertBefore(f.c, tower); return f; }); place(); drawFlies(st.t);
  }
  const drawFlies = t => flies.forEach(f => { const g = f.c.getContext('2d'); g.clearRect(0, 0, f.c.width, f.c.height); f.o.draw(Art.brush(g, t), 3, 8, t + f.i * 5, (st.n || {})[f.i] || 0); });
  draws.push(t => { st.t = t; if (out && props.seen !== false && out.L.some(e => e[0] !== 'f')) paintYard(); if (flies.length) drawFlies(t); });
  /* 마당의 물건을 누르면 반응한다 (탑의 1층보다 먼저 받는다) */
  scene.addEventListener('click', e => { if (!out || props.classList.contains('edit')) return; const r = props.getBoundingClientRect(); if (e.clientY < r.top || e.clientY > r.bottom) return; const i = Deco.at(st, (e.clientX - r.left) / r.width * 440, (e.clientY - r.top) / r.height * 86); if (i < 0) return; e.stopPropagation(); e.preventDefault(); const say = Deco.poke(out, st, i, st.t), b = st.box[i]; Bubble.show(r.left + (b[0] + b[2] / 2) / 440 * r.width, r.top + b[1] / 86 * r.height, say); paintYard(); }, true);
  const fitFlies = new ResizeObserver(place); fitFlies.observe(sky); dress(out);
  const off = Ticker.add(t => draws.forEach(f => f(t)));
  return {
    view, scene, tower, rail, ride, props, dress, paintYard, plant(list) { flowers = list; Art.flowers(bed, flowers, walkT); }, cheer() { watch.forEach(w => { if (w.on) w.joy = w.t + 30; }); pals.forEach(p => { p.joy = walkT + 30; }); },
    toSite() { const s = site || tower.querySelector('.floor'); if (next <= 2) scene.scrollTop = scene.scrollHeight; else if (s) { const y = s.getBoundingClientRect().top - scene.getBoundingClientRect().top + scene.scrollTop; scene.scrollTop = y - scene.clientHeight * 0.42; } rail.start(); },
    toGround() { scene.scrollTop = scene.scrollHeight; rail.start(); },
    toFloor(no) { const s = spots[no]; if (!s) { this.toSite(); return; } const y = s.getBoundingClientRect().top - scene.getBoundingClientRect().top + scene.scrollTop; scene.scrollTop = y - scene.clientHeight * 0.3; rail.start(); },
    stop() { off(); yardSeen.disconnect(); fitFlies.disconnect(); Bubble.shut(); io.disconnect(); rail.stop(); calmDown(); }
  };
}
function myTower(more = {}) {
  const next = Store.next(), due = new Set(Store.due().map(F => F.id)), N = FLOORS.length, open = Store.d.set.open;
  return towerScene({
    rec: FLOORS.map(F => { const r = Store.floor(F.id); return r ? { s: r.s, gold: r.gold, d: decoOf(F.id) } : null; }), out: decoOf('out'), next, label: '내가 쌓은 탑', cracked: due, tap: no => go('room-' + no),
    pet: Pets.cur() ? { mine: true, L: Pets.lookOf() } : null, onSite: () => go('floor-' + next), onGhost: open ? no => go('floor-' + no) : null, siteText: next <= N && Store.d.at[FLOORS[next - 1].id] ? '이어서 짓기' : '공사 시작',
    foot: `차곡차곡 자바스크립트, ${N}층 미션 ${MISSIONS}개, 의뢰 ${Object.values(REQUESTS).reduce((a, l) => a + l.length, 0)}개. 글꼴은 갈무리와 IBM Plex를 씁니다.`, ...more
  });
}
function towerView() {
  const next = Store.next(), done = Store.count(), due = new Set(Store.due().map(F => F.id)), N = FLOORS.length, T = myTower(), { scene } = T;

  /* 옆 안내판 */
  const F = FLOORS[next - 1], start = !done && !(Store.d.at.f01 > 0), at = F ? Store.d.at[F.id] || 0 : 0;
  const side = h('aside', { class: 'side' });
  if (start) side.classList.add('first');
  if (start) side.append(h('div', { class: 'hello' }, h('h1', {}, '차곡차곡 자바스크립트'), h('p', {}, '자바스크립트를 처음부터 한 층씩 배워요. 미션을 통과하면 내가 쓴 코드가 이 탑의 새 층이 돼요.'), h('p', { class: 'more' }, `모두 ${N}층, 미션 ${MISSIONS}개예요. 한 층에 5분에서 10분쯤 걸리고, 꼭대기에서는 진짜 웹사이트를 만들어요.`)),
    h('div', { class: 'rule' }, h('p', { class: 'label' }, '이 탑의 규칙은 하나예요'), h('p', {}, h('b', {}, '외우지 않아요. '), '언제 쓰는지만 알면 돼요. 모양은 카드에서 꺼내 보면서 쓰면 되니까요.'), h('p', { class: 'small-print more' }, '내 기록은 이 브라우저와 서버에 저절로 저장돼요. 기록 탭에서 끌 수 있어요.')),
    h('div', { class: 'ease' }, h('p', { class: 'label' }, '설명을 얼마나 쉽게 할까요?'), Guide.picker(() => {}, { say: true })),
    h('div', { class: 'next solo' }, h('button', { class: 'btn px', onclick: () => go('floor-1') }, '첫 삽 뜨기')));
  else if (F) side.append(h('div', { class: 'hello more' }, h('h1', {}, done ? `${done}층까지 올렸어요` : '첫 층을 짓는 중'), h('p', {}, `지금 직급은 ${Store.rank()}. ${F.zone + 1}구역을 마치면 ${ZONES[F.zone].to} 올라가요.`)),
    h('div', { class: 'next' }, h('h2', {}, `${next}층 ${F.name}`), h('p', {}, at ? `미션 ${F.steps.length}개 중 ${at}개 통과` : `${F.topic}, 미션 ${F.steps.length}개`), h('p', { class: 'aim more' }, h('b', {}, '이 층의 핵심 하나. '), rich(CORE[F.id][0] + '.')), h('button', { class: 'btn px', onclick: () => go('floor-' + next) }, at ? '이어서 짓기' : '공사 시작')));
  else side.append(h('div', { class: 'hello' }, h('h1', {}, `${N}층 완공`), h('p', {}, '탑을 우주까지 올렸어요. 이제 작업실의 주문서를 골라 내 프로젝트를 만들 차례예요.')), h('div', { class: 'next solo' }, h('button', { class: 'btn px', onclick: () => go('studio') }, '작업실에서 새로 만들기'), h('button', { class: 'btn plain px', onclick: () => go('game') }, '내 게임 하러 가기')));
  const mate = start ? null : PetShow.card(); if (mate) side.append(mate.el);
  if (done) side.append(Review.panel());
  const wait = Store.waiting();
  if (wait.length) { const [W0] = wait[wait.length - 1]; side.append(h('div', { class: 'crack orders px' }, h('div', {}, h('p', { class: 'label' }, `기다리는 의뢰 ${wait.length}개`), h('p', { class: 'more' }, `${josaOf(whoOf(W0)[1])} 부탁할 게 있대요. 빈 화면에서 처음부터 직접 쓰는 문제예요.`)), h('button', { class: 'btn plain small px', onclick: () => go(wait.length > 3 ? 'asks' : 'ask-' + floorNo(W0)) }, '의뢰 보기'))); }
  if (done) side.append(h('div', { class: 'crack paint-card px' }, h('div', {}, h('p', { class: 'label' }, '내 탑 꾸미기'), h('p', { class: 'more' }, '지은 층을 누르면 내 코드를 고치고 방을 꾸밀 수 있어요. 빵 개수도 벽 색도 마음대로요.')), h('button', { class: 'btn plain small px', onclick: () => go('yard') }, '배경 꾸미기')));
  if (Town.on && done && !Town.me()) side.append(h('div', { class: 'crack lots px more' }, h('div', {}, h('p', { class: 'label' }, '마을에 이웃이 모이고 있어요'), h('p', {}, '다른 사람이 꾸민 탑을 구경하고, 내 탑도 세워 보세요.')), h('button', { class: 'btn plain small px', onclick: () => go('town') }, '마을 가기')));
  if (!start) {
    const s = Store.d.stats, on = new Set(Store.d.days), now = new Date(), mon = (now.getDay() + 6) % 7;
    side.append(h('div', { class: 'more' }, h('p', { class: 'label' }, Store.streak() > 1 ? `이번 주 출근부, 연속 ${Store.streak()}일` : '이번 주 출근부'), h('ol', { class: 'week' }, [...'월화수목금토일'].map((w, i) => { const k = dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - mon + i).getTime()); return h('li', {}, w, h('span', { class: 'stamp' + (on.has(k) ? ' on' : '') }, on.has(k) ? '출' : '')); }))),
      h('dl', { class: 'nums more' }, [['내 손으로 쓴 코드', `${s.lines}줄`], ['모은 카드', `${Store.cards().length}장`], ['고친 에러', `${s.fixed}번`], ['받은 업적', `${Object.keys(Store.d.badges).length}개`]].map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, b)))));
  }
  /* 안내판 위에서 굴린 휠도 탑을 움직인다 */
  side.addEventListener('wheel', e => { if (side.scrollHeight <= side.clientHeight + 2) scene.scrollTop += e.deltaY; }, { passive: true });
  let gone = false; Town.myBed(list => { if (!gone) T.plant(list); }, () => { if (!gone) T.cheer(); });
  return { el: h('div', { class: 'home' }, T.view, side), enter() { if (lastRoom) { T.toFloor(lastRoom); lastRoom = 0; } else T.toSite(); linkCard(side); }, leave() { gone = true; T.stop(); if (mate) mate.off(); } };
}

const josaOf = name => name + World.josa(name, '이', '가');

/* 다 지은 층을 눌렀을 때 */
function dialog(...kids) {
  const d = h('dialog', { class: 'px' }, h('div', { class: 'dlg' }, ...kids));
  d.addEventListener('click', e => { if (e.target === d) d.close(); });
  d.addEventListener('close', () => { d.off && d.off(); d.remove(); });
  document.body.append(d); d.showModal(); return d;
}
/* ── 미션 화면 ── */
/* ask면 미션 대신 주민 의뢰를 푼다. 의뢰는 순서 없이 아무거나 풀 수 있고, 코드는 층 코드와 따로 저장한다 */
function lessonView(no, ask, pickOne) {
  const F = FLOORS[no - 1], steps = ask ? REQUESTS[F.id] : F.steps, home = ask ? F.id + 'q' : F.id, total = steps.length, early = no < 4 && !ask, [kind, name] = whoOf(F), lit = i => !!Store.asks(F.id)[i];
  let at = ask || Store.floor(F.id) ? total : Math.min(Store.d.at[F.id] || 0, total), help = 0, k = Math.min(at, total - 1), step, tries = 0, clean = true, state = {}, mood = 'idle', hints = 0, broken = false, sets = {}, left = false, runs = 0;
  if (ask) { k = pickOne ?? Math.max(0, steps.findIndex((s, i) => !lit(i))); state = (Store.floor(F.id) || {}).s || {}; }
  else if (Store.floor(F.id)) k = F.id === 'f30' ? total - 1 : 0;
  const bricks = h('div', { class: 'bricks' + (ask ? ' lamps' : ''), role: 'group', 'aria-label': ask ? '의뢰 고르기' : '미션 고르기' }, steps.map((s, i) => h('button', { type: 'button', onclick: () => i <= at && mount(i), 'aria-label': `${i + 1}번째 ${ask ? '의뢰' : '미션'} ${s.title}` })));
  const face = ask && kind !== 'beaver' ? canvas(14, 16, { class: 'small' }) : canvas(24, 26), room = canvas(Art.W, Art.H), screen = h('div', { class: 'screen', hidden: true });
  const mission = h('section', { class: 'mission', 'aria-label': '미션' }), bench = h('section', { class: 'bench', 'aria-label': '코드' }), result = h('section', { class: 'result', 'aria-label': '실행 결과' });
  const note = h('div', { 'aria-live': 'polite' }), more = Guide.extras({ source: () => ed.value });
  let ed = null, board = null, goalEls = [], nodes = {};
  const el = h('div', { class: 'lesson' }, mission, h('div', { class: 'work' }, h('section', { class: 'stage' + (ask ? ' low' : ''), 'aria-label': `${F.name} 방` }, room, screen), h('div', { class: 'desk' }, bench, result, more.el)));
  const pal = petMood(el, () => mood, m => { mood = m; }), mate = PetShow.desk(el); let now = 0, party = 0;
  const off = Ticker.add(t => { now = t; const m = pal(); if (face.width < 20) Art.resident(face, kind, t, m); else Art.face(face, t, m); Art.room(room, F.room, F.zone, state, t, { seed: no, party: t < party }); if (ask) Art.lamps(room, lampsOf(F), t); });
  const codeAt = i => (Store.d.code[home] || {})[i];
  const starter = (s, i) => s.prev ? codeAt(i - 1) || steps[i - 1].answer : typeof s.code === 'function' ? s.code({ code: codeAt }) : s.code || '';

  /* 작은 화면(#bell 같은 요소)을 실제 버튼으로 */
  function drawScreen(R) {
    const spec = step.dom; screen.hidden = !spec; if (!spec) return;
    nodes = {};
    screen.replaceChildren(...Object.entries(spec).map(([id, s]) => {
      const n = s.tag === 'button' ? h('button', { class: 'btn plain small px', type: 'button', disabled: !R, onclick: () => { Sound.tap(); board.R && board.R.click('#' + id); } }, s.text || id) : h('p', {}, s.text || '\u00a0');
      nodes[id] = n; return h('div', {}, n, h('span', { class: 'tagname' }, '#' + id));
    }));
    if (R) for (const id in R.dom.els) paintNode(R.dom.els[id]);
  }
  function paintNode(e) {
    const n = nodes[e.id]; if (!n) return;
    n.textContent = e.textContent || '\u00a0'; n.style.visibility = e.hidden ? 'hidden' : ''; if (n.tagName === 'BUTTON') n.disabled = e.disabled;
    for (const p of ['color', 'background', 'backgroundColor', 'fontSize', 'fontWeight', 'opacity', 'transform', 'rotate', 'scale']) if (e.style[p] !== undefined) n.style[p] = e.style[p];
  }
  const frame = (S, R, live) => {
    if (ask) return;
    const s = F.see(S); if (F.music && board && board.playing) s.at = S.events.length - 1; state = s;
    if (live && step.live && !step.passed && step.live.ok(R)) { step.passed = true; pass(R, ''); }
  };

  function drawBricks(laid) {
    [...bricks.children].forEach((b, i) => { b.className = ((ask ? lit(i) : i < at) ? 'done' : '') + (i === k ? ' now' : '') + (i === laid ? ' laid' : ''); b.disabled = i > at; b.setAttribute('aria-current', i === k ? 'step' : 'false'); });
  }
  function mount(i) {
    if (board) board.stop();
    k = i; const s = steps[i]; tries = 0; hints = 0; help = 0; broken = false; mood = 'idle'; sets = {}; runs = 0;
    step = { ...s, dom: s.dom || F.dom, music: F.music }; step.start = starter(s, i);
    const key = `${home}.${i}`, draft = Store.draft(key), was = codeAt(i);
    note.replaceChildren(); drawBricks();
    /* 미션 설명 */
    goalEls = (s.goals || (s.live ? [s.live] : [])).map(g => h('li', {}, h('span', { class: 'tick' }), h('div', {}, rich(g.t), g.cases || g.calls ? h('ul', { class: 'cases' }, (g.cases ? g.cases.map(([set]) => Object.entries(set).map(([a, v]) => `${a} = ${Engine.fmt(v, false)}`).join(', ')) : g.calls.map(([n, a]) => `${n}(${a.map(v => Engine.fmt(v, false)).join(', ')})`)).map(t => h('li', {}, t))) : null)));
    const word = { run: '실행해 보기', predict: '결과 맞히기', code: '직접 쓰기', fix: '고치기', order: '순서 맞추기' }[s.kind];
    const tell = h('div', { class: 'tell' }), retell = () => { tell.replaceChildren(...Guide.tell(F, i, s, { ask, no })); more.set({ kind: s.kind, text: tell.textContent + (ask ? s.plan : '') }); };
    mission.replaceChildren(Guide.core(F, no), h('div', { class: 'talk' }, face, h('div', {}, h('p', {}, ask ? `${name}의 의뢰 ${i + 1} / ${total}` : `${i + 1}번째 벽돌, ${word}`), h('h1', {}, s.title))),
      Guide.picker(retell), tell, s.list ? h('ul', { class: 'todo' }, s.list.map(t => h('li', {}, rich(t)))) : '',
      s.show ? h('div', { class: 'sample' }, h('p', { class: 'label' }, s.exact ? '이렇게 나와야 해요' : '예를 들면 이렇게요'), h('div', { class: 'console px' }, s.show.map(t => h('p', {}, h('i', {}), h('span', {}, t))))) : '',
      s.parts ? h('dl', { class: 'parts px' }, s.parts.map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, b)))) : '',
      goalEls.length ? h('ol', { class: 'goals', 'aria-label': '통과 조건' }, goalEls) : '', s.hints ? helpBox(s) : '');
    /* 편집기 */
    const edit = /^(code|fix|run|ask)$/.test(s.kind), order = s.kind === 'order';
    const runBtn = h('button', { class: 'btn px' + (no === 1 && i === 0 ? ' pulse' : ''), type: 'button', title: 'Ctrl + Enter', onclick: () => run() }, svg('play'), '실행');
    if (order) { const o = makeOrder(s.lines, s.mix, () => { note.replaceChildren(); more.later(); }); ed = Object.assign(o, { mark: null }); }
    else ed = makeEditor({ value: edit ? draft ?? was ?? step.start : step.start, min: ask ? 9 : s.kind === 'code' ? clamp(step.start.split('\n').length + 1, 4, 6) : 3, label: '코드 편집기. 탭은 들여쓰기, Esc 다음 탭은 밖으로 나가기', readOnly: s.kind === 'predict', onRun: () => s.kind !== 'predict' && run(), onInput: v => { if (board.playing) board.stop(); ed.clear(); Store.draft(key, v); more.later(); } });
    const old = state; board = makeBoard({ ed, timeline: !early, boxes: no > 2, types: no > 1, more, onFrame: frame, onDone: judge, onScrub: () => no > 3 && checkBadges() });
    state = old;
    const slow = h('input', { type: 'checkbox', id: 'slow', onchange: e => { Store.d.set.slow = e.target.checked; Store.save(); } }); slow.checked = Store.d.set.slow;
    bench.replaceChildren(ed.el, ask ? '' : edit && s.kind !== 'run' && F.chips ? chipRow(F.chips, ed) : '',
      s.kind === 'predict' ? picks(s) : h('div', { class: 'runbar' }, runBtn, early ? '' : h('label', { class: 'check' }, slow, '천천히 보기'), edit && s.kind !== 'run' ? h('button', { class: 'link', type: 'button', onclick: () => { Store.draft(key, null); ed.value = step.start; board.reset(); note.replaceChildren(); more.draw(); } }, ask && !s.code ? '다 지우기' : '처음 코드로') : ''), note);
    result.replaceChildren(...board.el); drawScreen(null); retell();
    el.scrollTop = 0;
    /* 마우스와 키보드를 쓰는 기기에서는 쓸 자리에 커서를 놓아 준다 */
    if (/^(code|fix|ask)$/.test(s.kind) && matchMedia('(hover: hover) and (pointer: fine)').matches) {
      const v = ed.value, gap = /\n {2,}(?=\n)/.exec(v), at2 = gap ? gap.index + gap[0].length : v.length;
      setTimeout(() => { if (left || step.title !== s.title) return; ed.ta.focus({ preventScroll: true }); ed.ta.setSelectionRange(at2, at2); }, 0);
    }
  }
  function helpBox(s) {
    const list = h('div', { class: 'help' }), row = h('div', { class: 'row' }); let planned = !s.plan;
    const showPlan = quiet => {
      planned = true; if (quiet !== true) Sound.tap();
      const put = h('button', { class: 'link', type: 'button', onclick: () => { ed.value = ed.value.replace(/\s*$/, ed.value.trim() ? '\n\n' : '') + s.plan.map((t, i) => `// ${i + 1}. ${t}`).join('\n\n') + '\n'; Store.draft(`${home}.${k}`, ed.value); ed.ta.focus(); put.remove(); } }, '편집기에 주석으로 넣기');
      list.insertBefore(h('div', { class: 'hint px' }, h('ol', { class: 'plan-list' }, s.plan.map(t => h('li', {}, rich(t)))), put), row); draw();
    };
    const draw = () => {
      row.replaceChildren(planned ? '' : h('button', { class: 'link', type: 'button', onclick: showPlan }, '할 일 순서 보기'), hints < s.hints.length ? h('button', { class: 'link', type: 'button', onclick: () => { help = Math.max(help, 1); list.insertBefore(h('div', { class: 'hint px' }, rich(s.hints[hints++])), row); Sound.tap(); draw(); } }, `힌트 보기 (${hints}/${s.hints.length})`) : '',
        hints >= s.hints.length && s.answer ? h('button', { class: 'link', type: 'button', onclick: () => { help = 2; if (!ask) { Store.d.seen[F.id] = 1; Store.save(); } row.replaceChildren(); list.append(h('p', {}, '이렇게 쓰면 돼요. 따라 쳐 보면 손이 기억해요.'), paper(s.answer), h('button', { class: 'btn plain small px', type: 'button', style: 'justify-self:start', onclick: () => { ed.value = s.answer; Store.draft(`${home}.${k}`, s.answer); ed.ta.focus(); } }, '편집기에 옮기기')); } }, ask ? '정답 코드 보기' : '정답 코드 보기 (금별 없이 통과)') : '');
    };
    list.append(row); draw(); if (ask && s.plan && Guide.level()) showPlan(true); list.nudge = () => { const b = row.querySelector('button'); if (b) b.classList.add('pulse'); }; return list;
  }

  /* 실행과 채점 */
  function run(opt = {}) {
    if (!window.acorn) { note.replaceChildren(h('div', { class: 'note err px' }, h('h2', {}, '실행기를 불러오지 못했어요.'), h('p', {}, '인터넷 연결을 확인하고 새로 고침해 주세요.'))); return; }
    const src = ed.value; runs++; Store.d.stats.runs++; award('first');
    if (!opt.set) { goalEls.forEach(g => g.classList.remove('met', 'unmet')); note.replaceChildren(); mood = 'work'; }
    step.passed = false;
    const R = board.run(step, src, { set: opt.set, quick: opt.quick, drill: !!opt.set || opt.drill, onDom: e => paintNode(e) });
    if (step.dom) drawScreen(R);
    /* 휴대폰에서는 실행하면 출력이 보이는 데까지 내려 준다 */
    if (!opt.set && innerWidth <= 860) requestAnimationFrame(() => result.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' }));
    if (R.error) { if (R.error.kind === 'loop') award('loop'); if (!broken) { Store.d.stats.errors++; award('error'); } broken = true; } else if (broken) { broken = false; Store.d.stats.fixed++; }
    if (R.outs.length >= 50 && !R.error) award('chat');
    checkBadges(); Store.save(); return R;
  }
  function judge(R) {
    if (left) return;
    if (step.kind === 'predict') { if (step.reveal) { const f = step.reveal; step.reveal = null; setTimeout(() => left || f(), /setTimeout/.test(ed.value) ? 1300 : 120); } return; }
    if (R.drill) { mood = 'happy'; return; }
    if (R.error) { mood = 'hmm'; Sound.oops(); tries++; mate.tell('틀리면', tries); note.replaceChildren(errorNote(R.error)); if (tries > 2) note.firstChild.append(Guide.calmly(no)); peekNote(); if (tries > 1) nudge(); return; }
    if (step.kind === 'run') {
      if (step.live) { mood = 'idle'; note.replaceChildren(h('div', { class: 'note px' }, h('p', {}, step.dom ? '코드가 기다리고 있어요. 위 화면에서 눌러 보세요.' : '잠깐 기다려 보세요.'))); return; }
      if (step.again && runs < step.again) { mood = 'idle'; note.replaceChildren(h('div', { class: 'note px' }, h('p', {}, `${runs}번 실행했어요. ${step.again - runs}번 더 눌러서 숫자가 바뀌는지 보세요.`))); return; }
      pass(R, ''); return;
    }
    const { goals, pass: ok } = World.judgeAll(step, R); tries++;
    goals.forEach((g, i) => setTimeout(() => { if (left || !goalEls[i]) return; goalEls[i].classList.add(g.ok ? 'met' : 'unmet'); if (g.ok) Sound.met(i); (g.cases || []).forEach((c, j) => { const li = goalEls[i].querySelectorAll('.cases li')[j]; if (li) li.className = c.ok ? 'yes' : 'nope'; }); }, calm.matches ? 0 : i * 150));
    const mine = step;
    setTimeout(() => {
      if (left || step !== mine) return;
      if (ok) { if (tries > 1) clean = false; pass(R, ed.value); return; }
      mood = 'hmm'; Sound.oops(); mate.tell('틀리면', tries);
      const bad = goals.find(g => !g.ok), tip = Engine.lint(R)[0];
      note.replaceChildren(h('div', { class: 'note px' }, h('h2', {}, tries > 2 ? '아직이에요. 거의 다 왔어요.' : '아직이에요.'), bad.why ? h('p', {}, rich(bad.why)) : '', tip ? h('p', {}, `${tip.line}번째 줄: `, rich(tip.ko)) : '', tries > 1 ? Guide.calmly(no) : '')); peekNote();
      if (tries > 1) nudge();
    }, calm.matches ? 0 : goals.length * 150 + 60);
  }
  const peekNote = () => { const n = note.firstChild; if (n && n.getBoundingClientRect().bottom > innerHeight - 8) n.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' }); };
  const nudge = () => { const b = mission.querySelector('.help'); b && b.nudge && b.nudge(); };
  /* 통과: 주민들이 뛰고, 벽돌(전구)이 윗줄 제자리로 날아간다 */
  const cheer = (i, first) => { party = now + 26; const from = bench.querySelector('.runbar .btn, .pick .right') || face; Fx.burst(from, 20); if (first) Fx.brick(from, bricks.children[i], ask); };
  const countLines = src => { const had = new Set((step.start || '').split('\n').map(x => x.trim())); return src.split('\n').map(x => x.trim()).filter(x => x && !x.startsWith('//') && !/^[{}()\];,]+$/.test(x) && !had.has(x)).length; };
  const THANKS = ['고마워요. 바로 쓸게요.', '딱 이거예요.', '맡기길 잘했어요.', '역시 믿을 만해요.'];
  function passAsk(src) {
    const first = !lit(k), mine = Store.d.asks[F.id] ||= {}, next = () => steps.findIndex((s, i) => !lit(i)), to = Store.next();
    mood = 'happy'; Sound.brick(); if (first) { Store.d.stats.lines += countLines(src); Pets.gain('ask'); } mate.tell('미션을 풀면', steps[k].title);
    (Store.d.code[home] ||= {})[k] = src; Store.d.mod[home] = Date.now(); Store.draft(`${home}.${k}`, null);
    mine[k] = Math.max(mine[k] || 0, 3 - help);
    Store.attend(); if (new Date().getHours() < 5) award('owl'); checkBadges(); Store.save(); drawBricks(-1); cheer(k, first);
    const n = next(), btn = h('button', { class: 'btn px', type: 'button', onclick: () => n >= 0 ? mount(n) : Store.floor(F.id) && to <= FLOORS.length && Store.canOpen(to) ? go('floor-' + to) : go('') }, n >= 0 ? '다음 의뢰' : Store.floor(F.id) && to <= FLOORS.length ? `다음은 ${to}층 ${FLOORS[to - 1].name}` : '탑으로');
    note.replaceChildren(h('div', { class: 'note pass px' }, h('h2', {}, n >= 0 ? (first ? '의뢰 해결! 전구 하나가 켜졌어요.' : '의뢰 해결!') : `${no}층 전구가 모두 켜졌어요.`), h('p', {}, `${name}: ${dice.pick(THANKS)}`), h('div', { class: 'go' }, btn, n < 0 ? h('button', { class: 'btn plain px', type: 'button', onclick: () => go('asks') }, '다른 의뢰 보기') : '')));
    reveal(btn);
  }
  function pass(R, src) {
    if (ask) { passAsk(src); return; }
    const first = k >= at, last = k === total - 1, redo = !!Store.floor(F.id);
    mood = 'happy'; Sound.brick();
    if (src) {
      if (first) Store.d.stats.lines += countLines(src);
      (Store.d.code[F.id] ||= {})[k] = src; Store.d.mod[F.id] = Date.now(); Store.draft(`${F.id}.${k}`, null);
    }
    if (step.keep) {
      const S = { outs: R.texts, vals: R.outs.map(o => o.vals[0]), events: R.events, v: n => R.vars[n], dom: R.dom ? Object.fromEntries(Object.entries(R.dom.els).map(([id, e]) => [id, e.textContent])) : null };
      Store.d.keep[F.id] = clone(typeof step.keep === 'function' ? step.keep(S, R) : F.see(S)); if (redo) Store.floor(F.id).s = Store.d.keep[F.id];
    }
    if (first) { at = k + 1; Store.d.at[F.id] = Math.max(Store.d.at[F.id] || 0, at); Pets.gain('mission'); } mate.tell('미션을 풀면', step.title);
    Store.attend(); if (new Date().getHours() < 5) award('owl'); checkBadges(); Store.save(); drawBricks(-1); cheer(k, first);
    if (step.live) goalEls[0].classList.add('met');
    const btn = h('button', { class: 'btn px', type: 'button', onclick: () => last ? complete() : mount(k + 1) }, last ? (redo ? '새 단장 마치기' : `${no}층 완공하기`) : '다음 미션');
    const drive = step.drive ? driveBox(step.drive) : '';
    note.replaceChildren(h('div', { class: 'note pass px' }, h('h2', {}, step.kind === 'run' ? '잘 돌아가요.' : first ? '통과! 벽돌 한 장을 쌓았어요.' : '통과!'), step.after ? h('p', {}, rich(step.after)) : '', drive, btn));
    reveal(btn, !!drive);
  }
  /* 다음 버튼이 화면 밖이면 보이는 데까지만 내려간다 */
  function reveal(btn, quiet) {
    if (!quiet) btn.focus({ preventScroll: true });
    if (btn.getBoundingClientRect().bottom > innerHeight - 8) btn.scrollIntoView({ block: 'end', behavior: calm.matches ? 'auto' : 'smooth' });
  }
  /* 내가 만든 걸 직접 돌려 보기 */
  function driveBox(d) {
    const box = h('div', { class: 'say' }, h('p', {}, d.say));
    if (d.fn) { box.append(h('button', { class: 'btn plain px', type: 'button', style: 'justify-self:start', onclick: () => { const R = board.R; if (!R || typeof R.vars[d.fn] !== 'function') return; const v = R.fire(R.vars[d.fn]); R.vars.result = R.vars.pick = v; R.outs.push({ kind: 'log', text: v && v.name ? v.name : Engine.fmt(v), vals: [v && v.name ? v.name : v], line: '' }); state = F.see({ outs: R.outs.map(o => o.text), vals: R.outs.map(o => o.vals[0]), events: [], v: n => R.vars[n] }); const c = board.el[1]; c.append(h('p', { class: 'fresh' }, h('i', {}), h('span', {}, v && v.name ? v.name : Engine.fmt(v)))); c.scrollTop = c.scrollHeight; (state.rare ? Sound.fanfare : Sound.met)(2); } }, d.label)); return box; }
    d.set.forEach(([name, opts]) => {
      const now = board.R ? board.R.vars[name] : null; if (opts.some(([v]) => v === now)) sets[name] = now;
      const seg = h('div', { class: 'seg', role: 'group', 'aria-label': name }, opts.map(([v, t]) => h('button', { type: 'button', 'aria-pressed': String(v === sets[name]), onclick: e => { sets[name] = v; [...seg.children].forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); Sound.tap(); run({ set: { ...sets }, quick: true }); } }, t)));
      box.append(seg);
    });
    return box;
  }
  function picks(s) {
    const mix = dice.mix(s.options.map((t, i) => [t, i]));
    const box = h('div', { class: 'pick', role: 'group', 'aria-label': '보기' }, mix.map(([t, i]) => h('button', { type: 'button', class: 'px', onclick: e => choose(e.currentTarget, i) }, t)));
    const choose = (b, i) => {
      const ok = i === s.pick, mine = step;
      [...box.children].forEach(x => { x.disabled = true; }); b.classList.add('mine'); Sound.tap(); mood = 'work';
      /* 실제로 실행해 보인 다음에 답을 공개한다 */
      step.reveal = () => {
        if (step !== mine) return;
        const first = k >= at, st = Store.d.stats, last = k === total - 1;
        [...box.children].forEach((x, j) => { if (mix[j][1] === s.pick) { x.classList.add('right'); x.append(h('em', {}, ok ? '맞았어요' : '이게 나와요')); } else if (x === b) { x.classList.add('wrong'); x.append(h('em', {}, '내가 고른 답')); } });
        if (first) { st.guess = ok ? st.guess + 1 : 0; st.guessBest = Math.max(st.guessBest, st.guess); at = k + 1; Store.d.at[F.id] = Math.max(Store.d.at[F.id] || 0, at); Pets.gain('mission'); } if (ok) mate.tell('미션을 풀면', s.title); else mate.tell('틀리면', 1);
        mood = ok ? 'happy' : 'idle'; if (ok) Sound.brick(); else Sound.oops();
        Store.attend(); checkBadges(); Store.save(); drawBricks(-1); if (ok) cheer(k, first); else if (first) Fx.brick(b, bricks.children[k]);
        const btn = h('button', { class: 'btn px', type: 'button', onclick: () => last ? complete() : mount(k + 1) }, last ? `${no}층 완공하기` : '다음 미션');
        note.replaceChildren(h('div', { class: 'note px' + (ok ? ' pass' : '') }, h('h2', {}, ok ? '맞았어요.' : '아쉬워요. 그래도 벽돌은 쌓였어요.'), h('p', {}, rich(s.why)), btn));
        reveal(btn);
      };
      run({ drill: true });
    };
    return box;
  }
  function errorNote(e) {
    return h('div', { class: 'note err px' }, h('h2', {}, `${e.line}번째 줄에서 멈췄어요`), h('p', {}, rich(e.ko)), h('p', {}, rich(e.tip)), h('p', { class: 'raw' }, `원래 에러 문구: ${e.name}: ${e.raw}`));
  }
  function complete() {
    const redo = !!Store.floor(F.id), z = Store.zones(), codes = Store.d.code[F.id] || {};
    const lines = Object.values(codes).join('\n').split('\n').filter(x => x.trim() && !x.trim().startsWith('//')).length;
    Store.finish(F, lines); if (!redo) Pets.gain('floor'); if (clean && !redo && !Store.d.seen[F.id]) award('clean');
    const up = Store.zones() > z; if (up) { award('z' + F.zone); if (FLOORS.filter(x => x.zone === F.zone).every(x => Store.floor(x.id).gold)) award('self'); }
    board.stop(); finale(no, { redo, up, lines });
  }
  mount(k);
  return { el, bar: { no, F, bricks, topic: ask ? '주민 의뢰' : F.topic }, leave() { left = true; off(); mate.stop(); board && board.stop(); } };
}

/* 화면 속 비버(주민)의 기분: 글을 쓰면 같이 두드리고, 오래 가만히 있으면 존다 */
function petMood(el, get, set) {
  let typed = 0, seen = Date.now();
  const wake = () => { seen = Date.now(); };
  el.addEventListener('pointermove', wake, { passive: true }); el.addEventListener('pointerdown', wake, { passive: true }); el.addEventListener('scroll', wake, { passive: true }); el.addEventListener('keydown', wake);
  el.addEventListener('input', () => { wake(); typed = seen; if (/hmm|happy/.test(get())) set('idle'); });
  return () => get() !== 'idle' ? get() : Date.now() - typed < 700 ? 'type' : Date.now() - seen > 40000 ? 'sleep' : 'idle';
}

/* 가만히 서 있는 주민 */
function residentCanvas(F) { const [kind] = whoOf(F); if (kind === 'beaver') { const c = canvas(24, 26); Art.face(c, 9, 'idle'); return c; } const c = canvas(14, 16, { class: 'small' }); Art.resident(c, kind, 9, 'idle'); return c; }

/* ── 한 층 완공 ── */
function finale(no, { redo, up, lines }) {
  let joy = 0; const F = FLOORS[no - 1], rec = Store.floor(F.id), draws = [], all = Store.count() === FLOORS.length, next = Store.next();
  const layer = (X, r) => { const { c, draw } = roomCanvas(X, r.s); draws.push(draw); return h('div', { class: 'floor', style: `--band:${BAND[X.zone]}` }, c, h('div', { class: 'band' }, h('b', {}, `${floorNo(X)}층`), X.name)); };
  const below = FLOORS.slice(0, no - 1).filter(X => Store.floor(X.id)).slice(-2).reverse();
  const drop = h('div', { class: 'drop' }, layer(F, rec), ...Array.from({ length: 12 }, (_, i) => h('i', { class: 'dust', style: `left:${4 + i * 8}%;--x:${(i - 6) * 14}px;--y:${-20 - (i * 37) % 50}px` })));
  const land = no < 3 ? canvas(440, 64, { class: 'land' }) : null; if (land) draws.push(t => t % 8 === 0 || !land.dataset.ok ? (land.dataset.ok = 1, Art.ground(land, t, night(), SEASON)) : 0);
  const cards = redo ? [] : F.cards, N = FLOORS[next - 1];
  const close = () => { off(); el.remove(); };
  const toNext = plainBtn => h('button', { class: 'btn px' + (plainBtn ? ' plain' : ''), onclick: () => { close(); all ? go('') : go('floor-' + next); } }, all ? '완성한 탑 보기' : `다음은 ${next}층 ${N ? N.name : ''}`);
  const left = (REQUESTS[F.id] || []).filter((q, i) => !Store.asks(F.id)[i]).length, orders = !redo && left > 0;
  const main = orders ? h('button', { class: 'btn px', onclick: () => { close(); go('ask-' + no); } }, `의뢰 ${left}개 풀기`) : toNext();
  const el = h('div', { class: 'fin', role: 'dialog', 'aria-modal': 'true', 'aria-label': `${no}층 완공` },
    h('div', { class: 'fin-sky' }, h('div', { class: 'tower hit' }, drop, below.map(X => layer(X, Store.floor(X.id)))), land),
    h('section', { class: 'fin-side' },
      h('div', {}, h('h1', {}, redo ? `${no}층 새 단장` : all ? `${no}층, 탑 완공` : F.id === 'f30' ? '30층, 본관 완공' : `${no}층 완공`), h('p', {}, redo ? '새로 쓴 코드로 방이 바뀌었어요.' : all ? '첫 줄부터 여기까지, 모두 직접 쌓아 올렸어요.' : F.id === 'f30' ? '자바스크립트의 기초를 모두 쌓았어요. 이제 구름 위로 탑을 더 올려서 진짜 웹페이지를 만들어요.' : `새 방이 생겼어요.${lines ? ` 이 층에는 내가 쓴 코드 ${lines}줄이 들어갔어요.` : ''}${rec.gold ? ' 정답을 보지 않아서 금별도 받았어요.' : ''}${Town.me() ? ' 마을에 있는 내 탑도 같이 올라가요.' : ''}`)),
      redo ? '' : Guide.keep(F),
      up ? h('div', { class: 'promo px' }, h('span', {}, `${F.zone + 1}구역 ${ZONES[F.zone].name} 완공. 직급이 올랐어요.`), h('strong', {}, `${F.zone ? ZONES[F.zone - 1].rank : '견습'} → ${ZONES[F.zone].rank}`)) : '',
      cards.length ? h('div', {}, h('p', { class: 'label', style: 'margin-bottom:10px' }, `새 카드 ${cards.length}장`), h('div', { class: 'gain' }, cards.map(id => cardEl(id)))) : '',
      h('dl', { class: 'nums' }, [['내 손으로 쓴 코드', `${Store.d.stats.lines}줄`], ['쌓은 층', `${Store.count()} / ${FLOORS.length}`]].map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, b)))),
      orders ? h('div', { class: 'order-in' }, residentCanvas(F), h('div', {}, h('p', { class: 'label' }, `${josaOf(whoOf(F)[1])} 의뢰를 들고 왔어요`), h('p', {}, '방금 배운 것만으로 풀 수 있어요. 이번에는 빈 화면에서 처음부터 직접 써요.'))) : '',
      h('div', { class: 'go' }, main, orders ? toNext(true) : all ? '' : h('button', { class: 'btn plain px', onclick: () => { close(); go(''); } }, '탑 보기'))));
  [...el.querySelector('.fin-side').children].forEach((c, i) => c.style.setProperty('--w', `${1.65 + i * 0.16}s`));
  /* 구역을 끝내면 불꽃놀이, 보통 층은 색종이 */
  if (up && !calm.matches) { const sky = canvas(160, 110, { class: 'boom' }); let t0 = 0; el.firstChild.prepend(sky); draws.push(t => { t0 ||= t + 15; if (t >= t0) Art.firework(sky, t, t0 + Math.floor((t - t0) / 60) * 60); }); }
  el.querySelectorAll('.gain .card').forEach((c, i) => c.style.setProperty('--c', `${2.1 + i * 0.16}s`));
  const off = Ticker.add(t => draws.forEach(f => f(t, t < joy))); joy = Infinity;
  document.body.append(el);
  setTimeout(() => { if (el.isConnected) { const r = el.firstChild.getBoundingClientRect(); [0.25, 0.5, 0.75].forEach((x, i) => setTimeout(() => el.isConnected && Fx.burst([r.x + r.width * x, r.y + r.height * 0.45], 14), i * 180)); } }, 1560);
  if (!calm.matches) setTimeout(Sound.thud, 1480); setTimeout(Sound.fanfare, calm.matches ? 0 : 1800);
  setTimeout(() => el.isConnected && main.focus({ preventScroll: true }), calm.matches ? 0 : 1900);
  finale.close = close;
}

/* ── 의뢰 목록 ── */
function asksView() {
  const open = FLOORS.filter(F => REQUESTS[F.id] && (Store.floor(F.id) || Store.d.set.open)), total = Object.values(REQUESTS).reduce((a, l) => a + l.length, 0), list = h('div', { class: 'orders-list' });
  let pick = '안 푼 것';
  const names = ['안 푼 것', '전체', ...TAGS.map(t => t[0]).filter(t => open.some(F => REQUESTS[F.id].some(q => tagsOf(q).includes(t))))];
  const seg = h('div', { class: 'seg', role: 'group', 'aria-label': '의뢰 고르기' }, names.map(n => h('button', { type: 'button', 'aria-pressed': String(n === pick), onclick: e => { pick = n; [...seg.children].forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); Sound.tap(); draw(); } }, n)));
  const fits = (F, q, i) => pick === '전체' || (pick === '안 푼 것' ? !Store.asks(F.id)[i] : tagsOf(q).includes(pick));
  const shown = () => open.flatMap(F => REQUESTS[F.id].map((q, i) => [F, q, i])).filter(a => fits(...a));
  function draw() {
    list.replaceChildren(...open.map(F => [F, REQUESTS[F.id].map((q, i) => [q, i]).filter(([q, i]) => fits(F, q, i))]).filter(([, l]) => l.length).reverse().map(([F, l]) => h('section', {}, h('header', {}, residentCanvas(F), h('h2', {}, `${floorNo(F)}층 ${F.name}`), h('span', {}, `${whoOf(F)[1]}의 의뢰`)),
      l.map(([q, i]) => h('button', { type: 'button', class: 'order-row' + (Store.asks(F.id)[i] ? ' done' : ''), onclick: () => go(`ask-${floorNo(F)}-${i + 1}`) }, h('i', { class: 'bulb' }), h('b', {}, q.title), h('span', {}, tagsOf(q).slice(0, 3).join(', ')), h('em', {}, Store.asks(F.id)[i] ? '다시 풀기' : '풀기'))))));
    if (!list.firstChild) list.append(h('p', { class: 'lead', style: 'margin-top:24px' }, !open.length ? '아직 들어온 의뢰가 없어요. 1층을 완공하면 첫 의뢰가 들어와요.' : pick === '안 푼 것' ? '들어온 의뢰를 모두 해결했어요. 다음 층을 지으면 새 의뢰가 들어와요.' : '여기에 맞는 의뢰가 아직 없어요.'));
    any.disabled = !shown().length;
  }
  const any = h('button', { class: 'btn px', type: 'button', onclick: () => { const [F, , i] = dice.pick(shown()); go(`ask-${floorNo(F)}-${i + 1}`); } }, '아무거나 하나 풀기');
  draw();
  return { el: h('div', { class: 'page' }, h('div', {}, h('h1', {}, `의뢰 ${Store.solved()} / ${total}`), h('p', { class: 'lead' }, '층을 완공하면 그 층 주민이 의뢰를 들고 와요. 빈 화면에서 처음부터 직접 써요. 외워서 쓰는 시험이 아니니까 카드를 보면서 써도 괜찮아요.'), h('div', { class: 'orders-top' }, any), open.length ? seg : '', list)) };
}

/* ── 카드 ── */
const cardFloor = id => FLOORS.find(F => F.cards.includes(id));
function cardEl(id, asButton) {
  const c = CARDS[id], F = cardFloor(id);
  return h(asButton ? 'button' : 'div', { class: 'card px' + (/^work/.test(id) ? ' gold' : ''), style: `--zc:${BAND[F.zone]}`, onclick: asButton ? () => cardDialog(id) : null }, h('b', {}, c[0]), h('span', {}, c[1]));
}
function cardDialog(id) {
  const c = CARDS[id], F = cardFloor(id), no = floorNo(F), out = h('div', { class: 'console px', hidden: true });
  const plainCode = !c[3] && !['query', 'listen', 'textc'].includes(id); let clock = null;
  const d = dialog(h('p', { class: 'code-name' }, c[0]), h('p', {}, c[1]), paper(c[2], c[3]), out,
    h('div', { class: 'go' }, plainCode ? h('button', { class: 'btn px', onclick: () => { clock && clock.stop(); clock = World.liveClock(); out.hidden = false; out.replaceChildren(); const put = o => { const [k] = kindOf(o.vals[0]); out.append(h('p', { class: k + ' fresh' }, h('i', {}), h('span', {}, o.text))); Sound.out(out.childElementCount); }; World.exec({}, c[2], { clock, onLog: put }); } }, '실행') : null,
      h('button', { class: 'btn plain px', onclick: () => { d.close(); go('floor-' + no); } }, `${no}층에서 다시 보기`), h('button', { class: 'btn plain px', onclick: () => d.close() }, '닫기')));
  d.off = () => clock && clock.stop();
}
function cardsView() {
  const mine = new Set(Store.cards()), total = Object.keys(CARDS).length, deck = h('div', {});
  const draw = q => {
    const t = q.trim().toLowerCase(); deck.replaceChildren();
    ZONES.forEach((z, i) => {
      const ids = FLOORS.filter(F => F.zone === i).flatMap(F => F.cards).filter(id => !t || (mine.has(id) && (CARDS[id][0] + CARDS[id][1] + CARDS[id][2]).toLowerCase().includes(t)));
      if (ids.length) deck.append(h('h2', {}, `${i + 1}구역 ${z.name}`), h('div', { class: 'deck' }, ids.map(id => mine.has(id) ? cardEl(id, true) : h('div', { class: 'card none' }, h('b', {}, `${floorNo(cardFloor(id))}층`), h('span', {}, '아직 못 만난 카드')))));
    });
    if (!deck.firstChild) deck.append(h('p', { class: 'lead', style: 'margin-top:24px' }, '모은 카드 중에는 없어요. 다른 말로 찾아보세요.'));
  };
  draw('');
  return { el: h('div', { class: 'page' }, h('div', {}, h('h1', {}, `카드 ${mine.size} / ${total}`), h('p', { class: 'lead' }, '층을 완공할 때마다 배운 문법이 카드로 모여요. 외우지 말고, 필요할 때 꺼내 보는 나만의 사전으로 쓰세요.'), h('div', { class: 'find' }, h('input', { id: 'find', type: 'search', placeholder: '찾기 (예: 반복, let)', 'aria-label': '카드 찾기', oninput: e => draw(e.target.value) })), deck)) };
}

/* ── 기록 ── */
function recordView() {
  checkBadges(); Login.warm();
  const d = Store.d, s = d.stats, on = new Set(d.days), days = Array.from({ length: 28 }, (_, i) => Date.now() - (27 - i) * 864e5);
  const box = h('textarea', { id: 'moving', 'aria-label': '진도 코드', placeholder: '여기에 진도 코드를 붙여 넣으세요' }), msg = h('p', { role: 'status' });
  const open = h('input', { type: 'checkbox', id: 'open', onchange: e => { d.set.open = e.target.checked; Store.save(); } }); open.checked = d.set.open;
  const wipe = h('button', { class: 'btn plain small px', onclick: () => { const g = dialog(h('h2', {}, '처음부터 다시 할까요?'), h('p', {}, '쌓은 층, 카드, 업적이 모두 사라져요. 지금 기록은 아래 ‘기록 백업’에 복사해 둘게요.'), h('div', { class: 'go' }, h('button', { class: 'btn px', onclick: () => g.close() }, '그대로 두기'), h('button', { class: 'btn plain px', onclick: () => { Store.reset(); g.close(); go(''); } }, '모두 지우기'))); } }, '처음부터 다시');
  return {
    el: h('div', { class: 'page' }, h('div', {}, h('h1', {}, `직급: ${Store.rank()}`), h('p', { class: 'lead' }, '구역을 하나 끝낼 때마다 직급이 올라가요.'), Login.box(), Town.on && (d.set.boss || (d.me || {}).id === Guard.OWNER) ? h('div', { class: 'go' }, h('button', { class: 'btn plain px', type: 'button', onclick: () => go('admin') }, '관리자 화면')) : '',
      h('dl', { class: 'nums big' }, [['쌓은 층', `${Store.count()}층`], ['내 손으로 쓴 코드', `${s.lines}줄`], ['실행한 횟수', `${s.runs}번`], ['고친 에러', `${s.fixed}번`], ['연속 출근', `${Store.streak()}일`]].map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, b)))),
      h('h2', {}, '최근 4주 출근부'), h('ol', { class: 'cal' }, days.map(t => { const k = dayKey(t), x = new Date(t); return h('li', { class: 'stamp' + (on.has(k) ? ' on' : ''), title: `${x.getMonth() + 1}월 ${x.getDate()}일${on.has(k) ? ' 출근' : ''}` }, on.has(k) ? '출' : String(x.getDate())); })),
      h('h2', {}, `업적 ${Object.keys(d.badges).length} / ${BADGES.length}`),
      h('div', { class: 'badges' }, BADGES.map(([id, name, text, icon, prog, secret]) => {
        const got = d.badges[id], c = canvas(9, 9); Art.brush(c.getContext('2d')).icon(icon, 0, 0); const p = !got && prog ? prog(d) : null;
        return h('div', { class: 'badge' + (got ? '' : ' no') }, h('div', { class: 'slot px' }, c), h('div', {}, h('b', {}, !got && secret ? '숨은 업적' : name), h('span', {}, !got && secret ? '우연히 만나게 될 거예요' : text), p ? h('progress', { max: p[1], value: Math.min(p[0], p[1]), 'aria-label': `${p[0]} / ${p[1]}` }) : null));
      })),
      h('h2', {}, '설정'),
      h('div', { class: 'opts' }, h('p', { class: 'label' }, '설명을 얼마나 쉽게 할까요?'), Guide.picker(() => {}, { say: true }), h('label', { class: 'check' }, open, '모든 층 열기. 이미 아는 내용은 건너뛰고 원하는 층부터 할 수 있어요.'),
        h('p', { style: 'margin-top:10px' }, '진도를 다른 기기로 옮기려면 코드를 복사해서 그쪽 칸에 붙여 넣으세요. 마을에 있는 내 탑의 열쇠도 들어 있으니 다른 사람에게는 주지 마세요.'), box,
        h('div', { class: 'go' }, h('button', { class: 'btn plain small px', onclick: async () => { box.value = Store.out(); box.select(); try { await navigator.clipboard.writeText(box.value); msg.textContent = '복사했어요.'; } catch { msg.textContent = '위 칸의 코드를 직접 복사해 주세요.'; } } }, '진도 복사'), h('button', { class: 'btn plain small px', onclick: () => { msg.textContent = Store.paste(box.value) ? '진도를 합쳤어요.' : '알아볼 수 없는 코드예요. 처음부터 끝까지 복사했는지 확인해 주세요.'; } }, '붙여 넣은 진도 합치기'), wipe), msg), h('h2', {}, '복습 설정'), Review.settings(), backupBox()))
  };
}

/* ── 작업실 ── */
const TOYS = [
  ['빈 종이', 0, ''],
  ['구구단', 13, js('const dan = 7;', '', 'for (let i = 1; i <= 9; i++) {', '  console.log(`${dan} x ${i} = ${dan * i}`);', '}')],
  ['별 피라미드', 17, js('const height = 6;', '', 'for (let y = 1; y <= height; y++) {', '  let line = "";', '  for (let x = 0; x < height - y; x++) {', '    line += " ";', '  }', '  for (let x = 0; x < y * 2 - 1; x++) {', '    line += "*";', '  }', '  console.log(line);', '}')],
  ['가위바위보', 27, js('const hands = ["가위", "바위", "보"];', 'const me = "바위";', 'const you = hands[Math.floor(Math.random() * 3)];', '', 'console.log(`나: ${me}, 상대: ${you}`);', '', 'if (me === you) {', '  console.log("비겼어요");', '} else if (', '  (me === "가위" && you === "보") ||', '  (me === "바위" && you === "가위") ||', '  (me === "보" && you === "바위")', ') {', '  console.log("이겼어요");', '} else {', '  console.log("졌어요");', '}')],
  ['로또 번호', 27, js('const picks = [];', '', 'while (picks.length < 6) {', '  const n = Math.floor(Math.random() * 45) + 1;', '  if (!picks.includes(n)) {', '    picks.push(n);', '  }', '}', '', 'picks.sort((a, b) => a - b);', 'console.log(picks);')],
  ['강화 시뮬레이터', 27, js('let level = 0;', 'let tries = 0;', '', '// 단계가 오를수록 성공 확률이 낮아져요', 'while (level < 10) {', '  tries++;', '  const chance = 1 - level * 0.08;', '  if (Math.random() < chance) {', '    level++;', '    console.log(`${level}강 성공`);', '  } else if (level > 0) {', '    level--;', '    console.log(`실패, ${level}강으로`);', '  }', '}', '', 'console.log(`10강까지 ${tries}번 걸렸어요`);')],
  ['초시계', 29, js('let sec = 0;', '', 'const timer = setInterval(() => {', '  sec++;', '  console.log(`${sec}초`);', '  if (sec === 10) {', '    clearInterval(timer);', '  }', '}, 1000);')]
];
function workshopView() {
  const note = h('div', { 'aria-live': 'polite' }), run = () => {
    if (!window.acorn) return; note.replaceChildren(); Store.d.stats.shop++; Store.d.stats.runs++; award('first');
    const R = board.run({}, ed.value); if (R.error) { Store.d.stats.errors++; if (R.error.kind === 'loop') award('loop'); award('error'); } if (R.outs.length >= 50 && !R.error) award('chat'); checkBadges(); Store.save();
  };
  const ed = makeEditor({ value: Store.draft('shop') ?? js('// 마음껏 써 보세요. 망가져도 괜찮아요.', 'let n = 1;', '', 'while (n < 1000) {', '  n = n * 2;', '}', '', 'console.log(n);'), min: 12, onRun: run, onInput: v => { board.playing && board.stop(); ed.clear(); Store.draft('shop', v); } });
  const board = makeBoard({ ed, onDone: R => { const tip = Engine.lint(R)[0]; if (R.error) { Sound.oops(); note.replaceChildren(h('div', { class: 'note err px' }, h('h2', {}, `${R.error.line}번째 줄에서 멈췄어요`), h('p', {}, rich(R.error.ko)), h('p', {}, rich(R.error.tip)), h('p', { class: 'raw' }, `원래 에러 문구: ${R.error.name}: ${R.error.raw}`))); } else if (tip) note.replaceChildren(h('div', { class: 'note px' }, h('p', {}, `${tip.line}번째 줄: `, rich(tip.ko)))); } });
  const slow = h('input', { type: 'checkbox', id: 'slow', onchange: e => { Store.d.set.slow = e.target.checked; Store.save(); } }); slow.checked = Store.d.set.slow;
  return {
    el: h('div', { class: 'shop' }, h('div', {}, h('header', {}, h('h1', {}, '작업실'), h('p', { class: 'lead' }, '미션 없이 자바스크립트를 마음대로 쓰는 곳이에요. 보기 코드를 불러와서 숫자나 글자를 바꿔 보는 것부터 시작해도 좋아요.'), h('div', { style: 'margin-top:16px' }, shopSeg('workshop'))),
      h('section', { class: 'bench' }, h('div', { class: 'seg', role: 'group', 'aria-label': '보기 코드' }, TOYS.map(([name, , code]) => h('button', { type: 'button', onclick: () => { Sound.tap(); ed.value = code; Store.draft('shop', code); board.reset(); note.replaceChildren(); } }, name))), ed.el,
        chipRow(['console.log(|);', 'let ', 'const ', 'if (|) {\n  \n}', 'for (let i = 0; i < |; i++) {\n  \n}', 'function |() {\n  \n}', '`', '${|}', '=>', '{', '}'], ed),
        h('div', { class: 'runbar' }, h('button', { class: 'btn px', type: 'button', onclick: run }, svg('play'), '실행'), h('label', { class: 'check' }, slow, '천천히 보기'), h('span', { class: 'kbd', style: 'color:var(--soft);font-size:14px' }, 'Ctrl + Enter로도 실행돼요')), note),
      h('section', { class: 'result' }, board.el))),
    leave: () => board.stop()
  };
}

/* ── 옥상 오락실: 30층에서 직접 만든 게임 ── */
function gameView() {
  const F = FLOORS.find(x => x.id === 'f30'), last = F.steps.length - 1, src = (Store.d.code[F.id] || {})[last] || F.steps[last].answer, step = { dom: F.dom };
  const room = canvas(Art.W, Art.H), clock = World.liveClock(), nodes = {}; let state = {};
  const msg = h('p', { class: 'msg', 'aria-live': 'polite' });
  for (const [id, s] of Object.entries(F.dom)) nodes[id] = id === 'message' ? msg : s.tag === 'button' ? h('button', { class: `btn px ${id === 'star' ? 'hit-me' : 'plain'}`, type: 'button', onclick: () => { (id === 'star' ? Sound.met : Sound.tap)(dice.int(0, 4)); R.click('#' + id); } }) : h('p', { class: 'score' });
  const paint = e => { const n = nodes[e.id]; if (!n) return; n.textContent = e.textContent; n.style.visibility = e.hidden || !e.textContent ? 'hidden' : ''; if (e.disabled !== undefined && n.tagName === 'BUTTON') n.disabled = e.disabled; for (const p of ['color', 'background', 'backgroundColor', 'fontSize', 'transform', 'rotate', 'scale']) if (e.style[p] !== undefined) n.style[p] = e.style[p]; };
  const sync = () => { const was = state.done; state = F.see({ outs: [], vals: [], events: [], v: () => undefined, dom: Object.fromEntries(Object.entries(R.dom.els).map(([id, e]) => [id, e.textContent])) }); if (state.done && !was) Sound.fanfare(); };
  const R = World.exec(step, src, { clock, onDom: e => { paint(e); } });
  Object.values(R.dom.els).forEach(paint); R.onChange = sync; sync();
  const off = Ticker.add(t => Art.room(room, F.room, F.zone, state, t));
  return {
    el: h('div', { class: 'arcade' }, h('div', {}, room, h('div', { class: 'play' }, nodes.score, nodes.star, nodes.shop, msg), h('div', { class: 'go' }, h('button', { class: 'btn plain small px', onclick: () => render() }, '처음부터 다시'), h('button', { class: 'btn plain small px', onclick: () => go('floor-30') }, '코드 고치러 가기'), h('button', { class: 'btn plain small px', onclick: () => go('') }, '탑으로')))),
    leave() { off(); clock.stop(); }
  };
}

/* ── 길 찾기 ── */
let view = null;
function render() {
  if (finale.close) { finale.close(); finale.close = null; }
  document.querySelectorAll('dialog').forEach(d => d.close()); Guide.shut();
  if (view && view.leave) view.leave();
  const back = /^#back-([a-z0-9]{40})$/.exec(location.hash); if (back) { history.replaceState(null, '', location.pathname + location.search); setTimeout(() => backDialog(back[1]), 300); }
  const pal = /^#friend-([a-z0-9]{16})$/.exec(location.hash); if (pal) { history.replaceState(null, '', location.pathname + location.search); setTimeout(() => People.link(pal[1]), 400); }
  const key = location.hash.slice(1), m = /^floor-(\d+)$/.exec(key), no = m ? +m[1] : 0;
  const a = /^ask-(\d+)(?:-(\d+))?$/.exec(key), askNo = a ? +a[1] : 0, AF = FLOORS[askNo - 1];
  const proj = /^studio-(\w+)$/.exec(key), rm = /^room-(\d+)(-deco)?$/.exec(key);
  if (no >= 1 && no <= FLOORS.length && Store.canOpen(no)) view = (FLOORS[no - 1].web ? webView : lessonView)(no);
  else if (AF && REQUESTS[AF.id] && (Store.floor(AF.id) || Store.d.set.open)) view = (AF.web ? webView : lessonView)(askNo, true, a[2] && REQUESTS[AF.id][a[2] - 1] ? a[2] - 1 : undefined);
  else if (rm && Store.floor((FLOORS[rm[1] - 1] || {}).id)) view = roomView(+rm[1], rm[2] ? 'deco' : 'code');
  else if (key === 'yard') view = yardView();
  else if (key === 'asks') view = asksView();
  else if (key === 'closet') view = closetView();
  else if (key === 'pet') view = PetShow.view();
  else if (key === 'plaza') view = plazaView();
  else if (/^duel(-\w+)?$/.test(key)) view = duelView(key.slice(5));
  else if (/^maze(-\d+)?$/.test(key)) view = mazeView(+key.slice(5) || 0);
  else if (/^arcade(-\w+)?$/.test(key)) view = arcadeView(key.slice(7));
  else if (/^play(-t[a-z0-9]{5}|-solo)?$/.test(key)) view = playView(key.slice(5));
  else if (/^garden(-[a-z0-9]{16})?$/.test(key)) view = gardenView(key.slice(7));
  else if (key === 'town' && Town.on) view = townView();
  else if (/^visit-[a-z0-9]{16}$/.test(key) && Town.on) view = visitView(key.slice(6));
  else if (key === 'cards') view = cardsView();
  else if (key === 'record') view = recordView();
  else if (key === 'admin') view = adminView();
  else if (key === 'workshop') view = workshopView();
  else if (proj && (view = projectView(proj[1]))) { /* 열었다 */ }
  else if (key === 'studio' || proj) view = studioView();
  else if (key === 'check') view = Review.view({ due: true });
  else if (/^review(-\d+)?$/.test(key)) view = Review.view({ only: +key.slice(7) || 0 });
  else if (key === 'game' && Store.floor('f30')) view = gameView();
  else { view = towerView(); if (no) toast(h('b', {}, '아직 공사 전이에요'), h('span', {}, '아래층부터 차례로 올려 주세요.')); }
  drawBar(view.bar ? null : /^studio/.test(key) ? 'workshop' : /^visit-/.test(key) ? 'town' : /^(check|review)/.test(key) ? 'review' : /^(duel|maze|arcade|closet|garden|play)/.test(key) ? 'plaza' : ['asks', 'plaza', 'town', 'cards', 'record', 'workshop'].includes(key) ? key : key === 'admin' ? 'record' : key === 'game' ? null : '', view.bar);
  const song = view.bar ? view.bar.F.zone : FLOORS[Math.min(Store.next(), FLOORS.length) - 1].zone;
  if (view.bar && view.bar.F.music) Music.scene(song, 'off'); // 음악실에서는 학습자의 곡만 들리게
  else if (view.el.classList.contains('arcade') || /^(duel|arcade|play-)/.test(key)) Music.scene(SONGS.length - 1, 'arcade');
  else Music.scene(song, view.bar || /^(workshop|check|review.*|studio-\w+)$/.test(key) ? 'calm' : 'full');
  $('#app').replaceChildren(view.el); if (view.enter) view.enter(); Live.where(/^(floor|ask|room|maze)-\d+/.test(key) ? key.split('-').slice(0, 2).join('-') : key.replace(/-.*/, ''));
}
function start(saved) {
  Backup.first(); // 무엇보다 먼저
  Store.load(saved || {}); Shelf.load(); Pets.start();
  Store.onChange(() => { if (view && !view.bar && !view.keep && !document.querySelector('dialog[open], .fin')) render(); });
  addEventListener('hashchange', render); TouchBar.start();
  new MutationObserver(() => Ticker.poke()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  /* 전에 놀던 사람에게 새로 생긴 것을 한 번만 알려 준다 */
  const NEWS = '2701b'; if (!Store.count()) Store.d.set.saw = NEWS; else if (Store.d.set.saw !== NEWS) setTimeout(() => { if (!view || view.bar || document.querySelector('dialog[open]')) return; Store.d.set.saw = NEWS; Store.save(); notice({ pic: Folk.bust('beaver', null), title: '새로 생긴 것이 있어요', text: '미션을 풀면 함께 자라는 펫, 친구와 같은 문제를 동시에 푸는 코딩 달리기', acts: [['펫 만나기', () => go('pet')], ['나중에', null]], ms: 18000 }); }, 2600);
  render(); Touch.show(); Vault.later(1500); Vault.sync(); if (Town.on) { Guard.start(); setTimeout(Live.start, 1200); } if (Store.count()) Backup.stay();
}
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ d: Store.d, drafts: Store.drafts }));
if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
