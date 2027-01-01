/* ═══════════════════════════════════════════════════════════
   2-2. 진짜 웹페이지 실행기
   HTML, CSS, JS를 갇힌 iframe에 넣고 진짜 브라우저로 돌린다.
   iframe 안에서는 AGENT가 콘솔, 에러, 데이터 요청을 이쪽에 알려 준다.
   채점은 보이지 않는 iframe을 목표마다 새로 열어서 한다.
   ═══════════════════════════════════════════════════════════ */
const Web = (() => {
  const FILES = ['index.html', 'style.css', 'script.js'], LANG = { 'index.html': 'html', 'style.css': 'css', 'script.js': 'js' };

  /* ── iframe 안에서 도는 일꾼. 글자로 바꿔서 넣으므로 바깥 이름을 쓰면 안 된다 ── */
  function agent(cfg) {
    const W = window, D = document, later = setTimeout.bind(W), logs = [], errors = [];
    const up = m => parent.postMessage({ chagok: cfg.id, ...m }, '*');
    const fmt = (v, top = true, d = 0) => {
      if (typeof v === 'string') return top ? v : JSON.stringify(v);
      if (typeof v === 'function') return 'ƒ ' + (v.name || '이름 없는 함수') + '()';
      if (v === null || typeof v !== 'object') return String(v);
      if (v instanceof Error) return `${v.name}: ${v.message}`;
      if (v instanceof Element) return `<${v.tagName.toLowerCase()}${v.id ? ` id="${v.id}"` : ''}${v.getAttribute('class') ? ` class="${v.getAttribute('class')}"` : ''}>`;
      if (v instanceof Promise) return 'Promise (아직 기다리는 중인 값)';
      if (v instanceof Event) return `${v.type} 이벤트`;
      if (v instanceof Response) return `Response { ok: ${v.ok}, status: ${v.status} }`;
      if (d > 2) return Array.isArray(v) ? '[…]' : '{…}';
      if (Array.isArray(v) || v instanceof NodeList || v instanceof HTMLCollection) return '[' + [...v].slice(0, 60).map(x => fmt(x, false, d + 1)).join(', ') + (v.length > 60 ? ', …' : '') + ']';
      const keys = Object.keys(v); if (!keys.length) return '{}';
      return '{ ' + keys.slice(0, 40).map(k => `${k}: ${fmt(v[k], false, d + 1)}`).join(', ') + ' }';
    };
    const where = stack => { const m = /(script\.js|index\.html):(\d+)/.exec(stack || ''); return m ? { file: m[1], line: +m[2] } : {}; };
    const halt = raw => { const e = new Error(raw); e.name = 'LoopError'; return e; };
    const put = (kind, text, pos) => { const o = { kind, text, ...pos }; logs.push(o); up({ t: 'log', ...o }); };
    for (const [k, kind] of [['log', 'log'], ['info', 'log'], ['debug', 'log'], ['table', 'log'], ['warn', 'warn'], ['error', 'err']]) console[k] = (...a) => { if (logs.length > 1500) throw halt('출력이 너무 많음'); put(kind, a.map(x => fmt(x)).join(' '), where(new Error().stack)); };
    console.clear = () => { logs.length = 0; up({ t: 'clear' }); };

    /* 에러 */
    const fail = (name, raw, pos) => { const e = { name, raw, ...pos }; errors.push(e); up({ t: 'error', ...e }); };
    W.addEventListener('error', e => {
      const el = e.target;
      if (el && el !== W && el.tagName) { const src = el.getAttribute('src') || el.getAttribute('href'); if (src) put('err', `${src.slice(0, 80)} 파일을 찾을 수 없어요 (404)`); return; }
      const x = e.error;
      fail(x && x.name || (/(\w*Error)/.exec(e.message) || [])[1] || 'Error', x && x.message || String(e.message).replace(/^Uncaught (\w+: )?/, ''), { file: /index\.html$/.test(e.filename) ? 'index.html' : 'script.js', line: e.lineno, ...where(x && x.stack) });
    }, true);
    W.addEventListener('unhandledrejection', e => { const r = e.reason; fail(r && r.name || 'Error', r && r.message || String(r), where(r && r.stack)); });

    /* 끝나지 않는 반복을 막는다. 반복문마다 이 함수를 한 번씩 부르게 바꿔 놓았다 */
    let n = 0, t0 = 0;
    W.$$loop = () => {
      if (!t0) { t0 = performance.now(); later(() => { n = 0; t0 = 0; }); }
      if (++n % 500 === 0 && (performance.now() - t0 > 1200 || D.getElementsByTagName('*').length > 12000)) { n = 0; t0 = performance.now(); throw halt('끝나지 않는 반복'); }
    };
    /* script 태그 자리에서 학습자의 코드를 실행한다 */
    const go = (i, at) => {
      const s = cfg.scripts[i]; if (s.broken) return;
      const el = D.createElement('script'); if (s.module) el.type = 'module';
      el.textContent = '\n'.repeat(s.skip) + s.code + '\n//# sourceURL=' + s.file;
      (at && at.parentNode || D.body || D.documentElement).insertBefore(el, at && at.parentNode ? at : null); el.remove();
    };
    const queue = [];
    W.$$run = i => { const at = D.currentScript; if (cfg.scripts[i].defer) queue.push(i); else go(i, at); at.remove(); };
    D.addEventListener('readystatechange', () => { if (D.readyState === 'interactive') queue.splice(0).forEach(i => go(i)); });

    /* 데이터 요청은 바깥 페이지가 대신 받아 온다 */
    const waits = new Map(); let no = 0;
    W.fetch = (url, o) => new Promise((ok, no2) => { const id = ++no; waits.set(id, [ok, no2]); up({ t: 'fetch', id, url: String(url && url.url || url), method: (o && o.method) || 'GET' }); });
    /* 브라우저가 만든 에러는 unhandledrejection으로 안 알려 줘서, 여기서 다시 만들어 던진다 */
    const json = Response.prototype.json; Response.prototype.json = function () { return json.call(this).catch(e => { throw new SyntaxError(e.message); }); };
    /* 저장소 */
    const keep = { ...cfg.store }, store = { getItem: k => Object.hasOwn(keep, k) ? keep[k] : null, setItem: (k, v) => { keep[k] = String(v); up({ t: 'store', keep: { ...keep } }); }, removeItem: k => { delete keep[k]; up({ t: 'store', keep: { ...keep } }); }, clear: () => { for (const k in keep) delete keep[k]; up({ t: 'store', keep: {} }); }, key: i => Object.keys(keep)[i] ?? null, get length() { return Object.keys(keep).length; } };
    for (const k of ['localStorage', 'sessionStorage']) try { Object.defineProperty(W, k, { value: store, configurable: true }); } catch { /* 막힌 브라우저 */ }
    /* 그림 이름을 미리 준비한 그림으로 */
    const pics = cfg.images || {}, pic = v => { const m = /^(?:\.\/)?images\/([\w-]+)\.png$/.exec(String(v)); return m && pics[m[1]] || v; };
    const src = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
    Object.defineProperty(HTMLImageElement.prototype, 'src', { ...src, set(v) { src.set.call(this, pic(v)); } });
    const setAttr = Element.prototype.setAttribute; HTMLImageElement.prototype.setAttribute = function (k, v) { setAttr.call(this, k, k === 'src' ? pic(v) : v); };

    /* 알림 창, 링크, 폼 */
    const over = D.createElement('div'); over.style.cssText = 'all:initial;position:fixed;inset:0;z-index:2147483647;pointer-events:none;font:15px/1.5 system-ui,sans-serif';
    const lay = () => { if (!over.isConnected) D.documentElement.append(over); return over; };
    W.alert = m => { put('log', '알림: ' + fmt(m)); const b = D.createElement('div'); b.style.cssText = 'pointer-events:auto;position:absolute;left:50%;top:16px;transform:translateX(-50%);max-width:86%;background:#fff;color:#222;border:1px solid #999;border-radius:8px;padding:14px 18px;box-shadow:0 6px 24px #0004;display:flex;gap:16px;align-items:center'; b.append(fmt(m)); const x = D.createElement('button'); x.textContent = '확인'; x.style.cssText = 'font:inherit;padding:4px 14px;cursor:pointer'; x.onclick = e => { e.stopPropagation(); b.remove(); }; b.append(x); lay().append(b); };
    W.confirm = () => { put('warn', '미리보기에서는 confirm 창을 열 수 없어서 false를 돌려줬어요.'); return false; };
    W.prompt = () => { put('warn', '미리보기에서는 prompt 창을 열 수 없어서 null을 돌려줬어요. 글자를 받으려면 input 태그를 쓰세요.'); return null; };
    W.addEventListener('click', e => {
      const a = e.target.closest && e.target.closest('a[href]'); if (!a || e.defaultPrevented) return;
      const to = a.getAttribute('href'); e.preventDefault();
      if (to[0] === '#') { const t = to.length > 1 && D.getElementById(decodeURIComponent(to.slice(1))); if (t) t.scrollIntoView({ behavior: 'smooth' }); } else put('log', `링크를 눌렀어요: ${to} (미리보기에서는 이동하지 않아요)`);
    });
    W.addEventListener('submit', e => { if (!e.defaultPrevented) { e.preventDefault(); put('warn', '폼이 전송돼서 진짜 브라우저라면 페이지가 새로 열려요. 막으려면 event.preventDefault()를 쓰세요.'); } });

    /* 상자 보기: 가리킨 요소의 바깥 여백, 테두리, 안쪽 여백을 색으로 칠한다 */
    let looking = false;
    const look = e => {
      if (!looking) return; const el = e.type === 'pointerleave' ? null : D.elementFromPoint(e.clientX, e.clientY); over.querySelectorAll('.b').forEach(x => x.remove()); if (!el || el === D.documentElement) return;
      const r = el.getBoundingClientRect(), s = getComputedStyle(el), v = p => parseFloat(s.getPropertyValue(p)) || 0, side = p => ['top', 'right', 'bottom', 'left'].map(d => v(p.replace('*', d)));
      const m = side('margin-*'), b = side('border-*-width'), p = side('padding-*');
      const ring = (x, y, w, h, [a, c, d, f], col) => { const q = D.createElement('div'); q.className = 'b'; q.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;box-sizing:border-box;border-style:solid;border-color:${col};border-width:${a}px ${c}px ${d}px ${f}px`; lay().append(q); };
      ring(r.x - m[3], r.y - m[0], r.width + m[1] + m[3], r.height + m[0] + m[2], m, 'rgba(255,150,60,.55)'); ring(r.x, r.y, r.width, r.height, b, 'rgba(255,205,60,.75)'); ring(r.x + b[3], r.y + b[0], r.width - b[1] - b[3], r.height - b[0] - b[2], p, 'rgba(90,190,110,.55)');
      const c = D.createElement('div'); c.className = 'b'; c.style.cssText = `position:absolute;left:${r.x + b[3] + p[3]}px;top:${r.y + b[0] + p[0]}px;width:${Math.max(0, r.width - b[1] - b[3] - p[1] - p[3])}px;height:${Math.max(0, r.height - b[0] - b[2] - p[0] - p[2])}px;background:rgba(80,150,240,.45)`;
      const t = D.createElement('div'); t.className = 'b'; const below = r.bottom + 30 < innerHeight; t.style.cssText = `position:absolute;left:${Math.max(4, Math.min(r.x, innerWidth - 230))}px;top:${below ? r.bottom + 4 : Math.max(4, r.y - 30)}px;background:#222;color:#fff;padding:2px 8px;border-radius:4px;white-space:nowrap;font:13px/1.6 ui-monospace,monospace`;
      t.textContent = `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${[...el.classList].map(x => '.' + x).join('')}  ${Math.round(r.width)} × ${Math.round(r.height)}`; lay().append(c, t);
      up({ t: 'looked', tag: el.tagName.toLowerCase(), id: el.id, cls: [...el.classList] });
    };
    W.addEventListener('pointermove', look, true); W.addEventListener('pointerdown', look, true); D.addEventListener('pointerleave', look);

    /* 화면을 탑의 모니터에 그릴 수 있게 상자 목록으로 간추린다 */
    const shot = () => {
      const w = innerWidth, h = innerHeight, out = [], f = x => Math.round(x * 1000) / 1000, solid = c => c && !/^(transparent|rgba\(.*, 0(\.0\d*)?\))$/.test(c);
      const add = (k, r, c) => { if (out.length < 110 && r.width > 1 && r.height > 1 && r.y < h && r.bottom > 0) out.push([k, f(r.x / w), f(r.y / h), f(r.width / w), f(r.height / h), c]); };
      const walk = el => {
        const s = getComputedStyle(el); if (s.display === 'none' || s.visibility === 'hidden' || el === over || el.tagName === 'SCRIPT' || el.tagName === 'STYLE') return;
        const r = el.getBoundingClientRect(); if (el !== D.body && solid(s.backgroundColor)) add('b', r, s.backgroundColor);
        if (parseFloat(s.borderTopWidth) > 0 && s.borderTopStyle !== 'none') add('l', r, s.borderTopColor);
        if (el.tagName === 'IMG') { const name = Object.keys(pics).find(k => pics[k] === el.src); add('i', r, name || ''); return; }
        for (const c of el.childNodes) if (c.nodeType === 1) walk(c); else if (c.nodeType === 3 && c.data.trim()) { const g = D.createRange(); g.selectNodeContents(c); [...g.getClientRects()].slice(0, 5).forEach(x => add('t', x, s.color)); }
      };
      if (D.body) walk(D.body); const a = D.body ? getComputedStyle(D.body).backgroundColor : '', b = getComputedStyle(D.documentElement).backgroundColor;
      return { bg: solid(a) ? a : solid(b) ? b : 'rgb(255, 255, 255)', items: out };
    };

    /* 바깥에서 온 말 */
    W.addEventListener('message', e => {
      if (e.source !== parent || !e.data || !e.data.t) return; const m = e.data; e.stopImmediatePropagation();
      if (m.t === 'fetched') { const w = waits.get(m.id); waits.delete(m.id); if (!w) return; if (m.error) w[1](new TypeError('Failed to fetch')); else w[0](new Response(m.body, { status: m.status, headers: { 'content-type': m.type || 'text/plain' } })); }
      if (m.t === 'inspect') { looking = m.on; over.querySelectorAll('.b').forEach(x => x.remove()); D.documentElement.style.cursor = looking ? 'crosshair' : ''; }
      if (m.t === 'eval') { try { put('back', fmt((0, eval)(m.code), false)); } catch (x) { put('err', `${x.name}: ${x.message}`); } }
      if (m.t === 'shot') up({ t: 'shot', shot: shot() });
    });

    /* 채점 도우미 */
    const wait = ms => new Promise(r => later(r, ms)), one = s => typeof s === 'string' ? D.querySelector(s) : s, near = (a, b, d = 2) => Math.abs(a - b) <= d;
    const q = {
      $: one, $$: s => [...D.querySelectorAll(s)], has: s => !!D.querySelector(s), count: s => D.querySelectorAll(s).length, wait, near,
      text: s => { const e = one(s); return e ? (e.innerText ?? e.textContent).trim().replace(/\s+/g, ' ') : ''; }, texts: s => [...D.querySelectorAll(s)].map(e => q.text(e)),
      css: (s, p) => { const e = one(s); return e ? getComputedStyle(e).getPropertyValue(p) : ''; }, px: (s, p) => parseFloat(q.css(s, p)) || 0, box: s => { const e = one(s); return e ? e.getBoundingClientRect() : { x: 0, y: 0, width: 0, height: 0, right: 0, bottom: 0 }; },
      color: c => { const e = D.createElement('i'); e.style.color = c; D.body.append(e); const v = getComputedStyle(e).color; e.remove(); return v; },
      click: async (s, k = 1) => { for (let i = 0; i < k; i++) { const e = one(s); if (e) e.click(); await wait(12); } }, type: async (s, v) => { const e = one(s); if (!e) return; e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); await wait(12); },
      submit: async s => { const e = one(s); if (e) { const b = e.querySelector('button:not([type=button]),input[type=submit]'); if (b) b.click(); else e.requestSubmit(); } await wait(12); },
      until: async (f, ms = 2200) => { const t = performance.now(); while (performance.now() - t < ms) { try { if (f()) return true; } catch { /* 아직 */ } if (errors.length && !cfg.calm) return false; await wait(25); } return false; },
      logs: () => logs.map(l => l.text), errors: () => errors, title: () => D.title, store, html: cfg.files['index.html'] || '', styles: cfg.files['style.css'] || '', js: cfg.files['script.js'] || '',
      rules: () => [...D.styleSheets].flatMap(s => { const flat = (l, media) => [...l].flatMap(r => r.cssRules && r.media ? flat(r.cssRules, r.media.mediaText) : r.selectorText ? [{ sel: r.selectorText, style: r.style, media }] : []); try { return flat(s.cssRules, ''); } catch { return []; } })
    };
    W.addEventListener('load', async () => {
      up({ t: 'ready', title: D.title, errors: errors.length });
      if (!cfg.check) return;
      /* 느린 기기에서는 이 화면의 크기가 늦게 정해진다. 자리가 잡힌 다음에 재야 맞는 답을 틀렸다고 하지 않는다 */
      const from = performance.now(), laid = () => Math.abs(W.innerWidth - cfg.width) <= 1 && D.documentElement.getBoundingClientRect().width > 0;
      while (!laid() && performance.now() - from < 5000) await wait(20);
      await wait(cfg.check === 'shot' ? 450 : 30); if (errors.length && !cfg.calm) { up({ t: 'result', ok: false, error: errors[0] }); return; }
      try { const v = cfg.check === 'shot' ? shot() : await CHECK(q); up({ t: 'result', ok: v === true, why: typeof v === 'string' ? v : '', shot: cfg.check === 'shot' ? v : null, error: errors[0] && !cfg.calm ? errors[0] : null }); }
      catch (x) { up({ t: 'result', ok: false, why: '', broke: String(x && x.message || x) }); }
    });
  }

  /* ── 코드를 iframe에 넣을 모양으로 ── */
  const attr = (tag, k) => { const m = new RegExp(`\\b${k}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i').exec(tag); return m ? m[1] ?? m[2] ?? m[3] : null; };
  const clean = p => p.trim().replace(/^\.\//, ''), safe = s => s.replace(/<\/(script|style)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');
  function guard(src, module) {
    let ast; try { ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: module ? 'module' : 'script' }); } catch { return src; }
    const put = [];
    Engine.walk(ast, n => { if (/^(For|While|DoWhile|ForOf|ForIn)Statement$/.test(n.type)) { const b = n.body; if (b.type === 'BlockStatement') put.push([b.start + 1, '$$loop();']); else put.push([b.start, '{$$loop();'], [b.end, '}']); } });
    return put.sort((a, b) => b[0] - a[0]).reduce((s, [at, t]) => s.slice(0, at) + t + s.slice(at), src);
  }
  let pictures = null;
  function images() { return pictures ||= Art.pictures(); }
  const swapPics = s => s.replace(/(["'(])(?:\.\/)?images\/([\w-]+)\.png(?=["')])/g, (a, q, k) => images()[k] ? q + images()[k] : a);

  function build(files, cfg, check) {
    const scripts = [], notes = [], src = files['index.html'] || '';
    let html = src.replace(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi, (all, at, body, pos) => {
      const from = attr(at, 'src'), module = /module/i.test(attr(at, 'type') || ''), type = attr(at, 'type');
      if (type && !module && !/javascript/i.test(type)) return all;
      let file = 'index.html', code = body, skip = src.slice(0, pos + all.indexOf('>') + 1).split('\n').length - 1;
      if (from != null) {
        if (/^https?:|^\/\//.test(from)) { notes.push(`${from} 는 바깥 주소라서 여기서는 불러올 수 없어요.`); return ''; }
        file = clean(from); skip = 0; if (!(file in files)) { notes.push(`${from} 파일을 찾을 수 없어요 (404)`); return ''; } code = files[file];
      }
      const bad = Engine.syntax(code, module); scripts.push({ file, skip, module, broken: !!bad, bad: bad && { ...bad, file, line: bad.line + skip }, defer: from != null && /\bdefer\b/i.test(at), code: bad ? '' : guard(code, module) });
      return `<script>$$run(${scripts.length - 1})<\/script>`;
    });
    html = html.replace(/<link\b[^>]*>/gi, tag => {
      if (!/stylesheet/i.test(attr(tag, 'rel') || '')) return tag; const to = attr(tag, 'href'); if (to == null) return '';
      if (/^https:/.test(to)) return tag; const k = clean(to); if (!(k in files)) { notes.push(`${to} 파일을 찾을 수 없어요 (404)`); return ''; }
      return `<style>${safe(swapPics(files[k]))}</style>`;
    });
    const boot = `<script>{const CHECK=${check && check !== 'shot' ? check.toString() : 'null'};(${agent.toString()})(${JSON.stringify({ ...cfg, files, scripts, images: images(), check: check === 'shot' ? 'shot' : !!check }).replace(/</g, '\\u003c')});document.currentScript.remove()}`.replace(/<\/(script)/gi, '<\\/$1') + '<\/script>';
    const top = /^\s*<!doctype[^>]*>/i.exec(html), cut = top ? top[0].length : 0;
    return { doc: (top ? top[0] : '<!DOCTYPE html>') + boot + swapPics(html.slice(cut)), notes, bad: (scripts.find(s => s.bad) || {}).bad || null };
  }

  /* ── iframe 만들고 이야기 나누기 ── */
  const live = new Map(); let serial = 0;
  addEventListener('message', e => { const m = e.data, f = m && live.get(m.chagok); if (f && f.el.contentWindow === e.source) { if (m.t === 'fetch') relay(f, m); else f.on(m); } });
  /* 파일 하나로 묶은 판에는 데이터가 페이지 안에 들어 있다 (build.js가 넣는다) */
  async function read(path) {
    const packed = window.CHAGOK_DATA;
    if (packed) return path in packed ? { ok: true, status: 200, body: packed[path], type: 'application/json' } : { ok: false, status: 404, body: '파일을 찾을 수 없어요', type: 'text/plain' };
    const r = await fetch(path); return { ok: r.ok, status: r.status, body: await r.text(), type: r.headers.get('content-type') };
  }
  async function relay(f, m) {
    const send = o => { if (f.el.contentWindow) f.el.contentWindow.postMessage({ t: 'fetched', id: m.id, ...o }, '*'); }, net = f.net || {}, path = clean(m.url);
    f.on({ t: 'net', url: m.url });
    if (net.wait) await new Promise(r => setTimeout(r, net.wait));
    if (net.down) return send({ error: true });
    if (path in f.files) return send({ status: 200, body: f.files[path] });
    if (!/^[\w-]+(\/[\w-]+)*\.\w+$/.test(path)) { f.on({ t: 'log', kind: 'warn', text: '이 연습장에서는 바깥 주소로 보내는 요청이 막혀 있어요. 내려받은 프로젝트에서는 쓸 수 있어요.' }); return send({ error: true }); }
    try { const r = await read(path); send({ status: net.status || r.status, body: r.body, type: r.type }); } catch { send({ error: true }); }
  }
  function open(files, opt, on, check) {
    const id = 'f' + ++serial, el = document.createElement('iframe'), { doc, notes, bad } = build(files, { id, store: opt.store || {}, calm: opt.calm, width: opt.width }, check);
    el.setAttribute('sandbox', 'allow-scripts allow-forms'); el.title = opt.title || '미리보기'; el.srcdoc = doc;
    live.set(id, { el, on, files, net: opt.net }); queueMicrotask(() => { notes.forEach(text => on({ t: 'log', kind: 'err', text })); if (bad) on({ t: 'error', ...bad }); });
    return { el, bad, send: m => el.contentWindow && el.contentWindow.postMessage(m, '*'), close() { live.delete(id); el.remove(); } };
  }
  /* 목표 하나를 채점한다. 화면 크기는 800×440 */
  function check(files, goal, opt = {}) {
    return new Promise(done => {
      let timer = 0; const width = goal.width || 800, limit = () => { clearTimeout(timer); timer = setTimeout(() => end({ ok: false, why: '확인하는 데 너무 오래 걸려서 멈췄어요. 끝나지 않는 코드가 있는지 살펴보세요.' }), 12000); };
      const f = open(files, { calm: goal.calm, store: goal.store, net: goal.net, width, title: '채점용' }, m => { if (m.t === 'ready') limit(); if (m.t === 'result') end(m); }, goal.ok || 'shot');
      const end = r => { clearTimeout(timer); f.close(); done(r); }; limit();
      f.el.setAttribute('aria-hidden', 'true'); f.el.tabIndex = -1; f.el.className = 'grader'; f.el.style.width = width + 'px'; f.el.style.height = '440px';
      if (f.bad && !goal.calm) { end({ ok: false, error: f.bad }); return; } document.body.append(f.el);
    });
  }
  const shot = (files, store) => check(files, { calm: true, store }).then(r => r.shot);

  /* ── 브라우저가 낸 에러를 한국어로 ── */
  function explain(e) {
    if (e.ko) return e; const r = e.raw || '', q = s => `[[${s}]]`, out = (ko, tip) => ({ ...e, ko, tip }); let m;
    if (e.name === 'LoopError') return out('끝나지 않는 반복이라서 제가 멈췄어요.', '반복할 때마다 조건이 false에 가까워지는지 확인해 보세요.');
    if ((m = /^(.+) is not defined/.exec(r) || /Can't find variable: (\S+)/.exec(r))) return out(`${q(m[1])}${World.josa(m[1], '이라는', '라는')} 이름을 찾을 수 없어요.`, '철자와 대문자를 확인해 보세요. 만들기 전에 먼저 쓴 건 아닌지도 살펴보세요.');
    if ((m = /^Cannot (?:read|set) properties of (null|undefined) \((?:reading|setting) '(.+?)'\)/.exec(r))) return m[1] === 'null'
      ? out(`찾은 요소가 없는데(${q('null')}) ${q(m[2])}${World.josa(m[2], '을', '를')} 쓰려고 했어요.`, `${q('querySelector')}에 쓴 이름이 HTML의 id나 class와 똑같은지 확인하세요. script 태그가 body 맨 아래에 있는지도 보세요.`)
      : out(`값이 없는데(${q('undefined')}) ${q(m[2])}${World.josa(m[2], '을', '를')} 꺼내려고 했어요.`, '점 앞에 있는 이름에 정말 값이 들어 있는지 [[console.log()]]로 확인해 보세요. [[await]]를 빠뜨려도 이렇게 돼요.');
    if (/is null$|null is not an object/.test(r)) return out('찾은 요소가 없는데 무언가를 하려고 했어요.', '[[querySelector]]에 쓴 이름이 HTML의 id나 class와 똑같은지 확인하세요.');
    if (/is undefined$|undefined is not an object/.test(r)) return out('값이 없는데 그 안을 꺼내려고 했어요.', '점 앞에 있는 이름에 값이 들어 있는지 확인해 보세요.');
    if ((m = /^(.+?) is not a function/.exec(r))) return out(`${q(m[1])}${World.josa(m[1], '은', '는')} 함수가 아니라서 부를 수 없어요.`, '이름의 철자를 확인해 보세요. [[await]]를 빠뜨려서 아직 값이 오지 않았을 수도 있어요.');
    if (/Assignment to constant|invalid assignment to const|readonly property/.test(r)) return out('잠긴 상자([[const]])에 새 값을 담으려고 했어요.', '값이 바뀌어야 하면 [[let]]으로 만드세요.');
    if (/Failed to fetch|NetworkError|Load failed/.test(r)) return out('데이터를 받아 오지 못했어요.', '주소를 확인하세요. 실패했을 때 할 일은 [[try { } catch { }]]로 정해 둘 수 있어요.');
    if (/is not valid JSON|JSON/.test(r)) return out('받은 글이 JSON 모양이 아니라서 읽을 수 없어요.', '없는 주소를 부르면 데이터 대신 안내 글이 와요. 파일 이름이 맞는지 확인해 보세요.');
    if (/not valid selector/.test(r)) return out('[[querySelector]]에 쓴 이름표가 잘못됐어요.', 'id는 [[#이름]], class는 [[.이름]]으로 써요.');
    if ((m = /^(.+?) is not iterable/.exec(r))) return out(`${q(m[1])}에서 하나씩 꺼낼 수가 없어요. 배열이 아니에요.`, '[[await]]를 빠뜨려서 아직 도착하지 않은 값일 수 있어요. [[console.log()]]로 무엇이 들었는지 확인해 보세요.');
    if (/is not of type 'Node'/.test(r)) return out('화면에 붙일 수 있는 건 요소뿐이에요.', '[[createElement]]로 만든 요소를 넣었는지 확인해 보세요.');
    return out('실행하다가 멈췄어요.', '아래 영어 문구를 그대로 검색하면 같은 에러를 만난 사람들의 글을 찾을 수 있어요.');
  }

  /* ── 여러 파일을 zip 하나로 (압축 없이 묶기만 한다) ── */
  const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  function zip(entries) {
    const enc = new TextEncoder(), parts = [], dir = []; let at = 0;
    const num = (...a) => { const b = []; for (const [v, n] of a) for (let i = 0; i < n; i++) b.push((v >>> (8 * i)) & 255); return new Uint8Array(b); }, d = new Date(), time = d.getHours() << 11 | d.getMinutes() << 5 | d.getSeconds() >> 1, day = d.getFullYear() - 1980 << 9 | d.getMonth() + 1 << 5 | d.getDate();
    for (const [name, data] of entries) {
      const n = enc.encode(name), x = typeof data === 'string' ? enc.encode(data) : data; let c = 0xffffffff; for (const b of x) c = CRC[(c ^ b) & 255] ^ (c >>> 8); c = (c ^ 0xffffffff) >>> 0;
      const info = [[20, 2], [0x0800, 2], [0, 2], [time, 2], [day, 2], [c, 4], [x.length, 4], [x.length, 4], [n.length, 2], [0, 2]];
      parts.push(num([0x04034b50, 4], ...info), n, x); dir.push(num([0x02014b50, 4], [20, 2], ...info, [0, 2], [0, 2], [0, 2], [0, 4], [at, 4]), n); at += 30 + n.length + x.length;
    }
    const size = dir.reduce((a, b) => a + b.length, 0);
    return new Blob([...parts, ...dir, num([0x06054b50, 4], [0, 2], [0, 2], [entries.length, 2], [entries.length, 2], [size, 4], [at, 4], [0, 2])], { type: 'application/zip' });
  }
  /* 내려받을 꾸러미: 학습자의 파일과, 코드에서 쓴 그림과 데이터 */
  async function bundle(files) {
    const all = Object.values(files).join('\n'), list = Object.entries(files);
    for (const [k, url] of Object.entries(images())) if (all.includes(`images/${k}.png`) || (/images\/\$\{/.test(all))) list.push([`images/${k}.png`, Uint8Array.from(atob(url.split(',')[1]), c => c.charCodeAt(0))]);
    for (const k of new Set([...all.matchAll(/data\/([\w-]+\.json)/g)].map(m => m[1]))) try { const r = await read('data/' + k); if (r.ok) list.push(['data/' + k, r.body]); } catch { /* 없는 파일은 빼고 묶는다 */ }
    return zip(list);
  }
  return { FILES, LANG, open, check, shot, explain, zip, bundle, images, build };
})();
