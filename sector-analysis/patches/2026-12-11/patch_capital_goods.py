import os
import sys, json, openpyxl
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'build'))
from xlsx_patch import patch
W = os.environ.get('SA_WORK', '.')   # scratch folder with archive/, ocr_cache/ and patch/ (delivered *_dec4.xlsx copies)
a = openpyxl.load_workbook(W + '/patch/cg_dec4.xlsx', read_only=True)['Data']
# the rebuilt workbook with complete PDF paths (commit b4573ff): git show b4573ff:./sets/capitalgoods/output/CapitalGoods_Sector_Analysis.xlsx > $SA_WORK/patch/cg_b4573ff.xlsx
b = openpyxl.load_workbook(W + '/patch/cg_b4573ff.xlsx', read_only=True)['Data']
A = list(a.iter_rows(min_row=1, values_only=True)); B = list(b.iter_rows(min_row=1, values_only=True))
edits, log = [], []
for i, (x, y) in enumerate(zip(A, B), 1):
    if i > 5 and x[10] != y[10]:
        assert x[0] == y[0] and x[10].startswith('CapitalGoods/') and y[10].split('/')[0].split('_')[0] == x[2]
        edits.append(('Data', f'K{i}', y[10]))
        log.append(dict(sheet='Data', cell=f'K{i}', type='Citation path', fact=x[0], old=x[10], new=y[10],
                        why='PDF named without its company folder; folder restored (file and page unchanged).',
                        evidence=f'File exists in the archive at {y[10]}; the page in column M is unchanged.'))
r = 1466
assert A[r - 1][0] == '4110-9M2025-TA'
bat = {
 'K': ('4110_BATIC/2026_Q3_filed2026-11-12.pdf', 'PDF checked: the restating filing, not the original interim'),
 'M': ('26', 'Page in the 2026 Q3 PDF: note 20, restatement of the 30 Sep 2025 comparatives (context for the XBRL figure)'),
 'T': ("confirmed against the 2026 Q3 XBRL comparative (section 300200, row 81: 832,334,498). The 2026 Q3 PDF does not reprint the "
       "30 Sep 2025 balance sheet; its restatement note 20 (p.26) reduces equity at that date by 4,308,958, and the 836,643,456 "
       "originally printed (2025 Q3 interim p.4) less 4,308,958 = 832,334,498.",
       'Manual check rewritten: the old text cited p.26 of the 24-page 2025 Q3 interim'),
}
col = {'K': 10, 'M': 12, 'T': 19}
for c, (v, why) in bat.items():
    edits.append(('Data', f'{c}{r}', v))
    log.append(dict(sheet='Data', cell=f'{c}{r}', type='Citation (BATIC 9M2025 total assets)', fact='4110-9M2025-TA', old=A[r - 1][col[c]], new=v, why=why,
                    evidence='2025 Q3 interim (24 pages) prints 836,643,456 on p.4 and has no p.26; 2026 Q3 XBRL (2026_Q3_filed2026-11-11.xls) section 300200 row 81 = 832,334,498; 2026 Q3 PDF (27 pages) p.26 note 20: equity at 30 Sep 2025 -4,308,958; 836,643,456 - 4,308,958 = 832,334,498. (The p.23 restated segment table totals 832,334,346, SAR 152 lower, so it is not cited.)'))
done = patch(W + '/patch/cg_dec4.xlsx', W + '/patch/out/cg_patched.xlsx', edits)
print(len(edits), 'edits;', len(done), 'applied;', sum(1 for d in done if d[2] == '(absent)'), 'inserted')
json.dump(log, open(W + '/patch/out/cg_log.json', 'w'), indent=0)
