/* 시험용 가짜 실시간 서버: Firebase 웹 SDK가 쓰는 웹소켓 말(5판)을 알아듣고, 규칙은 fake-town.js와 같은 데이터베이스로 따진다
   store = { update(경로, 값, uid) → 허락?, read(경로, uid) → 허락?, at(경로) → 값 } */
const fs = require('fs'), path = require('path'), SDK = path.join(__dirname, '../node_modules/firebase');
const clean = p => '/' + String(p).split('/').filter(Boolean).join('/'), under = (a, b) => a === b || b === '/' || a.startsWith(b + '/');
/* 로그인 표에서 누구인지 읽는다 (auth-stub.js가 만든 것) */
const who = c => { try { return JSON.parse(Buffer.from(String(c).split('.')[1], 'base64url')).sub || null; } catch { return null; } };
exports.make = store => {
  const all = new Set();
  /* 바뀐 자리를 듣고 있는 모두에게 알린다 */
  const tell = paths => { for (const s of all) for (const w of paths.map(clean)) for (const l of s.listens) { if (under(w, l)) s.data(w); else if (under(l, w)) s.data(l); } };
  /* host: 다시 이을 때 찾아올 주소. 진짜 서버도 첫인사에서 알려 준다 */
  function open(send, host = 'coding-577c0-default-rtdb.firebaseio.com') {
    const s = { listens: new Set(), uid: null, alive: true, data(p) { s.send({ t: 'd', d: { a: 'd', b: { p: p.slice(1), d: store.at(p) } } }); }, send(o) { if (!s.alive) return; const t = JSON.stringify(o); if (t.length < 15000) { send(t); return; } const n = Math.ceil(t.length / 15000); send(String(n)); for (let i = 0; i < n; i++) send(t.slice(i * 15000, (i + 1) * 15000)); } }; let parts = 0, buf = '';
    all.add(s); s.send({ t: 'c', d: { t: 'h', d: { ts: Date.now(), v: '5', h: host, s: 'S' + Math.random().toString(36).slice(2) } } });
    const ok = (r, v = '') => s.send({ t: 'd', d: { r, b: { s: 'ok', d: v } } }), no = r => s.send({ t: 'd', d: { r, b: { s: 'permission_denied', d: 'Permission denied' } } });
    const write = (p, v, merge) => { const P = clean(p), body = merge ? v : null, paths = merge ? Object.keys(v).map(k => clean(P + '/' + k)) : [P], done = merge ? store.update(P, body, s.uid) : P === '/' ? false : store.update('/', { [P.slice(1)]: v }, s.uid); if (done) tell(paths); return done; };
    s.hear = text => {
      if (/^\d+$/.test(text) && !parts) { if (text !== '0') parts = +text; return; } if (parts) { buf += text; if (--parts) return; text = buf; buf = ''; } let m; try { m = JSON.parse(text); } catch { return; } if (m.t !== 'd') return; const { r, a, b } = m.d;
      if (a === 'q') { const P = clean(b.p); if (!store.read(P, s.uid)) { no(r); return; } s.data(P); s.listens.add(P); ok(r, {}); } else if (a === 'n') { s.listens.delete(clean(b.p)); ok(r); } else if (a === 'g') { const P = clean(b.p); if (store.read(P, s.uid)) ok(r, store.at(P)); else no(r); }
      else if (a === 'p' || a === 'm') { if (write(b.p, b.d, a === 'm')) ok(r); else no(r); } /* 진짜 서버는 끊길 때 할 일을 맡길 때 시각(.sv)을 풀지 않고 규칙을 따져서, 우리 규칙으로는 모두 막힌다 (test/real.html로 확인) */ else if (a === 'o' || a === 'om') no(r); else if (a === 'oc') ok(r); else if (a === 'unauth') { s.uid = null; ok(r, {}); } else if (a === 'auth') { s.uid = who(b.cred); ok(r, { auth: { uid: s.uid } }); } else ok(r, {});
    };
    s.close = () => { s.alive = false; all.delete(s); }; return s;
  }
  return {
    all, tell, get count() { return all.size; },
    /* 모두 끊기 (인터넷이 잠깐 끊긴 것처럼) */
    cut() { for (const s of [...all]) { s.close(); s.end && s.end(); } },
    /* 크롬: Playwright가 웹소켓과 SDK 파일을 가로챈다 */
    async on(ctx) {
      await ctx.route('https://www.gstatic.com/firebasejs/**', r => r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(path.join(SDK, path.basename(new URL(r.request().url()).pathname))) }));
      if (ctx.routeWebSocket) await ctx.routeWebSocket(/firebaseio\.com\/\.ws/, ws => { const s = open(t => ws.send(t)); s.end = () => ws.close(); /* 보내자마자 끊으면 진짜 서버처럼 그 말은 버려진다 */ ws.onMessage(m => setTimeout(() => s.alive && s.hear(String(m)), 12)); ws.onClose(() => s.close()); }); else ctx.socket = open;
    }
  };
};
