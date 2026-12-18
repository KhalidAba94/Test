# Writes the Materials change log and the dated workbook copy. Run after materials_changes.py.
import sys, json, os, shutil
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
sys.path.insert(0, os.path.join(ROOT, 'build'))
from patch_changelog import write_changelog
import openpyxl
W = os.environ.get('SA_WORK', '.')
OUT = os.path.join(ROOT, 'sets', 'materials', 'output', 'Materials_Sector_Analysis.xlsx')
rows = json.load(open(W + '/materials/mat_changes.json'))   # from materials_changes.py
data = openpyxl.load_workbook(OUT, read_only=True)['Data']
fid = {i: r[0] for i, r in enumerate(data.iter_rows(values_only=True), 1)}
for r in rows:
    if r['sheet'] == 'Data':
        r['fact'] = fid[int(''.join(ch for ch in r['cell'].split(',')[0] if ch.isdigit()))]
    if r['fact'] == '3005-9M2025-FIN_INC':
        r['evidence'] = ('3005_UACC/2025_Q3_filed2025-11-10.xls, section 300400, row 118 "Finance income" = 0 in every period column; '
                         '3005_UACC/2025_Q3_filed2025-11-09.pdf p.5 and 3005_UACC/2026_Q3_filed2026-11-11.pdf p.5: no finance-income line '
                         '(finance costs and other income only).')
    if r['sheet'] == 'Overview' and r['cell'].startswith('P'):
        r['fact'] = r['new'] if r['cell'] == 'P5' else ''
readme = [
    ('Workbook', 'Materials sector analysis, 49 companies. Previous version: the Materials workbook sent in this round (Materials_Sector_Analysis.xlsx). '
                 'This version: 2026-12-11_Materials_sector_analysis.xlsx.'),
    ('How it was produced', 'Rebuilt from the pipeline rather than edited cell by cell, because two fixes add content (a period column on Overview and a note row on the sector sheet). '
                            'Every cell was then compared with the previous version; the Change log sheet lists every text cell that differs.'),
    ('Numbers', 'No number changed: 0 differences across all numeric cells of all 60 sheets. '
                'On Materials_Sector, the new note in row 38 moves rows 38-304 down one row; all 6,444 formulas there are identical apart from that one-row shift, '
                'and the two charts point to the same ranges. No other sheet has a changed formula.'),
    ('1. Citations (separate from the methodology text)',
     'Data row 5570 (Umm Al-Qura Cement, 9M2025 finance income = 0): the manual check cited the 2026 Q3 PDF (p.5,7) while column K cites the 2025 Q3 PDF. '
     'Both now point to the 2025 Q3 interim, p.5. The note in column R says the zero is the company\'s own XBRL figure (2025 Q3 file, section 300400, row 118, tagged 0 in every period), '
     'not an assumption, and that neither PDF prints a separate finance-income line. '
     'Also: 240 calculated figures listed the same source file twice in column I (once per input); each file is now listed once (no value or page changed).'),
    ('2. Overview year-to-date labels',
     'New column P, "YTD period of the 9M 2026 columns": East Pipes "6M to Sep" and Al Yamamah Steel "9M to Jun", each marked "not in the sector\'s 9M totals"; Nama "none (no 2026 filing)"; all others "9M to Sep". '
     'East Pipes\' number-format tag on columns M-O now reads "(6M to Sep)" (was "(6M)"); Al Yamamah\'s already read "(9M to Jun)". Both stay out of the Jan-Sep sector totals, as before.'),
    ('3. Sector totals and the SABIC effect',
     'The headline now reads: 9M 2026 attributable profit +44.3% on the same 46 companies (SAR 5,332m to 7,692m), but -21.2% excluding SABIC (45 companies, SAR 10,173m to 8,012m); '
     'SABIC\'s loss narrowed from SAR 4,841m to SAR 320m. Totals are labelled as sums of listed-company results, not consolidated sector figures (subtitle, section 1 title, a note under section 1, How_to_read and the Overview note). '
     'The note says SABIC\'s three listed subsidiaries (SABIC Agri-Nutrients, Yansab, Saudi Kayan) are counted both within SABIC and on their own: SAR 27.1bn of FY2025 revenue '
     '(13,076.9 + 5,601.2 + 8,458.8 = 27,136.9), 11.3% of the gross sum of SAR 239,442.8m. Block 2 (ex-SABIC) is kept and described as a view without the largest company, not a consolidation adjustment.'),
    ('4. Leverage floor (methodology text only)',
     'The net debt / EBITDA formulas already apply two floors: n.m. when annualised EBITDA is below SAR 10m (or negative), or when EBITDA is below 1% of the same period\'s revenue '
     '(sector rows: summed EBITDA below 1% of summed revenue). Definitions G42 and How_to_read A14 named only the first; both now name both. No formula or value changed.'),
    ('Checks run',
     'Numeric and text comparison with the previous version (above). Citation validator on Data and Sources (archive filenames resolve, pages within each PDF\'s page count, '
     'no repeated sources): before 240 repeated sources, now none (18,885 path citations, 594 distinct files). Narrative references: 2,628 checked, 0 unresolved. '
     'Workbook recalculated with no formula errors (17,733 formulas). Review status unchanged: 0 figures left to review.'),
    ('Other sectors', 'The same leverage-floor text is now in every sector\'s definitions for future builds. The workbooks already delivered for Capital Goods, Telecom, Transportation, '
                      'Utilities and Commercial & Professional Services apply only the SAR 10m floor and their text says so, so they are consistent as they stand; Energy applies and documents both.'),
]
order = ['Citation (UACC 9M2025 finance income)', 'Citation (repeated source in column I removed)', 'Presentation (YTD period labels)',
         'Wording (sector totals and the SABIC effect)', 'Documentation (leverage floor)']
os.makedirs(W + '/patch/deliver', exist_ok=True)
log = W + '/patch/deliver/2026-12-11_Materials_change_log.xlsx'
write_changelog(log, 'Materials sector analysis: change log, 11 Dec 2026', readme, rows)
shutil.copy(OUT, W + '/patch/deliver/2026-12-11_Materials_sector_analysis.xlsx')
shutil.copy(log, os.path.join(ROOT, 'patches', '2026-12-11', '2026-12-11_Materials_change_log.xlsx'))
print(len(rows), 'rows')
