/* ============================================================================
   widgets.js  -  The interactive pictures used in lessons and questions.

   Everything is drawn with plain HTML and SVG, so there is no graph library to
   download. Each widget is a function  W.name(el, spec, tr)
     el    the empty box to draw in
     spec  settings from lessons.js
     tr    tr(english, hindi) returns the text in the chosen language
   ========================================================================== */
(function (BT) {
  'use strict';
  const M = BT.math, h = M.html;
  const W = {};

  /* ---------- Small helpers ---------- */
  let uid = 0;
  function slider(el, label, min, max, val, cb, step) {
    const id = 'sl' + (++uid), box = document.createElement('div');
    box.className = 'slider';
    box.innerHTML = `<label for="${id}">${label} <output>${val}</output></label><input type="range" id="${id}" min="${min}" max="${max}" step="${step || 1}" value="${val}">`;
    const inp = box.querySelector('input'), out = box.querySelector('output');
    inp.addEventListener('input', () => { out.textContent = inp.value; cb(+inp.value); });
    el.appendChild(box);
    return { set: v => { inp.value = v; out.textContent = v; } };
  }
  function stage(el) { const d = document.createElement('div'); d.className = 'stage'; d.setAttribute('aria-live', 'polite'); el.appendChild(d); const c = document.createElement('div'); c.className = 'controls'; el.appendChild(c); return [d, c]; }
  const svg = (w, ht, body, label) => `<svg viewBox="0 0 ${w} ${ht}" role="img" aria-label="${M.esc(label || '')}">${body}</svg>`;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const minus = v => ('' + v).replace('-', '−');

  /* ---------- Grid from -6 to 6, used for every graph ---------- */
  function plane(body, label, opt) {
    const S = 22, O = 143, X = x => O + x * S, Y = y => O - y * S;
    let g = '';
    for (let i = -6; i <= 6; i++) g += `<path class="grid" d="M${X(i)} ${Y(-6)}V${Y(6)}M${X(-6)} ${Y(i)}H${X(6)}"/>`;
    g += `<path class="axis" d="M${X(-6)} ${O}H${X(6)}M${O} ${Y(-6)}V${Y(6)}"/>`;
    for (let i = -6; i <= 6; i += 1) if (i && i % 2 === 0) g += `<text x="${X(i)}" y="${O + 13}" class="tick" text-anchor="middle">${minus(i)}</text><text x="${O - 5}" y="${Y(i) + 4}" class="tick" text-anchor="end">${minus(i)}</text>`;
    g += `<text x="${X(6) + 4}" y="${O + 4}" class="tick axis-name">x</text><text x="${O + 5}" y="${Y(6) - 2}" class="tick axis-name">y</text>`;
    const cid = 'c' + (++uid);
    return `<div class="plane${opt && opt.small ? ' small' : ''}">` + svg(298, 290, `<defs><clipPath id="${cid}"><rect x="${X(-6)}" y="${Y(6)}" width="${12 * S}" height="${12 * S}"/></clipPath></defs>${g}<g clip-path="url(#${cid})">${body(X, Y)}</g>`, label) + '</div>';
  }
  const lineAt = (X, Y, m, c, cls) => `<path class="${cls || 'line'}" d="M${X(-7)} ${Y(m * -7 + c)}L${X(7)} ${Y(m * 7 + c)}"/>`;
  const curveOf = (X, Y, f, cls) => { let d = ''; for (let x = -6; x <= 6.001; x += 0.2) { const y = clamp(f(x), -40, 40); d += (d ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(y).toFixed(1); } return `<path class="${cls || 'curve'}" d="${d}"/>`; };
  const dot = (X, Y, x, y, cls) => `<circle class="${cls || 'dot'}" cx="${X(x)}" cy="${Y(y)}" r="5"/>`;

  // The picture that belongs to a question.
  function figure(f, tr) {
    if (f.k === 'line') return plane((X, Y) => lineAt(X, Y, f.m, f.c) + (f.pts || []).map(p => dot(X, Y, p[0], p[1])).join(''), tr('A straight line on a grid', 'ग्रिड पर एक सीधी रेखा'));
    if (f.k === 'tangent') { const fn = x => x * x / 2 + f.c, y0 = fn(f.p); return plane((X, Y) => curveOf(X, Y, fn) + lineAt(X, Y, f.p, y0 - f.p * f.p) + dot(X, Y, f.p, y0) + `<text class="tag" x="${X(f.p) + (f.p > 0 ? -16 : 9)}" y="${Y(y0) - 8}">P</text>`, tr('A curve with a straight line touching it at P', 'एक वक्र और P पर उसे छूती सीधी रेखा')); }
    return '';
  }

  /* ---------- Arithmetic ---------- */
  W.array = (el, s, tr) => {
    const [st, co] = stage(el); let a = s.a, b = s.b;
    const draw = () => {
      let r = ''; for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) r += `<circle class="${i < 5 ? 'c1' : 'c2'}" cx="${14 + j * 22}" cy="${14 + i * 22}" r="8"/>`;
      st.innerHTML = `<div class="shape">${svg(b * 22 + 6, a * 22 + 6, r, a + ' × ' + b)}</div><p class="eqn">${a > 5 ? h(`5 * ${b} + ${a - 5} * ${b} = ${5 * b} + ${(a - 5) * b} = ${a * b}`) : h(`${a} * ${b} = ${a * b}`)}</p>`;
      const v = st.querySelector('svg'); v.style.width = b * 22 + 6 + 'px';
    };
    slider(co, tr('Rows', 'पंक्तियाँ'), 1, 12, a, v => { a = v; draw(); });
    slider(co, tr('In each row', 'हर पंक्ति में'), 1, 12, b, v => { b = v; draw(); });
    draw();
  };

  W.numline = (el, s, tr) => {
    const [st, co] = stage(el); let a = s.a, b = s.b;
    const draw = () => {
      const X = v => 20 + (v + 12) * 18, t = a + b; let g = `<path class="axis" d="M14 70H458"/>`;
      for (let i = -12; i <= 12; i++) g += `<path class="axis" d="M${X(i)} 65v10"/>` + (i % 3 === 0 ? `<text class="tick lg" x="${X(i)}" y="94" text-anchor="middle">${minus(i)}</text>` : '');
      if (b) { const mid = (X(a) + X(t)) / 2, d = b > 0 ? 1 : -1; g += `<path class="jump" d="M${X(a)} 62Q${mid} 8 ${X(t)} 62"/><path class="head" d="M${X(t)} 63l${-9 * d} -5l${4 * d} -7z"/>`; }
      g += `<circle class="c2" cx="${X(a)}" cy="70" r="6"/><circle class="c1" cx="${X(t)}" cy="70" r="7"/>`;
      st.innerHTML = svg(472, 100, g, `${a} + ${b} = ${t}`) + `<p class="eqn">${h(`${a} ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${t}`)}</p><p class="note">${b < 0 ? tr(`${-b} steps left`, `${-b} कदम बाएँ`) : tr(`${b} steps right`, `${b} कदम दाएँ`)}${b < 0 ? '' : '. ' + tr(`This is the same as $${a} - (${-b})$`, `यह $${a} - (${-b})$ के बराबर है`).split('$').map((p, i) => i % 2 ? h(p) : p).join('')}</p>`;
    };
    slider(co, tr('Start', 'शुरुआत'), -6, 6, a, v => { a = v; draw(); });
    slider(co, tr('Move', 'चाल'), -6, 6, b, v => { b = v; draw(); });
    draw();
  };

  W.signs = (el, s, tr) => {
    const [st, co] = stage(el); let k = 3, a = s.a;
    const draw = () => {
      let rows = '';
      for (let i = 3; i >= -3; i--) { const v = i * a + 0; rows += `<tr class="${i === k ? 'on' : ''}"><td>${h(`${i < 0 ? `(${i})` : i} * ${a < 0 ? `(${a})` : a}`)}</td><td class="bar"><span class="${v < 0 ? 'neg' : 'pos'}" style="width:${Math.abs(v) / 15 * 50}%"></span></td><td class="num">${minus(v)}</td></tr>`; }
      st.innerHTML = `<table class="signs">${rows}</table><p class="note">${tr(`Each step down changes the answer by ${Math.abs(a)}, always in the same direction.`, `हर कदम नीचे जाने पर उत्तर ${Math.abs(a)} से बदलता है, हमेशा एक ही दिशा में।`)}</p>`;
    };
    slider(co, tr('Multiplier', 'गुणक'), -3, 3, k, v => { k = v; draw(); });
    slider(co, tr('Number', 'संख्या'), -5, 5, a, v => { a = v; draw(); });
    draw();
  };

  W.multiples = (el, s, tr) => {
    const [st, co] = stage(el); let a = s.a, b = s.b, n = b;
    const draw = () => {
      const L = M.lcm(a, b), max = Math.max(L, 12), w = v => v / max * 440;
      const row = (k, y, cls) => { let r = ''; for (let i = k; i <= n; i += k) r += `<rect class="${cls}" x="${w(i - k) + 1}" y="${y}" width="${w(k) - 2}" height="26" rx="3"/><text class="in" x="${w(i) - 5}" y="${y + 19}" text-anchor="end">${i}</text>`; return r; };
      const hit = n % a === 0 && n % b === 0;
      st.innerHTML = svg(444, 86, `<rect class="track" x="0" y="8" width="442" height="26" rx="3"/><rect class="track" x="0" y="46" width="442" height="26" rx="3"/>` + row(a, 8, 'c1') + row(b, 46, 'c2') + `<path class="${hit ? 'hit' : 'guide'}" d="M${w(n)} 0V82"/>`, tr('Two rows of multiples', 'गुणजों की दो पंक्तियाँ')) +
        `<p class="note strong ${hit ? 'good' : ''}">${hit ? tr(n === L ? `Both rows meet at ${n}. That is the LCM.` : `Both rows meet at ${n}, but they met earlier too.`, n === L ? `दोनों पंक्तियाँ ${n} पर मिलती हैं। यही LCM है।` : `दोनों ${n} पर मिलती हैं, पर इससे पहले भी मिली थीं।`) : tr(`At ${n} the rows do not end together yet.`, `${n} पर दोनों पंक्तियाँ अभी साथ ख़त्म नहीं होतीं।`)}</p>`;
    };
    const build = () => { co.innerHTML = ''; slider(co, tr('First number', 'पहली संख्या'), 2, 9, a, v => { a = v; build(); }); slider(co, tr('Second number', 'दूसरी संख्या'), 2, 9, b, v => { b = v; build(); }); const L = M.lcm(a, b); n = Math.min(n, L); slider(co, tr('Count up to', 'यहाँ तक गिनो'), 1, Math.max(L, 12), n, v => { n = v; draw(); }); draw(); };
    build();
  };

  W.ops = (el, s, tr) => {
    const [st, co] = stage(el); const set = [['8', '+', '2', '*', '3'], ['20', '-', '12', '÷', '4'], ['5', '*', '2', '+', '6'], ['4', '+', '3', '^2', '-', '5']]; let k = 0, cur, msg = '';
    const rank = o => (o[0] === '^' ? 3 : o === '*' || o === '÷' ? 2 : 1);
    const calc = (a, o, b) => (o === '+' ? a + b : o === '-' ? a - b : o === '*' ? a * b : o === '÷' ? a / b : a * a);
    const reset = () => { cur = set[k].slice(); msg = ''; draw(); };
    const draw = () => {
      st.innerHTML = `<div class="ops">${cur.map((t, i) => (/^[-+*÷^]/.test(t) && isNaN(+t) ? `<button type="button" class="opb" data-i="${i}" aria-label="${t}">${t === '*' ? '×' : t === '-' ? '−' : t[0] === '^' ? '<sup>2</sup>' : t}</button>` : `<span>${minus(t)}</span>`)).join('')}</div><p class="note strong ${cur.length === 1 ? 'good' : ''}">${cur.length === 1 ? tr('Done. That is the right answer.', 'हो गया। यही सही उत्तर है।') : msg}</p>`;
      st.querySelectorAll('.opb').forEach(b => b.addEventListener('click', () => {
        const i = +b.dataset.i, best = Math.max(...cur.filter(t => /^[-+*÷^]/.test(t) && isNaN(+t)).map(rank)), first = cur.findIndex(t => /^[-+*÷^]/.test(t) && isNaN(+t) && rank(t) === best);
        if (rank(cur[i]) < best) msg = tr('Not yet. Something else has to be done before this.', 'अभी नहीं। इससे पहले कुछ और करना है।');
        else if (i !== first) msg = tr('Same rank: go from left to right.', 'बराबर दर्जा: बाएँ से दाएँ चलो।');
        else if (cur[i][0] === '^') { cur.splice(i - 1, 2, '' + (+cur[i - 1]) ** 2); msg = tr('Good. Powers come first.', 'सही। घात पहले आती है।'); }
        else { cur.splice(i - 1, 3, '' + calc(+cur[i - 1], cur[i], +cur[i + 1])); msg = tr('Good. What is next?', 'सही। अब आगे क्या?'); }
        draw();
      }));
    };
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = tr('Another one', 'एक और'); b.addEventListener('click', () => { k = (k + 1) % set.length; reset(); }); co.appendChild(b);
    reset();
  };

  /* ---------- Fractions ---------- */
  const bar = (n, d, y, cls, cut) => { let r = `<rect class="track" x="1" y="${y}" width="440" height="40"/><rect class="${cls}" x="1" y="${y}" width="${440 * n / d}" height="40"/>`; const c = cut || d; for (let i = 1; i < c; i++) r += `<path class="${i % (c / d) === 0 && cut ? 'cut big' : 'cut'}" d="M${1 + 440 * i / c} ${y}v40"/>`; return r + `<rect class="edge" x="1" y="${y}" width="440" height="40"/>`; };
  W.bars = (el, s, tr) => {
    const [st, co] = stage(el); let k = 1, n = s.n, d = s.d;
    const draw = () => { st.innerHTML = svg(442, 100, bar(n, d, 4, 'c2') + bar(n, d, 54, 'c1', d * k), `${n}/${d}`) + `<p class="eqn">${h(`${n}/${d}`)}${k > 1 ? h(` = {${n} * ${k}}/{${d} * ${k}} = ${n * k}/${d * k}`) : ''}</p>`; };
    slider(co, tr('Cut each piece into', 'हर टुकड़े को इतने में काटो'), 1, 6, k, v => { k = v; draw(); });
    slider(co, tr('Shaded pieces', 'रंगे टुकड़े'), 1, d, n, v => { n = v; draw(); });
    draw();
  };
  W.baradd = (el, s, tr) => {
    const [st, co] = stage(el); let a = s.a, b = s.b, c = 1;
    const draw = () => {
      const okA = c % a[1] === 0, okB = c % b[1] === 0, ok = okA && okB, L = M.lcm(a[1], b[1]);
      const cutBar = (f, y, cls) => { let r = `<rect class="track" x="1" y="${y}" width="440" height="34"/><rect class="${cls}" x="1" y="${y}" width="${440 * f[0] / f[1]}" height="34"/>`; for (let i = 1; i < c; i++) r += `<path class="cut" d="M${1 + 440 * i / c} ${y}v34"/>`; return r + `<rect class="edge" x="1" y="${y}" width="440" height="34"/>`; };
      const A = a[0] * c / a[1], B = b[0] * c / b[1], over = A + B > c;
      let sum = '';
      if (ok) { const W1 = 440 / Math.max(c, A + B); for (let i = 0; i < Math.max(c, A + B); i++) sum += `<rect class="${i < A ? 'c1' : i < A + B ? 'c2' : 'track'} cell" x="${1 + i * W1}" y="92" width="${W1}" height="34"/>`; if (over) sum += `<path class="hit" d="M${1 + c * W1} 88v42"/>`; }
      st.innerHTML = svg(442, ok ? 130 : 84, cutBar(a, 4, 'c1') + cutBar(b, 46, 'c2') + sum, tr('Two fraction bars', 'दो भिन्न पट्टियाँ')) +
        `<p class="eqn">${h(`${a[0]}/${a[1]} + ${b[0]}/${b[1]}`)}${ok ? h(` = ${A}/${c} + ${B}/${c} = {${A + B}}/${c}`) : ''}</p><p class="note strong ${ok ? 'good' : ''}">${ok ? tr(c === L ? `${c} equal pieces fit both bars, and it is the smallest number that does.` : `${c} fits both. A smaller number works too.`, c === L ? `${c} बराबर टुकड़े दोनों में बैठते हैं, और यह सबसे छोटी ऐसी संख्या है।` : `${c} दोनों में बैठता है। इससे छोटी संख्या भी चलेगी।`) : tr(`With ${c} ${c === 1 ? 'piece' : 'pieces'}, a cut does not land on the edge of ${!okA && !okB ? 'either bar' : !okA ? 'the first bar' : 'the second bar'}.`, `${c} टुकड़ों में, ${!okA && !okB ? 'किसी भी पट्टी' : !okA ? 'पहली पट्टी' : 'दूसरी पट्टी'} के रंगे भाग का किनारा कट पर नहीं आता।`)}</p>`;
    };
    slider(co, tr('Cut both bars into', 'दोनों पट्टियों को इतने में काटो'), 1, 12, c, v => { c = v; draw(); });
    const b2 = document.createElement('button'); b2.type = 'button'; b2.className = 'btn small'; b2.textContent = tr('Other fractions', 'दूसरी भिन्नें'); const list = [[[1, 2], [1, 3]], [[1, 4], [2, 3]], [[1, 2], [3, 4]], [[1, 6], [1, 4]], [[2, 5], [1, 2]]]; let i = 0;
    b2.addEventListener('click', () => { i = (i + 1) % list.length;[a, b] = list[i]; draw(); }); co.appendChild(b2);
    draw();
  };
  W.area = (el, s, tr) => {
    const [st, co] = stage(el); let [n1, d1] = s.a, [n2, d2] = s.b;
    const draw = () => {
      const S = 200; let g = `<rect class="track" x="1" y="1" width="${S}" height="${S}"/><rect class="c2 soft" x="1" y="1" width="${S * n1 / d1}" height="${S}"/><rect class="c3 soft" x="1" y="1" width="${S}" height="${S * n2 / d2}"/><rect class="c1" x="1" y="1" width="${S * n1 / d1}" height="${S * n2 / d2}"/>`;
      for (let i = 1; i < d1; i++) g += `<path class="cut" d="M${1 + S * i / d1} 1v${S}"/>`; for (let i = 1; i < d2; i++) g += `<path class="cut" d="M1 ${1 + S * i / d2}h${S}"/>`;
      const r = M.R(n1 * n2, d1 * d2);
      st.innerHTML = `<div class="shape">${svg(S + 2, S + 2, g + `<rect class="edge" x="1" y="1" width="${S}" height="${S}"/>`, 'area')}</div><p class="eqn">${h(`${n1}/${d1} * ${n2}/${d2} = ${n1 * n2}/${d1 * d2}${r.d !== d1 * d2 ? ' = ' + M.rstr(r) : ''}`)}</p><p class="note">${tr(`${n1 * n2} of the ${d1 * d2} small boxes have both colours.`, `${d1 * d2} छोटे डिब्बों में से ${n1 * n2} में दोनों रंग हैं।`)}</p>`;
    };
    const build = () => { co.innerHTML = ''; n1 = Math.min(n1, d1); n2 = Math.min(n2, d2); slider(co, tr('First: pieces', 'पहली: कुल भाग'), 2, 6, d1, v => { d1 = v; build(); }); slider(co, tr('First: shaded', 'पहली: रंगे'), 1, d1, n1, v => { n1 = v; draw(); }); slider(co, tr('Second: pieces', 'दूसरी: कुल भाग'), 2, 6, d2, v => { d2 = v; build(); }); slider(co, tr('Second: shaded', 'दूसरी: रंगे'), 1, d2, n2, v => { n2 = v; draw(); }); draw(); };
    build();
  };

  /* ---------- Algebra ---------- */
  W.tiles = (el, s, tr) => {
    const [st, co] = stage(el); let x = s.x, c = s.c;
    const draw = () => {
      const t = [x ? (x === 1 ? 'x' : x === -1 ? '-x' : x + 'x') : '', c || !x ? '' + c : ''].filter(Boolean).join(' + ').replace('+ -', '- ');
      st.innerHTML = `<div class="tiles">${Array(Math.abs(x)).fill(`<span class="tx ${x < 0 ? 'neg' : ''}">${x < 0 ? '−' : ''}x</span>`).join('')}${Array(Math.abs(c)).fill(`<span class="t1 ${c < 0 ? 'neg' : ''}">${c < 0 ? '−' : ''}1</span>`).join('')}</div><p class="eqn">${h(t)}</p><p class="note">${x && c ? tr(`Check with x = 10: ${t} is ${10 * x + c}, but ${x + c}x would be ${10 * (x + c)}.`, `x = 10 पर जाँचो: ${t} का मान ${10 * x + c}, पर ${x + c}x का मान ${10 * (x + c)} होता।`) : ''}</p>`;
    };
    [['+ x', () => x++], ['− x', () => x--], ['+ 1', () => c++], ['− 1', () => c--]].forEach(([t, f]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = t; b.addEventListener('click', () => { f(); x = clamp(x, -8, 8); c = clamp(c, -10, 10); draw(); }); co.appendChild(b); });
    co.classList.add('row'); draw();
  };
  W.rect = (el, s, tr) => {
    const [st, co] = stage(el); let a = s.a, b = s.b;
    const draw = () => {
      const u = 22, xw = 130, H = a * u;
      st.innerHTML = `<div class="shape">${svg(xw + b * u + 40, H + 34, `<rect class="c1" x="30" y="24" width="${xw}" height="${H}"/><rect class="c2" x="${30 + xw}" y="24" width="${b * u}" height="${H}"/><text class="tag" x="${30 + xw / 2}" y="16" text-anchor="middle">x</text><text class="tag" x="${30 + xw + b * u / 2}" y="16" text-anchor="middle">${b}</text><text class="tag" x="14" y="${28 + H / 2}" text-anchor="middle">${a}</text><text class="on" x="${30 + xw / 2}" y="${29 + H / 2}" text-anchor="middle">${a}x</text><text class="on2" x="${30 + xw + b * u / 2}" y="${29 + H / 2}" text-anchor="middle">${a * b}</text>`, 'area')}</div><p class="eqn">${h(`${a}(x + ${b}) = ${a}x + ${a * b}`)}</p>`;
    };
    slider(co, tr('Number outside', 'बाहर की संख्या'), 2, 6, a, v => { a = v; draw(); });
    slider(co, tr('Number inside', 'अंदर की संख्या'), 1, 8, b, v => { b = v; draw(); });
    draw();
  };
  W.balance = (el, s, tr) => {
    const [st, co] = stage(el); let i = 0, eq = s.eq, tilt = 0, msg = '', good = false, wander = null;
    const draw = () => {
      const [l, r] = (wander || eq).split('=');
      const done = i >= s.steps.length;
      st.innerHTML = `<div class="scale" style="--tilt:${tilt}deg"><div class="beam"><div class="pan">${h(l.trim())}</div><div class="pan">${h(r.trim())}</div></div><div class="post"></div></div><p class="note strong ${good || done ? 'good' : tilt || wander ? 'warn' : ''}">${done ? tr('x is free. You solved it.', 'x अकेला है। तुमने हल कर लिया।') : msg || tr('Which move helps?', 'कौन-सी चाल काम आएगी?')}</p>`;
      co.innerHTML = '';
      const btn = (t, f) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = t; b.addEventListener('click', f); co.appendChild(b); };
      if (done) return btn(tr('Start again', 'फिर से शुरू करो'), () => { i = 0; eq = s.eq; msg = ''; good = false; tilt = 0; wander = null; draw(); });
      if (wander || tilt) return btn(tr('Undo that move', 'वह चाल वापस लो'), () => { wander = null; tilt = 0; msg = ''; draw(); });
      const c = s.steps[i], opts = [{ t: c.ok, ok: true }].concat(c.bad.map(b => ({ t: b, to: b[2] })));
      if (i % 2 === 0) opts.push(opts.shift()); else opts.splice(1, 0, opts.shift());   // the right move is not always first
      opts.forEach(o => btn(tr(o.t[0], o.t[1]), () => {
        good = false;
        if (o.ok) { eq = c.to; i++; good = true; msg = tr('Level. One step closer.', 'तराज़ू सीधा। एक कदम और पास।'); }
        else if (o.to === 'tilt') { tilt = -7; msg = tr('The scale tips. Both sides did not get the same treatment.', 'तराज़ू झुक गया। दोनों ओर एक जैसा नहीं किया।'); }
        else { wander = o.to; msg = tr('Still level and still true, but x is no closer to being alone.', 'तराज़ू सीधा है और बात सही है, पर x अकेला होने के पास नहीं आया।'); }
        draw();
      }));
    };
    draw();
  };
  W.pair = (el, s, tr) => {
    const [st, co] = stage(el); let p = 1, q = 1, t = { p: s.p, q: s.q };
    const goals = [{ p: 5, q: 6 }, { p: -1, q: -12 }, { p: -7, q: 10 }, { p: 2, q: -15 }]; let k = 0;
    const draw = () => {
      const A = p * q === t.q, B = p + q === t.p, sg = v => (v < 0 ? ` - ${-v}` : ` + ${v}`), cx = v => (v === 1 ? ' + x' : v === -1 ? ' - x' : (v < 0 ? ' - ' : ' + ') + Math.abs(v) + 'x');
      st.innerHTML = `<p class="eqn big">${h(`x^2${cx(t.p)}${sg(t.q)}`)}</p><div class="goals"><div class="${A ? 'good' : ''}"><span>${tr('Product', 'गुणनफल')}</span><b>${minus(p * q)}</b><small>${tr('need', 'चाहिए')} ${minus(t.q)}</small></div><div class="${B ? 'good' : ''}"><span>${tr('Sum', 'योग')}</span><b>${minus(p + q)}</b><small>${tr('need', 'चाहिए')} ${minus(t.p)}</small></div></div><p class="eqn">${A && B ? h(`(x${sg(p)})(x${sg(q)})`) : ''}</p><p class="note strong ${A && B ? 'good' : ''}">${A && B ? tr('Both match. These numbers go in the brackets.', 'दोनों मिल गए। यही संख्याएँ कोष्ठकों में आती हैं।') : tr('Keep going until both boxes match.', 'तब तक बदलो जब तक दोनों मेल न खाएँ।')}</p>`;
    };
    slider(co, tr('First number', 'पहली संख्या'), -8, 8, p, v => { p = v; draw(); }); slider(co, tr('Second number', 'दूसरी संख्या'), -8, 8, q, v => { q = v; draw(); });
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = tr('Another one', 'एक और'); b.addEventListener('click', () => { k = (k + 1) % goals.length; t = goals[k]; draw(); }); co.appendChild(b);
    draw();
  };
  W.parabola = (el, s, tr) => {
    const [st, co] = stage(el); let p = s.p, q = s.q;
    const draw = () => { const f = v => (v ? `(x${v > 0 ? ' - ' + v : ' + ' + -v})` : 'x'); st.innerHTML = plane((X, Y) => curveOf(X, Y, x => (x - p) * (x - q) / 2) + dot(X, Y, p, 0) + dot(X, Y, q, 0), 'parabola') + `<p class="eqn">${h(`${f(p)}${f(q)} = 0`)}</p><p class="note strong">${p === q ? tr(`The curve only touches the axis: one answer, x = ${minus(p)}.`, `वक्र अक्ष को बस छूता है: एक ही उत्तर, x = ${minus(p)}।`) : tr(`The curve crosses at x = ${minus(p)} and x = ${minus(q)}. Notice the signs in the brackets.`, `वक्र x = ${minus(p)} और x = ${minus(q)} पर काटता है। कोष्ठकों के चिह्न देखो।`)}</p>`; };
    slider(co, tr('First answer', 'पहला उत्तर'), -5, 5, p, v => { p = v; draw(); }); slider(co, tr('Second answer', 'दूसरा उत्तर'), -5, 5, q, v => { q = v; draw(); });
    draw();
  };

  /* ---------- Exponents ---------- */
  W.power = (el, s, tr) => {
    const [st, co] = stage(el); let a = s.a, n = s.n;
    const draw = () => { const v = a ** n; st.innerHTML = `<div class="blocks">${Array(n).fill(`<span>${a}</span>`).join('<i>×</i>')}</div><p class="eqn big">${h(`${a}^${n} = ${v}`)}</p><div class="cmp"><span style="width:${clamp(a * n / Math.max(v, a * n) * 100, 1, 100)}%" class="c2b">${a} × ${n} = ${a * n}</span><span style="width:${clamp(v / Math.max(v, a * n) * 100, 1, 100)}%" class="c1b">${v}</span></div>`; };
    slider(co, tr('Base', 'आधार'), 2, 6, a, v => { a = v; draw(); }); slider(co, tr('Power', 'घात'), 1, 6, n, v => { n = v; draw(); });
    draw();
  };
  W.laws = (el, s, tr) => {
    const [st, co] = stage(el); let a = s.a, b = s.b, k = 0;
    const X = (n, c) => Array(n).fill(`<span class="${c || ''}">x</span>`).join('');
    const draw = () => {
      let body, eq, n;
      if (k === 0) { body = `<div class="blocks tight">${X(a)}<i>×</i>${X(b, 'b')}</div>`; eq = `x^${a} * x^${b} = x^{${a} + ${b}} = x^${a + b}`; n = tr(`${a} x’s and ${b} more`, `${a} x और ${b} और`); }
      else if (k === 1) { const m = Math.min(a, b), e = a - b; body = `<div class="blocks tight over"><div>${X(m, 'gone')}${X(a - m)}</div><div>${X(m, 'gone')}${X(b - m, 'b')}</div></div>`; eq = `{x^${a}}/{x^${b}} = x^{${a} - ${b}} = ${e === 0 ? 'x^0 = 1' : e < 0 ? `x^{${e}} = 1/{x^${-e}}` : `x^${e}`}`; n = tr(`${m} pairs cancel`, `${m} जोड़े कट गए`); }
      else { body = `<div class="blocks tight groups">${Array(b).fill(`<div>${X(a)}</div>`).join('')}</div>`; eq = `(x^${a})^${b} = x^{${a} * ${b}} = x^${a * b}`; n = tr(`${b} groups of ${a}`, `${a}-${a} के ${b} समूह`); }
      st.innerHTML = body + `<p class="eqn">${h(eq)}</p><p class="note strong">${n}</p>`;
    };
    const tabs = document.createElement('div'); tabs.className = 'seg'; [tr('Multiply', 'गुणा'), tr('Divide', 'भाग'), tr('Power of a power', 'घात की घात')].forEach((t, i) => { const b0 = document.createElement('button'); b0.type = 'button'; b0.textContent = t; b0.setAttribute('aria-pressed', i === 0); b0.addEventListener('click', () => { k = i;[...tabs.children].forEach((c, j) => c.setAttribute('aria-pressed', j === i)); draw(); }); tabs.appendChild(b0); });
    co.appendChild(tabs);
    slider(co, tr('First power', 'पहली घात'), 1, 6, a, v => { a = v; draw(); }); slider(co, tr('Second power', 'दूसरी घात'), 1, 4, b, v => { b = v; draw(); });
    draw();
  };
  W.ladder = (el, s, tr) => {
    const [st, co] = stage(el); let a = s.a, n = 2;
    const draw = () => { let r = ''; for (let i = 3; i >= -3; i--) r += `<tr class="${i === n ? 'on' : ''}"><td>${h(`${a}^{${i}}`)}</td><td>${h(i >= 0 ? '' + a ** i : `1/${a ** -i}`)}</td><td class="step">${i > -3 ? `÷ ${a}` : ''}</td></tr>`; st.innerHTML = `<table class="ladder">${r}</table><p class="note strong">${n > 0 ? tr('An ordinary power.', 'साधारण घात।') : n === 0 ? tr('One more ÷ gives 1.', 'एक और ÷ से 1 मिलता है।') : tr('Below zero the values become fractions. They never become negative.', 'शून्य के नीचे मान भिन्न बन जाते हैं, ऋण कभी नहीं।')}</p>`; };
    slider(co, tr('Power', 'घात'), -3, 3, n, v => { n = v; draw(); }); slider(co, tr('Base', 'आधार'), 2, 5, a, v => { a = v; draw(); });
    draw();
  };
  W.cancel = (el, s, tr) => {
    const [st, co] = stage(el); let x = 2;
    const draw = () => { const o = (x * x + 3 * x) / x, g = x + 3, b = x * x + 3, row = (m, v, c, t) => `<tr class="${c}"><td>${h(m)}</td><td class="num">${v}</td><td>${t}</td></tr>`; st.innerHTML = `<table class="cmpt">${row('{x^2 + 3x}/x', o, '', tr('original', 'मूल'))}${row('x + 3', g, 'good', tr('x cancelled as a factor', 'x गुणनखंड की तरह काटा'))}${row('x^2 + 3', b, o === b ? '' : 'warn', o === b ? tr('matches only at x = 1', 'केवल x = 1 पर मेल') : tr('only one term cancelled', 'केवल एक पद काटा'))}</table>`; };
    slider(co, 'x =', 1, 9, x, v => { x = v; draw(); });
    draw();
  };

  /* ---------- Functions, graphs, calculus ---------- */
  W.machine = (el, s, tr) => {
    const [st, co] = stage(el); let x = s.x; const t = M.parse(s.rule);
    const draw = () => { const v = M.rstr(M.pval(M.evalTree(t).n, 'x', M.R(x))), sub = M.str(t).replace(/x/g, s.f && x >= 0 ? ` * ${x}` : `(${x})`).replace(/^ \* /, ''); st.innerHTML = `<div class="machine"><div class="io">${minus(x)}</div><div class="box">${s.f ? h('f(x) = ' + s.rule) : h(s.rule)}</div><div class="io out">${minus(v)}</div></div><p class="eqn">${s.f ? h(`f(${x}) = `) : ''}${h(sub + ' = ' + v)}</p>`; };
    slider(co, tr('Number in', 'अंदर जाने वाली संख्या'), -6, 6, x, v => { x = v; draw(); });
    draw();
  };
  W.plane = (el, s, tr) => {
    const [st, co] = stage(el); let x = 3;
    const draw = () => { const y = s.m * x + s.c; st.innerHTML = plane((X, Y) => lineAt(X, Y, s.m, s.c) + `<path class="guide" d="M${X(x)} ${Y(0)}V${Y(y)}H${X(0)}"/>` + dot(X, Y, x, y), 'graph') + `<p class="eqn">${h(`x = ${x} , y = ${y}`)}</p>`; };
    slider(co, 'x =', -4, 6, x, v => { x = v; draw(); });
    draw();
  };
  W.slope = (el, s, tr) => {
    const [st, co] = stage(el); let r = s.rise, n = s.run;
    const draw = () => { const v = M.R(r, n); st.innerHTML = plane((X, Y) => lineAt(X, Y, r / n, -1) + `<path class="tri" d="M${X(0)} ${Y(-1)}H${X(n)}V${Y(-1 + r)}"/><text class="tag" x="${X(n / 2)}" y="${Y(-1) + (r >= 0 ? 15 : -6)}" text-anchor="middle">${n}</text><text class="tag" x="${X(n) + 5}" y="${Y(-1 + r / 2) + 4}">${minus(r)}</text>` + dot(X, Y, 0, -1) + dot(X, Y, n, -1 + r), 'slope') + `<p class="eqn">${h(`slope = {${r}}/{${n}}${v.d !== n ? ' = ' + BT.items.fs(v) : ''}`)}</p><p class="note strong">${r > 0 ? tr('Climbing from left to right.', 'बाएँ से दाएँ चढ़ती है।') : r < 0 ? tr('Falling from left to right.', 'बाएँ से दाएँ उतरती है।') : tr('Flat: slope 0.', 'सपाट: ढाल 0।')}</p>`; };
    slider(co, tr('Rise (up)', 'चढ़ाव (ऊपर)'), -4, 6, r, v => { r = v; draw(); }); slider(co, tr('Run (across)', 'दूरी (आगे)'), 1, 5, n, v => { n = v; draw(); });
    draw();
  };
  W.limit = (el, s, tr) => {
    const [st, co] = stage(el); const xs = [1, 1.5, 1.9, 1.99, 1.999, 2, 2.001, 2.01, 2.1, 2.5, 3]; let i = 0;
    const draw = () => { const x = xs[i], hole = x === 2, y = +(x + 2).toFixed(3); st.innerHTML = plane((X, Y) => lineAt(X, Y, 1, 2) + `<path class="guide" d="M${X(x)} ${Y(0)}V${Y(x + 2)}H${X(0)}"/>` + (hole ? '' : dot(X, Y, x, x + 2)) + `<circle class="hole" cx="${X(2)}" cy="${Y(4)}" r="5"/>`, 'limit') + `<p class="eqn">${h('{x^2 - 4}/{x - 2}')} ${tr('at', 'पर')} ${h('x = ' + x)}: <b>${hole ? '0/0' : y}</b></p><p class="note strong ${hole ? 'warn' : ''}">${hole ? tr('There is a hole exactly at 2. No value here, but both sides point to 4.', 'ठीक 2 पर एक छेद है। यहाँ कोई मान नहीं, पर दोनों ओर से इशारा 4 की ओर है।') : tr('Keep going closer to 2.', '2 के और पास जाओ।')}</p>`; };
    slider(co, tr('Move x towards 2', 'x को 2 की ओर ले जाओ'), 0, xs.length - 1, i, v => { i = v; draw(); });
    co.querySelector('output').hidden = true;
    draw();
  };
  W.secant = (el, s, tr) => {
    const [st, co] = stage(el); let p = 1, hh = 3; const f = x => x * x / 2 - 3;
    const draw = () => { const H = hh || 1e-9, m = hh ? (f(p + hh) - f(p)) / hh : p; st.innerHTML = plane((X, Y) => curveOf(X, Y, f) + lineAt(X, Y, m, f(p) - m * p) + (hh ? dot(X, Y, p + hh, f(p + hh), 'dot two') : '') + dot(X, Y, p, f(p)) + `<text class="tag" x="${X(p) + 9}" y="${Y(f(p)) + 15}">P</text>`, 'secant') + `<p class="eqn">${h(hh ? `slope = ${+m.toFixed(2)}` : `slope = ${p}`)}</p><p class="note strong ${hh ? '' : 'good'}">${hh ? tr('This line cuts the curve at two points.', 'यह रेखा वक्र को दो बिंदुओं पर काटती है।') : tr('Now it only touches at P. This slope is the derivative.', 'अब यह केवल P पर छूती है। यही ढाल अवकलज है।')}</p>`; };
    slider(co, tr('Gap to the second point', 'दूसरे बिंदु की दूरी'), 0, 3, hh, v => { hh = v; draw(); }, 0.5); slider(co, tr('Position of P', 'P की जगह'), -3, 3, p, v => { p = v; draw(); });
    draw();
  };
  W.prule = (el, s, tr) => {
    const [st, co] = stage(el); let a = s.a, n = s.n;
    const pw = (c, k) => (k === 0 ? '' + c : (c === 1 ? '' : c) + 'x' + (k === 1 ? '' : '^' + k));
    const draw = () => { st.innerHTML = `<div class="moves"><div><p class="eqn big">${h(pw(a, n))}</p><small>${tr('start', 'शुरू')}</small></div><div><p class="eqn big">${h(`${n} * ${a}x^${n}`)}</p><small>${tr('bring the power down', 'घात आगे लाओ')}</small></div><div><p class="eqn big">${h(pw(a * n, n - 1))}</p><small>${tr('make it one less', 'एक कम करो')}</small></div></div>`; };
    slider(co, tr('Number in front', 'आगे की संख्या'), 1, 6, a, v => { a = v; draw(); }); slider(co, tr('Power', 'घात'), 1, 7, n, v => { n = v; draw(); });
    draw();
  };
  W.terms = (el, s, tr) => {
    const [st, co] = stage(el); let on = s.terms.map(() => false);
    const draw = () => { const all = on.every(Boolean); st.innerHTML = `<div class="ops terms">${s.terms.map((t, i) => (i ? '<span>+</span>' : '') + `<button type="button" class="opb wide ${on[i] ? 'done' : ''}" data-i="${i}">${h(t)}<b>${on[i] ? h(s.out[i]) : '?'}</b></button>`).join('')}</div><p class="note strong ${all ? 'good' : ''}">${all ? tr('Together: ', 'मिलाकर: ') + h(s.out.filter(o => o !== '0').join(' + ')) : tr('Tap a term.', 'किसी पद पर टैप करो।')}</p>`; st.querySelectorAll('.opb').forEach(b => b.addEventListener('click', () => { on[+b.dataset.i] = !on[+b.dataset.i]; draw(); })); };
    draw();
  };

  BT.widgets = { W, kit: { slider, stage, svg, plane, lineAt, curveOf, dot, minus, clamp }, show: (el, spec, tr) => { el.innerHTML = ''; W[spec.k](el, spec, tr); }, figure };
})(globalThis.BT = globalThis.BT || {});
