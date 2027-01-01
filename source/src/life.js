/* ═══════════════════════════════════════════════════════════
   5-2. 아기자기한 움직임과 층 눈금
   ═══════════════════════════════════════════════════════════ */

/* ── 별과 하트 뿌리기, 벽돌 날리기 ── */
const Fx = (() => {
  let layer = null; const pics = {};
  const stage = () => { if (!layer) layer = h('div', { class: 'fx', 'aria-hidden': 'true' }); if (!layer.isConnected) document.body.append(layer); return layer; };
  const pic = name => pics[name] ||= (() => { const c = canvas(9, 9); Art.emote(c, name); return `url(${c.toDataURL()})`; })();
  const center = el => { const r = el.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; };
  const COLORS = ['#ffd400', '#f58474', '#84c9f2', '#8fd384', '#f6a6bb', '#bfa6ec'];
  /* el(또는 [x, y])에서 퐁 하고 터진다 */
  function burst(el, n = 18, names = ['하트', '별', '꽃']) {
    if (calm.matches || !el) return;
    const [x, y] = Array.isArray(el) ? el : center(el), box = stage();
    for (let i = 0; i < n; i++) {
      const big = i % 3 === 0, a = -Math.PI / 2 + (Math.random() - 0.5) * 2.6, d = 60 + Math.random() * 110, dx = Math.cos(a) * d, dy = Math.sin(a) * d, turn = (Math.random() - 0.5) * 360;
      const b = h('i', { class: big ? 'big' : '', style: `left:${x}px;top:${y}px;${big ? `background-image:${pic(names[(i / 3) % names.length | 0])}` : `background:${COLORS[i % COLORS.length]}`}` });
      box.append(b);
      b.animate([{ transform: 'translate(-50%,-50%) scale(0.3)', opacity: 1 }, { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${turn * 0.6}deg) scale(1)`, opacity: 1, offset: 0.45, easing: 'ease-in' }, { transform: `translate(calc(-50% + ${dx * 1.15}px), calc(-50% + ${dy + 110}px)) rotate(${turn}deg) scale(0.9)`, opacity: 0 }], { duration: 850 + Math.random() * 450, easing: 'cubic-bezier(0.1, 0.8, 0.3, 1)' }).onfinish = () => b.remove();
    }
  }
  /* 벽돌(또는 전구) 한 장이 포물선을 그리며 윗줄의 제자리로 날아간다 */
  function brick(from, to, lamp) {
    if (calm.matches || !from || !to) return;
    const [x0, y0] = center(from), [x1, y1] = center(to), b = h('b', { class: lamp ? 'lamp' : '', style: `left:${x0}px;top:${y0}px` }), dx = x1 - x0, dy = y1 - y0, top = Math.min(0, dy) - 70;
    to.classList.add('coming'); stage().append(b);
    b.animate([{ transform: 'translate(-50%,-50%) scale(0.4) rotate(-20deg)' }, { transform: `translate(calc(-50% + ${dx * 0.35}px), calc(-50% + ${top}px)) scale(1.7) rotate(120deg)`, offset: 0.45, easing: 'ease-in' }, { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1) rotate(360deg)` }], { duration: 760, easing: 'ease-out' }).onfinish = () => { b.remove(); to.classList.remove('coming'); to.classList.add('laid'); burst(to, 6, ['별']); Sound.tap(); };
  }
  return { burst, brick, pic };
})();

/* ── 계절: 겨울 눈, 봄 꽃잎, 여름 반딧불, 가을 낙엽 ── */
const SEASON = (['겨울', '겨울', '봄', '봄', '봄', '여름', '여름', '여름', '가을', '가을', '가을', '겨울'])[new Date().getMonth()];
/* hole: 탑이 선 자리의 폭. 그 앞에는 조금만 흩날려서 방이 잘 보인다 */
function weatherOn(box, hole = () => 0, kind = () => '') {
  const c = canvas(10, 10, { class: 'weather' }); box.append(c);
  const fit = () => { c.width = Math.max(20, Math.ceil(box.clientWidth / 4)); c.height = Math.max(20, Math.ceil(box.clientHeight / 4)); }, ro = new ResizeObserver(fit); ro.observe(box); fit();
  const off = Ticker.add(t => Art.weather(c, t, kind() || SEASON, night(), hole() / 4));
  return () => { off(); ro.disconnect(); };
}

/* ── 층 눈금: 끌거나 눌러서 탑을 훑어보는 엘리베이터 ──
   spots[층] = 그 층을 나타내는 요소, built[층] = 다 지었는지, next = 공사 중인 층(없으면 0) */
