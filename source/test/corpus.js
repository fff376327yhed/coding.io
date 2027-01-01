/* 미션과 의뢰에 나오는 모든 코드를 한 줄로 모은다: [{ id, lang, src }] */
const fs = require('fs'), path = require('path'), vm = require('vm'), src = f => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8').replace(/^if \(typeof module !== 'undefined'\).*\n?/gm, '');
globalThis.acorn = require('acorn'); globalThis.addEventListener ||= () => {};
for (const f of ['engine.js', 'world.js', 'web.js', 'lessons.js', 'web-lessons.js', 'requests.js', 'web-requests.js', 'easy.js', 'reader.js']) if (fs.existsSync(path.join(__dirname, '../src', f))) vm.runInThisContext(src(f), { filename: f });
const get = name => vm.runInThisContext(name), out = [], add = (id, lang, code) => { if (code && code.trim()) out.push({ id, lang, src: code }); };
const steps = (list, pre) => list.forEach((s, i) => {
  const id = `${pre}-${i + 1}`, files = (o, word) => Object.entries(o || {}).forEach(([n, v]) => { if (/\.(js|css|html)$/.test(n)) add(`${id} ${n} ${word}`, n.split('.').pop(), v); });
  files(s.files, '처음'); if (s.answer && typeof s.answer === 'object') files(s.answer, '정답'); else if (typeof s.answer === 'string') add(id + ' 정답', 'js', s.answer);
  if (typeof s.code === 'string') add(id + ' 처음', 'js', s.code); if (s.lines) add(id + ' 순서', 'js', s.lines.join('\n'));
});
get('FLOORS').forEach((F, i) => { steps(F.steps, `${i + 1}층`); steps(get('REQUESTS')[F.id] || [], `${i + 1}층 의뢰`); });
module.exports = { list: out, get };
