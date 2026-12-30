/* ============================================================================
   problems.js  -  Reads the problem a student types and works out
     - which skill it needs
     - its exact answer and working
     - which quick checks can reuse the student's OWN numbers

   It never guesses. If it cannot read something it says so and why.
   read(text) returns { ok:true, item, topic } or { ok:false, why, suggest }
   ========================================================================== */
(function (BT) {
  'use strict';
  const M = BT.math, I = BT.items, { R, rdiv, rstr } = M, { T, Q, st, fs, poly } = I;
  const no = (en, hi, suggest) => ({ ok: false, why: T(en, hi), suggest: suggest || [] });

  // Kinds of problem we recognise but cannot read yet. We say so and offer the skill instead.
  const LATER = [
    [/\b(sin|cos|tan|cot|sec|cosec|theta)|θ|त्रिकोणमिति/i, T('trigonometry', 'त्रिकोणमिति'), ['trig_ratio', 'trig_identity', 'unit_circle']],
    [/\b(log|ln)|लघुगणक/i, T('logarithm', 'लघुगणक'), ['logs']],
    [/\b(matrix|matrices)\b|आव्यूह/i, T('matrix', 'आव्यूह'), ['matrix_ops', 'mat_inverse', 'row_reduce']],
    [/√|\bsqrt\b|\broot\b/i, T('square root', 'वर्गमूल'), ['pythag', 'quad_formula']],
    [/\bprobab\w*/i, T('probability', 'प्रायिकता'), ['prob_basic', 'cond_prob']],
    [/\bvector|सदिश/i, T('vector', 'सदिश'), ['vectors']],
    [/fourier|फूरिये/i, T('Fourier', 'फूरिये'), ['fourier']],
    [/%|\bpercent/i, T('percentage', 'प्रतिशत'), ['percent']]
  ];

  const pack = (src, skill, it, shown) => {
    it = I.finish(it); it.skill = skill; it.level = 2; it.ref = { src }; it.own = true;
    return { ok: true, topic: skill, item: it, shown };
  };

  function read(raw) {
    const src = String(raw || '').trim().slice(0, 160);
    if (!src) return no('Type a problem first.', 'पहले एक सवाल लिखो।');
    try {
      const more = BT.problems.extra && BT.problems.extra(src); if (more) return more;
      for (const [re, name, sk] of LATER) if (re.test(src)) return no(`We cannot read this kind of ${name.en} problem yet.`, `हम अभी इस तरह का ${name.hi} वाला सवाल नहीं पढ़ सकते।`, sk);
      return understand(src) || no('We could not read this. Check the brackets and signs, or pick a topic below.', 'हम इसे पढ़ नहीं पाए। कोष्ठक और चिह्न जाँचो, या नीचे से विषय चुनो।'); }
    catch (e) {
      const m = e.message;
      if (m === 'divide by zero') return no('This has a division by zero, so it has no value.', 'इसमें शून्य से भाग है, इसलिए इसका कोई मान नहीं है।');
      if (m === 'number too big') return no('These numbers are too large for this version.', 'ये संख्याएँ इस संस्करण के लिए बहुत बड़ी हैं।');
      if (m === 'power') return no('Only whole-number powers up to 40 are covered.', 'केवल 40 तक की पूर्णांक घातें शामिल हैं।');
      if (m === 'x below') return no('Equations with the letter in a denominator are not covered yet.', 'जिन समीकरणों में अक्षर हर में हो, वे अभी शामिल नहीं हैं।', ['eq_frac', 'alg_simplify']);
      if (m === 'bracket') return no('A bracket is not closed. Add the missing one and try again.', 'एक कोष्ठक बंद नहीं है। उसे बंद करके फिर कोशिश करो।');
      return no('We could not read this. Check the brackets and signs, or pick a topic below.', 'हम इसे पढ़ नहीं पाए। कोष्ठक और चिह्न जाँचो, या नीचे से विषय चुनो।');
    }
  }

  const FILL = /\b(please|solve|simplify|calculate|evaluate|find|the|value|of|what|is|compute|equation|for|x\s*:|question|expression|with respect to x|w\.?r\.?t\.?\s*x)\b[:.]?|हल करो|सरल करो|मान निकालो|\?/gi;

  function understand(src) {
    let m;
    // Two points: slope
    if (/slope|gradient|ढाल/i.test(src)) {
      const n = (M.clean(src).match(/-?\d+/g) || []).map(Number);
      if (n.length !== 4) return no('For slope, give two points like (1, 2) and (3, 6).', 'ढाल के लिए दो बिंदु लिखो, जैसे (1, 2) और (3, 6)।', ['slope']);
      if (n[0] === n[2]) return no('Both points have the same x, so the line is vertical and has no slope.', 'दोनों बिंदुओं का x समान है, इसलिए रेखा खड़ी है और उसका ढाल परिभाषित नहीं है।', ['slope']);
      return pack(src, 'slope', I.slopeQ(n[0], n[1], n[2], n[3]));
    }
    if (/\blcm\b|common denominator|लघुत्तम/i.test(src)) {
      const n = (src.match(/\d+/g) || []).map(Number);
      if (n.length !== 2 || n.some(k => k < 2 || k > 60)) return no('Give two numbers from 2 to 60.', '2 से 60 तक की दो संख्याएँ लिखो।', ['lcm']);
      const it = I.MAKE.lcm(null, 2, { a: n[0], b: n[1] });
      it.q = T(`Find the LCM of ${n[0]} and ${n[1]}`, `${n[0]} और ${n[1]} का LCM निकालो`);
      return pack(src, 'lcm', it);
    }
    // Limit: "lim x->2 (x^2-4)/(x-2)"
    if ((m = /lim\w*\s*(?:as\s*)?\(?\s*([a-z])\s*(?:->|→|=>|to|tends to|approaches)\s*(-?\d+|∞|inf\w*)\s*\)?\s*(?:of)?\s*(.+)$/i.exec(src))) {
      if (/∞|inf/i.test(m[2])) return no('Limits at infinity are not covered yet.', 'अनंत पर सीमा अभी शामिल नहीं है।', ['limits']);
      return limit(src, m[1], +m[2], m[3]);
    }
    // Derivative
    if (/d\s*\/\s*dx|differentiat|derivative|अवकल/i.test(src)) {
      const body = src.replace(/d\s*\/\s*dx|differentiate|differentiation|derivative|with respect to x|w\.?r\.?t\.?\s*x|\bof\b|\bfind\b|\bthe\b|अवकलन|अवकलज|करो|निकालो|का(?=\s|$)|[:?]/gi, ' ').replace(/^\s*(y|f\s*\(\s*x\s*\))\s*=/i, '').trim();
      return derivative(src, body);
    }
    // f(x) = ... , f(3)
    if ((m = /f\s*\(\s*x\s*\)\s*=\s*(.+?)[,;.]?\s*(?:find|then|what is|तो)?\s*f\s*\(\s*([^)]+)\s*\)/i.exec(src))) return func(src, m[1], m[2]);

    if (/factor|गुणनखंड/i.test(src)) return factor(src, src.replace(/factori[sz]e|factor|गुणनखंड|करो|:/gi, ' '));
    const body = src.replace(/expand|कोष्ठक खोलो/gi, ' ').replace(FILL, ' ').trim();
    if (!body) return null;
    if (/[a-z]{3,}/i.test(body) || /[\u0900-\u0965\u0970-\u097F]/.test(body)) return no('We can read maths, but not word problems yet. Type only the equation or expression.', 'हम गणित पढ़ सकते हैं, पर शब्दों वाले सवाल अभी नहीं। केवल समीकरण या व्यंजक लिखो।');
    const eq = body.split('=');
    if (eq.length > 2) return no('Type one equation at a time.', 'एक बार में एक ही समीकरण लिखो।');
    return eq.length === 2 ? equation(src, eq[0], eq[1]) : expression(src, body);
  }

  /* ---------- Equations ---------- */
  function equation(src, a, b) {
    if (!b.trim() || !a.trim()) return no('One side of the equation is empty.', 'समीकरण का एक पक्ष खाली है।');
    const l = M.parse(a), r = M.parse(b), pl = poly(l), pr = poly(r), d = M.psub(pl, pr);
    const vars = [...new Set([...M.varsOf(pl), ...M.varsOf(pr)])];
    if (vars.length > 1) return no('This has more than one unknown. Type both equations, with a comma between them.', 'इसमें एक से ज़्यादा अज्ञात हैं। दोनों समीकरण लिखो, बीच में अल्पविराम लगाकर।', ['lin_pair']);
    if (!vars.length) return no('There is no unknown letter in this equation.', 'इस समीकरण में कोई अज्ञात अक्षर नहीं है।');
    const v = vars[0], shown = M.str(l) + ' = ' + M.str(r), deg = M.degree(d, v);
    if (M.isZero(d)) return no('Both sides are always equal, so every number works.', 'दोनों पक्ष हमेशा बराबर हैं, इसलिए हर संख्या उत्तर है।');
    if (deg === 0) return no('The unknown cancels out and nothing can satisfy this equation.', 'अज्ञात कट जाता है और कोई संख्या इसे सही नहीं बनाती।');
    if (deg === 2) return quadratic(src, d, v, shown);
    if (deg > 2) return no('Only linear and quadratic equations can be typed for now.', 'अभी केवल रैखिक और द्विघात समीकरण शामिल हैं।', ['quad_eq', 'eq_multi']);

    const hasDiv = t => M.some(t, x => x.t === 'div' || (x.t === 'num' && x.v.d > 1));
    const bracket = t => M.some(t, x => (x.t === 'mul' || x.t === 'div') && ((M.isSum(x.a) && M.hasVar(x.a)) || (x.b && M.isSum(x.b) && M.hasVar(x.b))));
    const A = M.coef(pl, v, 1), B = M.constOf(pl), A2 = M.coef(pr, v, 1), C = M.constOf(pr);
    const divs = t => (t.t === 'div' ? 1 : 0) + (t.a ? divs(t.a) : 0) + (t.b ? divs(t.b) : 0);
    const fractionsAround = divs(l) + divs(r) > 1 || [B, C].some(k => k.d > 1) || (hasDiv(l) && bracket(l)) || (hasDiv(r) && bracket(r)) || (A2.n && (A.d > 1 || A2.d > 1));
    let skill;
    if (fractionsAround) skill = 'eq_frac';
    else if (bracket(l) || bracket(r) || (A.n && A2.n)) skill = 'eq_multi';
    else {
      const x = A.n ? [A, B, C] : [A2, C, B];           // letter could be on the right: 5 = x + 2
      const ops = (M.req(x[0], R(1)) ? 0 : 1) + (x[1].n ? 1 : 0) + (x[0].n !== 1 && x[0].d !== 1 ? 1 : 0);
      skill = ops > 1 || M.leaves(l) + M.leaves(r) > 5 ? 'eq_twostep' : 'eq_onestep';
    }
    const it = I.linear(M.str(l) + ' = ' + M.str(r));
    // Wrong answers from two common slips: opening a bracket on the first term only,
    // and moving an x term across without changing its sign.
    const broken = t => (t.t === 'mul' && !M.hasVar(t.a) && M.isSum(t.b) ? { t: t.b.t, a: { t: 'mul', a: t.a, b: t.b.a }, b: t.b.b } : Object.assign({}, t, t.a ? { a: broken(t.a) } : {}, t.b ? { b: broken(t.b) } : {}));
    if (bracket(l) || bracket(r)) { const w = M.psub(poly(broken(l)), poly(broken(r))), k = M.coef(w, v, 1); if (k.n) it.misc.push({ id: 'first_only', v: rdiv(R(-M.constOf(w).n, M.constOf(w).d), k) }); }
    if (A.n && A2.n && M.radd(A, A2).n) it.misc.push({ id: 'x_same_sign', v: rdiv(M.rsub(C, B), M.radd(A, A2)) });
    const p = pack(src, skill, it, shown);
    // Reuse the student's own fractions in the check for adding fractions.
    if (skill === 'eq_frac' && A.n && !A2.n && B.n && B.d > 1 && C.d > 1 && B.d !== C.d) p.item.probes = { frac_add: { a: [C.n, C.d], b: [Math.abs(B.n), B.d], op: B.n > 0 ? '-' : '+' } };
    return p;
  }
  function quadratic(src, d, v, shown) {
    const a = M.coef(d, v, 2), b = M.coef(d, v, 1), c = M.constOf(d);
    const D = M.rsub(M.rmul(b, b), M.rmul(R(4), M.rmul(a, c))), sq = Math.sqrt(D.n), sd = Math.sqrt(D.d);
    if (D.n < 0) return no('This quadratic has no real answers.', 'इस द्विघात के कोई वास्तविक मूल नहीं हैं।', ['quad_eq']);
    if (!Number.isInteger(sq) || !Number.isInteger(sd)) return no('This one needs the quadratic formula, and its answers contain square roots, which we cannot check yet. You can work on these skills.', 'इसके लिए द्विघात सूत्र चाहिए और उत्तर में वर्गमूल आता है, जिसे हम अभी जाँच नहीं सकते। इन कौशलों पर काम कर सकते हो।', ['quad_formula', 'quad_eq', 'factorise']);
    const s = R(sq, sd), two = M.rmul(R(2), a), neg = R(-b.n, b.d), p = rdiv(M.rsub(neg, s), two), q = rdiv(M.radd(neg, s), two);
    const f = k => (k.n === 0 ? v : k.d === 1 ? `(${v}${k.n < 0 ? ' + ' + -k.n : ' - ' + k.n})` : `(${k.d}${v}${k.n < 0 ? ' + ' + -k.n : ' - ' + k.n})`);
    const zero = k => (k.n === 0 ? `${v} = 0` : f(k).slice(1, -1) + ' = 0');
    const it = {
      q: T(`Solve and give both answers: $${shown}$`, `हल करो और दोनों उत्तर लिखो: $${shown}$`), type: 'set', ans: M.req(p, q) ? [p] : [p, q],
      misc: [{ id: 'root_signs', v: [R(-p.n, p.d), R(-q.n, q.d)] }],
      steps: [st(M.pstr(d) + ' = 0', 'Bring everything to one side.', 'सब कुछ एक ओर लाओ।'), st(`${f(p)}${f(q)} = 0`, 'Factorise.', 'गुणनखंड करो।'), st(`${zero(p)} , ${zero(q)}`, 'One of the brackets must be zero.', 'कोई एक कोष्ठक शून्य होगा।'), st(M.req(p, q) ? `${v} = ${fs(p)}` : `${v} = ${fs(p)} , ${v} = ${fs(q)}`, 'Solve each small equation.', 'हर छोटे समीकरण को हल करो।')],
      chk: { k: 'eq2', s: shown, v }
    };
    if (M.pstr(d) + ' = 0' === shown.replace(/\^\{(\d+)\}/g, '^$1')) it.steps.shift();
    return pack(src, 'quad_eq', it, shown);
  }

  /* ---------- Plain calculations and expressions ---------- */
  function expression(src, body) {
    const t = M.parse(body), e = M.evalTree(t), shown = M.str(t);
    if (!M.hasVar(t)) {
      const v = M.constOf(e.n);
      if (M.leaves(t) < 2) return null;
      const kinds = {}; let fr = false;
      M.some(t, x => { if (x.t === 'num' && x.v.d > 1) fr = true; if (x.t === 'div' && !x.sign && x.a.t === 'num' && x.b.t === 'num') fr = true; else if (x.t !== 'num') kinds[x.t] = 1; return false; });
      const addy = kinds.add || kinds.sub, muly = kinds.mul || kinds.div, neg = kinds.neg || v.n < 0;
      const negPow = M.some(t, x => x.t === 'pow' && M.constOf(M.evalTree(x.b).n).n <= 0);
      const skill = negPow ? 'exp_neg' : kinds.pow ? (addy || muly ? 'order_ops' : 'exp_basic') : fr ? (addy ? 'frac_add' : muly ? 'frac_mul' : 'frac_equiv')
        : addy && muly ? 'order_ops' : muly ? (neg ? 'int_mul' : 'mult') : 'int_add';
      // Use the matching question maker's mistake list when the shape is simple.
      let misc = [];
      const lit = x => (x.t === 'neg' ? (lit(x.a) ? R(-lit(x.a).n, lit(x.a).d) : null) : x.t === 'num' ? x.v : x.t === 'div' && x.a.t === 'num' && x.b.t === 'num' ? rdiv(x.a.v, x.b.v) : null);
      const x = t.a && lit(t.a), y = t.b && lit(t.b);
      if (x && y && skill === 'frac_add') misc = I.MAKE.frac_add(null, 2, { a: [x.n, x.d], b: [y.n, y.d], op: t.t === 'add' ? '+' : '-' }).misc;
      if (x && y && skill === 'int_add') misc = I.MAKE.int_add(null, 2, { a: x.n, b: y.n, op: t.t === 'add' ? '+' : '-' }).misc;
      if (x && y && skill === 'int_mul' && t.t === 'mul') misc = I.MAKE.int_mul(null, 2, { a: x.n, b: y.n }).misc;
      if (x && y && skill === 'exp_basic') misc = [{ id: 'pow_mul', v: M.rmul(x, y) }];
      if (skill === 'frac_equiv') {
        const n = t.a.v && t.a.v.n, d = t.b && t.b.v && t.b.v.n, g = n && d ? M.gcd(n, d) : 1;
        if (g === 1) return no('This fraction is already in its simplest form.', 'यह भिन्न पहले से सरलतम रूप में है।', ['frac_equiv', 'frac_add']);
        return pack(src, skill, { q: T(`Write in simplest form: $${n}/${d}$`, `सरलतम रूप में लिखो: $${n}/${d}$`), type: 'num', ans: v, needLowest: true, misc: [], steps: [st(`{${n} ÷ ${g}}/{${d} ÷ ${g}} = ${rstr(v)}`, `${g} divides both the top and the bottom.`, `${g} अंश और हर दोनों को भाग देता है।`)], chk: { k: 'val', s: shown } }, shown);
      }
      return pack(src, skill, { q: Q.calc(shown), type: 'num', ans: v, needLowest: skill === 'frac_equiv', misc, steps: I.calcSteps(t), chk: { k: 'val', s: shown } }, shown);
    }
    const vars = [...new Set([...M.varsOf(e.n), ...M.varsOf(e.d)])];
    if (M.leaves(t) < 2 || (M.leaves(t) === 2 && t.t === 'pow')) return no('This is already as simple as it can be. Type a full problem, such as an equation.', 'यह पहले से ही सरलतम है। पूरा सवाल लिखो, जैसे कोई समीकरण।');
    const sumBelow = M.some(t, x => x.t === 'div' && M.some(x.b, y => M.isSum(y) && M.hasVar(y)));
    const sumTop = M.some(t, x => x.t === 'div' && M.some(x.a, y => M.isSum(y) && M.hasVar(y)) && M.hasVar(x.b));
    const times = M.some(t, x => (x.t === 'mul' && ((M.isSum(x.a) && M.hasVar(x.a)) || (M.isSum(x.b) && M.hasVar(x.b)))) || (x.t === 'pow' && M.isSum(x.a)));
    const plain = !M.some(t, x => M.isSum(x));
    if (sumBelow || sumTop || (M.isConst(e.d) === false && !plain)) {
      if (vars.length > 1) return no('Fractions with two letters are not covered yet.', 'दो अक्षरों वाली भिन्नें अभी शामिल नहीं हैं।', ['alg_simplify']);
      const g = M.pgcd(e.n, e.d, vars[0]), n = M.pdivmod(e.n, g, vars[0])[0]; let b = M.pdivmod(e.d, g, vars[0])[0], top = n;
      if (M.isConst(b)) { top = M.pscale(n, rdiv(R(1), M.constOf(b))); b = M.pConst(R(1)); }
      const one = M.isConst(b), ans = one ? M.pstr(top) : `(${M.pstr(top)})/(${M.pstr(b)})`;
      if (M.isConst(g)) return no('Nothing cancels here: this fraction is already in simplest form.', 'यहाँ कुछ नहीं कटता: यह भिन्न पहले से सरलतम रूप में है।', ['alg_simplify']);
      const line = one ? `{(${M.pstr(g)})(${M.pstr(top)})}/{${M.pstr(g)}}` : `{(${M.pstr(g)})(${M.pstr(top)})}/{(${M.pstr(g)})(${M.pstr(b)})}`;
      return pack(src, 'alg_simplify', { q: Q.simp(shown), type: 'expr', ans, misc: [], steps: [st(line, `Factorise. The common factor is ${M.pstr(g)}.`, `गुणनखंड करो। समान गुणनखंड ${M.pstr(g)} है।`), st(one ? ans : `{${M.pstr(top)}}/{${M.pstr(b)}}`, 'Cancel the common factor.', 'समान गुणनखंड काटो।')], chk: { k: 'same', s: shown } }, shown);
    }
    if (plain) {
      const kn = Object.keys(e.n), kd = Object.keys(e.d);
      const out = {}, c = rdiv(e.n[kn[0]], e.d[kd[0]]); Object.entries(M.expsOf(kn[0])).forEach(([k, p]) => { out[k] = (out[k] || 0) + p; }); Object.entries(M.expsOf(kd[0])).forEach(([k, p]) => { out[k] = (out[k] || 0) - p; });
      const neg = Object.values(out).some(p => p <= 0) || M.some(t, x => x.t === 'pow' && x.b.t === 'neg');
      const letters = Object.entries(out).filter(([, p]) => p).map(([k, p]) => k + (p === 1 ? '' : p < 0 ? `^(${p})` : '^' + p)).join('');
      const num = M.req(c, R(1)) && letters ? '' : M.req(c, R(-1)) && letters ? '-' : c.d === 1 ? rstr(c) : letters ? `(${rstr(c)})` : rstr(c), ans = num + letters;
      const nice = ans.replace(/\^\((-\d+)\)/g, '^{$1}').replace(/^\((-?)(\d+)\/(\d+)\)/, '$1{$2/$3}');
      if (nice.replace(/[{}]/g, '') === shown.replace(/[{}]/g, '')) return no('This is already as simple as it can be.', 'यह पहले से ही सरलतम है।');
      return pack(src, neg ? 'exp_neg' : 'exp_laws', { q: Q.simp(shown), type: letters ? 'expr' : 'num', ans: letters ? ans : c, misc: [], steps: [st(nice, 'Deal with the plain numbers first. Then add powers when multiplying and subtract them when dividing.', 'पहले अकेली संख्याएँ हल करो। फिर गुणा में घातें जोड़ो और भाग में घटाओ।')], chk: { k: 'same', s: shown } }, shown);
    }
    const ans = M.pstr(e.n), steps = [];
    const first = times && t.t === 'mul' && !M.isSum(t.a) && M.isSum(t.b);
    const misc = first ? [{ id: 'first_only', v: M.str({ t: t.b.t, a: { t: 'mul', a: t.a, b: t.b.a }, b: t.b.b }) }] : [];
    if (times) steps.push(st(ans, 'Multiply every pair of terms, then combine like terms.', 'हर पद को हर पद से गुणा करो, फिर समान पद जोड़ो।'));
    else steps.push(st(ans, 'Group the matching terms and add the numbers in front.', 'समान पद साथ रखो और आगे की संख्याएँ जोड़ो।'));
    const count = x => (M.isSum(x) ? count(x.a) + count(x.b) : 1);
    if (!times && Object.keys(e.n).length === count(t)) return no('There are no like terms here to combine.', 'यहाँ जोड़ने के लिए समान पद नहीं हैं।', ['like_terms']);
    return pack(src, times ? 'distribute' : 'like_terms', { q: times ? Q.expand(shown) : Q.simp(shown), type: 'expr', form: 'expanded', ans, misc, steps, chk: { k: 'same', s: shown } }, shown);
  }

  /* ---------- Factorise ---------- */
  function factor(src, body) {
    const t = M.parse(body), p = poly(t), v = M.varsOf(p)[0], shown = M.str(t);
    if (!v || M.varsOf(p).length > 1 || M.degree(p, v) !== 2) return no('Factorising covers quadratics in one letter for now, such as x^2 + 5x + 6.', 'अभी एक अक्षर वाले द्विघात का गुणनखंड ही शामिल है, जैसे x^2 + 5x + 6।', ['factorise']);
    const q = quadratic(src, p, v, shown + ' = 0');
    if (!q.ok) return no('This does not split into brackets with whole numbers.', 'यह पूर्ण संख्याओं वाले कोष्ठकों में नहीं टूटता।', ['factorise']);
    const [r1, r2 = r1] = q.item.ans, a = M.coef(p, v, 2), k = rdiv(a, R(r1.d * r2.d));
    const f = r => (r.n === 0 ? v : `(${r.d === 1 ? '' : r.d}${v}${r.n < 0 ? ' + ' + -r.n : ' - ' + r.n})`), g = r => f(R(-r.n, r.d));
    const lead = M.req(k, R(1)) ? '' : M.req(k, R(-1)) ? '-' : k.d === 1 ? rstr(k) : `(${rstr(k)})`, ans = lead + f(r1) + f(r2);
    const steps = [];
    if (M.req(a, R(1)) && r1.d === 1 && r2.d === 1) steps.push(st(`${-r1.n} * ${r2.n > 0 ? `(${-r2.n})` : -r2.n} = ${r1.n * r2.n}`, `Find two numbers with product ${r1.n * r2.n} and sum ${-(r1.n + r2.n)}.`, `ऐसी दो संख्याएँ ढूँढो जिनका गुणनफल ${r1.n * r2.n} और योग ${-(r1.n + r2.n)} हो।`));
    steps.push(st(ans, 'Write the two brackets, then multiply back to check.', 'दोनों कोष्ठक लिखो, फिर गुणा करके जाँचो।'));
    return pack(src, 'factorise', { q: Q.fact(shown), type: 'expr', form: 'factored', ans, misc: [{ id: 'factor_signs', v: lead + g(r1) + g(r2) }], steps, chk: { k: 'same', s: shown } }, shown);
  }

  /* ---------- Functions, limits, derivatives ---------- */
  function func(src, rule, arg) {
    const t = M.parse(rule), a = M.parse(arg), p = poly(t);
    if (M.varsOf(p).some(v => v !== 'x')) return no('Use x as the letter in the rule.', 'नियम में अक्षर x का प्रयोग करो।');
    const put = n => (n.t === 'var' ? a : Object.assign({}, n, n.a ? { a: put(n.a) } : {}, n.b ? { b: put(n.b) } : {}));
    const f = put(t), e = M.evalTree(f), num = !M.hasVar(a), ans = num ? M.constOf(e.n) : M.pstr(e.n), line = M.str(f), sh = `f(x) = ${M.str(t)}`, w = `f(${M.str(a)})`;
    return pack(src, 'functions', { q: T(`If $${sh}$, find $${w}$`, `यदि $${sh}$ है, तो $${w}$ निकालो`), type: num ? 'num' : 'expr', form: 'expanded', ans, misc: [], steps: [st(line, 'Replace every x by what is inside the bracket.', 'हर x की जगह कोष्ठक के अंदर वाली चीज़ रखो।'), st('= ' + (num ? fs(ans) : ans), 'Simplify.', 'सरल करो।')], chk: { k: 'same', s: line } }, `${sh}, ${w}`);
  }
  function limit(src, v, a, body) {
    const t = M.parse(body), e = M.evalTree(t), used = [...new Set([...M.varsOf(e.n), ...M.varsOf(e.d)])];
    if (used.some(u => u !== v)) return no('Use one letter in the limit.', 'सीमा में एक ही अक्षर का प्रयोग करो।');
    let n = e.n, d = e.d; const at = p => M.pval(p, v, R(a)), steps = [], sh = M.str(t);
    if (at(d).n === 0) {
      if (at(n).n !== 0) return no('This expression grows without limit here, so there is no finite answer.', 'यह व्यंजक यहाँ बिना सीमा के बढ़ता है, इसलिए कोई निश्चित उत्तर नहीं है।', ['limits']);
      steps.push(st(`${sh} → 0/0`, `Putting ${v} = ${a} gives 0/0, so simplify first.`, `${v} = ${a} रखने पर 0/0 आता है, इसलिए पहले सरल करो।`));
      const g = M.pgcd(n, d, v); n = M.pdivmod(n, g, v)[0]; d = M.pdivmod(d, g, v)[0];
      if (at(d).n === 0) return no('This expression grows without limit here, so there is no finite answer.', 'यह व्यंजक यहाँ बिना सीमा के बढ़ता है, इसलिए कोई निश्चित उत्तर नहीं है।', ['limits']);
      if (M.isConst(d)) { n = M.pscale(n, rdiv(R(1), M.constOf(d))); d = M.pConst(R(1)); }
      steps.push(st(M.isConst(d) ? M.pstr(n) : `{${M.pstr(n)}}/{${M.pstr(d)}}`, `Factorise and cancel ${M.pstr(g)}.`, `गुणनखंड करके ${M.pstr(g)} को काटो।`));
    }
    const ans = rdiv(at(n), at(d));
    steps.push(st(`= ${fs(ans)}`, `Now put ${v} = ${a}.`, `अब ${v} = ${a} रखो।`));
    return pack(src, 'limits', { q: v === 'x' ? I.limM(a, sh) : T(`As ${v} gets close to ${a}, what does $${sh}$ get close to?`, `${v} जब ${a} के पास जाता है, तो $${sh}$ किस मान के पास पहुँचता है?`), type: 'num', ans, misc: steps.length > 1 ? [{ id: 'zero_limit', v: R(0) }] : [], steps, chk: { k: 'lim', s: sh, a } }, `lim ${v} → ${a}: ${sh}`);
  }
  function derivative(src, body) {
    if (!body) return no('Type what you want to differentiate, such as d/dx x^3 + 2x.', 'जिसका अवकलन करना है वह लिखो, जैसे d/dx x^3 + 2x।', ['deriv_poly']);
    const t = M.parse(body), e = M.evalTree(t), vs = [...new Set([...M.varsOf(e.n), ...M.varsOf(e.d)])], shown = M.str(t);
    if (vs.some(v => v !== 'x')) return no('Use x as the letter.', 'अक्षर x का प्रयोग करो।', ['deriv_poly']);
    const dk = Object.keys(e.d);
    if (dk.length !== 1) return no('Put brackets around the bottom, like x/(x + 1), so we can read the quotient.', 'हर को कोष्ठक में लिखो, जैसे x/(x + 1), ताकि हम भागफल पढ़ सकें।', ['product_rule']);
    const dn = M.expsOf(dk[0]).x || 0;
    const terms = Object.keys(e.n).map(k => [rdiv(e.n[k], e.d[dk[0]]), (M.expsOf(k).x || 0) - dn]).sort((a, b) => b[1] - a[1]);
    if (!terms.length) return no('The derivative of 0 is 0.', '0 का अवकलज 0 है।');
    const single = terms.length === 1 && terms[0][1] > 0 && terms[0][1] !== 1;
    const plain = M.pstr(e.n).replace(/\s/g, '') === body.replace(/\s/g, '') && M.isConst(e.d);
    const it = I.diffQ(terms, [], plain ? null : shown); it.q = Q.diff(shown);
    return pack(src, single ? 'power_rule' : 'deriv_poly', it, shown);
  }

  BT.problems = { read };
})(globalThis.BT = globalThis.BT || {});