function makeRail(scene, { spots, built, next = 0, titles }) {
  const N = spots.length - 1, car = canvas(20, 22, { class: 'rail-car' }), tip = h('div', { class: 'rail-tip' }), track = h('div', { class: 'rail-track' }), count = built.filter(Boolean).length;
  for (let no = N; no >= 1; no--) track.append(h('i', { class: (built[no] ? 'built' : no === next ? 'site' : '') + (no < N && FLOORS[no].zone !== FLOORS[no - 1].zone ? ' edge' : ''), style: `--band:${BAND[FLOORS[no - 1].zone]}` }));
  const el = h('div', { class: 'rail', role: 'slider', tabindex: '0', 'aria-orientation': 'vertical', 'aria-label': '층 눈금. 끌어서 원하는 층으로', 'aria-valuemin': 1, 'aria-valuemax': N }, h('b', { class: 'rail-sum' }, `${count}/${N}`), h('div', { class: 'rail-in' }, track, car, tip));
  let centers = null, at = 1, hide = 0, moving = 0, tour = 0, queued = false;
  /* 화면의 42% 높이에 걸린 층을 ‘지금 층’으로 본다. 맨 위와 맨 아래에서는 기준점이 끝까지 옮겨 가서 끝 층에도 닿는다 */
  const size = () => { const H = scene.clientHeight, M = Math.max(1, scene.scrollHeight - H); return { H, M, a: 0.42 * Math.min(H, M), b: 0.58 * Math.min(H, M) }; };
  const toY = s => { const { H, M, a, b } = size(); return s < a ? s * (1 + 0.42 * H / a) : s > M - b ? s + 0.42 * H + (s - M + b) * 0.58 * H / b : s + 0.42 * H; };
  const toScroll = y => { const { H, M, a, b } = size(); return y < a + 0.42 * H ? y / (1 + 0.42 * H / a) : y > M - b + 0.42 * H ? M - b + (y - M + b - 0.42 * H) / (1 + 0.58 * H / b) : y - 0.42 * H; };
  const measure = () => { const y0 = scene.getBoundingClientRect().top - scene.scrollTop; centers = spots.map(s => { if (!s) return 0; const r = s.getBoundingClientRect(); return r.top - y0 + r.height / 2; }); };
  const floorAt = y => { if (y <= centers[N]) return N + 0.5 * (1 - y / Math.max(1, centers[N])); for (let no = N; no > 1; no--) { const a = centers[no], b = centers[no - 1]; if (y <= b) return no - (y - a) / Math.max(1, b - a); } return 1 - 0.5 * (y - centers[1]) / Math.max(1, scene.scrollHeight - centers[1]); };
  const scrollOf = f => { const a = Math.floor(f); return toScroll(f >= N ? centers[N] * (N + 0.5 - f) * 2 : f < 1 ? centers[1] + (scene.scrollHeight - centers[1]) * (1 - f) * 2 : centers[a] + (centers[a + 1] - centers[a]) * (f - a)); };
  function show(f) {
    at = clamp(f, 0.5, N + 0.49); f = at; const no = clamp(Math.round(f), 1, N), state = built[no] ? '완공' : no === next ? '공사 중' : '설계도';
    el.style.setProperty('--y', `${(1 - (f - 0.5) / N) * 100}%`); tip.replaceChildren(h('b', {}, `${no}층`), ` ${titles[no]}`, h('small', {}, state)); tip.className = 'rail-tip ' + (built[no] ? 'built' : no === next ? 'site' : '');
    el.setAttribute('aria-valuenow', no); el.setAttribute('aria-valuetext', `${no}층 ${titles[no]}, ${state}`);
  }
  const peek = ms => { el.classList.add('open'); clearTimeout(hide); hide = setTimeout(() => el.classList.remove('open'), ms); };
  const onScroll = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; if (!centers) measure(); show(floorAt(toY(scene.scrollTop))); moving = performance.now(); peek(1300); }); };
  const goTo = (f, smooth) => { if (!centers) measure(); scene.scrollTo({ top: scrollOf(clamp(f, 0.5, N + 0.5)), behavior: smooth && !calm.matches ? 'smooth' : 'auto' }); };
  const stop = () => { cancelAnimationFrame(tour); tour = 0; };
  const drag = e => { const r = track.getBoundingClientRect(); goTo((1 - (e.clientY - r.top) / r.height) * N + 0.5); };
  el.addEventListener('pointerdown', e => { e.preventDefault(); stop(); el.setPointerCapture(e.pointerId); el.classList.add('drag'); measure(); drag(e); const end = () => { el.classList.remove('drag'); el.removeEventListener('pointermove', drag); el.removeEventListener('pointerup', end); el.removeEventListener('pointercancel', end); }; el.addEventListener('pointermove', drag); el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); });
  el.addEventListener('keydown', e => { const no = Math.round(at), to = { ArrowUp: no + 1, ArrowDown: no - 1, PageUp: no + 5, PageDown: no - 5, Home: N, End: 1 }[e.key]; if (to === undefined) return; e.preventDefault(); stop(); goTo(to, true); });
  scene.addEventListener('scroll', onScroll, { passive: true });
  for (const k of ['wheel', 'pointerdown', 'touchstart']) scene.addEventListener(k, stop, { passive: true });
  const ro = new ResizeObserver(() => { centers = null; }); ro.observe(scene); ro.observe(scene.firstElementChild);
  const off = Ticker.add(t => Art.lift(car, t, performance.now() - moving < 300));
  /* 1층부터 공사장까지 천천히 올라가며 보여 준다 */
  function ride(to) {
    stop(); measure(); const a = scrollOf(0.5), b = scrollOf(clamp(to, 1, N)), ms = clamp(to * 420, 1600, 15000), t0 = performance.now();
    if (calm.matches) { goTo(to); return; }
    const step = now => { const p = clamp((now - t0) / ms, 0, 1), q = p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2; scene.scrollTop = a + (b - a) * q; if (p < 1) tour = requestAnimationFrame(step); };
    tour = requestAnimationFrame(step);
  }
  return { el, goTo, ride, start() { measure(); show(floorAt(toY(scene.scrollTop))); peek(3200); }, stop() { stop(); off(); ro.disconnect(); clearTimeout(hide); } };
}
