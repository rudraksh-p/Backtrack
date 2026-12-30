/* ============================================================================
   math.js  -  Exact maths, written from scratch so BackTrack needs no library.

   What is in here
     1. Fractions     exact numbers like 5/6 (never 0.8333)
     2. Polynomials   things like 3x^2 - 2x + 1
     3. Parser        turns the text a student types into a tree
     4. Printer       turns a tree back into text, and text into nice HTML
     5. Checker       decides if a typed answer is right, unfinished or wrong

   Every file adds its functions to one shared object called BT (BackTrack).
   This lets the app run by simply double-clicking index.html.
   ========================================================================== */
(function (BT) {
  'use strict';

  /* ---------- 1. Fractions: { n: numerator, d: denominator } ---------- */
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a; }
  function lcm(a, b) { return Math.abs(a * b) / gcd(a, b); }

  function R(n, d) {
    if (d === undefined) d = 1;
    if (d === 0) throw new Error('divide by zero');
    if (!Number.isSafeInteger(n) || !Number.isSafeInteger(d)) throw new Error('number too big');
    if (d < 0) { n = -n; d = -d; }
    const g = gcd(n, d) || 1;
    return { n: n / g + 0, d: d / g };          // "+ 0" turns -0 into 0
  }
  const radd = (a, b) => R(a.n * b.d + b.n * a.d, a.d * b.d);
  const rsub = (a, b) => R(a.n * b.d - b.n * a.d, a.d * b.d);
  const rmul = (a, b) => R(a.n * b.n, a.d * b.d);
  const rdiv = (a, b) => R(a.n * b.d, a.d * b.n);
  const req = (a, b) => a.n === b.n && a.d === b.d;
  const rstr = r => (r.d === 1 ? '' + r.n : r.n + '/' + r.d);
  const rnum = r => r.n / r.d;
  function rpow(a, k) {
    if (k < 0) return rpow(rdiv(R(1), a), -k);
    let out = R(1);
    for (let i = 0; i < k; i++) out = rmul(out, a);
    return out;
  }

  /* ---------- 2. Polynomials ----------
     A polynomial is an object. The key says which letters and powers,
     the value holds the number in front.   3x^2 + 5  ->  { "x2": 3, "": 5 }  */
  const keyOf = e => Object.keys(e).filter(v => e[v]).sort().map(v => v + e[v]).join(' ');
  const expsOf = k => { const e = {}; if (k) k.split(' ').forEach(p => { e[p[0]] = +p.slice(1); }); return e; };

  const pConst = r => (r.n === 0 ? {} : { '': r });
  const pVar = v => ({ [v + '1']: R(1) });
  function padd(a, b) {
    const out = Object.assign({}, a);
    for (const k in b) {
      const s = out[k] ? radd(out[k], b[k]) : b[k];
      if (s.n === 0) delete out[k]; else out[k] = s;
    }
    return out;
  }
  function pmul(a, b) {
    let out = {};
    for (const i in a) for (const j in b) {
      const e = expsOf(i), f = expsOf(j);
      for (const v in f) e[v] = (e[v] || 0) + f[v];
      out = padd(out, { [keyOf(e)]: rmul(a[i], b[j]) });
    }
    return out;
  }
  const pscale = (a, r) => pmul(a, pConst(r));
  const psub = (a, b) => padd(a, pscale(b, R(-1)));
  const isZero = p => Object.keys(p).length === 0;
  const isConst = p => Object.keys(p).every(k => k === '');
  const constOf = p => p[''] || R(0);
  const varsOf = p => { const s = {}; Object.keys(p).forEach(k => Object.keys(expsOf(k)).forEach(v => { s[v] = 1; })); return Object.keys(s); };
  const coef = (p, v, k) => (k === 0 ? constOf(p) : (p[v + k] || R(0)));
  const degree = (p, v) => Math.max(0, ...Object.keys(p).map(k => expsOf(k)[v] || 0));
  function pval(p, v, r) {                      // put a number in place of a letter
    let out = R(0);
    for (const k in p) out = radd(out, rmul(p[k], rpow(r, expsOf(k)[v] || 0)));
    return out;
  }
  // Long division and common factor, for one-letter polynomials only.
  function pdivmod(a, b, v) {
    let q = {}, r = a;
    const db = degree(b, v), lb = coef(b, v, db);
    while (!isZero(r) && degree(r, v) >= db) {
      const k = degree(r, v) - db, c = rdiv(coef(r, v, degree(r, v)), lb);
      const t = k ? { [v + k]: c } : pConst(c);
      q = padd(q, t); r = psub(r, pmul(t, b));
      if (db === 0 && k === 0) break;
    }
    return [q, r];
  }
  function pgcd(a, b, v) {
    while (!isZero(b)) { const r = pdivmod(a, b, v)[1]; a = b; b = r; }
    const lead = coef(a, v, degree(a, v));
    return pscale(a, rdiv(R(1), lead));
  }
  function pstr(p) {                            // polynomial -> text, biggest power first
    const ks = Object.keys(p);
    if (!ks.length) return '0';
    const total = k => Object.values(expsOf(k)).reduce((s, x) => s + x, 0);
    ks.sort((a, b) => total(b) - total(a) || (a < b ? -1 : 1));
    return ks.map((k, i) => {
      const c = p[k], neg = c.n < 0, n = Math.abs(c.n);
      const letters = Object.entries(expsOf(k)).map(([v, e]) => v + (e === 1 ? '' : '^' + e)).join('');
      let body = letters ? (n === 1 ? '' : n) + letters : '' + n;
      if (c.d !== 1) body += '/' + c.d;
      return i === 0 ? (neg ? '-' : '') + body : (neg ? ' - ' : ' + ') + body;
    }).join('');
  }

  /* ---------- 3. Parser: text -> tree ----------
     "2x + 1"  ->  { t:'add', a:{ t:'mul', ... }, b:{ t:'num', ... } }       */
  const SUPER = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-' };
  function clean(s) {
    return String(s)
      .replace(/[०-९]/g, c => '' + (c.charCodeAt(0) - 0x966))              // Hindi digits
      .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, m => '^' + m.split('').map(c => SUPER[c]).join(''))
      .replace(/[−–—]/g, '-').replace(/[×·∙]/g, '*').replace(/\*\*/g, '^')
      .replace(/[\[{]/g, '(').replace(/[\]}]/g, ')')
      .replace(/½/g, '(1/2)').replace(/¼/g, '(1/4)').replace(/¾/g, '(3/4)')
      .replace(/(^|[^\d.^])(\d+)\s+(\d+)\s*\/\s*(\d+)/g, '$1($2+$3/$4)');    // mixed number 1 1/2
  }
  function parse(text) {
    const src = clean(text);
    const tok = src.match(/\d+\.\d+|\.\d+|\d+|[a-zA-Z]|[-+*/÷^()]|\S/g) || [];
    let i = 0;
    const peek = () => tok[i];
    const isAtomStart = t => t !== undefined && /^[\d.a-zA-Z(]/.test(t);

    function expr() {
      let a = term();
      while (peek() === '+' || peek() === '-') { const op = tok[i++]; a = { t: op === '+' ? 'add' : 'sub', a, b: term() }; }
      return a;
    }
    function term() {
      let a = unary();
      for (;;) {
        const t = peek();
        if (t === '*') { i++; a = { t: 'mul', a, b: unary() }; }
        else if (t === '/' || t === '÷') { i++; a = { t: 'div', a, b: unary(), sign: t === '÷' }; }
        else if (isAtomStart(t)) a = { t: 'mul', a, b: power(), side: true };   // 2x means 2 times x
        else return a;
      }
    }
    function unary() {
      if (peek() === '-') { i++; return { t: 'neg', a: unary() }; }
      if (peek() === '+') { i++; return unary(); }
      return power();
    }
    function power() {
      const a = atom();
      if (peek() === '^') { i++; return { t: 'pow', a, b: unary() }; }
      return a;
    }
    function atom() {
      const t = tok[i++];
      if (t === undefined) throw new Error('incomplete');
      if (t === '(') { const e = expr(); if (tok[i++] !== ')') throw new Error('bracket'); return e; }
      if (/^[\d.]/.test(t)) {
        const dot = t.indexOf('.');
        if (dot < 0) return { t: 'num', v: R(+t) };
        const p = t.length - dot - 1;
        if (p > 9) throw new Error('number too big');
        return { t: 'num', v: R(Math.round(+t * 10 ** p), 10 ** p), dec: t };
      }
      if (/^[a-zA-Z]$/.test(t)) return { t: 'var', v: t };
      throw new Error('unknown ' + t);
    }
    const tree = expr();
    if (i < tok.length) throw new Error('unknown ' + tok[i]);
    return tree;
  }

  // Tree -> { n: polynomial on top, d: polynomial below }
  function evalTree(t) {
    switch (t.t) {
      case 'num': return { n: pConst(t.v), d: pConst(R(1)) };
      case 'var': return { n: pVar(t.v), d: pConst(R(1)) };
      case 'neg': { const a = evalTree(t.a); return { n: pscale(a.n, R(-1)), d: a.d }; }
      case 'add': case 'sub': {
        const a = evalTree(t.a), b = evalTree(t.b);
        const x = pmul(a.n, b.d), y = pmul(b.n, a.d);
        return tidy({ n: t.t === 'add' ? padd(x, y) : psub(x, y), d: pmul(a.d, b.d) });
      }
      case 'mul': { const a = evalTree(t.a), b = evalTree(t.b); return tidy({ n: pmul(a.n, b.n), d: pmul(a.d, b.d) }); }
      case 'div': {
        const a = evalTree(t.a), b = evalTree(t.b);
        if (isZero(b.n)) throw new Error('divide by zero');
        return tidy({ n: pmul(a.n, b.d), d: pmul(a.d, b.n) });
      }
      case 'pow': {
        const b = evalTree(t.b);
        if (!isConst(b.n) || !isConst(b.d)) throw new Error('power');
        const k = rdiv(constOf(b.n), constOf(b.d));
        if (k.d !== 1 || Math.abs(k.n) > 40) throw new Error('power');
        let a = evalTree(t.a), out = { n: pConst(R(1)), d: pConst(R(1)) };
        if (k.n < 0) { if (isZero(a.n)) throw new Error('divide by zero'); a = { n: a.d, d: a.n }; }
        for (let j = 0; j < Math.abs(k.n); j++) out = { n: pmul(out.n, a.n), d: pmul(out.d, a.d) };
        return tidy(out);
      }
    }
    throw new Error('unknown');
  }
  function tidy(f) {                            // if the bottom is just a number, divide it away
    return isConst(f.d) && !isZero(f.d) ? { n: pscale(f.n, rdiv(R(1), constOf(f.d))), d: pConst(R(1)) } : f;
  }
  const same = (a, b) => isZero(psub(pmul(a.n, b.d), pmul(b.n, a.d)));
  const leaves = t => (t.t === 'num' || t.t === 'var' ? 1 : leaves(t.a) + (t.b ? leaves(t.b) : 0));
  const hasVar = t => t.t === 'var' || (t.a ? hasVar(t.a) : false) || (t.b ? hasVar(t.b) : false);
  const isSum = t => t.t === 'add' || t.t === 'sub';
  const some = (t, f) => f(t) || (t.a ? some(t.a, f) : false) || (t.b ? some(t.b, f) : false);

  /* ---------- 4a. Printer: tree -> text ---------- */
  function str(t) {
    const wrap = (x, bad) => (bad(x) ? '(' + str(x) + ')' : str(x));
    switch (t.t) {
      case 'num': return t.dec || (t.v.d === 1 ? '' + t.v.n : t.v.n < 0 ? '-' + -t.v.n + '/' + t.v.d : rstr(t.v));
      case 'var': case 'cst': return t.v;
      case 'fn': return t.f + '(' + str(t.a) + ')';
      case 'neg': return '-' + wrap(t.a, x => isSum(x) || x.t === 'neg');
      case 'add': return str(t.a) + ' + ' + wrap(t.b, isNeg);
      case 'sub': return str(t.a) + ' - ' + wrap(t.b, x => isSum(x) || isNeg(x));
      case 'mul': {
        const L = wrap(t.a, x => isSum(x));
        const lead = x => x.t === 'fn' || ((x.t === 'mul' || x.t === 'pow') && lead(x.a));
        if (lead(t.b)) return L + ' ' + str(t.b);
        const R1 = wrap(t.b, x => isSum(x) || isNeg(x) || x.t === 'mul');
        const tight = /^[a-z(]/i.test(R1) && !/ /.test(L.replace(/\(.*\)/, '')) && t.b.t !== 'div' && !some(t.a, x => x.t === 'pow' && hasVar(x.a) && t.b.t !== 'num');
        return tight ? (/[/]/.test(L) && L[0] !== '(' ? '{' + L + '}' : L) + R1 : L + ' * ' + (t.b.t === 'div' ? str(t.b) : R1);
      }
      case 'div':
        if (t.sign) return wrap(t.a, isSum) + ' ÷ ' + wrap(t.b, x => isSum(x) || isNeg(x) || x.t === 'mul' || x.t === 'div' && x.sign);
        return '{' + str(t.a) + '}/{' + str(t.b) + '}';
      case 'pow': return wrap(t.a, x => x.t !== 'var' && x.t !== 'cst' && !(x.t === 'num' && x.v.d === 1 && x.v.n >= 0)) + '^{' + str(t.b) + '}';
    }
  }
  const isNeg = x => x.t === 'neg' || (x.t === 'num' && x.v.n < 0);

  /* ---------- 4b. Typesetter: text -> HTML ----------
     Letters touching each other form one group, so  2x/3  becomes a fraction
     with 2x on top. Use { } to group without showing brackets.               */
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function html(text) {
    const s = String(text); let i = 0;
    function seq(end) {
      let out = '', unary = true;
      while (i < s.length && s[i] !== end) {
        const c = s[i];
        if (c === ' ') { i++; continue; }
        if (/[-+*÷=≠→,<>≈:]/.test(c)) {
          i++;
          const sym = { '-': '−', '*': '×', '<': '&lt;', '>': '&gt;' }[c] || c;
          if (c === ',' ) out += ',<span class="sp"></span>';
          else if (c === '-' && unary) out += sym;
          else out += '<span class="op">' + sym + '</span>';
          unary = true; continue;
        }
        if (c === ')' || c === '}') { i++; continue; }        // stray bracket: skip it safely
        let top = run();
        while (s[i] === '/') { i++; const bot = run(); top = '<span class="fr"><span>' + top + '</span><span>' + bot + '</span></span>'; }
        out += top; unary = false;
      }
      i++;
      return out;
    }
    function cell() { let d = 0, k = i; while (k < s.length && !(d === 0 && /[,;\]]/.test(s[k]))) { if (/[({]/.test(s[k])) d++; if (/[)}]/.test(s[k])) d--; k++; } const x = html(s.slice(i, k)).replace(/^<span class="m">|<\/span>$/g, ''); i = k; return x; }
    function run() {
      let out = '', guard = i;
      while (i < s.length && !/[-+*÷=≠→,<>≈: /)}]/.test(s[i])) {
        const c = s[i];
        if (c === '(') { i++; out += '<span class="br">(</span>' + seq(')') + '<span class="br">)</span>'; }
        else if (c === '{') { i++; out += seq('}'); }
        else if (c === '[') {                                  // [1,2;3,4] is a matrix
          i++; const rows = [[]];
          while (i < s.length) { rows[rows.length - 1].push(cell()); const e = s[i++]; if (e === ';') rows.push([]); else if (e !== ',') break; }
          out += '<span class="mx">' + rows.map(r => '<span>' + r.map(x => '<b>' + x + '</b>').join('') + '</span>').join('') + '</span>';
        }
        else if (c === '_') { i++; let q; if (s[i] === '{') { i++; q = seq('}'); } else q = esc(s[i++] || ''); out += '<sub>' + q + '</sub>'; }
        else if (c === '^') {
          i++;
          let p;
          if (s[i] === '{') { i++; p = seq('}'); }
          else { const m = /^-?(\d+|[a-z])/.exec(s.slice(i)); p = m ? esc(m[0].replace('-', '−')) : ''; i += m ? m[0].length : 1; }
          out += '<sup>' + p + '</sup>';
        }
        else if (/[a-zA-Z]/.test(c)) {
          const w = /^[a-zA-Z]+/.exec(s.slice(i))[0];
          const known = /^(lim|slope|LCM|dy|dx|dt|run|rise|top|bottom|sin|cos|tan|cot|sec|cosec|ln|log|det|rank|or|and|where|mean|median|given)$/.exec(w);
          if (w === 'sqrt') { i += 4; if (s[i] === '(') i++; out += '<span class="rt">√</span><span class="ov">' + seq(')') + '</span>'; continue; }
          if ((w === 'dx' || w === 'dt') && out && !/\/\s*$/.test(s.slice(0, i))) out += '\u2009';
          i += known ? w.length : 1;
          out += known ? '<span class="up">' + w + '</span>' : '<i>' + c + '</i>';
        }
        else { out += esc(c); i++; }
      }
      if (i === guard) i++;
      return out;
    }
    return '<span class="m">' + seq('\u0000') + '</span>';
  }
  // Text with $maths$ inside it, and **bold** words.
  const rich = t => String(t).split('$').map((p, k) => (k % 2 ? html(p) : esc(p).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'))).join('');

  /* ---------- 5. Checking an answer ----------
     Result:  'right'  correct
              'form'   correct value but not finished (no penalty)
              'parse'  we could not read it (no penalty)
              'wrong'  incorrect; may carry a matching misconception          */
  const strip = s => clean(s).replace(/^\s*(f\s*'?\s*\(\s*x\s*\)|dy\s*\/\s*dx|[a-zA-Z]'?)\s*=\s*/, '').trim();

  function readNumber(s) {
    s = strip(s).replace(/\s+/g, '');
    let m;
    if ((m = /^\+?(-?)\((\d+)\+(\d+)\/(\d+)\)$/.exec(s))) { const v = radd(R(+m[2]), R(+m[3], +m[4])); return m[1] ? R(-v.n, v.d) : v; }
    s = s.replace(/^\((.*)\)$/, '$1');
    if ((m = /^\+?(-?\d+)(?:\/(-?\d+))?$/.exec(s))) return R(+m[1], m[2] === undefined ? 1 : +m[2]);
    if (/^\+?-?\d*\.\d+$/.test(s)) { const p = s.length - s.indexOf('.') - 1; return R(Math.round(+s * 10 ** p), 10 ** p); }
    return null;
  }

  function check(item, raw) {
    if (item.type === 'mcq') {
      const k = +raw;
      if (k === item.ans) return { st: 'right' };
      const hit = (item.misc || []).find(m => m.v === k);
      return { st: 'wrong', misc: hit ? hit.id : null };
    }
    if (!String(raw).trim()) return { st: 'parse' };
    try {
      if (item.type === 'fn') return checkFn(item, raw);
      if (item.imag) return checkComplex(item, raw);
      if (item.type === 'num') {
        const v = readNumber(raw);
        if (!v) {                               // typed a sum like 5/6 - 1/2 instead of finishing it
          const t = evalTree(parse(strip(raw)));
          return isConst(t.n) && req(constOf(t.n), item.ans) ? { st: 'form' } : { st: 'parse' };
        }
        if (item.tol && Math.abs(rnum(v) - rnum(item.ans)) <= item.tol) return { st: 'right' };
        if (req(v, item.ans)) {
          const low = !/\//.test(raw) || reduced(raw);
          return item.needLowest && !low ? { st: 'form', lowest: true } : { st: 'right', tidy: !low };
        }
        if (/\./.test(raw) && Math.abs(rnum(v) - rnum(item.ans)) < 0.006 && item.ans.d % 3 === 0) return { st: 'form', exact: true };
        const hit = (item.misc || []).find(m => req(m.v, v));
        const near = !hit && ((v.d === 1 && item.ans.d === 1 && Math.abs(v.n - item.ans.n) === 1) || (v.n === -item.ans.n && v.d === item.ans.d));
        return { st: 'wrong', misc: hit ? hit.id : null, near };
      }
      if (item.type === 'set') {                // two answers, any order: 2, 3
        const parts = clean(raw).replace(/\b(and|or)\b|और|या/g, ',').split(/[,;]/).filter(x => x.trim());
        const got = parts.map(readNumber);
        if (got.some(g => !g)) return { st: 'parse' };
        const key = a => a.map(rnum).sort((x, y) => x - y).filter((x, k, l) => l.indexOf(x) === k).join('|');
        if (key(got) === key(item.ans)) return { st: 'right' };
        const hit = (item.misc || []).find(m => key(m.v) === key(got));
        if (!hit && got.length === 1 && item.ans.some(a => req(a, got[0]))) return { st: 'form', half: true };
        return { st: 'wrong', misc: hit ? hit.id : null };
      }
      // type 'expr'
      const tree = parse(strip(raw)), val = evalTree(tree);
      if (same(val, evalTree(parse(item.ans)))) return { st: finished(tree, item) ? 'right' : 'form' };
      const hit = (item.misc || []).find(m => same(evalTree(parse(m.v)), val));
      return { st: 'wrong', misc: hit ? hit.id : null };
    } catch (e) { return { st: 'parse' }; }
  }
  // Complex numbers: treat i as a letter, then use i^2 = -1.
  function reduceI(p) { let out = {}; for (const k in p) { const e = expsOf(k).i || 0, c = [1, 1, -1, -1][e % 4]; out = padd(out, { [e % 2 ? 'i1' : '']: rmul(p[k], R(c)) }); } return out; }
  function checkComplex(item, raw) {
    const t = parse(strip(raw)), v = evalTree(t), a = reduceI(evalTree(parse(item.ans)).n), n = reduceI(v.n);
    if (!isConst(v.d)) return { st: 'parse' };
    if (isZero(psub(n, a))) return { st: leaves(t) <= 4 && !some(t, x => x.t === 'pow') ? 'right' : 'form' };
    const hit = (item.misc || []).find(m => isZero(psub(reduceI(evalTree(parse(m.v)).n), n)));
    return { st: 'wrong', misc: hit ? hit.id : null };
  }

  /* ---------- Functions like sin x, e^(2x), ln x ----------
     Two answers can look different and still be equal, so we compare their
     values at several points. This is how e^x(x + 1) and xe^x + e^x match.  */
  const FN = { sin: Math.sin, cos: Math.cos, tan: Math.tan, sec: x => 1 / Math.cos(x), cosec: x => 1 / Math.sin(x), cot: x => 1 / Math.tan(x), ln: Math.log, sqrt: Math.sqrt, exp: Math.exp };
  function parseF(text) {
    const src = clean(text).replace(/\|([^|]+)\|/g, '($1)').replace(/√/g, 'sqrt').replace(/π/g, 'pi').replace(/csc/g, 'cosec').replace(/log/g, 'ln');
    const tok = src.match(/\d+\.\d+|\.\d+|\d+|cosec|sin|cos|tan|sec|cot|ln|sqrt|exp|pi|[a-zA-Z]|[-+*/÷^()]|\S/g) || []; let i = 0;
    const isF = t => t !== undefined && !!FN[t], starts = t => t !== undefined && /^[\d.a-zA-Z(]/.test(t);
    function expr() { let a = term(); while (tok[i] === '+' || tok[i] === '-') { const o = tok[i++]; a = { t: o === '+' ? 'add' : 'sub', a, b: term() }; } return a; }
    function term() { let a = unary(); for (;;) { const t = tok[i]; if (t === '*') { i++; a = { t: 'mul', a, b: unary() }; } else if (t === '/' || t === '÷') { i++; a = { t: 'div', a, b: unary() }; } else if (starts(t)) a = { t: 'mul', a, b: power(), side: true }; else return a; } }
    function unary() { if (tok[i] === '-') { i++; return { t: 'neg', a: unary() }; } if (tok[i] === '+') { i++; return unary(); } return power(); }
    // "sin 2x" and "e^2x" take the whole 2x, as people mean when they write it.
    function whole() { let neg = false; if (tok[i] === '-') { neg = true; i++; } let a = atom(); if (tok[i] === '^') { i++; a = { t: 'pow', a, b: tok[i] === '-' ? unary() : atom() }; } while (starts(tok[i]) && !isF(tok[i]) && tok[i] !== '(' && tok[i] !== 'e') { let b = atom(); if (tok[i] === '^') { i++; b = { t: 'pow', a: b, b: atom() }; } a = { t: 'mul', a, b, side: true }; } return neg ? { t: 'neg', a } : a; }
    function power() {
      if (isF(tok[i])) { const f = tok[i++]; let k = null; if (tok[i] === '^') { i++; k = atom(); } const a = tok[i] === '(' ? atom() : whole(); const n = f === 'exp' ? { t: 'pow', a: { t: 'cst', v: 'e' }, b: a } : { t: 'fn', f, a }; if (k) return { t: 'pow', a: n, b: k }; if (tok[i] === '^') { i++; return { t: 'pow', a: n, b: atom() }; } return n; }
      const a = atom();
      if (tok[i] === '^') { i++; const b = tok[i] === '(' ? atom() : a.v === 'e' ? whole() : tok[i] === '-' ? unary() : atom(); return { t: 'pow', a, b }; }
      return a;
    }
    function atom() {
      const t = tok[i++];
      if (t === undefined) throw new Error('incomplete');
      if (t === '(') { const e = expr(); if (tok[i++] !== ')') throw new Error('bracket'); return e; }
      if (/^[\d.]/.test(t)) { const p = t.includes('.') ? t.length - t.indexOf('.') - 1 : 0; return { t: 'num', v: R(Math.round(+t * 10 ** p), 10 ** p) }; }
      if (isF(t)) { i--; return power(); }
      if (t === 'e' || t === 'pi') return { t: 'cst', v: t === 'pi' ? 'π' : 'e' };
      if (/^[a-zA-Z]$/.test(t)) return { t: 'var', v: t };
      throw new Error('unknown ' + t);
    }
    const tree = expr(); if (i < tok.length) throw new Error('unknown ' + tok[i]); return tree;
  }
  function valF(t, env) {
    switch (t.t) {
      case 'num': return rnum(t.v);
      case 'cst': return t.v === 'e' ? Math.E : Math.PI;
      case 'var': return t.v in env ? env[t.v] : 0.9;
      case 'neg': return -valF(t.a, env);
      case 'add': return valF(t.a, env) + valF(t.b, env);
      case 'sub': return valF(t.a, env) - valF(t.b, env);
      case 'mul': return valF(t.a, env) * valF(t.b, env);
      case 'div': return valF(t.a, env) / valF(t.b, env);
      case 'pow': return Math.pow(valF(t.a, env), valF(t.b, env));
      case 'fn': return FN[t.f](valF(t.a, env));
    }
  }
  const SPOTS = [0.31, 0.77, 1.23, 1.61];
  const sampleF = (t, v) => SPOTS.map(x => valF(t, { [v]: x }));
  const near = (a, b) => a.every((x, k) => Number.isFinite(x) && Number.isFinite(b[k]) && Math.abs(x - b[k]) <= 1e-7 * (1 + Math.abs(b[k])));
  function equalF(a, b, item) {
    const v = item.v || 'x', p = sampleF(a, v), q = sampleF(b, v);
    if (near(p, q)) return true;
    return !!item.plusC && near(p.map((x, k) => x - q[k] + 1), p.map(() => p[0] - q[0] + 1));   // may differ by a constant
  }
  function checkFn(item, raw) {
    const t = parseF(String(raw).replace(/^\s*(f\s*'?\s*\(\s*[xt]\s*\)|dy\s*\/\s*dx|[yuI]'?\s*(\(\s*[xt]\s*\))?|F)\s*=\s*/, ''));
    if (sampleF(t, item.v || 'x').some(x => !Number.isFinite(x))) return { st: 'parse' };
    if ([item.ans].concat(item.also || []).some(a => equalF(t, parseF(a), item))) return { st: 'right', noC: !!item.plusC && !/[ck]/i.test(raw) };
    const hit = (item.misc || []).find(m => equalF(t, parseF(m.v), item));
    return { st: 'wrong', misc: hit ? hit.id : null };
  }
  const reduced = s => { const m = /(\d+)\s*\/\s*(\d+)\s*$/.exec(s); return !m || gcd(+m[1], +m[2]) === 1; };
  const isProduct = t => (t.t === 'neg' ? isProduct(t.a) : (t.t === 'mul' && hasVar(t.a) && hasVar(t.b)) || (t.t === 'mul' && (isProduct(t.a) || isProduct(t.b))) || (t.t === 'pow' && isSum(t.a)));
  function finished(tree, item) {
    if (item.loose) return true;
    if (item.form === 'factored') return isProduct(tree);
    if (some(tree, x => x.t === 'mul' && ((isSum(x.a) && hasVar(x.a)) || (isSum(x.b) && hasVar(x.b))))) return leaves(tree) <= leaves(parse(item.ans)) && item.form !== 'expanded';
    return leaves(tree) <= leaves(parse(item.ans)) + 1;
  }

  /* ---------- Repeatable random numbers ----------
     The same seed always gives the same question. Random numbers are used ONLY
     to vary the figures inside a question, never to decide a diagnosis.      */
  function rng(seed) {
    let a = seed >>> 0;
    const next = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const r = { next, int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)), pick: a => a[Math.floor(next() * a.length)] };
    r.nz = (lo, hi) => { let v; do v = r.int(lo, hi); while (v === 0); return v; };
    r.sign = () => (next() < 0.5 ? -1 : 1);
    return r;
  }

  BT.math = { gcd, lcm, R, radd, rsub, rmul, rdiv, rpow, req, rstr, rnum, pConst, pVar, padd, psub, pmul, pscale, isZero, isConst, constOf, varsOf, coef, degree, pval, pdivmod, pgcd, pstr, expsOf, parse, evalTree, same, leaves, hasVar, isSum, some, str, html, rich, esc, clean, check, readNumber, rng, parseF, valF, equalF, reduceI };
})(globalThis.BT = globalThis.BT || {});
