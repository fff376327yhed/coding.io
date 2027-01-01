/* ═══════════════════════════════════════════════════════════
   1. 코드 실행기
   acorn이 만든 구문 나무를 직접 따라가며 실행한다.
   그래서 한 줄씩 기록해 되감을 수 있고, 무한 반복을 멈출 수 있고,
   에러를 한국어로 풀어 줄 수 있다.
   ═══════════════════════════════════════════════════════════ */
const Engine = (() => {
  const KEYWORDS = new Set(('let const var if else for while do break continue function return true false null ' +
    'undefined of in new class extends super this switch case default throw try catch finally typeof instanceof delete void async await').split(' '));
  const isIdStart = c => /[\p{L}\p{Nl}$_]/u.test(c);
  const isIdPart = c => /[\p{L}\p{Nl}\p{Mn}\p{Nd}$_]/u.test(c);

  /* ── 토막 내기: 색칠하기와 에러 설명에 함께 쓴다 ── */
  function tokenize(src) {
    const out = [], n = src.length, tpl = [];
    let i = 0;
    const push = (t, s, e) => { if (e > s) out.push({ t, s, e }); };
    const template = (start, from) => {
      let j = from;
      while (j < n) {
        if (src[j] === '\\') { j += 2; continue; }
        if (src[j] === '`') { push('str', start, j + 1); return j + 1; }
        if (src[j] === '$' && src[j + 1] === '{') {
          push('str', start, j); push('punc', j, j + 2); tpl.push(0); return j + 2;
        }
        j++;
      }
      push('badtpl', start, n);
      return n;
    };
    while (i < n) {
      const c = src[i];
      let j = i + 1;
      if (/\s/.test(c)) { while (j < n && /\s/.test(src[j])) j++; push('ws', i, j); i = j; continue; }
      if (c === '/' && src[j] === '/') { while (j < n && src[j] !== '\n') j++; push('com', i, j); i = j; continue; }
      if (c === '/' && src[j] === '*') { j = src.indexOf('*/', i + 2); j = j < 0 ? n : j + 2; push('com', i, j); i = j; continue; }
      if (c === '"' || c === "'") {
        while (j < n && src[j] !== c && src[j] !== '\n') j += src[j] === '\\' ? 2 : 1;
        const closed = src[j] === c;
        push(closed ? 'str' : 'badstr', i, closed ? j + 1 : Math.min(j, n));
        i = closed ? j + 1 : Math.min(j, n);
        continue;
      }
      if (c === '`') { i = template(i, i + 1); continue; }
      if (/[0-9]/.test(c)) { while (j < n && /[0-9._a-fxA-F]/.test(src[j])) j++; push('num', i, j); i = j; continue; }
      if (isIdStart(c)) {
        while (j < n && isIdPart(src[j])) j++;
        const word = src.slice(i, j);
        let k = j; while (src[k] === ' ') k++;
        push(KEYWORDS.has(word) ? 'kw' : src[k] === '(' ? 'fn' : 'id', i, j);
        i = j; continue;
      }
      if (c === '{' && tpl.length) tpl[tpl.length - 1]++;
      if (c === '}' && tpl.length) {
        if (tpl[tpl.length - 1] === 0) { tpl.pop(); push('punc', i, j); i = template(j, j); continue; }
        tpl[tpl.length - 1]--;
      }
      if (/[=<>!+\-*/%&|?]/.test(c)) { while (j < n && /[=<>&|+\-*?]/.test(src[j]) && j - i < 3) j++; push('op', i, j); i = j; continue; }
      push('punc', i, j); i = j;
    }
    return out;
  }

  /* ── 값을 사람이 읽기 좋게 ── */
  const isFn = v => typeof v === 'function';
  function fmt(v, top = true, depth = 0) {
    if (typeof v === 'string') return top ? v : JSON.stringify(v);
    if (v === null) return 'null';
    if (v === undefined) return 'undefined';
    if (typeof v === 'number') return Object.is(v, -0) ? '-0' : String(v);
    if (isFn(v)) return 'ƒ ' + (v.name || '이름 없는 함수') + '()';
    if (typeof v !== 'object') return String(v);
    if (v instanceof Error) return `${v.name}: ${v.message}`;
    if (depth > 2) return Array.isArray(v) ? '[…]' : '{…}';
    if (Array.isArray(v)) return '[' + v.slice(0, 60).map(x => fmt(x, false, depth + 1)).join(', ') + (v.length > 60 ? ', …' : '') + ']';
    if (v instanceof Map) return 'Map {' + [...v].map(([k, x]) => `${fmt(k, false, depth + 1)} => ${fmt(x, false, depth + 1)}`).join(', ') + '}';
    if (v instanceof Set) return 'Set {' + [...v].map(x => fmt(x, false, depth + 1)).join(', ') + '}';
    if (v.isHostElement) return `<${v.tag} id="${v.id}">`;
    const keys = Object.keys(v);
    if (!keys.length) return '{}';
    return '{ ' + keys.slice(0, 40).map(k => `${/^[\w$가-힣]+$/.test(k) ? k : JSON.stringify(k)}: ${fmt(v[k], false, depth + 1)}`).join(', ') + ' }';
  }
  /* 변수 상자에 그릴 미리보기 */
  function peek(v, depth = 0) {
    if (v === null) return { t: 'null', s: 'null' };
    if (v === undefined) return { t: 'undef', s: 'undefined' };
    if (typeof v === 'number') return { t: 'num', s: fmt(v) };
    if (typeof v === 'string') return { t: 'str', s: v.length > 80 ? v.slice(0, 80) + '…' : v };
    if (typeof v === 'boolean') return { t: 'bool', s: String(v) };
    if (isFn(v)) return { t: 'fn', s: '함수' };
    if (Array.isArray(v)) return depth > 1 ? { t: 'more', s: `[${v.length}개]` } : { t: 'arr', n: v.length, items: v.slice(0, 12).map(x => peek(x, depth + 1)) };
    if (v.isHostElement) return { t: 'el', s: `<${v.tag} id="${v.id}">` };
    if (depth > 1) return { t: 'more', s: '{…}' };
    const keys = Object.keys(v);
    return { t: 'obj', n: keys.length, items: keys.slice(0, 8).map(k => [k, peek(v[k], depth + 1)]) };
  }

  /* ── 구문 나무 훑기 ── */
  function walk(node, visit, parent) {
    if (!node || typeof node.type !== 'string') return;
    visit(node, parent);
    for (const k in node) {
      if (k === 'loc' || k === 'start' || k === 'end') continue;
      const v = node[k];
      if (Array.isArray(v)) v.forEach(x => x && walk(x, visit, node));
      else if (v && typeof v.type === 'string') walk(v, visit, node);
    }
  }

  /* ── 에러 ── */
  const meta = new WeakMap();
  const fail = (Type, msg, node, kind, data) => { const e = new Type(msg); meta.set(e, { node, kind, ...data }); return e; };
  class Halt extends Error {}   // 안전장치: 사용자 코드의 catch로 잡을 수 없다

  class Scope {
    constructor(parent, label, isFn) { this.vars = new Map(); this.parent = parent; this.label = label || ''; this.isFn = !!isFn; }
    find(name) { for (let s = this; s; s = s.parent) if (s.vars.has(name)) return s.vars.get(name); return null; }
    add(name, kind, v, ready = true) { const b = { v, kind, ready }; this.vars.set(name, b); return b; }
  }

  const BREAK = { k: 'break' }, CONTINUE = { k: 'continue' };

  /* ── 실행 ── */
  function run(src, opts = {}) {
    const { set = {}, globals, random, maxSteps = 20000, maxTrace = 700, maxMs = 1500, timers, onLog, safe = false } = opts;
    const outs = [], events = [], trace = [];
    const R = { ok: true, error: null, outs, events, trace, src, ast: null, vars: {}, fnCalls: {}, steps: 0 };
    let steps = 0, depth = 0, t0 = performance.now(), here = null;
    const pendingSet = new Set(Object.keys(set));

    /* 기록 */
    const snapshot = scope => {
      const frames = [];
      let vars = [];
      for (let s = scope; s && !s.builtin; s = s.parent) {
        const mine = [];
        for (const [name, b] of s.vars) if (b.ready) mine.push([name, peek(b.v), b.kind]);
        vars = mine.concat(vars);
        if (s.isFn || !s.parent || s.parent.builtin) { frames.unshift({ label: s.label, vars }); vars = []; }
      }
      return frames;
    };
    const mark = (node, scope, note, kind, value) => {
      if (trace.length >= maxTrace) { R.cut = true; return; }
      trace.push({ line: node.loc.start.line, note, kind, value, frames: snapshot(scope), outN: outs.length, evN: events.length, depth });
    };
    const tick = node => {
      here = node;
      if (++steps > maxSteps || (steps % 512 === 0 && performance.now() - t0 > maxMs)) {
        const e = new Halt('loop'); meta.set(e, { node: loopNode || node, kind: 'loop' }); throw e;
      }
    };
    let loopNode = null;

    /* 바깥 세계 */
    const root = new Scope(null); root.builtin = true;
    const log = kind => (...args) => {
      const o = { kind, text: args.map(a => fmt(a)).join(' '), vals: args, line: here ? here.loc.start.line : 0 };
      outs.push(o);
      if (outs.length > 2000) { const e = new Halt('flood'); meta.set(e, { node: loopNode || here, kind: 'loop' }); throw e; }
      onLog && onLog(o);
    };
    const emit = (name, args) => { events.push({ name, args, line: here ? here.loc.start.line : 0, node: here }); };
    /* 바깥에서 준 함수가 실행을 여기서 끝낸다 (사용자 코드의 try로 잡을 수 없다) */
    const stop = () => { R.stopped = true; const e = new Halt('stop'); meta.set(e, { node: here, kind: 'stop' }); throw e; };
    const con = { log: log('log'), info: log('log'), debug: log('log'), warn: log('warn'), error: log('err'), table: log('log'), clear() { outs.length = 0; } };
    const world = safe ? { Math: SAFE_MATH(random), undefined, NaN, Infinity, ...(globals ? globals({ emit, log: con.log, stop }) : {}) } : {
      console: con, Math: random ? Object.create(Math, { random: { value: random } }) : Math, JSON, Number, String, Boolean, Array, Object, Date, Map, Set, RegExp, Symbol, BigInt,
      Error, TypeError, RangeError, ReferenceError, SyntaxError,
      parseInt, parseFloat, isNaN, isFinite, NaN, Infinity, undefined,
      alert: log('alert'),
      prompt: () => null, confirm: () => true,
      setTimeout: (f, ms = 0, ...a) => timers ? timers.set(() => R.fire(f, a), +ms || 0, false) : 0,
      setInterval: (f, ms = 0, ...a) => timers ? timers.set(() => R.fire(f, a), +ms || 0, true) : 0,
      clearTimeout: id => { timers && timers.clear(id); },
      clearInterval: id => { timers && timers.clear(id); },
      ...(globals ? globals({ emit, log: con.log, stop }) : {})
    };
    for (const k of Object.keys(world)) root.add(k, 'builtin', world[k]);
    const top = new Scope(root, '', false);
    R.builtins = Object.keys(world);

    /* 함수 */
    function makeFn(node, scope, name) {
      const c = { node, scope, name: name || (node.id && node.id.name) || '', arrow: node.type === 'ArrowFunctionExpression' };
      const f = c.arrow ? (...a) => invoke(c, c.self, a) : function (...a) { return invoke(c, this, a); };
      c.f = f;
      if (c.arrow) c.self = thisOf(scope);
      Object.defineProperty(f, 'name', { value: c.name, configurable: true });
      Object.defineProperty(f, 'length', { value: node.params.length, configurable: true });
      closures.set(f, c);
      return f;
    }
    const thisOf = scope => { for (let s = scope; s; s = s.parent) if ('self' in s) return s.self; return undefined; };
    function invoke(c, self, args) {
      const { node } = c;
      if (node.async || node.generator) throw fail(SyntaxError, 'async/generator', node, 'unsupported', { what: node.async ? 'async 함수' : '제너레이터' });
      if (++depth > 260) { depth = 0; const e = new Halt('stack'); meta.set(e, { node, kind: 'stack' }); throw e; }
      if (c.name) R.fnCalls[c.name] = (R.fnCalls[c.name] || 0) + 1;
      const s = new Scope(c.scope, c.name || '함수', true);
      if (!c.arrow) { s.self = self; s.add('arguments', 'hidden', args, false); }
      s.fnHome = c.home;
      try {
        node.params.forEach((p, i) => {
          if (p.type === 'RestElement') bind(p.argument, args.slice(i), s, 'param');
          else bind(p, args[i], s, 'param');
        });
        if (node.expression) {
          tick(node.body);
          const v = ev(node.body, s);
          mark(node.body, s, `→ ${short(v)}`, 'return');
          return v;
        }
        hoist(node.body.body, s);
        for (const st of node.body.body) {
          const r = exec(st, s);
          if (r && r.k === 'return') return r.v;
        }
      } finally { if (depth > 0) depth--; }
    }
    const short = v => { if (!maxTrace) return ''; const t = fmt(v, false); return t.length > 42 ? t.slice(0, 41) + '…' : t; };

    /* 이름 묶기 (구조 분해 포함) */
    function bind(pat, v, scope, kind, assign) {
      switch (pat.type) {
        case 'Identifier':
          if (assign) return assignTo(pat, v, scope);
          if (kind === 'var') { const b = scope.find(pat.name); if (b && b.kind === 'var') { b.v = v; b.ready = true; return; } }
          { const b = scope.vars.get(pat.name); if (b && !b.ready) { b.v = v; b.ready = true; b.kind = kind; } else scope.add(pat.name, kind, v); }
          return;
        case 'AssignmentPattern': return bind(pat.left, v === undefined ? ev(pat.right, scope) : v, scope, kind, assign);
        case 'ArrayPattern': {
          if (v == null || !isFn(v[Symbol.iterator])) throw fail(TypeError, `${fmt(v)} is not iterable`, pat, 'iter');
          const arr = [...v];
          pat.elements.forEach((p, i) => { if (p) p.type === 'RestElement' ? bind(p.argument, arr.slice(i), scope, kind, assign) : bind(p, arr[i], scope, kind, assign); });
          return;
        }
        case 'ObjectPattern': {
          if (v == null) throw fail(TypeError, `Cannot destructure '${fmt(v)}' as it is ${fmt(v)}.`, pat, 'nullprop', { v, prop: '' });
          const used = new Set();
          for (const p of pat.properties) {
            if (p.type === 'RestElement') { const rest = {}; for (const k of Object.keys(v)) if (!used.has(k)) rest[k] = v[k]; bind(p.argument, rest, scope, kind, assign); continue; }
            const k = p.computed ? ev(p.key, scope) : p.key.name ?? p.key.value;
            used.add(String(k)); bind(p.value, v[k], scope, kind, assign);
          }
          return;
        }
        case 'MemberExpression': return assignTo(pat, v, scope);
      }
      throw fail(SyntaxError, pat.type, pat, 'unsupported', { what: '이 묶기 방식' });
    }
    const names = pat => {
      const r = []; walk(pat, (n, p) => { if (n.type === 'Identifier' && !(p && p.type === 'Property' && p.key === n && p.value !== n) && !(p && p.type === 'AssignmentPattern' && p.right === n)) r.push(n.name); }); return r;
    };
    function hoist(body, scope) {
      const vars = n => {
        if (!n || typeof n !== 'object') return;
        if (/Function|Class/.test(n.type || '')) return;
        if (n.type === 'VariableDeclaration' && n.kind === 'var') n.declarations.forEach(d => names(d.id).forEach(x => { if (!scope.vars.has(x)) scope.add(x, 'var', undefined); }));
        for (const k of ['body', 'consequent', 'alternate', 'init', 'left', 'block', 'handler', 'finalizer', 'cases']) {
          const v = n[k]; Array.isArray(v) ? v.forEach(vars) : vars(v);
        }
      };
      if (scope.isFn || scope === top) body.forEach(vars);
      lexical(body, scope);
    }
    function lexical(body, scope) {
      for (const n of body) {
        if (n.type === 'VariableDeclaration' && n.kind !== 'var') n.declarations.forEach(d => names(d.id).forEach(x => scope.add(x, n.kind, undefined, false)));
        if (n.type === 'ClassDeclaration') scope.add(n.id.name, 'class', undefined, false);
        if (n.type === 'FunctionDeclaration') scope.add(n.id.name, 'fn', makeFn(n, scope));
      }
    }

    /* 문장 */
    function block(body, scope, label) {
      const s = new Scope(scope, label);
      lexical(body, s);
      for (const st of body) { const r = exec(st, s); if (r) return r; }
    }
    const isCall = n => n && (n.type === 'CallExpression' || (n.type === 'ChainExpression' && n.expression.type === 'CallExpression'));
    const text = n => src.slice(n.start, n.end);
    /* 조건식에 실제 값을 끼워 넣어 보여 준다: score >= 60 → 75 >= 60 */
    function filled(node, scope) {
      if (!maxTrace) return '';
      const edits = [];
      const visit = n => {
        if (!n) return;
        if (n.type === 'Identifier') { const b = scope.find(n.name); if (b && b.ready && b.kind !== 'builtin' && (b.v === null || !/object|function/.test(typeof b.v))) edits.push([n.start, n.end, short(b.v)]); return; }
        if (n.type === 'MemberExpression') {
          if (!isCall(n.object)) { try { const v = ev(n, scope, true); if (v === null || !/object|function/.test(typeof v)) edits.push([n.start, n.end, short(v)]); } catch {} }
          return;
        }
        if (/Binary|Logical/.test(n.type)) { visit(n.left); visit(n.right); }
        else if (n.type === 'UnaryExpression') visit(n.argument);
        else if (n.type === 'CallExpression') n.arguments.forEach(visit);
      };
      visit(node);
      let t = text(node);
      edits.sort((a, b) => b[0] - a[0]).forEach(([s, e, v]) => { t = t.slice(0, s - node.start) + v + t.slice(e - node.start); });
      return t.replace(/\s+/g, ' ');
    }
    function test(node, scope, at) {
      tick(at);
      const v = ev(node, scope);
      const f = filled(node, scope);
      mark(at, scope, (f === String(v) ? '' : f + ' → ') + (v ? 'true' : 'false'), 'test', !!v);
      return v;
    }
    function loop(node, body) {
      const before = loopNode; loopNode = node;
      try { return body(); } catch (e) { throw e; } finally { loopNode = before; }
    }
    /* 반복문 안에서 나온 신호를 처리: undefined면 계속, 아니면 멈추고 돌려줄 값 */
    const signal = (r, label) => {
      if (!r) return null;
      if (r.k === 'break' && (!r.label || r.label === label)) return { stop: undefined };
      if (r.k === 'continue' && (!r.label || r.label === label)) return null;
      return { stop: r };
    };

    function exec(node, scope, label) {
      tick(node);
      switch (node.type) {
        case 'VariableDeclaration': {
          for (const d of node.declarations) {
            let v = d.init ? evNamed(d.init, scope, d.id.name) : undefined;
            if (scope === top && d.id.type === 'Identifier' && pendingSet.has(d.id.name)) { v = set[d.id.name]; pendingSet.delete(d.id.name); }
            if (!d.init && node.kind === 'var') continue;
            bind(d.id, v, scope, node.kind);
            const ns = names(d.id);
            mark(d, scope, ns.map(x => `${x} ← ${short(scope.find(x).v)}`).join(', '), 'set');
          }
          return;
        }
        case 'ExpressionStatement': {
          const e = node.expression, n0 = outs.length, e0 = events.length;
          const v = ev(e, scope);
          if (e.type === 'AssignmentExpression') mark(node, scope, e.left.type === 'Identifier' || e.left.type === 'MemberExpression' ? `${text(e.left)} ← ${short(isHost(v) ? '…' : v)}` : '', 'set');
          else if (e.type === 'UpdateExpression') mark(node, scope, `${text(e.argument)} ← ${short(ev(e.argument, scope, true))}`, 'set');
          else if (outs.length > n0 && isCall(e) && /^(console|alert)/.test(text(e))) mark(node, scope, `출력 ${short(outs[outs.length - 1].text)}`, 'log');
          else if (events.length > e0) mark(node, scope, '', 'call');
          else if (isCall(e)) mark(node, scope, v === undefined || isHost(v) ? '' : `→ ${short(v)}`, 'call');
          else mark(node, scope, `→ ${short(v)}`, 'value');
          return;
        }
        case 'FunctionDeclaration': mark(node, scope, `${node.id.name} 함수 준비`, 'def'); return;
        case 'ReturnStatement': {
          const v = node.argument ? ev(node.argument, scope) : undefined;
          mark(node, scope, `→ ${short(v)}`, 'return');
          return { k: 'return', v };
        }
        case 'IfStatement': return test(node.test, scope, node) ? exec1(node.consequent, scope) : node.alternate ? exec1(node.alternate, scope) : undefined;
        case 'BlockStatement': return block(node.body, scope);
        case 'EmptyStatement': return;
        case 'ForStatement': return loop(node, () => {
          let s = new Scope(scope);
          if (node.init) {
            if (node.init.type === 'VariableDeclaration') { lexical([node.init], s); exec(node.init, s); }
            else { ev(node.init, s); }
          }
          const mine = [...s.vars.keys()];
          for (;;) {
            tick(node);
            if (node.test && !test(node.test, s, node)) return;
            const r = signal(exec1(node.body, s), label);
            if (r) return r.stop;
            const next = new Scope(scope);
            mine.forEach(k => { const b = s.vars.get(k); next.add(k, b.kind, b.v); });
            s = next;
            if (node.update) {
              ev(node.update, s);
              if (mine.length) mark(node, s, mine.map(k => `${k} ← ${short(s.vars.get(k).v)}`).join(', '), 'set');
            }
          }
        });
        case 'WhileStatement': return loop(node, () => {
          while (test(node.test, scope, node)) { const r = signal(exec1(node.body, scope), label); if (r) return r.stop; }
        });
        case 'DoWhileStatement': return loop(node, () => {
          do { const r = signal(exec1(node.body, scope), label); if (r) return r.stop; } while (test(node.test, scope, node));
        });
        case 'ForOfStatement': return loop(node, () => {
          const it = ev(node.right, scope);
          if (it == null || !isFn(it[Symbol.iterator])) throw fail(TypeError, `${text(node.right)} is not iterable`, node, 'iter', { v: it });
          for (const v of it) { const r = each(node, scope, v, label); if (r) return r.stop; }
        });
        case 'ForInStatement': return loop(node, () => {
          const o = ev(node.right, scope);
          for (const k in o) { const r = each(node, scope, k, label); if (r) return r.stop; }
        });
        case 'BreakStatement': return node.label ? { k: 'break', label: node.label.name } : BREAK;
        case 'ContinueStatement': return node.label ? { k: 'continue', label: node.label.name } : CONTINUE;
        case 'LabeledStatement': { const r = exec(node.body, scope, node.label.name); return r && r.k === 'break' && r.label === node.label.name ? undefined : r; }
        case 'SwitchStatement': {
          const v = ev(node.discriminant, scope), s = new Scope(scope);
          lexical(node.cases.flatMap(c => c.consequent), s);
          mark(node, scope, short(v), 'test');
          let on = node.cases.findIndex(c => c.test && ev(c.test, s) === v);
          if (on < 0) on = node.cases.findIndex(c => !c.test);
          if (on < 0) return;
          for (const c of node.cases.slice(on)) for (const st of c.consequent) {
            const r = exec(st, s);
            if (r) return r.k === 'break' && !r.label ? undefined : r;
          }
          return;
        }
        case 'ThrowStatement': { const e = ev(node.argument, scope); if (e instanceof Error) { if (!meta.has(e)) meta.set(e, { node, kind: 'thrown' }); throw e; } const w = new Error(fmt(e)); w.thrown = e; meta.set(w, { node, kind: 'thrown' }); throw w; }
        case 'TryStatement': {
          let r;
          try { r = exec(node.block, scope); }
          catch (e) {
            if (e instanceof Halt || !node.handler) throw e;
            const s = new Scope(scope);
            if (node.handler.param) bind(node.handler.param, 'thrown' in e ? e.thrown : e, s, 'let');
            r = exec(node.handler.body, s);
          } finally { if (node.finalizer) { const f = exec(node.finalizer, scope); if (f) r = f; } }
          return r;
        }
        case 'ClassDeclaration': { bind(node.id, makeClass(node, scope), scope, 'class'); mark(node, scope, `${node.id.name} 클래스 준비`, 'def'); return; }
      }
      throw fail(SyntaxError, node.type, node, 'unsupported', { what: '이 문장' });
    }
    const exec1 = (n, scope) => n.type === 'BlockStatement' ? (tick(n), block(n.body, scope)) : exec(n, scope);
    function each(node, scope, v, label) {
      const s = new Scope(scope);
      tick(node);
      if (node.left.type === 'VariableDeclaration') {
        bind(node.left.declarations[0].id, v, s, node.left.kind);
        mark(node, s, names(node.left.declarations[0].id).map(x => `${x} ← ${short(s.find(x).v)}`).join(', '), 'set');
      } else bind(node.left, v, scope, 'let', true);
      return signal(exec1(node.body, s), label);
    }

    /* 클래스 */
    function makeClass(node, scope) {
      const Base = node.superClass ? ev(node.superClass, scope) : null;
      const s = new Scope(scope);
      const ctor = node.body.body.find(m => m.kind === 'constructor');
      const fields = node.body.body.filter(m => m.type === 'PropertyDefinition' && !m.static);
      const keyOf = (m, sc) => m.computed ? ev(m.key, sc) : m.key.name ?? m.key.value;
      const init = self => fields.forEach(m => { const fs = new Scope(s, '', true); fs.self = self; fs.fnHome = K.prototype; self[keyOf(m, fs)] = m.value ? ev(m.value, fs) : undefined; });
      const K = function (...args) {
        if (!new.target) throw fail(TypeError, `Class constructor ${node.id ? node.id.name : ''} cannot be invoked without 'new'`, here, 'needNew');
        const proto = new.target.prototype;
        if (!ctor) {
          const self = Base ? Reflect.construct(Base, args, new.target) : Object.create(proto);
          init(self); return self;
        }
        const c = { node: ctor.value, scope: s, name: node.id ? node.id.name : 'constructor', home: K.prototype };
        const fs = new Scope(s, 'constructor', true);
        fs.fnHome = K.prototype;
        fs.superCall = a => { fs.self = Reflect.construct(Base, a, new.target); init(fs.self); return fs.self; };
        if (!Base) { fs.self = Object.create(proto); init(fs.self); }
        ctor.value.params.forEach((p, i) => p.type === 'RestElement' ? bind(p.argument, args.slice(i), fs, 'param') : bind(p, args[i], fs, 'param'));
        hoist(c.node.body.body, fs);
        for (const st of c.node.body.body) { const r = exec(st, fs); if (r && r.k === 'return') { if (r.v && typeof r.v === 'object') return r.v; break; } }
        return fs.self;
      };
      if (Base) { Object.setPrototypeOf(K, Base); K.prototype = Object.create(Base.prototype, { constructor: { value: K, writable: true, configurable: true } }); }
      if (node.id) { Object.defineProperty(K, 'name', { value: node.id.name }); s.add(node.id.name, 'class', K); }
      for (const m of node.body.body) {
        if (m.type !== 'MethodDefinition' || m.kind === 'constructor') {
          if (m.type === 'PropertyDefinition' && m.static) { const fs = new Scope(s, '', true); fs.self = K; K[keyOf(m, fs)] = m.value ? ev(m.value, fs) : undefined; }
          continue;
        }
        const on = m.static ? K : K.prototype, k = keyOf(m, s), f = makeFn(m.value, s, String(k));
        closures.get(f).home = on;
        if (m.kind === 'method') Object.defineProperty(on, k, { value: f, writable: true, configurable: true });
        else Object.defineProperty(on, k, { ...Object.getOwnPropertyDescriptor(on, k), [m.kind]: f, configurable: true });
      }
      return K;
    }

    /* 식 */
    const isHost = v => v && typeof v === 'object' && v.isHostElement;
    function lookup(node, scope) {
      const b = scope.find(node.name);
      if (!b) throw fail(ReferenceError, `${node.name} is not defined`, node, 'undef', { name: node.name });
      if (!b.ready && b.kind !== 'hidden') throw fail(ReferenceError, `Cannot access '${node.name}' before initialization`, node, 'tdz', { name: node.name });
      return b;
    }
    const keyOfMember = (n, scope) => n.computed ? ev(n.property, scope) : n.property.name;
    function getProp(o, k, node) {
      if (o == null) throw fail(TypeError, `Cannot read properties of ${o} (reading '${String(k)}')`, node, 'nullprop', { v: o, prop: String(k), obj: node.object });
      if (safe) return safeProp(o, k);
      const v = o[k];
      if (v === Function || k === '__proto__' || (k === 'constructor' && isFn(o))) throw fail(TypeError, `${String(k)} is blocked here`, node, 'blocked');
      return v;
    }
    function assignTo(left, v, scope) {
      if (left.type === 'Identifier') {
        const b = scope.find(left.name);
        if (!b) throw fail(ReferenceError, `${left.name} is not defined`, left, 'undefset', { name: left.name });
        if (!b.ready) throw fail(ReferenceError, `Cannot access '${left.name}' before initialization`, left, 'tdz', { name: left.name });
        if (b.kind === 'const' || b.kind === 'builtin') throw fail(TypeError, 'Assignment to constant variable.', left, 'const', { name: left.name });
        b.v = v;
      } else if (left.type === 'MemberExpression') {
        const o = ev(left.object, scope), k = keyOfMember(left, scope);
        if (o == null) throw fail(TypeError, `Cannot set properties of ${o} (setting '${String(k)}')`, left, 'nullprop', { v: o, prop: String(k), obj: left.object });
        if (safe && !(Array.isArray(o) ? Number.isInteger(k) && k >= 0 && k < 2000 : typeof o === 'object' && !isFn(o) && !/^(__proto__|constructor|prototype)$/.test(String(k)))) throw fail(TypeError, `${String(k)} is blocked here`, left, 'blocked');
        try { o[k] = v; } catch (e) { if (!meta.has(e)) meta.set(e, { node: left, kind: 'native' }); throw e; }
      } else bind(left, v, scope, 'let', true);
      return v;
    }
    const bin = {
      '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b, '/': (a, b) => a / b, '%': (a, b) => a % b, '**': (a, b) => a ** b,
      '===': (a, b) => a === b, '!==': (a, b) => a !== b, '==': (a, b) => a == b, '!=': (a, b) => a != b,
      '<': (a, b) => a < b, '>': (a, b) => a > b, '<=': (a, b) => a <= b, '>=': (a, b) => a >= b,
      '&': (a, b) => a & b, '|': (a, b) => a | b, '^': (a, b) => a ^ b, '<<': (a, b) => a << b, '>>': (a, b) => a >> b, '>>>': (a, b) => a >>> b,
      in: (a, b) => a in b, instanceof: (a, b) => a instanceof b
    };
    /* 안전 모드: 묶음을 글자로 바꾸다가 멈추는 일, 글자나 묶음이 끝없이 커지는 일을 막는다 */
    const flat = v => v !== null && /object|function/.test(typeof v) ? '…' : v;
    const small = (v, node) => { if ((typeof v === 'string' || Array.isArray(v)) && v.length > 4000) throw fail(RangeError, 'too big', node, 'big'); return v; };
    const safeBin = (node, a, b) => { const op = node.operator; if (/^[!=]==?$/.test(op)) return op[0] === '!' ? a !== b : a === b; if (/^(in|instanceof)$/.test(op)) throw fail(SyntaxError, op, node, 'unsupported', { what: op }); return small(bin[op](flat(a), flat(b)), node); };
    const args = (list, scope) => { const r = []; for (const a of list) a.type === 'SpreadElement' ? r.push(...ev(a.argument, scope)) : r.push(ev(a, scope)); return r; };
    const evNamed = (n, scope, name) => /Function|ClassExpression/.test(n.type) && name && !n.id ? (n.type === 'ClassExpression' ? makeClass({ ...n, id: { type: 'Identifier', name } }, scope) : makeFn(n, scope, name)) : ev(n, scope);

    function ev(node, scope, quiet) {
      switch (node.type) {
        case 'Literal': return node.regex ? new RegExp(node.regex.pattern, node.regex.flags) : node.value;
        case 'Identifier': return lookup(node, scope).v;
        case 'TemplateLiteral': { let s = node.quasis[0].value.cooked; node.expressions.forEach((e, i) => { const v = safe ? flat(ev(e, scope)) : ev(e, scope); s += (v && typeof v === 'object' && !(v instanceof Date) ? (Array.isArray(v) ? String(v) : fmt(v)) : String(v)) + node.quasis[i + 1].value.cooked; }); return s; }
        case 'ThisExpression': return thisOf(scope);
        case 'ArrayExpression': { const r = []; for (const e of node.elements) !e ? r.length++ : e.type === 'SpreadElement' ? r.push(...ev(e.argument, scope)) : r.push(ev(e, scope)); return r; }
        case 'ObjectExpression': {
          const o = {};
          for (const p of node.properties) {
            if (p.type === 'SpreadElement') { Object.assign(o, ev(p.argument, scope)); continue; }
            const k = p.computed ? ev(p.key, scope) : p.key.name ?? p.key.value;
            if (p.kind === 'init') { const v = evNamed(p.value, scope, String(k)); if (closures.has(v)) closures.get(v).home = o; o[k] = v; }
            else Object.defineProperty(o, k, { ...Object.getOwnPropertyDescriptor(o, k), [p.kind]: makeFn(p.value, scope, String(k)), enumerable: true, configurable: true });
          }
          return o;
        }
        case 'FunctionExpression': case 'ArrowFunctionExpression': {
          if (node.id) { const s = new Scope(scope); const f = makeFn(node, s); s.add(node.id.name, 'fn', f); return f; }
          return makeFn(node, scope);
        }
        case 'ClassExpression': return makeClass(node, scope);
        case 'UnaryExpression': {
          if (node.operator === 'typeof' && node.argument.type === 'Identifier' && !scope.find(node.argument.name)) return 'undefined';
          if (node.operator === 'delete') { const m = node.argument; if (m.type !== 'MemberExpression') return false; return delete ev(m.object, scope)[keyOfMember(m, scope)]; }
          const v = ev(node.argument, scope);
          switch (node.operator) { case '-': return -v; case '+': return +v; case '!': return !v; case '~': return ~v; case 'typeof': return typeof v; case 'void': return undefined; }
          break;
        }
        case 'UpdateExpression': {
          const old = ev(node.argument, scope), a = typeof old === 'bigint' ? old : Number(old), b = node.operator === '++' ? a + (typeof a === 'bigint' ? 1n : 1) : a - (typeof a === 'bigint' ? 1n : 1);
          assignTo(node.argument, b, scope);
          return node.prefix ? b : a;
        }
        case 'BinaryExpression': {
          const a = ev(node.left, scope), b = ev(node.right, scope);
          try { return safe ? safeBin(node, a, b) : bin[node.operator](a, b); } catch (e) { if (!meta.has(e)) meta.set(e, { node, kind: 'native' }); throw e; }
        }
        case 'LogicalExpression': {
          const a = ev(node.left, scope);
          return node.operator === '&&' ? a && ev(node.right, scope) : node.operator === '||' ? a || ev(node.right, scope) : a ?? ev(node.right, scope);
        }
        case 'AssignmentExpression': {
          const { operator: op, left } = node;
          if (op === '=') return assignTo(left, evNamed(node.right, scope, left.name), scope);
          const a = ev(left, scope);
          if (op === '&&=' || op === '||=' || op === '??=') { if (op === '&&=' ? !a : op === '||=' ? a : a != null) return a; return assignTo(left, ev(node.right, scope), scope); }
          return assignTo(left, safe ? safeBin({ ...node, operator: op.slice(0, -1) }, a, ev(node.right, scope)) : bin[op.slice(0, -1)](a, ev(node.right, scope)), scope);
        }
        case 'ConditionalExpression': { const v = ev(node.test, scope); return ev(v ? node.consequent : node.alternate, scope); }
        case 'SequenceExpression': { let v; for (const e of node.expressions) v = ev(e, scope); return v; }
        case 'ChainExpression': { try { return ev(node.expression, scope, quiet); } catch (e) { if (e === SHORT) return undefined; throw e; } }
        case 'MemberExpression': {
          if (node.object.type === 'Super') { const h = homeOf(scope); return Object.getPrototypeOf(h)[keyOfMember(node, scope)]; }
          const o = ev(node.object, scope, quiet);
          if (node.optional && o == null) throw SHORT;
          return getProp(o, keyOfMember(node, scope), node);
        }
        case 'CallExpression': return call(node, scope);
        case 'NewExpression': {
          const F = ev(node.callee, scope), a = args(node.arguments, scope);
          here = node;
          if (!isFn(F)) throw fail(TypeError, `${text(node.callee)} is not a constructor`, node, 'notfn', { name: text(node.callee), v: F });
          const c = closures.get(F);
          if (c) {
            if (c.arrow) throw fail(TypeError, `${text(node.callee)} is not a constructor`, node, 'notfn', { name: text(node.callee), v: F });
            const self = Object.create(F.prototype || Object.prototype), r = invoke(c, self, a);
            return r && typeof r === 'object' ? r : self;
          }
          if (F === Function) throw fail(TypeError, 'Function is blocked here', node, 'blocked');
          try { return new F(...a); } catch (e) { if (!meta.has(e)) meta.set(e, { node, kind: 'native' }); throw e; }
        }
        case 'TaggedTemplateExpression': { const f = ev(node.tag, scope); const st = node.quasi.quasis.map(q => q.value.cooked); st.raw = node.quasi.quasis.map(q => q.value.raw); return f(st, ...node.quasi.expressions.map(e => ev(e, scope))); }
      }
      throw fail(SyntaxError, node.type, node, 'unsupported', { what: /Await/.test(node.type) ? 'await' : /Import/.test(node.type) ? 'import' : '이 문법' });
    }
    const SHORT = new Error('short');
    const homeOf = scope => { for (let s = scope; s; s = s.parent) if (s.fnHome) return s.fnHome; };
    function call(node, scope) {
      const cal = node.callee;
      let f, self;
      if (cal.type === 'Super') { const s = (function up(x) { return !x ? null : x.superCall ? x : up(x.parent); })(scope); return s.superCall(args(node.arguments, scope)); }
      if (cal.type === 'MemberExpression') {
        if (cal.object.type === 'Super') { self = thisOf(scope); f = Object.getPrototypeOf(homeOf(scope))[keyOfMember(cal, scope)]; }
        else {
          self = ev(cal.object, scope);
          if (cal.optional && self == null) throw SHORT;
          f = getProp(self, keyOfMember(cal, scope), cal);
        }
      } else f = ev(cal, scope);
      if (node.optional && f == null) throw SHORT;
      const a = args(node.arguments, scope);
      here = node;
      if (!isFn(f)) throw fail(TypeError, `${text(cal)} is not a function`, node, 'notfn', { name: text(cal), v: f, self, prop: cal.type === 'MemberExpression' && !cal.computed ? cal.property.name : null });
      const c = closures.get(f);
      if (c) {
        mark(node, scope, `${c.name || '함수'}(${a.map(short).join(', ')}) 부르기`, 'enter');
        return invoke(c, self, a);
      }
      if (f === Function) throw fail(TypeError, 'Function is blocked here', node, 'blocked');
      tick(node);
      if (safe) { try { return small(Reflect.apply(f, self, a), node); } catch (e) { if (!(e instanceof Halt) && !meta.has(e)) meta.set(e, { node, kind: 'native' }); throw e; } }
      try { return Reflect.apply(f, self, a); }
      catch (e) { if (!(e instanceof Halt) && !meta.has(e)) meta.set(e, { node, kind: 'native' }); throw e; }
    }

    /* 나중에 불리는 코드 (클릭, 타이머) */
    R.fire = (f, a = []) => {
      if (!isFn(f)) return;
      steps = 0; depth = 0; t0 = performance.now();
      const from = trace.length;
      if (from > maxTrace - 120) { trace.length = 0; R.cut = false; }
      try { const v = f(...a); collect(); R.onChange && R.onChange(); return v; }
      catch (e) { collect(); R.ok = false; R.error = explain(e, src, R); R.onChange && R.onChange(); R.onError && R.onError(R.error); }
    };
    const collect = () => { for (const [k, b] of top.vars) if (b.ready) { R.vars[k] = b.v; (R.kinds ||= {})[k] = b.kind; } };

    /* 시작 */
    try {
      R.ast = acorn.parse(src, { ecmaVersion: 2022, locations: true });
      if (safe) vet(R.ast);
      hoist(R.ast.body, top);
      for (const st of R.ast.body) exec(st, top);
    } catch (e) {
      R.ok = false;
      R.error = explain(e, src, R);
    }
    collect();
    R.kinds ||= {};
    R.steps = steps;
    R.texts = outs.map(o => o.text);
    R.snapshot = () => snapshot(top);
    return R;
  }
  const closures = new WeakMap();

  /* ── 안전 모드: 다른 사람이 쓴 코드를 내 화면에서 돌릴 때 ──
     정해진 문법만 받고, 값의 속성은 목록에 있는 것만 꺼내 준다. constructor처럼 바깥으로 나가는 길이 없다 */
  const SAFE_NODE = new Set('Program ExpressionStatement BlockStatement EmptyStatement VariableDeclaration VariableDeclarator Identifier Literal TemplateLiteral TemplateElement BinaryExpression LogicalExpression UnaryExpression UpdateExpression AssignmentExpression ConditionalExpression CallExpression MemberExpression ArrayExpression ObjectExpression Property FunctionDeclaration FunctionExpression ArrowFunctionExpression ReturnStatement IfStatement ForStatement WhileStatement DoWhileStatement ForOfStatement BreakStatement ContinueStatement SwitchStatement SwitchCase'.split(' '));
  const SAFE_KEY = new Set('length push pop shift unshift includes indexOf slice concat reverse map filter find some every forEach reduce at toUpperCase toLowerCase charAt trim startsWith endsWith split'.split(' '));
  function vet(ast) {
    const no = (n, what) => { throw fail(SyntaxError, n.type, n, 'unsupported', { what }); }, id = (n, x) => { if (x && x.type !== 'Identifier') no(x, '묶음 풀기'); };
    walk(ast, n => {
      if (!SAFE_NODE.has(n.type)) no(n, { ClassDeclaration: 'class', NewExpression: 'new', ThisExpression: 'this', TryStatement: 'try', SpreadElement: '...' }[n.type] || '이 문법');
      if (n.type === 'Literal' && (n.regex || n.bigint)) no(n, '이 값'); if (n.async || n.generator) no(n, 'async 함수');
      if (n.type === 'UnaryExpression' && !/^(-|\+|!|typeof)$/.test(n.operator)) no(n, n.operator);
      if (n.type === 'Property' && (n.computed || n.kind !== 'init')) no(n, '이 모양의 객체');
      if (n.type === 'VariableDeclarator') id(n, n.id); if (n.params) n.params.forEach(p => id(n, p));
      if (n.type === 'ForOfStatement') id(n, n.left.type === 'VariableDeclaration' ? n.left.declarations[0].id : n.left);
      if (n.type === 'AssignmentExpression' && !/^(Identifier|MemberExpression)$/.test(n.left.type)) no(n, '묶음 풀기');
    });
  }
  function safeProp(o, k) {
    if (Array.isArray(o) || typeof o === 'string') return Number.isInteger(k) || /^\d+$/.test(String(flatKey(k))) ? o[k] : SAFE_KEY.has(k) ? o[k] : undefined;
    return o && typeof o === 'object' && Object.prototype.hasOwnProperty.call(o, flatKey(k)) ? o[flatKey(k)] : undefined;
  }
  const flatKey = k => typeof k === 'string' || typeof k === 'number' ? k : '';
  const SAFE_MATH = random => Object.freeze({ floor: Math.floor, ceil: Math.ceil, round: Math.round, abs: Math.abs, min: Math.min, max: Math.max, sqrt: Math.sqrt, PI: Math.PI, random: random || Math.random });

  /* ═══ 에러를 한국어로 풀어 주기 ═══ */
  const HANGUL = /[가-힣ㄱ-ㅎㅏ-ㅣ]/;
  function distance(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 0; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
  }
  const closest = (word, list) => {
    let best = null, score = 9;
    for (const w of list) {
      if (w === word || Math.min(w.length, word.length) < 2) continue;
      const d = w.toLowerCase() === word.toLowerCase() ? 0.5 : distance(word, w);
      if (d < score && d <= Math.max(1, Math.floor(w.length / 3))) { best = w; score = d; }
    }
    return best;
  };
  const q = s => `[[${s}]]`;   // 화면에서 코드 조각으로 바뀐다

  function explain(e, src, R) {
    const m = meta.get(e);
    const names = { ReferenceError: 1, TypeError: 1, RangeError: 1, SyntaxError: 1 };
    if (!m && e instanceof SyntaxError) return explainSyntax(e, src);
    const line = m && m.node && m.node.loc ? m.node.loc.start.line : 1;
    const out = (ko, tip, raw, name) => ({ name: name || (names[e.name] ? e.name : 'Error'), raw: raw || e.message, ko, tip, line, kind: m ? m.kind : 'native' });
    if (e && e.ko) return out(e.ko, e.tip || '');
    if (!m) return out('실행하다가 문제가 생겼어요.', '이 줄의 값을 하나씩 출력해서 확인해 보세요.');
    switch (m.kind) {
      case 'loop': return out('끝나지 않는 반복이라서 안전장치가 멈췄어요.', '반복 조건이 언젠가 false가 되는지 보세요. 진짜 브라우저였다면 탭이 멈췄을 거예요.', '무한 반복', '멈춤');
      case 'stop': return out('여기서 멈췄어요.', '');
      case 'big': return out('글자나 묶음이 너무 커졌어요.', '반복하면서 계속 이어 붙이고 있지 않은지 보세요.');
      case 'stack': return out('함수가 자기 자신을 끝없이 부르고 있어요.', '멈추는 조건을 먼저 확인하고 return 하세요.', 'Maximum call stack size exceeded', 'RangeError');
      case 'undef': case 'undefset': {
        const n = m.name;
        if (HANGUL.test(n) && !declared(R.ast).has(n)) return out(`따옴표가 없어서 글자가 아니라 상자 이름으로 읽었어요. ${q(n)}`, `글자를 그대로 쓰려면 따옴표로 감싸세요. ${q(`"${n}"`)}`);
        const inner = declared(R.ast);
        if (inner.has(n)) return out(`${q(n)} 상자는 중괄호 { } 안에서 만들어서 바깥에서는 보이지 않아요.`, '바깥에서도 쓰려면 바깥에서 만들거나, 함수라면 return으로 돌려주세요.');
        const near = closest(n, [...inner, ...(R.builtins || []), ...KEYWORDS]);
        if (near) return out(`만든 적 없는 이름이에요. ${q(n)}`, near.toLowerCase() === n.toLowerCase() ? `대문자와 소문자를 구별해요. 이렇게 써 보세요. ${q(near)}` : `혹시 이 이름이었나요? ${q(near)}`);
        if (m.kind === 'undefset') return out(`${q(n)} 상자를 만든 적이 없는데 값을 담으려고 했어요.`, `처음 만들 때는 앞에 let을 붙여요. ${q(`let ${n} = 값;`)}`);
        return out(`만든 적 없는 이름이에요. ${q(n)}`, '이름을 잘못 썼거나, 상자를 만드는 줄이 빠졌을 수 있어요.');
      }
      case 'tdz': return out(`${q(m.name)} 상자를 만들기도 전에 쓰려고 했어요.`, '코드는 위에서 아래로 실행돼요. 만드는 줄을 더 위로 옮겨 보세요.');
      case 'const': return out(`${q(m.name)} 상자는 const로 만들어서 값을 바꿀 수 없어요.`, '값이 바뀌어야 한다면 만들 때 let을 쓰세요. 비교하려던 거라면 ===를 쓰세요.');
      case 'nullprop': {
        const what = m.v === null ? 'null' : 'undefined';
        let tip = '점(.)이나 [ ] 바로 앞의 값이 제대로 들어 있는지 확인해 보세요.';
        if (m.v === null) tip = 'querySelector가 아무것도 찾지 못하면 null이 나와요. 이름 앞에 #을 붙였는지, 철자가 맞는지 보세요.';
        if (m.obj && m.obj.type === 'MemberExpression' && m.obj.computed) tip = '배열에 없는 칸을 꺼낸 것 같아요. 번호는 0부터 시작하고, 마지막 칸은 길이보다 1 작아요.';
        return out(m.prop ? `비어 있는 값(${what})에서 무언가를 꺼내려고 했어요. ${q('.' + m.prop)}` : `비어 있는 값(${what})을 풀어 쓰려고 했어요.`, tip);
      }
      case 'notfn': {
        if (m.prop && m.self != null) {
          const all = []; for (let o = Object(m.self); o && o !== Object.prototype; o = Object.getPrototypeOf(o)) all.push(...Object.getOwnPropertyNames(o));
          const near = closest(m.prop, all.filter(k => { try { return isFn(m.self[k]); } catch { return false; } }));
          return out(`없는 기능이에요. ${q(m.name)}`, near ? `혹시 이거였나요? ${q(m.name.slice(0, -m.prop.length) + near)}` : '이름을 다시 확인해 보세요.');
        }
        return out(`${q(m.name)} 안에 든 것은 함수가 아니에요. 지금 든 값: ${q(fmt(m.v, false))}`, '괄호 ( )는 함수를 실행할 때만 붙여요.');
      }
      case 'iter': return out('하나씩 꺼낼 수 없는 값이에요.', 'for...of는 배열이나 글자처럼 여러 개가 든 값에만 쓸 수 있어요.');
      case 'needNew': return out('클래스는 new를 붙여서 만들어야 해요.', 'new 이름( ) 모양으로 써 보세요.');
      case 'blocked': return out('이 작업실에서는 막아 둔 기능이에요.', '다른 방법으로 써 보세요.');
      case 'unsupported': return out(`여기서는 아직 쓸 수 없는 문법이에요. (${m.what})`, '진짜 브라우저에서는 쓸 수 있는 문법일 수 있어요.', e.message, '지원 안 함');
      case 'thrown': return out('코드에서 직접 던진 에러예요.', 'throw가 있는 줄의 조건을 살펴보세요.');
    }
    return out('값의 종류나 범위가 맞지 않아요.', '이 줄에 들어가는 값들을 console.log로 먼저 확인해 보세요.');
  }
  function declared(ast) {
    const s = new Set();
    ast && walk(ast, n => {
      if (n.type === 'VariableDeclarator') walk(n.id, x => x.type === 'Identifier' && s.add(x.name));
      if (/^Function|Arrow/.test(n.type)) { n.id && s.add(n.id.name); n.params.forEach(p => walk(p, x => x.type === 'Identifier' && s.add(x.name))); }
    });
    return s;
  }

  function explainSyntax(e, src) {
    const raw = e.message.replace(/ \(\d+:\d+\)$/, '');
    const at = e.loc || { line: 1, column: 0 };
    const all = tokenize(src).filter(t => t.t !== 'ws' && t.t !== 'com').map(t => ({ ...t, x: src.slice(t.s, t.e) }));
    const lineOf = p => src.slice(0, p).split('\n').length;
    const out = (ko, tip, line) => ({ name: 'SyntaxError', raw, ko, tip, line: line || Math.min(at.line, src.split('\n').length), kind: 'syntax' });
    const pos = e.pos ?? src.length;
    /* 모양만 비슷한 기호 */
    const fancy = all.find(t => t.t === 'punc' && /[“”‘’＂＇（）｛｝；，＝]/.test(t.x));
    if (fancy) return /[“”‘’＂＇]/.test(fancy.x)
      ? out(`${fancy.x} 는 모양만 비슷한 따옴표예요.`, '지우고 키보드로 " 를 직접 입력해 보세요.', lineOf(fancy.s))
      : out(`${fancy.x} 는 한글 입력 상태에서 나온 넓은 기호예요.`, '지우고 영어 상태에서 다시 입력해 보세요.', lineOf(fancy.s));
    const won = all.find(t => t.x === '₩');
    if (won) return out('₩ 는 코드에서 쓸 수 없는 기호예요.', '백틱(`)을 쓰려던 거라면 영어 입력 상태로 바꾸거나 아래 기호 단추를 누르세요.', lineOf(won.s));
    /* 닫지 않은 따옴표 */
    const bad = all.find(t => t.t === 'badstr');
    if (bad && /^["'][\s);,]*$/.test(bad.x) && all.some(t => t.e === bad.s && /^(id|num)$/.test(t.t))) return out('여는 따옴표가 빠졌어요.', `글자가 시작하는 곳에도 ${bad.x[0]} 를 붙여 주세요.`, lineOf(bad.s));
    if (bad) return out('따옴표를 열었는데 닫지 않았어요.', `글자가 끝나는 곳에 ${bad.x[0]} 를 하나 더 붙여 주세요.`, lineOf(bad.s));
    const badT = all.find(t => t.t === 'badtpl');
    if (badT) return out('백틱(`)을 열었는데 닫지 않았어요.', '글자가 끝나는 곳에 ` 를 붙여 주세요.', lineOf(badT.s));
    /* 키워드의 대문자, 오타 */
    const first = all.filter(t => t.s <= pos);
    for (const t of all) {
      if (t.t !== 'id' && t.t !== 'fn') continue;
      const low = t.x.toLowerCase();
      if (t.x !== low && KEYWORDS.has(low) && /^(let|const|if|else|for|while|function|return|true|false)$/.test(low)) return out(`첫 글자가 대문자예요. ${q(t.x)}`, `자바스크립트는 대문자와 소문자를 구별해요. 이렇게 써 보세요. ${q(low)}`, lineOf(t.s));
    }
    const idx = all.findIndex(t => t.e > pos);
    const near = (idx < 0 ? all.slice(-3) : all.slice(Math.max(0, idx - 3), idx + 1));
    for (const t of near) {
      if ((t.t === 'id' || t.t === 'fn') && t.x.length >= 3) {
        const k = closest(t.x, ['let', 'const', 'function', 'return', 'while', 'else', 'for']);
        if (k && k !== t.x && distance(k, t.x) <= (k.length > 4 ? 2 : 1) && (k.length > 3 || /^(elt|lte|le|lett|fro|forr|ofr)$/.test(t.x))) return out(`철자가 틀린 것 같아요. ${q(t.x)}`, `혹시 이거였나요? ${q(k)}`, lineOf(t.s));
      }
    }
    /* 꼭 필요한 괄호 */
    for (let i = 0; i < all.length; i++) {
      const t = all[i], nx = all[i + 1];
      if (t.t !== 'kw') continue;
      if (/^(if|while|for)$/.test(t.x) && nx && nx.x !== '(') return out(`${t.x} 다음에는 괄호 ( )가 필요해요.`, `${q(t.x + ' (조건) { … }')} 모양으로 써 보세요.`, lineOf(t.s));
      if (t.x === 'else' && nx && nx.x === '(') return out('else에는 조건을 쓰지 않아요.', '조건이 필요하면 else if (조건)으로 써 보세요.', lineOf(t.s));
      if (/^(let|const)$/.test(t.x) && nx) {
        const n2 = all[i + 2], n3 = all[i + 3];
        if (nx.t === 'num') return out('이름은 숫자로 시작할 수 없어요.', '숫자를 뒤로 보내거나 글자로 시작해 보세요.', lineOf(nx.s));
        if (nx.t === 'str') return out(`${t.x} 다음에는 따옴표 없이 이름만 와요.`, `${q(t.x + ' 이름 = 값;')} 모양으로 써 보세요.`, lineOf(nx.s));
        if (/^(id|fn|kw)$/.test(nx.t) && n2 && /^(id|fn|kw)$/.test(n2.t) && lineOf(nx.s) === lineOf(n2.s) && !/^(of|in)$/.test(n2.x)) return out('이름에는 띄어쓰기를 넣을 수 없어요.', `이렇게 붙여 써 보세요. ${q(nx.x + n2.x[0].toUpperCase() + n2.x.slice(1))}`, lineOf(nx.s));
        if (nx.t === 'id' && n2 && /^(num|str)$/.test(n2.t)) return out('이름과 값 사이에 = 가 빠졌어요.', `이렇게 써 보세요. ${q(`${t.x} ${nx.x} = ${n2.x};`)}`, lineOf(nx.s));
        if (t.x === 'const' && nx.t === 'id' && (!n2 || n2.x === ';' || lineOf(n2.s) > lineOf(nx.s)) && !(n2 && /^(=|of|in)$/.test(n2.x))) return out('const 상자는 만들 때 값을 꼭 담아야 해요.', `이렇게 써 보세요. ${q(`const ${nx.x} = 값;`)}`, lineOf(nx.s));
        if (KEYWORDS.has(nx.x)) return out(`자바스크립트가 이미 쓰는 말이라 이름으로 쓸 수 없어요. ${q(nx.x)}`, '다른 이름을 지어 주세요.', lineOf(nx.s));
      }
      if (t.x === 'for' && nx && nx.x === '(') {
        let d = 0, semi = 0, comma = 0, of = false, j = i + 1;
        for (; j < all.length; j++) { const x = all[j].x; if (x === '(') d++; else if (x === ')') { if (--d === 0) break; } else if (d === 1 && x === ';') semi++; else if (d === 1 && x === ',') comma++; else if (x === 'of' || x === 'in') of = true; }
        if (!of && semi < 2 && d === 0) return out('for의 괄호 안은 세미콜론(;)으로 세 칸을 나눠야 해요.', 'for (시작; 계속할 조건; 한 바퀴마다 할 일) 모양인지 보세요.', lineOf(t.s));
      }
    }
    if (/=</.test(src) && /Unexpected/.test(raw)) { const i = src.indexOf('=<'); return out('=< 라는 기호는 없어요.', '작거나 같다는 <= 로 써요.', lineOf(i)); }
    /* 괄호 짝 */
    const pair = { ')': '(', ']': '[', '}': '{' }, stack = [];
    for (const t of all) {
      if (t.t !== 'punc') continue;
      if (/^[([{]$/.test(t.x) || t.x === '${') stack.push(t);
      else if (pair[t.x]) {
        const o = stack.pop();
        if (!o) return out(`닫는 괄호 ${t.x} 가 하나 더 많아요.`, '짝이 맞는 여는 괄호가 있는지 보세요.', lineOf(t.s));
        const ox = o.x === '${' ? '{' : o.x;
        if (ox !== pair[t.x]) return out(`${lineOf(o.s)}번째 줄에서 연 ${o.x} 를 닫지 않고 ${t.x} 가 나왔어요.`, `${o.x} 의 짝을 먼저 닫아 주세요.`, lineOf(t.s));
      }
    }
    if (stack.length) {
      const o = stack.pop(), c = { '(': ')', '[': ']', '{': '}', '${': '}' }[o.x];
      return out(`${lineOf(o.s)}번째 줄에서 연 괄호 ${o.x} 를 닫지 않았어요.`, `알맞은 곳에 ${c} 를 붙여 주세요.`, lineOf(o.s));
    }
    /* acorn이 알려 준 이유 */
    let mm;
    if ((mm = raw.match(/Identifier '(.+)' has already been declared/))) return out(`${q(mm[1])} 상자는 이미 만들었어요.`, `값만 바꾸려면 앞의 let이나 const를 지우세요. ${q(`${mm[1]} = 새 값;`)}`);
    if (/'return' outside/.test(raw)) return out('return은 함수 안에서만 쓸 수 있어요.', '함수의 중괄호 { } 안에 있는지 보세요.');
    if (/Unsyntactic (break|continue)/.test(raw)) return out('break와 continue는 반복문 안에서만 쓸 수 있어요.', '반복문의 중괄호 { } 안에 있는지 보세요.');
    if (/rvalue|Invalid left-hand/.test(raw)) return out('= 왼쪽에는 상자 이름만 올 수 있어요.', '비교하려던 거라면 ===를 쓰세요.');
    if (/Identifier directly after number/.test(raw)) return out('숫자 바로 뒤에 글자가 붙어 있어요.', '이름은 숫자로 시작할 수 없어요. 글자라면 따옴표로 감싸 주세요.');
    if (/Unexpected character/.test(raw)) { const c = raw.match(/'(.+)'/); return out(`${c ? c[1] : '이 기호'} 는 코드에서 쓸 수 없는 기호예요.`, '지우고 다시 입력해 보세요.'); }
    if (/keyword/.test(raw)) { const c = raw.match(/'(.+)'/); return out(`이 자리에 올 수 없는 말이에요. ${q(c ? c[1] : '')}`, '앞 문장이 제대로 끝났는지, 이름으로 쓰지 않았는지 보세요.'); }
    /* 값과 값 사이 */
    const cur = idx < 0 ? null : all[idx], prev = idx < 0 ? all[all.length - 1] : all[idx - 1];
    const isVal = t => t && (/^(str|num|id|fn)$/.test(t.t) || /^[)\]]$/.test(t.x));
    if (cur && prev && isVal(prev) && /^(str|num|id|fn)$/.test(cur.t)) {
      if (lineOf(prev.s) === lineOf(cur.s)) return out(`두 값 사이에 기호가 빠졌어요. ${q(prev.x.slice(0, 20))} ${q(cur.x.slice(0, 20))}`, '이어 붙이려면 +, 여러 값을 넣으려면 쉼표(,)를 써요.', lineOf(cur.s));
    }
    if (!cur) return out('코드가 다 끝나지 않은 채로 멈췄어요.', '마지막 줄에 빠진 글자나 괄호가 있는지 보세요.', prev ? lineOf(prev.s) : 1);
    return out(`여기 앞에서 문장이 끊겼어요. ${q(cur.x.slice(0, 20))}`, '바로 앞에 빠진 기호나 오타가 있는지 보세요.', lineOf(cur.s));
  }

  /* ── 실행은 되지만 의심스러운 곳 ── */
  function lint(R) {
    const tips = [];
    if (!R.ast) return tips;
    const add = (n, ko) => tips.push({ line: n.loc.start.line, ko });
    walk(R.ast, (n, p) => {
      if (/^(If|While|DoWhile|Conditional)/.test(n.type) && n.test) {
        if (n.test.type === 'AssignmentExpression') add(n, '괄호 안의 = 는 비교가 아니라 담기예요. 같은지 물으려면 ===를 쓰세요.');
        if (n.test.type === 'ArrowFunctionExpression') add(n, '=> 는 함수 기호예요. 크거나 같다는 >= 로 써요.');
      }
      if (/^(If|For|While)/.test(n.type)) { const b = n.consequent || n.body; if (b && b.type === 'EmptyStatement') add(n, '괄호 ( ) 바로 뒤에 세미콜론(;)이 있어서 중괄호가 따로 놀아요. ;를 지워 보세요.'); }
      if (n.type === 'ExpressionStatement') {
        const e = n.expression;
        if (e.type === 'Identifier' && typeof R.vars[e.name] === 'function') add(n, `함수는 이름 뒤에 ( )를 붙여야 실행돼요. ${q(e.name + '()')}`);
        if (e.type === 'MemberExpression' && /^console\.log$/.test(R.src.slice(e.start, e.end))) add(n, 'console.log 뒤에 괄호 ( )를 붙여야 출력돼요.');
        if (e.type === 'BinaryExpression') add(n, '계산만 하고 결과를 담지 않았어요. 상자에 담거나 출력해 보세요.');
      }
      if (n.type === 'Literal' && typeof n.value === 'string' && /\$\{.*\}/.test(n.value)) add(n, '${ }는 따옴표가 아니라 백틱(`) 안에서만 값으로 바뀌어요.');
    });
    return tips;
  }

  /* 채점에서 쓰는 도우미 */
  function find(R, type, pred) {
    const r = [];
    R.ast && walk(R.ast, (n, p) => { if ((type instanceof RegExp ? type.test(n.type) : n.type === type) && (!pred || pred(n, p))) r.push(n); });
    return r;
  }

  /* 진짜 브라우저로 돌릴 코드의 문법만 살핀다. 괜찮으면 null */
  function syntax(src, module) {
    try { acorn.parse(src, { ecmaVersion: 'latest', sourceType: module ? 'module' : 'script', locations: true }); return null; } catch (e) {
      const line = e.loc ? e.loc.line : 1, text = src.split('\n')[line - 1] || '';
      if (/\bawait\b/.test(text) && !module) return { name: 'SyntaxError', raw: 'await is only valid in async functions', line, kind: 'syntax', ko: '[[await]]는 [[async]]가 붙은 함수 안에서만 쓸 수 있어요.', tip: '[[async function 이름() { }]] 안으로 옮기고, 그 함수를 불러 보세요. 화살표 함수라면 [[async () => { }]]예요.' };
      return explainSyntax(e, src);
    }
  }

  return { run, syntax, tokenize, fmt, peek, walk, find, lint, distance };
})();
if (typeof module !== 'undefined') module.exports = Engine;
