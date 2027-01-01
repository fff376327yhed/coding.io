/* ═══════════════════════════════════════════════════════════
   2. 코드가 만나는 세상
   작은 화면(document), 가짜 시계, 색 이름, 채점 도우미
   ═══════════════════════════════════════════════════════════ */
const World = (() => {
  /* 학습자가 쓰는 색 이름 → 그림에 쓰는 색 [기본, 그늘, 빛] */
  const COLORS = {
    민트: ['#7fd6bd', '#5bb79d', '#a9ead7'], 하늘: ['#84c9f2', '#5ca8d8', '#b4e1fa'], 분홍: ['#f6a6bb', '#dd7f99', '#fccbd7'],
    노랑: ['#ffd44d', '#e0ab22', '#ffe891'], 주황: ['#f79448', '#d57128', '#fdbb82'], 빨강: ['#e5533f', '#b93a2b', '#f58474'],
    초록: ['#5bb35a', '#3d8c44', '#8fd384'], 파랑: ['#3f7fd9', '#2a5cad', '#7aabf0'], 보라: ['#9a79d6', '#7656b1', '#bfa6ec'],
    검정: ['#3a3f4d', '#272b36', '#565d70'], 하양: ['#f3f1ea', '#d3d0c4', '#ffffff'], 회색: ['#a7adb8', '#838a98', '#c8cdd6'],
    갈색: ['#a06a42', '#7a4c2c', '#c58f62'], 남색: ['#3b4a8f', '#29346b', '#6475bd'], 연두: ['#a5d65c', '#7fb23c', '#c9ec92']
  };
  const ALIAS = {
    mint: '민트', skyblue: '하늘', 하늘색: '하늘', pink: '분홍', 분홍색: '분홍', 핑크: '분홍', yellow: '노랑', 노란색: '노랑', 노랑색: '노랑', gold: '노랑', orange: '주황', 주황색: '주황',
    red: '빨강', 빨간색: '빨강', 빨강색: '빨강', green: '초록', 초록색: '초록', blue: '파랑', 파란색: '파랑', 파랑색: '파랑', purple: '보라', violet: '보라', 보라색: '보라', black: '검정', 검은색: '검정', 검정색: '검정',
    white: '하양', 하얀색: '하양', 흰색: '하양', 하양색: '하양', gray: '회색', grey: '회색', brown: '갈색', navy: '남색', lime: '연두', 연두색: '연두', 민트색: '민트'
  };
  const color = name => { const k = String(name ?? '').trim(); return COLORS[k] ? k : ALIAS[k.toLowerCase()] || null; };

  /* ── 작은 화면 ── */
  function makeDom(spec, onChange) {
    const els = {};
    const changed = el => onChange && onChange(el);
    for (const [id, s] of Object.entries(spec)) {
      let text = s.text || '';
      const on = {};
      const el = { onclick: null };
      const hide = (k, v) => Object.defineProperty(el, k, { value: v, enumerable: false });
      hide('isHostElement', true); hide('id', id); hide('tag', s.tag || 'div');
      const style = {};
      hide('style', new Proxy(style, { set(t, k, v) { t[k] = v; changed(el); return true; } }));
      for (const k of ['textContent', 'innerText', 'innerHTML']) Object.defineProperty(el, k, { get: () => text, set: v => { text = v == null ? '' : String(v); changed(el); }, enumerable: false });
      for (const k of ['hidden', 'disabled']) { let v = false; Object.defineProperty(el, k, { get: () => v, set: x => { v = !!x; changed(el); }, enumerable: false }); }
      hide('addEventListener', (type, f) => { if (typeof f === 'function') (on[type] ||= []).push(f); });
      hide('removeEventListener', (type, f) => { on[type] = (on[type] || []).filter(x => x !== f); });
      hide('handlers', type => [...(on[type] || []), ...(type === 'click' && typeof el.onclick === 'function' ? [el.onclick] : [])]);
      hide('listening', () => Object.values(on).some(a => a.length) || typeof el.onclick === 'function');
      els[id] = el;
    }
    const find = sel => { const m = /^#([\w-]+)$/.exec(String(sel).trim()); return m ? els[m[1]] || null : null; };
    return { els, document: { querySelector: find, getElementById: id => els[id] || null, title: '' } };
  }

  /* ── 시계 ── */
  function fakeClock() {
    let now = 0, id = 0, q = [];
    return {
      set(f, ms, repeat) { q.push({ id: ++id, at: now + Math.max(1, ms), ms: Math.max(1, ms), f, repeat }); return id; },
      clear(x) { q = q.filter(t => t.id !== x); },
      stop() { q = []; },
      tick(ms) {
        const end = now + ms;
        for (let guard = 0; guard < 5000; guard++) {
          const next = q.filter(t => t.at <= end).sort((a, b) => a.at - b.at || a.id - b.id)[0];
          if (!next) break;
          now = next.at;
          if (next.repeat) next.at += next.ms; else q = q.filter(t => t !== next);
          next.f();
        }
        now = end;
      }
    };
  }
  function liveClock() {
    const live = new Map(); let id = 0;
    return {
      set(f, ms, repeat) {
        const me = ++id, wait = Math.max(repeat ? 30 : 0, ms);
        live.set(me, repeat ? ['i', setInterval(f, wait)] : ['t', setTimeout(() => { live.delete(me); f(); }, wait)]);
        return me;
      },
      clear(x) { const t = live.get(x); if (t) { t[0] === 'i' ? clearInterval(t[1]) : clearTimeout(t[1]); live.delete(x); } },
      stop() { [...live.keys()].forEach(k => this.clear(k)); }
    };
  }

  /* ── 한 걸음(step)에 맞는 세상을 만들어 실행하기 ── */
  function exec(step, src, { set, random, clock, onDom, onLog, maxTrace } = {}) {
    const dom = step.dom ? makeDom(step.dom, onDom) : null;
    const timers = clock || fakeClock();
    /* set은 늘 새로 복사한다. 배열을 바꾸는 코드가 채점용 값을 더럽히지 않게 */
    const R = Engine.run(src, {
      set: set && JSON.parse(JSON.stringify(set)), random, timers, onLog, maxTrace,
      globals: ({ emit }) => ({
        ...(dom ? { document: dom.document } : {}),
        ...(step.music ? { play: note => emit('play', [String(note)]) } : {})
      })
    });
    R.dom = dom; R.clock = timers;
    R.click = sel => { const el = dom && dom.document.querySelector(sel); if (el && !el.disabled) el.handlers('click').forEach(f => R.fire(f, [{ type: 'click', target: el, preventDefault() {} }])); };
    return R;
  }

  /* ── 채점 도우미 h ── */
  function helper(step, R) {
    const src = R.src;
    const h = {
      color, start: step.start,
      outs: R.texts,
      last: R.outs.length ? R.outs[R.outs.length - 1].vals[0] : undefined,
      vals: R.outs.map(o => o.vals[0]),
      kind: name => (R.kinds || {})[name],
      has: (type, pred) => Engine.find(R, type, pred).length,
      logs: () => Engine.find(R, 'CallExpression', n => /^console\.log$/.test(src.slice(n.callee.start, n.callee.end))).length,
      uses: op => Engine.find(R, /^(Binary|Logical|Assignment|Update|Unary)Expression$/, n => n.operator === op).length,
      calls: name => Engine.find(R, 'CallExpression', n => n.callee.type === 'Identifier' && n.callee.name === name).length,
      rerun: (set, o) => exec(step, src, { set, ...o }),
      /* 학습자의 함수를 따로 불러 본다 */
      call(name, args) {
        const r = exec(step, src), f = r.vars[name];
        if (r.error) return { error: r.error };
        if (typeof f !== 'function') return { missing: true };
        r.outs.length = 0; r.events.length = 0;
        const value = r.fire(f, args);
        return { value, error: r.error, outs: r.outs.map(o => o.text), events: r.events };
      },
      /* 클릭과 시간을 흉내 낸다 */
      sim(o) {
        const r = exec(step, src, o);
        const s = {
          get error() { return r.error; },
          get outs() { return r.outs.map(o => o.text); },
          click(sel, n = 1) { while (n--) r.click(sel); return s; },
          tick(ms) { r.clock.tick(ms); return s; },
          text: sel => { const el = r.dom.document.querySelector(sel); return el ? el.textContent : ''; },
          vars: r.vars
        };
        return s;
      }
    };
    return h;
  }

  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const show = v => Engine.fmt(v, false);
  const lines = a => a.length ? a.map(x => `[[${x}]]`).join(' ') : '없음';
  /* 마지막 소리의 받침: 0 없음, 1 ㄹ, 2 그 밖. 영어 이름은 우리말로 읽은 소리로 어림한다 (name 네임, line 라인) */
  const CLOSED = new Set('cat hat hot pot bat robot rabbit carrot ticket basket target wallet chat shot spot format limit cut put get out it dot bag big pig'.split(' '));
  function final(text) {
    const t = String(text).replace(/[^가-힣A-Za-z0-9]+$/, ''), c = t.slice(-1);
    if (/[가-힣]/.test(c)) { const j = (c.charCodeAt(0) - 0xac00) % 28; return j === 8 ? 1 : j ? 2 : 0; }
    if (/\d/.test(c)) return /[178]/.test(c) ? 1 : /[036]/.test(c) ? 2 : 0;
    const w = (/[A-Z]?[a-z]+$|[A-Z]+$/.exec(t) || [''])[0].toLowerCase();
    if (w.length < 2) return /[lr]/.test(w) ? 1 : /[mn]/.test(w) ? 2 : 0;
    return w === 'me' ? 0 : CLOSED.has(w) || /(me|ne|m|n|ng|ck|ic|ok|op|ap|app|ip|ep|up|ab|ob)$/.test(w) ? 2 : /le?$/.test(w) ? 1 : 0;
  }
  /* 받침이 있으면 앞의 조사, 없으면 뒤의 조사 */
  const josa = (text, a, b) => final(text) ? a : b;
  const be = (v, raw) => { const t = raw ? String(v) : show(v); return t === '' ? '빈 글자예요' : `[[${t}]]${josa(t, '이에요', '예요')}`; };
  const seen = t => t === '' || t == null ? '아무것도 안 보여요' : `[[${t}]]${josa(t, '이', '가')} 보여요`;

  /* 목표 하나를 검사한다 → { ok, why, cases } */
  function judge(goal, step, R) {
    const h = helper(step, R);
    try {
      if (goal.cases) {
        const none = Object.keys(goal.cases[0][0]).find(k => !(R.kinds || {})[k]);
        if (none) return { ok: false, why: `[[${none}]] 상자가 아직 없어요. 이름을 똑같이 써서 만들어 주세요.` };
        const cases = goal.cases.map(([set, want]) => {
          const r = h.rerun(set), got = r.error ? null : r.texts;
          return { label: Object.entries(set).map(([k, v]) => `${k} = ${show(v)}`).join(', '), want, got, ok: !r.error && same(got, want) };
        });
        const miss = cases.find(c => !c.ok);
        return { ok: !miss, cases, why: miss ? `[[${miss.label}]]일 때 결과가 달라요. 나와야 할 출력: ${lines(miss.want)}, 지금 출력: ${miss.got ? lines(miss.got) : '에러'}` : '' };
      }
      if (goal.calls) {
        const cases = goal.calls.map(([name, args, want]) => {
          const r = h.call(name, args), label = `${name}(${args.map(show).join(', ')})`;
          const got = goal.prints ? r.outs : goal.plays ? (r.events || []).map(e => e.args[0]) : r.value;
          return { label, want, got, ok: !r.error && !r.missing && same(got, want), r };
        });
        const miss = cases.find(c => !c.ok);
        const say = v => goal.prints || goal.plays ? lines(v || []) : `[[${show(v)}]]`;
        return { ok: !miss, cases, why: !miss ? '' : miss.r.missing ? `[[${miss.label.split('(')[0]}]] 함수가 아직 없어요.` : miss.r.error ? `[[${miss.label}]] 부르기에서 에러가 나요. ${miss.r.error.ko}` : `[[${miss.label}]]의 결과가 달라요. 나와야 할 값: ${say(miss.want)}, 지금 값: ${say(miss.got)}` };
      }
      const v = goal.ok(R, h);
      return v === true ? { ok: true } : { ok: false, why: typeof v === 'string' ? v : goal.no || '' };
    } catch (e) {
      return { ok: false, why: goal.no || '아직이에요.' };
    }
  }
  function judgeAll(step, R) {
    const goals = (step.goals || []).map(g => R.error ? { ok: false, why: '' } : { ...judge(g, step, R) });
    return { goals, pass: !R.error && goals.every(g => g.ok) };
  }

  return { COLORS, color, makeDom, fakeClock, liveClock, exec, judge, judgeAll, helper, josa, final, be, seen };
})();
if (typeof module !== 'undefined') module.exports = World;
