const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const css = () => ['ibm-plex-sans-kr/400', 'ibm-plex-sans-kr/600', 'ibm-plex-sans-kr/700', 'ibm-plex-mono/400', 'ibm-plex-mono/600'].map(f => { const d = f.split('/')[0]; return fs.readFileSync(path.join(root, 'node_modules/@fontsource', f + '.css'), 'utf8').replace(/url\(\.\/files/g, `url(http://127.0.0.1:8123/source/node_modules/@fontsource/${d}/files`); }).join('\n');
const chrome = async ({ w = 1366, h = 768, dark = false, save = null, hash = '', mobile = false, calm = false, dpr = 1, ua = undefined, before = null } = {}) => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const c = await b.newContext({ viewport: { width: w, height: h }, colorScheme: dark ? 'dark' : 'light', hasTouch: mobile, isMobile: mobile, deviceScaleFactor: dpr, reducedMotion: calm ? 'reduce' : 'no-preference', locale: 'ko-KR', timezoneId: 'Asia/Seoul', userAgent: ua });
  await c.route(/fonts\.googleapis\.com/, r => r.fulfill({ contentType: 'text/css', headers: { 'access-control-allow-origin': '*' }, body: css() }));
  await c.route(/cdn\.jsdelivr\.net\/npm\/(acorn|galmuri)@[^/]+\/(.+)/, r => { const m = /npm\/(acorn|galmuri)@[^/]+\/(.+)/.exec(r.request().url()); r.fulfill({ headers: { 'access-control-allow-origin': '*' }, contentType: m[1] === 'acorn' ? 'text/javascript' : 'font/woff2', body: fs.readFileSync(path.join(root, 'node_modules', m[1], m[2])) }); });
  /* 시험이 진짜 데이터베이스를 건드리지 못하게 막는다. 가짜 마을(fake-town.js)을 쓰는 시험은 before에서 다시 연다 */
  await c.route('https://coding-577c0-default-rtdb.firebaseio.com/**', r => r.fulfill({ status: 401, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: '{"error":"Permission denied"}' }));
  /* 실시간 연결에 쓰는 SDK도 기본으로는 막는다. 가짜 마을을 쓰는 시험만 연다 */
  await c.route('https://www.gstatic.com/firebasejs/**', r => r.abort('failed'));
  await c.routeWebSocket(/firebaseio/, ws => ws.close());
  if (before) await before(c);
  const p = await c.newPage(); p.errors = [];
  /* CHAGOK_SLOW=6 처럼 주면 CPU가 그만큼 느린 기기에서 여는 것처럼 시험한다 */
  const slow = +process.env.CHAGOK_SLOW || 1; if (slow > 1) { const cdp = await c.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: slow }); p.setDefaultTimeout(30000 * slow); }
  p.on('pageerror', e => { p.errors.push(e.message); console.log('pageerror', e.message, (e.stack || '').split('\n')[1] || ''); });
  p.on('console', m => { if (/error|warning/.test(m.type()) && !/favicon|404|status of 401|net::ERR_FAILED|FIREBASE WARNING/.test(m.text())) { p.errors.push(m.text()); console.log(m.type(), m.text()); } });
  if (save) await p.addInitScript(s => { try { if (!localStorage.getItem('chagok.v1')) localStorage.setItem('chagok.v1', s); } catch { /* 갇힌 iframe */ } }, JSON.stringify(save));
  await p.goto((process.env.CHAGOK_URL || 'http://127.0.0.1:8123/index.html') + (hash ? '#' + hash : ''));
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
  p.done = () => b.close(); return p;
};
/* CHAGOK_WEBKIT=1 이면 사파리와 같은 엔진에서 연다 */
exports.open = o => process.env.CHAGOK_WEBKIT ? require('./wk.js').open({ css, ...o }) : chrome(o);
/* n층까지 지은 저장 기록 */
exports.saved = (n, over = {}) => {
  globalThis.acorn = require('acorn'); globalThis.Engine = require('../src/engine.js'); globalThis.World = require('../src/world.js');
  const { FLOORS } = require('../src/lessons.js'), d = { v: 1, epoch: 0, floors: {}, at: {}, code: {}, keep: {}, seen: {}, badges: { first: 1, error: 1 }, days: [], stats: { runs: 64, errors: 11, fixed: 9, lines: 143, guess: 2, guessBest: 4, repaired: 1, shop: 3, rewind: 8 }, set: { sound: false, slow: false, open: false, nofest: true, saw: '2701b' } };
  const day = t => { const x = new Date(t); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
  [0, 1, 2, 4, 5, 8].forEach(k => d.days.push(day(Date.now() - k * 864e5)));
  FLOORS.slice(0, n).forEach((F, i) => {
    d.code[F.id] = {}; let s = {};
    F.steps.forEach((st, k) => { const a = st.kind === 'order' ? st.lines.join('\n') : st.answer; if (a) d.code[F.id][k] = a; if (st.keep) { const R = World.exec({ ...st, dom: st.dom || F.dom, music: F.music }, a); const S = { outs: R.texts, vals: R.outs.map(o => o.vals[0]), events: R.events, v: x => R.vars[x], dom: R.dom ? Object.fromEntries(Object.entries(R.dom.els).map(([id, e]) => [id, e.textContent])) : null }; s = typeof st.keep === 'function' ? st.keep(S, R) : F.see(S); } });
    d.at[F.id] = F.steps.length; d.keep[F.id] = JSON.parse(JSON.stringify(s)); d.floors[F.id] = { t: Date.now() - (n - i) * 36e5, gold: i % 3 !== 1, s: d.keep[F.id], box: 0, due: Date.now() + (over.due && over.due.includes(i + 1) ? -1 : 1) * 864e5, lines: 6 };
  });
  return Object.assign(d, over.d || {});
};
