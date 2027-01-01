/* ═══════════════════════════════════════════════════════════
   4-3. 꾸미기 코드
   방(room)이나 배경(yard)을 꾸미는 코드를 돌려서 그림 목록(D)으로 바꾼다.
   저장하고 이웃에게 보내는 것은 D뿐이라서, 남의 코드를 내 화면에서 돌리는 일은 없다
     D.L  놓은 차례대로 ['i', 물건, x, y, 말] ['r', x, y, 너비, 높이, 색] ['c', x, y, 반지름, 색] ['l', x, y, x, y, 색] ['t', 글자, x, y, 색] ['m', x, y, [도트 줄]] ['p', 동물, x, 말] ['f', 물건, x, 층, 말]
     방:   w 벽 [무늬, 색, 색]  f 바닥 [색, 무늬]  e 원래 물건 치움  k 어두운 정도
     배경: s 하늘 [위, 아래]  wt 날씨  b 벽돌 { 0: 모든 층, 3: 3층 }
   자리: 방은 왼쪽 끝이 0, 배경은 탑 한가운데가 0. y는 둘 다 바닥에서부터의 높이
   ═══════════════════════════════════════════════════════════ */
const Deco = (() => {
  const MAX = 160, WIDE = 152, TALL = 50, oops = (ko, tip = '') => Object.assign(new Error(ko), { ko, tip });

  /* ── 색 ── */
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), to2 = v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0');
  const mix = (h, to, k) => { const a = rgb(h), b = rgb(to); return '#' + a.map((v, i) => to2(v + (b[i] - v) * k)).join(''); };
  const light = h => { const [r, g, b] = rgb(h); return (r * 0.299 + g * 0.587 + b * 0.114) / 255; };
  const trio = h => [h, mix(h, '#1a1426', 0.24), mix(h, '#ffffff', 0.32)];
  let probe = null;
  function hex(v) {
    const s = String(v ?? '').trim(), m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(s); if (m) return '#' + (m[1].length === 3 ? [...m[1]].map(c => c + c).join('') : m[1]).toLowerCase();
    if (!/^[a-z]+$|^(rgb|hsl)a?\([\d\s.,%/-]+\)$/i.test(s) || typeof document === 'undefined') return null;
    probe ||= canvas(1, 1).getContext('2d'); const put = base => { probe.fillStyle = base; probe.fillStyle = s; return probe.fillStyle; }, a = put('#010203'); if (a !== put('#040506')) return null;
    const n = /^rgba?\((\d+), (\d+), (\d+)/.exec(a); return n ? '#' + n.slice(1, 4).map(to2).join('') : a;
  }
  const color = v => { const k = World.color(v); return k ? World.COLORS[k][0] : hex(v); };
  const ink = v => { const c = color(v); if (c) return c; throw oops(v === undefined ? '색이 빠졌어요.' : `모르는 색이에요. [[${v}]]`, '빨강, 하늘, 분홍, 민트처럼 쓰거나 [[#ffcc00]] 같은 색 번호를 써 보세요.'); };
  const num = (v, what) => { if (typeof v !== 'number' || !Number.isFinite(v)) throw oops(v === undefined ? `${what} 숫자가 빠졌어요.` : `${what}에는 숫자가 와야 해요. 지금 값: [[${Engine.fmt(v, false)}]]`, '따옴표 없이 숫자만 쓰거나, 숫자가 든 상자를 넣어 보세요.'); return Math.round(v * 10) / 10; };
  const words = v => String(v).slice(0, 40);

  /* ── 이름 찾기: 비슷한 이름이 있으면 알려 준다 ── */
  const ALIAS = { 크리스마스트리: '트리', 티비: '텔레비전', 티브이: '텔레비전', TV: '텔레비전', tv: '텔레비전', 시계: '벽시계', 램프: '스탠드', 조명: '스탠드', 전등: '스탠드', 전구: '전구줄', 깃발: '깃발줄', 그림: '액자', 책꽂이: '책장', 카펫: '러그', 매트: '러그', 난로: '벽난로', 오리: '고무오리', 태양: '해', 해님: '해', 달님: '달', UFO: '유에프오', ufo: '유에프오', 벚꽃: '벚나무', 빵: '식빵', 위더로즈: '위더장미', 동상: '비버동상', 돌: '바위', 보석: '다이아몬드' };
  const jamo = s => s.normalize('NFD'), near = (word, list) => { let best = '', d = 99; for (const w of list) { const x = Engine.distance(jamo(word), jamo(w)); if (x < d) { d = x; best = w; } } return d <= Math.max(2, jamo(word).length * 0.45) ? best : ''; };
  /* any: 남의 정원 코드처럼, 보는 사람이 아직 못 얻은 물건도 그대로 보여 줄 때 */
  function item(v, any) {
    const s = String(v ?? '').replace(/\s+/g, ''), k = Items.get(s) ? s : ALIAS[s]; if (!k) { const n = v === undefined ? '' : near(s, Items.names); throw oops(v === undefined ? '무엇을 놓을지 이름이 빠졌어요.' : `없는 물건이에요. [[${v}]]`, n ? `혹시 이거였나요? [["${n}"]]` : '아래 물건 상자에 있는 이름을 그대로 써 보세요.'); }
    if (!any && !Items.free(k)) throw oops(`[[${k}]]${World.josa(k, '은', '는')} 아직 쓸 수 없어요.`, Items.get(k).lock[0]); return k;
  }
  const animal = v => { const s = String(v ?? '').replace(/\s+/g, ''), k = s === '비버' || s === 'beaver' ? 'beaver' : Art.KIND[s] || (Art.BODY[s] ? s : ''); if (k) return k; throw oops(`부를 수 없는 이름이에요. [[${v}]]`, `${Object.keys(Art.KIND).filter(x => x !== '개').join(', ')}, 비버 중에서 골라 보세요.`); };
  const PATTERN = ['민무늬', '줄무늬', '점무늬', '체크', '벽돌', '별무늬', '하트무늬', '물결', '나무', '타일'];
  const pattern = v => { const s = String(v).replace(/\s+/g, ''), k = PATTERN.find(p => p === s || p.replace('무늬', '') === s); if (k) return k; throw oops(`없는 무늬예요. [[${v}]]`, PATTERN.join(', ') + ' 중에서 골라 보세요.'); };
  /* 도트 그림의 글자와 색. 점(.)이나 빈칸은 비워 둔 자리 */
  const DOT = { r: '#e5533f', o: '#f79448', y: '#ffd44d', l: '#a5d65c', g: '#5bb35a', m: '#7fd6bd', c: '#84c9f2', b: '#3f7fd9', v: '#9a79d6', p: '#f6a6bb', n: '#a06a42', k: '#2b2a3d', s: '#a7adb8', w: '#fffdf6' };
  const dots = rows => { if (typeof rows === 'string') rows = rows.split('\n'); if (!Array.isArray(rows)) throw oops('그림 줄이 빠졌어요.', '[[draw(60, 10, ["..r..", ".rrr.", "rrrrr"])]]처럼 한 줄씩 글자로 써 주세요.'); return rows.slice(0, 40).map(x => String(x).slice(0, 60)); };
  const SKY = { 낮: ['#4f9fe2', '#c8ecfa'], 밤: ['#0b1030', '#2f4488'], 노을: ['#4b3a86', '#ffb07a'], 새벽: ['#2c3e7a', '#f6b6a8'], 오로라: ['#0a1830', '#2fae8f'], 우주: ['#05060f', '#33246e'], 솜사탕: ['#a9c8ff', '#ffd3e6'], 바다: ['#0f4c81', '#7fd6e8'], 숲: ['#2f7f6f', '#d5f0b8'], 불꽃: ['#3a0d1e', '#ff7a4d'] };
  const WEATHER = ['눈', '비', '꽃잎', '낙엽', '반딧불', '별똥별', '비눗방울', '없음'];

  /* ── 코드에서 부르는 함수 ── */
  function tools(where, emit) {
    const yard = where === 'yard'; let n = 0; const put = (...e) => { if (++n > MAX) throw oops('너무 많이 놓았어요.', `한 번에 ${MAX}개까지 놓을 수 있어요. 반복 횟수를 줄여 보세요.`); emit('add', e); };
    const spot = (o, x, y) => [num(x, 'x(가로 자리)'), y === undefined ? o.y || 0 : num(y, 'y(높이)')], said = v => v === undefined ? [] : [words(v)];
    const all = {
      put: (name, x = yard ? 0 : 70, y, say) => { const k = item(name); put('i', k, ...spot(Items.get(k), x, y), ...said(say)); },
      pet: (kind, x = yard ? 0 : 70, say) => put('p', animal(kind), num(x, 'x(가로 자리)'), ...said(say)),
      rect: (x, y, w, h, c) => put('r', num(x, 'x'), num(y, 'y'), num(w, '너비'), num(h, '높이'), ink(c)), dot: (x, y, c) => put('r', num(x, 'x'), num(y, 'y'), 1, 1, ink(c)),
      circle: (x, y, r, c) => put('c', num(x, 'x'), num(y, 'y'), num(r, '반지름'), ink(c)), line: (x1, y1, x2, y2, c) => put('l', num(x1, 'x1'), num(y1, 'y1'), num(x2, 'x2'), num(y2, 'y2'), ink(c)),
      draw: (x, y, rows) => put('m', num(x, 'x(가로 자리)'), num(y, 'y(높이)'), dots(rows)),
      write: (text, x, y, c = '#2b2a3d') => put('t', words(text), num(x, 'x'), num(y, 'y'), ink(c))
    };
    if (!yard) return { ...all,
      wall: (c, p = '민무늬', c2) => { const a = ink(c); emit('set', ['w', [pattern(p), a, c2 === undefined ? mix(a, '#ffffff', 0.34) : ink(c2)]]); },
      floor: (c, p = '나무') => emit('set', ['f', [ink(c), pattern(p)]]), empty: () => emit('set', ['e', 1]), dark: (v = 0.6) => emit('set', ['k', Math.max(0, Math.min(0.85, num(v, '어두운 정도')))]) };
    return { ...all,
      sky: (a, b) => { const p = SKY[String(a).replace(/\s+/g, '')]; emit('set', ['s', p && b === undefined ? p : [ink(a), ink(b === undefined ? a : b)]]); },
      weather: v => { const k = String(v ?? '').replace(/\s+/g, ''); if (!WEATHER.includes(k)) throw oops(`없는 날씨예요. [[${v}]]`, WEATHER.join(', ') + ' 중에서 골라 보세요.'); emit('set', ['wt', k]); },
      brick: (a, c) => { if (c === undefined) emit('brick', [0, ink(a)]); else { const no = num(a, '층'); if (no < 1 || no > FLOORS.length) throw oops(`[[${a}]]층은 없어요.`, `1층부터 ${FLOORS.length}층까지 있어요.`); emit('brick', [Math.round(no), ink(c)]); } },
      fly: (name, x = 0, no = 3, say) => { const k = item(name); put('f', k, num(x, 'x(가로 자리)'), Math.max(1, Math.min(FLOORS.length, num(no, '층'))), ...said(say)); } };
  }
  /* 코드 → { D, error, from, outs }. from[i]는 D.L[i]를 놓은 자리(코드에서의 위치와 같은 줄이 놓은 횟수) */
  function run(src, where = 'room') {
    const R = Engine.run(src, { maxTrace: 0, maxSteps: 60000, maxMs: 700, globals: ({ emit }) => tools(where, emit) }), D = { L: [] }, from = [], many = new Map();
    for (const e of R.events) { if (e.name === 'add') { D.L.push(e.args); from.push({ node: e.node, line: e.line }); many.set(e.node, (many.get(e.node) || 0) + 1); } else if (e.name === 'set') D[e.args[0]] = e.args[1]; else if (e.name === 'brick') (D.b ||= {})[e.args[0]] = e.args[1]; }
    from.forEach(f => { f.many = many.get(f.node); }); return { D, error: R.error, from, outs: R.texts || [] };
  }
  const blank = D => !D || !(D.L && D.L.length) && !['w', 'f', 'e', 'k', 's', 'wt', 'b'].some(k => D[k]);

  /* ── 코드 고치기: 마우스로 한 일이 코드에 그대로 적힌다 ── */
  const isNum = n => !!n && (n.type === 'Literal' && typeof n.value === 'number' || n.type === 'UnaryExpression' && n.operator === '-' && n.argument.type === 'Literal' && typeof n.argument.value === 'number');
  const Edit = {
    /* i번째 물건을 (x, y)로. 반복문이나 계산으로 놓은 것이면 null */
    move(src, f, x, y) {
      const a = f && f.node && f.node.arguments; if (!a || f.many > 1 || a.slice(0, 3).some(n => n.type === 'SpreadElement')) return null; const ins = [];
      const fn = src.slice(f.node.callee.start, f.node.callee.end), pet = fn === 'pet';
      if (fn === 'draw') { if (!isNum(a[0]) || !isNum(a[1])) return null; return src.slice(0, a[0].start) + x + src.slice(a[0].end, a[1].start) + y + src.slice(a[1].end); } if (!/^(put|pet)$/.test(fn)) return null;
      if (a[1]) { if (!isNum(a[1])) return null; ins.push([a[1].start, a[1].end, String(x)]); } else if (a[0]) ins.push([a[0].end, a[0].end, `, ${x}`]); else return null;
      if (!pet) { if (a[2]) { if (!isNum(a[2])) return null; ins.push([a[2].start, a[2].end, String(y)]); } else ins.push([(a[1] || a[0]).end, (a[1] || a[0]).end, `, ${y}`]); }
      return ins.reverse().reduce((s, [p, q, t]) => s.slice(0, p) + t + s.slice(q), src);
    },
    add: (src, line) => (src.trim() ? src.replace(/\s*$/, '\n') : '') + line + '\n',
    drop(src, f) {
      if (!f || !f.node || f.many > 1) return null; const from = src.lastIndexOf('\n', f.node.start - 1) + 1, end = src.indexOf('\n', f.node.end), to = end < 0 ? src.length : end + 1, text = src.slice(f.node.start, f.node.end);
      return src.slice(from, to).trim().replace(/;$/, '') === text ? src.slice(0, from) + src.slice(to) : src.slice(0, f.node.start) + src.slice(f.node.end).replace(/^;/, '');
    },
    /* wall(...)처럼 한 번만 있으면 되는 줄: 있으면 바꾸고 없으면 맨 위에 넣는다 */
    set(src, name, line) {
      let hit = null; try { const ast = acorn.parse(src, { ecmaVersion: 2022 }); for (const n of ast.body) if (n.type === 'ExpressionStatement' && n.expression.type === 'CallExpression' && n.expression.callee.name === name) hit = n; } catch { return null; }
      if (hit) return line ? src.slice(0, hit.start) + line + src.slice(hit.end) : src.slice(0, hit.start) + src.slice(hit.end).replace(/^\n/, ''); if (!line) return src;
      const top = /^(?:\s*\/\/[^\n]*\n)*/.exec(src)[0]; return top + line + '\n' + src.slice(top.length);
    }
  };

  /* ── 그리기 ── */
  function paper(g, x0, y0, w, h, [kind, a, b]) {
    const { r } = g, c = g.c; c.save(); c.beginPath(); c.rect(x0, y0, w, h); c.clip(); r(x0, y0, w, h, a);
    if (kind === '줄무늬') for (let x = x0 + 4; x < x0 + w; x += 10) r(x, y0, 4, h, b);
    if (kind === '점무늬') for (let y = 3, k = 0; y < h; y += 7, k++) for (let x = (k % 2) * 6 + 3; x < w; x += 12) r(x0 + x, y0 + y, 2, 2, b);
    if (kind === '체크') for (let y = 0; y < h; y += 10) for (let x = y % 20 ? 10 : 0; x < w; x += 20) r(x0 + x, y0 + y, 10, 10, b);
    if (kind === '벽돌') for (let y = 0; y < h; y += 6) { r(x0, y0 + y + 5, w, 1, b); for (let x = (y / 6 % 2) * 7; x < w; x += 14) r(x0 + x, y0 + y, 1, 5, b); }
    if (kind === '별무늬') for (let y = 2, k = 0; y < h; y += 11, k++) for (let x = (k % 2) * 9 + 3; x < w; x += 18) { r(x0 + x + 2, y0 + y, 1, 5, b); r(x0 + x, y0 + y + 2, 5, 1, b); r(x0 + x + 1, y0 + y + 1, 3, 3, b); }
    if (kind === '하트무늬') for (let y = 2, k = 0; y < h; y += 11, k++) for (let x = (k % 2) * 9 + 3; x < w; x += 18) { r(x0 + x, y0 + y, 2, 2, b); r(x0 + x + 3, y0 + y, 2, 2, b); r(x0 + x, y0 + y + 1, 5, 2, b); r(x0 + x + 1, y0 + y + 3, 3, 1, b); r(x0 + x + 2, y0 + y + 4, 1, 1, b); }
    if (kind === '물결') for (let y = 3; y < h; y += 8) for (let x = 0; x < w; x++) r(x0 + x, y0 + y + Math.round(Math.sin(x / 4) * 1.6), 1, 2, b);
    if (kind === '나무') { for (let x = 0; x < w; x += 15) { r(x0 + x, y0, 1, h, b); r(x0 + x + 5, y0 + (x * 7) % Math.max(1, h), 1, 6, b); r(x0 + x + 10, y0 + (x * 11) % Math.max(1, h), 1, 4, b); } }
    if (kind === '타일') { for (let y = 0; y < h; y += 8) r(x0, y0 + y, w, 1, b); for (let x = 0; x < w; x += 8) r(x0 + x, y0, 1, h, b); }
    c.restore();
  }
  function ground(g, y, h, [c, kind]) {
    const [m, d, l] = trio(c), { r } = g; r(0, y, 160, h, m); r(0, y, 160, 1, l);
    if (kind === '체크' || kind === '타일') for (let x = 0; x < 160; x += 12) r(x, y + 1, 6, h - 1, d); else if (kind === '줄무늬') for (let x = 4; x < 160; x += 8) r(x, y + 1, 3, h - 1, d); else if (kind === '점무늬') for (let x = 4; x < 160; x += 9) r(x, y + 2 + (x % 2), 2, 2, l); else if (kind !== '민무늬') { r(0, y + 3, 160, 1, d); for (let x = 13; x < 160; x += 29) { r(x, y + 1, 1, 2, d); r(x + 13, y + 4, 1, 2, d); } }
  }
  const hopOf = age => age >= 0 && age < 7 ? [2, 4, 5, 4, 2, 1, 0][age] : 0;
  /* ox: x가 0인 곳, oy: 바닥의 높이. st.n 눌린 횟수, st.hit 마지막으로 눌린 때, st.box 지금 그려진 자리 */
  function things(g, D, t, st, ox, oy, mid) {
    const { r, a } = g; st.box = [];
    D.L.forEach((e, i) => {
      const n = (st.n || {})[i] || 0, age = st.hit && i in st.hit ? t - st.hit[i] : 99, x = ox + e[1], y = oy - e[2];
      if (e[0] === 'i') {
        const o = Items.get(e[1]); if (!o) return; const X = Math.round(ox + e[2] - (mid ? o.w / 2 : 0)), Y = Math.round(oy - e[3] - o.h), up = o.bounce ? (age < 24 ? Math.round(Math.abs(Math.sin(age / 3.4)) * (16 - age * 0.66)) : 0) : hopOf(age); st.box[i] = [X, Y, o.w, o.h];
        if (o.pop && age < 14) { if (age < 4) for (let k = 0; k < 8; k++) r(X + 4 + Math.cos(k * 0.785) * (3 + age * 2), Y + 5 + Math.sin(k * 0.785) * (3 + age * 2), 2, 2, '#ffd44d'); return; }
        o.draw(g, X, Y - up, t + i * 3, n);
      }
      else if (e[0] === 'p') { const s = Math.sin((t + i * 47) / 21), px = Math.round(ox + e[2] - (mid ? 6 : 0) + s * 11), back = Math.cos((t + i * 47) / 21) < 0; st.box[i] = e[1] === 'beaver' ? [px, oy - 20, 18, 20] : [px, oy - 13, 12, 13]; if (e[1] === 'beaver') { g.shade(px + 2, oy, 16); Art.beaver(g, px, oy - 20, t, age < 14 ? 'happy' : 'idle'); } else g.who(e[1], px, oy - 13, { flip: back, hop: age < 14 }); if (age < 12) a(1 - age / 14, () => g.emo('하트', px + 3, oy - 22 - age)); }
      else if (e[0] === 'r') r(x, y - e[4], e[3], e[4], e[5]);
      else if (e[0] === 'c') g.disc(Math.round(x), Math.round(y), Math.min(80, Math.max(0, Math.round(e[3]))), e[4]);
      else if (e[0] === 'l') g.line(x, y, ox + e[3], oy - e[4], e[5]);
      else if (e[0] === 'm') { const w = Math.max(1, ...e[3].map(s => s.length)), X = Math.round(ox + e[1] - (mid ? w / 2 : 0)), Y = Math.round(oy - e[2] - e[3].length), up = hopOf(age); st.box[i] = [X, Y, w, e[3].length]; g.map(e[3], X, Y - up, DOT); }
      else if (e[0] === 't') g.txt(e[1], Math.round(ox + e[2]), Math.round(oy - e[3]) - 12, e[4], { align: mid ? 'center' : 'left' });
    });
  }
  /* 방 안. 어두우면 불 켜진 물건만 환하다 */
  function paint(g, D, t, st = {}) {
    things(g, D, t, st, 4, TALL, false); if (!D.k) return; const { r, a } = g; a(D.k, () => r(0, 0, 160, 56, '#0b0d26'));
    D.L.forEach((e, i) => { const o = e[0] === 'i' && Items.get(e[1]), b = st.box[i], n = (st.n || {})[i] || 0; if (!o || !o.lamp || !b || !Items.isOn(o, n)) return; const [lx, ly, rad] = o.lamp; a(0.9, () => o.draw(g, b[0], b[1], t + i * 3, n)); g.glow(b[0] + lx, b[1] + ly, Math.round(rad * 1.1), '#ffe9a0', 0.1 + D.k * 0.1); });
  }
  /* 앞마당 (440×86) */
  const yardPaint = (c, D, t, st = {}) => { const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); things(Art.brush(x, t), D, t, st, c.width / 2, 62, true); };
  /* 그림 위의 한 점에 있는 물건 번호 (맨 위에 그려진 것부터) */
  const at = (st, x, y) => { for (let i = (st.box || []).length - 1; i >= 0; i--) { const b = st.box[i]; if (!b) continue; const px = Math.max(0, (9 - b[2]) / 2), py = Math.max(0, (9 - b[3]) / 2); if (x >= b[0] - px && x < b[0] + b[2] + px && y >= b[1] - py && y < b[1] + b[3] + py) return i; }
    /* 손가락은 굵으니까 조금 빗나가도 가장 가까운 것을 고른다 */
    if (typeof coarse === 'undefined' || !coarse.matches) return -1; let best = -1, near = 4; (st.box || []).forEach((b, i) => { if (!b) return; const d = Math.max(b[0] - x, x - b[0] - b[2], b[1] - y, y - b[1] - b[3], 0); if (d <= near) { near = d; best = i; } }); return best; };

  /* ── 누르면: 켜지고 꺼지거나, 뛰거나, 소리가 난다 ── */
  function poke(D, st, i, t) {
    const e = D.L[i]; (st.n ||= {})[i] = (st.n[i] || 0) + 1; (st.hit ||= {})[i] = t;
    if (e[0] === 'p') { Sound.met(i % 5); return e[3] || ''; } if (e[0] === 'm') { Sound.tap(); return ''; }
    const o = Items.get(e[1]); if (o.tune) o.tune.forEach((k, j) => setTimeout(() => Sound.pluck(k), j * 130)); else if (o.pop) Sound.pop(); else Sound.tap(); return (e[0] === 'f' ? e[4] : e[4]) || o.say || '';
  }

  /* ── 이웃에게서 받은 D 다듬기: 크기와 종류를 믿지 않는다 ── */
  function tidy(o, yard) {
    if (!o || typeof o !== 'object') return null; const C = v => /^#[0-9a-f]{6}$/i.test(v) ? v : '#8f98ab', N = (v, a = -400, b = 400) => clamp(Number(v) || 0, a, b), T = v => Town.soft(String(v ?? '').slice(0, 40)), said = v => v == null ? [] : [T(v)], it = k => typeof k === 'string' && Items.get(k), an = k => k === 'beaver' || Object.prototype.hasOwnProperty.call(Art.BODY, k);
    const L = (Array.isArray(o.L) ? o.L : []).slice(0, MAX).map(e => { if (!Array.isArray(e)) return null; const [k, ...v] = e;
      if (k === 'i' && it(v[0])) return ['i', v[0], N(v[1]), N(v[2]), ...said(v[3])]; if (k === 'f' && yard && it(v[0])) return ['f', v[0], N(v[1]), N(v[2], 1, 45), ...said(v[3])]; if (k === 'p' && an(v[0])) return ['p', v[0], N(v[1]), ...said(v[2])];
      if (k === 'r') return ['r', N(v[0]), N(v[1]), N(v[2], 0, 440), N(v[3], 0, 440), C(v[4])]; if (k === 'c') return ['c', N(v[0]), N(v[1]), N(v[2], 0, 80), C(v[3])]; if (k === 'l') return ['l', N(v[0]), N(v[1]), N(v[2]), N(v[3]), C(v[4])]; if (k === 't') return ['t', T(v[0]), N(v[1]), N(v[2]), C(v[3])]; if (k === 'm' && Array.isArray(v[2])) return ['m', N(v[0]), N(v[1]), v[2].slice(0, 40).map(x => String(x).slice(0, 60))]; return null; }).filter(Boolean);
    const D = { L }, P = v => PATTERN.includes(v) ? v : '민무늬', A = v => Array.isArray(v) ? v : [];
    if (yard) { if (o.s) D.s = [C(A(o.s)[0]), C(A(o.s)[1])]; if (WEATHER.includes(o.wt)) D.wt = o.wt; if (o.b && typeof o.b === 'object') { D.b = {}; for (const [k, v] of Object.entries(o.b).slice(0, 46)) if (/^\d{1,2}$/.test(k)) D.b[k] = C(v); } }
    else { if (o.w) D.w = [P(A(o.w)[0]), C(A(o.w)[1]), C(A(o.w)[2])]; if (o.f) D.f = [C(A(o.f)[0]), P(A(o.f)[1])]; if (o.e) D.e = 1; if (o.k) D.k = N(o.k, 0, 0.85); }
    return blank(D) ? null : D;
  }
  return { MAX, WIDE, TALL, PATTERN, SKY, WEATHER, DOT, item, run, Edit, tidy, blank, color, trio, mix, light, paper, ground, paint, yardPaint, things, at, poke, jamo, near, tools };
})();
if (typeof module !== 'undefined') module.exports = Deco;
