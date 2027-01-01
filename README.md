# 차곡차곡 자바스크립트

자바스크립트를 처음부터 한 층씩 배우고, 진짜 웹사이트를 만드는 데까지 올라가는 학습 게임입니다.
45층, 미션 187개, 응용 문제 117개가 들어 있습니다.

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
| `source/src/engine.js`, `web.js` | 코드를 실행하고 채점하는 부분 |
| `source/src/app.js`, `studio.js` | 화면과 작업실 |
| `source/src/scenes.js`, `style.css` | 픽셀 그림과 모양 |
| `source/data` | 데이터 받아 오기 연습용 파일 |
| `source/test` | 모든 미션을 자동으로 풀어 보는 시험 |

편집기는 [CodeMirror](https://codemirror.net), 코드 분석은 [acorn](https://github.com/acornjs/acorn)을 씁니다. 둘 다 MIT 라이선스이고, 전문은 `source/src/licenses.txt`에 있습니다.
