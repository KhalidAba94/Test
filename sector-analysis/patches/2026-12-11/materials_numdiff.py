"""Compare two builds of a workbook: numeric cached values keyed by (sheet, row label, occurrence, column header position)
and text cells as an ordered sequence per sheet (so inserted rows do not count as changes).
Usage: python numdiff.py before.xlsx after.xlsx [out.json]"""
import sys, json, difflib, collections, openpyxl
a, b = sys.argv[1], sys.argv[2]
def load(p):
    wb = openpyxl.load_workbook(p, data_only=True, read_only=True)
    wf = openpyxl.load_workbook(p, read_only=True)
    num, txt, fmt = {}, {}, {}
    for s in wb.sheetnames:
        rows = list(wb[s].iter_rows(values_only=True)); frows = list(wf[s].iter_rows(values_only=True))
        seen = collections.Counter(); n = {}; t = []
        for i, (r, fr) in enumerate(zip(rows, frows), 1):
            lab = next((str(v) for v in r[:3] if isinstance(v, str) and v.strip()), '')
            if s == 'Data' and r and r[0]: lab = str(r[0])
            seen[lab] += 1
            for j, v in enumerate(r):
                if isinstance(v, (int, float)) and not isinstance(v, bool):
                    n[(lab, seen[lab], j)] = v
                if isinstance(v, str) and not (isinstance(fr[j], str) and str(fr[j]).startswith('=')):
                    t.append((i, j, v))
        num[s] = n; txt[s] = t
    return num, txt
na, ta = load(a); nb, tb = load(b)
out = {'sheets_only_before': sorted(set(na) - set(nb)), 'sheets_only_after': sorted(set(nb) - set(na)), 'num': {}, 'text': {}}
for s in sorted(set(na) & set(nb)):
    A, B = na[s], nb[s]
    d = [(k, A.get(k), B.get(k)) for k in set(A) | set(B) if not (k in A and k in B and abs(A[k] - B[k]) <= 1e-9 * max(1, abs(A[k])))]
    if d: out['num'][s] = [(list(map(str, k)), x, y) for k, x, y in sorted(d, key=str)[:40]] + [len(d)]
    sa = [v for _, _, v in ta[s]]; sb = [v for _, _, v in tb[s]]
    ch = []
    for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, sa, sb, autojunk=False).get_opcodes():
        if op != 'equal':
            ch.append({'op': op, 'before': [(ta[s][k][0], ta[s][k][1], ta[s][k][2]) for k in range(i1, i2)],
                       'after': [(tb[s][k][0], tb[s][k][1], tb[s][k][2]) for k in range(j1, j2)]})
    if ch: out['text'][s] = ch
print('sheets only before/after:', out['sheets_only_before'], out['sheets_only_after'])
for s, d in out['num'].items(): print('NUM', s, d[-1], d[:3])
for s, ch in out['text'].items(): print('TEXT', s, len(ch), 'blocks;', sum(len(c['after']) for c in ch), 'cells after')
if len(sys.argv) > 3: json.dump(out, open(sys.argv[3], 'w'), indent=0, default=str, ensure_ascii=False)
