/* ═══════════════════════════════════════════════════════════
   3-4. 증축한 층의 주민 의뢰: 배운 파일을 빈 채로 시작한다
   ═══════════════════════════════════════════════════════════ */
Object.assign(REQUESTS, {
  f31: [
    {
      title: '급식 안내문', text: ['오늘의 급식을 알리는 페이지가 필요해요. 큰 제목 하나와, 음식 이름이 하나씩 든 문단 세 개를 써 주세요.'],
      files: { 'index.html': '' }, answer: { 'index.html': js('<h1>오늘의 급식</h1>', '<p>잡곡밥</p>', '<p>미역국</p>', '<p>계란말이</p>') },
      goals: [{ t: '제목이 하나 있다', ok: q => q.count('h1') === 1 && q.text('h1') !== '', no: '큰 제목은 [[<h1>]]이에요.' }, { t: '문단이 세 개 이상 있다', ok: q => q.texts('p').filter(t => t).length >= 3 || `지금은 문단이 ${q.texts('p').filter(t => t).length}개예요.` }],
      plan: ['제목 쓰기', '문단 세 개 쓰기'], hints: ['문단 하나는 [[<p>잡곡밥</p>]] 모양이에요.']
    },
    {
      title: '책 표지', text: ['책 표지를 만들어 주세요. 가장 큰 제목은 책 이름, 두 번째 크기의 제목은 지은이예요.', '그 아래 한 문단으로 책을 소개하고, 가장 중요한 낱말은 굵게 강조해 주세요.'],
      files: { 'index.html': '' }, answer: { 'index.html': js('<h1>구름을 먹는 비버</h1>', '<h2>새털</h2>', '<p>하늘까지 탑을 쌓은 <strong>비버</strong>의 이야기.</p>') },
      goals: [{ t: '[[<h1>]]과 [[<h2>]]가 하나씩 있다', ok: q => q.count('h1') === 1 && q.count('h2') === 1 && q.text('h1') && q.text('h2') ? true : false, no: '책 이름은 [[<h1>]], 지은이는 [[<h2>]]예요.' }, { t: '문단 안에 강조한 낱말이 있다', ok: q => q.text('p strong') !== '' && q.text('p').length > q.text('p strong').length, no: '문단 가운데 한 낱말만 [[<strong>]]으로 감싸 주세요.' }],
      plan: ['책 이름 쓰기', '지은이 쓰기', '강조한 낱말이 든 소개 쓰기'], hints: ['[[<p>하늘까지 간 <strong>비버</strong>의 이야기.</p>]]']
    }
  ],
  f32: [
    {
      title: '이름이 바뀐 가게', text: ['가게 이름이 [[낚시왕]]에서 [[파도방]]으로 바뀌었어요. 다섯 군데를 빠짐없이 고쳐 주세요.', 'Ctrl + D로 같은 낱말을 한꺼번에 골라 보세요. 몇 초면 끝나요.'],
      files: { 'index.html': js('<h1>낚시왕</h1>', '<p>낚시왕은 바닷가에 있어요.</p>', '<p>낚시왕 전화는 받지 않아요.</p>', '<h2>낚시왕 약속</h2>', '<p>낚시왕은 물고기를 놓아줘요.</p>') }, answer: { 'index.html': js('<h1>파도방</h1>', '<p>파도방은 바닷가에 있어요.</p>', '<p>파도방 전화는 받지 않아요.</p>', '<h2>파도방 약속</h2>', '<p>파도방은 물고기를 놓아줘요.</p>') },
      goals: [{ t: '같은 낱말 고르기를 쓴다', act: 'multi', no: '[[낚시왕]]에 커서를 두고 Ctrl + D를 눌러 보세요.' }, { t: '다섯 군데가 모두 바뀐다', ok: q => !/낚시왕/.test(q.html) && (q.html.match(/파도방/g) || []).length === 5, no: '아직 안 바뀐 곳이 있어요.' }],
      plan: ['낚시왕을 다섯 번 고르기', '파도방이라고 치기'], hints: ['커서를 [[낚시왕]] 위에 두고 Ctrl + D를 다섯 번 누르세요.']
    },
    {
      title: '거꾸로 적힌 요리법', text: ['라면 끓이는 순서가 완전히 거꾸로예요. 줄 옮기기로 물 끓이기부터 먹기까지 순서를 맞춰 주세요.'],
      files: { 'index.html': js('<h1>라면 끓이기</h1>', '<p>4. 맛있게 먹기</p>', '<p>3. 3분 기다리기</p>', '<p>2. 면과 스프 넣기</p>', '<p>1. 물 끓이기</p>') }, answer: { 'index.html': js('<h1>라면 끓이기</h1>', '<p>1. 물 끓이기</p>', '<p>2. 면과 스프 넣기</p>', '<p>3. 3분 기다리기</p>', '<p>4. 맛있게 먹기</p>') },
      goals: [{ t: '줄 옮기기를 쓴다', act: 'move', no: '줄에 커서를 두고 Alt + 화살표를 눌러 보세요.' }, { t: '1부터 4까지 차례대로다', ok: q => q.texts('p').map(t => t[0]).join('') === '1234' || `지금 순서: ${q.texts('p').map(t => t[0]).join(', ')}` }],
      plan: ['1번 줄을 맨 위로 올리기', '나머지도 차례대로 옮기기'], hints: ['맨 아래의 1번 줄부터 Alt + ↑를 세 번 누르세요.']
    }
  ],
  f33: [
    {
      title: '김밥 싸는 순서', text: ['김밥을 싸는 순서를 번호가 붙은 목록으로 만들어 주세요. 제목도 하나 있어야 하고, 순서는 네 단계 이상이에요.'],
      files: { 'index.html': '' }, answer: { 'index.html': js('<h1>김밥 싸기</h1>', '<ol>', '  <li>김 깔기</li>', '  <li>밥 펴기</li>', '  <li>재료 올리기</li>', '  <li>돌돌 말기</li>', '</ol>') },
      goals: [{ t: '제목이 있다', ok: q => q.text('h1') !== '', no: '[[<h1>]]을 먼저 써 주세요.' }, { t: '번호가 붙은 줄이 네 개 이상이다', ok: q => q.texts('ol > li').filter(t => t).length >= 4, no: '번호가 붙는 목록은 [[<ol>]]이에요. 그 안에 [[<li>]]를 네 개 이상 넣어 주세요.' }],
      plan: ['제목 쓰기', '번호 목록 만들기', '네 단계 쓰기'], hints: ['[[<ul>]]은 점, [[<ol>]]은 번호예요.']
    },
    {
      title: '동물 친구 카드', text: ['동물 그림 두 장과, 그림마다 그 동물의 이름이 [[<h2>]]로 붙은 페이지를 만들어 주세요. 그림에는 설명([[alt]])도 꼭 써 주세요.', '마지막 줄에는 백과사전으로 가는 링크를 하나 넣어 주세요.'],
      files: { 'index.html': '' }, answer: { 'index.html': js('<h1>동물 친구들</h1>', '<img src="images/fox.png" alt="주황색 여우">', '<h2>여우</h2>', '<img src="images/frog.png" alt="초록색 개구리">', '<h2>개구리</h2>', '<p><a href="https://ko.wikipedia.org">백과사전에서 더 보기</a></p>') },
      goals: [{ t: '설명이 달린 그림 두 장이 나온다', ok: async q => await q.until(() => q.$$('img').filter(i => i.naturalWidth > 0 && (i.getAttribute('alt') || '').trim()).length >= 2, 1200), no: '그림은 [[images/fox.png]]처럼 불러요. [[alt]]도 비어 있으면 안 돼요.' }, { t: '이름이 [[<h2>]]로 두 개 있다', ok: q => q.texts('h2').filter(t => t).length >= 2, no: '그림마다 [[<h2>]]로 이름을 붙여 주세요.' }, { t: '링크가 있다', ok: q => q.$$('a').some(a => /^https?:\/\//.test(a.getAttribute('href') || '') && a.textContent.trim()), no: '[[<a href="https://ko.wikipedia.org">글자</a>]] 모양이에요.' }],
      plan: ['제목 쓰기', '첫째 그림과 이름', '둘째 그림과 이름', '링크 넣기'], hints: ['쓸 수 있는 그림은 [[cat dog bear rabbit fox penguin frog chick duck pig]]예요.']
    }
  ],
  f34: [
    {
      title: '검색 칸', text: ['무엇이든 찾을 수 있는 검색 칸을 만들어 주세요. [[찾을 낱말]]이라는 이름표가 입력 칸과 이어져 있고, 옆에 [[찾기]] 버튼이 있어야 해요.', '입력 칸에는 [[id="word"]]를 붙여 주세요.'],
      files: { 'index.html': '' }, answer: { 'index.html': js('<label for="word">찾을 낱말</label>', '<input id="word" placeholder="예: 비버">', '<button>찾기</button>') },
      goals: [{ t: '이름표와 [[#word]] 칸이 이어져 있다', ok: q => { const i = q.$('input#word'); return !!(i && i.labels.length && /찾을 낱말/.test(i.labels[0].textContent)); }, no: '[[label]]의 [[for]]와 [[input]]의 [[id]]가 모두 [[word]]여야 해요.' }, { t: '[[찾기]] 버튼이 있다', ok: q => q.texts('button').includes('찾기'), no: '[[<button>찾기</button>]]를 넣어 주세요.' }],
      plan: ['이름표 쓰기', '입력 칸 만들기', '버튼 만들기'], hints: ['[[<label for="word">]]와 [[<input id="word">]]가 한 쌍이에요.']
    },
    {
      title: '좋아하는 간식 설문', text: ['간식 세 가지를 보여 주고 여러 개 고를 수 있는 설문지를 만들어 주세요. 네모 칸마다 간식 이름이 이어져 있어서, 글자를 눌러도 골라져야 해요.', '세 네모 칸에는 모두 [[class="snack"]]을 붙여 주세요.'],
      files: { 'index.html': '' }, answer: { 'index.html': js('<h1>좋아하는 간식은?</h1>', '<p>', '  <input type="checkbox" id="a" class="snack">', '  <label for="a">뼈다귀</label>', '</p>', '<p>', '  <input type="checkbox" id="b" class="snack">', '  <label for="b">고구마</label>', '</p>', '<p>', '  <input type="checkbox" id="c" class="snack">', '  <label for="c">사과</label>', '</p>') },
      goals: [{ t: '[[.snack]] 네모 칸이 세 개 있다', ok: q => q.count('input[type=checkbox].snack') === 3 || `지금은 ${q.count('input[type=checkbox].snack')}개예요.` }, { t: '글자를 누르면 그 칸이 골라진다', ok: async q => { const l = q.$$('label'); if (l.length < 3) return '[[<label>]]도 세 개 필요해요.'; for (const x of l) x.click(); return q.$$('.snack').every(i => i.checked); }, no: '[[id]]가 겹치지 않는지, [[for]]와 똑같은지 확인해 주세요.' }],
      plan: ['제목 쓰기', '네모 칸과 이름표 한 쌍 만들기', '같은 모양을 두 번 더 만들기'], hints: ['세 칸의 [[id]]는 서로 달라야 해요. [[class]]는 같아도 돼요.']
    }
  ],
  f35: [
    {
      title: '식당 홈페이지 뼈대', text: ['새로 여는 식당의 홈페이지 뼈대를 만들어 주세요. 탭 이름은 식당 이름이고, 언어와 글자 방식도 적혀 있어야 해요.', '[[<header>]]에는 식당 이름, [[<main>]]에는 메뉴 세 가지 이상, [[<footer>]]에는 여는 시간을 넣어 주세요.'],
      files: { 'index.html': '' }, answer: { 'index.html': js('<!DOCTYPE html>', '<html lang="ko">', '<head>', '  <meta charset="utf-8">', '  <title>노을 식당</title>', '</head>', '<body>', '  <header>', '    <h1>노을 식당</h1>', '  </header>', '  <main>', '    <ul>', '      <li>볶음밥</li>', '      <li>만두</li>', '      <li>국수</li>', '    </ul>', '  </main>', '  <footer>', '    <p>11시부터 20시까지</p>', '  </footer>', '</body>', '</html>') },
      goals: [{ t: '뼈대를 갖췄다', ok: q => /^\s*<!doctype html>/i.test(q.html) && /<html[^>]*lang=["']?ko/i.test(q.html) && /charset=["']?utf-8/i.test(q.html), no: '빈 파일에서 [[!]]를 치고 Tab을 눌러 보세요.' }, { t: '탭 이름과 식당 이름이 있다', ok: q => q.title().trim() !== '' && q.title() !== 'Document' && q.text('header h1') !== '', no: '[[<title>]]과 [[<header>]] 안의 [[<h1>]]을 확인해 주세요.' }, { t: '메뉴와 여는 시간이 제자리에 있다', ok: q => q.count('main li') >= 3 && /\d/.test(q.text('footer')), no: '메뉴는 [[<main>]] 안의 목록에, 시간은 [[<footer>]]에 숫자로 써 주세요.' }],
      plan: ['뼈대 만들기', '탭 이름 바꾸기', 'header, main, footer 채우기'], hints: ['상자 세 개를 먼저 빈 채로 써 두고 하나씩 채우세요.']
    },
    {
      title: '여행 일기', text: ['여행 일기 페이지를 처음부터 만들어 주세요. [[<main>]] 안에 [[<section>]]을 두 개 이상 두고, 하나가 하루예요.', '하루마다 날짜([[<h2>]])와 이야기([[<p>]])가 있어야 하고, 그림도 한 장 이상 넣어 주세요.'],
      files: { 'index.html': '' }, answer: { 'index.html': js('<!DOCTYPE html>', '<html lang="ko">', '<head>', '  <meta charset="utf-8">', '  <title>여행 일기</title>', '</head>', '<body>', '  <h1>바다 여행</h1>', '  <main>', '    <section>', '      <h2>첫째 날</h2>', '      <p>기차를 타고 바다에 왔어요.</p>', '    </section>', '    <section>', '      <h2>둘째 날</h2>', '      <img src="images/fish.png" alt="주황색 물고기">', '      <p>물고기를 만났어요.</p>', '    </section>', '  </main>', '</body>', '</html>') },
      goals: [{ t: '뼈대와 탭 이름이 있다', ok: q => /^\s*<!doctype html>/i.test(q.html) && q.title().trim() !== '' && q.title() !== 'Document', no: '뼈대부터 만들고 [[<title>]]을 채워 주세요.' }, { t: '하루마다 날짜와 이야기가 있다', ok: q => { const s = q.$$('main section'); return s.length >= 2 && s.every(x => x.querySelector('h2') && x.querySelector('p')); }, no: '[[<main>]] 안에 [[<section>]]을 두 개 이상 만들고, 그 안에 [[<h2>]]와 [[<p>]]를 넣어 주세요.' }, { t: '설명이 달린 그림이 있다', ok: async q => await q.until(() => q.$$('img').some(i => i.naturalWidth > 0 && (i.getAttribute('alt') || '').trim()), 1200), no: '[[<img src="images/fish.png" alt="설명">]]을 넣어 보세요.' }],
      plan: ['뼈대 만들기', '첫째 날 section 만들기', '복사해서 둘째 날로 바꾸기', '그림 넣기'], hints: ['[[<section>]]은 한 가지 이야기를 묶는 상자예요. 하루를 만들고 통째로 복사하면 빨라요.']
    }
  ],
  f36: [
    {
      title: '밤하늘 페이지', text: ['HTML은 준비됐어요. 배경은 짙은 남색 [[#1c2760]], 글자는 모두 흰색([[white]])으로 칠해 주세요.', '[[.star]]가 붙은 줄만 [[gold]]색이어야 해요.'],
      files: { 'index.html': sheet('밤하늘', ['<h1>오늘 밤의 하늘</h1>', '<p>구름이 조금 있어요</p>', '<p class="star">별똥별이 떨어져요</p>']), 'style.css': '' }, show: 'style.css', answer: { 'style.css': js('body {', '  background: #1c2760;', '  color: white;', '}', '', '.star {', '  color: gold;', '}') },
      goals: [{ t: '배경이 남색이다', ok: q => q.css('body', 'background-color') === 'rgb(28, 39, 96)', no: '[[body]]에 [[background: #1c2760;]]을 써 보세요.' }, { t: '제목과 첫 문단이 흰색이다', ok: q => q.css('h1', 'color') === 'rgb(255, 255, 255)' && q.css('p', 'color') === 'rgb(255, 255, 255)', no: '글자색을 [[body]]에 쓰면 안에 든 글자가 모두 따라와요.' }, { t: '별 줄만 금색이다', ok: q => q.css('.star', 'color') === q.color('gold') && q.css('h1', 'color') !== q.color('gold'), no: 'class는 이름 앞에 점을 찍어서 골라요.' }],
      plan: ['body에 배경과 글자색', '.star에 금색'], hints: ['규칙은 두 개면 돼요. [[body { }]]와 [[.star { }]]']
    },
    {
      title: '미끄럼 주의', text: ['젖은 바닥을 알리는 글을 눈에 띄게 꾸며 주세요. [[.warn]]의 배경은 [[gold]], 글자는 크기 [[28px]]에 굵게([[bold]]), 가운데로 보내 주세요.', '나머지 글은 건드리면 안 돼요.'],
      files: { 'index.html': sheet('안내', ['<p class="warn">바닥이 젖어 있어요</p>', '<p>청소는 세 시에 끝나요</p>']), 'style.css': '' }, show: 'style.css', answer: { 'style.css': js('.warn {', '  background: gold;', '  font-size: 28px;', '  font-weight: bold;', '  text-align: center;', '}') },
      goals: [{ t: '배경이 금색이다', ok: q => q.css('.warn', 'background-color') === q.color('gold'), no: '[[background: gold;]]' }, { t: '크기 28px, 굵게, 가운데', ok: q => q.px('.warn', 'font-size') === 28 && q.px('.warn', 'font-weight') >= 600 && q.css('.warn', 'text-align') === 'center', no: '[[font-size]], [[font-weight]], [[text-align]]을 하나씩 확인해 보세요.' }, { t: '다른 줄은 그대로다', ok: q => q.px('p:not(.warn)', 'font-size') === 16 && q.px('p:not(.warn)', 'font-weight') === 400, no: '[[p]]가 아니라 [[.warn]]만 골라야 해요.' }],
      plan: ['.warn 규칙 만들기', '배경, 크기, 굵기, 정렬 쓰기'], hints: ['굵기는 [[font-weight: bold;]]예요.']
    }
  ],
  f37: [
    {
      title: '동그란 프로필', text: ['프로필 사진을 동그랗게 만들어 주세요. 너비와 높이는 [[140px]], 테두리는 [[6px]] 두께의 [[gold]]색이에요.', '모서리를 [[50%]] 둥글게 하면 원이 돼요.'],
      files: { 'index.html': sheet('프로필', ['<img class="photo" src="images/bear.png" alt="곰 도톰">', '<h1>도톰</h1>']), 'style.css': '' }, show: 'style.css', answer: { 'style.css': js('.photo {', '  width: 140px;', '  height: 140px;', '  border: 6px solid gold;', '  border-radius: 50%;', '  background: #cdeafa;', '}') },
      goals: [{ t: '너비와 높이가 140px이다', ok: q => Math.round(parseFloat(q.css('.photo', 'width'))) === 140 && Math.round(parseFloat(q.css('.photo', 'height'))) === 140, no: '[[width]]와 [[height]]를 모두 써 주세요.' }, { t: '6px 금색 테두리가 있다', ok: q => q.px('.photo', 'border-top-width') === 6 && q.css('.photo', 'border-top-color') === q.color('gold') && q.css('.photo', 'border-top-style') === 'solid', no: '[[border: 6px solid gold;]]' }, { t: '동그랗다', ok: q => q.css('.photo', 'border-top-left-radius') === '50%' || q.px('.photo', 'border-top-left-radius') >= 70, no: '[[border-radius: 50%;]]' }],
      plan: ['너비와 높이 정하기', '테두리 그리기', '둥글게 만들기'], hints: ['테두리는 두께, 모양, 색 순서로 써요.']
    },
    {
      title: '붙임쪽지', text: ['붙임쪽지처럼 꾸며 주세요. 너비 [[280px]], 안쪽 여백 [[24px]], 배경은 [[#fff3b8]]이고 화면 가운데에 놓여야 해요.', '왼쪽에만 [[8px]] 두께의 [[orange]]색 선을 그어 주세요. 왼쪽 테두리는 [[border-left]]예요.'],
      files: { 'index.html': sheet('메모', ['<div class="note">우유 사 오기</div>']), 'style.css': '' }, show: 'style.css', answer: { 'style.css': js('.note {', '  width: 280px;', '  margin: 30px auto;', '  padding: 24px;', '  background: #fff3b8;', '  border-left: 8px solid orange;', '}') },
      goals: [{ t: '너비, 안쪽 여백, 배경이 맞다', ok: q => q.px('.note', 'width') === 280 && q.px('.note', 'padding-top') === 24 && q.px('.note', 'padding-left') === 24 && q.css('.note', 'background-color') === 'rgb(255, 243, 184)', no: '[[width]], [[padding]], [[background]]를 하나씩 확인해 보세요.' }, { t: '가운데에 있다', ok: q => { const b = q.box('.note'); return q.near(b.x, document.documentElement.clientWidth - b.right, 3); }, no: '왼쪽과 오른쪽 [[margin]]을 [[auto]]로 해 보세요.' }, { t: '왼쪽에만 주황색 선이 있다', ok: q => q.px('.note', 'border-left-width') === 8 && q.css('.note', 'border-left-color') === q.color('orange') && q.px('.note', 'border-right-width') === 0, no: '[[border-left: 8px solid orange;]]' }],
      plan: ['너비와 여백, 배경 정하기', '가운데로 보내기', '왼쪽 선 긋기'], hints: ['[[margin: 30px auto;]]로 가운데에 놓을 수 있어요.']
    }
  ],
  f38: [
    {
      title: '사이트 윗줄', text: ['왼쪽 끝에는 가게 이름, 오른쪽 끝에는 메뉴가 오는 윗줄을 만들어 주세요. 위아래로는 가운데를 맞춰요.', '위아래 맞춤은 [[align-items: center;]]예요.'],
      files: { 'index.html': sheet('나란 상점', ['<header class="top">', '  <h1>나란 상점</h1>', '  <p class="menu">상품 | 후기 | 문의</p>', '</header>']), 'style.css': '' }, show: 'style.css', answer: { 'style.css': js('.top {', '  display: flex;', '  justify-content: space-between;', '  align-items: center;', '  padding: 0 20px;', '  background: #cdeafa;', '}') },
      goals: [{ t: '이름은 왼쪽 끝, 메뉴는 오른쪽 끝에 있다', ok: q => { const t = q.box('.top'), a = q.box('.top h1'), b = q.box('.menu'); return b.x > a.right && a.x - t.x <= 60 && t.right - b.right <= 60; }, no: '[[display: flex;]]와 [[justify-content: space-between;]]을 써 보세요.' }, { t: '위아래 가운데가 맞는다', ok: q => { const a = q.box('.top h1'), b = q.box('.menu'); return q.near(a.y + a.height / 2, b.y + b.height / 2, 3); }, no: '[[align-items: center;]]를 써 보세요.' }],
      plan: ['.top을 줄 세우는 상자로 만들기', '양쪽 끝으로 벌리기', '위아래 가운데 맞추기'], hints: ['[[.top]] 규칙 하나에 세 줄이면 돼요.']
    },
    {
      title: '정확히 한가운데', text: ['글자를 화면의 정확히 한가운데에 놓아 주세요. 위아래로도, 옆으로도 가운데예요.', '[[body]]의 높이를 화면만큼 늘리려면 [[min-height: 100vh;]], 기본 여백을 없애려면 [[margin: 0;]]이에요.'],
      files: { 'index.html': sheet('곧 만나요', ['<h1>곧 만나요</h1>']), 'style.css': '' }, show: 'style.css', answer: { 'style.css': js('body {', '  margin: 0;', '  min-height: 100vh;', '  display: flex;', '  justify-content: center;', '  align-items: center;', '}') },
      goals: [{ t: '옆으로 한가운데다', ok: q => { const b = q.box('h1'); return b.width < innerWidth - 40 && q.near(b.x + b.width / 2, innerWidth / 2, 4); }, no: '[[justify-content: center;]]를 써 보세요.' }, { t: '위아래로 한가운데다', ok: q => { const b = q.box('h1'); return q.near(b.y + b.height / 2, innerHeight / 2, 12); }, no: '[[body]]의 높이가 화면만큼 되어야 [[align-items: center;]]가 힘을 써요.' }],
      plan: ['body 높이를 화면만큼 늘리기', '줄 세우는 상자로 만들기', '옆과 위아래 가운데 맞추기'], hints: ['[[100vh]]는 화면 높이의 100%라는 뜻이에요.']
    }
  ],
  f39: [
    {
      title: '눌리는 느낌의 버튼', text: ['버튼을 가리키면 배경이 바뀌고, 누르는 동안([[:active]])에는 조금 작아지게 해 주세요. 작아지기는 [[transform: scale(0.95);]]예요.', '모든 변화는 스르르 일어나야 해요.'],
      files: { 'index.html': sheet('버튼', ['<button class="btn">날리기</button>']), 'style.css': '' }, show: 'style.css', answer: { 'style.css': js('.btn {', '  padding: 16px 32px;', '  font-size: 24px;', '  border: none;', '  background: #cfe6ff;', '  transition: 0.2s;', '}', '', '.btn:hover {', '  background: gold;', '}', '', '.btn:active {', '  transform: scale(0.95);', '}') },
      goals: [{ t: '가리키면 배경이 바뀐다', ok: q => { const r = q.rules().find(r => /\.btn:hover|button:hover/.test(r.sel)); return !!r && !!(r.style.background || r.style.backgroundColor); }, no: '[[.btn:hover { background: gold; }]]' }, { t: '누르는 동안 작아진다', ok: q => { const r = q.rules().find(r => /:active/.test(r.sel)); return !!r && /scale\(0?\.\d+/.test(r.style.transform + ' scale(' + (r.style.scale || '') + ')'); }, no: '[[.btn:active { transform: scale(0.95); }]]' }, { t: '스르르 바뀐다', ok: q => parseFloat(q.css('.btn', 'transition-duration')) > 0, no: '[[transition]]은 [[.btn]]에 써요.' }],
      plan: ['버튼 기본 모양과 transition', '가리킬 때 규칙', '누르는 동안의 규칙'], hints: ['규칙 세 개예요. [[.btn]], [[.btn:hover]], [[.btn:active]]']
    },
    {
      title: '사진첩', text: ['사진 네 장을 넓은 화면에서는 한 줄에, 600px 이하에서는 두 장씩 두 줄로 보여 주세요.', '사진 너비를 [[%]]로 정하면 쉬워요. 네 장이면 [[22%]], 두 장이면 [[45%]] 정도예요.'],
      files: { 'index.html': sheet('사진첩', ['<div class="photos">', '  <img src="images/duck.png" alt="오리">', '  <img src="images/pig.png" alt="돼지">', '  <img src="images/dog.png" alt="개">', '  <img src="images/cat.png" alt="고양이">', '</div>']), 'style.css': '' }, show: 'style.css', answer: { 'style.css': js('.photos {', '  display: flex;', '  flex-wrap: wrap;', '  gap: 8px;', '}', '', '.photos img {', '  width: 22%;', '}', '', '@media (max-width: 600px) {', '  .photos img {', '    width: 45%;', '  }', '}') },
      goals: [{ t: '넓은 화면에서는 네 장이 한 줄이다', ok: async q => { await q.until(() => q.$$('img').every(i => i.naturalWidth), 800); const y = new Set(q.$$('.photos img').map(e => Math.round(e.getBoundingClientRect().y))); return y.size === 1 || `지금은 ${y.size}줄이에요.`; } }, { t: '휴대폰 너비에서는 두 장씩 두 줄이다', width: 360, ok: async q => { await q.until(() => q.$$('img').every(i => i.naturalWidth), 800); const r = q.$$('.photos img').map(e => e.getBoundingClientRect()), y = new Set(r.map(b => Math.round(b.y))); return y.size === 2 && q.near(r[0].y, r[1].y) && document.documentElement.scrollWidth <= 361 || `지금은 ${y.size}줄이에요.`; } }],
      plan: ['줄 세우고 넘치면 다음 줄로', '사진 너비를 22%로', '좁은 화면에서는 45%로'], hints: ['사진을 고르는 이름은 [[.photos img]]예요. [[.photos]] 안에 든 [[img]]라는 뜻이에요.']
    }
  ],
  f40: [
    {
      title: '요금제 세 칸', text: ['요금제 세 가지를 나란히 보여 주는 페이지를 HTML과 CSS 모두 직접 만들어 주세요. 칸마다 이름([[<h2>]])과 값이 있어야 해요.', '가운데 칸에는 [[best]]라는 이름표를 붙이고, 배경색을 다르게 해서 돋보이게 해 주세요.'],
      files: { 'index.html': sheet('요금제', ['']), 'style.css': '' },
      answer: { 'index.html': sheet('요금제', ['<div class="plans">', '  <div class="plan">', '    <h2>새싹</h2>', '    <p>0원</p>', '  </div>', '  <div class="plan best">', '    <h2>나무</h2>', '    <p>5000원</p>', '  </div>', '  <div class="plan">', '    <h2>숲</h2>', '    <p>12000원</p>', '  </div>', '</div>']), 'style.css': js('.plans {', '  display: flex;', '  flex-wrap: wrap;', '  gap: 12px;', '}', '', '.plan {', '  width: 160px;', '  padding: 20px;', '  background: #f3eddf;', '  border-radius: 12px;', '}', '', '.best {', '  background: gold;', '}') },
      goals: [{ t: '칸 세 개가 나란하다', ok: q => { const h = q.$$('h2').map(e => e.parentElement.getBoundingClientRect()); return h.length >= 3 && h.slice(0, 3).every(b => q.near(b.y, h[0].y, 40)) && h[1].x > h[0].x && h[2].x > h[1].x; }, no: '칸마다 [[<h2>]]로 이름을 쓰고, 감싸는 상자에 [[display: flex;]]를 써 보세요.' }, { t: '칸마다 값이 있다', ok: q => (q.text('body').match(/[\d,]+\s*원/g) || []).length >= 3, no: '값은 [[5000원]]처럼 적어 주세요.' }, { t: '[[.best]] 칸만 배경색이 다르다', ok: q => { const b = q.$('.best'), o = b && [...b.parentElement.children].find(e => e !== b); return !!o && q.css(b, 'background-color') !== q.css(o, 'background-color'); }, no: '이름표는 두 개를 함께 붙일 수 있어요. [[class="plan best"]]' }],
      plan: ['칸 하나를 HTML로 만들기', '복사해서 세 칸으로 늘리기', '나란히 세우기', '가운데 칸 돋보이게 하기'], hints: ['[[.plan]] 규칙 다음에 [[.best { background: gold; }]]를 쓰면 나중 것이 이겨요.']
    }
  ],
  f41: [
    {
      title: '더 보기 버튼', text: ['[[#more]] 버튼을 누르면 [[#detail]]의 글이 나타나고, 다시 누르면 숨어요. 숨기는 모양은 [[.hidden]]으로 CSS에 준비해 두었어요.', '글이 보이는 동안 버튼 글자는 [[접기]], 숨은 동안은 [[더 보기]]여야 해요.'],
      files: { 'index.html': sheet('잇기 이야기', ['<h1>우주 고양이</h1>', '<button id="more">더 보기</button>', '<p id="detail" class="hidden">별과 별 사이를 산책하는 고양이예요.</p>'], { script: true }), 'style.css': '.hidden { display: none; }', 'script.js': '' }, show: 'script.js',
      answer: { 'script.js': js('const more = document.querySelector("#more");', 'const detail = document.querySelector("#detail");', '', 'more.addEventListener("click", () => {', '  detail.classList.toggle("hidden");', '  if (detail.classList.contains("hidden")) {', '    more.textContent = "더 보기";', '  } else {', '    more.textContent = "접기";', '  }', '});') },
      goals: [{ t: '누르면 글이 나타나고 버튼이 접기로 바뀐다', ok: async q => { await q.click('#more'); return q.css('#detail', 'display') !== 'none' && q.text('#more') === '접기'; }, no: '[[hidden]] 이름표를 떼고 버튼 글자를 바꿔 주세요.' }, { t: '다시 누르면 숨고 더 보기로 돌아온다', ok: async q => { await q.click('#more', 2); return q.css('#detail', 'display') === 'none' && q.text('#more') === '더 보기'; }, no: '[[classList.contains("hidden")]]으로 지금 숨어 있는지 알 수 있어요.' }],
      plan: ['버튼과 글 찾기', '누르면 hidden 뒤집기', '숨었는지에 따라 버튼 글자 바꾸기'], hints: ['[[contains]]는 이름표가 붙어 있으면 true예요.']
    },
    {
      title: '온도 바꾸는 계산기', text: ['[[#c]] 칸에 섭씨온도를 쓰는 동안 [[#f]]에 화씨온도가 [[화씨 77도]]처럼 바로 나오게 해 주세요.', '9를 곱하고 5로 나눈 다음 32를 더해요. 입력 칸의 [[value]]는 글자라서 계산하기 전에 [[Number()]]로 바꾸는 게 안전해요.'],
      files: { 'index.html': sheet('온도 계산기', ['<label for="c">섭씨</label>', '<input id="c" type="number">', '<p id="f"></p>'], { script: true }), 'style.css': 'body { font-size: 24px; }', 'script.js': '' }, show: 'script.js',
      answer: { 'script.js': js('const c = document.querySelector("#c");', 'const f = document.querySelector("#f");', '', 'c.addEventListener("input", () => {', '  const n = Number(c.value);', '  f.textContent = `화씨 ${n * 9 / 5 + 32}도`;', '});') },
      goals: [{ t: '25를 쓰면 화씨 77도가 나온다', ok: async q => { await q.type('#c', '25'); return q.text('#f') === '화씨 77도' || `[[${q.text('#f') || '빈칸'}]]이 보여요.`; } }, { t: '값을 바꾸면 바로 따라 바뀐다', ok: async q => { await q.type('#c', '100'); await q.type('#c', '0'); return q.text('#f') === '화씨 32도' || `0을 썼을 때 [[${q.text('#f') || '빈칸'}]]이 보여요.`; } }],
      plan: ['두 요소 찾기', 'input 이벤트에서 숫자로 바꾸기', '계산해서 보여 주기'], hints: ['누를 때가 아니라 쓸 때마다 바뀌어야 하니까 [[input]] 이벤트예요.']
    }
  ],
  f42: [
    {
      title: '합격자 명단', text: ['[[students]]에서 60점 이상인 학생만 골라 [[#list]]에 [[콩이 85점]]처럼 그려 주세요. 그리고 [[#count]]에는 [[3명 합격]]처럼 사람 수를 보여 주세요.'],
      files: { 'index.html': sheet('시험 결과', ['<h1 id="count"></h1>', '<ul id="list"></ul>'], { script: true }), 'style.css': 'li { font-size: 20px; }', 'script.js': js('const students = [', '  { name: "콩이", score: 85 },', '  { name: "바둑", score: 42 },', '  { name: "나비", score: 60 },', '  { name: "얼음", score: 97 }', '];', '', '') }, show: 'script.js',
      answer: { 'script.js': js('const students = [', '  { name: "콩이", score: 85 },', '  { name: "바둑", score: 42 },', '  { name: "나비", score: 60 },', '  { name: "얼음", score: 97 }', '];', '', 'const list = document.querySelector("#list");', 'const passed = students.filter((s) => s.score >= 60);', '', 'document.querySelector("#count").textContent = `${passed.length}명 합격`;', '', 'for (const s of passed) {', '  const li = document.createElement("li");', '  li.textContent = `${s.name} ${s.score}점`;', '  list.append(li);', '}') },
      goals: [{ t: '합격자 셋이 점수와 함께 보인다', ok: q => q.texts('#list li').join() === '콩이 85점,나비 60점,얼음 97점' || `지금 보이는 줄: [[${q.texts('#list li').join(', ') || '없음'}]]` }, { t: '합격한 사람 수가 보인다', ok: q => q.text('#count') === '3명 합격' || `[[${q.text('#count') || '빈칸'}]]이 보여요.` }],
      plan: ['60점 이상만 골라내기', '사람 수 보여 주기', '한 명씩 줄로 그리기'], hints: ['골라낸 배열의 [[length]]가 사람 수예요.']
    },
    {
      title: '이름 찾기', text: ['[[#word]] 칸에 글자를 쓰면 그 글자가 들어간 이름만 [[#list]]에 남게 해 주세요. 처음에는 모두 보여야 해요.', '글자가 들어 있는지는 [[이름.includes(글자)]]로 물어봐요. 들어 있으면 true예요.'],
      files: { 'index.html': sheet('주민 찾기', ['<label for="word">이름</label>', '<input id="word">', '<ul id="list"></ul>'], { script: true }), 'style.css': 'li { font-size: 20px; }', 'script.js': js('const names = ["나비", "나옹", "곰보", "바둑", "호빵"];', '', '') }, show: 'script.js',
      answer: { 'script.js': js('const names = ["나비", "나옹", "곰보", "바둑", "호빵"];', '', 'const word = document.querySelector("#word");', 'const list = document.querySelector("#list");', '', 'function draw(items) {', '  list.innerHTML = "";', '  for (const name of items) {', '    const li = document.createElement("li");', '    li.textContent = name;', '    list.append(li);', '  }', '}', '', 'word.addEventListener("input", () => {', '  draw(names.filter((n) => n.includes(word.value)));', '});', '', 'draw(names);') },
      goals: [{ t: '처음에는 다섯 이름이 모두 보인다', ok: q => q.count('#list li') === 5 || `지금은 ${q.count('#list li')}줄이에요.` }, { t: '[[나]]를 쓰면 나비와 나옹만 남는다', ok: async q => { await q.type('#word', '나'); return q.texts('#list li').join() === '나비,나옹' || `지금 보이는 줄: [[${q.texts('#list li').join(', ') || '없음'}]]`; } }, { t: '다시 지우면 모두 돌아온다', ok: async q => { await q.type('#word', '곰'); await q.type('#word', ''); return q.count('#list li') === 5 || `지금은 ${q.count('#list li')}줄이에요.`; } }],
      plan: ['배열을 그리는 draw 함수 만들기', '처음에 모두 그리기', '쓸 때마다 골라서 다시 그리기'], hints: ['[[names.filter((n) => n.includes(word.value))]]']
    }
  ],
  f43: [
    {
      title: '메뉴 값 모두 더하기', text: ['[[data/menu.json]]을 받아 와서, 모든 메뉴를 하나씩 샀을 때의 값을 [[#sum]]에 [[모두 24300원]]처럼 보여 주세요.'],
      files: { 'index.html': sheet('위성 카페', ['<h1 id="sum">계산하는 중…</h1>'], { script: true }), 'style.css': 'body { background: #fff3dc; }', 'script.js': '' }, show: 'script.js',
      answer: { 'script.js': js('async function load() {', '  const res = await fetch("data/menu.json");', '  const menu = await res.json();', '  let sum = 0;', '  for (const m of menu) {', '    sum += m.price;', '  }', '  document.querySelector("#sum").textContent = `모두 ${sum}원`;', '}', '', 'load();') },
      goals: [{ t: '모두 더한 값이 보인다', ok: async q => { await q.until(() => /원/.test(q.text('#sum'))); return q.text('#sum') === '모두 24300원' || `[[${q.text('#sum')}]]이 보여요.`; } }, { t: '데이터를 받아 와서 계산한다', ok: q => /await\s+fetch\(/.test(q.js), no: '[[await fetch("data/menu.json")]]으로 받아 오세요.' }],
      plan: ['async 함수 만들기', '데이터 받아 오고 풀기', '값 모두 더하기', '화면에 보여 주기', '함수 부르기'], hints: ['24층에서 요금을 모았던 것과 똑같아요. 배열이 인터넷에서 온다는 점만 달라요.']
    },
    {
      title: '지금 살 수 있는 음료', text: ['[[data/menu.json]]에서 종류([[kind]])가 [[음료]]이고 품절([[sold]])이 아닌 것만 골라 [[#list]]에 이름을 그려 주세요.'],
      files: { 'index.html': sheet('위성 카페', ['<h1>지금 되는 음료</h1>', '<ul id="list"></ul>'], { script: true }), 'style.css': 'li { font-size: 24px; }', 'script.js': '' }, show: 'script.js',
      answer: { 'script.js': js('const list = document.querySelector("#list");', '', 'async function load() {', '  const res = await fetch("data/menu.json");', '  const menu = await res.json();', '  const drinks = menu.filter((m) => m.kind === "음료" && !m.sold);', '  for (const d of drinks) {', '    const li = document.createElement("li");', '    li.textContent = d.name;', '    list.append(li);', '  }', '}', '', 'load();') },
      goals: [{ t: '코코아와 딸기우유만 보인다', ok: async q => { await q.until(() => q.count('#list li') >= 2); return q.texts('#list li').join() === '코코아,딸기우유' || `지금 보이는 줄: [[${q.texts('#list li').join(', ') || '없음'}]]`; } }, { t: '조건 두 개로 골라낸다', ok: q => /fetch\(/.test(q.js) && /&&|\.filter\([\s\S]*\.filter\(|if\s*\(/.test(q.js), no: '[[m.kind === "음료" && !m.sold]]' }],
      plan: ['데이터 받아 오기', '조건 두 개로 골라내기', '하나씩 그리기'], hints: ['‘품절이 아닌’은 [[!m.sold]]예요.']
    }
  ],
  f44: [
    {
      title: '저절로 저장되는 메모', text: ['[[#memo]]에 쓴 글이 쓸 때마다 저장되고, 페이지를 다시 열면 그대로 나타나게 해 주세요. 저장하는 이름은 [[memo]]예요.', '처음 열었을 때는 빈칸이어야 해요.'],
      files: { 'index.html': sheet('메모장', ['<h1>저절로 저장되는 메모</h1>', '<textarea id="memo" rows="5" aria-label="메모"></textarea>'], { script: true }), 'style.css': 'textarea { width: 100%; font-size: 20px; }', 'script.js': '' }, show: 'script.js',
      answer: { 'script.js': js('const memo = document.querySelector("#memo");', '', 'memo.value = localStorage.getItem("memo") || "";', '', 'memo.addEventListener("input", () => {', '  localStorage.setItem("memo", memo.value);', '});') },
      goals: [{ t: '쓰면 바로 저장된다', ok: async q => { await q.type('#memo', '우유 사기'); return q.store.getItem('memo') === '우유 사기'; }, no: '[[input]] 이벤트에서 [[localStorage.setItem("memo", memo.value);]]' }, { t: '다시 열면 쓴 글이 나타난다', store: { memo: '어제 쓴 글' }, ok: q => q.$('#memo').value === '어제 쓴 글' || `[[${q.$('#memo').value || '빈칸'}]]이 보여요.` }, { t: '처음에는 빈칸이다', ok: q => q.$('#memo').value === '' || `[[${q.$('#memo').value}]]이 보여요. 저장한 게 없을 때를 생각해 보세요.` }],
      plan: ['메모 칸 찾기', '저장한 글을 꺼내 넣기', '쓸 때마다 저장하기'], hints: ['저장한 게 없으면 [[null]]이 나와요. [[|| ""]]를 붙이면 빈 글자로 바뀌어요.']
    },
    {
      title: '다시 시도 버튼', text: ['[[#load]] 버튼을 누르면 [[data/residents.json]]을 받아 와서 [[#out]]에 [[주민 8명]]처럼 보여 주세요.', '받는 동안에는 [[불러오는 중]], 실패하면 [[실패했어요. 다시 눌러 주세요]]가 나와야 해요.'],
      files: { 'index.html': sheet('주민 수', ['<button id="load">주민 세기</button>', '<p id="out"></p>'], { script: true }), 'style.css': 'body { font-size: 24px; }', 'script.js': '' }, show: 'script.js',
      answer: { 'script.js': js('const button = document.querySelector("#load");', 'const out = document.querySelector("#out");', '', 'button.addEventListener("click", async () => {', '  out.textContent = "불러오는 중";', '  try {', '    const res = await fetch("data/residents.json");', '    const people = await res.json();', '    out.textContent = `주민 ${people.length}명`;', '  } catch (error) {', '    out.textContent = "실패했어요. 다시 눌러 주세요";', '  }', '});') },
      goals: [{ t: '누르면 주민 수가 보인다', ok: async q => { await q.click('#load'); await q.until(() => /명/.test(q.text('#out'))); return q.text('#out') === '주민 8명' || `[[${q.text('#out') || '빈칸'}]]이 보여요.`; } }, { t: '받는 동안에는 불러오는 중이 보인다', net: { wait: 500 }, ok: async q => { await q.click('#load'); await q.wait(80); return q.text('#out') === '불러오는 중' || `[[${q.text('#out') || '빈칸'}]]이 보여요.`; } }, { t: '인터넷이 끊기면 실패했다고 알려 준다', net: { down: true }, calm: true, ok: async q => { await q.click('#load'); await q.until(() => /실패/.test(q.text('#out')), 1200); return q.text('#out') === '실패했어요. 다시 눌러 주세요' || `[[${q.text('#out') || '빈칸'}]]이 보여요.`; } }],
      plan: ['버튼과 글 찾기', '누르면 불러오는 중 보여 주기', 'try 안에서 받아 오고 보여 주기', 'catch에서 실패 안내하기'], hints: ['화살표 함수에도 [[async]]를 붙일 수 있어요. [[async () => { }]]']
    }
  ]
});
for (const F of FLOORS) if (F.web && REQUESTS[F.id]) for (const q of REQUESTS[F.id]) q.kind = 'ask';
/* 웹 의뢰는 어떤 파일을 비워 두었는지로 나눈다 */
TAGS.push(['HTML', null], ['CSS', null], ['데이터 받기', null]);
const webTags = q => [...(q.files['index.html'] === '' || q.answer['index.html'] ? ['HTML'] : []), ...('style.css' in q.answer ? ['CSS'] : []), ...('script.js' in q.answer ? ['화면과 시간'] : []), ...(/fetch\(/.test(q.answer['script.js'] || '') ? ['데이터 받기'] : []), ...(/\.(map|filter)\(/.test(q.answer['script.js'] || '') ? ['map과 filter'] : [])];

if (typeof module !== 'undefined') module.exports = {};
