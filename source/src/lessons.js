/* ═══════════════════════════════════════════════════════════
   3. 커리큘럼: 1~30층 (31층부터는 web-lessons.js)
   [[ ]] 안은 화면에서 코드 조각으로, ** ** 안은 굵게 보인다.

   kind   run     실행해 보기
          predict 결과 맞히기 (pick = 정답 번호)
          code    직접 쓰기
          fix     고장 난 코드 고치기
          order   줄 순서 맞추기
   goals  통과 조건. ok가 true면 통과, 아니면 no(또는 돌려준 글)를 보여 준다
   keep   이 미션에서 나온 모습이 탑의 방에 남는다
   see    실행 결과 → 방 그림에 넘길 값
   ═══════════════════════════════════════════════════════════ */
const js = (...lines) => lines.join('\n');
const isInt = v => typeof v === 'number' && Number.isInteger(v);
const isText = v => typeof v === 'string' && v.trim().length > 0;

const ZONES = [
  { name: '기초공사', topic: '값과 이름', rank: '조수', to: '조수로', learned: '값과 이름을 모두 익혔어요' },
  { name: '갈림길', topic: '조건', rank: '기술자', to: '기술자로', learned: '조건을 모두 익혔어요' },
  { name: '되풀이', topic: '반복', rank: '숙련공', to: '숙련공으로', learned: '반복을 모두 익혔어요' },
  { name: '기계실', topic: '함수', rank: '반장', to: '반장으로', learned: '함수를 모두 익혔어요' },
  { name: '창고', topic: '배열과 객체', rank: '소장', to: '소장으로', learned: '배열과 객체를 모두 익혔어요' },
  { name: '옥상', topic: '움직이는 코드', rank: '건축가', to: '건축가로', learned: '움직이는 코드까지 모두 익혔어요' }
];

