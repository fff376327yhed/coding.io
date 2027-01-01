/* ═══════════════════════════════════════════════════════════
   5-8. 걸어 다니기: 광장과 술래잡기가 같이 쓴다
   Folk       위에서 내려다본 주민 그림 (네 방향, 두 걸음)
   makePad    방향키와 WASD, 휴대폰의 둥근 막대
   makeGround 부딪히기와 길 찾기
   makeStage  주민을 따라가는 화면
   ═══════════════════════════════════════════════════════════ */
const Folk = (() => {
  const K = '#2b2a3d', DOWN = 0, UP = 1, LEFT = 2, RIGHT = 3;
  /* 광장에서 쓰는 작은 비버. 나머지 동물은 방에서 쓰는 그림(Art.BODY)을 그대로 쓴다 */
  const BEAVER = ['...hhhhhh...', '..hHHhhhhh..', '.GGGGGGGGGG.', '.bbbbbbbbbb.', 'bbbkbbbbkbbb', 'bbbkbbbbkbbb', 'bplllkklllpb', '.bbllwwllbb.', '.vvbbbbbbvv.', '.bvvlllllvb.', '.bbvllllvbb.', '..bbllllbb..', '..dd....dd..'];
  const BINK = { h: '#ffd400', H: '#fff0a0', G: '#dba400', b: '#a4683d', l: '#e9c194', d: '#6b4026', v: '#f26b2e', k: K, w: '#ffffff', p: '#ee9a86', T: '#6b4026' };
  const TAIL = { cat: [[9, 6, 'd'], [10, 5, 'dd'], [11, 5, 'dd']], rabbit: [[10, 5, 'll'], [11, 5, 'll']], bear: [[11, 5, 'dd']], dog: [[9, 6, 'd'], [10, 5, 'dd']], fox: [[9, 4, 'dddd'], [10, 4, 'dlld'], [11, 5, 'll']], penguin: [[11, 5, 'dd']], chick: [[11, 5, 'dd']], duck: [[10, 4, 'dddd'], [11, 5, 'dd']], pig: [[10, 6, 'e'], [11, 5, 'e']], beaver: [[9, 4, 'TTTT'], [10, 4, 'TTTT'], [11, 5, 'TT']] };
  const FACE = /[kplow]/, body = kind => kind === 'beaver' ? [BEAVER, BINK] : (([rows, p]) => [rows, { b: p[0], d: p[1], l: p[2], e: p[3], p: '#f48fa5', k: K, o: '#f58a2c', w: '#fff' }])(Art.BODY[kind] || Art.BODY.cat);
  const last = 12, put = (row, x, s) => row.slice(0, x) + s + row.slice(x + s.length);
  /* 뒷모습: 얼굴과 배를 지우고 꼬리를 단다. 옆모습: 얼굴을 가는 쪽으로 민다 */
  const back = (rows, kind) => { const out = rows.map((r, j) => j === last ? r : r.replace(/[kplow]/g, 'b').replace(/e/g, j > 3 ? 'b' : 'd')); for (const [j, x, s] of TAIL[kind] || []) out[j] = put(out[j], x, s); return out; };
  const side = (rows, kind) => rows.map((r, j) => { if (j === last || (kind === 'frog' && j < 3)) return r; const base = [...r].map(c => FACE.test(c) ? 'b' : c), out = [...base]; [...r].forEach((c, i) => { if (FACE.test(c) && base[i + 2] && base[i + 2] !== '.') out[i + 2] = c; }); return out.join(''); });
  const legs = (rows, step) => { if (!step) return rows; const out = [...rows], segs = [...out[last].matchAll(/[^.]+/g)], s = segs[step === 1 ? 0 : segs.length - 1]; if (s) out[last] = put(out[last], s.index, '.'.repeat(s[0].length)); return out; };
  const cache = new Map();
  /* 16×17 그림 한 장. 발끝 가운데가 (8, 15) */
  function sprite(kind, dir = 0, step = 0, tint = '') {
    const key = [kind, dir, step, tint].join(); if (cache.has(key)) return cache.get(key);
    const [front, ink] = body(kind), rows = legs(dir === UP ? back(front, kind) : dir === DOWN ? front : side(front, kind), step), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 16; c.height = 17;
    const at = (i, j) => { const r = rows[j] || '', k = dir === LEFT ? r.length - 1 - i : i; return r[k] && r[k] !== '.' ? r[k] : ''; };
    for (let j = -1; j < 14; j++) for (let i = -1; i < 13; i++) { const v = at(i, j); if (v) { g.fillStyle = ink[v] || ink.b; g.fillRect(i + 2, j + 2, 1, 1); } else if (at(i - 1, j) || at(i + 1, j) || at(i, j - 1) || at(i, j + 1)) { g.fillStyle = 'rgba(43,42,61,0.72)'; g.fillRect(i + 2, j + 2, 1, 1); } }
    if (tint) { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.5; g.fillStyle = tint; g.fillRect(0, 0, 16, 17); } cache.set(key, c); return c;
  }
  /* 차림새까지 입은 그림. 24×32칸이고 발끝 가운데가 (12, 29) */
  const BARE = ['............', '..bb....bb..', '.bbbbbbbbbb.', '.bbbbbbbbbb.'];
  function full(kind, dir = 0, step = 0, tint = '', look = null) {
    const key = [kind, dir, step, tint, Look.key(look)].join('|'); if (cache.has(key)) return cache.get(key); if (cache.size > 900) cache.clear();
    const [front, ink0] = body(kind), base = look && (look.hat || look.art) && kind === 'beaver' ? [...BARE, ...front.slice(4)] : front, ink = Look.furInk(ink0, look && look.fur), at = dir === LEFT ? RIGHT : dir, rows = legs(at === UP ? back(base, kind) : at === DOWN ? base : side(base, kind), step);
    const grid = Array.from({ length: 32 }, () => Array(24).fill('')); rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.') grid[j + 16][i + 6] = ink[ch] || ink.b; })); if (look) Look.dress(grid, kind, at, look); if (dir === LEFT) grid.forEach(r => r.reverse());
    const c = document.createElement('canvas'), g = c.getContext('2d'), on = (i, j) => grid[j] && grid[j][i]; c.width = 24; c.height = 32;
    for (let j = 0; j < 32; j++) for (let i = 0; i < 24; i++) { const v = grid[j][i]; if (v) { g.fillStyle = v; g.fillRect(i, j, 1, 1); } else if (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1)) { g.fillStyle = 'rgba(43,42,61,0.72)'; g.fillRect(i, j, 1, 1); } }
    if (tint) { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.5; g.fillStyle = tint; g.fillRect(0, 0, 24, 32); } cache.set(key, c); return c;
  }
  /* q: 도트 하나를 몇으로 쪼개어 놓을 수 있는지 (화면이 촘촘할수록 부드럽게 움직인다). b는 이미 만들어 둔 붓 */
  function draw(g, kind, x, y, { dir = 0, step = 0, up = 0, tint = '', shadow = true, alpha = 1, look = null, q = 1, t = 0, b = null } = {}) {
    const o = g.globalAlpha, U = Math.round(up); g.save(); g.translate(Math.round(x * q) / q, Math.round(y * q) / q);
    if (shadow) { g.fillStyle = 'rgba(20,22,46,0.24)'; g.fillRect(-4, -1, 8, 2); g.fillRect(-5, 0, 10, 1); } g.globalAlpha = o * alpha;
    if (!look) g.drawImage(sprite(kind, dir, step, tint), -8, -15 - U); else { const w = look.hand || look.hat === '프로펠러모자' ? b || Art.brush(g, t) : null; if (w && dir === UP) Look.held(w, look, 0, 0, dir, t, U); g.drawImage(full(kind, dir, step, tint, look), -12, -29 - U); if (w && dir !== UP) Look.held(w, look, 0, 0, dir, t, U); if (w) Look.prop(w, look, kind, 0, 0, dir, t, U); }
    g.restore(); g.globalAlpha = o;
  }
  /* 목록에 쓰는 그림: 모자까지 보이게 위를 넉넉히 둔다 */
  function bust(kind, look, dir = 0) { if (!look) return still(kind, dir); const c = canvas(24, 27, { class: 'folk bust' }), g = c.getContext('2d'); g.translate(12, 25); draw(g, kind, 0, 0, { dir, look, shadow: false, t: 8 }); return c; }
  /* 창이나 카드에 쓰는 한 장짜리 그림 */
  const still = (kind, dir = 0, tint) => { const c = canvas(16, 17, { class: 'folk' }); c.getContext('2d').drawImage(sprite(kind, dir, 0, tint), 0, 0); return c; };
  return { DOWN, UP, LEFT, RIGHT, sprite, full, draw, still, bust, face: (dx, dy, was = 0) => !dx && !dy ? was : Math.abs(dx) > Math.abs(dy) * 0.9 ? (dx < 0 ? LEFT : RIGHT) : dy < 0 ? UP : DOWN };
})();

