/* ============================================================================
   store.js  -  Saves progress on this phone or computer only.

   No name, phone number, email or login is ever asked for or stored.
   If the browser blocks storage, the app still works; it just forgets on close.
   ========================================================================== */
(function (BT) {
  'use strict';
  const KEY = 'backtrack.v1', DAY = 86400000, GAPS = [2, 7, 21, 60];   // days until each revision
  const blank = () => ({ lang: 'en', theme: '', skills: {}, journeys: [], now: null, draft: '' });
  let data = blank();
  try { data = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* storage blocked or damaged */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* keep going without saving */ } };

  // st: 'ok' shown or repaired, 'part' uncertain, 'gap' found and not yet repaired
  function mark(id, st, info) {
    const o = data.skills[id] || { hist: [] }, was = o.st;
    o.st = st; o.at = Date.now();
    if (st === 'gap') o.ever = true;
    if (info && info.fixed) { o.fixed = true; o.stage = 0; o.due = Date.now() + GAPS[0] * DAY; }
    if (info) o.hist = o.hist.concat([{ at: Date.now(), kind: info.kind, right: info.right, of: info.of }]).slice(-20);
    data.skills[id] = o; save();
    return was;
  }
  function revised(id, right, of) {
    const o = data.skills[id], pass = right === of;
    o.stage = pass ? Math.min((o.stage || 0) + 1, GAPS.length - 1) : 0;
    o.due = Date.now() + (pass ? GAPS[o.stage] : 1) * DAY;
    o.st = pass ? 'ok' : 'part'; o.at = Date.now();
    o.hist = (o.hist || []).concat([{ at: Date.now(), kind: 'revision', right, of }]).slice(-20);
    save(); return pass;
  }
  const due = () => Object.keys(data.skills).filter(id => data.skills[id].due && data.skills[id].due <= Date.now());
  // Skills shown within the last 30 days need not be asked again straight away.
  const known = () => { const k = {}; Object.keys(data.skills).forEach(id => { const o = data.skills[id]; if (o.st === 'ok' && Date.now() - o.at < 30 * DAY) k[id] = true; }); return k; };

  BT.store = { get data() { return data; }, save, mark, revised, due, known, DAY, clear: () => { const l = data.lang, t = data.theme; data = blank(); data.lang = l; data.theme = t; save(); }, dueNow: () => { Object.values(data.skills).forEach(o => { if (o.due) o.due = Date.now() - 1; }); save(); } };
})(globalThis.BT = globalThis.BT || {});
