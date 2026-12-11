import os
import sys, json, csv, re, openpyxl
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'build'))
from xlsx_patch import patch
W = os.environ.get('SA_WORK', '.')   # scratch folder with archive/, ocr_cache/ and patch/ (delivered *_dec4.xlsx copies)
SRC = W + '/patch/tel_dec4.xlsx'
wb = openpyxl.load_workbook(SRC, read_only=True)
S = list(wb['Sources'].iter_rows(values_only=True)); D = list(wb['Data'].iter_rows(values_only=True))
hdr = list(S[4]); assert hdr[18] == 'status' and hdr[15] == 'pages'
reg = {r['source_id']: r for r in csv.DictReader(open(W + '/patch/telroot/data/telecom/sources.csv', encoding='utf-8'))}
assert list(next(iter(reg.values())).keys()) == hdr
cited = set()
for r in D[5:]:
    for col in (8, 10, 15):
        cited.update(re.findall(r'7040_GO_TELECOM/[^ |;,]+\.(?:pdf|xls)', str(r[col] or '')))
MONTHS = 'January February March April May June July August September October November December'.split()
MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split()
edits, log = [], []
for i, row in enumerate(S, 1):
    sid = row[0]
    if i <= 5 or not str(sid).startswith('7040_') or sid not in cited:
        continue
    assert row[18] == 'excluded'
    new = dict(reg[sid])
    m = re.match(r'(\d{4})_(Annual|Q[1-3])_periodEnd(\d{4})-(\d{2})-\d{2}_', row[3])
    y, lab, ey, em = m.group(1), m.group(2), m.group(3), int(m.group(4))
    new['period_label_in_name'] = (f'{y} Annual (year to {MON[em-1]} {ey})' if lab == 'Annual'
                                   else f'{y} {lab} ({int(lab[1]) * 3}M to {MON[em-1]} {ey})')
    kind = 'PDF' if sid.endswith('.pdf') else 'XBRL .xls'
    if kind == 'PDF' and not new['name_found_in_text']:   # fully scanned: check the OCR text of pages 1-4 instead
        import os
        d = f"{W}/ocr_cache/Telecom__7040_GO_TELECOM__{row[3]}"
        txt = ' '.join(open(f'{d}/{p}.txt', encoding='utf-8').read() for p in range(1, 5) if os.path.exists(f'{d}/{p}.txt'))
        full = MONTHS[em - 1]
        dd = 31 if em == 3 else 30
        new['name_found_in_text'] = 'yes (page images, OCR)' if re.search(r'etihad (atheeb|go) telecom', txt, re.I) else 'NO'
        new['period_end_found_in_text'] = 'yes (page images, OCR)' if re.search(rf'({dd} {full} {ey}|{full} {dd}, {ey})', txt, re.I) else 'NO'
        new['checks_done'] = new['checks_done'] + '; name and period end read from the OCR text of pages 1-4 (no text layer)'
    for j, h in enumerate(hdr):
        if j < 4:
            continue
        v = new[h] if new[h] != '' else None
        if v != row[j]:
            edits.append(('Sources', f'{chr(65 + j)}{i}', v))
            log.append(dict(sheet='Sources', cell=f'{chr(65 + j)}{i}', type=f'Source register (GO Telecom {kind})', fact=sid, old=row[j], new=v,
                            why=('Cited in Data but registered as excluded ("unrecognised filename pattern": the Dec 4 register did not read the '
                                 'periodEnd/FYE names of a March year-end). Registered as for every other file; the label keeps the 6M year-to-date wording used in Data.'),
                            evidence=('pdfinfo page count; company name and period-end date found in the PDF text or page images' if kind == 'PDF'
                                      else 'entity, symbol, period, assurance, currency and rounding read from the XBRL filing-information block')))
done = patch(SRC, W + '/patch/out/tel_patched.xlsx', edits)
print(len(edits), 'edits;', len(done), 'applied;', sum(1 for d in done if d[2] == '(absent)'), 'inserted;', len({l['fact'] for l in log}), 'files')
json.dump(log, open(W + '/patch/out/tel_log.json', 'w'), indent=0, ensure_ascii=False)