/* ── 조작: 키보드, 손가락, 마우스, 게임패드 ── */
/* 손가락으로 쓰는 기기인지. 처음에 몰랐어도 화면을 한 번 만지면 막대가 나온다 */
const Touch = (() => {
  const root = document.documentElement, show = () => { const k = (Store.d.set || {}).stick; root.classList.toggle('touch', k === 'on' || (k !== 'off' && seen)); }; let seen = matchMedia('(any-pointer: coarse)').matches;
  addEventListener('pointerdown', e => { if (!seen && e.pointerType !== 'mouse') { seen = true; show(); } }, true);
  return { show, get on() { return root.classList.contains('touch'); }, buzz(ms = 8) { if (Store.d.set.buzz !== false && navigator.vibrate) try { navigator.vibrate(ms); } catch { /* 못 떠는 기기 */ } } };
})();
/* zone: 이 안을 끌면 그 자리에 막대가 생기고, 톡 누르면 onTap, 마우스로 누르고 있으면 그쪽으로 걷는다. from(): 내 자리가 화면의 어디인지 */
function makePad({ onAct = () => {}, onKey = () => {}, onTap = null, zone = null, from = null, label = '하기', more = [] } = {}) {
  const set = Store.d.set, keys = new Set(), CODE = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' }; let sx = 0, sy = 0, hard = false, shift = false, grab = null, base = null, tap = null, mouse = null, gp = null, was = [];
  const busy = () => { const a = document.activeElement; return (a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable)) || !!document.querySelector('dialog[open], .drawer'); };
  const down = e => {
    shift = e.shiftKey; if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing || busy()) return; const k = CODE[e.code];
    if (k) { e.preventDefault(); keys.add(k); onKey('move'); return; }
    if (/^(Space|Enter|NumpadEnter|KeyE)$/.test(e.code)) { if (e.code !== 'KeyE' && e.target.closest && e.target.closest('button, a, summary, [role=button]')) return; e.preventDefault(); if (!e.repeat) onAct(e.code); return; }
    onKey(e.code, e);
  }, up = e => { shift = e.shiftKey; const k = CODE[e.code]; if (k) keys.delete(k); }, drop = () => { keys.clear(); sx = sy = 0; hard = shift = false; mouse = null; };
  addEventListener('keydown', down); addEventListener('keyup', up); addEventListener('blur', drop);
  const knob = h('i', {}), stick = h('div', { class: 'stick' + (set.stickSize ? ' ' + set.stickSize : '') + (set.lefty ? ' lefty' : ''), 'aria-hidden': 'true' }, knob), press = f => e => { e.preventDefault(); Touch.buzz(); f(e); };
  /* 단추는 손가락이 닿는 순간 눌린다. 키보드와 읽어 주는 기계를 위해 click도 받는다 */
  const key = (at, f, ...kids) => { let hot = 0; return h('button', { type: 'button', ...at, onpointerdown: e => { if (e.pointerType === 'mouse') return; hot = Date.now(); press(f)(e); }, onclick: e => { if (Date.now() - hot < 700) return; f(e); } }, ...kids); };
  const act = key({ class: 'act px' }, () => onAct('button'), label), extra = h('div', { class: 'pad-more' + (set.lefty ? ' lefty' : '') }, more.map(([name, pic, f]) => key({ class: 'px', 'aria-label': name, title: name }, f, pic))); if (set.lefty) act.classList.add('lefty');
  const R = () => stick.offsetWidth / 2 || 58, rest = () => { grab = null; base = null; sx = sy = 0; hard = false; knob.style.transform = ''; stick.style.cssText = ''; stick.classList.remove('on', 'float'); };
  const aim = (x, y) => {
    const r = R(); let dx = x - base[0], dy = y - base[1], m = Math.hypot(dx, dy); /* 손가락이 멀어지면 막대가 따라온다 */ if (m > r * 1.3 && stick.classList.contains('float')) { const k = (m - r * 1.3) / m; base = [base[0] + dx * k, base[1] + dy * k]; place(); dx = x - base[0]; dy = y - base[1]; m = Math.hypot(dx, dy); }
    const k = Math.min(1, m / r), a = m ? dx / m : 0, b = m ? dy / m : 0, v = k < 0.16 ? 0 : 0.35 + 0.65 * Math.min(1, (k - 0.16) / 0.6); sx = a * v; sy = b * v; hard = m > r * 0.97; stick.classList.toggle('hard', hard); knob.style.transform = `translate(${a * k * r * 0.62}px, ${b * k * r * 0.62}px)`;
  };
  function place() { const p = stick.offsetParent, q = p ? p.getBoundingClientRect() : { left: 0, top: 0 }, r = R(); stick.style.cssText = `left:${base[0] - q.left - r}px;top:${base[1] - q.top - r}px;right:auto;bottom:auto`; }
  const take = (e, at, float) => { const a = document.activeElement; if (a && a !== document.body && /^(INPUT|TEXTAREA)$/.test(a.tagName)) a.blur(); grab = e.pointerId; base = at; stick.classList.add('on'); stick.classList.toggle('float', !!float); if (float) place(); Touch.buzz(6); aim(e.clientX, e.clientY); onKey('move'); };
  const moved = e => { if (e.pointerId === grab) { aim(e.clientX, e.clientY); return; } if (tap && e.pointerId === tap.id) { if (grab === null && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 10) { const at = [tap.x, tap.y]; tap = null; take(e, at, true); } return; } if (mouse && e.pointerId === mouse.id) { mouse.x = e.clientX; mouse.y = e.clientY; } };
  const ended = e => { if (e.pointerId === grab) { rest(); return; } if (tap && e.pointerId === tap.id) { const t = tap; tap = null; if (e.type === 'pointerup' && Date.now() - t.at < 450 && onTap) onTap(e); } if (mouse && e.pointerId === mouse.id) mouse = null; };
  const watch = el => { el.addEventListener('pointermove', moved); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(k, ended); }, hold = (el, e) => { try { el.setPointerCapture(e.pointerId); } catch { /* 시험에서 만든 손가락 */ } };
  stick.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); hold(stick, e); const r = stick.getBoundingClientRect(); take(e, [r.left + r.width / 2, r.top + r.height / 2]); }); watch(stick);
  if (zone) { zone.addEventListener('pointerdown', e => { if (e.button) return; hold(zone, e); if (e.pointerType === 'mouse') { if (onTap) onTap(e); if (from) mouse = { id: e.pointerId, x: e.clientX, y: e.clientY, at: Date.now(), X: e.clientX, Y: e.clientY }; return; } e.preventDefault(); if (!tap) tap = { id: e.pointerId, x: e.clientX, y: e.clientY, at: Date.now() }; }); watch(zone); }
  return {
    stick, act, more: extra, drop,
    /* 한 장면마다 한 번 부른다: 게임패드의 단추를 읽는다 */
    poll() { const g = navigator.getGamepads && document.hasFocus() ? [...navigator.getGamepads()].find(x => x && x.connected) : null; gp = null; if (!g || busy()) { was = []; return; } const b = i => !!(g.buttons[i] && g.buttons[i].pressed), ax = i => Math.abs(g.axes[i] || 0) > 0.2 ? g.axes[i] : 0; gp = [ax(0) || (b(15) ? 1 : 0) - (b(14) ? 1 : 0), ax(1) || (b(13) ? 1 : 0) - (b(12) ? 1 : 0), b(5) || b(7)]; if (b(0) && !was[0]) onAct('button'); [[1, 'jump'], [2, 'KeyF'], [3, 'KeyQ']].forEach(([i, k]) => { if (b(i) && !was[i]) onKey(k, { preventDefault() {} }); }); was = [0, 1, 2, 3].map(b); },
    /* 지금 가려는 쪽. 길이는 1을 넘지 않는다 */
    get dir() {
      if (sx || sy) return [sx, sy]; if (gp && (gp[0] || gp[1])) { const m = Math.hypot(gp[0], gp[1]), k = m > 1 ? 1 / m : 1; return [gp[0] * k, gp[1] * k]; }
      if (mouse && from && Date.now() - mouse.at > 240 && (Math.hypot(mouse.x - mouse.X, mouse.y - mouse.Y) > 6 || mouse.go)) { mouse.go = true; const r = zone.getBoundingClientRect(), [x, y] = from(), dx = mouse.x - r.left - x, dy = mouse.y - r.top - y, m = Math.hypot(dx, dy); return m < 14 ? [0, 0] : [dx / m, dy / m]; }
      const x = (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0), y = (keys.has('d') ? 1 : 0) - (keys.has('u') ? 1 : 0); return x && y ? [x * 0.72, y * 0.72] : [x, y];
    },
    get run() { return shift || hard || !!(gp && gp[2]); }, get held() { return !!(mouse && mouse.go) || grab !== null; },
    stop() { removeEventListener('keydown', down); removeEventListener('keyup', up); removeEventListener('blur', drop); }
  };
}
/* 걸음에 살짝 탄력을 준다: 금방 빨라지고 부드럽게 멈춘다 */
const makeGlide = () => { let vx = 0, vy = 0; return { stop() { vx = vy = 0; }, get v() { return [vx, vy]; }, to(dx, dy, speed, dt) { const on = dx || dy, k = 1 - Math.exp(-dt / (on ? 48 : 62)); vx += (dx * speed - vx) * k; vy += (dy * speed - vy) * k; if (!on && Math.hypot(vx, vy) < 7) vx = vy = 0; return [vx * dt / 1000, vy * dt / 1000]; } }; };

