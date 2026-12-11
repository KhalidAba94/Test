# Materials change log, 11 Dec 2026. Run from sector-analysis/ with SA_WORK set to the work folder that holds
# materials/numdiff_dec11.json (from materials_numdiff.py: previous workbook vs the rebuilt one).
import sys, json, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'build'))
from patch_changelog import write_changelog
from openpyxl.utils import get_column_letter as L
W = os.environ.get('SA_WORK', '.')
d = json.load(open(W + '/materials/numdiff_dec11.json'))
def kind(sheet, txt):
    t = txt or ''
    if sheet == 'Data': return 'Citation (UACC 9M2025 finance income)'
    if '1% of' in t and ('EBITDA' in t): return 'Documentation (leverage floor)'
    if sheet == 'Overview' and ('to Sep' in t or 'to Jun' in t or 'no 2026 filing' in t or 'YTD period' in t): return 'Presentation (YTD period labels)'
    return 'Wording (sector totals and the SABIC effect)'
why = {'Citation (repeated source in column I removed)': 'A calculated figure listed the same source file twice in column I (once per input); each file is now listed once. No value changed.',
       'Citation (UACC 9M2025 finance income)': 'The check cited the 2026 Q3 PDF while column K cites the 2025 Q3 PDF; both now point to the 2025 Q3 interim p.5, and the note says the zero is the company\'s own XBRL tag, not an assumption.',
       'Documentation (leverage floor)': 'The formulas apply both floors (annualised EBITDA below SAR 10m, or EBITDA below 1% of the same period\'s revenue); the text named only the first. Text only: no formula or value changed.',
       'Presentation (YTD period labels)': 'East Pipes (6M to Sep) and Al Yamamah Steel (9M to Jun) labelled next to their year-to-date figures; both stay out of the Jan-Sep sector totals.',
       'Wording (sector totals and the SABIC effect)': 'Totals labelled as sums of listed-company results, not consolidated figures; the three listed SABIC subsidiaries (SAR 27.1bn, 11.3% of FY2025 gross revenue) are counted twice; the 9M profit headline shows the ex-SABIC change.'}
rows = []
def add(s, cells_b, cells_a):
    new = '\n'.join(v for _, _, v in cells_a); old = '\n'.join(v for _, _, v in cells_b)
    ref = cells_a or cells_b
    cell = ', '.join(f'{L(j + 1)}{i}' for i, j, _ in ref)
    k = kind(s, new or old)
    if s == 'Data' and ref and all(j == 8 for _, j, _ in ref):
        k = 'Citation (repeated source in column I removed)'
    rows.append(dict(sheet=s, cell=cell[:60], fact='', type=k, old=old, new=new, why=why[k], evidence=''))
for s, blocks in d['text'].items():
    for b in blocks:
        if b['op'] == 'replace' and len(b['before']) == len(b['after']):
            for x, y in zip(b['before'], b['after']):
                add(s, [x], [y])
        else:
            add(s, b['before'], b['after'])
rows.append(dict(sheet='Overview', cell='M13, N13, O13', fact='East Pipes', type='Presentation (YTD period labels)', old='number format tag " (6M)"', new='number format tag " (6M to Sep)"', why=why['Presentation (YTD period labels)'], evidence='Al Yamamah Steel (row 11) already showed " (9M to Jun)".'))
order = ['Citation (UACC 9M2025 finance income)', 'Citation (repeated source in column I removed)', 'Presentation (YTD period labels)', 'Wording (sector totals and the SABIC effect)', 'Documentation (leverage floor)']
rows.sort(key=lambda r: (order.index(r['type']), r['sheet']))
json.dump(rows, open(W + '/materials/mat_changes.json', 'w'), indent=0, ensure_ascii=False)
print(len(rows)); import collections; print(collections.Counter(r['type'] for r in rows))
