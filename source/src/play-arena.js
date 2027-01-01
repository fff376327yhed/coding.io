/* ═══════════════════════════════════════════════════════════
   5-16. 같이 뛰어노는 게임: 버그 술래잡기, 눈싸움
   makeArena  지도 하나에 모인 사람과 주민을 세우고, 주민(봇)의 자리를 맞춘다
   ═══════════════════════════════════════════════════════════ */
function makeArena(X, st, ui, o) {
  const map = o.map, order = [...X.list().map(v => v.id), ...st.bots.map((_, i) => 'b' + i)], spawn = (id, k = Math.max(0, order.indexOf(id))) => map.land.near(...map.spawn[(k * 5 + st.no) % map.spawn.length]), late = !X.time || X.time() > st.at + 1500;
  const w = makePlace({
    W: map.W, H: map.H, land: map.land, start: spawn(X.id), face: 0, bg: () => map.bg, sky: map.sky, kind: 'party', link: X.R, zone: () => X.R.zone, noFight: true, noRun: true, inside: true, places: map.places || {}, things: () => map.things, more: [], stage: { near: map.near || [330, 210], least: map.least || 2, zoom: true }, onHelp: () => placeHelp(w, w.o.places, o.tips || []), ...o.place,
    onStep: dt => { for (const p of people) { p.out = o.out ? o.out(p) : false; } o.step(dt); if (host) sendBots(); }, chips: o.chips || [], extra: k => ({ toss: Toys.words(k).toss, ...(o.words ? o.words(k) : {}) })
  }), { me, people } = w; let host = X.isHost, sentAt = 0, acts = [], seq = 0, seenSeq = 0;
  const bots = st.bots.map(([n, kind, look], i) => { const [x, y] = spawn('b' + i); return w.person({ type: 'bot', id: 'b' + i, kind, name: n, look: look ? Look.read(look) : null, x, y, net: !host }); }), byId = id => id === X.id ? me : people.find(p => p.id === id);
  me.id = X.id; const place = (v, first) => { const here = v.z === X.R.zone && v.has; w.arrive({ ...v, ...(here ? {} : (([x, y]) => ({ x, y, d: 0, has: false }))(spawn(v.id))) }, first); }; for (const [, v] of X.R.m) place(v, true);
  /* 주민이 어디 있는지 0.2초마다 알린다. acts는 주민이 한 일(눈 던지기) */
  function sendBots(now) { if (X.solo || !bots.length || (!now && w.now - sentAt < 200)) return; sentAt = w.now; X.R.put('b', { n: st.no, p: bots.map(p => [Math.round(p.x), Math.round(p.y), p.dir, ...(o.botOut ? o.botOut(p) : [])]), ...(acts.length ? { a: acts.slice(-6) } : {}), ...(o.botMore ? o.botMore() : {}) }); acts = acts.filter(a => seq - a[0] < 4); }
  return {
    w, me, people, bots, map, byId, spawn, late, get host() { return host; },
    botDo(i, ...v) { acts.push([++seq, i, ...v]); },
    /* 도망가거나 쫓아갈 곳으로 길을 잡는다 */
    head(p, x, y, pace) { p.pace = pace; p.path = map.land.path([p.x, p.y], [x, y]); },
    /* 모두: 번호, 이름, 동물과 함께 */
    everyone: () => [...X.list().map(v => ({ id: v.id, n: v.n, a: v.a, me: v.me, g: v.g.no === st.no ? v.g : {}, p: byId(v.id) })), ...bots.map(p => ({ id: p.id, n: p.name, a: p.kind, bot: p, g: p.G ||= {}, p }))],
    tick() { const h2 = X.isHost; if (h2 !== host) { host = h2; bots.forEach(p => { p.net = !host; p.path = []; p.buf = []; }); } },
    thing(k, v, by) { if (k !== 'b' || by === X.id) return; const d = Party.safe(v); if (d.n !== st.no || !Array.isArray(d.p)) return; d.p.forEach((q, i) => { const p = bots[i]; if (!p || !Array.isArray(q)) return; p.net = true; w.feed(p, { x: clamp(+q[0] || 0, 0, map.W), y: clamp(+q[1] || 0, 0, map.H), d: clamp(+q[2] || 0, 0, 3) }); if (o.botIn) o.botIn(p, q.slice(3)); }); if (o.botMoreIn) o.botMoreIn(d); for (const a of Array.isArray(d.a) ? d.a : []) if (a[0] > seenSeq) { seenSeq = a[0]; seq = Math.max(seq, seenSeq); if (X.time() - st.at > 0 && o.botAct) o.botAct(bots[a[1]], a.slice(2)); } },
    come: place, gone: id => w.gone(id), nodes: [w.S.box, w.pad.stick, w.pad.more, w.pad.act, w.tray, w.bar.el], lock(v) { if (!!w.busy !== !!v) { w.busy = v ? 'wait' : ''; if (v) { me.path = []; w.calmLegs(); } } }
  };
}

