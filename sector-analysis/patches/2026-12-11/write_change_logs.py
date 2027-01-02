import os
import sys, json, csv, zipfile, collections, io, contextlib, shutil
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'build'))
from patch_changelog import write_changelog
import validate_citations as vc
W = os.environ.get('SA_WORK', '.')   # scratch folder with archive/, ocr_cache/ and patch/ (delivered *_dec4.xlsx copies)
P = W + '/patch'; OUT = P + '/deliver'
DATE = '2026-12-11'

def parts_changed(a, b):
    za, zb = zipfile.ZipFile(a), zipfile.ZipFile(b)
    assert za.namelist() == zb.namelist()
    return [n for n in za.namelist() if za.read(n) != zb.read(n)]

def issues(x, arch):
    with contextlib.redirect_stdout(io.StringIO()):
        iss = vc.main(x, arch)
    return iss, collections.Counter(i[3] for i in iss)

def fmt(c):
    return ', '.join(f'{k.replace("_", " ")} {v}' for k, v in sorted(c.items())) or 'none'

def build(key, sector, src, patched, arch, log, title_extra, readme_extra, extra_sheets):
    out_x = f'{OUT}/{DATE}_{sector.replace(" ", "_")}_sector_analysis.xlsx'
    out_l = f'{OUT}/{DATE}_{sector.replace(" ", "_")}_change_log.xlsx'
    shutil.copyfile(patched, out_x)
    b_iss, b = issues(src, arch); a_iss, a = issues(out_x, arch)
    pc = parts_changed(src, out_x)
    by_type = collections.Counter(c['type'] for c in log)
    readme = [
        ('What this is', f'Patch of the {sector} workbook delivered on 4 Dec 2026 ({src_names[key]}). Only the cells listed on "Change log" were edited, directly in the file; '
                         'every other part of the workbook (figures, formulas, cached values, charts, comments, formatting) is byte-for-byte as delivered.'),
        ('Patched file', out_x.split('/')[-1]),
        ('Cells changed', f'{len(log)} cells: ' + '; '.join(f'{t} {n}' for t, n in by_type.items())),
        ('Workbook parts changed', ', '.join(pc) + ' (sheet XML only; all other parts identical)'),
        ('Citation check before', f'{fmt(b)}'),
        ('Citation check after', f'{fmt(a)}'),
        ('How the citation check works', 'Every archive filename in the Data sheet (columns I, K, P and file names inside the notes and checks) must exist in the Drive archive; every cited page must be '
                                         'within the PDF\'s page count; every cited file must be registered as used in Sources, with the PDF\'s page count. '
                                         '"Repeated source" means the same file is listed twice in one column-I cell of a calculated row.'),
    ] + readme_extra
    write_changelog(out_l, f'{sector}: change log for the {DATE} patch' + title_extra, readme, log, extra_sheets)
    print(key, out_x.split('/')[-1], len(log), 'cells;', 'before', dict(b), 'after', dict(a), 'parts', pc)
    return a_iss

src_names = {'cg': '2026-12-04_Capital_Goods_sector_analysis.xlsx', 'en': '2026-12-04_Energy_sector_analysis.xlsx', 'tel': '2026-12-04_Telecom_sector_analysis.xlsx'}

# ---------------- Capital Goods
log = json.load(open(P + '/out/cg_log.json'))
f120 = json.load(open(P + '/out/../cg_120_formulas.json'))
s68 = list(csv.DictReader(open(P + '/cg_68_status_changes.csv')))
iss = issues(P + '/out/cg_patched.xlsx', W + '/archive/CapitalGoods')[0]
dups = [(i[1], i[2], i[4]) for i in iss if i[3] == 'duplicate_source']
extra = [
 ('Review - 120 formulas', 'NOT CHANGED in this patch. A rebuild of the current pipeline would change these 120 net debt / EBITDA formulas (6 on each of the 18 company sheets, 12 on the sector sheet): '
  'it adds the "below 1% of the same period\'s revenue" floor introduced after 4 Dec (Energy/Banks round). In this workbook no ratio is affected: every cell shows the same value under both formulas '
  '(checked by recalculation of the rebuild: 0 cached-value differences). The Dec 4 Definitions and How_to_read text describe the formulas as delivered (SAR 10m floor only), so they are consistent.',
  ['Sheet', 'Cell', 'Row', 'Value shown (unchanged)', 'Formula as delivered (kept)', 'Formula in a rebuild (not applied)'],
  [(r['sheet'], r['cell'], r['row_label'], r['shown'], r['dec4'], r['rebuild']) for r in f120]),
 ('Review - 68 classifications', 'NOT CHANGED in this patch. A rebuild would change the full-trace classification in column S ("how traced to the PDF") for these 68 Data rows, with no change to any value, '
  'page cited in column M or manual check (column T). Cause: on 4 Dec the trace searched the PDF auto-matched to the XBRL source (often the 2026 Q3 filing) and labelled values found only in the '
  'original 2025 Q3 interim as "later_filing"; the rebuild searches the PDF cited in column K. 10 of the 68 rows are in the three path-fixed companies (Bawan, Electrical Industries, Raoom).',
  ['Data row', 'Fact', 'PDF checked (Dec 4)', 'PDF checked (after path fix)', 'Pages (Dec 4)', 'Pages (rebuild)', 'Column S (Dec 4, kept)', 'Column S (rebuild)', 'Manual check (unchanged)'],
  [(int(r['data_row']), r['fact_id'], r['pdf_checked_dec4'], r['pdf_checked_fixed'], r['pages_dec4'], r['pages_rebuild'], r['trace_dec4'], r['trace_rebuild'], r['manual_check']) for r in s68]),
 ('Not changed - repeated sources', 'NOT CHANGED (outside the requested scope: figures, formulas and labels kept as delivered). In these calculated rows a file appears twice in column I '
  'because two inputs share it. Cosmetic only; fixed in the pipeline for future builds.', ['Data row', 'Column', 'Detail'], dups),
]
build('cg', 'Capital Goods', P + '/cg_dec4.xlsx', P + '/out/cg_patched.xlsx', W + '/archive/CapitalGoods', log, '', [
 ('BATIC 9M2025 total assets (Data row 1466)', 'Now cites the 2026 Q3 XBRL comparative (section 300200, row 81: SAR 832,334,498 = 832.3345m) with the 2026 Q3 PDF restatement note 20 (p.26) for context: '
  '836,643,456 printed in the 2025 Q3 interim (p.4) less the 4,308,958 equity restatement = 832,334,498. The old check cited p.26 of the 24-page 2025 Q3 interim, which has no p.26. '
  'The p.23 restated segment table totals 832,334,346 (SAR 152 lower), so it is not cited. Column L (manual_confirmed) and S kept.'),
 ('For review', 'See "Review - 120 formulas" and "Review - 68 classifications": changes a rebuild would make that are NOT applied here, listed separately as requested.'),
], extra)

