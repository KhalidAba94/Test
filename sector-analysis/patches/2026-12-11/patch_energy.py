import os
import sys, json, openpyxl
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'build'))
from xlsx_patch import patch
W = os.environ.get('SA_WORK', '.')   # scratch folder with archive/, ocr_cache/ and patch/ (delivered *_dec4.xlsx copies)
SRC = W + '/patch/en_dec4.xlsx'
wb = openpyxl.load_workbook(SRC, read_only=True)
D = list(wb['Data'].iter_rows(values_only=True))
DEF = list(wb['Definitions'].iter_rows(values_only=True))
C = {c: i for i, c in enumerate('ABCDEFGHIJKLMNOPQRSTU')}
edits, log = [], []

def ed(row, col, new, typ, why, ev, fact=None, sheet='Data'):
    old = (D if sheet == 'Data' else DEF)[row - 1][C[col]]
    if fact:
        assert D[row - 1][0] == fact, (row, D[row - 1][0], fact)
    assert old != new, (row, col)
    edits.append((sheet, f'{col}{row}', new))
    log.append(dict(sheet=sheet, cell=f'{col}{row}', type=typ, fact=fact or '', old=old, new=new, why=why, evidence=ev))

# A. filenames that do not exist in the archive
SAR_BAD, SAR_OK = '2030_SARCO/2023_Annual_filed2024-03-24.pdf', '2030_SARCO/2023_Annual_filed2024-03-21.pdf'
ADE_BAD, ADE_OK = '2382_ADES/2024_Annual_filed2025-03-18.pdf', '2382_ADES/2024_Annual_filed2025-03-04.pdf'
for col in 'IK':
    ed(76, col, SAR_OK, 'Citation filename', 'Cited file does not exist in the archive (filing date typed as 24 Mar); the FY2023 annual PDF is filed 21 Mar 2024.',
       'Archive 2030_SARCO/2023_Annual_filed2024-03-21.pdf (31 pages) p.8: "Company\'s share from results of investment in associate ... (124,784)" for 2022.', '2030-FY2022-SHARE_JV')
for r, f in [(701, '2382-FY2023-EBITDA_C'), (702, '2382-FY2023-EBITDA_U'), (707, '2382-FY2023-IMPAIR_CF'), (726, '2382-FY2024-EBITDA_C'), (727, '2382-FY2024-EBITDA_U'), (732, '2382-FY2024-IMPAIR_CF')]:
    cols = 'IK' if r in (707, 732) else 'I'
    for col in cols:
        old = D[r - 1][C[col]]
        assert ADE_BAD in old
        ed(r, col, old.replace(ADE_BAD, ADE_OK), 'Citation filename',
           'Cited PDF does not exist: the FY2024 annual PDF is filed 4 Mar 2025 (18 Mar 2025 is the date of the XBRL .xls).',
           'Archive 2382_ADES/2024_Annual_filed2025-03-04.pdf (73 pages) p.12 cash-flow statement: impairment of investment in a joint venture (6,815) for 2024 and 5,024 for 2023; reversal for impairment of property and equipment (38,913).', f)
# B. repeated source in column I of calculated rows
for r, f in [(675, '2382-FY2022-EBITDA_C'), (676, '2382-FY2022-EBITDA_U')]:
    parts = D[r - 1][C['I']].split(' | ')
    new = ' | '.join(dict.fromkeys(parts))
    ed(r, 'I', new, 'Repeated source in column I', 'The XBRL file 2382_ADES/2023_Annual_filed2024-04-13.xls was listed twice (once per input of the calculation).', 'Same list of files with the repeat removed.', f)
