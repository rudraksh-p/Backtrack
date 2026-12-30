/* ============================================================================
   widgets-more.js  -  Interactive pictures for the CBSE and college lessons.
   Built with the same small helpers as widgets.js.
   ========================================================================== */
(function (BT) {
  'use strict';
  const M = BT.math, h = M.html, W = BT.widgets.W, { slider, stage, svg, plane, lineAt, curveOf, dot, minus, clamp } = BT.widgets.kit;
  const r2 = x => minus(+x.toFixed(2)), note = (t, c) => `<p class="note strong ${c || ''}">${t}</p>`, eqn = t => `<p class="eqn">${h(t)}</p>`;
  const button = (co, t, f) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = t; b.addEventListener('click', f); co.appendChild(b); return b; };
  // A graph with its own scale: x from x0 to x1, y from y0 to y1.
  function graph(x0, x1, y0, y1, body, label, marks) {
    const w = 320, ht = 220, X = x => 26 + (x - x0) / (x1 - x0) * (w - 36), Y = y => ht - 20 - (y - y0) / (y1 - y0) * (ht - 32);
    const path = (f, cls, a, b) => { let d = ''; a = a === undefined ? x0 : a; b = b === undefined ? x1 : b; for (let i = 0; i <= 160; i++) { const x = a + (b - a) * i / 160, y = clamp(f(x), y0 - 3 * (y1 - y0), y1 + 3 * (y1 - y0)); d += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(y).toFixed(1); } return `<path class="${cls || 'curve'}" d="${d}"/>`; };
    const id = 'g' + Math.random().toString(36).slice(2, 8), ax = clamp(0, y0, y1), ay = clamp(0, x0, x1);
    return '<div class="plane">' + svg(w, ht, `<defs><clipPath id="${id}"><rect x="26" y="12" width="${w - 36}" height="${ht - 32}"/></clipPath></defs><path class="axis" d="M26 ${Y(ax)}H${w - 10}M${X(ay)} 12V${ht - 20}"/>${(marks || []).map(m => `<text class="tick" x="${X(m[0])}" y="${Y(ax) + 13}" text-anchor="middle">${m[1]}</text>`).join('')}<g clip-path="url(#${id})">${body(X, Y, path)}</g>`, label) + '</div>';
  }
  const arrow = (x1, y1, x2, y2, cls) => { const a = Math.atan2(y2 - y1, x2 - x1), p = (d, k) => `${(x2 - d * Math.cos(a + k)).toFixed(1)} ${(y2 - d * Math.sin(a + k)).toFixed(1)}`; return `<path class="vec ${cls}" d="M${x1} ${y1}L${x2.toFixed(1)} ${y2.toFixed(1)}M${p(11, 0.45)}L${x2.toFixed(1)} ${y2.toFixed(1)}L${p(11, -0.45)}"/>`; };

  /* ---------- Cards that open one at a time ---------- */
  W.cards = (el, s, tr) => {
    const [st, co] = stage(el); let n = 1;
    const draw = () => { st.innerHTML = `<ol class="steps">${s.c.slice(0, n).map(c => `<li><div class="eqn">${h(c.m)}</div><p>${M.rich(tr(c.en, c.hi))}</p></li>`).join('')}</ol>`; co.innerHTML = ''; if (n < s.c.length) button(co, tr('Open the next card', 'अगला कार्ड खोलो'), () => { n++; draw(); }); else button(co, tr('Start again', 'फिर से शुरू करो'), () => { n = 1; draw(); }); };
    draw();
  };
  W.table = (el, s, tr) => {
    const [st] = stage(el); const open = {};
    const draw = () => { st.innerHTML = `<table class="cmpt look"><tr><th>f(t)</th><th>F(s)</th></tr>${s.rows.map((r, i) => `<tr><td>${h(r[0])}</td><td><button type="button" class="opb" data-i="${i}" aria-label="${tr('Show', 'दिखाओ')}">${open[i] ? h(r[1]) : '?'}</button></td></tr>`).join('')}</table>`; st.querySelectorAll('.opb').forEach(b => b.addEventListener('click', () => { open[b.dataset.i] = !open[b.dataset.i]; draw(); })); };
    draw();
  };

  /* ---------- Arithmetic, geometry, data ---------- */
  W.percent = (el, s, tr) => {
    const [st, co] = stage(el); let p = s.p, n = s.n;
    const draw = () => { let g = ''; for (let i = 0; i < 100; i++) g += `<rect class="${i < p ? 'c1' : 'track'}" x="${(i % 20) * 16 + 1}" y="${(i / 20 | 0) * 16 + 1}" width="14" height="14" rx="2"/>`; st.innerHTML = svg(322, 82, g, p + '%') + eqn(`${p}/100 * ${n} = ${M.rstr(M.R(p * n, 100))}`) + note(tr(`Each square is worth ${n / 100}.`, `हर डिब्बा ${n / 100} के बराबर है।`)); };
    slider(co, tr('Percent', 'प्रतिशत'), 0, 100, p, v => { p = v; draw(); }, 5); slider(co, tr('Whole amount', 'पूरी राशि'), 100, 1000, n, v => { n = v; draw(); }, 100); draw();
  };
  W.ratio = (el, s, tr) => {
    const [st, co] = stage(el); let k = 2; const { a, b } = s;
    const draw = () => { let g = ''; for (let j = 0; j < k; j++) for (let i = 0; i < a + b; i++) g += `<circle class="${i < a ? 'c1' : 'c2'}" cx="${16 + i * 26}" cy="${14 + j * 26}" r="10"/>`; st.innerHTML = `<div class="shape">${svg((a + b) * 26 + 8, k * 26 + 4, g, a * k + ':' + b * k)}</div>` + eqn(`${a} : ${b} = ${a * k} : ${b * k}`) + note(tr(`${(a + b) * k} in all. The first part is always ${a} out of every ${a + b}.`, `कुल ${(a + b) * k}। पहला भाग हमेशा हर ${a + b} में से ${a} है।`)); const v = st.querySelector('svg'); v.style.width = (a + b) * 26 + 'px'; };
    slider(co, tr('Scale up', 'कितने गुना'), 1, 6, k, v => { k = v; draw(); }); draw();
  };
  W.tri = (el, s, tr) => {
    const [st, co] = stage(el); let a = s.a, b = s.b;
    const draw = () => { const c = 180 - a - b, A = a * Math.PI / 180, B = b * Math.PI / 180, x = 260 * Math.tan(B) / (Math.tan(A) + Math.tan(B)) || 130; let px = 260 * Math.sin(B) * Math.cos(A) / Math.sin(A + B), py = 260 * Math.sin(B) * Math.sin(A) / Math.sin(A + B); const f = Math.min(1, 150 / py); px *= f; py *= f; const w = 260 * f, ox = (320 - w) / 2; st.innerHTML = svg(320, 190, `<path class="c3 soft" d="M${ox} 170H${ox + w}L${ox + px} ${170 - py}z"/><path class="line none" d="M${ox} 170H${ox + w}L${ox + px} ${170 - py}z"/><text x="${ox + 18}" y="163">${a}°</text><text x="${ox + w - 18}" y="163" text-anchor="end">${b}°</text><text x="${ox + px}" y="${170 - py + 24}" text-anchor="middle">${c}°</text>`, 'triangle') + eqn(`${a}° + ${b}° + ${c}° = 180°`); };
    slider(co, tr('First angle', 'पहला कोण'), 20, 100, a, v => { a = v; draw(); }, 5); slider(co, tr('Second angle', 'दूसरा कोण'), 20, 75, b, v => { b = v; draw(); }, 5); draw();
  };
  W.pyth = (el, s, tr) => {
    const [st, co] = stage(el); let a = s.a, b = s.b;
    const draw = () => { const u = 200 / (a + b + Math.max(a, b)), ox = b * u + 10, oy = 10 + a * u + Math.max(0, b - a) * u * 0.2 + a * u, c = Math.sqrt(a * a + b * b), P = (x, y) => `${(ox + x * u).toFixed(1)} ${(oy - y * u).toFixed(1)}`; st.innerHTML = `<div class="shape">${svg(330, 240, `<path class="c1" d="M${P(0, 0)}L${P(a, 0)}L${P(a, -a)}L${P(0, -a)}z"/><path class="c2" d="M${P(0, 0)}L${P(0, b)}L${P(-b, b)}L${P(-b, 0)}z"/><path class="c3" d="M${P(a, 0)}L${P(0, b)}L${P(b, a + b)}L${P(a + b, a)}z"/><path class="line none" d="M${P(0, 0)}L${P(a, 0)}L${P(0, b)}z"/>`, 'squares on the sides')}</div>` + eqn(`${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${a * a + b * b}`) + note(Number.isInteger(c) ? tr(`c is exactly ${c}.`, `c ठीक ${c} है।`) : tr(`c is about ${c.toFixed(2)}.`, `c लगभग ${c.toFixed(2)} है।`), Number.isInteger(c) ? 'good' : ''); };
    slider(co, 'a', 1, 12, a, v => { a = v; draw(); }); slider(co, 'b', 1, 12, b, v => { b = v; draw(); }); draw();
  };
  W.dist = (el, s, tr) => {
    const [st, co] = stage(el); let x = s.x, y = s.y; const p = [-2, -1];
    const draw = () => { const a = x - p[0], b = y - p[1], d = Math.sqrt(a * a + b * b); st.innerHTML = plane((X, Y) => `<path class="tri" d="M${X(p[0])} ${Y(p[1])}H${X(x)}V${Y(y)}"/><path class="line" d="M${X(p[0])} ${Y(p[1])}L${X(x)} ${Y(y)}"/>` + dot(X, Y, p[0], p[1]) + dot(X, Y, x, y), 'distance') + eqn(`sqrt(${Math.abs(a)}^2 + ${Math.abs(b)}^2) = sqrt(${a * a + b * b})${Number.isInteger(d) ? ' = ' + d : ''}`); };
    slider(co, 'x', -5, 6, x, v => { x = v; draw(); }); slider(co, 'y', -5, 6, y, v => { y = v; draw(); }); draw();
  };
  W.sector = (el, s, tr) => {
    const [st, co] = stage(el); let t = s.t;
    const draw = () => { const a = t * Math.PI / 180, x = 90 + 80 * Math.cos(a), y = 90 - 80 * Math.sin(a), f = M.R(t, 360); st.innerHTML = `<div class="shape">${svg(180, 180, `<circle class="track" cx="90" cy="90" r="80"/>${t === 360 ? '<circle class="c1" cx="90" cy="90" r="80"/>' : `<path class="c1" d="M90 90H170A80 80 0 ${t > 180 ? 1 : 0} 0 ${x.toFixed(1)} ${y.toFixed(1)}z"/>`}`, t + '°')}</div>` + eqn(`${t}/360 = ${M.rstr(f)}`) + note(tr(`This sector is ${M.rstr(f)} of the area and its arc is ${M.rstr(f)} of the edge.`, `यह त्रिज्यखंड क्षेत्रफल का ${M.rstr(f)} और चाप परिधि का ${M.rstr(f)} है।`)); };
    slider(co, tr('Angle', 'कोण'), 30, 360, t, v => { t = v; draw(); }, 30); draw();
  };
  W.righttri = (el, s, tr) => {
    const [st, co] = stage(el); let o = s.o, d = s.d, k = 1.5;
    const draw = () => { const H = Math.sqrt(o * o + d * d), u = Math.min(260 / (2 * d), 145 / (2 * o)), w = d * k * u, ht = o * k * u, n = x => +(x * k).toFixed(2); st.innerHTML = svg(320, 185, `<path class="c3 soft" d="M40 165H${40 + w}V${165 - ht}z"/><path class="line none" d="M40 165H${40 + w}V${165 - ht}z"/><text x="${46 + w}" y="${168 - ht / 2}">${n(o)}</text><text x="${40 + w / 2}" y="181" text-anchor="middle">${n(d)}</text><text x="${34 + w / 2}" y="${158 - ht / 2}" text-anchor="end">${r2(H * k)}</text><text class="tick" x="${40 + Math.min(30, w / 3)}" y="160">θ</text>`, 'right triangle') + `<table class="cmpt"><tr><td>sin θ</td><td class="num">${(o / H).toFixed(3)}</td><td>${tr('opposite ÷ hypotenuse', 'सामने ÷ कर्ण')}</td></tr><tr><td>cos θ</td><td class="num">${(d / H).toFixed(3)}</td><td>${tr('adjacent ÷ hypotenuse', 'पास ÷ कर्ण')}</td></tr><tr><td>tan θ</td><td class="num">${(o / d).toFixed(3)}</td><td>${tr('opposite ÷ adjacent', 'सामने ÷ पास')}</td></tr></table>`; };
    slider(co, tr('Size', 'माप'), 1, 2, k, v => { k = v; draw(); }, 0.25); slider(co, tr('Opposite side', 'सामने की भुजा'), 1, 6, o, v => { o = v; draw(); }); slider(co, tr('Adjacent side', 'पास की भुजा'), 1, 8, d, v => { d = v; draw(); }); draw();
  };
  W.circle = (el, s, tr) => {
    const [st, co] = stage(el); let t = s.t;
    const draw = () => { const a = t * Math.PI / 180, c = Math.cos(a), n = Math.sin(a), X = 110 + 85 * c, Y = 105 - 85 * n, q = M.R(t, 180); st.innerHTML = `<div class="shape">${svg(220, 210, `<circle class="grid none" cx="110" cy="105" r="85"/><path class="axis" d="M12 105H208M110 7V203"/><path class="cosl" d="M110 105H${X}"/><path class="sinl" d="M${X} 105V${Y}"/><path class="line" d="M110 105L${X} ${Y}"/><circle class="dot" cx="${X}" cy="${Y}" r="5"/>`, t + '°')}</div><p class="eqn">${h(`${t}° = ${t % 180 ? `${q.n === 1 ? '' : q.n}π/${q.d}` : t / 180 ? (t / 180 === 1 ? '' : t / 180) + 'π' : '0'}`)}</p><div class="split"><span class="c2b" style="width:${c * c * 100}%"></span><span class="c1b" style="width:${n * n * 100}%"></span></div><p class="note"><b class="cosw">cos ${r2(c)}</b>, <b class="sinw">sin ${r2(n)}</b>. ${tr('Bar: cos² and sin² always fill it together.', 'पट्टी: cos² और sin² मिलकर हमेशा इसे भरते हैं।')}</p>`; };
    slider(co, tr('Angle in degrees', 'कोण (डिग्री)'), 0, 360, t, v => { t = v; draw(); }, 15); draw();
  };
  W.level = (el, s, tr) => {
    const [st, co] = stage(el); const v = s.v.slice();
    const draw = () => { const m = v.reduce((a, b) => a + b, 0) / v.length, o = v.slice().sort((a, b) => a - b); st.innerHTML = svg(320, 170, v.map((x, i) => `<rect class="c1" x="${40 + i * 90}" y="${155 - x * 10}" width="60" height="${x * 10}"/><text x="${70 + i * 90}" y="${150 - x * 10}" text-anchor="middle">${x}</text>`).join('') + `<path class="hit" d="M20 ${155 - m * 10}H300"/>`, 'mean') + note(tr(`Mean ${+m.toFixed(2)}, median ${o[1]}.`, `माध्य ${+m.toFixed(2)}, माध्यिका ${o[1]}।`)); };
    v.forEach((x, i) => slider(co, tr('Number', 'संख्या') + ' ' + (i + 1), 0, 14, x, k => { v[i] = k; draw(); })); draw();
  };
  W.chance = (el, s, tr) => {
    const [st, co] = stage(el); let a = s.a, b = s.b;
    const draw = () => { let g = ''; for (let i = 0; i < a + b; i++) g += `<circle class="${i < a ? 'c2' : 'c1'}" cx="${18 + (i % 10) * 30}" cy="${18 + (i / 10 | 0) * 30}" r="11"/>`; const p = M.R(a, a + b); st.innerHTML = svg(312, 66, g, 'balls') + eqn(`{${a}}/{${a} + ${b}} = ${M.rstr(p)}`) + note(tr(`About ${Math.round(100 * a / (a + b))} times in 100.`, `100 में से लगभग ${Math.round(100 * a / (a + b))} बार।`)); };
    slider(co, tr('Orange balls (wanted)', 'नारंगी गेंदें (चाहिए)'), 1, 10, a, v => { a = v; draw(); }); slider(co, tr('Blue balls', 'नीली गेंदें'), 0, 10, b, v => { b = v; draw(); }); draw();
  };
  W.venn = (el, s, tr) => {
    const [st, co] = stage(el); let { a, i, b } = s;
    const draw = () => { st.innerHTML = svg(320, 170, `<circle class="c1 soft" cx="120" cy="85" r="75"/><circle class="c2 soft" cx="200" cy="85" r="75"/><text x="80" y="90" text-anchor="middle">${a}</text><text x="160" y="90" text-anchor="middle">${i}</text><text x="240" y="90" text-anchor="middle">${b}</text><text x="50" y="22">A</text><text x="265" y="22">B</text>`, 'two sets') + eqn(`n(A) + n(B) - n(A ∩ B) = ${a + i} + ${b + i} - ${i} = ${a + b + i}`); };
    slider(co, tr('Only A', 'केवल A'), 0, 12, a, v => { a = v; draw(); }); slider(co, tr('Both', 'दोनों'), 0, 12, i, v => { i = v; draw(); }); slider(co, tr('Only B', 'केवल B'), 0, 12, b, v => { b = v; draw(); }); draw();
  };
  W.slots = (el, s, tr) => {
    const [st, co] = stage(el); let n = s.n, r = s.r;
    const draw = () => { r = Math.min(r, n); const f = Array.from({ length: r }, (_, i) => n - i), P = f.reduce((a, b) => a * b, 1), F = f.reduce((a, _, i) => a * (i + 1), 1); st.innerHTML = `<div class="blocks">${f.map(x => `<span>${x}</span>`).join('<i>×</i>')}</div><table class="cmpt"><tr><td>${tr('Order matters', 'क्रम मायने रखता है')}</td><td class="num">${P}</td></tr><tr><td>${tr(`Order does not matter: ÷ ${F}`, `क्रम मायने नहीं रखता: ÷ ${F}`)}</td><td class="num">${P / F}</td></tr></table>`; };
    slider(co, tr('People', 'लोग'), 2, 8, n, v => { n = v; draw(); }); slider(co, tr('Places', 'जगह'), 1, 5, r, v => { r = v; draw(); }); draw();
  };
  W.given = (el, s, tr) => {
    const [st, co] = stage(el); let { a, i, b } = s, known = false; const n = 20;
    const draw = () => { i = Math.min(i, a, b); let g = ''; for (let k = 0; k < n; k++) { const inB = k < b, inA = k < i || (k >= b && k < b + a - i); g += `<g class="${known && !inB ? 'dim' : ''}"><rect class="${inB ? 'c2' : 'track'}" x="${(k % 10) * 31 + 2}" y="${(k / 10 | 0) * 34 + 2}" width="28" height="30" rx="3"/>${inA ? `<circle class="c1" cx="${(k % 10) * 31 + 16}" cy="${(k / 10 | 0) * 34 + 17}" r="8"/>` : ''}</g>`; } st.innerHTML = svg(312, 70, g, 'outcomes') + (known ? eqn(`P(A given B) = ${i}/${b}`) : eqn(`P(A) = ${a}/${n}`)) + note(known ? tr('Only the orange boxes are possible now.', 'अब केवल नारंगी डिब्बे संभव हैं।') : tr('Orange box: B. Blue dot: A.', 'नारंगी डिब्बा: B। नीला बिंदु: A।')); };
    slider(co, tr('A in all', 'कुल A'), 1, 10, a, v => { a = v; draw(); }); slider(co, tr('B in all', 'कुल B'), 1, 10, b, v => { b = v; draw(); }); slider(co, tr('Both', 'दोनों'), 0, 10, i, v => { i = v; draw(); });
    const bt = button(co, tr('We learn that B happened', 'पता चला कि B हुआ'), () => { known = !known; bt.textContent = known ? tr('Forget that', 'यह भूल जाओ') : tr('We learn that B happened', 'पता चला कि B हुआ'); draw(); }); draw();
  };

  /* ---------- Algebra ---------- */
  W.twolines = (el, s, tr) => {
    const [st, co] = stage(el); let p = s.c1, q = s.c2;
    const draw = () => { const x = (p + q) / 2, y = (p - q) / 2; st.innerHTML = plane((X, Y) => lineAt(X, Y, -1, p) + lineAt(X, Y, 1, -q, 'curve') + dot(X, Y, x, y), 'two lines') + eqn(`x + y = ${p} , x - y = ${q}`) + note(`x = ${r2(x)}, y = ${r2(y)}`, 'good'); };
    slider(co, 'x + y =', -4, 6, p, v => { p = v; draw(); }); slider(co, 'x − y =', -4, 5, q, v => { q = v; draw(); }); draw();
  };
  W.seq = (el, s, tr) => {
    const [st, co] = stage(el); let a = s.a, d = s.d, gp = false;
    const draw = () => { const t = Array.from({ length: 6 }, (_, i) => gp ? a * d ** i : a + i * d), m = Math.max(...t); st.innerHTML = svg(320, 170, t.map((x, i) => `<rect class="${gp ? 'c2' : 'c1'}" x="${14 + i * 51}" y="${150 - x / m * 125}" width="40" height="${x / m * 125}"/><text x="${34 + i * 51}" y="${145 - x / m * 125}" text-anchor="middle">${x}</text><text class="tick" x="${34 + i * 51}" y="164" text-anchor="middle">${i + 1}</text>`).join(''), 'terms') + eqn(gp ? `${a} * ${d}^{n - 1}` : `${a} + (n - 1) * ${d}`); };
    slider(co, tr('First term', 'पहला पद'), 1, 6, a, v => { a = v; draw(); }); slider(co, tr('Number added or multiplied', 'जोड़ने या गुणा की संख्या'), 1, 5, d, v => { d = v; draw(); });
    const b = button(co, tr('Multiply instead (GP)', 'जोड़ की जगह गुणा (GP)'), () => { gp = !gp; b.textContent = gp ? tr('Add instead (AP)', 'गुणा की जगह जोड़ (AP)') : tr('Multiply instead (GP)', 'जोड़ की जगह गुणा (GP)'); draw(); }); draw();
  };
  W.disc = (el, s, tr) => {
    const [st, co] = stage(el); let b = s.b, c = s.c;
    const draw = () => { const D = b * b - 4 * c, bt = (b < 0 ? ' - ' : ' + ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'x', ct = (c < 0 ? ' - ' : ' + ') + Math.abs(c), rt = Math.sqrt(D); st.innerHTML = plane((X, Y) => curveOf(X, Y, x => x * x + b * x + c) + (D >= 0 ? dot(X, Y, (-b + rt) / 2, 0) + dot(X, Y, (-b - rt) / 2, 0) : ''), 'parabola') + eqn(`x^2${b ? bt : ''}${c ? ct : ''} = 0`) + note(tr(`b² − 4ac = ${minus(D)}. `, `b² − 4ac = ${minus(D)}। `) + (D > 0 ? tr('Two answers.', 'दो उत्तर।') : D === 0 ? tr('One answer: the curve just touches.', 'एक उत्तर: वक्र बस छूता है।') : tr('No real answer: the curve misses the axis.', 'कोई वास्तविक उत्तर नहीं: वक्र अक्ष को नहीं छूता।')), D < 0 ? 'warn' : 'good'); };
    slider(co, 'b', -5, 5, b, v => { b = v; draw(); }); slider(co, 'c', -6, 6, c, v => { c = v; draw(); }); draw();
  };
  W.log = (el, s, tr) => {
    const [st, co] = stage(el); let b = s.b, n = s.n;
    const draw = () => { st.innerHTML = `<div class="moves"><div><p class="eqn big">${h(`${b}^${n} = ${b ** n}`)}</p><small>${tr('power question', 'घात का सवाल')}</small></div><div><p class="eqn big">${h(`log_{${b}} ${b ** n} = ${n}`)}</p><small>${tr('log question', 'लघुगणक का सवाल')}</small></div></div>` + note(tr('Both say the same thing.', 'दोनों एक ही बात कहते हैं।')); };
    slider(co, tr('Base', 'आधार'), 2, 10, b, v => { b = v; draw(); }); slider(co, tr('Power', 'घात'), 0, 6, n, v => { n = v; draw(); }); draw();
  };
  W.argand = (el, s, tr) => {
    const [st, co] = stage(el); let a = s.a, b = s.b; const z = () => (a || !b ? minus(a) : '') + (b ? (a ? (b < 0 ? ' − ' : ' + ') : b < 0 ? '−' : '') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'i' : '');
    const draw = () => { st.innerHTML = plane((X, Y) => arrow(X(0), Y(0), X(a), Y(b), 'v1'), 'Argand plane') + `<p class="eqn">${z()}</p>` + note(tr(`Modulus: √(${a * a} + ${b * b}) = ${r2(Math.sqrt(a * a + b * b))}`, `मापांक: √(${a * a} + ${b * b}) = ${r2(Math.sqrt(a * a + b * b))}`)); };
    const A = slider(co, tr('Real part', 'वास्तविक भाग'), -5, 5, a, v => { a = v; draw(); }), B = slider(co, tr('i part', 'i वाला भाग'), -5, 5, b, v => { b = v; draw(); });
    button(co, tr('Multiply by i', 'i से गुणा करो'), () => { [a, b] = [-b + 0, a]; A.set(a); B.set(b); draw(); }); draw();
  };
  W.mxc = (el, s, tr) => {
    const [st, co] = stage(el); let m = s.m, c = s.c;
    const draw = () => { st.innerHTML = plane((X, Y) => lineAt(X, Y, m, c) + dot(X, Y, 0, c) + `<path class="tri" d="M${X(0)} ${Y(c)}H${X(1)}V${Y(c + m)}"/>`, 'line') + eqn(`y = ${m === 1 ? '' : m === -1 ? '-' : m}${m ? 'x' : ''}${c ? (c < 0 ? ' - ' : m ? ' + ' : '') + Math.abs(c) : ''}`); };
    slider(co, 'm', -4, 4, m, v => { m = v; draw(); }); slider(co, 'c', -5, 5, c, v => { c = v; draw(); }); draw();
  };

  /* ---------- Calculus ---------- */
  W.touch = (el, s, tr) => {
    const [st, co] = stage(el); const hill = s.f === 'hill', f = hill ? x => 4 + 2 * x - x * x / 2 : Math.sin, g = hill ? x => 2 - x : Math.cos; let x = hill ? 0 : 0.5;
    const draw = () => { const m = g(x), flat = Math.abs(m) < 0.06; st.innerHTML = (hill ? graph(-1.5, 5.5, -1, 8, (X, Y, P) => P(f) + P(t => f(x) + m * (t - x), 'line') + `<circle class="dot" cx="${X(x)}" cy="${Y(f(x))}" r="5"/>`, 'hill') : graph(-0.3, 6.5, -1.6, 1.6, (X, Y, P) => P(f) + P(t => f(x) + m * (t - x), 'line') + `<circle class="dot" cx="${X(x)}" cy="${Y(f(x))}" r="5"/>`, 'sin')) + note(hill ? tr(`Slope here: ${r2(m)}. Height: ${r2(f(x))}.`, `यहाँ ढाल: ${r2(m)}। ऊँचाई: ${r2(f(x))}।`) + (flat ? ' ' + tr('Flat: this is the top.', 'सपाट: यही चोटी है।') : '') : tr(`Slope of sin here: ${r2(m)}. cos x: ${r2(Math.cos(x))}. They match.`, `यहाँ sin का ढाल: ${r2(m)}। cos x: ${r2(Math.cos(x))}। दोनों बराबर हैं।`), flat ? 'good' : ''); };
    slider(co, 'x', hill ? -1 : 0, hill ? 5 : 6, x, v => { x = v; draw(); }, hill ? 0.5 : 0.1); draw();
  };
  W.grow = (el, s, tr) => {
    const [st, co] = stage(el); let u = s.u, v = s.v, a = 1, b = 1;
    const draw = () => { const k = 24; st.innerHTML = `<div class="shape">${svg((u + a) * k + 60, (v + b) * k + 30, `<rect class="track" x="24" y="22" width="${u * k}" height="${v * k}"/><rect class="c1" x="${24 + u * k}" y="22" width="${a * k}" height="${v * k}"/><rect class="c2" x="24" y="${22 + v * k}" width="${u * k}" height="${b * k}"/><rect class="c3 soft" x="${24 + u * k}" y="${22 + v * k}" width="${a * k}" height="${b * k}"/><text x="${24 + u * k / 2}" y="15" text-anchor="middle">u</text><text x="8" y="${26 + v * k / 2}">v</text>`, 'growing rectangle')}</div>` + note(tr(`Blue: u grew, ${a} × ${v}. Orange: v grew, ${u} × ${b}. The corner is tiny when the growth is tiny.`, `नीला: u बढ़ा, ${a} × ${v}। नारंगी: v बढ़ा, ${u} × ${b}। बढ़त बहुत छोटी हो तो कोना नगण्य है।`)); };
    slider(co, tr('Growth of u', 'u की बढ़त'), 0, 2, a, x => { a = x; draw(); }, 0.25); slider(co, tr('Growth of v', 'v की बढ़त'), 0, 2, b, x => { b = x; draw(); }, 0.25); draw();
  };
  W.slice = (el, s, tr) => {
    const [st, co] = stage(el); let x = 1, y = 1; const f = (a, b) => a * a * b / 2 + b;
    const draw = () => { st.innerHTML = graph(-3, 3, -2, 12, (X, Y, P) => P(t => f(t, y)) + P(t => f(x, y) + x * y * (t - x), 'line') + `<circle class="dot" cx="${X(x)}" cy="${Y(f(x, y))}" r="5"/>`, 'slice') + eqn(`f = {x^2y}/2 + y , ∂f/∂x = xy = ${x * y}`) + note(tr(`This curve is the slice y = ${y}. Its slope at x = ${x} is ∂f/∂x.`, `यह वक्र y = ${y} वाली काट है। x = ${x} पर इसका ढाल ∂f/∂x है।`)); };
    slider(co, tr('y, held still', 'y, रुका हुआ'), 0, 3, y, v => { y = v; draw(); }); slider(co, tr('x, moving', 'x, चलता हुआ'), -2, 2, x, v => { x = v; draw(); }, 0.5); draw();
  };
  W.bowl = (el, s, tr) => {
    const [st, co] = stage(el); let x = 0, y = 0; const p = 2, q = -1;
    const draw = () => { const fx = 2 * (x - p), fy = 2 * (y - q), v = (x - p) ** 2 + (y - q) ** 2, ok = !fx && !fy; st.innerHTML = plane((X, Y) => [1, 2, 3, 4, 5, 6].map(r => `<circle class="ring" cx="${X(p)}" cy="${Y(q)}" r="${r * 22}"/>`).join('') + dot(X, Y, x, y), 'contours') + eqn(`f_x = ${fx} , f_y = ${fy} , f = ${v}`) + note(ok ? tr('Both slopes are 0. This is the bottom of the bowl.', 'दोनों ढाल 0 हैं। यही कटोरे का तल है।') : tr('The rings are lines of equal height. Keep moving.', 'छल्ले समान ऊँचाई की रेखाएँ हैं। चलते रहो।'), ok ? 'good' : ''); };
    slider(co, 'x', -4, 5, x, v => { x = v; draw(); }); slider(co, 'y', -5, 4, y, v => { y = v; draw(); }); draw();
  };
  W.taylor = (el, s, tr) => {
    const [st, co] = stage(el); let n = s.n; const F = [1, 6, 120, 5040, 362880];
    const T = k => x => { let v = 0; for (let i = 0; i < k; i++) v += (i % 2 ? -1 : 1) * x ** (2 * i + 1) / F[i]; return v; };
    const draw = () => { st.innerHTML = graph(-6.5, 6.5, -2.4, 2.4, (X, Y, P) => P(Math.sin) + P(T(n), 'line'), 'Taylor') + eqn(['x', '- {x^3}/{3!}', '+ {x^5}/{5!}', '- {x^7}/{7!}', '+ {x^9}/{9!}'].slice(0, n).join(' ')) + note(tr(`${n} ${n === 1 ? 'term' : 'terms'}. Orange is sin x.`, `${n} पद। नारंगी sin x है।`)); };
    slider(co, tr('Number of terms', 'पदों की संख्या'), 1, 5, n, v => { n = v; draw(); }); draw();
  };
  W.family = (el, s, tr) => {
    const [st, co] = stage(el); let c = 0, x = 1;
    const draw = () => { st.innerHTML = plane((X, Y) => [-4, -2, 0, 2].map(k => curveOf(X, Y, t => t * t / 2 + k, 'faint')).join('') + curveOf(X, Y, t => t * t / 2 + c) + lineAt(X, Y, x, x * x / 2 + c - x * x) + dot(X, Y, x, x * x / 2 + c), 'curves') + eqn(`y = {x^2}/2${c ? (c < 0 ? ' - ' : ' + ') + Math.abs(c) : ''} , dy/dx = x`) + note(tr(`Slope at x = ${minus(x)} is ${minus(x)}, whatever C is.`, `x = ${minus(x)} पर ढाल ${minus(x)} है, C कुछ भी हो।`)); };
    slider(co, 'C', -5, 4, c, v => { c = v; draw(); }); slider(co, 'x', -3, 3, x, v => { x = v; draw(); }); draw();
  };
  W.riemann = (el, s, tr) => {
    const [st, co] = stage(el); let n = s.n; const f = x => x * x / 4 + 1;
    const draw = () => { const w = 4 / n; let sum = 0; for (let i = 0; i < n; i++) sum += f(i * w) * w; st.innerHTML = graph(0, 4.2, 0, 5.4, (X, Y, P) => Array.from({ length: n }, (_, i) => `<rect class="c1 bar" x="${X(i * w)}" y="${Y(f(i * w))}" width="${X(w) - X(0)}" height="${Y(0) - Y(f(i * w))}"/>`).join('') + P(f, 'curve', 0, 4), 'strips', [[0, '0'], [4, '4']]) + note(tr(`${n} strips add to ${sum.toFixed(3)}. The exact area is 28/3 ≈ 9.333.`, `${n} पट्टियों का योग ${sum.toFixed(3)}। सटीक क्षेत्रफल 28/3 ≈ 9.333।`)); };
    slider(co, tr('Strips', 'पट्टियाँ'), 1, 40, n, v => { n = v; draw(); }); draw();
  };
  W.trap = (el, s, tr) => {
    const [st, co] = stage(el); let n = s.n; const f = x => 1 + 2 * Math.sin(x * 0.75) + x / 4;
    const exact = 4 + 2 / 0.75 * (1 - Math.cos(3)) + 2;
    const draw = () => { const w = 4 / n; let sum = 0; for (let i = 0; i < n; i++) sum += (f(i * w) + f((i + 1) * w)) / 2 * w; let S = '–'; if (n % 2 === 0) { S = 0; for (let i = 0; i <= n; i++) S += f(i * w) * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2); S = S * w / 3; } st.innerHTML = graph(0, 4.2, 0, 4.4, (X, Y, P) => Array.from({ length: n }, (_, i) => `<path class="c1 bar" d="M${X(i * w)} ${Y(0)}V${Y(f(i * w))}L${X((i + 1) * w)} ${Y(f((i + 1) * w))}V${Y(0)}z"/>`).join('') + P(f, 'curve', 0, 4), 'trapezoids', [[0, '0'], [4, '4']]) + `<table class="cmpt"><tr><td>${tr('Trapezoidal', 'समलंब')}</td><td class="num">${sum.toFixed(4)}</td></tr><tr><td>${tr('Simpson (even strips)', 'सिम्पसन (सम पट्टियाँ)')}</td><td class="num">${S === '–' ? S : S.toFixed(4)}</td></tr><tr><td>${tr('Exact', 'सटीक')}</td><td class="num">${exact.toFixed(4)}</td></tr></table>`; };
    slider(co, tr('Strips', 'पट्टियाँ'), 1, 12, n, v => { n = v; draw(); }); draw();
  };
  W.odecurve = (el, s, tr) => {
    const [st, co] = stage(el); let k = s.kk, A = s.A;
    const draw = () => { let fl = ''; st.innerHTML = graph(0, 4, 0, 10, (X, Y, P) => { for (let x = 0.2; x < 4; x += 0.5) for (let y = 0.6; y < 10; y += 1.3) { const m = k * y * (Y(1) - Y(0)) / (X(1) - X(0)), a = Math.atan(m), c = Math.cos(a) * 7, d = Math.sin(a) * 7; fl += `<path class="grid flow" d="M${X(x) - c} ${Y(y) - d}l${2 * c} ${2 * d}"/>`; } return fl + P(x => A * Math.exp(k * x)) + `<circle class="dot" cx="${X(0)}" cy="${Y(A)}" r="5"/>`; }, 'solution curve') + `<p class="eqn">${h(`dy/dx = ${k}y`)}, ${h(`y = ${A} e^{${k}x}`)}</p>`; };
    slider(co, 'k', -1.5, 1.5, k, v => { k = v; draw(); }, 0.25); slider(co, tr('Start', 'शुरुआत'), 1, 8, A, v => { A = v; draw(); }); draw();
  };
  W.ode2 = (el, s, tr) => {
    const [st, co] = stage(el); let b = s.b, c = s.c;
    const draw = () => { const D = b * b - 4 * c; let f, t; if (D < 0) { const w = Math.sqrt(-D) / 2; f = x => Math.exp(-b * x / 2) * (Math.cos(w * x) + b / (2 * w) * Math.sin(w * x)); t = b ? tr('Complex roots: it swings and dies away.', 'सम्मिश्र मूल: झूलता है और शांत होता है।') : tr('Imaginary roots: it swings for ever.', 'काल्पनिक मूल: हमेशा झूलता है।'); } else if (D === 0) { f = x => (1 + b * x / 2) * Math.exp(-b * x / 2); t = tr('Equal roots: the quickest return without swinging.', 'बराबर मूल: बिना झूले सबसे जल्दी वापसी।'); } else { const p = (-b + Math.sqrt(D)) / 2, q = (-b - Math.sqrt(D)) / 2; f = x => (p * Math.exp(q * x) - q * Math.exp(p * x)) / (p - q); t = tr('Two real roots: it creeps back.', 'दो वास्तविक मूल: धीरे-धीरे लौटता है।'); } st.innerHTML = graph(0, 10, -1.2, 1.2, (X, Y, P) => P(f), 'motion') + eqn(`y''${b ? ` + ${b === 1 ? '' : b}y'` : ''} + ${c === 1 ? '' : c}y = 0`) + note(t); };
    slider(co, tr("Friction (in front of y')", "घर्षण (y' के आगे)"), 0, 6, b, v => { b = v; draw(); }, 0.5); slider(co, tr('Spring (in front of y)', 'स्प्रिंग (y के आगे)'), 1, 9, c, v => { c = v; draw(); }); draw();
  };

  /* ---------- Matrices and vectors ---------- */
  W.matmul = (el, s, tr) => {
    const [st, co] = stage(el); let i = 0, j = 0; const { A, B } = s;
    const draw = () => { const C = [0, 1].map(r => [0, 1].map(c => A[r][0] * B[0][c] + A[r][1] * B[1][c])), t = (X, on) => `<table class="mxt">${X.map((r, a) => `<tr>${r.map((v, b) => `<td class="${on(a, b)}">${v}</td>`).join('')}</tr>`).join('')}</table>`; st.innerHTML = `<div class="mxrow">${t(A, a => (a === i ? 'c1b' : ''))}<i>×</i>${t(B, (a, b) => (b === j ? 'c2b' : ''))}<i>=</i>${t(C, (a, b) => (a === i && b === j ? 'on' : ''))}</div>` + eqn(`${A[i][0]} * ${B[0][j]} + ${A[i][1]} * ${B[1][j]} = ${C[i][j]}`); };
    slider(co, tr('Row', 'पंक्ति'), 1, 2, 1, v => { i = v - 1; draw(); }); slider(co, tr('Column', 'स्तंभ'), 1, 2, 1, v => { j = v - 1; draw(); }); draw();
  };
  W.para = (el, s, tr) => {
    const [st, co] = stage(el); let { a, b, c, d } = s;
    const draw = () => { const D = a * d - b * c; st.innerHTML = plane((X, Y) => `<path class="c3 soft" d="M${X(0)} ${Y(0)}L${X(a)} ${Y(b)}L${X(a + c)} ${Y(b + d)}L${X(c)} ${Y(d)}z"/>` + arrow(X(0), Y(0), X(a), Y(b), 'v1') + arrow(X(0), Y(0), X(c), Y(d), 'v2'), 'area') + `<p class="eqn">${h(`det [${a},${b};${c},${d}] = ${a} * ${d < 0 ? `(${d})` : d} - ${b < 0 ? `(${b})` : b} * ${c < 0 ? `(${c})` : c} = ${D}`)}</p>` + note(D ? tr(`Area ${Math.abs(D)}. The arrows point in different directions.`, `क्षेत्रफल ${Math.abs(D)}। तीर अलग दिशाओं में हैं।`) : tr('Area 0. Both arrows lie on one line.', 'क्षेत्रफल 0। दोनों तीर एक रेखा पर हैं।'), D ? '' : 'warn'); };
    [['a', () => a, v => { a = v; }], ['b', () => b, v => { b = v; }], ['c', () => c, v => { c = v; }], ['d', () => d, v => { d = v; }]].forEach(x => slider(co, x[0], -3, 3, x[1](), v => { x[2](v); draw(); })); draw();
  };
  W.dot = (el, s, tr) => {
    const [st, co] = stage(el); const a = s.a; let [x, y] = s.b;
    const draw = () => { const p = a[0] * x + a[1] * y; st.innerHTML = plane((X, Y) => arrow(X(0), Y(0), X(a[0]), Y(a[1]), 'v1') + arrow(X(0), Y(0), X(x), Y(y), 'v2'), 'vectors') + eqn(`${a[0]} * ${x < 0 ? `(${x})` : x} + ${a[1]} * ${y < 0 ? `(${y})` : y} = ${p}`) + note(p === 0 ? tr('Dot product 0: they are perpendicular.', 'अदिश गुणनफल 0: दोनों लंबवत हैं।') : p > 0 ? tr('Positive: they point roughly the same way.', 'धन: दोनों लगभग एक ही ओर हैं।') : tr('Negative: they point roughly opposite ways.', 'ऋण: दोनों लगभग उल्टी ओर हैं।'), p === 0 ? 'good' : ''); };
    slider(co, 'x', -5, 5, x, v => { x = v; draw(); }); slider(co, 'y', -5, 5, y, v => { y = v; draw(); }); draw();
  };
  W.eig = (el, s, tr) => {
    const [st, co] = stage(el); let t = 20; const A = s.A;
    const draw = () => { const q = t * Math.PI / 180, x = Math.cos(q) * 1.4, y = Math.sin(q) * 1.4, X1 = A[0][0] * x + A[0][1] * y, Y1 = A[1][0] * x + A[1][1] * y, cr = Math.abs(x * Y1 - y * X1), ok = cr < 0.12, k = Math.hypot(X1, Y1) / 1.4 * Math.sign(x * X1 + y * Y1); st.innerHTML = plane((X, Y) => arrow(X(0), Y(0), X(X1), Y(Y1), 'v2') + arrow(X(0), Y(0), X(x), Y(y), 'v1'), 'v and Av') + `<p class="eqn">${h(`A = [${A[0].join(',')};${A[1].join(',')}]`)}</p>` + note(ok ? tr(`One line! Here A only stretches v by about ${k.toFixed(1)}. That is an eigenvalue.`, `एक रेखा! यहाँ A केवल v को लगभग ${k.toFixed(1)} गुना खींचता है। यही आइगेनमान है।`) : tr('Blue is v, orange is Av. A turns v here.', 'नीला v है, नारंगी Av। यहाँ A, v को घुमाता है।'), ok ? 'good' : ''); };
    slider(co, tr('Turn v (degrees)', 'v घुमाओ (डिग्री)'), 0, 180, t, v => { t = v; draw(); }); draw();
  };

  /* ---------- Numerical methods, Fourier ---------- */
  W.newton = (el, s, tr) => {
    const [st, co] = stage(el); let xs = [3]; const f = x => x * x - 2, g = x => 2 * x;
    const draw = () => { const x = xs[xs.length - 1]; st.innerHTML = graph(0, 3.4, -3, 8, (X, Y, P) => P(f) + xs.slice(0, -1).map((a, i) => `<path class="line" d="M${X(a)} ${Y(f(a))}L${X(xs[i + 1])} ${Y(0)}"/><path class="guide" d="M${X(a)} ${Y(0)}V${Y(f(a))}"/>`).join('') + `<circle class="dot" cx="${X(x)}" cy="${Y(0)}" r="5"/>`, 'Newton', [[1, '1'], [2, '2'], [3, '3']]) + eqn('f(x) = x^2 - 2') + note(xs.map((x, i) => `x${'₀₁₂₃₄₅₆'[i]} = ${+x.toFixed(5)}`).join(', ')) + `<p class="note">√2 ≈ 1.41421</p>`; };
    button(co, tr('Take a step', 'एक कदम लो'), () => { if (xs.length < 6) { const x = xs[xs.length - 1]; xs.push(x - f(x) / g(x)); draw(); } }); button(co, tr('Start again', 'फिर से शुरू करो'), () => { xs = [3]; draw(); }); co.classList.add('row'); draw();
  };
  W.interp = (el, s, tr) => {
    const [st, co] = stage(el); let { a, b, c } = s;
    const draw = () => { const f = x => a + (b - a) * x + (c - 2 * b + a) / 2 * x * (x - 1), v = f(3); st.innerHTML = graph(-0.4, 3.4, -4, 9, (X, Y, P) => P(f) + [[0, a], [1, b], [2, c]].map(p => `<circle class="dot" cx="${X(p[0])}" cy="${Y(p[1])}" r="5"/>`).join('') + `<circle class="hole" cx="${X(3)}" cy="${Y(v)}" r="5"/>`, 'interpolation', [[1, '1'], [2, '2'], [3, '3']]) + `<table class="cmpt"><tr><td>${tr('Values', 'मान')}</td><td>${[a, b, c].map(minus).join(', ')}</td></tr><tr><td>${tr('First differences', 'पहले अंतर')}</td><td>${[b - a, c - b].map(minus).join(', ')}</td></tr><tr><td>${tr('Second difference', 'दूसरा अंतर')}</td><td>${minus(c - 2 * b + a)}</td></tr><tr><td>f(3)</td><td><b>${minus(v)}</b></td></tr></table>`; };
    slider(co, 'f(0)', -2, 7, a, v => { a = v; draw(); }); slider(co, 'f(1)', -2, 7, b, v => { b = v; draw(); }); slider(co, 'f(2)', -2, 7, c, v => { c = v; draw(); }); draw();
  };
  W.euler = (el, s, tr) => {
    const [st, co] = stage(el); let n = s.n; const F = x => 2 * Math.exp(x) - x - 1;
    const draw = () => { const hh = 2 / n, p = [[0, 1]]; for (let i = 0; i < n; i++) { const [x, y] = p[i]; p.push([x + hh, y + hh * (x + y)]); } st.innerHTML = graph(0, 2.1, 0, 12.5, (X, Y, P) => P(F, 'curve', 0, 2) + `<path class="line none" d="M${p.map(q => X(q[0]).toFixed(1) + ' ' + Y(q[1]).toFixed(1)).join('L')}"/>` + (n < 9 ? p.map(q => `<circle class="dot" cx="${X(q[0])}" cy="${Y(q[1])}" r="4"/>`).join('') : ''), 'Euler', [[1, '1'], [2, '2']]) + eqn('dy/dx = x + y , y(0) = 1') + note(tr(`Step ${+hh.toFixed(3)}: Euler says y(2) = ${p[n][1].toFixed(2)}. Exact: ${F(2).toFixed(2)}.`, `कदम ${+hh.toFixed(3)}: ऑयलर से y(2) = ${p[n][1].toFixed(2)}। सटीक: ${F(2).toFixed(2)}।`)); };
    slider(co, tr('Number of steps', 'कदमों की संख्या'), 1, 40, n, v => { n = v; draw(); }); draw();
  };
  W.square = (el, s, tr) => {
    const [st, co] = stage(el); let n = s.n;
    const draw = () => { const f = x => { let v = 0; for (let k = 1; k <= n; k++) v += Math.sin((2 * k - 1) * x) / (2 * k - 1); return 4 / Math.PI * v; }; st.innerHTML = graph(-6.4, 6.4, -1.5, 1.5, (X, Y, P) => P(x => (Math.sin(x) > 0 ? 1 : -1), 'faint') + P(f, 'line'), 'Fourier series') + eqn(['sin x', '{sin 3x}/3', '{sin 5x}/5'].slice(0, n).join(' + ') + (n > 3 ? ' + ...' : '')) + note(tr(`${n} sine ${n === 1 ? 'wave' : 'waves'}, all multiplied by 4/π.`, `${n} sin तरंगें, सब 4/π से गुणा।`)); };
    slider(co, tr('Sine waves', 'sin तरंगें'), 1, 15, n, v => { n = v; draw(); }); draw();
  };
})(globalThis.BT = globalThis.BT || {});
