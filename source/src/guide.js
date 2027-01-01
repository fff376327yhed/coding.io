/* ═══════════════════════════════════════════════════════════
   5-3. 길잡이: 층의 핵심, 설명 단계, 카드 꺼내 보기, 우리말로 읽기
   ═══════════════════════════════════════════════════════════ */
const Guide = (() => {
  const LEVEL = [['보통', '짧게 설명해요.'], ['쉽게', '일상에 있는 것에 빗대어 풀어서 설명해요.'], ['생초보', '코딩을 처음 보는 사람에게 말하듯 설명하고, 코드를 한 줄씩 우리말로 읽어 줘요.']];
  const level = () => Store.d.set.talk || 0, key = () => { const c = canvas(9, 9); Art.brush(c.getContext('2d')).icon('열쇠', 0, 0); return c; };

  /* ── 층의 핵심: 이해할 한 가지와, 외우지 않아도 되는 것 ── */
  function core(F, no) {
    const [one, skip] = CORE[F.id];
    return h('section', { class: 'core', 'aria-label': '이 층의 핵심' }, key(), h('div', {}, h('p', { class: 'label' }, '이 층의 핵심 하나'), h('p', { class: 'one' }, rich(one)), h('p', { class: 'skip' }, h('b', {}, '안 외워도 돼요. '), rich(skip + '.'))), h('button', { class: 'btn plain small px', type: 'button', 'aria-label': '카드 꺼내 보기', onclick: () => drawer(no) }, h('span', { class: 'long' }, '카드 꺼내 보기'), h('span', { class: 'short' }, '카드')));
  }
  const keep = F => h('div', { class: 'core kept' }, key(), h('div', {}, h('p', { class: 'label' }, '이 층에서 가져갈 것 하나'), h('p', { class: 'one' }, rich(CORE[F.id][0])), h('p', { class: 'skip' }, '나머지는 잊어도 돼요. 카드에 다 있어요.')));
  /* 여러 번 막혔을 때: 외우려 하지 말고 꺼내 보라고 말해 준다 */
  const calmly = no => h('div', { class: 'calmly' }, h('p', {}, '모양이 안 떠오르는 건 당연해요. 외우려 하지 말고 카드를 보면서 쓰세요.'), h('button', { class: 'btn plain small px', type: 'button', onclick: () => drawer(no) }, '카드 꺼내 보기'));

  /* ── 설명 단계 고르기. 쓰던 코드는 그대로 두고 설명만 바뀐다 ── */
  function picker(onPick = () => {}, { say = false } = {}) {
    const text = h('p', { class: 'level-say' }), seg = h('div', { class: 'level', role: 'group', 'aria-label': '설명 고르기' }, LEVEL.map(([t], i) => h('button', { type: 'button', title: LEVEL[i][1], onclick: () => { Store.d.set.talk = i; Store.save(); Sound.tap(); draw(); onPick(); } }, t)));
    const draw = () => { [...seg.children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === level()))); text.textContent = LEVEL[level()][1]; };
    draw(); return h('div', { class: 'level-row' }, say ? '' : h('span', {}, '설명'), seg, say ? text : '');
  }
  function tell(F, i, s, { ask, no }) {
    const lv = level(), easy = !ask && lv && EASY[F.id] && EASY[F.id][i], out = [h('div', { class: 'say' }, (easy ? easy.split('\n') : s.text).map(t => h('p', {}, rich(t))))];
    /* 손으로 할 일은 익숙해질 때까지만 적어 준다 */
    if (lv === 2 && (F.web ? no <= 35 : no <= 12)) {
      const box = h('div', { class: 'hands' }, h('p', { class: 'label' }, '이렇게 하면 돼요'), h('ol', {}, (F.web && HANDS_WEB[s.kind] || HANDS[s.kind]).map(t => h('li', {}, rich(t)))));
      box.querySelectorAll('b').forEach(b => { if (b.textContent === '우리말로 읽기') b.replaceWith(h('button', { class: 'jump', type: 'button', onclick: () => { const x = $('.extra'); if (x) x.scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' }); } }, b.textContent)); });
      out.push(box);
    }
    return out;
  }

  /* ── 카드 꺼내 보기: 편집기를 가리지 않고 옆에서(휴대폰은 아래에서) 열린다 ── */
  let open = null;
  const shut = () => { if (!open) return; const o = open; open = null; removeEventListener('keydown', o.esc); o.el.remove(); if (o.from && o.from.isConnected) o.from.focus({ preventScroll: true }); };
  function drawer(no) {
    if (open) { shut(); return; }
    const list = h('div', { class: 'drawer-list' }), item = (F, id, on) => { const c = CARDS[id], d = h('details', { class: 'fold', open: on }, h('summary', {}, h('code', {}, c[0]), h('span', {}, c[1])), paper(c[2], c[3])); return d; };
    const draw = q => {
      const t = q.trim().toLowerCase(), all = FLOORS.slice(0, no).reverse().flatMap(F => F.cards.filter(id => !/^work/.test(id)).map(id => [F, id])).filter(([F, id]) => !t || (CARDS[id][0] + CARDS[id][1] + CARDS[id][2] + F.topic + F.name).toLowerCase().includes(t));
      const now = all.filter(([F]) => F === FLOORS[no - 1]), old = all.filter(([F]) => F !== FLOORS[no - 1]);
      list.replaceChildren(...(now.length ? [h('h3', {}, '이 층에서 쓰는 것'), ...now.map(([F, id]) => item(F, id, true))] : []), ...(old.length ? [h('h3', {}, now.length ? '앞에서 나온 것' : '지금까지 나온 것'), ...old.map(([F, id]) => item(F, id, false))] : []), all.length ? '' : h('p', { class: 'lead' }, '여기에 맞는 카드가 없어요. 다른 말로 찾아보세요.'));
    };
    const find = h('input', { type: 'search', id: 'peek', placeholder: '찾기 (예: 반복, 글자)', 'aria-label': '카드 찾기', oninput: e => draw(e.target.value) });
    const el = h('aside', { class: 'drawer', role: 'dialog', 'aria-label': '카드 꺼내 보기' }, h('header', {}, h('h2', {}, '카드'), h('button', { class: 'btn plain small px', type: 'button', onclick: shut }, '닫기')), h('p', {}, '보고 써도 괜찮아요. 자주 쓰는 건 저절로 손에 익어요.'), h('div', { class: 'find' }, find), list);
    const esc = e => { if (e.key === 'Escape') { e.preventDefault(); shut(); } };
    draw(''); open = { el, esc, from: document.activeElement }; addEventListener('keydown', esc); document.body.append(el); Sound.tap(); if (!coarse.matches) find.focus({ preventScroll: true });
  }

  /* ── 편집기 아래: 우리말로 읽기와 낱말 풀이 ── */
  function extras({ source, file }) {
    const list = h('ol', { class: 'reads' }), name = h('span', {}), dl = h('dl', { class: 'words' }), read = h('details', { class: 'fold' }, h('summary', {}, h('b', {}, '우리말로 읽기'), name), list), dict = h('details', { class: 'fold' }, h('summary', {}, h('b', {}, '낱말 풀이')), dl);
    const el = h('section', { class: 'extra', 'aria-label': '코드 풀이' }, read, dict); let wait = 0, map = new Map(), about = '';
    const lang = () => file ? file().split('.').pop() : 'js';
    function draw() {
      if (read.open) {
        const src = source() || '', lines = src.split('\n'), rows = Reader.read(src, lang()); name.textContent = file ? file() : '코드를 바꾸면 따라서 바뀌어요';
        list.replaceChildren(...(rows.length ? rows.map(r => h('li', { 'data-line': r.line, class: r.bad ? 'bad' : '' }, h('i', {}, String(r.line)), paintLines(lines[r.line - 1], 1, lang())[0], h('p', {}, rich(r.say)))) : [h('li', { class: 'none' }, h('p', {}, '아직 읽을 코드가 없어요. 한 줄 쓰면 바로 읽어 줘요.'))]));
      }
      if (dict.open) { const all = about + '\n' + (source() || ''), seen = WORDS.filter(([re]) => re.test(all)).slice(0, 9); dl.replaceChildren(...seen.map(([, a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, b)))); }
    }
    read.addEventListener('toggle', draw); dict.addEventListener('toggle', draw);
    return {
      el, draw, later() { clearTimeout(wait); wait = setTimeout(draw, 260); },
      /* 새 미션: 생초보면 펼쳐 두고, 맞히기 문제는 스스로 읽어 볼 수 있게 접어 둔다 */
      set({ kind, text }) { about = text; const lv = level(); read.open = lv === 2 && kind !== 'predict'; dict.open = lv === 2; draw(); },
      learn(src) { map = new Map(level() ? Reader.js(src).map(r => [r.line, r.say]) : []); }, speak: line => map.get(line) || '',
      now(line) { list.querySelectorAll('.now').forEach(x => x.classList.remove('now')); const li = line && list.querySelector(`[data-line="${line}"]`); if (li) li.classList.add('now'); }
    };
  }
  return { level, core, keep, calmly, picker, tell, drawer, shut, extras };
})();
