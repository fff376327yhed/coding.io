/* 시험용 가짜 마을: town-rules.json의 규칙을 targaryen으로 그대로 따져서 허락하거나 막는다 */
const T = require('targaryen'), fs = require('fs'), path = require('path'), /* CHAGOK_RULES=다른 규칙 파일: 서버가 아직 옛 규칙일 때도 나머지가 도는지 본다 */ rules = JSON.parse(fs.readFileSync(process.env.CHAGOK_RULES || path.join(__dirname, '../town-rules.json'), 'utf8')), { saved } = require('./pw.js');
exports.make = (seed, change = r => r) => {
  let db = T.database(change(JSON.parse(JSON.stringify(rules))), seed, Date.now()); const log = []; let fail = false;
  const at = (v, path) => path.split('/').filter(Boolean).reduce((a, k) => a == null ? null : a[k] ?? null, v);
  const raw = () => { const v = db.root.$value ? db.root.$value() : db.snapshot('/').val(); return v || {}; };
  /* 실시간 연결도 같은 데이터베이스를 쓴다 */
  const as = uid => uid ? db.as({ uid }) : db, live = require('./fake-live.js').make({
    at: p => { const v = at(raw(), p); return v === undefined ? null : v; }, read: (p, uid) => as(uid).read(p, { now: Date.now() }).allowed,
    update(p, body, uid) { const res = as(uid).update(p, body, Date.now()); log.push(`WS ${Object.keys(body).map(k => k + (body[k] === null ? '(지움)' : '')).join(' ')} ${res.allowed}`); if (res.allowed) db = res.newDatabase.as(null); else log.push(res.info.split('\n').slice(-12).join('\n')); return res.allowed; }
  });
  return {
    log, raw, live, set fail(v) { fail = v; }, peek: p => at(raw(), p), put(body) { db = T.database(change(JSON.parse(JSON.stringify(rules))), Object.entries(body).reduce((o, [p, v]) => { const k = p.split('/'), last = k.pop(); let q = o; for (const x of k) q = q[x] ||= {}; if (v === null) delete q[last]; else q[last] = v; return o; }, JSON.parse(JSON.stringify(raw()))), Date.now()); live.tell(Object.keys(body)); },
    async on(ctx, old) {
      if (!old) await live.on(ctx);
      await ctx.route('https://coding-577c0-default-rtdb.firebaseio.com/**', async r => {
        const q = r.request(), u = new URL(q.url()), key = u.pathname.replace(/\.json$/, '') || '/', now = Date.now(), H = { 'access-control-allow-origin': '*', 'content-type': 'application/json' };
        if (fail) { await r.abort('failed'); return; }
        if (q.method() === 'GET') { const ok = db.read(key, { now }).allowed; let v = at(raw(), key); if (u.searchParams.get('orderBy') === '"t"' && v) v = Object.fromEntries(Object.entries(v).sort((a, b) => a[1].t - b[1].t).slice(-Number(u.searchParams.get('limitToLast')))); log.push(`GET ${key} ${ok}`);
          /* 흘려보내기(EventSource): 지금 모습을 한 번 주고 끊으면 브라우저가 곧 다시 잇는다 */
          if (/event-stream/.test((await q.allHeaders()).accept || '')) { await r.fulfill({ status: ok ? 200 : 401, headers: { ...H, 'content-type': 'text/event-stream' }, body: ok ? `retry: 200\nevent: put\ndata: ${JSON.stringify({ path: '/', data: v })}\n\n` : '{}' }); return; }
          await r.fulfill({ status: ok ? 200 : 401, headers: H, body: ok ? JSON.stringify(v) : '{"error":"Permission denied"}' }); return; }
        const body = JSON.parse(q.postData()), res = db.update(key, body, now); log.push(`PATCH ${Object.keys(body).map(k => k + (body[k] === null ? '(지움)' : '')).join(' ')} ${res.allowed} ${q.postData().length}자`); if (res.allowed) { db = res.newDatabase; live.tell(Object.keys(body).map(k => key + '/' + k)); } else log.push(res.info.split('\n').slice(-12).join('\n'));
        await r.fulfill({ status: res.allowed ? (u.searchParams.get('print') === 'silent' ? 204 : 200) : 401, headers: H, body: res.allowed ? '' : '{"error":"Permission denied"}' });
      });
    }
  };
};
const page = (bg, c) => ({ shot: { bg, items: [['b', 0.05, 0.05, 0.9, 0.2, c], ['t', 0.1, 0.1, 0.5, 0.1, '#ffffff'], ['i', 0.1, 0.35, 0.22, 0.4, 'beaver'], ['t', 0.4, 0.38, 0.4, 0.08, '#2b2a3d'], ['t', 0.4, 0.52, 0.5, 0.08, '#2b2a3d'], ['b', 0.4, 0.7, 0.25, 0.14, c]] } });
exports.neighbor = (name, animal, n, ago, web = 0) => {
  const d = saved(Math.min(n, 30)), s = {}, q = {}, g = []; Object.entries(d.floors).forEach(([id, r], i) => { s[id] = r.s; if (i % 3) q[id] = i % 3; if (r.gold) g.push(i + 1); });
  for (let i = 31; i <= 30 + web; i++) s['f' + i] = page(['#fff3dc', '#cfe6ff', '#1c2760', '#e9f5ea'][i % 4], ['#e5533f', '#2f5cb0', '#ffd400'][i % 3]);
  return [{ n: name, a: animal, f: Math.min(n, 30) + web, q: n * 2, g: g.length, d: Math.ceil(n / 2), p: Math.round((Math.min(n, 30) + web) * 4.1), t: Date.now() - ago * 60000 }, JSON.stringify({ s, q, g })];
};
