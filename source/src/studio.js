/* ═══════════════════════════════════════════════════════════
   5. 웹 작업대
   진짜 편집기(CodeMirror), 작은 브라우저, 31층부터의 미션, 내 프로젝트
   ═══════════════════════════════════════════════════════════ */

/* 보여 주기만 하는 HTML과 CSS에 색 입히기 */
function tokensOf(src, lang) {
  if (!lang || lang === 'js') return Engine.tokenize(src);
  const css = lang === 'css', kinds = css ? ['com', 'str', 'kw', 'kw', 'fn', 'num'] : ['com', 'str', 'kw', 'fn'], out = []; let at = 0;
  const re = css ? /(\/\*[\s\S]*?\*\/)|("[^"]*"|'[^']*')|(@[\w-]+)|([.#:]?[\w-]+(?=[^{};]*\{))|([\w-]+(?=\s*:))|(#[\da-f]{3,8}\b|-?\d[\d.]*(?:px|%|s|vh|vw|em|rem)?)/gi : /(<!--[\s\S]*?-->)|("[^"]*"|'[^']*')|(<\/?[\w!-]+|\/?>)|([\w-]+(?==))/g;
  for (const m of src.matchAll(re)) { if (m.index > at) out.push({ t: 'ws', s: at, e: m.index }); at = m.index + m[0].length; out.push({ t: kinds[m.slice(1).findIndex(x => x !== undefined)], s: m.index, e: at }); }
  if (at < src.length) out.push({ t: 'ws', s: at, e: src.length });
  return out;
}