/* ── 땅: solids는 [x, y, 너비, 높이] 또는 { e: [가운데 x, y, 반지름 x, y] } ── */
function makeGround(W, H, solids, edge = 8) {
  const CELL = 8, cols = Math.ceil(W / CELL), rows = Math.ceil(H / CELL), FX = 5, FY = 5;
  /* but: 막힌 곳 안에서도 지나갈 수 있는 자리 (연못 위의 부두) */
  const hit = (s, x0, y0, x1, y1) => s.but && x0 >= s.but[0] && x1 <= s.but[0] + s.but[2] && y0 >= s.but[1] && y1 <= s.but[1] + s.but[3] ? false : s.e ? (() => { const [cx, cy, rx, ry] = s.e, px = clamp(cx, x0, x1), py = clamp(cy, y0, y1); return ((px - cx) / rx) ** 2 + ((py - cy) / ry) ** 2 < 1; })() : x1 > s[0] && x0 < s[0] + s[2] && y1 > s[1] && y0 < s[1] + s[3];
  /* 걸을 때는 발 크기를 아주 조금 줄여서, 길 찾기가 알려 준 벽 옆자리에서 걸리지 않게 한다 */
  const test = (x, y, e) => x - FX + e >= edge && x + FX - e <= W - edge && y - FY + e >= edge && y - e <= H - edge && !solids.some(s => hit(s, x - FX + e, y - FY + e, x + FX - e, y - e)), free = (x, y) => test(x, y, 0.4);
  let open = null; const mid = i => i * CELL + CELL / 2, cell = (x, y) => clamp(Math.floor(y / CELL), 0, rows - 1) * cols + clamp(Math.floor(x / CELL), 0, cols - 1), map = () => open ||= Array.from({ length: cols * rows }, (_, i) => test(mid(i % cols), mid(Math.floor(i / cols)) + 2, 0));
  const clear = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4); for (let i = 1; i <= n; i++) if (!test(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, 0.2)) return false; return true; };
  return {
    W, H, free,
    /* 벽에 닿으면 미끄러진다 */
    slide(x, y, dx, dy) { if (free(x + dx, y + dy)) return [x + dx, y + dy]; if (dx && free(x + dx, y)) return [x + dx, y]; if (dy && free(x, y + dy)) return [x, y + dy]; /* 모서리는 살짝 돌아간다 */ if (dx && !dy) for (const s of [-1, 1]) if (free(x + dx, y + s * 5) && free(x, y + s)) return [x, y + s * Math.abs(dx)]; if (dy && !dx) for (const s of [-1, 1]) if (free(x + s * 5, y + dy) && free(x + s, y)) return [x + s * Math.abs(dy), y]; return [x, y]; },
    /* 가까운 빈자리 */
    near(x, y) { if (free(x, y)) return [x, y]; for (let r = 4; r < 120; r += 4) for (let a = 0; a < 16; a++) { const p = [x + Math.cos(a * Math.PI / 8) * r, y + Math.sin(a * Math.PI / 8) * r]; if (free(...p)) return p; } return [x, y]; },
    /* 넓이 우선으로 길을 찾고, 곧장 갈 수 있는 곳은 질러간다 */
    path(from, to) {
      const m = map(), goal = this.near(...to), s = cell(...from), center = i => [mid(i % cols), mid(Math.floor(i / cols)) + 2], prev = new Int32Array(cols * rows).fill(-1), q = [s]; prev[s] = s; if (clear(from, goal)) return [goal];
      /* 칸 한가운데가 막힌 구석이면 바로 옆의 빈 칸까지 간 다음 들어간다 */
      let e = cell(...goal); if (!m[e]) { let most = 1e9, pick = -1; for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const x = e % cols + dx, y = Math.floor(e / cols) + dy, j = y * cols + x; if (x < 0 || y < 0 || x >= cols || y >= rows || !m[j]) continue; const d = Math.hypot(center(j)[0] - goal[0], center(j)[1] - goal[1]) + (clear(center(j), goal) ? 0 : 60); if (d < most) { most = d; pick = j; } } if (pick < 0) return []; e = pick; }
      for (let k = 0; k < q.length && prev[e] < 0; k++) { const i = q[k], x = i % cols, y = Math.floor(i / cols); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const X = x + dx, Y = y + dy, j = Y * cols + X; if (X < 0 || Y < 0 || X >= cols || Y >= rows || prev[j] >= 0 || !m[j] || (dx && dy && (!m[y * cols + X] || !m[Y * cols + x]))) continue; prev[j] = i; q.push(j); } }
      if (prev[e] < 0) return []; const pts = [goal]; for (let i = e; i !== s; i = prev[i]) pts.unshift(center(i));
      const out = []; let at = from; for (let i = 0; i < pts.length;) { let j = Math.min(pts.length - 1, i + 24); while (j > i && !clear(at, pts[j])) j--; out.push(pts[j]); at = pts[j]; i = j + 1; } return out;
    }
  };
}

