/* ═══════════════════════════════════════════════════════════
   4-4. 차림새: 모자, 얼굴, 목, 손에 든 것, 따라다니는 친구, 발자국, 털 색
   그림의 대문자 A D L은 고른 색(본색, 어두운 색, 밝은 색), 소문자는 물감(Paint)의 색
   몸 그림은 12×13칸이고, 모자는 맨 아랫줄이 머리(brim)에, 얼굴은 눈(eye)에, 목도리는 목(neck)에 맞는다
   ═══════════════════════════════════════════════════════════ */
const Paint = (() => {
  const LIST = [['r', '빨강', '#e5533f'], ['o', '주황', '#f79448'], ['y', '노랑', '#ffd44d'], ['l', '연두', '#9bd65a'], ['g', '초록', '#3d9c4f'], ['m', '민트', '#7fd6bd'], ['s', '하늘', '#84c9f2'], ['b', '파랑', '#3f7fd9'], ['d', '남색', '#2f3f7c'], ['p', '보라', '#9a79d6'], ['i', '분홍', '#f6a6bb'], ['c', '살구', '#ffd2b0'], ['n', '갈색', '#8a5332'], ['k', '검정', '#2b2a3d'], ['e', '회색', '#a9aebb'], ['w', '하양', '#fffdf6']];
  const INK = Object.fromEntries(LIST.map(([k, , c]) => [k, c])), ALIAS = { 하늘색: 's', 검은색: 'k', 흰색: 'w', 하얀색: 'w', 하양색: 'w', 까망: 'k', 금색: 'y' };
  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), hex = a => '#' + a.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join(''), mix = (a, b, k) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * k)); };
  /* '빨강', '빨간색', 'r', '#ff0000'을 모두 알아듣는다. 모르는 색이면 null */
  function of(v) { const t = String(v ?? '').trim(); if (/^#[0-9a-f]{6}$/i.test(t)) return t.toLowerCase(); if (/^#[0-9a-f]{3}$/i.test(t)) return '#' + [...t.slice(1)].map(x => x + x).join('').toLowerCase(); if (INK[t]) return INK[t]; const k = ALIAS[t] || (LIST.find(([, n]) => n === t || n + '색' === t || n === t.replace(/간색$/, '강').replace(/란색$/, '랑')) || [])[0]; return k ? INK[k] : null; }
  const nameOf = c => (LIST.find(x => x[2] === c) || [])[1] || c, letter = v => { const c = of(v); return (LIST.find(x => x[2] === c) || [])[0] || ''; };
  return { LIST, INK, of, nameOf, letter, mix, dark: c => mix(c, '#1c1a30', 0.28), light: c => mix(c, '#ffffff', 0.42) };
})();

