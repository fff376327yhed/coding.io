/* ═══════════════════════════════════════════════════════════
   3-2. 주민 의뢰: 빈 화면에서 처음부터 쓰는 응용 문제
   층을 완공하면 그 층 주민이 의뢰를 들고 온다. 배운 것만으로 풀 수 있다.

   text    부탁하는 말
   cases   [상자 값들, 나와야 할 출력]. 첫 줄은 예시로 보여 주고, 나머지는 값을 바꿔 다시 돌려 본다
   out     값을 바꿔 볼 상자가 없을 때의 예시 출력
   calls   [함수 이름, 넣을 값, 나와야 할 값]. prints면 출력을, plays면 연주한 음을 본다
   need    꼭 써야 하는 문법 (NEED의 이름)
   plan    할 일 순서. 막막할 때 주석으로 넣어 준다
   code    미리 적어 두는 자료 (배열이나 객체가 길 때만)
   ═══════════════════════════════════════════════════════════ */
const hasCall = (h, name) => h.has('MemberExpression', n => n.property.name === name) > 0;
const NEED = {
  for: { t: '[[for]]로 되풀이한다', ok: (R, h) => h.has('ForStatement') > 0, no: '같은 줄을 여러 번 쓰지 말고 [[for]]에게 맡겨 보세요.' },
  while: { t: '[[while]]을 쓴다', ok: (R, h) => h.has('WhileStatement') > 0, no: '몇 번 돌지 미리 모르는 일이에요. [[while]]로 써 보세요.' },
  forof: { t: '[[for...of]]로 하나씩 꺼낸다', ok: (R, h) => h.has('ForOfStatement') > 0, no: '[[for (const x of 배열)]]로 하나씩 꺼내 보세요.' },
  map: { t: '[[.map]]을 쓴다', ok: (R, h) => hasCall(h, 'map'), no: '모두 똑같이 바꿀 때는 [[.map()]]이에요.' },
  filter: { t: '[[.filter]]를 쓴다', ok: (R, h) => hasCall(h, 'filter'), no: '조건에 맞는 것만 골라낼 때는 [[.filter()]]예요.' },
  arrow: { t: '화살표 함수 [[=>]]로 만든다', ok: (R, h) => h.has('ArrowFunctionExpression') > 0, no: '[[const 이름 = (값) => 식;]] 모양으로 써 보세요.' },
  logic: { t: '[[&&]]나 [[||]]로 조건을 묶는다', ok: (R, h) => h.uses('&&') + h.uses('||') > 0, no: '조건 두 개를 [[&&]]나 [[||]]로 이어 보세요.' }
};
const times = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const sameLines = (got, want) => {
  for (let i = 0; i < Math.max(got.length, want.length); i++) {
    if (got[i] === want[i]) continue;
    if (i >= want.length) return `예시는 ${want.length}줄인데 [[${got[i] || ' '}]] 줄이 더 나왔어요.`;
    if (i >= got.length) return `${i + 1}번째 줄이 아직 없어요. 나와야 할 글자: [[${want[i]}]]`;
    return `${i + 1}번째 줄이 달라요. 나와야 할 글자: [[${want[i]}]], 지금 글자: [[${got[i] || ' '}]]`;
  }
  return true;
};
const heard = R => R.events.map(e => e.args[0]);

