/* ═══════════════════════════════════════════════════════════
   4. 픽셀 그림
   방 하나는 160×60 도트. 학습자의 코드에서 나온 값(s)으로 그린다.
   빛은 늘 왼쪽 위에서 온다: [기본, 그늘, 빛]
   ═══════════════════════════════════════════════════════════ */
const Art = (() => {
  const W = 160, H = 60, FLOOR = 50;
  const K = '#2b2a3d', WHITE = '#fffdf6';
  const C = World.COLORS;
  const WOOD = ['#a9693f', '#7f4a2b', '#cf9058'], STEEL = ['#8c9bb4', '#66748f', '#b9c6da'], DARK = ['#35344b', '#242338', '#4b4a66'], PAPER = ['#fffaf0', '#dcd3c1', '#ffffff'];

  /* 구역마다 벽지, 바닥, 바깥벽 색이 다르다 */
  const ZONE = [
    { wall: '#f6cfa4', line: '#efbf8e', base: '#c98a5c', floor: ['#a9633e', '#8a4c2e', '#c67e50'], out: ['#d2553a', '#a33d29', '#ea7a5a'] },
    { wall: '#a9ddd0', line: '#98cfc1', base: '#5f9f92', floor: ['#7b6a62', '#5f504a', '#998780'], out: ['#1f8a80', '#14655e', '#3fae9f'] },
    { wall: '#fbe093', line: '#f5d277', base: '#cf9c3c', floor: ['#a7683a', '#865029', '#c4844f'], out: ['#eea421', '#bf7d10', '#ffc653'] },
    { wall: '#bcd0ea', line: '#a9c0df', base: '#6c84ab', floor: ['#5d6a84', '#465069', '#7a88a4'], out: ['#4a6fb5', '#335191', '#6f92d3'] },
    { wall: '#efc0b4', line: '#e5ad9f', base: '#ad6a5d', floor: ['#8d5d48', '#6e4535', '#aa7860'], out: ['#a84a63', '#80344a', '#c96c84'] },
    { wall: '#26346e', line: '#2e3e80', base: '#55639a', floor: ['#8b93ad', '#6a7190', '#aab1c7'], out: ['#4b4f8f', '#35386d', '#6e73b5'] },
    { wall: '#c4e8fa', line: '#ffffff', base: '#8fc4de', floor: ['#eef4f7', '#cfdde4', '#ffffff'], out: ['#4f9fc4', '#2a6b88', '#8fd0ea'] },
    { wall: '#eee6fb', line: '#e2d5f6', base: '#b89ad8', floor: ['#8d7bb0', '#6f5f90', '#ab9acb'], out: ['#8a5fb8', '#65418f', '#b892dd'] },
    { wall: '#2b3553', line: '#354163', base: '#56648a', floor: ['#56627e', '#3f4a63', '#7a88a8'], out: ['#3d4a66', '#28324a', '#6b7ca0'] }
  ];

  /* ── 작은 그림(스프라이트) ── */
  const INK = {
    k: K, w: '#fffdf6', r: '#e5533f', R: '#b93a2b', y: '#ffd44d', Y: '#e0a51e', g: '#5bb35a', G: '#35803f', b: '#3f7fd9', B: '#2a5cad',
    o: '#f79448', O: '#d06a24', n: '#a9693f', N: '#7a4629', t: '#eab676', T: '#f8d7a3', p: '#f6a6bb', P: '#dd7f99', v: '#9a79d6', V: '#7656b1',
    s: '#c9d0dc', S: '#8f98ab', c: '#84c9f2', C: '#5ca8d8', m: '#7fd6bd', M: '#5bb79d'
  };
  const ICON = {
    모자: ['.........', '...rrr...', '..rrrrr..', '.rrwrrrr.', '.rrrrrrR.', '.RRRRRRR.', 'rrrrrrrrr', 'RRRRRRRRR', '.........'],
    장갑: ['...bbb...', '..bbbbb..', '..bbbbb.b', '..bbbbbbb', '..bbbbbb.', '..bbbbb..', '..BBBBB..', '..wwwww..', '..sssss..'],
    열쇠: ['.........', '.yyy.....', 'yY.Yy....', 'y...yyyyy', 'yY.Yy.y.y', '.yyy..Y.Y', '.YYY.....', '.........', '.........'],
    책: ['.ggggggg.', '.gwwwwwG.', '.gggggGG.', '.gyyyyGG.', '.gggggGG.', '.gggggGG.', '.gggggGG.', '.wwwwwwG.', '.GGGGGGG.'],
    사과: ['....nGG..', '....nG...', '..rrnrr..', '.rwrrrrr.', '.rwrrrrR.', '.rrrrrrR.', '.rrrrrRR.', '..rrrRR..', '...r.R...'],
    물고기: ['.........', '...ooo...', '..oooooo.', '.okooooow', '.ooooooow', '.ooOoooo.', '..OOOOO..', '...ooo...', '.........'],
    별: ['....y....', '...yyy...', '...ywy...', 'yyyyyyyyy', '.yyyyyyY.', '..yyyyY..', '..yyYyY..', '.yyY.YyY.', '.YY...YY.'],
    공: ['..rrrrr..', '.rwwrrww.', 'rwwrrwwwr', 'rrrrwwwrr', 'rrrwwwrrR', 'rrwwwrrrR', 'rwwwrrrRR', '.wwrrrRR.', '..RRRRR..'],
    우산: ['....k....', '..vvvvv..', '.vvvvvvv.', 'vVvvVvvVv', 'v.vv.vv.v', '....k....', '....k....', '....k.k..', '.....k...'],
    화분: ['..g...g..', '..gg.gg..', '...gGg...', '....G....', '.ooooooo.', '..oooOO..', '..oooOO..', '...ooO...', '...ooO...'],
    선물: ['..p...p..', '...ppp...', 'ccccpcccc', 'cccCpcccC', 'PPPPPPPPP', 'ccccpcccC', 'ccccpcccC', 'ccccpcccC', 'CCCCPCCCC'],
    빵: ['..TTTTTT..', '.TTtTTtTt.', 'TTtTTtTTtt', 'tttttttttt', 'nttttttttn', '.nnnnnnnn.'],
    동전: ['yyyyyyyyyy', 'YYYYYYYYYY', '.NNNNNNNN.'],
    음표: ['..yyyyyy.', '..yyyyyy.', '..y....y.', '..y....y.', '..y....y.', '..y..yyy.', 'yyy.yyyY.', 'yyY..YY..', '.Y.......'],
    전구: ['...yyy...', '..ywyyy..', '..wyyyy..', '..yyyyy..', '..yyyyY..', '...yyY...', '...sss...', '...SSS...', '....S....'],
    반짝: ['..w..', '..w..', 'wwwww', '..w..', '..w..']
  };
  /* 7×7 표정 그림 */
  const EMO = {
    하트: ['.......', '.rr.rr.', 'rwrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'],
    별: ['...y...', '...y...', 'yyyyyyy', '.yywyy.', '..yyy..', '.yy.yy.', '.Y...Y.'],
    음표: ['..bbbbb', '..b...b', '..b...b', '..b...b', 'bbb.bbb', 'bbb.bbb', '.......'],
    꽃: ['..pp...', '.pppp..', 'pp.y.pp', 'ppyyypp', '.p.y.p.', '..pgp..', '...g...'],
    느낌표: ['..ooo..', '..ooo..', '..ooo..', '...o...', '.......', '..ooo..', '..ooo..'],
    점점점: ['.......', '.......', '.......', 'kk.kk.k', 'kk.kk.k', '.......', '.......'],
    졸음: ['bbbbb..', '...b...', '..b....', '.b.....', 'bbbbb..', '.......', '.......'],
    물방울: ['...c...', '...c...', '..ccc..', '.cwccc.', '.ccccc.', '..ccc..', '.......']
  };
  const FISHBREAD = ['....tttt......', '..tttttttt..tt', '.tktTttttttttt', 'ttttTtnttntttn', 'ttttttnttntttn', '.nttttttttnttn', '..nnttttnn..nn', '....nnnn......'];

  /* 주민: b 몸, d 그늘, l 배, e 귀 안쪽, k 눈, p 볼, o 부리 */
  const BODY = {
    cat: [['.b........b.', '.bb......bb.', '.beb....beb.', '.bbbbbbbbbb.', 'bbbdbbbbdbbb', 'bbbkbbbbkbbb', 'bbbkbbbbkbbb', 'bplbbkkbblpb', '.bbbllllbbb.', '..bbbbbbbb..', '..bbllllbb.d', '..bbllllbbdd', '..dd....dd..'], ['#9aa3b5', '#737d92', '#f2f3f5', '#f6a6bb']],
    rabbit: [['..bb....bb..', '..be....eb..', '..be....eb..', '..bbb..bbb..', '.bbbbbbbbbb.', 'bbbbbbbbbbbb', 'bbbkbbbbkbbb', 'bbbkbbbbkbbb', 'bplbbeebblpb', '.bbbllllbbb.', '..bbbbbbbb..', '..bbllllbb..', '..dd....dd..'], ['#fbf6ee', '#d6cabb', '#ffffff', '#f6a6bb']],
    bear: [['.bb......bb.', 'beeb....beeb', 'bbbbbbbbbbbb', 'bbbbbbbbbbbb', 'bbbkbbbbkbbb', 'bbbkbbbbkbbb', 'bbbllllllbbb', 'bbbllkkllbbb', '.bbbllllbbb.', '..bbbbbbbb..', '.bbbllllbbb.', '..bbllllbb..', '..dd....dd..'], ['#a06a42', '#764a2b', '#ecc79b', '#d9a06f']],
    dog: [['............', '..bbbbbbbb..', '.bbbbbbbbbb.', 'ddbbbbbbbbdd', 'ddbkbbbbkbdd', 'ddbkbbbbkbdd', 'ddbbllllbbdd', 'ddbblkklbbdd', '.dbbllllbbd.', '..bbbppbbb..', '..bbbbbbbb.b', '..bbllllbbbb', '..dd....dd..'], ['#f0c98c', '#b67c41', '#fff6e4', '#f6a6bb']],
    fox: [['b..........b', 'bb........bb', 'beb......beb', 'bbbbbbbbbbbb', 'bbbbbbbbbbbb', 'bbbkbbbbkbbb', 'bllkbbbbkllb', 'bllllkklllll', '.bllllllllb.', '..bbllllbb..', '..bbllllbbbb', '..bbllllbbll', '..dd....dd..'], ['#f0813a', '#8d4420', '#fff3e2', '#5b3426']],
    penguin: [['...bbbbbb...', '..bbbbbbbb..', '.bbbbbbbbbb.', '.bbllbbllbb.', '.blkllllklb.', '.blkllllklb.', '.bllloolllb.', '.bbllllllbb.', 'bbbllllllbbb', 'bbllllllllbb', '.bllllllllb.', '..bllllllb..', '..ooo..ooo..'], ['#3d4a72', '#2a3454', '#ffffff', '#f79448']],
    frog: [['..bb....bb..', '.bwwb..bwwb.', '.bwkb..bkwb.', '.bbbbbbbbbb.', 'bbbbbbbbbbbb', 'bbbbbbbbbbbb', 'bpkbbbbbbkpb', 'bbbkkkkkkbbb', '.bbllllllbb.', '..bllllllb..', '.bbllllllbb.', '.bb.bbbb.bb.', '.dd......dd.'], ['#72bf5a', '#478a3a', '#e6f4b8', '#f6a6bb']],
    chick: [['.....bb.....', '..bbbbbbbb..', '.bbbbbbbbbb.', '.bbbbbbbbbb.', 'bbbkbbbbkbbb', 'bbbkbbbbkbbb', 'bpbbboobbbpb', 'bbbbbbbbbbbb', 'dbbbbbbbbbbd', 'dbbbllllbbbd', '.bbbllllbbb.', '..bbbbbbbb..', '...o....o...'], ['#ffd858', '#e0a92a', '#fff1b0', '#f6a6bb']],
    duck: [['....bbbb....', '..bbbbbbbb..', '.bbbbbbbbbb.', '.bbkbbbbkbb.', '.bbkbbbbkbb.', '.bbboooobbb.', '.bboooooobb.', '..bbbbbbbb..', '.bbbbbbbbbb.', 'dbbbbbbbbbbd', 'ddbbbbbbbbdd', '..bbbbbbbb..', '...oo..oo...'], ['#fffdf4', '#cfd6dd', '#ffffff', '#f6a6bb']],
    pig: [['.bb......bb.', '.beb....beb.', '.bbbbbbbbbb.', 'bbbbbbbbbbbb', 'bbbkbbbbkbbb', 'bbbkbbbbkbbb', 'bbbeeeeeebbb', 'bbbekeekebbb', '.bbeeeeeebb.', '..bbbbbbbb..', '..bbllllbb..', '..bbllllbb..', '..dd....dd..'], ['#f7b3c2', '#cf7c92', '#fdd6de', '#ee90a8']]
  };
  const KIND = { 토끼: 'rabbit', 곰: 'bear', 펭귄: 'penguin', 고양이: 'cat', 여우: 'fox', 개구리: 'frog', 병아리: 'chick', 강아지: 'dog', 개: 'dog', 오리: 'duck', 돼지: 'pig' };

  /* 비버 반장 */
  const BEAVER = ['......hhhhhh........', '....hhhwwhhhhh......', '...hhhwwhhhhhhh.....', '..hhhhhhhhhhhhhh....', '.HHHHHHHHHHHHHHHH...', '..bbbbbbbbbbbbbb....', '.bbbbbbbbbbbbbbbb...', '.bbbkkbbbbbbkkbbb...', '.bbbkkbbbbbbkkbbb...', '.bbpccccckcccpbbb...', '..bbcccckkkccccbb...', '..bbbcccccccccbbb...', '...bbbbbwwbbbbbb....', '..oobbbbwwbbbboo..DD', '.boooobbbbbbooooDDDD', '.booyooccccooyobDNDD', '.bbooyocccoyoobbDDND', '..boooyccccoyoobDNDD', '...bbbbccccbbbb.DDD.', '...DDDD....DDDD.....'];
  const BEAVER_INK = { h: '#ffd400', H: '#dba400', b: '#a4683d', c: '#e9c194', D: '#6b4026', N: '#553220', o: '#f26b2e', y: '#fff36b', k: K, w: '#ffffff', p: '#ee9a86' };

  /* 3×5 숫자 */
  const DIGIT = { 0: '757557', 1: '262227' }; // 아래에서 채운다
  const D35 = { 0: ['111', '101', '101', '101', '111'], 1: ['010', '110', '010', '010', '111'], 2: ['111', '001', '111', '100', '111'], 3: ['111', '001', '111', '001', '111'], 4: ['101', '101', '111', '001', '001'], 5: ['111', '100', '111', '001', '111'], 6: ['111', '100', '111', '101', '111'], 7: ['111', '001', '001', '010', '010'], 8: ['111', '101', '111', '101', '111'], 9: ['111', '101', '111', '001', '111'], '-': ['000', '000', '111', '000', '000'], '.': ['000', '000', '000', '000', '010'] };

  /* ── 붓 ── */
  function brush(c, t = 0, fx = {}) {
    const spots = [];
    const r = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    const a = (v, f) => { const o = c.globalAlpha; c.globalAlpha = o * v; f(); c.globalAlpha = o; };
    const box = (x, y, w, h, [m, d, l]) => { r(x, y, w, h, m); r(x, y, w, 1, l); r(x, y, 1, h, l); r(x, y + h - 1, w, 1, d); r(x + w - 1, y, 1, h, d); };
    const disc = (x, y, rad, col) => { for (let dy = -rad; dy <= rad; dy++) { const dx = Math.floor(Math.sqrt(rad * rad - dy * dy) + 0.4); r(x - dx, y + dy, dx * 2 + 1, 1, col); } };
    const line = (x0, y0, x1, y1, col) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) r(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, 1, 1, col); };
    const map = (rows, x, y, ink, flip) => { for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) { const col = ink[rows[j][i]]; if (col) r(x + (flip ? rows[j].length - 1 - i : i), y + j, 1, 1, col); } };
    const icon = (name, x, y) => map(ICON[name] || ICON.선물, x, y, INK);
    const shade = (x, y, w) => a(0.18, () => { r(x, y, w, 1, '#000'); r(x + 1, y + 1, w - 2, 1, '#000'); });
    /* 주민. hop이면 살짝 뛴다 */
    const who = (kind, x, y, { flip, hop, col, still } = {}) => {
      const [rows, pal] = BODY[kind] || BODY.cat, p = col ? [col[0], col[1], pal[2], pal[3]] : pal;
      spots.push([x, y]); if (fx.party) hop = true;
      const up = hop ? [0, 1, 2, 1][(t + x) % 4] : still ? 0 : (t + x) % 24 < 2 ? 1 : 0, blink = !still && (t + x * 3) % 37 === 0;
      shade(x + 1, y + 12, 10);
      map(rows, x, y - up, { b: p[0], d: p[1], l: p[2], e: p[3], p: '#f48fa5', k: blink ? p[1] : K, o: '#f58a2c', w: '#fff' }, flip);
    };
    c.textBaseline = 'alphabetic';
    const width = s => { c.font = '12px Galmuri11, "IBM Plex Sans KR", sans-serif'; return Math.ceil(c.measureText(s).width); };
    /* 글자. w가 있으면 그 폭 안에서 흘러간다 */
    const txt = (s, x, y, col, { align = 'left', w, bold } = {}) => {
      s = String(s);
      c.font = (bold ? 'bold ' : '') + '12px Galmuri11, "IBM Plex Sans KR", sans-serif';
      const tw = Math.ceil(c.measureText(s).width);
      c.fillStyle = col;
      if (w && tw > w) {
        c.save(); c.beginPath(); c.rect(x, y - 1, w, 15); c.clip();
        const off = t % (tw + 24);
        c.fillText(s, x - off, y + 11); c.fillText(s, x - off + tw + 24, y + 11);
        c.restore(); return;
      }
      const room = w || 0;
      c.fillText(s, Math.round(align === 'center' ? x + (room - tw) / 2 : align === 'right' ? x + room - tw : x), y + 11);
    };
    const num = (s, x, y, col) => { s = String(s); for (let i = 0; i < s.length; i++) { const g = D35[s[i]]; if (g) g.forEach((row, j) => [...row].forEach((b, k) => b === '1' && r(x + i * 4 + k, y + j, 1, 1, col))); } return s.length * 4 - 1; };
    /* 말풍선 */
    const say = (s, x, y, w, tail = 8) => {
      r(x + 1, y, w - 2, 17, WHITE); r(x, y + 1, w, 15, WHITE); r(x + tail, y + 17, 4, 1, WHITE); r(x + tail, y + 18, 2, 1, WHITE);
      r(x + 1, y + 16, w - 2, 1, '#d9d2c3');
      txt(s, x + 4, y + 2, K, { w: w - 8 });
    };
    const glow = (x, y, rad, col, v = 0.25) => { a(v, () => disc(x, y, rad, col)); a(v * 0.9, () => disc(x, y, Math.round(rad * 0.6), col)); };
    /* 말풍선 속 작은 그림 */
    const emo = (name, x, y) => map(EMO[name] || EMO.하트, x, y, INK);
    return { c, t, spots, emo, r, a, box, disc, line, map, icon, shade, who, txt, width, num, say, glow };
  }

  /* 방의 뼈대 */
  function shell(g, z, D) {
    const p = ZONE[z], { r, a } = g;
    if (D && (D.w || D.e)) { Deco.paper(g, 0, 0, W, FLOOR, D.w || ['민무늬', z === 5 ? '#26346e' : p.wall, p.line]); a(0.10, () => r(0, 0, W, 3, '#1a1426')); if (D.w || z !== 5) { const b = D.w ? Deco.mix(D.w[1], '#1a1426', 0.35) : p.base; r(0, FLOOR - 3, W, 3, b); a(0.35, () => r(0, FLOOR - 3, W, 1, '#fff')); } Deco.ground(g, FLOOR, 6, D.f || [p.floor[0], '나무']); return; }
    if (z === 5) { roof(g); if (D && D.f) Deco.ground(g, FLOOR, 6, D.f); return; }
    r(0, 0, W, FLOOR, p.wall);
    if (z === 0) for (let x = 8; x < W; x += 10) r(x, 0, 3, FLOOR, p.line);
    if (z === 1) for (let y = 4; y < FLOOR; y += 8) for (let x = 6 + (y / 4 % 4 ? 5 : 0); x < W; x += 10) { r(x, y, 2, 2, p.line); }
    if (z === 2) for (let y = 0; y < FLOOR; y += 10) for (let x = 4 + (y % 20 ? 10 : 0); x < W; x += 20) r(x, y, 10, 10, p.line);
    if (z === 3) for (let x = 4; x < W; x += 31) { r(x, 0, 1, FLOOR, p.line); for (let y = 6; y < FLOOR; y += 18) { r(x + 3, y, 1, 1, p.base); r(x + 27, y, 1, 1, p.base); } }
    if (z === 4) for (let y = 0; y < FLOOR; y += 9) { r(0, y, W, 1, p.line); for (let x = (y / 9 % 2) * 20 + 14; x < W; x += 40) r(x, y, 1, 9, p.line); }
    /* 7구역은 떠가는 구름, 8구역은 무지개, 9구역은 별이 보이는 둥근 창 */
    if (z === 6) [[10, 10, 26], [118, 6, 30], [60, 24, 22], [132, 30, 20], [4, 32, 18]].forEach(([x, y, w], i) => { const d = Math.round(Math.sin((g.t + i * 30) / 26) * 2); r(x + d, y + 3, w, 4, p.line); r(x + 3 + d, y, w * 0.5, 4, p.line); r(x + w * 0.45 + d, y + 1, w * 0.35, 3, p.line); });
    if (z === 7) ['#f58474', '#fdbb82', '#ffe891', '#8fd384', '#84c9f2', '#bfa6ec'].forEach((col, i) => { for (let x = 4; x < W - 4; x += 2) r(x, 6 + i * 3 + ((x - 80) / 80) ** 2 * 26, 2, 3, col); });
    if (z === 8) { for (let x = 4; x < W; x += 38) r(x, 0, 1, FLOOR, p.line); [[19, 20], [141, 20]].forEach(([x, y], k) => { g.disc(x, y, 13, '#6b7ca0'); g.disc(x, y, 11, '#0f1838'); for (let i = 0; i < 9; i++) { const q = (i * 53 + k * 31) % 360, d = 2 + (i * 7) % 8; if ((g.t + i * 9) % 50 > 4) r(x + Math.cos(q) * d, y + Math.sin(q) * d, 1, 1, i % 3 ? '#c9d4ff' : '#fff6c9'); } }); }
    a(0.10, () => r(0, 0, W, 3, '#3a1f10')); a(0.07, () => r(0, 3, W, 2, '#3a1f10'));
    r(0, FLOOR - 3, W, 3, p.base); a(0.35, () => r(0, FLOOR - 3, W, 1, '#fff'));
    r(0, FLOOR, W, 6, p.floor[0]); r(0, FLOOR, W, 1, p.floor[2]); r(0, FLOOR + 3, W, 1, p.floor[1]);
    for (let x = 13; x < W; x += 29) { r(x, FLOOR + 1, 1, 2, p.floor[1]); r(x + 13, FLOOR + 4, 1, 2, p.floor[1]); }
    if (D && D.f) Deco.ground(g, FLOOR, 6, D.f);
  }
  function roof(g) {
    const { r, a, t } = g, sky = ['#1c2760', '#22306c', '#2a3b7c', '#36498c', '#475a9b'];
    sky.forEach((s, i) => r(0, i * 9, W, i === 4 ? 14 : 9, s));
    for (let i = 0; i < 26; i++) { const x = (i * 47 + 11) % W, y = (i * 29 + 5) % 36; if ((t + i * 5) % 40 > 3) r(x, y, 1, 1, i % 4 ? '#c9d4ff' : '#fff6c9'); }
    /* 먼 도시 */
    for (let i = 0; i < 20; i++) { const h = 6 + (i * 7) % 11; r(i * 8, FLOOR - h, 7, h, '#27356f'); if (i % 3) r(i * 8 + 2, FLOOR - h + 2, 1, 1, '#ffd97a'); if (i % 2) r(i * 8 + 4, FLOOR - h + 4, 1, 1, '#ffd97a'); }
    for (let x = 4; x < W; x += 12) r(x, FLOOR - 9, 2, 9, '#8b93ad'); r(0, FLOOR - 10, W, 2, '#aab1c7'); r(0, FLOOR - 5, W, 1, '#8b93ad');
    const p = ZONE[5]; r(0, FLOOR, W, 6, p.floor[0]); r(0, FLOOR, W, 1, p.floor[2]); for (let x = 20; x < W; x += 30) r(x, FLOOR + 1, 1, 5, p.floor[1]);
  }
  function frame(g, z, out) {
    const o = out || ZONE[z].out, { r } = g;
    r(0, 56, W, 4, o[0]); r(0, 56, W, 1, o[2]); r(0, 59, W, 1, o[1]);
    if (z !== 5) { r(0, 0, 4, 56, o[0]); r(0, 0, 1, 56, o[2]); r(3, 0, 1, 56, o[1]); r(W - 4, 0, 4, 56, o[0]); r(W - 4, 0, 1, 56, o[2]); r(W - 1, 0, 1, 56, o[1]); }
  }
  /* 창문 하나 */
  const pane = (g, x, y, w, h, sky = ['#9fdcf6', '#c9eefb']) => {
    g.box(x, y, w, h, PAPER); g.r(x + 2, y + 2, w - 4, h - 4, sky[0]); g.r(x + 2, y + (h >> 1), w - 4, h - 2 - (h >> 1), sky[1]);
    g.a(0.55, () => { for (let i = 0; i < 4; i++) g.r(x + 4 + i, y + h - 5 - i * 2, 2, 2, '#fff'); });
  };
  const table = (g, x, y, w) => { g.r(x + 2, y + 2, 2, FLOOR - y - 2, WOOD[1]); g.r(x + w - 4, y + 2, 2, FLOOR - y - 2, WOOD[1]); g.box(x, y, w, 3, WOOD); g.shade(x, FLOOR, w); };
  const plant = (g, x, y = FLOOR) => { g.r(x + 1, y - 6, 7, 6, '#e07a4a'); g.r(x, y - 7, 9, 2, '#f08f5c'); g.r(x + 6, y - 5, 2, 5, '#b9572f'); [[4, -16, 2, 9], [1, -14, 3, 3], [6, -13, 3, 3], [0, -11, 3, 2], [7, -10, 2, 2], [3, -18, 3, 3]].forEach(([a, b, w, h], i) => g.r(x + a, y + b, w, h, i % 2 ? '#5bb35a' : '#3d8c44')); };

  /* ── 방 30개 ── */
  const ROOM = {
    /* 웹 층: 큰 모니터에 학습자가 만든 페이지가 도트로 나온다 */
    web(g, s) {
      const { r, box, a, icon, who, t } = g, X = 44, Y = 6, MW = 72, MH = 40, shot = s.shot;
      box(X - 3, Y - 3, MW + 6, MH + 6, DARK); r(X + 30, Y + MH + 3, 12, 2, '#4b4a66'); r(X + 24, FLOOR - 1, 24, 1, '#4b4a66');
      if (!shot) { r(X, Y, MW, MH, '#16448f'); r(X + 5, Y + 6, 22, 2, '#ffdf5c'); r(X + 5, Y + 11, 34, 2, '#bfe7ff'); if (t % 8 < 4) r(X + 5, Y + 16, 2, 4, '#fff'); }
      else {
        const c = g.c; c.save(); c.beginPath(); c.rect(X, Y, MW, MH); c.clip(); r(X, Y, MW, MH, shot.bg || '#fff');
        for (const [k, x, y, w, h, v] of shot.items || []) {
          const px = X + x * MW, py = Y + y * MH, pw = Math.max(1, w * MW), ph = Math.max(1, h * MH);
          if (k === 'b') r(px, py, pw, ph, v);
          if (k === 'l') { r(px, py, pw, 1, v); r(px, py + ph - 1, pw, 1, v); r(px, py, 1, ph, v); r(px + pw - 1, py, 1, ph, v); }
          if (k === 't') { const bar = Math.max(1, Math.round(ph * 0.45)); for (let q = 0; q < pw - 0.5; q += 4) r(px + q, py + (ph - bar) / 2, Math.min(3, pw - q), bar, v); }
          if (k === 'i') { const [rows, pal] = v === 'beaver' ? [BEAVER, null] : BODY[v] || [ICON[PICS[v]] || ICON.선물, null], ink = pal ? { b: pal[0], d: pal[1], l: pal[2], e: pal[3], p: '#f48fa5', k: K, o: '#f58a2c', w: '#fff' } : v === 'beaver' ? BEAVER_INK : INK, iw = Math.round(pw), ih = Math.round(ph); for (let j = 0; j < ih; j++) for (let i = 0; i < iw; i++) { const col = ink[rows[Math.floor(j * rows.length / ih)][Math.floor(i * rows[0].length / iw)]]; if (col) r(px + i, py + j, 1, 1, col); } }
        }
        c.restore(); a(0.08, () => { for (let i = 0; i < 9; i++) r(X + 52 + i, Y + 2 + i, 8, 1, '#fff'); });
      }
      if (s.who === 'beaver') beaver(g, 14, 30, t, 'idle'); else who(s.who || 'cat', 18, 37);
      const [p, q] = s.deco || ['화분', '책']; r(124, 36, 28, 2, '#a9693f'); r(127, 38, 2, 3, '#7f4a2b'); r(147, 38, 2, 3, '#7f4a2b'); icon(p, 125, 27); icon(q, 139, 27);
    },
    sign(g, s) {
      const { r, box, txt, t, who, a } = g, L = (s.lines || []).filter(x => x);
      r(20, 0, 1, 5, '#8a6a55'); r(100, 0, 1, 5, '#8a6a55');
      box(8, 4, 106, 32, DARK); r(11, 7, 100, 26, '#171627');
      for (let i = 0; i < 26; i++) { const on = L.length && (i + (t >> 2)) % 3; const col = on ? '#ffd44d' : '#6b5d4a'; r(10 + i * 4, 5, 1, 1, col); r(10 + i * 4, 34, 1, 1, col); }
      if (!L.length) for (let y = 11; y < 32; y += 4) for (let x = 15; x < 108; x += 4) r(x, y, 1, 1, '#2f2d48');
      if (L[0]) { a(0.16, () => r(11, L[1] ? 8 : 12, 100, 13, '#ffd44d')); txt(L[0], 14, L[1] ? 8 : 14, '#ffe27a', { align: 'center', w: 94 }); }
      if (L[1]) { a(0.14, () => r(11, 20, 100, 13, '#ff8fab')); txt(L[1], 14, 20, '#ffa9c0', { align: 'center', w: 94 }); }
      box(119, 11, 34, 39, WOOD); pane(g, 122, 14, 13, 33); pane(g, 137, 14, 13, 33); r(133, 31, 1, 5, '#ffd44d'); r(138, 31, 1, 5, '#ffd44d');
      box(117, 7, 38, 5, ['#3d8c44', '#2b6a33', '#5bb35a']);
      r(115, 49, 42, 2, '#7d4b6b');
      plant(g, 8); who('cat', 30 + Math.abs((t >> 2) % 80 - 40), 38, { flip: (t >> 2) % 80 > 40 });
    },
    bakery(g, s) {
      const { r, box, txt, icon, who, map } = g;
      box(8, 5, 102, 45, WOOD);
      for (let j = 0; j < 3; j++) { r(11, 8 + j * 14, 96, 11, '#8a5332'); r(11, 8 + j * 14, 96, 2, '#6d3e24'); r(10, 19 + j * 14, 98, 2, '#d79a60'); }
      for (let i = 0; i < (s.n || 0); i++) map(ICON.빵, 12 + (i % 8) * 12, 13 + (i >> 3) * 14, INK);
      if (s.label) { const w = Math.min(86, g.width(s.label) + 16); const x = 59 - (w >> 1); r(58, 10, 2, 8, '#6d3e24'); box(x, 17, w, 18, PAPER); txt(s.label, x + 6, 19, '#b93a2b', { align: 'center', w: w - 12 }); }
      who('bear', 128, 24);
      box(114, 35, 42, 15, ['#f7f1e2', '#d8ccb2', '#ffffff']); r(114, 35, 42, 3, '#e5533f'); for (let x = 118; x < 154; x += 8) r(x, 41, 4, 9, '#eadfc6');
      box(118, 27, 11, 8, STEEL); r(120, 29, 7, 2, '#bff0c8');
      box(120, 5, 32, 15, ['#e5533f', '#b93a2b', '#f58474']); txt('빵', 120, 6, '#fff', { align: 'center', w: 32 });
    },
    myroom(g, s) {
      const { r, box, say, who, a, disc, t } = g, c = C[s.wall];
      if (c) { r(4, 0, 152, FLOOR - 3, c[0]); for (let x = 12; x < 156; x += 12) r(x, 0, 2, FLOOR - 3, c[2]); a(0.10, () => r(0, 0, W, 4, '#000')); r(4, FLOOR - 3, 152, 3, '#fffaf0'); r(4, FLOOR - 1, 152, 1, '#dcd3c1'); }
      else { box(132, 42, 9, 8, STEEL); r(133, 41, 7, 1, '#7fd6bd'); r(136, 33, 1, 8, '#a9693f'); }
      pane(g, 12, 7, 32, 25); r(27, 9, 2, 21, '#fffaf0'); r(10, 5, 5, 29, '#fff3df'); r(41, 5, 5, 29, '#fff3df'); r(14, 7, 1, 26, '#e6d3b4'); r(41, 7, 1, 26, '#e6d3b4'); r(9, 4, 38, 2, '#a9693f');
      box(100, 30, 50, 20, WOOD); r(103, 35, 44, 11, '#fffaf0'); r(103, 38, 33, 9, '#e5533f'); for (let x = 106; x < 136; x += 8) r(x, 38, 3, 9, '#f58474'); r(137, 35, 9, 5, '#dfeaf7'); box(147, 24, 5, 26, WOOD); g.shade(100, 50, 52);
      box(112, 7, 26, 17, WOOD); r(114, 9, 22, 13, '#84c9f2'); disc(130, 13, 2, '#fff0a0'); r(114, 17, 22, 5, '#5bb35a'); r(119, 14, 6, 4, '#3d8c44');
      r(48, 50, 46, 3, '#9a79d6'); r(50, 51, 42, 1, '#bfa6ec');
      if (s.cat) { const w = Math.min(64, g.width(s.cat) + 9); say(s.cat, 66 - (w >> 1) + 6, 12, w, (w >> 1) - 3); who('cat', 66, 38, { col: ['#f7a64a', '#c9752a'] }); }
      else { box(62, 42, 20, 8, ['#c98f5a', '#9c683b', '#e2b07c']); r(66, 44, 12, 1, '#7f4a2b'); }
      void t;
    },
    plant(g, s) {
      const { r, box, who, disc, a, t } = g, c = C[s.pot] || ['#c9b8a4', '#a0907e', '#e0d3c2'], h = s.h || 0;
      r(4, 0, 152, 47, '#c8ecf5'); r(4, 24, 152, 23, '#dff5f4'); a(0.5, () => { disc(132, 10, 6, '#fff6c0'); }); disc(132, 10, 4, '#ffe27a');
      for (let i = 0; i < 6; i++) r(4 + i * 30, 0, 2, 47, '#f6fbf5'); r(4, 22, 152, 2, '#f6fbf5'); a(0.35, () => r(4, 24, 152, 1, '#7fb9bd'));
      box(106, 32, 46, 3, WOOD); r(110, 35, 2, 15, WOOD[1]); r(146, 35, 2, 15, WOOD[1]); plant(g, 110, 32); plant(g, 124, 32); plant(g, 138, 32);
      r(48, 12, 2, 31, '#fffaf0'); for (let i = 0; i < 9; i++) r(46, 39 - i * 4, i % 3 === 2 ? 5 : 3, 1, '#b08a63');
      for (let i = 0; i < h; i++) { const y = 39 - i * 4, side = i % 2; r(76, y - 3, 3, 4, '#3d8c44'); r(76, y - 3, 1, 4, '#5bb35a'); const sway = (t >> 3) % 2 && i > 5 ? 1 : 0; r(side ? 79 : 68 + sway, y - 3, 8 - (i > 6 ? 2 : 0), 3, '#5bb35a'); r(side ? 81 : 69 + sway, y - 4, 4, 1, '#8fd384'); r(side ? 80 : 70, y - 1, 5, 1, '#3d8c44'); }
      if (h >= 5) { const y = 36 - h * 4 + 1; [[-4, 0], [4, 0], [0, -4], [0, 4]].forEach(([dx, dy]) => disc(77 + dx, y + dy, 2, '#f48fa5')); disc(77, y, 2, '#ffe27a'); }
      else if (h) disc(77, 37 - h * 4, 2, '#8fd384');
      r(65, 40, 25, 4, c[0]); r(65, 40, 25, 1, c[2]); r(65, 43, 25, 1, c[1]); for (let i = 0; i < 6; i++) r(67 + (i >> 1), 44 + i, 21 - (i >> 1) * 2, 1, i > 4 ? c[1] : c[0]); r(84, 44, 2, 6, c[1]); g.shade(64, 50, 27);
      who('frog', 16, 38); box(30, 43, 11, 7, ['#3f7fd9', '#2a5cad', '#7aabf0']); r(41, 42, 4, 2, '#3f7fd9'); r(32, 40, 6, 1, '#2a5cad');
    },
    radio(g, s) {
      const { r, box, say, who, t, disc } = g, on = !!s.text;
      if (!g.bare) for (let y = 4; y < 46; y += 7) for (let x = 6; x < 156; x += 7) { r(x, y, 5, 5, '#e9b687'); r(x, y, 5, 1, '#f3c89e'); r(x, y + 4, 5, 1, '#d79f6d'); }
      box(10, 5, 42, 16, on ? ['#e5533f', '#b93a2b', '#ff9a86'] : DARK); g.txt('방송중', 10, 7, on ? '#fff' : '#6b6a88', { align: 'center', w: 42 });
      who('rabbit', 20, 26);
      box(8, 38, 46, 12, WOOD); r(8, 38, 46, 2, '#e2b07c'); r(38, 30, 1, 8, K); r(36, 24, 5, 7, '#4b4a66'); r(36, 24, 5, 1, '#8c9bb4'); r(37, 26, 3, 1, '#8c9bb4'); r(37, 28, 3, 1, '#8c9bb4');
      box(60, 27, 24, 23, DARK); const p = on && t % 4 < 2 ? 1 : 0; disc(72, 38, 7 + p, '#4b4a66'); disc(72, 38, 4 + p, '#8c9bb4'); disc(72, 38, 1, K); box(126, 27, 24, 23, DARK); disc(138, 38, 7 + p, '#4b4a66'); disc(138, 38, 4 + p, '#8c9bb4'); disc(138, 38, 1, K);
      for (let i = 0; i < 6; i++) { const h = on ? 3 + ((i * 5 + t * 3) % 13) : 2; r(91 + i * 5, 50 - h, 3, h, i % 2 ? '#1f8a80' : '#3fae9f'); }
      if (on) say(s.text, 58, 5, 94, 6);
    },
    cafe(g, s) {
      const { r, box, txt, who, t, a } = g;
      const tint = { 코코아: '#7a4629', 커피: '#4a2b1c', 딸기: '#f48fa5', 녹차: '#8cc36a', 말차: '#8cc36a', 우유: '#fffdf6', 콜라: '#4a2b1c', 오렌지: '#f79448' }, k = Object.keys(tint).find(x => (s.menu || '').includes(x)), col = tint[k] || '#c98f5a';
      box(8, 1, 78, 27, WOOD); r(10, 3, 74, 23, '#2d5a4a'); r(10, 3, 74, 1, '#1f4337'); txt(s.menu || '오늘의 메뉴', 14, 3, '#fff7df', { w: 66 }); txt(s.total ? s.total + '원' : '0원', 14, 14, '#ffe27a', { w: 66, align: 'right' });
      for (const x of [100, 126, 150]) { r(x, 0, 1, 7, K); r(x - 4, 7, 9, 3, '#e5533f'); r(x - 3, 6, 7, 1, '#f58474'); a(0.16, () => { for (let i = 0; i < 20; i++) r(x - 4 - (i >> 1), 10 + i, 9 + (i >> 1) * 2, 1, '#fff3b0'); }); }
      who('fox', 92, 25); box(128, 18, 22, 18, STEEL); r(131, 21, 16, 4, '#35344b'); r(133, 22, 2, 2, '#5bb35a'); r(137, 22, 2, 2, '#e5533f'); r(135, 28, 8, 2, '#35344b'); r(138, 30, 2, 3, '#35344b');
      r(4, 36, 152, 3, '#f2c98f'); r(4, 38, 152, 1, '#c98f5a'); r(4, 39, 152, 11, '#8a5332'); for (let x = 10; x < 156; x += 16) box(x, 41, 13, 8, ['#a9693f', '#7f4a2b', '#c0814f']);
      for (let i = 0; i < (s.count || 0); i++) { const x = 12 + i * 10; r(x, 29, 7, 7, '#fffdf6'); r(x + 6, 29, 1, 7, '#d9d2c3'); r(x + 7, 31, 2, 1, '#fffdf6'); r(x + 8, 31, 1, 3, '#fffdf6'); r(x + 7, 33, 1, 1, '#fffdf6'); r(x + 1, 30, 5, 2, col); if ((t + i * 3) % 12 < 6) a(0.6, () => r(x + 2, 26, 1, 2, '#fff')); else a(0.6, () => r(x + 4, 25, 1, 2, '#fff')); }
    },
    lamps(g, s) {
      const { r, a, who, icon, disc, map } = g, on = s.on || [], lit = on.filter(Boolean).length;
      const at = [26, 62, 98, 134];
      at.forEach((x, i) => { table(g, x - 10, 40, 20); icon(['책', '화분', '사과', '공'][i], x - 4, 31); });
      who('chick', 74, 38);
      a(0.5 - lit * 0.115, () => r(4, 0, 152, 56, '#1b1d3a'));
      at.forEach((x, i) => {
        r(x, 0, 1, 8, K);
        if (on[i]) { a(0.30, () => { for (let y = 14; y < 50; y++) { const w = 6 + Math.round((y - 14) * 0.42); r(x - w, y, w * 2 + 1, 1, '#fff2a8'); } }); g.glow(x, 15, 9, '#fff2a8', 0.35); }
        for (let j = 0; j < 6; j++) r(x - 3 - j, 8 + j, 7 + j * 2, 1, j < 1 ? '#3fae9f' : '#1f8a80'); r(x - 8, 13, 17, 1, '#14655e');
        disc(x, 15, 2, on[i] ? '#fffbe0' : '#6f7787');
      });
      void map;
    },
    rain(g, s) {
      const { r, box, who, t, disc, a, txt, line } = g, wet = s.rain;
      box(14, 2, 92, 32, PAPER); r(17, 5, 86, 26, wet ? '#7d92ad' : '#84c9f2'); r(17, 19, 86, 12, wet ? '#93a6bd' : '#b4e1fa');
      if (wet) { for (const [x, y, w] of [[24, 8, 22], [56, 7, 28], [80, 9, 18]]) { r(x, y, w, 4, '#5f728d'); r(x + 3, y - 1, w - 8, 1, '#5f728d'); r(x + 2, y + 4, w - 4, 1, '#6c7f9a'); } for (let i = 0; i < 26; i++) { const x = 18 + (i * 23) % 84, y = 12 + ((i * 7 + t * 3) % 15); r(x, y, 1, 3, '#d5e4f4'); } }
      else { disc(86, 13, 4, '#ffe27a'); g.glow(86, 13, 8, '#fff2a8', 0.3); const x = 24 + (t >> 3) % 40; r(x, 17, 18, 4, '#fff'); r(x + 4, 14, 9, 3, '#fff'); }
      r(17, 27, 86, 4, '#5b8f5e'); r(30, 23, 8, 5, '#4c7f52'); r(64, 24, 12, 4, '#4c7f52'); r(59, 5, 2, 26, '#fffaf0'); r(12, 33, 96, 3, '#fffaf0'); r(12, 35, 96, 1, '#dcd3c1');
      if (s.umb) { for (let j = 0; j < 9; j++) { const w = Math.round(Math.sqrt(81 - (8 - j) * (8 - j)) * 1.45); r(122 - w, 26 + j, w * 2 + 1, 1, '#e5533f'); r(122 - Math.round(w / 3), 26 + j, Math.round(w / 3) * 2 + 1, 1, '#f58474'); } r(122, 35, 1, 12, K); r(122, 47, 4, 1, K); r(125, 45, 1, 2, K); r(122, 24, 1, 2, K); }
      else { box(118, 38, 9, 12, STEEL); r(121, 26, 3, 13, '#e5533f'); r(122, 23, 1, 3, K); }
      table(g, 134, 38, 20);
      if (s.fan) { r(143, 30, 2, 8, K); disc(144, 25, 8, '#dfe7f2'); disc(144, 25, 7, '#b4e1fa'); const k = t % 4; [[0, -5], [5, 0], [0, 5], [-5, 0]].forEach(([dx, dy], i) => { const q = (i + k * 0.5) * Math.PI / 2; line(144, 25, 144 + Math.cos(q) * 6, 25 + Math.sin(q) * 6, '#3f7fd9'); void dx; void dy; }); disc(144, 25, 1, K); a(0.7, () => { for (let i = 0; i < 3; i++) r(126 - (t * 2 + i * 7) % 18, 18 + i * 6, 7, 1, '#fff'); }); }
      else g.icon('화분', 140, 29);
      who('duck', 56, 38); if (s.zzz) { g.say('늦잠 zzz', 70, 30, 52, 2); }
    },
    climate(g, s) {
      const { r, box, txt, who, t, a } = g, cold = s.mode === '냉방', hot = s.mode === '난방';
      if (cold) a(0.25, () => r(4, 0, 152, 50, '#4fa9ee')); if (hot) a(0.24, () => r(4, 0, 152, 50, '#ff7a3c'));
      box(12, 6, 50, 30, ['#f4f6f8', '#c4ccd6', '#ffffff']); r(15, 9, 44, 14, '#20384a'); txt(s.temp == null ? '--' : s.temp + '도', 15, 10, cold ? '#8fe0ff' : hot ? '#ffb37a' : '#c8f5cf', { align: 'center', w: 44 });
      txt(s.mode || s.medal || '대기', 15, 23, cold ? '#2a5cad' : hot ? '#b93a2b' : '#3d6b48', { align: 'center', w: 44 });
      box(92, 4, 54, 14, ['#f4f6f8', '#c4ccd6', '#ffffff']); r(96, 12, 46, 3, '#8f98ab'); r(140, 7, 2, 2, cold ? '#5bb35a' : '#8f98ab');
      if (cold) for (let i = 0; i < 9; i++) { const y = 19 + (t * 2 + i * 7) % 26; r(98 + i * 5, y, 1, 4, '#e6f7ff'); }
      box(104, 31, 40, 19, ['#d8dde6', '#a7adb8', '#f0f2f6']); for (let i = 0; i < 6; i++) r(108 + i * 6, 34, 3, 12, hot ? (t + i) % 3 ? '#ff7a3c' : '#ffc14d' : '#8f98ab'); if (hot) { a(0.25, () => r(100, 27, 48, 4, '#ff9a4d')); for (let i = 0; i < 4; i++) r(108 + i * 10 + (t >> 1) % 2, 25 - (t + i * 3) % 8, 1, 3, '#ffd2a0'); }
      who('penguin', 74, 38, { hop: cold }); if (hot) { r(87, 40, 1, 2, '#84c9f2'); r(72, 41, 1, 2, '#84c9f2'); }
    },
    vault(g, s) {
      const { r, box, disc, who, t, a, line } = g;
      if (!g.bare) for (let x = 4; x < 156; x += 19) { r(x, 0, 18, 47, '#8fa3ae'); r(x, 0, 18, 1, '#aebfc8'); r(x + 17, 0, 1, 47, '#6f848f'); r(x + 2, 3, 1, 1, '#5b6f7a'); r(x + 14, 3, 1, 1, '#5b6f7a'); r(x + 2, 42, 1, 1, '#5b6f7a'); r(x + 14, 42, 1, 1, '#5b6f7a'); }
      disc(88, 25, 23, '#55666f'); disc(88, 25, 21, '#3a4750');
      if (s.open) {
        disc(88, 25, 19, '#1d1b2a');
        for (let j = 0; j < 4; j++) for (let i = 0; i < 4 - j; i++) { const x = 74 + i * 8 + j * 4, y = 37 - j * 5; box(x, y, 7, 4, ['#ffd44d', '#d99a1c', '#fff2a8']); }
        for (let i = 0; i < 5; i++) if ((t + i * 3) % 9 < 3) r(76 + (i * 13) % 26, 20 + (i * 7) % 16, 1, 1, '#fff');
        for (let j = -19; j <= 19; j++) { const w = Math.round(Math.sqrt(361 - j * j) * 0.36); r(62 - w, 25 + j, w * 2, 1, '#aebfc8'); r(62 - w, 25 + j, 2, 1, '#6f848f'); } r(60, 22, 3, 7, '#55666f');
      } else { disc(88, 25, 19, '#9fb2bd'); disc(88, 25, 17, '#b9c9d2'); disc(88, 25, 13, '#9fb2bd'); disc(88, 25, 11, '#8398a4'); const q = 0.4; for (let i = 0; i < 3; i++) { const n = q + i * Math.PI / 3; line(88 - Math.cos(n) * 9, 25 - Math.sin(n) * 9, 88 + Math.cos(n) * 9, 25 + Math.sin(n) * 9, '#e8eff3'); } disc(88, 25, 3, '#e8eff3'); disc(88, 25, 1, '#e5533f'); for (let i = 0; i < 8; i++) { const n = i * Math.PI / 4; r(88 + Math.cos(n) * 15, 25 + Math.sin(n) * 15, 2, 2, '#6f848f'); } }
      const lamp = (x, y, on, c1, label) => { box(x, y, 20, 14, DARK); r(x + 14, y + 3, 3, 3, on ? c1 : '#5a5970'); if (on) g.glow(x + 15, y + 4, 4, c1, 0.35); if (label === 'card') { r(x + 3, y + 4, 8, 6, '#84c9f2'); r(x + 3, y + 5, 8, 1, '#2a5cad'); } else { for (let i = 0; i < 3; i++) r(x + 4 + i * 2, y + 3 + i, 1, 7 - i * 2, '#f6a6bb'); r(x + 4, y + 2, 5, 1, '#f6a6bb'); } };
      lamp(14, 5, s.card, '#5bd36a', 'card'); lamp(14, 21, s.finger, '#5bd36a', 'finger');
      const al = s.alarm && t % 6 < 3; disc(138, 8, 4, s.alarm ? (al ? '#ff6a55' : '#b93a2b') : '#6f848f'); r(133, 11, 11, 3, '#3a4750'); if (al) g.glow(138, 9, 12, '#ff5a45', 0.22);
      if (s.alarm) a(0.8, () => { for (let i = 0; i < 3; i++) line(114, 18 + i * 10, 154, 24 + i * 10, '#ff5a45'); });
      who('dog', 126, 38, { flip: true });
    },
    vending(g, s) {
      const { r, box, who, say, num, t } = g, cans = ['#e5533f', '#5bb35a', '#ffd44d', '#3f7fd9'];
      box(12, 3, 50, 47, ['#d94b38', '#a83525', '#f27862']); r(14, 6, 30, 27, '#dff2fb'); r(14, 6, 30, 1, '#9fc3d6');
      for (let j = 0; j < 3; j++) { for (let i = 0; i < 4; i++) { const c = cans[(i + j) % 4], x = 16 + i * 7, y = 8 + j * 9; r(x, y, 5, 6, c); r(x, y, 1, 6, '#fff'); r(x, y, 5, 1, '#e8eef4'); } r(14, 14 + j * 9, 30, 1, '#a9c6d6'); }
      box(45, 5, 17, 9, DARK); { const q = String(s.coin || 0); num(q, 61 - q.length * 4, 7, '#7df09a'); } box(48, 18, 11, 7, PAPER); num(1, 52, 19, K); box(48, 27, 11, 7, PAPER); num(2, 52, 28, K); r(52, 36, 3, 1, K);
      r(15, 37, 30, 9, '#4a1b14'); r(15, 37, 30, 2, '#2f100b');
      if (s.out) { const c = s.out === '사이다' ? '#5bb35a' : '#e5533f', drop = Math.min(0, 0); r(25, 39 + drop, 10, 6, c); r(25, 39, 2, 6, '#e8eef4'); r(33, 39, 2, 6, '#e8eef4'); r(27, 40, 6, 1, '#fff'); }
      g.shade(12, 50, 50);
      box(126, 24, 26, 26, ['#7fb9a8', '#5b9483', '#a6d6c8']); r(129, 21, 20, 3, '#5b9483'); g.icon('공', 131, 32); g.icon('별', 141, 38);
      who('cat', 88, 38, { col: ['#45434f', '#2e2c38'], hop: !!s.out });
      if (s.msg) say(s.msg, 70, 8, 82, 18); void t;
    },
    windows(g, s) {
      const { r, box, a, t } = g;
      r(4, 0, 152, 47, '#eab44c'); if (!g.bare) for (let y = 0; y < 47; y += 6) for (let x = (y / 6 % 2) * 6 + 4; x < 156; x += 12) { r(x, y, 11, 5, '#f3c566'); r(x, y, 11, 1, '#f9d684'); }
      for (let i = 0; i < 12; i++) {
        const x = 12 + (i % 6) * 23.5, y = 3 + Math.floor(i / 6) * 22;
        if (i >= (s.n || 0)) { a(0.25, () => { r(x, y, 18, 1, '#8a5b10'); r(x, y + 18, 18, 1, '#8a5b10'); r(x, y, 1, 18, '#8a5b10'); r(x + 17, y, 1, 18, '#8a5b10'); }); continue; }
        const sky = [['#9fdcf6', '#c9eefb'], ['#ffe9a0', '#fff6d0'], ['#bfe9d8', '#def7ec'], ['#f9c6cf', '#fde3e7']][i % 4];
        box(x, y, 18, 19, PAPER); r(x + 2, y + 2, 14, 14, sky[0]); r(x + 2, y + 9, 14, 7, sky[1]); r(x + 8, y + 2, 1, 14, '#fffaf0'); r(x - 1, y + 17, 20, 2, '#fffaf0'); r(x - 1, y + 18, 20, 1, '#cdb98f');
        if (i % 3 === 0) { r(x + 3, y + 12, 3, 4, '#5bb35a'); r(x + 2, y + 14, 5, 2, '#e07a4a'); }
        if (i % 4 === 1) { const b = (t + i) % 30 < 2; r(x + 10, y + 9, 5, 7, '#45434f'); r(x + 10, y + 7, 1, 2, '#45434f'); r(x + 14, y + 7, 1, 2, '#45434f'); if (!b) { r(x + 11, y + 10, 1, 1, '#ffe27a'); r(x + 13, y + 10, 1, 1, '#ffe27a'); } }
        if (i % 4 === 2) { r(x + 2, y + 2, 3, 14, '#e5533f'); r(x + 13, y + 2, 3, 14, '#e5533f'); r(x + 2, y + 2, 14, 2, '#b93a2b'); }
      }
    },
    stairs(g, s) {
      const { r, t, who } = g, hs = s.hs || [], n = hs.length, x0 = Math.round(80 - n * 5), cols = [C.빨강, C.주황, C.노랑, C.초록, C.하늘, C.파랑, C.보라];
      pane(g, 10, 6, 20, 20); pane(g, 130, 6, 20, 20);
      hs.forEach((h, i) => { const y = 50 - h * 3.7, c = cols[i % 7]; r(x0 + i * 10, y, 10, 50 - y, c[0]); r(x0 + i * 10, y, 10, 2, c[2]); r(x0 + i * 10 + 9, y, 1, 50 - y, c[1]); for (let k = 1; k < h; k++) r(x0 + i * 10, 50 - k * 3.7, 9, 1, c[1]); });
      if (n) { const i = (t >> 2) % n, y = 50 - hs[i] * 3.7; who('frog', x0 + i * 10 - 1, Math.max(3, y - 13), { hop: true }); } else who('frog', 74, 37);
    },
    bank(g, s) {
      const { r, box, txt, icon, map, disc, t } = g, v = Math.max(0, s.sum || 0), coins = Math.min(70, v <= 60 ? Math.round(v) : Math.round(v / 100));
      for (let j = -12; j <= 12; j++) { const w = Math.round(Math.sqrt(144 - j * j) * 1.5); r(38 - w, 34 + j, w * 2, 1, j < -4 ? '#fbc4d0' : j > 7 ? '#dd8aa0' : '#f7a9bb'); }
      r(24, 44, 6, 6, '#dd8aa0'); r(46, 44, 6, 6, '#dd8aa0'); box(52, 30, 9, 10, ['#f48fa5', '#d06d86', '#fbc4d0']); r(54, 33, 2, 3, '#a84a63'); r(57, 33, 2, 3, '#a84a63'); r(46, 27, 2, 3, K); r(40, 19, 7, 6, '#f48fa5'); r(41, 21, 4, 3, '#dd7f99'); r(30, 21, 12, 2, '#a84a63'); r(18, 30, 3, 2, '#dd8aa0'); r(16, 28, 2, 2, '#dd8aa0'); r(44, 40, 5, 1, '#d06d86'); g.shade(18, 50, 42);
      if (coins) { const y = 8 + (t * 2) % 14; if (y < 18) { disc(36, y, 3, '#ffd44d'); r(36, y - 2, 1, 4, '#fff2a8'); } }
      for (let i = 0; i < coins; i++) map(ICON.동전, 72 + Math.floor(i / 10) * 12, 48 - (i % 10) * 3, INK);
      box(92, 3, 60, 15, PAPER); txt(v + '원', 94, 4, '#a8502c', { align: 'center', w: 56 }); void icon;
    },
    tank(g, s) {
      const { r, box, who, t, a, map } = g, lv = Math.max(0, Math.min(24, s.water || 0)), h = Math.round(lv / 24 * 37), y = 46 - h;
      box(18, 46, 134, 4, WOOD); r(22, 5, 126, 41, '#dff5f8'); a(0.5, () => r(22, 5, 126, 41, '#fff'));
      if (h) { r(22, y, 126, h, '#62b8e6'); a(0.35, () => r(22, y + Math.round(h / 2), 126, h - Math.round(h / 2), '#2f7fc2')); for (let x = 22; x < 148; x += 6) r(x + (t >> 2) % 6, y, 3, 1, '#dff5ff'); }
      r(22, 43, 126, 3, '#f0d49a'); for (let x = 26; x < 146; x += 9) r(x, 43, 2, 1, '#d8b36c');
      for (const x of [34, 112, 138]) for (let i = 0; i < 6; i++) r(x + ((i + (t >> 3)) % 2), 42 - i * 3, 2, 3, i % 2 ? '#3d8c44' : '#5bb35a');
      if (h > 12) { const go = (x0, sp, yy, col, flip) => { const x = 24 + ((x0 + (flip ? -1 : 1) * (t * sp >> 1)) % 112 + 112) % 112; map(['..bbb..b', '.bbbbbbb', 'bkbbbbbb', '.bbbbb.b', '..bb....'], x, yy, { b: col, k: K }, !flip); }; go(10, 1, 36, '#f79448', true); if (h > 20) go(70, 1, 28, '#ffd44d', false); if (h > 28) go(40, 2, 20, '#f48fa5', true); for (let i = 0; i < 5; i++) { const by = 40 - (t + i * 9) % Math.max(4, h - 4); r(60 + i * 17, by, 2, 2, '#e9fbff'); } }
      r(20, 3, 2, 43, '#9fc3cf'); r(148, 3, 2, 43, '#9fc3cf'); r(20, 3, 130, 2, '#b9d8e2'); a(0.6, () => r(26, 8, 2, 20, '#fff'));
      who('cat', 5, 38, { col: ['#f0c98c', '#b67c41'] });
    },
    bulbs(g, s) {
      const { r, disc, who, t, box } = g, cs = s.cs || [], n = Math.max(cs.length, 1), yy = x => 7 + Math.round(Math.sin((x - 4) / 152 * Math.PI * 2 - Math.PI / 2) * 3 + 3);
      for (let x = 4; x < 156; x++) r(x, yy(x), 1, 1, K);
      cs.forEach((c, i) => { const x = Math.round(4 + 152 * (i + 1) / (n + 1)), y = yy(x) + 1, col = C[c]; r(x - 1, y, 3, 2, '#4b4a66'); if (col) { const on = (t + i * 2) % 12 < 10; if (on) g.glow(x, y + 5, 7, col[2], 0.35); disc(x, y + 5, 3, on ? col[0] : col[1]); r(x - 2, y + 3, 1, 2, '#fff'); } else disc(x, y + 5, 3, '#a9a493'); });
      table(g, 54, 36, 52); box(70, 26, 20, 10, ['#fff3df', '#e6cfa6', '#ffffff']); r(70, 29, 20, 2, '#f48fa5'); for (let i = 0; i < 3; i++) { r(74 + i * 5, 22, 1, 4, '#84c9f2'); if (t % 4 < 3) r(74 + i * 5, 20, 1, 2, '#ffb13d'); }
      who('bear', 30, 38); who('rabbit', 118, 38, { flip: true });
      for (let i = 0; i < 14; i++) r(8 + (i * 31) % 144, 30 + (i * 13) % 17, 2, 1, ['#e5533f', '#3f7fd9', '#5bb35a', '#9a79d6'][i % 4]);
    },
    mural(g, s) {
      const { r, a, who, t } = g, rows = s.rows || [], ink = { '*': '#ffd94a', '#': '#58a6ff', o: '#ff8fb5', O: '#ff8fb5', '+': '#6fe08a' };
      r(20, 2, 132, 45, '#2a2440'); for (let y = 2; y < 47; y += 5) for (let x = 20 + (y % 2 ? 5 : 0); x < 150; x += 10) r(x, y, Math.min(9, 152 - x), 4, '#332c4d'); r(20, 46, 132, 1, '#1d182e');
      for (let y = 0; y < 8; y++) for (let x = 0; x < 20; x++) {
        const ch = (rows[y] || '')[x], px = 26 + x * 6, py = 5 + y * 5;
        if (!ch || ch === ' ' || ch === '.') { r(px + 1, py + 1, 2, 1, '#453d63'); continue; }
        const col = ink[ch] || '#f4f6ff'; a(0.28, () => r(px - 1, py - 1, 6, 5, col)); r(px, py, 4, 3, col); r(px, py, 1, 1, '#fff');
      }
      who('fox', 6, 38); r(6, 24, 9, 12, '#a9693f'); r(7, 25, 7, 10, '#fffaf0'); [['#ffd94a', 8, 26], ['#58a6ff', 11, 28], ['#ff8fb5', 8, 31]].forEach(([c, x, y]) => r(x, y, 2, 2, c)); void t;
    },
    robot(g, s) {
      const { r, box, disc, who, say, t, map } = g, last = (s.did || [])[s.did ? s.did.length - 1 : 0] || '', n = s.total || 0;
      const sway = /왼/.test(last) ? -14 : /오른/.test(last) ? 14 : 0, x = 70 + sway + (n ? [0, 1, 2, 1][(t >> 1) % 4] : 0);
      r(4, 50, 152, 2, n ? '#93a5c6' : '#5d6a84');
      for (let i = 0; i < Math.min(12, n); i++) if ((t + i * 5) % 14 < 9) map(ICON.반짝, 10 + (i * 37) % 140, 44 - (i * 11) % 14, { w: '#ffffff' });
      if (!n) for (let i = 0; i < 9; i++) r(14 + i * 15, 48, 4, 2, '#8a8377');
      r(x + 9, 12, 1, 5, K); disc(x + 9, 11, 2, n && t % 6 < 3 ? '#ff6a55' : '#b93a2b'); box(x - 2, 17, 24, 16, ['#e8eef7', '#b3c0d4', '#ffffff']); r(x + 1, 20, 18, 9, '#20384a');
      if (/빙글/.test(last)) { r(x + 4, 23, 4, 1, '#7df09a'); r(x + 12, 23, 4, 1, '#7df09a'); r(x + 7, 26, 6, 1, '#7df09a'); } else if (n) { r(x + 5, 22, 2, 3, '#7df0c8'); r(x + 13, 22, 2, 3, '#7df0c8'); r(x + 8, 26, 4, 1, '#7df0c8'); } else { r(x + 4, 24, 4, 1, '#5f7f8f'); r(x + 12, 24, 4, 1, '#5f7f8f'); }
      box(x, 34, 20, 12, ['#4a6fb5', '#335191', '#6f92d3']); r(x + 7, 37, 6, 4, '#ffd44d'); disc(x + 4, 48, 2, K); disc(x + 15, 48, 2, K); const arm = n && t % 4 < 2 ? 2 : 0; r(x - 4, 35 + arm, 4, 3, '#b3c0d4'); r(x + 20, 37 - arm, 4, 3, '#b3c0d4'); r(x + 24, 22 - arm, 2, 27, WOOD[0]); r(x + 20, 47, 10, 3, '#f6a6bb'); g.shade(x - 2, 50, 26);
      who('chick', 16, 38); box(136, 36, 14, 14, ['#5bb35a', '#3d8c44', '#8fd384']); r(134, 34, 18, 3, '#3d8c44');
      if (last) { const w = Math.min(66, g.width(last) + 9); say(last, Math.min(150 - w, x + 24), 2, w, 3); }
    },
    bungeo(g, s) {
      const { r, box, who, map, t, a } = g, f = s.fish || [], col = { 팥: '#7a2b2b', 슈크림: '#ffe07a', 고구마: '#9a5fb0', 초코: '#4a2b1c', 치즈: '#ffb13d', 말차: '#7fb23c', 딸기: '#f48fa5', 김치: '#e5533f', 민트: '#7fd6bd' };
      r(12, 14, 3, 36, WOOD[1]); r(145, 14, 3, 36, WOOD[1]); r(15, 14, 130, 20, '#8a5332'); for (const y of [23, 33]) r(15, y, 130, 1, '#d79a60');
      for (let i = 0; i < 17; i++) { r(10 + i * 8.3, 3, 9, 10, i % 2 ? '#fffdf6' : '#e5533f'); r(10 + i * 8.3 + 1, 13, 6, 2, i % 2 ? '#dcd3c1' : '#b93a2b'); } r(10, 3, 140, 1, '#fff');
      f.forEach((k, i) => { const x = 34 + (i % 6) * 18, y = 15 + Math.floor(i / 6) * 10; map(FISHBREAD, x, y, INK); const c = Object.keys(col).find(n => k.includes(n)); r(x + 5, y + 3, 4, 2, col[c] || '#f48fa5'); });
      who('bear', 17, 22);
      box(8, 34, 144, 16, ['#f2b84a', '#c98a1c', '#ffd886']); r(8, 34, 144, 2, '#fff0c0'); box(34, 30, 52, 4, DARK); for (let i = 0; i < 4; i++) { r(37 + i * 12, 31, 9, 2, '#eab676'); if ((t + i * 2) % 8 < 4) a(0.55, () => r(41 + i * 12, 26 - (t % 4), 1, 3, '#fff')); }
      box(52, 38, 56, 12, ['#e5533f', '#b93a2b', '#f58474']); g.txt('붕어빵', 52, 38, '#fff', { align: 'center', w: 56 });
    },
    machine(g, s) {
      const { r, box, disc, who, txt, t, line } = g, o = s.outs || [], on = o.length;
      const gear = (x, y, rad, dir) => { for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4 + (on ? dir * (t % 8) * Math.PI / 32 : 0); r(x + Math.cos(q) * (rad + 1) - 1, y + Math.sin(q) * (rad + 1) - 1, 3, 3, '#8f98ab'); } disc(x, y, rad, '#c9d0dc'); disc(x, y, rad - 3, '#8f98ab'); disc(x, y, 1, K); };
      box(34, 10, 58, 40, ['#4a6fb5', '#335191', '#6f92d3']); for (let j = 0; j < 7; j++) r(42 + j, 2 + j, 26 - j * 2, 1, j ? '#b9c6da' : '#e8eef7'); r(49, 9, 12, 3, '#66748f');
      r(38, 15, 50, 20, '#26324f'); gear(50, 25, 6, 1); gear(65, 27, 5, -1); gear(78, 23, 6, 1);
      for (let i = 0; i < 5; i++) r(40 + i * 9, 40, 5, 5, on && (t + i) % 5 === 0 ? '#ffe27a' : ['#e5533f', '#5bb35a', '#ffd44d', '#84c9f2', '#f48fa5'][i]);
      r(92, 38, 8, 6, '#66748f'); if (on && t % 6 < 3) { r(70, 4, 3, 3, '#fff'); r(74, 1, 2, 2, '#fff'); }
      if (on) { box(100, 4, 52, 46, PAPER); for (let y = 8; y < 50; y += 4) { r(101, y, 1, 2, '#dcd3c1'); r(150, y, 1, 2, '#dcd3c1'); } o.slice(-3).forEach((v, i) => txt(v, 105, 7 + i * 14, '#335191', { align: 'center', w: 42 })); } else { box(100, 40, 52, 10, WOOD); }
      who('rabbit', 12, 38); void line;
    },
    darts(g, s) {
      const { r, disc, who, t, line, a, icon } = g, h = s.hits || [];
      r(4, 0, 152, 30, '#a8dcf7'); r(4, 20, 152, 12, '#c9edfb'); r(4, 30, 152, 20, '#7cc46a'); r(4, 30, 152, 2, '#93d680'); for (let x = 8; x < 150; x += 13) r(x, 36 + (x % 5), 3, 1, '#5fa84f'); r(30, 10, 20, 4, '#fff'); r(34, 7, 10, 3, '#fff'); r(74, 5, 16, 3, '#fff');
      r(112, 42, 3, 9, WOOD[1]); r(136, 42, 3, 9, WOOD[1]);
      [['#fffdf6', 21], ['#35344b', 17], ['#4aa3e8', 13], ['#e5533f', 9], ['#ffd44d', 5]].forEach(([c, q]) => disc(125, 25, q, c)); disc(125, 25, 1, '#fff6c9');
      h.forEach((v, i) => { const d = (10 - v) * 2.1, q = 2.2 + i * 2.4, x = 125 + Math.cos(q) * d, y = 25 + Math.sin(q) * d; line(x, y, x - 13, y - 4, '#5b3426'); line(x - 13, y - 5, x - 16, y - 7, '#e5533f'); line(x - 13, y - 3, x - 16, y - 4, '#e5533f'); r(x, y, 2, 2, K); });
      who('fox', 18, 38); for (let j = -8; j <= 8; j++) r(33 + Math.round(Math.sqrt(64 - j * j) * 0.5), 42 + j, 1, 1, '#7a4629'); line(33, 34, 33, 50, '#fffdf6');
      if (h.length) { g.box(54, 5, 32, 16, DARK); g.txt(h.length > 1 ? h.reduce((x, y) => x + y, 0) + '점' : h[0] + '점', 54, 7, '#ffe27a', { align: 'center', w: 32 }); } void a; void icon; void t;
    },
    music(g, s) {
      const { r, box, who, disc, t } = g, n = s.notes || [], order = ['도', '레', '미', '파', '솔', '라', '시', '높은도'], cols = ['#e5533f', '#f79448', '#e0a51e', '#5bb35a', '#1f8a80', '#3f7fd9', '#7656b1', '#dd7f99'];
      box(8, 3, 144, 32, PAPER); for (let i = 0; i < 5; i++) r(12, 9 + i * 5, 136, 1, '#c3b9a4'); r(15, 7, 2, 24, K); disc(16, 24, 2, K); r(17, 9, 2, 5, K);
      const gap = Math.min(11, 122 / Math.max(1, n.length)), now = s.at;
      n.forEach((v, i) => { const k = order.indexOf(v), x = Math.round(25 + i * gap); if (k < 0) { r(x, 18, 3, 2, '#a7adb8'); return; } const y = 29 - Math.round(k * 2.5), up = now === i ? 2 : 0; r(x + 3, y - 7 - up, 1, 7, K); r(x, y - 1 - up, 4, 3, cols[k]); r(x + 1, y - 2 - up, 2, 1, cols[k]); if (k === 0) r(x - 1, 29, 6, 1, '#c3b9a4'); });
      box(56, 38, 52, 12, DARK); for (let i = 0; i < 12; i++) { r(58 + i * 4, 41, 3, 6, WHITE); } for (const i of [0, 1, 3, 4, 5, 7, 8, 10]) r(60 + i * 4, 41, 2, 3, K);
      who('penguin', 30, 38, { hop: now != null }); who('chick', 118, 38, { hop: now != null }); void t;
    },
    lockers(g, s) {
      const { r, box, icon, num, who } = g, it = s.items || [];
      for (let i = 0; i < 8; i++) {
        const x = 7 + i * 18.4, has = i < it.length, c = has ? C[['빨강', '주황', '노랑', '초록', '하늘', '파랑', '보라', '분홍'][i]] : ['#b9b2ad', '#948d88', '#cfc9c4'];
        box(x, 6, 17, 44, c);
        if (has) { r(x + 2, 15, 13, 32, '#4a2f33'); r(x + 2, 15, 13, 2, '#33202a'); r(x + 2, 36, 13, 1, c[1]); icon(ICON[it[i]] ? it[i] : '선물', x + 4, 27); } else { for (let k = 0; k < 3; k++) r(x + 4, 16 + k * 3, 9, 1, c[1]); r(x + 12, 30, 2, 4, c[1]); }
        r(x + 5, 8, 7, 7, '#fffaf0'); num(i, x + 7, 9, K);
      } void who;
    },
    queue(g, s) {
      const { r, box, who, say, disc, t } = g, L = s.line || [];
      r(4, 0, 152, 50, '#b9e4f5'); r(4, 26, 152, 18, '#dcf3f8'); for (let i = 0; i < 9; i++) { const h = 8 + (i * 5) % 12; r(4 + i * 17, 44 - h, 15, h, '#a6c9d8'); for (let k = 0; k < 3; k++) r(7 + i * 17 + k * 4, 47 - h, 2, 2, '#d5ebf3'); } r(4, 44, 152, 6, '#c9c3bb'); r(4, 44, 152, 1, '#e6e1da');
      r(14, 10, 2, 40, '#66748f'); disc(15, 10, 7, '#3f7fd9'); disc(15, 10, 5, '#fffdf6'); r(12, 8, 7, 4, '#3f7fd9'); r(13, 9, 2, 2, '#fff'); r(16, 9, 2, 2, '#fff');
      L.slice(0, 7).forEach((n, i) => who(KIND[n.replace(/[^가-힣]/g, '')] || Object.keys(KIND).filter(k => n.includes(k)).map(k => KIND[k])[0] || 'cat', 30 + i * 17, 38, { hop: s.said && s.said.includes(n) }));
      if (s.said) say(s.said, 26, 3, Math.min(126, g.width(s.said) + 9), 8); void box; void t;
    },
    resident(g, s) {
      const { r, box, who, txt, t } = g, c = C[s.color] || ['#c9d0dc', '#8f98ab', '#e8eef7'];
      box(44, 5, 108, 37, ['#fffdf6', '#d9d2c3', '#ffffff']); r(44, 5, 108, 5, c[0]); r(48, 14, 30, 24, c[2]);
      g.map(BODY.cat[0], 57, 20, { b: c[0], d: c[1], l: '#fffdf6', e: '#f6a6bb', p: '#f48fa5', k: K });
      txt(s.name || '이름 없음', 83, 13, K, { w: 66 }); r(83, 26, 64, 1, '#e3dccd'); txt(s.hobby || (s.age != null ? s.age + '살' : '취미 없음'), 83, 28, '#7d6f5c', { w: 66 });
      box(8, 36, 30, 14, WOOD); box(14, 31, 12, 5, ['#e5533f', '#b93a2b', '#f58474']); r(18, 26, 4, 5, WOOD[0]);
      if (s.name) who('cat', 90 + Math.abs((t >> 2) % 60 - 30), 38, { col: c, flip: (t >> 2) % 60 > 30 });
    },
    belt(g, s) {
      const { r, box, num, txt, who, disc, t } = g, isNum = v => /^-?[\d.]+$/.test(v);
      r(4, 36, 152, 3, '#4b4a66'); r(4, 39, 152, 5, '#35344b'); for (let x = 6 + (t >> 1) % 10; x < 156; x += 10) r(x, 37, 4, 1, '#8c9bb4'); for (let x = 12; x < 156; x += 16) disc(x, 42, 2, '#8c9bb4'); for (const x of [14, 52, 104, 146]) r(x, 44, 3, 6, '#66748f');
      const put = (list, x0, x1) => { const w = list.map(v => isNum(v) ? v.length * 4 + 5 : 15), sum = w.reduce((a, b) => a + b + 2, 0); let x = x0 + Math.max(0, (x1 - x0 - sum) >> 1); list.forEach((v, i) => { if (x + w[i] > x1 + 2) return; box(x, 24, w[i], 12, ['#d9a066', '#b07a42', '#efc28f']); r(x + 1, 29 - 1, w[i] - 2, 1, '#c48a50'); if (isNum(v)) { r(x + 2, 26, w[i] - 4, 7, '#fffaf0'); num(v, x + 3, 27, K); } else txt(v[0], x + 2, 23, '#5b3426'); x += w[i] + 2; }); };
      put(s.a || [], 6, 64); put(s.b || [], 98, 154);
      box(66, 8, 30, 30, ['#a84a63', '#80344a', '#c96c84']); r(70, 12, 22, 10, '#26324f'); const on = (s.b || []).length; for (let i = 0; i < 4; i++) r(73 + i * 5, 15, 3, 4, on && (t + i) % 4 < 2 ? '#7df09a' : '#4b6a5a'); r(69, 26, 24, 10, '#2f1a24'); for (let i = 0; i < 6; i++) r(69 + i * 4, 26, 3, 4, '#c9d0dc'); r(79, 2, 4, 6, '#80344a'); if (on && t % 8 < 4) { r(78, 0, 3, 2, '#fff'); }
      who('duck', 24, 10); r(18, 23, 22, 2, '#ad6a5d');
    },
    gacha(g, s) {
      const { r, box, disc, who, txt, t, a } = g, cols = ['#e5533f', '#ffd44d', '#3f7fd9', '#5bb35a', '#f48fa5', '#9a79d6', '#f79448'];
      if (s.rare && s.prize) a(0.5, () => { for (let i = 0; i < 12; i++) { const q = i * Math.PI / 6 + (t % 24) * Math.PI / 144; g.line(118, 26, 118 + Math.cos(q) * 40, 26 + Math.sin(q) * 40, '#ffe27a'); } });
      box(26, 32, 42, 18, ['#e5533f', '#b93a2b', '#f58474']); disc(47, 18, 16, '#e9f6fb'); disc(47, 18, 15, '#cfeaf5'); [[38, 24], [46, 27], [54, 24], [41, 17], [50, 18], [58, 17], [36, 14], [45, 9], [53, 10], [47, 22]].forEach(([x, y], i) => { disc(x, y, 3, cols[i % 7]); r(x - 2, y - 2, 1, 1, '#fff'); r(x - 3, y, 7, 1, '#fffdf6'); });
      a(0.6, () => r(36, 8, 2, 9, '#fff')); r(30, 1, 34, 3, '#b93a2b'); r(40, 0, 14, 1, '#e5533f'); r(28, 31, 38, 3, '#ffd44d'); disc(38, 41, 5, '#fffaf0'); const k = s.prize ? t % 8 : 0; g.line(38 - Math.cos(k * 0.4) * 4, 41 - Math.sin(k * 0.4) * 4, 38 + Math.cos(k * 0.4) * 4, 41 + Math.sin(k * 0.4) * 4, K); r(50, 38, 13, 10, '#4a1b14'); g.shade(26, 50, 42);
      if (s.prize) { const c = s.rare ? '#ffd44d' : cols[(s.prize.length * 3) % 7]; disc(118, 38, 9, c); r(109, 38, 19, 9, '#fffdf6'); for (let j = 0; j < 9; j++) { const w = Math.round(Math.sqrt(81 - j * j)); r(109, 38 + j, 9 - w, 1, ZONE[4].wall); r(118 + w + 1, 38 + j, 9 - w, 1, ZONE[4].wall); } r(109, 37, 19, 2, K); disc(118, 38, 2, '#fffdf6'); const w = Math.min(72, g.width(s.prize) + 9); g.say(s.prize, 118 - (w >> 1), 7, w, (w >> 1) - 2); if (s.rare) for (let i = 0; i < 4; i++) if ((t + i * 3) % 10 < 5) g.map(ICON.반짝, [92, 138, 98, 134][i], [28, 30, 42, 44][i], { w: '#fff6c9' }); }
      who('cat', 74, 38, { hop: !!s.prize });
    },
    bell(g, s) {
      const { r, box, who, disc, t, txt } = g, ring = s.rings > 0;
      box(56, 6, 42, 44, ['#a84a63', '#80344a', '#c96c84']); box(60, 9, 34, 41, ['#d9776a', '#b3574c', '#ee9a8d']); box(65, 13, 24, 13, ['#c9665a', '#a84f45', '#d9776a']); box(65, 30, 24, 15, ['#c9665a', '#a84f45', '#d9776a']); disc(77, 20, 2, '#ffe9a0'); disc(90, 32, 1, '#ffd44d');
      box(106, 24, 11, 15, PAPER); const p = ring && t % 4 < 2; disc(111, 30, 3, p ? '#ff6a55' : '#e5533f'); r(110, 29, 1, 1, '#fff'); if (p) { r(120, 26, 2, 1, '#ffe27a'); r(121, 30, 3, 1, '#ffe27a'); r(120, 34, 2, 1, '#ffe27a'); r(102, 26, 2, 1, '#ffe27a'); r(100, 30, 3, 1, '#ffe27a'); r(102, 34, 2, 1, '#ffe27a'); }
      box(8, 12, 42, 18, DARK); r(28, 30, 2, 20, '#66748f'); txt(s.sign || '안녕', 11, 14, '#ffe27a', { align: 'center', w: 36 });
      r(56, 49, 42, 2, '#7d4b6b'); if (ring) who('dog', 126, 38, { hop: true, flip: true }); plant(g, 142); void who;
    },
    rocket(g, s) {
      const { r, box, disc, txt, who, t, a } = g, go = s.go, lift = go ? Math.min(60, (t * 2) % 90) : 0, y = 8 - lift, hot = s.fire;
      box(104, 6, 5, 44, ['#b93a2b', '#8c2a1e', '#e5533f']); for (let i = 0; i < 5; i++) r(96, 10 + i * 9, 8, 2, '#8c2a1e'); r(72, 47, 30, 3, '#66748f');
      if (y > -44) { for (let j = 0; j < 9; j++) r(87 - (j >> 1), y + j, 1 + (j >> 1) * 2, 1, '#e5533f'); box(82, y + 9, 11, 24, ['#f4f6f8', '#b9c6da', '#ffffff']); disc(87, y + 16, 3, '#66748f'); disc(87, y + 16, 2, '#84c9f2'); r(82, y + 25, 11, 2, '#e5533f'); for (let j = 0; j < 9; j++) { r(81 - (j >> 1), y + 26 + j, 1 + (j >> 1), 1, '#b93a2b'); r(93, y + 26 + j, 1 + (j >> 1), 1, '#b93a2b'); } r(84, y + 33, 7, 3, '#35344b'); if (hot) { const f = t % 2; r(84, y + 36, 7, 5 + f * 2, '#ff9a3d'); r(86, y + 36, 3, 8 + f * 2, '#ffe27a'); } }
      if (hot) for (let i = 0; i < 8; i++) { const q = (t + i * 4) % 16; a(0.75 - q / 24, () => disc(87 + (i - 4) * (3 + q / 3), 48 - (i % 3), 2 + (q >> 2), '#e8eef7')); }
      box(10, 8, 50, 22, DARK); r(13, 11, 44, 16, '#171627'); txt(go ? '발사!' : s.clock !== '' && s.clock != null ? s.clock : '--', 13, 13, go ? '#ff9a86' : '#7df09a', { align: 'center', w: 44 }); r(34, 30, 2, 20, '#66748f');
      who('chick', 44, 38, { hop: go }); who('bear', 130, 38, { hop: go });
    },
    game(g, s) {
      const { r, box, disc, who, t, icon, a } = g;
      if (s.done) [[24, 14, '#ff8fb5'], [58, 9, '#ffe27a'], [104, 10, '#7df0c8'], [138, 15, '#84c9f2']].forEach(([x, y, c], i) => { const q = (t + i * 5) % 18; if (q < 12) { for (let k = 0; k < 10; k++) { const n = k * Math.PI / 5, d = q * 1.1; r(x + Math.cos(n) * d, y + Math.sin(n) * d * 0.8, q < 8 ? 2 : 1, q < 8 ? 2 : 1, c); } } else if (q > 15) r(x, y + (18 - q) * 8, 1, 4, '#fff6c9'); });
      box(64, 8, 32, 42, ['#e5533f', '#b93a2b', '#f58474']); r(67, 5, 26, 5, '#ffd44d'); r(67, 5, 26, 1, '#fff2a8'); r(68, 13, 24, 17, '#171627'); const up = t % 8 < 4 ? 1 : 0; icon('별', 76, 16 - up); box(66, 33, 28, 6, DARK); disc(72, 35, 1, '#ffd44d'); r(72, 32, 1, 3, '#c9d0dc'); disc(83, 36, 1, '#5bb35a'); disc(88, 36, 1, '#3f7fd9'); r(70, 42, 20, 6, '#8c2a1e'); g.shade(64, 50, 32);
      const pal = s.done ? { hop: true } : {}; who('cat', 18, 38, pal); who('rabbit', 36, 38, pal); who('bear', 106, 38, { ...pal, flip: true }); who('penguin', 124, 38, pal);
      r(148, 14, 1, 36, '#c9d0dc'); const f = t % 6 < 3 ? 1 : 0; r(149, 14, 9, 7, '#ffd44d'); r(149 + 7, 15 + f, 2, 5, '#e0a51e'); void a;
    }
  };

  function room(canvas, id, zone, state, t = 0, fx = {}) {
    const c = canvas.getContext('2d');
    c.imageSmoothingEnabled = false;
    c.globalAlpha = 1; c.clearRect(0, 0, W, H);
    const g = brush(c, t, fx), D = fx.deco;
    shell(g, zone, D);
    if (!D || !D.e) {
      const was = g.r; if (D && D.w) { g.bare = true; g.r = (x, y, w, h, col) => { if (c.globalAlpha === 1 && ((w >= 140 && h >= 12 && y < 46) || (y === 0 && h >= 45))) return; was(x, y, w, h, col); }; }
      try { (ROOM[id] || (() => {}))(g, state || {}); } catch (e) { if (typeof console !== 'undefined') console.warn('room', id, e); }
      g.r = was;
    }
    const pals = g.spots.length; if (D) Deco.paint(g, D, t, fx.st || {});
    frame(g, zone, fx.out);
    g.spots.length = Math.min(pals, g.spots.length); if (fx.st) fx.st.pals = g.spots.map(s => [...s]);
    feelings(g, t, fx);
  }
  /* 주민들의 기분: 가끔 말풍선이 뜨고, 잔치일 때는 하트가 솟는다 */
  const FEEL = ['하트', '음표', '별', '꽃', '느낌표', '점점점', '음표', '하트'];
  function feelings(g, t, { seed = 0, party }) {
    const { r, a, emo } = g;
    g.spots.slice(0, 8).forEach(([x, y], i) => {
      if (party) { for (let k = 0; k < 2; k++) { const up = (t * 2 + k * 8 + i * 5) % 18, yy = y - 3 - up; if (yy > 1) a(1 - up / 22, () => emo(k ? '별' : '하트', x + (k ? 9 : -2) + (up % 4 < 2 ? 0 : 1), yy)); } return; }
      const round = t + seed * 41 + i * 57, n = round % 190; if (n > 17 || y < 14) return;
      const bx = clampX(x + 5), by = Math.max(3, y - 12); if (n < 2 || n > 15) { r(bx + 4, by + 5, 3, 3, WHITE); return; }
      r(bx + 1, by, 9, 9, WHITE); r(bx, by + 1, 11, 7, WHITE); r(bx + 3, by + 9, 3, 1, WHITE); r(bx + 3, by + 10, 1, 1, WHITE); emo(FEEL[(Math.floor(round / 190) + i * 3 + seed) % FEEL.length], bx + 2, by + 1);
    });
  }
  const clampX = x => Math.max(5, Math.min(W - 16, x));

  /* 복습할 때가 된 층에 가는 금 */
  function crack(canvas, seed = 1) {
    const g = brush(canvas.getContext('2d')); let n = seed * 7919 + 13;
    const rnd = () => (n = (n * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 3; k++) {
      let x = 24 + k * 50 + rnd() * 20, y = k % 2 ? 52 : 2; const way = k % 2 ? -1 : 1, len = 5 + Math.floor(rnd() * 3);
      for (let i = 0; i < len; i++) {
        const nx = x + (rnd() - 0.5) * 16, ny = y + way * (3 + rnd() * 5);
        g.line(x, y, nx, ny, '#3a3346'); g.a(0.55, () => g.line(x + 1, y, nx + 1, ny, '#fff8e8')); if (i < 3) g.line(x + 1, y, nx + 1, ny, '#3a3346');
        if (rnd() > 0.55) g.line(nx, ny, nx + (rnd() > 0.5 ? 6 : -6), ny + way * 3, '#3a3346');
        x = nx; y = ny;
      }
    }
  }

  /* 공사 중인 층: 비계와 가림막 */
  function site(canvas, zone, t = 0) {
    const c = canvas.getContext('2d'); c.clearRect(0, 0, W, H);
    const g = brush(c, t), { r, a, box } = g, pipe = '#8c9bb4', o = ZONE[zone].out;
    for (let i = 0; i < 6; i++) r(8 + i * 28.6, 0, 2, 56, pipe);
    for (const y of [4, 30]) { r(4, y, 152, 2, pipe); r(4, y, 152, 1, '#c9d6e8'); }
    for (let i = 0; i < 5; i++) g.line(9 + i * 28.6, i % 2 ? 6 : 29, 37 + i * 28.6, i % 2 ? 29 : 6, '#aebbd0');
    r(6, 31, 148, 3, '#d79a60'); r(6, 33, 148, 1, '#a9693f');
    for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) if (i + j * 2 < 7) { const x = 10 + i * 11 + (j % 2) * 5, y = 50 - j * 6; r(x, y, 10, 5, o[0]); r(x, y, 10, 1, o[2]); r(x, y + 4, 10, 1, o[1]); }
    r(0, 56, W, 4, o[0]); r(0, 56, W, 1, o[2]); r(0, 59, W, 1, o[1]);
    for (let i = 0; i < 9; i++) { const x = 94 + i * 7; c.fillStyle = i % 2 ? K : '#ffd400'; c.beginPath(); c.moveTo(x, 48); c.lineTo(x + 7, 48); c.lineTo(x + 3, 56); c.lineTo(x - 4, 56); c.fill(); } r(92, 47, 2, 9, '#66748f'); r(154, 47, 2, 9, '#66748f');
    void a; void box;
    beaver(g, 112, 11, t, 'work');
  }

  /* 비버 반장: idle, work, happy, hmm */
  function beaver(g, x, y, t, mood = 'idle') {
    const jump = mood === 'happy' ? [0, 2, 4, 2][t % 4] : mood === 'type' ? t % 2 : 0, sleep = mood === 'sleep', blink = sleep || t % 30 === 0;
    g.map(BEAVER, x, y - jump, { ...BEAVER_INK, k: blink ? '#7a4a2a' : K });
    if (mood === 'happy') { g.r(x, y + 9 - jump, 2, 6, '#a4683d'); g.r(x - 1, y + 6 - jump, 3, 4, '#a4683d'); g.r(x + 15, y + 9 - jump, 2, 6, '#a4683d'); g.r(x + 15, y + 6 - jump, 3, 4, '#a4683d'); g.r(x + 8, y + 11 - jump, 3, 1, '#8a3b32'); }
    if (mood === 'type') { const up = t % 2; g.r(x - 1, y + 13 - up * 2, 4, 3, '#a4683d'); g.r(x + 14, y + 11 + up * 2, 4, 3, '#a4683d'); }
    if (sleep) { const k = (t >> 2) % 3; g.a(0.9 - k * 0.2, () => g.map(EMO.졸음, x + 14 + k, y - 1 - k * 2, { b: '#5c7fb8' })); }
    if (mood === 'work') { const d = t % 6 < 3; if (d) { g.r(x - 5, y + 8, 7, 3, '#8c9bb4'); g.r(x - 1, y + 10, 2, 7, '#a9693f'); } else { g.r(x - 7, y + 13, 3, 7, '#8c9bb4'); g.r(x - 5, y + 15, 7, 2, '#a9693f'); } }
    if (mood === 'hmm') { g.r(x + 14, y - 1, 1, 2, '#84c9f2'); g.r(x + 13, y + 1, 3, 2, '#84c9f2'); g.r(x + 1, y + 12, 3, 4, '#a4683d'); g.r(x + 3, y + 11, 3, 3, '#a4683d'); }
  }
  function face(canvas, t, mood) { const c = canvas.getContext('2d'); c.clearRect(0, 0, 24, 26); beaver(brush(c, t), 2, 6, t, mood); }

  /* 의뢰를 맡긴 주민 (14×16) */
  function resident(canvas, kind, t, mood) {
    const c = canvas.getContext('2d'); c.clearRect(0, 0, 14, 16); const g = brush(c, t), [rows, p] = BODY[kind] || BODY.cat, up = mood === 'happy' ? [0, 2, 3, 2][t % 4] : mood === 'type' ? t % 2 : t % 24 < 2 ? 1 : 0;
    g.map(rows, 1, 3 - up, { b: p[0], d: p[1], l: p[2], e: p[3], p: '#f48fa5', k: mood === 'sleep' || t % 37 === 0 ? p[1] : K, o: '#f58a2c', w: '#fff' });
    if (mood === 'sleep' && (t >> 2) % 3) g.map(['bbb', '..b', '.b.', 'bbb'], 11, 1, { b: '#5c7fb8' });
    if (mood === 'hmm') { g.r(12, 1, 1, 1, '#84c9f2'); g.r(11, 2, 2, 2, '#84c9f2'); }
  }
  /* 웹페이지에 쓸 그림 파일: images/cat.png 처럼 부른다 */
  const PICS = { star: '별', apple: '사과', bread: '빵', fish: '물고기', gift: '선물', plant: '화분', book: '책' };
  function pictures() {
    const out = {}, make = (name, rows, ink) => { const c = document.createElement('canvas'), w = rows[0].length, k = Math.floor(192 / w); c.width = w * k; c.height = rows.length * k; const g = c.getContext('2d'); rows.forEach((row, j) => [...row].forEach((v, i) => { if (ink[v]) { g.fillStyle = ink[v]; g.fillRect(i * k, j * k, k, k); } })); out[name] = c.toDataURL('image/png'); };
    for (const [k, [rows, p]] of Object.entries(BODY)) make(k, rows, { b: p[0], d: p[1], l: p[2], e: p[3], p: '#f48fa5', k: K, o: '#f58a2c', w: '#fff' });
    make('beaver', BEAVER, BEAVER_INK);
    for (const [k, name] of Object.entries(PICS)) make(k, ICON[name], INK);
    return out;
  }
  /* 의뢰를 해결할 때마다 하나씩 켜지는 줄 전구 */
  function lamps(canvas, on, t = 0) {
    if (!on.length) return;
    const g = brush(canvas.getContext('2d'), t), n = on.length, X = i => Math.round(4 + 152 * i / (n + 1));
    for (let i = 0; i <= n; i++) for (let x = X(i); x < X(i + 1); x++) g.r(x, 1 + Math.round(Math.sin((x - X(i)) / (X(i + 1) - X(i)) * Math.PI) * 3), 1, 1, '#4b4a66');
    on.forEach((lit, i) => { const x = X(i + 1); if (lit) g.glow(x, 5, 8, '#fff0a8', (t + i * 7) % 29 === 0 ? 0.12 : 0.3); g.r(x - 1, 1, 3, 2, '#4b4a66'); g.r(x - 1, 3, 3, 4, lit ? '#ffe27a' : '#8f98ab'); g.r(x - 2, 4, 5, 2, lit ? '#ffe27a' : '#8f98ab'); g.r(x - 1, 4, 1, 1, lit ? '#ffffff' : '#c9d0dc'); });
  }

  /* 탑 꼭대기의 크레인 */
  function crane(canvas, t = 0) {
    const c = canvas.getContext('2d'); c.clearRect(0, 0, W, 60);
    const g = brush(c, t), { r, line } = g, Y = '#ffc400', D = '#c98f00';
    r(118, 12, 2, 48, Y); r(125, 12, 2, 48, D); for (let y = 12; y < 60; y += 7) { line(119, y, 125, y + 6, Y); r(118, y, 9, 1, D); }
    r(20, 12, 134, 2, Y); r(20, 18, 134, 1, D); for (let x = 20; x < 150; x += 8) { line(x, 18, x + 4, 13, D); line(x + 4, 13, x + 8, 18, D); }
    line(122, 2, 24, 12, '#6c7896'); line(122, 2, 152, 12, '#6c7896'); r(121, 0, 3, 13, Y); r(114, 20, 15, 11, Y); r(116, 22, 6, 6, '#bfe9fb'); r(146, 18, 8, 9, '#66748f');
    const s = [0, 0, 1, 1, 1, 0, 0, -1, -1, -1][(t >> 1) % 10]; r(40, 19, 4, 2, '#6c7896'); r(42, 20, 1, 20, '#6c7896'); r(41 + s, 40, 3, 2, K); r(40 + s, 42, 1, 3, K); r(43 + s, 42, 1, 2, K);
    line(42 + s, 44, 34 + s, 50, '#6c7896'); line(42 + s, 44, 50 + s, 50, '#6c7896'); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { r(33 + s + i * 9 + (j ? 2 : 0), 50 + j * 4, 8, 3, '#d2553a'); r(33 + s + i * 9 + (j ? 2 : 0), 50 + j * 4, 8, 1, '#ea7a5a'); }
  }

  /* 땅: 나무, 가로등. 캔버스가 64보다 높으면 그만큼 앞마당이 넓어진다 */
  function ground(canvas, t = 0, night = false, season = '') {
    const w = canvas.width, yard = canvas.height - 64, c = canvas.getContext('2d'); c.clearRect(0, 0, w, canvas.height);
    const g = brush(c, t), { r, disc } = g, leaf = night ? ['#2c6a55', '#1f4f43', '#3d8568'] : ['#4fa85a', '#35803f', '#7cc46a'];
    const tree = (x, s) => { r(x - 1, 44 - s, 4, s + 2, '#7a4629'); disc(x, 30 - s, 9, leaf[1]); disc(x - 5, 34 - s, 7, leaf[0]); disc(x + 6, 35 - s, 7, leaf[1]); disc(x, 28 - s, 7, leaf[0]); disc(x - 3, 26 - s, 3, leaf[2]); };
    const mid = w / 2;
    tree(mid - 150, 4); tree(mid - 122, 0); tree(mid + 126, 2); tree(mid + 158, 6); tree(mid - 196, 2); tree(mid + 196, 0);
    r(0, 46, w, 2, leaf[2]); r(0, 48, w, 4 + yard, leaf[0]); for (let x = 0; x < w; x += 9) r(x, 45, 1, 1, leaf[2]), r(x + 4, 52 + yard, 3, 1, leaf[1]);
    r(0, 52 + yard, w, 12, night ? '#5a4338' : '#a8744e'); for (let x = 3; x < w; x += 17) { r(x, 55 + yard, 4, 2, night ? '#4a362d' : '#8d5c3b'); r(x + 9, 60 + yard, 3, 2, night ? '#6b5144' : '#c08a61'); }
    const snow = night ? '#c9d8ea' : '#ffffff', pile = night ? '#a9bcd4' : '#dfeaf5';
    if (yard) {
      const stone = night ? ['#7d86a0', '#656d88'] : ['#e9dcc0', '#cdbb97'];
      for (let x = 2; x < w; x += 23) { r(x, 50 + (x * 7) % yard, 2, 1, leaf[1]); r(x + 1, 49 + (x * 7) % yard, 1, 1, leaf[2]); }
      for (let x = mid - 94; x < mid + 90; x += 13) { const y = 48 + yard * 0.55 + (x % 2); r(x, y, 9, 3, stone[0]); r(x, y + 3, 9, 1, stone[1]); }
      if (season === '겨울') for (let x = 5; x < w; x += 19) { const y = 51 + (x * 5) % Math.max(1, yard - 2), k = 5 + x % 6; r(x, y, k, 2, snow); r(x + 1, y + 2, k - 2, 1, pile); }
      if (season === '봄') for (let x = 9; x < w; x += 21) { const y = 50 + (x * 11) % yard; r(x, y, 2, 2, ['#f6a6bb', '#fff3c4', '#ffffff'][x % 3]); }
      if (season === '가을') for (let x = 6; x < w; x += 15) r(x, 50 + (x * 11) % yard, 2, 1, ['#f79448', '#d57128', '#e5533f'][x % 3]);
    }
    if (season === '겨울') { r(0, 45, w, 3, snow); for (let x = 0; x < w; x += 7) r(x, 48, 4, 1 + (x % 3), snow); r(0, 48, w, 1, pile); for (const [x, s] of [[mid - 150, 4], [mid - 122, 0], [mid + 126, 2], [mid + 158, 6], [mid - 196, 2], [mid + 196, 0]]) { r(x - 5, 20 - s, 10, 2, snow); r(x - 7, 22 - s, 5, 2, snow); r(x + 3, 22 - s, 5, 2, snow); r(x - 11, 28 - s, 6, 2, snow); r(x + 7, 29 - s, 6, 2, snow); } }
    if (season === '봄') for (let i = 0; i < 26; i++) { const x = (i * 61 + 9) % w; r(x, 45, 2, 2, ['#f6a6bb', '#fff3c4', '#ffffff'][i % 3]); r(x, 47, 1, 1, '#35803f'); }
    if (season === '가을') for (let i = 0; i < 30; i++) r((i * 53 + 4) % w, 46 + i % 4, 2, 1, ['#f79448', '#d57128', '#e5533f'][i % 3]);
    for (const x of [mid - 98, mid + 96]) { r(x, 20, 2, 28, '#4b4a66'); if (season === '겨울') r(x - 3, 15, 8, 2, snow); r(x - 3, 17, 8, 3, '#35344b'); r(x - 2, 20, 6, 3, night ? '#fff2a8' : '#f6efd2'); if (night) g.glow(x + 1, 22, 11, '#ffe9a0', 0.22); }
  }

  /* 이웃이 놓고 가는 꽃 */
  const FLOWER = [
    [['.p.p.p.', '.ppppp.', '.ppppp.', '..ppp..', '...s...', '.l.s.l.', '.lls.l.', '..lsl..', '...s...'], '#e5533f', '#a33d29'],
    [['..ppp..', '.pcccp.', '.pcccp.', '.pcccp.', '..ppp..', '...s...', '.l.s...', '.lls.l.', '...sl..'], '#ffd400', '#8a5332'],
    [['...p...', '.ppppp.', '..pcp..', '.ppppp.', '...p...', '...s...', '.l.s.l.', '..lsl..', '...s...'], '#ffffff', '#ffc400'],
    [['.......', '.pp.pp.', '.ppppp.', '..pcp..', '..p.p..', '...s...', '...s.l.', '.l.sl..', '..ls...'], '#a98af0', '#ffe27a'],
    [['.pp.pp.', '.ppppp.', '..pcp..', '.ppppp.', '.pp.pp.', '...s...', '.l.s...', '..lsl..', '...s...'], '#f6a6bb', '#e5533f'],
    [['..ppp..', '.pcpcp.', '.ppcpp.', '.pcppp.', '..ppp..', '...s...', '.l.s...', '.ll.s..', '...s.l.'], '#25212e', '#5a4d68', '#3c4433', '#56603f']
  ], WITHER = 6;
  const petal = (g, k, x, y) => { const [rows, p, c, s = '#2f7a3a', l = '#4fa85a'] = FLOWER[(k - 1) % FLOWER.length] || FLOWER[0]; g.map(rows, x, y, { p, c, s, l }); if (k === WITHER) for (let i = 0; i < 3; i++) { const u = (g.t + i * 7 + x) % 21; g.a(0.8 - u / 27, () => g.r(x + 1 + (i * 3 + (u >> 2)) % 6, y - u * 0.55, 1, 1, i % 2 ? '#1b1822' : '#77638c')); } };
  function flower(canvas, k, t = 0) { const c = canvas.getContext('2d'); c.clearRect(0, 0, canvas.width, canvas.height); petal(brush(c, t), k, 1, 1); }
  /* 마당 앞줄에 가운데부터 바깥으로 심는다 */
  function flowers(canvas, list, t = 0) {
    const c = canvas.getContext('2d'), mid = canvas.width / 2; c.clearRect(0, 0, canvas.width, canvas.height); const g = brush(c, t);
    list.slice(0, 84).map((k, i) => { const row = Math.floor(i / 42), n = i % 42, side = n % 2 ? 1 : -1, x = mid - 3 + side * Math.ceil(n / 2) * 9 + row * 4; return [k, x, row ? 3 : 11, i]; }).sort((a, b) => a[2] - b[2]).forEach(([k, x, y, i]) => petal(g, k, x + ((t >> 2) + i) % 9 % 2, y));
  }
  /* 마을에 서 있는 작은 탑. 밑동 12칸 위로 한 층에 3칸씩 올라간다 */
  const miniHeight = n => 12 + n * 3 + 24;
  function mini(canvas, t, { n, total, zones, kind, night = false, mine = false }) {
    const c = canvas.getContext('2d'), H = canvas.height, w = canvas.width; c.clearRect(0, 0, w, H); const g = brush(c, t), { r, line } = g, X = 5, TW = 26, y0 = H - 1;
    g.shade(X - 1, y0, TW + 24);
    r(X, y0 - 12, TW, 12, '#c9684c'); r(X, y0 - 12, TW, 1, '#ea9a7c'); r(X, y0 - 1, TW, 1, '#8d3a28'); r(X - 1, y0 - 12, TW + 2, 2, '#7f2e1f');
    r(X + 10, y0 - 8, 6, 8, '#5b2c1c'); r(X + 11, y0 - 7, 4, 7, night ? '#ffd97a' : '#bfe9fb'); r(X + 13, y0 - 7, 1, 7, '#5b2c1c'); for (const x of [X + 3, X + 19]) { r(x, y0 - 8, 4, 4, '#5b2c1c'); r(x + 1, y0 - 7, 2, 2, night ? '#ffe27a' : '#dff4fd'); }
    for (let i = 0; i < n; i++) { const y = y0 - 15 - i * 3, [m, l] = zones[i] || zones[zones.length - 1]; r(X, y, TW, 3, m); r(X, y, TW, 1, l); for (let k = 0; k < 4; k++) { const lit = (i * 7 + k * 5) % 11 < 7; r(X + 3 + k * 6, y + 1, 3, 1, night ? (lit ? '#ffe27a' : '#2b2a3d') : lit ? '#dff4fd' : '#9cc8dc'); } }
    const top = y0 - 12 - n * 3;
    if (n >= total) { r(X - 1, top - 2, TW + 2, 2, '#ffd400'); r(X + 12, top - 9, 2, 7, '#cf9f00'); g.emo('별', X + 9, top - 16); }
    else {
      r(X + 1, top - 5, 1, 5, '#8c9bb4'); r(X + TW - 2, top - 5, 1, 5, '#8c9bb4'); r(X, top - 6, TW, 1, '#aab1c7'); line(X + 2, top - 1, X + 11, top - 5, '#8c9bb4');
      const s = [0, 1, 1, 0, -1, -1][(t >> 2) % 6]; r(X + 17, top - 18, 2, 18, '#ffc400'); r(X + 3, top - 18, 22, 1, '#ffc400'); r(X + 21, top - 17, 4, 3, '#66748f'); r(X + 6 + s, top - 17, 1, 6, '#6c7896'); r(X + 4 + s, top - 11, 5, 2, '#d2553a');
    }
    if (mine) { const f = (t >> 1) % 2; r(X - 3, top - 14, 1, 14, '#6c7896'); r(X - 2, top - 14, 7 + f, 5, '#e5533f'); r(X - 2, top - 14, 7 + f, 1, '#f58474'); }
    if (kind === 'beaver') beaver(g, w - 21, y0 - 20, t, t % 64 < 10 ? 'happy' : 'idle'); else g.who(BODY[kind] ? kind : 'cat', w - 15, y0 - 13, { hop: t % 64 < 10 });
  }
  /* 마을 길가의 나무, 가로등, 빈터 */
  function plot(canvas, name, { night = false, season = '' } = {}) {
    const c = canvas.getContext('2d'), H = canvas.height; c.clearRect(0, 0, canvas.width, H); const g = brush(c), { r, disc, txt } = g, leaf = night ? ['#2c6a55', '#1f4f43', '#3d8568'] : season === '가을' ? ['#f09a45', '#c8692a', '#ffc46b'] : ['#4fa85a', '#35803f', '#7cc46a'], snow = night ? '#c9d8ea' : '#ffffff';
    if (name === 'tree') { r(13, H - 18, 4, 18, '#7a4629'); disc(15, H - 30, 9, leaf[1]); disc(10, H - 26, 7, leaf[0]); disc(21, H - 25, 7, leaf[1]); disc(15, H - 32, 7, leaf[0]); disc(12, H - 34, 3, leaf[2]); if (season === '겨울') { r(10, H - 40, 10, 2, snow); r(7, H - 38, 6, 2, snow); r(18, H - 38, 6, 2, snow); r(4, H - 32, 6, 2, snow); } if (season === '봄') for (let i = 0; i < 9; i++) r(7 + (i * 7) % 18, H - 36 + (i * 5) % 14, 2, 2, '#f6a6bb'); }
    if (name === 'lamp') { r(8, H - 34, 2, 34, '#4b4a66'); r(5, H - 37, 8, 3, '#35344b'); r(6, H - 34, 6, 3, night ? '#fff2a8' : '#f6efd2'); if (season === '겨울') r(5, H - 39, 8, 2, snow); if (night) g.glow(9, H - 32, 11, '#ffe9a0', 0.24); }
    if (name === 'empty') { r(6, H - 12, 2, 12, '#7a4629'); r(32, H - 12, 2, 12, '#7a4629'); r(2, H - 26, 36, 15, '#d79a60'); r(2, H - 26, 36, 1, '#f0bd84'); r(2, H - 12, 36, 1, '#a9693f'); txt('빈터', 20, H - 25, '#4d2b18', { align: 'center' }); }
  }

  /* 하늘에 떠 있는 것들 */
  const SKY = {
    cloud: [['....wwwww.......', '..wwwwwwwwww....', '.wwwwwwwwwwwwww.', 'wwwwwwwwwwwwwwww', '.ssssssssssssss.'], { w: '#ffffff', s: '#dcecf5' }],
    plane: [['............w...', 'r..........ww...', 'rr.wwwwwwwwwwww.', 'wwwwwbwbwbwwwwww', '.ssswwwwwsssss..', '......ss........', '.......ss.......'], { w: '#ffffff', r: '#e5533f', b: '#5ca8d8', s: '#c9d0dc' }],
    balloon: [['...rrrr...', '..rrwwrr..', '.rrrwwrrr.', '.rrrwwrrr.', '.rrrwwrrr.', '..rrwwrr..', '...rrrr...', '...n..n...', '...n..n...', '...NNNN...', '...NNNN...'], { r: '#e5533f', w: '#ffe9a0', n: '#8a6a55', N: '#a9693f' }],
    bird: [['k...k', '.k.k.', '..k..'], { k: '#3c5a72' }],
    satellite: [['bbb...bbb', 'bBb.s.bBb', 'bbbsssbbb', 'bBb.s.bBb', 'bbb...bbb'], { b: '#5ca8d8', B: '#2a5cad', s: '#e8eef7' }],
    star: [['..w..', '..w..', 'wwwww', '..w..', '..w..'], { w: '#fff6c9' }],
    moon: [['....mmmm....', '..mmmmmmmm..', '.mmmmmMMmmm.', '.mmMMmMMmmm.', 'mmmMMmmmmmmm', 'mmmmmmmmMmmm', 'mmmmmmmmmmmm', 'mmMmmmmMMmmm', '.mmmmmmMMmm.', '.mmmMmmmmmm.', '..mmmmmmmm..', '....mmmm....'], { m: '#fff3c4', M: '#e6d39a' }]
  };
  /* 날갯짓하는 새 */
  function bird(canvas, t) { const c = canvas.getContext('2d'); c.clearRect(0, 0, 9, 6); brush(c, t).map(t % 4 < 2 ? ['k.......k', '.kk...kk.', '...kkk...', '....k....'] : ['.........', '...kkk...', '.kk.k.kk.', 'k.......k'], 0, 1, { k: '#3c5a72' }); }
  /* 탑 앞을 산책하는 주민들. pals: [{ kind, a, b, joy }] joy까지는 하트를 띄우며 뛴다 */
  function stroll(canvas, t, pals) {
    const c = canvas.getContext('2d'); c.clearRect(0, 0, canvas.width, canvas.height); const g = brush(c, t);
    pals.forEach((p, i) => {
      const L = Math.max(1, p.b - p.a), rest = (t + i * 31) % 120 < 26, u = ((t - (rest ? (t + i * 31) % 120 : 0)) * 0.6 + i * 47) % (2 * L), x = Math.round(p.a + (u < L ? u : 2 * L - u)), joy = t < (p.joy || 0); p.x = x;
      if (p.kind === 'beaver') { g.shade(x + 2, 31, 16); beaver(g, x, 11, t, joy ? 'happy' : 'idle'); } else g.who(p.kind, x, 18, { flip: u >= L, hop: joy || !rest });
      if (joy) { const up = (t * 2) % 12; g.a(1 - up / 14, () => g.emo('하트', x + 3, 9 - up)); }
    });
  }
  /* 계절마다 다른 것이 흩날린다 */
  function weather(canvas, t, season, night, hole = 0) {
    const c = canvas.getContext('2d'), w = canvas.width, h = canvas.height; c.clearRect(0, 0, w, h); const g = brush(c, t), { r, a } = g, n = Math.min(70, Math.round(w * h / 420)), mod = (v, m) => ((v % m) + m) % m;
    for (let i = 0; i < n; i++) {
      if (season === '없음') return;
      const s = 0.6 + (i % 4) * 0.28, sway = Math.sin((t + i * 13) / (9 + i % 5)) * (3 + i % 3), x = mod(i * 71.7 + sway + t * 0.15, w), y = mod(i * 37.3 + t * s, h + 8) - 4; if (Math.abs(x - w / 2) < hole / 2 && i % 7) continue;
      if (season === '비') { const yy = mod(i * 37.3 + t * (5 + i % 3), h + 8) - 4; r(x - yy * 0.06, yy, 1, 4, i % 3 ? '#a9d4f2' : '#d6ecfa'); }
      else if (season === '별똥별') { if (i % 9) { if (i % 2 && (t + i * 5) % 30 > 4) r(mod(i * 53.3, w), mod(i * 29.1, h * 0.8), 1, 1, '#fff6c9'); continue; } const u = (t * 2 + i * 23) % 90; if (u < 26) for (let k = 0; k < 9; k++) a(1 - k / 9, () => r(mod(i * 71, w) + 40 - u * 2 + k, mod(i * 31, h * 0.5) + u + k * -0.5, 2, 1, k ? '#ffe9a0' : '#ffffff')); }
      else if (season === '비눗방울') { if (i % 3) continue; const q = 2 + i % 3, yy = h - mod(i * 41 + t * s, h + 10), c2 = ['#bfe7ff', '#f9c6dd', '#d5f6ec'][i % 9 / 3 | 0]; a(0.75, () => { for (let k = 0; k < 12; k++) r(x + Math.cos(k * 0.524) * q, yy + Math.sin(k * 0.524) * q, 1, 1, c2); r(x - 1, yy - 1, 1, 1, '#ffffff'); }); }
      else if (season === '겨울' || season === '눈') r(x, y, i % 5 ? 1 : 2, i % 5 ? 1 : 2, '#ffffff');
      else if (season === '봄' || season === '꽃잎') { if (i % 2) continue; r(x, y, 2, 1, i % 4 ? '#f9bccb' : '#ffffff'); if ((t + i) % 6 < 3) r(x, y + 1, 1, 1, '#f6a6bb'); }
      else if (season === '가을' || season === '낙엽') { if (i % 3) continue; const col = ['#f79448', '#e5533f', '#ffd44d'][i % 9 / 3 | 0]; r(x, y, 2, (t + i) % 6 < 3 ? 2 : 1, col); }
      else if (night || season === '반딧불') { if (i % 3) continue; const on = Math.sin((t + i * 17) / 7); if (on > 0) a(on, () => { r(x, h - mod(i * 29 + t * 0.2, h * 0.7), 1, 1, '#f4ff9a'); }); }
      else { if (i % 4) continue; a(0.85, () => { r(x, h - y, 1, 1, '#ffffff'); r(x + 1, h - y - 1, 1, 1, '#ffffff'); }); }
    }
  }
  /* 엘리베이터: 눈금을 따라 오르내리는 비버 */
  function lift(canvas, t, moving) {
    const c = canvas.getContext('2d'); c.clearRect(0, 0, 20, 22); const g = brush(c, t), { r } = g; r(0, 0, 20, 22, '#4b4a66'); r(1, 1, 18, 20, '#bfe9fb'); r(1, 1, 18, 2, '#e5f6fd');
    c.save(); c.beginPath(); c.rect(1, 1, 18, 19); c.clip(); beaver(g, 1, moving && t % 2 ? 4 : 5, t, 'idle'); c.restore(); r(0, 19, 20, 3, '#ffc400'); r(0, 21, 20, 1, '#c98f00'); r(9, 1, 1, 2, '#4b4a66');
  }
  /* 불꽃놀이 */
  function firework(canvas, t, from) {
    const c = canvas.getContext('2d'), w = canvas.width, h = canvas.height; c.clearRect(0, 0, w, h); const g = brush(c, t), age = t - from, cols = ['#ffd400', '#f58474', '#84c9f2', '#8fd384', '#f6a6bb', '#bfa6ec'];
    for (let k = 0; k < 9; k++) { const q = age - k * 5; if (q < 0 || q > 20) continue; const x = w * (0.14 + ((k * 37) % 73) / 100), y = h * (0.14 + ((k * 23) % 31) / 100); if (q < 5) { g.r(x, h * 0.9 - (h * 0.9 - y) * q / 5, 1, 3, '#fff6c9'); continue; } const d = (q - 4) * 2.1; g.a(Math.max(0, 1 - (q - 5) / 15), () => { for (let i = 0; i < 14; i++) { const an = i / 14 * Math.PI * 2; g.r(x + Math.cos(an) * d, y + Math.sin(an) * d + (q - 5) * 0.3, 2, 2, cols[(k + i % 2) % 6]); g.r(x + Math.cos(an + 0.2) * d * 0.55, y + Math.sin(an + 0.2) * d * 0.55, 1, 1, '#ffffff'); } }); }
  }
  function emote(canvas, name) { const c = canvas.getContext('2d'); c.clearRect(0, 0, 9, 9); brush(c).emo(name, 1, 1); }
  function floating(canvas, name) { const [rows, ink] = SKY[name]; canvas.width = rows[0].length; canvas.height = rows.length; brush(canvas.getContext('2d')).map(rows, 0, 0, ink); }

  void DIGIT;
  return { W, H, ZONE, room, resident, lamps, pictures, site, crack, face, beaver, brush, crane, ground, flower, flowers, FLOWERS: FLOWER.length, mini, miniHeight, plot, bird, stroll, weather, lift, firework, emote, floating, ICON, BODY, KIND };
})();
if (typeof module !== 'undefined') module.exports = Art;
