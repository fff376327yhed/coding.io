/* ═══════════════════════════════════════════════════════════
   3-6. 코드 읽어 주기
   코드를 한 줄씩 우리말로 풀어 읽는다 → [{ line, say }]. 낱말은 쉬운 설명(easy.js)과 맞춘다
   ═══════════════════════════════════════════════════════════ */
const Reader = (() => {
  const J = (t, a, b) => t + World.josa(t, a, b), ro = t => t + (World.final(t) === 2 ? '으로' : '로');
  const C = s => `[[${s}]]`, Q = s => s === '' ? '빈 글자' : s === ' ' ? '빈칸 하나' : `“${s}”`, num = n => n.type === 'Literal' && typeof n.value === 'number';
  const MATH = { '+': '더하기', '-': '빼기', '*': '곱하기', '/': '나누기' }, PREC = { '+': 1, '-': 1, '*': 2, '/': 2, '%': 2, '**': 3 }, COMPARE = /^([<>]=?|[!=]==?)$/;
  /* 조건을 쓰임에 따라 여섯 꼴로 말한다 */
  const FORM = ['면', '동안', '지', '고', '거나', '것만'];
  const WORD = {
    '>': ['크면', '큰 동안', '큰지', '크고', '크거나', '큰'], '<': ['작으면', '작은 동안', '작은지', '작고', '작거나', '작은'],
    '>=': ['이상이면', '이상인 동안', '이상인지', '이상이고', '이상이거나', '이상인'], '<=': ['이하이면', '이하인 동안', '이하인지', '이하이고', '이하이거나', '이하인'],
    '===': ['같으면', '같은 동안', '같은지', '같고', '같거나', '같은'], '!==': ['다르면', '다른 동안', '다른지', '다르고', '다르거나', '다른'],
    있: ['있으면', '있는 동안', '있는지', '있고', '있거나', '있는'], 없: ['없으면', '없는 동안', '없는지', '없고', '없거나', '없는'],
    빈: ['비었으면', '빈 동안', '비었는지', '비었고', '비었거나', '빈'], 찬: ['비어 있지 않으면', '비어 있지 않은 동안', '비어 있지 않은지', '비어 있지 않고', '비어 있지 않거나', '비어 있지 않은'],
    참: ['true면', 'true인 동안', 'true인지', 'true이고', 'true이거나', 'true인'], 거짓: ['false면', 'false인 동안', 'false인지', 'false이고', 'false이거나', 'false인'],
    딱: ['딱 나누어지면', '딱 나누어지는 동안', '딱 나누어지는지', '딱 나누어지고', '딱 나누어지거나', '딱 나누어지는'], 안딱: ['딱 나누어지지 않으면', '딱 나누어지지 않는 동안', '딱 나누어지지 않는지', '딱 나누어지지 않고', '딱 나누어지지 않거나', '딱 나누어지지 않는'],
    받음: ['잘 왔으면', '잘 온 동안', '잘 왔는지', '잘 왔고', '잘 왔거나', '잘 온'], 못받음: ['제대로 오지 않았으면', '제대로 오지 않은 동안', '제대로 오지 않았는지', '제대로 오지 않았고', '제대로 오지 않았거나', '제대로 오지 않은']
  };
  const EVENT = { click: ['을', '를', '누르면'], input: ['에', '에', '글자를 칠 때마다'], keydown: ['에서', '에서', '키를 누르면'], keyup: ['에서', '에서', '키를 눌렀다 떼면'], change: ['을', '를', '바꾸면'], submit: ['을', '를', '보내면'], mouseenter: ['에', '에', '마우스를 올리면'], mouseover: ['에', '에', '마우스를 올리면'], mouseleave: ['에서', '에서', '마우스가 벗어나면'] };
  const STYLE = { color: '글자색', background: '배경색', backgroundColor: '배경색', fontSize: '글자 크기', fontWeight: '글자 굵기', opacity: '진하기', display: '보이는 방식' };
  const PLACE = ['첫 번째', '두 번째', '세 번째', '네 번째', '다섯 번째'];

  function js(src) {
    const rows = new Map(), notes = [], kind = {}, lines = src.split('\n'), put = (at, text) => { if (text) rows.set(at, rows.has(at) ? rows.get(at) + ' ' + text : text); };
    let tree; try { tree = acorn.parse(src, { ecmaVersion: 'latest', locations: true, allowAwaitOutsideFunction: true, allowReturnOutsideFunction: true, onComment: notes }); } catch (e) { return broken(lines, e); }
    const code = n => src.slice(n.start, n.end), isFn = n => n && /^(Arrow)?Function/.test(n.type), list = a => a.map(E).join(', '), many = n => n.loc.end.line > n.loc.start.line;
    (function walk(n) {
      if (!n || typeof n.type !== 'string') return;
      if (n.type === 'VariableDeclarator' && n.init && n.id.type === 'Identifier') kind[n.id.name] = isFn(n.init) ? 'fn' : n.init.type === 'ArrayExpression' ? 'arr' : isText(n.init) ? 'text' : '';
      if (n.type === 'FunctionDeclaration') kind[n.id.name] = 'fn';
      if (isFn(n)) n.params.forEach(p => { if (p.type === 'Identifier') kind[p.name] = 'param'; });
      for (const k in n) if (k !== 'loc') [].concat(n[k]).forEach(v => v && typeof v === 'object' && walk(v));
    })(tree);

    function isText(n) { return n.type === 'TemplateLiteral' || (n.type === 'Literal' && typeof n.value === 'string') || (n.type === 'Identifier' && kind[n.name] === 'text') || (n.type === 'MemberExpression' && !n.computed && /^(textContent|value|innerHTML)$/.test(n.property.name)) || (n.type === 'BinaryExpression' && n.operator === '+' && (isText(n.left) || isText(n.right))); }
    const isMath = n => n.type === 'BinaryExpression' && n.operator in PREC && !isText(n);
    const isCall = (n, obj, name) => n.type === 'CallExpression' && n.callee.type === 'MemberExpression' && (!obj || code(n.callee.object) === obj) && n.callee.property.name === name;
    /* Math.floor(Math.random() * n) 을 알아본다 */
    const dice = n => { if (!isCall(n, 'Math', 'floor')) return null; const a = n.arguments[0]; return a && a.type === 'BinaryExpression' && a.operator === '*' ? isCall(a.left, 'Math', 'random') ? a.right : isCall(a.right, 'Math', 'random') ? a.left : null : null; };
    const lengthOf = n => n.type === 'MemberExpression' && n.property.name === 'length' ? n.object : null;

    /* 값을 이름처럼 말한다 */
    function E(n) {
      switch (n.type) {
        case 'Literal': return n.regex ? C(n.raw) : typeof n.value === 'string' ? Q(n.value) : n.value === null || typeof n.value === 'boolean' ? C(n.raw) : n.raw;
        case 'TemplateLiteral': { const t = n.quasis.map((q, i) => q.value.cooked + (i < n.expressions.length ? C(code(n.expressions[i])) : '')).join(''); return Q(t); }
        case 'Identifier': return C(n.name);
        case 'UnaryExpression': return n.operator === '-' ? '-' + E(n.argument) : n.operator === '!' ? cond(n, '지') : C(code(n));
        case 'BinaryExpression': {
          if (COMPARE.test(n.operator)) return cond(n, '지');
          if (n.operator === '+' && isText(n)) { const parts = []; (function flat(m) { if (m.type === 'BinaryExpression' && m.operator === '+' && isText(m)) { flat(m.left); flat(m.right); } else parts.push(E(m)); })(n); return J(parts.join(', '), '을', '를') + ' 차례로 이어 붙인 글자'; }
          const side = (m, right) => m.type === 'CallExpression' && m.callee.type === 'Identifier' ? `(${E(m)})` : m.type === 'BinaryExpression' && m.operator in PREC && (m.operator === '%' || PREC[m.operator] < PREC[n.operator] || (right && PREC[m.operator] === PREC[n.operator])) ? `(${E(m)})` : E(m);
          if (n.operator === '+' && num(n.right) && dice(n.left) && num(dice(n.left))) return `${n.right.value}부터 ${dice(n.left).value + n.right.value - 1}까지 중 아무 수`;
          if (n.operator === '%') return `${J(side(n.left), '을', '를')} ${ro(side(n.right))} 나누고 남은 수`;
          return MATH[n.operator] ? `${side(n.left)} ${MATH[n.operator]} ${side(n.right, true)}` : C(code(n));
        }
        case 'LogicalExpression': return n.operator !== '&&' && /^(Literal|ArrayExpression|ObjectExpression)$/.test(n.right.type) && typeof n.right.value !== 'boolean' ? `${E(n.left)}(없으면 ${E(n.right)})` : cond(n, '지');
        case 'ConditionalExpression': return `${cond(n.test, '면')} ${E(n.consequent)}, 아니면 ${E(n.alternate)}`;
        case 'MemberExpression': return member(n);
        case 'CallExpression': return call(n);
        case 'AwaitExpression': return E(n.argument);
        case 'NewExpression': return n.callee.name === 'Date' && !n.arguments.length ? '지금 시각' : n.callee.name === 'Error' && n.arguments[0] ? E(n.arguments[0]) : C(code(n));
        case 'ArrayExpression': { const a = n.elements.filter(Boolean); return !a.length ? '빈 배열' : a.length > 6 ? `${list(a.slice(0, 3))} 같은 것 ${a.length}개가 차례로 든 배열` : `${J(list(a), '이', '가')} 차례로 든 배열`; }
        case 'ObjectExpression': return n.properties.length ? `${n.properties.map(p => p.key && p.value ? `${J(p.key.name || p.key.value, '은', '는')} ${isFn(p.value) ? '함수' : E(p.value)}` : C(code(p))).join(', ')}인 객체` : '빈 객체';
        case 'SpreadElement': return `${E(n.argument)}에 든 것 모두`;
        default: return isFn(n) ? '할 일 묶음(함수)' : C(code(n));
      }
    }
    /* 계산하거나 물어본 결과까지 말한다: ‘3 더하기 4를 계산한 답’ */
    function N(n) {
      if (n.type === 'AwaitExpression') return N(n.argument);
      if (isMath(n) && !(n.operator === '+' && dice(n.left))) return n.operator === '%' ? E(n) : J(E(n), '을', '를') + ' 계산한 답';
      if ((n.type === 'BinaryExpression' && COMPARE.test(n.operator)) || (n.type === 'UnaryExpression' && n.operator === '!') || (n.type === 'LogicalExpression' && /^[^(]*지$/.test(E(n))) || isCall(n, '', 'includes')) return cond(n, '지') + ' 물어본 답';
      if (n.type === 'Identifier' && n.name !== 'undefined' && kind[n.name] !== 'fn') return C(n.name) + (kind[n.name] === 'param' ? '에 들어온 것' : '에 든 것');
      return E(n);
    }
    function member(n) {
      const o = n.object, p = n.property, at = E(o);
      if (n.computed) {
        const r = dice(p), l = p.type === 'BinaryExpression' && p.operator === '-' && num(p.right) && p.right.value === 1 && lengthOf(p.left);
        return r ? `${at}에서 아무거나 하나` : l && code(l) === code(o) ? `${at}의 마지막 칸` : num(p) ? `${at}의 ${p.value}번 칸${PLACE[p.value] ? `(${PLACE[p.value]})` : ''}` : `${at}의 ${E(p)}번 칸`;
      }
      if (code(n) === 'document.body') return '페이지 몸통';
      if (p.name === 'length') return o.type === 'MemberExpression' && o.property.name === 'value' ? `${E(o.object)} 칸에 쓴 글자 수` : `${at}의 ${o.type === 'Identifier' && kind[o.name] === 'text' ? '글자 수' : '개수'}`;
      return p.name === 'value' ? `${at} 칸에 쓴 글자` : p.name === 'textContent' ? `${at}에 보이는 글자` : `${at}의 ${p.name}`;
    }
    const names = f => J(f.params.map(p => C(code(p))).join(', '), '이라', '라');
    function call(n) {
      const f = n.callee, a = n.arguments, x = a[0];
      if (f.type === 'Identifier') {
        if (x && f.name === 'Number') return J(E(x), '을', '를') + ' 숫자로 바꾼 값'; if (x && f.name === 'String') return J(E(x), '을', '를') + ' 글자로 바꾼 값';
        if (x && f.name === 'fetch') return E(x) + '에 부탁해서 받은 답장'; if (/^set(Timeout|Interval)$/.test(f.name)) return '타이머';
        return a.length ? `${C(f.name)}에 ${J(list(a), '을', '를')} 넣고 돌려받은 답` : `${J(C(f.name), '을', '를')} 불러서 돌려받은 답`;
      }
      if (f.type !== 'MemberExpression' || f.computed) return C(code(n));
      const o = code(f.object), at = () => E(f.object), m = f.property.name, d = dice(n);
      if (o === 'Math') {
        if (d) return lengthOf(d) ? `${E(lengthOf(d))}의 칸 번호 중 아무거나 하나` : num(d) ? `0부터 ${d.value - 1}까지 중 아무 수` : `0부터 ${E(d)} 바로 앞까지 중 아무 수`;
        const w = { floor: '에서 소수점 아래를 버린 수', ceil: '의 소수점을 올린 수', round: '의 소수점을 반올림한 수', abs: '에서 빼기 표시를 뗀 수', max: ' 중 가장 큰 수', min: ' 중 가장 작은 수' }[m];
        return m === 'random' ? '0과 1 사이의 아무 수' : w ? (isMath(x) ? `(${E(x)})` : list(a)) + w : C(code(n));
      }
      if (o === 'document') { if (/^querySelector(All)?$/.test(m) && x) return `화면에서 찾은 ${m.endsWith('All') ? '모든 ' : ''}${C(x.value ?? code(x))}`; if (m === 'createElement' && x) return `새 ${C(`<${x.value}>`)} 태그`; }
      if (o === 'JSON' && x) return J(E(x), '을', '를') + (m === 'parse' ? ' 다시 데이터로 푼 것' : ' 글자로 바꾼 것');
      if (o === 'localStorage' && m === 'getItem' && x) return `수첩(localStorage)에 적어 둔 ${E(x)}`;
      if (m === 'json') return `답장 ${at()}에 든 데이터`; if (m === 'shift') return `${at()} 맨 앞에서 꺼낸 것`; if (m === 'pop') return `${at()} 맨 뒤에서 꺼낸 것`;
      if (m === 'trim') return `${at()}에서 앞뒤 빈칸을 뗀 것`; if (m === 'includes' || m === 'contains') return cond(n, '지');
      if (m === 'map' || m === 'filter') return (/^(map|filter)$/.test((f.object.callee || {}).property?.name || '') ? `${at()}에서` : `${at()}에 든 것을`) + sift(m, x);
      if (m === 'join' && x) return `${J(at(), '을', '를')} ${E(x)}로 이어 붙인 글자`; if (m === 'toFixed' && x) return `${at()}의 소수점 아래 ${E(x)}자리까지`;
      return `${at()}에 ${J(C(`.${m}(${a.map(code).join(', ')})`), '을', '를')} 쓴 답`;
    }
    const sift = (m, f) => !isFn(f) || f.body.type === 'BlockStatement' ? (m === 'map' ? ' 하나씩 바꿔 모은 새 배열' : ' 하나씩 보고 고른 새 배열') : ` 하나씩 ${names(f)} 부르고, ` + (m === 'map' ? `${ro(N(f.body).replace(/에 들어온 것$/, ''))} 바꿔 모은 새 배열` : `${cond(f.body, '것만')} 것만 고른 새 배열`);

    function cond(n, form) {
      const w = k => WORD[k][FORM.indexOf(form)], sub = t => J(t, '이', '가');
      if (n.type === 'LogicalExpression') { const side = (m, g) => m.type === 'LogicalExpression' && m.operator !== n.operator ? `(${cond(m, g)})` : cond(m, g); return n.operator === '&&' ? `${side(n.left, '고')}, ${side(n.right, form)}` : `${side(n.left, '거나')} ${side(n.right, form)}`; }
      if (n.type === 'AssignmentExpression') return `${C(code(n.left))}에 ${J(E(n.right), '을', '를')} 넣은 값이 ${w('참')}`;
      const not = n.type === 'UnaryExpression' && n.operator === '!', v = not ? n.argument : n;
      if (isCall(v, '', 'includes')) return `${E(v.callee.object)} 안에 ${sub(E(v.arguments[0]))} ${w(not ? '없' : '있')}`;
      if (isCall(v, '', 'contains')) return `${E(v.callee.object.object || v.callee.object)}에 ${C(v.arguments[0].value)} 이름표가 ${w(not ? '없' : '있')}`;
      if (v.type === 'MemberExpression' && v.property.name === 'ok') return `답장이 ${w(not ? '못받음' : '받음')}`;
      if (not) return v.type === 'LogicalExpression' || (v.type === 'BinaryExpression' && COMPARE.test(v.operator)) ? `(${cond(v, '지')}) 물어본 답이 ${w('거짓')}` : `${sub(E(v))} ${w('거짓')}`;
      if (n.type !== 'BinaryExpression' || !COMPARE.test(n.operator)) return `${sub(E(n))} ${w('참')}`;
      const op = n.operator.length === 2 && /[!=]=/.test(n.operator) ? n.operator + '=' : n.operator, l = n.left, r = n.right;
      if (l.type === 'BinaryExpression' && l.operator === '%' && /=$/.test(op) && op.length === 3 && num(r)) { const by = `${sub(E(l.left))} ${ro(E(l.right))} `; if (r.value === 0) return by + w(op === '===' ? '딱' : '안딱'); if (op === '===') return `${J(E(l.left), '을', '를')} ${ro(E(l.right))} 나누고 ${r.value}이 남${{ 면: '으면', 동안: '는 동안', 지: '는지', 고: '고', 거나: '거나', 것만: '는' }[form]}`.replace(/([24579])이 남/, '$1가 남'); }
      if (r.type === 'Literal' && r.value === '' && op.length === 3) return `${sub(E(l).replace(/에 쓴 글자$|에서 앞뒤 빈칸을 뗀 것$/, ''))} ${w(op === '===' ? '빈' : '찬')}`;
      if (r.type === 'Literal' && typeof r.value === 'boolean' && op === '===') return `${sub(E(l))} ${w(r.value ? '참' : '거짓')}`;
      if (isCall(l, 'Math', 'random') && op === '<' && num(r)) return `0과 1 사이의 아무 수가 ${r.raw}보다 ${w('<')}${form === '면' ? `(100번에 ${Math.round(r.value * 100)}번쯤)` : ''}`;
      return `${sub(E(l))} ${op.length === 3 ? J(E(r), '과', '와') : op.length === 2 ? E(r) : E(r) + '보다'} ${w(op)}`;
    }

    /* 맡겨 두는 일(콜백). 안쪽 줄은 따로 읽는다 */
    const body = (f, end) => { if (f.body.type !== 'BlockStatement') { const t = T(f.body); return t; } f.body.body.forEach(S); if (many(f.body)) put(f.body.loc.end.line, end); return ''; };
    const secs = n => num(n) ? n.value % 100 || n.value < 100 ? `${n.value / 1000}초` : `${n.value / 1000}초` : `${E(n)}만큼의 시간`;
    /* 값을 쓰지 않고 시키기만 하는 줄 */
    function T(n) {
      if (n.type === 'AwaitExpression') return T(n.argument).replace(/요\.$/, '요. 끝날 때까지 기다려요.');
      if (n.type === 'AssignmentExpression') return assign(n);
      if (n.type === 'UpdateExpression') return `${J(n.argument.type === 'Identifier' ? C(n.argument.name) : E(n.argument), '을', '를')} 1 ${n.operator === '++' ? '늘려요' : '줄여요'}.`;
      if (n.type === 'Identifier') return kind[n.name] === 'fn' ? `${C(n.name)}이라는 이름만 말하고 끝나요. 괄호 ( )가 없어서 아무 일도 하지 않아요.` : `${C(n.name)}만 적혀 있어서 아무 일도 하지 않아요.`;
      if (n.type !== 'CallExpression') return `${J(N(n), '을', '를')} 구하기만 하고 쓰지는 않아요.`;
      const f = n.callee, a = n.arguments, x = a[0];
      if (f.type === 'Identifier') {
        const k = f.name;
        if (/^set(Timeout|Interval)$/.test(k) && x) { const when = a[1] ? secs(a[1]) : '잠깐', say = k === 'setTimeout' ? `${when} 뒤에 할 일을 맡겨 둬요.` : `${when}마다 되풀이할 일을 맡겨 둬요.`; if (!isFn(x)) return x.type === 'Identifier' ? `${when} ${k === 'setTimeout' ? '뒤에' : '마다'} ${J(C(x.name), '을', '를')} 부르라고 맡겨 둬요.` : say; const t = body(x, '맡긴 일은 여기까지예요.'); return t ? say.replace('둬요.', '둬요: ') + t : say; }
        if (/^clear(Timeout|Interval)$/.test(k) && x) return `${C(code(x))} 타이머를 멈춰요.`;
        if (k === 'play' && x && !kind.play) return `${E(x)} 소리를 내요.`; if (k === 'alert') return `${J(list(a), '을', '를')} 알림 창으로 보여 줘요.`;
        return a.length ? `${J(C(k), '을', '를')} 불러요. ${J(list(a), '을', '를')} 넣어요.` : `${J(C(k), '을', '를')} 불러요. 안에 적어 둔 일을 차례로 해요.`;
      }
      if (f.type !== 'MemberExpression' || f.computed) return `${J(C(code(f)), '을', '를')} 불러요.`;
      const o = code(f.object), at = () => E(f.object), m = f.property.name;
      if (o === 'console') return !a.length ? '빈 줄을 화면에 보여 줘요.' : a.length > 1 ? `${J(list(a), '을', '를')} 나란히 화면에 보여 줘요.` : `${J(N(x), '을', '를')} 화면에 보여 줘요.`;
      if (m === 'addEventListener' && x) { const [p, q, w] = EVENT[x.value] || ['에서', '에서', `${x.value} 일이 생기면`], who = J(at(), p, q), g = a[1]; if (!g) return `${who} ${w} 할 일을 맡기려고 해요.`; if (!isFn(g)) return g.type === 'Identifier' ? `${who} ${w} ${J(C(g.name), '을', '를')} 부르라고 맡겨 둬요.` : g.type === 'CallExpression' ? `${J(C(code(g.callee)), '을', '를')} 지금 바로 불러 버려요. 괄호가 붙어 있어서 맡기는 게 아니에요.` : `${who} ${w} 할 일을 맡겨 둬요.`; const t = body(g, '맡긴 일은 여기까지예요.'); return t ? `${who} ${w} 할 일을 맡겨 둬요: ${t}` : `${who} ${w} 할 일을 맡겨 둬요. 안에 적은 일은 그때 해요.`; }
      if (m === 'forEach' && isFn(x)) { const t = body(x, '되풀이할 일은 여기까지예요.'); return `${at()}에 든 것을 하나씩 꺼내 ${J(C(code(x.params[0] || x)), '이라고', '라고')} 부르며 되풀이해요.${t ? ' ' + t : ''}`; }
      if (/^(push|unshift)$/.test(m)) return `${at()} 맨 ${m === 'push' ? '뒤' : '앞'}에 ${J(a.map(N).join(', '), '을', '를')} 넣어요.`; if (/^(shift|pop)$/.test(m)) return `${at()} 맨 ${m === 'pop' ? '뒤' : '앞'}에서 하나를 꺼내요.`;
      if (f.object.type === 'MemberExpression' && f.object.property.name === 'classList' && x) { const who = E(f.object.object), t = C(x.value ?? code(x)); return m === 'add' ? `${who}에 ${t} 이름표를 붙여요.` : m === 'remove' ? `${who}에서 ${t} 이름표를 떼요.` : a[1] ? `${cond(a[1], '면')} ${who}에 ${t} 이름표를 붙이고, 아니면 떼요.` : `${who}에 ${t} 이름표가 있으면 떼고, 없으면 붙여요.`; }
      if (/^(append|appendChild|prepend)$/.test(m)) return `${at()} 안에 ${J(list(a), '을', '를')} 붙여요.${/^\[\[/.test(at()) ? '' : ' 이제 화면에 보여요.'}`; if (m === 'remove' && !a.length) return `${J(at(), '을', '를')} 화면에서 지워요.`;
      if (o === 'localStorage') return m === 'setItem' && a[1] ? `수첩(localStorage)에 ${J(E(x), '이라는', '라는')} 이름으로 ${J(N(a[1]), '을', '를')} 적어 둬요.` : m === 'removeItem' && x ? `수첩(localStorage)에서 ${J(E(x), '을', '를')} 지워요.` : '수첩(localStorage)을 비워요.';
      if (m === 'sort') return `${J(at(), '을', '를')} ${x && /Math\.random/.test(code(x)) ? '아무렇게나 섞어요' : '순서대로 줄 세워요'}.`; if (m === 'preventDefault') return '브라우저가 원래 하던 일을 막아요.'; if (m === 'focus') return `${at()}에 커서를 놓아요.`;
      if (/^(map|filter)$/.test(m)) return `${J(call(n), '을', '를')} 만들어요. 담아 두지 않으면 사라져요.`;
      return `${at()}에 ${J(C(`.${m}()`), '을', '를')} 시켜요.`;
    }
    function assign(n) {
      const l = n.left, r = n.right, op = n.operator, v = N(r), obj = (t = v) => J(t, '을', '를');
      const grow = (who, whoTo) => op === '+=' ? isText(r) || isText(l) ? `${who} 뒤에 ${obj(E(r))} 이어 붙여요.` : num(r) ? `${whoTo} ${r.raw}만큼 늘려요.` : `${who}에 ${obj()} 더해요.` : op === '-=' ? num(r) ? `${whoTo} ${r.raw}만큼 줄여요.` : `${who}에서 ${obj()} 빼요.` : op === '*=' ? num(r) ? `${whoTo} ${r.raw}배로 만들어요.` : `${who}에 ${obj()} 곱해요.` : op === '/=' ? `${whoTo} ${ro(E(r))} 나눠요.` : `${C(code(n))}${World.josa(code(n), '을', '를')} 해요.`;
      if (l.type !== 'MemberExpression') { const who = C(code(l)); if (op !== '=') return grow(who, J(who, '을', '를')); if (isFn(r)) { body(r, '함수는 여기까지예요.'); return `${who}에 함수를 넣어요.`; } if (r.type === 'UnaryExpression' && r.operator === '!' && code(r.argument) === code(l)) return `${J(who, '을', '를')} 반대로 뒤집어요. true면 false로, false면 true로요.`; return `${obj()} ${who}에 ${new RegExp(`\\b${code(l).replace(/\$/g, '\\$')}\\b`).test(code(r)) ? '다시 ' : ''}넣어요.`; }
      const at = E(l.object), p = l.computed ? '' : l.property.name; if (op !== '=') return grow(member(l), J(member(l), '을', '를'));
      const empty = r.type === 'Literal' && r.value === '';
      if (p === 'textContent') return empty ? `${at}에 보이는 글자를 지워요.` : `${at}에 보이는 글자를 ${ro(v)} 바꿔요.`; if (p === 'innerHTML') return empty ? `${at} 안을 깨끗이 비워요.` : `${at} 안을 ${ro(v)} 바꿔요.`; if (p === 'value') return empty ? `${at} 칸을 비워요.` : `${at} 칸에 ${obj()} 써 넣어요.`;
      if (l.object.type === 'MemberExpression' && l.object.property.name === 'style') return `${E(l.object.object)}의 ${J(STYLE[p] || p, '을', '를')} ${ro(v)} 바꿔요.`;
      if (p === 'disabled' && typeof r.value === 'boolean') return `${J(at, '을', '를')} 누를 수 ${r.value ? '없게' : '있게'} 해요.`; if (p === 'hidden' && typeof r.value === 'boolean') return `${J(at, '을', '를')} ${r.value ? '숨겨요' : '다시 보여 줘요'}.`; if (/^(src|alt|href|className|id|type|placeholder)$/.test(p)) return `${at}의 ${J(p, '을', '를')} ${ro(v)} 정해요.`;
      return `${l.computed ? member(l) : `${at}의 ${p} 칸`}에 ${obj()} 넣어요.`;
    }
    const inside = (b, end) => { if (b.type === 'BlockStatement') { b.body.forEach(S); if (many(b) && end) put(b.loc.end.line, end); } else S(b); };
    /* 여러 줄에 걸친 배열과 객체는 칸마다 읽는다 */
    function spread(n) {
      if (n.type === 'ArrayExpression') n.elements.forEach(e => { if (!e) return; if (/^(Array|Object)Expression$/.test(e.type) && many(e)) { put(e.loc.start.line, '한 칸이 여기서 시작해요.'); spread(e); } else put(e.loc.start.line, `${J(E(e), '이', '가')} 한 칸이에요.`); });
      else n.properties.forEach(p => { if (!p.key || !p.value) return; const k = p.key.name || p.key.value; if (isFn(p.value)) { put(p.loc.start.line, `${C(k)} 칸에 함수를 넣어요.`); body(p.value, '함수는 여기까지예요.'); } else put(p.loc.start.line, `${C(k)} 칸에 ${J(N(p.value), '을', '를')} 넣어요.`); });
      put(n.loc.end.line, n.type === 'ArrayExpression' ? '배열은 여기까지예요.' : '객체는 여기까지예요.');
    }
    const made = (name, f, at) => {
      const ps = f.params.map(p => C(code(p))), head = `${f.async ? '기다릴 줄 아는 ' : ''}함수 ${J(C(name), '을', '를')} 만들어요.`;
      if (f.body.type !== 'BlockStatement') { const use = /^(Call|Assignment|Update)Expression$/.test(f.body.type) && !isCall(f.body, '', 'map') && !isCall(f.body, '', 'filter') && !(f.body.type === 'CallExpression' && kind[f.body.callee.name] === 'fn'), say = use ? T(f.body).replace(/\.$/, '') + '.' : `${J(N(f.body).replace(/에 들어온 것$/, ''), '이', '가')} 나와요.`; put(at, `${head} ${ps.length ? J(ps.join(', '), '을', '를') + ' 넣으면' : '부르면'} ${say}`); return; }
      put(at, `${head} ${ps.length ? `부를 때 넣은 값이 ${ps.join(', ')}에 들어와요.` : '안에 적은 일은 부를 때 해요.'}`); inside(f.body, `${C(name)} 함수는 여기까지예요.`);
    };
    function turns(n) {
      const d = n.init && n.init.declarations && n.init.declarations[0], t = n.test, u = n.update; if (!d || !d.init || !t || !u || t.type !== 'BinaryExpression' || !num(d.init) || !num(t.right) || code(t.left) !== d.id.name) return 0;
      const by = u.type === 'UpdateExpression' ? (u.operator === '++' ? 1 : -1) : num(u.right || {}) ? { '+=': 1, '-=': -1 }[u.operator] * u.right.value : 0, ok = { '<': (a, b) => a < b, '<=': (a, b) => a <= b, '>': (a, b) => a > b, '>=': (a, b) => a >= b }[t.operator]; if (!by || !ok) return 0;
      let i = d.init.value, k = 0; while (ok(i, t.right.value) && k < 1001) { i += by; k++; } return k > 1000 ? 0 : k;
    }
    function S(n) {
      const at = n.loc.start.line;
      switch (n.type) {
        case 'ExpressionStatement': { const k = put.length, t = T(n.expression); void k; const was = rows.get(at); if (was && many(n) && /맡/.test(t)) rows.set(at, t); else put(at, t); return; }
        case 'VariableDeclaration': n.declarations.forEach(d => {
          const i = d.init, x = d.id.type === 'Identifier' ? d.id.name : code(d.id), w = i && i.type === 'AwaitExpression' ? i.argument : null, lock = n.kind === 'const' ? '넣고 잠가요' : '넣어요';
          if (!i) put(at, `빈 상자 ${J(C(x), '을', '를')} 만들어요.`);
          else if (isFn(i)) made(x, i, at);
          else if (isCall(i, 'document', 'querySelector') && i.arguments[0]) put(at, `화면에서 ${J(C(i.arguments[0].value ?? code(i.arguments[0])), '을', '를')} 찾아 ${J(C(x), '이라고', '라고')} 불러요.`);
          else if (isCall(i, 'document', 'createElement')) put(at, `${J(E(i), '을', '를')} 만들어 ${J(C(x), '이라고', '라고')} 불러요. 아직 화면에는 없어요.`);
          else if (i.type === 'CallExpression' && /^set(Timeout|Interval)$/.test(i.callee.name || '')) put(at, `${T(i)} 이 타이머를 ${J(C(x), '이라고', '라고')} 불러요.`);
          else if (w && w.type === 'CallExpression' && w.callee.name === 'fetch') put(at, `${E(w.arguments[0])}에 데이터를 달라고 부탁해요. 답장이 올 때까지 기다려서 ${C(x)}에 담아요.`);
          else if (w && isCall(w, '', 'json')) put(at, `답장을 열어요. 안에 든 데이터를 ${C(x)}에 담아요.`);
          else if (/^(Array|Object)Expression$/.test(i.type) && many(i)) { put(at, `상자 ${J(C(x), '을', '를')} 만들어 ${i.type[0] === 'A' ? '배열을' : '객체를'} ${lock}. 칸에는 아래 것들이 들어가요.`); spread(i); }
          else if (many(i) && i.type === 'CallExpression') { const chain = []; let c = i; while (c.type === 'CallExpression' && c.callee.type === 'MemberExpression') { chain.unshift(c); c = c.callee.object; } put(at, `상자 ${J(C(x), '을', '를')} 만들어요. ${E(c)}에서 시작해서 아래 일을 차례로 한 것이 들어가요.`); chain.forEach(k => { const m = k.callee.property; if (m.loc.start.line !== at) put(m.loc.start.line, /^(map|filter)$/.test(m.name) ? sift(m.name, k.arguments[0]).trim() + '을 만들어요.' : `${C('.' + m.name)}${World.josa(m.name, '을', '를')} 해요.`); }); }
          else put(at, `상자 ${J(C(x), '을', '를')} 만들어 ${J(N(i), '을', '를')} ${lock}.`);
        }); return;
        case 'FunctionDeclaration': made(n.id.name, n, at); return;
        case 'ReturnStatement': { if (!n.argument) { put(at, '여기서 함수를 끝내요.'); return; } const v = N(n.argument); put(at, /답$/.test(v) ? `${J(v, '을', '를')} 내보내요.` : `${J(v, '을', '를')} 답으로 내보내요.`); return; }
        case 'IfStatement': {
          let m = n, line = at, first = true;
          for (;;) {
            const block = m.consequent.type === 'BlockStatement', say = `${first ? '만약' : '아니고 만약'} ${cond(m.test, '면')}`; put(line, block ? `${say} 안의 일을 해요.` : `${say}:`);
            const alt = m.alternate; inside(m.consequent, alt ? '' : '‘만약’은 여기까지예요.'); if (!alt) return;
            const next = src.slice(m.consequent.end, alt.start), gap = next.indexOf('else'), eline = src.slice(0, m.consequent.end + gap).split('\n').length;
            if (alt.type === 'IfStatement') { m = alt; line = eline; first = false; continue; }
            put(eline, alt.type === 'BlockStatement' ? '모두 아니면 안의 일을 해요.'.replace('모두 ', first ? '' : '모두 ') : '아니면:'); inside(alt, '‘만약’은 여기까지예요.'); return;
          }
        }
        case 'ForStatement': {
          const d = n.init && n.init.declarations && n.init.declarations[0], i = d ? d.id.name : n.init ? code(n.init.left || n.init) : '', u = n.update, by = !u ? '' : u.type === 'UpdateExpression' ? `1씩 ${u.operator === '++' ? '늘리면서' : '줄이면서'}` : u.type === 'AssignmentExpression' && /^[+-]=$/.test(u.operator) ? `${E(u.right)}씩 ${u.operator === '+=' ? '늘리면서' : '줄이면서'}` : `${C(code(u))} 하면서`, k = turns(n);
          put(at, `${d && d.init ? `${J(C(i), '을', '를')} ${E(d.init)}부터 ` : ''}${by}${n.test ? `, ${cond(n.test, '동안')}` : ''} 안의 일을 되풀이해요.${k ? ` 모두 ${k}번이에요.` : ''}`); inside(n.body, '되풀이할 일은 여기까지예요.'); return;
        }
        case 'ForOfStatement': put(at, `${J(E(n.right), '에', '에')} 든 것을 앞에서부터 하나씩 꺼내, ${J(C(n.left.declarations ? code(n.left.declarations[0].id) : code(n.left)), '이라고', '라고')} 부르며 되풀이해요.`); inside(n.body, '되풀이할 일은 여기까지예요.'); return;
        case 'ForInStatement': put(at, `${E(n.right)}의 칸 이름을 하나씩 꺼내며 되풀이해요.`); inside(n.body, '되풀이할 일은 여기까지예요.'); return;
        case 'WhileStatement': put(at, n.test.type === 'Literal' ? '그만두라고 할 때까지 안의 일을 계속 되풀이해요.' : `${cond(n.test, '동안')} 안의 일을 되풀이해요.`); inside(n.body, '되풀이할 일은 여기까지예요.'); return;
        case 'DoWhileStatement': put(at, '안의 일을 일단 한 번 해요.'); inside(n.body, `${cond(n.test, '동안')} 다시 되풀이해요.`); return;
        case 'BreakStatement': put(at, '반복을 여기서 그만둬요.'); return;
        case 'ContinueStatement': put(at, '이번 바퀴는 여기까지만 하고 다음 바퀴로 가요.'); return;
        case 'TryStatement': put(at, '안의 일을 한번 해 봐요.'); inside(n.block, n.handler ? '' : '여기까지예요.'); if (n.handler) { put(n.handler.loc.start.line, `하다가 안 되면 여기로 와요.${n.handler.param ? ` 무슨 일이었는지는 ${C(code(n.handler.param))}에 들어와요.` : ''}`); inside(n.handler.body, '안 될 때 할 일은 여기까지예요.'); } if (n.finalizer) inside(n.finalizer, '여기까지예요.'); return;
        case 'ThrowStatement': put(at, `${J(E(n.argument), '이라고', '라고')} 알리고, 하던 일을 멈춰서 catch로 가요.`); return;
        case 'BlockStatement': inside(n, '여기까지가 한 묶음이에요.'); return;
        case 'EmptyStatement': return;
        default: put(at, '');
      }
    }
    tree.body.forEach(S);
    for (const c of notes) for (let l = c.loc.start.line; l <= c.loc.end.line; l++) if (!rows.has(l) && !lines[l - 1].slice(0, l === c.loc.start.line ? c.loc.start.column : 0).trim()) put(l, '사람이 보는 메모예요. 컴퓨터는 지나쳐요.');
    return lines.map((t, i) => ({ line: i + 1, say: rows.get(i + 1) || (/^[)\]};,\s]+$/.test(t) ? '여기까지가 한 묶음이에요.' : '윗줄에서 이어져요.') })).filter((x, i) => lines[i].trim());
  }
  /* 아직 덜 쓴 코드: 혼자서도 읽히는 줄만 읽는다 */
  function broken(lines, e) {
    const at = e.loc ? e.loc.line : 0, alone = t => { for (const end of ['', '}', '})', '});', ']', '];']) try { acorn.parse(t + end, { ecmaVersion: 'latest', allowAwaitOutsideFunction: true, allowReturnOutsideFunction: true }); return js(t + end)[0]; } catch { /* 다음 꼴로 */ } return null; };
    return lines.map((t, i) => { if (!t.trim()) return null; const r = i + 1 !== at && !/^\s*[}\])]/.test(t) && alone(t); return { line: i + 1, say: r ? r.say.replace(/ 모두 \d+번이에요\.$/, '') : i + 1 === at ? '이 줄에 컴퓨터가 못 읽는 곳이 있어요.' : /^\s*[}\]);,]+\s*$/.test(t) ? '여기까지가 한 묶음이에요.' : '이 줄은 아직 읽을 수 없어요.', bad: i + 1 === at }; }).filter(Boolean);
  }

  /* ── HTML ── */
  const TAG = {
    html: ['웹페이지가 여기서 시작해요.', '웹페이지는 여기까지예요.'], head: ['여기부터 머리예요. 화면에는 안 보이는 정보를 적어요.', '머리는 여기까지예요.'], body: ['여기부터 몸통이에요. 화면에 보이는 것을 적어요.', '몸통은 여기까지예요.'],
    h1: '가장 큰 제목', h2: '두 번째로 큰 제목', h3: '세 번째로 큰 제목', h4: '작은 제목', h5: '더 작은 제목', h6: '가장 작은 제목', p: '글 한 문단', li: '목록의 한 줄', strong: '굵은 글자', b: '굵은 글자', em: '기울인 글자', span: '글자 한 조각', button: '누르는 단추', title: '브라우저 탭에 보이는 이름',
    ul: ['점이 붙는 목록이 시작돼요.', '목록은 여기까지예요.'], ol: ['번호가 붙는 목록이 시작돼요.', '목록은 여기까지예요.'], header: ['위쪽 상자예요.', '위쪽 상자는 여기까지예요.'], main: ['가운데 상자예요. 가장 중요한 내용을 넣어요.', '가운데 상자는 여기까지예요.'], footer: ['아래쪽 상자예요.', '아래쪽 상자는 여기까지예요.'],
    section: ['한 단락을 묶는 상자예요.', '이 상자는 여기까지예요.'], nav: ['길 안내를 묶는 상자예요.', '이 상자는 여기까지예요.'], div: ['여럿을 묶는 상자예요.', '이 상자는 여기까지예요.']
  };
  function html(src) {
    const out = [], open = [];
    src.split('\n').forEach((t, i) => {
      if (!t.trim()) return; const say = [], re = /<!--[\s\S]*?(?:-->|$)|<!doctype[^>]*>|<(\/?)([a-z][\w-]*)([^>]*)>|([^<]+)/gi; let m, text = '';
      const attr = s => Object.fromEntries([...s.matchAll(/([\w-]+)(?:\s*=\s*"([^"]*)")?/g)].map(a => [a[1].toLowerCase(), a[2] ?? true])), named = a => (a.id ? ` 하나뿐인 이름표(id)는 ${J(C(a.id), '이에요', '예요')}.` : '') + (a.class ? ` 함께 쓰는 이름표(class)는 ${J(C(a.class), '이에요', '예요')}.` : ''), dot = (t, more) => more && /”$/.test(t) ? t + '.' : t;
      while ((m = re.exec(t))) {
        if (/^<!--/.test(m[0])) { say.push('사람이 보는 메모예요. 화면에는 안 나와요.'); continue; } if (/^<!doctype/i.test(m[0])) { say.push('이 파일은 웹페이지라고 알려 줘요.'); continue; }
        if (m[4] !== undefined) { text = m[4].trim(); if (text && !open.length) say.push(`글자 ${J(Q(text), '이에요', '예요')}.`); else if (text && open[open.length - 1].line !== i) say.push(`글자 ${J(Q(text), '이에요', '예요')}.`); continue; }
        const tag = m[2].toLowerCase(), a = attr(m[3]), W = TAG[tag];
        if (m[1]) { const o = open.map(x => x.tag).lastIndexOf(tag), was = o >= 0 ? open[o] : null; if (o >= 0) open.length = o; if (was && was.line === i) continue; say.push(Array.isArray(W) ? W[1] : typeof W === 'string' ? `${J(W, '은', '는')} 여기까지예요.` : `${C(`<${tag}>`)} 상자는 여기까지예요.`); continue; }
        const rest = (/^([^<]*)/.exec(t.slice(re.lastIndex)) || ['', ''])[1].trim();
        if (tag === 'meta') say.push(a.charset ? '한글이 깨지지 않게 해 줘요.' : '휴대폰에서도 화면 너비에 맞게 보여 줘요.');
        else if (tag === 'link') say.push(`모양을 적은 ${C(a.href)} 파일을 이어요.`); else if (tag === 'script') { say.push(a.src ? `움직임을 적은 ${C(a.src)} 파일을 이어요.` : '여기부터 자바스크립트예요.'); if (/<\/script/i.test(t)) re.lastIndex = t.length; }
        else if (tag === 'img') say.push(`${C(a.src)} 그림을 보여 줘요.${typeof a.alt === 'string' && a.alt ? ` 그림 설명은 ${J(Q(a.alt), '이에요', '예요')}.` : ''}${named(a)}`);
        else if (tag === 'input') say.push(`${a.type === 'checkbox' ? '누르면 체크되는 네모 칸이에요.' : a.type === 'number' ? '숫자를 쓰는 칸이에요.' : '글자를 쓰는 칸이에요.'}${typeof a.placeholder === 'string' ? ` 비어 있을 때 ${J(Q(a.placeholder), '이라고', '라고')} 흐리게 보여요.` : ''}${named(a)}`);
        else if (tag === 'br') say.push('줄을 바꿔요.'); else if (tag === 'hr') say.push('가로줄을 그어요.');
        else {
          if (/^h\d$|^p$/.test(tag) && open.some(o => o.tag === tag && o.line === i)) { say.push(`${C(`<${tag}>`)}${World.josa(tag, '이', '가')} 또 열렸어요. 닫을 때는 앞에 빗금 /을 붙여요.`); continue; }
          const from = say.length;
          if (tag === 'a') say.push(`${rest ? J(Q(rest), '을', '를') : '안에 든 것을'} 누르면 ${C(a.href)}${World.final(a.href) === 2 ? '으로' : '로'} 가요.`); else if (tag === 'label') say.push(`${a.for ? `${C(a.for)} 칸의 이름이에요` : '칸의 이름이에요'}${rest ? `: ${Q(rest)}` : ''}.`.replace('”.', '”'));
          else if (tag === 'textarea') say.push(`여러 줄을 쓰는 칸이에요.${named(a)}`); else if (Array.isArray(W) && rest) say.push(dot(`${W[0].split('.')[0]}: ${Q(rest)}`, named(a)) + named(a)); else if (Array.isArray(W)) say.push(W[0] + (tag === 'html' && a.lang ? ' 우리말로 썼다고 알려 줘요.' : '') + named(a));
          else say.push(dot(W ? J(W, '이에요', '예요') + (rest ? `: ${Q(rest)}` : '.') : `${C(`<${tag}>`)} 상자예요${rest ? `: ${Q(rest)}` : '.'}`, named(a)) + named(a));
          if (!/^(textarea)$/.test(tag) || !/<\/textarea/i.test(t)) open.push({ tag, line: i, say: from });
          if (rest) re.lastIndex += /^[^<]*/.exec(t.slice(re.lastIndex))[0].length;
        }
      }
      out.push({ line: i + 1, say: say.map((t, k) => dot(t, k < say.length - 1)).join(' ') || '윗줄에서 이어져요.' });
    });
    return out;
  }

  /* ── CSS ── */
  const HUE = { white: '흰색', black: '검은색', red: '빨강', blue: '파랑', green: '초록', navy: '남색', skyblue: '하늘색', tomato: '토마토색', gold: '금색', orange: '주황', yellow: '노랑', pink: '분홍', purple: '보라', gray: '회색', grey: '회색', crimson: '진한 빨강', lavender: '연보라', ivory: '아이보리색', beige: '베이지색', teal: '청록', coral: '산호색', salmon: '연어색', brown: '갈색', lightblue: '연한 파랑', lightgreen: '연두', transparent: '투명' };
  const hue = v => HUE[v] || (/^#|^rgb/.test(v) ? C(v) : v), PROP = {
    color: v => `글자색을 ${ro(hue(v))} 해요.`, background: v => `배경색을 ${ro(hue(v))} 해요.`, 'background-color': v => `배경색을 ${ro(hue(v))} 해요.`, 'font-size': v => `글자 크기를 ${v}로 해요.`, 'text-align': v => `글자를 ${{ center: '가운데', right: '오른쪽', left: '왼쪽' }[v] || v}에 맞춰요.`, 'font-weight': v => v === 'normal' ? '글자를 보통 굵기로 해요.' : '글자를 굵게 해요.',
    padding: v => two(v, '안쪽 여백'), margin: v => /^(\S+ )?auto$|\bauto\b/.test(v) && /^\S+ auto$/.test(v) ? `왼쪽과 오른쪽에 남는 자리를 똑같이 나눠서 가운데로 보내요.${/^0/.test(v) ? '' : ` 위아래는 ${v.split(' ')[0]} 띄워요.`}` : two(v, '바깥 여백'), 'margin-top': v => `위쪽을 ${v} 띄워요.`, 'margin-bottom': v => `아래쪽을 ${v} 띄워요.`, 'margin-left': v => `왼쪽을 ${v} 띄워요.`, 'margin-right': v => `오른쪽을 ${v} 띄워요.`,
    border: v => v === 'none' ? '테두리를 없애요.' : line(v, '테두리를'), 'border-left': v => line(v, '왼쪽에 줄을'), 'border-bottom': v => line(v, '아래에 줄을'), 'border-top': v => line(v, '위에 줄을'), 'border-radius': v => v === '50%' ? '동그랗게 만들어요.' : `모서리를 ${v}만큼 둥글게 해요.`,
    width: v => `너비를 ${v === '100%' ? '꽉 차게' : v + '로'} 해요.`, height: v => `높이를 ${v}로 해요.`, 'max-width': v => `아무리 넓어도 ${v}까지만 넓어지게 해요.`, 'min-height': v => `높이를 적어도 ${v === '100vh' ? '화면만큼' : v + '는'} 되게 해요.`, display: v => v === 'flex' ? '안에 든 것들을 옆으로 나란히 세워요.' : v === 'none' ? '안 보이게 숨겨요.' : v === 'grid' ? '안에 든 것들을 바둑판처럼 놓아요.' : `보이는 방식을 ${C(v)}로 해요.`,
    gap: v => `사이를 ${v}씩 띄워요.`, 'justify-content': v => ({ center: '가운데로 모아요.', 'space-between': '양 끝에 붙이고 사이를 똑같이 벌려요.', 'space-around': '둘레를 똑같이 벌려요.', 'flex-end': '끝으로 보내요.' })[v] || `가로 자리를 ${C(v)}로 잡아요.`, 'align-items': v => v === 'center' ? '위아래로 가운데를 맞춰요.' : `세로 자리를 ${C(v)}로 잡아요.`, 'flex-wrap': v => v === 'wrap' ? '자리가 모자라면 다음 줄로 넘겨요.' : '한 줄에 모두 세워요.', 'flex-direction': v => v === 'column' ? '옆이 아니라 위아래로 쌓아요.' : '옆으로 나란히 세워요.',
    'list-style': v => v === 'none' ? '목록 앞의 점을 없애요.' : `목록 앞의 표시를 ${C(v)}로 해요.`, transition: v => `바뀔 때 ${v.replace(/^(?:\w+ )?([\d.]+)s.*/, '$1초')} 동안 부드럽게 바뀌게 해요.`, transform: v => { const y = /translateY\((-?)([\d.]+\w+)\)/.exec(v), s = /scale\(([\d.]+)\)/.exec(v); return y ? `${y[1] ? '위로' : '아래로'} ${y[2]} 옮겨요.` : s ? `크기를 ${s[1]}배로 해요.` : `${C(v)}만큼 모양을 바꿔요.`; }, opacity: v => `흐리게 보여 줘요. 진하기는 ${Math.round(v * 100)}%예요.`, 'text-decoration': v => v === 'line-through' ? '글자 가운데에 줄을 그어요.' : v === 'none' ? '밑줄을 없애요.' : '밑줄을 그어요.', cursor: v => v === 'pointer' ? '마우스를 올리면 손가락 모양이 되게 해요.' : `마우스 모양을 ${C(v)}로 해요.`, 'box-shadow': () => '뒤에 그림자를 넣어요.', 'line-height': v => `줄 사이를 ${v}배로 벌려요.`, 'font-family': v => `글꼴을 ${C(v)}로 해요.`
  };
  const two = (v, name) => { const p = v.split(/\s+/).map(x => x === 'auto' ? '남는 만큼' : x); return p.length === 2 ? `${J(name, '을', '를')} 위아래 ${p[0]}, 왼쪽과 오른쪽 ${p[1]} 줘요.` : v === '0' ? `${J(name, '을', '를')} 없애요.` : `${J(name, '을', '를')} ${v} 줘요.`; };
  const line = (v, what) => { const [w, , c] = v.split(/\s+/); return `${what} ${w} 두께의 ${c ? hue(c) : ''} 선으로 그려요.`.replace('  ', ' '); };
  const pickName = s => s.split(',').map(x => x.trim()).map(x => { const on = (/:(hover|active|focus)$/.exec(x) || [])[1], parts = x.replace(/:(hover|active|focus)$/, '').split(/\s+/).filter(p => p !== '>'); return parts.map((p, i) => i < parts.length - 1 ? C(p) + ' 안의' : on ? C(p) : p[0] === '.' ? `${C(p)} 이름표가 붙은 것` : p[0] === '#' ? C(p) : p === 'body' ? '페이지 전체' : p === '*' ? '모든 것' : `모든 ${C(p)}`).join(' ') + (on ? { hover: '에 마우스를 올린 동안', active: World.josa(parts[parts.length - 1], '을', '를') + ' 누르는 동안', focus: '에 커서가 있는 동안' }[on] : ''); });
  function css(src) {
    const out = [];
    src.split('\n').forEach((t, i) => {
      if (!t.trim()) return; const say = []; let s = t.trim();
      if (/^\/\*/.test(s)) { out.push({ line: i + 1, say: '사람이 보는 메모예요. 컴퓨터는 지나쳐요.' }); return; }
      for (let guard = 0; s && guard < 12; guard++) {
        let m;
        if ((m = /^@media[^{]*?\((max|min)-width:\s*([\d.]+\w+)\)[^{]*\{?/.exec(s))) say.push(`화면 너비가 ${m[2]} ${m[1] === 'max' ? '이하' : '이상'}일 때만 쓰는 규칙이에요.`);
        else if ((m = /^([^{}:;]+(?::[\w-]+)?[^{};:]*)\{/.exec(s))) { const names = pickName(m[1].trim()), last = names[names.length - 1]; say.push(/동안$/.test(last) ? `${last} 이렇게 꾸며요.` : `${J(names.join(', '), '을', '를')} 이렇게 꾸며요.`); }
        else if ((m = /^([\w-]+)\s*:\s*([^;}]+);?/.exec(s))) { const f = PROP[m[1]], v = m[2].trim(); say.push(f ? f(v) : `${J(C(m[1]), '을', '를')} ${C(v)}${World.final(v) === 2 ? '으로' : '로'} 정해요.`); }
        else if ((m = /^\}/.exec(s))) say.push('여기까지예요.'); else if ((m = /^[;{]/.exec(s))) { /* 혼자 남은 기호 */ } else { say.push('이 줄은 아직 읽을 수 없어요.'); break; }
        s = s.slice(m[0].length).trim();
      }
      out.push({ line: i + 1, say: say.length > 1 ? say.filter(x => x !== '여기까지예요.').join(' ') : say[0] || '윗줄에서 이어져요.' });
    });
    return out;
  }
  const safe = f => src => { try { return f(src); } catch { return []; } };
  return { js: safe(js), html: safe(html), css: safe(css), read: (src, lang) => ({ html: safe(html), css: safe(css) }[lang] || safe(js))(src), raw: { js, html, css } };
})();
if (typeof module !== 'undefined') module.exports = Reader;
