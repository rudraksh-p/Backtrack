/* ============================================================================
   engine.js  -  The diagnostic engine. This is the heart of BackTrack.

   IDEA
     For every skill we keep p = how sure we are that the student has it (0 to 1).
     After each answer p is updated with Bayes' rule:

        right:  p(1 - slip) / [ p(1 - slip) + (1 - p) guess ]
        wrong:  p slip      / [ p slip      + (1 - p)(1 - guess) ]

       slip  = chance that someone who knows it still answers wrong
       guess = chance that someone who does not know it still answers right

   THE SEARCH
     Start at the topic the student is stuck on and look at the skills under it.
       skill shown      -> everything beneath it is taken as fine, skip it
       plain wrong      -> ask the same skill again: slip or real gap?
       known wrong idea
       or "don't know"  -> step down to the skills beneath it
       wrong again, further down -> keep stepping down, confirm at the bottom
     A skill is called a gap only after two pieces of evidence.
     The ROOT GAP is a shaky skill whose own foundations are all fine.

   Nothing here is random. The same answers always give the same diagnosis.
   ========================================================================== */
(function (BT) {
  'use strict';
  const G = BT.graph, I = BT.items;

  const RULES = {
    start: 0.5,          // no idea yet
    underWrong: 0.4,     // a skill beneath one that went wrong
    pointed: 0.3,        // a skill that a known mistake points at
    green: 0.85,         // at or above: understood
    slip: 0.10, slipNear: 0.25, slipMisc: 0.04, slipDontKnow: 0.03,
    guessTyped: 0.05, guessUnsure: 0.35,
    perSkill: 3,         // most questions on one skill in one diagnosis
    maxQuestions: 16,
    secondLook: 3        // extra checks when nothing looks wrong
  };

  function start(topic, item, known, seed) {
    return { topic, item: item.ref, probes: item.probes || {}, pointer: null, known: known || {}, sk: {}, asked: [], second: 0, seed: seed || 1, done: false, limit: RULES.maxQuestions, fixed: [] };
  }
  const rec = (s, id) => s.sk[id] || { p: s.known[id] ? 0.9 : RULES.start, right: 0, wrong: 0, n: 0 };

  /* ---------- What do we think about a skill right now? ---------- */
  function status(s, id) {
    const k = s.sk[id];
    if (!k || !k.n) return implied(s, id) ? 'implied' : s.known[id] && !s.ignoreKnown ? 'known' : 'grey';
    if (k.p >= RULES.green) return 'green';
    if (k.wrong >= 2 && k.p < 0.5) return 'red';
    if (k.n >= RULES.perSkill) return k.p < 0.5 ? 'red' : 'amber';
    return 'open';                                        // needs another question
  }
  // A skill counts as "taken as fine" if something that stands on it was shown.
  const implied = (s, id) => Object.keys(s.sk).some(u => u !== id && s.sk[u].n && s.sk[u].p >= RULES.green && G.below(u).includes(id));
  const fine = st => st === 'green' || st === 'implied' || st === 'known';

  // Does the last answer on this skill suggest looking underneath?
  const goDown = k => k.last && (k.last.misc || k.last.dk);

  // Skills under `id`, best guess first. A known mistake moves its skill to the front.
  // Once the pointed-at skill has been shown to be fine, the clue is used up.
  function clue(s, id) { const p = id === s.topic ? s.pointer : (s.sk[id] || {}).point; return p && !fine(status(s, p)) ? p : null; }
  function needsInOrder(s, id) {
    const point = clue(s, id);
    const hits = n => point && (n.id === point || G.below(n.id).includes(point));
    // Finish a trail that has already gone wrong before opening a new one.
    const all = G.SKILLS[id].needs, list = all.filter(n => shaky(s, n.id)).concat(all.filter(n => !shaky(s, n.id)));
    return point ? list.filter(hits).concat(list.filter(n => !hits(n))) : list;
  }
  const shaky = (s, id) => { const st = status(s, id); return st === 'red' || st === 'amber' || st === 'open'; };
  const shakyBelow = (s, id) => G.below(id).filter(x => x !== id && shaky(s, x));

  /* ---------- Choose the next question ---------- */
  function walk(s, parent) {
    const point = clue(s, parent);
    for (const n of needsInOrder(s, parent)) {
      let st = status(s, n.id); const k = s.sk[n.id];
      if (st === 'known' && parent !== s.topic) st = 'grey';   // remembered from before, but something above it failed: ask again
      if (fine(st)) continue;
      // Already standing on a confirmed gap: judging it now would be unfair.
      // It is checked again after the gap is repaired.
      if (st !== 'red' && G.below(n.id).some(x => x !== n.id && status(s, x) === 'red')) continue;
      if (st === 'grey') {
        const pointed = point && (n.id === point || G.below(n.id).includes(point));
        return { id: n.id, why: pointed ? 'pointed' : 'needed', parent };
      }
      if (st === 'open') {
        // Below a skill that already went wrong, a wrong answer is no surprise, so step down at once.
        const expected = !k.last.ok && parent !== s.topic && shaky(s, parent);
        if (goDown(k) || expected) {
          const deeper = walk(s, n.id);
          if (deeper) return deeper;
          if (shakyBelow(s, n.id).length) continue;       // explained by a gap further down
          return { id: n.id, why: 'confirm', parent };
        }
        return { id: n.id, why: k.last.ok ? 'weak' : 'slip', parent };
      }
      const deeper = walk(s, n.id);                       // red or amber: look underneath
      if (deeper) return deeper;
    }
    return null;
  }

  function next(s) {
    if (s.done) return null;
    let c = s.asked.length < s.limit ? walk(s, s.topic) : null;
    // The student is stuck, yet everything looks fine. Something must have been a
    // lucky answer (or was remembered from before), so check once more.
    if (!c && s.asked.length < s.limit && s.second < RULES.secondLook && !gaps(s).length) {
      const again = G.SKILLS[s.topic].needs.find(n => { const k = s.sk[n.id]; return !k || k.n < 2; });
      if (again) { s.second++; c = { id: again.id, why: 'second', parent: s.topic }; }
    }
    if (!c) { s.done = true; return null; }
    const k = s.sk[c.id], n = k ? k.n : 0;
    const level = k && goDown(k) ? 1 : 2;                 // an easier one after "don't know"
    const params = n === 0 ? s.probes[c.id] : undefined;  // first check uses the student's own numbers
    // skip any question that repeats one already asked
    let seed = s.seed + s.asked.length * 17, item = I.make(c.id, level, seed, params);
    for (let g = 1; g < 60 && s.asked.some(a => a.q === item.q.en); g++) item = I.make(c.id, g < 40 ? level : 3 - level, seed + g * 5);
    s.now = { skill: c.id, why: c.why, parent: c.parent, ref: item.ref, own: !!params };
    return Object.assign({ item }, s.now);
  }

  /* ---------- Take an answer into account ----------
     res: { st:'right'|'wrong', misc, near }   extra: { dk, unsure, given }   */
  function answer(s, item, res, extra) {
    extra = extra || {};
    const id = item.skill, ok = res.st === 'right' && !extra.dk, was = status(s, id), k = Object.assign({}, rec(s, id));
    if (!k.n && !s.known[id]) {
      const parent = s.now && s.now.parent, why = s.now && s.now.why;
      if (why === 'pointed') k.p = RULES.pointed;
      else if (parent && parent !== s.topic) k.p = RULES.underWrong;
    }
    const before = k.p;
    const guess = item.type === 'mcq' ? 1 / item.opts.length : extra.unsure ? RULES.guessUnsure : RULES.guessTyped;
    const slip = extra.dk ? RULES.slipDontKnow : res.misc ? RULES.slipMisc : res.near ? RULES.slipNear : RULES.slip;
    k.p = ok ? before * (1 - slip) / (before * (1 - slip) + (1 - before) * guess) : before * slip / (before * slip + (1 - before) * (1 - guess));
    k.n++; if (ok) k.right++; else k.wrong++;
    k.last = { ok, misc: ok ? null : res.misc || null, dk: !!extra.dk };
    if (k.last.misc && I.MISC[k.last.misc].to && I.MISC[k.last.misc].to !== id) k.point = I.MISC[k.last.misc].to;
    s.sk[id] = k;
    s.asked.push({ skill: id, ref: item.ref, q: item.q.en, given: extra.dk ? null : extra.given, ok, misc: k.last.misc, dk: !!extra.dk, unsure: !!extra.unsure, why: s.now && s.now.why, parent: s.now && s.now.parent, own: s.now && s.now.own, before, after: k.p, was, now: status(s, id) });
    s.now = null;
    return s.asked[s.asked.length - 1];
  }

  /* ---------- Read the result ---------- */
  const gaps = s => Object.keys(s.sk).filter(id => s.sk[id].n && shaky(s, id)).sort((a, b) => G.depth(a) - G.depth(b));
  // Root gaps: shaky skills with nothing shaky underneath them.
  function roots(s) {
    const r = gaps(s).filter(id => !shakyBelow(s, id).length);
    return r.length ? r : [s.topic];                      // foundations fine: the topic itself is the new thing
  }
  // Colour for the map.
  function colour(s, id) {
    if (id === s.topic) return s.solved ? 'green' : gaps(s).length || !s.done ? 'grey' : 'amber';
    const st = status(s, id);
    if (st === 'green') return 'green';
    if (st === 'red') return 'red';
    if (st === 'amber') return 'amber';
    if (st === 'open') return s.done && !shakyBelow(s, id).length && s.sk[id].wrong ? 'red' : 'amber';
    return 'grey';
  }
  // Skills that had one wrong answer but were then shown to be fine.
  const slips = s => Object.keys(s.sk).filter(id => s.sk[id].wrong && s.sk[id].p >= RULES.green);
  const strength = (s, id) => { const k = s.sk[id]; return !k ? 'none' : k.wrong >= 2 && k.p < 0.1 ? 'strong' : 'likely'; };

  /* ---------- After a gap is repaired ----------
     Mark it as shown, forget what we thought about the shaky skills standing on
     it, and let the search continue. If those skills now go well, the student
     is ready for the original problem. If not, the next gap is found.        */
  function repaired(s, id) {
    gaps(s).forEach(x => { if (x !== id && G.below(x).includes(id)) delete s.sk[x]; });
    s.sk[id] = { p: 0.97, right: RULES.perSkill, wrong: 0, n: RULES.perSkill, last: { ok: true } };
    s.fixed.push(id); s.pointer = null;
    s.second = RULES.secondLook;                          // no need for the "lucky answer" round now
    s.limit = s.asked.length + 10; s.done = false;
  }

  /* ---------- Has a skill been repaired? ----------
     Three right answers, the last one harder, with at most one wrong.        */
  const CHECK = { need: 3, allow: 1, levels: [2, 2, 3, 3] };
  function verdict(list) {
    const right = list.filter(x => x).length, wrong = list.length - right;
    return right >= CHECK.need ? 'pass' : wrong > CHECK.allow ? 'fail' : 'more';
  }

  BT.engine = { RULES, CHECK, start, next, answer, repaired, status, implied, gaps, roots, colour, slips, strength, verdict, fine };
})(globalThis.BT = globalThis.BT || {});
