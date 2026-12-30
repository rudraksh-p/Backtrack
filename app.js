/* ============================================================================
   app.js  -  The screens and what happens when you press something.

   How it fits together
     S            what the app is showing right now
     S.j          the journey in progress (also saved, so it survives a refresh)
     view()       returns the HTML for the current screen
     ACT          one function per button; it changes S, then calls draw()

   Journey phases
     try -> find -> result -> lesson -> check -> (find again) -> return -> transfer -> done
   ========================================================================== */
(function (BT) {
  'use strict';
  const M = BT.math, G = BT.graph, I = BT.items, E = BT.engine, ST = BT.store, U = BT.ui, P = BT.problems, SIM = BT.sim;
  const { tr, L, R, name, btn } = U, esc = M.esc, rich = M.rich;
  const root = document.getElementById('app');
  const S = { view: 'home', j: ST.data.now, pick: null, tab: 'type', why: null, note: '', lab: null, trial: null };

  /* =====================  Journey logic  ===================== */
  const item0 = j => I.fromRef(j.ref);
  function begin(ref, topic, phase) {
    S.j = { at: Date.now(), seed: Math.floor(Date.now() / 1000) % 100000, ref, topic, phase: phase || 'try', first: null, diag: null, gap: phase === 'lesson' ? topic : null, stack: [], fixed: [], page: 0, shown: 0, round: 0, list: [], after: null, hints: 0, wrong: 0, back: null, tn: 0, k: 0, msg: '' };
    S.note = ''; S.pick = null; go('journey');
  }
  const persist = () => { ST.data.now = S.j; ST.save(); };

  function startFind(misc) {
    const j = S.j, it = item0(j);
    j.diag = E.start(j.topic, it, ST.known(), j.seed);
    aim(misc); advance();
  }
  // A known mistake in the original problem tells us where to look first.
  function aim(misc) { const to = misc && I.MISC[misc].to; S.j.diag.pointer = to && to !== S.j.topic && G.below(S.j.topic).includes(to) ? to : null; }

  function advance() {
    const j = S.j, q = E.next(j.diag);
    if (q) { j.phase = 'find'; return; }
    G.below(j.topic).forEach(id => { const c = E.colour(j.diag, id); if (id === j.topic || !j.diag.sk[id]) return; ST.mark(id, c === 'green' ? 'ok' : c === 'red' ? 'gap' : 'part'); });
    const r = E.roots(j.diag)[0];
    if (r === j.topic && j.fixed.length) { j.phase = 'return'; j.msg = tr('You are ready to try your original problem again.', 'अब तुम अपना पहला सवाल फिर से करने के लिए तैयार हो।'); return; }
    j.gap = r; j.phase = 'result'; j.page = 0; j.round = 0; j.list = []; j.shown = 0;
  }
  function openLesson(id, msg) { const j = S.j; j.gap = id; j.phase = 'lesson'; j.page = 0; j.shown = 0; j.round = 0; j.list = []; j.after = null; j.msg = msg || ''; }

  function fixSkill() {
    const j = S.j, id = j.gap, k = j.diag && j.diag.asked.filter(a => a.skill === id) || [];
    const right = j.list.filter(Boolean).length;
    j.fixed.push({ id, before: k.length ? { right: k.filter(a => a.ok).length, of: k.length } : null, after: { right, of: j.list.length } });
    ST.mark(id, 'ok', { fixed: true, kind: 'check', right, of: j.list.length });
    j.list = []; j.round = 0; j.after = null;
    const nice = tr(`“${name(id)}” is now a strong block.`, `“${name(id)}” अब मज़बूत है।`);
    if (id === j.topic) { j.phase = 'return'; j.msg = nice + ' ' + tr('You are ready to try your original problem again.', 'अब तुम अपना पहला सवाल फिर से करने के लिए तैयार हो।'); return; }
    if (j.diag) E.repaired(j.diag, id);
    if (j.stack.length) { j.gap = j.stack.pop(); j.phase = 'check'; j.msg = nice + ' ' + tr(`Now back to “${name(j.gap)}”.`, `अब वापस “${name(j.gap)}” पर।`); return; }
    advance();
    if (j.phase === 'find') j.msg = nice + ' ' + tr('Let’s see whether the skills above it stand now.', 'देखते हैं कि इसके ऊपर के कौशल अब टिकते हैं या नहीं।');
    if (j.phase === 'result') j.msg = nice;
  }
  function deeper() {
    const j = S.j, done = j.fixed.map(f => f.id), c = G.SKILLS[j.gap].needs.map(n => n.id).filter(n => !done.includes(n));
    if (!c.length) { j.phase = 'lesson'; j.page = 4; j.round = 1; j.list = []; j.msg = tr('This one takes time, and that is normal. Read the other explanation again, or take a break. Your place is saved.', 'इसमें समय लगता है, और यह सामान्य है। दूसरा तरीका फिर पढ़ो या थोड़ा आराम करो। तुम्हारी जगह सुरक्षित है।'); return; }
    const weak = c.find(n => !j.diag || !j.diag.sk[n] || E.colour(j.diag, n) !== 'green') || c[0];
    j.stack.push(j.gap); openLesson(weak, tr('Let’s go one level further down and make this block strong first.', 'चलो एक स्तर और नीचे चलकर पहले इसे मज़बूत करें।'));
  }
  function finish(ok) {
    const j = S.j; j.phase = 'done'; j.done = { ok, tries: j.tn + 1 };
    ST.mark(j.topic, ok ? 'ok' : 'part', { fixed: true, kind: 'journey', right: ok ? 1 : 0, of: j.tn + 1 });
    ST.data.journeys.unshift({ at: Date.now(), topic: j.topic, ref: j.ref, first: j.first, fixed: j.fixed, back: j.back, done: j.done, asked: j.diag ? j.diag.asked.length : 0 });
    ST.data.journeys = ST.data.journeys.slice(0, 60); ST.save();
  }
  const fresh = (skill, level, k) => { const base = item0(S.j).q.en; let n = S.j.seed + 1000 + k * 7, it = I.make(skill, level, n); for (let g = 0; g < 40 && it.q.en === base; g++) it = I.make(skill, level, ++n); return it; };
  const checkItem = j => fresh(j.gap, E.CHECK.levels[Math.min(j.list.length, 3)], j.k);
  const guided = j => fresh(j.gap, 2, 500 + j.k);

  /* =====================  Screens  ===================== */
  const EXAMPLES = [['x/3 + 1/2 = 5/6'], ['x^2 - 5x + 6 = 0'], ['d/dx x^2 sin x', '{d}/{dx} (x^2 sin x)'], ['∫ x e^x dx'], ['eigenvalues of [[4, 1], [2, 3]]', 'λ : [4,1;2,3]'], ["dy/dx = 3y, y(0) = 2"], ['laplace of t^2', 'L(t^2)']];

  function home() {
    const j = S.j, d = ST.data, due = ST.due();
    const typed = `<form class="start" data-act="read"><label for="problem">${tr('Type the problem you are stuck on', 'जिस सवाल पर अटके हो, वह लिखो')}</label>
        <div class="line"><input id="problem" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="x/3 + 1/2 = 5/6" value="${esc(d.draft)}"><button class="btn main" type="submit">${tr('Find my gap', 'मेरी कमी ढूँढो')}</button></div>
        <div class="keys">${['x', '^', '/', '(', ')', '+', '−', '=', '∫', 'π'].map(k => `<button type="button" data-key="${k === '−' ? '-' : k}">${k}</button>`).join('')}<output id="preview"></output></div>
        <div class="say" id="say" role="status">${S.note}</div>
        <p class="eg">${tr('Or try one:', 'या इनमें से चुनो:')} ${EXAMPLES.map(x => `<button type="button" class="chip" data-act="example" data-v="${esc(x[0])}">${M.html(x[1] || x[0])}</button>`).join('')}</p></form>`;
    const Y = BT.syllabus, cur = Y.SYL.find(x => x.id === (S.cls || '8')), seg = (xs, label) => `<div class="seg" role="group" aria-label="${label}">${xs.map(x => `<button type="button" data-act="cls" data-v="${x.id}" aria-pressed="${x === cur}">${L(x.short) || x.id}</button>`).join('')}</div>`;
    const chapter = c => `<div class="chap ${c.skills.length ? '' : 'no'}"><b>${esc(L(c.name))}</b>${c.skills.length ? c.skills.map(id => `<button type="button" class="chip" data-act="topic" data-id="${id}">${esc(name(id))}</button>`).join('') : `<small>${tr('Not in this version yet', 'अभी इस संस्करण में नहीं')}</small>`}</div>`;
    const topics = `<div class="start"><p>${tr('Choose your class or college course, then a skill from your chapter.', 'अपनी कक्षा या कॉलेज का कोर्स चुनो, फिर अध्याय से एक कौशल।')}</p>
        <h3>${tr('School, CBSE 2026-27', 'स्कूल, CBSE 2026-27')}</h3>${seg(Y.SYL.filter(x => !isNaN(x.id)), tr('Class', 'कक्षा'))}
        <h3>${tr('College, first year', 'कॉलेज, पहला साल')}</h3>${seg(Y.SYL.filter(x => isNaN(x.id)), tr('Course', 'कोर्स'))}
        <h2>${esc(L(cur.name))}</h2><p class="fine">${esc(cur.book)}. ${tr(`Skills are ready in ${Y.covered(cur)} of ${Y.chapters(cur).length} chapters. They cover the key ideas, not every topic.`, `${Y.chapters(cur).length} में से ${Y.covered(cur)} अध्यायों के कौशल तैयार हैं। इनमें मुख्य बातें हैं, हर विषय नहीं।`)}</p>
        ${cur.units.map(u => `<section class="unit">${u.name ? `<h3>${esc(L(u.name))}${u.marks ? `<small>${u.marks} ${tr('marks', 'अंक')}</small>` : ''}</h3>` : ''}<div class="chs">${u.ch.map(chapter).join('')}</div></section>`).join('')}</div>`;
    const skills = `<div class="start"><p>${tr('Which of these feels shaky? We will check what sits beneath it.', 'इनमें से क्या कमज़ोर लगता है? हम जाँचेंगे कि उसके नीचे क्या है।')}</p>${Object.keys(G.AREAS).map((a, i) => `<details class="jr" ${i === 0 ? 'open' : ''}><summary><b>${L(G.AREAS[a])}</b><small>${G.list.filter(id => G.SKILLS[id].area === a).length} ${tr('skills', 'कौशल')}</small></summary>${list(G.list.filter(id => G.SKILLS[id].area === a).sort((x, y) => G.SKILLS[x].cls - G.SKILLS[y].cls))}</details>`).join('')}</div>`;
    return `<div class="hero"><div class="wrap two"><div><h1>${tr('Stuck on a maths problem?', 'गणित के सवाल पर अटके हो?')}</h1><p class="lead">${tr('The trouble often starts a few classes earlier. BackTrack follows the line back, finds the missing block, helps you fix it, and brings you back to solve your problem yourself.', 'दिक्कत अक्सर कुछ कक्षा पहले शुरू होती है। BackTrack पीछे जाकर छूटी हुई कड़ी ढूँढता है, उसे ठीक करने में मदद करता है, और फिर तुम्हें अपना सवाल खुद हल करने वापस लाता है।')}</p></div>${picture()}</div></div>
      <div class="wrap">${j && j.phase !== 'done' ? `<section class="resume"><p>${tr('Your journey is saved:', 'तुम्हारी यात्रा सुरक्षित है:')} <b>${name(j.topic)}</b></p>${btn('resume', tr('Continue', 'जारी रखो'), 'main')}</section>` : ''}
      ${due.length ? `<section class="resume"><p>${tr(`${due.length} ${due.length === 1 ? 'skill is' : 'skills are'} ready for a quick revision.`, `${due.length} कौशल दोहराने के लिए तैयार हैं।`)}</p>${btn('revise', tr('Revise now', 'अभी दोहराओ'), 'main', `data-id="${due[0]}"`)}</section>` : ''}
      <div class="seg big" role="group" aria-label="${tr('How do you want to start?', 'कैसे शुरू करना है?')}">${[['type', 'I have a problem', 'मेरे पास सवाल है'], ['topic', 'I know the topic', 'मुझे विषय पता है'], ['skill', 'A skill feels weak', 'एक कौशल कमज़ोर लगता है']].map(t => `<button type="button" data-act="tab" data-v="${t[0]}" aria-pressed="${S.tab === t[0]}">${tr(t[1], t[2])}</button>`).join('')}</div>
      ${S.tab === 'type' ? typed : S.tab === 'topic' ? topics : skills}</div><div class="hero below"><div class="wrap">${picture()}</div></div>`;
  }
  const list = ids => `<div class="pickers">${ids.map(id => `<button type="button" data-act="topic" data-id="${id}">${esc(name(id))}<small>${U.cls(id)}</small></button>`).join('')}</div>`;
  // The home picture: an example line from a problem back to its missing block.
  function picture() {
    const b = (id, cls, c) => `<div class="mini ${cls}">${U.signal(c)}<div><b>${name(id)}</b><small>${U.cls(id)}</small></div></div>`;
    return `<figure class="line-map"><div class="mini top"><div><b>${M.html('x/3 + 1/2 = 5/6')}</b><small>${tr('stuck here', 'यहाँ अटके')}</small></div></div>${b('eq_frac', '', 'grey')}${b('frac_add', '', 'amber')}${b('lcm', 'gap', 'red')}<figcaption>${tr('Example: the real gap was three stops back.', 'उदाहरण: असली कमी तीन स्टेशन पीछे थी।')}</figcaption></figure>`;
  }

  const original = (j, small) => `<div class="orig"><span>${tr('Your problem', 'तुम्हारा सवाल')}</span> ${rich(L(item0(j).q))}</div>`;

  function journey() {
    const j = S.j; if (!j) return home();
    const head = `<div class="wrap">${U.route(j.phase)}</div>`;
    const body = { try: tryIt, find, result, lesson, check, return: back, transfer, done }[j.phase](j);
    const inner = head + `<div class="wrap">${j.msg ? `<p class="cheer" role="status">${esc(j.msg)}</p>` : ''}${body}</div>`;
    return inner;
  }

  function tryIt(j) {
    return U.question(item0(j), { act: 'try', note: S.note, head: `<p class="kick">${tr('This is about', 'यह विषय है')}: <b>${esc(name(j.topic))}</b>. ${U.place(j.topic)}</p>`,
      hint: `<div class="bar">${btn('stuck', tr('I am stuck. Find out why', 'मैं अटका हूँ, कारण ढूँढो'), 'strong')}<p class="fine">${tr('Have a go if you like. It also tells us where you started, so you can see your progress later.', 'चाहो तो एक बार कोशिश करो। इससे शुरुआत पता चलती है और बाद में अपनी प्रगति देख सकोगे।')}</p></div>` });
  }

  function find(j) {
    const s = j.diag, q = I.fromRef(s.now.ref), n = s.asked.length, last = s.asked[n - 1];
    const why = `<p class="kick">${tr(`Quick check ${n + 1}`, `छोटी जाँच ${n + 1}`)}: <b>${esc(name(s.now.skill))}</b></p>${last ? `<p class="last ${last.ok ? 'ok' : ''}">${last.ok ? tr('That one was right.', 'वह सही था।') : last.dk ? tr('Thanks for being honest. That helps us look in the right place.', 'सच बताने के लिए शुक्रिया। इससे सही जगह ढूँढने में मदद मिलती है।') : tr('Not quite, and that is useful. Let’s look closer.', 'पूरी तरह नहीं, पर इससे मदद मिली। थोड़ा और देखते हैं।')}</p>` : ''}${s.now.own ? `<p class="last">${tr('This uses the numbers from your own problem.', 'इसमें तुम्हारे सवाल की ही संख्याएँ हैं।')}</p>` : ''}`;
    return `${original(j)}<div class="cols"><div>${U.question(q, { act: 'answer', dk: true, unsure: true, note: S.note, head: why })}</div><aside>${U.thinking(s, S.why === null ? window.innerWidth > 900 : S.why)}<h3>${tr('Your map so far', 'अब तक का नक्शा')}</h3>${mapBox(j, [])}</aside></div>`;
  }
  // Only the stations that matter so far: what was asked, what sits just beneath
  // the topic and beneath anything shaky, and the path. The rest is one tap away.
  function focus(s, path) {
    const all = G.below(s.topic), keep = { [s.topic]: 1 }, open = id => G.SKILLS[id].needs.forEach(n => { keep[n.id] = 1; });
    open(s.topic); Object.keys(s.sk).forEach(id => { keep[id] = 1; if (E.colour(s, id) !== 'green') open(id); }); (path || []).forEach(id => { keep[id] = 1; });
    return S.full ? all : all.filter(id => keep[id]);
  }
  const more = s => { const n = G.below(s.topic).length, k = focus(s).length; return n > 12 && (S.full || k < n) ? btn('full', S.full ? tr('Show only what matters now', 'केवल अभी ज़रूरी दिखाओ') : tr(`Show all ${n} skills beneath`, `नीचे के सभी ${n} कौशल दिखाओ`), 'small') : ''; };
  function mapBox(j, path) {
    const s = j.diag, ids = focus(s, path);
    return U.map(ids, id => E.colour(s, id), { topic: j.topic, path, pick: S.pick }) + U.legend() + more(s) + (S.pick && ids.includes(S.pick) ? detail(S.pick, E.colour(s, S.pick), s) : `<p class="fine">${tr('Tap any skill to see what it does.', 'किसी भी कौशल पर टैप करके जानो वह क्यों ज़रूरी है।')}</p>`);
  }
  function detail(id, c, s) {
    const seen = s ? s.asked.map((a, i) => [a, i + 1]).filter(x => x[0].skill === id) : [], up = G.list.filter(u => G.why(u, id) && (!s || G.below(s.topic).includes(u)));
    return `<section class="detail" id="detail"><h3>${U.signal(c)} ${esc(name(id))}</h3><p class="fine">${U.cls(id)}, ${U.word(c)}</p>
      ${seen.map(([a, n]) => `<p>${tr('Check', 'जाँच')} ${n}: ${rich(U.outcome(a))}</p>`).join('')}
      ${s && !seen.length && E.implied(s, id) ? `<p>${tr('Not asked, because you showed a skill that stands on it.', 'नहीं पूछा, क्योंकि तुमने इस पर टिका कौशल दिखा दिया।')}</p>` : ''}
      ${up.length ? `<h4>${tr('It holds up', 'इस पर टिके हैं')}</h4><ul>${up.map(u => `<li><b>${esc(name(u))}.</b> ${R(G.why(u, id))}</li>`).join('')}</ul>` : ''}
      ${!s ? btn('practise', tr('Open the lesson', 'पाठ खोलो'), 'main', `data-id="${id}"`) + btn('topic', tr('Check what is beneath it', 'इसके नीचे जाँचो'), '', `data-id="${id}"`) : ''}</section>`;
  }

  function result(j) {
    const s = j.diag, id = j.gap, solid = id === j.topic, path = solid ? [] : G.path(j.topic, id, E.gaps(s)), ev = s.asked.map((a, i) => [a, i + 1]).filter(x => x[0].skill === id), slips = E.slips(s), okList = Object.keys(s.sk).filter(x => E.colour(s, x) === 'green' && !s.fixed.includes(x));
    const more = E.gaps(s).filter(x => x !== id && !G.below(x).includes(id) && E.colour(s, x) === 'red');
    return `<div class="found">${U.board(id, solid ? '' : tr('Start here', 'यहाँ से शुरू'))}<div><h2>${solid ? tr('Your foundations look solid.', 'तुम्हारी नींव मज़बूत दिखती है।') : tr('We found a missing building block!', 'हमें एक छूटी हुई कड़ी मिल गई!')}</h2>
      <p>${solid ? tr('We checked the skills beneath your problem and they held up. The new part is this topic itself, so let’s learn it properly.', 'हमने सवाल के नीचे के कौशल जाँचे और वे ठीक निकले। नया हिस्सा यह विषय ही है, तो इसे ठीक से सीखते हैं।') : tr('Let’s strengthen this skill first. Then your original problem will make more sense.', 'पहले इसे मज़बूत करते हैं। फिर तुम्हारा सवाल आसान लगेगा।')}</p>
      ${btn('lesson', solid ? tr('Learn this topic', 'यह विषय सीखो') : tr('Strengthen this skill', 'इसे मज़बूत करो'), 'main')}</div></div>
      <div class="cols even"><section><h3>${tr('How we know', 'हमें कैसे पता चला')}</h3>
        ${ev.length ? `<ul class="ev">${ev.map(([a, n]) => `<li><b>${tr('Check', 'जाँच')} ${n}.</b> ${rich(L(I.fromRef(a.ref).q))}<br>${rich(U.outcome(a))}</li>`).join('')}</ul>` : ''}
        ${!solid ? `<p>${G.SKILLS[id].needs.length ? tr('The skills beneath it look fine, so the line breaks here.', 'इसके नीचे के कौशल ठीक दिखे, इसलिए कड़ी यहीं टूटती है।') : tr('Nothing sits beneath this one. It is the ground level.', 'इसके नीचे कुछ नहीं है। यह सबसे नीचे की कड़ी है।')} ${E.strength(s, id) === 'strong' ? tr('The evidence is strong.', 'प्रमाण पक्का है।') : tr('This is our best reading, not a certainty.', 'यह हमारा सबसे अच्छा अंदाज़ा है, पक्का निर्णय नहीं।')}</p>` : ''}
        ${okList.length ? `<p><b>${tr('Already strong:', 'पहले से मज़बूत:')}</b> ${okList.map(name).map(esc).join(', ')}${tr('.', '।')}</p>` : ''}
        ${slips.length ? `<p>${tr(`One slip on “${name(slips[0])}”, but you got the next ones right. That looks like carelessness, not a gap.`, `“${name(slips[0])}” में एक चूक हुई, पर अगले सही थे। यह लापरवाही लगती है, कमी नहीं।`)}</p>` : ''}
        ${more.length ? `<p>${tr('We will look at this next:', 'इसके बाद देखेंगे:')} ${more.map(name).map(esc).join(', ')}${tr('.', '।')}</p>` : ''}
        ${!solid ? `<h3>${tr('Why this helps your problem', 'इससे तुम्हारे सवाल में मदद कैसे')}</h3>${U.chain(path)}` : ''}${U.thinking(s, S.why === true)}</section>
        <section><h3>${tr('Your learning gap map', 'तुम्हारा नक्शा')}</h3>${mapBox(j, path)}</section></div>`;
  }

  function lesson(j) {
    const id = j.gap, l = BT.lessons[id], alt = j.page === 4, tabs = [tr('See it', 'देखो'), tr('Example', 'उदाहरण'), tr('Common mistake', 'आम गलती'), tr('Try together', 'साथ में करो')];
    const ex = I.make(id, 2, 7), next = (p, t) => `<div class="bar">${btn('page', t, 'main', `data-v="${p}"`)}</div>`;
    let body = '';
    if (j.page === 0) body = `<div class="cols even"><div><p class="idea">${R(l.idea)}</p><p><b>${tr('In daily life.', 'रोज़मर्रा में।')}</b> ${R(l.real)}</p></div><div class="widget"><p class="try">${R(l.tryIt)}</p><div data-widget="${id}"></div></div></div>${next(1, tr('See a worked example', 'हल किया हुआ उदाहरण देखो'))}`;
    if (j.page === 1) { const n = Math.min(j.shown + 1, ex.steps.length); body = `<h2 class="ask">${rich(L(ex.q))}</h2>${ex.fig ? BT.widgets.figure(ex.fig, tr) : ''}${U.steps(ex, n)}<div class="bar">${n < ex.steps.length ? btn('step', tr('Show the next step', 'अगला चरण दिखाओ'), 'main') : btn('page', tr('See a common mistake', 'आम गलती देखो'), 'main', 'data-v="2"')}</div>`; }
    if (j.page === 2) body = mistake(id, j) + `<div class="bar">${j.shown ? btn('page', tr('Try one together', 'साथ में एक करो'), 'main', 'data-v="3"') : btn('step', tr('What went wrong?', 'गलती कहाँ हुई?'), 'main')}</div>`;
    if (j.page === 3) { const it = guided(j); body = j.after ? `<h2 class="ask">${rich(L(it.q))}</h2>${j.after === 'ok' ? `<p class="cheer">${tr('Yes. That is right.', 'हाँ, बिल्कुल सही।')}</p>` : ''}${U.steps(it)}<div class="bar">${btn('tocheck', tr('Now on my own', 'अब मैं अकेले'), 'main')}</div>` : U.question(it, { act: 'guided', note: S.note, hint: `${j.shown ? U.steps(it, j.shown) : ''}<div class="bar">${j.shown < it.steps.length ? btn('step', j.shown ? tr('Show the next step', 'अगला चरण दिखाओ') : tr('Help me start', 'शुरू करने में मदद करो')) : btn('showdone', tr('Go on', 'आगे बढ़ो'))}</div>` }); }
    if (alt) { const e2 = I.make(id, 1, 11 + j.round); body = `<h2>${tr('Here is another way to see it', 'इसे दूसरे तरीके से देखो')}</h2><div class="cols even"><div><p class="idea">${R(l.alt)}</p><h3>${tr('A simpler example', 'एक आसान उदाहरण')}</h3><p class="ask small">${rich(L(e2.q))}</p>${e2.fig ? BT.widgets.figure(e2.fig, tr) : ''}${U.steps(e2)}</div><div class="widget"><p class="try">${R(l.tryIt)}</p><div data-widget="${id}"></div></div></div><div class="bar">${btn('tocheck', tr('Try the check again', 'फिर से जाँच करो'), 'main')}${j.phase === 'lesson' && j.round > 0 && G.SKILLS[id].needs.length ? btn('deeper', tr('Go one level further down', 'एक स्तर और नीचे चलो')) : ''}</div>`; }
    return `${U.board(id)}<div class="seg tabs" role="group" aria-label="${tr('Lesson parts', 'पाठ के भाग')}">${tabs.map((t, i) => `<button type="button" data-act="page" data-v="${i}" aria-pressed="${j.page === i}">${t}</button>`).join('')}</div>${body}`;
  }
  function mistake(id, j) {
    // Find a question whose typical wrong answer belongs to a known misconception of this skill.
    let it, m; for (let k = 3; k < 30 && !m; k++) { it = I.make(id, 2, k); m = it.misc[0]; if (!m) { it = I.make(id, 1, k); m = it.misc[0]; } }
    if (!m) return `<p class="idea">${R(BT.lessons[id].alt)}</p>`;
    const val = it.type === 'num' ? '$' + I.fs(m.v) + '$' : it.type === 'set' ? m.v.map(v => '$' + I.fs(v) + '$').join(', ') : it.type === 'mcq' ? L(it.opts[m.v]) : '$' + I.pretty(m.v) + '$';
    const okv = it.type === 'mcq' ? L(it.opts[it.ans]) : '$' + I.pretty(I.ansText(it)) + '$';
    return `<h2 class="ask">${rich(L(it.q))}</h2>${it.fig ? BT.widgets.figure(it.fig, tr) : ''}<p>${tr('Many students write this:', 'कई छात्र यह लिखते हैं:')}</p><p class="wrongans">${rich(val)}</p>${j.shown ? `<div class="fix"><p>${U.miscText(m.id)}</p><p>${tr('The right answer is', 'सही उत्तर है')} ${rich(okv)}</p></div>` : ''}`;
  }

  const pips = j => `<p class="pips" aria-label="${tr('Progress', 'प्रगति')}">${Array(E.CHECK.need).fill(0).map((_, i) => `<i class="${i < j.list.filter(Boolean).length ? 'on' : ''}"></i>`).join('')} ${tr(`${j.list.filter(Boolean).length} of ${E.CHECK.need} right`, `${E.CHECK.need} में से ${j.list.filter(Boolean).length} सही`)}</p>`;
  function check(j) {
    if (j.after) { const it = I.fromRef(j.after.ref); return `${pips(j)}<h2 class="ask">${rich(L(it.q))}</h2><p>${tr('You wrote', 'तुमने लिखा')}: <b>${esc(j.after.given)}</b></p>${j.after.misc ? `<div class="fix"><p>${U.miscText(j.after.misc)}</p></div>` : ''}<h3>${tr('How it goes', 'ऐसे हल होता है')}</h3>${U.steps(it)}<div class="bar">${btn('checknext', tr('Next question', 'अगला सवाल'), 'main')}</div>`; }
    return U.question(checkItem(j), { act: 'check', note: S.note, head: `<p class="kick">${tr('On your own', 'अपने दम पर')}: <b>${esc(name(j.gap))}</b></p>${pips(j)}`, dk: true });
  }

  function hints(it, j) {
    const l = BT.lessons[it.skill], n = j.hints, st = Math.max(it.steps.length - 1, 0), parts = [];
    if (n > 0) parts.push(`<li>${R(l.nudge)}</li>`);
    if (n > 1 && it.steps.length > 1) parts.push(`<li><span class="eqn">${M.html(it.steps[0].m)}</span> ${R(it.steps[0].t)}</li>`);
    if (n > 2 && st > 1) it.steps.slice(1, st).forEach(s => parts.push(`<li><span class="eqn">${M.html(s.m)}</span> ${R(s.t)}</li>`));
    const max = it.steps.length > 2 ? 3 : it.steps.length > 1 ? 2 : 1;
    return `${parts.length ? `<ol class="hints">${parts.join('')}</ol>` : ''}<div class="bar">${n < max ? btn('hint', n ? tr('Another hint', 'एक और संकेत') : tr('Give me a hint', 'एक संकेत दो')) : ''}${j.wrong > 1 && j.phase === 'return' && j.diag ? btn('again', tr('Look for what is still missing', 'जो अब भी छूटा है उसे ढूँढो')) : ''}${n >= max && j.wrong > 0 ? btn('working', tr('Show the full working', 'पूरा हल दिखाओ'), 'quiet') : ''}</div>`;
  }
  function back(j) {
    const it = item0(j);
    if (j.back && j.back.shown) return `<h2 class="ask">${rich(L(it.q))}</h2>${U.steps(it)}<div class="bar">${btn('totransfer', tr('Try a similar one myself', 'ऐसा ही एक खुद करूँ'), 'main')}</div>`;
    return U.question(it, { act: 'back', note: S.note, head: `<p class="kick">${tr('Back where you started. Try it on your own first.', 'वहीं वापस, जहाँ से चले थे। पहले खुद कोशिश करो।')}</p>`, hint: hints(it, j) });
  }
  const transferItem = j => fresh(j.topic, 2, 900 + j.tn);
  function transfer(j) {
    const it = transferItem(j);
    if (j.after) return `<h2 class="ask">${rich(L(it.q))}</h2>${j.after.misc ? `<div class="fix"><p>${U.miscText(j.after.misc)}</p></div>` : ''}${U.steps(it)}<div class="bar">${btn('trnext', j.tn >= 2 ? tr('Finish for now', 'अभी के लिए बस') : tr('Try another', 'एक और करो'), 'main')}</div>`;
    return U.question(it, { act: 'transfer', note: S.note, head: `<p class="kick">${tr('A new problem of the same kind, to see that the skill travels with you.', 'उसी तरह का नया सवाल, यह देखने के लिए कि कौशल सच में तुम्हारा हो गया।')}</p>`, hint: hints(it, j) });
  }

  // Before and after, in plain counts. No percentages from two or three questions.
  function beforeAfter(r) {
    const f = r.first, a = f && f.ok ? tr('Solved first time', 'पहली बार में हल') : f && f.stuck ? tr('Stuck', 'अटके') : f ? tr('Not right yet', 'सही नहीं था') : tr('Not tried', 'कोशिश नहीं की');
    const b = f && f.ok ? tr('Solved first time', 'पहली बार में हल') : !r.back ? '–' : r.back.shown ? tr('Seen the full working', 'पूरा हल देखा') : r.back.hints ? tr(`Solved with ${r.back.hints} ${r.back.hints === 1 ? 'hint' : 'hints'}`, `${r.back.hints} संकेत से हल`) : tr('Solved on your own', 'खुद हल किया');
    const row = (n, x, y, ok) => `<tr><th scope="row">${n}</th><td>${x}</td><td class="${ok ? 'good' : ''}">${y}</td></tr>`, of = x => (x ? tr(`${x.right} of ${x.of} right`, `${x.of} में से ${x.right} सही`) : '–');
    return `<table class="ba"><thead><tr><th></th><th>${tr('Before', 'पहले')}</th><th>${tr('After', 'बाद में')}</th></tr></thead><tbody>${r.fixed.map(x => row(esc(name(x.id)), of(x.before), of(x.after), true)).join('')}${row(tr('Your original problem', 'तुम्हारा पहला सवाल'), a, b, !!(r.back && !r.back.shown) || (f && f.ok))}${r.done ? row(tr('A new, similar problem', 'नया, मिलता-जुलता सवाल'), '–', r.done.ok ? (r.done.tries === 1 ? tr('Solved first time', 'पहली बार में हल') : tr(`Solved on try ${r.done.tries}`, `${r.done.tries} कोशिश में हल`)) : tr('Needs more practice', 'और अभ्यास चाहिए'), r.done.ok) : ''}</tbody></table>`;
  }
  function done(j) {
    const s = j.diag; if (s) s.solved = j.done.ok;
    const path = j.fixed.length && s && j.fixed[0].id !== j.topic ? G.path(j.topic, j.fixed[0].id, j.fixed.map(f => f.id)) : [];
    return `<div class="end"><h1 tabindex="-1">${j.done.ok ? tr('Look how far you have come!', 'देखो, तुम कितना आगे आ गए!') : tr('Good work today. You have a clear next step.', 'आज अच्छा काम हुआ। अगला कदम साफ़ है।')}</h1><p>${j.fixed.length && j.fixed[0].id !== j.topic ? tr(`You went back to “${name(j.fixed[0].id)}”, fixed it, and came all the way forward.`, `तुम “${name(j.fixed[0].id)}” तक वापस गए, उसे ठीक किया और फिर पूरा रास्ता आगे आए।`) : tr('You worked through the topic and tested yourself on something new.', 'तुमने विषय पूरा किया और खुद को नए सवाल पर परखा।')}</p></div>
      ${beforeAfter({ first: j.first, fixed: j.fixed, back: j.back, done: j.done })}
      ${s ? `<h3>${tr('Your map now', 'अब तुम्हारा नक्शा')}</h3>${U.map(focus(s, path), id => (id === j.topic ? (j.done.ok ? 'green' : 'amber') : E.colour(s, id)), { topic: j.topic, path, pick: S.pick })}${U.legend()}` : ''}
      <p>${tr('We will ask you about this again in a couple of days, to help it stay.', 'याद पक्की करने के लिए हम कुछ दिन बाद फिर पूछेंगे।')}</p>
      <div class="bar">${btn('home', tr('Try another problem', 'दूसरा सवाल करो'), 'main')}${btn('report', tr('Copy a report for my teacher', 'शिक्षक के लिए रिपोर्ट कॉपी करो'))}${btn('progress', tr('See my progress', 'मेरी प्रगति देखो'))}</div><div class="say" id="say" role="status">${S.note}</div>`;
  }

  /* ---------- Revision ---------- */
  function revise() {
    const r = S.rev, it = I.make(r.id, 2 + (r.list.length ? 1 : 0), r.seed + r.list.length * 3);
    if (r.end !== undefined) return `<div class="wrap"><h1 tabindex="-1">${r.end ? tr('Still strong!', 'अब भी मज़बूत!') : tr('A little rusty. That is normal.', 'थोड़ा भूल गए। यह सामान्य है।')}</h1><p>${r.end ? tr('We will ask again after a longer gap.', 'अब हम ज़्यादा दिन बाद पूछेंगे।') : tr('A short lesson will bring it back.', 'एक छोटे पाठ से फिर याद आ जाएगा।')}</p><div class="bar">${r.end ? '' : btn('practise', tr('Refresh this skill', 'इसे ताज़ा करो'), 'main', `data-id="${r.id}"`)}${ST.due().length ? btn('revise', tr('Next revision', 'अगला दोहराव'), r.end ? 'main' : '', `data-id="${ST.due()[0]}"`) : ''}${btn('home', tr('Home', 'होम'))}</div></div>`;
    return `<div class="wrap">${U.board(r.id, tr('Quick revision', 'जल्दी दोहराव'))}${U.question(it, { act: 'rev', dk: true, note: S.note, head: `<p class="kick">${tr(`Question ${r.list.length + 1} of 2`, `2 में से सवाल ${r.list.length + 1}`)}</p>` })}</div>`;
  }

  /* ---------- Progress ---------- */
  const COL = { ok: 'green', part: 'amber', gap: 'red' };
  const when = t => new Date(t).toLocaleDateString(tr('en-IN', 'hi-IN'), { day: 'numeric', month: 'short' });
  function progress() {
    const d = ST.data, ids = Object.keys(d.skills), by = s => ids.filter(i => d.skills[i].st === s), due = ST.due(), ever = ids.filter(i => d.skills[i].ever);
    if (!ids.length) return `<div class="wrap"><h1 tabindex="-1">${tr('My progress', 'मेरी प्रगति')}</h1><p class="lead">${tr('Your map is empty for now. Solve one problem with BackTrack and it starts to fill in.', 'अभी नक्शा खाली है। BackTrack के साथ एक सवाल करो और यह भरने लगेगा।')}</p>${btn('home', tr('Start with a problem', 'एक सवाल से शुरू करो'), 'main')}<h2>${tr('The full map', 'पूरा नक्शा')}</h2>${bigMap()}</div>`;
    const stat = (n, t) => `<div><b>${n}</b><span>${t}</span></div>`, tags = a => a.map(i => `<button type="button" class="chip" data-act="practise" data-id="${i}">${esc(name(i))}</button>`).join('');
    const rev = due.concat(ids.filter(i => d.skills[i].due && !due.includes(i)).sort((a, b) => d.skills[a].due - d.skills[b].due));
    return `<div class="wrap"><h1 tabindex="-1">${tr('My progress', 'मेरी प्रगति')}</h1>
      <div class="stats">${stat(ids.length, tr('skills checked', 'कौशल जाँचे'))}${stat(ever.length, tr('gaps found', 'कमियाँ मिलीं'))}${stat(ids.filter(i => d.skills[i].fixed && d.skills[i].st === 'ok').length, tr('skills made strong', 'कौशल मज़बूत किए'))}${stat(d.journeys.length, tr('journeys finished', 'यात्राएँ पूरी'))}</div>
      ${rev.length ? `<h2>${tr('Revision', 'दोहराव')}</h2><ul class="rev">${rev.map(i => `<li><b>${esc(name(i))}</b><span>${due.includes(i) ? tr('ready now', 'अभी तैयार') : tr('from ', '') + when(d.skills[i].due) + tr('', ' से')}</span>${due.includes(i) ? btn('revise', tr('Revise', 'दोहराओ'), 'main small', `data-id="${i}"`) : ''}</li>`).join('')}</ul>` : ''}
      ${by('gap').length || by('part').length ? `<h2>${tr('Worth practising next', 'आगे इन पर अभ्यास करो')}</h2><p class="chips">${tags(by('gap').concat(by('part')))}</p>` : ''}
      <h2>${tr('My map', 'मेरा नक्शा')}</h2>${bigMap()}
      <h2>${tr('My journeys', 'मेरी यात्राएँ')}</h2>${d.journeys.length ? d.journeys.map(r => `<details class="jr"><summary><b>${rich(L(I.fromRef(r.ref).q))}</b><small>${when(r.at)}</small></summary>${beforeAfter(r)}</details>`).join('') : `<p>${tr('Finish a journey and it will appear here, with before and after.', 'यात्रा पूरी करो, वह यहाँ पहले और बाद के साथ दिखेगी।')}</p>`}
      <div class="bar">${btn('reportall', tr('Copy a report for my teacher', 'शिक्षक के लिए रिपोर्ट कॉपी करो'))}${S.sure ? btn('wipe', tr('Yes, delete everything', 'हाँ, सब मिटा दो'), 'danger') + btn('nowipe', tr('Keep it', 'रहने दो')) : btn('askwipe', tr('Delete my data', 'मेरा डेटा मिटाओ'), 'quiet')}</div>
      <div class="say" id="say" role="status">${S.note}</div><p class="fine">${tr('Everything is saved only on this device. We never ask for your name or number.', 'सब कुछ केवल इसी डिवाइस पर सुरक्षित है। हम नाम या नंबर कभी नहीं पूछते।')}</p></div>`;
  }
  function bigMap() { const d = ST.data, c = id => (d.skills[id] ? COL[d.skills[id].st] : 'grey'); const mine = Object.keys(d.skills), f = S.mapf || (mine.length ? 'mine' : 'mid'), sets = { mine: ['Checked so far', 'अब तक जाँचे'], mid: ['Up to Class 8', 'कक्षा 8 तक'], sec: ['Class 9 and 10', 'कक्षा 9 और 10'], sen: ['Class 11 and 12', 'कक्षा 11 और 12'], col: ['College', 'कॉलेज'] };
    const inSet = id => { const k = G.SKILLS[id].cls; return f === 'mine' ? d.skills[id] : f === 'mid' ? k <= 8 : f === 'sec' ? k === 9 || k === 10 : f === 'sen' ? k === 11 || k === 12 : k === 13; };
    return `<div class="seg" role="group" aria-label="${tr('Part of the map', 'नक्शे का भाग')}">${Object.keys(sets).map(k => `<button type="button" data-act="mapf" data-v="${k}" aria-pressed="${k === f}">${tr(...sets[k])}</button>`).join('')}</div>` + U.map(G.list.filter(inSet), c, { pick: S.pick }) + U.legend() + (S.pick ? detail(S.pick, c(S.pick)) : `<p class="fine">${tr('Tap any skill to see what stands on it.', 'किसी भी कौशल पर टैप करके देखो उस पर क्या टिका है।')}</p>`); }

  function reportText(rs) {
    const out = [tr('BackTrack report', 'BackTrack रिपोर्ट') + ', ' + new Date().toLocaleDateString(tr('en-IN', 'hi-IN'))], plain = t => t.replace(/\$|\*\*/g, '').replace(/[{}]/g, '');
    rs.forEach(r => {
      out.push('', tr('Problem: ', 'सवाल: ') + plain(L(I.fromRef(r.ref).q)));
      r.fixed.forEach(f => out.push(`- ${name(f.id)} (${U.cls(f.id)}): ` + (f.before ? tr(`before ${f.before.right} of ${f.before.of} right, `, `पहले ${f.before.of} में से ${f.before.right} सही, `) : '') + tr(`after ${f.after.right} of ${f.after.of} right`, `बाद में ${f.after.of} में से ${f.after.right} सही`)));
      out.push('- ' + tr('Original problem: ', 'पहला सवाल: ') + (r.first && r.first.ok ? tr('solved first time', 'पहली बार में हल') : r.back ? (r.back.shown ? tr('saw the full working', 'पूरा हल देखा') : tr(`solved, hints used: ${r.back.hints}`, `हल किया, संकेत: ${r.back.hints}`)) : '-'));
      if (r.done) out.push('- ' + tr('New similar problem: ', 'नया सवाल: ') + (r.done.ok ? tr('solved', 'हल किया') : tr('needs more practice', 'और अभ्यास चाहिए')));
    });
    const gaps = Object.keys(ST.data.skills).filter(i => ST.data.skills[i].st !== 'ok');
    if (gaps.length) out.push('', tr('Still to practise: ', 'अभ्यास बाकी: ') + gaps.map(name).join(', '));
    return out.join('\n');
  }
  function copy(text) {
    const ok = () => { S.note = tr('Copied. Paste it into WhatsApp or anywhere else.', 'कॉपी हो गया। इसे WhatsApp या कहीं भी चिपकाओ।'); draw(true); };
    const no = () => { S.note = `<textarea readonly rows="8" aria-label="${tr('Report', 'रिपोर्ट')}">${esc(text)}</textarea>`; draw(true); };
    try { navigator.clipboard.writeText(text).then(ok, no); } catch (e) { no(); }
  }

  /* ---------- Engine lab: for judges and teachers ---------- */
  function lab() {
    const l = S.lab || (S.lab = labStart('one')), p = l.p, s = l.s, over = s.done, rs = over ? E.roots(s) : [], solid = rs[0] === s.topic, hit = over && (p.gaps.length ? rs.includes(p.gaps[0]) || rs.some(x => p.gaps.includes(x)) : solid), t = S.trial;
    return `<div class="wrap"><h1 tabindex="-1">${tr('Engine lab', 'इंजन लैब')}</h1><p class="lead">${tr('Watch the engine work on pretend students whose gaps we already know. Then see whether it finds them.', 'देखो इंजन ऐसे नकली छात्रों पर कैसे काम करता है जिनकी कमी हमें पहले से पता है। फिर देखो वह उसे ढूँढ पाता है या नहीं।')}</p>
      <div class="profiles">${SIM.PROFILES.map(x => `<button type="button" data-act="profile" data-id="${x.id}" aria-pressed="${x.id === p.id}"><b>${L(x.name)}</b><span>${L(x.about)}</span></button>`).join('')}</div>
      <div class="bar">${over ? btn('profile', tr('Run again', 'फिर से चलाओ'), '', `data-id="${p.id}"`) : btn('simstep', tr('Next question', 'अगला सवाल'), 'main') + btn('simall', tr('Run to the end', 'अंत तक चलाओ'))}</div>
      ${over ? `<p class="verdict ${hit ? 'good' : 'warn'}"><b>${tr('Planted gap:', 'रखी गई कमी:')}</b> ${p.gaps.length ? p.gaps.map(name).map(esc).join(', ') : tr('none', 'कोई नहीं')}. <b>${tr('Engine says:', 'इंजन कहता है:')}</b> ${solid ? tr('foundations are fine, teach the topic itself', 'नींव ठीक है, विषय ही सिखाओ') : rs.map(name).map(esc).join(', ')}. ${tr(`${s.asked.length} questions.`, `${s.asked.length} सवाल।`)} ${E.slips(s).length ? tr(`Treated as a slip: ${name(E.slips(s)[0])}.`, `चूक माना: ${name(E.slips(s)[0])}।`) : ''} ${p.gaps.length > 1 ? tr('The next gap is found after the first one is repaired.', 'पहली कमी ठीक होने के बाद दूसरी मिलती है।') : ''}</p>` : ''}
      <div class="cols even"><section><p class="orig"><span>${tr('Stuck on', 'अटका है')}</span> ${rich(L(P.read(p.src).item.q))}</p>${U.thinking(s, true)}</section><section>${U.map(focus(s, over && !solid ? G.path(s.topic, rs[0], E.gaps(s)) : []), id => E.colour(s, id), { topic: s.topic, path: over && !solid ? G.path(s.topic, rs[0], E.gaps(s)) : [] })}${U.legend()}${more(s)}</section></div>
      <h2>${tr('Try it on many students at once', 'एक साथ कई छात्रों पर आज़माओ')}</h2><p>${tr('Each pretend student has one planted gap. The more they slip and guess, the harder it gets. These are computer simulations. They say nothing about how much real students learn.', 'हर नकली छात्र में एक कमी रखी गई है। जितनी ज़्यादा चूक और तुक्के, उतना मुश्किल। ये कंप्यूटर सिमुलेशन हैं। इनसे असली छात्रों की सीख के बारे में कुछ साबित नहीं होता।')}</p>
      <div class="bar">${[[0, 0, 'Steady', 'स्थिर'], [0.05, 0.05, 'Slips and guesses 5%', 'चूक और तुक्के 5%'], [0.1, 0.1, '10%', '10%'], [0.15, 0.2, 'Slips 15%, guesses 20%', 'चूक 15%, तुक्के 20%']].map((x, i) => btn('trial', tr(x[2], x[3]), '', `data-s="${x[0]}" data-g="${x[1]}"`)).join('')}</div>
      <div role="status">${t === 'busy' ? `<p>${tr('Running…', 'चल रहा है…')}</p>` : t ? `<div class="stats"><div><b>${t.exact} / ${t.n}</b><span>${tr('exact gap found', 'सटीक कमी मिली')}</span></div><div><b>${t.near}</b><span>${tr('one step away on the map', 'नक्शे पर एक कदम दूर')}</span></div><div><b>${(t.questions / t.n).toFixed(1)}</b><span>${tr('questions on average', 'औसत सवाल')}</span></div><div><b>${t.false} / ${t.clean}</b><span>${tr('false alarms with no gap', 'बिना कमी के गलत चेतावनी')}</span></div></div>` : ''}</div>
      <h2>${tr('The rules it follows', 'इसके नियम')}</h2><ul class="rules">${[
        ['Every skill starts at 50% sure. Each answer moves that number using Bayes’ rule.', 'हर कौशल 50% भरोसे से शुरू होता है। हर उत्तर बेज़ के नियम से उसे बदलता है।'],
        ['A right typed answer counts a lot. A right choice from a list, or a right guess, counts less.', 'लिखकर दिया सही उत्तर ज़्यादा गिना जाता है। विकल्प से या अंदाज़े से सही उत्तर कम।'],
        ['A wrong answer that matches a known mistake counts more than an odd one, and it says where to look.', 'जानी-पहचानी गलती वाला उत्तर ज़्यादा गिना जाता है और बताता है कहाँ देखना है।'],
        ['A gap needs two pieces of evidence. One slip is never enough.', 'कमी मानने के लिए दो प्रमाण चाहिए। एक चूक काफ़ी नहीं।'],
        ['A skill is the root gap when it is shaky and everything beneath it is fine.', 'जो कौशल कमज़ोर हो और उसके नीचे सब ठीक हो, वही मूल कमी है।'],
        ['The same answers always give the same diagnosis. Nothing is random.', 'एक जैसे उत्तरों पर हमेशा एक जैसा निष्कर्ष। कुछ भी यादृच्छिक नहीं।']].map(x => `<li>${tr(x[0], x[1])}</li>`).join('')}</ul>
      <h2>${tr('For a live demo', 'लाइव डेमो के लिए')}</h2><p>${tr('Revision normally opens after two days. This makes your repaired skills ready now, so you can show it.', 'दोहराव आमतौर पर दो दिन बाद खुलता है। इससे ठीक किए कौशल अभी तैयार हो जाते हैं, ताकि दिखा सको।')}</p>${btn('duenow', tr('Make my revisions ready now', 'मेरे दोहराव अभी तैयार करो'))}<div class="say" role="status">${S.note}</div></div>`;
  }
  function labStart(id) { const p = SIM.PROFILES.find(x => x.id === id), pr = P.read(p.src); return { p, s: E.start(pr.topic, pr.item, {}, 1), r: M.rng(31) }; }

  /* =====================  Buttons  ===================== */
  function answer(it, raw, then) {                         // shared by every question
    const res = M.check(it, raw);
    if (res.st === 'parse' || res.st === 'form') { S.note = U.gentle(res, it); const v = raw; draw(true); const i = document.getElementById('ans'); if (i) { i.value = v; i.focus(); } return; }
    S.note = ''; then(res, raw);
    if (res.noC && S.j && S.view === 'journey') { S.j.msg = ((S.j.msg || '') + ' ' + tr('In an exam, remember to write + C.', 'परीक्षा में + C लिखना याद रखो।')).trim(); draw(true); }
  }
  const ACT = {
    home: () => go('home'), learn: () => go('home'), progress: () => go('progress'), lab: () => go('lab'), resume: () => go('journey'),
    lang: () => { ST.data.lang = ST.data.lang === 'hi' ? 'en' : 'hi'; ST.save(); S.note = ''; if (S.j) S.j.msg = ''; draw(true); },
    theme: () => { const dark = getComputedStyle(document.documentElement).getPropertyValue('--mode').trim() === 'dark'; ST.data.theme = dark ? 'light' : 'dark'; ST.save(); draw(true); },
    tab: b => { S.tab = b.dataset.v; S.note = ''; draw(true); }, cls: b => { S.cls = b.dataset.v; draw(true); },
    example: b => { ST.data.draft = b.dataset.v; ACT.read(null, b.dataset.v); },
    read: (f, v) => {
      const raw = v || f.querySelector('input').value; ST.data.draft = raw;
      const r = P.read(raw);
      if (!r.ok) { S.note = `<p>${L(r.why)}</p>${r.suggest.length ? `<p>${tr('You can check one of these instead:', 'इनमें से कोई जाँच सकते हो:')}</p>${list(r.suggest)}` : ''}`; return draw(true); }
      ST.data.draft = ''; begin({ src: raw }, r.topic);
    },
    topic: b => begin({ skill: b.dataset.id, level: 2, seed: Math.floor(Date.now() / 1000) % 9999 }, b.dataset.id),
    practise: b => { begin({ skill: b.dataset.id, level: 2, seed: Math.floor(Date.now() / 1000) % 9999 }, b.dataset.id, 'lesson'); },
    node: b => { S.pick = S.pick === b.dataset.id ? null : b.dataset.id; draw(true); const d = document.getElementById('detail'); if (d) d.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); },

    try: (f, v) => answer(item0(S.j), v, res => { const j = S.j; j.first = { ok: res.st === 'right', given: v, misc: res.misc || null }; if (j.first.ok) { j.phase = 'transfer'; j.msg = tr('You already have this one. Let’s make sure with a new problem.', 'यह तो तुम्हें आता है। एक नए सवाल से पक्का करते हैं।'); } else { startFind(res.misc); j.msg = tr('Thanks. That answer gives us a clue. A few quick checks now.', 'शुक्रिया। इस उत्तर से संकेत मिला। अब कुछ छोटी जाँच।'); } draw(); }),
    stuck: () => { const j = S.j; j.first = { ok: false, stuck: true }; S.note = ''; startFind(null); j.msg = tr('No problem. Let’s find out where the line breaks.', 'कोई बात नहीं। देखते हैं कड़ी कहाँ टूटती है।'); draw(); },
    answer: (f, v) => { const s = S.j.diag, it = I.fromRef(s.now.ref), u = document.getElementById('unsure'), un = !!(u && u.checked); answer(it, v, res => { E.answer(s, it, res, { given: v, unsure: un }); S.j.msg = ''; advance(); draw(); }); },
    dontknow: () => {
      const j = S.j; S.note = '';
      if (S.view === 'revise') return revAnswer(false);
      if (j.phase === 'check') { const it = checkItem(j); j.after = { ref: it.ref, given: '–', misc: null }; j.list.push(false); return draw(); }
      const s = j.diag; E.answer(s, I.fromRef(s.now.ref), { st: 'wrong' }, { dk: true }); j.msg = ''; advance(); draw();
    },
    lesson: () => { openLesson(S.j.gap); draw(); },
    page: b => { const j = S.j; j.page = +b.dataset.v; j.shown = 0; j.after = null; j.msg = ''; S.note = ''; draw(); },
    step: () => { S.j.shown++; S.note = ''; draw(true); },
    guided: (f, v) => answer(guided(S.j), v, res => { if (res.st === 'right') { S.j.after = 'ok'; draw(); } else { S.note = res.misc ? U.miscText(res.misc) : tr('Not quite. Use the help below and try again.', 'पूरी तरह नहीं। नीचे की मदद लो और फिर कोशिश करो।'); draw(true); } }),
    showdone: () => { S.j.after = 'seen'; S.note = ''; draw(); },
    tocheck: () => { const j = S.j; j.phase = 'check'; j.list = []; j.after = null; j.k++; j.shown = 0; j.msg = ''; S.note = ''; draw(); },
    check: (f, v) => { const j = S.j, it = checkItem(j); answer(it, v, res => { const ok = res.st === 'right'; j.list.push(ok); j.k++; j.msg = ''; if (!ok) j.after = { ref: it.ref, given: v, misc: res.misc || null }; else if (E.verdict(j.list) === 'pass') fixSkill(); else j.msg = tr('Right. One more like that.', 'सही। ऐसे ही एक और।'); draw(); }); },
    checknext: () => { const j = S.j; j.after = null; j.k++; j.msg = ''; if (E.verdict(j.list) === 'fail') { j.round++; j.list = []; if (j.round > 1) deeper(); else { j.phase = 'lesson'; j.page = 4; j.msg = tr('Let’s look at it from another side.', 'चलो इसे दूसरी तरफ़ से देखते हैं।'); } } draw(); },
    deeper: () => { deeper(); draw(); },
    full: () => { S.full = !S.full; draw(true); },
    mapf: b => { S.mapf = b.dataset.v; S.pick = null; draw(true); },
    hint: () => { S.j.hints++; S.note = ''; draw(true); },
    back: (f, v) => answer(item0(S.j), v, res => { const j = S.j; if (res.st === 'right') { j.back = { hints: j.hints, wrong: j.wrong }; j.phase = 'transfer'; j.after = null; j.hints = 0; j.wrong = 0; j.msg = tr('You solved it! This is the problem you were stuck on.', 'तुमने हल कर लिया! यही वह सवाल है जिस पर अटके थे।'); draw(); } else { j.wrong++; j.lastMisc = res.misc || null; j.msg = ''; S.note = (res.misc ? U.miscText(res.misc) : tr('Not yet. Check each step, or take a hint.', 'अभी नहीं। हर चरण जाँचो या संकेत लो।')); draw(true); } }),
    again: () => { const j = S.j, s = j.diag; s.second = 0; s.ignoreKnown = true; s.done = false; s.limit = s.asked.length + 10; aim(j.lastMisc); S.note = ''; j.wrong = 0; advance(); j.msg = j.phase === 'return' ? tr('Everything beneath it held up. Take a hint and go one step at a time.', 'नीचे सब ठीक निकला। संकेत लो और एक-एक कदम चलो।') : ''; draw(); },
    working: () => { const j = S.j; S.note = ''; if (j.phase === 'transfer') { j.after = { misc: null }; j.hints = 0; j.wrong = 0; } else j.back = { shown: true, hints: j.hints }; draw(); },
    totransfer: () => { const j = S.j; j.phase = 'transfer'; j.after = null; j.hints = 0; j.wrong = 0; j.msg = ''; draw(); },
    transfer: (f, v) => answer(transferItem(S.j), v, res => { const j = S.j; j.msg = ''; if (res.st === 'right') finish(true); else { j.wrong++; if (j.wrong > 1) { j.after = { misc: res.misc || null }; j.hints = 0; j.wrong = 0; } else S.note = res.misc ? U.miscText(res.misc) : tr('Not yet. Have another go, or take a hint.', 'अभी नहीं। फिर कोशिश करो या संकेत लो।'); } draw(j.phase === 'transfer' && !j.after); }),
    trnext: () => { const j = S.j; j.after = null; if (j.tn >= 2) finish(false); else j.tn++; draw(); },

    revise: b => { S.rev = { id: b.dataset.id, list: [], seed: Math.floor(Date.now() / 1000) % 9999 }; S.note = ''; go('revise'); },
    rev: (f, v) => { const r = S.rev; answer(I.make(r.id, 2 + (r.list.length ? 1 : 0), r.seed + r.list.length * 3), v, res => revAnswer(res.st === 'right')); },
    report: () => copy(reportText(ST.data.journeys.slice(0, 1))), reportall: () => copy(reportText(ST.data.journeys.slice(0, 10))),
    askwipe: () => { S.sure = true; draw(true); }, nowipe: () => { S.sure = false; draw(true); }, wipe: () => { ST.clear(); S.j = null; S.sure = false; S.pick = null; draw(); },

    profile: b => { S.lab = labStart(b.dataset.id); draw(true); },
    simstep: () => { SIM.step(S.lab.s, S.lab.p, S.lab.r); draw(true); },
    simall: () => { while (SIM.step(S.lab.s, S.lab.p, S.lab.r)); draw(true); },
    trial: b => { S.trial = 'busy'; draw(true); setTimeout(() => { S.trial = SIM.trial({ slip: +b.dataset.s, guess: +b.dataset.g, each: 2 }); draw(true); }, 30); },
    duenow: () => { ST.dueNow(); const n = ST.due().length; S.note = n ? tr(`${n} ready. Open the home page to revise.`, `${n} तैयार। दोहराने के लिए होम पर जाओ।`) : tr('Finish a journey first, so there is something to revise.', 'पहले एक यात्रा पूरी करो, ताकि दोहराने को कुछ हो।'); draw(true); }
  };
  function revAnswer(ok) { const r = S.rev; r.list.push(ok); if (r.list.length === 2) r.end = ST.revised(r.id, r.list.filter(Boolean).length, 2); draw(); }

  /* =====================  Drawing the page  ===================== */
  const VIEWS = { home, journey, progress, lab, revise };
  function go(v) { S.view = v; S.note = ''; S.pick = null; const hash = v === 'progress' ? '#my-map' : v === 'lab' ? '#engine-lab' : v === 'journey' ? '#journey' : '#home'; if (location.hash !== hash) { try { history.pushState(null, '', hash); } catch (e) { /* fine without it */ } } draw(); }
  function fromHash() { const h = location.hash; S.view = h === '#my-map' ? 'progress' : h === '#engine-lab' ? 'lab' : h === '#journey' && S.j ? 'journey' : 'home'; }

  function draw(stay) {
    const d = ST.data, html = document.documentElement;
    html.lang = d.lang; if (d.theme) html.dataset.theme = d.theme;
    const nav = [['home', 'Learn', 'सीखो'], ['progress', 'My progress', 'मेरी प्रगति'], ['lab', 'Engine lab', 'इंजन लैब']], cur = S.view === 'progress' || S.view === 'lab' ? S.view : 'home';
    document.getElementById('nav').innerHTML = nav.map(n => `<button type="button" data-act="${n[0]}" ${cur === n[0] ? 'aria-current="page"' : ''}>${tr(n[1], n[2])}</button>`).join('');
    document.getElementById('tools').innerHTML = `<button type="button" data-act="lang" lang="${d.lang === 'hi' ? 'en' : 'hi'}">${d.lang === 'hi' ? 'English' : 'हिन्दी'}</button><button type="button" data-act="theme" aria-label="${tr('Switch light or dark', 'हल्का या गहरा रंग')}"><svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><circle cx="10" cy="10" r="7.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 2.5a7.5 7.5 0 0 1 0 15z" fill="currentColor"/></svg></button>`;
    // Only promise offline use when it is really true here.
    const offline = location.protocol === 'file:' || ('serviceWorker' in navigator && navigator.serviceWorker.controller);
    document.getElementById('foot').textContent = (offline ? tr('Works without internet. ', 'बिना इंटरनेट भी चलता है। ') : '') + tr('No login, no payment, no personal details.', 'न लॉगिन, न पैसे, न निजी जानकारी।');
    const y = window.scrollY;
    root.innerHTML = VIEWS[S.view]();
    root.querySelectorAll('[data-widget]').forEach(el => BT.widgets.show(el, BT.lessons[el.dataset.widget].w, tr));
    const th = root.querySelector('.think'); if (th) th.addEventListener('toggle', () => { S.why = th.open; });
    U.drawEdges(root);
    if (stay) window.scrollTo(0, y); else { window.scrollTo(0, 0); const f = root.querySelector('#ans') && window.matchMedia('(hover:hover)').matches ? root.querySelector('#ans') : root.querySelector('[tabindex="-1"]'); if (f) f.focus({ preventScroll: true }); }
    persist();
  }

  document.addEventListener('click', e => {
    const k = e.target.closest('[data-key]');
    if (k) { const i = k.closest('form').querySelector('input'), p = i.selectionStart === null ? i.value.length : i.selectionStart, q = i.selectionEnd === null ? p : i.selectionEnd; i.value = i.value.slice(0, p) + k.dataset.key + i.value.slice(q); i.focus(); i.setSelectionRange(p + k.dataset.key.length, p + k.dataset.key.length); i.dispatchEvent(new Event('input', { bubbles: true })); return; }
    const b = e.target.closest('button[data-act]');
    if (b && ACT[b.dataset.act]) ACT[b.dataset.act](b, b.dataset.v);
  });
  document.addEventListener('submit', e => { const f = e.target.closest('form[data-act]'); if (!f) return; e.preventDefault(); const v = f.querySelector('input').value; ACT[f.dataset.act](f, f.dataset.act === 'read' ? undefined : v); });
  document.addEventListener('input', e => {
    const o = document.getElementById('preview'); if (!o || e.target.type === 'range' || e.target.type === 'checkbox') return;
    if (e.target.id === 'problem') { ST.data.draft = e.target.value; }
    let out = ''; const v = e.target.value;
    const words = v.replace(/sin|cosec|cos|tan|sec|cot|ln|log|sqrt|exp|pi/gi, ''), fun = words !== v || /e\s*\^|π|∫/.test(v);
    if ((/[\/^]/.test(v) || fun) && !/[a-z]{3,}|[\[\]'∫]|d\s*[xy]/i.test(words)) { try { out = v.split('=').map(p => M.html(M.str(fun ? M.parseF(p) : M.parse(p)))).join(' = '); } catch (x) { out = ''; } }
    o.innerHTML = out;
  });
  window.addEventListener('hashchange', () => { fromHash(); draw(); });
  let wide = window.innerWidth; window.addEventListener('resize', () => { if (window.innerWidth !== wide) { wide = window.innerWidth; U.drawEdges(root); } });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => U.drawEdges(root));

  // For the browser tests: the question on screen right now.
  function current() {
    const j = S.j; if (S.view === 'revise') return I.make(S.rev.id, 2 + (S.rev.list.length ? 1 : 0), S.rev.seed + S.rev.list.length * 3);
    return { try: () => item0(j), find: () => I.fromRef(j.diag.now.ref), lesson: () => guided(j), check: () => checkItem(j), return: () => item0(j), transfer: () => transferItem(j) }[j.phase]();
  }
  BT.app = { S, draw, current };
  fromHash(); draw();
})(globalThis.BT = globalThis.BT || {});