/* ── 편집기 ── */
let cmWait = null;
const loadCM = () => cmWait ||= new Promise(done => { if (window.CM) { done(window.CM); return; } const s = h('script', { src: 'editor.js', onload: () => done(window.CM || null), onerror: () => done(null) }); document.head.append(s); setTimeout(() => done(window.CM || null), 20000); });
const MAC = /Mac|iPhone|iPad/.test(navigator.platform || ''), keyName = s => MAC ? s.replace(/Ctrl \+ Space/, 'Ctrl + Space').replace(/Ctrl \+ (?!Space)/g, '⌘ + ').replace(/Alt/g, '⌥').replace(/Shift/g, '⇧') : s;
const SKELETON = js('<!DOCTYPE html>', '<html lang="ko">', '<head>', '  <meta charset="utf-8">', '  <meta name="viewport" content="width=device-width, initial-scale=1">', '  <title>Document</title>', '</head>', '<body>', '  ', '</body>', '</html>');
/* 점 뒤에 뜨는 도움말: [이름, 쓰임새, 넣을 글자] */
const HELP = {
  '': [['document', '이 페이지'], ['console', '콘솔'], ['localStorage', '새로 고쳐도 남는 저장소'], ['fetch', '데이터 받아 오기', 'fetch("")'], ['Math', '수학 도구'], ['Number', '숫자로 바꾸기', 'Number()'], ['JSON', '글자와 데이터 바꾸기'], ['setTimeout', '조금 뒤에 실행', 'setTimeout(() => {\n  \n}, 1000);'], ['setInterval', '일정한 간격으로 실행', 'setInterval(() => {\n  \n}, 1000);']],
  '.': [['querySelector', '요소 하나 찾기', 'querySelector("")'], ['querySelectorAll', '맞는 요소 모두 찾기', 'querySelectorAll("")'], ['addEventListener', '일이 생기면 실행', 'addEventListener("click", () => {\n  \n});'], ['textContent', '보이는 글자'], ['value', '입력 칸의 글자'], ['classList', '이름표 모음'], ['add', '이름표 붙이기', 'add("")'], ['remove', '떼기, 지우기', 'remove()'], ['toggle', '이름표 뒤집기', 'toggle("")'], ['contains', '이름표가 있는지', 'contains("")'], ['createElement', '태그 만들기', 'createElement("")'], ['append', '화면에 붙이기', 'append()'], ['innerHTML', '안쪽 전체'], ['style', '모양 바로 바꾸기'], ['body', '페이지 몸통'], ['length', '개수, 길이'], ['push', '맨 뒤에 넣기', 'push()'], ['map', '모두 바꾸기', 'map((x) => )'], ['filter', '골라내기', 'filter((x) => )'], ['includes', '들어 있는지', 'includes()'], ['json', '답장을 데이터로 풀기', 'json()'], ['ok', '잘 받았는지'], ['log', '콘솔에 보여 주기', 'log()'], ['random', '0 이상 1 미만의 수', 'random()'], ['floor', '소수점 아래 버리기', 'floor()'], ['getItem', '저장한 값 꺼내기', 'getItem("")'], ['setItem', '저장하기', 'setItem("", )'], ['parse', '글자를 데이터로', 'parse()'], ['stringify', '데이터를 글자로', 'stringify()']]
};
let cmKit = null;
function kitOf(C) {
  if (cmKit) return cmKit; const t = C.tags, bad = C.StateEffect.define();
  const ink = C.HighlightStyle.define([
    { tag: [t.tagName, t.keyword, t.className, t.labelName, t.modifier, t.definitionKeyword, t.controlKeyword], color: '#ffdf5c', fontWeight: '600' }, { tag: [t.attributeName, t.propertyName, t.function(t.variableName), t.function(t.propertyName)], color: '#bfe7ff' },
    { tag: [t.string, t.attributeValue, t.special(t.string)], color: '#ffc1cf' }, { tag: [t.number, t.unit, t.color, t.bool, t.null, t.atom], color: '#a5f0c9' }, { tag: [t.comment, t.documentMeta], color: '#b9cff5', fontStyle: 'italic' }, { tag: t.invalid, textDecoration: 'underline wavy #ff8a73' }
  ]);
  const look = C.EditorView.theme({
    '&': { color: '#fff', backgroundColor: 'var(--blue)', fontSize: '16px' }, '&.cm-focused': { outline: 'none' }, '.cm-scroller': { fontFamily: 'var(--mono)', lineHeight: '27px' }, '.cm-content': { caretColor: '#fff', padding: '10px 0' }, '.cm-line': { padding: '0 16px 0 10px' },
    '.cm-gutters': { backgroundColor: 'var(--blue)', color: '#a9c3f2', border: 'none', fontSize: '14px' }, '.cm-lineNumbers .cm-gutterElement': { minWidth: '34px', padding: '0 6px 0 4px' }, '.cm-activeLine': { backgroundColor: 'rgb(255 255 255 / 0.07)' }, '.cm-activeLineGutter': { backgroundColor: 'transparent', color: '#fff' },
    '.cm-cursor, .cm-dropCursor': { borderLeft: '2px solid #ffd400' }, '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground': { backgroundColor: 'rgb(255 212 0 / 0.36)' }, '.cm-selectionMatch': { backgroundColor: 'rgb(255 255 255 / 0.2)' },
    '&.cm-focused .cm-matchingBracket': { backgroundColor: 'rgb(255 255 255 / 0.24)' }, '.cm-bad': { backgroundColor: 'rgb(255 110 80 / 0.38)' }, '.cm-tooltip': { backgroundColor: '#2b2a3d', color: '#fffdf6', border: '2px solid #8fb8ff' }, '.cm-tooltip-autocomplete > ul': { fontFamily: 'var(--mono)', maxHeight: '220px' },
    '.cm-tooltip-autocomplete > ul > li': { padding: '5px 12px !important', lineHeight: '1.5' }, '.cm-tooltip-autocomplete > ul > li[aria-selected]': { backgroundColor: '#ffd400', color: '#2b2a3d' }, '.cm-completionDetail': { fontFamily: 'var(--sans)', fontStyle: 'normal', opacity: '0.8', marginLeft: '12px' },
    '.cm-panels': { backgroundColor: '#2b2a3d', color: '#fffdf6', borderBottom: 'none' }, '.cm-panel.cm-search': { padding: '8px 10px' }, '.cm-panel.cm-search input, .cm-panel.cm-search button': { fontSize: '15px', padding: '5px 9px', margin: '2px 4px 2px 0', backgroundImage: 'none', backgroundColor: '#fffdf6', color: '#2b2a3d', border: '0', borderRadius: '0' }, '.cm-panel.cm-search label': { fontSize: '14px', marginRight: '8px' }, '.cm-panel.cm-search [name=close]': { color: '#fffdf6', backgroundColor: 'transparent', fontSize: '20px' }
  }, { dark: true });
  const marks = C.StateField.define({ create: () => C.Decoration.none, update(d, tr) { d = tr.docChanged ? C.Decoration.none : d; for (const e of tr.effects) if (e.is(bad)) d = e.value ? C.Decoration.set([C.Decoration.line({ class: 'cm-bad' }).range(tr.state.doc.line(Math.min(e.value, tr.state.doc.lines)).from)]) : C.Decoration.none; return d; }, provide: f => C.EditorView.decorations.from(f) });
  const words = C.EditorState.phrases.of({ Find: '찾을 낱말', Replace: '바꿀 낱말', next: '다음', previous: '이전', all: '모두 고르기', 'match case': '대소문자 구분', regexp: '정규식', 'by word': '낱말 단위', replace: '바꾸기', 'replace all': '모두 바꾸기', close: '닫기', 'Selected lines': '고른 줄', 'Folded lines': '접은 줄' });
  const help = C.javascriptLanguage.data.of({ autocomplete: x => { const m = x.matchBefore(/[\w$.)]*$/); if (!m || (m.text === '' && !x.explicit)) return null; const dot = m.text.lastIndexOf('.'), list = HELP[dot < 0 ? '' : '.']; if (dot < 0 && !m.text && !x.explicit) return null; return { from: m.from + dot + 1, validFor: /^\w*$/, options: list.map(([label, detail, apply]) => ({ label, detail, boost: 5, apply: apply ? (v, c, from, to) => { const pad = /^ */.exec(v.state.doc.lineAt(from).text)[0], text = apply.replace(/\n/g, '\n' + pad), hole = /""|\(\)|=> \)|\n *\n/.exec(text), at = !hole ? text.length : hole.index + (hole[0] === '=> )' ? 3 : hole[0][0] === '\n' ? hole[0].length - 1 : 1); v.dispatch({ changes: { from, to, insert: text }, selection: { anchor: from + at }, userEvent: 'input.complete' }); } : undefined })) }; } });
  return cmKit = { bad, base: [C.highlightSpecialChars(), C.history(), C.drawSelection(), C.dropCursor(), C.EditorState.allowMultipleSelections.of(true), C.indentOnInput(), C.indentUnit.of('  '), C.EditorState.tabSize.of(2), C.bracketMatching(), C.closeBrackets(), C.autocompletion({ icons: false }), C.rectangularSelection(), C.highlightSelectionMatches(), C.search({ top: true }), C.syntaxHighlighting(ink), look, marks, words], help };
}
/* 파일 여러 개를 탭으로 오가며 고치는 편집기 */
function makeCode({ onChange = () => {}, onRun = () => {}, onAct = () => {}, onOpen = () => {} } = {}) {
  const C = window.CM, K = C && kitOf(C), host = h('div', { class: 'code-host' }), tabs = h('div', { class: 'file-tabs', role: 'tablist', 'aria-label': '파일' }), tools = h('div', { class: 'tools', role: 'toolbar', 'aria-label': '편집 도구' }), el = h('div', { class: 'code' }, tabs, host, tools);
  let files = {}, names = [], active = '', states = {}, view = null, plain = null, locked = false, quiet = false; const used = new Set();
  const did = k => { used.add(k); onAct(k); }, now = () => view ? view.state.doc.toString() : plain ? plain.value : '', act = (k, run) => v => { const ok = run(v); if (ok) did(k); return ok; };
  const expand = v => { const r = v.state.selection.main, line = v.state.doc.lineAt(r.head); if (!active.endsWith('.html') || !r.empty || line.text.trim() !== '!') return false; v.dispatch({ changes: { from: line.from, to: line.to, insert: SKELETON }, selection: { anchor: line.from + SKELETON.indexOf('<body>') + 9 }, userEvent: 'input.complete' }); did('skeleton'); return true; };
  const tab = v => expand(v) || C.acceptCompletion(v) || (v.state.selection.ranges.every(r => r.empty) ? (v.dispatch(v.state.update(v.state.replaceSelection('  '), { userEvent: 'input', scrollIntoView: true })), true) : C.indentMore(v));
  const go = () => { onRun(); return true; };
  function stateOf(name, doc) {
    const lang = name.endsWith('.html') ? C.html({ selfClosingTags: false }) : name.endsWith('.css') ? C.css() : C.javascript();
    return C.EditorState.create({ doc, extensions: [
      C.Prec.highest(C.keymap.of([{ key: 'Mod-Enter', run: go }, { key: 'Ctrl-Enter', run: go }, { key: 'Mod-s', run: go, preventDefault: true }, { key: 'Mod-/', run: act('comment', C.toggleComment) }, { key: 'Alt-ArrowUp', run: act('move', C.moveLineUp) }, { key: 'Alt-ArrowDown', run: act('move', C.moveLineDown) }, { key: 'Shift-Alt-ArrowDown', run: act('copy', C.copyLineDown) }, { key: 'Mod-d', run: act('multi', C.selectNextOccurrence), preventDefault: true }, { key: 'Tab', run: tab, shift: C.indentLess }])),
      C.lineNumbers(), C.highlightActiveLineGutter(), C.highlightActiveLine(), K.base, name.endsWith('.js') ? K.help : [], lang, C.keymap.of([...C.closeBracketsKeymap, ...C.defaultKeymap, ...C.searchKeymap, ...C.historyKeymap, ...C.completionKeymap]), innerWidth < 700 ? C.EditorView.lineWrapping : [],
      C.EditorState.readOnly.of(locked), C.EditorView.contentAttributes.of({ 'aria-label': `${name} 편집기. Esc 다음 Tab은 밖으로 나가기`, autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false' }),
      /* 한글 상태에서 나오는 ₩와 모양만 비슷한 따옴표를 바로잡는다 */
      C.EditorView.inputHandler.of((v, from, to, text) => { const t = text.replace(/₩/g, '`').replace(/[“”]/g, '"').replace(/[‘’]/g, "'"); if (t === text) return false; v.dispatch({ changes: { from, to, insert: t }, selection: { anchor: from + t.length }, userEvent: 'input.type' }); return true; }),
      C.EditorView.updateListener.of(u => { if (u.transactions.some(t => t.isUserEvent('input.complete'))) did('complete'); if (u.docChanged && !quiet) { files[active] = now(); onChange(active, files[active]); } })
    ] });
  }
  function open(name, focus) {
    if (!(name in files)) return; if (view && active) states[active] = view.state; active = name;
    [...tabs.children].forEach(b => b.setAttribute('aria-selected', String(b.dataset.name === name)));
    if (C) { states[name] ||= stateOf(name, files[name]); if (!view) view = new C.EditorView({ state: states[name], parent: host }); else view.setState(states[name]); if (focus) view.focus(); }
    else { plain = makeEditor({ value: files[name], min: 12, label: name + ' 편집기', onRun, readOnly: locked, onInput: v => { files[name] = v; onChange(name, v); } }); host.replaceChildren(plain.el); }
    onOpen(name);
  }
  if (C) tools.append(...[['자동 완성', '', C.startCompletion, 'Ctrl + Space'], ['주석', 'comment', C.toggleComment, 'Ctrl + /'], ['줄 위로', 'move', C.moveLineUp, 'Alt + ↑'], ['줄 아래로', 'move', C.moveLineDown, 'Alt + ↓'], ['줄 복사', 'copy', C.copyLineDown, 'Shift + Alt + ↓'], ['같은 낱말 고르기', 'multi', C.selectNextOccurrence, 'Ctrl + D'], ['찾기', 'find', C.openSearchPanel, 'Ctrl + F'], ['되돌리기', 'undo', C.undo, 'Ctrl + Z']].map(([name, k, run, key]) => h('button', { type: 'button', title: keyName(key), onpointerdown: e => e.preventDefault(), onclick: () => { if (!view) return; Sound.tap(); if (k !== 'find') view.focus(); if (run(view) && k) did(k); } }, name)),
);
  /* 휴대폰 기호 줄: 파일마다 자주 쓰는 기호가 다르다 */
  const SYMS = { html: ['<', '>', '/', '"', '=', '!', '-'], css: ['{', '}', ':', ';', '.', '#', '-', '(', ')', '@'], js: ['(', ')', '{', '}', '"', '`', '$', '[', ']', ';', '=', '.', '+', '-', '*', '/', '%', '<', '>', '!', '&', '|', ','] };
  host.addEventListener('focusin', () => { if (!view || locked) return; TouchBar.show({ run: () => { view.contentDOM.blur(); onRun(); }, insert: c => { view.dispatch(view.state.replaceSelection(c)); view.focus(); }, move: d => { const r = view.state.selection.main, to = d === 'left' || d === 'right' ? view.moveByChar(r, d === 'right') : view.moveVertically(r, d === 'down'); view.dispatch({ selection: { anchor: to.head }, scrollIntoView: true }); view.focus(); } }, SYMS[active.split('.').pop()]); });
  host.addEventListener('focusout', () => TouchBar.hide());
  return {
    el, used, get active() { return active; }, get files() { if (active) files[active] = now(); return { ...files }; },
    load(f, { show, only, lock } = {}) { files = { ...f }; states = {}; locked = !!lock; names = only || Object.keys(f); tabs.replaceChildren(...names.map(n => h('button', { type: 'button', role: 'tab', 'data-name': n, 'aria-selected': 'false', onclick: () => { Sound.tap(); open(n, !coarse.matches); } }, n))); active = ''; tools.hidden = locked; open(show && names.includes(show) ? show : names[0]); },
    set(name, text) { files[name] = text; delete states[name]; if (name === active) { if (view) { states[name] = stateOf(name, text); view.setState(states[name]); } else open(name); } onChange(name, text); },
    open, mark(name, line) { if (name in files && name !== active) open(name); if (view) { view.dispatch({ effects: K.bad.of(line) }); const l = view.state.doc.line(Math.min(line, view.state.doc.lines)); view.dispatch({ effects: C.EditorView.scrollIntoView(l.from, { y: 'nearest' }) }); } },
    clear() { if (view) view.dispatch({ effects: K.bad.of(0) }); }, focus() { if (view) view.focus(); else if (plain) plain.ta.focus(); },
    cursorTo(re) { if (!view) return; const m = re.exec(now()); if (m) view.dispatch({ selection: { anchor: m.index + m[0].length } }); }, close() { if (view) view.destroy(); view = null; }
  };
}

/* ── 작은 브라우저와 콘솔 ── */
function makeBrowser({ onAct = () => {}, mode = '', keep = {}, onKeep } = {}) {
  const tabName = h('b', {}, '빈 탭'), host = h('div', { class: 'glass' }), cons = h('div', { class: 'console px', role: 'log', 'aria-label': '콘솔' });
  let now = null, files = null, logs = 0, looking = false, error = null, done = null, timer = 0;
  const bLook = h('button', { type: 'button', 'aria-pressed': 'false', title: '요소의 여백과 크기를 색으로 보여 줘요', onclick: () => { looking = !looking; bLook.setAttribute('aria-pressed', String(looking)); if (now) now.send({ t: 'inspect', on: looking }); Sound.tap(); } }, '상자 보기');
  const sizes = [['', '맞춤'], ['wide', '컴퓨터'], ['phone', '휴대폰']].map(([k, t]) => h('button', { type: 'button', 'aria-pressed': String(k === mode), onclick: e => { mode = k; sizes.forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); fit(); Sound.tap(); onAct('narrow'); } }, t));
  const bar = h('div', { class: 'browser-bar' }, h('div', { class: 'browser-tab' }, tabName), h('button', { type: 'button', class: 'again', 'aria-label': '새로 고침', title: '새로 고침', onclick: () => { if (files) { load(files); onAct('reload'); Sound.tap(); } } }, svg('again')), h('div', { class: 'seg-mini', role: 'group', 'aria-label': '화면 너비' }, sizes), bLook);
  const line = h('input', { type: 'text', class: 'ask-line', 'aria-label': '콘솔에 바로 입력하기', placeholder: '콘솔에 바로 입력하기 (예: document.title)', autocapitalize: 'off', autocomplete: 'off', spellcheck: 'false', onkeydown: e => { if (e.key === 'Enter' && !e.isComposing && line.value.trim() && now) { put('mine', '> ' + line.value); now.send({ t: 'eval', code: line.value }); line.value = ''; } } });
  const el = h('div', { class: 'browser' }, bar, host), size = new ResizeObserver(() => fit()); size.observe(host);
  const empty = text => { host.replaceChildren(h('p', { class: 'blank' }, text)); }, idle = () => { logs = 0; cons.replaceChildren(h('p', { class: 'empty' }, 'console.log()와 에러가 여기에 나와요.')); };
  function fit() {
    for (const f of host.querySelectorAll('iframe')) { const w = host.clientWidth, ht = host.clientHeight, full = mode === 'wide' ? Math.max(w, 900) : mode === 'phone' ? Math.min(w, 360) : w, z = Math.min(1, w / full); f.style.cssText += `;width:${full}px;height:${ht / z}px;transform:scale(${z});left:${mode === 'phone' ? Math.max(0, (w - full) / 2) : 0}px`; }
  }
  function put(kind, text, lineNo, more) {
    if (!logs) cons.replaceChildren(); if (++logs > 300) return; const cls = kind === 'err' ? 'bad' : kind === 'warn' ? 'warn' : kind;
    cons.append(h('p', { class: cls + ' fresh' }, h('i', {}, lineNo ? String(lineNo) : ''), h('span', {}, text, more ? h('small', {}, rich(more)) : ''))); cons.scrollTop = cons.scrollHeight;
  }
  function load(f, { quiet } = {}) {
    clearTimeout(timer); if (done) done({ error }); files = { ...f }; error = null; idle();
    return new Promise(ok => {
      const old = now, mine = Web.open(files, { store: keep }, m => {
        if (now !== mine && m.t !== 'log' && m.t !== 'error' && m.t !== 'ready') return;
        if (m.t === 'log') put(m.kind, m.text, m.line); if (m.t === 'clear') idle();
        if (m.t === 'error') { const e = Web.explain(m); error ||= e; put('err', `${e.name}: ${e.raw}`, e.line, e.ko); }
        if (m.t === 'store') { keep = m.keep; if (onKeep) onKeep(keep); } if (m.t === 'looked') onAct('inspect');
        if (m.t === 'ready') { tabName.textContent = m.title || '이름 없는 탭'; swap(); setTimeout(() => finish(), quiet ? 0 : 90); }
      });
      const swap = () => { if (now === mine) { mine.el.classList.remove('wait'); if (old) old.close(); if (looking) mine.send({ t: 'inspect', on: true }); } }, finish = () => { if (done === finish) { done = null; clearTimeout(timer); ok({ error }); } };
      done = finish; now = mine; mine.el.className = 'wait'; host.querySelectorAll('.blank').forEach(x => x.remove()); host.append(mine.el); fit();
      timer = setTimeout(() => { swap(); finish(); }, 3000);
    });
  }
  empty('확인을 누르면 여기에 페이지가 열려요.'); idle();
  return { el, cons: h('div', { class: 'cons' }, cons, line), load, empty, setMode(k) { mode = k; sizes.forEach((b, i) => b.setAttribute('aria-pressed', String(['', 'wide', 'phone'][i] === k))); fit(); }, reset(text) { clearTimeout(timer); done = null; if (now) now.close(); now = null; files = null; keep = {}; tabName.textContent = '빈 탭'; empty(text || '확인을 누르면 여기에 페이지가 열려요.'); idle(); }, close() { clearTimeout(timer); done = null; size.disconnect(); if (now) now.close(); now = null; } };
}
/* 내려받기. 막힌 곳에서는 코드를 복사하게 한다 */
async function saveZip(files, name) {
  const api = window.claude && window.claude.use ? await window.claude.use('downloads').catch(() => null) : null;
  const filename = (name || 'my-site').replace(/[\\/:*?"<>|]/g, '').trim().replace(/\s+/g, '-') + '.zip';
  if (!window.claude && self === top) { const a = h('a', { href: URL.createObjectURL(await Web.bundle(files)), download: filename }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 8000); toast(h('b', {}, '내려받았어요'), h('span', {}, '압축을 풀고 index.html을 열어 보세요.')); return true; }
  if (api) try { await api.save({ filename, data: await Web.bundle(files) }); toast(h('b', {}, '내려받았어요'), h('span', {}, '압축을 풀고 index.html을 열어 보세요.')); return true; } catch (e) { if (e && e.code === 'declined') return false; }
  const d = dialog(h('h2', {}, '파일로 직접 옮기기'), h('p', {}, '이 화면에서는 바로 내려받을 수 없어요. 내 컴퓨터에 폴더를 하나 만들고, 아래 이름으로 파일을 만들어 붙여 넣으세요.'), ...Object.entries(files).filter(([, v]) => v.trim()).map(([k, v]) => h('div', { class: 'copy-row' }, h('b', {}, k), h('button', { class: 'btn plain small px', type: 'button', onclick: async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(v); b.textContent = '복사했어요'; } catch { b.textContent = '복사가 막혀 있어요'; } } }, '코드 복사'))), h('div', { class: 'go' }, h('button', { class: 'btn px', onclick: () => d.close() }, '닫기')));
  return true;
}

/* ── 31층부터의 미션과 의뢰 ── */
function webView(no, ask, pickOne) {
  const F = FLOORS[no - 1], steps = ask ? REQUESTS[F.id] : F.steps, home = ask ? F.id + 'q' : F.id, total = steps.length, [kind, name] = whoOf(F), lit = i => !!Store.asks(F.id)[i];
  let at = ask || Store.floor(F.id) ? total : Math.min(Store.d.at[F.id] || 0, total), k = Math.min(at, total - 1), s, start, tries = 0, help = 0, hints = 0, clean = true, mood = 'idle', left = false, busy = false, ran = false, acts = new Set(), broken = false, goalEls = [], live = 0, off = () => {};
  if (ask) k = pickOne ?? Math.max(0, steps.findIndex((x, i) => !lit(i))); else if (Store.floor(F.id)) k = 0;
  const bricks = h('div', { class: 'bricks' + (ask ? ' lamps' : ''), role: 'group', 'aria-label': ask ? '의뢰 고르기' : '미션 고르기' }, steps.map((x, i) => h('button', { type: 'button', onclick: () => i <= at && mount(i), 'aria-label': `${i + 1}번째 ${ask ? '의뢰' : '미션'} ${x.title}` })));
  const face = ask && kind !== 'beaver' ? canvas(14, 16, { class: 'small' }) : canvas(24, 26), mission = h('section', { class: 'mission', 'aria-label': '미션' }), bench = h('section', { class: 'bench', 'aria-label': '코드' }), result = h('section', { class: 'result', 'aria-label': '실행 결과' }), note = h('div', { 'aria-live': 'polite' });
  const more = Guide.extras({ source: () => code ? code.files[code.active] : '', file: () => code ? code.active : 'index.html' });
  const el = h('div', { class: 'lesson web' }, mission, h('div', { class: 'work' }, h('div', { class: 'desk' }, bench, result, more.el)));
  let code = null, tab = null; const mate = PetShow.desk(el);
  const pal = petMood(el, () => mood, m => { mood = m; });
  off = Ticker.add(t => { const m = pal(); if (face.width < 20) Art.resident(face, kind, t, m); else Art.face(face, t, m); });
  const cheer = (i, first) => { const from = bench.querySelector('.runbar .btn, .pick .right') || face; Fx.burst(from, 20); if (first) Fx.brick(from, bricks.children[i], ask); };
  const saved = i => { const c = (Store.d.code[home] || {})[i]; return c && typeof c === 'object' ? c : null; }, hasJS = f => Object.keys(f).some(n => n.endsWith('.js'));
  const drawBricks = laid => [...bricks.children].forEach((b, i) => { b.className = ((ask ? lit(i) : i < at) ? 'done' : '') + (i === k ? ' now' : '') + (i === laid ? ' laid' : ''); b.disabled = i > at; b.setAttribute('aria-current', i === k ? 'step' : 'false'); });
  function did(what) {
    acts.add(what); (s.goals || []).forEach((g, i) => { if (g.act === what && goalEls[i]) { if (!goalEls[i].classList.contains('met')) Sound.met(i); goalEls[i].classList.remove('unmet'); goalEls[i].classList.add('met'); } });
    if (s.kind === 'run' && s.act === what && ran && !s.passed) pass();
  }
  function mount(i) {
    k = i; s = { ...steps[i] }; start = { ...s.files }; tries = 0; help = 0; hints = 0; acts = new Set(); ran = false; broken = false; busy = false; mood = 'idle'; clearTimeout(live); note.replaceChildren(); drawBricks();
    const word = { run: '열어 보기', predict: '결과 맞히기', code: '직접 쓰기', fix: '고치기', guide: '따라 하기' }[s.kind], key = `${home}.${i}`, edit = /^(code|fix|run|ask)$/.test(s.kind);
    goalEls = (s.goals || []).map(g => h('li', {}, h('span', { class: 'tick' }), h('div', {}, rich(g.t))));
    const tell = h('div', { class: 'tell' }), retell = () => { tell.replaceChildren(...Guide.tell(F, i, s, { ask, no })); more.set({ kind: s.kind, text: tell.textContent + (ask ? s.plan : '') }); };
    mission.replaceChildren(Guide.core(F, no), h('div', { class: 'talk' }, face, h('div', {}, h('p', {}, ask ? `${name}의 의뢰 ${i + 1} / ${total}` : `${i + 1}번째 벽돌, ${word}`), h('h1', {}, s.title))), Guide.picker(retell), tell, s.list ? h('ul', { class: 'todo' }, s.list.map(t => h('li', {}, rich(t)))) : '', s.parts ? h('dl', { class: 'parts px' }, s.parts.map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, b)))) : '',
      goalEls.length ? h('ol', { class: 'goals', 'aria-label': '통과 조건' }, goalEls) : '', s.hints ? helps() : '');
    more.el.hidden = s.kind === 'guide'; if (s.kind === 'guide') { retell(); guide(i); return; }
    bench.hidden = false; code.load({ ...start, ...(edit ? Store.draft(key) || saved(i) || {} : {}) }, { show: s.show, lock: s.kind === 'predict' }); tab.reset(s.kind === 'predict' ? '먼저 답을 골라 보세요.' : undefined); tab.setMode(s.wide || F.wide ? 'wide' : '');
    const runBtn = h('button', { class: 'btn px', type: 'button', title: keyName('Ctrl + Enter'), onclick: () => check() }, svg('play'), '확인');
    bench.replaceChildren(code.el, s.kind === 'predict' ? picks() : h('div', { class: 'runbar' }, runBtn, h('span', { class: 'kbd' }, keyName('Ctrl + S')), s.kind !== 'run' ? h('button', { class: 'link', type: 'button', onclick: () => { Store.draft(key, null); code.load(start, { show: code.active }); refresh(); note.replaceChildren(); more.draw(); } }, '처음 코드로') : ''), note);
    result.replaceChildren(tab.el, tab.cons); retell(); el.scrollTop = 0;
    if (/^(code|fix|ask)$/.test(s.kind)) { refresh(); if (!coarse.matches) setTimeout(() => { if (!left) { code.cursorTo(/\n +(?=\n|$)|^(?=$)|\n(?=$)/); code.focus(); } }, 60); }
  }
  /* 쓰는 동안 화면을 따라 바꾼다. 스크립트는 확인을 눌러야 새 코드로 돈다 */
  const refresh = () => { if (!left && !busy) tab.load(code.files, { quiet: true }); };
  function helps() {
    const list = h('div', { class: 'help' }), row = h('div', { class: 'row' }); let planned = !s.plan;
    const draw = () => row.replaceChildren(planned ? '' : h('button', { class: 'link', type: 'button', onclick: () => { planned = true; Sound.tap(); list.insertBefore(h('div', { class: 'hint px' }, h('ol', { class: 'plan-list' }, s.plan.map(t => h('li', {}, rich(t))))), row); draw(); } }, '할 일 순서 보기'),
      hints < s.hints.length ? h('button', { class: 'link', type: 'button', onclick: () => { help = Math.max(help, 1); list.insertBefore(h('div', { class: 'hint px' }, rich(s.hints[hints++])), row); Sound.tap(); draw(); } }, `힌트 보기 (${hints}/${s.hints.length})`) : '',
      hints >= s.hints.length && s.answer ? h('button', { class: 'link', type: 'button', onclick: () => { help = 2; if (!ask) { Store.d.seen[F.id] = 1; Store.save(); } row.replaceChildren(); list.append(h('p', {}, '이렇게 쓰면 돼요. 따라 쳐 보면 손이 기억해요.'), ...Object.entries(s.answer).flatMap(([n, v]) => [h('p', { class: 'label' }, n), paper(v, Web.LANG[n])]), h('button', { class: 'btn plain small px', type: 'button', style: 'justify-self:start', onclick: () => { for (const [n, v] of Object.entries(s.answer)) code.set(n, v); refresh(); } }, '편집기에 옮기기')); } }, ask ? '정답 코드 보기' : '정답 코드 보기 (금별 없이 통과)') : '');
    list.append(row); draw(); if (ask && s.plan && Guide.level()) { planned = true; list.insertBefore(h('div', { class: 'hint px' }, h('ol', { class: 'plan-list' }, s.plan.map(t => h('li', {}, rich(t))))), row); draw(); } list.nudge = () => { const b = row.querySelector('button'); if (b) b.classList.add('pulse'); }; return list;
  }
  const nudge = () => { const b = mission.querySelector('.help'); if (b && b.nudge) b.nudge(); };
  const peek = () => { const n = note.firstChild; if (n && n.getBoundingClientRect().bottom > innerHeight - 8) n.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' }); };
  const trouble = e => { const x = Web.explain(e); mood = 'hmm'; Sound.oops(); mate.tell('틀리면', tries + 1); if (!broken) { Store.d.stats.errors++; award('error'); } broken = true; if (x.name === 'LoopError') award('loop'); if (x.line && x.file) code.mark(x.file, x.line); note.replaceChildren(h('div', { class: 'note err px' }, h('h2', {}, x.line ? `${x.file && x.file !== code.active ? x.file + ' ' : ''}${x.line}번째 줄에서 멈췄어요` : '실행하다가 멈췄어요'), h('p', {}, rich(x.ko)), h('p', {}, rich(x.tip)), h('p', { class: 'raw' }, `원래 에러 문구: ${x.name}: ${x.raw}`), tries > 1 ? Guide.calmly(no) : '')); peek(); if (++tries > 1) nudge(); };
  async function check() {
    if (busy || !window.acorn) return; busy = true; clearTimeout(live); const mine = s, now = code.files; Store.d.stats.runs++; award('first'); code.clear(); note.replaceChildren(); goalEls.forEach((g, i) => { if (!(s.goals[i].act && acts.has(s.goals[i].act))) g.classList.remove('met'); g.classList.remove('unmet'); }); mood = 'work'; Sound.tap();
    const wait = setTimeout(() => { if (busy && s === mine && !note.firstChild) note.replaceChildren(h('p', { class: 'lead' }, '확인하는 중이에요…')); }, 500);
    const { error } = await tab.load(now); if (left || s !== mine) return; ran = true; if (error || s.kind === 'run') clearTimeout(wait);
    if (error) { busy = false; trouble(error); Store.save(); return; }
    if (broken) { broken = false; Store.d.stats.fixed++; checkBadges(); }
    if (s.kind === 'run') { busy = false; if (s.act && !acts.has(s.act)) { mood = 'idle'; note.replaceChildren(h('div', { class: 'note px' }, h('p', {}, '잘 열렸어요. 이제 작은 브라우저에서 직접 해 보세요.'))); return; } pass(); return; }
    const res = await Promise.all(s.goals.map(g => g.act ? { ok: acts.has(g.act), why: '' } : Web.check(now, g))); clearTimeout(wait); if (left || s !== mine) return; busy = false; tries++;
    res.forEach((r, i) => { goalEls[i].classList.add(r.ok ? 'met' : 'unmet'); if (r.ok) setTimeout(() => Sound.met(i), i * 120); });
    const bad = res.findIndex(r => !r.ok); if (bad < 0) { if (tries > 1) clean = false; pass(now); return; }
    if (res[bad].error) { trouble(res[bad].error); return; }
    mood = 'hmm'; Sound.oops(); mate.tell('틀리면', tries); Store.save(); note.replaceChildren(h('div', { class: 'note px' }, h('h2', {}, tries > 2 ? '아직이에요. 거의 다 왔어요.' : '아직이에요.'), h('p', {}, rich(res[bad].why || s.goals[bad].no || '조건을 다시 읽어 보세요.')), tries > 1 ? Guide.calmly(no) : '')); peek(); if (tries > 1) nudge();
  }
  const countLines = files => { const had = new Set(Object.values(start).join('\n').split('\n').map(x => x.trim())); return Object.values(files).join('\n').split('\n').map(x => x.trim()).filter(x => x && !/^(\/\/|<!--|<\/[\w]+>$|[{}()\];,]+$)/.test(x) && !had.has(x)).length; };
  const reveal = (btn, quiet) => { if (!quiet) btn.focus({ preventScroll: true }); if (btn.getBoundingClientRect().bottom > innerHeight - 8) btn.scrollIntoView({ block: 'end', behavior: calm.matches ? 'auto' : 'smooth' }); };
  function pass(files) {
    s.passed = true; const first = ask ? !lit(k) : k >= at, last = k === total - 1, redo = !!Store.floor(F.id), mine = k; mood = 'happy'; Sound.brick(); if (first) Pets.gain(ask ? 'ask' : 'mission'); mate.tell('미션을 풀면', s.title);
    if (files) { if (first) Store.d.stats.lines += countLines(files); (Store.d.code[home] ||= {})[k] = Object.fromEntries(Object.entries(files).filter(([n, v]) => v !== start[n])); Store.d.mod[home] = Date.now(); Store.draft(`${home}.${k}`, null); }
    if (!ask && s.keep && files) Web.shot(files, s.shotStore).then(shot => { if (!shot) return; Store.d.keep[F.id] = { shot }; if (Store.floor(F.id)) Store.floor(F.id).s = { shot }; Store.save(); });
    if (ask) { const m = Store.d.asks[F.id] ||= {}; m[k] = Math.max(m[k] || 0, 3 - help); } else if (first) { at = k + 1; Store.d.at[F.id] = Math.max(Store.d.at[F.id] || 0, at); }
    Store.attend(); if (new Date().getHours() < 5) award('owl'); award('web'); checkBadges(); Store.save(); drawBricks(-1); cheer(mine, first);
    const n = ask ? steps.findIndex((x, i) => !lit(i)) : -1, to = Store.next();
    const btn = ask ? h('button', { class: 'btn px', type: 'button', onclick: () => n >= 0 ? mount(n) : Store.floor(F.id) && to <= FLOORS.length ? go('floor-' + to) : go('asks') }, n >= 0 ? '다음 의뢰' : Store.floor(F.id) && to <= FLOORS.length ? `다음은 ${to}층 ${FLOORS[to - 1].name}` : '다른 의뢰 보기') : h('button', { class: 'btn px', type: 'button', onclick: () => last ? complete() : mount(k + 1) }, last ? (redo ? '새 단장 마치기' : `${no}층 완공하기`) : '다음 미션');
    note.replaceChildren(h('div', { class: 'note pass px' }, h('h2', {}, ask ? (n >= 0 ? '의뢰 해결! 전구 하나가 켜졌어요.' : `${no}층 전구가 모두 켜졌어요.`) : s.kind === 'run' ? '잘 열렸어요.' : first ? '통과! 벽돌 한 장을 쌓았어요.' : '통과!'), ask ? h('p', {}, `${name}: ${dice.pick(['고마워요. 바로 쓸게요.', '딱 이거예요.', '맡기길 잘했어요.'])}`) : s.after ? h('p', {}, rich(s.after)) : '', btn));
    reveal(btn, s.kind === 'run');
  }
  function picks() {
    const q = s, mix = dice.mix(q.options.map((t, i) => [t, i])), box = h('div', { class: 'pick', role: 'group', 'aria-label': '보기' }, mix.map(([t, i]) => h('button', { type: 'button', class: 'px', onclick: async e => {
      const b = e.currentTarget, ok = i === q.pick; [...box.children].forEach(x => { x.disabled = true; }); b.classList.add('mine'); mood = 'work'; Sound.tap(); Store.d.stats.runs++;
      await tab.load(q.files); await new Promise(r => setTimeout(r, calm.matches ? 60 : 700)); if (left || s !== q) return;
      const first = k >= at, st = Store.d.stats, last = k === total - 1; [...box.children].forEach((x, j) => { if (mix[j][1] === q.pick) { x.classList.add('right'); x.append(h('em', {}, ok ? '맞았어요' : '이렇게 돼요')); } else if (x === b) { x.classList.add('wrong'); x.append(h('em', {}, '내가 고른 답')); } });
      if (first) { st.guess = ok ? st.guess + 1 : 0; st.guessBest = Math.max(st.guessBest, st.guess); at = k + 1; Store.d.at[F.id] = Math.max(Store.d.at[F.id] || 0, at); Pets.gain('mission'); } if (ok) mate.tell('미션을 풀면', q.title); else mate.tell('틀리면', 1); mood = ok ? 'happy' : 'idle'; if (ok) Sound.brick(); else Sound.oops(); Store.attend(); checkBadges(); Store.save(); drawBricks(-1); if (ok) cheer(k, first); else if (first) Fx.brick(b, bricks.children[k]);
      const btn = h('button', { class: 'btn px', type: 'button', onclick: () => last ? complete() : mount(k + 1) }, last ? `${no}층 완공하기` : '다음 미션'); note.replaceChildren(h('div', { class: 'note px' + (ok ? ' pass' : '') }, h('h2', {}, ok ? '맞았어요.' : '아쉬워요. 그래도 벽돌은 쌓였어요.'), h('p', {}, rich(q.why)), btn)); reveal(btn);
    } }, t))); return box;
  }
  /* 컴퓨터로 옮기기: 스스로 해 보고 표시한다 */
  function guide(i) {
    const done = new Set((Store.d.keep.f45todo || {}).done || []), site = { ...steps[0].files, ...(saved(0) || steps[0].answer) }, list = h('ol', { class: 'guide' });
    const draw = () => { const all = s.todo.every((t, j) => done.has(j)); if (all && !s.passed) pass(); };
    s.todo.forEach((t, j) => { const c = h('input', { type: 'checkbox', id: 'todo' + j, onchange: e => { if (e.target.checked) { done.add(j); Sound.met(j); } else done.delete(j); Store.d.keep.f45todo = { done: [...done] }; Store.d.mod.f45todo = Date.now(); Store.save(); draw(); } }); c.checked = done.has(j);
      list.append(h('li', {}, h('label', { class: 'check' }, c, h('span', {}, rich(t.t))), t.more ? h('p', {}, rich(t.more)) : '', t.link ? h('p', {}, h('a', { href: t.link[0], target: '_blank', rel: 'noopener' }, t.link[1])) : '', t.code ? h('div', { class: 'guide-code' }, paper(t.code), h('button', { class: 'btn plain small px', type: 'button', onclick: async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(t.code); b.textContent = '복사했어요'; } catch { b.textContent = '위 코드를 직접 복사해 주세요'; } } }, '코드 복사')) : '', t.save ? h('button', { class: 'btn plain small px', type: 'button', onclick: () => saveZip(site, '내 웹사이트') }, '내려받기') : '')); });
    bench.replaceChildren(list, note); tab.reset(); tab.setMode('wide'); tab.load(site, { quiet: true }); result.replaceChildren(tab.el); el.scrollTop = 0; draw();
  }
  function complete() {
    const redo = !!Store.floor(F.id), z = Store.zones(), codes = Object.values(Store.d.code[F.id] || {}).filter(c => c && typeof c === 'object'), lines = codes.flatMap(c => Object.values(c)).join('\n').split('\n').filter(x => x.trim()).length;
    Store.finish(F, lines); if (!redo) Pets.gain('floor'); if (clean && !redo && !Store.d.seen[F.id]) award('clean'); const up = Store.zones() > z; if (up) { award('z' + F.zone); if (FLOORS.filter(x => x.zone === F.zone).every(x => Store.floor(x.id).gold)) award('self'); }
    finale(no, { redo, up, lines });
  }
  mission.append(h('p', {}, '편집기를 여는 중이에요…'));
  loadCM().then(() => { if (left) return; code = makeCode({ onRun: () => s.kind !== 'predict' && check(), onAct: did, onChange: n => { code.clear(); Store.draft(`${home}.${k}`, code.files); more.later(); if (!n.endsWith('.js')) { clearTimeout(live); live = setTimeout(refresh, 380); } }, onOpen: () => more.later() }); tab = makeBrowser({ onAct: did }); mount(k); });
  return { el, bar: { no, F, bricks, topic: ask ? '주민 의뢰' : F.topic }, leave() { left = true; clearTimeout(live); off(); mate.stop(); if (code) code.close(); if (tab) tab.close(); } };
}