const REQUESTS = {
  f01: [
    {
      title: '가게 안내문 세 줄', text: ['문 앞에 붙일 안내문이 필요해요. 예시처럼 세 줄을 차례대로 출력해 주세요.'],
      out: ['어서 오세요', '영업은 10시부터', '월요일은 쉽니다'],
      plan: ['첫째 줄 출력하기', '둘째 줄 출력하기', '셋째 줄 출력하기'],
      hints: ['한 줄에 [[console.log("글자");]] 하나씩, 모두 세 줄이에요.'],
      answer: js('console.log("어서 오세요");', 'console.log("영업은 10시부터");', 'console.log("월요일은 쉽니다");')
    },
    {
      title: '내일 쓸 줄 숨겨 두기', text: ['화면에는 오늘 메뉴만 두 줄 보여 주세요.', '[[내일은 크림 수프]]라는 글은 화면에 나오지 않게, 코드 안에 메모로만 남겨 주세요.'],
      out: ['오늘의 메뉴', '토마토 수프'],
      goals: [{ t: '[[내일은 크림 수프]]가 주석으로 남아 있다', ok: R => /\/\/[^\n]*내일은 크림 수프/.test(R.src), no: '컴퓨터가 건너뛰는 메모는 [[//]]로 시작해요.' }],
      plan: ['오늘의 메뉴 두 줄 출력하기', '내일 메뉴를 메모로 적기'],
      hints: ['메모는 [[// 내일은 크림 수프]]처럼 써요.'],
      answer: js('console.log("오늘의 메뉴");', 'console.log("토마토 수프");', '// 내일은 크림 수프')
    }
  ],
  f02: [
    {
      title: '빵 모두 세기', text: ['식빵 12개, 크림빵 7개, 팥빵 9개를 구웠어요. 모두 몇 개인지 알려 주세요.', '머리로 구하지 말고 컴퓨터에게 계산을 시키세요.'],
      out: ['28'], goals: [{ t: '더하기로 계산한다', ok: (R, h) => h.uses('+') >= 2, no: '답을 바로 쓰지 말고 세 수를 [[+]]로 이어 보세요.' }],
      plan: ['세 수를 더한 식을 출력하기'],
      hints: ['괄호 안에 식을 그대로 쓰면 돼요. 숫자에는 따옴표를 붙이지 않아요.'],
      answer: 'console.log(12 + 7 + 9);'
    },
    {
      title: '상자에 나눠 담기', text: ['빵 84개를 한 상자에 6개씩 담으려고 해요. 상자가 몇 개 필요할까요?'],
      out: ['14'], goals: [{ t: '나누기로 계산한다', ok: (R, h) => h.uses('/') >= 1, no: '나누기는 [[/]]예요.' }],
      plan: ['84를 6으로 나눈 식을 출력하기'],
      hints: ['나누기 기호는 [[/]]예요.'],
      answer: 'console.log(84 / 6);'
    },
    {
      title: '봉지 여섯 개', text: ['봉지 하나에 빵 3개와 우유 1개를 넣어요. 봉지가 6개면 물건은 모두 몇 개일까요?', '빵과 우유를 먼저 더해야 해요.'],
      out: ['24'], goals: [{ t: '더하기와 곱하기를 모두 쓴다', ok: (R, h) => h.uses('+') >= 1 && h.uses('*') >= 1, no: '한 봉지에 든 개수를 [[+]]로 구하고, 봉지 수를 [[*]]로 곱해 보세요.' }],
      plan: ['한 봉지에 든 개수를 더하기', '봉지 수만큼 곱해서 출력하기'],
      hints: ['먼저 계산할 부분은 괄호로 감싸요.', '[[(3 + 1)]]에 6을 곱해 보세요.'],
      answer: 'console.log((3 + 1) * 6);'
    }
  ],
  f03: [
    {
      title: '새 주민 카드', text: ['[[animal]] 상자에 글자 [[수달]]을, [[age]] 상자에 숫자 3을 담아 주세요.', '그다음 상자 이름을 써서 한 줄에 하나씩 출력해 주세요.'],
      cases: [[{ animal: '수달', age: 3 }, ['수달', '3']], [{ animal: '펭귄', age: 12 }, ['펭귄', '12']]],
      plan: ['animal 상자 만들기', 'age 상자 만들기', '두 상자를 차례로 출력하기'],
      hints: ['상자는 [[let animal = "수달";]]처럼 만들어요.', '출력할 때는 따옴표 없이 상자 이름만 써요.'],
      answer: js('let animal = "수달";', 'let age = 3;', 'console.log(animal);', 'console.log(age);')
    },
    {
      title: '후렴 세 번', text: ['[[song]] 상자에 [[랄라]]를 담고, 그 상자를 세 번 출력해 주세요.', '나중에 상자 속 글자만 바꾸면 세 줄이 모두 바뀌어야 해요.'],
      cases: [[{ song: '랄라' }, ['랄라', '랄라', '랄라']], [{ song: '야호' }, ['야호', '야호', '야호']]],
      plan: ['song 상자 만들기', 'song을 세 번 출력하기'],
      hints: ['세 줄 모두 [[console.log(song);]]이에요.'],
      answer: js('let song = "랄라";', 'console.log(song);', 'console.log(song);', 'console.log(song);')
    },
    {
      title: '두 낱말 이름표', text: ['좋아하는 간식을 담을 상자를 만들어 주세요. 이름은 영어 낱말 두 개 이상을 이어 쓰고, 둘째 낱말부터 첫 글자를 대문자로 써요.', '상자에 간식 이름을 담고 출력하면 끝이에요.'],
      sample: ['귤'],
      goals: [
        { t: '둘째 낱말이 대문자로 시작하는 이름이다', ok: R => Object.keys(R.kinds || {}).some(k => /^[a-z]+\d*[A-Z]/.test(k)) || '[[myCat]]처럼 두 낱말을 붙이고, 둘째 낱말의 첫 글자만 대문자로 써 보세요.' },
        { t: '그 상자 속 글자가 출력된다', ok: (R, h) => Object.entries(R.vars).some(([k, v]) => /^[a-z]+\d*[A-Z]/.test(k) && isText(v) && h.outs.includes(v)), no: '만든 상자의 이름을 [[console.log()]] 안에 넣어 보세요.' }
      ],
      plan: ['두 낱말 이름의 상자에 간식 담기', '상자 출력하기'],
      hints: ['예를 들어 [[mySnack]]이나 [[bestFruit]] 같은 이름이에요.'],
      answer: js('let mySnack = "귤";', 'console.log(mySnack);')
    }
  ],
  f04: [
    {
      title: '엘리베이터', text: ['[[floor]] 상자에 1을 담고 시작해요. 다섯 층 올라갔다가 두 층 내려온 다음, 지금 몇 층인지 출력해 주세요.'],
      cases: [[{ floor: 1 }, ['4']], [{ floor: 10 }, ['13']]],
      plan: ['floor에 1 담기', '5 더하기', '2 빼기', '출력하기'],
      hints: ['올라가기는 [[floor += 5;]], 내려가기는 [[floor -= 2;]]예요.'],
      answer: js('let floor = 1;', 'floor += 5;', 'floor -= 2;', 'console.log(floor);')
    },
    {
      title: '점수판', text: ['[[score]]는 0에서 시작해요. 10점, 10점, 5점을 차례로 얻을 때마다 바뀐 점수를 출력해 주세요.'],
      cases: [[{ score: 0 }, ['10', '20', '25']], [{ score: 100 }, ['110', '120', '125']]],
      plan: ['score에 0 담기', '10 더하고 출력하기', '10 더하고 출력하기', '5 더하고 출력하기'],
      hints: ['더하기와 출력을 한 쌍으로 세 번 쓰면 돼요.'],
      answer: js('let score = 0;', 'score += 10;', 'console.log(score);', 'score += 10;', 'console.log(score);', 'score += 5;', 'console.log(score);')
    },
    {
      title: '두 배 점프', text: ['[[name]]에는 [[개굴]]을 담고 바뀌지 않게 잠가 주세요. [[jump]]에는 3을 담았다가 두 배로 늘려 주세요.', '이름과 늘어난 점프를 차례로 출력해요.'],
      cases: [[{ name: '개굴', jump: 3 }, ['개굴', '6']], [{ name: '폴짝', jump: 8 }, ['폴짝', '16']]],
      goals: [{ t: '[[name]]은 잠긴 상자다', ok: (R, h) => h.kind('name') === 'const', no: '바뀌지 않을 상자는 [[const]]로 만들어요.' }],
      plan: ['잠긴 상자 name 만들기', 'jump에 3 담기', 'jump를 두 배로 만들기', '두 상자 출력하기'],
      hints: ['두 배는 [[jump = jump * 2;]] 또는 [[jump *= 2;]]예요.'],
      answer: js('const name = "개굴";', 'let jump = 3;', 'jump *= 2;', 'console.log(name);', 'console.log(jump);')
    }
  ],
  f05: [
    {
      title: '기차 안내 방송', text: ['[[city]]에 [[부산]], [[track]]에 3을 담고 예시처럼 한 줄로 안내해 주세요. 도시와 번호가 바뀌어도 쓸 수 있어야 해요.'],
      cases: [[{ city: '부산', track: 3 }, ['부산행 열차는 3번 승강장에서 출발합니다']], [{ city: '강릉', track: 7 }, ['강릉행 열차는 7번 승강장에서 출발합니다']]],
      plan: ['city와 track 상자 만들기', '백틱으로 문장 만들어 출력하기'],
      hints: ['문장을 백틱으로 감싸고, 바뀌는 곳에 [[${city}]]와 [[${track}]]을 넣어요.'],
      answer: js('const city = "부산";', 'const track = 3;', 'console.log(`${city}행 열차는 ${track}번 승강장에서 출발합니다`);')
    },
    {
      title: '생일 카드', text: ['[[name]]에 [[토토]], [[age]]에 7을 담고 카드 두 줄을 만들어 주세요.', '내년 나이는 직접 쓰지 말고 [[age]]로 계산해요.'],
      cases: [[{ name: '토토', age: 7 }, ['토토의 7번째 생일을 축하해요', '내년에는 8살이 돼요']], [{ name: '나비', age: 12 }, ['나비의 12번째 생일을 축하해요', '내년에는 13살이 돼요']]],
      plan: ['name과 age 상자 만들기', '첫째 줄 출력하기', '내년 나이를 계산해서 둘째 줄 출력하기'],
      hints: ['[[${ }]] 안에는 계산식도 넣을 수 있어요. [[${age + 1}]]'],
      answer: js('const name = "토토";', 'const age = 7;', 'console.log(`${name}의 ${age}번째 생일을 축하해요`);', 'console.log(`내년에는 ${age + 1}살이 돼요`);')
    },
    {
      title: '거스름돈 영수증', text: ['[[paid]]에 받은 돈 10000, [[price]]에 물건값 6500을 담고 영수증 두 줄을 출력해 주세요.'],
      cases: [[{ paid: 10000, price: 6500 }, ['받은 돈 10000원', '거스름돈 3500원']], [{ paid: 5000, price: 1200 }, ['받은 돈 5000원', '거스름돈 3800원']]],
      plan: ['paid와 price 상자 만들기', '받은 돈 출력하기', '거스름돈을 계산해서 출력하기'],
      hints: ['거스름돈은 [[paid - price]]예요.'],
      answer: js('const paid = 10000;', 'const price = 6500;', 'console.log(`받은 돈 ${paid}원`);', 'console.log(`거스름돈 ${paid - price}원`);')
    }
  ],
  f06: [
    {
      title: '나눠 내기', text: ['[[total]]에 24000, [[people]]에 4를 담고 한 사람이 얼마씩 내면 되는지 알려 주세요.'],
      cases: [[{ total: 24000, people: 4 }, ['한 사람당 6000원']], [{ total: 45000, people: 3 }, ['한 사람당 15000원']]],
      plan: ['total과 people 상자 만들기', '나눈 값을 문장에 끼워 출력하기'],
      hints: ['[[${total / people}]]을 문장 사이에 넣어 보세요.'],
      answer: js('const total = 24000;', 'const people = 4;', 'console.log(`한 사람당 ${total / people}원`);')
    },
    {
      title: '쿠폰 계산서', text: ['[[price]]는 5000, [[count]]는 3이에요. 합계에서 2000원 쿠폰을 뺀 계산서를 세 줄로 만들어 주세요.'],
      cases: [[{ price: 5000, count: 3 }, ['정가 15000원', '쿠폰 2000원', '낼 돈 13000원']], [{ price: 4000, count: 2 }, ['정가 8000원', '쿠폰 2000원', '낼 돈 6000원']]],
      plan: ['price와 count 상자 만들기', '정가를 계산해 상자에 담기', '세 줄 출력하기'],
      hints: ['[[const total = price * count;]]로 정가를 담아 두면 두 번 쓸 수 있어요.'],
      answer: js('const price = 5000;', 'const count = 3;', 'const total = price * count;', 'console.log(`정가 ${total}원`);', 'console.log("쿠폰 2000원");', 'console.log(`낼 돈 ${total - 2000}원`);')
    },
    {
      title: '용돈 기록장', text: ['[[money]]에 10000을 담고 시작해요. 3000원을 쓰고, 5000원을 받고, 마지막에는 남은 돈의 절반을 저금통에 넣어요.', '한 가지 일이 끝날 때마다 남은 돈을 출력해 주세요.'],
      cases: [[{ money: 10000 }, ['남은 돈 7000원', '남은 돈 12000원', '남은 돈 6000원']], [{ money: 4000 }, ['남은 돈 1000원', '남은 돈 6000원', '남은 돈 3000원']]],
      plan: ['money에 10000 담기', '3000 빼고 출력하기', '5000 더하고 출력하기', '절반으로 만들고 출력하기'],
      hints: ['값이 바뀌는 상자라서 [[let]]이 필요해요.', '절반은 [[money = money / 2;]]예요.'],
      answer: js('let money = 10000;', 'money -= 3000;', 'console.log(`남은 돈 ${money}원`);', 'money += 5000;', 'console.log(`남은 돈 ${money}원`);', 'money = money / 2;', 'console.log(`남은 돈 ${money}원`);')
    }
  ],
  f07: [
    {
      title: '키 재는 기둥', text: ['[[height]]에 135를 담고, 키가 120 이상인지 참과 거짓으로 출력해 주세요.'],
      cases: [[{ height: 135 }, ['true']], [{ height: 119 }, ['false']], [{ height: 120 }, ['true']]],
      plan: ['height에 135 담기', '120 이상인지 비교해서 출력하기'],
      hints: ['‘이상’은 [[>=]]예요.'],
      answer: js('const height = 135;', 'console.log(height >= 120);')
    },
    {
      title: '같은 카드 찾기', text: ['[[a]]와 [[b]]에 7을 하나씩 담아 주세요. 첫째 줄에는 둘이 같은지, 둘째 줄에는 둘이 다른지 출력해 주세요.'],
      cases: [[{ a: 7, b: 7 }, ['true', 'false']], [{ a: 3, b: 8 }, ['false', 'true']]],
      plan: ['a와 b 상자 만들기', '같은지 출력하기', '다른지 출력하기'],
      hints: ['같은지는 [[===]], 다른지는 [[!==]]로 물어봐요.'],
      answer: js('const a = 7;', 'const b = 7;', 'console.log(a === b);', 'console.log(a !== b);')
    },
    {
      title: '살 수 있을까', text: ['[[money]]는 5000, [[price]]는 1200, [[count]]는 4예요. 가진 돈으로 모두 살 수 있는지 참과 거짓으로 출력해 주세요.'],
      cases: [[{ money: 5000, price: 1200, count: 4 }, ['true']], [{ money: 5000, price: 1300, count: 4 }, ['false']], [{ money: 4800, price: 1200, count: 4 }, ['true']]],
      plan: ['money, price, count 상자 만들기', '가진 돈이 물건값 전체 이상인지 비교하기'],
      hints: ['물건값 전체는 [[price * count]]예요. 그 값과 비교하면 돼요.'],
      answer: js('const money = 5000;', 'const price = 1200;', 'const count = 4;', 'console.log(money >= price * count);')
    }
  ],
  f08: [
    {
      title: '배터리 알림', text: ['[[battery]]에 15를 담아요. 20 이하이면 먼저 [[충전하세요]]를 출력하고, 그와 상관없이 [[화면을 켭니다]]는 언제나 출력해 주세요.'],
      cases: [[{ battery: 15 }, ['충전하세요', '화면을 켭니다']], [{ battery: 80 }, ['화면을 켭니다']], [{ battery: 20 }, ['충전하세요', '화면을 켭니다']]],
      plan: ['battery에 15 담기', '20 이하이면 충전하세요 출력하기', '언제나 화면을 켭니다 출력하기'],
      hints: ['언제나 나와야 하는 줄은 중괄호 바깥에 써요.'],
      answer: js('const battery = 15;', 'if (battery <= 20) {', '  console.log("충전하세요");', '}', 'console.log("화면을 켭니다");')
    },
    {
      title: '배송비 안내', text: ['[[price]]에 32000을 담아요. 30000원 이상이면 [[무료 배송]], 30000원보다 적으면 [[배송비 3000원]]을 출력해 주세요.'],
      cases: [[{ price: 32000 }, ['무료 배송']], [{ price: 12000 }, ['배송비 3000원']], [{ price: 30000 }, ['무료 배송']]],
      plan: ['price에 32000 담기', '30000 이상이면 무료 배송 출력하기', '30000보다 작으면 배송비 출력하기'],
      hints: ['[[if]]를 두 번 써도 돼요. 조건은 [[>=]]와 [[<]]예요.'],
      answer: js('const price = 32000;', 'if (price >= 30000) {', '  console.log("무료 배송");', '}', 'if (price < 30000) {', '  console.log("배송비 3000원");', '}')
    },
    {
      title: '비밀 문', text: ['[[password]]에 [[오리123]]을 담아요. 비밀번호가 [[오리123]]과 같을 때만 [[문이 열렸어요]]를 출력하고, 틀리면 아무 말도 하지 마세요.'],
      cases: [[{ password: '오리123' }, ['문이 열렸어요']], [{ password: '오리' }, []], [{ password: '123오리' }, []]],
      plan: ['password 상자 만들기', '같을 때만 출력하기'],
      hints: ['글자끼리 같은지도 [[===]]로 물어봐요. 글자에는 따옴표가 필요해요.'],
      answer: js('const password = "오리123";', 'if (password === "오리123") {', '  console.log("문이 열렸어요");', '}')
    }
  ],
  f09: [
    {
      title: '오전일까 오후일까', text: ['[[hour]]에 9를 담아요. 12보다 작으면 [[오전]], 아니면 [[오후]]를 출력해 주세요.'],
      cases: [[{ hour: 9 }, ['오전']], [{ hour: 12 }, ['오후']], [{ hour: 21 }, ['오후']], [{ hour: 0 }, ['오전']]],
      plan: ['hour에 9 담기', '12보다 작으면 오전, 아니면 오후 출력하기'],
      hints: ['갈래가 둘이면 [[if]]와 [[else]]예요.'],
      answer: js('const hour = 9;', 'if (hour < 12) {', '  console.log("오전");', '} else {', '  console.log("오후");', '}')
    },
    {
      title: '시험 등급표', text: ['[[score]]에 85를 담아요. 90 이상은 [[A]], 80 이상은 [[B]], 70 이상은 [[C]], 나머지는 [[D]]를 출력해 주세요.'],
      cases: [[{ score: 85 }, ['B']], [{ score: 90 }, ['A']], [{ score: 79 }, ['C']], [{ score: 12 }, ['D']]],
      plan: ['score에 85 담기', '높은 점수부터 차례로 물어보기', '아무 데도 안 걸리면 D 출력하기'],
      hints: ['위에서부터 물어보니까 가장 높은 점수를 먼저 쓰세요.'],
      answer: js('const score = 85;', 'if (score >= 90) {', '  console.log("A");', '} else if (score >= 80) {', '  console.log("B");', '} else if (score >= 70) {', '  console.log("C");', '} else {', '  console.log("D");', '}')
    },
    {
      title: '이기는 손 알려 주기', text: ['[[you]]에는 상대가 낼 손이 들어 있어요. [[가위]]를 담고 시작해요.', '상대를 이기는 손을 출력해 주세요. 가위는 바위가, 바위는 보가, 보는 가위가 이겨요.'],
      cases: [[{ you: '가위' }, ['바위']], [{ you: '바위' }, ['보']], [{ you: '보' }, ['가위']]],
      plan: ['you에 가위 담기', '가위일 때, 바위일 때, 나머지로 나누기'],
      hints: ['[[if (you === "가위")]]부터 시작하세요.', '셋 중 마지막 하나는 [[else]]로 받으면 돼요.'],
      answer: js('const you = "가위";', 'if (you === "가위") {', '  console.log("바위");', '} else if (you === "바위") {', '  console.log("보");', '} else {', '  console.log("가위");', '}')
    }
  ],
  f10: [
    {
      title: '놀이기구 규칙', text: ['[[height]]는 130, [[age]]는 9예요. 키가 120 이상이고 나이도 8살 이상이면 [[탑승하세요]], 하나라도 모자라면 [[다음에 만나요]]를 출력해 주세요.'],
      cases: [[{ height: 130, age: 9 }, ['탑승하세요']], [{ height: 130, age: 7 }, ['다음에 만나요']], [{ height: 110, age: 20 }, ['다음에 만나요']], [{ height: 120, age: 8 }, ['탑승하세요']]],
      need: ['logic'], plan: ['height와 age 상자 만들기', '두 조건이 모두 맞는지 물어보기', '아니면 다음에 만나요 출력하기'],
      hints: ['둘 다 맞아야 하니까 [[&&]]예요.'],
      answer: js('const height = 130;', 'const age = 9;', 'if (height >= 120 && age >= 8) {', '  console.log("탑승하세요");', '} else {', '  console.log("다음에 만나요");', '}')
    },
    {
      title: '반값 손님', text: ['[[age]]에 6을 담아요. 7살 이하이거나 65살 이상이면 [[반값]], 그 밖에는 [[정가]]를 출력해 주세요.'],
      cases: [[{ age: 6 }, ['반값']], [{ age: 30 }, ['정가']], [{ age: 65 }, ['반값']], [{ age: 8 }, ['정가']]],
      need: ['logic'], plan: ['age에 6 담기', '둘 중 하나라도 맞으면 반값', '아니면 정가'],
      hints: ['하나만 맞아도 되면 [[||]]예요.'],
      answer: js('const age = 6;', 'if (age <= 7 || age >= 65) {', '  console.log("반값");', '} else {', '  console.log("정가");', '}')
    },
    {
      title: '문 열 시간', text: ['[[hour]]는 14, [[holiday]]는 false예요. 9시 이상 18시 미만이고 휴일이 아니면 [[영업 중]], 아니면 [[영업 끝]]을 출력해 주세요.'],
      cases: [[{ hour: 14, holiday: false }, ['영업 중']], [{ hour: 14, holiday: true }, ['영업 끝']], [{ hour: 18, holiday: false }, ['영업 끝']], [{ hour: 9, holiday: false }, ['영업 중']], [{ hour: 8, holiday: false }, ['영업 끝']]],
      need: ['logic'], plan: ['hour와 holiday 상자 만들기', '조건 세 개를 모두 묶기', '아니면 영업 끝'],
      hints: ['‘휴일이 아니면’은 [[!holiday]]예요.', '[[hour >= 9 && hour < 18 && !holiday]]'],
      answer: js('const hour = 14;', 'const holiday = false;', 'if (hour >= 9 && hour < 18 && !holiday) {', '  console.log("영업 중");', '} else {', '  console.log("영업 끝");', '}')
    }
  ],
  f11: [
    {
      title: '피자 주문대', text: ['[[size]]에 글자 [[L]], [[cheese]]에 true를 담아요. S는 12000원, M은 15000원, L은 18000원이고 치즈를 추가하면 2000원이 더 붙어요.', '낼 돈을 출력해 주세요.'],
      cases: [[{ size: 'L', cheese: true }, ['20000원']], [{ size: 'S', cheese: false }, ['12000원']], [{ size: 'M', cheese: true }, ['17000원']]],
      plan: ['size와 cheese 상자 만들기', '값을 담을 price 상자 만들기', '크기에 따라 price 정하기', '치즈를 추가했으면 2000 더하기', 'price 출력하기'],
      hints: ['[[let price = 12000;]]으로 시작하고, M이나 L이면 다른 값을 담아 보세요.', '크기를 정하는 일과 치즈를 더하는 일은 서로 다른 [[if]]예요.'],
      answer: js('const size = "L";', 'const cheese = true;', 'let price = 12000;', 'if (size === "M") {', '  price = 15000;', '} else if (size === "L") {', '  price = 18000;', '}', 'if (cheese) {', '  price += 2000;', '}', 'console.log(`${price}원`);')
    },
    {
      title: '가장 큰 수', text: ['[[a]]는 4, [[b]]는 9, [[c]]는 7이에요. 셋 중 가장 큰 수를 출력해 주세요.'],
      cases: [[{ a: 4, b: 9, c: 7 }, ['9']], [{ a: 12, b: 3, c: 5 }, ['12']], [{ a: 1, b: 2, c: 8 }, ['8']], [{ a: 6, b: 6, c: 2 }, ['6']]],
      plan: ['a, b, c 상자 만들기', 'max 상자에 a 담기', 'b가 더 크면 max 바꾸기', 'c가 더 크면 max 바꾸기', 'max 출력하기'],
      hints: ['지금까지 본 수 중 가장 큰 수를 상자 하나에 적어 두고, 더 큰 수가 나오면 바꿔요.', '[[let max = a;]]부터 시작하세요.'],
      answer: js('const a = 4;', 'const b = 9;', 'const c = 7;', 'let max = a;', 'if (b > max) {', '  max = b;', '}', 'if (c > max) {', '  max = c;', '}', 'console.log(max);')
    },
    {
      title: '강화 판정기', text: ['[[level]]은 7, [[dice]]는 35예요. 5강 미만은 주사위가 70 이하면 성공, 5강부터는 40 이하여야 성공이에요.', '[[강화 성공]]이나 [[강화 실패]]를 출력해 주세요.'],
      cases: [[{ level: 7, dice: 35 }, ['강화 성공']], [{ level: 7, dice: 41 }, ['강화 실패']], [{ level: 4, dice: 70 }, ['강화 성공']], [{ level: 4, dice: 71 }, ['강화 실패']], [{ level: 5, dice: 50 }, ['강화 실패']]],
      plan: ['level과 dice 상자 만들기', '5강 미만이면 기준은 70, 아니면 40', '주사위가 기준 이하면 성공'],
      hints: ['기준이 되는 수를 [[limit]] 같은 상자에 먼저 담아 두면 쉬워요.'],
      answer: js('const level = 7;', 'const dice = 35;', 'let limit = 40;', 'if (level < 5) {', '  limit = 70;', '}', 'if (dice <= limit) {', '  console.log("강화 성공");', '} else {', '  console.log("강화 실패");', '}')
    }
  ],
  f12: [
    {
      title: '응원 다섯 번', text: ['[[화이팅]]을 다섯 번 외치고, 마지막에 [[경기 시작]]을 한 번만 출력해 주세요.'],
      out: [...times(5, () => '화이팅'), '경기 시작'], need: ['for'],
      goals: [{ t: '[[console.log]]는 두 번만 쓴다', ok: (R, h) => h.logs() <= 2, no: '같은 줄을 여러 번 쓰지 말고 반복 안에 한 번만 쓰세요.' }],
      plan: ['다섯 번 되풀이하며 화이팅 출력하기', '반복이 끝나면 경기 시작 출력하기'],
      hints: ['한 번만 나와야 하는 줄은 반복의 중괄호 바깥에 써요.'],
      answer: js('for (let i = 0; i < 5; i++) {', '  console.log("화이팅");', '}', 'console.log("경기 시작");')
    },
    {
      title: '정한 만큼만 딸깍', text: ['[[n]]에 6을 담고, 그 수만큼 [[딸깍]]을 출력해 주세요. [[n]]만 바꾸면 횟수도 바뀌어야 해요.'],
      cases: [[{ n: 6 }, times(6, () => '딸깍')], [{ n: 2 }, ['딸깍', '딸깍']], [{ n: 0 }, []]],
      need: ['for'], plan: ['n에 6 담기', 'n번 되풀이하며 출력하기'],
      hints: ['가운데 조건에 숫자 대신 상자를 써요. [[i < n]]'],
      answer: js('const n = 6;', 'for (let i = 0; i < n; i++) {', '  console.log("딸깍");', '}')
    },
    {
      title: '쿵짝짝', text: ['[[쿵]], [[짝]], [[짝]]을 한 묶음으로 네 번 되풀이해 주세요.'],
      out: times(12, i => i % 3 ? '짝' : '쿵'), need: ['for'],
      goals: [{ t: '[[console.log]]는 세 번만 쓴다', ok: (R, h) => h.logs() <= 3, no: '한 묶음을 반복 안에 넣어 보세요.' }],
      plan: ['네 번 되풀이하기', '안에서 쿵, 짝, 짝을 차례로 출력하기'],
      hints: ['중괄호 안에는 여러 줄을 넣을 수 있어요. 한 번 돌 때 그 줄들이 모두 실행돼요.'],
      answer: js('for (let i = 0; i < 4; i++) {', '  console.log("쿵");', '  console.log("짝");', '  console.log("짝");', '}')
    }
  ],
  f13: [
    {
      title: '구구단 한 단', text: ['[[dan]]에 3을 담고 3단을 처음부터 끝까지 출력해 주세요. 상자 속 수를 바꾸면 다른 단이 나와야 해요.'],
      cases: [[{ dan: 3 }, times(9, i => `3 x ${i + 1} = ${3 * (i + 1)}`)], [{ dan: 7 }, times(9, i => `7 x ${i + 1} = ${7 * (i + 1)}`)]],
      need: ['for'], plan: ['dan에 3 담기', '1부터 9까지 되풀이하기', '곱한 값을 문장에 끼워 출력하기'],
      hints: ['[[i]]는 1에서 시작해서 9까지 가야 해요.', '[[`${dan} x ${i} = ${dan * i}`]]'],
      answer: js('const dan = 3;', 'for (let i = 1; i <= 9; i++) {', '  console.log(`${dan} x ${i} = ${dan * i}`);', '}')
    },
    {
      title: '출발 신호', text: ['[[start]]에 5를 담아요. 5부터 1까지 거꾸로 센 다음 [[출발!]]을 출력해 주세요.'],
      cases: [[{ start: 5 }, ['5', '4', '3', '2', '1', '출발!']], [{ start: 3 }, ['3', '2', '1', '출발!']]],
      need: ['for'], plan: ['start에 5 담기', 'start부터 1까지 거꾸로 되풀이하기', '출발! 출력하기'],
      hints: ['시작은 [[let i = start]], 줄이기는 [[i--]]예요.'],
      answer: js('const start = 5;', 'for (let i = start; i >= 1; i--) {', '  console.log(i);', '}', 'console.log("출발!");')
    },
    {
      title: '짝수 계단', text: ['[[last]]에 10을 담아요. 2부터 [[last]]까지 짝수만 차례로 출력해 주세요.'],
      cases: [[{ last: 10 }, ['2', '4', '6', '8', '10']], [{ last: 7 }, ['2', '4', '6']]],
      need: ['for'], plan: ['last에 10 담기', '2에서 시작해 2씩 늘리며 출력하기'],
      hints: ['[[i++]] 대신 [[i += 2]]를 쓰면 두 칸씩 건너뛰어요.'],
      answer: js('const last = 10;', 'for (let i = 2; i <= last; i += 2) {', '  console.log(i);', '}')
    }
  ],
  f14: [
    {
      title: '1부터 n까지 더하기', text: ['[[n]]에 100을 담고 1부터 [[n]]까지 모두 더한 값을 출력해 주세요.'],
      cases: [[{ n: 100 }, ['5050']], [{ n: 3 }, ['6']], [{ n: 1 }, ['1']]],
      plan: ['n에 100 담기', '모을 상자를 0으로 만들기', '1부터 n까지 되풀이하며 더하기', '결과 출력하기'],
      hints: ['모을 상자는 반복 바깥에서 만들어야 해요.'],
      answer: js('const n = 100;', 'let sum = 0;', 'for (let i = 1; i <= n; i++) {', '  sum += i;', '}', 'console.log(sum);')
    },
    {
      title: '차례로 곱하기', text: ['[[n]]에 5를 담아요. 1부터 [[n]]까지 모두 곱한 값을 출력해 주세요. 5라면 1 × 2 × 3 × 4 × 5예요.'],
      cases: [[{ n: 5 }, ['120']], [{ n: 1 }, ['1']], [{ n: 6 }, ['720']]],
      plan: ['n에 5 담기', '곱할 상자 만들기', '1부터 n까지 되풀이하며 곱하기', '결과 출력하기'],
      hints: ['0에서 시작하면 무엇을 곱해도 0이에요. 곱할 상자는 1로 시작해요.'],
      answer: js('const n = 5;', 'let result = 1;', 'for (let i = 1; i <= n; i++) {', '  result *= i;', '}', 'console.log(result);')
    },
    {
      title: '두 배씩 느는 쌀알', text: ['첫날은 쌀 한 알, 다음 날부터는 전날의 두 배를 받아요. [[days]]에 10을 담고 모두 몇 알을 받는지 알려 주세요.'],
      cases: [[{ days: 10 }, ['10일 동안 1023알']], [{ days: 4 }, ['4일 동안 15알']], [{ days: 1 }, ['1일 동안 1알']]],
      plan: ['days에 10 담기', '오늘 받을 양 today는 1, 모은 양 sum은 0', '날마다 sum에 today를 더하고 today를 두 배로', '문장으로 출력하기'],
      hints: ['상자가 두 개 필요해요. 모으는 상자와 오늘 받을 양을 적는 상자예요.', '순서가 중요해요. 먼저 더하고, 그다음에 두 배로 늘리세요.'],
      answer: js('const days = 10;', 'let today = 1;', 'let sum = 0;', 'for (let i = 0; i < days; i++) {', '  sum += today;', '  today *= 2;', '}', 'console.log(`${days}일 동안 ${sum}알`);')
    }
  ],
  f15: [
    {
      title: '목표 금액까지 며칠', text: ['[[goal]]에 10000을 담아요. 날마다 1500원씩 저금하면 며칠 만에 목표 금액 이상이 되는지 세어 주세요.'],
      cases: [[{ goal: 10000 }, ['7일 걸려요']], [{ goal: 3000 }, ['2일 걸려요']], [{ goal: 1000 }, ['1일 걸려요']]],
      need: ['while'], plan: ['goal에 10000 담기', '모은 돈 money와 날수 days를 0으로 만들기', '모자라는 동안 1500을 더하고 하루 세기', '날수 출력하기'],
      hints: ['아직 모자라는 동안 되풀이해요. [[while (money < goal)]]', '중괄호 안에서 [[money]]와 [[days]]를 둘 다 늘려야 해요.'],
      answer: js('const goal = 10000;', 'let money = 0;', 'let days = 0;', 'while (money < goal) {', '  money += 1500;', '  days++;', '}', 'console.log(`${days}일 걸려요`);')
    },
    {
      title: '반씩 먹는 케이크', text: ['[[gram]]에 1000을 담아요. 10g 이상 남아 있는 동안, 한 번에 절반씩 먹어요. 모두 몇 번 먹는지 세어 주세요.'],
      cases: [[{ gram: 1000 }, ['7번 먹었어요']], [{ gram: 10 }, ['1번 먹었어요']], [{ gram: 5 }, ['0번 먹었어요']]],
      need: ['while'], plan: ['gram에 1000 담기', '횟수 count를 0으로 만들기', '10 이상인 동안 절반으로 줄이고 횟수 세기', '횟수 출력하기'],
      hints: ['[[gram = gram / 2;]]처럼 상자를 줄여 나가야 언젠가 멈춰요.'],
      answer: js('let gram = 1000;', 'let count = 0;', 'while (gram >= 10) {', '  gram = gram / 2;', '  count++;', '}', 'console.log(`${count}번 먹었어요`);')
    },
    {
      title: '늘어나는 마을', text: ['[[people]]에 120을 담아요. 해마다 30명이 이사 와요. 200명 이상이 될 때까지, 해마다 몇 명인지 출력해 주세요.'],
      cases: [[{ people: 120 }, ['1년 뒤 150명', '2년 뒤 180명', '3년 뒤 210명']], [{ people: 170 }, ['1년 뒤 200명']], [{ people: 200 }, []]],
      need: ['while'], plan: ['people에 120 담기', '햇수 year를 0으로 만들기', '200보다 적은 동안 되풀이하기', '안에서 햇수와 인원을 늘리고 출력하기'],
      hints: ['한 바퀴에 하는 일은 셋이에요. 햇수 늘리기, 사람 늘리기, 출력하기.'],
      answer: js('let people = 120;', 'let year = 0;', 'while (people < 200) {', '  year++;', '  people += 30;', '  console.log(`${year}년 뒤 ${people}명`);', '}')
    }
  ],
  f16: [
    {
      title: '홀수일까 짝수일까', text: ['[[n]]에 7을 담고 [[홀수]]인지 [[짝수]]인지 출력해 주세요.'],
      cases: [[{ n: 7 }, ['홀수']], [{ n: 10 }, ['짝수']], [{ n: 0 }, ['짝수']]],
      plan: ['n에 7 담기', '2로 나눈 나머지가 0이면 짝수, 아니면 홀수'],
      hints: ['나머지는 [[%]]로 구해요. [[n % 2 === 0]]'],
      answer: js('const n = 7;', 'if (n % 2 === 0) {', '  console.log("짝수");', '} else {', '  console.log("홀수");', '}')
    },
    {
      title: '짝! 하는 숫자 놀이', text: ['[[last]]에 10을 담아요. 1부터 [[last]]까지 세는데, 3의 배수 차례에는 숫자 대신 [[짝]]을 출력해 주세요.'],
      cases: [[{ last: 10 }, ['1', '2', '짝', '4', '5', '짝', '7', '8', '짝', '10']], [{ last: 4 }, ['1', '2', '짝', '4']]],
      plan: ['last에 10 담기', '1부터 last까지 되풀이하기', '3의 배수면 짝, 아니면 숫자 출력하기'],
      hints: ['반복 안에 [[if]]와 [[else]]를 넣어요.'],
      answer: js('const last = 10;', 'for (let i = 1; i <= last; i++) {', '  if (i % 3 === 0) {', '    console.log("짝");', '  } else {', '    console.log(i);', '  }', '}')
    },
    {
      title: '배수만 더하기', text: ['[[n]]에 20을 담아요. 1부터 [[n]]까지의 수 가운데 3의 배수이거나 5의 배수인 수만 더해서 출력해 주세요.'],
      cases: [[{ n: 20 }, ['98']], [{ n: 10 }, ['33']], [{ n: 2 }, ['0']]],
      need: ['logic'], plan: ['n에 20 담기', '모을 상자 만들기', '1부터 n까지 되풀이하기', '3의 배수이거나 5의 배수면 더하기', '결과 출력하기'],
      hints: ['[[if (i % 3 === 0 || i % 5 === 0)]]'],
      answer: js('const n = 20;', 'let sum = 0;', 'for (let i = 1; i <= n; i++) {', '  if (i % 3 === 0 || i % 5 === 0) {', '    sum += i;', '  }', '}', 'console.log(sum);')
    }
  ],
  f17: [
    {
      title: '바닥 타일', text: ['[[w]]에 6, [[h]]에 3을 담아요. [[#]]을 가로로 [[w]]개, 세로로 [[h]]줄 깔아 주세요.'],
      cases: [[{ w: 6, h: 3 }, times(3, () => '######')], [{ w: 2, h: 4 }, times(4, () => '##')]],
      plan: ['w와 h 상자 만들기', 'h번 되풀이하기', '안에서 빈 글자에 #을 w번 붙이기', '완성한 줄 출력하기'],
      hints: ['바깥 반복은 줄, 안쪽 반복은 한 줄 속 타일이에요.', '[[let line = "";]]은 바깥 반복 안에서 줄마다 새로 만들어요.'],
      answer: js('const w = 6;', 'const h = 3;', 'for (let y = 0; y < h; y++) {', '  let line = "";', '  for (let x = 0; x < w; x++) {', '    line += "#";', '  }', '  console.log(line);', '}')
    },
    {
      title: '줄어드는 별', text: ['[[n]]에 4를 담아요. 첫 줄에는 별 [[n]]개, 다음 줄부터는 하나씩 줄어들다가 마지막 줄에는 하나만 남게 해 주세요.'],
      cases: [[{ n: 4 }, ['****', '***', '**', '*']], [{ n: 2 }, ['**', '*']]],
      plan: ['n에 4 담기', 'n부터 1까지 거꾸로 되풀이하기', '그 수만큼 별 붙이기', '줄 출력하기'],
      hints: ['바깥 반복의 수가 곧 그 줄의 별 개수예요. [[for (let y = n; y >= 1; y--)]]'],
      answer: js('const n = 4;', 'for (let y = n; y >= 1; y--) {', '  let line = "";', '  for (let x = 0; x < y; x++) {', '    line += "*";', '  }', '  console.log(line);', '}')
    },
    {
      title: '체스판', text: ['[[size]]에 4를 담아요. 가로와 세로가 [[size]]칸인 체스판을 [[■]]와 [[□]]로 그려 주세요. 왼쪽 위는 [[■]]예요.'],
      cases: [[{ size: 4 }, ['■□■□', '□■□■', '■□■□', '□■□■']], [{ size: 3 }, ['■□■', '□■□', '■□■']]],
      plan: ['size에 4 담기', '줄마다 되풀이하기', '칸마다 되풀이하기', '줄 번호와 칸 번호를 더한 값이 짝수면 ■, 아니면 □ 붙이기', '줄 출력하기'],
      hints: ['옆으로 가도, 아래로 가도 색이 바뀌어요. 줄 번호와 칸 번호를 더해 보세요.', '[[(x + y) % 2 === 0]]'],
      answer: js('const size = 4;', 'for (let y = 0; y < size; y++) {', '  let line = "";', '  for (let x = 0; x < size; x++) {', '    if ((x + y) % 2 === 0) {', '      line += "■";', '    } else {', '      line += "□";', '    }', '  }', '  console.log(line);', '}')
    }
  ],
  f18: [
    {
      title: '인사 기계', text: ['[[안녕하세요]]와 [[반가워요]]를 차례로 출력하는 함수 [[greet]]을 만들고, 세 번 불러 주세요.'],
      out: times(6, i => i % 2 ? '반가워요' : '안녕하세요'), calls: [['greet', [], ['안녕하세요', '반가워요']]], prints: true,
      plan: ['greet 함수 만들기', '안에서 두 줄 출력하기', '세 번 부르기'],
      hints: ['만드는 모양은 [[function greet() { }]], 부르는 모양은 [[greet();]]예요.'],
      answer: js('function greet() {', '  console.log("안녕하세요");', '  console.log("반가워요");', '}', '', 'greet();', 'greet();', 'greet();')
    },
    {
      title: '트럭 싣기', text: ['[[상자]]를 세 번 출력하는 함수 [[load]]를 만들어 주세요. 안에서는 반복을 써요.', '그다음 싣고, [[출발]]을 출력하고, 다시 싣고, [[출발]]을 출력해 주세요.'],
      out: ['상자', '상자', '상자', '출발', '상자', '상자', '상자', '출발'], calls: [['load', [], ['상자', '상자', '상자']]], prints: true, need: ['for'],
      plan: ['load 함수 만들기', '안에서 상자를 세 번 출력하기', 'load 부르고 출발 출력하기를 두 번'],
      hints: ['함수의 중괄호 안에 [[for]]를 통째로 넣을 수 있어요.'],
      answer: js('function load() {', '  for (let i = 0; i < 3; i++) {', '    console.log("상자");', '  }', '}', '', 'load();', 'console.log("출발");', 'load();', 'console.log("출발");')
    },
    {
      title: '함수가 부르는 함수', text: ['줄 [[----------]] 하나를 출력하는 함수 [[line]]을 만들어 주세요.', '그리고 함수 [[title]]을 만들어서, 안에서 [[line]]을 부르고, [[차곡빌딩]]을 출력하고, 다시 [[line]]을 불러 주세요. 마지막에 [[title]]을 불러요.'],
      out: ['----------', '차곡빌딩', '----------'], calls: [['title', [], ['----------', '차곡빌딩', '----------']], ['line', [], ['----------']]], prints: true,
      goals: [{ t: '[[title]]이 [[line]]을 두 번 부른다', ok: (R, h) => h.calls('line') >= 2, no: '같은 줄을 다시 쓰지 말고 [[line();]]을 불러 보세요.' }],
      plan: ['line 함수 만들기', 'title 함수 만들기', 'title 안에서 line, 이름, line', 'title 부르기'],
      hints: ['함수 안에서도 다른 함수를 부를 수 있어요.'],
      answer: js('function line() {', '  console.log("----------");', '}', '', 'function title() {', '  line();', '  console.log("차곡빌딩");', '  line();', '}', '', 'title();')
    }
  ],
  f19: [
    {
      title: '이름 불러 주기', text: ['이름을 넣으면 예시처럼 인사하는 함수 [[hello]]를 만들어 주세요.', '그리고 [[둥둥]]과 [[콩이]]에게 차례로 인사해 주세요.'],
      out: ['둥둥님, 어서 오세요', '콩이님, 어서 오세요'], calls: [['hello', ['호빵'], ['호빵님, 어서 오세요']]], prints: true,
      plan: ['name을 받는 hello 함수 만들기', '이름을 끼워 인사 출력하기', '두 번 부르기'],
      hints: ['빈칸에는 [[name]] 같은 이름을 붙여요. [[function hello(name) { }]]'],
      answer: js('function hello(name) {', '  console.log(`${name}님, 어서 오세요`);', '}', '', 'hello("둥둥");', 'hello("콩이");')
    },
    {
      title: '별점 스티커', text: ['이름과 별 개수를 넣으면 이름 뒤에 [[★]]을 그만큼 붙여 출력하는 함수 [[stars]]를 만들어 주세요.', '팥빵은 5개, 소라빵은 3개예요.'],
      out: ['팥빵 ★★★★★', '소라빵 ★★★'], calls: [['stars', ['식빵', 1], ['식빵 ★']], ['stars', ['떡', 4], ['떡 ★★★★']]], prints: true,
      plan: ['name과 count를 받는 stars 함수 만들기', '빈 글자에 별을 count번 붙이기', '이름과 별을 함께 출력하기', '두 번 부르기'],
      hints: ['17층에서 [[line += "*"]]로 글자를 쌓았던 걸 떠올려 보세요.'],
      answer: js('function stars(name, count) {', '  let line = "";', '  for (let i = 0; i < count; i++) {', '    line += "★";', '  }', '  console.log(`${name} ${line}`);', '}', '', 'stars("팥빵", 5);', 'stars("소라빵", 3);')
    },
    {
      title: '구구단 기계', text: ['수를 넣으면 그 단을 출력하는 함수 [[dan]]을 만들고, 2단을 출력해 주세요.'],
      out: times(9, i => `2 x ${i + 1} = ${2 * (i + 1)}`), calls: [['dan', [7], times(9, i => `7 x ${i + 1} = ${7 * (i + 1)}`)]], prints: true, need: ['for'],
      plan: ['n을 받는 dan 함수 만들기', '1부터 9까지 되풀이하며 출력하기', 'dan(2) 부르기'],
      hints: ['13층에서 만든 구구단을 함수 안에 넣고, 단을 빈칸으로 바꾸면 돼요.'],
      answer: js('function dan(n) {', '  for (let i = 1; i <= 9; i++) {', '    console.log(`${n} x ${i} = ${n * i}`);', '  }', '}', '', 'dan(2);')
    }
  ],
  f20: [
    {
      title: '섭씨를 화씨로', text: ['섭씨온도를 넣으면 화씨온도를 돌려주는 함수 [[toF]]를 만들어 주세요. 9를 곱하고 5로 나눈 다음 32를 더하면 돼요.', '그리고 25도를 바꾼 값을 출력해 주세요.'],
      out: ['77'], calls: [['toF', [0], 32], ['toF', [100], 212], ['toF', [-40], -40]],
      plan: ['c를 받는 toF 함수 만들기', '계산한 값을 돌려주기', 'toF(25)의 결과 출력하기'],
      hints: ['함수 안에서 출력하지 말고 [[return]]으로 돌려주세요.'],
      answer: js('function toF(c) {', '  return c * 9 / 5 + 32;', '}', '', 'console.log(toF(25));')
    },
    {
      title: '두 수의 차이', text: ['두 수의 차이를 돌려주는 함수 [[gap]]을 만들어 주세요. 어느 쪽이 크든 답은 0 이상이어야 해요.', '그리고 3과 10의 차이를 출력해 주세요.'],
      out: ['7'], calls: [['gap', [10, 3], 7], ['gap', [3, 10], 7], ['gap', [5, 5], 0]],
      plan: ['a와 b를 받는 gap 함수 만들기', 'a가 더 크면 a - b 돌려주기', '아니면 b - a 돌려주기', 'gap(3, 10)의 결과 출력하기'],
      hints: ['큰 쪽에서 작은 쪽을 빼요. [[if]]로 나눠서 [[return]]을 두 번 쓰세요.'],
      answer: js('function gap(a, b) {', '  if (a > b) {', '    return a - b;', '  }', '  return b - a;', '}', '', 'console.log(gap(3, 10));')
    },
    {
      title: '며칠 걸릴지 세는 함수', text: ['목표 금액과 하루 저금액을 넣으면 며칠이 걸리는지 돌려주는 함수 [[daysTo]]를 만들어 주세요.', '그리고 하루 1500원씩 10000원을 모으는 데 며칠이 걸리는지 출력해 주세요.'],
      out: ['7'], calls: [['daysTo', [10000, 1500], 7], ['daysTo', [3000, 1000], 3], ['daysTo', [1, 5], 1]], need: ['while'],
      plan: ['goal과 perDay를 받는 daysTo 함수 만들기', '모은 돈과 날수를 0으로 시작하기', '모자라는 동안 저금하고 날수 세기', '날수 돌려주기', 'daysTo(10000, 1500)의 결과 출력하기'],
      hints: ['15층에서 만든 저금 세기를 함수 안에 넣으면 돼요.', '반복이 끝난 다음에 [[return days;]]를 쓰세요.'],
      answer: js('function daysTo(goal, perDay) {', '  let money = 0;', '  let days = 0;', '  while (money < goal) {', '    money += perDay;', '    days++;', '  }', '  return days;', '}', '', 'console.log(daysTo(10000, 1500));')
    }
  ],
  f21: [
    {
      title: '한 줄 계산기 셋', text: ['화살표 함수 세 개를 만들어 주세요. 두 배로 만드는 [[double]], 절반으로 만드는 [[half]], 자기 자신을 곱하는 [[square]]예요.', '그리고 [[double(7)]], [[half(9)]], [[square(5)]]를 출력해 주세요.'],
      out: ['14', '4.5', '25'], calls: [['double', [8], 16], ['half', [3], 1.5], ['square', [12], 144]], need: ['arrow'],
      plan: ['double 만들기', 'half 만들기', 'square 만들기', '세 결과 출력하기'],
      hints: ['[[const double = (n) => n * 2;]] 모양으로 세 줄이에요.'],
      answer: js('const double = (n) => n * 2;', 'const half = (n) => n / 2;', 'const square = (n) => n * n;', '', 'console.log(double(7));', 'console.log(half(9));', 'console.log(square(5));')
    },
    {
      title: '짝수 판정기', text: ['수를 넣으면 짝수인지 true나 false로 돌려주는 화살표 함수 [[isEven]]을 만들고, 4를 넣은 결과를 출력해 주세요.'],
      out: ['true'], calls: [['isEven', [4], true], ['isEven', [7], false], ['isEven', [0], true]], need: ['arrow'],
      plan: ['isEven 만들기', 'isEven(4)의 결과 출력하기'],
      hints: ['비교식의 결과가 바로 true나 false예요. [[if]]는 없어도 돼요.'],
      answer: js('const isEven = (n) => n % 2 === 0;', '', 'console.log(isEven(4));')
    },
    {
      title: '할인가 계산기', text: ['값과 할인율을 넣으면 할인된 값을 돌려주는 화살표 함수 [[sale]]을 만들어 주세요. 10000원을 30% 할인하면 7000원이에요.'],
      out: ['7000'], calls: [['sale', [10000, 30], 7000], ['sale', [5000, 10], 4500], ['sale', [800, 50], 400]], need: ['arrow'],
      plan: ['price와 percent를 받는 sale 만들기', '깎을 금액을 빼서 돌려주기', 'sale(10000, 30)의 결과 출력하기'],
      hints: ['깎을 금액은 [[price * percent / 100]]이에요.'],
      answer: js('const sale = (price, percent) => price - price * percent / 100;', '', 'console.log(sale(10000, 30));')
    }
  ],
  f22: [
    {
      title: '작은 별 첫 소절', text: ['오래된 노래 ‘작은 별’의 첫 소절을 연주해 주세요.', '도 도 솔 솔 라 라 솔, 모두 일곱 음이에요.'],
      goals: [{ t: '도 도 솔 솔 라 라 솔이 차례로 들린다', ok: R => heard(R).join(' ') === '도 도 솔 솔 라 라 솔' || (heard(R).length ? `지금은 이렇게 들려요: [[${heard(R).join(' ')}]]` : '아직 아무 소리도 안 나요. [[play("도");]]로 시작하세요.') }],
      plan: ['일곱 음을 차례로 연주하기'],
      hints: ['한 음에 [[play("도");]] 한 줄이에요.'],
      answer: js('play("도");', 'play("도");', 'play("솔");', 'play("솔");', 'play("라");', 'play("라");', 'play("솔");')
    },
    {
      title: '두 번씩 치는 함수', text: ['같은 음을 두 번 연주하는 함수 [[twice]]를 만들고, 그 함수로 둘째 소절을 연주해 주세요.', '파 파 미 미 레 레 도예요. 마지막 도는 한 번만 쳐요.'],
      calls: [['twice', ['시'], ['시', '시']]], plays: true,
      goals: [
        { t: '파 파 미 미 레 레 도가 차례로 들린다', ok: R => heard(R).join(' ') === '파 파 미 미 레 레 도' || `지금은 이렇게 들려요: [[${heard(R).join(' ') || '조용함'}]]` },
        { t: '[[twice]]를 세 번 부른다', ok: (R, h) => h.calls('twice') >= 3, no: '두 번씩 나오는 음은 [[twice()]]에게 맡기세요.' }
      ],
      plan: ['note를 받는 twice 함수 만들기', '안에서 두 번 연주하기', '파, 미, 레를 twice로 연주하기', '도를 한 번 연주하기'],
      hints: ['함수 안에는 [[play(note);]]를 두 줄 써요.'],
      answer: js('function twice(note) {', '  play(note);', '  play(note);', '}', '', 'twice("파");', 'twice("미");', 'twice("레");', 'play("도");')
    },
    {
      title: '박자 기계', text: ['수를 넣으면 [[도]]와 [[쉼]]을 그만큼 번갈아 연주하는 함수 [[beat]]를 만들고, 4박자를 연주해 주세요.'],
      calls: [['beat', [3], ['도', '쉼', '도', '쉼', '도', '쉼']], ['beat', [1], ['도', '쉼']]], plays: true, need: ['for'],
      goals: [{ t: '도와 쉼이 네 번 들린다', ok: R => heard(R).join(' ') === times(4, () => '도 쉼').join(' ') || `지금은 이렇게 들려요: [[${heard(R).join(' ') || '조용함'}]]` }],
      plan: ['n을 받는 beat 함수 만들기', 'n번 되풀이하며 도와 쉼 연주하기', 'beat(4) 부르기'],
      hints: ['반복 안에서 [[play("도");]]와 [[play("쉼");]]을 차례로 써요.'],
      answer: js('function beat(n) {', '  for (let i = 0; i < n; i++) {', '    play("도");', '    play("쉼");', '  }', '}', '', 'beat(4);')
    }
  ],
  f23: [
    {
      title: '맨 앞과 맨 뒤', text: ['[[box]]에 [[연필]], [[지우개]], [[자]]를 차례로 담은 배열을 만들고, 첫 칸과 마지막 칸을 출력해 주세요.', '칸이 몇 개로 늘어나도 마지막 칸이 나와야 해요.'],
      cases: [[{ box: ['연필', '지우개', '자'] }, ['연필', '자']], [{ box: ['가', '나', '다', '라', '마'] }, ['가', '마']], [{ box: ['하나'] }, ['하나', '하나']]],
      plan: ['box 배열 만들기', '첫 칸 출력하기', '마지막 칸 출력하기'],
      hints: ['마지막 칸의 번호는 [[box.length - 1]]이에요.'],
      answer: js('const box = ["연필", "지우개", "자"];', 'console.log(box[0]);', 'console.log(box[box.length - 1]);')
    },
    {
      title: '자리 바꾸기', text: ['[[team]]에 [[콩이]], [[바둑]], [[멍멍]]을 담은 배열을 만들고, 맨 앞과 맨 뒤의 자리를 바꾼 다음 배열을 통째로 출력해 주세요.'],
      cases: [[{ team: ['콩이', '바둑', '멍멍'] }, ['["멍멍", "바둑", "콩이"]']], [{ team: ['1등', '2등', '3등'] }, ['["3등", "2등", "1등"]']]],
      plan: ['team 배열 만들기', '첫 칸의 값을 다른 상자에 잠깐 옮겨 두기', '첫 칸에 마지막 값 담기', '마지막 칸에 옮겨 둔 값 담기', '배열 출력하기'],
      hints: ['바로 덮어쓰면 원래 값이 사라져요. [[const keep = team[0];]]처럼 잠깐 옮겨 두세요.'],
      answer: js('const team = ["콩이", "바둑", "멍멍"];', 'const keep = team[0];', 'team[0] = team[2];', 'team[2] = keep;', 'console.log(team);')
    },
    {
      title: '평균 점수', text: ['[[scores]]에 80, 95, 100, 65를 담은 배열을 만들고 평균을 출력해 주세요. 점수가 몇 개든 구할 수 있어야 해요.'],
      cases: [[{ scores: [80, 95, 100, 65] }, ['85']], [{ scores: [70] }, ['70']], [{ scores: [60, 81] }, ['70.5']]],
      plan: ['scores 배열 만들기', '모을 상자 만들기', '첫 칸부터 마지막 칸까지 더하기', '칸 개수로 나눠 출력하기'],
      hints: ['[[for (let i = 0; i < scores.length; i++)]]로 모든 칸을 돌아요.', '나눌 때도 숫자 대신 [[scores.length]]를 쓰세요.'],
      answer: js('const scores = [80, 95, 100, 65];', 'let sum = 0;', 'for (let i = 0; i < scores.length; i++) {', '  sum += scores[i];', '}', 'console.log(sum / scores.length);')
    }
  ],
  f24: [
    {
      title: '장바구니 계산', text: ['[[prices]]에 1200, 3500, 800, 2500을 담은 배열을 만들고, 물건 개수와 합계를 한 줄로 출력해 주세요.'],
      cases: [[{ prices: [1200, 3500, 800, 2500] }, ['4개, 8000원']], [{ prices: [500] }, ['1개, 500원']], [{ prices: [] }, ['0개, 0원']]],
      need: ['forof'], plan: ['prices 배열 만들기', '모을 상자 만들기', '하나씩 꺼내서 더하기', '개수와 합계 출력하기'],
      hints: ['개수는 [[prices.length]]로 알 수 있어요.'],
      answer: js('const prices = [1200, 3500, 800, 2500];', 'let sum = 0;', 'for (const price of prices) {', '  sum += price;', '}', 'console.log(`${prices.length}개, ${sum}원`);')
    },
    {
      title: '두 줄을 한 줄로', text: ['[[a]]에는 [[토끼]]와 [[곰]], [[b]]에는 [[펭귄]]과 [[여우]]가 서 있어요. [[b]]에 선 동물을 차례로 [[a]]의 맨 뒤에 세운 다음 [[a]]를 출력해 주세요.'],
      cases: [[{ a: ['토끼', '곰'], b: ['펭귄', '여우'] }, ['["토끼", "곰", "펭귄", "여우"]']], [{ a: ['개'], b: ['오리', '돼지', '닭'] }, ['["개", "오리", "돼지", "닭"]']]],
      need: ['forof'], plan: ['a와 b 배열 만들기', 'b에서 하나씩 꺼내 a에 넣기', 'a 출력하기'],
      hints: ['맨 뒤에 넣기는 [[a.push(값);]]이에요.'],
      answer: js('const a = ["토끼", "곰"];', 'const b = ["펭귄", "여우"];', 'for (const name of b) {', '  a.push(name);', '}', 'console.log(a);')
    },
    {
      title: '줄이 빌 때까지', text: ['[[line]]에 [[토끼]], [[곰]], [[펭귄]]이 서 있어요. 줄이 빌 때까지 맨 앞 손님을 한 명씩 꺼내 태우고, 마지막에 [[출발]]을 출력해 주세요.'],
      cases: [[{ line: ['토끼', '곰', '펭귄'] }, ['토끼 탑승', '곰 탑승', '펭귄 탑승', '출발']], [{ line: ['여우'] }, ['여우 탑승', '출발']], [{ line: [] }, ['출발']]],
      need: ['while'], plan: ['line 배열 만들기', '줄에 누가 있는 동안 되풀이하기', '맨 앞 손님을 꺼내 탑승 출력하기', '출발 출력하기'],
      hints: ['‘누가 있는 동안’은 [[line.length > 0]]이에요.', '[[const name = line.shift();]]는 맨 앞을 꺼내서 상자에 담아요.'],
      answer: js('const line = ["토끼", "곰", "펭귄"];', 'while (line.length > 0) {', '  const name = line.shift();', '  console.log(`${name} 탑승`);', '}', 'console.log("출발");')
    }
  ],
  f25: [
    {
      title: '캐릭터 소개', text: ['[[hero]]라는 객체를 만들어 주세요. [[name]]은 [[콩이]], [[level]]은 3, [[hp]]는 50이에요.', '그리고 예시처럼 한 줄로 소개해 주세요.'],
      cases: [[{ hero: { name: '콩이', level: 3, hp: 50 } }, ['콩이 Lv.3, 체력 50']], [{ hero: { name: '나비', level: 12, hp: 340 } }, ['나비 Lv.12, 체력 340']]],
      plan: ['hero 객체 만들기', '점을 찍어 값을 꺼내 한 줄로 출력하기'],
      hints: ['객체는 [[{ name: "콩이", level: 3, hp: 50 }]] 모양이에요.', '값은 [[hero.name]]처럼 꺼내요.'],
      answer: js('const hero = {', '  name: "콩이",', '  level: 3,', '  hp: 50', '};', 'console.log(`${hero.name} Lv.${hero.level}, 체력 ${hero.hp}`);')
    },
    {
      title: '물약 마시기', text: ['[[hero]] 객체에 [[hp]]는 85, [[max]]는 100을 담아 주세요. 물약을 마시면 체력이 30 차올라요.', '그래도 [[max]]는 넘지 못해요. 마신 다음의 체력을 출력해 주세요.'],
      cases: [[{ hero: { hp: 85, max: 100 } }, ['체력 100']], [{ hero: { hp: 40, max: 100 } }, ['체력 70']], [{ hero: { hp: 200, max: 500 } }, ['체력 230']]],
      plan: ['hero 객체 만들기', 'hp를 30 늘리기', 'max를 넘었으면 max로 맞추기', '체력 출력하기'],
      hints: ['[[hero.hp += 30;]]으로 늘리고, 넘쳤는지는 [[if]]로 확인해요.'],
      answer: js('const hero = { hp: 85, max: 100 };', 'hero.hp += 30;', 'if (hero.hp > hero.max) {', '  hero.hp = hero.max;', '}', 'console.log(`체력 ${hero.hp}`);')
    },
    {
      title: '주문서 합계', text: ['[[cart]]는 주문한 음식이 든 배열이에요. 음식마다 값을 계산해 한 줄씩 출력하고, 마지막에 합계를 출력해 주세요.', '음식 목록은 미리 적어 두었어요.'],
      code: js('const cart = [', '  { name: "김밥", price: 3000, count: 2 },', '  { name: "라면", price: 4000, count: 1 }', '];', ''),
      cases: [[{ cart: [{ name: '김밥', price: 3000, count: 2 }, { name: '라면', price: 4000, count: 1 }] }, ['김밥 6000원', '라면 4000원', '합계 10000원']], [{ cart: [{ name: '떡', price: 500, count: 10 }] }, ['떡 5000원', '합계 5000원']]],
      need: ['forof'], plan: ['모을 상자 만들기', '음식을 하나씩 꺼내기', '값 곱하기 개수를 출력하고 모으기', '합계 출력하기'],
      hints: ['꺼낸 것도 객체예요. [[item.price * item.count]]처럼 써요.'],
      answer: js('const cart = [', '  { name: "김밥", price: 3000, count: 2 },', '  { name: "라면", price: 4000, count: 1 }', '];', '', 'let sum = 0;', 'for (const item of cart) {', '  const cost = item.price * item.count;', '  sum += cost;', '  console.log(`${item.name} ${cost}원`);', '}', 'console.log(`합계 ${sum}원`);')
    }
  ],
  f26: [
    {
      title: '존댓말 이름표', text: ['[[names]]에 [[오리]]와 [[거위]]를 담은 배열을 만들고, 모든 이름 뒤에 [[님]]을 붙인 새 배열을 출력해 주세요.'],
      cases: [[{ names: ['오리', '거위'] }, ['["오리님", "거위님"]']], [{ names: ['곰', '여우', '개'] }, ['["곰님", "여우님", "개님"]']]],
      need: ['map'], plan: ['names 배열 만들기', '이름마다 님을 붙인 새 배열 만들기', '새 배열 출력하기'],
      hints: ['[[names.map((n) => `${n}님`)]]'],
      answer: js('const names = ["오리", "거위"];', 'const tags = names.map((n) => `${n}님`);', 'console.log(tags);')
    },
    {
      title: '합격자 세기', text: ['[[scores]]에 55, 80, 72, 30, 90을 담아요. 60점 이상이 몇 명인지 예시처럼 출력해 주세요.'],
      cases: [[{ scores: [55, 80, 72, 30, 90] }, ['3명 합격']], [{ scores: [60, 59] }, ['1명 합격']], [{ scores: [10] }, ['0명 합격']]],
      need: ['filter'], plan: ['scores 배열 만들기', '60 이상만 골라내기', '골라낸 개수 출력하기'],
      hints: ['골라낸 배열에도 [[.length]]가 있어요.'],
      answer: js('const scores = [55, 80, 72, 30, 90];', 'const passed = scores.filter((s) => s >= 60);', 'console.log(`${passed.length}명 합격`);')
    },
    {
      title: '짝수만 골라 두 배', text: ['[[nums]]에 1부터 6까지 담은 배열을 만들고, 짝수만 골라서 두 배로 만든 배열을 출력해 주세요.'],
      cases: [[{ nums: [1, 2, 3, 4, 5, 6] }, ['[4, 8, 12]']], [{ nums: [10, 7, 30] }, ['[20, 60]']]],
      need: ['filter', 'map'], plan: ['nums 배열 만들기', '짝수만 골라내기', '두 배로 바꾸기', '출력하기'],
      hints: ['고르기와 바꾸기를 점으로 이어 쓸 수 있어요. [[nums.filter( ).map( )]]'],
      answer: js('const nums = [1, 2, 3, 4, 5, 6];', 'const result = nums.filter((n) => n % 2 === 0).map((n) => n * 2);', 'console.log(result);')
    },
    {
      title: '품절 뺀 가격표', text: ['[[goods]]에서 재고([[stock]])가 남은 물건만 골라, 예시처럼 이름과 값을 한 줄씩 출력해 주세요.', '물건 목록은 미리 적어 두었어요.'],
      code: js('const goods = [', '  { name: "연필", price: 500, stock: 3 },', '  { name: "공책", price: 2000, stock: 0 },', '  { name: "가위", price: 1500, stock: 7 }', '];', ''),
      cases: [[{ goods: [{ name: '연필', price: 500, stock: 3 }, { name: '공책', price: 2000, stock: 0 }, { name: '가위', price: 1500, stock: 7 }] }, ['연필 500원', '가위 1500원']], [{ goods: [{ name: '풀', price: 900, stock: 1 }, { name: '테이프', price: 1200, stock: 0 }] }, ['풀 900원']]],
      need: ['filter'], plan: ['재고가 0보다 큰 물건만 골라내기', '하나씩 꺼내 이름과 값 출력하기'],
      hints: ['[[goods.filter((g) => g.stock > 0)]]으로 고르고, [[for...of]]로 하나씩 출력하세요.'],
      answer: js('const goods = [', '  { name: "연필", price: 500, stock: 3 },', '  { name: "공책", price: 2000, stock: 0 },', '  { name: "가위", price: 1500, stock: 7 }', '];', '', 'const left = goods.filter((g) => g.stock > 0);', 'for (const g of left) {', '  console.log(`${g.name} ${g.price}원`);', '}')
    }
  ],
  f27: [
    {
      title: '주사위 굴리기', text: ['1부터 6까지의 수 가운데 하나를 무작위로 출력하는 주사위를 만들어 주세요.'], sample: ['4'],
      goals: [{ t: '1부터 6까지 모두 나올 수 있다', ok: (R, h) => { const got = [0, 0.2, 0.4, 0.6, 0.7, 0.99].map(v => h.rerun({}, { random: () => v }).texts.join()).join(' '); return got === '1 2 3 4 5 6' || (got === '0 1 2 3 4 5' ? '0부터 5까지 나와요. 1을 더해야 주사위가 돼요.' : '1부터 6까지의 정수가 골고루 나와야 해요.'); } }],
      plan: ['0부터 5까지의 무작위 정수 만들기', '1을 더하기', '출력하기'],
      hints: ['[[Math.floor(Math.random() * 6)]]은 0부터 5까지 나와요.'],
      answer: js('const dice = Math.floor(Math.random() * 6) + 1;', 'console.log(dice);')
    },
    {
      title: '오늘 뭐 먹지', text: ['[[menu]]에 [[김밥]], [[라면]], [[카레]], [[초밥]]을 담은 배열을 만들고, 그중 하나를 무작위로 골라 예시처럼 출력해 주세요.'], sample: ['오늘은 카레!'],
      goals: [
        { t: '네 가지가 모두 나올 수 있다', ok: (R, h) => [0.1, 0.3, 0.6, 0.9].map(v => h.rerun({}, { random: () => v }).texts.join()).join('|') === '오늘은 김밥!|오늘은 라면!|오늘은 카레!|오늘은 초밥!', no: '[[오늘은 김밥!]] 모양으로, 네 메뉴가 모두 나올 수 있어야 해요.' },
        { t: '메뉴 개수가 바뀌어도 잘 고른다', ok: (R, h) => h.rerun({ menu: ['죽', '떡'] }, { random: () => 0.99 }).texts.join() === '오늘은 떡!', no: '숫자 4 대신 [[menu.length]]를 곱해 보세요.' }
      ],
      plan: ['menu 배열 만들기', '무작위 칸 번호 만들기', '그 칸을 문장에 끼워 출력하기'],
      hints: ['[[const i = Math.floor(Math.random() * menu.length);]]'],
      answer: js('const menu = ["김밥", "라면", "카레", "초밥"];', 'const i = Math.floor(Math.random() * menu.length);', 'console.log(`오늘은 ${menu[i]}!`);')
    },
    {
      title: '앞면이 다섯 번 나올 때까지', text: ['동전을 던져서 앞면이 다섯 번 나올 때까지 몇 번 던졌는지 세어 주세요.', '[[Math.random() < 0.5]]이면 앞면이에요.'], sample: ['9번 던졌어요'],
      need: ['while'],
      goals: [
        { t: '앞면만 나오면 5번 만에 끝난다', ok: (R, h) => { const r = h.rerun({}, { random: () => 0.1 }); return r.texts.join() === '5번 던졌어요' || (r.error ? '앞면이 나와도 끝나지 않아요. 앞면을 셌는지 확인해 보세요.' : `앞면만 나왔을 때 지금 출력: [[${r.texts.join() || '없음'}]]`); } },
        { t: '뒷면과 앞면이 번갈아 나오면 10번 만에 끝난다', ok: (R, h) => { let k = 0; const r = h.rerun({}, { random: () => k++ % 2 ? 0.1 : 0.9 }); return r.texts.join() === '10번 던졌어요' || '던진 횟수는 뒷면이 나왔을 때도 늘어나야 해요.'; } }
      ],
      plan: ['앞면 수와 던진 횟수를 0으로 만들기', '앞면이 5보다 적은 동안 되풀이하기', '던진 횟수 늘리기', '앞면이면 앞면 수도 늘리기', '횟수 출력하기'],
      hints: ['세는 상자가 두 개예요. [[heads]]와 [[count]]처럼요.', '횟수는 언제나 늘리고, 앞면 수는 [[if]] 안에서만 늘려요.'],
      answer: js('let heads = 0;', 'let count = 0;', 'while (heads < 5) {', '  count++;', '  if (Math.random() < 0.5) {', '    heads++;', '  }', '}', 'console.log(`${count}번 던졌어요`);')
    }
  ],
  f28: [
    {
      title: '다음 손님', text: ['[[#next]] 버튼을 누를 때마다 배열에 든 이름이 차례로 [[#guest]]에 나와야 해요. 이름은 [[토끼]], [[곰]], [[펭귄]]이에요.', '마지막 손님 다음에는 다시 첫 손님으로 돌아가요.'],
      dom: { next: { tag: 'button', text: '다음' }, guest: { tag: 'p', text: '' } },
      goals: [
        { t: '세 번 누르면 토끼, 곰, 펭귄이 차례로 나온다', ok: (R, h) => { const s = h.sim(), got = [1, 2, 3].map(() => s.click('#next').text('#guest')); return got.join() === '토끼,곰,펭귄' || `지금은 이렇게 나와요: [[${got.map(x => x || '빈칸').join(', ')}]]`; } },
        { t: '네 번째에는 다시 토끼가 나온다', ok: (R, h) => { const t = h.sim().click('#next', 4).text('#guest'); return t === '토끼' || World.seen(t); } }
      ],
      plan: ['버튼과 글자 칸 찾기', '이름 배열과 번호 상자 만들기', '누르면 지금 번호의 이름을 보여 주기', '번호를 하나 늘리고, 끝이면 0으로 되돌리기'],
      hints: ['번호 상자는 0에서 시작하고, 이름을 보여 준 다음에 늘려요.', '[[if (i === names.length) { i = 0; }]]이나 [[i = (i + 1) % names.length;]]로 처음으로 돌아가요.'],
      answer: js('const next = document.querySelector("#next");', 'const guest = document.querySelector("#guest");', 'const names = ["토끼", "곰", "펭귄"];', 'let i = 0;', '', 'next.addEventListener("click", () => {', '  guest.textContent = names[i];', '  i = (i + 1) % names.length;', '});')
    },
    {
      title: '방 불 스위치', text: ['[[#switch]] 버튼을 누르면 [[#lamp]] 글자가 [[켜짐]]으로, 다시 누르면 [[꺼짐]]으로 바뀌게 해 주세요.'],
      dom: { switch: { tag: 'button', text: '스위치' }, lamp: { tag: 'p', text: '꺼짐' } },
      goals: [
        { t: '한 번 누르면 켜진다', ok: (R, h) => { const t = h.sim().click('#switch').text('#lamp'); return t === '켜짐' || World.seen(t); } },
        { t: '한 번 더 누르면 꺼지고, 또 누르면 켜진다', ok: (R, h) => { const s = h.sim().click('#switch', 2), a = s.text('#lamp'), b = s.click('#switch').text('#lamp'); return a === '꺼짐' && b === '켜짐' || `두 번 누르면 ${World.seen(a)}`; } }
      ],
      plan: ['버튼과 글자 칸 찾기', '불이 켜졌는지 적어 둘 상자 만들기', '누르면 상자를 뒤집기', '상자에 따라 글자 바꾸기'],
      hints: ['[[let on = false;]]로 시작하고, 누를 때마다 [[on = !on;]]으로 뒤집어요.'],
      answer: js('const button = document.querySelector("#switch");', 'const lamp = document.querySelector("#lamp");', 'let on = false;', '', 'button.addEventListener("click", () => {', '  on = !on;', '  if (on) {', '    lamp.textContent = "켜짐";', '  } else {', '    lamp.textContent = "꺼짐";', '  }', '});')
    },
    {
      title: '수량 고르기', text: ['[[#plus]]를 누르면 [[#num]]의 수가 1 늘고, [[#minus]]를 누르면 1 줄어요. 0보다 작아지면 안 돼요.'],
      dom: { minus: { tag: 'button', text: '빼기' }, num: { tag: 'p', text: '0' }, plus: { tag: 'button', text: '더하기' } },
      goals: [
        { t: '더하기 세 번, 빼기 한 번이면 2가 된다', ok: (R, h) => { const t = h.sim().click('#plus', 3).click('#minus').text('#num'); return t === '2' || World.seen(t); } },
        { t: '0에서 빼기를 눌러도 0이다', ok: (R, h) => { const s = h.sim().click('#minus', 2), a = s.text('#num'), b = s.click('#plus').text('#num'); return a === '0' && b === '1' || (a !== '0' ? World.seen(a) : `빼기를 두 번 누른 다음 더하기를 누르면 ${World.seen(b)}`); } }
      ],
      plan: ['버튼 두 개와 글자 칸 찾기', '수를 담을 상자 만들기', '더하기를 누르면 늘리고 보여 주기', '빼기를 누르면 0보다 클 때만 줄이고 보여 주기'],
      hints: ['버튼마다 [[addEventListener]]를 따로 붙여요.', '줄이기 전에 [[if (n > 0)]]으로 물어보세요.'],
      answer: js('const plus = document.querySelector("#plus");', 'const minus = document.querySelector("#minus");', 'const num = document.querySelector("#num");', 'let n = 0;', '', 'plus.addEventListener("click", () => {', '  n += 1;', '  num.textContent = n;', '});', '', 'minus.addEventListener("click", () => {', '  if (n > 0) {', '    n -= 1;', '  }', '  num.textContent = n;', '});')
    }
  ],
  f29: [
    {
      title: '라면 타이머', text: ['[[물 붓기]]를 바로 출력하고, 3초 뒤에 [[다 익었어요]]를 출력해 주세요.'], sample: ['물 붓기', '다 익었어요'],
      goals: [
        { t: '처음에는 물 붓기만 나온다', ok: (R, h) => { const s = h.sim().tick(2900); return s.outs.join() === '물 붓기' || `3초가 되기 전 출력: [[${s.outs.join(', ') || '없음'}]]`; } },
        { t: '3초가 지나면 다 익었어요가 나온다', ok: (R, h) => { const s = h.sim().tick(3100); return s.outs.join() === '물 붓기,다 익었어요' || `3초 뒤 출력: [[${s.outs.join(', ') || '없음'}]]`; } }
      ],
      plan: ['물 붓기 출력하기', '3초 뒤에 다 익었어요 출력하기'],
      hints: ['1초는 1000이에요. [[setTimeout(() => { }, 3000);]]'],
      answer: js('console.log("물 붓기");', '', 'setTimeout(() => {', '  console.log("다 익었어요");', '}, 3000);')
    },
    {
      title: '1초마다 넘어가는 자막', text: ['배열에 [[옛날 옛적에]], [[비버가 살았어요]], [[끝]]을 담아 주세요. 1초마다 한 줄씩 [[#caption]]에 보여 주고, 다 보여 주면 멈춰요.'],
      dom: { caption: { tag: 'p', text: '' } },
      goals: [
        { t: '1초마다 한 줄씩 바뀐다', ok: (R, h) => { const s = h.sim(), got = [1, 2, 3].map(() => s.tick(1000).text('#caption')); return got.join('|') === '옛날 옛적에|비버가 살았어요|끝' || `지금은 이렇게 나와요: [[${got.map(x => x || '빈칸').join(', ')}]]`; } },
        { t: '마지막 줄에서 멈춘다', ok: (R, h) => { const s = h.sim().tick(9000), t = s.text('#caption'); return !s.error && t === '끝' || `9초 뒤에는 ${World.seen(t)}`; } }
      ],
      plan: ['글자 칸 찾기', '자막 배열과 번호 상자 만들기', '1초마다 지금 번호의 자막 보여 주고 번호 늘리기', '다 보여 줬으면 타이머 멈추기'],
      hints: ['번호가 [[lines.length]]와 같아지면 다 보여 준 거예요.', '[[clearInterval(timer);]]로 멈춰요.'],
      answer: js('const caption = document.querySelector("#caption");', 'const lines = ["옛날 옛적에", "비버가 살았어요", "끝"];', 'let i = 0;', '', 'const timer = setInterval(() => {', '  caption.textContent = lines[i];', '  i++;', '  if (i === lines.length) {', '    clearInterval(timer);', '  }', '}, 1000);')
    },
    {
      title: '멈출 수 있는 초시계', text: ['1초마다 [[#time]]의 수가 1씩 늘어나는 초시계를 만들어 주세요. [[#stop]] 버튼을 누르면 그 자리에서 멈춰요.'],
      dom: { time: { tag: 'p', text: '0' }, stop: { tag: 'button', text: '멈춤' } },
      goals: [
        { t: '3초가 지나면 3이 보인다', ok: (R, h) => { const t = h.sim().tick(3000).text('#time'); return t === '3' || World.seen(t); } },
        { t: '멈춤을 누르면 더 늘지 않는다', ok: (R, h) => { const t = h.sim().tick(3000).click('#stop').tick(5000).text('#time'); return t === '3' || `멈춤을 누르고 5초 뒤에도 ${World.seen(t)}`; } }
      ],
      plan: ['글자 칸과 버튼 찾기', '초를 셀 상자 만들기', '1초마다 늘리고 보여 주기', '버튼을 누르면 타이머 멈추기'],
      hints: ['타이머를 [[const timer = setInterval(...)]]로 담아 두어야 버튼에서 멈출 수 있어요.'],
      answer: js('const time = document.querySelector("#time");', 'const stop = document.querySelector("#stop");', 'let sec = 0;', '', 'const timer = setInterval(() => {', '  sec++;', '  time.textContent = sec;', '}, 1000);', '', 'stop.addEventListener("click", () => {', '  clearInterval(timer);', '});')
    }
  ],
  f30: [
    {
      title: '가위바위보', text: ['버튼 셋 중 하나를 누르면 상대가 무작위로 손을 내고, 결과가 [[#result]]에 나오는 게임이에요.', '[[상대는 보, 이겼어요]]처럼 상대의 손과 [[이겼어요]], [[비겼어요]], [[졌어요]] 중 하나를 보여 주세요.'],
      dom: { scissors: { tag: 'button', text: '가위' }, rock: { tag: 'button', text: '바위' }, paper: { tag: 'button', text: '보' }, result: { tag: 'p', text: '' } },
      goals: [
        { t: '누르면 상대의 손과 결과가 나온다', ok: (R, h) => { const t = h.sim().click('#rock').text('#result'); return /상대는 (가위|바위|보)[,\s].*(이겼|비겼|졌)어요/.test(t) || World.seen(t); } },
        {
          t: '아홉 가지 경우의 결과가 모두 맞다', ok: (R, h) => {
            const seenHands = new Set(), win = { 가위: '보', 바위: '가위', 보: '바위' };
            for (const [id, me] of [['#scissors', '가위'], ['#rock', '바위'], ['#paper', '보']]) for (const v of [0.1, 0.5, 0.9]) {
              const t = h.sim({ random: () => v }).click(id).text('#result'), you = (/상대는 (가위|바위|보)/.exec(t) || [])[1]; if (!you) return World.seen(t);
              seenHands.add(you); const want = me === you ? '비겼' : win[me] === you ? '이겼' : '졌';
              if (!t.includes(want)) return `내가 [[${me}]], 상대가 [[${you}]]일 때는 [[${want}어요]]가 나와야 해요.`;
            }
            return seenHands.size === 3 || '상대가 세 가지 손을 모두 낼 수 있어야 해요.';
          }
        }
      ],
      plan: ['결과 칸 찾기, 손 배열 만들기', '내 손을 받는 play 함수 만들기', '상대 손을 무작위로 고르기', '비긴 경우, 이긴 경우, 나머지로 나눠 결과 보여 주기', '버튼 세 개에 play 붙이기'],
      hints: ['버튼마다 [[addEventListener("click", () => play("가위"))]]처럼 같은 함수를 불러요.', '이기는 경우는 세 가지예요. [[(me === "가위" && you === "보") || ...]]'],
      answer: js('const result = document.querySelector("#result");', 'const hands = ["가위", "바위", "보"];', '', 'function play(me) {', '  const you = hands[Math.floor(Math.random() * 3)];', '  if (me === you) {', '    result.textContent = `상대는 ${you}, 비겼어요`;', '  } else if (', '    (me === "가위" && you === "보") ||', '    (me === "바위" && you === "가위") ||', '    (me === "보" && you === "바위")', '  ) {', '    result.textContent = `상대는 ${you}, 이겼어요`;', '  } else {', '    result.textContent = `상대는 ${you}, 졌어요`;', '  }', '}', '', 'document.querySelector("#scissors").addEventListener("click", () => play("가위"));', 'document.querySelector("#rock").addEventListener("click", () => play("바위"));', 'document.querySelector("#paper").addEventListener("click", () => play("보"));')
    },
    {
      title: '강화 게임', text: ['[[#up]] 버튼을 누르면 70% 확률로 한 단계 오르고, 실패하면 한 단계 내려가요. 0강보다 내려가지는 않아요.', '지금 단계를 [[#level]]에 [[3강]]처럼 보여 주세요. 확률은 [[Math.random() < 0.7]]로 정해요.'],
      dom: { up: { tag: 'button', text: '강화하기' }, level: { tag: 'p', text: '0강' } },
      goals: [
        { t: '세 번 연달아 성공하면 3강이 된다', ok: (R, h) => { const t = h.sim({ random: () => 0.1 }).click('#up', 3).text('#level'); return t === '3강' || World.seen(t); } },
        { t: '실패하면 한 단계 내려간다', ok: (R, h) => { let k = 0; const t = h.sim({ random: () => [0.1, 0.1, 0.9][k++ % 3] }).click('#up', 3).text('#level'); return t === '1강' || `두 번 성공하고 한 번 실패했을 때 ${World.seen(t)}`; } },
        { t: '0강에서 실패해도 0강이다', ok: (R, h) => { const t = h.sim({ random: () => 0.9 }).click('#up', 2).text('#level'); return t === '0강' || World.seen(t); } },
        { t: '성공 확률이 70%다', ok: (R, h) => h.sim({ random: () => 0.69 }).click('#up').text('#level') === '1강' && h.sim({ random: () => 0.71 }).click('#up').text('#level') === '0강', no: '[[Math.random() < 0.7]]일 때 성공이에요.' }
      ],
      plan: ['버튼과 글자 칸 찾기', '단계를 담을 상자 만들기', '누르면 확률로 성공과 실패 나누기', '실패했을 때는 0보다 클 때만 내리기', '단계 보여 주기'],
      hints: ['성공이 아니면서 0보다 클 때만 내려가요. [[else if (level > 0)]]'],
      answer: js('const up = document.querySelector("#up");', 'const levelText = document.querySelector("#level");', 'let level = 0;', '', 'up.addEventListener("click", () => {', '  if (Math.random() < 0.7) {', '    level += 1;', '  } else if (level > 0) {', '    level -= 1;', '  }', '  levelText.textContent = `${level}강`;', '});')
    },
    {
      title: '10초 클릭 대결', text: ['10초 동안 [[#hit]] 버튼을 몇 번 누르는지 겨루는 게임이에요. 누를 때마다 [[#score]]의 수가 늘어요.', '[[#time]]은 10에서 1초마다 줄고, 0이 되면 [[끝]]으로 바뀌어요. 끝난 뒤에는 눌러도 점수가 오르지 않아요.'],
      dom: { hit: { tag: 'button', text: '눌러!' }, score: { tag: 'p', text: '0' }, time: { tag: 'p', text: '10' } },
      goals: [
        { t: '누른 만큼 점수가 오른다', ok: (R, h) => { const t = h.sim().click('#hit', 3).text('#score'); return t === '3' || World.seen(t); } },
        { t: '4초가 지나면 6이 보인다', ok: (R, h) => { const t = h.sim().tick(4000).text('#time'); return t === '6' || World.seen(t); } },
        { t: '10초가 지나면 끝이 보이고 더 줄지 않는다', ok: (R, h) => { const a = h.sim().tick(10000).text('#time'), b = h.sim().tick(15000).text('#time'); return a === '끝' && b === '끝' || `10초 뒤에 ${World.seen(a)}`; } },
        { t: '끝난 뒤에는 점수가 그대로다', ok: (R, h) => { const t = h.sim().click('#hit', 2).tick(11000).click('#hit', 5).text('#score'); return t === '2' || `끝난 뒤에 누르면 ${World.seen(t)}`; } }
      ],
      plan: ['버튼과 글자 칸 둘 찾기', '점수와 남은 시간 상자 만들기', '누르면 시간이 남았을 때만 점수 올리기', '1초마다 시간을 줄이고 보여 주기', '0이 되면 타이머를 멈추고 끝 보여 주기'],
      hints: ['누를 때 [[if (left > 0)]]으로 물어보거나, 끝날 때 [[hit.disabled = true;]]로 버튼을 잠가요.', '0이 됐을 때 할 일은 두 가지예요. 타이머 멈추기, 글자 바꾸기.'],
      answer: js('const hit = document.querySelector("#hit");', 'const scoreText = document.querySelector("#score");', 'const timeText = document.querySelector("#time");', 'let score = 0;', 'let left = 10;', '', 'hit.addEventListener("click", () => {', '  if (left > 0) {', '    score += 1;', '    scoreText.textContent = score;', '  }', '});', '', 'const timer = setInterval(() => {', '  left -= 1;', '  timeText.textContent = left;', '  if (left === 0) {', '    clearInterval(timer);', '    timeText.textContent = "끝";', '  }', '}, 1000);')
    }
  ]
};