# C. ADES FY2022 balance-sheet pages (2023 annual PDF has 61 pages; "62" did not exist)
PDF = '2023_Annual_filed2024-03-07.pdf'
ed(671, 'M', '61', 'Citation page (ADES FY2022)', 'Page 62 does not exist (61-page PDF); cash is on p.61.', 'p.61: "Bank balances and cash ... 190,828,971" (31 Dec 2022 column).', '2382-FY2022-CASH')
ed(671, 'T', f'confirmed (p.61 of {PDF})', 'Citation page (ADES FY2022)', 'Manual-check page corrected to p.61.', 'p.61: 190,828,971.', '2382-FY2022-CASH')
ed(674, 'J', 'PDF p.45', 'Citation page (ADES FY2022)', 'Borrowings cited to p.61,62; p.62 does not exist. The total is on p.45.', 'p.45 borrowings note: "Acquired as part of reorganisation under common control (Note 1) 10,547,485,897" (= 9,575,406,029 + 972,079,868 on the p.61 statement).', '2382-FY2022-DEBT')
ed(674, 'M', '45', 'Citation page (ADES FY2022)', 'As above.', 'p.45: 10,547,485,897.', '2382-FY2022-DEBT')
ed(674, 'T', f'confirmed (p.45 of {PDF})', 'Citation page (ADES FY2022)', 'As above.', 'p.45: 10,547,485,897.', '2382-FY2022-DEBT')
ed(683, 'M', '43', 'Citation page (ADES FY2022)', 'Lease liabilities cited to p.61,62; p.62 does not exist. The amount is on p.43.', 'p.43 lease note: "Acquired as part of reorganisation under common control (Note 1) 376,687,736".', '2382-FY2022-LEASE_LIAB')
ed(683, 'T', f'confirmed (p.43 of {PDF})', 'Citation page (ADES FY2022)', 'As above.', 'p.43: 376,687,736.', '2382-FY2022-LEASE_LIAB')
# D. manual-check labels that judged the earlier value, not the PDF value now shown
TAIL = 'earlier value {} corrected to the PDF after review'
lab = [
 (27, '2030-9M2025-SHARE_JV', 'confirmed (p.5 of 2025_Q3_filed2025-11-13.pdf, the original interim, and p.5 of 2026_Q3_filed2026-11-18.pdf, the comparative cited in column K: 3,997,459 on both); ' + TAIL.format(-9.1201),
  'Both interim PDFs print the amount on p.5.', '2025 Q3 p.5 and 2026 Q3 p.5 both show share of results of associates 3,997,459 for 9M 2025. The review label judged the XBRL subtotal -9.1201.'),
 (52, '2030-9M2026-SHARE_JV', 'confirmed (p.5 of 2026_Q3_filed2026-11-18.pdf); ' + TAIL.format(-15.7978), None, '2026 Q3 p.5: share of results of associates 4,114,902.'),
 (76, '2030-FY2022-SHARE_JV', 'confirmed (p.8 of 2023_Annual_filed2024-03-21.pdf); ' + TAIL.format(34.3542), None, 'FY2023 annual p.8: (124,784) for 2022.'),
 (94, '2030-FY2023-SHARE_JV', 'confirmed (p.8 of 2024_Annual_filed2025-04-09.pdf); ' + TAIL.format(15.5991), None, 'FY2024 annual p.8: 236,855 for 2023.'),
 (100, '2030-FY2024-DA_CF', 'confirmed (p.10 of 2025_Annual_filed2026-04-02.pdf: 21,213 + 21,398 + 99,070 = 141,681; total also on p.30); ' + TAIL.format(0.0426), None, 'FY2025 annual p.10 cash flow (2024 column) and p.30 note: depreciation and amortisation 141,681.'),
 (112, '2030-FY2024-SHARE_JV', 'confirmed (p.8 of 2025_Annual_filed2026-04-02.pdf); ' + TAIL.format(-33.3477), None, 'FY2025 annual p.8: 1,968,105 for 2024.'),
 (131, '2030-FY2025-SHARE_JV', 'confirmed (p.8 of 2025_Annual_filed2026-04-02.pdf); ' + TAIL.format(-41.946), None, 'FY2025 annual p.8: 5,290,919.'),
 (552, '2381-FY2023-IMPAIR_CF', 'confirmed (p.12 of 2024_Annual_filed2025-03-12.pdf; also the note on p.38); ' + TAIL.format(0), None, 'FY2024 annual p.12 cash flow: impairment on assets held for sale 8,272,443 for 2023; p.38 note (8,272,443).'),
 (707, '2382-FY2023-IMPAIR_CF', 'confirmed (p.12 of 2024_Annual_filed2025-03-04.pdf); ' + TAIL.format(0), None, 'FY2024 annual p.12: 5,024 (SAR 000) for 2023.'),
 (732, '2382-FY2024-IMPAIR_CF', 'confirmed (p.12 of 2024_Annual_filed2025-03-04.pdf); ' + TAIL.format(-45.728), None, 'FY2024 annual p.12: (6,815) + (38,913) = (45,728) SAR 000.'),
]
for r, f, new, why, ev in lab:
    ed(r, 'T', new, 'Manual-check label', why or 'The reviewer judged the earlier value; the value now shown was corrected to the PDF line they identified, so the check confirms it.', ev, f)
ed(100, 'M', '10,30', 'Manual-check label', 'Pages listed 30 only while column J and the check cite p.10; both pages show the figure.', 'p.10 components; p.30 total 141,681.', '2030-FY2024-DA_CF')
ed(552, 'M', '12,38', 'Manual-check label', 'Pages listed 38 only while column J and the check cite p.12; both pages show the figure.', 'p.12 cash flow 8,272,443; p.38 note (8,272,443).', '2381-FY2023-IMPAIR_CF')
# E. documentation (separate from citations): the Definitions line now states both floors used by the formulas
assert DEF[43][0] == 'ND_EBITDA'
ed(44, 'G', "Net debt at period end ÷ EBITDA (calculated); 9M and short-year EBITDA annualised. n.m. when annualised EBITDA is negative or below SAR 10m, "
   "or when EBITDA is below 1% of the same period's revenue (sector rows: summed EBITDA below 1% of summed revenue).",
   'Documentation (leverage floor)', 'Definitions mentioned only the SAR 10m floor; the formulas and How_to_read also apply the 1%-of-revenue floor. Text only: no formula or value changes.',
   'Company formulas: OR(EBITDA_ann<10, AND(N(REV)>0, EBITDA<0.01*N(REV))); sector formula: OR(den<10, SUMPRODUCT(EBITDA)<0.01*SUMPRODUCT(REV)). How_to_read row 14 already states both.', None, 'Definitions')
done = patch(SRC, W + '/patch/out/en_patched.xlsx', edits)
print(len(edits), 'edits;', len(done), 'applied;', sum(1 for d in done if d[2] == '(absent)'), 'inserted')
json.dump(log, open(W + '/patch/out/en_log.json', 'w'), indent=0, ensure_ascii=False)
