/* Tests that need nothing but Node.   Run:  node tests/run.js
   They check the maths, the problem reader and the diagnosis logic.          */
'use strict';
const path = require('path'), fs = require('fs');
for (const f of ['math', 'graph', 'items', 'items-school', 'items-college', 'syllabus', 'problems', 'problems-more', 'engine', 'lessons', 'lessons-more', 'sim']) require(path.join(__dirname, '..', 'js', f + '.js'));
const { math: M, graph: G, items: I, problems: P, engine: E, sim: SIM, lessons: L, syllabus: Y } = BT;
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) pass++; else { fail++; console.log('  FAIL', name, extra === undefined ? '' : JSON.stringify(extra)); } };
const text = (it, v) => (it.type === 'num' ? I.fs(v) : it.type === 'set' ? v.map(I.fs).join(', ') : '' + v);

console.log('1. Knowledge map');
G.list.forEach(id => { G.SKILLS[id].needs.forEach(n => { ok('known prerequisite', !!G.SKILLS[n.id], [id, n.id]); ok('reason in both languages', n.why.en && n.why.hi, [id, n.id]); ok('no loops', !G.below(n.id).includes(id), [id, n.id]); }); ok('has a lesson', !!L[id], id); ok('has questions', !!I.MAKE[id], id); });
Object.values(I.MISC).forEach(m => ok('mistake points at a real skill', !m.to || G.SKILLS[m.to], m.id));

Y.SYL.forEach(c => Y.chapters(c).forEach(ch => ch.skills.forEach(id => ok('chapter lists a real skill', !!G.SKILLS[id], [c.id, id]))));
console.log(`   ${G.list.length} skills. Chapters with skills ready: ${Y.SYL.map(c => `${c.id}: ${Y.covered(c)}/${Y.chapters(c).length}`).join(', ')}`);

