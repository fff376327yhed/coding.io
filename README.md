# 차곡차곡 자바스크립트

자바스크립트를 처음부터 한 층씩 배우고, 진짜 웹사이트를 만드는 데까지 올라가는 학습 게임입니다.
45층, 미션 187개, 응용 문제 117개가 들어 있습니다.

바로 해 보기: https://fff376327yhed.github.io/coding.io/

- 설명을 보통, 쉽게, 생초보 가운데에서 고를 수 있고, 내가 쓴 코드를 한 줄씩 우리말로 읽어 줍니다.
- 외우지 않습니다. 층마다 이해할 것 하나만 정해 두고, 나머지는 카드를 꺼내 보면서 씁니다.
- 지은 층을 누르면 미션 없이도 내 코드를 고칠 수 있고, 방과 배경을 마우스나 코드로 꾸밀 수 있습니다.
- 하루에 몇 문제, 몇 층부터 몇 층까지, 무엇으로 복습할지 정해 두고 날마다 복습할 수 있습니다.
- 마을에서 다른 사람이 꾸민 탑을 구경하고 꽃을 놓고 올 수 있습니다.
- 광장을 걸어 다니며 주민과 다른 사람을 만나고, 코드로 말하고 움직입니다. 눈덩이, 폭죽, 벽화, 꽃밭, 깜짝 행사, 코드 대결, 코드 미로, 오락실, 낚시가 있습니다.
- 지금 들어와 있는 사람을 보고 친구를 맺고, 인사와 선물을 보내고, 놀이방에 모여 버그 술래잡기, 눈싸움, 퀴즈 운동장, 그림 맞히기를 같이 합니다. 혼자면 주민이 빈자리를 채웁니다.
- 코딩 달리기에서는 친구와 같은 문제를 동시에 풀면서 서로 얼마나 했는지 봅니다. 문제는 층이 낮은 사람에게 맞추고, 끝나면 서로의 코드를 나란히 놓고 봅니다.
- 내 정원에 물건 122가지와 직접 그린 그림을 놓고, 정원 코드로 말하고 움직이고 점수를 세게 만들 수 있습니다. 놀러 온 사람의 화면에서도 똑같이 움직입니다.
- 휴대폰에서는 손가락으로 끄는 자리에 조이스틱이 생기고, 조이스틱의 자리와 크기를 바꿀 수 있습니다.

## 열기

`index.html`을 브라우저에서 열면 됩니다. 사이트 전체가 이 파일 하나에 들어 있어서 설치할 것이 없습니다.

## 고치기

`index.html`은 자동으로 만들어지는 파일이라 직접 고치지 않습니다.
`source` 폴더에서 고친 다음 `node build.js`를 실행하면 새로 만들어집니다.

