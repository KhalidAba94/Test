"""Read company facts from the 22 final sector workbooks.
Usage: python3 facts.py <folder that holds the sector folders> <deck.json with names and sectors> <fact.json> <tabs folder>
fact.json: F[ticker][period][metric] in SAR m, names, sec. Metrics come from the Data and Derived sheets, and EBITDA without one-offs from the Analytical sheet where a workbook has one.
tabs folder: one JSON per workbook with its sector sheets.
"""
import openpyxl, json, sys, glob, os, collections
from concurrent.futures import ProcessPoolExecutor
ROOT, DECK, OUT, TABS = sys.argv[1:5]
def read(k):
    f = [x for x in glob.glob(os.path.join(ROOT, k, 'output', '*_Sector_Analysis.xlsx'))]
    assert len(f) == 1, (k, f)
    wb = openpyxl.load_workbook(f[0], read_only=True, data_only=True); F = {}; empty = 0
    json.dump({n: [list(r) for r in wb[n].iter_rows(values_only=True)] for n in wb.sheetnames if n.endswith(('_Sector', '_Group'))}, open(os.path.join(TABS, k + '.json'), 'w'), default=str)
    for n in ('Data', 'Derived', 'Analytical'):
        if n not in wb.sheetnames: continue
        h = None
        for r in wb[n].iter_rows(values_only=True):
            if h is None:
                if r and r[0] == 'fact_id': h = {x: i for i, x in enumerate(r) if x}
                continue
            if not r or r[0] is None: continue
            t, p, m, v = (r[h[x]] for x in ('ticker', 'period', 'metric_code', 'value_sar_m'))
            if n == 'Analytical' and m != 'EBITDA_U': continue
            if isinstance(v, (int, float)): F.setdefault(str(t), {}).setdefault(str(p), {}).setdefault(m, v)
            elif v is not None: empty += 1
    return k, F, empty
if __name__ == '__main__':
    os.makedirs(TABS, exist_ok=True); d = json.load(open(DECK)); N = {}; S = {}
    for r in d['co']['rows']: N[r['t']] = r['n']; S[r['t']] = r['s']
    F = {}
    with ProcessPoolExecutor(4) as ex:
        for k, f, e in ex.map(read, sorted(set(S.values()))):
            F.update({t: x for t, x in f.items() if t in S}); print(k, len(f), 'companies', 'text values skipped:' if e else '', e or '')
    print('missing', [t for t in S if t not in F]); json.dump({'F': F, 'names': N, 'sec': S}, open(OUT, 'w'))
