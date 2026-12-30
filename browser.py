"""Plays whole journeys in a real browser, pressing the real buttons.
Run:  python3 tests/browser.py            (needs: pip install playwright, and Chrome)
Each pretend student has planted gaps. A gap counts as closed once its lesson is done."""
import json, os, sys, pathlib
from playwright.sync_api import sync_playwright
HERE = pathlib.Path(__file__).resolve().parent.parent
URL = (HERE / 'index.html').as_uri()
SHOTS = os.environ.get('SHOTS')
CASES = [  # problem, planted gaps, language, width, expected gaps in order (None = no fixed expectation)
    ('x/3 + 1/2 = 5/6', ['lcm'], 'en', 390, ['lcm']),
    ('x/3 + 1/2 = 5/6', ['lcm'], 'hi', 390, ['lcm']),
    ('d/dx 4x^2 + 3/x^2', ['int_add'], 'en', 1200, ['int_add']),
    ('lim x->3 (x^2 - 9)/(x - 3)', ['distribute', 'exp_laws'], 'en', 1200, ['distribute', 'exp_laws']),
    ('x^2 - 5x + 6 = 0', ['factorise'], 'hi', 1200, ['factorise']),
    ('3(x - 2) = 2x + 5', [], 'en', 390, ['eq_multi']),
    ('f(x) = 2x + 3, f(4)', ['mult'], 'en', 390, ['mult']),
    ('eigenvalues of [[4, 1], [2, 3]]', ['int_mul'], 'en', 1200, ['int_mul']),
    ('∫ x e^x dx', ['deriv_trans'], 'en', 390, ['deriv_trans']),
    ('dy/dx = 6 - 2y, y(0) = 5', ['integ_basic'], 'hi', 390, ['integ_basic']),
    ('laplace of t e^(3t)', ['frac_mul'], 'en', 1200, None),
    ('#fourier', ['integ_parts'], 'en', 390, ['integ_parts']),
    ('#eigvec', ['matrix_ops'], 'hi', 1200, ['matrix_ops']),
    ('#cond_prob', ['frac_equiv'], 'en', 390, ['frac_equiv']),
]
NOW = """(gaps) => { const A = BT.app, it = A.current(), I = BT.items, G = BT.graph, open = gaps.filter(g => !(A.S.j && A.S.j.fixed.some(f => f.id === g)));
  const bad = G.below(it.skill).some(x => open.includes(x)), fs = v => typeof v === 'string' ? v : Array.isArray(v) ? v.map(I.fs).join(', ') : typeof v === 'object' ? I.fs(v) : '' + v;
  return { skill: it.skill, type: it.type, bad, right: it.type === 'mcq' ? '' + it.ans : I.ansText(it), wrong: it.misc.length ? fs(it.misc[0].v) : null }; }"""

def play(pg, prob, gaps, lang, width, expect, errs):
    pg.set_viewport_size({'width': width, 'height': 860}); pg.goto('about:blank'); pg.goto(URL); pg.evaluate("(() => { BT.store.clear(); BT.app.S.j = null; BT.store.data.lang = 'en'; BT.app.draw(); })()"); pg.goto('about:blank'); pg.goto(URL + '#home')
    if lang == 'hi': pg.click('[data-act=lang]')
    if prob[0] == '#': pg.evaluate("id => { BT.app.S.tab = 'skill'; BT.app.draw(); }", prob[1:]); pg.evaluate("id => document.querySelector(`[data-act=topic][data-id=${id}]`).click()", prob[1:])
    else: pg.fill('#problem', prob); pg.click('form[data-act=read] button[type=submit]')
    seen, tag = [], f"{lang}{width}-{prob.strip('#')[:4].strip('∫ ')}-{(gaps or ['none'])[0]}"
    def shot(n):
        if SHOTS and n not in seen: seen.append(n); pg.screenshot(path=f'{SHOTS}/{tag}-{n}.png', full_page=True)
    def give(v, kind):
        if kind == 'mcq': pg.click(f'.opts [data-v="{v}"]')
        else: pg.fill('#ans', v); pg.press('#ans', 'Enter')
    for step in range(170):
        st = pg.evaluate("({p: BT.app.S.j.phase, page: BT.app.S.j.page, after: !!BT.app.S.j.after, back: !!(BT.app.S.j.back && BT.app.S.j.back.shown)})"); p = st['p']
        over = pg.evaluate("document.documentElement.scrollWidth - innerWidth")
        if over > 0: errs.append(f'{tag} {p} page {st["page"]}: {over}px too wide')
        if 'undefined' in pg.inner_text('#app') or 'NaN' in pg.inner_text('#app') or '[object' in pg.inner_text('#app'): errs.append(f'{tag} {p}: broken text')
        shot(p + (str(st['page']) if p == 'lesson' else ''))
        if p == 'done': break
        if p == 'try': pg.click('[data-act=stuck]')
        elif p == 'find':
            q = pg.evaluate(NOW, gaps)
            if not q['bad']: give(q['right'], q['type'])
            elif q['wrong']: give(q['wrong'], q['type'])
            else: pg.click('[data-act=dontknow]')
        elif p == 'result': pg.click('.found [data-act=lesson]')
        elif p == 'lesson':
            if st['page'] == 3 and not st['after']: q = pg.evaluate(NOW, gaps); give(q['right'], q['type'])
            else:
                b = pg.query_selector('.bar [data-act=step]') or pg.query_selector('.bar [data-act=page]') or pg.query_selector('.bar [data-act=tocheck]'); b.click()
        elif p in ('check', 'return', 'transfer'):
            q = pg.evaluate(NOW, []); give(q['right'], q['type'])
    r = pg.evaluate("({p: BT.app.S.j.phase, fixed: BT.app.S.j.fixed.map(f => f.id), ok: BT.app.S.j.done && BT.app.S.j.done.ok, n: BT.app.S.j.diag.asked.length})")
    good = r['p'] == 'done' and r['ok'] and (expect is None or r['fixed'] == expect)
    print('PASS' if good else 'FAIL', prob, '| planted', gaps, '| repaired', r['fixed'], '| checks asked', r['n'], '|', lang, width)
    return good

