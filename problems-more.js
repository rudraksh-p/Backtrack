/* ============================================================================
   problems-more.js  -  Teaches the reader the CBSE and college problem types:
   derivatives and integrals with sin, cos, e^x and ln x, logs, percentages,
   matrices, pairs of equations, differential equations, Laplace transforms,
   complex numbers, progressions, mean and median, distance.

   extra(text) returns a result, or null to let problems.js try.
   Every integral found here is checked by differentiating it back.
   ========================================================================== */
(function (BT) {
  'use strict';
  const M = BT.math, I = BT.items, { R, radd, rsub, rmul, rdiv, rstr } = M, { T, Q, st, fs, mx, INT } = I;
  const no = (en, hi, suggest) => ({ ok: false, why: T(en, hi), suggest: suggest || [] });
  const pack = (src, skill, it) => { it = I.finish(Object.assign({ misc: [] }, it)); it.skill = skill; it.level = 2; it.ref = { src }; it.own = true; return { ok: true, topic: skill, item: it }; };
  const FUN = /sin|cos|tan|sec|cot|ln|log|exp|sqrt|√|e\s*\^/i;

  /* ---------- Symbolic differentiation on the tree ---------- */
  const N = (n, d) => ({ t: 'num', v: R(n, d) }), X = { t: 'var', v: 'x' }, isN = (t, k) => t.t === 'num' && (k === undefined || (t.v.d === 1 && t.v.n === k));
  const add = (a, b) => (isN(a, 0) ? b : isN(b, 0) ? a : isN(a) && isN(b) ? { t: 'num', v: radd(a.v, b.v) } : b.t === 'neg' ? sub(a, b.a) : b.t === 'mul' && isN(b.a) && b.a.v.n < 0 ? sub(a, neg(b)) : { t: 'add', a, b });
  const sub = (a, b) => (isN(b, 0) ? a : isN(a, 0) ? neg(b) : isN(a) && isN(b) ? { t: 'num', v: rsub(a.v, b.v) } : b.t === 'neg' ? add(a, b.a) : { t: 'sub', a, b });
  const neg = a => (isN(a) ? { t: 'num', v: R(-a.v.n, a.v.d) } : a.t === 'neg' ? a.a : a.t === 'mul' && isN(a.a) ? mul(neg(a.a), a.b) : { t: 'neg', a });
  function mul(a, b) {
    if (isN(a, 0) || isN(b, 0)) return N(0); if (isN(a, 1)) return b; if (isN(b, 1)) return a;
    if (isN(a) && isN(b)) return { t: 'num', v: rmul(a.v, b.v) }; if (isN(b)) return mul(b, a);
    if (isN(a) && b.t === 'div' && isN(b.b)) { const f = rdiv(a.v, b.b.v); return f.d === 1 ? mul({ t: 'num', v: f }, b.a) : div(mul(N(f.n), b.a), N(f.d)); }
    if (isN(a, -1)) return neg(b); if (a.t === 'neg') return neg(mul(a.a, b)); if (b.t === 'neg') return neg(mul(a, b.a));
    if (isN(a) && b.t === 'mul' && isN(b.a)) return mul({ t: 'num', v: rmul(a.v, b.a.v) }, b.b);
    if (!isN(a) && b.t === 'mul' && isN(b.a)) return mul(b.a, mul(a, b.b));
    return { t: 'mul', a, b };
  }
  const div = (a, b) => (isN(a, 0) ? a : isN(b) && b.v.n < 0 ? neg(div(a, neg(b))) : a.t === 'neg' ? neg(div(a.a, b)) : a.t === 'div' && isN(a.b) && isN(b) ? div(a.a, { t: 'num', v: rmul(a.b.v, b.v) }) : isN(b, 1) ? a : isN(a) && isN(b) ? { t: 'num', v: rdiv(a.v, b.v) } : { t: 'div', a, b });
  const pow = (a, k) => (isN(k, 0) ? N(1) : isN(k, 1) ? a : { t: 'pow', a, b: k });
  const has = t => t.t === 'var' ? t.v === 'x' : (t.a ? has(t.a) : false) || (t.b ? has(t.b) : false);
  const fn = (f, a) => ({ t: 'fn', f, a });
  function D(t) {
    if (!has(t)) return N(0);
    switch (t.t) {
      case 'var': return N(1);
      case 'neg': return neg(D(t.a));
      case 'add': return add(D(t.a), D(t.b));
      case 'sub': return sub(D(t.a), D(t.b));
      case 'mul': return add(mul(D(t.a), t.b), mul(t.a, D(t.b)));
      case 'div': return has(t.b) ? div(sub(mul(D(t.a), t.b), mul(t.a, D(t.b))), pow(t.b, N(2))) : div(D(t.a), t.b);
      case 'pow':
        if (!has(t.b)) { const k = t.b.t === 'neg' ? neg(t.b.a) : t.b; if (!isN(k)) throw new Error('power'); return mul(mul(k, pow(t.a, { t: 'num', v: rsub(k.v, R(1)) })), D(t.a)); }
        if (t.a.v === 'e') return mul(D(t.b), t);
        throw new Error('power');
      case 'fn': {
        const u = t.a, d = D(u);
        return mul(d, { sin: () => fn('cos', u), cos: () => neg(fn('sin', u)), tan: () => pow(fn('sec', u), N(2)), sec: () => mul(fn('sec', u), fn('tan', u)), cosec: () => neg(mul(fn('cosec', u), fn('cot', u))), cot: () => neg(pow(fn('cosec', u), N(2))), ln: () => div(N(1), u), sqrt: () => div(N(1), mul(N(2), fn('sqrt', u))) }[t.f]());
      }
    }
    throw new Error('unknown');
  }
  // Rewrite plain polynomial parts in their shortest form: x + 1 - x becomes 1.
  function tidy(t) {
    if (!M.some(t, x => x.t === 'fn' || x.t === 'cst') && M.isSum(t)) { try { const e = M.evalTree(t); if (M.isConst(e.d)) return M.parseF(M.pstr(e.n)); } catch (x) { /* leave it */ } }
    return t.a ? Object.assign({}, t, { a: tidy(t.a) }, t.b ? { b: tidy(t.b) } : {}) : t;
  }
  const S = t => M.str(t);
  const inside = t => t.t === 'fn' ? t.a.t !== 'var' || inside(t.a) : t.t === 'pow' && (t.a.v === 'e' ? t.b.t !== 'var' : has(t.a) && t.a.t !== 'var') ? true : (t.a ? inside(t.a) : false) || (t.b ? inside(t.b) : false);
  const termsOf = (t, s) => (t.t === 'add' ? termsOf(t.a, s).concat(termsOf(t.b, s)) : t.t === 'sub' ? termsOf(t.a, s).concat(termsOf(t.b, -s)) : t.t === 'neg' ? termsOf(t.a, -s) : [[t, s]]);

  function derivative(src, body) {
    const t = M.parseF(body), d = tidy(D(t)), ts = termsOf(t, 1);
    const both = x => (x.t === 'mul' && has(x.a) && has(x.b)) || (x.t === 'div' && has(x.b) && has(x.a));
    const skill = M.some(t, both) ? 'product_rule' : inside(t) ? 'chain_rule' : 'deriv_trans';
    const say = { product_rule: ["$(uv)' = u'v + uv'$, or the quotient rule.", "$(uv)' = u'v + uv'$, या भागफल नियम।"], chain_rule: ['Outside first, then times the derivative of the inside.', 'पहले बाहर, फिर अंदर के अवकलज से गुणा।'], deriv_trans: ['Use the standard result.', 'मानक परिणाम लगाओ।'] }[skill];
    const steps = ts.map(([x]) => st(`${S(x)} → ${S(tidy(D(x)))}`, ...say)); if (ts.length > 1) steps.push(st(S(d), 'Put the terms together.', 'पदों को साथ लिखो।'));
    const misc = []; if (t.t === 'mul' && has(t.a) && has(t.b)) misc.push({ id: 'product_split', v: S(mul(D(t.a), D(t.b))) });
    return pack(src, skill, { q: Q.diff(S(t)), type: 'fn', ans: S(d), misc, steps, chk: { k: 'none' } });
  }

  /* ---------- Integration of the forms we teach ---------- */
  const lin = t => { try { const e = M.evalTree(t), p = e.n; if (!M.isConst(e.d) || M.varsOf(p).some(v => v !== 'x') || M.degree(p, 'x') > 1) return null; return [M.coef(p, 'x', 1), M.constOf(p)]; } catch (e) { return null; } };
  const num = r => ({ t: 'num', v: r });
  function anti(t) {                                     // returns [tree, skill] or null
    if (!has(t)) return [mul(t, X), 'integ_basic'];
    if (t.t === 'neg') { const a = anti(t.a); return a && [neg(a[0]), a[1]]; }
    if (t.t === 'mul' && !has(t.a)) { const a = anti(t.b); return a && [mul(t.a, a[0]), a[1]]; }
    if (t.t === 'mul' && !has(t.b)) return anti({ t: 'mul', a: t.b, b: t.a });
    if (t.t === 'div' && !has(t.b)) { const a = anti(t.a); return a && [div(a[0], t.b), a[1]]; }
    if (t.t === 'div' && !has(t.a)) { const l = lin(t.b); if (l && l[0].n) return [mul(t.a, div(fn('ln', t.b), num(l[0]))), M.req(l[0], R(1)) && !l[1].n ? 'integ_basic' : 'integ_sub']; if (t.b.t === 'pow' && isN(t.b.b)) return anti(mul(t.a, { t: 'pow', a: t.b.a, b: neg(t.b.b) })); return null; }
    if (t.t === 'var') return [div(pow(X, N(2)), N(2)), 'integ_basic'];
    if (t.t === 'pow' && t.a.v !== 'e') { const l = lin(t.a), k = t.b.t === 'neg' ? neg(t.b.a) : t.b; if (!l || !l[0].n || !isN(k)) return null; if (isN(k, -1)) return anti(div(N(1), t.a)); const n = radd(k.v, R(1)); return [div(pow(t.a, num(n)), num(rmul(n, l[0]))), t.a.t === 'var' ? 'integ_basic' : 'integ_sub']; }
    const easy = u => { const l = lin(u); return l && l[0].n ? l[0] : null; };
    if (t.t === 'pow') { const a = easy(t.b); return a && [div(t, num(a)), M.req(a, R(1)) ? 'integ_basic' : 'integ_sub']; }
    if (t.t === 'fn') { if (t.f === 'ln' && t.a.t === 'var') return [sub(mul(X, t), X), 'integ_parts']; const a = easy(t.a); if (!a) return null; const r = { sin: () => neg(fn('cos', t.a)), cos: () => fn('sin', t.a) }[t.f]; return r ? [div(r(), num(a)), M.req(a, R(1)) ? 'integ_basic' : 'integ_sub'] : null; }
    if (t.t === 'mul') {                                 // x times e^(ax), sin ax or cos ax
      const [p, q] = t.a.t === 'var' ? [t.a, t.b] : [t.b, t.a]; if (p.t !== 'var') return null;
      const v = anti(q); if (!v || v[1] === 'integ_parts') return null; const w = anti(v[0]); return w && [sub(mul(X, v[0]), w[0]), 'integ_parts'];
    }
    return null;
  }
  function integral(src) {
    let s = src.replace(/समाकलन करो|समाकलन|का मान|evaluate|integrate|integral of|integral|find|the/gi, ' ').trim(), lo = null, hi = null, m;
    if ((m = /∫\s*_?\s*\(?(-?\d+(?:\/\d+)?)\)?\s*\^\s*\(?(-?\d+(?:\/\d+)?)\)?/.exec(s))) { lo = M.readNumber(m[1]); hi = M.readNumber(m[2]); s = s.replace(m[0], ' '); }
    else if ((m = /from\s+(?:x\s*=\s*)?(-?\d+(?:\/\d+)?)\s+to\s+(-?\d+(?:\/\d+)?)/i.exec(s))) { lo = M.readNumber(m[1]); hi = M.readNumber(m[2]); s = s.replace(m[0], ' '); }
    s = s.replace(/∫/g, ' ').replace(/\bwith respect to x\b|\bw\.?r\.?t\.?\s*x\b/gi, ' ').replace(/d\s*x\s*$/i, ' ').trim();
    if (!s) return no('Type what you want to integrate, such as ∫ x^2 dx.', 'जिसका समाकलन करना है वह लिखो, जैसे ∫ x^2 dx।', ['integ_basic']);
    const t = M.parseF(s), ts = termsOf(t, 1), parts = ts.map(([x, k]) => { const a = anti(x); return a && [k < 0 ? neg(a[0]) : a[0], a[1], x]; });
    const sorry = no('We can read this integral, but we cannot check it yet. You can work on one of these skills.', 'हम यह समाकल पढ़ सकते हैं, पर अभी जाँच नहीं सकते। इनमें से किसी कौशल पर काम कर सकते हो।', ['integ_sub', 'integ_parts', 'partial_frac', 'integ_basic']);
    if (parts.some(p => !p)) {                            // perhaps it is a product that can be multiplied out
      try { const e = M.evalTree(M.parse(s)); if (M.isConst(e.d) && !FUN.test(s) && M.varsOf(e.n).join() === 'x' && ts.length === 1) { const p = M.pstr(e.n); if (p !== s) return integralOf(src, M.parseF(p), lo, hi, t); } } catch (e) { /* not a polynomial */ }
      return sorry;
    }
    return integralOf(src, t, lo, hi, t);
  }
  function integralOf(src, t, lo, hi, shown) {
    const ts = termsOf(t, 1), ps = ts.map(([x, k]) => { const a = anti(x); return [k < 0 ? neg(a[0]) : a[0], a[1], x]; });
    const F = ps.map(p => p[0]).reduce(add), rank = ['integ_basic', 'integ_sub', 'integ_parts'], skill = rank[Math.max(...ps.map(p => rank.indexOf(p[1])))];
    if (!M.equalF(D(F), shown, {})) return no('We could not check this integral safely, so we will not guess.', 'हम इस समाकल को भरोसे से जाँच नहीं पाए, इसलिए अंदाज़ा नहीं लगाएँगे।', ['integ_basic', 'integ_sub']);
    const steps = ps.map(p => st(`${S(p[2])} → ${S(anti(p[2])[0])}`, { integ_basic: 'Raise the power by 1 and divide, or use a standard result.', integ_sub: 'Integrate, then divide by the number multiplying x inside.', integ_parts: 'Use $uv - ∫ v du$.' }[p[1]], { integ_basic: 'घात 1 बढ़ाकर भाग दो, या मानक परिणाम लगाओ।', integ_sub: 'समाकलन करो, फिर अंदर x से गुणा संख्या से भाग दो।', integ_parts: '$uv - ∫ v du$ लगाओ।' }[p[1]]));
    if (lo) {
      let p; try { if (M.some(F, x => x.t === 'fn' || x.t === 'cst')) throw 0; p = M.evalTree(F); if (!M.isConst(p.d)) throw 0; } catch (e) { return no('For limits, only powers of x are covered for now.', 'सीमाओं के साथ अभी केवल x की घातें शामिल हैं।', ['integ_def']); }
      const a = M.pval(p.n, 'x', hi), b = M.pval(p.n, 'x', lo), v = rsub(a, b); steps.push(st(`${fs(a)} - ${b.n < 0 ? `(${fs(b)})` : fs(b)} = ${fs(v)}`, 'Value at the top limit minus value at the bottom limit.', 'ऊपरी सीमा का मान घटा निचली सीमा का मान।'));
      return pack(src, 'integ_def', { q: T(`Find $∫_{${fs(lo)}}^{${fs(hi)}} ${wrapSum(shown)} dx$`, `मान निकालो: $∫_{${fs(lo)}}^{${fs(hi)}} ${wrapSum(shown)} dx$`), type: 'num', ans: v, misc: [{ id: 'upper_only', v: a }, { id: 'added_limits', v: radd(a, b) }], steps, chk: { k: 'none' } });
    }
    if (ts.length > 1) steps.push(st(S(F) + ' + C', 'Put them together.', 'साथ लिखो।'));
    const [en, hiT] = INT(wrapSum(shown)); return pack(src, skill, { q: T(en, hiT), type: 'fn', plusC: true, ans: S(F), steps, chk: { k: 'none' } });
  }
  const wrapSum = t => (M.isSum(t) ? `(${S(t)})` : S(t));

  /* ---------- Matrices ---------- */
  function readMatrix(s) {
    const c = M.clean(s.replace(/[[\]]/g, m => (m === '[' ? '⟦' : '⟧'))), m = /⟦[^a-z]*⟧/i.exec(c); if (!m) return null;
    let b = m[0].replace(/⟧\s*,?\s*⟦/g, ';').replace(/[⟦⟧]/g, '').trim(); if (/⟧[^;⟧]*⟧/.test(m[0]) === false && !b.includes(';')) return null;
    const rows = b.split(';').map(r => r.trim().split(/[\s,]+/).map(Number)); if (rows.some(r => r.length !== rows[0].length || r.some(x => !Number.isInteger(x) || Math.abs(x) > 99))) return null; return rows;
  }
  const det = A => (A.length === 1 ? A[0][0] : A.length === 2 ? A[0][0] * A[1][1] - A[0][1] * A[1][0] : A[0].reduce((s, v, j) => s + (j % 2 ? -1 : 1) * v * det(A.slice(1).map(r => r.filter((_, k) => k !== j))), 0));
  function rank(A) { A = A.map(r => r.map(x => R(x))); let k = 0; for (let c = 0; c < A[0].length && k < A.length; c++) { const p = A.findIndex((r, i) => i >= k && r[c].n); if (p < 0) continue; [A[k], A[p]] = [A[p], A[k]]; for (let i = k + 1; i < A.length; i++) { const f = rdiv(A[i][c], A[k][c]); A[i] = A[i].map((v, j) => rsub(v, rmul(f, A[k][j]))); } k++; } return k; }
  function matrix(src) {
    const A = readMatrix(src); if (!A) return no('Write a matrix like [[1, 2], [3, 4]] or [1 2; 3 4], with whole numbers.', 'आव्यूह ऐसे लिखो: [[1, 2], [3, 4]] या [1 2; 3 4], पूर्ण संख्याओं के साथ।', ['determinant', 'eigen', 'row_reduce']);
    const n = A.length, sq = n === A[0].length, m = mx(A);
    if (/eigen|आइगेन/i.test(src)) {
      if (!sq || n !== 2) return no('Eigenvalues are covered for 2 × 2 matrices for now.', 'आइगेनमान अभी 2 × 2 आव्यूह के लिए ही हैं।', ['eigen']);
      const t = A[0][0] + A[1][1], d = det(A), q = t * t - 4 * d, s = Math.sqrt(q); if (q < 0 || !Number.isInteger(s)) return no('These eigenvalues are not whole numbers or fractions, so we cannot check them yet.', 'ये आइगेनमान पूर्ण संख्या या भिन्न नहीं हैं, इसलिए अभी जाँच नहीं सकते।', ['eigen', 'quad_formula']);
      const a = R(t + s, 2), b = R(t - s, 2); return pack(src, 'eigen', { q: T(`Find both eigenvalues of $${m}$`, `$${m}$ के दोनों आइगेनमान निकालो`), type: 'set', ans: M.req(a, b) ? [a] : [a, b], misc: [{ id: 'diag_entries', v: [R(A[0][0]), R(A[1][1])] }, { id: 'eig_sign', v: [R(-a.n, a.d), R(-b.n, b.d)] }], steps: [st(`trace = ${t} , det = ${d}`.replace('trace', 'a + d'), 'Find the trace and the determinant.', 'विकर्ण का योग और सारणिक निकालो।'), st(`λ^2${t ? (t < 0 ? ' + ' : ' - ') + (Math.abs(t) === 1 ? '' : Math.abs(t)) + 'λ' : ''}${d ? (d < 0 ? ' - ' : ' + ') + Math.abs(d) : ''} = 0`, 'This is det(A − λI) = 0.', 'यही det(A − λI) = 0 है।'), st(`λ = ${fs(a)} , λ = ${fs(b)}`, 'Solve the quadratic.', 'द्विघात हल करो।')], chk: { k: 'none' } });
    }
    if (/rank|कोटि/i.test(src)) { const k = rank(A); return pack(src, 'row_reduce', { q: T(`Find the rank of $${m}$`, `$${m}$ की कोटि निकालो`), type: 'num', ans: R(k), misc: k < Math.min(n, A[0].length) ? [{ id: 'count_rows', v: R(n) }] : [], steps: [st(m, 'Use row 1 to clear the entries below it, then row 2, and so on.', 'पंक्ति 1 से नीचे शून्य बनाओ, फिर पंक्ति 2 से, आगे भी ऐसे ही।'), st(`rank = ${k}`, 'Count the rows that are not all zero.', 'जो पंक्तियाँ पूरी शून्य नहीं उन्हें गिनो।')], chk: { k: 'none' } }); }
    if (!sq || n > 3) return no('A determinant needs a square matrix, up to 3 × 3 here.', 'सारणिक के लिए वर्ग आव्यूह चाहिए, यहाँ 3 × 3 तक।', ['determinant', 'row_reduce']);
    const d = det(A); return pack(src, 'determinant', { q: T(`Find the determinant: $det ${m}$`, `सारणिक निकालो: $det ${m}$`), type: 'num', ans: R(d), misc: n === 2 ? [{ id: 'det_plus', v: R(A[0][0] * A[1][1] + A[0][1] * A[1][0]) }] : [], steps: [n === 2 ? st(`${A[0][0] * A[1][1]} - (${A[0][1] * A[1][0]})`, 'Main diagonal minus the other.', 'मुख्य विकर्ण घटा दूसरा।') : st('+ , - , +', 'Expand along row 1 with these signs.', 'पहली पंक्ति से इन चिह्नों के साथ फैलाओ।'), st(`= ${d}`, 'Calculate.', 'मान निकालो।')], chk: { k: 'none' } });
  }

  /* ---------- Pair of equations ---------- */
  function pair(src, eqs) {
    const L = eqs.map(e => { const [a, b] = e.split('='), p = M.psub(I.poly(M.parse(a)), I.poly(M.parse(b))); return p; }), vs = [...new Set(L.reduce((s, p) => s.concat(M.varsOf(p)), []))].sort();
    if (vs.length !== 2 || L.some(p => Object.keys(p).some(k => !/^$|^[a-z]1$/i.test(k)))) return no('Type two linear equations in two letters, such as x + y = 5, x - y = 1.', 'दो अक्षरों वाले दो रैखिक समीकरण लिखो, जैसे x + y = 5, x - y = 1।', ['lin_pair']);
    const [u, v] = vs, c = (p, z) => M.coef(p, z, 1), k = p => { const r = M.constOf(p); return R(-r.n, r.d); }, X2 = (a, b, e, d) => rsub(rmul(a, d), rmul(b, e)), W = X2(c(L[0], u), c(L[0], v), c(L[1], u), c(L[1], v));
    if (!W.n) return no('These lines are parallel or the same, so there is no single answer.', 'ये रेखाएँ समांतर हैं या एक ही हैं, इसलिए एक उत्तर नहीं है।', ['lin_pair']);
    const x = rdiv(X2(k(L[0]), c(L[0], v), k(L[1]), c(L[1], v)), W), y = rdiv(X2(c(L[0], u), k(L[0]), c(L[1], u), k(L[1])), W), sh = eqs.map(e => e.split('=').map(z => M.str(M.parse(z))).join(' = '));
    return pack(src, 'lin_pair', { q: T(`Solve the pair and give **${u}**: $${sh[0]}$ and $${sh[1]}$`, `दोनों समीकरण हल करके **${u}** लिखो: $${sh[0]}$ और $${sh[1]}$`), type: 'num', ans: x, misc: [{ id: 'gave_other', v: y }], steps: [st(sh.join(' , '), `Multiply so that the ${v} terms match, then add or subtract to remove ${v}.`, `गुणा करके ${v} वाले पद बराबर करो, फिर जोड़ या घटाकर ${v} हटाओ।`), st(`${u} = ${fs(x)}`, `Then ${v} = ${fs(y)}. Put both back to check.`, `फिर ${v} = ${fs(y)}। दोनों रखकर जाँचो।`)], chk: { k: 'none' } });
  }

  /* ---------- Differential equations ---------- */
  function ode(src) {
    const s = M.clean(src).replace(/solve|हल करो|[:?]/gi, ' ').replace(/d\s*\^?\s*2\s*y\s*\/\s*d\s*x\s*\^\s*2/gi, "y''").replace(/d\s*y\s*\/\s*d\s*x/gi, "y'").replace(/[’′]/g, "'").replace(/''|"/g, '"');
    if (s.includes('"')) {
      const m = /^([^=]*)=\s*0\s*$/.exec(s.trim()); if (!m) return no('For second-order equations, only a right side of 0 can be typed for now.', 'द्वितीय कोटि में अभी केवल दायाँ पक्ष 0 वाले समीकरण लिख सकते हो।', ['de_particular', 'de_second']);
      const p = I.poly(M.parse(m[1].replace(/y\s*"/g, 'A').replace(/y\s*'/g, 'B').replace(/y/g, 'K'))), a = M.coef(p, 'A', 1), b = M.coef(p, 'B', 1), c = M.coef(p, 'K', 1); if (!a.n || Object.keys(p).some(k => !['A1', 'B1', 'K1'].includes(k))) return null;
      const r = BT.problems.read(`(${rstr(a)})x^2 + (${rstr(b)})x + (${rstr(c)}) = 0`); if (!r.ok) return no('The roots are not whole numbers or fractions, so we cannot check this one yet.', 'मूल पूर्ण संख्या या भिन्न नहीं हैं, इसलिए अभी जाँच नहीं सकते।', ['de_second', 'complex']);
      const q = r.item.ans, e = k => (k.n === 0 ? '' : `e^{${M.req(k, R(1)) ? '' : M.req(k, R(-1)) ? '-' : rstr(k)}x}`), sol = q.length === 1 ? `(A + Bx)${e(q[0])}` : `A ${e(q[0])} + B ${e(q[1])}`, sh = `${M.req(a, R(1)) ? '' : rstr(a)}y''${b.n ? (b.n < 0 ? ' - ' : ' + ') + rstr(R(Math.abs(b.n), b.d)).replace(/^1$/, '') + "y'" : ''}${c.n ? (c.n < 0 ? ' - ' : ' + ') + rstr(R(Math.abs(c.n), c.d)).replace(/^1$/, '') + 'y' : ''} = 0`;
      return pack(src, 'de_second', { q: T(`Find the roots of the auxiliary equation of $${sh}$`, `$${sh}$ के सहायक समीकरण के मूल निकालो`), type: 'set', ans: q, misc: [{ id: 'aux_sign', v: q.map(k => R(-k.n, k.d)) }], steps: [st("y'' → m^2 , y' → m , y → 1", 'Write the auxiliary equation.', 'सहायक समीकरण लिखो।'), st(q.map(k => 'm = ' + fs(k)).join(' , '), 'Solve the quadratic.', 'द्विघात हल करो।'), st(`y = ${sol}`, 'This is the general solution.', 'यह व्यापक हल है।')], chk: { k: 'none' } });
    }
    const m = /y\s*'\s*=\s*([^,;]+?)\s*(?:[,;]|\bwith\b|\bwhere\b|$)\s*(?:y\s*\(\s*0\s*\)\s*=\s*(-?\d+))?/i.exec(s); if (!m) return no('Write it as dy/dx = ..., and add a starting value such as y(0) = 2.', 'इसे dy/dx = ... के रूप में लिखो और y(0) = 2 जैसा शुरुआती मान जोड़ो।', ['de_sep', 'de_linear']);
    if (m[2] === undefined) return no('Add a starting value, such as y(0) = 2, so that there is one answer to check.', 'एक शुरुआती मान जोड़ो, जैसे y(0) = 2, ताकि जाँचने लायक एक उत्तर हो।', ['de_sep', 'de_linear']);
    const A = +m[2], p = I.poly(M.parse(m[1])), ks = Object.keys(p), sh = M.str(M.parse(m[1])), q = T(`Solve: $dy/dx = ${sh}$ with $y = ${A}$ when $x = 0$. y = ?`, `हल करो: $dy/dx = ${sh}$, जहाँ $x = 0$ पर $y = ${A}$। y = ?`);
    if (ks.every(k => /^(x\d+)?$/.test(k))) { let F = A ? { '': R(A) } : {}; ks.forEach(k => { const n = k ? +k.slice(1) : 0; F = M.padd(F, { ['x' + (n + 1)]: rdiv(p[k], R(n + 1)) }); }); return pack(src, 'de_sep', { q, type: 'fn', ans: M.pstr(F), misc: [{ id: 'no_const', v: M.pstr(M.psub(F, M.pConst(R(A)))) }], steps: [st(`y = ${M.pstr(M.psub(F, M.pConst(R(A))))} + C`, 'Integrate both sides.', 'दोनों ओर समाकलन करो।'), st(`y = ${M.pstr(F)}`, 'Use the starting value to find C.', 'C के लिए शुरुआती मान रखो।')], chk: { k: 'none' } }); }
    if (ks.every(k => k === 'y1' || k === '')) { const k = p.y1, b = M.constOf(p), z = rdiv(R(-b.n, b.d), k), C = rsub(R(A), z), co = r => (M.req(r, R(1)) ? '' : M.req(r, R(-1)) ? '-' : r.d === 1 ? r.n : `(${rstr(r)})`), ex = `e^{${M.req(k, R(1)) ? '' : M.req(k, R(-1)) ? '-' : k.d === 1 ? k.n : `(${rstr(k)})`}x}`, ans = C.n ? (z.n ? `${rstr(z)} ${C.n < 0 ? '-' : '+'} ${co(R(Math.abs(C.n), C.d))}${ex}` : `${co(C)}${ex}`) : rstr(z); return pack(src, b.n ? 'de_linear' : 'de_sep', { q, type: 'fn', ans, misc: b.n ? [] : [{ id: 'no_const', v: ex }, { id: 'const_outside', v: `${ex} + (${A - 1})` }], steps: [st(b.n ? `y = ${fs(z)} + C ${ex}` : `ln y = ${rstr(k)}x + c`, b.n ? 'Multiply by the integrating factor and integrate.' : 'Separate y and x, then integrate.', b.n ? 'समाकलन गुणक से गुणा करके समाकलन करो।' : 'y और x अलग करो, फिर समाकलन करो।'), st(`y = ${I.pretty(ans)}`, 'Use the starting value.', 'शुरुआती मान रखो।')], chk: { k: 'none' } }); }
    return no('This differential equation is not one we can check yet.', 'यह अवकल समीकरण अभी हम जाँच नहीं सकते।', ['de_sep', 'de_linear', 'de_exact']);
  }

  /* ---------- Laplace ---------- */
  function laplace(src) {
    if (/inverse|व्युत्क्रम/i.test(src)) return no('Inverse transforms cannot be typed yet, but you can work on the skill.', 'व्युत्क्रम रूपांतर अभी लिखे नहीं जा सकते, पर इस कौशल पर काम कर सकते हो।', ['laplace_inv', 'partial_frac']);
    const b = src.replace(/find|the|laplace|transform|of|लाप्लास|रूपांतर|निकालो|का(?=\s|$)|[:?]|^\s*L\s*(?=[({[])/gi, ' ').trim().replace(/^[{[](.*)[}\]]$/, '$1'), t = M.parseF(b);
    const P = []; for (const [x0, sg] of termsOf(t, 1)) {
      let x = x0, c = R(sg); while (x.t === 'mul' && isN(x.a)) { c = rmul(c, x.a.v); x = x.b; } if (isN(x)) { P.push([rmul(c, x.v), '1', x0]); continue; }
      const f = k => (k === 0 ? 1 : k * f(k - 1)), L = u => { try { const e = M.evalTree(u); return M.isConst(e.d) && Object.keys(e.n).join() === 't1' ? e.n.t1 : null; } catch (e) { return null; } };
      const sh = a => `s${a.n < 0 ? ' + ' : ' - '}${rstr(R(Math.abs(a.n), a.d))}`; let r = null;
      if (x.t === 'var' && x.v === 't') r = [c, 's^2']; else if (x.t === 'pow' && x.a.v === 't' && isN(x.b) && x.b.v.d === 1 && x.b.v.n > 0 && x.b.v.n < 8) r = [rmul(c, R(f(x.b.v.n))), `s^${x.b.v.n + 1}`];
      else if (x.t === 'pow' && x.a.v === 'e' && L(x.b)) r = [c, sh(L(x.b))]; else if (x.t === 'fn' && x.f === 'sin' && L(x.a)) { const a = L(x.a); r = [rmul(c, a), `s^2 + ${rstr(rmul(a, a))}`]; } else if (x.t === 'fn' && x.f === 'cos' && L(x.a)) { const a = L(x.a); r = [c, `s^2 + ${rstr(rmul(a, a))}`, 's']; }
      else if (x.t === 'mul' && x.a.v === 't' && x.b.t === 'pow' && x.b.a.v === 'e' && L(x.b.b)) r = [c, `(${sh(L(x.b.b))})^2`];
      if (!r) return no('We can check transforms of t^n, e^(at), sin at, cos at and t e^(at) for now.', 'अभी t^n, e^(at), sin at, cos at और t e^(at) के रूपांतर जाँच सकते हैं।', ['laplace']); P.push([r[0], r[1], x0, r[2]]);
    }
    const one = p => { const s = p[3] ? 's' : ''; const top = s ? (M.req(p[0], R(1)) ? 's' : `(${rstr(p[0])})s`) : `(${rstr(p[0])})`; return p[1] === '1' ? `(${rstr(p[0])})/s` : `${top}/(${p[1]})`; }, show = p => { const top = p[3] ? (M.req(p[0], R(1)) ? 's' : rstr(p[0]) + 's') : rstr(p[0]); return `{${top}}/{${p[1] === '1' ? 's' : p[1]}}`; };
    return pack(src, 'laplace', { q: T(`Find the Laplace transform of $${S(t)}$ (use s)`, `$${S(t)}$ का लाप्लास रूपांतर निकालो (s में)`), type: 'expr', loose: true, ans: P.map(one).join(' + '), misc: [], steps: P.map(p => st(`${S(p[2])} → ${show(p)}`.replace(/\+ \{-/g, '- {'), 'Use the table, one term at a time.', 'तालिका से एक-एक पद लो।')).concat(P.length > 1 ? [st(P.map(show).join(' + '), 'Add them. Your answer may be written in another form.', 'जोड़ो। तुम्हारा उत्तर दूसरे रूप में भी हो सकता है।')] : []), chk: { k: 'none' } });
  }

  /* ---------- Smaller readers ---------- */
  function small(src) {
    let m; const c = M.clean(src);
    if ((m = /(\d+(?:\.\d+)?)\s*(?:%|percent)\s*(?:of)?\s*(?:₹|rs\.?)?\s*(\d+)/i.exec(c))) { const p = M.readNumber(m[1]), n = +m[2], v = rdiv(rmul(p, R(n)), R(100)); return pack(src, 'percent', { q: T(`Find ${m[1]}% of ${n}`, `${n} का ${m[1]}% निकालो`), type: 'num', ans: v, misc: [{ id: 'pct_plain', v: rsub(R(n), p) }], steps: [st(`${m[1]}/100 * ${n}`, '% means "out of 100".', '% यानी "100 में से"।'), st(`= ${rstr(v)}`, 'Multiply and simplify.', 'गुणा करके सरल करो।')], chk: { k: 'none' } }); }
    if ((m = /^\s*(?:find|evaluate|value of)?\s*log\s*_?\s*\(?(\d+)\)?\s*(?:\(\s*(\d+)\s*\)|\s+(\d+))\s*$/i.exec(c))) { const b = +m[1], v = +(m[2] || m[3]); let k = 0, x = v; while (b > 1 && x % b === 0) { x /= b; k++; } if (x !== 1 || b < 2) return no('This log is not a whole number, so we cannot check it yet.', 'यह लघुगणक पूर्ण संख्या नहीं है, इसलिए अभी जाँच नहीं सकते।', ['logs']); return pack(src, 'logs', { q: T(`Find $log_{${b}} ${v}$`, `$log_{${b}} ${v}$ का मान निकालो`), type: 'num', ans: R(k), misc: [{ id: 'log_div', v: R(v, b) }], steps: [st(`${b}^□ = ${v}`, `Ask: ${b} to which power is ${v}?`, `पूछो: ${b} की कौन-सी घात ${v} है?`), st(`${b}^${k} = ${v}`, 'So the log is ' + k + '.', 'इसलिए लघुगणक ' + k + ' है।')], chk: { k: 'none' } }); }
    if ((m = /^\s*(?:find|value of)?\s*(sin|cos|tan)\s*\(?\s*(\d+)\s*(?:°|degrees?|deg)?\s*\)?\s*$/i.exec(c))) { const f = m[1].toLowerCase(), d = +m[2], v = { sin: Math.sin, cos: Math.cos, tan: Math.tan }[f](d * Math.PI / 180), r = [-1, -0.5, 0, 0.5, 1].find(k => Math.abs(k - v) < 1e-9); if (r === undefined) return no('This value has a square root or no exact simple form, so we cannot check it yet.', 'इस मान में वर्गमूल है या सरल सटीक रूप नहीं है, इसलिए अभी जाँच नहीं सकते।', ['trig_identity', 'unit_circle']); const a = R(r * 2, 2); return pack(src, d > 90 ? 'unit_circle' : 'trig_identity', { q: T(`Find $${f} ${d}°$`, `$${f} ${d}°$ का मान निकालो`), type: 'num', ans: a, misc: a.n ? [{ id: 'quadrant_sign', v: R(-a.n, a.d) }] : [], steps: [st(`${f} ${d}°`, 'Find the matching angle in the first quarter, then fix the sign.', 'पहले चतुर्थांश में मेल खाता कोण ढूँढो, फिर चिह्न लगाओ।'), st(`= ${fs(a)}`, 'Read the value.', 'मान पढ़ो।')], chk: { k: 'none' } }); }
    if ((m = /(\d+)\s*(?:st|nd|rd|th|वाँ|वें)?\s*(?:term|पद)[^\d-]*(-?\d+(?:\s*,\s*-?\d+){2,})/i.exec(c)) || (m = /sum[^\d]*(\d+)\s*terms?[^\d-]*(-?\d+(?:\s*,\s*-?\d+){2,})/i.exec(c))) { const n = +m[1], l = m[2].split(',').map(Number), sum = /sum|योग/i.test(c), d = l[1] - l[0], ap = l.every((v, i) => v === l[0] + i * d), q = R(l[1], l[0] || 1), gp = !ap && l[0] && l.every((v, i) => M.req(R(v), rmul(R(l[0]), M.rpow(q, i)))); if (n < 1 || n > 200 || (!ap && !gp) || (gp && (n > 12 || sum))) return no('We can read an AP, or a short GP, with at least three terms.', 'हम कम से कम तीन पदों वाली AP या छोटी GP पढ़ सकते हैं।', ['progressions']); const e = gp ? rmul(R(l[0]), M.rpow(q, n - 1)) : R(l[0] + (n - 1) * d), v = sum ? R(n * (2 * l[0] + (n - 1) * d), 2) : e, list = l.join(', '); return pack(src, 'progressions', { q: sum ? T(`Find the sum of the first ${n} terms of ${list}, ...`, `${list}, ... के पहले ${n} पदों का योग निकालो`) : T(`Find term ${n} of ${list}, ...`, `${list}, ... का पद ${n} निकालो`), type: 'num', ans: v, misc: sum || gp ? [] : [{ id: 'ap_extra', v: R(l[0] + n * d) }], steps: gp ? [st(`${l[0]} * (${rstr(q)})^{${n} - 1}`, 'Multiply by the ratio n − 1 times.', 'अनुपात से n − 1 बार गुणा करो।'), st(`= ${rstr(v)}`, 'Calculate.', 'मान निकालो।')] : [st(`${l[0]} + (${n} - 1) * (${d}) = ${rstr(e)}`, sum ? 'Find the last term.' : 'Take n − 1 steps.', sum ? 'आख़िरी पद निकालो।' : 'n − 1 कदम लो।')].concat(sum ? [st(`${n}/2 * (${l[0]} + ${rstr(e)}) = ${rstr(v)}`, 'Pair the first with the last.', 'पहले को आख़िरी से जोड़ो।')] : []), chk: { k: 'none' } }); }
    if ((m = /(mean|average|median|माध्य(?!िका)|माध्यिका)[^\d-]*(-?\d+(?:\s*,\s*-?\d+)+)/i.exec(c))) { const l = m[2].split(',').map(Number), med = /median|माध्यिका/i.test(m[1]), o = l.slice().sort((a, b) => a - b), t = l.reduce((a, b) => a + b, 0), h = o.length >> 1, v = med ? (o.length % 2 ? R(o[h]) : R(o[h - 1] + o[h], 2)) : R(t, l.length); return pack(src, 'mean_data', { q: T(`Find the ${med ? 'median' : 'mean'} of ${l.join(', ')}`, `${med ? 'माध्यिका' : 'माध्य'} निकालो: ${l.join(', ')}`), type: 'num', ans: v, misc: med ? (l.length % 2 ? [{ id: 'median_unsorted', v: R(l[h]) }] : []) : [{ id: 'mean_total', v: R(t) }], steps: med ? [st(o.join(', '), 'Put them in order.', 'क्रम में लगाओ।'), st(`median = ${rstr(v)}`, 'Take the middle, or the average of the two in the middle.', 'बीच वाली लो, या बीच की दो का औसत।')] : [st(`${l.map(x => (x < 0 ? `(${x})` : x)).join(' + ')} = ${t}`, 'Add them all.', 'सबको जोड़ो।'), st(`${t} ÷ ${l.length} = ${rstr(v)}`, 'Divide by how many there are.', 'कितनी हैं, उससे भाग दो।')], chk: { k: 'none' } }); }
    if (/distance|दूरी/i.test(c)) { const n = (c.match(/-?\d+/g) || []).map(Number); if (n.length !== 4) return no('Give two points, like distance between (1, 2) and (4, 6).', 'दो बिंदु लिखो, जैसे distance between (1, 2) and (4, 6)।', ['coord_dist']); const a = n[2] - n[0], b = n[3] - n[1], d = Math.sqrt(a * a + b * b); if (!Number.isInteger(d)) return no('This distance has a square root in it, so we cannot check it yet.', 'इस दूरी में वर्गमूल है, इसलिए अभी जाँच नहीं सकते।', ['coord_dist']); return pack(src, 'coord_dist', { q: T(`Find the distance between $(${n[0]}, ${n[1]})$ and $(${n[2]}, ${n[3]})$`, `$(${n[0]}, ${n[1]})$ और $(${n[2]}, ${n[3]})$ के बीच की दूरी निकालो`), type: 'num', ans: R(d), misc: [{ id: 'pyth_add', v: R(Math.abs(a) + Math.abs(b)) }], steps: [st(`(${a})^2 + (${b})^2 = ${d * d}`, 'Square the change in x and in y, and add.', 'x और y के बदलाव का वर्ग करके जोड़ो।'), st(`sqrt(${d * d}) = ${d}`, 'Take the root.', 'मूल लो।')], chk: { k: 'none' } }); }
    return null;
  }
  function partial(src) {
    const m = /(?:with respect to|w\.?r\.?t\.?|∂f?\s*\/\s*∂)\s*([xyz])/i.exec(src); if (!m) return no('Say which letter, for example: partial derivative of x^2 y with respect to x.', 'अक्षर भी लिखो, जैसे: partial derivative of x^2 y with respect to x।', ['partial']);
    const v = m[1], b = src.replace(m[0], ' ').replace(/find|the|partial|derivative|of|∂f?\s*\/\s*∂[xyz]|f\s*(\(\s*x\s*,\s*y\s*\))?\s*=|[:?,]/gi, ' ').trim(), t = M.parse(b), p = I.poly(t); let d = {};
    Object.keys(p).forEach(k => { const e = M.expsOf(k), n = e[v] || 0; if (n) { let q = M.pConst(rmul(p[k], R(n))); Object.keys(e).forEach(z => { for (let i = 0; i < e[z] - (z === v ? 1 : 0); i++) q = M.pmul(q, M.pVar(z)); }); d = M.padd(d, q); } });
    return pack(src, 'partial', { q: T(`$f = ${M.str(t)}$. Find $∂f/∂${v}$.`, `$f = ${M.str(t)}$। $∂f/∂${v}$ निकालो।`), type: 'expr', loose: true, ans: M.pstr(d), steps: [st(`∂f/∂${v} = ${M.pstr(d)}`, `Treat every letter except ${v} as a plain number.`, `${v} को छोड़कर हर अक्षर को साधारण संख्या मानो।`)], chk: { k: 'none' } });
  }
  function complex(src, b) {
    const t = M.parse(b), e = M.evalTree(t); if (!M.isConst(e.d)) return no('Division of complex numbers cannot be typed yet.', 'सम्मिश्र संख्याओं का भाग अभी नहीं लिख सकते।', ['complex']);
    const p = M.reduceI(e.n), a = M.constOf(p), k = M.coef(p, 'i', 1), ans = !k.n ? rstr(a) : `${a.n ? rstr(a) + (k.n < 0 ? ' - ' : ' + ') : k.n < 0 ? '-' : ''}${Math.abs(k.n) === 1 && k.d === 1 ? '' : rstr(R(Math.abs(k.n), k.d))}i`; if (a.d > 1 || k.d > 1) return null;
    return pack(src, 'complex', { q: Q.simp(M.str(t)), type: 'expr', imag: true, ans, steps: [st(M.pstr(e.n), 'Work it out as usual, with i as a letter.', 'i को अक्षर मानकर सामान्य तरीके से हल करो।'), st(ans, 'Replace $i^2$ by −1 and collect.', '$i^2$ की जगह −1 रखो और जोड़ो।')], chk: { k: 'none' } });
  }

  function extra(src) {
    if (/laplace|लाप्लास/i.test(src)) return laplace(src);
    if (/partial\s+deriv|∂/i.test(src)) return partial(src);
    if (/∫|\bintegra/i.test(src) || /समाकल/.test(src)) return integral(src);
    if (/\bdet\b|determinant|eigen|\brank\b|सारणिक|आइगेन|कोटि|\[\s*\[/i.test(src)) return matrix(src);
    if (/d\s*\^?[2²]?\s*y\s*\/\s*d\s*x|y\s*['’′]/i.test(src) && src.includes('=')) return ode(src);
    if (/d\s*\/\s*dx|differentiat|derivative|अवकल/i.test(src)) {
      const b = src.replace(/d\s*\/\s*dx|differentiate|differentiation|derivative|with respect to x|w\.?r\.?t\.?\s*x|\bof\b|\bfind\b|\bthe\b|अवकलन|अवकलज|करो|निकालो|का(?=\s|$)|[:?]/gi, ' ').replace(/^\s*(y|f\s*\(\s*x\s*\))\s*=/i, '').trim();
      const quot = /\/\s*\([^)]*x[^)]*[+-]/.test(b) || /\)\s*\^\s*([3-9]|\d\d)/.test(b);
      if (FUN.test(b) || quot) { const vs = b.replace(/sin|cosec|cos|tan|sec|cot|ln|log|exp|sqrt|pi|e(?=\s*\^)/gi, ' ').match(/[a-z]/gi) || []; if (vs.some(v => v !== 'x')) return no('Use x as the letter.', 'अक्षर x का प्रयोग करो।', ['chain_rule']); return derivative(src, b); }
      return null;
    }
    const eqs = src.replace(/solve|हल करो|:/gi, ' ').split(/\s*(?:,|;|\band\b|और|&)\s*/i).filter(x => x.includes('=')); if (eqs.length === 2 && !/[a-z]{2,}/i.test(eqs.join(' ')) && !/f\s*\(/.test(src)) return pair(src, eqs);
    const s = small(src); if (s) return s;
    const b = src.replace(/simplify|multiply|find|सरल करो|गुणा करो|[:?]/gi, ' ').trim(); if (/\d\s*i\b|\bi\b/.test(b) && !/[a-hj-z]/i.test(b) && !b.includes('=')) return complex(src, b);
    return null;
  }
  BT.problems.extra = extra; BT.problems.D = D;
})(globalThis.BT = globalThis.BT || {});
