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
