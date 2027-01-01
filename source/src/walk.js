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
  function draw(g, kind, x, y, { dir = 0, step = 0, up = 0, tint = '', shadow = true, alpha = 1 } = {}) { const X = Math.round(x) - 8, Y = Math.round(y) - 15 - Math.round(up); if (shadow) { g.fillStyle = 'rgba(20,22,46,0.24)'; g.fillRect(X + 4, Math.round(y) - 1, 8, 2); g.fillRect(X + 3, Math.round(y), 10, 1); } const o = g.globalAlpha; g.globalAlpha = o * alpha; g.drawImage(sprite(kind, dir, step, tint), X, Y); g.globalAlpha = o; }
  /* 창이나 카드에 쓰는 한 장짜리 그림 */
  const still = (kind, dir = 0, tint) => { const c = canvas(16, 17, { class: 'folk' }); c.getContext('2d').drawImage(sprite(kind, dir, 0, tint), 0, 0); return c; };
  return { DOWN, UP, LEFT, RIGHT, sprite, draw, still, face: (dx, dy, was = 0) => !dx && !dy ? was : Math.abs(dx) > Math.abs(dy) * 0.9 ? (dx < 0 ? LEFT : RIGHT) : dy < 0 ? UP : DOWN };
})();

/* ── 조작: 키보드와 둥근 막대 ── */
function makePad({ onAct = () => {}, onKey = () => {}, label = '하기' } = {}) {
  const keys = new Set(), CODE = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' }; let sx = 0, sy = 0, grab = null;
  const busy = () => { const a = document.activeElement; return (a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable)) || !!document.querySelector('dialog[open], .drawer'); };
  const down = e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing || busy()) return; const k = CODE[e.code];
    if (k) { e.preventDefault(); keys.add(k); onKey('move'); return; }
    if (/^(Space|Enter|NumpadEnter|KeyE)$/.test(e.code)) { if (e.code !== 'KeyE' && e.target.closest && e.target.closest('button, a, summary, [role=button]')) return; e.preventDefault(); if (!e.repeat) onAct(); return; }
    onKey(e.code, e);
  }, up = e => { const k = CODE[e.code]; if (k) keys.delete(k); }, drop = () => { keys.clear(); sx = sy = 0; };
  addEventListener('keydown', down); addEventListener('keyup', up); addEventListener('blur', drop);
  const knob = h('i', {}), stick = h('div', { class: 'stick', 'aria-hidden': 'true' }, knob), act = h('button', { class: 'act px', type: 'button', onclick: () => onAct() }, label);
  const aim = e => { const r = stick.getBoundingClientRect(), R = r.width / 2, dx = (e.clientX - r.left - R) / R, dy = (e.clientY - r.top - R) / R, m = Math.hypot(dx, dy), k = m > 1 ? 1 / m : 1; sx = dx * k; sy = dy * k; knob.style.transform = `translate(${sx * R * 0.62}px, ${sy * R * 0.62}px)`; if (m < 0.22) sx = sy = 0; };
  const let0 = e => { if (e.pointerId !== grab) return; grab = null; sx = sy = 0; knob.style.transform = ''; stick.classList.remove('on'); };
  stick.addEventListener('pointerdown', e => { e.preventDefault(); if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); grab = e.pointerId; stick.setPointerCapture(e.pointerId); stick.classList.add('on'); aim(e); onKey('move'); });
  stick.addEventListener('pointermove', e => { if (e.pointerId === grab) aim(e); }); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) stick.addEventListener(k, let0);
  return {
    stick, act, drop,
    /* 지금 가려는 쪽. 길이는 1을 넘지 않는다 */
    get dir() { if (sx || sy) return [sx, sy]; const x = (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0), y = (keys.has('d') ? 1 : 0) - (keys.has('u') ? 1 : 0); return x && y ? [x * 0.72, y * 0.72] : [x, y]; },
    stop() { removeEventListener('keydown', down); removeEventListener('keyup', up); removeEventListener('blur', drop); }
  };
}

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

/* ── 주민을 따라가는 화면. 도트 하나가 화면의 몇 칸인지는 화면 크기에 맞춘다 ── */
function makeStage(W, H, { near = [330, 205], most = 5 } = {}) {
  const c = canvas(10, 10, { class: 'world' }), box = h('div', { class: 'world-box' }, c); let z = 3, vw = 10, vh = 10, cx = 0, cy = 0, set = false;
  const fit = () => { const w = box.clientWidth, hh = box.clientHeight; if (!w || !hh) return; z = clamp(Math.round(Math.min(w / near[0], hh / near[1]) * 2) / 2, 2, most); vw = Math.ceil(w / z); vh = Math.ceil(hh / z); c.width = vw; c.height = vh; c.style.width = vw * z + 'px'; c.style.height = vh * z + 'px'; set = false; };
  const ro = new ResizeObserver(fit); ro.observe(box);
  const want = (v, size, full) => full <= size ? (full - size) / 2 : clamp(v - size / 2, 0, full - size);
  return {
    box, c, fit, get z() { return z; }, get x() { return Math.round(cx); }, get y() { return Math.round(cy); }, get w() { return vw; }, get h() { return vh; },
    look(x, y, dt = 16) { const tx = want(x, vw, W), ty = want(y, vh, H), k = set ? 1 - Math.exp(-dt / 90) : 1; cx += (tx - cx) * k; cy += (ty - cy) * k; if (Math.abs(tx - cx) < 0.4) cx = tx; if (Math.abs(ty - cy) < 0.4) cy = ty; set = true; },
    sees: (x, y, pad = 40) => x > cx - pad && x < cx + vw + pad && y > cy - pad && y < cy + vh + pad,
    toWorld(e) { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / z + this.x, (e.clientY - r.top) / z + this.y]; }, toBox(x, y) { return [(x - this.x) * z, (y - this.y) * z]; },
    stop() { ro.disconnect(); }
  };
}
if (typeof module !== 'undefined') module.exports = { makeGround };
