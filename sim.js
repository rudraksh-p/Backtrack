/* ============================================================================
   sim.js  -  Pretend students, used to test the engine and to demo it.

   These are computer-made students with KNOWN gaps, so we can check whether the
   engine finds the gap we planted. They are not real learners, and results from
   them say nothing about how much real students improve.
   ========================================================================== */
(function (BT) {
  'use strict';
  const M = BT.math, G = BT.graph, I = BT.items, E = BT.engine, T = I.T;

  const PROFILES = [
    { id: 'strong', name: T('Strong foundations', 'मज़बूत नींव'), about: T('Knows every skill beneath the topic. Only the topic itself is new.', 'नीचे का हर कौशल आता है। सिर्फ़ विषय नया है।'), src: 'd/dx x^3 + 2x', gaps: [], slip: 0, guess: 0 },
    { id: 'one', name: T('One specific gap', 'एक खास कमी'), about: T('Cannot find common denominators.', 'समान हर नहीं निकाल पाता।'), src: 'x/3 + 1/2 = 5/6', gaps: ['lcm'], slip: 0, guess: 0 },
    { id: 'many', name: T('Several linked gaps', 'कई जुड़ी हुई कमियाँ'), about: T('Unsure of opening brackets and of laws of exponents.', 'कोष्ठक खोलने और घातांक के नियमों में दिक्कत।'), src: 'lim x->3 (x^2 - 9)/(x - 3)', gaps: ['distribute', 'exp_laws'], slip: 0, guess: 0 },
    { id: 'careless', name: T('Careless now and then', 'कभी-कभी लापरवाही'), about: T('Knows everything but makes a small slip on the second question.', 'सब आता है, पर दूसरे सवाल में छोटी चूक करता है।'), src: 'x/3 + 1/2 = 5/6', gaps: [], slip: 0, slipAt: [2], guess: 0 },
    { id: 'guess', name: T('Lucky guess', 'तुक्के से सही'), about: T('Does not know how to add fractions, but guesses the first one right.', 'भिन्न जोड़ना नहीं आता, पर पहला तुक्का सही लग जाता है।'), src: 'x/3 + 1/2 = 5/6', gaps: ['frac_add'], slip: 0, guess: 0, luckyFirst: 'frac_add' },
    { id: 'old', name: T('Gap from years ago', 'सालों पुरानी कमी'), about: T('Working on Class 11 differentiation, but adding negative numbers (Class 6) is shaky.', 'कक्षा 11 का अवकलन कर रहा है, पर ऋण संख्याओं का जोड़ (कक्षा 6) कमज़ोर है।'), src: 'd/dx 4x^2 + 3/x^2', gaps: ['int_add'], slip: 0, guess: 0 }
  ];

  PROFILES.push({ id: 'college', name: T('First-year college', 'कॉलेज का पहला साल'), about: T('Stuck on eigenvalues in LAFA. The real trouble is multiplying with signs (Class 7).', 'LAFA में आइगेनमान पर अटका है। असली दिक्कत चिह्नों के साथ गुणा (कक्षा 7) में है।'), src: 'eigenvalues of [[4, 1], [2, 3]]', gaps: ['int_mul'], slip: 0, guess: 0 });

  // A skill fails if it, or anything beneath it, is one of the planted gaps.
  const fails = (p, id) => G.below(id).some(x => p.gaps.includes(x));

  // What this student types. Returns { given, dk }.
  function reply(p, item, r, nth, seen) {
    const right = () => (item.type === 'mcq' ? '' + item.ans : I.ansText(item));
    const offBy = () => (item.type === 'num' ? I.fs(M.radd(item.ans, M.R(1))) : item.type === 'mcq' ? '' + ((item.ans + 1) % item.opts.length) : item.type === 'set' ? item.ans.map(a => I.fs(M.radd(a, M.R(1)))).join(', ') : item.type === 'fn' ? `(${item.ans}) + x + 1` : item.ans + ' + 1');
    if (!fails(p, item.skill)) return { given: (p.slipAt && p.slipAt.includes(nth)) || r.next() < p.slip ? offBy() : right() };
    if (p.luckyFirst === item.skill && !seen) return { given: right() };
    if (r.next() < p.guess) return { given: right() };
    if (item.misc.length && r.next() < 0.7) { const v = item.misc[0].v; return { given: item.type === 'num' ? I.fs(v) : item.type === 'set' ? v.map(I.fs).join(', ') : '' + v }; }
    return r.next() < 0.5 ? { dk: true } : { given: offBy() };
  }

  // Take one step of a diagnosis for a pretend student.
  function step(s, p, r) {
    const q = E.next(s);
    if (!q) return null;
    const seen = s.asked.some(a => a.skill === q.item.skill), a = reply(p, q.item, r, s.asked.length + 1, seen);
    const res = a.dk ? { st: 'wrong' } : M.check(q.item, a.given);
    return E.answer(s, q.item, res, { dk: a.dk, given: a.given });
  }
  function run(p, seed) {
    const prob = BT.problems.read(p.src), s = E.start(prob.topic, prob.item, {}, seed || 1), r = M.rng((seed || 1) * 31);
    while (step(s, p, r));
    return s;
  }

  // The whole journey: diagnose, repair, diagnose again, until ready to return.
  function journey(p, seed) {
    const s = run(p, seed), r = M.rng((seed || 1) * 53), found = [];
    p = Object.assign({}, p, { gaps: p.gaps.slice() });
    for (let g = 0; g < 8; g++) {
      const root = E.roots(s)[0];
      if (root === s.topic) break;
      found.push(root); p.gaps = p.gaps.filter(x => x !== root);
      E.repaired(s, root);
      while (step(s, p, r));
    }
    return { s, found };
  }

  // Many students, each with one planted gap. How often is that exact gap found?
  function trial(opts) {
    const out = { n: 0, exact: 0, near: 0, questions: 0, false: 0, clean: 0 };
    const topics = opts.topics || ['eq_frac', 'lin_pair', 'quad_formula', 'trig_identity', 'coord_dist', 'alg_simplify', 'limits', 'deriv_poly', 'chain_rule', 'deriv_app', 'integ_def', 'integ_parts', 'de_linear', 'mat_inverse', 'cond_prob', 'extrema2', 'de_second', 'laplace_inv', 'eigvec', 'lin_indep', 'newton', 'fourier'];
    for (const topic of topics) for (const gap of [null].concat(G.below(topic).filter(x => x !== topic))) for (let k = 1; k <= opts.each; k++) {
      const p = { gaps: gap ? [gap] : [], slip: opts.slip, guess: opts.guess };
      const seed = k * 97 + topic.length * 13 + (gap ? gap.length * 7 + G.list.indexOf(gap) : 0);
      const item = I.make(topic, 2, seed), s = E.start(topic, item, {}, seed), r = M.rng(seed * 31);
      while (step(s, p, r));
      const roots = E.roots(s);
      if (!gap) { out.clean++; if (roots[0] !== topic) out.false++; continue; }
      out.n++; out.questions += s.asked.length;
      if (roots.includes(gap)) out.exact++;
      else if (roots.some(x => G.SKILLS[x].needs.some(n => n.id === gap) || G.SKILLS[gap].needs.some(n => n.id === x))) out.near++;
    }
    return out;
  }

  BT.sim = { PROFILES, step, run, journey, trial, reply };
})(globalThis.BT = globalThis.BT || {});
