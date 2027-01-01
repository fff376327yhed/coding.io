/* ═══════════════════════════════════════════════════════════
   5-12. 코드 대결
   턴마다 두 쪽의 코드가 처음부터 실행되고, 맨 처음 부른 기술 하나를 쓴다.
   남의 코드도 돌리기 때문에 실행기의 안전 모드(safe)만 쓴다. 주사위도 씨앗으로 굴려서 같은 대결은 늘 똑같이 나온다
   ═══════════════════════════════════════════════════════════ */
const Duel = (() => {
  const FULL = 100, TURNS = 40, TOP = 9;
  const SKILL = {
    attack: ['공격', 0, '10에서 14만큼 때리고, 힘이 1 차요'], guard: ['막기', 0, '이번 턴에 맞는 피해를 크게 줄이고, 힘이 1 차요'], charge: ['힘 모으기', 0, '힘이 3 차요. 대신 이번 턴에는 조금 더 아프게 맞아요'],
    smash: ['강타', 3, '힘 3을 써서 30에서 36만큼 때려요'], heal: ['회복', 2, '힘 2를 써서 체력을 22 채워요']
  };
  const dice2 = seed => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const view = f => Object.freeze({ hp: f.hp, energy: f.energy, last: f.last });
  /* 한 턴의 생각: 코드를 돌려서 무엇을 할지 알아낸다 */
  function think(src, me, you, turn, random) {
    const out = { act: '', say: '', line: 0, error: null }, R = Engine.run(src, { safe: true, maxTrace: 0, maxSteps: 3000, maxMs: 120, random, globals: ({ stop }) => ({ me: view(me), you: view(you), turn, say: t => { if (!out.say) out.say = String(t ?? '').slice(0, 40); }, ...Object.fromEntries(Object.keys(SKILL).map(k => [k, () => { out.act = k; stop(); }])) }) });
    if (R.error) { out.line = R.error.line; if (R.error.kind !== 'stop') { out.error = { line: R.error.line, ko: R.error.ko, tip: R.error.tip }; out.act = ''; } } return out;
  }
  /* 대결 전체를 한꺼번에 계산하고, 화면은 그것을 되살려 보여 준다 */
  function fight(a, b, seed = 1) {
    const r = dice2(seed), mk = f => ({ hp: f.hp || FULL, max: f.hp || FULL, energy: 1, last: '', power: f.power || 1 }), A = mk(a), B = mk(b), turns = [];
    for (let turn = 1; turn <= TURNS && A.hp > 0 && B.hp > 0; turn++) {
      const p = think(a.code, A, B, turn, r), q = think(b.code, B, A, turn, r);
      const plan = (t, me) => { const o = { act: t.act, say: t.say, line: t.line, error: t.error, dmg: 0, heal: 0, weak: false }; if (o.act && SKILL[o.act][1] > me.energy) { o.weak = true; o.tried = o.act; o.act = ''; } return o; }, x = plan(p, A), y = plan(q, B), roll = () => r();
      const hit = (o, me, you, they) => { const n = roll(); if (o.act !== 'attack' && o.act !== 'smash') return; let d = (o.act === 'attack' ? 10 + n * 4 : 30 + n * 6) * me.power; if (they.act === 'guard') d *= o.act === 'smash' ? 0.45 : 0.3; if (they.act === 'charge') d *= 1.2; o.dmg = Math.round(d); };
      hit(x, A, B, y); hit(y, B, A, x);
      for (const [o, me] of [[x, A], [y, B]]) { if (o.act) me.energy = Math.min(TOP, me.energy - SKILL[o.act][1] + ({ attack: 1, guard: 1, charge: 3 }[o.act] || 0)); if (o.act === 'heal') { o.heal = Math.min(22, me.max - me.hp); me.hp += o.heal; } me.last = o.act; }
      A.hp = Math.max(0, A.hp - y.dmg); B.hp = Math.max(0, B.hp - x.dmg); turns.push({ turn, a: { ...x, hp: A.hp, energy: A.energy }, b: { ...y, hp: B.hp, energy: B.energy } });
    }
    const left = A.hp / A.max - B.hp / B.max; return { turns, a: { max: A.max }, b: { max: B.max }, win: A.hp <= 0 && B.hp <= 0 ? 0 : B.hp <= 0 ? 1 : A.hp <= 0 ? -1 : Math.abs(left) < 0.02 ? 0 : left > 0 ? 1 : -1 };
  }
  const code = (...l) => l.join('\n');
  /* 버그 사다리. hp와 power로 어려운 정도를 맞추고, 상대 코드는 언제든 볼 수 있다 */
  const MONSTERS = [
    { id: 'm1', name: '꼬마 버그', hp: 60, tip: '짝수 턴에만 공격해요. 기술 하나만 불러도 이길 수 있어요.', code: code('if (turn % 2 === 0) {', '  attack();', '}') },
    { id: 'm2', name: '세미콜론 달팽이', hp: 78, tip: '홀수 턴에는 껍데기에 숨어요. 그때 때리면 거의 안 아파요.', code: code('if (turn % 2 === 1) {', '  guard();', '} else {', '  attack();', '}') },
    { id: 'm3', name: '무한 루프 지렁이', hp: 108, tip: '공격만 해요. 그런데 내 공격만으로는 못 이겨요. 힘이 3 모이면 강타를 쓰세요. me.energy로 힘을 알 수 있어요.', code: code('while (true) {', '  attack();', '}') },
    { id: 'm4', name: '널 박쥐', hp: 100, tip: '체력이 낮아지면 회복해요. 강타로 크게 때려서 회복할 틈을 주지 마세요.', code: code('if (me.hp < 45 && me.energy >= 2) {', '  heal();', '} else {', '  attack();', '}') },
    { id: 'm5', name: '언디파인드 유령', hp: 130, tip: '힘을 모았다가 강타해요. you.energy가 3 이상이면 막을 때예요.', code: code('if (me.energy >= 3) {', '  say("받아라!");', '  smash();', '} else {', '  charge();', '}') },
    { id: 'm6', name: '괄호 집게', hp: 88, tip: '내 힘이 3이 되면 막아요. 상대가 강타할 것 같으면 나도 막고, 체력이 50보다 낮으면 회복하세요.', code: code('if (you.energy >= 3 && me.last !== "guard") {', '  guard();', '} else if (me.energy >= 3) {', '  smash();', '} else {', '  attack();', '}') },
    { id: 'm7', name: '난수 젤리', hp: 86, tip: '무엇을 할지 주사위로 정해요. 막기, 회복, 강타를 모두 써서 오래 버티세요.', code: code('const dice = Math.random();', 'if (me.energy >= 3 && dice < 0.6) {', '  smash();', '} else if (dice < 0.75) {', '  attack();', '} else {', '  guard();', '}') },
    { id: 'm8', name: '스코프 거미', hp: 98, tip: '회복하면서 강타도 해요. 체력이 45보다 낮으면 회복하고, 힘이 모이면 바로 강타하세요.', code: code('const low = me.hp < 50;', 'if (low && me.energy >= 2 && you.energy < 3) {', '  heal();', '} else if (me.energy >= 4) {', '  smash();', '} else {', '  attack();', '}') },
    { id: 'm9', name: '콜백 문어', hp: 130, power: 1.05, tip: '내가 막으면 힘을 모으고, 안 막으면 강타해요. 막기를 두 번 이어 쓰지 말고, 막은 다음에 되갚으세요.', code: code('function danger() {', '  return you.energy >= 3 && you.last !== "smash";', '}', 'if (danger() && me.last !== "guard") {', '  guard();', '} else if (me.energy >= 3 && you.last !== "guard") {', '  smash();', '} else if (you.last === "guard") {', '  charge();', '} else {', '  attack();', '}') },
    { id: 'm10', name: '버그 대왕', hp: 95, power: 1.1, tip: '내 힘이 3이 되면 막아요. 힘을 아껴 두었다가, you.last가 "guard"일 때 강타하세요.', code: code('const scary = you.energy >= 3 && you.last !== "smash";', 'if (me.hp < 60 && me.energy >= 2 && !scary) {', '  say("아직이다!");', '  heal();', '} else if (scary && me.last !== "guard") {', '  guard();', '} else if (me.energy >= 3) {', '  say("버그 폭풍!");', '  smash();', '} else {', '  attack();', '}') }
  ];
  /* 아직 대결 코드를 올리지 않은 이웃은 지은 층에 맞는 연습 코드로 싸운다 */
  const PRACTICE = [[0, code('attack();')], [8, code('if (me.energy >= 3) {', '  smash();', '} else {', '  attack();', '}')], [16, code('if (you.energy >= 3 && me.last !== "guard") {', '  guard();', '} else if (me.energy >= 3) {', '  smash();', '} else {', '  attack();', '}')]];
  const practice = f => PRACTICE.filter(([n]) => (f || 0) >= n).pop()[1];
  const START = code('// 턴마다 이 코드가 처음부터 실행돼요.', '// 맨 처음 부른 기술 하나를 써요.', 'attack();');
  const WORDS = [['attack();', SKILL.attack[2]], ['guard();', SKILL.guard[2]], ['charge();', SKILL.charge[2]], ['smash();', SKILL.smash[2]], ['heal();', SKILL.heal[2]], ['say("덤벼라!");', '말풍선. 기술을 부르기 전에 써요'], ['me.hp', '내 체력. 100에서 시작해요'], ['me.energy', '내 힘. 1에서 시작하고 9까지 모여요'], ['me.last', '내가 바로 전에 쓴 기술 이름. 예: "guard"'], ['you.hp', '상대 체력. you.energy, you.last도 있어요'], ['turn', '지금 몇 번째 턴인지. 1부터 세요'], ['if (me.energy >= 3) {\n  smash();\n} else {\n  attack();\n}', '힘이 모이면 강타하기'], ['if (you.energy >= 3) {\n  guard();\n}', '상대가 강타할 것 같으면 막기'], ['if (me.hp < 40 && me.energy >= 2) {\n  heal();\n}', '위험하면 회복하기']];
  return { FULL, TURNS, SKILL, MONSTERS, START, WORDS, think, fight, practice, dice2 };
})();
if (typeof module !== 'undefined') module.exports = Duel;