const Look = (() => {
  const Z = '#d09a2c', { INK } = Paint;
  /* brim 모자가 앉는 줄, eye 눈의 윗줄, mouth 입, neck 목 */
  const HEAD = { beaver: [3, 4, 6, 8], cat: [3, 5, 7, 8], rabbit: [5, 6, 8, 9], bear: [2, 4, 6, 9], dog: [2, 4, 6, 9], fox: [3, 5, 7, 8], penguin: [2, 4, 6, 8], frog: [0, 1, 7, 8], chick: [2, 4, 6, 8], duck: [1, 3, 5, 7], pig: [2, 4, 6, 9] };
  /* { f 앞, s 오른쪽 옆, b 뒤, c 처음 색, x y 옮기기, gift 선물해 주는 주민 } */
  const HATS = {
    야구모자: { c: 'r', f: ['...AAAAAA...', '..ALLAAAAA..', '.AAAAwwAAAA.', '.AAAAwwAAAA.', '.DDDDDDDDDD.'], s: ['...AAAAAA....', '..ALLAAAAA...', '.AAAAAAAAAA..', '.AAAAAAAAAA..', '.AAAAAADDDDDD'], b: ['...AAAAAA...', '..AAAAAAAA..', '.AAAAAAAAAA.', '.AAADDDDAAA.', '.AAAD..DAAA.'] },
    비니: { c: 'b', f: ['....AAAA....', '..AALAAAAA..', '.AALAAAAAAA.', '.LLLLLLLLLL.', '.DLDLDLDLDL.'] },
    털모자: { c: 'g', f: ['.....ww.....', '....wwww....', '.....ww.....', '..AAAAAAAA..', '.AwAwAwAwAA.', '.AAAAAAAAAA.', '.wwwwwwwwww.'] },
    밀짚모자: { c: 'r', x: -1, ink: { z: Z }, f: ['.....yyyy.....', '....ywyyyy....', '....yyyyyy....', '....AAAAAA....', 'yyyyyyyyyyyyyy', '.zzzzzzzzzzzz.'] },
    안전모: { c: 'y', f: ['...AAAAAA...', '..ALLAAAAA..', '.AALAAAAAAA.', '.AAAAAAAAAA.', 'DDDDDDDDDDDD'] },
    베레모: { c: 'd', f: ['......A.....', '..AAAAAAAAA.', '.ALLAAAAAAAA', '.AAAAAAAAAAA', '..DDDDDDDD..'] },
    왕관: { c: 'r', x: 1, ink: { z: Z }, f: ['y...yy...y', 'yy.ywyy.yy', 'yyyyyyyyyy', 'yAyybbyyAy', 'zzzzzzzzzz'] },
    리본: { c: 'i', x: 1, f: ['.AA....AA.', 'ALAA..AALA', 'AAAADDAAAA', 'ADAADDAADA', '.AA....AA.'] },
    꽃핀: { c: 'w', x: 7, y: 1, f: ['.A.A.', 'AAAAA', '.AyA.', 'AAAAA', '.A.A.'], s: ['.A.A.', 'AAAAA', '.AyA.', 'AAAAA', '.A.A.'] },
    화관: { f: ['.i..w..p..i.', 'iyiwywpypiyi', 'giggwggpggig'] },
    마법사모자: { c: 'p', x: -1, f: ['........AA....', '.......AAA....', '......AAAA....', '......ALAAD...', '.....AAyAAD...', '.....ALAAAD...', '....yyyyyyyy..', 'AAAAAAAAAAAAAA', '.DDDDDDDDDDDD.'] },
    고깔모자: { c: 's', f: ['.....ww.....', '.....AA.....', '....AAyy....', '....yyAA....', '...AAAyyy...', '...yyyAAA...', '..AAAAyyyy..'] },
    산타모자: { c: 'r', f: ['.....AAAA....', '...AAAAAAAA..', '..AALAAAAAAww', '.AAAAAAAAA.ww', '.wwwwwwwwww..', '.wwwwwwwwww..'] },
    탐정모자: { c: 'n', f: ['.....DD.....', '...AAAAAA...', '..AALAALAA..', '.ALAALAALAA.', 'DDDDDDDDDDDD', '.A........A.'] },
    졸업모자: { c: 'k', x: -1, f: ['......yy......', '..AAAAAAAAAA..', 'AAAAAAAAAAAAAA', '..AAAAAAAAAAy.', '...AAAAAAAA.y.', '...AAAAAAAA.y.'] },
    새싹: { y: -1, x: 2, f: ['gg...gg.', 'gllgllg.', '.ggggg..', '...g....', '...g....'] },
    헤드폰: { c: 's', x: -1, at: 'eye', y: 2, f: ['....kkkkkk....', '..kk......kk..', '.k..........k.', 'AA..........AA', 'AL..........LA', 'AA..........AA'], s: ['......kk......', '......kk......', '......kk......', '.....AAAA.....', '.....ALLA.....', '.....AAAA.....'] },
    뿔: { c: 'r', x: 1, f: ['A........A', 'AL......LA', '.AA....AA.'] },
    후광: { x: 1, y: -4, f: ['..yyyyyy..', '.ywwwwwwy.', '..yyyyyy..'] },
    벽돌: { c: 'r', x: 1, f: ['AAAAAAAAAA', 'ALLLLAAAAA', 'AAAAAAAAAA', 'DDDDDDDDDD'] },
    식빵: { x: 1, ink: { q: '#c98f5a', z: '#f8d7a3' }, f: ['.qqqq.qqq.', 'qzzzzqzzzq', 'qzzzzzzzzq', '.qzzzzzzq.', '.qqqqqqqq.'] },
    프로펠러모자: { c: 'y', f: ['.....kk.....', '...rrAAbb...', '..rrrAAbbb..', '.rrrrAAbbbb.', '.gggggggggg.'], live: 'prop' },
    우주헬멧: { dome: true, f: [] },
    '금 안전모': { gift: '비버 반장', ink: { z: Z }, f: ['...yyyyyy...', '..ywwyyyyy..', '.yywyyrryyy.', '.yyyyrrrryy.', 'zzzzzzzzzzzz'] },
    고양이귀: { c: 'k', gift: '나비', f: ['.A........A.', '.AA......AA.', '.AiA....AiA.', '.AAAkkkkAAA.'] },
    토끼귀: { c: 'w', gift: '토토', f: ['..AA....AA..', '..Ai....iA..', '..Ai....iA..', '..Ai....iA..', '..AAA..AAA..', '.kkkkkkkkkk.'] },
    요리사모자: { gift: '곰보', f: ['...wwwwww...', '.wwwwwwwwww.', '.wwewwwweww.', '.wwwewwewww.', '..wwwwwwww..', '..eeeeeeee..', '..wwwwwwww..'] }
  };
  const FACES = {
    안경: { c: 'k', f: ['.AAAA..AAAA.', '.A..AAAA..A.', '.A..A..A..A.', '.AAAA..AAAA.'] },
    '동글 안경': { c: 'y', f: ['..AA....AA..', '.A..A..A..A.', '.A..AAAA..A.', '..AA....AA..'] },
    선글라스: { c: 'k', f: ['.AAAAAAAAAA.', '.AAeA..AeAA.', '.AAAA..AAAA.', '..AA....AA..'] },
    하트안경: { c: 'r', f: ['.AA.AAAA.AA.', '.ALAAAALAAA.', '.AAAAAAAAAA.', '..AAA..AAA..', '...A....A...'] },
    고글: { c: 'o', f: ['.AAAAAAAAAA.', '.AsssssswsA.', '.AssssswssA.', '.AAAA..AAAA.'] },
    안대: { c: 'k', f: ['A...........', '.AA.........', '..AAAA......', '..AAAAAAAAAA', '...AA.......'] },
    볼터치: { c: 'i', y: 3, f: ['AA........AA'] },
    별스티커: { c: 'y', y: 2, f: ['.........A..', '........AAA.', '.........A..'] },
    콧수염: { c: 'n', at: 'mouth', f: ['..AAA..AAA..', '.A..AAAA..A.'] },
    마스크: { c: 'w', at: 'mouth', f: ['.AAAAAAAAAA.', '.ADDDDDDDDA.', '..AAAAAAAA..'] },
    돼지코: { c: 'i', at: 'mouth', gift: '꿀돈', f: ['...AAAAAA...', '...AkAAkA...', '...AAAAAA...'] }
  };
  const NECKS = {
    목도리: { c: 'r', f: ['.AAAAAAAAAA.', '.ADADADADAD.', '.......AAD..', '.......AAD..', '.......w.w..'], s: ['.AAAAAAAAAA.', '.ADADADADAD.', 'AAD.........', 'AAD.........', 'w.w.........'], b: ['.AAAAAAAAAA.', '.ADADADADAD.', '....AAD.....', '....AAD.....', '....w.w.....'] },
    나비넥타이: { c: 'b', f: ['...A.DD.A...', '...AADDAA...', '...A.DD.A...'], b: ['.AAAAAAAAAA.'] },
    넥타이: { c: 'b', f: ['....AAAA....', '.....AA.....', '.....AD.....', '....AAAD....'], b: ['.AAAAAAAAAA.'] },
    스카프: { c: 'g', f: ['.AAAAAAAAAA.', '..AAwAAwAA..', '...AAAAAA...', '.....AA.....'], b: ['.AAAAAAAAAA.', '....ADDA....'] },
    방울: { c: 'r', f: ['.AAAAAAAAAA.', '.....yy.....', '.....yk.....'], b: ['.AAAAAAAAAA.'] },
    꽃목걸이: { f: ['.r.y.p.g.i..', '..i.g.y.r.p.'], b: ['.r.y.p.g.i..'] },
    망토: { c: 'r', f: ['.AAA.yy.AAA.'], under: ['............', 'AAA......AAA', 'AA........AA', 'AA........AA', 'DD........DD'], s: ['.AAAA.......'], sUnder: ['............', 'AAAA........', 'AAAA........', 'AAA.........', 'DDD.........'], b: ['.AAAAAAAAAA.', 'AAAAAAAAAAAA', 'AALAAAAAALAA', 'AAAAAAAAAAAA', 'DADADADADADA'] },
    '검은 망토': { gift: '까망', f: ['.kkk.pp.kkk.'], under: ['............', 'kkk......kkk', 'kk........kk', 'kk........kk', 'pp........pp'], s: ['.kkkk.......'], sUnder: ['............', 'kkkk........', 'kkkk........', 'kkk.........', 'ppp.........'], b: ['.kkkkkkkkkk.', 'kkkkkkkkkkkk', 'kkpkkkkkkpkk', 'kkkkkkkkkkkk', 'pkpkpkpkpkpk'] }
  };

  /* ── 손에 든 것 ── b는 붓, (x, y)는 손, s는 보는 쪽(1 오른쪽, -1 왼쪽), c는 [본색, 어두운 색, 밝은 색] */
  const blob = (b, x, y, c) => { b.r(x - 2, y - 4, 5, 9, c[0]); b.r(x - 3, y - 3, 7, 7, c[0]); b.r(x + 2, y - 2, 2, 5, c[1]); b.r(x - 2, y - 2, 1, 2, c[2]); };
  const HANDS = {
    풍선: { c: 'r', draw(b, x, y, t, s, c) { const w = Math.round(Math.sin(t / 6)); b.line(x, y, x + w, y - 12, '#8f98ab'); blob(b, x + w, y - 17, c); b.r(x + w, y - 12, 1, 1, c[1]); } },
    하트풍선: { c: 'i', draw(b, x, y, t, s, c) { const w = Math.round(Math.sin(t / 6)); b.line(x, y, x + w, y - 12, '#8f98ab'); const X = x + w - 3, Y = y - 20; b.r(X, Y, 3, 1, c[0]); b.r(X + 4, Y, 3, 1, c[0]); b.r(X - 1, Y + 1, 9, 3, c[0]); b.r(X, Y + 4, 7, 1, c[0]); b.r(X + 1, Y + 5, 5, 1, c[0]); b.r(X + 2, Y + 6, 3, 1, c[0]); b.r(X + 3, Y + 7, 1, 1, c[1]); b.r(X, Y + 1, 1, 1, c[2]); } },
    꽃: { c: 'i', draw(b, x, y, t, s, c) { b.line(x, y + 2, x, y - 5, '#3d8c44'); b.r(x + s, y - 2, 2, 1, '#5bb35a'); b.r(x - 2, y - 8, 5, 3, c[0]); b.r(x - 1, y - 9, 3, 5, c[0]); b.r(x, y - 7, 1, 1, '#ffd44d'); } },
    꽃다발: { c: 'r', draw(b, x, y, t, s, c) { b.r(x - 2, y - 2, 5, 4, '#fffdf6'); b.r(x - 1, y + 2, 3, 1, '#d5cbb8'); [[-3, -5, c[0]], [0, -6, '#ffd44d'], [3, -5, '#9a79d6'], [-1, -3, '#f6a6bb'], [2, -3, '#fffdf6']].forEach(([a, d, q]) => { b.r(x + a - 1, y + d, 3, 1, q); b.r(x + a, y + d - 1, 1, 3, q); }); } },
    깃발: { c: 'b', draw(b, x, y, t, s, c) { b.r(x, y - 15, 1, 18, '#7f4a2b'); for (let i = 0; i < 9; i++) { const u = Math.round(Math.sin(t / 2.5 + i / 2)); b.r(s > 0 ? x + 1 + i : x - 1 - i, y - 15 + u, 1, 6, i % 4 === 3 ? c[1] : c[0]); } } },
    우산: { c: 's', draw(b, x, y, t, s, c) { b.r(x, y - 17, 1, 19, '#5a6480'); b.r(x - s, y + 1, 1, 1, '#5a6480'); const X = x - 7 - s * 3; b.r(X + 5, y - 21, 5, 1, c[0]); b.r(X + 3, y - 20, 9, 1, c[0]); b.r(X + 1, y - 19, 13, 2, c[0]); b.r(X, y - 17, 15, 1, c[0]); for (let i = 0; i < 5; i++) b.r(X + i * 3, y - 16, 2, 1, i % 2 ? c[1] : c[0]); b.r(X + 3, y - 19, 1, 2, c[2]); b.r(X + 7, y - 21, 1, 5, c[1]); }, over: true },
    아이스크림: { c: 'i', draw(b, x, y, t, s, c) { b.r(x - 1, y - 2, 3, 2, '#e0a763'); b.r(x, y, 1, 2, '#c98f5a'); b.r(x - 2, y - 5, 5, 3, c[0]); b.r(x - 1, y - 6, 3, 1, c[2]); } },
    솜사탕: { c: 'i', draw(b, x, y, t, s, c) { b.r(x, y - 3, 1, 6, '#fffdf6'); b.r(x - 3, y - 9, 7, 5, c[0]); b.r(x - 2, y - 11, 5, 8, c[0]); b.r(x - 2, y - 9, 2, 2, c[2]); b.r(x + 1, y - 6, 2, 1, c[1]); } },
    붕어빵: { draw(b, x, y, t, s) { const a = s > 0; b.r(x - 1, y - 2, 6, 3, '#eab676'); b.r(x, y - 3, 4, 1, '#f8d7a3'); b.r(a ? x + 5 : x - 2, y - 3, 1, 2, '#eab676'); b.r(a ? x + 5 : x - 2, y, 1, 1, '#eab676'); b.r(a ? x : x + 3, y - 2, 1, 1, '#2b2a3d'); b.r(x + 1, y, 3, 1, '#a9693f'); } },
    음료수: { c: 'o', draw(b, x, y, t, s, c) { b.r(x - 1, y - 5, 4, 7, '#eef6fb'); b.r(x - 1, y - 3, 4, 5, c[0]); b.r(x + 1, y - 8, 1, 4, '#e5533f'); b.r(x - 1, y - 3, 1, 5, c[2]); } },
    마술봉: { c: 'y', draw(b, x, y, t, s, c) { b.line(x, y + 1, x + s * 3, y - 6, '#5a6480'); const X = x + s * 4, Y = y - 9; b.r(X - 2, Y, 5, 1, c[0]); b.r(X, Y - 2, 1, 5, c[0]); b.r(X - 1, Y - 1, 3, 3, c[0]); for (let i = 0; i < 3; i++) { const k = (t + i * 5) % 14; if (k < 9) b.a(1 - k / 9, () => b.r(X + Math.round(Math.cos(i * 2.1) * k), Y + Math.round(Math.sin(i * 2.1) * k), 1, 1, c[2])); } } },
    연필: { c: 'y', draw(b, x, y, t, s, c) { b.r(x, y - 8, 2, 9, c[0]); b.r(x + 1, y - 8, 1, 9, c[1]); b.r(x, y - 10, 2, 2, '#ffd2b0'); b.r(x, y - 11, 1, 1, '#2b2a3d'); b.r(x, y + 1, 2, 1, '#f6a6bb'); } },
    망치: { c: 'e', draw(b, x, y, t, s, c) { b.r(x, y - 6, 1, 8, '#a9693f'); b.r(x - 2, y - 8, 6, 3, c[0]); b.r(x - 2, y - 6, 6, 1, c[1]); b.r(x - 2, y - 8, 1, 3, c[2]); } },
    책: { c: 'b', draw(b, x, y, t, s, c) { b.r(x - 3, y - 3, 7, 5, c[1]); b.r(x - 3, y - 4, 3, 5, '#fffdf6'); b.r(x + 1, y - 4, 3, 5, '#fffdf6'); b.r(x - 2, y - 2, 2, 1, '#8f98ab'); b.r(x + 1, y - 2, 2, 1, '#8f98ab'); } },
    손전등: { c: 'r', light: '#fff2a8', draw(b, x, y, t, s, c) { b.r(s > 0 ? x : x - 4, y - 1, 5, 2, c[0]); b.r(s > 0 ? x + 4 : x - 5, y - 2, 2, 4, '#fff2a8'); } },
    횃불: { light: '#ffb13d', draw(b, x, y, t) { b.r(x, y - 5, 2, 8, '#8a5332'); const f = t % 3; b.r(x - 1, y - 9 + f % 2, 4, 4, '#ff7a3c'); b.r(x, y - 11 + f, 2, 5, '#ffd44d'); } },
    낚싯대: { gift: '얼음', draw(b, x, y, t, s) { b.line(x, y + 1, x + s * 11, y - 11, '#8a5332'); b.line(x + s * 11, y - 11, x + s * 12, y - 2 + (t >> 2) % 2, '#dfe7f2'); b.r(x + s * 12 - 1, y - 2 + (t >> 2) % 2, 3, 2, '#e5533f'); } },
    '연잎 우산': { gift: '개굴', draw(b, x, y, t, s) { b.r(x, y - 14, 1, 16, '#3d8c44'); const X = x - 7 - s * 3; b.r(X + 3, y - 18, 9, 1, '#5bb35a'); b.r(X + 1, y - 17, 13, 2, '#5bb35a'); b.r(X, y - 15, 15, 1, '#3d8c44'); b.r(X + 7, y - 18, 1, 3, '#8fd384'); b.r(X + 3, y - 16, 2, 1, '#8fd384'); b.r(X + 10, y - 16, 2, 1, '#8fd384'); b.r(X, y - 14, 1, 1, '#3d8c44'); b.r(X + 14, y - 14, 1, 1, '#3d8c44'); }, over: true },
    뼈다귀: { gift: '바둑', draw(b, x, y) { b.r(x - 2, y - 2, 7, 2, '#fffdf6'); for (const a of [-3, 4]) { b.r(x + a, y - 3, 2, 2, '#fffdf6'); b.r(x + a, y - 1, 2, 2, '#fffdf6'); } b.r(x - 1, y - 1, 5, 1, '#d5cbb8'); } }
  };

  /* ── 따라다니는 펫 ── 그림은 pet-art.js. art[자란 정도] = [첫째 장, 둘째 장]. fly는 떠 있는 높이, leg는 앉을 때 접는 다리 줄 */
  const PETS = Object.fromEntries(Object.entries({
    병아리: { gift: '삐약', leg: [1, 2, 3] }, 꼬마고양이: { c: 'n', leg: [1, 2, 3] }, 꼬마강아지: { c: 'c', leg: [1, 2, 3] }, 슬라임: { c: 'l' }, 유령: { fly: 3 }, 나비: { c: 's', fly: 10 }, 꼬마로봇: { c: 's', leg: [1, 2, 2] }, 거북이: { leg: [1, 2, 2] }, 꼬마구름: { fly: 14 }, 별똥별: { fly: 12 }, 고무오리: { gift: '오리온' }, 벽돌이: { c: 'r', leg: [1, 1, 1] }, 알: { c: 'm', leg: [0, 1, 2, 3] }
  }).map(([k, o]) => [k, { ...o, art: PET_ART[k].map(([a, d]) => { const b = [...a]; for (const [i, r] of d) b[i] = r; return [a, b]; }) }]));
  /* ── 발자국 ── */
  const TRAILS = {
    별: (b, x, y, k) => b.r(x - 1, y - 1 - k * 3, 3, 1, '#ffd44d') || b.r(x, y - 2 - k * 3, 1, 3, '#ffd44d'),
    하트: (b, x, y, k) => { const Y = y - k * 5; b.r(x - 2, Y - 2, 2, 2, '#f58474'); b.r(x + 1, Y - 2, 2, 2, '#f58474'); b.r(x - 2, Y - 1, 5, 1, '#f58474'); b.r(x - 1, Y, 3, 1, '#f58474'); b.r(x, Y + 1, 1, 1, '#f58474'); },
    꽃잎: (b, x, y, k, i) => { const c = ['#f9bccb', '#fffdf6', '#ffd44d'][i % 3]; b.r(x - 1, y, 3, 1, c); b.r(x, y - 1, 1, 3, c); b.r(x, y, 1, 1, '#f79448'); },
    거품: (b, x, y, k, i) => { const Y = y - k * 9, r = 1 + i % 2; b.r(x - r, Y - r + 1, r * 2 + 1, r * 2 - 1, '#bfe6f6'); b.r(x - r + 1, Y - r, r * 2 - 1, r * 2 + 1, '#bfe6f6'); b.r(x - r + 1, Y - r + 1, r, r, '#ffffff'); },
    무지개: (b, x, y, k, i) => b.r(x - 2, y - 1, 5, 2, ['#e5533f', '#f79448', '#ffd44d', '#5bb35a', '#3f7fd9', '#9a79d6'][i % 6]),
    음표: (b, x, y, k, i) => { const Y = y - 2 - k * 7, c = i % 2 ? '#9a79d6' : '#3f7fd9'; b.r(x + 1, Y - 4, 1, 5, c); b.r(x - 1, Y, 3, 2, c); b.r(x + 2, Y - 4, 1, 2, c); },
    눈송이: (b, x, y) => { b.r(x - 1, y, 3, 1, '#ffffff'); b.r(x, y - 1, 1, 3, '#ffffff'); },
    불꽃: (b, x, y, k) => { const Y = y - k * 4; b.r(x - 1, Y - 2, 3, 3, '#ff7a3c'); b.r(x, Y - 3, 1, 3, '#ffd44d'); },
    발바닥: (b, x, y, k, i) => { const X = x + (i % 2 ? 2 : -2); b.r(X - 1, y, 3, 2, '#8a5332'); b.r(X - 2, y - 1, 1, 1, '#8a5332'); b.r(X, y - 2, 1, 1, '#8a5332'); b.r(X + 2, y - 1, 1, 1, '#8a5332'); },
    단풍잎: (b, x, y, k, i) => { const c = ['#e5533f', '#f79448', '#d9632c'][i % 3]; b.r(x - 2, y, 5, 1, c); b.r(x, y - 2, 1, 4, c); b.r(x - 1, y - 1, 3, 2, c); }
  }, TRAIL_GIFT = { 단풍잎: '단풍' };

  /* ── 차림새 하나 ── { hat hatC face faceC neck neckC hand handC pet petC trail fur art } 를 글자 한 줄로. 뒤의 petS petN은 펫이 자란 정도와 이름이고 pet.js가 채운다 */
  const ORDER = ['hat', 'hatC', 'face', 'faceC', 'neck', 'neckC', 'hand', 'handC', 'pet', 'petC', 'trail', 'fur', 'art', 'petS', 'petN'], SETS = { hat: HATS, face: FACES, neck: NECKS, hand: HANDS, pet: PETS, trail: TRAILS }, has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const artOf = v => { const rows = (Array.isArray(v) ? v : String(v || '').split('/')).slice(0, 12).map(r => String(r).slice(0, 14).replace(/[^a-z]/g, '.').replace(/[a-z]/g, c => INK[c] ? c : '.')); return rows.join('').replace(/\./g, '') ? rows.map(r => r.padEnd(Math.max(...rows.map(x => x.length)), '.')).join('/') : ''; };
  const pack = L => L ? ORDER.map(k => /C$|^fur$/.test(k) ? String(L[k] || '').replace('#', '') : L[k] || '').join('~').replace(/~+$/, '') : '';
  const cache = new Map();
  function read(text) {
    const s = typeof text === 'string' ? text.slice(0, 400) : ''; if (!s) return null; if (cache.has(s)) return cache.get(s); const v = s.split('~'), L = {};
    ORDER.forEach((k, i) => { const x = v[i] || ''; if (!x) return; if (/C$|^fur$/.test(k)) { if (/^[0-9a-f]{6}$/i.test(x)) L[k] = '#' + x.toLowerCase(); } else if (k === 'art') { const a = artOf(x); if (a) L.art = a; } else if (k === 'petS') { if (L.pet && /^[1-3]$/.test(x)) L.petS = Math.min(+x, PETS[L.pet].art.length - 1); } else if (k === 'petN') { if (L.pet) L.petN = Town.soft(x.slice(0, 8)); } else if (has(SETS[k], x)) L[k] = x; });
    const out = Object.keys(L).length ? L : null; if (cache.size > 300) cache.clear(); cache.set(s, out); return out;
  }
  /* 입고 있는 것. 펫은 얼마나 자랐는지와 이름까지 붙여서 준다 */
  const mine = () => { const v = (Store.d.look || {}).v || null; return v && v.pet ? Object.fromEntries(Object.entries({ ...v, ...Pets.tag(v.pet) }).filter(([, x]) => x)) : v; };
  /* 선물로 받아야 쓸 수 있는 것 */
  const giver = (slot, name) => slot === 'trail' ? TRAIL_GIFT[name] : (SETS[slot][name] || {}).gift, own = (slot, name) => { const g = giver(slot, name); return !g || Plaza.best('pal.' + g) >= 6 || !!Store.d.set.open; };
  function wear(L) { const v = Object.fromEntries(ORDER.filter(k => L && L[k] && !/^pet[SN]$/.test(k)).map(k => [k, L[k]])); Pets.worn(v); Store.d.look = { v: Object.keys(v).length ? v : null, t: Date.now() }; Store.save(); if (Live.room) Live.room.dress(); Live.change(); }
  const tones = c => [c, Paint.dark(c), Paint.light(c)], colorOf = (o, c) => tones(c || INK[o.c || 'w']);

  /* ── 몸에 입히기 ── grid[y][x]에 색을 넣는다. 몸 그림의 (0, 0)이 grid의 (6, 16). 옆모습은 오른쪽을 본 그림 */
  function dress(grid, kind, dir, L) {
    const [brim, eye, mouth, neck] = HEAD[kind] || HEAD.cat, back = dir === 1, side = dir > 1, at = { eye, mouth, neck, brim };
    const stamp = (rows, x, y, ink, { under = false, crop = 99 } = {}) => rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch === '.' || x + i > crop) return; const X = x + i + 6, Y = y + j + 16; if (!grid[Y] || X < 0 || X > 23 || (under && grid[Y][X])) return; const c = ink[ch] || INK[ch]; if (c) grid[Y][X] = c; }));
    const inkOf = (o, c) => { const [A, D, K] = colorOf(o, c); return { A, D, L: K, ...(o.ink || {}) }; };
    if (L.neck) { const o = NECKS[L.neck], ink = inkOf(o, L.neckC); if (side && o.sUnder) stamp(o.sUnder, -1, neck, ink, { under: true }); else if (!back && o.under) stamp(o.under, 0, neck, ink, { under: true }); stamp(back ? o.b || o.f : side ? o.s || o.f : o.f, side && !o.s ? 2 : 0, neck, ink, side && !o.s ? { crop: 11 } : {}); }
    if (L.face && !back) { const o = FACES[L.face], y = o.at ? at[o.at] : eye - 1; stamp(o.f, side ? 2 : 0, y + (o.y || 0), inkOf(o, L.faceC), { crop: 11 }); }
    if (L.hat && HATS[L.hat].dome) { for (let y = 2; y < 27; y++) for (let x = 2; x < 22; x++) { const d = ((x - 11.5) / 9) ** 2 + ((y - (16 + eye)) / 8.4) ** 2; if (d > 1 || y > 16 + neck + 1) continue; grid[y][x] = d > 0.78 ? '#f2f5f9' : grid[y][x] ? Paint.mix(grid[y][x], '#d8f3ff', 0.22) : '#bfe6f6'; } for (const [a, b] of [[5, -5], [5, -4], [6, -6]]) grid[16 + eye + b][a + 1] = '#ffffff'; }
    else if (L.hat) { const o = HATS[L.hat], rows = back ? o.b || o.f : side ? o.s || o.f : o.f, y = (o.at ? at[o.at] : brim) - rows.length + 1 + (o.y || 0); stamp(rows, (o.x || 0) + (side && !o.s && o.at !== 'eye' ? 1 : 0), y, inkOf(o, L.hatC)); }
    if (L.art) { const rows = L.art.split('/'); stamp(rows, 6 - Math.ceil(rows[0].length / 2) + (side ? 1 : 0), brim - rows.length + 1, {}); }
  }
  const furInk = (ink, c) => c ? { ...ink, b: c, d: Paint.dark(c), T: Paint.dark(c) } : ink;

  /* ── 움직이는 것들 ── 사람 p 둘레에 그린다. y는 발 */
  function held(b, L, x, y, dir, t, up = 0) { const o = L && L.hand && HANDS[L.hand]; if (!o) return; const s = dir === 2 ? -1 : 1, hx = dir === 1 ? x - 6 : dir === 0 ? x + 6 : x + s * 6; o.draw(b, Math.round(hx), Math.round(y) - 5 - Math.round(up), t, dir === 1 ? -1 : s, colorOf(o, L.handC)); }
  function prop(b, L, kind, x, y, dir, t, up = 0) { if (!L || L.hat !== '프로펠러모자') return; const Y = Math.round(y) - 13 + (HEAD[kind] || HEAD.cat)[0] - 5 - Math.round(up), w = [5, 3, 1, 3][t % 4]; b.r(Math.round(x) - w, Y, w * 2 + 1, 1, '#e5533f'); b.r(Math.round(x), Y, w + 1, 1, '#3f7fd9'); }
  const petArt = new Map(), EYE = /[KEW]/;
  /* 펫 그림 한 장. shut이면 눈을 감는다: 눈의 아랫줄만 남기고 나머지는 옆의 색으로 덮는다 */
  function petPic(name, c, frame, flip, stage = 0, shut = false) {
    const o = PETS[name], set = o.art[clamp(stage, 0, o.art.length - 1)], f = frame & 1, key = [name, c, f, flip, stage, shut].join(); if (petArt.has(key)) return petArt.get(key);
    const rows = set[f], w = rows[0].length, cv = document.createElement('canvas'), g = cv.getContext('2d'), [A, D, L] = colorOf(o, c), raw = (i, j) => (rows[j] || '')[i] || '.', col = ch => ({ A, D, L, K: INK.k, E: A, W: '#ffffff' })[ch] || INK[ch] || '';
    const at = (i, j) => { const ch = raw(i, j); if (ch === '.') return ''; if (!shut || !EYE.test(ch)) return col(ch); let n = i; while (EYE.test(raw(n, j))) n--; if (raw(n, j) === '.') { n = i; while (EYE.test(raw(n, j))) n++; } const skin = col(raw(n, j)) || A; if (EYE.test(raw(i, j + 1))) return skin; return EYE.test(raw(i, j - 1)) ? (ch === 'E' ? A : INK.k) : Paint.mix(skin, INK.k, 0.5); };
    cv.width = w + 2; cv.height = rows.length + 2;
    for (let j = -1; j <= rows.length; j++) for (let i = -1; i <= w; i++) { const X = flip ? w - i : i + 1, v = at(i, j); if (v) { g.fillStyle = v; g.fillRect(X, j + 1, 1, 1); } else if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => raw(i + a, j + b) !== '.')) { g.fillStyle = 'rgba(43,42,61,0.62)'; g.fillRect(X, j + 1, 1, 1); } }
    if (petArt.size > 900) petArt.clear(); petArt.set(key, cv); return cv;
  }
  /* 펫 한 마리. (x, y)는 발. pose = { up 뛴 높이, turn 90도씩 몇 번 돌았는지, shut 눈 감기, sit 앉기, lean 기우뚱, land 내려앉기 } */
  function pet(g, L, x, y, t, flip, moving, pose = {}) {
    const o = L && L.pet && PETS[L.pet]; if (!o) return; const S = L.petS || 0, { up = 0, turn = 0, shut = false, sit = false, lean = 0, land = false } = pose, c = petPic(L.pet, L.petC, moving || (o.fly && !land) ? t >> 1 : t >> 3, flip, S, shut || (!moving && (t + S * 7) % 38 < 2)), air = o.fly && !land ? o.fly + Math.round(Math.sin(t / 5) * 2) : 0, cut = sit && o.leg ? o.leg[S] || 0 : 0, X = Math.round(x - c.width / 2), Y = Math.round(y) - c.height + 1 - air - Math.round(up) + cut;
    const wide = Math.max(3, Math.round(c.width * 0.3)); g.fillStyle = 'rgba(20,22,46,0.2)'; g.fillRect(Math.round(x) - wide, Math.round(y) - 1, wide * 2 + 1, 2);
    if (turn) { g.save(); g.translate(Math.round(x), Y + Math.round(c.height / 2)); g.rotate(turn * Math.PI / 2); g.drawImage(c, -Math.round(c.width / 2), -Math.round(c.height / 2)); g.restore(); return; }
    if (lean) { const m = Math.round(c.height * 0.45); g.drawImage(c, 0, 0, c.width, m, X + lean, Y, c.width, m); g.drawImage(c, 0, m, c.width, c.height - m, X, Y + m, c.width, c.height - m); return; }
    if (cut) { g.drawImage(c, 0, 0, c.width, c.height - cut - 1, X, Y, c.width, c.height - cut - 1); g.fillStyle = 'rgba(43,42,61,0.62)'; g.fillRect(X + 2, Y + c.height - cut - 1, c.width - 4, 1); return; }
    g.drawImage(c, X, Y);
  }
  /* 머리 꼭대기가 발에서 얼마나 위에 있는지: 말풍선과 표정을 띄울 자리 */
  const petTall = L => { const o = PETS[L.pet]; return o ? o.art[clamp(L.petS || 0, 0, o.art.length - 1)][0].length + (o.fly || 0) : 8; };

  /* ── 코드로 꾸미기 ── */
  const SAY = { hat: ['hat', '모자'], face: ['face', '얼굴'], neck: ['neck', '목에 두르는 것'], hand: ['hold', '손에 드는 것'], pet: ['pet', '따라다니는 친구'], trail: ['trail', '발자국'] };
  /* 광장의 코드 칸과 옷장이 함께 쓰는 말. set(칸, 값, 색)으로 알려 준다 */
  function words(set, wrong) {
    const pick = slot => (name, color) => {
      const [f, ko] = SAY[slot]; if (name === undefined || name === null || name === '' || name === '없음') { set({ [slot]: '', [slot + 'C']: '', ...(slot === 'hat' ? { art: '' } : {}) }); return; }
      if (slot === 'hat' && Array.isArray(name)) { const a = artOf(name); if (!a) wrong('그림이 비어 있어요.', '[[hat([".rr.", "rrrr"]);]]처럼 색 글자를 적어 주세요. r은 빨강, y는 노랑이에요.'); set({ hat: '', hatC: '', art: a }); return; }
      if (!has(SETS[slot], String(name))) wrong(`‘${String(name).slice(0, 12)}’${World.josa(String(name), '이라는', '라는')} ${ko}${World.josa(ko, '은', '는')} 없어요.`, Object.keys(SETS[slot]).filter(k => !giver(slot, k)).slice(0, 12).join(', ') + ' 같은 것을 쓸 수 있어요.');
      if (!own(slot, name)) wrong(`${name}${World.josa(name, '은', '는')} 아직 내 것이 아니에요.`, `${giver(slot, name)}${World.josa(giver(slot, name), '과', '와')} 하트 여섯 개를 채우면 선물로 줘요.`);
      const c = color === undefined ? '' : Paint.of(color); if (color !== undefined && !c) wrong(`‘${String(color).slice(0, 12)}’ 색을 모르겠어요.`, Paint.LIST.map(x => x[1]).join(', ') + '이나 [["#ff8800"]] 같은 색을 쓸 수 있어요.');
      set({ [slot]: String(name), [slot + 'C']: c, ...(slot === 'hat' ? { art: '' } : {}) }); void f;
    };
    return { hat: pick('hat'), face: pick('face'), glasses: pick('face'), neck: pick('neck'), scarf: c => pick('neck')('목도리', c), hold: pick('hand'), pet: pick('pet'), trail: pick('trail'), color: v => { if (v === undefined || v === '없음' || v === '') { set({ fur: '' }); return; } const c = Paint.of(v); if (!c) wrong(`‘${String(v).slice(0, 12)}’ 색을 모르겠어요.`, Paint.LIST.map(x => x[1]).join(', ') + '이나 [["#ff8800"]] 같은 색을 쓸 수 있어요.'); set({ fur: c }); } };
  }
  function program(src) { let L = {}; const wrong = (ko, tip) => { throw Object.assign(new Error(ko), { ko, tip }); }; const R = Engine.run(src, { globals: () => words(o => { L = { ...L, ...o }; }, wrong), maxTrace: 0, maxSteps: 20000, maxMs: 400 }); R.look = Object.fromEntries(Object.entries(L).filter(([, v]) => v)); return R; }
  /* 지금 차림새를 만드는 코드 */
  function source(L) {
    if (!L) return ''; const out = [], q = s => JSON.stringify(s), line = (slot, f) => { if (L[slot]) out.push(`${f}(${q(L[slot])}${L[slot + 'C'] ? ', ' + q(Paint.nameOf(L[slot + 'C'])) : ''});`); };
    if (L.fur) out.push(`color(${q(Paint.nameOf(L.fur))});`); line('hat', 'hat'); if (L.art) out.push('hat([\n' + L.art.split('/').map(r => '  ' + q(r)).join(',\n') + '\n]);'); line('face', 'face'); line('neck', 'neck'); line('hand', 'hold'); line('pet', 'pet'); line('trail', 'trail'); return out.join('\n');
  }
  return { HATS, FACES, NECKS, HANDS, PETS, TRAILS, SETS, SAY, HEAD, ORDER, read, pack, mine, wear, own, giver, dress, furInk, held, prop, pet, petPic, petTall, words, program, source, artOf, code: () => pack(mine()), key: L => L ? [L.hat, L.hatC, L.face, L.faceC, L.neck, L.neckC, L.fur, L.art].join('~') : '', light: L => L && L.hand && (HANDS[L.hand] || {}).light || '' };
})();