/* ── 내 프로젝트 보관함: 이 브라우저 + (가능하면) 계정 ── */
const Shelf = (() => {
  const KEY = 'chagok.projects'; let all = {}, col = null, loaded = false; const timers = {}, watch = new Set();
  const local = () => { Store.put(KEY, JSON.stringify(all)); Vault.later(); };
  const send = id => { clearTimeout(timers[id]); timers[id] = setTimeout(() => { if (col) col(id).set(clone(all[id])).catch(() => {}); }, 1200); };
  async function load() {
    if (loaded) return; loaded = true; try { all = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { all = {}; }
    try { const c = window.claude; if (!c || !c.use) return; const [db, user] = await Promise.all([c.use('db'), c.use('user')]), me = db && user && await user.id(); if (!me) return; const base = `data/users/${me}/lists/projects`; col = id => db.doc(`${base}/${id}`);
      db.collection(base).onSnapshot(s => { if (s.metadata && s.metadata.fromCache) return; const there = {}; let new2 = false; for (const d of s.docs) { const p = clone(d.data()); if (!p || !p.id) continue; there[p.id] = p; if (!all[p.id] || p.t > all[p.id].t) { all[p.id] = p; new2 = true; } } for (const p of Object.values(all)) if (!there[p.id] || there[p.id].t < p.t) send(p.id); if (new2) { local(); watch.forEach(f => f()); } }, () => { col = null; }); } catch { /* 계정 저장을 쓸 수 없는 곳 */ }
  }
  return { load, join(o) { for (const p of Object.values(o || {})) if (p && p.id && (!all[p.id] || p.t > all[p.id].t)) all[p.id] = p; local(); }, onChange: f => { watch.add(f); return () => watch.delete(f); }, list: () => Object.values(all).filter(p => !p.gone).sort((a, b) => b.t - a.t), get: id => all[id] && !all[id].gone ? all[id] : null,
    put(p) { p.t = Date.now(); all[p.id] = p; local(); send(p.id); return p; }, drop(id) { all[id] = { id, t: Date.now(), gone: true }; local(); send(id); }, make(name, files, brief) { return Shelf.put({ id: 'p' + Date.now().toString(36) + dice.int(10, 99), name, files, brief: brief || '', done: [] }); } };
})();
/* 주문서: 무엇을 만들지만 정해 주고 코드는 주지 않는다 */
const BRIEFS = [
  { id: 'intro', name: '자기소개 페이지', floor: 35, say: '나나 좋아하는 인물을 소개하는 한 장짜리 페이지', todo: ['빈 파일에서 [[!]] 다음 Tab으로 뼈대 만들기', '이름, 그림, 소개 글 넣기', '좋아하는 것을 목록으로 넣기', '배경과 글자색을 정하고 가운데 맞추기', '휴대폰 너비에서 확인하기'] },
  { id: 'counter', name: '클릭 게임', floor: 42, say: '누르면 점수가 오르고 가게에서 도구를 사는 게임', todo: ['버튼을 누르면 점수가 1 오르기', '점수 10점으로 도구를 사면 한 번에 더 많이 오르기', '1초마다 저절로 오르는 도구 만들기', '새로 고쳐도 점수가 남게 저장하기', '목표 점수에 닿으면 축하 메시지 보여 주기'] },
  { id: 'quiz', name: '퀴즈 게임', floor: 43, say: '[[data/quiz.json]]의 여덟 문제를 하나씩 푸는 게임', todo: ['데이터를 받아 와서 첫 문제의 글자 보여 주기', '보기를 버튼으로 그리기', '누르면 맞았는지 알려 주고 점수 세기', '다음 문제로 넘어가기', '끝나면 몇 문제를 맞혔는지 보여 주고 다시 하기 버튼 만들기'] },
  { id: 'cafe', name: '카페 주문 페이지', floor: 43, say: '[[data/menu.json]]의 메뉴를 담고 합계를 보는 페이지', todo: ['메뉴를 카드로 그리기', '품절인 메뉴는 흐리게 하고 못 누르게 하기', '누르면 장바구니에 담기', '장바구니 합계 보여 주기', '종류별로 골라 보는 버튼 만들기'] },
  { id: 'words', name: '단어장', floor: 44, say: '낱말과 뜻을 적어 두고 외우는 페이지', todo: ['낱말과 뜻을 쓰는 칸 두 개와 추가 버튼 만들기', '추가한 낱말을 객체로 배열에 담고 그리기', '뜻을 가렸다가 누르면 보이게 하기', '새로 고쳐도 남게 저장하기', '외운 낱말은 지우기'] },
  { id: 'free', name: '완전히 내 마음대로', floor: 31, say: '아무 조건 없이 만들고 싶은 것', todo: ['무엇을 만들지 한 문장으로 적기', '가장 작은 한 가지부터 되게 하기', '한 가지씩 늘리기'] }
];
const shopSeg = on => h('div', { class: 'seg', role: 'group', 'aria-label': '작업실 고르기' }, [['studio', '웹페이지 만들기'], ['workshop', '자바스크립트 연습장']].map(([k, t]) => h('button', { type: 'button', 'aria-pressed': String(k === on), onclick: () => { Sound.tap(); go(k); } }, t)));
function studioView() {
  Shelf.load(); const mine = h('div', { class: 'shelf' });
  const draw = () => { const l = Shelf.list(); mine.replaceChildren(...l.map(p => h('div', { class: 'proj' }, h('button', { type: 'button', class: 'proj-open', onclick: () => go('studio-' + p.id) }, h('b', {}, p.name), h('span', {}, `${new Date(p.t).getMonth() + 1}월 ${new Date(p.t).getDate()}일에 고침${p.brief && p.brief !== 'free' ? `, 주문서 ${(p.done || []).length} / ${(BRIEFS.find(b => b.id === p.brief) || { todo: [] }).todo.length}` : ''}`)), h('button', { type: 'button', class: 'link', 'aria-label': `${p.name} 지우기`, onclick: () => { const d = dialog(h('h2', {}, `‘${p.name}’${World.josa(p.name, '을', '를')} 지울까요?`), h('p', {}, '지우면 되돌릴 수 없어요.'), h('div', { class: 'go' }, h('button', { class: 'btn px', onclick: () => d.close() }, '그대로 두기'), h('button', { class: 'btn plain px', onclick: () => { Shelf.drop(p.id); d.close(); draw(); } }, '지우기'))); } }, '지우기')))); if (!l.length) mine.append(h('p', { class: 'lead' }, '아직 만든 게 없어요. 아래 주문서에서 하나 골라 시작해 보세요.')); };
  draw(); const off = Shelf.onChange(draw);
  const begin = b => { const p = Shelf.make(b.name, { 'index.html': '', 'style.css': '', 'script.js': '' }, b.id); go('studio-' + p.id); };
  return { el: h('div', { class: 'page' }, h('div', {}, h('h1', {}, '작업실'), h('p', { class: 'lead' }, '빈 파일에서 시작해 진짜 웹페이지를 만드는 곳이에요. 만든 것은 저장되고, 내려받아 내 컴퓨터에서 이어 갈 수도 있어요.'), h('div', { style: 'margin-top:18px' }, shopSeg('studio')), h('h2', {}, '내 프로젝트'), mine, h('h2', {}, '새로 시작하기'), h('p', { class: 'lead' }, '주문서에는 무엇을 만들지만 적혀 있고 코드는 없어요. 한 줄씩 되게 만들고 표시해 나가면 돼요.'),
    h('div', { class: 'briefs' }, BRIEFS.map(b => h('button', { type: 'button', class: 'brief', onclick: () => begin(b) }, h('b', {}, b.name), h('span', {}, rich(b.say)), h('small', {}, b.id === 'free' ? '언제나' : `${b.floor}층까지 배우면 만들 수 있어요`)))))), leave: off };
}
function projectView(id) {
  Shelf.load(); const p = Shelf.get(id); if (!p) return null; const B = BRIEFS.find(b => b.id === p.brief), note = h('div', { 'aria-live': 'polite' }), side = h('section', { class: 'mission order-side' }), bench = h('section', { class: 'bench' }, h('p', {}, '편집기를 여는 중이에요…')), result = h('section', { class: 'result' }); let code = null, tab = null, left = false, live = 0, wait = 0;
  const title = h('input', { id: 'pname', class: 'pname', value: p.name, maxlength: 40, 'aria-label': '프로젝트 이름', onchange: () => { p.name = title.value.trim() || '이름 없는 프로젝트'; title.value = p.name; Shelf.put(p); } });
  const run = async () => { clearTimeout(live); note.replaceChildren(); code.clear(); Store.d.stats.shop++; Store.d.stats.runs++; checkBadges(); Store.save(); p.files = code.files; Shelf.put(p); const { error } = await tab.load(code.files); if (left || !error) return; const x = Web.explain(error); Sound.oops(); if (x.line && x.file) code.mark(x.file, x.line); note.replaceChildren(h('div', { class: 'note err px' }, h('h2', {}, x.line ? `${x.file} ${x.line}번째 줄에서 멈췄어요` : '실행하다가 멈췄어요'), h('p', {}, rich(x.ko)), h('p', {}, rich(x.tip)), h('p', { class: 'raw' }, `원래 에러 문구: ${x.name}: ${x.raw}`))); };
  side.append(h('a', { href: '#studio', class: 'link' }, '← 작업실 목록'), title, B ? h('div', { class: 'say' }, h('p', {}, rich(B.say))) : '', B ? h('ol', { class: 'guide small' }, B.todo.map((t, j) => { const c = h('input', { type: 'checkbox', id: 'job' + j, onchange: () => { const d = new Set(p.done); if (c.checked) { d.add(j); Sound.met(j); } else d.delete(j); p.done = [...d]; Shelf.put(p); if (p.done.length === B.todo.length) { Sound.fanfare(); award('project'); } } }); c.checked = (p.done || []).includes(j); return h('li', {}, h('label', { class: 'check' }, c, h('span', {}, rich(t)))); })) : '',
    h('div', { class: 'say' }, h('p', { class: 'label' }, '쓸 수 있는 재료'), h('p', {}, rich('그림 [[images/cat.png]] (cat, dog, bear, rabbit, fox, penguin, frog, chick, duck, pig, beaver, star, apple, bread, fish, gift, plant, book)')), h('p', {}, rich('데이터 [[data/quiz.json]] [[data/menu.json]] [[data/residents.json]] [[data/planets.json]]')), h('p', {}, '다른 사이트로 보내는 요청은 여기서 막혀 있어요. 내려받은 다음 내 컴퓨터에서는 할 수 있어요.')));
  loadCM().then(() => { if (left) return; tab = makeBrowser({ mode: '', keep: p.keep || {}, onKeep: k => { p.keep = k; clearTimeout(wait); wait = setTimeout(() => Shelf.put(p), 800); } });
    code = makeCode({ onRun: run, onChange: n => { code.clear(); p.files = code.files; clearTimeout(wait); wait = setTimeout(() => Shelf.put(p), 800); if (!n.endsWith('.js')) { clearTimeout(live); live = setTimeout(() => tab.load(code.files, { quiet: true }), 380); } } });
    code.load({ 'index.html': '', 'style.css': '', 'script.js': '', ...p.files }); bench.replaceChildren(code.el, h('div', { class: 'runbar' }, h('button', { class: 'btn px', type: 'button', onclick: run }, svg('play'), '실행'), h('button', { class: 'btn plain px', type: 'button', onclick: () => saveZip(code.files, p.name) }, '내려받기'), h('span', { class: 'kbd' }, keyName('Ctrl + S') + '로도 실행돼요')), note); result.replaceChildren(tab.el, tab.cons); tab.load(code.files, { quiet: true }); if (!coarse.matches) code.focus(); });
  return { el: h('div', { class: 'lesson web' }, side, h('div', { class: 'work' }, h('div', { class: 'desk' }, bench, result))), leave() { left = true; clearTimeout(live); clearTimeout(wait); if (code) { p.files = code.files; Shelf.put(p); code.close(); } if (tab) tab.close(); } };
}
