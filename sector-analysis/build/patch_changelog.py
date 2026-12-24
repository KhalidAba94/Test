"""Write the change log that goes with a patched workbook (one .xlsx per patch).

    from patch_changelog import write_changelog
    write_changelog(out_path, title, readme_rows, changes, extra_sheets)

readme_rows  : list of (label, text) pairs for the "Read me" sheet
changes      : list of dicts with keys sheet, cell, fact, type, old, new, why, evidence (as written by the patch scripts)
extra_sheets : list of (sheet_name, intro_text, headers, rows) for items reviewed but not changed, or listed for review
"""
from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter

HEAD = Font(bold=True, color="FFFFFF")
FILL = PatternFill("solid", fgColor="1F3864")
WRAP = Alignment(wrap_text=True, vertical="top")


def _table(ws, start_row, headers, rows, widths):
    for j, h in enumerate(headers, 1):
        c = ws.cell(row=start_row, column=j, value=h)
        c.font, c.fill, c.alignment = HEAD, FILL, WRAP
    for i, r in enumerate(rows, start_row + 1):
        for j, v in enumerate(r, 1):
            if isinstance(v, str) and v.startswith("="):
                v = "'" + v   # show formulas as text
            ws.cell(row=i, column=j, value=v).alignment = WRAP
    for j, w in enumerate(widths, 1):
        ws.column_dimensions[get_column_letter(j)].width = w
    ws.freeze_panes = ws.cell(row=start_row + 1, column=1)
    ws.auto_filter.ref = f"A{start_row}:{get_column_letter(len(headers))}{start_row + max(len(rows), 1)}"


def write_changelog(out_path, title, readme_rows, changes, extra_sheets=()):
    wb = Workbook()
    ws = wb.active
    ws.title = "Read me"
    ws["A1"] = title
    ws["A1"].font = Font(bold=True, size=14)
    for i, (k, v) in enumerate(readme_rows, 3):
        ws.cell(row=i, column=1, value=k).font = Font(bold=True)
        ws.cell(row=i, column=1).alignment = WRAP
        ws.cell(row=i, column=2, value=v).alignment = WRAP
    ws.column_dimensions["A"].width = 28
    ws.column_dimensions["B"].width = 120

    cl = wb.create_sheet("Change log")
    rows = [(n, c["sheet"], c["cell"], c.get("fact", ""), c["type"], c["new"], c["old"], c["why"], c["evidence"])
            for n, c in enumerate(changes, 1)]
    _table(cl, 1, ["#", "Sheet", "Cell", "Fact / file", "Change type", "New value", "Previous value", "Why", "Source / evidence"],
           rows, [5, 12, 8, 30, 26, 60, 60, 60, 70])

    for name, intro, headers, rws in extra_sheets:
        es = wb.create_sheet(name[:31])
        es["A1"] = intro
        es["A1"].alignment = WRAP
        es.merge_cells(start_row=1, start_column=1, end_row=1, end_column=max(len(headers), 2))
        es.row_dimensions[1].height = 75
        _table(es, 3, headers, rws, [max(10, min(70, max([len(str(h))] + [len(str(r[j])) for r in rws[:200]]) + 2))
                                     for j, h in enumerate(headers)])
    wb.save(out_path)
    return out_path