| 위치 | 내용 |
| --- | --- |
| `source/src/lessons.js` | 1~30층 미션과 카드 |
| `source/src/web-lessons.js` | 31~45층 미션과 카드 |
| `source/src/requests.js`, `web-requests.js` | 층마다 나오는 응용 문제 |
| `source/src/easy.js` | 층마다 핵심 하나, 미션마다 쉬운 설명, 낱말 풀이 |
| `source/src/reader.js` | 코드를 우리말로 읽어 주는 부분 |
| `source/src/engine.js`, `web.js` | 코드를 실행하고 채점하는 부분 |
| `source/src/app.js`, `studio.js`, `guide.js` | 화면과 작업실 |
| `source/src/room.js`, `deco.js`, `items.js` | 층 코드 바로 고치기, 방과 배경 꾸미기, 꾸미기 물건 |
| `source/src/review.js` | 복습 문제 만들기와 복습 설정 |
| `source/src/town.js` | 마을 (이웃의 탑 구경하기) |
| `source/src/plaza.js`, `plaza-map.js`, `walk.js` | 광장과 주민, 땅과 건물 그림, 걷기와 길 찾기 |
| `source/src/place.js` | 걸어 다니는 곳의 공통 부분: 사람, 말풍선, 코드 칸, 조작, 밤낮 |
| `source/src/live.js`, `net.js` | 실시간 연결(접속자, 함께 있는 방, 우체통), 규칙이 옛것일 때 쓰는 예전 방식 |
| `source/src/people.js` | 접속자 목록, 친구, 알림, 구글 로그인 |
| `source/src/looks.js`, `closet.js` | 차림새와 옷장 |
| `source/src/toys.js`, `folks.js` | 던지기, 폭죽, 벽화, 꽃밭, 깜짝 행사, 주민의 말과 부탁과 편지 |
| `source/src/party.js`, `play-arena.js`, `play-quiz.js`, `play-draw.js` | 놀이방과 같이 하는 게임 |
| `source/src/play-race.js`, `race-bank.js` | 코딩 달리기와 그 문제 82가지. 할 때마다 이름과 숫자가 바뀝니다 |
| `source/src/garden.js`, `garden-view.js` | 내 정원: 땅과 물건과 정원 코드, 걷기와 꾸미기 화면 |
| `source/src/duel.js`, `duel-view.js` | 코드 대결 규칙과 상대, 대결 화면 |
| `source/src/maze.js`, `arcade.js` | 코드 미로, 오락실 게임 |
| `source/src/backup.js` | 기록 백업과 서버 자동 저장 |
| `source/src/scenes.js`, `life.js`, `style.css` | 픽셀 그림과 움직임, 모양 |
| `source/data` | 데이터 받아 오기 연습용 파일 |
| `source/test` | 자동 시험. 아래의 [시험하기](#시험하기)를 보세요 |

## 마을

마을은 Firebase Realtime Database를 씁니다. 주소는 `source/src/town.js` 맨 위의 `TOWN_URL`에 있고, 비워 두면 마을 탭이 사라집니다.
데이터베이스 규칙은 `source/town-rules.json`입니다. 규칙을 바꾸면 Firebase 콘솔의 규칙 탭에도 똑같이 넣어야 합니다.

마을에 올라가는 것은 이름, 동물, 차림새, 진행도, 꾸민 방과 그 안에 적힌 글자입니다. 미션에서 쓴 코드는 다른 사람에게 보이지 않습니다.
곤란한 탑이 있으면 Firebase 콘솔의 데이터 탭에서 `towers`와 `rooms` 아래의 그 줄을 지우면 됩니다.

## 광장과 같이 놀기

실시간으로 만나는 일은 Firebase 웹 SDK로 합니다. 사이트를 열고 잠시 뒤에 따로 받아 오고, 받지 못하면 혼자 노는 모드가 됩니다.

| 규칙의 자리 | 쓰는 곳 |
| --- | --- |
| `online` | 지금 들어와 있는 사람 |
| `live` | 함께 있는 방. `p1`~`p6`은 광장, `g`와 번호는 정원, `t`와 다섯 글자는 놀이방 |
| `lobby` | 열려 있는 놀이방 목록 |
| `mail` | 친구 신청, 인사, 선물, 초대가 지나가는 우체통. 읽으면 지웁니다 |
| `gardens`, `wall`, `beds` | 정원, 광장 벽화, 광장 꽃밭 |
| `duels`, `scores` | 올려 둔 대결 코드, 점수판 |
| `plaza` | 예전 판을 열어 둔 사람을 위한 광장 |

- 창을 닫으면 그 순간 자리가 지워지고, 소식이 끊긴 자리는 70초 안에 화면에서 빠집니다.
- Firebase 무료 요금제는 동시에 100명까지 이어집니다. 그보다 많이 오면 늦게 온 사람은 혼자 노는 광장으로 들어갑니다.
- 광장에서 한 말은 저장되지 않습니다. 마지막 한 마디만 자리에 잠깐 남고, 욕설과 전화번호, 주소는 가립니다.
- 정원 코드와 대결에 올린 코드는 다른 사람이 볼 수 있습니다. 이 코드는 사이트가 만든 실행기의 안전 모드에서만 돌아가고, 진짜 자바스크립트로는 실행되지 않습니다.
- 곤란한 정원이나 코드, 점수가 있으면 Firebase 콘솔의 데이터 탭에서 `gardens`, `duels`, `scores` 아래의 그 줄을 지우면 됩니다.

## 구글 로그인

로그인하면 다른 기기에서도 기록, 이름, 친구가 이어집니다. 로그인하지 않아도 모든 것을 할 수 있습니다.
Firebase 콘솔의 Authentication에서 Google을 켜고, 승인된 도메인에 사이트 주소(`fff376327yhed.github.io`)를 넣어 두어야 합니다.
서버의 `accounts`에는 기록을 되찾는 열쇠만 적고, 메일 주소는 적지 않습니다.

`source/src/live.js`의 `apiKey`는 어느 프로젝트인지 알려 주는 공개 값입니다. 데이터는 이 값이 아니라 데이터베이스 규칙이 지킵니다.

## 기록 백업

놀던 기록은 각자 브라우저의 로컬스토리지에 저장됩니다. 저장 자리 이름(`chagok.v1`, `chagok.projects`)은 처음 올린 판부터 그대로입니다.
사이트가 바뀐 뒤 처음 열 때와 날마다 한 번, 다른 일보다 먼저 원래 기록을 글자 그대로 복사해 둡니다(`source/src/backup.js`). 기록 탭에서 되돌리거나 파일로 내려받을 수 있습니다.

무언가를 하기 시작하면 서버에도 저절로 저장됩니다(1분에 한 번까지). 규칙의 `saves`가 이 일을 맡고, Firebase에 `saves` 규칙이 없으면 브라우저에만 저장합니다.
서버의 기록은 40글자 열쇠가 든 되찾기 링크가 있어야 읽을 수 있고, 기록 탭에서 지우거나 끌 수 있습니다.

업데이트 전 판은 [커밋 15054df](https://github.com/fff376327yhed/coding.io/tree/15054df)에 그대로 있습니다.

## 시험하기

`source`에서 `npm install`을 한 다음 씁니다. 화면 시험은 `node test/serve.js`를 켜 두고 돌리고, 진짜 서버는 건드리지 않습니다.

- `npm test`: 실행기, 미션 187개의 정답, 응용 문제, 달리기 문제, 꾸미기, 대결, 미로, 데이터베이스 규칙
- `node test/play.js`, `asks.js`, `web.js`, `webplay.js`: 처음부터 끝까지 사람처럼 눌러 보기
- `node test/plaza.js`, `live.js`, `folks.js`, `party.js`, `race.js`, `garden.js`, `town.js`, `room.js`, `arcade.js`, `review.js`, `order.js`, `backup.js`: 화면마다. 여러 명이 함께 있는 것은 가짜 서버로 봅니다
- 앞에 `CHAGOK_SLOW=6`을 붙이면 느린 기기처럼, `CHAGOK_WEBKIT=1`을 붙이면 사파리와 같은 엔진에서 돕니다
- `test/real.html`: 진짜 서버에서 연결이 끊길 때와 손님이 왔을 때를 눈으로 보는 화면. 임시 번호로 쓰고 지웁니다

## 쓴 것들

편집기는 [CodeMirror](https://codemirror.net), 코드 분석은 [acorn](https://github.com/acornjs/acorn)을 씁니다. 둘 다 MIT 라이선스이고, 전문은 `source/src/licenses.txt`에 있습니다.