/* ── 지도 그리기 도우미 ── 물건 하나는 { x, y, w, h, base, cx, c }로, 바닥에 닿는 줄(base) 차례로 그려진다 */
const Arenas = (() => {
  const K = '#2b2a3d', memo = {}, noise = PlazaMap.noise;
  const thing = (x, base, w, hh, draw) => { const c = canvas(w, hh); draw(Art.brush(c.getContext('2d'), 8)); return { x: x - (w >> 1), y: base - hh, w, h: hh, base, cx: x, c, paint() {}, tall: hh > 30 }; };

  /* 컴퓨터 속: 회로판 위에 칩과 메모리, 축전기가 서 있다 */
  function chip() {
    const W = 640, H = 416, bg = canvas(W, H), b = Art.brush(bg.getContext('2d')), things = [], solids = [], A = '#175a52', L = '#2b8a74', G = '#d9b44a';
    b.r(0, 0, W, H, '#0f3b38'); b.r(8, 8, W - 16, H - 16, A); for (let i = 0; i < 260; i++) b.r(8 + noise(i, 3) * (W - 20), 8 + noise(i, 5) * (H - 20), 2, 1, i % 2 ? '#1c655c' : '#145049');
    /* 회로: 곧게 가다가 비스듬히 꺾인다 */
    for (let i = 0; i < 46; i++) { let x = 16 + Math.floor(noise(i, 11) * (W - 40)), y = 16 + Math.floor(noise(i, 13) * (H - 40)); b.disc(x, y, 2, G); b.r(x, y, 1, 1, A); for (let k = 0; k < 4; k++) { const n = 14 + Math.floor(noise(i, k * 7 + 17) * 52), d = Math.floor(noise(i * 3, k + 23) * 4), [dx, dy] = [[1, 0], [0, 1], [1, 1], [-1, 1]][d]; for (let j = 0; j < n; j++) { x += dx; y += dy; if (x < 12 || y < 12 || x > W - 12 || y > H - 12) break; b.r(x, y, dx && dy ? 2 : 1, 1, L); } } b.disc(clamp(x, 14, W - 14), clamp(y, 14, H - 14), 2, G); b.r(clamp(x, 14, W - 14), clamp(y, 14, H - 14), 1, 1, A); }
    for (let x = 20; x < W - 20; x += 10) { b.r(x, 8, 6, 9, G); b.r(x, 8, 6, 1, '#f3dc8c'); } b.r(8, H - 10, W - 16, 2, '#0f3b38');
    for (const [x, y] of [[26, 34], [W - 26, 34], [26, H - 26], [W - 26, H - 26]]) { b.disc(x, y, 7, '#a9aebb'); b.disc(x, y, 4, '#0f3b38'); }
    const put = (x, y, w, d, up, draw) => { things.push(thing(x, y, w + 6, d + up + 4, q => draw(q, 3, 0, w, d, up))); solids.push([x - (w >> 1), y - d, w, d]); };
    /* 네모난 칩: 윗면, 앞면, 다리 */
    const ic = (name, c = K) => (q, x, y, w, d, up) => { q.a(0.22, () => q.r(x - 2, y + d + up, w + 6, 4, '#000')); for (let i = 2; i < w - 2; i += 6) { q.r(x + i, y + d + up - 1, 3, 3, '#cdd2dc'); } for (let j = 4; j < d; j += 6) { q.r(x - 3, y + j, 3, 2, '#cdd2dc'); q.r(x + w, y + j, 3, 2, '#cdd2dc'); } q.box(x, y, w, d + up, [c, '#1b1a2a', '#55536f']); q.r(x, y + d, w, 1, '#1b1a2a'); q.r(x + 1, y + d + 1, w - 2, up - 2, '#232235'); q.disc(x + 6, y + 6, 1, '#8f98ab'); if (name) q.txt(name, x, y + (d >> 1) - 7, '#cdd2dc', { align: 'center', w }); };
    const ram = (q, x, y, w, d, up) => { q.a(0.22, () => q.r(x, y + d + up, w + 3, 4, '#000')); q.box(x, y, w, d + up, ['#3d8c55', '#2a6b3f', '#63b97c']); for (let j = 4; j + 12 < d; j += 16) q.box(x + 2, y + j, w - 4, 12, [K, '#1b1a2a', '#55536f']); q.r(x + 1, y + d, w - 2, up - 1, '#2a6b3f'); for (let i = 2; i < w - 2; i += 3) q.r(x + i, y + d + up - 4, 2, 3, G); };
    const cap = c => (q, x, y, w, d, up) => { q.a(0.22, () => q.r(x, y + d + up, w + 2, 4, '#000')); for (let j = 0; j < up; j++) { q.r(x + 1, y + (d >> 1) + j, w - 2, d >> 1, c[0]); } q.r(x + 1, y + (d >> 1), 3, up + (d >> 1) - 1, c[1]); q.r(x + w - 4, y + (d >> 1), 3, up + (d >> 1) - 1, c[2]); q.r(x + 2, y + d + up - 2, w - 4, 1, c[2]); q.disc(x + (w >> 1), y + (d >> 1), (w >> 1) - 1, '#cdd2dc'); q.disc(x + (w >> 1), y + (d >> 1), (w >> 1) - 3, '#a9aebb'); q.r(x + (w >> 1), y + 2, 1, d - 4, '#838a9c'); };
    const sink = (q, x, y, w, d, up) => { q.a(0.22, () => q.r(x, y + d + up, w + 3, 4, '#000')); q.box(x, y, w, d + up, ['#8c9bb4', '#64708a', '#cdd8ea']); for (let i = 2; i < w - 1; i += 5) { q.r(x + i, y + 1, 2, d + up - 2, '#64708a'); q.r(x + i + 2, y + 1, 1, d + up - 2, '#cdd8ea'); } }, BL = ['#3f5fb0', '#6f8fe0', '#2d4688'], OR = ['#c9743a', '#eaa06a', '#9a5426'];
    put(320, 232, 92, 46, 12, ic('CPU', '#3b3a55')); for (const [x, y] of [[148, 190], [176, 190], [464, 190], [492, 190]]) put(x, y, 16, 84, 10, ram); put(320, 116, 64, 22, 14, sink); put(320, 338, 64, 22, 14, sink);
    for (const [x, y, c] of [[238, 142, BL], [402, 142, OR], [238, 300, OR], [402, 300, BL], [84, 128, OR], [556, 128, BL], [84, 316, BL], [556, 316, OR]]) put(x, y, 18, 14, 14, cap(c));
    for (const [x, y, n] of [[90, 222, 'RAM'], [550, 222, 'GPU'], [196, 262, ''], [444, 262, ''], [180, 352, 'if'], [460, 352, 'for'], [212, 82, 'let'], [428, 82, 'var']]) put(x, y, n && n.length > 2 && n !== 'for' && n !== 'let' && n !== 'var' ? 40 : 34, 20, 10, ic(n));
    return { W, H, bg, things, sky: '#0a2624', land: makeGround(W, H, solids, 18), spawn: [[60, 70], [580, 70], [60, 370], [580, 370], [320, 76], [320, 384], [60, 262], [580, 262], [264, 190], [376, 190], [264, 270], [376, 270], [130, 300]], near: [330, 210] };
  }
  /* 눈밭: 눈으로 쌓은 벽과 나무, 얼어붙은 연못 */
  function snow() {
    const W = 592, H = 400, bg = canvas(W, H), b = Art.brush(bg.getContext('2d')), things = [], solids = [], walls = [];
    b.r(0, 0, W, H, '#eef5fa'); for (let i = 0; i < 900; i++) { const x = noise(i, 41) * W, y = noise(i, 43) * H; b.r(x, y, 2 + i % 4, 1, i % 3 ? '#dde9f1' : '#ffffff'); } for (let i = 0; i < 26; i++) { const x = noise(i, 47) * W, y = noise(i, 53) * H; for (let k = 0; k < 7; k++) b.r(x + k * 6, y + (k % 2) * 4 + k, 3, 2, '#d3e2ec'); }
    for (let d = -32; d <= 32; d++) { const q = Math.round(78 * Math.sqrt(1 - (d / 32) ** 2)); b.r(296 - q - 3, 200 + d, q * 2 + 6, 1, '#cfdfe9'); } for (let d = -29; d <= 29; d++) { const q = Math.round(74 * Math.sqrt(1 - (d / 29) ** 2)); b.r(296 - q, 200 + d, q * 2, 1, d < -18 ? '#a9d3ea' : '#bfe2f3'); } for (let i = 0; i < 12; i++) b.line(240 + noise(i, 3) * 100, 184 + noise(i, 5) * 30, 246 + noise(i, 3) * 100, 180 + noise(i, 5) * 30, '#e6f6fd');
    const wall = (x, y, n) => { const w = n * 12 + 4; things.push(thing(x, y, w + 4, 22, q => { q.a(0.16, () => q.r(3, 19, w, 3, '#2b4a6a')); q.r(2, 8, w, 12, '#dfeaf2'); for (let i = 0; i < n; i++) { q.disc(9 + i * 12, 7, 6, '#ffffff'); q.r(5 + i * 12, 12, 8, 1, '#c5d8e6'); q.r(11 + i * 12, 16, 6, 1, '#c5d8e6'); q.r(6 + i * 12, 4, 3, 1, '#eef5fa'); } q.r(2, 18, w, 2, '#bccfde'); })); solids.push([x - (w >> 1), y - 9, w, 9]); walls.push([x - (w >> 1), y - 9, w, 9]); };
    const tall = (x, y, n) => { const w = 14; things.push(thing(x, y + 2, w + 4, n * 11 + 11, q => { q.a(0.16, () => q.r(3, n * 11 + 8, w, 3, '#2b4a6a')); for (let i = 0; i < n; i++) { q.r(2, 8 + i * 11, w, 11, '#dfeaf2'); q.r(4, 11 + i * 11, 7, 1, '#c5d8e6'); } q.disc(9, 8, 7, '#ffffff'); q.r(2, n * 11 + 6, w, 2, '#bccfde'); })); solids.push([x - 7, y - n * 11, w, n * 11]); walls.push([x - 7, y - n * 11, w, n * 11]); };
    const pine = (x, y, s = 1) => { things.push(thing(x, y, 36, 50, q => { q.a(0.18, () => q.r(6, 46, 24, 4, '#2b4a6a')); q.box(16, 38, 5, 10, ['#7a4629', '#5b3020', '#a9693f']); for (let k = 0; k < 3; k++) for (let j = 0; j < 14; j++) { const r = Math.round((j + 2 + k * 2) * 0.86); q.r(18 - r, 2 + k * 11 + j, r * 2 + 1, 1, j > 11 ? '#245c42' : s ? '#2f7551' : '#38845c'); if (j < 5) q.r(18 - r, 2 + k * 11 + j, r * 2 + 1, 1, '#ffffff'); else if (j === 7) { q.r(18 - r + 2, 2 + k * 11 + j, 4, 2, '#ffffff'); q.r(18 + r - 6, 2 + k * 11 + j, 3, 2, '#dfeaf2'); } } })); solids.push([x - 5, y - 6, 10, 6]); walls.push([x - 5, y - 6, 10, 6]); };
    for (const [x, y, n] of [[150, 122, 5], [442, 122, 5], [150, 298, 5], [442, 298, 5], [296, 138, 4], [296, 270, 4], [70, 210, 3], [522, 210, 3]]) wall(x, y, n); for (const [x, y, n] of [[196, 228, 4], [396, 228, 4], [110, 168, 2], [482, 168, 2], [110, 260, 2], [482, 260, 2]]) tall(x, y, n);
    for (const [x, y] of [[40, 60], [96, 44], [230, 52], [364, 50], [500, 44], [554, 62], [34, 348], [560, 350], [226, 366], [372, 368], [120, 372], [474, 372]]) pine(x, y, (x + y) % 2);
    const man = Items.get('눈사람'); if (man) { things.push(thing(296, 206, man.w + 4, man.h + 2, q => man.draw(q, 2, 0, 8, 0))); solids.push([289, 200, 14, 6]); walls.push([289, 200, 14, 6]); }
    return { W, H, bg, things, walls, sky: '#d3e2ec', land: makeGround(W, H, solids, 14), spawn: [[60, 110], [532, 110], [60, 310], [532, 310], [296, 90], [296, 330], [150, 84], [442, 84], [150, 340], [442, 340], [60, 170], [532, 250], [240, 120]], near: [330, 210] };
  }
  /* 퀴즈 운동장: n칸 가운데 답이라고 생각하는 칸에 선다 */
  const COLORS = [['#e5533f', '#b93a2b', '#f58474', '빨강'], ['#3f7fd9', '#2a5cad', '#7aabf0', '파랑'], ['#f0b92a', '#c98a1c', '#ffe07a', '노랑'], ['#4fa85a', '#35803f', '#8fd384', '초록']];
  function field() {
    const W = 512, H = 320, bg = canvas(W, H), b = Art.brush(bg.getContext('2d')), things = [], solids = [[0, 0, W, 62]];
    b.r(0, 0, W, H, '#e6cf9c'); for (let i = 0; i < 700; i++) b.r(noise(i, 61) * W, noise(i, 67) * H, 2, 1, i % 2 ? '#dcc288' : '#f0deb4'); b.r(0, 0, W, 58, '#8fc7e6'); for (const [x, y, w] of [[40, 12, 26], [140, 22, 18], [330, 10, 30], [440, 24, 20]]) { b.r(x, y, w, 6, '#fff'); b.r(x + 4, y - 3, w - 10, 3, '#fff'); }
    b.box(92, 4, 328, 58, ['#e8b27a', '#b9824e', '#f8d3a4']); for (let i = 0; i < 9; i++) { b.box(104 + i * 35, 12, 22, 18, ['#a9dcf5', '#5d8fb0', '#dff3fd']); b.r(114 + i * 35, 12, 1, 18, '#fffdf6'); } b.r(92, 36, 328, 3, '#b9824e'); b.box(228, 34, 56, 28, ['#7f4a2b', '#5b3020', '#a9693f']); b.r(255, 36, 2, 26, '#5b3020'); b.r(0, 58, W, 4, '#8fb56a'); for (let x = 0; x < W; x += 6) if (x < 88 || x > 420) b.r(x, 54 + (x % 4), 4, 8, '#5f9a4c');
    b.r(10, 280, W - 20, 3, '#fffdf6'); for (const o of ['나무', '나무']) void o; for (const x of [34, 478]) { const o = Items.get('나무'); things.push(thing(x, 92, o.w + 2, o.h + 2, q => o.draw(q, 1, 0, 8, 0))); solids.push([x - 5, 84, 10, 8]); }
    return { W, H, bg, things, sky: '#dcc288', land: makeGround(W, H, solids, 10), spawn: Array.from({ length: 13 }, (_, i) => [76 + i * 30, 296 + (i % 2) * 8]), near: [400, 238], least: 1.25, zones: n => Array.from({ length: n }, (_, i) => { const gap = 10, w = Math.floor((W - 40 - gap * (n - 1)) / n); return [20 + i * (w + gap), 112, w, 150]; }) };
  }
  const make = { chip, snow, field }; return { get: k => memo[k] ||= make[k](), COLORS, thing };
})();