with sync_playwright() as p:
    chrome = '/usr/bin/google-chrome'
    b = p.chromium.launch(**({'executable_path': chrome, 'args': ['--no-sandbox']} if os.path.exists(chrome) else {}))
    pg = b.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append('script error: ' + str(e)))
    ok = all([play(pg, *c, errs) for c in CASES])
    # wrong answers all the way: alternative lesson, then one level further down
    pg.goto('about:blank'); pg.goto(URL); pg.evaluate("(() => { BT.store.clear(); BT.app.S.j = null; BT.store.data.lang = 'en'; BT.app.draw(); })()"); pg.goto('about:blank'); pg.goto(URL + '#home'); pg.click('[data-v=skill]'); pg.evaluate("document.querySelector('[data-act=topic][data-id=frac_add]').click()"); pg.click('[data-act=stuck]')
    trail = []
    for _ in range(60):
        s = pg.evaluate("({p: BT.app.S.j.phase, page: BT.app.S.j.page, g: BT.app.S.j.gap, stack: BT.app.S.j.stack, after: !!BT.app.S.j.after})")
        if s['stack']: trail = s; break
        if s['p'] == 'find': q = pg.evaluate(NOW, ['frac_add']); pg.fill('#ans', q['wrong'] if q['bad'] else q['right']); pg.press('#ans', 'Enter')
        elif s['p'] == 'result': pg.click('.found [data-act=lesson]')
        elif s['p'] == 'lesson': pg.evaluate("document.querySelector('[data-act=tocheck]') ? 0 : (BT.app.S.j.page = 4, BT.app.draw())"); pg.click('[data-act=tocheck]')
        elif s['p'] == 'check': pg.click('[data-act=checknext]') if s['after'] else (pg.fill('#ans', '999'), pg.press('#ans', 'Enter'))
    print('PASS' if trail else 'FAIL', 'repeated wrong answers lead one level down:', trail); ok = ok and bool(trail)
    # every button on the other pages
    pg.goto(URL + '#engine-lab'); pg.reload()
    for i in range(7):
        pg.locator('.profiles button').nth(i).click(); pg.click('[data-act=simstep]'); pg.click('[data-act=simall]')
        v = pg.locator('.verdict'); print('lab:', v.inner_text().replace('\n', ' ')); ok = ok and 'good' in v.get_attribute('class')
        if SHOTS and i == 6: pg.screenshot(path=f'{SHOTS}/lab.png', full_page=True)
    pg.locator('[data-act=trial]').nth(1).click(); pg.wait_for_selector('.stats', timeout=60000)
    pg.click('[data-act=duenow]'); pg.click('#nav [data-act=progress]'); pg.locator('.node').first.click(); pg.click('[data-act=mapf][data-v=col]'); pg.locator('.node').nth(4).click()
    if SHOTS: pg.screenshot(path=f'{SHOTS}/progress.png', full_page=True)
    pg.click('[data-act=askwipe]') if pg.query_selector('[data-act=askwipe]') else None
    print('problems found:', errs or 'none'); b.close(); sys.exit(0 if ok and not errs else 1)
