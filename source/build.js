/* src의 파일들을 하나로 묶는다.
   node build.js             → ../index.html   사이트 전체가 든 파일 하나 (라이브러리와 데이터 포함)
   node build.js --artifact  → artifact/       파일을 나눠 둔 판 (claude.ai 아티팩트용) */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
process.chdir(__dirname);
const read = f => fs.readFileSync(f, 'utf8');
const swap = (s, a, b) => { if (!a || s.split(a).length !== 2) throw new Error('바꿀 자리를 못 찾음: ' + String(a).slice(0, 60)); return s.replace(a, () => b); };
/* <!-- 가 script 안에 그대로 있으면 브라우저가 뒤의 </script>를 놓친다 */
const inScript = s => s.replace(/<!--/g, '<\\!--').trimEnd();

let page = read('src/index.template.html');
for (const f of ['style.css', 'engine.js', 'world.js', 'web.js', 'lessons.js', 'web-lessons.js', 'requests.js', 'web-requests.js', 'easy.js', 'reader.js', 'scenes.js', 'pet-art.js', 'looks.js', 'items.js', 'deco.js', 'life.js', 'guide.js', 'town.js', 'backup.js', 'studio.js', 'room.js', 'review.js', 'race-bank.js', 'walk.js', 'plaza-map.js', 'place.js', 'pet.js', 'pet-view.js', 'plaza.js', 'net.js', 'live.js', 'people.js', 'guard.js', 'closet.js', 'toys.js', 'folks.js', 'duel.js', 'duel-view.js', 'maze.js', 'arcade.js', 'party.js', 'play-race.js', 'play-arena.js', 'play-quiz.js', 'play-draw.js', 'garden.js', 'garden-view.js', 'guard-view.js', 'app.js']) {
  const body = read('src/' + f).replace(/^if \(typeof module !== 'undefined'\).*\n?/gm, '');
  if (/<\/script/i.test(body)) throw new Error(f + ' 안에 </script>가 있음');
  page = page.replace(`/*{{${f}}}*/`, () => inScript(body));
}

/* 관리자 화면에서 복사할 데이터베이스 규칙 */
page = swap(page, "'__TOWN_RULES__'", JSON.stringify(read('town-rules.json')).replace(/</g, '\\u003c'));

/* 사이트가 바뀌었는지 알아보는 도장: 내용이 같으면 도장도 같다 */
page = page.replace('__BUILD__', crypto.createHash('sha1').update(page).digest('hex').slice(0, 10));

if (process.argv.includes('--artifact')) {
  fs.mkdirSync('artifact/data', { recursive: true });
  fs.writeFileSync('artifact/index.html', page);
  for (const f of ['acorn.js', 'editor.js', ...fs.readdirSync('data').map(f => 'data/' + f)]) fs.copyFileSync(f, 'artifact/' + f);
  console.log('artifact/ 만들었음');
} else {
  const lib = f => '<script>\n' + inScript(read(f)) + '\n</script>';
  const data = Object.fromEntries(fs.readdirSync('data').map(f => ['data/' + f, read('data/' + f)]));
  const about = '자바스크립트를 처음부터 한 층씩 배우고, 진짜 웹사이트를 만드는 데까지 올라가는 학습 게임';
  const icon = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='-1 -2.5 32 32'%3E%3Cpath fill='%23d2553a' d='M0 18h14v9H0z'/%3E%3Cpath fill='%23a33d29' d='M16 18h14v9H16z'/%3E%3Cpath fill='%23ffd400' d='M8 9h14v8H8z'/%3E%3Cpath fill='%2363b4ea' d='M13 0h11v8H13z'/%3E%3C/svg%3E";
  page = swap(page, /<meta name="claude:search"[^>]*>/.exec(page)[0], `<meta name="description" content="${about}">\n<meta property="og:type" content="website">\n<meta property="og:title" content="차곡차곡 자바스크립트">\n<meta property="og:description" content="${about}">\n<link rel="icon" href="${icon}">`);
  page = swap(page, '<script src="acorn.js"></script>', lib('acorn.js') + '\n' + lib('editor.js') + '\n<script>window.CHAGOK_DATA = ' + JSON.stringify(data).replace(/</g, '\\u003c') + ';</script>');
  page = swap(page, /<script>if \(!window\.acorn\)[^\n]*<\/script>\n/.exec(page)[0], '');
  page = swap(page, /<!-- acorn 8[\s\S]*?-->/.exec(page)[0], '<!--\n' + read('src/licenses.txt').replace(/--/g, '- -') + '-->');
  fs.writeFileSync(path.join('..', 'index.html'), page);
  console.log('index.html', (Buffer.byteLength(page) / 1048576).toFixed(2) + 'MB');
}
