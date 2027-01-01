/* ═══════════════════════════════════════════════════════════
   5-11. 광장에 함께 있기
   plaza/{r1~r6}/{번호} = { n 이름, a 동물, f 층, x, y, d 보는 쪽, s 말, e 몸짓, k 말이나 몸짓을 한 횟수, t }
   내 것은 열쇠와 함께 쓰고(PATCH), 남의 것은 흘러오는 대로 받는다(EventSource)
   데이터베이스 규칙에 plaza가 없거나 사람이 꽉 차면 혼자 노는 광장이 된다
   ═══════════════════════════════════════════════════════════ */
const Net = (() => {
  const ROOMS = 6, FULL = 14, STALE = 50000, BEAT = 20000, GAP = 480, NO = 'chagok.noplaza', DO = ['jump', 'dance', 'spin', 'wave', 'sit', ...Plaza.EMOTES];
  let es = null, room = '', all = {}, cb = null, my = null, sent = '', sentAt = 0, timer = 0, beat = 0, skew = 0, busy = false, opening = false;
  const NOW = { '.sv': 'timestamp' }, who = () => Plaza.who(), num = (v, a, b) => clamp(Math.round(Number(v)) || 0, a, b), KINDS = new Set(Town.ANIMALS.map(a => a[0]));
  const neat = (id, v) => ({ id, n: Town.soft(String(v.n ?? '').slice(0, 10)).trim() || '이웃', a: KINDS.has(v.a) ? v.a : 'cat', f: num(v.f, 0, FLOORS.length), x: num(v.x, 0, PlazaMap.W), y: num(v.y, 0, PlazaMap.H), d: num(v.d, 0, 3), s: Plaza.clean(v.s), e: DO.includes(v.e) ? v.e : '', k: num(v.k, 0, 1e9), t: Number(v.t) || 0 });
  const fresh = v => v && typeof v === 'object' && Date.now() + skew - (Number(v.t) || 0) < STALE, others = () => Object.entries(all).filter(([id, v]) => who() && id !== who().id && fresh(v) && !(Store.d.hide || {})[id]);
  const tell = () => { if (cb) cb(others().map(([id, v]) => neat(id, v))); };
  function apply({ path, data }) {
    const k = path.split('/').filter(Boolean); if (!k.length) all = data && typeof data === 'object' ? data : {}; else if (k.length === 1) { if (data === null) delete all[k[0]]; else all[k[0]] = data; } else { const o = all[k[0]] ||= {}; if (data === null) delete o[k[1]]; else o[k[1]] = data; }
    /* 내가 방금 쓴 값이 돌아온 때로 서버 시계와의 차이를 안다 */
    const me = who() && all[who().id]; if (me && me.t && Math.abs(Date.now() - sentAt) < 4000) skew = me.t - Date.now(); tell();
  }
  const merge = ({ path, data }) => { for (const [k, v] of Object.entries(data || {})) apply({ path: path.replace(/\/$/, '') + '/' + k, data: v }); };
  /* 자리가 있는 방을 찾아 들어간다 */
  async function open(onChange) {
    cb = onChange; if (!Town.on || !who() || es || opening || typeof EventSource === 'undefined') return false; try { if (Date.now() - Number(localStorage.getItem(NO) || 0) < 60000) return false; } catch { /* 막힌 곳 */ } opening = true;
    try {
      for (let r = 1; r <= ROOMS; r++) { const o = await Town.call(`plaza/r${r}.json`) || {}; if (!cb) return false; if (Object.values(o).filter(fresh).length < FULL || r === ROOMS) { room = 'r' + r; all = o; break; } }
      const mine = es = new EventSource(`${TOWN_URL}/plaza/${room}.json`); mine.addEventListener('put', e => mine === es && apply(JSON.parse(e.data))); mine.addEventListener('patch', e => mine === es && merge(JSON.parse(e.data))); for (const k of ['cancel', 'auth_revoked']) mine.addEventListener(k, () => mine === es && shut());
      mine.onerror = () => { if (mine === es && mine.readyState === 2) shut(); }; beat = setInterval(() => { tell(); sweep(); if (Date.now() - sentAt > BEAT) flush(true); }, 5000); tell(); flush(true); return true;
    } catch (e) { if (e && e.status === 401) try { localStorage.setItem(NO, String(Date.now())); } catch { /* 막힌 곳 */ } return false; } finally { opening = false; }
  }
  /* 창을 닫지 못하고 사라진 사람의 자리는 누구나 치울 수 있다 (규칙이 90초 지난 것만 허락한다) */
  function sweep() { const old = Object.entries(all).find(([, v]) => v && Date.now() + skew - (Number(v.t) || 0) > 100000); if (old && Math.random() < 0.3) { delete all[old[0]]; Town.call('.json?print=silent', { [`plaza/${room}/${old[0]}`]: null }).catch(() => {}); } }
  async function flush(force) {
    clearTimeout(timer); timer = 0; if (!es || !my || !who()) return; const text = JSON.stringify(my); if (!force && text === sent) return; if (busy || Date.now() - sentAt < GAP) { timer = setTimeout(flush, Math.max(60, GAP - (Date.now() - sentAt)), force); return; } busy = true; sentAt = Date.now();
    try { const m = who(); await Town.keyed({ [`plaza/${room}/${m.id}`]: { n: m.name, a: m.animal, f: Store.count(), ...my, t: NOW } }, 300); sent = text; } catch { timer = setTimeout(flush, 1600, true); } finally { busy = false; if (!timer && JSON.stringify(my) !== sent) timer = setTimeout(flush, GAP); }
  }
  /* 나가기. 창이 닫히는 중이면(fast) 기다리지 않고 바로 보낸다 */
  function shut(bye, fast) {
    const was = !!es, seat = `plaza/${room}/${(who() || {}).id}`; if (es) es.close(); es = null; clearInterval(beat); clearTimeout(timer); timer = 0;
    if (bye && was && who()) (fast ? Town.call('.json?print=silent', { ['keys/' + who().id]: { s: who().key, t: NOW }, [seat]: null }) : Town.keyed({ [seat]: null }, 320)).catch(() => {}); all = {}; sent = ''; tell();
  }
  return {
    get live() { return !!es; }, get room() { return room; }, open,
    /* 지금 자리. 바뀐 것이 있을 때만 보낸다 */
    move(x, y, d) { const o = { ...(my || { s: '', e: '', k: 0 }), x: Math.round(x), y: Math.round(y), d }; if (my && o.x === my.x && o.y === my.y && o.d === my.d) return; my = o; if (!timer) flush(); },
    act({ s = '', e = '' }) { if (!my) return; my = { ...my, s: Plaza.clean(s), e, k: my.k + 1 }; if (!timer) flush(); },
    close(fast) { shut(true, fast); cb = null; my = null; }
  };
})();