console.log('2. Question makers (300 of each kind)');
const dump = [];
G.list.forEach(id => [1, 2, 3].forEach(lv => { for (let k = 1; k <= 300; k++) {
  const it = I.make(id, lv, k), a = it.type === 'mcq' ? it.ans : I.ansText(it);
  ok('own answer is accepted', M.check(it, a).st === 'right', [id, lv, k]);
  it.misc.forEach(m => { const r = M.check(it, text(it, m.v)); ok('known mistake is recognised as wrong', r.st === 'wrong' && r.misc, [id, lv, k, m.id]); });
  ok('clean text', !/undefined|NaN|\[object/.test(JSON.stringify(it)), [id, lv, k]);
  if (k <= 100) dump.push({ id, lv, k, chk: it.chk, type: it.type, ans: a, q: it.q.en });
} }));

console.log('3. Checking typed answers');
const eq = P.read('x/3 + 1/2 = 5/6').item;
[['1', 'right'], ['x = 1', 'right'], ['2/2', 'right'], ['3', 'wrong'], ['', 'parse'], ['abc', 'parse']].forEach(([a, w]) => ok('equation answer ' + a, M.check(eq, a).st === w, M.check(eq, a)));
ok('3 is read as adding tops and bottoms', M.check(eq, '3').misc === 'tops_bottoms');
const ex = P.read('3(x+4)').item; [['3x+12', 'right'], ['12 + 3x', 'right'], ['3(x+4)', 'form'], ['3x+4', 'wrong']].forEach(([a, w]) => ok('expanding ' + a, M.check(ex, a).st === w, M.check(ex, a)));
const fr = P.read('5/6 - 1/2').item; [['1/3', 'right'], ['2/6', 'right'], ['0.33', 'form'], ['5/6 - 1/2', 'form'], ['1', 'wrong']].forEach(([a, w]) => ok('fraction ' + a, M.check(fr, a).st === w, M.check(fr, a)));
const fa = P.read('factorise x^2+5x+6').item; [['(x+3)(x+2)', 'right'], ['x^2+5x+6', 'form'], ['(x-2)(x-3)', 'wrong']].forEach(([a, w]) => ok('factors ' + a, M.check(fa, a).st === w, M.check(fa, a)));

console.log('4. Problem reader');
[['x/3 + 1/2 = 5/6', 'eq_frac', '1'], ['2x+3=11', 'eq_twostep', '4'], ['5 = x + 2', 'eq_onestep', '3'], ['3(x-2) = 2x+5', 'eq_multi', '11'], ['x/3 + x/2 = 5', 'eq_frac', '6'], ['x² - 5x + 6 = 0', 'quad_eq', '2, 3'], ['2x^2+3x-2=0', 'quad_eq', '-2, 1/2'], ['2 + 3 × 4', 'order_ops', '14'], ['1 1/2 + 2/3', 'frac_add', '13/6'], ['x^3 * x^4', 'exp_laws', 'x^7'], ['2^-3', 'exp_neg', '1/8'], ['(x^2-4)/(x-2)', 'alg_simplify', 'x + 2'], ['d/dx x^3 + 2x', 'deriv_poly', '3x^2 + 2'], ['derivative of x^5', 'power_rule', '5x^4'], ['lim x->2 (x^2-4)/(x-2)', 'limits', '4'], ['f(x)=x^2+1, find f(x+2)', 'functions', 'x^2 + 4x + 5'], ['slope of (1,2) and (3,6)', 'slope', '2'], ['LCM of 6 and 8', 'lcm', '24'], ['6/8', 'frac_equiv', '3/4'], ['७x = २१', 'eq_onestep', '3']]
  .forEach(([s, t, a]) => { const r = P.read(s); ok('reads ' + s, r.ok && r.topic === t && I.ansText(r.item) === a && M.check(r.item, a).st === 'right', r.ok ? [r.topic, I.ansText(r.item)] : r.why.en); if (r.ok) dump.push({ id: 'typed', chk: r.item.chk, type: r.item.type, ans: I.ansText(r.item), q: s }); });
// CBSE Class 10 to 12 and college problems. q is the same question for SymPy.
[['d/dx x^2 sin x', 'product_rule', { k: 'fdiff', s: 'x**2*sin(x)' }], ['differentiate e^(3x) + ln x', 'chain_rule', { k: 'fdiff', s: 'exp(3*x)+log(x)' }], ['derivative of (2x+1)^5', 'chain_rule', { k: 'fdiff', s: '(2*x+1)**5' }], ['d/dx x/(x+1)', 'product_rule', { k: 'fdiff', s: 'x/(x+1)' }], ['d/dx sin(x^2)', 'chain_rule', { k: 'fdiff', s: 'sin(x**2)' }], ['d/dx tan x', 'deriv_trans', { k: 'fdiff', s: 'tan(x)' }], ['d/dx sqrt(x)', 'deriv_trans', { k: 'fdiff', s: 'sqrt(x)' }], ['d/dx x^2 / (x^2 + 1)', 'product_rule', { k: 'fdiff', s: 'x**2/(x**2+1)' }], ['d/dx ln(3x+2)', 'chain_rule', { k: 'fdiff', s: 'log(3*x+2)' }], ['d/dx x e^x cos x', 'product_rule', { k: 'fdiff', s: 'x*exp(x)*cos(x)' }],
  ['∫ x^2 dx', 'integ_basic', { k: 'int', s: 'x**2' }], ['∫ x e^x dx', 'integ_parts', { k: 'int', s: 'x*exp(x)' }], ['∫ x sin 2x dx', 'integ_parts', { k: 'int', s: 'x*sin(2*x)' }], ['∫ ln x dx', 'integ_parts', { k: 'int', s: 'log(x)' }], ['∫ cos 3x dx', 'integ_sub', { k: 'int', s: 'cos(3*x)' }], ['∫ (2x+1)^3 dx', 'integ_sub', { k: 'int', s: '(2*x+1)**3' }], ['∫ (x+1)(x-2) dx', 'integ_basic', { k: 'int', s: '(x+1)*(x-2)' }], ['∫ 1/x^2 + sin x dx', 'integ_basic', { k: 'int', s: '1/x**2+sin(x)' }], ['∫ 1/(2x+3) dx', 'integ_sub', { k: 'int', s: '1/(2*x+3)' }],
  ['integrate 3x^2 + 2x from 0 to 2', 'integ_def', { k: 'py', s: 'integrate(3*x**2+2*x,(x,0,2))' }], ['∫_1^3 x^3 dx', 'integ_def', { k: 'py', s: 'integrate(x**3,(x,1,3))' }], ['∫_-1^2 (x^2 - x) dx', 'integ_def', { k: 'py', s: 'integrate(x**2-x,(x,-1,2))' }],
  ['det [[1,2],[3,4]]', 'determinant', { k: 'py', s: 'Matrix([[1,2],[3,4]]).det()' }], ['determinant of [1 2 3; 0 1 4; 5 6 0]', 'determinant', { k: 'py', s: 'Matrix([[1,2,3],[0,1,4],[5,6,0]]).det()' }], ['rank of [1 2 3; 2 4 6]', 'row_reduce', { k: 'py', s: 'Matrix([[1,2,3],[2,4,6]]).rank()' }], ['eigenvalues of [[4,1],[2,3]]', 'eigen', { k: 'py', s: 'list(Matrix([[4,1],[2,3]]).eigenvals())' }],
  ['x + y = 5, x - y = 1', 'lin_pair', { k: 'py', s: 'solve([x+y-5,x-y-1],[x,y])[x]' }], ['dy/dx = 3y, y(0)=2', 'de_sep', { k: 'ode', f: '3*y', x0: 0, y0: 2 }], ['dy/dx = 2x, y(0) = 3', 'de_sep', { k: 'ode', f: '2*x', x0: 0, y0: 3 }], ['dy/dx = 6 - 2y, y(0)=5', 'de_linear', { k: 'ode', f: '6-2*y', x0: 0, y0: 5 }], ["y'' - 3y' + 2y = 0", 'de_second', { k: 'py', s: 'solve(x**2-3*x+2,x)' }],
  ['laplace of t^2', 'laplace', { k: 'lap', f: 't**2' }], ['Laplace transform of 3e^(2t) + sin 2t', 'laplace', { k: 'lap', f: '3*exp(2*t)+sin(2*t)' }], ['laplace of t e^(-3t)', 'laplace', { k: 'lap', f: 't*exp(-3*t)' }], ['laplace of cos 4t', 'laplace', { k: 'lap', f: 'cos(4*t)' }],
  ['20% of 50', 'percent', { k: 'py', s: '10' }], ['log_2 8', 'logs', { k: 'py', s: 'log(8,2)' }], ['cos 120°', 'unit_circle', { k: 'py', s: 'cos(2*pi/3)' }], ['10th term of 2, 5, 8', 'progressions', { k: 'py', s: '29' }], ['median of 7, 1, 4', 'mean_data', { k: 'py', s: '4' }], ['distance between (1,2) and (4,6)', 'coord_dist', { k: 'py', s: '5' }], ['(2+3i)(1-i)', 'complex', { k: 'py', s: 'expand((2+3*I)*(1-I))' }], ['partial derivative of x^2 y + y^3 with respect to x', 'partial', { k: 'py', s: 'diff(x**2*y+y**3,x)' }]]
  .forEach(([s, t, chk]) => { const r = P.read(s); ok('reads ' + s, r.ok && r.topic === t && M.check(r.item, I.ansText(r.item)).st === 'right', r.ok ? [r.topic, I.ansText(r.item)] : r.why.en); if (r.ok) dump.push({ id: 'typed', chk, type: r.item.type, ans: I.ansText(r.item), q: s }); });
['∫ sin x from 0 to 1', '∫ e^(x^2) dx', 'eigenvalues of [[0,-1],[1,0]]', "y'' + 4y = 0", 'dy/dx = xy, y(0)=1', 'dy/dx = 3y', 'log_3 10', 'sin 45', '√16', 'fourier series of x', 'inverse laplace of 1/s', 'sin x = 1/2', 'hello', 'x/0 = 2', '((x+1', '2x+3y=5', 'x+1 = x+2', 'x^2+x+1=0', '1/x = 3', '', '<script>', '3x+2y', 'x^99 = 2'].forEach(s => { const r = P.read(s); ok('says no politely: ' + s, !r.ok && r.why.en && r.why.hi, r); });

console.log('5. Six pretend students');
SIM.PROFILES.forEach(p => { for (let seed = 1; seed <= 20; seed++) { const j = SIM.journey(p, seed); ok(p.id + ': finds exactly the planted gaps', j.found.slice().sort().join() === p.gaps.slice().sort().join(), [seed, j.found]); } const s = SIM.run(p, 1); console.log(`   ${p.id.padEnd(9)} planted ${(p.gaps.join(' + ') || 'none').padEnd(22)} found ${(SIM.journey(p, 1).found.join(' + ') || 'none').padEnd(22)} first diagnosis: ${s.asked.length} questions${E.slips(s).length ? ', slip noticed on ' + E.slips(s)[0] : ''}`); });
const a1 = SIM.run(SIM.PROFILES[5], 4), a2 = SIM.run(SIM.PROFILES[5], 4); ok('same answers give the same diagnosis', JSON.stringify(a1) === JSON.stringify(a2));

console.log('6. Many pretend students, one planted gap each (simulation, not real learners)');
[[0, 0], [0.05, 0.05], [0.1, 0.1], [0.15, 0.2]].forEach(([slip, guess]) => { const t = SIM.trial({ slip, guess, each: 10 }); console.log(`   slip ${slip * 100}%  guess ${guess * 100}%:  exact gap ${t.exact}/${t.n} (${(100 * t.exact / t.n).toFixed(0)}%), one step away ${t.near}, average ${(t.questions / t.n).toFixed(1)} questions, false alarms ${t.false}/${t.clean}`); if (!slip) ok('perfect answers give a perfect diagnosis', t.exact === t.n); });

fs.writeFileSync(path.join(__dirname, 'questions.json'), JSON.stringify(dump));
console.log(`\n${pass} checks passed, ${fail} failed. Wrote tests/questions.json for verify_sympy.py`);
process.exit(fail ? 1 : 0);