# ---------------- Energy
log = json.load(open(P + '/out/en_log.json'))
build('en', 'Energy', P + '/en_dec4.xlsx', P + '/out/en_patched.xlsx', W + '/archive/Energy', log, '', [
 ('Groups', '1) Citation filenames (SARCO FY2022 annual filed 21 Mar 2024, not 24 Mar; ADES FY2024 annual PDF filed 4 Mar 2025, not 18 Mar, including every column-I reference). '
            '2) Repeated XBRL file in column I of ADES FY2022 EBITDA rows. 3) ADES FY2022 pages: cash p.61, borrowings p.45, lease liabilities p.43 (the PDF has 61 pages; "62" did not exist). '
            '4) Manual-check labels: 10 rows said "wrong_item_or_period" or "different_value" although the value shown is the PDF figure the reviewer found; the reviewer had judged the earlier '
            '(XBRL) value, since corrected. Row 27 now states that both interim PDFs show 3,997,459 on p.5. Two of these rows also list both pages that show the figure. '
            '5) Documentation (separate from citations): Definitions row 44 now states the 1%-of-revenue floor that the formulas and How_to_read already apply. No formula or value changed.'),
 ('Not changed', 'Banks has three rows with the same label issue (1180-9M2025-CFO, 1180-9M2026-CFO, 1030-9M2026-CFO: value now equals the PDF, label still says different_value); '
                 'not reissued, as agreed. The pipeline now writes these labels correctly in future builds.'),
], [])

# ---------------- Telecom
log = json.load(open(P + '/out/tel_log.json'))
import openpyxl, re
S = list(openpyxl.load_workbook(P + '/out/tel_patched.xlsx', read_only=True)['Sources'].iter_rows(values_only=True))
other = [(i, r[3], r[18], r[19]) for i, r in enumerate(S, 1) if i > 5 and str(r[2]) == '7040' and r[18] == 'excluded']
iss = issues(P + '/out/tel_patched.xlsx', W + '/archive/Telecom')[0]
dups = [(i[1], i[2], i[4]) for i in iss if i[3] == 'duplicate_source']
files = sorted({c['fact'] for c in log})
build('tel', 'Telecom', P + '/tel_dec4.xlsx', P + '/out/tel_patched.xlsx', W + '/archive/Telecom', log, '', [
 ('GO Telecom sources', f'{len(files)} GO Telecom files cited in Data were registered as "excluded: unrecognised filename pattern" (the Dec 4 register could not read the periodEnd/FYE names '
  'of a March year-end; fixed in the pipeline since). Now registered like every other file: the 6 PDFs you listed (status used-with-flag, i.e. used, with the flag noting scanned pages; '
  'page counts 45, 48, 59, 55, 28 and 30) and the 8 XBRL files also cited in Data (status used). The period labels keep the 6M wording used in Data '
  '(e.g. "2025 Q2 (6M to Sep 2025)"); annuals read "year to Mar". Company name and period end were confirmed in the text, or from the OCR of the page images for the four fully scanned PDFs.'),
 ('Not changed', f'{len(other)} other GO Telecom files not cited anywhere in the workbook keep their Dec 4 status (excluded); see "Not changed - other GO files". '
                 f'{len(dups)} repeated sources in column I are listed on "Not changed - repeated sources".'),
], [
 ('Not changed - other GO files', 'NOT CHANGED: GO Telecom files in the archive that no figure cites. They keep the Dec 4 status and reason; a rebuild would register them as used.',
  ['Sources row', 'File', 'Status', 'Reason'], other),
 ('Not changed - repeated sources', 'NOT CHANGED: a file listed twice in column I of a calculated row (cosmetic; fixed in the pipeline for future builds).', ['Data row', 'Column', 'Detail'], dups),
])
