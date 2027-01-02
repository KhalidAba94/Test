"""sheet_check.py finds a sheet that is named in the text or was in the previous version, but is not in the workbook."""
import os
import sys

import openpyxl

sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "build"))
import sheet_check  # noqa: E402


def book(path, sheets, text):
    wb = openpyxl.Workbook()
    c = wb.active
    c.title = "Contents"
    for i, n in enumerate(sheets, start=1):
        wb.create_sheet(n)
        c.cell(row=i, column=1, value=n).hyperlink = f"#'{n}'!A1"
    wb[sheets[0]]["A1"] = text
    wb.save(path)
    return str(path)


def test_complete_workbook_has_no_remarks(tmp_path):
    p = book(tmp_path / "a.xlsx", ["Overview", "Market_context"], "Rates are on the Market_context sheet. Source: 4084/Published_statements.pdf")
    assert sheet_check.check(p, p) == []


def test_lost_sheet_is_reported(tmp_path):
    text = "Rates are on the Market_context sheet."
    old = book(tmp_path / "old.xlsx", ["Overview", "Market_context"], text)
    new = book(tmp_path / "new.xlsx", ["Overview"], text)
    res = sheet_check.check(new, old)
    assert any(r.startswith("named in the text") and "Market_context" in r for r in res)
    assert any(r.startswith("in the previous version") and "Market_context" in r for r in res)


def test_missing_and_broken_links_are_reported(tmp_path):
    p = tmp_path / "b.xlsx"
    book(p, ["Overview", "One_offs"], "text")
    wb = openpyxl.load_workbook(p)
    wb["Contents"]["A2"].hyperlink = "#'Gone'!A1"
    wb.save(p)
    assert sheet_check.check(str(p)) == ["no link on the Contents page: One_offs", "Contents link to a sheet that is not there: Gone"]
