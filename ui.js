/* ============================================================================
   ui.js  -  Pieces of screen that several pages share: the station board, the
   route strip, the question card, the knowledge map and the "thinking" list.
   ========================================================================== */
(function (BT) {
  'use strict';
  const M = BT.math, G = BT.graph, I = BT.items, E = BT.engine, D = () => BT.store.data;

  const tr = (en, hi) => (D().lang === 'hi' ? hi : en);
  const L = o => (o ? o[D().lang === 'hi' ? 'hi' : 'en'] || o.en : '');          // pick the language from { en, hi }
  const other = o => o[D().lang === 'hi' ? 'en' : 'hi'];
  const R = o => M.rich(L(o));
  const name = id => L(G.SKILLS[id].name);
  const cls = id => { const c = G.SKILLS[id].cls; return c === 13 ? tr('College', 'कॉलेज') : c < 6 ? tr('Primary school', 'प्राथमिक स्कूल') : tr('Class ', 'कक्षा ') + c; };
  // "Class 8, Power Play": the class and the chapter in the CBSE or KIIT syllabus.
  const place = id => { const h = BT.syllabus.home(id); return cls(id) + (h ? ', ' + M.esc(L(h.ch.name).replace(/^\d+\. /, '')) : ''); };
  const btn = (act, label, kind, extra) => `<button type="button" class="btn ${kind || ''}" data-act="${act}" ${extra || ''}>${label}</button>`;

  const ICON = { green: '✓', red: '!', amber: '~', grey: '' };
  const WORD = { green: ['Understood', 'आता है'], red: ['Gap found', 'कमी मिली'], amber: ['Not certain yet', 'अभी पक्का नहीं'], grey: ['Not checked yet', 'अभी जाँचा नहीं'] };
  const signal = c => `<span class="sig ${c}" aria-hidden="true">${ICON[c]}</span>`;
  const word = c => tr(WORD[c][0], WORD[c][1]);

  // Station name board: the skill in both languages and the class it comes from.
  const board = (id, tag) => { const s = G.SKILLS[id]; return `<div class="board"><div class="plate"><h1 tabindex="-1">${M.esc(L(s.name))}</h1><p lang="${D().lang === 'hi' ? 'en' : 'hi'}">${M.esc(other(s.name))}</p><small>${tag ? tag + ' · ' : ''}${place(id)}</small></div></div>`; };

  /* ---------- Route strip: where am I in the journey? ---------- */
  const STOPS = [['try', 'Your problem', 'तुम्हारा सवाल'], ['find', 'Find the gap', 'कमी ढूँढो'], ['fix', 'Fix it', 'ठीक करो'], ['check', 'Check', 'जाँच'], ['return', 'Back to your problem', 'सवाल पर वापस'], ['transfer', 'A new one', 'नया सवाल']];
  const route = phase => { const at = { try: 0, find: 1, result: 1, lesson: 2, check: 3, return: 4, transfer: 5, done: 6 }[phase]; return `<ol class="route" aria-label="${tr('Journey', 'यात्रा')}">${STOPS.map((s, i) => `<li class="${i < at ? 'past' : i === at ? 'here' : ''}" ${i === at ? 'aria-current="step"' : ''}><i></i><span>${tr(s[1], s[2])}</span></li>`).join('')}</ol>`; };

  /* ---------- Question card ----------
     opt: { act, dk, unsure, hint, note, head }                               */
  const KEYS = { num: ['−', '/', '.'], set: ['−', '/', ','], expr: ['x', '^', '(', ')', '+', '−', '/'], fn: ['x', '^', '(', ')', '+', '−', '/', 'e^(', 'sin(', 'cos(', 'ln('] };
  function question(item, opt) {
    const v = item.q[D().lang === 'hi' ? 'hi' : 'en'];
    // Show the letters this answer needs: x, or t, or s, or x and y, or i.
    let letters = ['x'];
    if (item.imag) letters = ['i']; else if (item.v) letters = [item.v]; else if (item.pi) letters = ['π'];
    else if (item.type === 'expr') { const e = M.evalTree(M.parse(item.ans)), v = [...new Set(M.varsOf(e.n).concat(M.varsOf(e.d)))].sort(); if (v.length) letters = v; }
    const keys = KEYS[item.type] && KEYS[item.type].reduce((all, k) => all.concat(k === 'x' ? letters : k), []).concat(item.plusC ? ['+ C'] : []);
    const ask = item.type === 'mcq'
      ? `<div class="opts">${item.opts.map((o, i) => btn(opt.act, R(o), 'opt', `data-v="${i}"`)).join('')}</div>`
      : `<form class="ans" data-act="${opt.act}"><label for="ans">${item.type === 'set' ? tr('Both answers, with a comma between', 'दोनों उत्तर, बीच में अल्पविराम') : tr('Your answer', 'तुम्हारा उत्तर')}${item.type === 'fn' && !item.pi ? ` <small>${tr('You can write 2e^(3x), sin(2x), ln x', 'ऐसे लिख सकते हो: 2e^(3x), sin(2x), ln x')}</small>` : ''}</label>
         <div class="line"><input id="ans" autocomplete="off" autocapitalize="off" spellcheck="false" value="${M.esc(opt.value || '')}"><button class="btn main" type="submit">${tr('Check answer', 'उत्तर जाँचो')}</button></div>
         <div class="keys" aria-label="${tr('Maths keys', 'गणित के बटन')}">${keys.map(k => `<button type="button" data-key="${k === '−' ? '-' : k}">${k.replace(/(.)\($/, '$1')}</button>`).join('')}<output id="preview" aria-live="off"></output></div></form>`;
    return `<section class="q">${opt.head || ''}<h2 class="ask" tabindex="-1">${M.rich(v)}</h2>${item.fig ? BT.widgets.figure(item.fig, tr) : ''}
      <div class="say" id="say" role="status">${opt.note || ''}</div>${ask}
      ${opt.dk || opt.unsure ? `<div class="under">${opt.unsure && item.type !== 'mcq' ? `<label class="tick"><input type="checkbox" id="unsure"> ${tr('I am guessing', 'मैं अंदाज़ा लगा रहा/रही हूँ')}</label>` : ''}${opt.dk ? btn('dontknow', tr('I don’t know this yet', 'यह मुझे अभी नहीं आता'), 'quiet') : ''}</div>` : ''}${opt.hint || ''}</section>`;
  }
  // Friendly message for answers that carry no penalty.
  function gentle(res, item) {
    if (res.st === 'parse' && item.type !== 'fn') return item.type === 'num' ? tr('We could not read that. Type a number like 7, −3 or 5/6.', 'हम इसे पढ़ नहीं पाए। 7, −3 या 5/6 जैसी संख्या लिखो।') : item.type === 'set' ? tr('Type both numbers with a comma, like 2, 3.', 'दोनों संख्याएँ अल्पविराम के साथ लिखो, जैसे 2, 3।') : tr('We could not read that. Check the brackets and signs.', 'हम इसे पढ़ नहीं पाए। कोष्ठक और चिह्न जाँचो।');
    if (res.half) return tr('That is one of the two answers. Type both.', 'यह दो में से एक उत्तर है। दोनों लिखो।');
    if (res.exact) return tr('Very close. Give the exact value as a fraction.', 'बहुत पास। सटीक मान भिन्न में लिखो।');
    if (item.type === 'fn') return tr('We could not read that. Use brackets, like 2e^(3x) or x sin(x).', 'हम इसे पढ़ नहीं पाए। कोष्ठक लगाओ, जैसे 2e^(3x) या x sin(x)।');
    if (item.form === 'factored') return tr('Same value, but write it as a product of brackets.', 'मान वही है, पर इसे कोष्ठकों के गुणनफल के रूप में लिखो।');
    return tr('The value is right, but it is not finished. Simplify it fully.', 'मान सही है, पर अभी पूरा नहीं हुआ। पूरी तरह सरल करो।');
  }
  const steps = (item, n) => `<ol class="steps">${item.steps.slice(0, n === undefined ? 99 : n).map(s => `<li><div class="eqn">${M.html(s.m)}</div><p>${R(s.t)}</p></li>`).join('')}</ol>`;
  const miscText = id => { const m = I.MISC[id]; return m ? `<b>${R(m.name)}.</b> ${R(m.fix)}` : ''; };

  /* ---------- The knowledge map ----------
     ids: skills to show; colour(id); opt { topic, path, pick }               */
  function map(ids, colour, opt) {
    opt = opt || {};
    const rows = {}; ids.forEach(id => { (rows[G.depth(id)] = rows[G.depth(id)] || []).push(id); });
    const ks = Object.keys(rows).map(Number).sort((a, b) => b - a);
    const node = id => { const c = colour(id); return `<button type="button" class="node ${c} ${id === opt.topic ? 'topic' : ''} ${(opt.path || []).includes(id) ? 'onpath' : ''}" data-act="node" data-id="${id}" data-needs="${G.SKILLS[id].needs.map(n => n.id).filter(n => ids.includes(n)).join(' ')}" aria-pressed="${opt.pick === id}">${signal(c)}<span>${M.esc(name(id))}<small>${cls(id)}<i class="sr">, ${word(c)}</i></small></span></button>`; };
    return `<div class="map" data-path="${(opt.path || []).join(' ')}"><svg class="edges" aria-hidden="true"></svg>${ks.map(k => {
      // With a path, its stations get their own lane on the left, so the track runs straight down.
      const lane = opt.path && opt.path.length, on = lane ? rows[k].filter(id => opt.path.includes(id)) : [], rest = rows[k].filter(id => !on.includes(id));
      return lane ? `<div class="mrow laned"><div class="lane">${on.map(node).join('')}</div><div class="rest">${rest.map(node).join('')}</div></div>` : `<div class="mrow">${rest.map(node).join('')}</div>`;
    }).join('')}</div>`;
  }
  const legend = () => `<ul class="legend">${['green', 'amber', 'red', 'grey'].map(c => `<li>${signal(c)}${word(c)}</li>`).join('')}</ul>`;
  // Draw the tracks between stations once the page knows where they are.
  function drawEdges(root) {
    root.querySelectorAll('.map').forEach(m => {
      const s = m.querySelector('.edges'), b = m.getBoundingClientRect(), path = m.dataset.path.split(' '), at = {};
      m.querySelectorAll('.node').forEach(n => { const r = n.getBoundingClientRect(); at[n.dataset.id] = { x: r.left - b.left + r.width / 2, t: r.top - b.top, b: r.bottom - b.top }; });
      const pick = (m.querySelector('.node[aria-pressed=true]') || { dataset: {} }).dataset.id; let back = '', front = '';
      m.querySelectorAll('.node').forEach(n => n.dataset.needs.split(' ').filter(Boolean).forEach(c => {
        const p = at[n.dataset.id], q = at[c]; if (!p || !q) return;
        const i = path.indexOf(n.dataset.id), on = i >= 0 && path[i + 1] === c, sel = pick === n.dataset.id || pick === c, mid = (p.b + q.t) / 2;
        const d = `M${p.x.toFixed(1)} ${p.b.toFixed(1)}C${p.x.toFixed(1)} ${mid.toFixed(1)} ${q.x.toFixed(1)} ${mid.toFixed(1)} ${q.x.toFixed(1)} ${q.t.toFixed(1)}`;
        if (on) front += `<path class="rail" d="${d}"/><path class="ties" d="${d}"/>`; else back += `<path class="${sel ? 'sel' : ''}" d="${d}"/>`;
      }));
      s.setAttribute('viewBox', `0 0 ${b.width} ${b.height}`); s.style.height = b.height + 'px'; s.innerHTML = back + front;
    });
  }

  /* ---------- Explaining the engine in plain words ---------- */
  function whyText(a) {
    const p = a.parent && name(a.parent);
    const w = a.parent && L(G.why(a.parent, a.skill));
    switch (a.why) {
      case 'pointed': return tr('An earlier answer matches a known mistake that points here.', 'पिछला उत्तर एक जानी-पहचानी गलती से मेल खाता है, जो यहाँ इशारा करती है।');
      case 'slip': return tr('Same skill again: was that a small slip, or something missing?', 'वही कौशल फिर से: वह छोटी चूक थी या कुछ छूटा है?');
      case 'confirm': return tr('Nothing below this looks weak, so we check this skill once more.', 'इसके नीचे कुछ कमज़ोर नहीं दिखा, इसलिए इसी को एक बार और जाँचते हैं।');
      case 'weak': return tr('One more, to be sure.', 'पक्का करने के लिए एक और।');
      case 'second': return tr('Everything looks fine, yet you are stuck. So we take a second look.', 'सब ठीक लगता है, फिर भी तुम अटके हो। इसलिए दोबारा देखते हैं।');
      default: return tr(`Needed for “${p}”. `, `“${p}” के लिए ज़रूरी। `) + (w || '');
    }
  }
  function outcome(a) {
    if (a.dk) return tr('You said you don’t know this yet.', 'तुमने कहा यह अभी नहीं आता।');
    if (a.ok) return a.unsure ? tr('Right, but you were guessing, so it counts for less.', 'सही, पर अंदाज़ा था, इसलिए कम गिना गया।') : tr('Right.', 'सही।');
    return a.misc ? tr('Matches a known mistake: ', 'जानी-पहचानी गलती से मेल: ') + L(I.MISC[a.misc].name) + tr('.', '।') : tr('Not right.', 'सही नहीं।');
  }
  function thinking(s, open) {
    const rows = s.asked.map((a, i) => { const it = I.fromRef(a.ref), g = a.given === null || a.given === undefined ? '–' : it.type === 'mcq' ? L(it.opts[+a.given]) : a.given; return `<li class="${a.ok ? 'ok' : 'no'}"><p class="tq"><b>${i + 1}. ${M.esc(name(a.skill))}</b> <span>${tr('answer', 'उत्तर')}: ${M.esc(g)}</span></p><p>${M.rich(whyText(a))}</p><p class="out">${M.rich(outcome(a))}</p><div class="belief" title="${tr('How sure we are that you have this skill', 'हमें कितना भरोसा है कि यह कौशल आता है')}"><span class="from" style="left:${a.before * 100}%"></span><span class="to" style="width:${a.after * 100}%"></span></div><small>${tr('Sure you have it', 'आने का भरोसा')}: ${Math.round(a.before * 100)}% → ${Math.round(a.after * 100)}%</small></li>`; }).reverse();
    return `<details class="think" ${open ? 'open' : ''}><summary>${tr('Why these questions?', 'यही सवाल क्यों?')}</summary>${rows.length ? `<ol>${rows.join('')}</ol>` : `<p>${tr('We start with the skills your problem stands on. Each answer decides the next question. Our reasoning will appear here.', 'हम उन कौशलों से शुरू करते हैं जिन पर तुम्हारा सवाल टिका है। हर उत्तर अगला सवाल तय करता है। हमारी सोच यहाँ दिखेगी।')}</p>`}</details>`;
  }
  // The chain from the gap up to the problem, with the reason for each link.
  function chain(path) {
    const up = path.slice().reverse();
    return `<ol class="chain">${up.map((id, i) => `<li><b>${M.esc(name(id))}</b> <small>${cls(id)}</small>${i < up.length - 1 ? `<p>${R(G.why(up[i + 1], id))}</p>` : ''}</li>`).join('')}</ol>`;
  }

  BT.ui = { tr, L, R, name, cls, btn, place, signal, word, board, route, question, gentle, steps, miscText, map, legend, drawEdges, thinking, chain, whyText, outcome };
})(globalThis.BT = globalThis.BT || {});