/* 느린 기기에서는 도트를 덜 쪼갠다. 한번 느리다고 알면 다음 화면에서도 그대로 간다 */
const Ease = { cap: 5, late: 0, avg: 16, at: 0, feel(dt, S) { if (document.hidden || dt > 400) return; this.avg += (Math.min(dt, 120) - this.avg) * 0.06; this.at += dt; if (this.at > 900 && this.avg > 23 && this.cap > 1) { this.cap = S.q > 3 ? 3 : S.q > 2 ? 2 : 1; this.at = 0; this.avg = 16; S.fit(); } } };
/* ── 주민을 따라가는 화면 ──
   도트 하나는 언제나 기기의 점 s개로 딱 떨어지고(z는 CSS 픽셀로 잰 크기), 그 도트를 q로 쪼갠 만큼씩 부드럽게 움직인다 */
function makeStage(W, H, { near = [330, 205], most = 5, least = 2, zoom = false } = {}) {
  const c = canvas(10, 10, { class: 'world' }), box = h('div', { class: 'world-box' }, c); let z = 3, q = 3, vw = 10, vh = 10, cx = 0, cy = 0, bw = 10, bh = 10, set = false, mag = zoom ? clamp(Number(Store.d.set.zoom) || 1, 0.7, 1.9) : 1;
  const fit = () => {
    const w = box.clientWidth, hh = box.clientHeight, D = window.devicePixelRatio || 1; if (!w || !hh) return; bw = w; bh = hh; const want = clamp(Math.min(w / near[0], hh / near[1]), least, most) * mag * D;
    const list = [2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 16, 20].sort((a, b) => Math.abs(a - want) - Math.abs(b - want)); let s = 4; q = 0;
    for (const k of list) { const area = (w * D / k) * (hh * D / k); const d = [5, 4, 3, 2, 1].find(x => x <= Ease.cap && k % x === 0 && area * x * x < 2.6e6 && (x > 1 || Ease.cap < 2)); if (d) { s = k; q = d; break; } } if (!q) { s = list[0]; q = 1; }
    z = s / D; vw = Math.ceil(w / z) + 1; vh = Math.ceil(hh / z) + 1; c.width = vw * q; c.height = vh * q; c.style.width = vw * z + 'px'; c.style.height = vh * z + 'px';
  };
  const ro = new ResizeObserver(fit); ro.observe(box);
  const want = (v, size, full) => full <= size ? (full - size) / 2 : clamp(v - size / 2, 0, full - size), snap = v => Math.round(v * q) / q;
  return {
    box, c, fit, get z() { return z; }, get q() { return q; }, get x() { return snap(cx); }, get y() { return snap(cy); }, get w() { return vw; }, get h() { return vh; }, get bw() { return bw; }, get bh() { return bh; }, get mag() { return mag; },
    /* 화면을 비우고 카메라 자리에 맞춘다. 그다음부터는 땅의 자리 그대로 그리면 된다 */
    begin(color, dx = 0, dy = 0) { const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = color; g.fillRect(0, 0, c.width, c.height); g.setTransform(q, 0, 0, q, -Math.round(cx * q) + dx * q, -Math.round(cy * q) + dy * q); return g; },
    look(x, y, dt = 16, lag = 110) { const vis = bw / z, vih = bh / z, tx = want(x, vis, W), ty = want(y, vih, H), k = set ? 1 - Math.exp(-dt / lag) : 1; cx += (tx - cx) * k; cy += (ty - cy) * k; if (Math.abs(tx - cx) < 0.06) cx = tx; if (Math.abs(ty - cy) < 0.06) cy = ty; set = true; },
    zoomBy(k) { if (!zoom) return; mag = clamp(mag * k, 0.7, 1.9); Store.d.set.zoom = Math.round(mag * 100) / 100; Store.keep(); fit(); }, jump() { set = false; },
    sees: (x, y, pad = 40) => x > cx - pad && x < cx + vw + pad && y > cy - pad && y < cy + vh + pad,
    toWorld(e) { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / z + this.x, (e.clientY - r.top) / z + this.y]; }, toBox(x, y) { return [(x - this.x) * z, (y - this.y) * z]; },
    stop() { ro.disconnect(); }
  };
}
if (typeof module !== 'undefined') module.exports = { makeGround };
