/* ═══════════════════════════════════════════════════════════
   3-3. 증축: 31층부터는 진짜 웹페이지
   7구역 HTML, 8구역 CSS, 9구역 페이지를 움직이는 JS와 데이터

   files   시작할 때 열려 있는 파일들. prev면 앞 미션에서 쓴 코드에서 이어 간다
   answer  정답에서 바뀐 파일만
   goals   ok(q)는 보이지 않는 iframe 안에서 돌기 때문에 바깥 이름을 쓸 수 없다. q는 web.js의 채점 도우미
           net 데이터 요청을 늦추거나 끊기, store 저장된 값이 있는 채로 열기, width 화면 너비
           act 편집기나 미리보기에서 해 본 일 (complete, comment, move, multi, inspect, narrow, reload)
   ═══════════════════════════════════════════════════════════ */
ZONES.push(
  { name: '구름 정류장', topic: 'HTML', rank: '화면 목수', to: '화면 목수로', learned: '웹페이지의 뼈대를 모두 익혔어요' },
  { name: '무지개 다리', topic: 'CSS', rank: '화면 디자이너', to: '화면 디자이너로', learned: '웹페이지 꾸미기를 모두 익혔어요' },
  { name: '우주 정거장', topic: '페이지와 데이터', rank: '웹 개발자', to: '웹 개발자로', learned: '진짜 웹사이트를 만드는 법을 모두 익혔어요' }
);
/* 머리와 몸통을 갖춘 페이지. link는 style.css, script는 script.js를 잇는다 */
const sheet = (title, body, { link = true, script = false } = {}) => js('<!DOCTYPE html>', '<html lang="ko">', '<head>', '  <meta charset="utf-8">', `  <title>${title}</title>`, ...(link ? ['  <link rel="stylesheet" href="style.css">'] : []), '</head>', '<body>', ...body.map(l => '  ' + l), ...(script ? ['  <script src="script.js"><' + '/script>'] : []), '</body>', '</html>');
const SCRIPT = '<script src="script.js"><' + '/script>';