const FLOORS = [
  /* ───────────── 1구역 기초공사 ───────────── */
  {
    id: 'f01', zone: 0, name: '첫 삽', topic: '출력', room: 'sign', cards: ['log', 'string', 'comment'], who: ['cat', '나비'],
    chips: ['console.log("|");', '"', ';', '//'],
    see: S => ({ lines: S.outs.slice(0, 2) }),
    quiz: r => { const [a, b, c] = r.mix(['문', '창문', '계단', '지붕', '마당']); return { code: js(`console.log("${a}");`, `// console.log("${b}");`, `console.log("${c}");`), wrong: [`${a}\n${b}\n${c}`, `${c}\n${a}`, b] }; },
    steps: [
      {
        kind: 'run', title: '첫 코드 실행하기',
        text: ['코드는 컴퓨터에게 시키는 말이에요. 아래 한 줄은 “이 글자를 보여 줘”라는 뜻이에요.', '실행을 눌러서 이 탑의 첫 간판을 켜 보세요.'],
        code: 'console.log("어서 오세요");',
        after: '방금 자바스크립트를 실행했어요. 웹사이트도 게임도 이런 줄이 모여서 움직여요.'
      },
      {
        kind: 'code', title: '간판 글자 바꾸기',
        text: ['큰따옴표 안에 든 글자를 **문자열**이라고 해요. 따옴표 안쪽은 마음대로 바꿔도 돼요.', '간판에 걸고 싶은 말을 써 보세요. 여덟 글자가 넘으면 전광판처럼 흘러가요.'],
        code: 'console.log("어서 오세요");',
        goals: [{ t: '간판 글자가 내가 쓴 말로 바뀐다', ok: (R, h) => isText(h.outs[0]) && h.outs[0].trim() !== '어서 오세요', no: '아직 처음 글자 그대로예요. 따옴표 안쪽을 바꿔 보세요.' }],
        hints: ['[[어서 오세요]]만 지우고 새 글자를 쓰세요. 따옴표와 괄호는 그대로 두세요.'],
        answer: 'console.log("비버네 집");'
      },
      {
        kind: 'fix', title: '첫 에러 고치기',
        text: ['이 코드는 고장 났어요. 먼저 실행해서 에러를 만나 보세요.', '에러는 혼내는 말이 아니에요. 어디가 이상한지 알려 주는 쪽지예요. 쪽지를 읽고 고쳐 보세요.'],
        code: 'console.log("문은 항상 열려 있어요);',
        goals: [{ t: '[[문은 항상 열려 있어요]]가 간판에 켜진다', ok: (R, h) => h.outs[0] === '문은 항상 열려 있어요', no: '글자는 그대로 두고 빠진 기호만 넣어 보세요.' }],
        hints: ['따옴표는 두 개가 한 쌍이에요. 글자의 앞에는 있는데 뒤에는 없네요.'],
        answer: 'console.log("문은 항상 열려 있어요");',
        after: '따옴표를 빠뜨리는 실수는 개발자들도 날마다 해요. 이제 그 에러를 고칠 줄 알아요.'
      },
      {
        kind: 'code', title: '두 줄 간판', keep: true,
        text: ['코드는 위에서 아래로, 한 줄씩 차례대로 실행돼요. 한 줄을 더 써서 간판의 둘째 줄도 켜 보세요.', '[[//]]로 시작하는 줄은 **주석**이에요. 사람끼리 보는 메모라서 컴퓨터는 건너뛰어요.'],
        code: c => js(c.code(1) || 'console.log("비버네 집");', '// 여기에 한 줄 더 써 보세요', ''),
        goals: [{ t: '간판 두 줄이 모두 켜진다', ok: (R, h) => h.outs.filter(isText).length >= 2, no: '지금은 한 줄만 켜져 있어요. 주석 아래에 [[console.log]]를 하나 더 써 보세요.' }],
        hints: ['첫 줄과 똑같은 모양으로 한 줄을 더 쓰면 돼요.', '[[console.log("하고 싶은 말");]]'],
        answer: js('console.log("비버네 집");', 'console.log("오늘 문 열었어요");')
      }
    ]
  },
  {
    id: 'f02', zone: 0, name: '빵 진열대', topic: '숫자와 계산', room: 'bakery', cards: ['number', 'arith'], who: ['bear', '곰보'],
    chips: ['console.log(|);', '+', '-', '*', '/', '(', ')'],
    see: S => { const v = S.vals[S.vals.length - 1]; return typeof v === 'number' ? { n: Math.max(0, Math.min(24, Math.floor(v))), label: '' } : { n: 0, label: S.outs[S.outs.length - 1] || '' }; },
    quiz: r => { const a = r.int(2, 9), b = r.int(2, 9); return r.int(0, 1) ? { code: `console.log("${a}" + "${b}");`, wrong: [String(a + b), '에러', String(a * b)] } : { code: `console.log(${a} + ${b} * 2);`, wrong: [String((a + b) * 2), `${a}${b * 2}`, '에러'] }; },
    steps: [
      {
        kind: 'run', title: '숫자는 따옴표 없이',
        text: ['따옴표 없이 쓴 숫자는 진짜 **숫자**예요. 그래서 계산할 수 있어요.', '이 빵집은 출력한 숫자만큼 빵을 놓아요. 몇 개가 놓이는지 보세요.'],
        code: 'console.log(3 + 4);'
      },
      {
        kind: 'predict', title: '따옴표로 감싸면?',
        text: ['이번에는 숫자를 따옴표로 감쌌어요. 무엇이 나올까요?', '틀려도 괜찮아요. 하나 고르면 바로 실행해서 확인해 줄게요.'],
        code: 'console.log("3" + "4");', options: ['7', '34', '에러'], pick: 1,
        why: '따옴표 안의 3은 숫자가 아니라 글자예요. 글자끼리 더하면 나란히 이어 붙어요.'
      },
      {
        kind: 'code', title: '4개씩 3줄',
        text: ['곱하기는 [[*]], 나누기는 [[/]]를 써요.', '빵을 한 줄에 4개씩, 3줄 놓으려고 해요. 곱하기로 계산해서 진열해 보세요.'],
        code: 'console.log();',
        goals: [{ t: '곱하기 [[*]]를 쓴다', ok: (R, h) => h.uses('*') > 0, no: '곱하기 기호는 [[*]]예요.' }, { t: '빵이 12개 놓인다', ok: (R, h) => h.last === 12 || `지금 나온 값은 ${World.be(h.last)}.` }],
        hints: ['괄호 안에 계산식을 쓰면 돼요. 4를 3번 놓는 계산이에요.', '[[console.log(4 * 3);]]'],
        answer: 'console.log(4 * 3);'
      },
      {
        kind: 'fix', title: '이름표만 붙은 진열대',
        text: ['빵이 15개 놓여야 하는데 진열대에 이상한 이름표만 붙었어요. 왜 그럴까요?'],
        code: 'console.log("10" + "5");',
        goals: [{ t: '숫자 15가 나와서 빵이 15개 놓인다', ok: (R, h) => h.last === 15 || (h.outs[0] === '105' ? '글자 "10"과 "5"가 이어 붙어서 105가 됐어요.' : h.outs[0] === '15' ? '글자 "15"가 아니라 숫자 15여야 해요.' : `지금 나온 값은 ${World.be(h.last)}.`) }],
        hints: ['숫자로 계산하려면 따옴표가 있으면 안 돼요.'],
        answer: 'console.log(10 + 5);'
      },
      {
        kind: 'code', title: '내 빵집 채우기', keep: true,
        text: ['수학처럼 괄호 안을 먼저 계산해요. [[(2 + 3) * 4]]는 20이에요.', '괄호가 들어간 계산식으로 진열대를 채워 보세요. 1개부터 24개까지 놓을 수 있어요.'],
        code: '',
        goals: [
          { t: '괄호로 묶은 계산식을 쓴다', ok: (R, h) => R.src.split('(').length > 2 && h.has('BinaryExpression') >= 2, no: '[[(1 + 2) * 3]]처럼 계산식 안에 괄호를 한 번 더 써 보세요.' },
          { t: '빵이 1개에서 24개 사이로 놓인다', ok: (R, h) => isInt(h.last) && h.last >= 1 && h.last <= 24 || `지금 나온 값은 ${World.be(h.last)}.` }
        ],
        hints: ['[[console.log( )]] 안에 괄호가 있는 계산식을 넣으세요.', '[[console.log((2 + 3) * 4);]]'],
        answer: 'console.log((2 + 1) * 6);'
      }
    ]
  },
  {
    id: 'f03', zone: 0, name: '이름표 상자', topic: '변수', room: 'myroom', cards: ['let', 'naming'], who: null,
    chips: ['let ', '=', '"', ';', 'console.log(|);'],
    see: S => ({ wall: World.color(S.v('wall')) || '', cat: isText(S.v('cat')) ? S.v('cat') : isText(S.v('myCat')) ? S.v('myCat') : '' }),
    quiz: r => { const [a, b] = r.mix(['보리', '두부', '감자', '호두']); return r.int(0, 1) ? { code: js(`let dog = "${a}";`, 'console.log("dog");'), wrong: [a, '에러', 'undefined'] } : { code: js(`let dog = "${a}";`, `let cat = "${b}";`, 'console.log(dog);'), wrong: [b, 'dog', '에러'] }; },
    steps: [
      {
        kind: 'run', title: '상자에 담고 이름표 붙이기',
        text: ['값을 상자에 담고 이름표를 붙여 두면, 나중에 이름만 불러서 쓸 수 있어요. 이 상자를 **변수**라고 해요.', '실행하면 이 방이 [[wall]] 상자를 읽어서 벽을 칠해요.'],
        parts: [['let', '상자를 만들어'], ['wall', '이름표'], ['=', '담아'], ['"민트"', '담을 값']],
        code: js('let wall = "민트";', 'console.log(wall);')
      },
      {
        kind: 'predict', title: '따옴표 한 쌍의 차이',
        text: ['상자를 만들고 바로 출력했어요. 무엇이 나올까요? 둘째 줄을 잘 보세요.'],
        code: js('let cat = "나비";', 'console.log("cat");'), options: ['나비', 'cat', '에러'], pick: 1,
        why: '따옴표가 있으면 상자를 열지 않고 글자 그대로 보여 줘요. 상자 속 값을 보려면 [[console.log(cat)]]으로 써요.'
      },
      {
        kind: 'fix', title: '이름 짓는 규칙',
        text: ['상자 이름에는 띄어쓰기를 넣을 수 없고, 숫자로 시작할 수도 없어요.', '두 단어로 짓고 싶을 때는 붙여 쓰고 둘째 단어를 대문자로 시작해요. [[myCat]]처럼요. 두 줄 모두 고쳐 보세요.'],
        code: js('let my cat = "치즈";', 'console.log(my cat);'),
        goals: [
          { t: '상자 이름이 [[myCat]]이다', ok: R => 'myCat' in R.vars, no: '대문자 C까지 똑같이 써야 해요.' },
          { t: '[[치즈]]가 출력된다', ok: (R, h) => h.outs[0] === '치즈', no: '[[console.log]] 안의 이름도 같이 고쳐 주세요.' }
        ],
        hints: ['[[my cat]]의 띄어쓰기를 없애고 c를 대문자로 바꾸세요. 두 군데예요.'],
        answer: js('let myCat = "치즈";', 'console.log(myCat);')
      },
      {
        kind: 'code', title: '내 방 꾸미기', keep: true,
        text: ['상자 두 개로 방을 꾸며요. [[wall]]에는 벽 색을, [[cat]]에는 고양이 이름을 담아 주세요.', '칠할 수 있는 색: 민트, 하늘, 분홍, 노랑, 주황, 빨강, 초록, 파랑, 보라, 검정, 하양'],
        code: js('let wall = "민트";', ''),
        goals: [
          { t: '[[wall]]에 벽 색이 담긴다', ok: (R, h) => h.color(R.vars.wall) ? true : '위에 적힌 색 이름 가운데 하나를 따옴표로 감싸서 담아 주세요.' },
          { t: '[[cat]]에 고양이 이름이 담긴다', ok: R => isText(R.vars.cat), no: '[[let cat = "이름";]] 모양으로 한 줄 더 써 보세요.' }
        ],
        hints: ['첫 줄이 본보기예요. 이름표만 [[cat]]으로 바꿔서 한 줄 더 쓰세요.', '[[let cat = "치즈";]]'],
        answer: js('let wall = "분홍";', 'let cat = "치즈";')
      }
    ]
  },
  {
    id: 'f04', zone: 0, name: '자라는 화분', topic: '값 바꾸기', room: 'plant', cards: ['assign', 'const'], who: ['frog', '개굴'],
    chips: ['let ', 'const ', '+=', '=', '"', ';'],
    see: S => ({ h: Math.max(0, Math.min(9, Math.floor(Number(S.v('height')) || 0))), pot: World.color(S.v('pot')) || '' }),
    quiz: r => { const a = r.int(2, 9), b = r.int(2, 6), c = r.int(1, 4); return { code: js(`let n = ${a};`, `n += ${b};`, `n = n - ${c};`, 'console.log(n);'), wrong: [String(a), String(a + b), `${a}${b}`, String(a + b + c)].filter(x => x !== String(a + b - c)) }; },
    steps: [
      {
        kind: 'run', title: '상자 속 값 바꾸기',
        text: ['한 번 만든 상자에는 언제든 새 값을 담을 수 있어요. 이때는 [[let]]을 다시 쓰지 않아요.', '실행한 다음 아래 막대를 끌어 보세요. 화분이 어느 줄에서 자랐는지 되감아 볼 수 있어요.'],
        code: js('let height = 1;', 'height = 4;', 'console.log(height);')
      },
      {
        kind: 'predict', title: '자기 자신에 더하기',
        text: ['수학에서는 말이 안 되는 줄이 하나 있어요. 코드에서는 어떻게 될까요?'],
        code: js('let height = 2;', 'height = height + 3;', 'console.log(height);'), options: ['2', '5', '23', '에러'], pick: 1,
        why: '[[=]]는 ‘같다’가 아니라 ‘담아라’예요. 오른쪽 [[height + 3]]을 먼저 계산한 다음 왼쪽 상자에 담아요.'
      },
      {
        kind: 'code', title: '줄여 쓰기',
        text: ['[[height = height + 3]]은 [[height += 3]]으로 줄여 쓸 수 있어요.', '[[+=]]를 써서 2칸짜리 화분을 6칸으로 키워 보세요.'],
        code: js('let height = 2;', ''),
        goals: [{ t: '[[+=]]를 쓴다', ok: (R, h) => h.uses('+=') > 0, no: '[[+=]]는 붙여 쓰는 기호예요.' }, { t: '화분이 6칸이 된다', ok: R => R.vars.height === 6 || `지금은 ${Engine.fmt(R.vars.height)}칸이에요.` }],
        hints: ['2에서 6이 되려면 얼마를 더해야 할까요?', '[[height += 4;]]'],
        answer: js('let height = 2;', 'height += 4;')
      },
      {
        kind: 'fix', title: '잠긴 상자',
        text: ['바뀌면 안 되는 값은 [[let]] 대신 [[const]]로 만들어요. 한 번 담으면 잠기는 상자예요.', '아래 코드는 잠긴 상자를 바꾸려다 에러가 나요. 마지막에 화분 색 [[pot]]이 빨강이 되도록 고쳐 보세요.'],
        code: js('const pot = "파랑";', 'let height = 5;', 'pot = "빨강";', 'height += 2;'),
        goals: [{ t: '[[pot]]이 빨강이 된다', ok: R => R.vars.pot === '빨강', no: '화분 색이 아직 빨강이 아니에요.' }, { t: '[[height]]가 7이 된다', ok: R => R.vars.height === 7, no: '키를 바꾸는 줄은 그대로 두세요.' }],
        hints: ['방법은 두 가지예요. 처음부터 빨강을 담거나, 바꿀 수 있는 상자로 만들거나.'],
        answer: js('let pot = "파랑";', 'let height = 5;', 'pot = "빨강";', 'height += 2;'),
        after: '값이 바뀌지 않는다면 const, 바뀐다면 let. 헷갈리면 const로 시작하고, 에러가 나면 그때 let으로 바꿔도 돼요.'
      },
      {
        kind: 'code', title: '내 화분 키우기', keep: true,
        text: ['화분 색은 바뀌지 않으니 [[const pot]]으로, 키는 자라니까 [[let height]]로 만들어요.', '[[+=]]로 키워 보세요. 천장이 낮아서 9칸까지만 자랄 수 있어요.'],
        code: '',
        goals: [
          { t: '[[pot]]은 const로 만들고 색을 담는다', ok: (R, h) => h.kind('pot') === 'const' && !!h.color(R.vars.pot), no: '[[const pot = "노랑";]]처럼 색 이름을 담아 주세요.' },
          { t: '[[height]]는 let으로 만들고 [[+=]]로 키운다', ok: (R, h) => h.kind('height') === 'let' && h.uses('+=') > 0, no: '[[let height = 1;]]로 시작해서 [[+=]]로 더해 보세요.' },
          { t: '키가 1칸에서 9칸 사이다', ok: R => isInt(R.vars.height) && R.vars.height >= 1 && R.vars.height <= 9 || `지금은 ${Engine.fmt(R.vars.height)}칸이에요.` }
        ],
        hints: ['세 줄이면 돼요. 화분 만들기, 키 만들기, 키우기.'],
        answer: js('const pot = "주황";', 'let height = 1;', 'height += 6;')
      }
    ]
  },
  {
    id: 'f05', zone: 0, name: '안내 방송실', topic: '글자에 값 끼우기', room: 'radio', cards: ['template'], who: ['rabbit', '토토'],
    chips: ['`', '${|}', 'console.log(`|`);', ';'],
    see: S => ({ text: S.outs[S.outs.length - 1] || '' }),
    quiz: r => { const a = r.int(2, 9), n = r.pick(['사과', '우유', '연필']); return r.int(0, 1) ? { code: js(`const n = ${a};`, `console.log(\`${n} \${n * 2}개\`);`), wrong: [`${n} n * 2개`, `${n} \${n * 2}개`, `${n} ${a}2개`] } : { code: js(`const n = ${a};`, `console.log("${n} \${n}개");`), wrong: [`${n} ${a}개`, `${n} n개`, '에러'] }; },
    steps: [
      {
        kind: 'run', title: '글자 사이에 값 끼우기',
        text: ['백틱으로 감싼 글자 안에서는 [[${ }]]로 상자 속 값을 끼워 넣을 수 있어요.', '백틱은 키보드 숫자 1 왼쪽에 있어요. 한글 입력 상태라서 ₩가 찍혀도 여기서는 백틱으로 바꿔 줄게요.'],
        code: js('const floor = 5;', 'console.log(`여기는 ${floor}층입니다`);')
      },
      {
        kind: 'predict', title: '따옴표로 감싸면?',
        text: ['백틱이 아니라 큰따옴표로 감쌌어요. 무엇이 나올까요?'],
        code: js('const price = 1000;', 'console.log("가격은 ${price}원");'), options: ['가격은 1000원', '가격은 ${price}원', '에러'], pick: 1,
        why: '[[${ }]]는 백틱 안에서만 값으로 바뀌어요. 따옴표 안에서는 그냥 글자예요.'
      },
      {
        kind: 'code', title: '길게 이어 붙인 문장 정리하기',
        text: ['더하기로 이어 붙인 문장은 읽기가 힘들어요. 결과는 그대로 두고, 백틱 하나로 바꿔 보세요.'],
        code: js('const name = "차곡빌딩";', 'const floor = 5;', 'console.log(name + " " + floor + "층, 문이 열립니다");'),
        goals: [
          { t: '백틱과 [[${ }]]를 쓴다', ok: (R, h) => h.has('TemplateLiteral', n => n.expressions.length > 0) > 0, no: '문장 전체를 백틱으로 감싸고 상자 이름을 [[${ }]]에 넣어 보세요.' },
          { t: '더하기 [[+]]를 쓰지 않는다', ok: (R, h) => h.uses('+') === 0, no: '아직 [[+]]가 남아 있어요.' },
          { t: '[[차곡빌딩 5층, 문이 열립니다]]가 나온다', ok: (R, h) => h.last === '차곡빌딩 5층, 문이 열립니다' || `지금은 ${World.be(h.outs[h.outs.length - 1] || '', true)}. 띄어쓰기도 확인해 보세요.` }
        ],
        hints: ['[[name]]과 [[floor]]가 들어갈 자리에만 [[${ }]]를 쓰고, 나머지는 그냥 글자로 쓰면 돼요.', '[[console.log(`${name} ${floor}층, 문이 열립니다`);]]'],
        answer: js('const name = "차곡빌딩";', 'const floor = 5;', 'console.log(`${name} ${floor}층, 문이 열립니다`);')
      },
      {
        kind: 'code', title: '내 방송 문구', keep: true,
        text: ['[[${ }]] 안에서는 계산도 돼요. [[${2 + 3}]]은 5로 바뀌어요.', '값을 두 군데 이상 끼워 넣은 방송 문구를 만들어 보세요. 상자를 더 만들어도 좋아요.'],
        code: js('const name = "비버 반장";', 'const hour = 3;', ''),
        goals: [
          { t: '[[${ }]]를 두 번 이상 쓴다', ok: (R, h) => Engine.find(R, 'TemplateLiteral').some(n => n.expressions.length >= 2) || Engine.find(R, 'TemplateLiteral').reduce((a, n) => a + n.expressions.length, 0) >= 2, no: '한 문장 안에 값을 두 군데 끼워 넣어 보세요.' },
          { t: '방송이 나온다', ok: (R, h) => isText(h.outs[h.outs.length - 1]) && !/undefined|NaN/.test(h.outs.join()), no: '빈칸이나 [[undefined]] 없이 문장이 나와야 해요.' }
        ],
        hints: ['이미 있는 [[name]]과 [[hour]]를 한 문장에 넣어 보세요.', '[[console.log(`${name}이 ${hour}시에 도착해요`);]]'],
        answer: js('const name = "비버 반장";', 'const hour = 3;', 'console.log(`${name}이 ${hour + 1}시에 간식을 먹어요`);')
      }
    ]
  },
  {
    id: 'f06', zone: 0, name: '카페 주문서', topic: '1구역 마감', boss: true, room: 'cafe', cards: ['work1'], who: ['fox', '여름'],
    chips: ['const ', '=', '*', '`', '${|}', 'console.log(`|`);'],
    see: S => ({ menu: isText(S.v('menu')) ? S.v('menu') : '코코아', count: Math.max(0, Math.min(8, Math.floor(Number(S.v('count')) || 0))), total: Number(S.v('total')) || 0, price: Number(S.v('price')) || 0 }),
    quiz: r => { const p = r.pick([500, 1000, 2000]), c = r.int(2, 5); return { code: js(`const price = ${p};`, `let count = ${c};`, 'count += 1;', 'console.log(`${price * count}원`);'), wrong: [`${p * c}원`, `${p}${c + 1}원`, 'price * count원'] }; },
    steps: [
      {
        kind: 'order', title: '주문서 순서 맞추기',
        text: ['줄이 뒤섞였어요. [[코코아 3잔, 13500원]]이 나오도록 순서를 맞춰 주세요.', '상자는 만든 다음에야 쓸 수 있어요.'],
        lines: ['const price = 4500;', 'let count = 1;', 'count += 2;', 'const total = price * count;', 'console.log(`코코아 ${count}잔, ${total}원`);'], mix: [4, 2, 3, 0, 1],
        goals: [{ t: '[[코코아 3잔, 13500원]]이 나온다', ok: (R, h) => h.outs.length === 1 && h.outs[0] === '코코아 3잔, 13500원' || `지금은 [[${h.outs.join(' ') || '아무것도 안 나옴'}]]` }],
        hints: ['맨 마지막은 출력이에요. 합계는 잔 수가 정해진 다음에 계산해야 해요.']
      },
      {
        kind: 'fix', title: '버그 두 마리',
        text: ['3000원짜리 두 잔이니까 [[합계 6000원]]이 나와야 해요. 그런데 버그가 두 마리 숨어 있어요.'],
        code: js('const price = 3000;', 'let count = 2;', 'const total = price + count;', 'console.log("합계 ${total}원");'),
        goals: [
          { t: '[[합계 6000원]]이 나온다', ok: (R, h) => h.outs[0] === '합계 6000원' || `지금은 ${World.be(h.outs[0] || '', true)}.` },
          { t: '가격이나 잔 수가 바뀌어도 맞게 계산한다', ok: (R, h) => h.rerun({ price: 1000, count: 5 }).texts[0] === '합계 5000원', no: '숫자를 직접 쓰지 말고 [[price]]와 [[count]]로 계산해 주세요.' }
        ],
        hints: ['한 마리는 계산 기호에, 한 마리는 따옴표에 있어요.', '두 잔의 값은 더하기가 아니라 곱하기예요. [[${ }]]는 백틱 안에서만 바뀌고요.'],
        answer: js('const price = 3000;', 'let count = 2;', 'const total = price * count;', 'console.log(`합계 ${total}원`);')
      },
      {
        kind: 'code', title: '내 카페 주문서', keep: true,
        text: ['이제 처음부터 직접 써 봐요. 주석이 설계도예요.', '[[menu]], [[price]], [[count]], [[total]] 상자를 만들고, 메뉴와 합계가 들어간 주문서를 출력하세요.'],
        code: js('// 1. menu에 메뉴 이름, price에 가격, count에 잔 수', '', '// 2. total에 합계 계산', '', '// 3. 메뉴와 합계가 들어간 주문서 출력', ''),
        goals: [
          { t: '[[menu]], [[price]], [[count]]에 값이 담긴다', ok: R => isText(R.vars.menu) && typeof R.vars.price === 'number' && isInt(R.vars.count) && R.vars.count > 0, no: '메뉴는 글자, 가격과 잔 수는 따옴표 없는 숫자로 담아 주세요.' },
          { t: '[[total]]은 가격과 잔 수로 계산한다', ok: (R, h) => { const r = h.rerun({ price: 700, count: 4 }); return R.vars.total === R.vars.price * R.vars.count && r.vars.total === 2800; }, no: '[[price]]와 [[count]]를 곱해서 담아 주세요.' },
          { t: '주문서에 메뉴와 합계가 나온다', ok: (R, h) => { const all = h.outs.join('\n'); return all.includes(R.vars.menu) && all.includes(String(R.vars.total)); }, no: '출력하는 문장에 [[menu]]와 [[total]]을 끼워 넣어 보세요.' }
        ],
        hints: ['상자 세 개부터 만들어 보세요. [[const menu = "딸기우유";]]처럼요.', '합계는 [[const total = price * count;]]', '출력은 [[console.log(`${menu} ${count}잔, ${total}원`);]]'],
        answer: js('const menu = "딸기우유";', 'const price = 3500;', 'const count = 3;', 'const total = price * count;', 'console.log(`${menu} ${count}잔, ${total}원`);'),
        drive: { set: [['count', [[1, '1잔'], [3, '3잔'], [6, '6잔']]]], say: '잔 수를 바꿔서 내 주문서를 시험해 보세요.' },
        after: '변수, 계산, 템플릿 문자열을 한꺼번에 썼어요. 값 하나만 바꾸면 주문서 전체가 따라 바뀌어요.'
      }
    ]
  },

  /* ───────────── 2구역 갈림길 ───────────── */
  {
    id: 'f07', zone: 1, name: '참과 거짓', topic: '비교', room: 'lamps', cards: ['bool', 'compare'], who: ['chick', '삐약'],
    chips: ['===', '!==', '>', '<', '>=', '<='],
    see: S => ({ on: S.vals.slice(0, 4).map(v => v === true) }),
    quiz: r => { const a = r.int(3, 9), b = r.int(3, 9); return r.int(0, 2) ? { code: `console.log(${a} >= ${b});`, wrong: [String(!(a >= b)), String(a), '에러'] } : { code: `console.log("${a}" === ${a});`, wrong: ['true', String(a), '에러'] }; },
    steps: [
      {
        kind: 'run', title: '맞으면 true, 틀리면 false',
        text: ['비교를 하면 답은 둘 중 하나예요. 맞으면 [[true]], 틀리면 [[false]]. 이런 값을 **불리언**이라고 해요.', 'true가 나오면 전등이 켜져요.'],
        code: js('console.log(5 > 3);', 'console.log(5 < 3);')
      },
      {
        kind: 'predict', title: '같은지 물어보기',
        text: ['같은지 물을 때는 [[===]], 다른지 물을 때는 [[!==]]를 써요. [[=]] 하나는 ‘담아라’라서 비교가 아니에요.'],
        code: js('const floor = 7;', 'console.log(floor === 7);', 'console.log(floor !== 7);'), options: ['true\nfalse', 'false\ntrue', '7\n7'], pick: 0,
        why: '[[floor]]에는 7이 들어 있으니 ‘같다’는 맞고, ‘다르다’는 틀려요.'
      },
      {
        kind: 'predict', title: '글자 5와 숫자 5',
        text: ['눈으로 보기에는 똑같은 5예요. 컴퓨터에게도 그럴까요?'],
        code: 'console.log("5" === 5);', options: ['true', 'false', '에러'], pick: 1,
        why: '[[===]]는 종류까지 따져요. 글자 5와 숫자 5는 서로 다른 값이에요.'
      },
      {
        kind: 'code', title: '전등 네 개 모두 켜기', keep: true,
        text: ['**비교 기호만** 고쳐서 전등 네 개를 모두 켜 보세요. 숫자는 건드리지 않아요.', '[[>]] 크다, [[<]] 작다, [[>=]] 크거나 같다, [[<=]] 작거나 같다'],
        code: js('console.log(3 > 8);', 'console.log(10 === 9);', 'console.log(4 >= 5);', 'console.log(7 !== 7);'),
        goals: [
          { t: '숫자는 처음 그대로다', ok: R => Engine.find(R, 'Literal').map(n => n.value).join() === '3,8,10,9,4,5,7,7', no: '숫자가 바뀌었어요. 기호만 고쳐 보세요.' },
          { t: '전등 네 개가 모두 켜진다', ok: (R, h) => h.vals.length === 4 && h.vals.every(v => v === true) || `지금은 ${h.vals.filter(v => v === true).length}개 켜졌어요.` }
        ],
        hints: ['첫 줄: 3은 8보다 작아요. 그럼 어떤 기호가 맞을까요?', '둘째 줄: 10과 9는 달라요. 다르다는 [[!==]]예요.'],
        answer: js('console.log(3 < 8);', 'console.log(10 !== 9);', 'console.log(4 <= 5);', 'console.log(7 === 7);')
      }
    ]
  },
  {
    id: 'f08', zone: 1, name: '비 오는 창가', topic: '만약에', room: 'rain', cards: ['if'], who: ['duck', '오리온'],
    chips: ['if (|) {\n  \n}', '>=', '===', 'console.log("|");', '{', '}'],
    see: S => ({ rain: S.v('rain') !== false, umb: S.outs.some(t => t.includes('우산')), fan: S.outs.some(t => t.includes('선풍기')), zzz: S.outs.some(t => t.includes('늦잠')) }),
    quiz: r => { const a = r.int(1, 9), b = r.int(1, 9); return { code: js(`const n = ${a};`, `if (n > ${b}) {`, '  console.log("크다");', '}', 'console.log("끝");'), wrong: a > b ? ['끝', '크다', '아무것도 안 나옴'] : ['크다\n끝', '크다', '아무것도 안 나옴'] }; },
    steps: [
      {
        kind: 'run', title: '만약에',
        text: ['[[if]]는 ‘만약’이에요. 괄호 안이 true일 때만 중괄호 안이 실행돼요.', '실행한 다음, 날씨를 바꿔 가며 다시 돌려 보세요.'],
        parts: [['if', '만약'], ['(rain)', '이게 true면'], ['{ … }', '이 안을 실행해']],
        code: js('const rain = true;', 'if (rain) {', '  console.log("우산 펴기");', '}'),
        drive: { set: [['rain', [[true, '비 옴'], [false, '맑음']]]], say: '날씨를 바꿔 보세요.' }
      },
      {
        kind: 'predict', title: '건너뛰는 줄',
        text: ['중괄호 안에 있는 줄과 밖에 있는 줄을 구별해 보세요.'],
        code: js('const money = 3000;', 'if (money >= 5000) {', '  console.log("피자 사기");', '}', 'console.log("집에 가기");'), options: ['피자 사기\n집에 가기', '집에 가기', '피자 사기'], pick: 1,
        why: '3000은 5000보다 작아서 중괄호 안은 건너뛰어요. 밖에 있는 마지막 줄은 언제나 실행돼요.'
      },
      {
        kind: 'code', title: '더우면 선풍기', keep: true,
        text: ['온도 [[temp]]가 28 이상이면 [[선풍기 켜기]]를 출력하세요. 28보다 낮으면 아무 일도 없어야 해요.', '채점할 때는 온도를 여러 번 바꿔 가며 확인해요.'],
        code: js('const temp = 30;', ''),
        goals: [{ t: '온도에 따라 알맞게 움직인다', cases: [[{ temp: 30 }, ['선풍기 켜기']], [{ temp: 28 }, ['선풍기 켜기']], [{ temp: 20 }, []]] }],
        hints: ['28 이상은 28도 포함해요. 어떤 비교 기호를 써야 할까요?', js('[[if (temp >= 28) { … }]] 모양으로 쓰고, 중괄호 안에서 출력하세요.')],
        answer: js('const temp = 30;', 'if (temp >= 28) {', '  console.log("선풍기 켜기");', '}')
      },
      {
        kind: 'fix', title: '늦잠 자는 날',
        text: ['일요일에만 늦잠을 자려고 했는데 에러가 나요. 비교 기호를 살펴보세요.'],
        code: js('const day = "월요일";', 'if (day = "일요일") {', '  console.log("늦잠 자기");', '}'),
        goals: [{ t: '일요일에만 [[늦잠 자기]]가 나온다', cases: [[{ day: '일요일' }, ['늦잠 자기']], [{ day: '월요일' }, []]] }],
        hints: ['[[=]]는 담기, [[===]]는 비교예요.'],
        answer: js('const day = "월요일";', 'if (day === "일요일") {', '  console.log("늦잠 자기");', '}'),
        after: '[[=]]와 [[===]]를 헷갈리는 실수는 정말 흔해요. const로 만들어 둔 덕분에 에러가 바로 알려 줬네요.'
      }
    ]
  },
  {
    id: 'f09', zone: 1, name: '냉방과 난방', topic: '아니면', room: 'climate', cards: ['else', 'elseif'], who: ['penguin', '얼음'],
    chips: ['else {\n  |\n}', 'else if (|) {\n  \n}', '>=', '<=', 'console.log("|");', '{', '}'],
    see: S => ({ mode: S.outs.find(t => /냉방|난방|쉬기/.test(t)) || '', temp: typeof S.v('temp') === 'number' ? S.v('temp') : null, medal: S.outs.find(t => /^(금|은|동|최고|통과)$/.test(t)) || '' }),
    quiz: r => { const s = r.pick([95, 85, 75, 55]); return { code: js(`const s = ${s};`, 'if (s >= 90) {', '  console.log("A");', '} else if (s >= 70) {', '  console.log("B");', '} else {', '  console.log("C");', '}'), wrong: s >= 90 ? ['B', 'A\nB', 'C'] : s >= 70 ? ['A', 'B\nC', 'C'] : ['B', 'A', '아무것도 안 나옴'] }; },
    steps: [
      {
        kind: 'run', title: '둘 중 하나',
        text: ['[[else]]는 ‘아니면’이에요. if의 조건이 false일 때 실행돼요. 둘 중 하나는 꼭 실행돼요.'],
        code: js('const temp = 12;', 'if (temp >= 26) {', '  console.log("냉방");', '} else {', '  console.log("난방");', '}'),
        drive: { set: [['temp', [[12, '12도'], [30, '30도']]]], say: '온도를 바꿔 보세요.' }
      },
      {
        kind: 'predict', title: '위에서부터 하나만',
        text: ['갈래가 셋 이상이면 사이에 [[else if]]를 넣어요. 85점은 80점도 넘고 70점도 넘는데, 무엇이 나올까요?'],
        code: js('const score = 85;', 'if (score >= 90) {', '  console.log("금");', '} else if (score >= 80) {', '  console.log("은");', '} else if (score >= 70) {', '  console.log("동");', '}'), options: ['은', '은\n동', '금'], pick: 0,
        why: '위에서부터 차례로 물어보다가, 처음으로 true가 된 한 곳만 실행해요. 나머지는 쳐다보지도 않아요.'
      },
      {
        kind: 'code', title: '세 갈래 온도 조절기', keep: true,
        text: ['26도 이상이면 [[냉방]], 18도 이하면 [[난방]], 그 사이면 [[쉬기]]를 출력하세요. 첫 갈래는 써 두었어요.'],
        code: js('const temp = 22;', 'if (temp >= 26) {', '  console.log("냉방");', '}'),
        goals: [{ t: '온도 다섯 가지에 모두 알맞게 움직인다', cases: [[{ temp: 30 }, ['냉방']], [{ temp: 26 }, ['냉방']], [{ temp: 22 }, ['쉬기']], [{ temp: 18 }, ['난방']], [{ temp: 5 }, ['난방']]] }],
        hints: ['닫는 중괄호 } 바로 뒤에 [[else if (조건) { }]]를 이어 쓰세요.', '마지막 ‘그 사이’는 조건 없이 [[else { }]]로 받으면 돼요.'],
        answer: js('const temp = 22;', 'if (temp >= 26) {', '  console.log("냉방");', '} else if (temp <= 18) {', '  console.log("난방");', '} else {', '  console.log("쉬기");', '}'),
        drive: { set: [['temp', [[5, '5도'], [22, '22도'], [33, '33도']]]], say: '내가 만든 조절기를 돌려 보세요.' }
      },
      {
        kind: 'fix', title: '순서가 중요해요',
        text: ['95점이면 [[최고]]가 나와야 하는데 [[통과]]가 나와요. 무엇을 먼저 물어봐야 할까요?'],
        code: js('const score = 95;', 'if (score >= 60) {', '  console.log("통과");', '} else if (score >= 90) {', '  console.log("최고");', '} else {', '  console.log("다시 도전");', '}'),
        goals: [{ t: '점수마다 알맞은 말이 나온다', cases: [[{ score: 95 }, ['최고']], [{ score: 90 }, ['최고']], [{ score: 70 }, ['통과']], [{ score: 30 }, ['다시 도전']]] }],
        hints: ['95는 60도 넘어서 첫 갈래에서 바로 걸려요. 더 까다로운 조건을 위로 올려 보세요.'],
        answer: js('const score = 95;', 'if (score >= 90) {', '  console.log("최고");', '} else if (score >= 60) {', '  console.log("통과");', '} else {', '  console.log("다시 도전");', '}'),
        after: '여러 갈래를 나눌 때는 까다로운 조건부터 물어보세요.'
      }
    ]
  },
  {
    id: 'f10', zone: 1, name: '금고실', topic: '그리고, 또는', room: 'vault', cards: ['and', 'or', 'not'], who: ['dog', '바둑'],
    chips: ['&&', '||', '!', '(', ')', 'if (|) {\n  \n}', 'else {\n  |\n}'],
    see: S => ({ open: S.outs.includes('열림'), card: S.v('card') === true, finger: S.v('finger') === true, alarm: S.v('alarm') === true }),
    quiz: r => { const a = !!r.int(0, 1), b = !!r.int(0, 1), op = r.pick(['&&', '||']); const v = op === '&&' ? a && b : a || b; return { code: js(`const a = ${a};`, `const b = ${b};`, `console.log(a ${op} !b);`), wrong: [String(!(op === '&&' ? a && !b : a || !b)), 'a', '에러'] }; },
    steps: [
      {
        kind: 'run', title: '그리고 &&',
        text: ['[[&&]]는 ‘그리고’예요. 양쪽이 **모두** true여야 true가 돼요. 카드도 있고 비밀번호도 맞아야 금고가 열려요.'],
        code: js('const card = true;', 'const pin = 1234;', 'if (card && pin === 1234) {', '  console.log("열림");', '}'),
        drive: { set: [['card', [[true, '카드 있음'], [false, '카드 없음']]], ['pin', [[1234, '1234'], [1111, '1111']]]], say: '하나라도 틀리면 어떻게 되나요?' }
      },
      {
        kind: 'predict', title: '또는 ||',
        text: ['[[||]]는 ‘또는’이에요. 둘 중 **하나만** true여도 true예요. 키보드에서 엔터 위에 있는 ₩(\\) 키를 Shift와 함께 누르면 나와요.'],
        code: js('const weekend = false;', 'const holiday = true;', 'console.log(weekend || holiday);', 'console.log(weekend && holiday);'), options: ['true\nfalse', 'false\ntrue', 'true\ntrue'], pick: 0,
        why: '하나가 true니까 ‘또는’은 true, 하나가 false니까 ‘그리고’는 false예요.'
      },
      {
        kind: 'predict', title: '뒤집기 !',
        text: ['[[!]]는 ‘반대로’예요. true는 false로, false는 true로 뒤집어요.'],
        code: js('const closed = false;', 'if (!closed) {', '  console.log("영업 중");', '} else {', '  console.log("문 닫음");', '}'), options: ['영업 중', '문 닫음', '아무것도 안 나옴'], pick: 0,
        why: '[[closed]]가 false니까 [[!closed]]는 true예요. ‘닫히지 않았다면’이라고 읽으면 쉬워요.'
      },
      {
        kind: 'code', title: '금고 잠금장치', keep: true,
        text: ['[[card]]나 [[finger]] 중 하나라도 true이고, [[alarm]]은 꺼져 있어야(false) [[열림]]이에요. 아니면 [[잠김]]을 출력하세요.', '[[||]]와 [[&&]]를 섞을 때는 먼저 볼 쪽을 괄호로 묶어요.'],
        code: js('const card = false;', 'const finger = true;', 'const alarm = false;', ''),
        goals: [{ t: '다섯 가지 상황에 모두 알맞게 움직인다', cases: [[{ card: true, finger: false, alarm: false }, ['열림']], [{ card: false, finger: true, alarm: false }, ['열림']], [{ card: false, finger: false, alarm: false }, ['잠김']], [{ card: true, finger: true, alarm: true }, ['잠김']], [{ card: false, finger: true, alarm: true }, ['잠김']]] }],
        hints: ['말로 먼저 풀어 보세요. (카드 또는 지문) 그리고 경보가 아님.', '[[if ((card || finger) && !alarm) { … } else { … }]]'],
        answer: js('const card = false;', 'const finger = true;', 'const alarm = false;', 'if ((card || finger) && !alarm) {', '  console.log("열림");', '} else {', '  console.log("잠김");', '}'),
        drive: { set: [['card', [[true, '카드 있음'], [false, '카드 없음']]], ['finger', [[true, '지문 맞음'], [false, '지문 틀림']]], ['alarm', [[false, '경보 꺼짐'], [true, '경보 켜짐']]]], say: '내 잠금장치를 시험해 보세요.' }
      }
    ]
  },
  {
    id: 'f11', zone: 1, name: '자판기', topic: '2구역 마감', boss: true, room: 'vending', cards: ['work2'], who: ['cat', '까망'],
    chips: ['if (|) {\n  \n}', 'else if (|) {\n  \n}', 'else {\n  |\n}', '===', '<', '&&', 'console.log("|");'],
    see: S => ({ coin: typeof S.v('coin') === 'number' ? S.v('coin') : 0, msg: S.outs[S.outs.length - 1] || '', out: /콜라|음료/.test(S.outs.join()) ? '콜라' : /사이다/.test(S.outs.join()) ? '사이다' : '' }),
    quiz: r => { const c = r.pick([500, 1500]), b = r.int(1, 2); return { code: js(`const coin = ${c};`, `const button = ${b};`, 'if (coin >= 1000 && button === 1) {', '  console.log("우유");', '} else {', '  console.log("꽝");', '}'), wrong: c > 1000 && b === 1 ? ['꽝', '우유\n꽝', '에러'] : ['우유', '우유\n꽝', '아무것도 안 나옴'] }; },
    steps: [
      {
        kind: 'order', title: '자판기 줄 맞추기',
        text: ['돈이 1000원 이상이면 음료가, 아니면 안내 문구가 나오는 자판기예요. 줄을 순서대로 놓아 주세요.'],
        lines: ['const coin = 1000;', 'if (coin >= 1000) {', '  console.log("음료가 나왔습니다");', '} else {', '  console.log("돈이 모자라요");', '}'], mix: [3, 0, 4, 5, 1, 2],
        goals: [{ t: '돈에 따라 알맞은 문구가 나온다', cases: [[{ coin: 1000 }, ['음료가 나왔습니다']], [{ coin: 500 }, ['돈이 모자라요']]] }],
        hints: ['상자를 만들고, if로 묻고, 할 일을 쓰고, else로 받고, 마지막에 닫아요.']
      },
      {
        kind: 'fix', title: '공짜로 나오는 자판기',
        text: ['500원만 넣어도 콜라가 나와요. 사장님이 울고 있어요.', '돈도 충분하고 1번도 눌렀을 때만 콜라가 나와야 해요.'],
        code: js('const coin = 500;', 'const button = 1;', 'if (coin >= 1000 || button === 1) {', '  console.log("콜라");', '} else {', '  console.log("다시 확인해 주세요");', '}'),
        goals: [{ t: '돈과 버튼이 모두 맞을 때만 콜라가 나온다', cases: [[{ coin: 500, button: 1 }, ['다시 확인해 주세요']], [{ coin: 1000, button: 1 }, ['콜라']], [{ coin: 1000, button: 2 }, ['다시 확인해 주세요']]] }],
        hints: ['지금 조건을 말로 읽어 보세요. ‘돈이 충분하거나, 1번을 눌렀거나’네요.'],
        answer: js('const coin = 500;', 'const button = 1;', 'if (coin >= 1000 && button === 1) {', '  console.log("콜라");', '} else {', '  console.log("다시 확인해 주세요");', '}')
      },
      {
        kind: 'code', title: '내 자판기 만들기', keep: true,
        text: ['규칙대로 자판기를 완성하세요. 다 만들면 직접 눌러 볼 수 있어요.'],
        list: ['[[coin]]이 1000보다 작으면 [[돈이 모자라요]]', '[[button]]이 1이면 [[콜라]]', '[[button]]이 2면 [[사이다]]', '다른 번호면 [[없는 번호예요]]'],
        code: js('const coin = 1000;', 'const button = 2;', ''),
        goals: [{ t: '다섯 손님에게 모두 알맞게 움직인다', cases: [[{ coin: 1000, button: 1 }, ['콜라']], [{ coin: 1500, button: 2 }, ['사이다']], [{ coin: 2000, button: 9 }, ['없는 번호예요']], [{ coin: 500, button: 1 }, ['돈이 모자라요']], [{ coin: 999, button: 2 }, ['돈이 모자라요']]] }],
        hints: ['돈이 모자란 경우를 가장 먼저 걸러 내면 뒤가 쉬워져요.', '[[if (coin < 1000) { … } else if (button === 1) { … }]]로 시작해 보세요.'],
        answer: js('const coin = 1000;', 'const button = 2;', 'if (coin < 1000) {', '  console.log("돈이 모자라요");', '} else if (button === 1) {', '  console.log("콜라");', '} else if (button === 2) {', '  console.log("사이다");', '} else {', '  console.log("없는 번호예요");', '}'),
        drive: { set: [['coin', [[500, '500원'], [1000, '1000원']]], ['button', [[1, '1번'], [2, '2번'], [7, '7번']]]], say: '돈을 넣고 번호를 눌러 보세요. 여러분의 코드가 대답해요.' },
        after: '방금 만든 건 진짜 자판기에 들어가는 프로그램과 생각하는 방식이 같아요.'
      }
    ]
  },

  /* ───────────── 3구역 되풀이 ───────────── */
  {
    id: 'f12', zone: 2, name: '창문 달기', topic: '반복', room: 'windows', cards: ['for', 'inc'], who: ['rabbit', '깡총'],
    chips: ['for (let i = 0; i < |; i++) {\n  \n}', 'i++', '<', ';', 'console.log("|");'],
    see: S => ({ n: Math.min(12, S.outs.length) }),
    quiz: r => { const a = r.int(0, 2), b = r.int(3, 6), eq = r.int(0, 1); return { code: js('let n = 0;', `for (let i = ${a}; i ${eq ? '<=' : '<'} ${b}; i++) {`, '  n++;', '}', 'console.log(n);'), wrong: [b - a + eq + 1, b - a + eq - 1, b + 2].map(String) }; },
    steps: [
      {
        kind: 'run', title: '반복은 컴퓨터에게',
        text: ['창문 100개를 달려면 같은 줄을 100번 써야 할까요? [[for]]를 쓰면 한 번만 쓰고 여러 번 실행할 수 있어요.', '막대를 끌면서 [[i]] 상자가 어떻게 바뀌는지 보세요.'],
        parts: [['let i = 0', '0부터 시작해서'], ['i < 3', '3보다 작은 동안'], ['i++', '돌 때마다 1씩 더해']],
        code: js('for (let i = 0; i < 3; i++) {', '  console.log("창문");', '}')
      },
      {
        kind: 'predict', title: '몇 번 돌까요?',
        text: ['이번에는 몇 번 실행될까요? 손가락으로 세어 봐도 좋아요.'],
        code: js('for (let i = 0; i < 4; i++) {', '  console.log("쿵");', '}'), options: ['쿵이 3번 나온다', '쿵이 4번 나온다', '쿵이 5번 나온다'], pick: 1, verify: R => R.outs.length === 4,
        why: 'i가 0, 1, 2, 3일 때 네 번 돌아요. 4가 되면 [[4 < 4]]가 false라서 멈춰요.'
      },
      {
        kind: 'code', title: '창문 여덟 개',
        text: ['창문 8개를 달아 주세요. [[console.log]]는 한 번만 써야 해요.'],
        code: js('for (let i = 0; i < 3; i++) {', '  console.log("창문");', '}'),
        goals: [{ t: '[[console.log]]를 한 번만 쓴다', ok: (R, h) => h.logs() === 1, no: '반복에게 맡기면 한 번으로 충분해요.' }, { t: '창문이 8개다', ok: (R, h) => h.outs.length === 8 || `지금은 ${h.outs.length}개예요.` }],
        hints: ['몇 번 도는지를 정하는 건 가운데 칸이에요.'],
        answer: js('for (let i = 0; i < 8; i++) {', '  console.log("창문");', '}')
      },
      {
        kind: 'fix', title: '멈추지 않는 반복',
        text: ['실행하면 안전장치가 작동해요. i가 어느 쪽으로 가고 있는지 보고 고쳐 보세요. 창문은 5개가 필요해요.'],
        code: js('for (let i = 0; i < 5; i--) {', '  console.log("창문");', '}'),
        goals: [{ t: '창문이 5개 달리고 멈춘다', ok: (R, h) => h.outs.length === 5 || `지금은 ${h.outs.length}개예요.` }],
        hints: ['[[i--]]는 1씩 빼기예요. 0, -1, -2… 이러면 언제 5보다 커질까요?'],
        answer: js('for (let i = 0; i < 5; i++) {', '  console.log("창문");', '}'),
        after: '진짜 브라우저에서 이러면 탭이 멈춰요. 여기서는 마음 놓고 실수해도 돼요.'
      },
      {
        kind: 'code', title: '빈칸에서 시작하기', keep: true,
        text: ['이번에는 for를 처음부터 직접 써 보세요. 창문은 6개부터 12개 사이에서 원하는 만큼 달면 돼요.'],
        code: '',
        goals: [{ t: 'for를 쓴다', ok: (R, h) => h.has('ForStatement') > 0, no: '[[for (시작; 조건; 더하기) { }]] 모양이에요.' }, { t: '[[console.log]]를 한 번만 쓴다', ok: (R, h) => h.logs() === 1, no: '출력하는 줄은 하나면 돼요.' }, { t: '창문이 6개에서 12개 사이다', ok: (R, h) => h.outs.length >= 6 && h.outs.length <= 12 || `지금은 ${h.outs.length}개예요.` }],
        hints: ['괄호 안은 세미콜론(;)으로 세 칸을 나눠요. 시작; 계속할 조건; 돌 때마다 할 일.', '[[for (let i = 0; i < 10; i++) { … }]]'],
        answer: js('for (let i = 0; i < 10; i++) {', '  console.log("창문");', '}')
      }
    ]
  },
  {
    id: 'f13', zone: 2, name: '계단 놓기', topic: '돌 때마다 바뀌는 수', room: 'stairs', cards: ['loopvar'], who: ['frog', '폴짝'],
    chips: ['for (let i = 1; i <= |; i++) {\n  \n}', 'i--', 'i += 2', '>=', '*', 'console.log(|);'],
    see: S => ({ hs: S.vals.filter(v => typeof v === 'number').slice(0, 14).map(v => Math.max(0, Math.min(10, Math.round(v > 10 ? v / 3 : v)))) }),
    quiz: r => { const k = r.int(2, 5); return { code: js('for (let i = 1; i <= 3; i++) {', `  console.log(i * ${k});`, '}'), wrong: [`0\n${k}\n${2 * k}`, '1\n2\n3', `${k}\n${2 * k}\n${3 * k}\n${4 * k}`] }; },
    steps: [
      {
        kind: 'run', title: 'i를 써먹기',
        text: ['i는 돌 때마다 바뀌는 상자예요. 중괄호 안에서 꺼내 쓸 수 있어요.', '이 층에서는 출력한 숫자가 계단의 높이가 돼요.'],
        code: js('for (let i = 1; i <= 5; i++) {', '  console.log(i);', '}')
      },
      {
        kind: 'predict', title: 'i로 계산하기',
        text: ['i가 어디서 시작하는지 잘 보세요.'],
        code: js('for (let i = 0; i < 3; i++) {', '  console.log(i * 10);', '}'), options: ['0\n10\n20', '10\n20\n30', '0\n10\n20\n30'], pick: 0,
        why: 'i는 0, 1, 2예요. 10을 곱하면 0, 10, 20이 돼요.'
      },
      {
        kind: 'code', title: '두 칸씩 올라가기',
        text: ['높이가 2, 4, 6, 8, 10인 계단을 만들어요. i에 곱하기를 해도 되고, [[i++]] 대신 [[i += 2]]를 써도 돼요.'],
        code: js('for (let i = 1; i <= 5; i++) {', '  console.log(i);', '}'),
        goals: [{ t: 'for를 쓴다', ok: (R, h) => h.has('ForStatement') > 0, no: '반복으로 풀어 보세요.' }, { t: '2, 4, 6, 8, 10이 차례로 나온다', ok: (R, h) => h.vals.join() === '2,4,6,8,10' || `지금은 [[${h.outs.join(', ')}]]` }],
        hints: ['1, 2, 3, 4, 5에 무엇을 곱하면 2, 4, 6, 8, 10이 될까요?'],
        answer: js('for (let i = 1; i <= 5; i++) {', '  console.log(i * 2);', '}')
      },
      {
        kind: 'code', title: '내려가는 계단',
        text: ['[[i--]]는 1씩 빼기예요. 5, 4, 3, 2, 1로 내려가는 계단을 만들어 보세요.', '시작, 조건, 돌 때마다 할 일. 세 칸을 모두 거꾸로 생각해야 해요.'],
        code: js('for (let i = 1; i <= 5; i++) {', '  console.log(i);', '}'),
        goals: [{ t: 'for를 쓴다', ok: (R, h) => h.has('ForStatement') > 0, no: '반복으로 풀어 보세요.' }, { t: '5, 4, 3, 2, 1이 차례로 나온다', ok: (R, h) => h.vals.join() === '5,4,3,2,1' || `지금은 [[${h.outs.join(', ') || '아무것도 안 나옴'}]]` }],
        hints: ['5에서 시작해서, 1보다 크거나 같은 동안, 1씩 빼면 돼요.', '[[for (let i = 5; i >= 1; i--)]]'],
        answer: js('for (let i = 5; i >= 1; i--) {', '  console.log(i);', '}')
      },
      {
        kind: 'code', title: '오르락내리락 내 계단', keep: true,
        text: ['for를 두 번 써서, 올라갔다가 내려오는 계단을 만들어 보세요. 높이는 1부터 10까지, 계단은 14칸까지 놓을 수 있어요.'],
        code: '',
        goals: [
          { t: 'for를 두 번 이상 쓴다', ok: (R, h) => h.has('ForStatement') >= 2, no: '올라가는 for 하나, 내려가는 for 하나예요.' },
          { t: '계단이 6칸에서 14칸 사이다', ok: (R, h) => h.vals.length >= 6 && h.vals.length <= 14 && h.vals.every(v => isInt(v) && v >= 1 && v <= 10) || `지금은 ${h.vals.length}칸이에요. 높이는 1에서 10 사이여야 해요.` },
          { t: '올라갔다가 내려온다', ok: (R, h) => { const m = Math.max(...h.vals); return m > h.vals[0] && m > h.vals[h.vals.length - 1]; }, no: '가장 높은 칸이 가운데쯤 있어야 해요.' }
        ],
        hints: ['앞에서 만든 두 계단을 이어 붙이면 돼요. 올라가는 for 아래에 내려가는 for를 쓰세요.'],
        answer: js('for (let i = 1; i <= 7; i++) {', '  console.log(i);', '}', 'for (let i = 6; i >= 1; i--) {', '  console.log(i);', '}')
      }
    ]
  },
  {
    id: 'f14', zone: 2, name: '저금통', topic: '모으기', room: 'bank', cards: ['sum'], who: ['pig', '꿀돈'],
    chips: ['for (let i = 1; i <= |; i++) {\n  \n}', '+=', 'let ', '*', 'console.log(|);'],
    see: S => ({ sum: Number(S.v('sum')) || 0 }),
    quiz: r => { const n = r.int(3, 5); const t = n * (n + 1) / 2; return { code: js('let sum = 0;', `for (let i = 1; i <= ${n}; i++) {`, '  sum += i;', '}', 'console.log(sum);'), wrong: [String(n), String(t - n), String(t + n + 1)] }; },
    steps: [
      {
        kind: 'run', title: '빈 상자에 모으기',
        text: ['반복하기 **전에** 빈 상자를 하나 만들고, 돌 때마다 더해 넣어요. 개발자들이 아주 자주 쓰는 방법이에요.'],
        code: js('let sum = 0;', 'for (let i = 1; i <= 3; i++) {', '  sum += i;', '}', 'console.log(sum);')
      },
      {
        kind: 'predict', title: '상자를 안에서 만들면?',
        text: ['이번에는 상자를 중괄호 안에서 만들었어요. 결과가 어떻게 달라질까요?'],
        code: js('for (let i = 1; i <= 3; i++) {', '  let sum = 0;', '  sum += i;', '  console.log(sum);', '}'), options: ['1\n3\n6', '1\n2\n3', '6'], pick: 1,
        why: '돌 때마다 빈 상자를 새로 만들어서 쌓이지 않아요. 모으는 상자는 반복 밖에서 한 번만 만들어야 해요.'
      },
      {
        kind: 'code', title: '1부터 10까지 더하기',
        text: ['1부터 10까지 모두 더한 값을 [[sum]]에 담고 출력해 보세요.'],
        code: js('let sum = 0;', ''),
        goals: [{ t: '반복을 쓴다', ok: (R, h) => h.has(/^(For|While)/) > 0, no: '더하는 일은 반복에게 맡겨 보세요.' }, { t: '[[sum]]이 55다', ok: R => R.vars.sum === 55 || `지금 [[sum]]은 ${World.be(R.vars.sum)}.` }, { t: '55가 출력된다', ok: (R, h) => h.last === 55, no: '반복이 끝난 다음에 출력해 보세요.' }],
        hints: ['방금 본 코드에서 3이 어디에 쓰였는지 떠올려 보세요.'],
        answer: js('let sum = 0;', 'for (let i = 1; i <= 10; i++) {', '  sum += i;', '}', 'console.log(sum);')
      },
      {
        kind: 'code', title: '날마다 늘어나는 저금', keep: true,
        text: ['첫날 100원, 둘째 날 200원, 셋째 날 300원… 매일 100원씩 더 많이 넣어요.', '10일 동안 모은 돈을 [[sum]]에 담고 [[10일 동안 5500원]]처럼 출력해 보세요.'],
        code: js('let sum = 0;', ''),
        goals: [{ t: '반복을 쓴다', ok: (R, h) => h.has(/^(For|While)/) > 0, no: '열흘 치를 손으로 더하지 말고 반복에게 맡겨 보세요.' }, { t: '[[sum]]이 5500이다', ok: R => R.vars.sum === 5500 || `지금 [[sum]]은 ${World.be(R.vars.sum)}.` }, { t: '[[10일 동안 5500원]]이 출력된다', ok: (R, h) => h.outs.includes('10일 동안 5500원'), no: '백틱과 [[${sum}]]을 써 보세요. 띄어쓰기도 똑같아야 해요.' }],
        hints: ['i번째 날에 넣는 돈은 i에 100을 곱한 값이에요.', '[[sum += i * 100;]]'],
        answer: js('let sum = 0;', 'for (let i = 1; i <= 10; i++) {', '  sum += i * 100;', '}', 'console.log(`10일 동안 ${sum}원`);')
      }
    ]
  },
  {
    id: 'f15', zone: 2, name: '물고기 수조', topic: '하는 동안', room: 'tank', cards: ['while'], who: ['cat', '나옹'],
    chips: ['while (|) {\n  \n}', '+=', 'count++', '<', 'console.log(|);'],
    see: S => ({ water: Math.max(0, Math.min(24, Number(S.v('water') ?? S.v('n')) || 0)) }),
    quiz: r => { const k = r.int(2, 4), m = r.pick([8, 10, 12]); let n = 0, c = 0; while (n < m) { n += k; c++; } return { code: js('let n = 0;', `while (n < ${m}) {`, `  n += ${k};`, '}', 'console.log(n);'), wrong: [String(m), String(n - k), String(n + k), String(c)].filter((x, i, l) => x !== String(n) && l.indexOf(x) === i) }; },
    steps: [
      {
        kind: 'run', title: '~하는 동안',
        text: ['[[while]]은 ‘~하는 동안’이에요. 괄호 안이 true인 동안 계속 돌아요. 몇 번 돌지 미리 모를 때 써요.'],
        code: js('let water = 0;', 'while (water < 5) {', '  water += 1;', '}', 'console.log(water);')
      },
      {
        kind: 'predict', title: '반으로, 또 반으로',
        text: ['n을 계속 반으로 나눠요. 몇 번 나누면 멈출까요?'],
        code: js('let n = 16;', 'let count = 0;', 'while (n > 1) {', '  n = n / 2;', '  count++;', '}', 'console.log(count);'), options: ['4', '8', '15'], pick: 0,
        why: '16 → 8 → 4 → 2 → 1. 네 번 나누면 1이 돼서 [[1 > 1]]이 false가 돼요.'
      },
      {
        kind: 'fix', title: '차오르지 않는 물',
        text: ['물을 계속 붓는데 반복이 끝나지 않아요. 무엇이 빠졌을까요? 물이 8칸이 되면 멈춰야 해요.'],
        code: js('let water = 0;', 'while (water < 8) {', '  console.log("물 붓기");', '}'),
        goals: [{ t: '물이 8칸에서 멈춘다', ok: R => R.vars.water === 8 || `지금은 ${Engine.fmt(R.vars.water)}칸이에요.` }, { t: '[[물 붓기]]가 나온다', ok: (R, h) => h.outs.length > 0 && h.outs.every(t => t === '물 붓기'), no: '출력하는 줄은 그대로 두세요.' }],
        hints: ['붓는다고 말만 하고 [[water]] 상자는 그대로예요.', '중괄호 안에서 [[water += 1;]]을 해 보세요.'],
        answer: js('let water = 0;', 'while (water < 8) {', '  console.log("물 붓기");', '  water += 1;', '}')
      },
      {
        kind: 'code', title: '물고기 이사 오는 날', keep: true,
        text: ['[[water]]가 20보다 작은 동안, 한 번에 3칸씩 부어요. 부은 횟수를 [[count]]에 세었다가 마지막에 출력하세요.'],
        code: js('let water = 0;', 'let count = 0;', ''),
        goals: [{ t: 'while을 쓴다', ok: (R, h) => h.has(/While/) > 0, no: '[[while (조건) { }]] 모양이에요.' }, { t: '[[water]]가 21이 된다', ok: R => R.vars.water === 21 || `지금은 ${Engine.fmt(R.vars.water)}칸이에요.` }, { t: '[[count]]가 7이고, 7이 출력된다', ok: (R, h) => R.vars.count === 7 && h.last === 7 || `지금 [[count]]는 ${World.be(R.vars.count)}.` }],
        hints: ['중괄호 안에서 할 일은 두 가지예요. 물 붓기, 횟수 세기.', '[[count++;]]는 1을 더한다는 뜻이에요. 출력은 반복이 끝난 다음에 해요.'],
        answer: js('let water = 0;', 'let count = 0;', 'while (water < 20) {', '  water += 3;', '  count++;', '}', 'console.log(count);')
      }
    ]
  },
  {
    id: 'f16', zone: 2, name: '전구 꾸미기', topic: '몇 번째마다', room: 'bulbs', cards: ['mod'], who: ['bear', '반달'],
    chips: ['%', '===', 'if (|) {\n  \n}', 'else {\n  |\n}', 'for (let i = 1; i <= |; i++) {\n  \n}', 'console.log("|");'],
    see: S => ({ cs: S.outs.slice(0, 16).map(t => World.color(t) || (t === '0' ? '' : /^\d+$/.test(t) ? '노랑' : '')) }),
    quiz: r => { const a = r.int(7, 29), b = r.int(2, 6); return { code: `console.log(${a} % ${b});`, wrong: [String(Math.floor(a / b)), String(a % b + 1), String(b), String(a - b)].filter((x, i, l) => x !== String(a % b) && l.indexOf(x) === i) }; },
    steps: [
      {
        kind: 'run', title: '나머지 %',
        text: ['[[%]]는 나눗셈의 **나머지**예요. 7을 2로 나누면 몫은 3, 나머지는 1이에요.', '2로 나눈 나머지가 0이면 짝수, 1이면 홀수예요.'],
        code: js('console.log(7 % 2);', 'console.log(8 % 2);', 'console.log(10 % 3);')
      },
      {
        kind: 'predict', title: '세 번째마다',
        text: ['나머지가 0이라는 건 딱 나누어떨어진다는 뜻이에요. 무엇이 출력될까요?'],
        code: js('for (let i = 1; i <= 6; i++) {', '  if (i % 3 === 0) {', '    console.log(i);', '  }', '}'), options: ['3\n6', '1\n2\n3', '3'], pick: 0,
        why: '3으로 나누어떨어지는 수, 그러니까 3의 배수에서만 출력돼요.'
      },
      {
        kind: 'code', title: '번갈아 켜기',
        text: ['전구 8개를 달아요. 홀수 번째는 [[파랑]], 짝수 번째는 [[노랑]]이 되게 출력하세요.'],
        code: js('for (let i = 1; i <= 8; i++) {', '  ', '}'),
        goals: [{ t: '파랑과 노랑이 번갈아 8개 켜진다', ok: (R, h) => h.outs.join() === '파랑,노랑,파랑,노랑,파랑,노랑,파랑,노랑' || `지금은 [[${h.outs.join(' ') || '아무것도 안 나옴'}]]` }, { t: '반복을 쓴다', ok: (R, h) => h.has('ForStatement') > 0 && h.logs() <= 3, no: '반복 안에서 if로 나눠 보세요.' }],
        hints: ['짝수인지 묻는 방법: [[i % 2 === 0]]', 'if면 노랑, else면 파랑이에요.'],
        answer: js('for (let i = 1; i <= 8; i++) {', '  if (i % 2 === 0) {', '    console.log("노랑");', '  } else {', '    console.log("파랑");', '  }', '}')
      },
      {
        kind: 'code', title: '규칙 있는 전구', keep: true,
        text: ['전구 15개를 규칙대로 켜 보세요. 어떤 조건을 가장 먼저 물어봐야 할까요?'],
        list: ['3의 배수이면서 5의 배수면 [[하양]]', '3의 배수면 [[빨강]]', '5의 배수면 [[초록]]', '나머지는 [[노랑]]'],
        code: js('for (let i = 1; i <= 15; i++) {', '  ', '}'),
        goals: [{
          t: '전구 15개가 규칙대로 켜진다', ok: (R, h) => {
            const want = Array.from({ length: 15 }, (_, k) => { const i = k + 1; return i % 15 === 0 ? '하양' : i % 3 === 0 ? '빨강' : i % 5 === 0 ? '초록' : '노랑'; });
            if (h.outs.length !== 15) return `전구가 15개여야 하는데 지금은 ${h.outs.length}개예요.`;
            const k = want.findIndex((w, i) => w !== h.outs[i]);
            return k < 0 || `${k + 1}번째는 ${want[k]}이어야 하는데 지금은 ${World.be(h.outs[k], true)}.`;
          }
        }],
        hints: ['15는 3의 배수이기도 해요. 그래서 가장 까다로운 조건을 맨 위에 둬야 해요.', '[[if (i % 3 === 0 && i % 5 === 0)]]으로 시작해 보세요.'],
        answer: js('for (let i = 1; i <= 15; i++) {', '  if (i % 3 === 0 && i % 5 === 0) {', '    console.log("하양");', '  } else if (i % 3 === 0) {', '    console.log("빨강");', '  } else if (i % 5 === 0) {', '    console.log("초록");', '  } else {', '    console.log("노랑");', '  }', '}'),
        after: '방금 푼 건 ‘피즈버즈’라는 유명한 문제예요. 개발자 면접에도 자주 나와요.'
      }
    ]
  },
  {
    id: 'f17', zone: 2, name: '네온 벽화', topic: '3구역 마감', boss: true, room: 'mural', cards: ['nested'], who: ['fox', '단풍'],
    chips: ['for (let x = 0; x < |; x++) {\n  \n}', 'line += "*";', 'let line = "";', '%', 'console.log(line);'],
    see: S => ({ rows: S.outs.slice(0, 8).map(t => t.slice(0, 20)) }),
    quiz: r => { const a = r.int(2, 4), b = r.int(2, 5); return { code: js('let n = 0;', `for (let y = 0; y < ${a}; y++) {`, `  for (let x = 0; x < ${b}; x++) {`, '    n++;', '  }', '}', 'console.log(n);'), wrong: [String(a + b), String(a * b + 1), String(a), `${a}${b}`].filter((x, i, l) => x !== String(a * b) && l.indexOf(x) === i) }; },
    steps: [
      {
        kind: 'run', title: '글자를 쌓아 한 줄 만들기',
        text: ['이 벽은 출력한 글자 한 줄을 전구 한 줄로 바꿔요.', '[[*]] 노랑, [[#]] 파랑, [[o]] 분홍, [[+]] 초록. 빈칸과 점은 꺼진 전구예요.'],
        code: js('let line = "";', 'for (let x = 0; x < 10; x++) {', '  line += "*";', '}', 'console.log(line);')
      },
      {
        kind: 'predict', title: '반복 안의 반복',
        text: ['반복 안에 반복을 넣을 수 있어요. 바깥이 한 번 돌 때마다 안쪽은 처음부터 끝까지 다 돌아요.'],
        code: js('let count = 0;', 'for (let y = 0; y < 3; y++) {', '  for (let x = 0; x < 4; x++) {', '    count++;', '  }', '}', 'console.log(count);'), options: ['7', '12', '34'], pick: 1,
        why: '안쪽이 4번 도는 일을 3번 되풀이하니까 4 곱하기 3, 12번이에요.'
      },
      {
        kind: 'code', title: '네온 직사각형',
        text: ['가로 10칸, 세로 5줄짜리 직사각형을 [[*]]로 채워 보세요.', '[[line]]은 줄마다 빈 글자로 새로 시작해야 해요.'],
        code: js('for (let y = 0; y < 5; y++) {', '  let line = "";', '  // 여기서 별을 10개 이어 붙이세요', '  ', '  console.log(line);', '}'),
        goals: [{ t: '별 10개짜리 줄이 5줄이다', ok: (R, h) => h.outs.length === 5 && h.outs.every(t => t === '*'.repeat(10)) || `지금은 ${h.outs.length}줄이고, 첫 줄은 ${(h.outs[0] || '').length}칸이에요.` }],
        hints: ['주석 자리에 [[x]]로 도는 for를 하나 더 넣으세요.'],
        answer: js('for (let y = 0; y < 5; y++) {', '  let line = "";', '  for (let x = 0; x < 10; x++) {', '    line += "*";', '  }', '  console.log(line);', '}')
      },
      {
        kind: 'code', title: '세모 쌓기',
        text: ['안쪽 반복의 조건에 [[y]]를 쓰면 줄마다 길이가 달라져요.', '별이 1개, 2개, 3개, 4개, 5개로 늘어나는 세모를 만들어 보세요.'],
        code: js('for (let y = 1; y <= 5; y++) {', '  let line = "";', '  for (let x = 0; x < 10; x++) {', '    line += "*";', '  }', '  console.log(line);', '}'),
        goals: [{ t: '별이 1개부터 5개까지 한 줄씩 늘어난다', ok: (R, h) => h.outs.join() === '*,**,***,****,*****' || `지금 줄마다 별 개수는 ${h.outs.map(t => t.length).join(', ')}개예요.` }],
        hints: ['첫 줄은 1개, 둘째 줄은 2개. 줄 번호 y와 별 개수가 똑같네요.', '안쪽 조건의 10을 [[y]]로 바꿔 보세요.'],
        answer: js('for (let y = 1; y <= 5; y++) {', '  let line = "";', '  for (let x = 0; x < y; x++) {', '    line += "*";', '  }', '  console.log(line);', '}')
      },
      {
        kind: 'code', title: '내 벽화', keep: true,
        text: ['벽은 가로 20칸, 세로 8줄이에요. 기호를 두 가지 이상 써서 나만의 무늬를 만들어 보세요.', '체크무늬가 좋다면 [[(x + y) % 2 === 0]]을 물어보세요. 숫자를 바꿔 보면 무늬가 휙휙 달라져요.'],
        code: js('for (let y = 0; y < 8; y++) {', '  let line = "";', '  for (let x = 0; x < 20; x++) {', '    line += "*";', '  }', '  console.log(line);', '}'),
        goals: [{ t: '반복 안에 반복이 있다', ok: R => Engine.find(R, /^(For|While)/, n => { let c = 0; Engine.walk(n.body, x => /^(For|While)/.test(x.type) && c++); return c > 0; }).length > 0, no: 'for 안에 for를 넣어 보세요.' }, { t: '네 줄 이상 그린다', ok: (R, h) => h.outs.length >= 4 || `지금은 ${h.outs.length}줄이에요.` }, { t: '기호를 두 가지 이상 쓴다', ok: (R, h) => new Set(h.outs.join('')).size >= 2, no: 'if로 나눠서 칸마다 다른 기호를 붙여 보세요.' }],
        hints: ['안쪽 반복에서 if로 갈라 보세요. 조건이 맞으면 [[*]], 아니면 [[#]].', '[[if ((x + y) % 2 === 0) { line += "*"; } else { line += "#"; }]]'],
        answer: js('for (let y = 0; y < 8; y++) {', '  let line = "";', '  for (let x = 0; x < 20; x++) {', '    if ((x + y) % 4 === 0) {', '      line += "*";', '    } else if ((x - y + 20) % 4 === 0) {', '      line += "o";', '    } else {', '      line += " ";', '    }', '  }', '  console.log(line);', '}')
      }
    ]
  },

  /* ───────────── 4구역 기계실 ───────────── */
  {
    id: 'f18', zone: 3, name: '청소 로봇', topic: '함수', room: 'robot', cards: ['function', 'call'], who: ['chick', '노른자'],
    chips: ['function |() {\n  \n}', '()', 'console.log("|");', '{', '}', ';'],
    see: S => ({ did: S.outs.slice(-12), total: S.outs.length }),
    quiz: r => { const n = r.int(1, 3); return { code: js('function hi() {', '  console.log("안녕");', '}', ...Array(n).fill('hi();')), wrong: [Array(n + 1).fill('안녕').join('\n'), '아무것도 안 나옴', 'hi'] }; },
    steps: [
      {
        kind: 'run', title: '묶어서 이름 붙이기',
        text: ['자주 하는 일을 묶어서 이름을 붙여 두면 **함수**가 돼요.', '만들어 두기만 하면 아무 일도 일어나지 않아요. [[clean()]]처럼 괄호를 붙여서 불러야 실행돼요.'],
        parts: [['function', '함수를 만들어'], ['clean', '이름'], ['( )', '넣을 값 자리'], ['{ … }', '할 일']],
        code: js('function clean() {', '  console.log("쓸기");', '  console.log("닦기");', '}', '', 'clean();', 'clean();')
      },
      {
        kind: 'predict', title: '부르지 않으면?',
        text: ['함수를 만들었어요. 무엇이 나올까요?'],
        code: js('function hello() {', '  console.log("안녕");', '}', '', 'console.log("끝");'), options: ['안녕\n끝', '끝', '에러'], pick: 1,
        why: '[[hello]]를 만들기만 하고 한 번도 부르지 않았어요. 안쪽 코드는 부를 때만 실행돼요.'
      },
      {
        kind: 'fix', title: '꼼짝 않는 로봇',
        text: ['에러도 없는데 로봇이 움직이지 않아요. 왜일까요? [[쓸기]]가 두 번 나와야 해요.'],
        code: js('function sweep() {', '  console.log("쓸기");', '}', '', 'sweep;', 'sweep;'),
        goals: [{ t: '[[쓸기]]가 두 번 나온다', ok: (R, h) => h.outs.join() === '쓸기,쓸기' || `지금은 ${h.outs.length}번 나왔어요.` }, { t: '함수를 두 번 부른다', ok: (R, h) => h.calls('sweep') === 2, no: '[[sweep]]을 두 번 불러 주세요.' }],
        hints: ['이름만 쓰면 ‘이런 함수가 있지’ 하고 지나가요. 실행하려면 무엇을 붙여야 할까요?'],
        answer: js('function sweep() {', '  console.log("쓸기");', '}', '', 'sweep();', 'sweep();')
      },
      {
        kind: 'code', title: '새 동작 가르치기', keep: true,
        text: ['[[dance]]라는 함수를 만들어 주세요. 한 번 부르면 [[왼쪽]], [[오른쪽]], [[빙글]]이 차례로 나와야 해요.', '만든 다음 세 번 불러서 로봇을 춤추게 하세요.'],
        code: '',
        goals: [{ t: '[[dance]] 함수가 있다', ok: R => typeof R.vars.dance === 'function', no: '[[function dance() { … }]] 모양으로 만들어요.' }, { t: '한 번 부르면 세 동작이 나온다', calls: [['dance', [], ['왼쪽', '오른쪽', '빙글']]], prints: true }, { t: '세 번 불러서 모두 아홉 동작이 나온다', ok: (R, h) => h.outs.length === 9 && h.logs() === 3 || (h.logs() > 3 ? '[[console.log]]는 함수 안에 세 번이면 충분해요.' : `지금은 ${h.outs.length}동작이에요.`) }],
        hints: ['함수 안에 [[console.log]] 세 줄을 쓰세요.', '함수 밖에서 [[dance();]]를 세 번 쓰면 돼요.'],
        answer: js('function dance() {', '  console.log("왼쪽");', '  console.log("오른쪽");', '  console.log("빙글");', '}', '', 'dance();', 'dance();', 'dance();')
      }
    ]
  },
  {
    id: 'f19', zone: 3, name: '붕어빵 가게', topic: '넣을 값', room: 'bungeo', cards: ['param'], who: ['bear', '호빵'],
    chips: ['bake("|");', ', ', 'for (let i = 0; i < |; i++) {\n  \n}', '`', '${|}', '(', ')'],
    see: S => ({ fish: S.outs.filter(t => t.includes('붕어빵')).slice(0, 12).map(t => t.replace(/\s*붕어빵.*/, '')) }),
    quiz: r => { const a = r.int(2, 9), b = r.int(2, 9); return { code: js('function mix(a, b) {', '  console.log(`${b}-${a}`);', '}', `mix(${a}, ${b});`), wrong: [`${a}-${b}`, 'b-a', String(b - a)].filter(x => x !== `${b}-${a}`) }; },
    steps: [
      {
        kind: 'run', title: '빈칸이 있는 틀',
        text: ['붕어빵 틀은 하나인데 속은 바꿀 수 있죠. 함수도 괄호 안에 빈칸을 만들어 두면, 부를 때마다 다른 값을 넣을 수 있어요.', '이 빈칸을 **매개변수**라고 해요.'],
        code: js('function bake(filling) {', '  console.log(`${filling} 붕어빵`);', '}', '', 'bake("팥");', 'bake("슈크림");')
      },
      {
        kind: 'predict', title: '빈칸 두 개',
        text: ['빈칸이 두 개면 순서대로 들어가요.'],
        code: js('function add(a, b) {', '  console.log(a + b);', '}', '', 'add(2, 5);', 'add(10, 1);'), options: ['7\n11', '25\n101', 'a + b\na + b'], pick: 0,
        why: '첫 번째로 부를 때는 a에 2, b에 5가, 두 번째로 부를 때는 a에 10, b에 1이 들어가요.'
      },
      {
        kind: 'code', title: '개수도 정하기',
        text: ['[[bake("팥", 3)]]이라고 부르면 팥 붕어빵이 3개 나오게 고쳐 주세요.', '빈칸을 하나 더 만들고, 함수 안에서 그만큼 반복하면 돼요.'],
        code: js('function bake(filling) {', '  console.log(`${filling} 붕어빵`);', '}', '', 'bake("팥", 3);'),
        goals: [{ t: '넣은 개수만큼 구워진다', calls: [['bake', ['팥', 3], ['팥 붕어빵', '팥 붕어빵', '팥 붕어빵']], ['bake', ['고구마', 1], ['고구마 붕어빵']], ['bake', ['슈크림', 2], ['슈크림 붕어빵', '슈크림 붕어빵']]], prints: true }],
        hints: ['괄호 안을 [[(filling, count)]]로 바꿔 보세요.', '[[for (let i = 0; i < count; i++)]]로 출력하는 줄을 감싸세요.'],
        answer: js('function bake(filling, count) {', '  for (let i = 0; i < count; i++) {', '    console.log(`${filling} 붕어빵`);', '  }', '}', '', 'bake("팥", 3);')
      },
      {
        kind: 'code', title: '밀려드는 주문', keep: true,
        text: ['손님이 몰려왔어요. 완성한 함수를 불러서 속이 다른 붕어빵을 세 종류 이상 구워 주세요. 모두 합쳐 12개까지 놓을 수 있어요.', '팥, 슈크림, 고구마, 초코, 치즈, 말차… 무엇이든 좋아요.'],
        code: js('function bake(filling, count) {', '  for (let i = 0; i < count; i++) {', '    console.log(`${filling} 붕어빵`);', '  }', '}', '', '// 주문을 받아 보세요', ''),
        goals: [{ t: '[[bake]]를 세 번 이상 부른다', ok: (R, h) => (R.fnCalls.bake || 0) >= 3, no: '[[bake("팥", 2);]]처럼 여러 번 불러 보세요.' }, { t: '속이 세 종류 이상이다', ok: (R, h) => new Set(h.outs).size >= 3, no: '부를 때마다 다른 속을 넣어 보세요.' }, { t: '모두 12개를 넘지 않는다', ok: (R, h) => h.outs.length <= 12 || `지금은 ${h.outs.length}개예요.` }],
        hints: ['함수는 이미 완성돼 있어요. 아래에서 부르기만 하면 돼요.'],
        answer: js('function bake(filling, count) {', '  for (let i = 0; i < count; i++) {', '    console.log(`${filling} 붕어빵`);', '  }', '}', '', 'bake("팥", 4);', 'bake("슈크림", 3);', 'bake("초코", 2);', 'bake("말차", 2);')
      }
    ]
  },
  {
    id: 'f20', zone: 3, name: '계산 기계', topic: '돌려주기', room: 'machine', cards: ['return', 'undefined'], who: ['rabbit', '주판'],
    chips: ['return ', 'function |() {\n  \n}', 'if (|) {\n  \n}', '>=', '-', 'console.log(|);'],
    see: S => ({ outs: S.outs.slice(-3) }),
    quiz: r => { const a = r.int(2, 9), b = r.int(1, 5); return r.int(0, 2) ? { code: js('function f(n) {', `  return n + ${b};`, '}', `console.log(f(${a}) * 2);`), wrong: [String(a + b), String(a + b * 2), 'undefined'] } : { code: js('function f(n) {', `  n + ${b};`, '}', `console.log(f(${a}));`), wrong: [String(a + b), '에러', String(a)] }; },
    steps: [
      {
        kind: 'run', title: '결과를 돌려받기',
        text: ['[[return]]은 함수가 만든 결과를, 부른 쪽으로 돌려줘요.', '돌려받은 값은 상자에 담거나 다른 계산에 바로 쓸 수 있어요.'],
        code: js('function double(n) {', '  return n * 2;', '}', '', 'const result = double(7);', 'console.log(result);', 'console.log(double(3) + 1);')
      },
      {
        kind: 'predict', title: 'return을 빠뜨리면?',
        text: ['분명히 더했는데, 무엇이 출력될까요?'],
        code: js('function add(a, b) {', '  a + b;', '}', '', 'console.log(add(1, 2));'), options: ['3', 'undefined', '에러'], pick: 1,
        why: '계산은 했지만 돌려주지 않았어요. 돌려받은 게 없으면 [[undefined]], ‘정해지지 않음’이 나와요.'
      },
      {
        kind: 'code', title: '할인 계산기',
        text: ['[[sale(price)]]를 완성해 주세요. 가격이 10000원 이상이면 2000원을 깎은 값을, 아니면 원래 가격을 돌려줘야 해요.'],
        code: js('function sale(price) {', '  ', '}', '', 'console.log(sale(12000));'),
        goals: [{ t: '가격마다 알맞은 값을 돌려준다', calls: [['sale', [12000], 10000], ['sale', [10000], 8000], ['sale', [5000], 5000]] }],
        hints: ['함수 안에서 if로 나누고, 갈래마다 [[return]]을 쓰세요.', '[[return price - 2000;]]과 [[return price;]]'],
        answer: js('function sale(price) {', '  if (price >= 10000) {', '    return price - 2000;', '  }', '  return price;', '}', '', 'console.log(sale(12000));')
      },
      {
        kind: 'code', title: '둘 중 큰 수', keep: true,
        text: ['return을 만나면 함수는 그 자리에서 끝나요.', '두 수를 받아서 더 큰 수를 돌려주는 [[bigger(a, b)]]를 만들고, 좋아하는 두 수를 넣어 출력해 보세요.'],
        code: '',
        goals: [{ t: '더 큰 수를 돌려준다', calls: [['bigger', [3, 9], 9], ['bigger', [8, 2], 8], ['bigger', [5, 5], 5]] }, { t: '결과를 출력한다', ok: (R, h) => h.outs.length > 0, no: '[[console.log(bigger(3, 9));]]처럼 불러서 출력해 보세요.' }],
        hints: ['[[function bigger(a, b) { … }]]로 시작해요.', 'a가 b보다 크면 a를 돌려주고, 아니면 b를 돌려주면 돼요.'],
        answer: js('function bigger(a, b) {', '  if (a > b) {', '    return a;', '  }', '  return b;', '}', '', 'console.log(bigger(12, 7));', 'console.log(bigger(30, 88));')
      }
    ]
  },
  {
    id: 'f21', zone: 3, name: '양궁장', topic: '화살표 함수', room: 'darts', cards: ['arrow', 'scope'], who: ['fox', '명중'],
    chips: ['=>', 'const ', '(', ')', 'return ', 'console.log(|);'],
    see: S => ({ hits: S.vals.filter(v => typeof v === 'number').slice(-6).map(v => Math.max(0, Math.min(10, Math.round(v)))) }),
    quiz: r => { const a = r.int(2, 9), b = r.int(2, 5); return { code: js(`const f = (n) => n * ${b};`, `console.log(f(${a}));`), wrong: [`n * ${b}`, String(a + b), 'undefined'] }; },
    steps: [
      {
        kind: 'run', title: '짧게 쓰는 함수',
        text: ['함수를 짧게 쓰는 방법이 있어요. [[=>]] 모양이 화살을 닮아서 **화살표 함수**라고 불러요.', '아래 두 함수는 똑같은 일을 해요.'],
        code: js('function double(n) {', '  return n * 2;', '}', 'const twice = (n) => n * 2;', '', 'console.log(double(5));', 'console.log(twice(5));'),
        after: '화살표 뒤에 식 하나만 쓰면 return을 쓰지 않아도 알아서 돌려줘요.'
      },
      {
        kind: 'predict', title: '화살 두 발',
        text: ['[[shoot]]은 힘을 넣으면 점수를 돌려주는 화살표 함수예요.'],
        code: js('const shoot = (power) => 10 - power;', '', 'console.log(shoot(1));', 'console.log(shoot(4));'), options: ['9\n6', '1\n4', '10\n10'], pick: 0,
        why: '[[10 - power]]를 계산한 값이 그대로 돌아와요.'
      },
      {
        kind: 'code', title: '화살표로 바꾸기', keep: true,
        text: ['아래 함수를 화살표 함수로 바꿔 보세요. 이름과 하는 일은 그대로여야 해요.'],
        code: js('function score(ring) {', '  return 10 - ring;', '}', '', 'console.log(score(0));', 'console.log(score(2));'),
        goals: [{ t: '화살표 함수를 쓴다', ok: (R, h) => h.has('ArrowFunctionExpression') > 0, no: '[[const 이름 = (빈칸) => 식;]] 모양이에요.' }, { t: '[[function]]을 쓰지 않는다', ok: (R, h) => h.has(/^Function/) === 0, no: '[[function]]이 아직 남아 있어요.' }, { t: '점수 계산은 그대로다', calls: [['score', [0], 10], ['score', [2], 8], ['score', [7], 3]] }],
        hints: ['[[const score = ]]로 시작하고, 그 뒤에 [[(ring) => ]]를 쓰세요.', '[[const score = (ring) => 10 - ring;]]'],
        answer: js('const score = (ring) => 10 - ring;', '', 'console.log(score(0));', 'console.log(score(2));')
      },
      {
        kind: 'fix', title: '함수 안에 갇힌 점수',
        text: ['함수 안에서 만든 상자는 바깥에서 보이지 않아요. 이렇게 상자가 보이는 범위를 **스코프**라고 해요.', '함수가 점수를 돌려주게 해서, 바깥에서 10이 출력되게 고쳐 보세요.'],
        code: js('const shoot = () => {', '  const point = 10;', '};', '', 'shoot();', 'console.log(point);'),
        goals: [{ t: '[[shoot()]]이 10을 돌려준다', calls: [['shoot', [], 10]] }, { t: '10이 출력된다', ok: (R, h) => h.last === 10 || `지금은 ${World.be(h.last)}.` }],
        hints: ['함수 안에 [[return point;]]를 넣으면 점수가 밖으로 나와요.', '밖에서는 돌려받은 값을 출력해요. [[console.log(shoot());]]'],
        answer: js('const shoot = () => {', '  const point = 10;', '  return point;', '};', '', 'console.log(shoot());'),
        after: '안에서 만든 상자가 밖으로 새지 않으니, 함수마다 같은 이름을 써도 서로 부딪치지 않아요.'
      }
    ]
  },
  {
    id: 'f22', zone: 3, name: '음악실', topic: '4구역 마감', boss: true, room: 'music', cards: ['work3'], who: ['penguin', '박자'], music: true,
    chips: ['play("|");', 'function |() {\n  \n}', 'for (let i = 0; i < |; i++) {\n  \n}', '"도"', '"미"', '"솔"', '"높은도"', '"쉼"'],
    see: S => ({ notes: S.events.filter(e => e.name === 'play').map(e => e.args[0]).slice(0, 64) }),
    quiz: r => { const n = r.int(2, 4); return { code: js('function beat(n) {', '  for (let i = 0; i < n; i++) {', '    console.log("쿵");', '  }', '  console.log("짝");', '}', `beat(${n});`), wrong: [Array(n).fill('쿵\n짝').join('\n'), '쿵\n짝', Array(n + 1).fill('쿵').join('\n') + '\n짝'] }; },
    steps: [
      {
        kind: 'run', title: '이미 있는 함수 쓰기',
        text: ['[[play]]는 이 방에 미리 만들어 둔 함수예요. 음 이름을 넣으면 소리가 나요. 속이 어떻게 생겼는지 몰라도 쓸 수 있는 것, 그게 함수의 좋은 점이에요.', '쓸 수 있는 음: 도, 레, 미, 파, 솔, 라, 시, 높은도, 쉼'],
        code: js('play("도");', 'play("미");', 'play("솔");', 'play("높은도");')
      },
      {
        kind: 'code', title: '되풀이 연주',
        text: ['음 하나를 여러 번 치는 [[repeat(note, times)]]를 완성해 주세요. [[repeat("솔", 4)]]라고 부르면 솔이 네 번 나야 해요.'],
        code: js('function repeat(note, times) {', '  ', '}', '', 'repeat("솔", 4);'),
        goals: [{ t: '넣은 음이 횟수만큼 나온다', calls: [['repeat', ['솔', 4], ['솔', '솔', '솔', '솔']], ['repeat', ['도', 2], ['도', '도']]], plays: true }],
        hints: ['함수 안에서 for로 [[times]]번 돌면서 [[play(note)]]를 부르세요. [[note]]는 상자 이름이니까 따옴표를 쓰지 않아요.'],
        answer: js('function repeat(note, times) {', '  for (let i = 0; i < times; i++) {', '    play(note);', '  }', '}', '', 'repeat("솔", 4);')
      },
      {
        kind: 'code', title: '내 멜로디', keep: true,
        text: ['나만의 곡을 만들어 봐요. 함수를 직접 만들어 두 번 이상 부르고, 음을 여덟 개 이상 연주하세요.', '이 곡은 탑에 남아서 언제든 다시 들을 수 있어요.'],
        code: js('function melody() {', '  play("도");', '  play("미");', '}', '', 'melody();'),
        goals: [{ t: '내가 만든 함수를 두 번 이상 부른다', ok: R => Object.values(R.fnCalls).reduce((a, b) => a + b, 0) >= 2, no: '[[melody();]]를 한 번 더 부르거나, 다른 함수도 만들어 보세요.' }, { t: '음이 8개에서 64개 사이다', ok: R => R.events.length >= 8 && R.events.length <= 64 || `지금은 ${R.events.length}개예요.` }],
        hints: ['[[melody]] 안에 음을 더 넣거나, 여러 번 불러 보세요.', '빈칸을 만들면 더 재밌어요. [[function riff(a, b) { play(a); play(b); play(a); }]]'],
        answer: js('function riff(a, b) {', '  play(a);', '  play(b);', '  play(a);', '  play("쉼");', '}', '', 'riff("도", "미");', 'riff("파", "라");', 'riff("솔", "시");', 'play("높은도");'),
        after: '같은 함수에 다른 값을 넣어 부르는 것만으로 곡이 만들어졌어요.'
      }
    ]
  },

  /* ───────────── 5구역 창고 ───────────── */
  {
    id: 'f23', zone: 4, name: '사물함', topic: '배열', room: 'lockers', cards: ['array', 'length'], who: ['dog', '콩이'],
    chips: ['[|]', 'box[|]', 'box.length', '"|", ', ' - 1', 'console.log(|);'],
    see: S => { const b = S.v('box'); return { items: Array.isArray(b) ? b.slice(0, 8).map(String) : [], out: S.outs[S.outs.length - 1] || '' }; },
    quiz: r => { const a = r.mix(['귤', '감', '배', '자두', '앵두']).slice(0, 4), i = r.int(0, 3); return { code: js(`const a = [${a.map(x => `"${x}"`).join(', ')}];`, `console.log(a[${i}]);`), wrong: [a[(i + 3) % 4], a[(i + 1) % 4], 'undefined'] }; },
    steps: [
      {
        kind: 'run', title: '한 줄로 늘어선 칸',
        text: ['**배열**은 값을 여러 개 담는 긴 상자예요. 칸마다 번호가 있고, 번호는 **0부터** 세요.'],
        code: js('const box = ["모자", "장갑", "열쇠"];', 'console.log(box[0]);', 'console.log(box[2]);')
      },
      {
        kind: 'predict', title: '없는 칸 열기',
        text: ['세 칸짜리 사물함에서 [[box[3]]]을 열었어요.'],
        code: js('const box = ["모자", "장갑", "열쇠"];', 'console.log(box[3]);'), options: ['열쇠', 'undefined', '에러'], pick: 1,
        why: '세 칸이면 번호는 0, 1, 2까지예요. 3번 칸은 없어서 [[undefined]]가 나와요.'
      },
      {
        kind: 'code', title: '칸 바꾸고, 마지막 칸 열기',
        text: ['[[box[1] = "사과"]]처럼 칸 하나만 바꿀 수 있어요. [[box.length]]는 칸의 개수예요.', '1번 칸을 [[사과]]로 바꾸고, [[length]]를 써서 마지막 칸을 출력해 보세요.'],
        code: js('const box = ["모자", "장갑", "열쇠", "책"];', ''),
        goals: [{ t: '1번 칸이 사과다', ok: R => Array.isArray(R.vars.box) && R.vars.box[1] === '사과' || `지금 1번 칸은 ${World.be((R.vars.box || [])[1])}.` }, { t: '[[length]]를 쓴다', ok: R => /\.length/.test(R.src), no: '칸이 몇 개든 통하게 [[box.length]]를 써 보세요.' }, { t: '마지막 칸 [[책]]이 출력된다', ok: (R, h) => h.outs[h.outs.length - 1] === '책' || (h.outs[h.outs.length - 1] === 'undefined' ? '칸이 4개면 마지막 번호는 3이에요.' : '마지막 칸을 출력해 보세요.') }],
        hints: ['마지막 번호는 개수보다 1 작아요.', '[[console.log(box[box.length - 1]);]]'],
        answer: js('const box = ["모자", "장갑", "열쇠", "책"];', 'box[1] = "사과";', 'console.log(box[box.length - 1]);')
      },
      {
        kind: 'code', title: '내 사물함 채우기', keep: true,
        text: ['[[box]]에 물건을 네 개에서 여덟 개까지 담고, 모두 몇 개인지 출력하세요.', '그림이 있는 물건: 모자, 장갑, 열쇠, 책, 사과, 물고기, 별, 공, 우산, 화분. 다른 물건은 선물 상자로 보여요.'],
        code: '',
        goals: [{ t: '[[box]]에 4개에서 8개가 담긴다', ok: R => Array.isArray(R.vars.box) && R.vars.box.length >= 4 && R.vars.box.length <= 8 || (Array.isArray(R.vars.box) ? `지금은 ${R.vars.box.length}개예요.` : '[[const box = [ ];]]로 시작해 보세요.') }, { t: '[[length]]로 개수를 출력한다', ok: (R, h) => /\.length/.test(R.src) && Array.isArray(R.vars.box) && h.outs.some(t => t.includes(String(R.vars.box.length))), no: '[[console.log(box.length);]]를 써 보세요.' }],
        hints: ['대괄호 안에 따옴표로 감싼 이름을 쉼표로 나눠 쓰세요.'],
        answer: js('const box = ["별", "사과", "물고기", "책", "열쇠", "우산"];', 'console.log(box.length);')
      }
    ]
  },
  {
    id: 'f24', zone: 4, name: '정류장', topic: '넣고 꺼내기', room: 'queue', cards: ['push', 'forof'], who: null,
    chips: ['line.push("|");', 'for (const name of line) {\n  |\n}', '`', '${|}', '+=', 'console.log(|);'],
    see: S => { const b = S.v('line'); return { line: Array.isArray(b) ? b.slice(0, 7).map(String) : [], said: S.outs[S.outs.length - 1] || '' }; },
    quiz: r => { const a = r.int(1, 5), b = r.int(6, 9); return { code: js(`const a = [${a}];`, `a.push(${b});`, `a.push(${a + 1});`, 'a.shift();', 'console.log(a);'), wrong: [`[${a}, ${b}]`, `[${a}, ${b}, ${a + 1}]`, `[${a + 1}, ${b}]`] }; },
    steps: [
      {
        kind: 'run', title: '줄 서기',
        text: ['[[push]]는 배열 맨 뒤에 값을 넣고, [[shift]]는 맨 앞 값을 꺼내요. 줄 서기와 똑같죠.'],
        code: js('const line = ["토끼", "곰"];', 'line.push("펭귄");', 'console.log(line);', 'line.shift();', 'console.log(line);')
      },
      {
        kind: 'predict', title: '하나씩 꺼내기',
        text: ['배열에 든 값을 차례로 꺼낼 때는 [[for...of]]가 편해요. 돌 때마다 다음 값이 [[name]]에 담겨요.'],
        code: js('const line = ["토끼", "곰", "펭귄"];', 'for (const name of line) {', '  console.log(`${name} 타세요`);', '}'), options: ['토끼 타세요\n곰 타세요\n펭귄 타세요', '토끼, 곰, 펭귄 타세요', '0 타세요\n1 타세요\n2 타세요'], pick: 0,
        why: '번호가 아니라 값이 바로 담겨요. 그래서 [[line[0]]]처럼 꺼낼 필요가 없어요.'
      },
      {
        kind: 'code', title: '요금 모으기',
        text: ['[[fares]]에 든 요금을 모두 더해서 [[sum]]에 담고 출력하세요. 14층 저금통에서 쓴 방법을 떠올려 보세요.'],
        code: js('const fares = [1500, 800, 1500, 400];', 'let sum = 0;', ''),
        goals: [{ t: '4200이 출력된다', ok: (R, h) => h.last === 4200 || h.outs.includes('4200') || `지금은 ${World.be(h.last)}.` }, { t: '요금이 바뀌어도 맞게 더한다', ok: (R, h) => h.rerun({ fares: [100, 200, 300] }).vars.sum === 600, no: '숫자를 직접 쓰지 말고 [[fares]]에서 하나씩 꺼내 더해 보세요.' }],
        hints: ['[[for (const fare of fares) { … }]] 안에서 더하세요.', '[[sum += fare;]]'],
        answer: js('const fares = [1500, 800, 1500, 400];', 'let sum = 0;', 'for (const fare of fares) {', '  sum += fare;', '}', 'console.log(sum);')
      },
      {
        kind: 'code', title: '내 정류장', keep: true,
        text: ['빈 줄에서 시작해요. [[push]]로 손님을 세 명 이상 세우고, for...of로 한 명씩 인사해 주세요.', '그림이 있는 손님: 토끼, 곰, 펭귄, 고양이, 여우, 개구리, 병아리, 강아지, 오리, 돼지'],
        code: js('const line = [];', ''),
        goals: [{ t: '[[push]]로 세 명 이상 세운다', ok: R => Array.isArray(R.vars.line) && R.vars.line.length >= 3 && /\.push\(/.test(R.src) || `지금은 ${(R.vars.line || []).length}명이에요.` }, { t: 'for...of로 한 명씩 인사한다', ok: (R, h) => h.has('ForOfStatement') > 0 && R.vars.line.every(n => h.outs.some(t => t.includes(String(n)))), no: '[[for (const name of line)]] 안에서 이름이 들어간 인사를 출력해 보세요.' }],
        hints: ['[[line.push("토끼");]]를 손님 수만큼 쓰세요.', '인사는 [[console.log(`${name}님 안녕하세요`);]]'],
        answer: js('const line = [];', 'line.push("병아리");', 'line.push("강아지");', 'line.push("개구리");', 'line.push("여우");', 'for (const name of line) {', '  console.log(`${name}님 안녕하세요`);', '}')
      }
    ]
  },
  {
    id: 'f25', zone: 4, name: '주민 등록', topic: '객체', room: 'resident', cards: ['object'], who: null,
    chips: ['{\n  name: "|"\n}', 'color: "|",', 'hobby: "|"', 'me.', '`', '${|}', 'console.log(`|`);'],
    see: S => { const o = S.v('me') || S.v('cat'); return o && typeof o === 'object' ? { name: String(o.name ?? ''), color: World.color(o.color) || '', hobby: String(o.hobby ?? ''), age: o.age ?? null } : {}; },
    quiz: r => { const a = r.int(2, 8); return { code: js(`const p = { name: "콩", age: ${a} };`, 'p.age += 1;', 'console.log(p.age);'), wrong: [String(a), '콩', '에러', 'undefined'].slice(0, 3) }; },
    steps: [
      {
        kind: 'run', title: '이름 붙은 칸',
        text: ['배열은 번호로 꺼내고, **객체**는 이름으로 꺼내요. 한 주민의 정보를 한 덩어리로 묶을 때 좋아요.'],
        code: js('const cat = {', '  name: "보리",', '  age: 3,', '  color: "노랑"', '};', 'console.log(cat.name);', 'console.log(cat.age);')
      },
      {
        kind: 'predict', title: 'const인데 바뀔까요?',
        text: ['[[cat]]은 const로 만들었어요. 그런데 안쪽 값을 바꾸면 어떻게 될까요?'],
        code: js('const cat = { name: "보리", age: 3 };', 'cat.age += 1;', 'console.log(cat.age);'), options: ['3', '4', '에러'], pick: 1,
        why: 'const는 상자를 통째로 바꾸는 것만 막아요. 객체 안쪽 칸은 바꿀 수 있어요. 배열도 똑같아요.'
      },
      {
        kind: 'code', title: '칸 추가하고 소개하기',
        text: ['점을 찍고 새 이름에 값을 담으면 칸이 늘어나요.', '[[cat]]에 [[hobby]] 칸을 만들어 취미를 넣고, 이름과 취미가 들어간 소개를 출력해 보세요.'],
        code: js('const cat = { name: "보리", age: 3 };', ''),
        goals: [{ t: '[[cat.hobby]]에 취미가 담긴다', ok: R => R.vars.cat && isText(R.vars.cat.hobby), no: '[[cat.hobby = "낮잠";]]처럼 써 보세요.' }, { t: '소개에 이름과 취미가 나온다', ok: (R, h) => { const t = h.outs.join(' '); return R.vars.cat && t.includes(R.vars.cat.name) && t.includes(R.vars.cat.hobby); }, no: '[[${cat.name}]]과 [[${cat.hobby}]]를 문장에 끼워 넣어 보세요.' }],
        hints: ['먼저 [[cat.hobby = "낮잠";]]', '[[console.log(`${cat.name}의 취미는 ${cat.hobby}`);]]'],
        answer: js('const cat = { name: "보리", age: 3 };', 'cat.hobby = "낮잠";', 'console.log(`${cat.name}의 취미는 ${cat.hobby}`);')
      },
      {
        kind: 'code', title: '새 주민 등록하기', keep: true,
        text: ['이 탑에 살 주민을 만들어 주세요. [[me]]라는 객체에 [[name]], [[color]], [[hobby]]를 꼭 넣고, 소개도 출력해요.', '등록한 주민은 정말로 이 층에 살게 돼요. 색은 3층 벽 색과 같은 이름을 쓰면 돼요.'],
        code: js('const me = {', '  ', '};', ''),
        goals: [{ t: '[[name]], [[color]], [[hobby]]가 모두 있다', ok: R => { const o = R.vars.me || {}, miss = ['name', 'color', 'hobby'].filter(k => !isText(o[k])); return !miss.length || `아직 없는 칸: ${miss.map(k => `[[${k}]]`).join(' ')}`; } }, { t: '[[color]]가 칠할 수 있는 색이다', ok: (R, h) => !!h.color((R.vars.me || {}).color), no: '민트, 하늘, 분홍, 노랑, 주황, 빨강, 초록, 파랑, 보라, 검정, 하양 가운데 골라 주세요.' }, { t: '소개에 이름이 나온다', ok: (R, h) => R.vars.me && isText(R.vars.me.name) && h.outs.join(' ').includes(R.vars.me.name), no: '[[${me.name}]]이 들어간 문장을 출력해 보세요.' }],
        hints: ['칸마다 [[이름: 값]] 모양으로 쓰고, 사이에 쉼표를 넣어요.', js('[[const me = { name: "모카", color: "갈색", hobby: "산책" };]]')],
        answer: js('const me = {', '  name: "모카",', '  color: "하늘",', '  hobby: "산책"', '};', 'console.log(`${me.name}입니다. 취미는 ${me.hobby}!`);')
      }
    ]
  },
  {
    id: 'f26', zone: 4, name: '컨베이어 벨트', topic: '바꾸고 골라내기', room: 'belt', cards: ['map', 'filter'], who: ['duck', '덕배'],
    chips: ['.map((n) => |)', '.filter((n) => |)', '=>', '<=', 'const ', 'console.log(|);'],
    see: S => { const pick = n => { const v = S.v(n); return Array.isArray(v) ? v.slice(0, 6).map(x => x && typeof x === 'object' ? String(x.name ?? '') : String(x)) : null; }; return { a: pick('nums') || pick('prices') || pick('items') || [], b: pick('big') || pick('packed') || pick('names') || [] }; },
    quiz: r => { const a = [r.int(1, 4), r.int(5, 9), r.int(1, 4), r.int(5, 9)]; return r.int(0, 1) ? { code: js(`const a = [${a.join(', ')}];`, 'console.log(a.filter((n) => n > 4));'), wrong: [`[${a.filter(n => n <= 4).join(', ')}]`, '[false, true, false, true]', `[${a.join(', ')}]`] } : { code: js(`const a = [${a.slice(0, 3).join(', ')}];`, 'console.log(a.map((n) => n + 1));'), wrong: [`[${a.slice(0, 3).join(', ')}]`, `[${a.slice(0, 3).join(', ')}, 1]`, String(a[0] + 1)] }; },
    steps: [
      {
        kind: 'run', title: '모두 바꾸기 map',
        text: ['[[map]]은 배열의 값을 하나씩 함수에 넣고, 나온 결과로 **새 배열**을 만들어요. 벨트 위에서 기계를 통과하는 것과 같아요.'],
        code: js('const nums = [1, 2, 3, 4];', 'const big = nums.map((n) => n * 10);', 'console.log(big);')
      },
      {
        kind: 'predict', title: '골라내기 filter',
        text: ['[[filter]]는 함수가 true를 돌려준 값만 통과시켜요.'],
        code: js('const nums = [5, 12, 8, 20];', 'const big = nums.filter((n) => n >= 10);', 'console.log(big);'), options: ['[12, 20]', '[5, 8]', '[false, true, false, true]'], pick: 0,
        why: '10 이상이라는 질문에 true가 나온 12와 20만 남아요. 원래 배열은 그대로예요.'
      },
      {
        kind: 'code', title: '포장비 더하기',
        text: ['모든 가격에 포장비 500원을 더한 새 배열 [[packed]]를 만들어 출력하세요.'],
        code: js('const prices = [1000, 2500, 4000];', ''),
        goals: [{ t: '[[map]]을 쓴다', ok: R => /\.map\(/.test(R.src), no: '[[prices.map( )]]으로 시작해 보세요.' }, { t: '[[packed]]가 [[[1500, 3000, 4500]]]이다', ok: R => JSON.stringify(R.vars.packed) === '[1500,3000,4500]' || `지금은 [[${Engine.fmt(R.vars.packed, false)}]]` }, { t: '배열이 출력된다', ok: (R, h) => h.outs.length > 0, no: '[[console.log(packed);]]' }],
        hints: ['가격 하나를 [[p]]라고 하면, 새 가격은 [[p + 500]]이에요.', '[[const packed = prices.map((p) => p + 500);]]'],
        answer: js('const prices = [1000, 2500, 4000];', 'const packed = prices.map((p) => p + 500);', 'console.log(packed);')
      },
      {
        kind: 'code', title: '싼 물건 이름만', keep: true,
        text: ['객체가 든 배열도 똑같이 다뤄요. 2000원 이하인 물건만 고른 다음, **이름만** 모은 배열 [[names]]를 만들어 출력하세요.', 'filter 바로 뒤에 점을 찍고 map을 이어 쓸 수 있어요.'],
        code: js('const items = [', '  { name: "연필", price: 500 },', '  { name: "가방", price: 32000 },', '  { name: "지우개", price: 300 },', '  { name: "공책", price: 2000 }', '];', ''),
        goals: [{ t: '[[filter]]와 [[map]]을 쓴다', ok: R => /\.filter\(/.test(R.src) && /\.map\(/.test(R.src), no: '먼저 골라내고, 그다음 이름으로 바꿔요.' }, { t: '[[names]]가 연필, 지우개, 공책이다', ok: R => JSON.stringify(R.vars.names) === '["연필","지우개","공책"]' || `지금은 [[${Engine.fmt(R.vars.names, false)}]]` }, { t: '배열이 출력된다', ok: (R, h) => h.outs.length > 0, no: '[[console.log(names);]]' }],
        hints: ['고르는 조건은 [[(it) => it.price <= 2000]], 바꾸는 규칙은 [[(it) => it.name]]이에요.', '[[items.filter( … ).map( … )]]처럼 이어 쓰세요.'],
        answer: js('const items = [', '  { name: "연필", price: 500 },', '  { name: "가방", price: 32000 },', '  { name: "지우개", price: 300 },', '  { name: "공책", price: 2000 }', '];', 'const names = items.filter((it) => it.price <= 2000).map((it) => it.name);', 'console.log(names);')
      }
    ]
  },
  {
    id: 'f27', zone: 4, name: '뽑기 기계', topic: '5구역 마감', boss: true, room: 'gacha', cards: ['random', 'floor'], who: ['cat', '대박'],
    chips: ['Math.random()', 'Math.floor(|)', 'prizes.length', 'prizes[|]', 'return ', '<'],
    see: S => { const r = S.v('result') ?? S.v('pick') ?? null; const o = r && typeof r === 'object' ? r : null; const last = S.outs[S.outs.length - 1] || ''; return { prize: o ? String(o.name ?? '') : typeof r === 'string' ? r : last, rare: o ? !!o.rare : /전설/.test(last) }; },
    quiz: r => { const n = r.int(3, 9); return { code: js(`const n = Math.floor(0.99 * ${n});`, 'console.log(n);'), wrong: [String(n), '0', String((0.99 * n).toFixed(2)), '1'].filter((x, i, l) => x !== String(Math.floor(0.99 * n)) && l.indexOf(x) === i) }; },
    steps: [
      {
        kind: 'run', title: '무작위 수', again: 3,
        text: ['[[Math.random()]]은 0 이상 1 미만의 수를 무작위로 돌려줘요.', '3을 곱하면 0 이상 3 미만이 되고, [[Math.floor]]로 소수점 아래를 버리면 0, 1, 2 중 하나가 돼요. 세 번 실행해 보세요.'],
        code: js('const n = Math.floor(Math.random() * 3);', 'console.log(n);')
      },
      {
        kind: 'code', title: '캡슐 하나 뽑기',
        text: ['배열에서 무작위로 하나를 골라 [[pick]]에 담고 출력하세요. 번호를 무작위로 정하면 돼요.', '상품이 늘어나도 잘 돌아가게 [[prizes.length]]를 쓰세요.'],
        code: js('const prizes = ["별", "공", "열쇠", "모자"];', ''),
        goals: [
          { t: '상품 네 개가 모두 나올 수 있다', ok: (R, h) => { const got = [0, 0.3, 0.6, 0.99].map(v => h.rerun({}, { random: () => v }).vars.pick); return got.join() === '별,공,열쇠,모자' || (got.includes(undefined) ? '가끔 없는 칸을 열어서 [[undefined]]가 나와요.' : '늘 같은 상품만 나오지 않는지 확인해 보세요.'); } },
          { t: '상품 개수가 바뀌어도 잘 돌아간다', ok: (R, h) => h.rerun({ prizes: ['a', 'b'] }, { random: () => 0.99 }).vars.pick === 'b', no: '숫자 4 대신 [[prizes.length]]를 써 보세요.' },
          { t: '뽑은 상품이 출력된다', ok: (R, h) => h.outs.length > 0, no: '[[console.log(pick);]]' }
        ],
        hints: ['번호부터 만들어요. [[Math.floor(Math.random() * prizes.length)]]', '그 번호로 칸을 열어요. [[const pick = prizes[번호];]]'],
        answer: js('const prizes = ["별", "공", "열쇠", "모자"];', 'const i = Math.floor(Math.random() * prizes.length);', 'const pick = prizes[i];', 'console.log(pick);')
      },
      {
        kind: 'code', title: '10% 확률의 전설',
        text: ['확률은 비교로 만들어요. [[Math.random() < 0.1]]은 열 번에 한 번꼴로 true가 돼요.', '[[draw()]]를 완성하세요. 10% 확률로 [[전설]], 아니면 [[일반]]을 돌려줘야 해요.'],
        code: js('function draw() {', '  ', '}', '', 'console.log(draw());'),
        goals: [{ t: '10% 확률로 전설이 나온다', ok: (R, h) => { const f = v => h.rerun({}, { random: () => v }).texts[0]; return f(0.05) === '전설' && f(0.5) === '일반' && f(0.11) === '일반' || (f(0.05) === '일반' && f(0.5) === '전설' ? '확률이 거꾸로 됐어요. 전설만 쏟아져요.' : '0.1보다 작을 때만 전설을 돌려주세요.'); } }],
        hints: ['함수 안에서 if로 나누고 갈래마다 return을 쓰세요.', '[[if (Math.random() < 0.1) { return "전설"; }]]'],
        answer: js('function draw() {', '  if (Math.random() < 0.1) {', '    return "전설";', '  }', '  return "일반";', '}', '', 'console.log(draw());'),
        drive: { fn: 'draw', label: '한 번 더 뽑기', say: '확률 10%를 직접 느껴 보세요.' }
      },
      {
        kind: 'code', title: '내 뽑기 기계', keep: true,
        text: ['상품을 직접 정하고 기계를 완성하세요. 상품은 [[name]]과 [[rare]] 칸이 있는 객체예요. 세 개 이상 넣어 주세요.', '[[draw()]]는 상품 하나를 무작위로 돌려줘요. 완성하면 손잡이를 돌릴 수 있어요.'],
        code: js('const prizes = [', '  { name: "구리 나사", rare: false },', '  { name: "황금 망치", rare: true }', '];', '', 'function draw() {', '  ', '}', '', 'const result = draw();', 'console.log(result.name);'),
        goals: [
          { t: '상품이 세 개 이상이다', ok: R => Array.isArray(R.vars.prizes) && R.vars.prizes.length >= 3 && R.vars.prizes.every(p => p && isText(p.name)) || `지금은 ${(R.vars.prizes || []).length}개예요. 쉼표로 이어서 더 넣어 보세요.` },
          { t: '[[draw()]]가 모든 상품을 골고루 뽑는다', ok: (R, h) => { const n = R.vars.prizes.length, got = new Set(); for (let i = 0; i < n * 8; i++) { const r = h.rerun({}, { random: () => (i + 0.5) / (n * 8) }); const p = r.vars.result; if (!p || !p.name) return '가끔 상품이 아닌 값을 돌려줘요.'; got.add(p.name); } return got.size >= new Set(R.vars.prizes.map(p => p.name)).size || '절대 나오지 않는 상품이 있어요.'; } },
          { t: '뽑은 상품의 이름이 출력된다', ok: (R, h) => h.outs.length > 0 && R.vars.prizes.some(p => p.name === h.outs[0]), no: '마지막 두 줄은 그대로 두세요.' }
        ],
        hints: ['앞에서 만든 번호 뽑기를 [[draw]] 안에 넣고, 그 칸을 return 하세요.', '[[return prizes[Math.floor(Math.random() * prizes.length)];]]'],
        answer: js('const prizes = [', '  { name: "구리 나사", rare: false },', '  { name: "은빛 벽돌", rare: false },', '  { name: "비버 스티커", rare: false },', '  { name: "황금 망치", rare: true }', '];', '', 'function draw() {', '  const i = Math.floor(Math.random() * prizes.length);', '  return prizes[i];', '}', '', 'const result = draw();', 'console.log(result.name);'),
        drive: { fn: 'draw', label: '손잡이 돌리기', say: '돌릴 때마다 여러분이 만든 함수가 실행돼요.' },
        after: '게임 속 뽑기가 이렇게 돌아가요. 배열, 객체, 함수, 무작위 수를 모두 써서 직접 만들었어요.'
      }
    ]
  },

  /* ───────────── 6구역 옥상 ───────────── */
  {
    id: 'f28', zone: 5, name: '초인종', topic: '누르면 실행', room: 'bell', cards: ['query', 'listen', 'textc'], who: ['dog', '멍멍'],
    chips: ['document.querySelector("#|")', '.addEventListener("click", () => {\n  |\n});', '.textContent = ', 'count += 1;', '`', '${|}'],
    see: S => ({ sign: S.dom ? S.dom.sign ?? '' : '', rings: S.outs.length, lit: S.outs.length > 0 }),
    quiz: () => ({ code: js('console.log("1");', 'setTimeout(() => {', '  console.log("2");', '}, 500);', 'console.log("3");'), wrong: ['1\n2\n3', '2\n1\n3', '1\n3'] }),
    steps: [
      {
        kind: 'run', title: '기다리는 코드', dom: { bell: { tag: 'button', text: '초인종' } },
        text: ['지금까지의 코드는 한 번 쭉 실행되고 끝났어요. 이번 코드는 **기다려요**. 누가 초인종을 누르면 그때 함수가 실행돼요.', '실행한 다음, 화면에 있는 초인종을 눌러 보세요.'],
        parts: [['document.querySelector("#bell")', '화면에서 bell을 찾아'], ['.addEventListener("click", …)', '눌리면 이 함수를 실행해']],
        code: js('const bell = document.querySelector("#bell");', '', 'bell.addEventListener("click", () => {', '  console.log("딩동");', '});'),
        live: { t: '초인종을 누르면 [[딩동]]이 나온다', ok: R => R.outs.some(o => o.text === '딩동') }
      },
      {
        kind: 'code', title: '화면의 글자 바꾸기', keep: () => ({ sign: '3번', rings: 3, lit: true }), dom: { bell: { tag: 'button', text: '초인종' }, sign: { tag: 'p', text: '0번' } },
        text: ['[[textContent]]에 값을 담으면 화면의 글자가 바뀌어요.', '초인종을 누를 때마다 [[#sign]]에 누른 횟수가 [[1번]], [[2번]]처럼 보이게 해 주세요.'],
        code: js('const bell = document.querySelector("#bell");', 'const sign = document.querySelector("#sign");', 'let count = 0;', '', 'bell.addEventListener("click", () => {', '  ', '});'),
        goals: [{ t: '한 번 누르면 [[1번]]이 보인다', ok: (R, h) => { const t = h.sim().click('#bell').text('#sign'); return t === '1번' || `한 번 눌렀더니 ${World.seen(t)}.`; } }, { t: '세 번 누르면 [[3번]]이 보인다', ok: (R, h) => { const t = h.sim().click('#bell', 3).text('#sign'); return t === '3번' || `세 번 눌렀더니 ${World.seen(t)}.`; } }],
        hints: ['함수 안에서 할 일은 두 가지예요. 세기, 보여 주기.', '[[count += 1;]] 다음 줄에 [[sign.textContent = `${count}번`;]]'],
        answer: js('const bell = document.querySelector("#bell");', 'const sign = document.querySelector("#sign");', 'let count = 0;', '', 'bell.addEventListener("click", () => {', '  count += 1;', '  sign.textContent = `${count}번`;', '});'),
        after: '통과한 다음에도 초인종은 계속 눌러 볼 수 있어요.'
      },
      {
        kind: 'fix', title: '누르지도 않았는데 울려요', dom: { bell: { tag: 'button', text: '초인종' } },
        text: ['실행하자마자 울리고, 정작 누르면 조용해요. 함수를 **건네주는 것**과 **부르는 것**은 달라요.'],
        code: js('const bell = document.querySelector("#bell");', '', 'function ring() {', '  console.log("딩동");', '}', '', 'bell.addEventListener("click", ring());'),
        goals: [{ t: '실행만 했을 때는 조용하다', ok: (R, h) => h.sim().outs.length === 0, no: '누르지 않았는데 벌써 울렸어요.' }, { t: '누를 때마다 [[딩동]]이 나온다', ok: (R, h) => h.sim().click('#bell', 2).outs.join() === '딩동,딩동', no: '눌러도 조용해요.' }],
        hints: ['[[ring()]]은 ‘지금 당장 실행해’라는 뜻이에요. 나중에 실행할 함수는 이름만 건네주면 돼요.'],
        answer: js('const bell = document.querySelector("#bell");', '', 'function ring() {', '  console.log("딩동");', '}', '', 'bell.addEventListener("click", ring);')
      }
    ]
  },
  {
    id: 'f29', zone: 5, name: '발사 시계', topic: '시간이 지나면 실행', room: 'rocket', cards: ['timeout', 'interval'], who: ['chick', '우주'],
    chips: ['setInterval(() => {\n  |\n}, 1000);', 'clearInterval(timer);', 'n -= 1;', 'clock.textContent = ', 'if (|) {\n  \n}', '==='],
    see: S => ({ clock: S.dom ? S.dom.clock ?? '' : '', go: S.outs.some(t => t.includes('발사')), fire: S.outs.some(t => t.includes('점화!') || t.includes('발사')) }),
    quiz: r => { const [a, b, c] = r.mix(['북', '종', '징']); return { code: js(`setTimeout(() => {`, `  console.log("${a}");`, '}, 1000);', `console.log("${b}");`, `console.log("${c}");`), wrong: [`${a}\n${b}\n${c}`, `${b}\n${a}\n${c}`, `${b}\n${c}`] }; },
    steps: [
      {
        kind: 'run', title: '조금 있다가 실행하기',
        text: ['[[setTimeout]]은 ‘조금 있다가 한 번’ 실행해요. 시간은 1000이 1초예요.', '실행하고 1초만 기다려 보세요.'],
        code: js('console.log("점화 준비");', '', 'setTimeout(() => {', '  console.log("점화!");', '}, 1000);'),
        live: { t: '1초 뒤에 [[점화!]]가 나온다', ok: R => R.outs.some(o => o.text === '점화!') }
      },
      {
        kind: 'predict', title: '무엇이 먼저 나올까요?',
        text: ['가운데 줄에는 1초짜리 기다림이 있어요. 아래 줄도 같이 기다려 줄까요?'],
        code: js('console.log("하나");', 'setTimeout(() => {', '  console.log("둘");', '}, 1000);', 'console.log("셋");'), options: ['하나\n둘\n셋', '하나\n셋\n둘', '둘\n하나\n셋'], pick: 1,
        why: '[[setTimeout]]은 예약만 해 두고 바로 다음 줄로 넘어가요. 그래서 셋이 먼저 나와요.'
      },
      {
        kind: 'code', title: '카운트다운', keep: () => ({ clock: '0', go: true, fire: true }), dom: { clock: { tag: 'p', text: '' } },
        text: ['[[setInterval]]은 정해진 시간마다 계속 실행해요. 멈추려면 [[clearInterval(timer)]]를 불러요.', '로켓을 쏘아 올릴 카운트다운을 완성하세요.'],
        list: ['1초마다 [[n]]을 1 줄이고, [[#clock]]에 보여 주기', '[[n]]이 0이 되면 타이머를 멈추고 [[발사!]] 출력하기'],
        code: js('const clock = document.querySelector("#clock");', 'let n = 5;', 'clock.textContent = n;', '', 'const timer = setInterval(() => {', '  ', '}, 1000);'),
        goals: [{ t: '1초마다 숫자가 1씩 줄어든다', ok: (R, h) => { const a = h.sim().tick(1000).text('#clock'), b = h.sim().tick(3000).text('#clock'); return a === '4' && b === '2' || `1초 뒤에 [[${a}]], 3초 뒤에 ${World.seen(b)}. 4와 2여야 해요.`; } }, { t: '0이 되면 [[발사!]]가 한 번 나온다', ok: (R, h) => { const n = h.sim().tick(9000).outs.filter(t => t === '발사!').length; return n === 1 || (n ? `발사!가 ${n}번 나왔어요. 타이머를 멈췄나요?` : '아직 발사!가 나오지 않아요.'); } }, { t: '0에서 멈춘다', ok: (R, h) => { const t = h.sim().tick(9000).text('#clock'); return t === '0' || `9초 뒤에 ${World.seen(t)}. 0에서 멈춰야 해요.`; } }],
        hints: ['먼저 두 줄이에요. [[n -= 1;]]과 [[clock.textContent = n;]]', '그다음 [[if (n === 0) { … }]] 안에서 멈추고 출력하세요.'],
        answer: js('const clock = document.querySelector("#clock");', 'let n = 5;', 'clock.textContent = n;', '', 'const timer = setInterval(() => {', '  n -= 1;', '  clock.textContent = n;', '  if (n === 0) {', '    clearInterval(timer);', '    console.log("발사!");', '  }', '}, 1000);')
      }
    ]
  },
  {
    id: 'f30', zone: 5, name: '나의 첫 게임', topic: '모두 모아서', boss: true, room: 'game', cards: ['work4'], who: null,
    dom: { score: { tag: 'p', text: '' }, star: { tag: 'button', text: '별' }, shop: { tag: 'button', text: '망치 사기' }, message: { tag: 'p', text: '' } },
    chips: ['star.addEventListener("click", () => {\n  |\n});', 'score += ', '.textContent = ', '`', '${|}', 'function |() {\n  \n}', 'if (|) {\n  \n}', 'setInterval(() => {\n  |\n}, 1000);'],
    see: S => ({ score: S.dom ? S.dom.score ?? '' : '', msg: S.dom ? S.dom.message ?? '' : '', star: S.dom ? S.dom.star ?? '' : '', done: S.dom ? /완공/.test(S.dom.message || '') : false }),
    quiz: r => { const a = r.int(8, 15); return { code: js(`let star = ${a};`, 'const price = 10;', 'if (star >= price) {', '  star -= price;', '}', 'console.log(star);'), wrong: [String(a), String(a - 10 + 10), String(Math.abs(10 - a) + 1), '10', '0'].filter((x, i, l) => x !== String(a >= 10 ? a - 10 : a) && l.indexOf(x) === i) }; },
    steps: [
      {
        kind: 'code', title: '누르면 별이 쌓인다',
        text: ['마지막 층이에요. 여기서는 게임 하나를 여섯 걸음으로 나눠서 쌓아 올려요. 걸음마다 여러분이 쓴 코드가 그대로 이어져요.', '[[#star]]를 누르면 [[score]]가 1씩 늘고, [[#score]]에 [[별 1개]]처럼 보이게 하세요.'],
        code: js('const star = document.querySelector("#star");', 'const scoreText = document.querySelector("#score");', 'let score = 0;', ''),
        goals: [{ t: '한 번 누르면 [[별 1개]]', ok: (R, h) => { const t = h.sim().click('#star').text('#score'); return t === '별 1개' || `지금은 ${World.seen(t)}.`; } }, { t: '세 번 누르면 [[별 3개]]', ok: (R, h) => { const t = h.sim().click('#star', 3).text('#score'); return t === '별 3개' || `지금은 ${World.seen(t)}.`; } }],
        hints: ['28층 초인종과 똑같아요. 이름만 달라요.', '[[star.addEventListener("click", () => { … });]] 안에서 더하고 보여 주세요.'],
        answer: js('const star = document.querySelector("#star");', 'const scoreText = document.querySelector("#score");', 'let score = 0;', '', 'star.addEventListener("click", () => {', '  score += 1;', '  scoreText.textContent = `별 ${score}개`;', '});')
      },
      {
        kind: 'code', title: '그리는 일은 함수 하나로', prev: true,
        text: ['앞으로 점수가 바뀌는 곳이 여러 군데 생겨요. 화면을 다시 그리는 일을 [[draw()]] 함수로 빼 두면 편해요.', '점수가 바뀔 때마다 [[draw()]]를 부르고, 시작하자마자 [[별 0개]]도 보이게 하세요.'],
        goals: [{ t: '[[draw]] 함수가 있다', ok: R => typeof R.vars.draw === 'function', no: '[[function draw() { … }]]를 만들어 보세요.' }, { t: '시작하면 [[별 0개]]가 보인다', ok: (R, h) => h.sim().text('#score') === '별 0개', no: '코드 맨 끝에서 [[draw();]]를 한 번 불러 주세요.' }, { t: '두 번 누르면 [[별 2개]]', ok: (R, h) => { const t = h.sim().click('#star', 2).text('#score'); return t === '별 2개' || `지금은 ${World.seen(t)}.`; } }],
        hints: ['[[scoreText.textContent = …]] 줄을 [[draw]] 함수 안으로 옮기세요.', '누를 때 실행되는 함수에서는 [[score += 1;]] 다음에 [[draw();]]를 불러요.'],
        answer: js('const star = document.querySelector("#star");', 'const scoreText = document.querySelector("#score");', 'let score = 0;', '', 'function draw() {', '  scoreText.textContent = `별 ${score}개`;', '}', '', 'star.addEventListener("click", () => {', '  score += 1;', '  draw();', '});', '', 'draw();')
      },
      {
        kind: 'code', title: '망치 가게', prev: true,
        text: ['힘 [[power]]를 만들어 1로 시작해요. 이제 한 번 누르면 별이 [[power]]만큼 쌓여요.', '[[#shop]]을 누르면 별 10개를 내고 power가 1 늘어요. 별이 모자라면 아무 일도 없어야 해요.'],
        goals: [{ t: '별이 9개일 때는 사지 못한다', ok: (R, h) => { const t = h.sim().click('#star', 9).click('#shop').text('#score'); return t === '별 9개' || `9개일 때 가게를 눌렀더니 ${World.seen(t)}.`; } }, { t: '10개일 때 사면 [[별 0개]]가 된다', ok: (R, h) => { const t = h.sim().click('#star', 10).click('#shop').text('#score'); return t === '별 0개' || `지금은 ${World.seen(t)}.`; } }, { t: '산 다음에는 한 번에 2개씩 쌓인다', ok: (R, h) => { const t = h.sim().click('#star', 10).click('#shop').click('#star').text('#score'); return t === '별 2개' || `한 번 더 눌렀더니 ${World.seen(t)}.`; } }],
        hints: ['[[const shop = document.querySelector("#shop");]]와 [[let power = 1;]]부터 만드세요.', '가게를 눌렀을 때: [[if (score >= 10) { score -= 10; power += 1; draw(); }]]', '별을 눌렀을 때는 1 대신 [[power]]를 더해요.'],
        answer: js('const star = document.querySelector("#star");', 'const shop = document.querySelector("#shop");', 'const scoreText = document.querySelector("#score");', 'let score = 0;', 'let power = 1;', '', 'function draw() {', '  scoreText.textContent = `별 ${score}개`;', '}', '', 'star.addEventListener("click", () => {', '  score += power;', '  draw();', '});', '', 'shop.addEventListener("click", () => {', '  if (score >= 10) {', '    score -= 10;', '    power += 1;', '    draw();', '  }', '});', '', 'draw();')
      },
      {
        kind: 'code', title: '쉬어도 쌓이는 별', prev: true,
        text: ['1초마다 별이 1개씩 저절로 쌓이게 해 주세요. 이런 게임을 **방치형 게임**이라고 불러요.'],
        goals: [{ t: '3초가 지나면 [[별 3개]]가 된다', ok: (R, h) => { const t = h.sim().tick(3000).text('#score'); return t === '별 3개' || `3초 뒤에 ${World.seen(t)}.`; } }, { t: '누르면 여전히 쌓인다', ok: (R, h) => { const t = h.sim().tick(1000).click('#star', 2).text('#score'); return t === '별 3개' || `1초 기다리고 두 번 눌렀더니 ${World.seen(t)}.`; } }],
        hints: ['29층의 [[setInterval]]을 쓰면 돼요. 멈출 필요는 없어요.', '[[setInterval(() => { score += 1; draw(); }, 1000);]]'],
        answer: js('const star = document.querySelector("#star");', 'const shop = document.querySelector("#shop");', 'const scoreText = document.querySelector("#score");', 'let score = 0;', 'let power = 1;', '', 'function draw() {', '  scoreText.textContent = `별 ${score}개`;', '}', '', 'star.addEventListener("click", () => {', '  score += power;', '  draw();', '});', '', 'shop.addEventListener("click", () => {', '  if (score >= 10) {', '    score -= 10;', '    power += 1;', '    draw();', '  }', '});', '', 'setInterval(() => {', '  score += 1;', '  draw();', '}, 1000);', '', 'draw();')
      },
      {
        kind: 'code', title: '끝이 있는 게임', prev: true,
        text: ['별이 50개 이상 모이면 [[#message]]에 [[완공!]]이라는 말이 보이게 하세요. 뒤에 하고 싶은 말을 덧붙여도 돼요.', '[[draw()]] 안에서 확인하면 어디에서 늘어나든 놓치지 않아요.'],
        goals: [{ t: '49개까지는 조용하다', ok: (R, h) => h.sim().click('#star', 49).text('#message') === '', no: '벌써 메시지가 보여요.' }, { t: '50개가 되면 [[완공]]이 보인다', ok: (R, h) => h.sim().click('#star', 50).text('#message').includes('완공'), no: '50개를 모았는데 [[#message]]가 비어 있어요.' }],
        hints: ['[[const message = document.querySelector("#message");]]', '[[draw]] 안에 [[if (score >= 50) { message.textContent = "완공!"; }]]'],
        answer: js('const star = document.querySelector("#star");', 'const shop = document.querySelector("#shop");', 'const scoreText = document.querySelector("#score");', 'const message = document.querySelector("#message");', 'let score = 0;', 'let power = 1;', '', 'function draw() {', '  scoreText.textContent = `별 ${score}개`;', '  if (score >= 50) {', '    message.textContent = "완공!";', '  }', '}', '', 'star.addEventListener("click", () => {', '  score += power;', '  draw();', '});', '', 'shop.addEventListener("click", () => {', '  if (score >= 10) {', '    score -= 10;', '    power += 1;', '    draw();', '  }', '});', '', 'setInterval(() => {', '  score += 1;', '  draw();', '}, 1000);', '', 'draw();')
      },
      {
        kind: 'code', title: '내 게임으로 만들기', prev: true, keep: S => ({ star: S.dom ? S.dom.star : '별', done: true }), free: true,
        text: ['이제 이 게임은 여러분 거예요. 마음대로 바꿔 보세요. 통과 조건은 하나, 별을 누르면 화면이 바뀌기만 하면 돼요.'],
        list: ['버튼 글자 바꾸기 [[star.textContent = "꾹";]]', '살 때마다 가격이 오르는 가게', '가끔 별이 열 배로 쏟아지는 행운 [[Math.random() < 0.05]]', '목표 개수와 마지막 메시지'],
        goals: [{ t: '[[#star]]를 누르면 [[#score]]가 바뀐다', ok: (R, h) => { const s = h.sim(), a = s.text('#score'); s.click('#star', 3); return s.text('#score') !== a; }, no: '별을 눌러도 화면이 그대로예요.' }, { t: '앞 미션과 다른 점이 하나 이상 있다', ok: (R, h) => R.src.replace(/\s/g, '') !== (h.start || '').replace(/\s/g, ''), no: '숫자 하나, 글자 하나라도 바꿔 보세요.' }],
        hints: ['작은 것부터 바꿔 보세요. 글자 하나, 숫자 하나면 충분해요.'],
        answer: js('const star = document.querySelector("#star");', 'const shop = document.querySelector("#shop");', 'const scoreText = document.querySelector("#score");', 'const message = document.querySelector("#message");', 'let score = 0;', 'let power = 1;', 'let price = 10;', '', 'star.textContent = "꾹";', '', 'function draw() {', '  scoreText.textContent = `별 ${score}개`;', '  shop.textContent = `망치 사기 (별 ${price}개)`;', '  if (score >= 100) {', '    message.textContent = "완공! 여기까지 온 나, 대단해";', '  }', '}', '', 'star.addEventListener("click", () => {', '  score += power;', '  if (Math.random() < 0.05) {', '    score += power * 10;', '  }', '  draw();', '});', '', 'shop.addEventListener("click", () => {', '  if (score >= price) {', '    score -= price;', '    power += 1;', '    price += 5;', '    draw();', '  }', '});', '', 'setInterval(() => {', '  score += 1;', '  draw();', '}, 1000);', '', 'draw();'),
        after: '첫 게임을 완성했어요. 이 게임은 옥상에 남아서 언제든 다시 할 수 있어요.'
      }
    ]
  }
];

/* ── 카드 50장: 배운 것을 모아 두는 도감이자 사전 ── */
const CARDS = {
  log: ['console.log()', '괄호 안의 값을 화면에 보여 준다', 'console.log("안녕");'],
  string: ['"문자열"', '따옴표로 감싼 글자. 숫자도 감싸면 글자가 된다', 'console.log("3" + "4");'],
  comment: ['// 주석', '사람끼리 보는 메모. 컴퓨터는 건너뛴다', js('// 이 줄은 실행되지 않아요', 'console.log("이 줄만 나와요");')],
  number: ['숫자', '따옴표 없이 쓴다. 계산할 수 있다', 'console.log(3 + 4);'],
  arith: ['+ - * /', '더하기, 빼기, 곱하기, 나누기. 괄호 안을 먼저 계산한다', 'console.log((2 + 3) * 4);'],
  let: ['let', '값이 바뀔 수 있는 상자를 만든다', js('let score = 0;', 'score = 10;', 'console.log(score);')],
  naming: ['이름 짓기', '띄어쓰기 없이, 숫자로 시작하지 않게. 둘째 단어는 대문자로', js('let myCat = "치즈";', 'console.log(myCat);')],
  assign: ['+=', '원래 값에 더해서 다시 담는다. -=, *=도 있다', js('let n = 2;', 'n += 3;', 'console.log(n);')],
  const: ['const', '한 번 담으면 잠기는 상자를 만든다', js('const pi = 3.14;', 'console.log(pi);')],
  template: ['`${ }`', '백틱으로 감싼 글자 사이에 값을 끼워 넣는다', js('const n = 5;', 'console.log(`${n}층입니다`);')],
  work1: ['카페 주문서', '직접 만든 첫 프로그램. 변수, 계산, 템플릿 문자열을 모두 썼다', js('const price = 3500;', 'const count = 2;', 'console.log(`합계 ${price * count}원`);')],
  bool: ['true / false', '맞다와 틀리다를 나타내는 값', js('const rain = true;', 'console.log(rain);')],
  compare: ['=== !== < >', '두 값을 비교해서 true나 false를 내놓는다', js('console.log(7 === 7);', 'console.log(3 >= 5);')],
  if: ['if', '괄호 안이 true일 때만 중괄호 안을 실행한다', js('if (5 > 3) {', '  console.log("맞아요");', '}')],
  else: ['else', '조건이 false일 때 대신 실행한다', js('if (1 > 2) {', '  console.log("여기는 안 와요");', '} else {', '  console.log("여기로 와요");', '}')],
  elseif: ['else if', '앞 조건이 틀렸을 때 이어서 물어본다. 처음 맞은 한 곳만 실행한다', js('const n = 75;', 'if (n >= 90) {', '  console.log("금");', '} else if (n >= 70) {', '  console.log("은");', '}')],
  and: ['&&', '그리고. 양쪽이 모두 true여야 true', 'console.log(true && false);'],
  or: ['||', '또는. 하나만 true여도 true', 'console.log(true || false);'],
  not: ['!', '반대로 뒤집는다', 'console.log(!true);'],
  work2: ['자판기', '조건 네 갈래로 움직이는 기계를 직접 만들었다', js('const coin = 500;', 'if (coin < 1000) {', '  console.log("돈이 모자라요");', '}')],
  for: ['for', '정해진 횟수만큼 되풀이한다. 시작; 조건; 돌 때마다 할 일', js('for (let i = 0; i < 3; i++) {', '  console.log(i);', '}')],
  inc: ['i++', '1을 더한다. i += 1과 같다', js('let i = 0;', 'i++;', 'console.log(i);')],
  loopvar: ['i--', '1을 뺀다. 거꾸로 셀 때 쓴다', js('for (let i = 3; i >= 1; i--) {', '  console.log(i);', '}')],
  sum: ['모으기', '반복 밖에 빈 상자를 만들고 돌 때마다 더한다', js('let sum = 0;', 'for (let i = 1; i <= 4; i++) {', '  sum += i;', '}', 'console.log(sum);')],
  while: ['while', '괄호 안이 true인 동안 되풀이한다', js('let n = 1;', 'while (n < 10) {', '  n = n * 2;', '}', 'console.log(n);')],
  mod: ['%', '나눗셈의 나머지. 짝수나 몇 번째마다를 찾을 때 쓴다', 'console.log(10 % 3);'],
  nested: ['반복 속 반복', '바깥이 한 번 돌 때 안쪽은 끝까지 돈다', js('for (let y = 0; y < 2; y++) {', '  for (let x = 0; x < 2; x++) {', '    console.log(y, x);', '  }', '}')],
  function: ['function', '할 일을 묶어서 이름을 붙인다', js('function hi() {', '  console.log("안녕");', '}', 'hi();')],
  call: ['이름()', '함수를 불러서 실행한다. 괄호가 없으면 실행되지 않는다', js('function ring() {', '  console.log("딩동");', '}', 'ring();', 'ring();')],
  param: ['매개변수', '함수를 부를 때 값을 넣는 빈칸', js('function hi(name) {', '  console.log(`${name} 안녕`);', '}', 'hi("비버");')],
  return: ['return', '결과를 부른 쪽으로 돌려주고 함수를 끝낸다', js('function add(a, b) {', '  return a + b;', '}', 'console.log(add(2, 3));')],
  undefined: ['undefined', '아직 정해지지 않은 값. 돌려준 게 없거나 없는 칸을 열었을 때 나온다', js('let box;', 'console.log(box);')],
  arrow: ['=>', '짧게 쓰는 함수. 식 하나면 return도 필요 없다', js('const double = (n) => n * 2;', 'console.log(double(4));')],
  scope: ['스코프', '중괄호 안에서 만든 상자는 그 안에서만 보인다', js('const n = 1;', '{', '  const n = 2;', '  console.log(n);', '}', 'console.log(n);')],
  work3: ['내 멜로디', '함수를 여러 번 불러서 만든 나의 첫 곡', js('function riff(a, b) {', '  console.log(a, b, a);', '}', 'riff("도", "미");')],
  array: ['[배열]', '값을 여러 개 담는 긴 상자. 번호는 0부터 센다', js('const a = ["빵", "떡"];', 'console.log(a[0]);')],
  length: ['.length', '배열이나 글자의 길이', js('console.log([5, 6, 7].length);', 'console.log("비버".length);')],
  push: ['push / shift', '맨 뒤에 넣기 / 맨 앞에서 꺼내기', js('const a = [1];', 'a.push(2);', 'a.shift();', 'console.log(a);')],
  forof: ['for...of', '배열의 값을 하나씩 꺼내며 되풀이한다', js('for (const x of ["가", "나"]) {', '  console.log(x);', '}')],
  object: ['{ 객체 }', '이름 붙은 칸을 묶은 값. 점을 찍어서 꺼낸다', js('const cat = { name: "보리", age: 3 };', 'console.log(cat.name);')],
  map: ['.map()', '모든 값을 바꿔서 새 배열을 만든다', 'console.log([1, 2, 3].map((n) => n * 10));'],
  filter: ['.filter()', 'true가 나온 값만 골라 새 배열을 만든다', 'console.log([5, 12, 8].filter((n) => n >= 8));'],
  random: ['Math.random()', '0 이상 1 미만의 수를 무작위로 돌려준다', js('if (Math.random() < 0.5) {', '  console.log("앞면");', '} else {', '  console.log("뒷면");', '}')],
  floor: ['Math.floor()', '소수점 아래를 버린다', 'console.log(Math.floor(3.9));'],
  query: ['querySelector()', '화면에서 이름표(#)로 요소를 찾는다', 'const bell = document.querySelector("#bell");'],
  listen: ['addEventListener()', '눌림 같은 일이 생기면 실행할 함수를 맡겨 둔다', js('bell.addEventListener("click", () => {', '  console.log("딩동");', '});')],
  textc: ['textContent', '화면에 보이는 글자. 값을 담으면 바뀐다', 'sign.textContent = "영업 중";'],
  timeout: ['setTimeout()', '정한 시간이 지나면 한 번 실행한다. 1000이 1초', js('setTimeout(() => {', '  console.log("1초 뒤");', '}, 1000);')],
  interval: ['setInterval()', '정한 시간마다 계속 실행한다. clearInterval로 멈춘다', js('let n = 3;', 'const t = setInterval(() => {', '  console.log(n);', '  n--;', '  if (n === 0) clearInterval(t);', '}, 1000);')],
  work4: ['나의 첫 게임', '이벤트, 타이머, 함수, 조건을 모두 쌓아 만든 게임', js('let score = 0;', 'score += 1;', 'console.log(`별 ${score}개`);')]
};

if (typeof module !== 'undefined') module.exports = { FLOORS, ZONES, CARDS, js };