/* ── 버그 술래잡기 ── */
Party.add('tag', {
  name: '버그 술래잡기', say: '버그에게 닿으면 나도 버그가 돼요. 끝까지 달아나세요.', how: '스페이스나 노란 단추로 확 달려요. 별은 빨라지고, 방패는 한 번 막아 줘요.', fill: 6, need: 3,
  art(q, g, t) { q.r(0, 0, 96, 44, '#175a52'); for (let i = 0; i < 6; i++) { q.r(4 + i * 17, 6 + (i * 13) % 30, 12, 1, '#2b8a74'); q.disc(4 + i * 17, 6 + (i * 13) % 30, 1, '#d9b44a'); } q.box(38, 6, 22, 14, ['#2b2a3d', '#1b1a2a', '#55536f']); const x = (t * 2) % 140 - 22; Folk.draw(g, 'beaver', x + 34, 38, { dir: 3, step: 1 + t % 2 }); Folk.draw(g, 'rabbit', x + 52, 32, { dir: 3, step: 1 + (t + 1) % 2 }); Folk.draw(g, 'cat', x, 38, { dir: 3, step: 1 + (t + 1) % 2, tint: '#7a2fb0' }); },
  open({ at, list, n, X }) { const ids = [...(X.solo ? [] : list.map(v => v.id)), ...Array.from({ length: n }, (_, i) => 'b' + i)], all = list.length + n; return { bugs: dice.mix(ids).slice(0, all > 6 ? 2 : 1), end: at + 90000, seed: dice.int(1, 1e8) }; },
  play(X, st, ui) {
    const LONG = st.end - st.at, rnd = seeded(st.seed), items = Array.from({ length: 13 }, (_, k) => ({ k, kind: k % 3 === 2 ? '방패' : '별', x: 40 + rnd() * 560, y: 50 + rnd() * 330, on: 3500 + k * 6400, got: false })); let dash = 0, dashAt = -1e9, boost = 0, safe = 0, ended = false, sayAt = 0;
    const PURPLE = '#7a2fb0', bugOf = v => st.bugs.includes(v.id) || v.g.b > 0, when = v => st.bugs.includes(v.id) ? 0 : v.g.b > 0 ? v.g.b : clamp(Math.min(ui.since, LONG), 0, LONG), am = () => st.bugs.includes(X.id) || (X.my.no === st.no && X.my.b > 0);
    let all = [], allAt = -1; const every = () => { if (allAt !== A.w.now) { all = A.everyone().filter(v => v.p); allAt = A.w.now; } return all; };
    const doDash = () => { if (!ui.started || ended || A.w.now - dashAt < 5000) return false; dashAt = A.w.now; dash = A.w.now + 420; Touch.buzz(15); Sound.pop(); A.w.share({ e: 'dash' }); for (let i = 0; i < 5; i++) A.w.puff('dust', A.me.x + (Math.random() - 0.5) * 8, A.me.y, { ms: 500 }); return true; };
    const A = makeArena(X, st, ui, {
      map: Arenas.get('chip'), chips: [['확 달리기', 'dash();'], ['위험하면 달리기', 'every(0.3, () => { if (danger() < 4) dash(); });'], ['별 쪽으로', 'if (star()) go(...star());'], ['말하기', 'say("|");']], tips: [[Touch.on ? '노란 단추' : '스페이스', '확 달리기. 5초마다 쓸 수 있어요']],
      place: { label: '버그 술래잡기. 방향키로 달아나세요', idle: '확 달리기', onIdle: () => doDash(), onFolk: (g, b, p) => face(b, p), over: (g, b) => extra(g, b), help: [['술래잡기에서 쓰는 말', [['dash();', '확 달리기. 5초마다 한 번'], ['danger()', '가장 가까운 버그까지 몇 걸음인지 (없으면 999)'], ['bugs()', '버그가 된 사람들의 이름 (배열)'], ['star()', '가까운 별이나 방패의 자리 [가로, 세로]. 없으면 false'], ['every(0.3, () => {\n  if (danger() < 4) dash();\n});', '버그가 네 걸음 안에 오면 저절로 달리기']]]] },
      words: ({ emit }) => { const near = f => every().filter(v => v.id !== X.id && f(v)).map(v => Math.hypot(v.p.x - A.me.x, v.p.y - A.me.y) / 16).sort((a, b) => a - b)[0]; return { dash: () => emit('dash', []), danger: () => Math.round(near(v => bugOf(v)) ?? 999), bugs: () => every().filter(bugOf).map(v => v.n), star: () => { const it = items.filter(i => shown(i)).sort((a, b) => Math.hypot(a.x - A.me.x, a.y - A.me.y) - Math.hypot(b.x - A.me.x, b.y - A.me.y))[0]; return it ? [Math.floor(it.x / 16), Math.floor(it.y / 16)] : false; } }; },
      step: dt => step(dt), botOut: p => [p.G.b || 0, p.G.by || ''], botIn: (p, [b, by]) => { const was = bugOf({ id: p.id, g: p.G ||= {} }); p.G.b = +b || 0; p.G.by = String(by || ''); if (!was && p.G.b) turned(p); }
    }), { w, me, people } = A; w.jobs = { dash: () => { doDash(); return 200; } }; for (const i of items) [i.x, i.y] = A.map.land.near(i.x, i.y);
    const shown = i => !i.got && ui.since > i.on && ui.since < i.on + 15000, turned = p => { w.spray(p.x, p.y - 8, ['#c46bff', PURPLE, '#ffffff'], 14); if (w.S.sees(p.x, p.y, 0)) Sound.oops(); w.gesture(p, 'ouch', 420); };
    w.onShare = (p, e) => { const m = /^it:(\d+)$/.exec(e); if (m && items[m[1]]) { items[m[1]].got = true; if (items[m[1]].kind === '방패') p.shield = w.now + 12000; else p.boost = w.now + 3600; } else if (e === 'dash') for (let i = 0; i < 4; i++) w.puff('dust', p.x + (Math.random() - 0.5) * 8, p.y, { ms: 500 }); else if (e === 'block') { p.shield = 0; w.spray(p.x, p.y - 8, ['#84c9f2', '#ffffff'], 12); } else if (e === 'bug') turned(p); };
    /* 잡혔는지는 내 화면이 정한다 */
    function caught(by) { const n = Math.max(1, Math.round(ui.since)); X.mine({ no: st.no, b: n, by: by.id }); w.share({ e: 'bug' }); turned(me); w.shake(360); Touch.buzz(60); ui.call('물들었어요! 이제 친구를 잡으러 가요', false, 3000); w.halt(); safe = 0; boost = 0; }
    function step(dt) {
      A.lock(!ui.started || ended); const list = every(), now = w.now, mine = am(); for (const v of list) { const b = bugOf(v); v.p.tint = b ? PURPLE : ''; if (v.p.tag) v.p.tag.classList.toggle('bug', b); }
      w.pace = (mine ? 1.07 + 0.1 * clamp(ui.since / LONG, 0, 1) : 1) * (boost > now ? 1.42 : 1) * (dash > now ? 2.1 : 1) * 1.12; if (ui.started && !ended) {
        if (!mine && ui.since > 1500) { const hit = list.find(v => v.id !== X.id && bugOf(v) && Math.hypot(v.p.x - me.x, v.p.y - me.y) < 11); if (hit && now > safe) { if (me.shield > now) { me.shield = 0; safe = now + 1600; w.share({ e: 'block' }); w.spray(me.x, me.y - 8, ['#84c9f2', '#ffffff'], 16); Sound.brick(); ui.call('방패가 막아 줬어요!'); } else caught(hit); } }
        for (const i of items) if (shown(i) && Math.hypot(i.x - me.x, i.y - me.y) < 13) { i.got = true; w.share({ e: 'it:' + i.k }); Sound.met(5); Touch.buzz(); if (i.kind === '방패') { me.shield = now + 12000; ui.call('방패! 한 번 막아 줘요'); } else { boost = now + 3600; me.boost = boost; ui.call('별! 빨라졌어요'); } }
        if (A.host) mind(dt, list);
      }
      w.pad.act.classList.toggle('cool', now - dashAt < 5000); const free = list.filter(v => !bugOf(v)).length; ui.side(mine ? `내가 잡은 친구 ${list.filter(v => v.g.by === X.id).length}명` : `안 잡힌 사람 ${free}명`); if (ui.rest < 10000 && ui.rest > 9000 && now - sayAt > 5000 && !ended) { sayAt = now; ui.call('10초 남았어요!'); }
    }
    /* 주민들의 생각: 버그는 가까운 친구를 쫓고, 친구는 먼 곳으로 달아난다 */
    function mind(dt, list) {
      const far = (a, b) => Math.hypot(a.p.x - b.p.x, a.p.y - b.p.y), bugs = list.filter(bugOf), safe2 = list.filter(v => !bugOf(v)), pace = Math.min(96, 62 + ui.since / 1000 * 0.42);
      for (const v of list) {
        const p = v.bot; if (!p) continue; p.think = (p.think ?? Math.random() * 300) - dt; const bug = bugOf(v);
        if (!bug && ui.since > 1500) { const b = bugs.find(q => far(q, v) < 10); if (b) { p.G.b = Math.round(ui.since); p.G.by = b.id; turned(p); p.path = []; p.think = 500; continue; } }
        if (bug) { const to = safe2.slice().sort((a, b) => far(a, v) * (a.bot ? 1 : 0.85) - far(b, v) * (b.bot ? 1 : 0.85))[0]; if (!to) { p.path = []; continue; } if (far(to, v) < 34) { p.path = [[to.p.x, to.p.y]]; p.pace = pace * 1.04; } else if (p.think <= 0) { p.think = 360 + Math.random() * 260; A.head(p, to.p.x, to.p.y, pace); } }
        else if (p.think <= 0) { p.think = 420 + Math.random() * 600; const b = bugs.slice().sort((a, c) => far(a, v) - far(c, v))[0]; if (b && far(b, v) < 150) { let best = null, most = -1e9; for (let i = 0; i < 7; i++) { const q = A.map.land.near(30 + Math.random() * 580, 40 + Math.random() * 350), d = Math.min(...bugs.map(z => Math.hypot(q[0] - z.p.x, q[1] - z.p.y))) - Math.hypot(q[0] - p.x, q[1] - p.y) * 0.35; if (d > most) { most = d; best = q; } } A.head(p, ...best, 76 + Math.random() * 14); } else if (!p.path.length && Math.random() < 0.6) A.head(p, ...A.map.land.near(p.x + (Math.random() - 0.5) * 160, p.y + (Math.random() - 0.5) * 120), 44); }
      }
    }
    function face(b, p) { const X2 = Math.round(p.x), Y = Math.round(p.y) - 21 - (p.look && p.look.hat ? 8 : 0); if (p.tint) { b.r(X2 - 4, Y, 1, 3, '#2b2a3d'); b.r(X2 + 3, Y, 1, 3, '#2b2a3d'); b.r(X2 - 5, Y - 1, 2, 2, '#c46bff'); b.r(X2 + 3, Y - 1, 2, 2, '#c46bff'); } if (p.shield > w.now) b.a(0.5, () => { for (let i = 0; i < 14; i++) { const a = i * 0.449 + w.t * 0.12; b.r(p.x + Math.cos(a) * 12, p.y - 8 + Math.sin(a) * 13, 2, 2, '#84e0ff'); } }); if (p.boost > w.now) for (let i = 0; i < 3; i++) b.a(0.7, () => b.r(p.x - 8 + i * 7, p.y + 1 - (w.t * 3 + i * 5) % 9, 2, 2, '#ffd44d')); }
    function extra(g, b) { for (const i of items) if (shown(i)) { const y = Math.round(i.y) - 10 - (w.t >> 1) % 3, x = Math.round(i.x); b.a(0.25, () => b.r(x - 4, i.y, 9, 2, '#000')); if (i.kind === '별') b.icon('별', x - 4, y); else { b.r(x - 4, y, 9, 6, '#3f7fd9'); b.r(x - 3, y + 6, 7, 2, '#3f7fd9'); b.r(x - 1, y + 8, 3, 1, '#3f7fd9'); b.r(x - 3, y + 1, 3, 5, '#84c9f2'); b.r(x, y + 1, 1, 7, '#fffdf6'); } } }
    return {
      nodes: A.nodes, w, arena: A, come: A.come, gone: A.gone, thing: A.thing, tick: () => A.tick(), enter() { X.mine({ no: st.no, b: 0, by: '' }, true); w.enter(); ui.call(am() ? '내가 버그예요! 친구들을 잡으세요' : '버그를 피해 달아나세요', !am(), 3400); }, leave: () => w.leave(), end() { ended = true; w.halt(); A.lock(true); people.forEach(p => { if (!p.tint) w.gesture(p, 'dance', 4000); }); },
      done: () => X.time() > st.end || (ui.since > 2000 && every().every(bugOf)),
      board: () => A.everyone().map(v => { const b = bugOf(v), got = all.filter(q => q.g.by === v.id).length, s = Math.floor(when(v) / 1000), live = !b && X.time() >= st.end; return { id: v.id, n: v.n, a: v.a, me: v.me, v: s + got * 10 + (live ? 20 : 0), c: b ? 'bug' : '', sub: [live ? '끝까지 살아남음' : '', got ? `${got}명 잡음` : ''].filter(Boolean).join(', ') }; })
    };
  }
});