/* 의뢰를 채점기가 아는 모양으로 바꾼다. 예시는 첫 번째 case에서 가져온다. 코딩 달리기 문제도 이것을 쓴다 */
const asAsk = q => {
  const out = q.out || (q.cases && q.cases[0][1]), goals = [];
  q.show = out || q.sample || null; q.exact = !!out;
  if (out) goals.push({ t: '예시와 똑같이 나온다', ok: (R, h) => sameLines(h.outs, out) });
  if (q.cases) goals.push({ t: '상자에 다른 값을 담아도 맞게 나온다', cases: q.cases.slice(1) });
  if (q.calls) goals.push({ t: q.plays ? '함수를 부르면 맞게 연주한다' : q.prints ? '함수를 부르면 맞게 출력한다' : '함수에 다른 값을 넣어도 맞게 돌려준다', calls: q.calls, prints: q.prints, plays: q.plays });
  q.goals = [...goals, ...(q.goals || []), ...(q.need || []).map(k => NEED[k])];
  q.kind = 'ask'; q.code ||= ''; return q;
};
for (const list of Object.values(REQUESTS)) list.forEach(asAsk);
/* 어떤 문법을 연습하는 의뢰인지: 목록에서 골라 풀 수 있게 정답 코드를 보고 정한다 */
const TAGS = [
  ['조건', /\bif\b/], ['for', /\bfor \(let/], ['while', /\bwhile\b/], ['함수', /\bfunction\b|=>/], ['배열', /\[(?!\d|i\]|box|team)|\.length|\.push|for \(const/], ['객체', /\{ ?\n? *name:|hero|\.price|\.hp/],
  ['map과 filter', /\.(map|filter)\(/], ['무작위', /Math\.random/], ['화면과 시간', /document\.|setTimeout|setInterval/]
];
const tagsOf = q => q.files ? webTags(q) : TAGS.filter(([, re]) => re && re.test(q.answer)).map(([name]) => name);

if (typeof module !== 'undefined') module.exports = { REQUESTS, TAGS, tagsOf, asAsk, times };
