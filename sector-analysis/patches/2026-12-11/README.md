# Patch round of 11 Dec 2026

Cell-level patches of the workbooks delivered on 4 Dec 2026 (Capital Goods, Energy, Telecom). Each
`patch_*.py` edits only the listed cells of the delivered file with `build/xlsx_patch.py`; every other
part of the workbook is copied byte for byte. `write_change_logs.py` writes the change logs here and
runs `build/validate_citations.py` before and after.

| Sector | Cells | Citation check before | after |
|---|---|---|---|
| Capital Goods | 350 (347 PDF paths, BATIC 9M2025 total assets K/M/T) | 347 unresolved paths, 2 pages out of range, 78 repeated sources | 78 repeated sources (not changed) |
| Energy | 32 (filenames, ADES FY2022 pages, 10 manual-check labels, 2 page lists, 1 definition) | 10 missing files, 7 pages out of range, 2 not registered, 2 repeated sources | none |
| Telecom | 188 (14 GO Telecom files registered in Sources) | 14 cited but excluded, 14 repeated sources | 14 repeated sources (not changed) |

The patched workbooks are in `sets/<sector>/output/`. The source data was corrected too
(Energy overrides and review pages, Capital Goods BATIC review row) so a rebuild keeps the fixes.

## Materials (rebuilt, not cell-patched)

Two of the four fixes add content (a year-to-date period column on Overview and a note row under the
sector totals), so the Materials workbook was rebuilt from the pipeline and then compared with the
previous version: `materials_numdiff.py` (numbers and text), then `materials_changes.py` and
`materials_change_log.py` write `2026-12-11_Materials_change_log.xlsx`.

| Change | Cells | Type |
|---|---|---|
| UACC 9M2025 finance income (Data row 5570): manual check now cites the same PDF as column K; note says the zero is the XBRL figure | 2 | Citation |
| Repeated source files in Data column I listed once | 240 | Citation |
| Overview "YTD period" column; East Pipes tag "(6M to Sep)" | 52 | Presentation |
| Totals labelled as sums of listed-company results; SABIC effect next to the 9M profit headline | 6 | Wording |
| Net debt / EBITDA: both floors named in Definitions and How_to_read (formulas unchanged) | 2 | Methodology text |

No number changed. On the sector sheet the new note row shifts rows 38-304 down one row; all 6,444
formulas there match the previous ones after that shift, and the charts' ranges are unchanged.
Citation check: 240 repeated sources before, none after.
