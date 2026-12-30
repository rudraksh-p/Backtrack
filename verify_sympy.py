"""Re-solves BackTrack's questions with SymPy, a separate maths program.
Run:  node tests/run.js   then   python3 tests/verify_sympy.py     (needs: pip install sympy)"""
import collections, json, pathlib, re, sys
from math import lcm
import sympy as sp
rows = json.loads((pathlib.Path(__file__).parent / 'questions.json').read_text())
x, y, t = sp.symbols('x y t'); s = sp.Symbol('s')
NAMES = {**{k: getattr(sp, k) for k in dir(sp) if not k.startswith('_')}, 'x': x, 'y': y, 't': t, 's': s, 'k': sp.Symbol('k'), 'a1': sp.Symbol('a1'), 'b1': sp.Symbol('b1')}
FUN = {'sin': 'sin', 'cos': 'cos', 'tan': 'tan', 'sec': 'sec', 'cosec': 'csc', 'cot': 'cot', 'ln': 'log', 'log': 'log', 'sqrt': 'sqrt'}
def S(text, imag=False):
    """Reads an answer the way a person writes it: 2x sin(3x), e^(2t), 5/(s - 1)."""
    text = str(text).replace('{', '(').replace('}', ')').replace('÷', '/')
    toks = re.findall(r'\d+(?:\.\d+)?|cosec|sqrt|sin|cos|tan|sec|cot|log|ln|pi|[a-zA-Z]|[-+*/^(),=]', text)
    out, end = [], False
    for k in toks:
        start = k[0].isalnum() or k == '('
        if end and start: out.append('*')
        out.append(FUN.get(k) or ('E' if k == 'e' else 'I' if k == 'i' and imag else '**' if k == '^' else k))
        end = (k[0].isalnum() and k not in FUN) or k == ')'
    return sp.sympify(''.join(out), locals={**{c: sp.Symbol(c) for c in 'abcdfghjklmnopqruvwyz'}, 'x': x, 'y': y, 't': t, 's': s}, rational=True)
def zero(e):
    """Exact where that is quick, otherwise compared at five points to 25 digits."""
    e = sp.sympify(e)
    if not e.free_symbols: return e == 0 or sp.simplify(e) == 0
    if e.is_rational_function(): return sp.simplify(e) == 0
    return all(abs(sp.N(e.subs({v: sp.Rational(7 * i + 3 * j + 5, 11) for j, v in enumerate(sorted(e.free_symbols, key=str))}), 40)) < 1e-25 for i in range(5))
py = lambda c: eval(c, {'__builtins__': {}, 'list': list, 'sum': sum, 'range': range, 'sorted': sorted, 'max': max, 'min': min}, NAMES)
def good(r):
    c, k = r['chk'], r['chk']['k']; v = sp.Symbol(c.get('v', 'x'))
    if r['type'] == 'set':
        a = {sp.nsimplify(S(p)) for p in str(r['ans']).split(',')}
        return a == (set(map(sp.sympify, py(c['s']))) if k == 'py' else set(sp.solve(S(c['s'].split('=')[0]) - S(c['s'].split('=')[1]), v)))
    a = S(r['ans'], imag='I' in c.get('s', '') if k == 'py' else False)
    if k == 'py': return zero(a - sp.sympify(py(c['s'])))
    if k == 'fdiff': return zero(a - sp.diff(py(c['s']), x))
    if k == 'int': return zero(sp.diff(a, x) - py(c['s']))
    if k == 'ode': return zero(sp.diff(a, x) - py(c['f']).subs(y, a) if 'y' in c['f'] else sp.diff(a, x) - py(c['f'])) and zero(a.subs(x, c['x0']) - c['y0'])
    if k == 'ode2': return zero(sp.diff(a, x, 2) + c['b'] * sp.diff(a, x) + c['c'] * a - py(c['rhs'])) and ('y0' not in c or (zero(a.subs(x, 0) - c['y0']) and zero(sp.diff(a, x).subs(x, 0) - c['y1'])))
    if k == 'lap': return zero(a - sp.laplace_transform(py(c['f']).subs(t, T), T, s, noconds=True))
    if k == 'ilap': return zero(sp.laplace_transform(a.subs(t, T), T, s, noconds=True) - py(c['F']))
    want = {'val': lambda: S(c['s']), 'same': lambda: S(c['s']), 'diff': lambda: sp.diff(S(c['s']), v), 'lcm': lambda: lcm(c['a'], c['b']),
            'lim': lambda: sp.limit(S(c['s']), v, c['a']), 'sub': lambda: S(c['s']).subs(v, c['x']),
            'eq': lambda: sp.solve(S(c['s'].split('=')[0]) - S(c['s'].split('=')[1]), v)[0]}[k]()
    return zero(a - want)
T = sp.Symbol('T', positive=True)
bad = n = 0; kinds = collections.Counter()
for r in rows:
    if r['chk']['k'] == 'none': continue
    n += 1; kinds[r['id']] += 1
    try: g = good(r)
    except Exception as e: g = False; print('error', type(e).__name__, e)
    if not g: bad += 1; print('MISMATCH', r)
print(f'{n} questions from {len(kinds) - ("typed" in kinds)} skills re-solved with SymPy, {bad} mismatches'); sys.exit(1 if bad else 0)