/* ── 눈싸움 ── */
Party.add('snow', {
  name: '눈싸움', say: '눈덩이를 던져서 친구를 맞혀요. 세 번 맞으면 눈사람이 돼요.', how: '스페이스나 F, 노란 단추로 던져요. 눈벽 뒤에 숨거나 점프(J)로 피할 수 있어요.', fill: 6, need: 2,
  art(q, g, t) { q.r(0, 0, 96, 44, '#eef5fa'); for (let i = 0; i < 9; i++) q.r((i * 23) % 92, (i * 11) % 40, 4, 1, '#d3e2ec'); for (let i = 0; i < 3; i++) q.disc(44 + i * 7, 30, 4, '#ffffff'); q.r(40, 32, 22, 6, '#dfeaf2'); q.r(40, 37, 22, 1, '#bccfde'); const k = t % 16, x = 24 + k * 3.2; Folk.draw(g, 'penguin', 16, 36, { dir: 3, up: k < 3 ? 2 : 0 }); Folk.draw(g, 'bear', 82, 36, { dir: 2 }); q.disc(x, 24 - Math.sin(k / 16 * Math.PI) * 14, 2, '#ffffff'); q.r(x - 1, 24 - Math.sin(k / 16 * Math.PI) * 14 + 2, 3, 1, '#a9c6dc'); },
  opts(X, st, host) { const t = !!(st.opt || {}).team; return h('div', { class: 'seg small', role: 'group', 'aria-label': '편' }, [['개인전', false], ['팀전', true]].map(([n, v]) => h('button', { type: 'button', 'aria-pressed': String(t === v), disabled: !host && t !== v, onclick: () => { if (host) { Sound.tap(); X.set({ opt: { ...st.opt, team: v } }); } } }, n))); },
  open({ at, list, n, opt }) { const ids = dice.mix([...list.map(v => v.id)]).concat(Array.from({ length: n }, (_, i) => 'b' + i)), teams = {}; if (opt.team) ids.forEach((id, i) => { teams[id] = i % 2; }); return { end: at + 120000, team: !!opt.team, teams }; },
  play(X, st, ui) {
    let hearts = 3, out = 0, safe = 0, ended = false, by = {}, botBy = {}, told = 0; const TEAM = [['#e5533f', '빨강 편'], ['#3f7fd9', '파랑 편']], teamOf = id => st.team ? st.teams[id] ?? (parseInt(id.slice(-2), 36) % 2) : -1, foe = (a, b) => a !== b && (!st.team || teamOf(a) !== teamOf(b)), since = () => ui.since, isOut = p => p === me ? out > since() : p.type === 'bot' ? (p.G ||= { h: 3, o: 0 }).o > since() : (X.of(p.id).no === st.no && X.of(p.id).o > since()), heartsOf = p => p === me ? hearts : p.type === 'bot' ? (p.G ||= { h: 3, o: 0 }).h : X.of(p.id).no === st.no ? X.of(p.id).h ?? 3 : 3;
    const A = makeArena(X, st, ui, {
      map: Arenas.get('snow'), chips: [['던지기', 'toss();'], ['따라가며 던지기', 'every(1, () => { const t = target(); if (t) { go(t); toss("눈덩이", t); } });'], ['피하기', 'when("맞으면", () => { left(4); jump(); });'], ['말하기', 'say("|");']], tips: [[Touch.on ? '노란 단추' : '스페이스, F', '보는 쪽으로 던지기'], [Touch.on ? '위 단추' : 'J', '점프. 날아오는 눈덩이를 피해요']], out: p => isOut(p),
      place: { label: '눈싸움. 스페이스로 던지세요', idle: '던지기', onIdle: () => T.toss('눈덩이'), onKey: (k, e) => { if (k === 'KeyF') { e.preventDefault(); T.toss('눈덩이'); } else if (k === 'KeyJ') { e.preventDefault(); if (!isOut(me)) w.jump(); } }, more: [['점프', (() => { const q = document.createElement('template'); q.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M12 20V5M5 12l7-7 7 7"/></svg>'; return q.content.firstChild; })(), () => { if (!isOut(me)) w.jump(); }]], onFolk: (g, b, p) => dress(g, b, p), over: (g, b) => T.draw(g, b), help: [['눈싸움에서 쓰는 말', [['toss();', '보는 쪽으로 던지기'], ['toss("눈덩이", "나비");', '그 사람에게 던지기'], ['target()', '가장 가까운 상대의 이름. 없으면 false'], ['hearts()', '남은 하트'], ['every(1, () => {\n  const t = target();\n  if (t) toss("눈덩이", t);\n});', '1초마다 저절로 던지기']]]] },
      words: () => ({ target: () => { const q = people.filter(p => p !== me && p.id && foe(X.id, p.id) && !isOut(p)).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y))[0]; return q ? q.name : false; }, hearts: () => hearts }),
      step: dt => step(dt), botOut: p => [(p.G ||= { h: 3, o: 0 }).h, p.G.o], botIn: (p, [h2, o]) => { p.G ||= { h: 3, o: 0 }; p.G.h = +h2; p.G.o = +o || 0; }, botMore: () => ({ k: botBy }), botMoreIn: d => { botBy = d.k && typeof d.k === 'object' ? d.k : {}; }, botAct: (p, [x, y]) => { if (p) T.shoot(p, '눈덩이', +x || 0, +y || 0); }
    }), { w, me, people, bots } = A;
    const T = Toys.thrower(w, { walls: A.map.walls, far: 190, wait: 560, can: () => ui.started && !ended && !isOut(me), onMe: s => hitMe(s), struck: (q, s) => { if (q.type === 'bot' && A.host) hitBot(q, s); } }); w.jobs = { toss: (a, k, n) => { T.toss('눈덩이', n); return 580; } }; w.onShare = (p, e) => { if (T.heard(p, e)) return; if (e === 'out') { w.spray(p.x, p.y - 8, ['#ffffff', '#cfe3f2'], 22); if (w.S.sees(p.x, p.y, 0)) Sound.thud(); } };
    function hitMe(s) {
      if (ended || !ui.started || isOut(me) || safe > w.now || !foe(s.by.id || X.id, X.id)) return false; hearts--; by[s.by.id] = (by[s.by.id] || 0) + 1; safe = w.now + 700; if (hearts <= 0) { out = since() + 3500; by[s.by.id] += 2; hearts = 3; safe = w.now + 5600; w.share({ e: 'out' }); w.halt(); me.path = []; Sound.thud(); w.shake(400); ui.call(`${s.by.name}에게 맞아서 눈사람이 됐어요`, false, 3200); } X.mine({ h: hearts, o: Math.round(out), by }); return true;
    }
    function hitBot(q, s) { const G = q.G ||= { h: 3, o: 0 }; if (ended || G.o > since() || q.safe > w.now || !foe(s.by.id, q.id)) return; G.h--; q.safe = w.now + 600; botBy[s.by.id] = (botBy[s.by.id] || 0) + 1; w.gesture(q, 'ouch', 300); if (G.h <= 0) { G.h = 3; G.o = Math.round(since() + 3500); q.safe = w.now + 5400; botBy[s.by.id] += 2; q.path = []; w.spray(q.x, q.y - 8, ['#ffffff', '#cfe3f2'], 22); if (s.by === me) { Sound.fanfare(); ui.call(`${World.josa(q.name, q.name + '을', q.name + '를')} 눈사람으로 만들었어요!`); } } }
    function step(dt) {
      const lock = !ui.started || ended || isOut(me); A.lock(lock); w.pace = 1.12; T.fly(); if (A.host && ui.started && !ended) mind(dt); ui.side(st.team ? TEAM[teamOf(X.id)][1] : `하트 ${hearts}개`); if (ui.rest < 10000 && ui.rest > 9000 && !told && !ended) { told = 1; ui.call('10초 남았어요!'); }
      for (const p of people) { p.tint = ''; if (p.tag && st.team && p.id) { p.tag.classList.toggle('red', teamOf(p.id) === 0); p.tag.classList.toggle('blue', teamOf(p.id) === 1); } }
    }
    function mind(dt) {
      for (const p of bots) {
        if (isOut(p)) { p.path = []; continue; } p.think = (p.think ?? 600 + Math.random() * 900) - dt; p.load = (p.load ?? 900 + Math.random() * 1500) - dt; const foes = people.filter(q => q !== p && q.id && foe(p.id, q.id) && !isOut(q)), to = foes.sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]; if (!to) continue; const d = Math.hypot(to.x - p.x, to.y - p.y);
        if (p.load <= 0 && d < 165) { p.load = 1150 + Math.random() * 1700; const miss = 7 + d * 0.13, tx = to.x + (Math.random() - 0.5) * miss * 2, ty = to.y + (Math.random() - 0.5) * miss * 2; p.dir = Folk.face(tx - p.x, ty - p.y); T.shoot(p, '눈덩이', tx, ty); A.botDo(bots.indexOf(p), Math.round(tx), Math.round(ty)); }
        if (p.think <= 0) { p.think = 700 + Math.random() * 1100; const a = Math.random() * 6.28, r = d > 150 ? 50 : 70 + Math.random() * 60; A.head(p, ...A.map.land.near(clamp(to.x + Math.cos(a) * r, 20, A.map.W - 20), clamp(to.y + Math.sin(a) * r * 0.8, 30, A.map.H - 16)), 58 + Math.random() * 22); }
      }
    }
    /* 머리 위의 하트와, 눈사람이 된 모습 */
    function dress(g, b, p) {
      if (!p.id) return; const x = Math.round(p.x), y = Math.round(p.y); if (isOut(p)) { b.disc(x, y - 5, 7, '#ffffff'); b.disc(x, y - 14, 5, '#ffffff'); b.r(x - 6, y - 1, 13, 2, '#cfdfe9'); b.r(x - 2, y - 15, 1, 2, '#2b2a3d'); b.r(x + 2, y - 15, 1, 2, '#2b2a3d'); b.r(x, y - 13, 3, 1, '#f58a2c'); b.r(x, y - 7, 1, 1, '#2b2a3d'); b.r(x, y - 4, 1, 1, '#2b2a3d'); return; }
      const n = heartsOf(p), c = st.team ? TEAM[teamOf(p.id)][0] : '#e5533f', up = y + 3; for (let i = 0; i < 3; i++) { const X2 = x - 6 + i * 5, k = i < n ? c : '#c5d3dd'; b.r(X2, up, 1, 2, k); b.r(X2 + 2, up, 1, 2, k); b.r(X2, up + 1, 3, 1, k); b.r(X2 + 1, up + 2, 1, 1, k); }
    }
    const points = id => { let n = botBy[id] || 0; for (const v of X.list()) { const G = v.me ? { by } : v.g.no === st.no ? v.g : {}; n += Number((G.by || {})[id]) || 0; } return n; };
    return {
      nodes: A.nodes, w, arena: A, toss: () => T.toss('눈덩이'), come: A.come, gone: A.gone, thing: A.thing, tick: () => A.tick(), enter() { X.mine({ no: st.no, h: 3, o: 0, by: {} }, true); w.enter(); ui.call(st.team ? `나는 ${TEAM[teamOf(X.id)][1]}이에요` : '눈덩이를 던져서 맞히세요', true, 3400); }, leave: () => w.leave(), end() { ended = true; w.halt(); A.lock(true); people.forEach(p => w.gesture(p, 'dance', 4000)); },
      board: () => { const list = A.everyone().map(v => ({ id: v.id, n: v.n, a: v.a, me: v.me, v: points(v.id), t: teamOf(v.id) })), sum = [0, 1].map(k => list.filter(v => v.t === k).reduce((a, v) => a + v.v, 0)); return list.map(v => ({ ...v, c: st.team ? ['red', 'blue'][v.t] : '', sub: st.team ? `${TEAM[v.t][1]} ${sum[v.t]}점` : '' })); }
    };
  }
});