FLOORS.push(
  /* ───────────── 7구역 구름 정류장: HTML ───────────── */
  {
    id: 'f31', zone: 6, web: true, name: '첫 웹페이지', topic: 'HTML 태그', room: 'web', deco: ['화분', '책'], cards: ['tag', 'heading'], who: ['chick', '새털'],
    quiz: r => { const [a, b] = r.mix(['h1', 'h2', 'h4', 'h6']).slice(0, 2).sort(); return { ask: '화면에서 더 크게 보이는 줄은 어느 쪽일까요?', lang: 'html', code: js(`<${b}>구름</${b}>`, `<${a}>바람</${a}>`), right: '바람', wrong: ['구름', '둘이 똑같다'] }; },
    steps: [
      {
        kind: 'run', title: '진짜 웹페이지 열기', text: ['여기부터는 진짜 웹페이지를 만들어요. 코드를 쓰면 옆의 작은 브라우저에 바로 나타나요.', '웹페이지의 뼈대는 **HTML**로 써요. 먼저 확인을 눌러서 한번 열어 보세요.'],
        files: { 'index.html': js('<h1>구름 정류장</h1>', '<p>여기부터는 진짜 웹페이지예요.</p>') },
        after: '[[<h1>]]은 가장 큰 제목, [[<p>]]는 문단이에요. 인터넷의 모든 페이지가 이런 태그로 만들어져요.'
      },
      {
        kind: 'code', title: '태그는 한 쌍', text: ['태그는 여는 태그와 닫는 태그가 한 쌍이에요. 닫는 태그에는 [[/]]가 붙어요.', '제목을 내 페이지 이름으로 바꾸고, 그 아래에 [[<p>]]로 한 줄을 더 써 보세요.'],
        parts: [['<p>', '여는 태그'], ['안녕', '내용'], ['</p>', '닫는 태그']],
        files: { 'index.html': js('<h1>구름 정류장</h1>', '') }, answer: { 'index.html': js('<h1>비버의 하루</h1>', '<p>오늘도 벽돌을 쌓아요.</p>') },
        goals: [
          { t: '제목이 내가 쓴 말로 바뀐다', ok: q => q.text('h1') !== '' && q.text('h1') !== '구름 정류장', no: '[[<h1>]]과 [[</h1>]] 사이의 글자를 바꿔 보세요.' },
          { t: '[[<p>]] 문단이 하나 생긴다', ok: q => q.text('p') !== '', no: '제목 아래에 [[<p>글자</p>]]를 써 보세요.' }
        ],
        hints: ['[[<p>오늘도 벽돌을 쌓아요.</p>]] 모양이에요. 글자는 마음대로 쓰세요.']
      },
      {
        kind: 'predict', title: '제목의 크기', text: ['제목 태그는 [[h1]]부터 [[h6]]까지 있어요. 화면에서 가장 크게 보이는 줄은 어느 것일까요?'],
        files: { 'index.html': js('<h3>산</h3>', '<h1>바다</h1>', '<h2>하늘</h2>') }, options: ['바다', '산', '하늘', '셋이 똑같다'], pick: 0,
        why: '숫자가 작을수록 더 큰 제목이에요. 먼저 썼다고 커지지는 않아요.'
      },
      {
        kind: 'fix', title: '닫히지 않은 제목', text: ['아래 문단까지 제목처럼 커져 버렸어요. 브라우저는 제목이 아직 안 끝났다고 생각하고 있어요. 한 글자만 고치면 돼요.'],
        files: { 'index.html': js('<h1>오늘의 날씨<h1>', '<p>구름이 조금 끼었어요.</p>') }, answer: { 'index.html': js('<h1>오늘의 날씨</h1>', '<p>구름이 조금 끼었어요.</p>') },
        goals: [
          { t: '제목이 하나만 있다', ok: q => q.count('h1') === 1 && q.text('h1') === '오늘의 날씨', no: '제목이 아직 안 닫혔어요. 줄 끝의 [[<h1>]]을 살펴보세요.' },
          { t: '문단이 제목 바깥에 있다', ok: q => q.has('p') && !q.has('h1 p'), no: '문단이 아직 제목 안에 들어 있어요.' }
        ],
        hints: ['닫는 태그에는 빗금이 있어야 해요. [[</h1>]]']
      },
      {
        kind: 'code', keep: true, title: '내 첫 웹페이지', text: ['빈 파일에서 시작해 내 첫 웹페이지를 만들어 보세요. 주제는 좋아하는 것 무엇이든 괜찮아요.', '[[<strong>]]은 중요한 낱말을 굵게 강조하는 태그예요. 문단 안에 넣어서 써요.'],
        files: { 'index.html': '' }, answer: { 'index.html': js('<h1>비버 반장의 작업 일지</h1>', '<p>오늘은 <strong>31층</strong>을 올렸어요.</p>', '<p>내일은 구름 위에 창문을 달 거예요.</p>') },
        goals: [
          { t: '[[<h1>]] 제목이 하나 있다', ok: q => q.count('h1') === 1 && q.text('h1') !== '', no: '제목은 한 페이지에 하나만 두는 게 좋아요.' },
          { t: '[[<p>]] 문단이 두 개 이상 있다', ok: q => q.texts('p').filter(t => t).length >= 2, no: '문단마다 [[<p>]]와 [[</p>]]로 따로 감싸 주세요.' },
          { t: '문단 안에 [[<strong>]]으로 강조한 낱말이 있다', ok: q => q.text('p strong') !== '', no: '[[<p>오늘은 <strong>월요일</strong>이에요.</p>]]처럼 문단 안에서 감싸 보세요.' }
        ],
        hints: ['제목 한 줄, 문단 두 줄부터 써 보세요.', '강조할 낱말의 앞뒤를 [[<strong>]]과 [[</strong>]]으로 감싸요.']
      }
    ]
  },
  {
    id: 'f32', zone: 6, web: true, name: '편집기 익히기', topic: '개발자의 손놀림', room: 'web', deco: ['열쇠', '별'], cards: ['editor'], who: ['cat', '커서'],
    quiz: r => { const k = r.pick([['한 줄을 주석으로 만들거나 되돌리기', 'Ctrl + /'], ['지금 줄을 위나 아래로 옮기기', 'Alt + 화살표'], ['같은 낱말을 하나 더 고르기', 'Ctrl + D'], ['코드에서 낱말 찾기', 'Ctrl + F']]); return { ask: `‘${k[0]}’의 단축키는 무엇일까요?`, right: k[1], wrong: r.mix(['Ctrl + /', 'Alt + 화살표', 'Ctrl + D', 'Ctrl + F'].filter(x => x !== k[1])) }; },
    steps: [
      {
        kind: 'code', title: '다 치지 않아도 돼요', text: ['지금 쓰는 편집기는 개발자들이 쓰는 VS Code와 단축키가 같아요. 여기서 손에 익히면 그대로 가져갈 수 있어요.', '둘째 줄에서 [[<h]]까지만 쳐 보세요. 목록이 뜨면 화살표로 [[h2]]를 고르고 Enter를 눌러요. 그다음 작은 제목을 아무 말이나 쓰세요.'],
        files: { 'index.html': js('<h1>커서의 낚시터</h1>', '') }, answer: { 'index.html': js('<h1>커서의 낚시터</h1>', '<h2>오늘 잡은 물고기</h2>') },
        goals: [
          { t: '자동 완성 목록에서 골라 넣는다', act: 'complete', no: '목록이 안 보이면 Ctrl + Space를 누르거나 편집기 아래의 [[자동 완성]]을 누르세요.' },
          { t: '[[<h2>]] 작은 제목이 생긴다', ok: q => q.text('h2') !== '', no: '[[<h2>]]와 [[</h2>]] 사이에 글자를 써 보세요.' }
        ],
        hints: ['목록에서 고르기만 하면 태그 이름이 채워져요. 닫는 화살괄호 [[>]]를 치면 닫는 태그까지 저절로 생겨요.']
      },
      {
        kind: 'code', title: '잠깐 숨기기', text: ['지우기는 아깝고 지금은 안 보였으면 하는 줄이 있어요. 주석으로 만들면 화면에서 사라져요.', '[[공사 중입니다]] 줄에 커서를 두고 Ctrl + /를 누르세요. 맥에서는 ⌘ + /예요. 단추로도 할 수 있어요.'],
        files: { 'index.html': js('<h1>커서의 낚시터</h1>', '<p>공사 중입니다</p>', '<p>입장료는 공짜예요</p>') }, answer: { 'index.html': js('<h1>커서의 낚시터</h1>', '<!-- <p>공사 중입니다</p> -->', '<p>입장료는 공짜예요</p>') },
        goals: [
          { t: '주석 단축키를 쓴다', act: 'comment', no: '줄에 커서를 두고 Ctrl + /를 누르거나 편집기 아래의 [[주석]]을 누르세요.' },
          { t: '[[공사 중입니다]]는 코드에 남아 있지만 화면에서는 안 보인다', ok: q => /공사 중입니다/.test(q.html) && !q.texts('p').includes('공사 중입니다') && q.texts('p').includes('입장료는 공짜예요'), no: '다른 줄은 그대로 두고 그 줄만 주석으로 만들어 보세요.' }
        ],
        hints: ['HTML의 주석은 [[<!--]]로 시작해서 [[-->]]로 끝나요. 단축키를 한 번 더 누르면 원래대로 돌아와요.']
      },
      {
        kind: 'code', title: '줄을 통째로 옮기기', text: ['하루 일과의 순서가 뒤섞였어요. 잘라서 붙일 필요 없이, 줄에 커서를 두고 Alt + ↑ 또는 Alt + ↓를 누르면 줄이 통째로 움직여요.', '아침, 점심, 저녁 순서로 맞춰 주세요.'],
        files: { 'index.html': js('<h1>커서의 하루</h1>', '<p>저녁: 물고기 굽기</p>', '<p>아침: 기지개 켜기</p>', '<p>점심: 낚시하기</p>') }, answer: { 'index.html': js('<h1>커서의 하루</h1>', '<p>아침: 기지개 켜기</p>', '<p>점심: 낚시하기</p>', '<p>저녁: 물고기 굽기</p>') },
        goals: [
          { t: '줄 옮기기 단축키를 쓴다', act: 'move', no: 'Alt + 화살표를 누르거나 편집기 아래의 [[줄 위로]], [[줄 아래로]]를 누르세요.' },
          { t: '아침, 점심, 저녁 순서다', ok: q => q.texts('p').map(t => t.slice(0, 2)).join() === '아침,점심,저녁' || '지금 순서: ' + q.texts('p').map(t => t.slice(0, 2)).join(', ') }
        ],
        hints: ['[[저녁]] 줄에 커서를 두고 아래로 두 번 옮기면 끝나요.']
      },
      {
        kind: 'code', keep: true, title: '한꺼번에 바꾸기', text: ['메뉴가 바뀌어서 [[참치]]를 모두 [[연어]]로 고쳐야 해요. 하나씩 고치다 보면 꼭 하나를 빠뜨리죠.', '[[참치]]를 더블 클릭해서 고른 다음 Ctrl + D를 누를 때마다 다음 [[참치]]도 함께 골라져요. 다 골랐으면 그냥 치세요.'],
        files: { 'index.html': js('<h1>참치 식당</h1>', '<p>오늘의 메뉴는 참치 덮밥이에요.</p>', '<p>참치는 아침에 잡았어요.</p>', '<p>참치 포장도 돼요.</p>') }, answer: { 'index.html': js('<h1>연어 식당</h1>', '<p>오늘의 메뉴는 연어 덮밥이에요.</p>', '<p>연어는 아침에 잡았어요.</p>', '<p>연어 포장도 돼요.</p>') },
        goals: [
          { t: '같은 낱말 고르기 단축키를 쓴다', act: 'multi', no: '[[참치]]를 고른 채로 Ctrl + D를 누르거나 편집기 아래의 [[같은 낱말 고르기]]를 누르세요.' },
          { t: '[[참치]] 네 개가 모두 [[연어]]로 바뀐다', ok: q => !/참치/.test(q.html) && (q.html.match(/연어/g) || []).length === 4, no: '아직 남은 [[참치]]가 있거나 연어가 네 개가 아니에요.' }
        ],
        hints: ['커서를 [[참치]] 위에 두고 Ctrl + D를 네 번 누르면 네 곳이 모두 골라져요.', '실수했으면 Ctrl + Z로 되돌려요.'],
        after: '커서가 여러 개일 때 친 글자는 모든 자리에 똑같이 들어가요. 개발자들이 가장 아끼는 기능 가운데 하나예요.'
      }
    ]
  },
  {
    id: 'f33', zone: 6, web: true, name: '목록과 그림', topic: '목록, 그림, 링크', room: 'web', deco: ['사과', '물고기'], cards: ['list', 'img', 'link'], who: ['rabbit', '당근'],
    quiz: r => { const n = r.int(2, 4), ol = r.pick([true, false]), t = ol ? 'ol' : 'ul'; return { ask: '이 목록은 화면에 어떻게 보일까요?', lang: 'html', code: js(`<${t}>`, ...['당근', '감자', '무', '배추'].slice(0, n).map(x => `  <li>${x}</li>`), `</${t}>`), right: ol ? `번호가 붙은 ${n}줄` : `점이 붙은 ${n}줄`, wrong: [ol ? `점이 붙은 ${n}줄` : `번호가 붙은 ${n}줄`, `번호가 붙은 ${n + 1}줄`, '한 줄에 모두'] }; },
    steps: [
      {
        kind: 'run', title: '상자 속의 줄들', text: ['[[<ul>]]은 목록이고, 그 안의 [[<li>]]가 한 줄이에요. 태그 안에 태그를 넣을 때는 한 칸 들여 써요.', '[[<img>]]는 그림이에요. 안에 넣을 글자가 없어서 닫는 태그도 없어요.'],
        files: { 'index.html': js('<h1>당근의 텃밭</h1>', '<img src="images/rabbit.png" alt="하얀 토끼">', '<ul>', '  <li>당근</li>', '  <li>감자</li>', '</ul>') },
        after: '[[src]]처럼 태그 안에 적는 정보를 속성이라고 해요. [[이름="값"]] 모양으로 써요.'
      },
      {
        kind: 'code', title: '할 일 세 가지', text: ['목록에 두 줄을 더해서 할 일을 세 가지로 늘려 주세요.'],
        files: { 'index.html': js('<h1>오늘 할 일</h1>', '<ul>', '  <li>물 주기</li>', '</ul>') }, answer: { 'index.html': js('<h1>오늘 할 일</h1>', '<ul>', '  <li>물 주기</li>', '  <li>잡초 뽑기</li>', '  <li>당근 세기</li>', '</ul>') },
        goals: [{ t: '[[<ul>]] 안에 줄이 세 개 이상 있다', ok: q => q.texts('ul > li').filter(t => t).length >= 3 || `지금은 ${q.texts('ul > li').filter(t => t).length}줄이에요. [[<li>]]를 [[</ul>]]보다 위에 써 주세요.` }],
        hints: ['[[  <li>잡초 뽑기</li>]] 같은 줄을 [[</ul>]] 바로 위에 넣으세요.']
      },
      {
        kind: 'fix', title: '그림이 안 나와요', text: ['그림 자리가 깨져 있어요. 그림 파일은 [[images]] 폴더에 들어 있고, 고양이 그림의 이름은 [[cat.png]]예요.', '고친 다음에는 [[alt]]에 그림 설명도 써 주세요. 화면을 못 보는 사람에게 읽어 주는 글이에요.'],
        files: { 'index.html': js('<h1>우리 집 고양이</h1>', '<img src="images/cta.png" alt="">') }, answer: { 'index.html': js('<h1>우리 집 고양이</h1>', '<img src="images/cat.png" alt="회색 고양이">') },
        goals: [
          { t: '그림이 화면에 나온다', ok: async q => await q.until(() => q.$('img').naturalWidth > 0, 1200), no: '[[src]]의 파일 이름을 한 글자씩 비교해 보세요.' },
          { t: '[[alt]]에 그림 설명이 있다', ok: q => (q.$('img').getAttribute('alt') || '').trim().length > 0, no: '[[alt="회색 고양이"]]처럼 설명을 써 주세요.' }
        ],
        hints: ['[[cta]]와 [[cat]], 글자 순서가 달라요.']
      },
      {
        kind: 'predict', title: '순서가 있는 목록', text: ['[[<ul>]] 대신 [[<ol>]]을 쓰면 어떻게 보일까요?'],
        files: { 'index.html': js('<ol>', '  <li>씨 뿌리기</li>', '  <li>물 주기</li>', '  <li>뽑기</li>', '</ol>') }, options: ['1, 2, 3 번호가 붙는다', '점이 붙는다', '아무것도 안 붙는다'], pick: 0,
        why: '[[ol]]은 순서가 있는 목록이라 번호가 저절로 붙어요. 줄을 더하거나 빼도 번호를 다시 매길 필요가 없어요.'
      },
      {
        kind: 'code', keep: true, title: '내가 좋아하는 것', text: ['좋아하는 것을 소개하는 페이지를 만들어요. 그림 파일은 [[cat]], [[dog]], [[bear]], [[fox]], [[frog]], [[duck]], [[pig]], [[penguin]], [[beaver]], [[star]], [[apple]], [[bread]], [[fish]], [[gift]] 가운데 골라 쓰세요.', '다른 페이지로 가는 글자는 [[<a href="주소">글자</a>]]로 만들어요.'],
        files: { 'index.html': js('<h1>내가 좋아하는 것</h1>', '') }, answer: { 'index.html': js('<h1>내가 좋아하는 것</h1>', '<img src="images/bread.png" alt="갓 구운 빵">', '<ul>', '  <li>소금빵</li>', '  <li>단팥빵</li>', '  <li>크림빵</li>', '</ul>', '<p><a href="https://ko.wikipedia.org/wiki/빵">빵에 대해 더 알아보기</a></p>') },
        goals: [
          { t: '설명이 달린 그림이 나온다', ok: async q => await q.until(() => q.$$('img').some(i => i.naturalWidth > 0 && (i.getAttribute('alt') || '').trim()), 1200), no: '[[<img src="images/cat.png" alt="설명">]] 모양으로 넣어 보세요.' },
          { t: '목록에 줄이 세 개 이상 있다', ok: q => q.texts('li').filter(t => t).length >= 3, no: '[[<ul>]] 안에 [[<li>]]를 세 개 이상 넣어 주세요.' },
          { t: '다른 사이트로 가는 링크가 있다', ok: q => q.$$('a').some(a => /^https?:\/\/.+/.test(a.getAttribute('href') || '') && a.textContent.trim()), no: '[[href]]에는 [[https://]]로 시작하는 주소를 쓰고, 여는 태그와 닫는 태그 사이에 누를 글자를 넣어요.' }
        ],
        hints: ['그림, 목록, 링크를 하나씩 차례로 넣고 그때마다 화면을 확인해 보세요.', '링크는 [[<a href="https://ko.wikipedia.org">위키백과</a>]]처럼 써요.']
      }
    ]
  },
  {
    id: 'f34', zone: 6, web: true, name: '이름표와 입력 칸', topic: 'id, class, 입력', room: 'web', deco: ['선물', '우산'], cards: ['idclass', 'input'], who: ['dog', '방울'],
    quiz: r => { const k = r.pick(['#', '.']), n = r.pick(['menu', 'title', 'card']); return { ask: '이 코드가 찾는 요소는 어느 것일까요?', lang: 'js', code: `document.querySelector("${k}${n}");`, right: `<p ${k === '#' ? 'id' : 'class'}="${n}">`, wrong: [`<p ${k === '#' ? 'class' : 'id'}="${n}">`, `<${n}>`, `<p name="${n}">`] }; },
    steps: [
      {
        kind: 'run', title: '이름표 두 가지', text: ['28층에서 [[#bell]]로 초인종을 찾았죠? 그 이름표를 HTML에서는 이렇게 붙여요.', '[[id]]는 한 페이지에 하나뿐인 이름이고, [[class]]는 여럿이 함께 쓰는 이름이에요.'],
        files: { 'index.html': js('<h1 id="title">방울 분식</h1>', '<p class="menu">떡볶이</p>', '<p class="menu">순대</p>', SCRIPT), 'script.js': js('const title = document.querySelector("#title");', 'const menus = document.querySelectorAll(".menu");', '', 'title.textContent = `메뉴가 ${menus.length}개예요`;') },
        after: 'id는 [[#]], class는 [[.]]을 붙여서 찾아요. [[querySelectorAll]]은 맞는 것을 모두 찾아서 배열처럼 돌려줘요.'
      },
      {
        kind: 'code', title: '이름표 붙이기', text: ['제목에는 [[id="shop"]]을, 메뉴 세 줄에는 모두 [[class="menu"]]를 붙여 주세요.'],
        files: { 'index.html': js('<h1>방울 분식</h1>', '<ul>', '  <li>떡볶이</li>', '  <li>순대</li>', '  <li>튀김</li>', '</ul>') }, answer: { 'index.html': js('<h1 id="shop">방울 분식</h1>', '<ul>', '  <li class="menu">떡볶이</li>', '  <li class="menu">순대</li>', '  <li class="menu">튀김</li>', '</ul>') },
        goals: [
          { t: '제목을 [[#shop]]으로 찾을 수 있다', ok: q => q.has('h1#shop'), no: '[[<h1 id="shop">]]처럼 여는 태그 안에 써요.' },
          { t: '[[.menu]]로 메뉴 세 줄을 모두 찾을 수 있다', ok: q => q.count('li.menu') === 3 || `지금은 ${q.count('li.menu')}줄이 찾아져요.` }
        ],
        hints: ['이름표는 여는 태그의 이름 뒤에 한 칸 띄고 써요. [[<li class="menu">]]', '앞에서 배운 여러 곳 함께 고르기를 쓰면 금방이에요.']
      },
      {
        kind: 'predict', title: '같은 이름이 여럿일 때', text: ['[[class]]가 같은 요소가 셋이에요. [[querySelector]]는 무엇을 찾을까요? 콘솔에 나올 글자를 골라 보세요.'],
        files: { 'index.html': js('<p class="dog">방울</p>', '<p class="dog">멍멍</p>', '<p class="dog">콩이</p>', SCRIPT), 'script.js': js('const dog = document.querySelector(".dog");', 'console.log(dog.textContent);') }, show: 'script.js', options: ['방울', '콩이', '방울멍멍콩이', '에러'], pick: 0,
        why: '[[querySelector]]는 위에서부터 처음 만난 하나만 찾아요. 모두 찾으려면 [[querySelectorAll]]이에요.'
      },
      {
        kind: 'code', title: '글자를 받는 칸', text: ['[[<input>]]은 글자를 받는 칸이에요. 무엇을 쓰는 칸인지 [[<label>]]로 알려 줘요. [[for]]와 [[id]]에 같은 이름을 쓰면 둘이 이어져요.', '이름을 받는 칸과 [[인사하기]] 버튼을 만들어 주세요.'],
        files: { 'index.html': js('<h1>방명록</h1>', '<label for="name">이름</label>', '') }, answer: { 'index.html': js('<h1>방명록</h1>', '<label for="name">이름</label>', '<input id="name">', '<button>인사하기</button>') },
        goals: [
          { t: '[[이름]] 글자를 누르면 입력 칸이 선택된다', ok: q => { const l = q.$('label'); return !!(l && l.control && l.control.tagName === 'INPUT'); }, no: '[[<input id="name">]]처럼 label의 [[for]]와 똑같은 [[id]]를 써야 해요.' },
          { t: '[[인사하기]] 버튼이 있다', ok: q => q.texts('button').includes('인사하기'), no: '[[<button>인사하기</button>]]를 써 보세요.' }
        ],
        hints: ['[[<input>]]은 [[<img>]]처럼 닫는 태그가 없어요.']
      },
      {
        kind: 'code', keep: true, title: '산책 모임 신청서', text: ['산책 모임 신청서를 만들어 주세요. 이름과 사는 층을 받는 칸이 하나씩 필요하고, 칸마다 [[<label>]]이 이어져 있어야 해요.', '개를 좋아하는지 고르는 네모 칸은 [[<input type="checkbox">]]로 만들어요. 마지막에는 신청 버튼을 두세요.'],
        files: { 'index.html': js('<h1>산책 모임 신청서</h1>', '') },
        answer: { 'index.html': js('<h1>산책 모임 신청서</h1>', '<p>', '  <label for="name">이름</label>', '  <input id="name" placeholder="비버">', '</p>', '<p>', '  <label for="floor">사는 층</label>', '  <input id="floor" type="number">', '</p>', '<p>', '  <input id="dog" type="checkbox">', '  <label for="dog">개를 좋아해요</label>', '</p>', '<button>신청하기</button>') },
        goals: [
          { t: '글자를 받는 칸이 두 개 이상이다', ok: q => q.$$('input').filter(i => !/checkbox|radio/.test(i.type)).length >= 2, no: '이름을 받는 칸과 층을 받는 칸을 따로 만들어 주세요.' },
          { t: '네모 칸이 있다', ok: q => q.has('input[type=checkbox]'), no: '[[<input type="checkbox">]]를 넣어 보세요.' },
          { t: '모든 칸에 [[<label>]]이 이어져 있다', ok: q => q.$$('input').length >= 3 && q.$$('input').every(i => i.labels && i.labels.length > 0), no: '칸의 [[id]]와 label의 [[for]]가 서로 같은지 하나씩 확인해 보세요.' },
          { t: '신청 버튼이 있다', ok: q => q.texts('button').some(t => t), no: '[[<button>]]을 마지막에 넣어 주세요.' }
        ],
        hints: ['한 칸에 [[label]] 하나와 [[input]] 하나, 이 묶음을 세 번 만들면 돼요.', '[[id]]는 겹치면 안 돼요. [[name]], [[floor]], [[dog]]처럼 다르게 지으세요.']
      }
    ]
  },
  {
    id: 'f35', zone: 6, web: true, name: '소개 페이지', topic: '7구역 마감', boss: true, room: 'web', deco: ['별', '모자'], cards: ['skeleton', 'section'], who: ['fox', '노을'],
    quiz: r => { const k = r.pick([['브라우저 탭에 보이는 이름', '<title>'], ['화면에 보이는 내용 전체', '<body>'], ['화면에는 안 보이는 정보를 모아 두는 곳', '<head>']]); return { ask: `${k[0]}을 담는 태그는 무엇일까요?`, right: k[1], wrong: ['<title>', '<body>', '<head>', '<h1>'].filter(x => x !== k[1]).slice(0, 3) }; },
    steps: [
      {
        kind: 'run', title: '페이지의 뼈대', text: ['지금까지는 몸통만 썼지만, 진짜 웹페이지에는 머리도 있어요. [[<head>]]에는 화면에 안 보이는 정보를, [[<body>]]에는 보이는 내용을 담아요.', '확인을 누른 다음 작은 브라우저의 탭 이름을 보세요. [[<title>]]에 쓴 글자예요.'],
        files: { 'index.html': sheet('노을의 페이지', ['<h1>안녕하세요</h1>', '<p>저는 여우 노을이에요.</p>'], { link: false }) },
        list: ['[[<!DOCTYPE html>]] 이 파일은 HTML이라는 표시', '[[<html lang="ko">]] 한국어로 쓴 페이지', '[[<meta charset="utf-8">]] 한글이 깨지지 않게 하는 줄', '[[<title>]] 탭에 보이는 이름'],
        after: '이 뼈대는 외우지 않아도 돼요. 빈 파일에서 [[!]]를 치고 Tab을 누르면 한 번에 나와요. VS Code에서도 똑같은데, 거기서는 [[lang="en"]]으로 나오니까 [[ko]]로 바꿔 주세요.'
      },
      {
        kind: 'fix', title: '자리가 바뀐 태그', text: ['탭에 이름이 안 나오고, 제목은 엉뚱한 곳에 있어요. 머리에 있어야 할 줄과 몸통에 있어야 할 줄이 서로 바뀌었어요.'],
        files: { 'index.html': js('<!DOCTYPE html>', '<html lang="ko">', '<head>', '  <meta charset="utf-8">', '  <h1>노을의 여행 사진</h1>', '</head>', '<body>', '  <title>노을의 여행</title>', '  <p>바다에 다녀왔어요.</p>', '</body>', '</html>') },
        answer: { 'index.html': js('<!DOCTYPE html>', '<html lang="ko">', '<head>', '  <meta charset="utf-8">', '  <title>노을의 여행</title>', '</head>', '<body>', '  <h1>노을의 여행 사진</h1>', '  <p>바다에 다녀왔어요.</p>', '</body>', '</html>') },
        goals: [
          { t: '[[<title>]]이 머리 안에 있다', ok: q => /<head>[\s\S]*<title>[^<]+<\/title>[\s\S]*<\/head>/.test(q.html), no: '[[<title>]] 줄을 [[<head>]]와 [[</head>]] 사이로 옮겨 주세요.' },
          { t: '[[<h1>]]이 몸통 안에 있다', ok: q => /<body>[\s\S]*<h1>[^<]+<\/h1>[\s\S]*<\/body>/.test(q.html) && !/<head>[\s\S]*<h1>[\s\S]*<\/head>/.test(q.html), no: '[[<h1>]] 줄을 [[<body>]] 안으로 옮겨 주세요.' }
        ],
        hints: ['줄에 커서를 두고 Alt + 화살표로 옮기면 편해요.']
      },
      {
        kind: 'code', keep: true, title: '내 소개 페이지', text: ['빈 파일에서 시작해 나를 소개하는 페이지를 완성하세요. 지어낸 인물이어도 좋아요.', '내용은 [[<header>]], [[<main>]], [[<footer>]]로 나눠 담아요. 셋 다 아무 모양이 없는 상자지만, 이름만 봐도 무엇이 들었는지 알 수 있어요.'],
        files: { 'index.html': '' },
        answer: { 'index.html': js('<!DOCTYPE html>', '<html lang="ko">', '<head>', '  <meta charset="utf-8">', '  <title>비버 반장 소개</title>', '</head>', '<body>', '  <header>', '    <h1>비버 반장</h1>', '    <img src="images/beaver.png" alt="안전모를 쓴 비버">', '  </header>', '  <main>', '    <h2>잘하는 일</h2>', '    <ul>', '      <li>벽돌 쌓기</li>', '      <li>나무 자르기</li>', '      <li>도면 그리기</li>', '    </ul>', '  </main>', '  <footer>', '    <p>차곡빌딩 현장 사무소</p>', '  </footer>', '</body>', '</html>') },
        goals: [
          { t: '[[<!DOCTYPE html>]]로 시작하고 언어와 글자 방식이 적혀 있다', ok: q => /^\s*<!doctype html>/i.test(q.html) && /<html[^>]*lang=["']?ko/i.test(q.html) && /<meta[^>]*charset=["']?utf-8/i.test(q.html), no: '빈 파일에서 [[!]]를 치고 Tab을 누르면 뼈대가 한 번에 나와요.' },
          { t: '탭 이름이 있다', ok: q => q.title().trim() !== '' && q.title() !== 'Document', no: '[[<title>]] 안에 내 페이지 이름을 써 주세요.' },
          { t: '[[<header>]], [[<main>]], [[<footer>]]로 나눠 담았다', ok: q => ['header', 'main', 'footer'].every(t => q.text(t) !== ''), no: '세 상자에 모두 내용이 들어 있어야 해요.' },
          { t: '제목, 설명이 달린 그림, 세 줄 이상의 목록이 있다', ok: async q => q.text('h1') !== '' && q.count('li') >= 3 && await q.until(() => q.$$('img').some(i => i.naturalWidth > 0 && (i.getAttribute('alt') || '').trim()), 1200), no: '[[<h1>]], [[<img src alt>]], [[<li>]] 세 개 이상이 모두 있는지 확인해 보세요.' }
        ],
        hints: ['먼저 [[!]] 다음 Tab으로 뼈대를 만들고, [[<body>]] 안에 상자 세 개를 쓰세요.', '[[header]]에는 이름과 그림, [[main]]에는 목록, [[footer]]에는 한 줄 인사를 넣어 보세요.'],
        after: '빈 파일에서 시작해 웹페이지 한 장을 온전히 만들었어요. 이제 이 뼈대에 색과 모양을 입힐 차례예요.'
      }
    ]
  },

  /* ───────────── 8구역 무지개 다리: CSS ───────────── */
  {
    id: 'f36', zone: 7, web: true, name: '색칠하기', topic: 'CSS', room: 'web', deco: ['화분', '별'], cards: ['rule', 'classsel'], who: ['frog', '물감'],
    quiz: r => { const [a, b] = r.mix([['red', '빨강'], ['blue', '파랑'], ['green', '초록']]); return { ask: '글자는 무슨 색으로 보일까요?', lang: 'css', code: js(`p { color: ${a[0]}; }`, `p { color: ${b[0]}; }`), right: b[1], wrong: [a[1], '두 색이 섞인 색', '검정'] }; },
    steps: [
      {
        kind: 'run', title: '모양을 맡는 파일', text: ['HTML이 뼈대라면 **CSS**는 색과 모양이에요. [[style.css]] 파일에 따로 쓰고, HTML의 [[<link>]] 한 줄로 이어요.', '규칙 하나는 ‘어디를, 무엇을, 어떻게’예요.'],
        parts: [['h1', '어디를'], ['color', '무엇을'], ['tomato', '어떻게']],
        files: { 'index.html': sheet('물감 가게', ['<h1>물감 가게</h1>', '<p>색이 필요하면 오세요.</p>']), 'style.css': js('h1 {', '  color: tomato;', '}') }, show: 'style.css',
        after: '[[tomato]]를 [[green]]이나 [[#3f7fd9]]로 바꿔 보세요. 쓰는 대로 화면이 바뀌어요. [[#3f7fd9]] 같은 여섯 글자는 색 번호예요.'
      },
      {
        kind: 'code', title: '하늘색 배경', text: ['페이지 전체의 배경은 [[body]]에 칠해요. 배경은 [[background]], 글자색은 [[color]]예요.', '배경을 [[skyblue]]로, 제목 글자를 [[white]]로 바꿔 주세요.'],
        files: { 'index.html': sheet('물감 가게', ['<h1>물감 가게</h1>', '<p>색이 필요하면 오세요.</p>']), 'style.css': js('body {', '  ', '}', '', 'h1 {', '  ', '}') }, show: 'style.css',
        answer: { 'style.css': js('body {', '  background: skyblue;', '}', '', 'h1 {', '  color: white;', '}') },
        goals: [
          { t: '배경이 [[skyblue]]다', ok: q => q.css('body', 'background-color') === q.color('skyblue') || q.css('html', 'background-color') === q.color('skyblue'), no: '[[body]]의 중괄호 안에 [[background: skyblue;]]를 써 보세요.' },
          { t: '제목이 [[white]]다', ok: q => q.css('h1', 'color') === q.color('white'), no: '[[h1]]의 중괄호 안에 [[color: white;]]를 써 보세요.' }
        ],
        hints: ['한 줄은 [[무엇을: 어떻게;]] 모양이에요. 콜론과 세미콜론을 잊지 마세요.']
      },
      {
        kind: 'fix', title: '말이 안 통하는 두 줄', text: ['색도 크기도 그대로예요. CSS는 잘못 쓴 줄을 만나면 에러 쪽지 없이 조용히 건너뛰어요. 그래서 더 꼼꼼히 봐야 해요.'],
        files: { 'index.html': sheet('물감 가게', ['<h1>물감 가게</h1>']), 'style.css': js('h1 {', '  color: navy', '  font-size: 48px;', '}') }, show: 'style.css',
        answer: { 'style.css': js('h1 {', '  color: navy;', '  font-size: 48px;', '}') },
        goals: [
          { t: '제목이 남색이다', ok: q => q.css('h1', 'color') === q.color('navy'), no: '두 줄이 한 줄로 이어져 읽히고 있어요. 첫 줄이 어디서 끝나는지 알려 줘야 해요.' },
          { t: '제목 크기가 48px이다', ok: q => q.px('h1', 'font-size') === 48, no: '크기가 아직 그대로예요.' }
        ],
        hints: ['[[navy]] 뒤에 무언가 빠졌어요.'],
        after: '에러가 안 나오는 게 CSS의 까다로운 점이에요. 안 먹히는 줄이 있으면 바로 윗줄의 세미콜론부터 확인하세요.'
      },
      {
        kind: 'predict', title: '나중에 쓴 줄', text: ['같은 곳을 두 번 칠하면 어떻게 될까요?'],
        files: { 'index.html': sheet('물감 가게', ['<p>무슨 색일까요?</p>']), 'style.css': js('p { color: red; font-size: 32px; }', 'p { color: blue; }') }, show: 'style.css', options: ['파랑', '빨강', '보라', '에러가 나서 검정'], pick: 0,
        why: '이름이 같으면 나중에 쓴 줄이 이겨요. 크기는 두 번째 줄에서 건드리지 않았으니까 32px 그대로예요.'
      },
      {
        kind: 'code', keep: true, title: '이름표로 골라 칠하기', text: ['[[class]]가 붙은 요소만 칠하려면 이름 앞에 점을 찍어요. [[.hot]]은 [[class="hot"]]인 요소를 모두 골라요.', '[[style.css]]를 빈 파일에서 시작해 마음대로 꾸며 보세요. 아래 네 가지는 꼭 들어가야 해요.'],
        files: { 'index.html': sheet('오늘의 물감', ['<h1>오늘의 물감</h1>', '<p class="hot">불타는 노을</p>', '<p class="cool">깊은 바다</p>', '<p class="hot">잘 익은 딸기</p>']), 'style.css': '' }, show: 'style.css',
        answer: { 'style.css': js('body {', '  background: #fff3dc;', '  text-align: center;', '}', '', 'h1 {', '  color: #7656b1;', '  font-size: 48px;', '}', '', '.hot {', '  color: white;', '  background: tomato;', '}', '', '.cool {', '  color: white;', '  background: navy;', '}') },
        goals: [
          { t: '페이지 배경에 색이 있다', ok: q => !['rgba(0, 0, 0, 0)', 'rgb(255, 255, 255)'].includes(q.css('body', 'background-color')), no: '[[body]]에 [[background]]를 써 보세요.' },
          { t: '제목 크기가 40px 이상이다', ok: q => q.px('h1', 'font-size') >= 40 || `지금 제목은 ${Math.round(q.px('h1', 'font-size'))}px이에요.` },
          { t: '글자가 가운데에 있다', ok: q => q.css('h1', 'text-align') === 'center', no: '[[text-align: center;]]를 [[body]]에 쓰면 모두 가운데로 와요.' },
          { t: '[[.hot]]과 [[.cool]]의 배경색이 서로 다르다', ok: q => { const a = q.css('.hot', 'background-color'), b = q.css('.cool', 'background-color'), no = 'rgba(0, 0, 0, 0)'; return a !== no && b !== no && a !== b; }, no: '[[.hot { background: tomato; }]]처럼 이름 앞에 점을 찍어서 하나씩 칠해 보세요.' }
        ],
        hints: ['[[body]], [[h1]], [[.hot]], [[.cool]], 이렇게 중괄호 네 벌을 먼저 써 놓고 채워 보세요.', '편집기에서 [[back]]까지만 쳐도 [[background]]가 목록에 나와요.']
      }
    ]
  },
  {
    id: 'f37', zone: 7, web: true, name: '여백 상자', topic: '여백과 테두리', room: 'web', deco: ['선물', '책'], cards: ['padding', 'margin', 'border'], who: ['bear', '도톰'],
    quiz: r => { const w = r.pick([100, 200, 300]), p = r.pick([10, 20]); return { ask: '상자가 화면에서 차지하는 너비는 몇 px일까요? (box-sizing은 쓰지 않았어요)', lang: 'css', code: js('.box {', `  width: ${w}px;`, `  padding: ${p}px;`, '}'), right: `${w + p * 2}px`, wrong: [`${w}px`, `${w + p}px`, `${w - p * 2}px`] }; },
    steps: [
      {
        kind: 'run', act: 'inspect', title: '모든 것은 상자', text: ['화면의 모든 요소는 상자예요. 상자에는 안쪽 여백([[padding]]), 테두리([[border]]), 바깥 여백([[margin]])이 있어요.', '확인을 누른 다음 화면 위의 [[상자 보기]]를 켜고 카드를 가리켜 보세요. 초록이 안쪽 여백, 노랑이 테두리, 주황이 바깥 여백이에요.'],
        files: { 'index.html': sheet('도톰 이불집', ['<div class="card">', '  <h2>겨울 이불</h2>', '  <p>솜을 두 배로 넣었어요.</p>', '</div>']), 'style.css': js('.card {', '  background: #ffe9dc;', '  padding: 24px;', '  border: 6px solid #d2553a;', '  margin: 30px;', '}') }, show: 'style.css',
        after: '개발자들은 진짜 브라우저에서 F12를 눌러 이런 그림을 봐요. 모양이 이상할 때 가장 먼저 하는 일이에요. [[<div>]]는 여럿을 한데 묶는 이름 없는 상자예요.'
      },
      {
        kind: 'code', title: '숨 쉴 틈 주기', text: ['글자가 상자 끝에 딱 붙어서 답답해요. [[.card]]의 안쪽 여백을 [[20px]], 아래쪽 바깥 여백([[margin-bottom]])을 [[16px]], 모서리 둥글기([[border-radius]])를 [[12px]]로 해 주세요.'],
        files: { 'index.html': sheet('도톰 이불집', ['<div class="card">겨울 이불</div>', '<div class="card">여름 이불</div>', '<div class="card">낮잠 이불</div>']), 'style.css': js('.card {', '  background: #cfe6ff;', '  ', '}') }, show: 'style.css',
        answer: { 'style.css': js('.card {', '  background: #cfe6ff;', '  padding: 20px;', '  margin-bottom: 16px;', '  border-radius: 12px;', '}') },
        goals: [
          { t: '안쪽 여백이 네 방향 모두 20px이다', ok: q => ['top', 'right', 'bottom', 'left'].every(d => q.px('.card', 'padding-' + d) === 20), no: '[[padding: 20px;]]은 네 방향에 한꺼번에 들어가요.' },
          { t: '카드와 카드 사이가 16px 벌어진다', ok: q => q.near(q.box('.card:nth-of-type(2)').y - q.box('.card').bottom, 16), no: '[[margin-bottom: 16px;]]을 써 보세요.' },
          { t: '모서리가 12px만큼 둥글다', ok: q => q.px('.card', 'border-top-left-radius') === 12, no: '[[border-radius: 12px;]]를 써 보세요.' }
        ],
        hints: ['세 줄을 더 쓰면 돼요. [[padding]], [[margin-bottom]], [[border-radius]] 순서로요.']
      },
      {
        kind: 'predict', title: '상자의 진짜 너비', text: ['[[width]]는 내용이 들어가는 부분의 너비예요. 그렇다면 색칠된 상자는 화면에서 몇 px로 보일까요?'],
        files: { 'index.html': sheet('도톰 이불집', ['<div class="box">내 너비는?</div>']), 'style.css': js('.box {', '  width: 200px;', '  padding: 20px;', '  background: gold;', '}') }, show: 'style.css', options: ['240px', '200px', '220px', '160px'], pick: 0,
        why: '200에 왼쪽 20과 오른쪽 20이 더해져요. 계산이 번거로워서 개발자들은 [[box-sizing: border-box;]]를 써서 여백까지 합친 너비가 200이 되게 해요.'
      },
      {
        kind: 'fix', title: '가운데로 안 와요', text: ['카드를 화면 가운데에 두고 싶은데 왼쪽에 붙어 있어요. 값을 두 개 쓰면 첫 번째는 위아래, 두 번째는 왼쪽과 오른쪽이에요.', '[[auto]]는 남는 자리를 똑같이 나눠 가지라는 뜻이에요.'],
        files: { 'index.html': sheet('도톰 이불집', ['<div class="card">낮잠 이불</div>']), 'style.css': js('.card {', '  width: 300px;', '  margin: auto 0;', '  padding: 24px;', '  background: #ffe27a;', '}') }, show: 'style.css',
        answer: { 'style.css': js('.card {', '  width: 300px;', '  margin: 0 auto;', '  padding: 24px;', '  background: #ffe27a;', '}') },
        goals: [{ t: '카드 왼쪽과 오른쪽의 빈 자리가 같다', ok: q => { const b = q.box('.card'), w = document.documentElement.clientWidth; return q.near(b.x, w - b.right, 3) || `왼쪽은 ${Math.round(b.x)}px, 오른쪽은 ${Math.round(w - b.right)}px 비어 있어요.`; } }],
        hints: ['남는 자리를 나눠야 하는 쪽은 왼쪽과 오른쪽, 그러니까 두 번째 값이에요.']
      },
      {
        kind: 'code', keep: true, title: '명함 만들기', text: ['빈 [[style.css]]에서 시작해 명함을 꾸며 보세요. 꾸미는 방법은 자유예요.'],
        files: { 'index.html': sheet('내 명함', ['<div class="card">', '  <img src="images/bear.png" alt="곰 도톰" width="96">', '  <h1>도톰</h1>', '  <p>이불 장인</p>', '</div>']), 'style.css': '' }, show: 'style.css',
        answer: { 'style.css': js('body {', '  background: #2f5cb0;', '}', '', '.card {', '  width: 320px;', '  margin: 40px auto;', '  padding: 28px;', '  background: #fffdf6;', '  border: 4px solid #2b2a3d;', '  border-radius: 20px;', '  text-align: center;', '}') },
        goals: [
          { t: '명함 너비가 200px에서 500px 사이다', ok: q => { const w = Math.round(q.box('.card').width); return w >= 200 && w <= 500 || `지금 너비는 ${w}px이에요.`; } },
          { t: '명함이 화면 가운데에 있다', ok: q => { const b = q.box('.card'); return b.width < 700 && q.near(b.x, document.documentElement.clientWidth - b.right, 3); }, no: '너비를 정한 다음 왼쪽과 오른쪽 바깥 여백을 [[auto]]로 해 보세요.' },
          { t: '안쪽 여백이 16px 이상이다', ok: q => q.px('.card', 'padding-top') >= 16 && q.px('.card', 'padding-left') >= 16, no: '[[.card]]에 [[padding]]을 써 보세요.' },
          { t: '모서리가 둥글고, 배경이나 테두리가 있다', ok: q => q.px('.card', 'border-top-left-radius') > 0 && (q.css('.card', 'background-color') !== 'rgba(0, 0, 0, 0)' || q.px('.card', 'border-top-width') > 0), no: '[[border-radius]]와 [[background]]를 써 보세요.' }
        ],
        hints: ['[[.card { }]] 하나에 너비, 바깥 여백, 안쪽 여백, 배경을 차례로 써 보세요.', '가운데로 보내기는 [[margin: 40px auto;]]예요.']
      }
    ]
  },
  {
    id: 'f38', zone: 7, web: true, name: '나란히 놓기', topic: 'flex', room: 'web', deco: ['물고기', '공'], cards: ['flex', 'gap'], who: ['penguin', '나란'],
    quiz: r => { const k = r.pick([['center', '셋이 가운데에 모인다'], ['space-between', '양쪽 끝에 붙고 사이가 똑같이 벌어진다'], ['flex-end', '셋이 오른쪽 끝에 모인다']]); return { ask: '펭귄 세 마리는 어떻게 설까요?', lang: 'css', code: js('.row {', '  display: flex;', `  justify-content: ${k[0]};`, '}'), right: k[1], wrong: ['셋이 가운데에 모인다', '양쪽 끝에 붙고 사이가 똑같이 벌어진다', '셋이 오른쪽 끝에 모인다', '세로로 선다'].filter(x => x !== k[1]).slice(0, 3) }; },
    steps: [
      {
        kind: 'run', title: '한 줄로 서기', text: ['상자는 원래 아래로 쌓여요. 감싸는 상자에 [[display: flex;]]를 쓰면 그 안의 상자들이 옆으로 나란히 서요.', '[[gap]]은 상자와 상자 사이의 틈이에요.'],
        files: { 'index.html': sheet('펭귄 줄 서기', ['<div class="row">', '  <img src="images/penguin.png" alt="펭귄" width="80">', '  <img src="images/penguin.png" alt="펭귄" width="80">', '  <img src="images/penguin.png" alt="펭귄" width="80">', '</div>']), 'style.css': js('.row {', '  display: flex;', '  gap: 24px;', '  background: #cdeafa;', '  padding: 16px;', '}') }, show: 'style.css',
        after: '줄을 세우는 건 펭귄이 아니라 펭귄을 감싼 [[.row]]의 일이에요. 그래서 규칙도 [[.row]]에 써요.'
      },
      {
        kind: 'code', title: '가로 메뉴', text: ['사이트 위쪽에 있는 메뉴는 대부분 목록을 가로로 세운 거예요. [[.menu]]를 가로로 세우고 사이를 [[20px]] 띄워 주세요.'],
        files: { 'index.html': sheet('나란 얼음 가게', ['<ul class="menu">', '  <li>빙수</li>', '  <li>얼음과자</li>', '  <li>찾아오는 길</li>', '</ul>']), 'style.css': js('.menu {', '  list-style: none;', '  padding: 16px;', '  background: #2f5cb0;', '  color: white;', '  ', '}') }, show: 'style.css',
        answer: { 'style.css': js('.menu {', '  list-style: none;', '  padding: 16px;', '  background: #2f5cb0;', '  color: white;', '  display: flex;', '  gap: 20px;', '}') },
        goals: [
          { t: '메뉴 셋이 한 줄에 있다', ok: q => { const y = q.$$('.menu li').map(e => Math.round(e.getBoundingClientRect().y)); return y.every(v => v === y[0]); }, no: '[[.menu]]에 [[display: flex;]]를 써 보세요.' },
          { t: '사이가 20px이다', ok: q => { const [a, b] = q.$$('.menu li').map(e => e.getBoundingClientRect()); return q.near(b.x - a.right, 20); }, no: '[[gap: 20px;]]을 써 보세요.' }
        ],
        hints: ['두 줄이면 돼요. [[display: flex;]]와 [[gap: 20px;]]']
      },
      {
        kind: 'predict', title: '양쪽 끝으로', text: ['[[justify-content]]는 옆으로 남는 자리를 어떻게 나눌지 정해요. 세 상자는 어떻게 설까요?'],
        files: { 'index.html': sheet('줄 서기', ['<div class="row">', '  <b>가</b>', '  <b>나</b>', '  <b>다</b>', '</div>']), 'style.css': js('.row {', '  display: flex;', '  justify-content: space-between;', '}', '', 'b { background: gold; padding: 20px; }') }, show: 'style.css', options: ['가는 왼쪽 끝, 다는 오른쪽 끝, 나는 가운데', '셋이 가운데에 모인다', '셋이 왼쪽에 모인다', '세로로 쌓인다'], pick: 0,
        why: '[[space-between]]은 사이(between)에 자리(space)를 나눠 준다는 뜻이에요. 가운데로 모으려면 [[center]]를 써요.'
      },
      {
        kind: 'fix', title: '줄을 서지 않는 상자', text: ['버튼 두 개를 가운데에 나란히 놓고 싶은데 꿈쩍도 안 해요. [[justify-content]]는 혼자서는 힘이 없어요.'],
        files: { 'index.html': sheet('나란 얼음 가게', ['<div class="buttons">', '  <div class="btn">빙수</div>', '  <div class="btn">얼음과자</div>', '</div>']), 'style.css': js('.buttons {', '  justify-content: center;', '  gap: 12px;', '}', '', '.btn {', '  background: #ffd400;', '  padding: 14px 24px;', '  border-radius: 8px;', '}') }, show: 'style.css',
        answer: { 'style.css': js('.buttons {', '  display: flex;', '  justify-content: center;', '  gap: 12px;', '}', '', '.btn {', '  background: #ffd400;', '  padding: 14px 24px;', '  border-radius: 8px;', '}') },
        goals: [
          { t: '두 상자가 나란하다', ok: q => { const [a, b] = q.$$('.btn').map(e => e.getBoundingClientRect()); return q.near(a.y, b.y) && b.x > a.x; }, no: '아직 세로로 쌓여 있어요.' },
          { t: '묶음이 가운데에 있다', ok: q => { const [a, b] = q.$$('.btn').map(e => e.getBoundingClientRect()); return q.near(a.x, document.documentElement.clientWidth - b.right, 4); }, no: '가운데에서 벗어나 있어요.' }
        ],
        hints: ['먼저 [[.buttons]]가 줄을 세우는 상자가 되어야 해요. [[display]]가 빠졌어요.']
      },
      {
        kind: 'code', keep: true, title: '상품 진열대', text: ['빈 [[style.css]]에서 시작해 카드 세 장을 나란히 진열해 주세요.', '화면이 좁아지면 카드가 다음 줄로 넘어가야 해요. [[flex-wrap: wrap;]]이 그 일을 해요. 휴대폰 단추로 확인해 보세요.'],
        files: { 'index.html': sheet('나란 얼음 가게', ['<h1>오늘의 얼음</h1>', '<div class="shelf">', '  <div class="card">딸기 빙수</div>', '  <div class="card">팥빙수</div>', '  <div class="card">망고 빙수</div>', '</div>']), 'style.css': '' }, show: 'style.css',
        answer: { 'style.css': js('.shelf {', '  display: flex;', '  flex-wrap: wrap;', '  gap: 16px;', '}', '', '.card {', '  width: 180px;', '  padding: 32px 16px;', '  background: #cdeafa;', '  border-radius: 16px;', '  text-align: center;', '}') },
        goals: [
          { t: '넓은 화면에서는 세 장이 한 줄에 있다', ok: q => { const y = q.$$('.card').map(e => Math.round(e.getBoundingClientRect().y)); return y.every(v => v === y[0]); }, no: '[[.shelf]]에 [[display: flex;]]를 쓰고, 카드가 너무 넓지 않은지 보세요.' },
          { t: '카드 너비가 140px 이상이고 사이가 벌어져 있다', ok: q => { const [a, b] = q.$$('.card').map(e => e.getBoundingClientRect()); return a.width >= 140 && b.x - a.right >= 4; }, no: '[[.card]]에 [[width]]를, [[.shelf]]에 [[gap]]을 써 보세요.' },
          { t: '휴대폰 너비에서는 다음 줄로 넘어간다', width: 360, ok: q => { const c = q.$$('.card').map(e => e.getBoundingClientRect()); return c[2].y > c[0].y && document.documentElement.scrollWidth <= 361; }, no: '[[flex-wrap: wrap;]]을 [[.shelf]]에 써 보세요.' }
        ],
        hints: ['[[.shelf]]에는 세 줄이 필요해요. [[display]], [[flex-wrap]], [[gap]]', '카드는 [[width: 180px;]] 정도가 알맞아요.']
      }
    ]
  },
  {
    id: 'f39', zone: 7, web: true, name: '반응하는 화면', topic: '마우스와 휴대폰', room: 'web', deco: ['우산', '모자'], cards: ['hover', 'media'], who: ['duck', '팔랑'],
    quiz: r => { const m = r.pick([500, 600]), w = r.pick([360, 900]); return { ask: `화면 너비가 ${w}px이면 배경은 무슨 색일까요?`, lang: 'css', code: js('body { background: white; }', '', `@media (max-width: ${m}px) {`, '  body { background: gold; }', '}'), right: w <= m ? '금색' : '흰색', wrong: [w <= m ? '흰색' : '금색', '두 색이 반반', '투명'] }; },
    steps: [
      {
        kind: 'run', title: '가리키면 바뀌는 버튼', text: ['[[:hover]]는 ‘마우스로 가리키는 동안’이라는 뜻이에요. [[transition]]을 쓰면 확 바뀌지 않고 스르르 바뀌어요.', '확인을 누르고 버튼 위에 마우스를 올려 보세요. 휴대폰에서는 꾹 눌러 보세요.'],
        files: { 'index.html': sheet('팔랑 연 가게', ['<button class="buy">연 사기</button>']), 'style.css': js('.buy {', '  font-size: 24px;', '  padding: 16px 32px;', '  border: none;', '  background: #ffd400;', '  transition: 0.3s;', '}', '', '.buy:hover {', '  background: tomato;', '  color: white;', '}') }, show: 'style.css',
        after: '누를 수 있는 것처럼 보이면 사람들은 눌러 봐요. 작은 반응 하나가 화면을 살아 있게 해요.'
      },
      {
        kind: 'code', title: '떠오르는 카드', text: ['카드를 가리키면 위로 살짝 떠오르게 해 주세요. 위로 올리기는 [[transform: translateY(-8px);]]이에요.', '스르르 움직이도록 [[.card]]에는 [[transition: 0.3s;]]을 써요.'],
        files: { 'index.html': sheet('팔랑 연 가게', ['<div class="card">가오리연</div>']), 'style.css': js('.card {', '  width: 200px;', '  margin: 40px auto;', '  padding: 40px 20px;', '  text-align: center;', '  background: #cfe6ff;', '  border-radius: 16px;', '}', '') }, show: 'style.css',
        answer: { 'style.css': js('.card {', '  width: 200px;', '  margin: 40px auto;', '  padding: 40px 20px;', '  text-align: center;', '  background: #cfe6ff;', '  border-radius: 16px;', '  transition: 0.3s;', '}', '', '.card:hover {', '  transform: translateY(-8px);', '}') },
        goals: [
          { t: '가리키면 위로 올라간다', ok: q => { const r = q.rules().find(r => /\.card:hover/.test(r.sel)); return !!r && (/translateY\(-|translate\(.*-/.test(r.style.transform) || /-/.test(r.style.translate || '')); }, no: '[[.card:hover { transform: translateY(-8px); }]]를 따로 써 보세요.' },
          { t: '스르르 움직인다', ok: q => parseFloat(q.css('.card', 'transition-duration')) > 0, no: '[[transition]]은 [[:hover]]가 없는 [[.card]]에 써야 올라갈 때와 내려올 때 모두 부드러워요.' }
        ],
        hints: ['규칙을 하나 더 만들어요. 이름은 [[.card:hover]]이고 띄어쓰기가 없어요.']
      },
      {
        kind: 'run', act: 'narrow', title: '휴대폰에서는 다르게', text: ['[[@media (max-width: 600px)]]는 ‘화면 너비가 600px 이하일 때만’이라는 뜻이에요. 그 안에 규칙을 넣어요.', '확인을 누른 다음 화면 위의 휴대폰 단추를 눌러서 너비를 줄여 보세요.'],
        files: { 'index.html': sheet('팔랑 연 가게', ['<h1>연 날리기 좋은 날</h1>']), 'style.css': js('body {', '  background: skyblue;', '}', '', '@media (max-width: 600px) {', '  body {', '    background: gold;', '  }', '}') }, show: 'style.css',
        after: '좁은 화면은 만들 때마다 꼭 확인하세요. 진짜 휴대폰에서 이 규칙이 먹히려면 [[<head>]]에 [[viewport]] 줄이 있어야 하는데, [[!]]로 만든 뼈대에는 이미 들어 있어요.'
      },
      {
        kind: 'code', keep: true, title: '좁으면 세로로', text: ['넓은 화면에서는 그림과 글이 나란히, 600px 이하에서는 세로로 쌓이게 해 주세요.', '[[flex]]의 방향은 [[flex-direction]]이 정해요. 세로는 [[column]]이에요.'],
        files: { 'index.html': sheet('팔랑 연 가게', ['<div class="intro">', '  <img src="images/duck.png" alt="오리 팔랑" width="160">', '  <div>', '    <h1>팔랑 연 가게</h1>', '    <p>바람 부는 날마다 문을 열어요.</p>', '  </div>', '</div>']), 'style.css': js('.intro {', '  display: flex;', '  gap: 24px;', '  align-items: center;', '  padding: 24px;', '  background: #fff3b8;', '}', '') }, show: 'style.css',
        answer: { 'style.css': js('.intro {', '  display: flex;', '  gap: 24px;', '  align-items: center;', '  padding: 24px;', '  background: #fff3b8;', '}', '', '@media (max-width: 600px) {', '  .intro {', '    flex-direction: column;', '  }', '}') },
        goals: [
          { t: '넓은 화면에서는 나란히 있다', ok: q => q.box('.intro > div').x >= q.box('.intro img').right, no: '넓은 화면의 모양은 그대로 두어야 해요.' },
          { t: '휴대폰 너비에서는 그림 아래에 글이 있다', width: 360, ok: q => q.box('.intro > div').y >= q.box('.intro img').bottom, no: '[[@media (max-width: 600px) { }]] 안에 [[.intro]] 규칙을 넣어 보세요.' }
        ],
        hints: ['[[@media]]의 중괄호 안에 [[.intro { }]]를 통째로 한 번 더 써요. 바꿀 줄만 쓰면 돼요.']
      }
    ]
  },
  {
    id: 'f40', zone: 7, web: true, name: '가게 메뉴판', topic: '8구역 마감', boss: true, room: 'web', deco: ['빵', '사과'], cards: ['work5'], who: ['pig', '꿀맛'],
    quiz: r => { const k = r.pick([['글자와 상자 끝 사이를 띄우기', 'padding'], ['상자와 상자 사이를 띄우기', 'margin'], ['모서리를 둥글게 하기', 'border-radius'], ['옆으로 나란히 세우기', 'display: flex']]); return { ask: `‘${k[0]}’에 쓰는 것은 무엇일까요?`, right: k[1], wrong: r.mix(['padding', 'margin', 'border-radius', 'display: flex', 'color'].filter(x => x !== k[1])).slice(0, 3) }; },
    steps: [
      {
        kind: 'fix', title: '엉망이 된 메뉴판', text: ['메뉴판이 무너졌어요. CSS에 실수가 세 군데 있어요. 이름표, 철자, 중괄호를 하나씩 살펴보세요.'],
        files: { 'index.html': sheet('꿀맛 식당', ['<h1>꿀맛 식당</h1>', '<div class="menu">', '  <div class="item">김치찌개 8000원</div>', '  <div class="item">된장찌개 7500원</div>', '</div>']), 'style.css': js('h1 {', '  color: crimson;', '', '.menu {', '  display: felx;', '  gap: 16px;', '}', '', '.itme {', '  padding: 20px;', '  background: #ffe9dc;', '}') }, show: 'style.css',
        answer: { 'style.css': js('h1 {', '  color: crimson;', '}', '', '.menu {', '  display: flex;', '  gap: 16px;', '}', '', '.item {', '  padding: 20px;', '  background: #ffe9dc;', '}') },
        goals: [
          { t: '제목이 붉은색이다', ok: q => q.css('h1', 'color') === q.color('crimson'), no: '[[h1]]의 색이 안 먹혀요.' },
          { t: '메뉴 두 개가 나란하다', ok: q => { const [a, b] = q.$$('.item').map(e => e.getBoundingClientRect()); return q.near(a.y, b.y) && b.x > a.x; }, no: '[[.menu]]의 [[display]] 값을 한 글자씩 읽어 보세요. 바로 위 규칙의 중괄호가 닫혔는지도 보세요.' },
          { t: '메뉴마다 안쪽 여백과 배경이 있다', ok: q => q.px('.item', 'padding-top') === 20 && q.css('.item', 'background-color') === 'rgb(255, 233, 220)', no: 'HTML의 [[class]] 이름과 CSS의 이름이 같은지 비교해 보세요.' }
        ],
        hints: ['[[h1]] 규칙이 끝나는 [[}]]가 없어요.', '[[felx]]와 [[itme]]의 철자를 고치세요.']
      },
      {
        kind: 'code', keep: true, title: '내 가게 메뉴판', text: ['내 가게의 메뉴판을 HTML과 CSS 모두 처음부터 만들어요. 메뉴는 네 가지 이상, 하나마다 이름과 값이 있어야 해요.', '7구역과 8구역에서 배운 걸 모두 꺼내 보세요.'],
        files: { 'index.html': sheet('내 가게', ['']), 'style.css': '' },
        answer: {
          'index.html': sheet('비버 통나무집', ['<h1>비버 통나무집</h1>', '<div class="menu">', '  <div class="item">', '    <h2>통나무 정식</h2>', '    <p>9000원</p>', '  </div>', '  <div class="item">', '    <h2>버섯 전골</h2>', '    <p>12000원</p>', '  </div>', '  <div class="item">', '    <h2>도토리묵</h2>', '    <p>7000원</p>', '  </div>', '  <div class="item">', '    <h2>솔잎차</h2>', '    <p>3000원</p>', '  </div>', '</div>']),
          'style.css': js('body {', '  background: #f3eddf;', '  text-align: center;', '}', '', '.menu {', '  display: flex;', '  flex-wrap: wrap;', '  justify-content: center;', '  gap: 16px;', '}', '', '.item {', '  width: 160px;', '  padding: 20px;', '  background: white;', '  border-radius: 16px;', '  transition: 0.3s;', '}', '', '.item:hover {', '  transform: translateY(-6px);', '  background: #ffe27a;', '}')
        },
        goals: [
          { t: '가게 이름과, 값이 적힌 메뉴가 네 가지 이상 있다', ok: q => q.text('h1') !== '' && (q.text('body').match(/[\d,]+\s*원/g) || []).length >= 4, no: '값은 [[9000원]]처럼 적어 주세요.' },
          { t: '[[flex]]나 [[grid]]로 나란히 놓았다', ok: q => q.$$('body *').some(e => /flex|grid/.test(getComputedStyle(e).display) && e.children.length >= 2), no: '메뉴를 감싸는 상자에 [[display: flex;]]를 써 보세요.' },
          { t: '가리키면 반응하는 규칙이 있다', ok: q => q.rules().some(r => /:hover/.test(r.sel) && r.style.length > 0), no: '[[.item:hover { }]] 규칙을 만들어 보세요.' },
          { t: '휴대폰에서도 옆으로 넘치지 않는다', width: 360, ok: q => document.documentElement.scrollWidth <= 361 || `화면보다 ${document.documentElement.scrollWidth - 360}px 넓어요. [[flex-wrap: wrap;]]이 있는지 보세요.` }
        ],
        hints: ['메뉴 하나는 [[<div class="item">]] 안에 이름과 값을 넣은 상자예요. 하나를 만든 다음 Shift + Alt + ↓로 줄을 복사하면 빨라요.', 'CSS는 [[body]], [[.menu]], [[.item]], [[.item:hover]] 순서로 써 보세요.'],
        after: '빈 파일 두 개가 진짜 가게 페이지가 됐어요. 이제 이 페이지를 움직이게 만들 거예요.'
      }
    ]
  }
);

/* ───────────── 9구역 우주 정거장: 움직이는 페이지와 데이터 ───────────── */
FLOORS.push(
  {
    id: 'f41', zone: 8, web: true, name: '세 파일 잇기', topic: 'HTML, CSS, JS', room: 'web', deco: ['열쇠', '공'], cards: ['script', 'classlist', 'value'], who: ['cat', '잇기'],
    quiz: r => { const n = r.int(2, 5); return { ask: `버튼을 ${n}번 누르면 body에 dark라는 class가 있을까요? (처음에는 없어요)`, lang: 'js', code: js('button.addEventListener("click", () => {', '  document.body.classList.toggle("dark");', '});'), right: n % 2 ? '있다' : '없다', wrong: [n % 2 ? '없다' : '있다', `dark가 ${n}개 생긴다`, '에러가 난다'] }; },
    steps: [
      {
        kind: 'run', title: '뼈대, 모양, 움직임', text: ['웹페이지는 세 파일이 힘을 합쳐 만들어요. HTML은 뼈대, CSS는 모양, JavaScript는 움직임이에요.', '[[<script src="script.js">]]는 [[</body>]] 바로 위에 둬요. 위쪽 요소가 모두 만들어진 다음에 코드가 실행되게 하려고요.'],
        files: { 'index.html': sheet('잇기 정거장', ['<h1 id="title">우주로 가는 문</h1>', '<button id="open">열기</button>'], { script: true }), 'style.css': js('body {', '  text-align: center;', '  background: #22306c;', '  color: white;', '}'), 'script.js': js('const title = document.querySelector("#title");', 'const open = document.querySelector("#open");', '', 'open.addEventListener("click", () => {', '  title.textContent = "문이 열렸어요";', '});') }, show: 'script.js',
        after: '28층에서 쓴 코드와 똑같아요. 그때는 연습용 화면이었고, 이제는 진짜 브라우저에서 돌아가요. 버튼을 눌러 보세요.'
      },
      {
        kind: 'fix', title: '버튼이 안 눌려요', text: ['코드는 맞는 것 같은데 버튼이 꿈쩍도 안 해요. 확인을 눌러 콘솔의 에러를 먼저 읽어 보세요.', '브라우저는 위에서부터 차례로 읽어요. 코드가 실행될 때 버튼은 아직 태어나지 않았어요.'],
        files: { 'index.html': js('<!DOCTYPE html>', '<html lang="ko">', '<head>', '  <meta charset="utf-8">', '  <title>잇기 정거장</title>', '  ' + SCRIPT, '</head>', '<body>', '  <p id="light">꺼짐</p>', '  <button id="on">불 켜기</button>', '</body>', '</html>'), 'script.js': js('const light = document.querySelector("#light");', 'const on = document.querySelector("#on");', '', 'on.addEventListener("click", () => {', '  light.textContent = "켜짐";', '});') }, show: 'index.html',
        answer: { 'index.html': js('<!DOCTYPE html>', '<html lang="ko">', '<head>', '  <meta charset="utf-8">', '  <title>잇기 정거장</title>', '</head>', '<body>', '  <p id="light">꺼짐</p>', '  <button id="on">불 켜기</button>', '  ' + SCRIPT, '</body>', '</html>') },
        goals: [{ t: '버튼을 누르면 켜짐으로 바뀐다', ok: async q => { await q.click('#on'); return q.text('#light') === '켜짐'; }, no: '버튼을 눌러도 글자가 그대로예요.' }],
        hints: ['[[<script>]] 줄을 [[</body>]] 바로 위로 옮겨 보세요. Alt + ↓를 여러 번 누르면 돼요.'],
        after: '[[<script src="script.js" defer>]]처럼 [[defer]]를 붙여도 페이지가 다 만들어진 다음에 실행돼요. 둘 다 많이 써요.'
      },
      {
        kind: 'code', title: '어두운 화면 스위치', text: ['모양을 바꿀 때는 JS로 색을 하나하나 칠하지 않아요. CSS에 모양을 미리 써 두고, JS로는 이름표만 붙였다 떼요.', '[[classList.toggle("dark")]]는 이름표가 없으면 붙이고, 있으면 떼요. 버튼을 누를 때마다 [[document.body]]의 [[dark]]를 켜고 꺼 주세요.'],
        files: { 'index.html': sheet('잇기 정거장', ['<h1>오늘의 하늘</h1>', '<button id="theme">화면 바꾸기</button>'], { script: true }), 'style.css': js('body {', '  background: #cdeafa;', '  transition: 0.4s;', '}', '', '.dark {', '  background: #1c2760;', '  color: white;', '}'), 'script.js': js('const theme = document.querySelector("#theme");', '', '') }, show: 'script.js',
        answer: { 'script.js': js('const theme = document.querySelector("#theme");', '', 'theme.addEventListener("click", () => {', '  document.body.classList.toggle("dark");', '});') },
        goals: [
          { t: '한 번 누르면 어두워진다', ok: async q => { await q.click('#theme'); return document.body.classList.contains('dark'); }, no: '누른 다음에도 [[body]]에 [[dark]]가 없어요.' },
          { t: '한 번 더 누르면 밝아진다', ok: async q => { await q.click('#theme', 2); return !document.body.classList.contains('dark') && /toggle|remove/.test(q.js); }, no: '[[add]] 대신 [[toggle]]을 쓰면 붙였다 뗐다 할 수 있어요.' }
        ],
        hints: ['[[theme.addEventListener("click", () => { }]]); 안에 한 줄만 쓰면 돼요.', '[[document.body.classList.toggle("dark");]]']
      },
      {
        kind: 'code', title: '이름을 받아서 인사하기', text: ['입력 칸에 쓴 글자는 [[value]]에 들어 있어요. 버튼을 누르면 쓴 이름으로 [[비버님, 안녕하세요]]처럼 인사해 주세요.', '아무것도 안 쓰고 누르면 [[이름을 써 주세요]]가 나와야 해요.'],
        files: { 'index.html': sheet('방명록', ['<label for="name">이름</label>', '<input id="name">', '<button id="hello">인사하기</button>', '<p id="out"></p>'], { script: true }), 'style.css': 'body { font-size: 20px; }', 'script.js': js('const name = document.querySelector("#name");', 'const hello = document.querySelector("#hello");', 'const out = document.querySelector("#out");', '', '') }, show: 'script.js',
        answer: { 'script.js': js('const name = document.querySelector("#name");', 'const hello = document.querySelector("#hello");', 'const out = document.querySelector("#out");', '', 'hello.addEventListener("click", () => {', '  if (name.value === "") {', '    out.textContent = "이름을 써 주세요";', '  } else {', '    out.textContent = `${name.value}님, 안녕하세요`;', '  }', '});') },
        goals: [
          { t: '[[비버]]를 쓰고 누르면 인사가 나온다', ok: async q => { await q.type('#name', '비버'); await q.click('#hello'); return q.text('#out') === '비버님, 안녕하세요' || `지금은 ${q.text('#out') ? `[[${q.text('#out')}]]가` : '아무것도 안'} 나와요.`; } },
          { t: '빈칸으로 누르면 이름을 써 달라고 한다', ok: async q => { await q.click('#hello'); return q.text('#out') === '이름을 써 주세요'; }, no: '[[name.value]]가 빈 글자 [[""]]인지 먼저 물어보세요.' }
        ],
        hints: ['쓴 글자는 버튼을 누르는 순간에 꺼내야 해요. 그러니까 [[name.value]]는 함수 안에서 써요.']
      },
      {
        kind: 'code', keep: true, title: '글자 수 세는 메모장', text: ['쓰는 동안 글자 수가 [[3 / 20]]처럼 바로바로 바뀌는 메모장이에요. 칠 때마다 일어나는 일은 [[input]] 이벤트예요.', '20자를 넘으면 [[#count]]에 [[over]]라는 이름표를 붙이고, 20자 이하로 줄면 떼 주세요.'],
        files: { 'index.html': sheet('한 줄 메모장', ['<h1>한 줄 메모</h1>', '<textarea id="memo" rows="3"></textarea>', '<p id="count">0 / 20</p>'], { script: true }), 'style.css': js('body {', '  background: #fff3b8;', '  padding: 20px;', '}', '', 'textarea {', '  width: 100%;', '  font-size: 20px;', '}', '', '.over {', '  color: red;', '  font-weight: bold;', '}'), 'script.js': '' }, show: 'script.js',
        answer: { 'script.js': js('const memo = document.querySelector("#memo");', 'const count = document.querySelector("#count");', '', 'memo.addEventListener("input", () => {', '  const n = memo.value.length;', '  count.textContent = `${n} / 20`;', '  if (n > 20) {', '    count.classList.add("over");', '  } else {', '    count.classList.remove("over");', '  }', '});') },
        goals: [
          { t: '쓰는 대로 글자 수가 바뀐다', ok: async q => { await q.type('#memo', '안녕하세요'); return q.text('#count') === '5 / 20' || `다섯 글자를 썼을 때 [[${q.text('#count')}]]가 보여요.`; } },
          { t: '20자를 넘으면 [[over]]가 붙는다', ok: async q => { await q.type('#memo', '가'.repeat(20)); const a = q.$('#count').classList.contains('over'); await q.type('#memo', '가'.repeat(21)); return !a && q.$('#count').classList.contains('over'); }, no: '딱 20자일 때는 괜찮고, 21자부터 붙어야 해요.' },
          { t: '줄이면 [[over]]가 떨어진다', ok: async q => { await q.type('#memo', '가'.repeat(25)); await q.type('#memo', '가'); return !q.$('#count').classList.contains('over') && q.text('#count') === '1 / 20'; }, no: '20자 이하로 돌아왔을 때 [[remove]]로 떼 주세요.' }
        ],
        hints: ['[[memo.addEventListener("input", () => { }]]); 안에서 [[memo.value.length]]로 글자 수를 세요.', '[[if]]와 [[else]]로 나눠서 한쪽에서는 [[add]], 다른 쪽에서는 [[remove]]를 해요.']
      }
    ]
  },
  {
    id: 'f42', zone: 8, web: true, name: '목록 그리기', topic: '배열을 화면으로', room: 'web', deco: ['책', '동전'], cards: ['create', 'append'], who: ['dog', '줄줄'],
    quiz: r => { const a = r.mix([300, 700, 1200, 4000, 9000]).slice(0, 4), n = a.filter(x => x <= 1000).length; return { ask: '화면에는 몇 줄이 그려질까요?', lang: 'js', code: js(`const prices = [${a.join(', ')}];`, 'for (const p of prices.filter((p) => p <= 1000)) {', '  const li = document.createElement("li");', '  li.textContent = p;', '  list.append(li);', '}'), right: `${n}줄`, wrong: ['4줄', `${4 - n}줄`, '0줄', '1줄', '3줄'].filter(x => x !== `${n}줄`).slice(0, 3) }; },
    steps: [
      {
        kind: 'run', title: '코드로 태그 만들기', text: ['목록이 100줄이면 HTML을 100줄 써야 할까요? 배열에 담아 두고 코드로 그리면 돼요.', '[[createElement]]로 태그를 만들고, 글자를 넣고, [[append]]로 화면에 붙여요. 이 세 걸음을 반복해요.'],
        files: { 'index.html': sheet('줄줄 상점', ['<h1>오늘의 손님</h1>', '<ul id="list"></ul>'], { script: true }), 'style.css': 'li { font-size: 20px; }', 'script.js': js('const list = document.querySelector("#list");', 'const names = ["토끼", "곰", "펭귄"];', '', 'for (const name of names) {', '  const li = document.createElement("li");', '  li.textContent = name;', '  list.append(li);', '}') }, show: 'script.js',
        after: '[[names]]에 이름을 더 넣고 다시 실행해 보세요. 화면을 그리는 코드는 그대로인데 줄이 늘어나요.'
      },
      {
        kind: 'code', title: '장보기 목록', text: ['[[items]]에 든 것을 하나씩 [[<li>]]로 만들어 [[#list]]에 붙여 주세요.'],
        files: { 'index.html': sheet('줄줄 상점', ['<h1>장보기</h1>', '<ul id="list"></ul>'], { script: true }), 'style.css': 'li { font-size: 20px; }', 'script.js': js('const list = document.querySelector("#list");', 'const items = ["우유", "달걀", "당근", "두부"];', '', '') }, show: 'script.js',
        answer: { 'script.js': js('const list = document.querySelector("#list");', 'const items = ["우유", "달걀", "당근", "두부"];', '', 'for (const item of items) {', '  const li = document.createElement("li");', '  li.textContent = item;', '  list.append(li);', '}') },
        goals: [
          { t: '네 가지가 차례로 보인다', ok: q => q.texts('#list li').join() === '우유,달걀,당근,두부' || `지금 보이는 줄: [[${q.texts('#list li').join(', ') || '없음'}]]` },
          { t: '하나씩 쓰지 않고 반복으로 그린다', ok: q => /for\s*\(|\.forEach\(|\.map\(/.test(q.js), no: '[[for (const item of items)]]로 하나씩 꺼내 보세요.' }
        ],
        hints: ['세 걸음이에요. 만들기, 글자 넣기, 붙이기. 셋 다 반복 안에 있어야 해요.']
      },
      {
        kind: 'code', title: '품절은 흐리게', text: ['이번에는 객체가 든 배열이에요. 한 줄에 [[연필 500원]]처럼 이름과 값을 보여 주세요.', '[[sold]]가 true인 물건에는 [[sold]]라는 이름표를 붙여 주세요. 흐리게 보이는 모양은 CSS에 이미 있어요.'],
        files: { 'index.html': sheet('줄줄 상점', ['<h1>문구점</h1>', '<ul id="list"></ul>'], { script: true }), 'style.css': js('li { font-size: 20px; }', '', '.sold {', '  opacity: 0.4;', '  text-decoration: line-through;', '}'), 'script.js': js('const list = document.querySelector("#list");', 'const goods = [', '  { name: "연필", price: 500, sold: false },', '  { name: "공책", price: 2000, sold: true },', '  { name: "가위", price: 1500, sold: false }', '];', '', '') }, show: 'script.js',
        answer: { 'script.js': js('const list = document.querySelector("#list");', 'const goods = [', '  { name: "연필", price: 500, sold: false },', '  { name: "공책", price: 2000, sold: true },', '  { name: "가위", price: 1500, sold: false }', '];', '', 'for (const g of goods) {', '  const li = document.createElement("li");', '  li.textContent = `${g.name} ${g.price}원`;', '  if (g.sold) {', '    li.classList.add("sold");', '  }', '  list.append(li);', '}') },
        goals: [
          { t: '세 줄에 이름과 값이 보인다', ok: q => q.texts('#list li').join() === '연필 500원,공책 2000원,가위 1500원' || `지금 보이는 줄: [[${q.texts('#list li').join(', ') || '없음'}]]` },
          { t: '품절인 공책만 흐리다', ok: q => q.texts('.sold').join() === '공책 2000원', no: '[[if (g.sold)]]일 때만 [[li.classList.add("sold");]]를 해 주세요.' }
        ],
        hints: ['꺼낸 [[g]]는 객체예요. [[g.name]]과 [[g.price]]를 템플릿 문자열에 끼워 보세요.']
      },
      {
        kind: 'code', title: '골라 보기 버튼', text: ['버튼을 누르면 목록이 바뀌어야 해요. 그리는 일을 함수 [[draw]]에 맡기고, 보여 줄 배열을 넣어서 불러요.', '[[#cheap]]을 누르면 5000원 이하만, [[#all]]을 누르면 모두 보여 주세요. 다시 그리기 전에는 [[list.innerHTML = ""]]로 비워야 해요.'],
        files: { 'index.html': sheet('줄줄 상점', ['<button id="all">모두</button>', '<button id="cheap">5000원 이하</button>', '<ul id="list"></ul>'], { script: true }), 'style.css': 'li { font-size: 20px; }', 'script.js': js('const list = document.querySelector("#list");', 'const goods = [', '  { name: "연필", price: 500 },', '  { name: "가방", price: 32000 },', '  { name: "지우개", price: 300 },', '  { name: "필통", price: 7000 }', '];', '', 'function draw(items) {', '  ', '}', '', 'draw(goods);', '') }, show: 'script.js',
        answer: { 'script.js': js('const list = document.querySelector("#list");', 'const goods = [', '  { name: "연필", price: 500 },', '  { name: "가방", price: 32000 },', '  { name: "지우개", price: 300 },', '  { name: "필통", price: 7000 }', '];', '', 'function draw(items) {', '  list.innerHTML = "";', '  for (const g of items) {', '    const li = document.createElement("li");', '    li.textContent = `${g.name} ${g.price}원`;', '    list.append(li);', '  }', '}', '', 'draw(goods);', '', 'document.querySelector("#all").addEventListener("click", () => {', '  draw(goods);', '});', '', 'document.querySelector("#cheap").addEventListener("click", () => {', '  draw(goods.filter((g) => g.price <= 5000));', '});') },
        goals: [
          { t: '처음에는 네 가지가 모두 보인다', ok: q => q.count('#list li') === 4 || `지금은 ${q.count('#list li')}줄이에요.` },
          { t: '5000원 이하를 누르면 연필과 지우개만 보인다', ok: async q => { await q.click('#cheap'); const t = q.texts('#list li'); return t.length === 2 && /연필/.test(t[0]) && /지우개/.test(t[1]) || `지금 보이는 줄: [[${t.join(', ') || '없음'}]]`; } },
          { t: '모두를 누르면 다시 네 가지다', ok: async q => { await q.click('#cheap'); await q.click('#all'); return q.count('#list li') === 4 || `지금은 ${q.count('#list li')}줄이에요. 그리기 전에 비웠나요?`; } }
        ],
        hints: ['[[draw]] 안에서 먼저 비우고, [[items]]를 하나씩 그려요.', '고르는 일은 [[goods.filter((g) => g.price <= 5000)]]이 해 줘요. 그 결과를 [[draw]]에 넣으세요.']
      },
      {
        kind: 'code', keep: true, title: '할 일 목록 앱', text: ['드디어 쓸모 있는 앱이에요. 글자를 쓰고 추가를 누르면 목록에 한 줄이 생기고 입력 칸은 비워져요. 줄을 누르면 그 줄이 사라져요.', '빈칸으로 추가를 누르면 아무 일도 일어나지 않아야 해요.'],
        files: { 'index.html': sheet('할 일 목록', ['<h1>할 일 목록</h1>', '<input id="text" aria-label="할 일">', '<button id="add">추가</button>', '<ul id="list"></ul>'], { script: true }), 'style.css': js('body {', '  background: #e9f5ea;', '  padding: 20px;', '}', '', 'li {', '  background: white;', '  margin-top: 8px;', '  padding: 12px;', '  border-radius: 8px;', '  cursor: pointer;', '  list-style: none;', '}'), 'script.js': '' }, show: 'script.js',
        answer: { 'script.js': js('const text = document.querySelector("#text");', 'const add = document.querySelector("#add");', 'const list = document.querySelector("#list");', '', 'add.addEventListener("click", () => {', '  if (text.value === "") {', '    return;', '  }', '  const li = document.createElement("li");', '  li.textContent = text.value;', '  li.addEventListener("click", () => {', '    li.remove();', '  });', '  list.append(li);', '  text.value = "";', '});') },
        goals: [
          { t: '쓰고 추가를 누르면 줄이 생긴다', ok: async q => { for (const t of ['빨래', '설거지']) { await q.type('#text', t); await q.click('#add'); } return q.texts('#list li').join() === '빨래,설거지' || `두 가지를 추가했을 때 보이는 줄: [[${q.texts('#list li').join(', ') || '없음'}]]`; } },
          { t: '추가한 다음 입력 칸이 비워진다', ok: async q => { await q.type('#text', '빨래'); await q.click('#add'); return q.$('#text').value === '' && q.count('#list li') === 1; }, no: '[[text.value = ""]]로 비워 주세요.' },
          { t: '빈칸으로는 추가되지 않는다', ok: async q => { await q.click('#add'); const a = q.count('#list li'); await q.type('#text', '청소'); await q.click('#add'); return a === 0 && q.count('#list li') === 1; }, no: '[[text.value]]가 비었으면 [[return;]]으로 함수를 끝내 보세요.' },
          { t: '줄을 누르면 그 줄만 사라진다', ok: async q => { for (const t of ['빨래', '설거지', '청소']) { await q.type('#text', t); await q.click('#add'); } await q.click('#list li:nth-child(2)'); return q.texts('#list li').join() === '빨래,청소' || `가운데 줄을 눌렀을 때 남은 줄: [[${q.texts('#list li').join(', ') || '없음'}]]`; } }
        ],
        hints: ['먼저 추가부터 만들고, 되는 걸 확인한 다음에 지우기를 만드세요.', '[[li]]를 만들 때 그 [[li]]에도 [[addEventListener]]를 붙이고, 안에서 [[li.remove();]]를 불러요.'],
        after: '전 세계 개발자들이 새 기술을 배울 때 가장 먼저 만드는 앱이 바로 이 할 일 목록이에요.'
      }
    ]
  },
  {
    id: 'f43', zone: 8, web: true, name: '데이터 받아 오기', topic: 'fetch와 await', room: 'web', deco: ['별', '별'], cards: ['async', 'fetch', 'json'], who: ['chick', '위성'],
    quiz: r => { const [a, b, c] = r.mix(['달', '별', '해', '땅']); return { ask: '콘솔에는 어떤 순서로 나올까요?', lang: 'js', code: js('async function load() {', '  await fetch("data/menu.json");', `  console.log("${b}");`, '}', '', `console.log("${a}");`, 'load();', `console.log("${c}");`), right: `${a}\n${c}\n${b}`, wrong: [`${a}\n${b}\n${c}`, `${b}\n${a}\n${c}`, `${a}\n${c}`] }; },
    steps: [
      {
        kind: 'run', title: '진짜 데이터 요청', text: ['날씨, 뉴스, 지도 같은 데이터는 인터넷 너머에 있어요. [[fetch(주소)]]가 그 데이터를 달라고 부탁해요.', '오는 데 시간이 걸리니까 [[await]]로 기다려요. [[await]]는 [[async]]가 붙은 함수 안에서만 쓸 수 있어요.'],
        list: ['[[await fetch(주소)]] 답장이 올 때까지 기다리기', '[[await res.json()]] 답장을 배열이나 객체로 풀기'],
        files: { 'index.html': sheet('위성 관제실', ['<h1 id="title">행성을 찾는 중…</h1>'], { script: true }), 'style.css': js('body {', '  background: #1c2760;', '  color: white;', '}'), 'script.js': js('const title = document.querySelector("#title");', '', 'async function load() {', '  const res = await fetch("data/planets.json");', '  const planets = await res.json();', '  console.log(planets[0]);', '  title.textContent = `행성 ${planets.length}개를 찾았어요`;', '}', '', 'load();') }, show: 'script.js',
        after: '방금 데이터를 달라고 요청하고 답장을 받았어요. 여기서는 안전 때문에 다른 사이트에는 요청을 보낼 수 없지만, 내려받은 프로젝트에서는 주소만 바꾸면 똑같이 돼요.'
      },
      {
        kind: 'predict', title: '기다리는 동안', text: ['기다리는 동안 다른 코드는 멈춰 있을까요? 콘솔에 나올 순서를 맞혀 보세요.'],
        files: { 'index.html': sheet('위성 관제실', ['<h1>관제 기록</h1>'], { script: true }), 'style.css': '', 'script.js': js('async function load() {', '  console.log("요청");', '  await fetch("data/planets.json");', '  console.log("도착");', '}', '', 'load();', 'console.log("커피 마시기");') }, show: 'script.js', options: ['요청\n커피 마시기\n도착', '요청\n도착\n커피 마시기', '커피 마시기\n요청\n도착'], pick: 0,
        why: '[[await]]를 만나면 [[load]]는 잠깐 자리를 비우고, 바깥 코드가 먼저 이어져요. 답장이 오면 그 자리로 돌아와 나머지를 실행해요.'
      },
      {
        kind: 'code', title: '행성 이름 목록', text: ['받아 온 행성의 이름을 [[#list]]에 한 줄씩 그려 주세요. 데이터는 이름([[name]]), 지름([[size]]), 평균 기온([[temp]]), 색([[color]])으로 되어 있어요.'],
        files: { 'index.html': sheet('위성 관제실', ['<h1>행성 목록</h1>', '<ul id="list"></ul>'], { script: true }), 'style.css': js('body {', '  background: #1c2760;', '  color: white;', '  font-size: 20px;', '}'), 'script.js': js('const list = document.querySelector("#list");', '', 'async function load() {', '  const res = await fetch("data/planets.json");', '  const planets = await res.json();', '  ', '}', '', 'load();') }, show: 'script.js',
        answer: { 'script.js': js('const list = document.querySelector("#list");', '', 'async function load() {', '  const res = await fetch("data/planets.json");', '  const planets = await res.json();', '  for (const p of planets) {', '    const li = document.createElement("li");', '    li.textContent = p.name;', '    list.append(li);', '  }', '}', '', 'load();') },
        goals: [{ t: '여덟 행성의 이름이 차례로 보인다', ok: async q => { await q.until(() => q.count('#list li') >= 8); return q.texts('#list li').join() === '수성,금성,지구,화성,목성,토성,천왕성,해왕성' || `지금 보이는 줄: [[${q.texts('#list li').join(', ') || '없음'}]]`; } }],
        hints: ['42층에서 한 세 걸음 그대로예요. 배열이 코드에 적혀 있지 않고 [[planets]]로 온다는 점만 달라요.']
      },
      {
        kind: 'code', title: '지구보다 큰 행성', text: ['지름이 지구(12756km)보다 큰 행성만 골라서 [[목성 142984km]]처럼 보여 주세요.', '이번에는 함수도 직접 써요. 데이터 주소는 [[data/planets.json]]이에요.'],
        files: { 'index.html': sheet('위성 관제실', ['<h1>지구보다 큰 행성</h1>', '<ul id="list"></ul>'], { script: true }), 'style.css': js('body {', '  background: #1c2760;', '  color: white;', '  font-size: 20px;', '}'), 'script.js': js('const list = document.querySelector("#list");', '', '') }, show: 'script.js',
        answer: { 'script.js': js('const list = document.querySelector("#list");', '', 'async function load() {', '  const res = await fetch("data/planets.json");', '  const planets = await res.json();', '  const big = planets.filter((p) => p.size > 12756);', '  for (const p of big) {', '    const li = document.createElement("li");', '    li.textContent = `${p.name} ${p.size}km`;', '    list.append(li);', '  }', '}', '', 'load();') },
        goals: [
          { t: '큰 행성 넷이 지름과 함께 보인다', ok: async q => { await q.until(() => q.count('#list li') >= 4); return q.texts('#list li').join() === '목성 142984km,토성 120536km,천왕성 51118km,해왕성 49528km' || `지금 보이는 줄: [[${q.texts('#list li').join(', ') || '없음'}]]`; } },
          { t: '데이터를 받아 와서 골라낸다', ok: q => /await\s+fetch\(/.test(q.js) && /\.filter\(|if\s*\(/.test(q.js), no: '[[await fetch("data/planets.json")]]으로 받아 오고 [[filter]]로 골라 보세요.' }
        ],
        hints: ['[[async function load() { }]] 안에 네 가지를 차례로 써요. 요청하기, 풀기, 골라내기, 그리기.', '함수를 만들기만 하면 실행되지 않아요. 마지막에 [[load();]]를 불러 주세요.']
      },
      {
        kind: 'code', keep: true, title: '행성 도감', text: ['행성마다 카드 한 장을 만들어 [[#cards]]에 붙여 주세요. 카드는 [[card]]라는 이름표를 단 [[<div>]]이고, 그 안에 이름은 [[<h2>]], 기온은 [[<p>]]로 [[평균 15도]]처럼 넣어요.', '평균 기온이 100도보다 높으면 [[hot]], -100도보다 낮으면 [[cold]] 이름표도 붙여 주세요.'],
        files: { 'index.html': sheet('행성 도감', ['<h1>행성 도감</h1>', '<div id="cards"></div>'], { script: true }), 'style.css': js('body {', '  background: #1c2760;', '  color: white;', '}', '', '#cards {', '  display: flex;', '  flex-wrap: wrap;', '  gap: 12px;', '}', '', '.card {', '  width: 150px;', '  padding: 12px;', '  background: #36498c;', '  border-radius: 12px;', '}', '', '.hot { background: #b93a2b; }', '.cold { background: #2a8ac0; }'), 'script.js': '' }, show: 'script.js',
        answer: { 'script.js': js('const cards = document.querySelector("#cards");', '', 'function makeCard(p) {', '  const card = document.createElement("div");', '  card.classList.add("card");', '  if (p.temp > 100) {', '    card.classList.add("hot");', '  }', '  if (p.temp < -100) {', '    card.classList.add("cold");', '  }', '  const name = document.createElement("h2");', '  name.textContent = p.name;', '  const temp = document.createElement("p");', '  temp.textContent = `평균 ${p.temp}도`;', '  card.append(name, temp);', '  return card;', '}', '', 'async function load() {', '  const res = await fetch("data/planets.json");', '  const planets = await res.json();', '  for (const p of planets) {', '    cards.append(makeCard(p));', '  }', '}', '', 'load();') },
        goals: [
          { t: '카드 여덟 장에 이름과 기온이 있다', ok: async q => { await q.until(() => q.count('#cards .card') >= 8); return q.count('#cards .card') === 8 && q.texts('.card h2').join() === '수성,금성,지구,화성,목성,토성,천왕성,해왕성' && q.text('.card:nth-child(3) p') === '평균 15도' || `카드는 ${q.count('#cards .card')}장, 셋째 카드의 글자는 [[${q.text('#cards .card:nth-child(3)') || '없음'}]]`; } },
          { t: '뜨거운 행성 둘에 [[hot]]이 붙는다', ok: async q => { await q.until(() => q.count('.card') >= 8); return q.texts('.hot h2').join() === '수성,금성' || `지금 hot인 행성: [[${q.texts('.hot h2').join(', ') || '없음'}]]`; } },
          { t: '차가운 행성 넷에 [[cold]]가 붙는다', ok: async q => { await q.until(() => q.count('.card') >= 8); return q.texts('.cold h2').join() === '목성,토성,천왕성,해왕성' || `지금 cold인 행성: [[${q.texts('.cold h2').join(', ') || '없음'}]]`; } }
        ],
        hints: ['행성 하나를 넣으면 카드 하나를 돌려주는 함수 [[makeCard(p)]]를 먼저 만들어 보세요.', '[[card.append(name, temp);]]처럼 한 번에 여러 개를 붙일 수 있어요.']
      }
    ]
  },
  {
    id: 'f44', zone: 8, web: true, name: '실패와 기억', topic: '에러 처리와 저장', room: 'web', deco: ['열쇠', '선물'], cards: ['trycatch', 'storage'], who: ['rabbit', '다시'],
    quiz: r => { const t = r.pick([0, 1, 2]); if (t === 2) { const n = r.int(2, 9); return { ask: `stars에 "${n}"이 저장돼 있을 때, 화면에 보이는 글자는?`, lang: 'js', code: js('const n = Number(localStorage.getItem("stars"));', 'out.textContent = n + 1;'), right: String(n + 1), wrong: [`${n}1`, String(n), 'null'] }; } const ok = t === 0; return { ask: ok ? '데이터를 잘 받아 왔을 때 화면에 보이는 글자는?' : '인터넷이 끊겼을 때 화면에 보이는 글자는?', lang: 'js', code: js('out.textContent = "불러오는 중";', 'try {', '  const res = await fetch("data/menu.json");', '  out.textContent = "완료";', '} catch (e) {', '  out.textContent = "실패";', '}'), right: ok ? '완료' : '실패', wrong: ['불러오는 중', ok ? '실패' : '완료', '완료실패'] }; },
    steps: [
      {
        kind: 'run', title: '실패해도 멈추지 않기', text: ['인터넷은 언제든 끊길 수 있어요. [[try]] 안에서 에러가 나면 코드가 멈추는 대신 [[catch]]로 넘어가요.', '없는 파일을 부르면 답장은 오지만 내용이 없어요. 그래서 [[res.ok]]로 잘 왔는지 한 번 더 확인해요.'],
        files: { 'index.html': sheet('다시 상점', ['<h1 id="status">불러오는 중…</h1>'], { script: true }), 'style.css': 'body { background: #ffe9dc; }', 'script.js': js('const statusText = document.querySelector("#status");', '', 'async function load() {', '  try {', '    const res = await fetch("data/menuu.json");', '    if (!res.ok) {', '      throw new Error("파일이 없어요");', '    }', '    const menu = await res.json();', '    statusText.textContent = `메뉴 ${menu.length}개`;', '  } catch (error) {', '    statusText.textContent = "불러오지 못했어요";', '    console.log(error.message);', '  }', '}', '', 'load();') }, show: 'script.js',
        after: '주소의 철자가 틀려서 실패했지만, 페이지는 멈추지 않고 사정을 알려 줬어요. [[menuu]]를 [[menu]]로 고치고 다시 실행해 보세요.'
      },
      {
        kind: 'code', title: '못 받았을 때의 안내', text: ['지금 코드는 잘될 때만 생각하고 썼어요. 데이터를 못 받으면 [[#status]]에 [[불러오지 못했어요]]가 나오게 고쳐 주세요.', '인터넷이 끊긴 때와 파일이 없는 때를 모두 막아야 해요.'],
        files: { 'index.html': sheet('다시 상점', ['<p id="status">불러오는 중…</p>', '<ul id="list"></ul>'], { script: true }), 'style.css': 'body { font-size: 20px; }', 'script.js': js('const statusText = document.querySelector("#status");', 'const list = document.querySelector("#list");', '', 'async function load() {', '  const res = await fetch("data/menu.json");', '  const menu = await res.json();', '  statusText.textContent = "오늘의 메뉴";', '  for (const m of menu) {', '    const li = document.createElement("li");', '    li.textContent = m.name;', '    list.append(li);', '  }', '}', '', 'load();') }, show: 'script.js',
        answer: { 'script.js': js('const statusText = document.querySelector("#status");', 'const list = document.querySelector("#list");', '', 'async function load() {', '  try {', '    const res = await fetch("data/menu.json");', '    if (!res.ok) {', '      throw new Error("파일이 없어요");', '    }', '    const menu = await res.json();', '    statusText.textContent = "오늘의 메뉴";', '    for (const m of menu) {', '      const li = document.createElement("li");', '      li.textContent = m.name;', '      list.append(li);', '    }', '  } catch (error) {', '    statusText.textContent = "불러오지 못했어요";', '  }', '}', '', 'load();') },
        goals: [
          { t: '잘 받으면 메뉴 여섯 줄이 보인다', ok: async q => { await q.until(() => q.count('#list li') >= 6); return q.count('#list li') === 6 && q.text('#status') === '오늘의 메뉴' || `지금은 [[${q.text('#status')}]], ${q.count('#list li')}줄이에요.`; } },
          { t: '인터넷이 끊기면 안내가 나온다', net: { down: true }, calm: true, ok: async q => await q.until(() => q.text('#status') === '불러오지 못했어요', 1500), no: '[[fetch]]부터 그리기까지를 [[try { }]]로 감싸고, [[catch (error) { }]]에서 안내를 보여 주세요.' },
          { t: '파일이 없을 때도 안내가 나온다', net: { status: 404 }, calm: true, ok: async q => { await q.until(() => q.text('#status') !== '불러오는 중…', 1500); return q.text('#status') === '불러오지 못했어요' && q.count('#list li') === 0; }, no: '답장이 왔어도 [[res.ok]]가 false일 수 있어요. 그럴 때는 [[throw new Error("파일이 없어요");]]로 [[catch]]에 보내세요.' }
        ],
        hints: ['함수 안의 코드를 모두 고르고 Tab을 누르면 한꺼번에 들여 쓸 수 있어요.', '[[fetch]] 바로 아래에 [[if (!res.ok)]]를 넣으세요.']
      },
      {
        kind: 'run', act: 'reload', title: '새로 고쳐도 남는 값', text: ['변수에 담은 값은 페이지를 새로 고치면 사라져요. [[localStorage]]에 담으면 브라우저가 기억해 줘요.', '확인을 누르고 별을 몇 번 누른 다음, 작은 브라우저의 새로 고침 단추를 눌러 보세요.'],
        list: ['[[localStorage.setItem("이름", 값)]] 저장하기', '[[localStorage.getItem("이름")]] 꺼내기. 저장한 적이 없으면 [[null]]이 나와요', '꺼낸 값은 언제나 글자라서 숫자로 쓰려면 [[Number()]]로 바꿔요'],
        files: { 'index.html': sheet('다시 상점', ['<button id="star">별 모으기</button>', '<h1 id="count">0</h1>'], { script: true }), 'style.css': 'body { text-align: center; }', 'script.js': js('const star = document.querySelector("#star");', 'const count = document.querySelector("#count");', '', 'let n = Number(localStorage.getItem("stars"));', 'count.textContent = n;', '', 'star.addEventListener("click", () => {', '  n += 1;', '  count.textContent = n;', '  localStorage.setItem("stars", n);', '});') }, show: 'script.js',
        after: '30층에서 만든 게임에 이걸 넣으면, 껐다 켜도 별이 남아 있는 게임이 돼요.'
      },
      {
        kind: 'code', title: '몇 번째 방문일까', text: ['페이지를 열 때마다 [[1번째 방문]], [[2번째 방문]]처럼 하나씩 늘어나게 해 주세요. 저장하는 이름은 [[visits]]예요.'],
        files: { 'index.html': sheet('다시 상점', ['<h1 id="out"></h1>'], { script: true }), 'style.css': 'body { background: #e9f5ea; }', 'script.js': js('const out = document.querySelector("#out");', '', '') }, show: 'script.js',
        answer: { 'script.js': js('const out = document.querySelector("#out");', '', 'const visits = Number(localStorage.getItem("visits")) + 1;', 'localStorage.setItem("visits", visits);', 'out.textContent = `${visits}번째 방문`;') },
        goals: [
          { t: '처음 열면 1번째 방문이 보인다', ok: q => q.text('#out') === '1번째 방문' || `처음 열었을 때 ${q.text('#out') ? `[[${q.text('#out')}]]` : '아무것도 안'} 보여요.` },
          { t: '네 번 온 사람에게는 5번째 방문이 보인다', store: { visits: '4' }, ok: q => q.text('#out') === '5번째 방문' || (q.text('#out') === '41번째 방문' ? '[[41]]이 나와요. 꺼낸 값은 글자라서 [[+ 1]]을 하면 뒤에 붙어요. [[Number()]]로 바꿔 주세요.' : `[[${q.text('#out') || '빈칸'}]]이 보여요.`) },
          { t: '늘어난 횟수를 다시 저장한다', store: { visits: '4' }, ok: q => q.store.getItem('visits') === '5', no: '[[localStorage.setItem("visits", visits);]]로 저장해야 다음에 또 늘어나요.' }
        ],
        hints: ['세 걸음이에요. 꺼내서 1 더하기, 다시 저장하기, 보여 주기.', '저장한 적이 없으면 [[null]]이 나오는데, [[Number(null)]]은 0이라서 그대로 1을 더하면 돼요.']
      },
      {
        kind: 'code', keep: true, shotStore: { todos: '["산책하기","별 세기","낮잠"]' }, title: '잊지 않는 할 일 목록', text: ['42층의 할 일 목록을 새로 고쳐도 남게 만들어요. 할 일은 [[todos]] 배열에 담고, 바뀔 때마다 [[todos]]라는 이름으로 저장해 주세요.', '배열은 글자로 바꿔야 저장할 수 있어요. [[JSON.stringify(배열)]]은 글자로 바꾸고, [[JSON.parse(글자)]]는 다시 배열로 풀어요.'],
        files: { 'index.html': sheet('잊지 않는 목록', ['<h1>잊지 않는 목록</h1>', '<input id="text" aria-label="할 일">', '<button id="add">추가</button>', '<ul id="list"></ul>'], { script: true }), 'style.css': js('body {', '  background: #efe7fb;', '  padding: 20px;', '}', '', 'li {', '  background: white;', '  margin-top: 8px;', '  padding: 12px;', '  border-radius: 8px;', '  list-style: none;', '}'), 'script.js': js('const text = document.querySelector("#text");', 'const add = document.querySelector("#add");', 'const list = document.querySelector("#list");', '', '// 저장한 게 있으면 꺼내고, 없으면 빈 배열로 시작해요', 'const todos = JSON.parse(localStorage.getItem("todos")) || [];', '', '') }, show: 'script.js',
        answer: { 'script.js': js('const text = document.querySelector("#text");', 'const add = document.querySelector("#add");', 'const list = document.querySelector("#list");', '', '// 저장한 게 있으면 꺼내고, 없으면 빈 배열로 시작해요', 'const todos = JSON.parse(localStorage.getItem("todos")) || [];', '', 'function draw() {', '  list.innerHTML = "";', '  for (const t of todos) {', '    const li = document.createElement("li");', '    li.textContent = t;', '    list.append(li);', '  }', '}', '', 'add.addEventListener("click", () => {', '  if (text.value === "") {', '    return;', '  }', '  todos.push(text.value);', '  localStorage.setItem("todos", JSON.stringify(todos));', '  text.value = "";', '  draw();', '});', '', 'draw();') },
        goals: [
          { t: '추가하면 화면에 줄이 생긴다', ok: async q => { for (const t of ['빨래', '청소']) { await q.type('#text', t); await q.click('#add'); } return q.texts('#list li').join() === '빨래,청소' || `두 가지를 추가했을 때 보이는 줄: [[${q.texts('#list li').join(', ') || '없음'}]]`; } },
          { t: '추가한 것이 저장된다', ok: async q => { await q.type('#text', '빨래'); await q.click('#add'); return q.store.getItem('todos') === '["빨래"]' || `지금 저장된 값: [[${q.store.getItem('todos') || '없음'}]]`; } },
          { t: '다시 열면 저장한 줄이 그대로 보인다', store: { todos: '["산책","낮잠"]' }, ok: q => q.texts('#list li').join() === '산책,낮잠' || `산책과 낮잠이 저장된 채로 열었을 때 보이는 줄: [[${q.texts('#list li').join(', ') || '없음'}]]` }
        ],
        hints: ['[[todos]]를 화면에 그리는 [[draw]] 함수를 만들고, 처음에 한 번, 추가할 때마다 한 번 부르세요.', '추가할 때 할 일은 배열에 넣기, 저장하기, 다시 그리기예요.'],
        after: '데이터는 배열에 두고, 화면은 그 배열을 보고 그려요. 이 방식은 React 같은 도구를 배울 때도 그대로 이어져요.'
      }
    ]
  },
  {
    id: 'f45', zone: 8, web: true, name: '내 웹사이트', topic: '모두 모아서', boss: true, room: 'web', deco: ['선물', '별'], cards: ['devtools', 'work6'], who: null,
    quiz: r => { const k = r.pick([['버튼을 눌렀는데 아무 일도 안 일어날 때', 'F12로 콘솔을 열어 에러를 읽는다'], ['CSS를 고쳤는데 모양이 안 바뀔 때', 'class 이름과 세미콜론을 확인한다'], ['querySelector의 결과가 null일 때', 'HTML의 id나 class와 이름을 비교한다']]); return { ask: `${k[0]} 가장 먼저 할 일은 무엇일까요?`, right: k[1], wrong: r.mix(['처음부터 다시 만든다', '컴퓨터를 껐다 켠다', 'F12로 콘솔을 열어 에러를 읽는다', 'class 이름과 세미콜론을 확인한다', 'HTML의 id나 class와 이름을 비교한다'].filter(x => x !== k[1])).slice(0, 3) }; },
    steps: [
      {
        kind: 'code', keep: true, title: '내 웹사이트 만들기', text: ['마지막 층이에요. 세 파일을 모두 비워 두었어요. 만들고 싶은 사이트를 처음부터 끝까지 직접 만드세요.', '주제가 안 떠오르면 여기서 골라도 좋아요. 받아 쓸 수 있는 데이터도 준비해 두었어요.'],
        list: ['퀴즈 게임 [[data/quiz.json]] 문제([[question]]), 보기([[options]]), 정답([[answer]])', '카페 주문 페이지 [[data/menu.json]] 이름, 값, 종류([[kind]]), 품절([[sold]])', '주민 소개 [[data/residents.json]] 이름, 그림 이름([[kind]]), 층([[floor]]), 취미([[hobby]])', '행성 비교 [[data/planets.json]]'],
        files: { 'index.html': '', 'style.css': '', 'script.js': '' },
        answer: {
          'index.html': sheet('차곡빌딩 주민들', ['<header>', '  <h1>차곡빌딩 주민들</h1>', '  <button id="mix">순서 섞기</button>', '</header>', '<main id="cards"></main>', '<p id="message">카드를 눌러 보세요</p>'], { script: true }),
          'style.css': js('body {', '  margin: 0;', '  padding: 20px;', '  background: #22306c;', '  color: white;', '  text-align: center;', '}', '', '#cards {', '  display: flex;', '  flex-wrap: wrap;', '  justify-content: center;', '  gap: 12px;', '}', '', '.card {', '  width: 130px;', '  padding: 12px;', '  background: #fffdf6;', '  color: #2b2a3d;', '  border-radius: 16px;', '  cursor: pointer;', '  transition: 0.2s;', '}', '', '.card:hover {', '  transform: translateY(-6px);', '  background: #ffe27a;', '}', '', '.card img {', '  width: 72px;', '}'),
          'script.js': js('const cards = document.querySelector("#cards");', 'const message = document.querySelector("#message");', 'let people = [];', '', 'function makeCard(p) {', '  const card = document.createElement("div");', '  card.classList.add("card");', '  const img = document.createElement("img");', '  img.src = `images/${p.kind}.png`;', '  img.alt = p.name;', '  const name = document.createElement("h2");', '  name.textContent = p.name;', '  card.append(img, name);', '  card.addEventListener("click", () => {', '    message.textContent = `${p.floor}층에 사는 ${p.name}의 취미는 ${p.hobby}`;', '  });', '  return card;', '}', '', 'function draw() {', '  cards.innerHTML = "";', '  for (const p of people) {', '    cards.append(makeCard(p));', '  }', '}', '', 'async function load() {', '  try {', '    const res = await fetch("data/residents.json");', '    people = await res.json();', '    draw();', '  } catch (error) {', '    message.textContent = "주민 목록을 불러오지 못했어요";', '  }', '}', '', 'document.querySelector("#mix").addEventListener("click", () => {', '  people.sort(() => Math.random() - 0.5);', '  draw();', '});', '', 'load();')
        },
        goals: [
          { t: '탭 이름과 제목이 있다', ok: q => q.title().trim() !== '' && q.title() !== 'Document' && q.text('h1') !== '', no: '빈 [[index.html]]에서 [[!]]를 치고 Tab을 눌러 뼈대부터 만들어 보세요.' },
          { t: 'CSS 파일이 이어져 있고 규칙이 다섯 개 이상 있다', ok: q => q.rules().length >= 5 || (q.styles.trim() && !q.rules().length ? '[[style.css]]에 쓴 규칙이 아직 안 먹혀요. [[<link rel="stylesheet" href="style.css">]]가 있나요?' : `지금은 규칙이 ${q.rules().length}개예요.`) },
          { t: '[[flex]]나 [[grid]]로 놓은 곳이 있다', ok: async q => await q.until(() => q.$$('body, body *').some(e => /flex|grid/.test(getComputedStyle(e).display)), 800), no: '상자를 나란히 놓는 곳을 하나 만들어 보세요.' },
          { t: '누르면 반응하는 곳이 있다', ok: q => /addEventListener\(/.test(q.js), no: '[[addEventListener]]로 버튼이나 카드에 할 일을 맡겨 보세요.' },
          { t: '배열이나 받아 온 데이터로 화면을 그린다', ok: async q => /for\s*\(|\.forEach\(|\.map\(/.test(q.js) && await q.until(() => q.count('body *') >= 6, 1500), no: '42층처럼 배열을 하나씩 꺼내 [[createElement]]로 그려 보세요.' },
          { t: '휴대폰에서도 옆으로 넘치지 않는다', width: 360, ok: async q => { await q.wait(400); return document.documentElement.scrollWidth <= 361 || `화면보다 ${document.documentElement.scrollWidth - 360}px 넓어요.`; } }
        ],
        hints: ['한꺼번에 다 만들려고 하지 마세요. HTML로 뼈대, CSS로 모양, 마지막에 JS 순서로, 한 가지씩 되는 걸 확인하면서 가세요.', '막히면 [[console.log()]]로 값을 확인해 보세요. 아래 콘솔에 바로 나와요.', '앞 층에서 쓴 내 코드를 다시 열어 보고 가져와도 돼요. 개발자들도 그렇게 해요.'],
        after: '첫 줄 [[console.log]]에서 시작해, 빈 파일 세 개로 웹사이트 하나를 만들었어요.'
      },
      {
        kind: 'guide', title: '내 컴퓨터로 이사하기', text: ['마지막은 연습장을 떠나는 일이에요. 방금 만든 사이트를 내려받아 진짜 편집기에서 열어 보세요. 하나씩 해 보고 표시하면 돼요.'],
        todo: [
          { t: '**내려받기**를 눌러 내 사이트를 컴퓨터에 저장하고, 압축을 풀었다', save: true },
          { t: '무료 편집기 [[VS Code]]를 설치하고, ‘폴더 열기’로 그 폴더를 열었다', link: ['https://code.visualstudio.com/', 'VS Code 내려받는 곳'] },
          { t: '왼쪽 확장 메뉴에서 [[Live Server]]를 설치하고, 오른쪽 아래의 [[Go Live]]를 눌러 브라우저에서 열었다', more: '파일을 그냥 두 번 눌러 열면 [[fetch]]가 막혀요. 그래서 내 컴퓨터를 작은 서버로 만들어 주는 확장이 필요해요.' },
          { t: '[[style.css]]에서 색 하나를 바꾸고 저장했더니 브라우저가 저절로 바뀌었다' },
          { t: '브라우저에서 F12를 눌러 [[Console]]을 열고, [[document.title]]을 쳐 봤다', more: '맥에서는 ⌥ + ⌘ + I예요. 에러가 났을 때 가장 먼저 여는 곳이에요.' },
          {
            t: '[[script.js]] 맨 아래에 이 코드를 붙여 넣고, 서울의 지금 기온을 진짜로 받아 왔다', more: '가입 없이 쓸 수 있는 날씨 서비스 Open-Meteo예요. 연습장에서는 막혀 있던 바깥 요청이 내 컴퓨터에서는 돼요. 숫자가 안 나오면 콘솔의 에러부터 읽어 보세요.',
            code: js('async function weather() {', '  const url = "https://api.open-meteo.com/v1/forecast?latitude=37.57&longitude=126.98&current=temperature_2m";', '  const res = await fetch(url);', '  const data = await res.json();', '  const p = document.createElement("p");', '  p.textContent = `서울은 지금 ${data.current.temperature_2m}도`;', '  document.body.append(p);', '}', '', 'weather();')
          }
        ],
        after: '이제 이 사이트가 없어도 만들 수 있어요. 막히면 에러 문구를 검색하고, 작업실의 주문서로 작은 것부터 하나씩 만들어 보세요.'
      }
    ]
  }
);

/* 새 층의 카드 */
Object.assign(CARDS, {
  tag: ['<태그>', '여는 태그와 닫는 태그로 내용을 감싼다. 태그 이름이 그 내용의 쓰임새다', '<p>오늘은 <strong>월요일</strong>이에요.</p>', 'html'],
  heading: ['<h1> ~ <h6>', '제목. 숫자가 작을수록 크다. h1은 한 페이지에 하나만 둔다', '<h1>큰 제목</h1>\n<h2>작은 제목</h2>', 'html'],
  editor: ['편집기 단축키', 'Ctrl+/ 주석, Alt+↑↓ 줄 옮기기, Ctrl+D 같은 낱말 고르기, Ctrl+F 찾기. 맥에서는 Ctrl 대신 ⌘', '<!-- Ctrl + / 로 만든 주석 -->', 'html'],
  list: ['<ul> <ol> <li>', '목록. ul은 점, ol은 번호가 붙는다. 한 줄이 li 하나다', '<ul>\n  <li>당근</li>\n  <li>감자</li>\n</ul>', 'html'],
  img: ['<img>', '그림. src는 파일 위치, alt는 그림 설명이다. 닫는 태그가 없다', '<img src="images/cat.png" alt="회색 고양이">', 'html'],
  link: ['<a href>', '다른 곳으로 가는 링크. href에 주소를 쓴다', '<a href="https://ko.wikipedia.org">위키백과</a>', 'html'],
  idclass: ['id와 class', 'id는 하나뿐인 이름(#), class는 여럿이 함께 쓰는 이름(.)', '<h1 id="title">제목</h1>\n<p class="menu">메뉴</p>', 'html'],
  input: ['<input> <label>', '글자를 받는 칸과 그 이름. for와 id를 같게 써서 잇는다', '<label for="name">이름</label>\n<input id="name">', 'html'],
  skeleton: ['페이지의 뼈대', 'head에는 정보, body에는 내용. 빈 파일에서 !를 치고 Tab을 누르면 나온다', '<!DOCTYPE html>\n<html lang="ko">\n<head>\n  <meta charset="utf-8">\n  <title>이름</title>\n</head>\n<body>\n</body>\n</html>', 'html'],
  section: ['<header> <main> <footer>', '내용을 나눠 담는 상자. 이름만 봐도 무엇이 들었는지 안다', '<header>제목</header>\n<main>내용</main>\n<footer>인사</footer>', 'html'],
  rule: ['CSS 규칙', '어디를 { 무엇을: 어떻게; } 모양으로 쓴다. 같은 곳을 두 번 쓰면 나중 것이 이긴다', 'h1 {\n  color: tomato;\n  font-size: 40px;\n}', 'css'],
  classsel: ['.이름 { }', 'class가 붙은 요소만 고른다. id는 #으로 고른다', '.hot {\n  background: tomato;\n}', 'css'],
  padding: ['padding', '안쪽 여백. 상자 테두리와 내용 사이', '.card {\n  padding: 20px;\n}', 'css'],
  margin: ['margin', '바깥 여백. 상자와 상자 사이. 0 auto는 가운데로 보낸다', '.card {\n  width: 300px;\n  margin: 0 auto;\n}', 'css'],
  border: ['border', '테두리. 두께, 모양, 색 순서로 쓴다. 둥글게는 border-radius', '.card {\n  border: 4px solid navy;\n  border-radius: 12px;\n}', 'css'],
  flex: ['display: flex', '안의 상자들을 옆으로 나란히 세운다. 감싸는 상자에 쓴다', '.row {\n  display: flex;\n  justify-content: center;\n}', 'css'],
  gap: ['gap과 wrap', 'gap은 상자 사이의 틈, flex-wrap은 좁을 때 다음 줄로 넘기기', '.row {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 16px;\n}', 'css'],
  hover: [':hover', '마우스로 가리키는 동안의 모양. transition을 쓰면 부드럽게 바뀐다', '.btn { transition: 0.3s; }\n.btn:hover { background: gold; }', 'css'],
  media: ['@media', '화면이 좁거나 넓을 때만 쓰는 규칙', '@media (max-width: 600px) {\n  .row { flex-direction: column; }\n}', 'css'],
  work5: ['내 가게 메뉴판', 'HTML과 CSS만으로 처음부터 만든 가게 페이지', '.item:hover {\n  transform: translateY(-6px);\n}', 'css'],
  script: ['<script src>', 'JS 파일을 잇는다. </body> 바로 위에 두거나 defer를 붙인다', '<script src="script.js"><' + '/script>', 'html'],
  classlist: ['classList', '이름표를 붙이고(add) 떼고(remove) 뒤집는다(toggle). 모양은 CSS에 미리 써 둔다', 'document.body.classList.toggle("dark");', 'js'],
  value: ['.value', '입력 칸에 쓴 글자. 칠 때마다 input 이벤트가 일어난다', 'input.addEventListener("input", () => {\n  console.log(input.value);\n});', 'js'],
  create: ['createElement()', '코드로 태그를 만든다. 아직 화면에는 안 보인다', 'const li = document.createElement("li");\nli.textContent = "당근";', 'js'],
  append: ['append() / remove()', '만든 요소를 화면에 붙이거나 뗀다', 'list.append(li);\nli.remove();', 'js'],
  async: ['async / await', '오래 걸리는 일을 기다린다. await는 async 함수 안에서만 쓴다', 'async function load() {\n  const res = await fetch("data/menu.json");\n}', 'js'],
  fetch: ['fetch()', '주소에 데이터를 달라고 부탁한다. 답장이 오면 res가 된다', 'const res = await fetch("data/planets.json");\nconsole.log(res.ok);', 'js'],
  json: ['JSON', '데이터를 주고받는 글자 모양. res.json(), JSON.parse()로 풀고 JSON.stringify()로 바꾼다', 'JSON.stringify([1, 2]);\nJSON.parse("[1, 2]");', 'js'],
  trycatch: ['try / catch', 'try 안에서 에러가 나면 멈추지 않고 catch로 간다', 'try {\n  const res = await fetch(url);\n} catch (error) {\n  console.log("실패");\n}', 'js'],
  storage: ['localStorage', '새로 고쳐도 남는 저장소. 글자만 담을 수 있다', 'localStorage.setItem("stars", 5);\nNumber(localStorage.getItem("stars"));', 'js'],
  devtools: ['개발자 도구 F12', '콘솔에서 에러를 읽고, 요소 검사로 여백과 색을 살핀다. 막혔을 때 가장 먼저 여는 곳', 'document.title', 'js'],
  work6: ['내 웹사이트', '빈 파일 세 개에서 시작해 혼자 완성한 웹사이트', 'const res = await fetch("data/residents.json");', 'js']
});
const MISSIONS = FLOORS.reduce((a, f) => a + f.steps.length, 0);

if (typeof module !== 'undefined') module.exports = { MISSIONS, sheet, SCRIPT };
