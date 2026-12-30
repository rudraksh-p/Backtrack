"""Presses the less common buttons: practice, hints, full working, revision, report, errors, refresh.
Run:  python3 tests/buttons.py"""
import os, pathlib, sys
URL = (pathlib.Path(__file__).resolve().parent.parent / "index.html").as_uri()
CH = "/usr/bin/google-chrome"
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(**({'executable_path': CH, 'args': ['--no-sandbox']} if os.path.exists(CH) else {}));pg=b.new_page(viewport={'width':1100,'height':900},color_scheme='dark');e=[];pg.on('pageerror',lambda x:e.append(str(x)))
    def ans(v):pg.fill('#ans',v);pg.press('#ans','Enter')
    A=lambda:pg.evaluate("BT.items.ansText(BT.app.current())")
    ph=lambda:pg.evaluate("[BT.app.S.view,BT.app.S.j&&BT.app.S.j.phase]")
    pg.goto(URL + '#my-map')
    pg.click('.node[data-id=mult]');pg.click('#detail [data-act=practise]');print(ph())
    pg.click('[data-act=page][data-v="3"]');pg.click('[data-act=step]');pg.click('[data-act=step]')
    if pg.query_selector('[data-act=step]'):pg.click('[data-act=step]')
    pg.click('[data-act=showdone]');pg.click('[data-act=tocheck]')
    for _ in range(3):ans(A())
    print(ph(),pg.inner_text('.cheer'))
    ans('9999');ans('9998')
    while pg.query_selector('[data-act=hint]'):pg.click('[data-act=hint]')
    pg.click('[data-act=working]');pg.click('[data-act=totransfer]');ans('1');ans('1');print(ph(),pg.query_selector('[data-act=trnext]') is not None);pg.click('[data-act=trnext]');ans(A());print(ph());
    pg.click('[data-act=report]');pg.wait_for_timeout(200);print(pg.inner_text('#say')[:60], '|', (pg.evaluate("document.querySelector('#say textarea')?.value")or'')[:300])
    pg.click('#nav [data-act=lab]');pg.click('[data-act=duenow]');print(pg.inner_text('.say'));pg.click('#nav [data-act=home]');pg.click('[data-act=revise]');ans(A());pg.wait_for_timeout(50);ans(A());print(pg.inner_text('h1'))
    # topic tab, unreadable problem, error suggestions
    pg.click('.bar [data-act=home]');pg.fill('#problem','x^2 - 2 = 0');pg.press('#problem','Enter');print(pg.inner_text('#say').replace('\n',' '));pg.click('#say [data-act=topic]');print(ph());pg.click('[data-act=home]');pg.click('[data-act=resume]');print(ph())
    # refresh in the middle keeps place
    pg.click('[data-act=stuck]');q=pg.inner_text('.ask');pg.reload();print('kept:',q==pg.inner_text('.ask'),ph())
    print('script errors:', e or 'none'); b.close(); sys.exit(1 if e else 0)
