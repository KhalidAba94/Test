"""Build the Excel workbook (live formulas tracing to the Data sheet).

Usage: python build_workbook.py <root_dir> <out.xlsx>

Conventions: blue = hard-coded inputs (Data, Adjustments), green = links to
another sheet, black = formulas on the sheet. Missing values are blank,
never zero. Partial-year (9M) columns are kept apart from full years.
"""
from __future__ import annotations

import csv
import json
import os
import re
import sys

import yaml
from openpyxl import Workbook
from openpyxl.chart import BarChart, LineChart, Reference
from openpyxl.comments import Comment
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.pagebreak import Break
from openpyxl.worksheet.datavalidation import DataValidation  # noqa: F401  (kept for template users)

FONT = "Arial"
BLUE, GREEN, BLACK, GREY, RED = "0000FF", "008000", "000000", "808080", "C00000"
HDR_FILL = PatternFill("solid", fgColor="1F3864")
SUB_FILL = PatternFill("solid", fgColor="D9E1F2")
YTD_FILL = PatternFill("solid", fgColor="FFF2CC")
OPEN_FILL = PatternFill("solid", fgColor="EDEDED")
NOTE_FILL = PatternFill("solid", fgColor="F2F2F2")
THIN = Side(style="thin", color="BFBFBF")
BOX = Border(top=THIN, bottom=THIN, left=THIN, right=THIN)

FY = ["FY2022", "FY2023", "FY2024", "FY2025"]
YTD = ["9M2025", "9M2026"]
PAIRS = [("FY2023", "FY2022"), ("FY2024", "FY2023"), ("FY2025", "FY2024"), ("9M2026", "9M2025")]
NUM = '#,##0.0;(#,##0.0);0.0'   # one decimal (methodology); a true zero shows 0.0, a missing figure stays blank
NUM1 = '#,##0.0;(#,##0.0);0.0'
PCT = '0.0%;(0.0%);0.0%'
PCT2 = '0.00%;(0.00%);0.00%'   # ROA and margin on assets need two decimals
BP = '0" bp";(0" bp");"0 bp"'   # cost of risk in basis points (value x 10,000), as on the HTML page
XF = '0.0"x";(0.0"x");0.0"x"'          # multiples (net debt / EBITDA)
XF2 = '0.00"x";(0.00"x");0.00"x"'      # the same with two decimals, where a small change is compared
PP = '+0.0" pp";-0.0" pp";"0.0 pp"'

NAMES = {}
CROW = {}   # ticker -> (company sheet, value rows, growth rows, ratio rows): the Overview links to these cells
SHORT_YTD = {}   # ticker -> months in its year-to-date slots when shorter than the group's (e.g. a March year-end: 6)
YTD_END = {}     # ticker -> (day and month, short month) when its year-to-date ends on another date than 30 Sep (config "ytd_end")
END_TXT = {"03": ("31 March", "Mar"), "06": ("30 June", "Jun"), "07": ("31 July", "Jul"), "09": ("30 September", "Sep"), "12": ("31 December", "Dec")}


def _months(x):
    """Length of a period in months: a whole number, or one decimal for a period that is not a whole number of months
    (e.g. a transition period after a change from the Hijri to the Gregorian calendar)."""
    f = float(x)
    return int(f) if f == int(f) else round(f, 1)


def pdisp(t, p):
    """Period code as shown for a company: a short year-to-date slot is labelled by its true length (6M2026, not 9M2026)."""
    m = SHORT_YTD.get(t)
    return f"{m}M{p[2:]}" if m and p in YTD else p


def sdisp(t, x):
    """Fact ids and comparisons ('9M2026/9M2025') of a company with short year-to-date slots, as shown in the workbook."""
    if t in SHORT_YTD and isinstance(x, str):
        for p in YTD:
            x = x.replace(p, pdisp(t, p))
    return x


def f(bold=False, color=BLACK, size=10, italic=False, underline=None):
    return Font(name=FONT, bold=bold, color=color, size=size, italic=italic, underline=underline)


def load_csv(path):
    if not os.path.exists(path):
        return []
    return list(csv.DictReader(open(path, encoding="utf-8")))


def load_yaml(path):
    if not os.path.exists(path):
        return {}
    return yaml.safe_load(open(path, encoding="utf-8")) or {}


WRAP2 = []   # sheets whose second line is merged and wrapped; its height follows the final column widths


def title(ws, text, sub=None):
    ws["A1"] = text
    ws["A1"].font = f(True, "1F3864", 14)
    if sub:
        ws["A2"] = sub
        ws["A2"].font = f(False, GREY, 9, italic=True)
        if SPLIT[0] and len(sub) > 150:
            ws.merge_cells("A2:L2")
            ws["A2"].alignment = Alignment(wrap_text=True, vertical="top")
            WRAP2.append(ws)
    ws["A3"] = "◀ Contents"
    ws["A3"].hyperlink = "#Contents!A1"
    ws["A3"].font = f(color="0563C1", underline="single", size=9)


def header_row(ws, row, values, start_col=1, fill=HDR_FILL, color="FFFFFF"):
    for i, v in enumerate(values):
        c = ws.cell(row=row, column=start_col + i, value=v)
        c.font = f(True, color, 9)
        c.fill = fill
        c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        c.border = BOX


def section(ws, row, text, ncols=12):
    c = ws.cell(row=row, column=1, value=text)
    c.font = f(True, "1F3864", 11)
    for col in range(1, ncols + 1):
        ws.cell(row=row, column=col).fill = SUB_FILL
    return row + 1


def para(ws, row, text, ncols=12, height=None, bold=False, color=BLACK, fill=None):
    ws.merge_cells(start_row=row, start_column=1, end_row=row, end_column=ncols)
    c = ws.cell(row=row, column=1, value=client_text(text))
    c.alignment = Alignment(wrap_text=True, vertical="top")
    c.font = f(bold, color, 9)
    if fill:
        c.fill = fill
    if height is None:
        height = max(15, 13 * (len(str(text)) // 150 + 1))
    ws.row_dimensions[row].height = height
    return row + 1


SPLIT = [False]   # config "split_data": published figures, calculated metrics and analytical adjustments on three linked sheets
LAYER = {}        # shown fact id -> sheet that holds it (only when SPLIT)
ROWOF = {}        # shown fact id -> row on that sheet (only when SPLIT)
TOTCELL = {}      # (sector, metric, period) -> cell of the sector total
MATCHED = {}      # (sector, key) -> rows of a matched table, for the charts
FIDX = {}         # (ticker, period, metric) -> fact


def lookup(key):
    if SPLIT[0]:
        sh = LAYER.get(key, "Data")
        return f'=IFERROR(IF(INDEX({sh}!$G:$G,MATCH("{key}",{sh}!$A:$A,0))="","",INDEX({sh}!$G:$G,MATCH("{key}",{sh}!$A:$A,0))),"")'
    # a fact row with an empty value must stay blank (INDEX of an empty cell would return 0)
    return f'=IFERROR(IF(INDEX(Data!$G:$G,MATCH("{key}",Data!$A:$A,0))="","",INDEX(Data!$G:$G,MATCH("{key}",Data!$A:$A,0))),"")'


def growth_formula(cur, pri):
    return f'=IF(AND(ISNUMBER({cur}),ISNUMBER({pri})),IF(AND({pri}>={MINB[0]},{cur}>=0),{cur}/{pri}-1,"n.m."),"")'


# ---------------------------------------------------------------- sheets

def data_layers(facts):
    """Sheet and row of every figure when published, calculated and analytical figures are kept apart."""
    LAYER.clear()
    ROWOF.clear()
    nxt = {"Data": 6, "Derived": 6, "Analytical": 6}
    for x in facts:
        if x.get("value_sar_m") in ("", None):
            continue
        k = sdisp(x["ticker"], x["fact_id"])
        sh = {"": "Data", "analytical": "Analytical"}.get(x.get("layer") or "", "Derived")
        LAYER[k], ROWOF[k] = sh, nxt[sh]
        nxt[sh] += 1


def cell_of(key):
    return f"{LAYER[key]}!$G${ROWOF[key]}"


UNIT_DIV = {"Actuals": (1000000, "SAR"), "Thousands": (1000, "SAR '000"), "Millions": (1, "SAR m")}


def build_parts(wb, parts):
    """Every printed amount behind a figure that adds up several printed lines. Returns fact id -> (first row, last row)."""
    ws = wb.create_sheet("Data_Parts")
    title(ws, "Printed amounts behind the figures that add up several lines", "Each row is one amount as printed in the filing (blue). "
          "SAR million = amount x times / unit. The figure in the Data sheet is the sum of its rows here.")
    header_row(ws, 5, ["fact_id", "part", "line as printed", "amount as printed", "times", "unit", "SAR million", "source (archive file)", "where"])
    where, r = {}, 6
    for x in parts:
        k = sdisp(x["fact_id"][:4], x["fact_id"])
        div, u = UNIT_DIV[x["unit"]]
        for i, v in enumerate([k, int(x["part_no"]), x["line"], float(x["amount"]), float(x.get("times") or 1), u, f"=D{r}*E{r}/{div}", x["source"], x["where"]], start=1):
            c = ws.cell(row=r, column=i, value=v)
            c.font = f(color=BLUE if i == 4 else BLACK, size=9)
        ws.cell(row=r, column=4).number_format = '#,##0.###;(#,##0.###);0'
        ws.cell(row=r, column=7).number_format = '#,##0.000;(#,##0.000);0.000'
        a, _ = where.get(k, (r, r))
        where[k] = (a, r)
        r += 1
    for i, w in enumerate([22, 6, 60, 18, 7, 9, 13, 48, 40], start=1):
        ws.column_dimensions[get_column_letter(i)].width = w
    ws.freeze_panes = "A6"
    ws.auto_filter.ref = f"A5:I{max(r - 1, 6)}"
    return where


def build_calculated(wb, facts, name, heading, sub):
    """Calculated figures: one formula per row, made of links to the cells that hold the inputs."""
    ws = wb.create_sheet(name)
    title(ws, heading, sub)
    header_row(ws, 5, ["fact_id", UNIT[0], "ticker", "company", "period", "metric_code", "value_sar_m", "metric", "how it is calculated", "inputs",
                       "inputs without a figure (left out, not taken as zero)", "note"])
    r = 6
    for x in facts:
        k = sdisp(x["ticker"], x["fact_id"])
        if x.get("value_sar_m") in ("", None) or LAYER.get(k) != name:
            continue
        t, per = x["ticker"], pdisp(x["ticker"], x["period"])
        expr, used = "", []
        for term in (x.get("calc") or "").split():
            sg, key = term[0], term[1:]
            if key.startswith("ONEOFF:"):
                crit = lambda d: f'SUMIFS(One_offs!$E:$E,One_offs!$B:$B,"{t}",One_offs!$C:$C,"{per}",One_offs!$F:$F,"{ONEOFF_IN.get((x["sector"], x["metric_code"])) or ("FFO" if x["metric_code"] == "FFO_U" else "OPINC")}",One_offs!$G:$G,"{d}")'
                expr += f'{sg}({crit("gain")}-{crit("loss")})'
                used.append(f"{sg} one-off items (One_offs)")
                continue
            kd = sdisp(t, key)
            expr += f"{sg}{cell_of(kd)}"
            used.append(f"{sg} {kd}")
        if not expr:
            raise SystemExit(f"no inputs recorded for {x['fact_id']}")
        metric = ALL_NAMES.get(x["metric_code"], x["metric_code"])
        vals = [k, x["sector"], t, x["company"], per, x["metric_code"], "=" + expr.lstrip("+"), metric, client_text(x["location"]), " ".join(used).lstrip("+ "),
                "; ".join(ALL_NAMES.get(m, m) for m in (x.get("no_figure") or "").split()), client_text(x.get("note", ""))]
        for i, v in enumerate(vals, start=1):
            c = ws.cell(row=r, column=i, value=v)
            c.font = f(size=9)
        ws.cell(row=r, column=7).number_format = NUM1
        r += 1
    for i, w in enumerate([22, 8, 7, 28, 9, 12, 13, 36, 70, 60, 40, 60], start=1):
        ws.column_dimensions[get_column_letter(i)].width = w
    ws.freeze_panes = "A6"
    ws.auto_filter.ref = f"A5:L{max(r - 1, 6)}"
    return ws


def build_data(wb, facts, parts=None):
    part_rows = build_parts(wb, parts) if parts else {}
    ws = wb.create_sheet("Data")
    title(ws, "Data: every figure used, with its source", "One row per company x period x metric. Values in SAR million. "
          "Provenance: D = disclosed, R = restated (the figure used differs by more than 0.5% from the first-reported figure), "
          "C = calculated (formula in 'Location'). 'First reported' = the amount in the filing where the period was first reported "
          + ("(the annual filing of that year; for half-years, the results published for that half-year); changes of 0.5% or less stay D but are listed " if FLOOR else
             "(the FY annual, or the Q3 interim for nine months), read from that filing's PDF; changes of 0.5% or less stay D but are listed ") +
          "in Restatements. Blue = input.")
    if SPLIT[0]:
        ws["A1"] = "Data: every published figure used, with its source"
        ws["A2"] = ("One row per company x period x metric, as published. Values in SAR million. Blue = one printed amount; black = a formula that adds up printed amounts (Data_Parts). "
                    "Calculated metrics are in Derived and analytical adjustments in Analytical, both as formulas linked to these cells. "
                    "Provenance: D = disclosed; R = restated (more than 0.5% away from the first-reported figure); C = added up or worked out from printed amounts. "
                    "A figure the filings do not give has no row here: it is not zero. 0.0 = the filing shows nil, or shows no such item (see the line item label). "
                    "Changes of 0.5% or less stay D and are listed in Restatements.")
    cols = ["fact_id", UNIT[0], "ticker", "company", "period", "metric_code", "value_sar_m", "provenance",
            "source_id (archive file)", "location (XBRL row / PDF page / formula)", "PDF checked", "PDF match status",
            "PDF page(s)", "line item label", "first reported (SAR m)", "first reported in (filing, page)",
            "change vs first reported", "how the first-reported figure was found", "assurance", "note",
            "how traced to the PDF (full trace)", "manual check against the PDF"]
    header_row(ws, 5, cols)
    r = 6
    for x in facts:
        if x.get("value_sar_m") in ("", None):
            continue   # a fact without a value is not a figure
        if SPLIT[0] and LAYER.get(sdisp(x["ticker"], x["fact_id"])) != "Data":
            continue
        vals = [sdisp(x["ticker"], x["fact_id"]), x["sector"], x["ticker"], x["company"], pdisp(x["ticker"], x["period"]), x["metric_code"],
                float(x["value_sar_m"]) if x["value_sar_m"] not in ("", None) else None, x["provenance"],
                x["source_id"], x["location"], x.get("pdf_file", ""), x.get("pdf_status", ""), x.get("pdf_pages", ""),
                x.get("line_item_label", ""), float(x["original_value"]) if x.get("original_value") not in ("", None) else None,
                (x.get("original_source", "") + (f', p.{x["original_page"]}' if x.get("original_page") else "")) if x.get("original_source") else "",
                float(x["revision_pct"]) if x.get("revision_pct") not in ("", None) else None,
                client_text(x.get("original_status", "")), x.get("assurance", ""), client_text(x.get("note", "")),
                x.get("trace_status", ""), x.get("review", "")]
        pr = part_rows.get(vals[0])
        for i, v in enumerate(vals, start=1):
            if isinstance(v, str) and v.startswith("="):
                v = "formula: " + v[1:].strip()
            if i == 7 and pr:
                v = f"=ROUND(SUM(Data_Parts!$G${pr[0]}:$G${pr[1]}),6)"
            c = ws.cell(row=r, column=i, value=v)
            c.font = f(color=BLUE if i == 7 and not pr else BLACK, size=9)
            if i in (7, 15):
                c.number_format = NUM1
            if i == 17:
                c.number_format = "+0.00%;-0.00%;0.00%"
        r += 1
    widths = [22, 8, 7, 28, 9, 12, 13, 6, 44, 40, 34, 14, 10, 40, 13, 44, 10, 34, 9, 40, 20, 30]
    for i, w in enumerate(widths, start=1):
        ws.column_dimensions[get_column_letter(i)].width = w
    ws.freeze_panes = "A6"
    ws.auto_filter.ref = f"A5:{get_column_letter(len(cols))}{r - 1}"
    return ws


TPL = {}   # sector key -> template, from config/sectors.json (set in main)
CUST = {}   # sector key -> config block, for template "custom" (rows, totals, calculated lines and formats listed in the config)
STOCKS = set()   # further period-end balances named in the configs ("stock")
ONEOFF_IN = {}   # (sector key, metric) -> in_metric of the one-off items taken out of it (template "custom")
RFMT = {"pct": PCT, "pct2": PCT2, "bp": BP, "x": XF, "x2": XF2, "sar": '0.00;(0.00);0.00'}
ORDER = []


def company_rows(sector):
    if TPL.get(sector) == "custom":
        return [tuple(x) for x in CUST[sector]["rows"]], []
    if TPL.get(sector) == "reit":
        rows = [("REV", "Revenue (rent and property income)" if FLOOR else "Revenue (rental income)", "val"), ("REV", "  growth YoY", "growth"),
                ("FIN_COST", "Finance costs", "val"),
                ("NI_ATTR", "Net income", "val"), ("NI_ATTR", "  growth YoY", "growth"),
                ("DA_CF", "  add back: depreciation and amortisation", "val"), ("IMPAIR_CF", "  add back: impairment of property, net of reversals", "val"),
                ("GAIN_DISP", "  deduct: gains on property sales", "val"), ("FV_INV", "  deduct: gains on financial investments and derivatives", "val"),
                ("FFO", "Funds from operations (FFO)" if not FLOOR else "Funds from operations, FFO (calculated, one definition)", "val"),
                ("FFO", "  growth YoY", "growth"),
                ("FFO_U", "FFO without identified one-off items (analytical; full years)", "val"),
                ("FFO_PUB", "FFO as published by the fund (the fund manager's definition)", "val"),
                ("DIST", "Distributions declared" if not FLOOR else "Distributions for the period (whenever paid)", "val"),
                ("DIST_REC", "Distributions recorded in the period (statement of changes in net assets)", "val"),
                ("CFO", "Operating cash flow (as reported)" if FLOOR else "Operating cash flow", "val"), ("FIN_PAID_F", "Finance costs paid that are shown in financing cash flow", "val"),
                ("CFO_AF", "Operating cash flow after finance costs paid (C, one basis)", "val"), ("LEASE_PAY", "Lease payments shown in financing cash flow", "val"),
                ("CFO_AFL", "Operating cash flow after finance costs and lease payments (C)", "val"), ("DIST_PAID", "Distributions: reported financing line (cash flow statement)", "val"),
                ("DIST_OWED", "  of which added to the balance owed (minus = earlier amounts settled)", "val"), ("DIST_NONCASH", "Distributions settled without cash (set off against rent)", "val"), ("DIST_PAYABLE", "Distributions owed to unitholders at the period end (where printed)", "val"),
                ("IP_CAPEX", "Property spend (purchases, building, improvements)" if not SPLIT[0] else "Cash spent on property (purchases, building, improvements)", "val"), ("IP_NONCASH", "Property acquired without cash (new units or exchange)", "val"),
                ("DISP_PROC", "Proceeds from property sales", "val"),
                ("TA", "Total assets (period-end)", "val"), ("TA_FV", "Total assets with property at fair value (C, period-end)", "val"),
                ("DEBT", "Borrowings (period-end)", "val"), ("LEASE_LIAB", "Lease liabilities (period-end; not in net debt)", "val"),
                ("CASH", "Cash and cash equivalents (period-end)", "val"), ("ST_DEP", "Short-term bank deposits (period-end; blank = none held)", "val"),
                ("NET_DEBT", "Net debt (C; negative = net cash)", "val"),
                ("EQ_ATTR", "Net assets attributable to unitholders (book, period-end)", "val"),
                ("NAV_FV", "Net assets at fair value (period-end)" if not FLOOR else "Net assets with property at fair value (period-end)", "val"),
                ("UNITS", "Units in issue (million, period-end)", "val")]
        if not FLOOR:   # the earlier combined file shows neither the FFO steps nor a growth row under FFO
            rows = [x for x in rows if x[0] not in ("DA_CF", "IMPAIR_CF", "GAIN_DISP", "CFO") and x != ("FFO", "  growth YoY", "growth")]
        ratios = [("Net margin", "NI_ATTR", "REV_M", False), ("FFO margin", "FFO", "REV_M", False),
                  ("Loan to value (borrowings / total assets)", "DEBT", "TA", False),
                  ("Return on net assets (YTD annualised)", "NI_ATTR", "EQ_ATTR", True), ("Distributions / FFO", "DIST", "FFO", False)]
        return rows, ratios
    if TPL.get(sector) == "corporate":
        rows = [("REV", "Revenue", "val"), ("REV", "  growth YoY", "growth"), ("OIRS", "Other income related to sales*", "val"),
                ("REV_M", "Revenue incl. other income related to sales (margin base)*", "val"), ("GP", "Gross profit", "val"),
                ("OPINC", "Operating income (calculated, one definition)", "val"), ("EBITDA_C", "EBITDA (calculated)", "val"),
                ("EBITDA_U", "EBITDA excl. identified one-offs", "val"),
                ("NI_ATTR", "Net profit attributable to shareholders", "val"), ("NI_ATTR", "  growth YoY", "growth"),
                ("CFO", "Operating cash flow", "val"), ("CAPEX", "Capex", "val"), ("FCF", "Free cash flow (C)", "val"),
                ("TA", "Total assets (period-end)", "val"), ("EQ_ATTR", "Equity attributable (period-end)", "val")]
        ratios = [("EBITDA margin", "EBITDA_C", "REV_M", False), ("EBITDA margin excl. one-offs", "EBITDA_U", "REV_M", False),
                  ("Operating margin", "OPINC", "REV_M", False),
                  ("Net margin", "NI_ATTR", "REV_M", False), ("ROE (YTD annualised)", "NI_ATTR", "EQ_ATTR", True),
                  ("Capex / revenue", "CAPEX", "REV_M", False)]
        if sector != "Energy":
            # other corporate sectors: no Aramco-style other income related to sales
            rows = [x for x in rows if x[0] not in ("OIRS", "REV_M")]
        # balance-sheet funding lines (all corporate sectors)
        i = rows.index(("TA", "Total assets (period-end)", "val"))
        rows[i:i] = [("DEBT", "Borrowings (period-end)", "val"), ("LEASE_LIAB", "Lease liabilities (period-end)", "val"),
                     ("CASH", "Cash and cash equivalents (period-end)", "val"),
                     ("ST_DEP", "Short-term bank deposits (period-end; blank = none held)", "val"), ("NET_DEBT", "Net debt (C; negative = net cash)", "val")]
        j = rows.index(("CAPEX", "Capex", "val"))
        rows[j + 1:j + 1] = [("IP_CAPEX", "Investment-property spend", "val"), ("CAPEX_TOT", "Capex incl. investment property (C)", "val")]
        k = rows.index(("FCF", "Free cash flow (C)", "val"))
        rows[k:k + 1] = [("FCF", "Free cash flow, headline (C; before deducting lease cash flows classified in financing)", "val"),
                         ("LEASE_PAY", "Lease cash flows classified in financing", "val"),
                         ("FCF_AL", "Free cash flow after deducting lease cash flows classified in financing (C)", "val")]
        if SPLIT[0]:
            j = [x[0] for x in rows].index("FCF_AL")
            rows[j + 1:j + 1] = [("INT_PAID_O", "  memo: interest paid, already inside operating cash flow", "val"), ("INT_PAID_F", "Interest paid shown in financing cash flow", "val"),
                                 ("INT_PAID_I", "Capitalised interest paid shown on its own investing line", "val"),
                                 ("FCF_AI", "Free cash flow after interest and lease payments, each deducted once (C)", "val")]
            j = [x[0] for x in rows].index("DEBT")
            rows[j:j] = [("DEBT_BANK", "  Bank borrowings as reported (period-end)", "val"), ("NHC_LOAN", "  Interest-free loan shown in trade and other payables (period-end)", "val")]
            j = [x[0] for x in rows].index("CASH")
            rows[j:j] = [("CASH_REP", "  Cash and cash equivalents as printed (period-end)", "val"), ("ESC_IN_CASH", "  less: restricted project escrow and blocked balances in that line", "val")]
            if any(k[2] == "CASH_REP" for k in FIDX):
                rows = [(c, "Cash available, used in net debt (period-end)" if c == "CASH" else l, k) for c, l, k in rows]
        ratios = ratios + [("Net debt / EBITDA (x; 9M EBITDA annualised)", "NET_DEBT", "EBITDA_C", "ann")]
    else:
        rows = [("TOI", "Total operating income (TOI)", "val"), ("TOI", "  growth YoY", "growth"),
                ("NSCI", "Net special commission / financing income", "val"), ("FEES_NET", "Net fee & commission income", "val"),
                ("OTHER_OI", "Other operating income (C)", "val"), ("OPEX_PRE", "Operating expenses before impairment", "val"),
                ("PPOP", "Pre-provision operating profit (C)", "val"), ("IMPAIR_TOTAL", "Impairment charges (total)", "val"),
                ("IMPAIR_FIN", "  credit-loss line on the income statement", "val"), ("ECL_LOANS", "  ECL on loans and financing (note basis)", "val"), ("NI_ATTR", "Net profit attributable to shareholders", "val"),
                ("NI_ATTR", "  growth YoY", "growth"), ("TA", "Total assets (period-end)", "val"),
                ("LOANS", "Net financing (period-end)", "val"), ("DEPOSITS", "Customer deposits (period-end)", "val"),
                ("EQ_ATTR", "Equity attributable incl. Tier 1 sukuk", "val"), ("T1_SUKUK", "Tier 1 sukuk (period-end)", "val"),
                ("T1_COST", "Tier 1 sukuk distributions", "val"), ("EQ_ORD", "Ordinary equity (C)", "val")]
        ratios = [("Cost-to-income", "OPEX_PRE", "TOI", False), ("ROE on ordinary equity (YTD annualised)", "NI_ATTR-T1_COST", "EQ_ORD", True),
                  ("ROA (YTD annualised)", "NI_ATTR", "TA", True), ("Cost of risk, bp (ECL on loans; YTD annualised)", "ECL_LOANS", "LOANS", True),
                  ("NSCI / avg assets (YTD annualised)", "NSCI", "TA", True), ("Net fees / TOI", "FEES_NET", "TOI", False),
                  ("Loans / deposits", "LOANS", "DEPOSITS", False)]
    return rows, ratios


PCOL = {"FY2021": "B", "FY2022": "C", "FY2023": "D", "FY2024": "E", "FY2025": "F", "9M2025": "I", "9M2026": "J"}
OPENING = {"FY2022": "FY2021", "FY2023": "FY2022", "FY2024": "FY2023", "FY2025": "FY2024", "9M2025": "FY2024", "9M2026": "FY2025"}


RK_OF = {}
MINB = [10]   # SAR m: smallest base for growth, margins and payout (config "min_base"; 10 unless a set of small companies lowers it)
FLOOR = set()   # further denominators with that floor (config "floor_bases", e.g. FFO behind a payout ratio)
ALL_NAMES = {}      # the same for every code, for the metric columns of the registers
METRIC_NAMES = {}   # metric code -> plain name (config/metrics.csv), for client text


def orig_shown(x):
    """The originally reported value is shown only when it comes from an earlier filing and differs from the value used."""
    o, v = x.get("original_value"), x.get("value_sar_m")
    if o in ("", None) or v in ("", None) or x.get("original_source", "") in ("", x.get("source_id", "")):
        return False
    try:
        return abs(float(o) - float(v)) > 0.0005
    except ValueError:
        return False


def pretty_src(sid):
    """Archive file name -> readable source: '2025 Annual PDF (filed 2026-02-17)'."""
    m = re.match(r"Published results, (\w+) report of ([^(]+?) \(http", sid or "")
    if m:   # a published results report, not an archive file (its link is in the Data and Sources sheets)
        return f"published results ({m.group(1)}, {m.group(2)})"
    fn = (sid or "").split("/")[-1]
    m = re.match(r"(\d{4})_(Annual|Q1|Q2|Q3|Q4)_filed(\d{4}-\d{2}-\d{2})[^.]*\.(pdf|xls)$", fn)
    if not m:
        return fn
    y, l, d, ext = m.groups()
    return f"{y} {l} {'PDF' if ext == 'pdf' else 'XBRL'} (filed {d})"


def client_text(x):
    """Rewrite analyst working notes into client language: no internal process words, file names or metric codes."""
    if not isinstance(x, str) or not x:
        return x
    rules = [
        (r"(\bOVERRIDE:\s*)(?:Provenance only; the value is unchanged|Value unchanged; provenance R, not D)\.\s*", r"\1"),
        (r"\bOVERRIDE:\s*(?=[^.]*\bresults announcement\b)", ""),   # the note itself names the announcement as its source
        (r"\bOVERRIDE:\s*", "Taken from the PDF statements: "),
        (r"Missing in (?:our|the XBRL-derived) data[;.,]?\s*", "Not in the exchange's XBRL file; "),
        (r"\bOur figure\b", "The XBRL figure"), (r"\bour figure\b", "the XBRL figure"),
        (r"\bOur (?=[-(]?\d)", "The XBRL value "), (r"\bour (?=[-(]?\d)", "the XBRL value "),
        (r"\bour data\b", "the XBRL data"), (r"\bOur data\b", "The XBRL data"),
        (r"XBRL-derived (?:value|data|figure)", "XBRL value"),
        (r"\bthe brief\b", "our definition"), (r"\bThe brief\b", "Our definition"),
        (r"\b[Ss]tage [AB]\b(?: overrides?)?", "the page check"), (r",?\s*REITs part \d\b", ""),
        (r"Restatement/reclassification note:\s*", "Restated in a later filing: "),
        (r"\boverrides?\b", "corrections"), (r"\bOverrides?\b", "Corrections"),
        (r"\bR chip\b", "R (restated) mark"), (r"\b[A-Za-z_]*reasons_\d{4}\.csv\b", "the Restatements sheet"),
        (r"\boneoffs_\d{4}\.csv\b", "the One_offs sheet"), (r"\bdataset\.json\b", "the tables"), (r"\bfacts\.csv\b", "the Data sheet"),
        (r"\bbrief section \d\b", "the one-off definition"), (r"\blatest-restated rule\b", "latest restated figures"),
        (r"\bone-off rule\b", "one-off definition"), (r"\b[Cc]ompany narratives?\b", "company pages"),
        (r"\bevidence files?\b", "company filings"), (r"\bnarratives\b", "company pages"),
        (r"\bSR (?=[\d(])", "SAR "), (r"\bYtd\b", "YTD"),
    ]
    if FLOOR:   # listed funds: no exchange data files, every figure comes from the statements or the published results
        rules = [(r"\bOVERRIDE:\s*", "")] + [ru for ru in rules if "XBRL" not in ru[1] and "OVERRIDE" not in ru[0]]
    for a, b in rules:
        x = re.sub(a, b, x)
    if METRIC_NAMES:
        x = re.sub(r"\b(" + "|".join(sorted(map(re.escape, METRIC_NAMES), key=len, reverse=True)) + r")\b",
                   lambda m: (lambda nm: nm if nm[:2].isupper() else nm[0].lower() + nm[1:])(METRIC_NAMES[m.group(1)]) if m.group(1) not in ("REV",) else "revenue", x)
    if SPLIT[0]:   # one style for negative amounts in text
        x = re.sub(r"\bSAR -(?=\d)", "-SAR ", x)
    return re.sub(r"\s{2,}", " ", x).strip()
UNIT = ["sector"]   # "group" for sets whose groups are not exchange sectors (guide: group_word)
OVERVIEW_NOTE = [""]   # guide: overview_note
HAS_REIT = [False]   # any REIT template in the set (REIT wording in client text)


def build_overview_banks(wb, ws, ds, comp_sheets, cfg_all=None):
    """Bank variant of the Overview: income, efficiency, returns, credit cost and funding, linked to the bank pages."""
    cols = [UNIT[0].capitalize(), "Bank", "Ticker", "Total operating income FY2025 (SAR m)", "TOI growth FY2025", "TOI CAGR 2022–25",
            "Cost-to-income FY2025", "ROE on ordinary equity FY2025", "Cost of risk FY2025 (bp)", "Loans / deposits FY2025",
            "Net profit FY2025 (SAR m)", "Net profit growth FY2025", "TOI growth 9M 2026", "Net profit 9M 2026 (SAR m)", "Net profit growth 9M 2026"]
    header_row(ws, 5, cols)
    src = {4: ("v", "TOI", "F"), 5: ("g", "TOI", "F"), 6: ("v", "TOI", "G"), 7: ("x", "CI", "F"), 8: ("x", "ROE", "F"), 9: ("x", "COR", "F"),
           10: ("x", "LDR", "F"), 11: ("v", "NI_ATTR", "F"), 12: ("g", "NI_ATTR", "F"), 13: ("v", "TOI", "K"), 14: ("v", "NI_ATTR", "J"),
           15: ("v", "NI_ATTR", "K")}
    fmts = [None, None, None, NUM, PCT, PCT, PCT, PCT, BP, PCT, NUM, PCT, PCT, NUM, PCT]
    BANK_GKEY = {5: "TOI|FY2025", 12: "NI_ATTR|FY2025", 13: "TOI|9M2026", 15: "NI_ATTR|9M2026"}
    tagw = {}   # columns widened to fit a tag
    r = 6
    for sector, S in ds.items():
        for t in S["tickers"]:
            c = S["companies"][t]
            ser, g, ra = c["series"], c["growth"], c["ratios"]
            sv = lambda m, p: (ser.get(m, {}).get(p) or {}).get("v")
            vals = [S["config"].get("name", sector), c["name"], t, sv("TOI", "FY2025"), g.get("TOI", {}).get("FY2025/FY2024"),
                    g.get("TOI", {}).get("CAGR_2022_2025"), ra.get("CI", {}).get("FY2025"), ra.get("ROE", {}).get("FY2025"),
                    ra.get("COR", {}).get("FY2025"), ra.get("LDR", {}).get("FY2025"), sv("NI_ATTR", "FY2025"),
                    g.get("NI_ATTR", {}).get("FY2025/FY2024"), g.get("TOI", {}).get("9M2026/9M2025"), sv("NI_ATTR", "9M2026"),
                    g.get("NI_ATTR", {}).get("9M2026/9M2025")]
            ccfg = ((cfg_all or {}).get(sector, {}).get("constituents") or {}).get(t, {})
            gn = ccfg.get("growth_notes", {})   # a visible tag and a comment on a growth figure (e.g. a base effect)
            flag = ccfg.get("overview_flag")    # a known distortion of the 9M comparison: " *" on the 9M columns
            for i, (v, fm) in enumerate(zip(vals, fmts), start=1):
                lk = None
                if t in CROW and i in src:
                    sh, vrows, grows, xrows = CROW[t]
                    kind, code, col = src[i]
                    row = {"v": vrows, "g": grows, "x": xrows}[kind].get(code)
                    if row:
                        lk = f"=IF('{sh}'!{col}{row}=\"\",\"\",'{sh}'!{col}{row})"
                cell = ws.cell(row=r, column=i, value=lk if lk else v)
                cell.font = f(size=9)
                tg = " *" if flag and i >= 13 else ""
                g = gn.get(BANK_GKEY.get(i, "-"))
                if g and g.get("tag"):
                    tg += f' ({g["tag"]})'
                    tagw[i] = max(tagw.get(i, 0), 7 + len(tg))
                if fm:
                    cell.number_format = fm if not tg else ";".join(f'{x}"{tg}"' for x in fm.split(";")) + f';@"{tg}"'
                tips = ([flag] if flag and i >= 13 else []) + ([g["text"]] if g else [])
                if tips and v is not None:
                    cell.comment = Comment(" ".join(tips), "analysis")
            ws.cell(row=r, column=2).hyperlink = f"#'{comp_sheets[t]}'!A1"
            ws.cell(row=r, column=2).font = f(color="0563C1", underline="single", size=9)
            r += 1
    for i, w in enumerate([12, 30, 8, 15, 11, 11, 12, 13, 12, 12, 13, 12, 12, 13, 12], start=1):
        ws.column_dimensions[get_column_letter(i)].width = max(w, tagw.get(i, 0))
    ws.freeze_panes = "D6"
    ws.auto_filter.ref = f"A5:{get_column_letter(len(cols))}{r - 1}"
    if OVERVIEW_NOTE[0]:
        ws.merge_cells(start_row=r + 1, start_column=1, end_row=r + 1, end_column=len(cols))
        c = ws.cell(row=r + 1, column=1, value=OVERVIEW_NOTE[0])
        c.alignment = Alignment(wrap_text=True, vertical="top")
        c.font = f(size=9)
        width = sum(ws.column_dimensions[get_column_letter(i)].width or 8.43 for i in range(1, len(cols) + 1))
        ws.row_dimensions[r + 1].height = max(43, 12 * (-(-len(OVERVIEW_NOTE[0]) // int(width))) + 7)
    return ws


def build_overview_reits(ws, ds, comp_sheets, cfg_all=None):
    """REIT variant of the Overview: rent, cash earnings, distributions, borrowing and net assets per unit, linked to the fund pages."""
    cols = [("Portfolio", None, None, None, 20), ("Fund", None, None, None, 28), ("Ticker", None, None, None, 8),
            ("Revenue FY2025 (SAR m)", "v", "REV", "F", 12), ("Revenue growth FY2025", "g", "REV", "F", 11), ("Revenue CAGR 2022–25", "v", "REV", "G", 11),
            ("Net profit FY2025 (SAR m)", "v", "NI_ATTR", "F", 12), ("FFO FY2025, calculated (SAR m)", "v", "FFO", "F", 12), ("FFO margin FY2025", "x", "FFO_M", "F", 11),
            ("Finance costs / revenue FY2025", "x", "FIN_M", "F", 12), ("Distributions FY2025 (SAR m)", "v", "DIST", "F", 13), ("Distributions / FFO FY2025", "x", "PAYOUT", "F", 13),
            ("Distribution per unit FY2025 (SAR)", "x", "DPU", "F", 13), ("Borrowings / total assets FY2025 (book)", "x", "LTV", "F", 13),
            ("Borrowings / total assets FY2025 (property at fair value)", "x", "LTV_FV", "F", 15), ("Net assets per unit at fair value, 31 Dec 2025 (SAR)", "x", "NAV_PU", "F", 14),
            ("Revenue growth 9M 2026", "v", "REV", "K", 11), ("Net profit 9M 2026 (SAR m)", "v", "NI_ATTR", "J", 12), ("Net profit growth 9M 2026", "v", "NI_ATTR", "K", 12),
            ("FFO growth 9M 2026 (calculated)", "v", "FFO", "K", 13), ("FFO growth 9M 2026 (as published)", "v", "FFO_PUB", "K", 13)]
    if SPLIT[0]:
        cols += [("Distributions / operating cash flow after finance costs and leases FY2025", "x", "PAYOUT_CFL", "F", 16)]
    fm = {"g": PCT, "v": NUM, "x": PCT}
    header_row(ws, 5, [c[0] for c in cols])
    ws.row_dimensions[5].height = 66
    r, tagw = 6, {}
    KEY = {("REV", "F", "g"): "REV|FY2025", ("REV", "K", "v"): "REV|9M2026", ("NI_ATTR", "K", "v"): "NI_ATTR|9M2026", ("FFO_PUB", "K", "v"): "FFO_PUB|9M2026", ("FFO", "K", "v"): "FFO|9M2026"}
    for sector, S in ds.items():
        for t in S["tickers"]:
            c = S["companies"][t]
            sh, vrows, grows, xrows = CROW[t]
            ccfg = ((cfg_all or {}).get(sector, {}).get("constituents") or {}).get(t, {})
            for i, v in enumerate((c["sub_industry"], c["name"], t), start=1):
                ws.cell(row=r, column=i, value=v).font = f(size=9)
            ws.cell(row=r, column=2).hyperlink = f"#'{comp_sheets[t]}'!A1"
            ws.cell(row=r, column=2).font = f(color="0563C1", underline="single", size=9)
            for i, (lab, kind, code, col, w) in enumerate(cols, start=1):
                if kind is None:
                    continue
                row = {"v": vrows, "g": grows, "x": xrows}[kind].get(code)
                cell = ws.cell(row=r, column=i)
                cell.font = f(size=9)
                if not row:
                    continue
                cell.value = f"=IF('{sh}'!{col}{row}=\"\",\"\",'{sh}'!{col}{row})"
                nf = "0.00;(0.00);0.00" if code in ("DPU", "NAV_PU") else (PCT if col in ("G", "K") else fm[kind])
                g = (ccfg.get("growth_notes") or {}).get(KEY.get((code, col, kind), "-"))
                if g:
                    cell.comment = Comment(g["text"], "analysis")
                    if g.get("tag"):
                        nf = ";".join(f'{x}" ({g["tag"]})"' for x in nf.split(";")) + f';@" ({g["tag"]})"'
                        tagw[i] = max(tagw.get(i, 0), 9 + len(g["tag"]) + 3)
                cell.number_format = nf
                cell.alignment = Alignment(horizontal="right")
            r += 1
    for i, c in enumerate(cols, start=1):
        ws.column_dimensions[get_column_letter(i)].width = max(c[4], tagw.get(i, 0))
    ws.freeze_panes = "D6"
    ws.auto_filter.ref = f"A5:{get_column_letter(len(cols))}{r - 1}"
    if OVERVIEW_NOTE[0]:
        ws.merge_cells(start_row=r + 1, start_column=1, end_row=r + 1, end_column=len(cols))
        c = ws.cell(row=r + 1, column=1, value=OVERVIEW_NOTE[0])
        c.alignment = Alignment(wrap_text=True, vertical="top")
        c.font = f(size=9)
        ws.row_dimensions[r + 1].height = max(43, 12 * (-(-len(OVERVIEW_NOTE[0]) // 230)) + 7)
    return ws


def wrap_lines(text, width):
    """Lines a 9pt text takes in a column of this width: words are kept whole, about one character per width unit."""
    n, cur = 1, 0
    for w in str(text or "").split():
        if cur and cur + 1 + len(w) > width - 1:
            n, cur = n + 1, len(w)
        else:
            cur += len(w) + (1 if cur else 0)
    return n


def build_overview_blocks(ws, ds, comp_sheets, cfg_all):
    """Overview for groups with different business models: one block per group with its own columns (config "overview":
    [heading, kind v|g|x, code, company-sheet column, width, format]), every value a link to the company page."""
    ws["A2"] = ("One block for each group, because their revenue is not comparable. Each value is a formula linked to the company sheet (click a name to open it). "
                "n.m. = not meaningful (see How_to_read); blank = not available. 9M 2026 is compared only with 9M 2025.")
    r, widths = 5, {1: 22, 2: 30, 3: 8}
    for sector, S in ds.items():
        cfg = cfg_all[sector]
        cols = cfg["overview"]
        n = 3 + len(cols)
        r = section(ws, r, cfg.get("name", sector), n)
        header_row(ws, r, ["Type", "Company", "Ticker"] + [c[0] for c in cols])
        ws.row_dimensions[r].height = 54
        r += 1
        for t in S["tickers"]:
            sh, vrows, grows, xrows = CROW[t]
            c = S["companies"][t]
            ccfg = (cfg.get("constituents") or {}).get(t, {})
            for i, v in enumerate((c["sub_industry"], c["name"], t), start=1):
                ws.cell(row=r, column=i, value=v).font = f(size=9)
                ws.cell(row=r, column=i).alignment = Alignment(wrap_text=True, vertical="top")
            lines = max(wrap_lines(c["sub_industry"], widths[1]), wrap_lines(c["name"], widths[2]))
            if lines > 1:   # a set height is needed: files opened without recalculated heights keep one line
                ws.row_dimensions[r].height = 12.5 * lines + 3
            ws.cell(row=r, column=2).hyperlink = f"#'{comp_sheets[t]}'!A1"
            ws.cell(row=r, column=2).font = f(color="0563C1", underline="single", size=9)
            for i, (lab, kind, code, col, w, fm) in enumerate(cols, start=4):
                widths[i] = max(widths.get(i, 0), w)
                row = {"v": vrows, "g": grows, "x": xrows}[kind].get(code)
                if not row:
                    continue
                cell = ws.cell(row=r, column=i, value=f"=IF('{sh}'!{col}{row}=\"\",\"\",'{sh}'!{col}{row})")
                cell.font = f(size=9)
                cell.alignment = Alignment(horizontal="right", vertical="top")
                nf = {"num": NUM, **RFMT}[fm]
                g = (ccfg.get("growth_notes") or {}).get({("g", "F"): f"{code}|FY2025", ("v", "K"): f"{code}|9M2026"}.get((kind, col), "-"))
                if g:
                    cell.comment = Comment(g["text"], "analysis")
                    if g.get("tag"):
                        nf = ";".join(f'{x}" ({g["tag"]})"' for x in nf.split(";")) + f';@" ({g["tag"]})"'
                        widths[i] = max(widths[i], 9 + len(g["tag"]) + 3)
                cell.number_format = nf
            r += 1
        if cfg.get("overview_note"):
            r = para(ws, r, cfg["overview_note"], color=GREY)
        r += 1
    for i, w in widths.items():
        ws.column_dimensions[get_column_letter(i)].width = w
    ws.freeze_panes = "D5"
    if OVERVIEW_NOTE[0]:
        para(ws, r, OVERVIEW_NOTE[0])
    return ws


def build_overview(wb, ds, comp_sheets, cfg_all=None):
    """One row per company: size, growth, margins, returns and leverage side by side (values from the dataset that
    the company sheets reproduce with formulas)."""
    ws = wb.create_sheet("Overview", 2)
    any_reit = any(S["config"].get("template") == "reit" for S in ds.values())
    ytd_col = any(t in SHORT_YTD and t not in (S["sector"].get("calendar") or {}) for S in ds.values() for t in S["tickers"])   # some year-to-date is not January to September
    title(ws, "Overview: all companies side by side (FY2025 and " + ("YTD 2026)" if ytd_col else "9M 2026)"),
          "Each value is a formula linked to the company sheet (click a name to open it), so it follows any change there. "
          + (("" if all(S["config"].get("template") == "reit" for S in ds.values()) else "Operating companies show EBITDA margin and net debt / EBITDA; REITs show FFO margin and loan to value instead. ") if any_reit else "")
          + "n.m. = not meaningful (see How_to_read); blank = not available. "
          + ("Year-to-date 2026 is compared only with the same months of 2025; column P gives each company's period." if ytd_col else "9M 2026 is compared only with 9M 2025."))
    if any((c.get("overview") for c in (cfg_all or {}).values() if isinstance(c, dict))):
        return build_overview_blocks(ws, ds, comp_sheets, cfg_all)
    rt = (lambda s: s) if any_reit else (lambda s: s.split(" (REIT")[0].replace("; REIT: FFO", ""))
    if ds and all(S["config"].get("template") == "bank" for S in ds.values()):
        return build_overview_banks(wb, ws, ds, comp_sheets, cfg_all)
    if ds and FLOOR and all(S["config"].get("template") == "reit" for S in ds.values()):
        return build_overview_reits(ws, ds, comp_sheets, cfg_all)
    cols = [UNIT[0].capitalize(), "Company", "Ticker", "Revenue FY2025 (SAR m)", "Revenue growth FY2025", "Revenue CAGR 2022–25", rt("EBITDA margin FY2025 (REIT: FFO margin)"),
            "Net margin FY2025", "ROE FY2025", rt("Net debt / EBITDA FY2025 (REIT: LTV)"), "Net profit FY2025 (SAR m)",
            rt("Free cash flow FY2025 (SAR m; REIT: FFO)"), "Revenue growth 9M 2026", "Net profit 9M 2026 (SAR m)", "Net profit growth 9M 2026"]
    if ytd_col:   # some companies' year-to-date is not January-September: label M:O as YTD and give each row's period in P
        cols = cols[:12] + ["Revenue growth YTD 2026", "Net profit YTD 2026 (SAR m)", "Net profit growth YTD 2026",
                            "YTD period (columns M–O)"]
    header_row(ws, 5, cols)
    ws.row_dimensions[5].height = 54   # room for three to four wrapped header lines
    tagw = {}   # columns widened to fit a tag
    r = 6
    for sector, S in ds.items():
        reit = S["config"].get("template") == "reit"
        for t in S["tickers"]:
            c = S["companies"][t]
            ser, g, ra = c["series"], c["growth"], c["ratios"]
            def sv(m, p):
                return (ser.get(m, {}).get(p) or {}).get("v")
            vals = [S["config"].get("name", sector), c["name"], t, sv("REV", "FY2025"), g.get("REV", {}).get("FY2025/FY2024"),
                    g.get("REV", {}).get("CAGR_2022_2025"), ra.get("FFO_M" if reit else "EBITDA_M", {}).get("FY2025"),
                    ra.get("NET_M", {}).get("FY2025"), ra.get("ROE", {}).get("FY2025"), ra.get("LTV" if reit else "ND_EBITDA", {}).get("FY2025"),
                    sv("NI_ATTR", "FY2025"), sv("FFO" if reit else "FCF", "FY2025"), g.get("REV", {}).get("9M2026/9M2025"), sv("NI_ATTR", "9M2026"), g.get("NI_ATTR", {}).get("9M2026/9M2025")]
            fmts = [None, None, None, NUM, PCT, PCT, PCT, PCT, PCT, (PCT if reit else XF), NUM, NUM, PCT, NUM, PCT]
            # the company-sheet cell behind each column: (kind, code, column); None = no such cell (value kept as is)
            src = {4: ("v", "REV", "F"), 5: ("g", "REV", "F"), 6: ("v", "REV", "G"), 7: ("x", "FFO_M" if reit else "EBITDA_M", "F"),
                   8: ("x", "NET_M", "F"), 9: ("x", "ROE", "F"), 10: ("x", "LTV" if reit else "ND_EBITDA", "F"), 11: ("v", "NI_ATTR", "F"),
                   12: ("v", "FFO" if reit else "FCF", "F"), 13: ("v", "REV", "K"), 14: ("v", "NI_ATTR", "J"), 15: ("v", "NI_ATTR", "K")}
            def link(i):
                if t not in CROW or i not in src:
                    return None
                sh, vrows, grows, xrows = CROW[t]
                kind, code, col = src[i]
                row = {"v": vrows, "g": grows, "x": xrows}[kind].get(code)
                if not row:
                    return None
                ref = f"'{sh}'!{col}{row}"
                return f'=IF({ref}="","",{ref})'
            gn = ((cfg_all or {}).get(sector, {}).get("constituents") or {}).get(t, {}).get("growth_notes", {})
            # n.m. where the company sheet shows n.m.: the inputs exist but the ratio or growth is not meaningful
            # (blank stays "not available")
            isn = lambda *mp: all(isinstance(sv(m, q), (int, float)) for m, q in mp)
            mb = "REV_M" if sv("REV_M", "FY2025") is not None else "REV"
            need = {4: isn(("REV", "FY2025"), ("REV", "FY2024")),
                    5: isn(*[("REV", q) for q in FY]),
                    6: isn(("FFO" if reit else "EBITDA_C", "FY2025"), (mb, "FY2025")),
                    7: isn(("NI_ATTR", "FY2025"), (mb, "FY2025")),
                    8: isn(("NI_ATTR", "FY2025"), ("EQ_ATTR", "FY2025"), ("EQ_ATTR", "FY2024")),
                    9: isn(("DEBT", "FY2025"), ("TA", "FY2025")) if reit else isn(("NET_DEBT", "FY2025"), ("EBITDA_C", "FY2025")),
                    12: isn(("REV", "9M2026"), ("REV", "9M2025")),
                    14: isn(("NI_ATTR", "9M2026"), ("NI_ATTR", "9M2025"))}
            for i, ok in need.items():
                if vals[i] is None and ok:
                    vals[i] = "n.m."
            ccfg = ((cfg_all or {}).get(sector, {}).get("constituents") or {}).get(t, {})
            cal = (S["sector"].get("calendar") or {}).get(t)
            if cal:   # calendar figures (Derived sheet) in place of the fiscal years on the company page
                vals[1] = f'{c["name"]}: calendar basis'
                K = lambda m, p: cell_of(f"{t}-{cal[p]}-{m}") if f"{t}-{cal[p]}-{m}" in LAYER else None
                def fx(form, *ks):
                    return None if any(k is None for k in ks) else form.format(*ks)
                calf = {4: fx("={0}", K("REV", "FY2025")), 5: fx("={0}/{1}-1", K("REV", "FY2025"), K("REV", "FY2024")),
                        6: fx("=({0}/{1})^(1/3)-1", K("REV", "FY2025"), K("REV", "FY2022")), 7: fx("={0}/{1}", K("EBITDA_C", "FY2025"), K("REV", "FY2025")),
                        8: fx("={0}/{1}", K("NI_ATTR", "FY2025"), K("REV", "FY2025")), 9: fx("={0}/(({1}+{2})/2)", K("NI_ATTR", "FY2025"), K("EQ_ATTR", "FY2025"), K("EQ_ATTR", "FY2024")),
                        10: fx("={0}/{1}", K("NET_DEBT", "FY2025"), K("EBITDA_C", "FY2025")), 11: fx("={0}", K("NI_ATTR", "FY2025")), 12: fx("={0}", K("FCF", "FY2025")),
                        13: fx("={0}/{1}-1", K("REV", "9M2026"), K("REV", "9M2025")), 14: fx("={0}", K("NI_ATTR", "9M2026")), 15: fx("={0}/{1}-1", K("NI_ATTR", "9M2026"), K("NI_ATTR", "9M2025"))}
            tag, tip = "", []
            if cal:
                gn = {}
            elif t in SHORT_YTD and t in YTD_END:   # a year-to-date ending on another date (e.g. nine months to 30 June)
                tag = f" ({SHORT_YTD[t]}M to {YTD_END[t][1]})"
                tip.append(f"{SHORT_YTD[t]} months to {YTD_END[t][0]} 2026 against the same {SHORT_YTD[t]} months a year earlier (the fiscal year does not end in December), "
                           f"not January to September; left out of the {UNIT[0]}'s 9M totals.")
            elif t in SHORT_YTD:   # a short year-to-date (e.g. March year-end): labelled, never read as nine months
                tag = f" ({SHORT_YTD[t]}M to Sep)"
                tip.append(f"{SHORT_YTD[t]} months to 30 September 2026 against the same {SHORT_YTD[t]} months of 2025 (the fiscal year does not end in December), "
                           f"not nine months; left out of the {UNIT[0]}'s 9M totals.")
            if ccfg.get("overview_flag"):   # a known distortion of this company's 9M comparison (see the note under the table)
                tag += " *"
                tip.append(ccfg["overview_flag"])
            for i, (v, fm) in enumerate(zip(vals, fmts), start=1):
                lk = calf.get(i) if cal else link(i)
                cell = ws.cell(row=r, column=i, value=lk if lk else (None if cal and i >= 4 else v))
                cell.font = f(size=9)
                tg = tag if i >= 13 else ""
                g = gn.get({5: "REV|FY2025", 13: "REV|9M2026", 15: "NI_ATTR|9M2026"}.get(i, "-"))
                if g and g.get("tag"):
                    tg += f' ({g["tag"]})'
                if tg:   # widen the column to fit a value plus its tag (period tags included)
                    tagw[i] = max(tagw.get(i, 0), 9 + len(tg))
                if fm and (lk or isinstance(v, (int, float))):
                    cell.number_format = fm if not tg else ";".join(f'{x}"{tg}"' for x in fm.split(";")) + f';@"{tg}"'
                tips = (tip if i >= 13 else []) + ([g["text"]] if g else [])
                if tips and v is not None:
                    cell.comment = Comment(" ".join(tips), "analysis")
            if ytd_col:   # the period behind the 9M 2026 columns in words, so it reads without the number-format tag
                if t in SHORT_YTD and not cal:
                    per = f"{SHORT_YTD[t]}M to {YTD_END[t][1] if t in YTD_END else 'Sep'} (not in the {UNIT[0]}'s 9M totals)"
                elif sv("REV", "9M2026") is None and sv("NI_ATTR", "9M2026") is None:
                    per = "none (no 2026 filing)"
                else:
                    per = "9M to Sep"
                ws.cell(row=r, column=len(cols), value=per).font = f(size=9)
            ws.cell(row=r, column=2).hyperlink = f"#'{comp_sheets[t]}'!A1"
            ws.cell(row=r, column=2).font = f(color="0563C1", underline="single", size=9)
            r += 1
    wide = any(g.get("tag") for c0 in (cfg_all or {}).values() if isinstance(c0, dict) for x in (c0.get("constituents") or {}).values() for g in (x.get("growth_notes") or {}).values())
    for i, w in enumerate([22, 30, 8, 14, 12, 12, 14, 11, 11, 14, 13, 14, 12, 13, 18 if wide else 12] + ([42] if ytd_col else []), start=1):
        ws.column_dimensions[get_column_letter(i)].width = max(w, tagw.get(i, 0))   # a tagged column is widened to fit its tag
    # company names in full: column B fits the longest name (9pt, about 0.9 width units a character), wrapped beyond that
    longest = max((len(S["companies"][t]["name"]) + (16 if t in (S["sector"].get("calendar") or {}) else 0) for S in ds.values() for t in S["tickers"]), default=0)
    ws.column_dimensions["B"].width = max(30, min(52, -(-longest * 9 // 10) + 2))
    for rr in range(6, r):
        ws.cell(row=rr, column=2).alignment = Alignment(wrap_text=True, vertical="top")
    ws.freeze_panes = "D6"
    ws.auto_filter.ref = f"A5:{get_column_letter(len(cols))}{r - 1}"
    if OVERVIEW_NOTE[0]:   # a note under the table (e.g. treatments that affect comparability), one merged row
        ws.merge_cells(start_row=r + 1, start_column=1, end_row=r + 1, end_column=len(cols))
        c = ws.cell(row=r + 1, column=1, value=OVERVIEW_NOTE[0])
        c.alignment = Alignment(wrap_text=True, vertical="top")
        c.font = f(size=9)
        # about one 9pt character per unit of merged column width; 12pt per wrapped line, at least the old 43pt
        width = sum(ws.column_dimensions[get_column_letter(i)].width or 8.43 for i in range(1, len(cols) + 1))
        lines = -(-len(OVERVIEW_NOTE[0]) // int(width))
        ws.row_dimensions[r + 1].height = max(43, 12 * lines + 7)
    return ws


def build_company(wb, sector, t, cfg, ds, narr, adj_rows, facts_idx, sheetname, sector_sheet):
    ws = wb.create_sheet(sheetname)
    cinfo = ds["companies"][t]
    top = cfg["top_line"]
    yl = cfg.get("ytd_label", "9M")   # REIT group: H1 (half-yearly fund reports)
    # year-end month: from the FY2025 top-line fact; a company read only from PDFs has no period_end, so config "fy_end" (month) is used
    fy_end = ((facts_idx.get((t, "FY2025", top)) or {}).get("period_end", "")
              or ("2025-%s-31" % cfg["constituents"].get(t, {}).get("fy_end", "12")))
    ytd_m = {p: _months((facts_idx.get((t, p, top)) or {}).get("period_months") or 9) for p in ("9M2025", "9M2026")}
    # true length of every period column: 9M slots as above; a short financial year (e.g. a 9-month transition year) is annualised too
    pmon = dict(ytd_m, **{p: _months((facts_idx.get((t, p, top)) or {}).get("period_months") or 12) for p in ("FY2022", "FY2023", "FY2024", "FY2025")})
    MON = {"03": "31 Mar", "06": "30 Jun", "07": "31 Jul", "09": "30 Sep", "12": "31 Dec"}
    fye_txt = MON.get(fy_end[5:7], fy_end[5:])
    ytd_txt = (f"2026 YTD column = the {ytd_m['9M2026']} months to {YTD_END[t][0]} 2026 (fiscal year ends {fye_txt}; FY columns = fiscal years shown under the calendar year {'in which they start' if fy_end[5:7] == '06' else 'holding most of their months'}) vs the same months a year earlier; left out of sector 9M totals" if t in YTD_END else
               "2026 YTD = 9M (1 Jan–30 Sep 2026) vs 9M 2025" if ytd_m["9M2026"] == 9 else
               "2026 YTD = H1 (1 Jan–30 Jun 2026) vs H1 2025 (half-yearly fund reports)" if ytd_m["9M2026"] == 6 and yl == "H1" else
               f"2026 YTD column = the {ytd_m['9M2026']} months to 30 Sep 2026 (fiscal year ends {fye_txt}; FY columns = fiscal years shown under the calendar year {'in which they start' if fy_end[5:7] == '06' else 'holding most of their months'}); left out of sector 9M totals")
    title(ws, f'{cinfo["name"]} ({t}) · {cfg.get("name", sector)} · {cinfo["sub_industry"]}',
          f'Legal name in filings: {cinfo["legal_name"]} · Year-end {fye_txt} · SAR million unless stated · '
          f'{ytd_txt}, never compared with full years.')
    c = ws["C3"]; c.value = f"◀ {sector} {UNIT[0]}"; c.hyperlink = f"#'{sector_sheet}'!A1"; c.font = f(color="0563C1", underline="single", size=9)
    for txt in (cfg["constituents"].get(t, {}).get("no_results") or {}).values():   # a period the company has not published: the reason, above the table
        ws.merge_cells("A4:L4")
        ws["A4"] = client_text(txt)
        ws["A4"].font, ws["A4"].alignment = f(True, size=9, color="C00000"), Alignment(wrap_text=True, vertical="top")
        ws.row_dimensions[4].height = 40
    ws.column_dimensions["A"].width = cfg.get("label_width", 46)
    for col in "BCDEFGIJK":
        ws.column_dimensions[col].width = 12
    ws.column_dimensions["H"].width = 2
    ws.column_dimensions["L"].width = 60
    r = 5
    r = section(ws, r, "A. Annual trends and comparable 2026 YTD (SAR m)")
    ccfg = cfg["constituents"].get(t, {})
    pl = ccfg.get("period_labels", {})   # short or non-calendar years are labelled in the column header
    hdr = [pl.get("FY2021", "FY2021 (opening)")] + [pl.get(p, p if pmon.get(p, 12) == 12 else f"{p} ({pmon[p]}m)") for p in ("FY2022", "FY2023", "FY2024", "FY2025")]
    def plab(p):   # year-to-date column label: a short year-to-date (March year-end) is named by its months, e.g. "6M to Sep 2026"
        if p in YTD and t in SHORT_YTD:
            return pl.get(p) or f"{SHORT_YTD[t]}M to {YTD_END.get(t, ('', 'Sep'))[1]} {p[2:]}"
        return f"{yl} {p[2:]}" if p in YTD else p
    def ptxt(x):   # period codes inside narrative and register text for this company
        x = str(x or "")
        for p in YTD:
            if t in SHORT_YTD:
                x = x.replace(p, plab(p))
        return x
    header_row(ws, r, ["Metric"] + hdr + ["CAGR 2022–25", "", plab("9M2025"), plab("9M2026"), "YTD change", f"Basis / provenance (FY2025 · {plab('9M2026')})"])
    ws.cell(row=r, column=8).fill = PatternFill(None)
    r += 1
    rows, ratios = company_rows(sector)
    if TPL.get(sector) in ("corporate", "reit", "custom"):
        # the company ratios mirror the group sheet's ratio list (config), on revenue (REV_M = REV outside Energy;
        # in Energy the margin base keeps Aramco's other income related to sales)
        ratios = []
        for rk0, spec in cfg["ratios"].items():
            den = spec[1].replace("avg:", "").replace("ann:", "")
            if sector != "Energy" and TPL.get(sector) != "custom":
                den = den.replace("REV_M", "REV")
            ratios.append((spec[2], spec[0], den, True if spec[1].startswith("avg:") else ("ann" if spec[1].startswith("ann:") else False)))
            RK_OF[spec[2]] = rk0
    rowmap, growmap, ratmap = {}, {}, {}
    cnotes = ccfg.get("cell_notes", {})
    gnotes = ccfg.get("growth_notes", {})   # "CODE|period" -> {"tag": short visible tag, "text": comment}: e.g. growth from a low base
    def gtag(cell, key):
        g = gnotes.get(key)
        if g:
            cell.comment = Comment(g["text"], "analysis")
            if g.get("tag"):
                cell.number_format = ";".join(f'{x}" ({g["tag"]})"' for x in PCT.split(";")) + f';@" ({g["tag"]})"'
                ws.column_dimensions[cell.column_letter].width = max(ws.column_dimensions[cell.column_letter].width or 12, 18)
    for code, label, kind in rows:
        has = any((t, p, code) in facts_idx for p in PCOL)
        if not has and TPL.get(sector) == "custom":
            continue
        if not has and code in ("OIRS", "REV_M", "GP", "T1_COST", "T1_SUKUK", "DEBT", "LEASE_LIAB", "CASH", "NET_DEBT", "FFO", "DIST", "NAV_FV",
                                "FIN_COST", "DA_CF", "IMPAIR_CF", "GAIN_DISP", "FV_INV", "FFO_PUB", "DIST_REC", "DISP_PROC", "TA_FV", "UNITS",
                                "ST_DEP", "IP_CAPEX", "CAPEX_TOT", "LEASE_PAY", "FCF_AL", "INT_PAID_O", "INT_PAID_F", "INT_PAID_I", "FCF_AI", "CASH_REP", "ESC_IN_CASH",
                                "DEBT_BANK", "NHC_LOAN", "CFO_AFL", "DIST_PAID", "DIST_OWED", "DIST_NONCASH", "DIST_PAYABLE", "IP_NONCASH", "FFO_U"):
            continue
        if code in ("LEASE_PAY", "FCF_AL") and TPL.get(sector) == "corporate":
            # after-lease free cash flow is shown where lease payments are material: SAR 5m or more, or 5% of operating
            # cash flow, in any period shown
            lpv = [(float(facts_idx[(t, p, "LEASE_PAY")]["value_sar_m"]), abs(float(facts_idx[(t, p, "CFO")]["value_sar_m"])) if (t, p, "CFO") in facts_idx and facts_idx[(t, p, "CFO")]["value_sar_m"] not in ("", None) else 0.0)
                   for p in PCOL if (t, p, "LEASE_PAY") in facts_idx and facts_idx[(t, p, "LEASE_PAY")]["value_sar_m"] not in ("", None)]
            if not any(v >= 5 or (c and v >= 0.05 * c) for v, c in lpv):
                continue
        if kind == "val" and (ccfg.get("row_labels") or {}).get(code):
            label = ccfg["row_labels"][code]   # a company-specific basis, e.g. revenue from operations only
        ws.cell(row=r, column=1, value=label).font = f(kind == "val" and not label.startswith("  "), size=9)
        if kind == "val":
            rowmap[code] = r
            for p, col in PCOL.items():
                if p == "FY2021" and code not in STOCKS and code not in ("TA", "EQ_ATTR", "LOANS", "EQ_ORD", "T1_SUKUK", "DEPOSITS", "TE", "CASH", "ST_DEP", "DEBT", "LEASE_LIAB", "NET_DEBT", "NAV_FV", "TA_FV", "UNITS", "CASH_REP", "ESC_IN_CASH", "DEBT_BANK", "NHC_LOAN"):
                    ws[f"{col}{r}"].fill = OPEN_FILL
                    continue
                cell = ws[f"{col}{r}"]
                cell.value = lookup(sdisp(t, f"{t}-{p}-{code}"))
                cell.number_format = NUM
                cell.font = f(color=GREEN, size=9)
                if p.startswith("9M"):
                    cell.fill = YTD_FILL
                if p == "FY2021":
                    cell.fill = OPEN_FILL
                fx = facts_idx.get((t, p, code))
                if fx and (fx["provenance"] in ("R", "C") or fx.get("note")):
                    txt = {"R": "Restated comparative used", "C": "Calculated"}.get(fx["provenance"], "")
                    if fx["provenance"] == "R" and orig_shown(fx):
                        txt += f' (originally {float(fx["original_value"]):,.1f} in {pretty_src(fx["original_source"])})'
                    if fx["provenance"] == "C":
                        txt += f': {fx["location"]}'
                    if fx.get("note"):
                        txt += " " + fx["note"]
                    cell.comment = Comment(client_text(txt)[:900], "analysis")
            if any(f"{t}|{y}" in ds["sector"].get("short_fy", {}) for y in ("FY2022", "FY2023", "FY2024", "FY2025")):
                ws[f"G{r}"] = "n.m."   # the FY2022–FY2025 span includes a short financial year, so it is not three years
                ws[f"G{r}"].comment = Comment("Not meaningful: FY2022–FY2025 includes a short financial year, so the span is not three years (see the company's data notes).", "analysis")
            else:
                ws[f"G{r}"] = f'=IF(AND(ISNUMBER(F{r}),ISNUMBER(C{r})),IF(AND(C{r}>={MINB[0]},F{r}>0),(F{r}/C{r})^(1/3)-1,"n.m."),"")'
            ws[f"G{r}"].number_format = PCT
            gtag(ws[f"G{r}"], f"{code}|CAGR")
            ws[f"K{r}"] = growth_formula(f"J{r}", f"I{r}")
            ws[f"K{r}"].number_format = PCT
            ws[f"K{r}"].fill = YTD_FILL
            gtag(ws[f"K{r}"], f"{code}|9M2026")
            prov = []
            for p in ("FY2025", "9M2026"):
                fx = facts_idx.get((t, p, code))
                if fx:
                    loc = fx.get("pdf_pages") and f'PDF p.{fx["pdf_pages"]}' or fx["location"]
                    prov.append(f'{pdisp(t, p)}: {fx["provenance"]} · {pretty_src(fx["source_id"])} · {loc}')
            ws[f"L{r}"] = " | ".join(prov)
            ws[f"L{r}"].font = f(color=GREY, size=8)
        else:
            if code not in rowmap:
                continue
            vr = rowmap[code]
            growmap[code] = r
            for p in ("FY2023", "FY2024", "FY2025"):
                prev = {"FY2023": "FY2022", "FY2024": "FY2023", "FY2025": "FY2024"}[p]
                sf = ds["sector"].get("short_fy", {})
                if f"{t}|{p}" in sf or f"{t}|{prev}" in sf:
                    ws[f"{PCOL[p]}{r}"] = "n.m."   # short financial year after a year-end change
                    ws[f"{PCOL[p]}{r}"].comment = Comment("Not meaningful: one of the two years is a short financial year after a year-end change (see the company's data notes).", "analysis")
                    continue
                ws[f"{PCOL[p]}{r}"] = growth_formula(f"{PCOL[p]}{vr}", f"{PCOL[prev]}{vr}")
                ws[f"{PCOL[p]}{r}"].number_format = PCT
                gtag(ws[f"{PCOL[p]}{r}"], f"{code}|{p}")
            for col in "CDEFGIJK":
                ws[f"{col}{r}"].font = f(italic=True, size=9)
        r += 1
        if kind == "val" and code == "NET_DEBT" and "ST_DEP" in rowmap and any(
                (facts_idx.get((t, p, "ST_DEP")) or {}).get("value_sar_m") not in ("", None) for p in PCOL):
            # memo: net debt before deducting short-term deposits (deposits held outside cash can carry most of a net cash position)
            nd, sd = rowmap["NET_DEBT"], rowmap["ST_DEP"]
            ws.cell(row=r, column=1, value="  Net debt before short-term deposits (memo: net debt + deposits)").font = f(italic=True, size=9)
            for p, col in PCOL.items():
                c = ws[f"{col}{r}"]
                c.value = f'=IF(ISNUMBER({col}{nd}),{col}{nd}+N({col}{sd}),"")'
                c.number_format = NUM
                c.font = f(italic=True, size=9)
                if p.startswith("9M"):
                    c.fill = YTD_FILL
                if p == "FY2021":
                    c.fill = OPEN_FILL
            ws[f"L{r}"] = "Memo only: the headline net debt deducts short-term deposits, as for every company."
            ws[f"L{r}"].font = f(color=GREY, size=8)
            r += 1
    r += 1
    ws.cell(row=r, column=1, value="Ratios (calculated from the rows above; averages = (opening + closing) ÷ 2)").font = f(True, size=9)
    r += 1
    for label, num, den, avg in ratios:
        if "-" in num:
            a, b = num.split("-")
            if a not in rowmap:
                continue
            numexpr = lambda col, a=a, b=b: (f"({col}{rowmap[a]}-N({col}{rowmap[b]}))" if b in rowmap else f"{col}{rowmap[a]}")
        else:
            if num not in rowmap:
                continue
            numexpr = lambda col, num=num: f"{col}{rowmap[num]}"
        if den not in rowmap:
            continue
        # a short year-to-date is annualised from its own months: say so in the label (e.g. "6M EBITDA annualised")
        rk_here = RK_OF.get(label, "")
        shown = (ccfg.get("ratio_labels") or {}).get(rk_here, label)   # a visible mark, e.g. a basis break in the 9M columns
        ws.cell(row=r, column=1, value=shown.replace("9M", f"{SHORT_YTD[t]}M") if t in SHORT_YTD else shown).font = f(size=9)
        if (ccfg.get("ratio_notes") or {}).get(rk_here):
            ws[f"L{r}"] = ccfg["ratio_notes"][rk_here]
            ws[f"L{r}"].font = f(color=GREY, size=8)
        # ratio key for the Overview links: the config ratio with the same numerator and denominator (bank pages use their own labels)
        pair = {(sp[0], sp[1].replace("avg:", "").replace("ann:", "")): k0 for k0, sp in (cfg.get("ratios") or {}).items()}
        ratmap[RK_OF.get(label) or pair.get((num, den), label)] = r
        for p in ["FY2022", "FY2023", "FY2024", "FY2025", "9M2025", "9M2026"]:
            col = PCOL[p]
            n = numexpr(col)
            ann = f"*12/{pmon[p]}" if pmon[p] != 12 and avg is True else ""
            if avg == "ann":
                d = f"({col}{rowmap[den]}" + (f"*12/{pmon[p]})" if pmon[p] != 12 else ")")
                cond = f"AND(ISNUMBER({col}{rowmap[den]}),ISNUMBER({col}{rowmap[num]}))"
                bk = "REV_M" if "REV_M" in rowmap else ("REV" if "REV" in rowmap else None)
                # n.m. when (annualised) EBITDA is below SAR 10m, or below 1% of revenue (close to zero for the company's size)
                small = f"OR({d}<10,AND(N({col}{rowmap[bk]})>0,{col}{rowmap[den]}<0.01*N({col}{rowmap[bk]})))" if bk else f"{d}<10"   # N(): AND/OR evaluate every argument, so a blank base must not raise #VALUE!
                ws[f"{col}{r}"] = f'=IF({cond},IF({small},"n.m.",{n}/{d}),"")'
                ws[f"{col}{r}"].number_format = XF
                ws[f"{col}{r}"].font = f(size=9)
                if p.startswith("9M"):
                    ws[f"{col}{r}"].fill = YTD_FILL
                continue
            if avg:
                oc = PCOL[OPENING[p]]
                d = f"AVERAGE({col}{rowmap[den]},{oc}{rowmap[den]})"
                cond = f"AND(ISNUMBER({col}{rowmap[den]}),ISNUMBER({oc}{rowmap[den]}),ISNUMBER({col}{rowmap[num.split('-')[0]]}))"
            else:
                d = f"{col}{rowmap[den]}"
                cond = f"AND(ISNUMBER({col}{rowmap[den]}),ISNUMBER({col}{rowmap[num.split('-')[0]]}))"
            if den == "LOANS" and num == "ECL_LOANS":
                ws[f"{col}{r}"] = f'=IF({cond},IF({d}<>0,{n}{ann}/{d}*10000,""),"")'
                ws[f"{col}{r}"].number_format = BP
                ws[f"{col}{r}"].font = f(size=9)
                if p.startswith("9M"):
                    ws[f"{col}{r}"].fill = YTD_FILL
                continue
            bp = "*10000" if (cfg.get("ratio_fmt") or {}).get(rk_here) == "bp" else ""
            if (den in ("REV", "REV_M", "TOI") or den in FLOOR) and not avg:
                ws[f"{col}{r}"] = f'=IF({cond},IF({d}<{MINB[0]},"n.m.",{n}{ann}/{d}),"")'
            elif avg:
                ws[f"{col}{r}"] = f'=IF({cond},IF({d}<=0,"n.m.",{n}{ann}/{d}{bp}),"")'
            else:
                ws[f"{col}{r}"] = f'=IF({cond},IF({d}<>0,{n}{ann}/{d},""),"")'
            ws[f"{col}{r}"].number_format = RFMT.get((cfg.get("ratio_fmt") or {}).get(rk_here)) or (PCT2 if den in ("LOANS", "TA") else PCT)
            ws[f"{col}{r}"].font = f(size=9)
            if p.startswith("9M"):
                ws[f"{col}{r}"].fill = YTD_FILL
            note = cnotes.get(f"{RK_OF.get(label, '')}|{p}")
            if note:
                ws[f"{col}{r}"].comment = Comment(note, "analysis")
        # the multiple has its own branch above; attach its notes too
        for p in ["FY2022", "FY2023", "FY2024", "FY2025", "9M2025", "9M2026"]:
            note = cnotes.get(f"{RK_OF.get(label, '')}|{p}")
            if note and avg == "ann":
                ws[f"{PCOL[p]}{r}"].comment = Comment(note, "analysis")
        r += 1
    if "UNITS" in rowmap:   # funds: per-unit figures on the units in issue at the period end
        r += 1
        ws.cell(row=r, column=1, value="Per unit (SAR; units in issue at the period end; half-years not annualised)").font = f(True, size=9)
        r += 1
        for key, lab, code in (("FFO_PU", "FFO per unit (calculated)", "FFO"), ("FFO_PUB_PU", "FFO per unit (as published)", "FFO_PUB"), ("DPU", "Distributions per unit", "DIST"),
                               ("NAV_PU", "Net assets per unit, property at fair value", "NAV_FV"), ("BV_PU", "Net assets per unit, book value", "EQ_ATTR")):
            if code not in rowmap:
                continue
            ws.cell(row=r, column=1, value=lab).font = f(size=9)
            ratmap[key] = r
            for p in ["FY2022", "FY2023", "FY2024", "FY2025", "9M2025", "9M2026"]:
                col = PCOL[p]
                x, u = f"{col}{rowmap[code]}", f"{col}{rowmap['UNITS']}"
                ws[f"{col}{r}"] = f'=IF(AND(ISNUMBER({x}),ISNUMBER({u})),{x}/{u},"")'
                ws[f"{col}{r}"].number_format = '0.00;(0.00);0.00'
                ws[f"{col}{r}"].font = f(size=9)
                if p.startswith("9M"):
                    ws[f"{col}{r}"].fill = YTD_FILL
            r += 1
    ws.cell(row=r, column=1, value="* Other income related to sales (Aramco only) is government compensation for regulated domestic prices. It is inside operating income, EBITDA and profit, so margins use revenue plus this income; revenue growth and sector totals use IFRS revenue." if sector == "Energy" else "").font = f(italic=True, color=GREY, size=8)
    r += 2

    # ---------------- B. growth bridge
    r = section(ws, r, f"B. Reported vs like-for-like growth of {cfg['top_line_name'].lower()} (percentage points of prior-period {cfg['top_line_name'].lower()})")
    comps = [f"{a}/{b}" for a, b in PAIRS]
    yl_c = f"{SHORT_YTD[t]}M" if t in SHORT_YTD else yl
    header_row(ws, r, ["Bridge step", "FY23 vs FY22", "FY24 vs FY23", "FY25 vs FY24", f"{yl_c}26 vs {yl_c}25"], start_col=1)
    ws.cell(row=r, column=6, value="Adjustment basis (see Adjustments sheet)").font = f(True, size=9)
    r += 1
    toprow = rowmap.get(top)
    colpairs = [("D", "C"), ("E", "D"), ("F", "E"), ("J", "I")]
    steps = [("perimeter", "Perimeter (acquisitions / disposals)"), ("fx", "FX translation"),
             ("hyperinflation", "Hyperinflation (IAS 29)"), ("accounting_other", "Accounting / presentation / other"),
             ("new_capacity", "New capacity (organic expansion)")]
    rep_row = r
    sfy = ds["sector"].get("short_fy", {})
    short_col = [f"{t}|{a}" in sfy or f"{t}|{b}" in sfy for a, b in PAIRS]   # a comparison across a short year: not meaningful
    def _has(p):
        x = facts_idx.get((t, p, top))
        return bool(x) and x.get("value_sar_m") not in ("", None)
    nodata_col = [not (_has(a) and _has(b)) for a, b in PAIRS]   # no top line in one of the periods: nothing to bridge
    ws.cell(row=r, column=1, value="Reported growth").font = f(True, size=9)
    for i, (cc, pc) in enumerate(colpairs):
        if short_col[i]:
            c = ws.cell(row=r, column=2 + i, value="n.m.")
            c.comment = Comment("Not meaningful: one of the two years is a short financial year, so the periods are not comparable (see the data notes).", "analysis")
            continue
        ws.cell(row=r, column=2 + i, value=growth_formula(f"{cc}{toprow}", f"{pc}{toprow}")).number_format = PCT
    r += 1
    BAS = {"none identified": "none", "not determinable": "n.d.", "disclosed": "disclosed", "calculated": "calculated", "estimated": "estimated"}
    SHORTC = {"FY2023/FY2022": "FY23", "FY2024/FY2023": "FY24", "FY2025/FY2024": "FY25", "9M2026/9M2025": f"{yl_c}26"}
    step_rows = {}
    for key, label in steps:
        label = (cfg.get("step_labels") or {}).get(key, label)
        if key == "new_capacity" and TPL.get(sector) == "bank":
            label = "New capacity: not applicable to banks (like-for-like = organic)"
        ws.cell(row=r, column=1, value=f"  less: {label}").font = f(size=9)
        step_rows[key] = r
        bases = []
        for i, comp in enumerate(comps):
            pc = colpairs[i][1]
            if short_col[i]:
                ws.cell(row=r, column=2 + i, value="n.m.")
                continue
            mine = [a for a in adj_rows if a.get("ticker") == t and a.get("comparison") == comp and a.get("bridge_step") == key]
            if not mine and nodata_col[i]:
                continue   # no revenue in one of the two periods (e.g. a REIT fact sheet, a company not yet formed): left blank
            if not mine:
                ws.cell(row=r, column=2 + i, value="not assessed")   # no register entry: never shown as a zero
                bases.append(f"{SHORTC[comp]}: not assessed")
                continue
            bases.append(f"{SHORTC[comp]}: " + "/".join(sorted({BAS.get(a.get('basis', ''), a.get('basis', '')) for a in mine})))
            amt = f'SUMIFS(Adjustments!$F:$F,Adjustments!$B:$B,"{t}",Adjustments!$C:$C,"{sdisp(t, comp)}",Adjustments!$D:$D,"{key}")'
            nd = f'COUNTIFS(Adjustments!$B:$B,"{t}",Adjustments!$C:$C,"{sdisp(t, comp)}",Adjustments!$D:$D,"{key}",Adjustments!$G:$G,"not determinable")'
            ws.cell(row=r, column=2 + i, value=f'=IF({nd}>0,"not determinable",IF(AND(ISNUMBER({pc}{toprow}),N({pc}{toprow})>0),{amt}/{pc}{toprow},""))').number_format = PCT
        c = ws.cell(row=r, column=6, value=" · ".join(bases))
        c.font = f(size=8, color=GREY)
        r += 1
    org_row = r
    ws.cell(row=r, column=1, value=ccfg.get("organic_label") or "Organic growth").font = f(True, size=9)   # config: a company whose steps cover acquisitions only
    for i in range(4):
        col = get_column_letter(2 + i)
        pre = [f"{col}{step_rows[k]}" for k in ("perimeter", "fx", "hyperinflation", "accounting_other")]
        if short_col[i]:
            ws.cell(row=r, column=2 + i, value="n.m.")
            continue
        ws.cell(row=r, column=2 + i, value=f'=IF(NOT(ISNUMBER({col}{rep_row})),IF(ISTEXT({col}{rep_row}),{col}{rep_row},""),IF(OR({",".join(f"ISTEXT({x})" for x in pre)}),"not determinable",{col}{rep_row}-{"-".join(pre)}))').number_format = PCT
    r += 1
    ws.cell(row=r, column=1, value="Like-for-like growth (existing business)").font = f(True, size=9)
    for i in range(4):
        col = get_column_letter(2 + i)
        if short_col[i]:
            ws.cell(row=r, column=2 + i, value="n.m.").fill = SUB_FILL
            continue
        ws.cell(row=r, column=2 + i, value=f'=IF(NOT(ISNUMBER({col}{org_row})),IF({col}{org_row}="n.m.","n.m.",IF(ISTEXT({col}{org_row}),"not determinable","")),IF(ISTEXT({col}{step_rows["new_capacity"]}),"not determinable",{col}{org_row}-{col}{step_rows["new_capacity"]}))').number_format = PCT
        ws.cell(row=r, column=2 + i).fill = SUB_FILL
    if toprow is None:   # a company without the group's top line (an investment company without operating revenue): no bridge
        for rr in range(rep_row, r + 1):
            for i in range(4):
                c = ws.cell(row=rr, column=2 + i, value="n.a.")
                c.number_format = "General"
            c = ws.cell(row=rr, column=6)
            c.value = f"No {cfg['top_line_name'].lower()}: no bridge applies" if rr == rep_row else None
            c.font = f(size=8, color=GREY)
    if FLOOR:   # "not determinable" is wider than the columns of the fund pages
        for rr in range(rep_row, r + 1):
            for i in range(4):
                ws.cell(row=rr, column=2 + i).alignment = Alignment(horizontal="right", shrink_to_fit=True)
    r += 1
    # memo rows under the bridge (config constituents[t]["bridge_memos"]): a measure the company discloses itself (e.g. growth
    # excluding only an acquisition, or its like-for-like store sales), shown beside the bridge and never used inside it
    for mm in (ccfg.get("bridge_memos") or []):
        ws.cell(row=r, column=1, value=f"  memo: {mm['label']}").font = f(italic=True, size=9)
        for i, comp in enumerate(comps):
            v = (mm.get("values") or {}).get(comp)
            if v is not None:
                c = ws.cell(row=r, column=2 + i, value=v)
                c.font = f(italic=True, size=9)
                c.alignment = Alignment(horizontal="right")
        if mm.get("note"):
            c = ws.cell(row=r, column=6, value=mm["note"])
            c.font = f(size=8, color=GREY)
        r += 1
    lfl = narr.get("lfl_basis", {}) or {}
    for lab, keyn in (("LFL definition used", "definition_used"), ("Price / volume split", "price_volume_support"),
                      ("FX exposure", "fx_exposure"), ("Confidence", "confidence")):
        ws.cell(row=r, column=1, value=lab).font = f(True, size=9)
        ws.merge_cells(start_row=r, start_column=2, end_row=r, end_column=12)
        ws.cell(row=r, column=2, value=client_text(str(lfl.get(keyn, "pending"))))
        ws.cell(row=r, column=2).alignment = Alignment(wrap_text=True, vertical="top")
        ws.cell(row=r, column=2).font = f(size=9)
        ws.row_dimensions[r].height = max(15, 13 * (len(str(lfl.get(keyn, ""))) // 140 + 1))
        r += 1
    pv = narr.get("price_volume", []) or []
    if pv:
        ws.cell(row=r, column=1, value="Price / volume / rate effects (where supported)").font = f(True, size=9)
        r += 1
        for item in pv:
            r = para(ws, r, f'• {ptxt(item.get("period", ""))}: {item.get("text", "")} [{item.get("basis", "")}; confidence {item.get("confidence", "")}; {item.get("source", "")}]')
    r += 1

    # ---------------- C. profit & margin drivers
    r = section(ws, r, "C. Profit and margin changes, including material one-offs")
    pm = narr.get("profit_and_margin", {}) or {}
    for d in pm.get("drivers", []) or []:
        r = para(ws, r, f'• {ptxt(d.get("period", ""))}: {d.get("driver", "")}  [{d.get("source", "")}]')
    ones = pm.get("one_offs", []) or []
    if ones:
        r = para(ws, r, "Gains are positive and losses negative. The items are listed for information: net profit and FFO are shown with them." if FLOOR else
                 "Amounts are pre-tax as disclosed. Reported profit is kept: an item is taken out of net profit only where the filing gives its tax or zakat effect and the minority share (column F).")
        header_row(ws, r, ["One-off item" + (" [income line]" if FLOOR else ""), "Period", "Amount SAR m", "Gain or loss" if FLOOR else "P&L line", "Source", "Tax and minority share"], fill=SUB_FILL, color=BLACK)
        r += 1
        for o in ones:
            ws.cell(row=r, column=1, value=client_text(o.get("item", ""))).font = f(size=9)
            ws.cell(row=r, column=1).alignment = Alignment(wrap_text=True)
            ws.cell(row=r, column=2, value=ptxt(o.get("period", ""))).font = f(size=9)
            amt = o.get("amount_sar_m")
            c = ws.cell(row=r, column=3, value=amt if isinstance(amt, (int, float)) else None)
            c.number_format = NUM1; c.font = f(color=BLUE, size=9)
            ws.cell(row=r, column=4, value=o.get("line", "")).font = f(size=9)
            ws.cell(row=r, column=5, value=o.get("source", "")).font = f(color=GREY, size=8)
            ws.cell(row=r, column=6, value=client_text(o.get("tax_nci", ""))).font = f(size=8)
            ws.merge_cells(start_row=r, start_column=6, end_row=r, end_column=12)
            ws.cell(row=r, column=6).alignment = Alignment(wrap_text=True, vertical="top")
            ws.row_dimensions[r].height = 26 if len(o.get("tax_nci", "") or "") < 90 else 38
            if FLOOR:   # income line under the item, so that it is not cut off in its narrow column
                ws.cell(row=r, column=1, value=client_text(f'{o.get("item", "")} [{o.get("line", "")}]'))
                ws.cell(row=r, column=4, value="gain" if isinstance(amt, (int, float)) and amt > 0 else "loss")
                ws.row_dimensions[r].height = 13 * max(2, -(-len(ws.cell(row=r, column=1).value) // 46))
            r += 1
    if not pm:
        r = para(ws, r, "Pending.")
    r += 1
    for i_, lt in enumerate(ccfg.get("linked_tables") or [], start=1):
        r = linked_table(ws, r, dict(lt, title=f"C{i_}. {lt['title']}"))
    # ---------------- D. developments
    r = section(ws, r, "D. Key developments: operations, capacity, acquisitions, strategy, business mix")
    devs = narr.get("developments", []) or []
    if devs:
        header_row(ws, r, ["Development", "Date", "Category"], fill=SUB_FILL, color=BLACK)
        ws.cell(row=r, column=4, value="Source").font = f(True, size=9)
        r += 1
        for d in devs:
            ws.cell(row=r, column=1, value=client_text(d.get("text", ""))).font = f(size=9)
            ws.cell(row=r, column=1).alignment = Alignment(wrap_text=True, vertical="top")
            ws.cell(row=r, column=2, value=str(d.get("date", ""))).font = f(size=9)
            ws.cell(row=r, column=3, value=d.get("category", "")).font = f(size=9)
            ws.merge_cells(start_row=r, start_column=4, end_row=r, end_column=12)
            ws.cell(row=r, column=4, value=d.get("source", "")).font = f(color=GREY, size=8)
            ws.row_dimensions[r].height = max(26, 13 * (len(d.get("text", "")) // 55 + 1))
            r += 1
    else:
        r = para(ws, r, "Pending.")
    r += 1
    # ---------------- E. what it means
    r = section(ws, r, "E. What it means")
    wim = narr.get("what_it_means", {}) or {}
    for lab in ("improved", "weakened", "why", "uncertain"):
        if wim.get(lab):
            r = para(ws, r, f"{lab.capitalize()}: {wim[lab]}")
    if narr.get("confidence_overall"):
        r = para(ws, r, f'Overall confidence: {narr["confidence_overall"]}', bold=True)
    r += 1
    # ---------------- F. data notes
    r = section(ws, r, "F. Data quality notes for this company")
    for n in narr.get("data_notes", []) or []:
        r = para(ws, r, "• " + n)
    ws.freeze_panes = "B7"
    CROW[t] = (sheetname, dict(rowmap), growmap, ratmap)
    return ws


def build_sector(wb, sector, cfg, ds, narr, comp_sheets):
    sname = f"{sector}_{UNIT[0].capitalize()}"
    ws = wb.create_sheet(sname, 4 + ORDER.index(sector))
    tickers = ds["tickers"]
    top, prof = cfg["top_line"], cfg["profit"]
    largest = ds["sector"]["largest_by_top_line_FY2025"]
    yl, ym = cfg.get("ytd_label", "9M"), int(cfg.get("ytd_months", 9))
    # config "matched_ytd" {"why": ...}: both part-year columns use the companies that have the figure at both dates (as analyze.py)
    M9 = cfg.get("matched_ytd") or {}
    y9h = [f"{yl} 2025 (matched)", f"{yl} 2026 (matched)"] if M9 else [f"{yl} 2025", f"{yl} 2026"]
    title(ws, f"{cfg.get('name', sector)} summary, FY2022–FY2025 and {yl} 2026",
          f"SAR million. {UNIT[0].capitalize()} totals are sums of the listed companies' reported results, not consolidated {UNIT[0]} figures. "
          f"{UNIT[0].capitalize()} ratios are calculated from summed numerators and denominators, never averaged. "
          f"{UNIT[0].capitalize()} growth uses a matched sample (companies with data in both periods). {yl} columns are partial-year and "
          + ("use the same companies in both years." if M9 else f"compared only with {yl} 2025.") + f" Constituents: {len(tickers)} compan{'y' if len(tickers) == 1 else 'ies'}. {cfg.get('classification_note', '')}")
    ws.column_dimensions["A"].width = cfg.get("label_width") or (54 if TPL.get(sector) == "reit" and FLOOR else 42)
    for col in "BCDEFGHIJKL" + ("MNOPQ" if M9 else ""):
        ws.column_dimensions[col].width = 12
    periods = ["FY2021", "FY2022", "FY2023", "FY2024", "FY2025", "9M2025", "9M2026"]
    pc = {p: get_column_letter(2 + i) for i, p in enumerate(periods)}   # B..H

    # calc block at the bottom: matrices for each needed metric
    needed = {top, prof}
    for rk, spec in cfg["ratios"].items():
        for part in (spec[0], spec[1].replace("avg:", "").replace("ann:", "")):
            for m in part.split("-"):
                needed.add(m)
    needed |= set(cfg.get("table_metrics") or []) if TPL.get(sector) == "custom" else ({"EBITDA_C", "EBITDA_U", "OPINC", "CAPEX", "FCF", "LEASE_PAY", "FCF_AL", "REV_M", "CFO", "NET_DEBT", "DEBT", "LEASE_LIAB", "EQ_ATTR"} if TPL.get(sector) == "corporate" else
               ({"FFO", "DIST", "REV_M", "NET_DEBT", "DEBT", "NAV_FV"} | (set(cfg.get("table_metrics") or []) if FLOOR else set())) if TPL.get(sector) == "reit" else {"NSCI", "FEES_NET", "OPEX_PRE", "IMPAIR_TOTAL", "PPOP"})
    if TPL.get(sector) == "corporate" and "IP_CAPEX" in cfg.get("table_metrics", []):
        needed |= {"IP_CAPEX"}
    for mt in cfg.get("matched_tables") or []:
        needed |= set(mt.get("require") or [])
        for row in mt["rows"]:
            needed |= {row.get("metric"), row.get("num"), row.get("den")}
    needed |= set(cfg.get("extra_totals") or [])
    needed = [m for m in needed if m]
    base = 400 if not SPLIT[0] else 600
    mat = {}
    r = base
    ws.cell(row=r - 1, column=1, value="Calculation block: company x period matrices pulled from Data (inputs to the tables above)").font = f(True, GREY, 9)
    for m in sorted(needed):
        header_row(ws, r, [m] + periods, fill=SUB_FILL, color=BLACK)
        r += 1
        first = r
        for t in tickers:
            cal = (ds["sector"].get("calendar") or {}).get(t)
            ws.cell(row=r, column=1, value=f'{ds["companies"][t]["name"]} ({t})' + (", calendar basis" if cal else "")).font = f(size=9)
            for p in periods:
                c = ws[f"{pc[p]}{r}"]
                if cal:   # a company with another year-end, put on calendar years for the comparison
                    if p in cal:
                        c.value = lookup(sdisp(t, f"{t}-{cal[p]}-{m}"))
                        c.number_format = NUM
                        c.font = f(color=GREEN, size=9)
                    continue
                STOCK = {"TA", "TE", "EQ_ATTR", "EQ_ORD", "CASH", "ST_DEP", "DEBT", "LEASE_LIAB", "NET_DEBT", "NAV_FV", "TA_FV", "UNITS", "LOANS", "DEPOSITS", "T1_SUKUK"} | STOCKS
                if f"{t}|{p}" in ds["sector"].get("ytd_not_9m", {}) or (f"{t}|{p}" in ds["sector"].get("short_fy", {}) and m not in STOCK):
                    c.value = None   # YTD shorter than nine months, or a short year's flows: excluded from sector totals
                    continue
                c.value = lookup(sdisp(t, f"{t}-{p}-{m}"))
                c.number_format = NUM
                c.font = f(color=GREEN, size=9)
            r += 1
        mat[m] = (first, r - 1)
    # helper flags: 1 where a company's average (opening + closing) denominator is positive. Group returns on equity
    # leave out companies with zero or negative average equity (their own ROE is n.m.)
    for rk, spec in cfg["ratios"].items():
        if not spec[1].startswith("avg:"):
            continue
        dm = spec[1][4:]
        key = f"POS_{dm}"
        if key in mat or dm not in mat:
            continue
        r += 1
        header_row(ws, r, [f"{key} (1 = average {dm} positive)"] + periods, fill=SUB_FILL, color=BLACK)
        r += 1
        first = r
        a0, _ = mat[dm]
        for i, t in enumerate(tickers):
            ws.cell(row=r, column=1, value=f'{ds["companies"][t]["name"]} ({t})').font = f(size=9)
            for p in periods:
                if p == "FY2021":
                    continue
                cur, opn = f"{pc[p]}{a0 + i}", f"{pc[OPENING[p]]}{a0 + i}"
                ws[f"{pc[p]}{r}"] = f'=IF(AND(ISNUMBER({cur}),ISNUMBER({opn})),IF({cur}+{opn}>0,1,0),0)'
                ws[f"{pc[p]}{r}"].font = f(color=GREY, size=9)
            r += 1
        mat[key] = (first, r - 1)
        r += 1

    chart_src = None   # rows feeding the revenue-by-company chart: every company, or the top 5 by FY2025 plus "Other"
    if len(tickers) > 6:
        ta0 = mat[top][0]
        cm = ds["sector"].get("calendar") or {}
        v25 = {x: (float((FIDX.get((x, cm[x]["FY2025"], top)) or {}).get("value_sar_m") or 0) if x in cm else
                   ((ds["companies"][x]["series"].get(top, {}).get("FY2025") or {}).get("v") or 0)) for x in tickers}
        top5 = sorted(tickers, key=lambda x: -v25[x])[:5]
        r += 1
        header_row(ws, r, [f"CHART: {top} top 5 by FY2025 + other"] + periods, fill=SUB_FILL, color=BLACK)
        hdr = r
        r += 1
        chart_src = []
        for x in top5:
            ws.cell(row=r, column=1, value=ds["companies"][x]["name"]).font = f(size=9)
            for p in FY:
                ws[f"{pc[p]}{r}"] = f"=N({pc[p]}{ta0 + tickers.index(x)})"
                ws[f"{pc[p]}{r}"].number_format = NUM
            chart_src.append((r, ds["companies"][x]["name"]))
            r += 1
        ws.cell(row=r, column=1, value=f"Other ({len(tickers) - 5} companies)").font = f(size=9)
        for p in FY:
            col = pc[p]
            ws[f"{col}{r}"] = f"=SUM({col}{mat[top][0]}:{col}{mat[top][1]})-SUM(" + ",".join(f"{col}{rr}" for rr, _ in chart_src) + ")"
            ws[f"{col}{r}"].number_format = NUM
        chart_src.append((r, f"Other ({len(tickers) - 5} companies)"))
        chart_hdr = hdr
        r += 1

    # rows feeding the 9M profit chart: tickers as labels (short, so they do not overlap), and companies with no 9M
    # figure in the sector totals in either year left out (no empty categories)
    p9 = ds["sector"]["all"][prof]["totals"]
    no9m = [x for x in tickers if x in p9.get("9M2025", {}).get("missing", []) and x in p9.get("9M2026", {}).get("missing", [])]
    r += 1
    header_row(ws, r, [f"CHART: {prof} {yl} by ticker"] + periods, fill=SUB_FILL, color=BLACK)
    ch2_hdr = r
    r += 1
    for x in tickers:
        if x in no9m:
            continue
        ws.cell(row=r, column=1, value=str(x)).font = f(size=9)
        for p in ("9M2025", "9M2026"):
            src_cell = f"{pc[p]}{mat[prof][0] + tickers.index(x)}"
            ws[f"{pc[p]}{r}"] = f'=IF(ISNUMBER({src_cell}),{src_cell},"")'
            ws[f"{pc[p]}{r}"].number_format = NUM
        r += 1
    ch2_last = r - 1

    def rng(m, p, exclude=None):
        a, b = mat[m]
        col = pc[p]
        return f"{col}{a}:{col}{b}"

    def row_of(m, t):
        return mat[m][0] + tickers.index(t)

    r = 5
    sec_rows = {}

    # rows of the totals blocks: the top line and profit (checked against analyze.py) plus the other table metrics the
    # commentary quotes, so every group figure in the text can be read off the sheet
    if TPL.get(sector) == "custom":
        TOT = [tuple(x) for x in cfg["totals"]]
    elif TPL.get(sector) == "corporate":
        TOT = [(top, cfg["top_line_name"]), ("EBITDA_C", "EBITDA (calculated)"), ("EBITDA_U", "EBITDA excl. identified one-offs"),
               (prof, "Net profit attributable to shareholders"), ("CFO", "Operating cash flow"), ("CAPEX", "Capex")]
        if "IP_CAPEX" in mat:
            TOT.append(("IP_CAPEX", "Investment-property spend"))
        TOT += [("FCF", "Free cash flow (headline, before deducting lease cash flows classified in financing)")]
        if "LEASE_PAY" in mat:
            TOT += [("LEASE_PAY", "Lease cash flows classified in financing"), ("FCF_AL", "Free cash flow after deducting lease cash flows classified in financing")]
        if "FCF_AI" in mat:
            TOT.append(("FCF_AI", "Free cash flow after interest and lease payments, each deducted once"))
        TOT += [("DEBT", "Borrowings (period-end)"), ("LEASE_LIAB", "Lease liabilities (period-end)"),
                ("NET_DEBT", "Net debt (period-end; negative = net cash)"), ("EQ_ATTR", "Equity attributable (period-end)")]
    elif TPL.get(sector) == "reit" and FLOOR:
        TOT = [(top, cfg["top_line_name"]), ("FIN_COST", "Finance costs"), (prof, cfg.get("profit_name", "Net profit attributable to shareholders")), ("FFO", "Funds from operations, FFO (calculated)"),
               ("FFO_U", "FFO without identified one-off items (analytical; full years)"), ("FFO_PUB", "FFO as published by the funds"), ("DIST", "Distributions for the period"), ("CFO", "Operating cash flow (as reported)"),
               ("CFO_AF", "Operating cash flow after finance costs paid (one basis)"), ("CFO_AFL", "Operating cash flow after finance costs and lease payments"),
               ("DIST_PAID", "Distributions: reported financing line (cash flow statements)"), ("IP_CAPEX", "Cash spent on property" if SPLIT[0] else "Property spend"),
               ("TA", "Total assets (book, period-end)"), ("DEBT", "Borrowings (period-end)"), ("NET_DEBT", "Net debt (period-end)"),
               ("EQ_ATTR", "Net assets (book, period-end)"), ("NAV_FV", "Net assets with property at fair value (period-end)")]
    elif TPL.get(sector) == "reit":
        TOT = [(top, cfg["top_line_name"]), (prof, "Net profit attributable to shareholders"), ("FFO", "Funds from operations (FFO)"),
               ("DIST", "Distributions declared"), ("DEBT", "Borrowings (period-end)"), ("NAV_FV", "Net assets at fair value (period-end)")]
    else:
        TOT = [(top, cfg["top_line_name"]), (prof, "Net profit attributable to shareholders")]
    TOT = [(m, lab) for m, lab in TOT if m in mat]

    # coverage rule (as analyze.py): a group figure needs the companies behind it to make up >= 75% of the block's
    # FY2025 top line; weights = the FY2025 top-line column of the calc block
    WR = rng(top, "FY2025")

    def wtot(excl):
        return f"(SUM({WR})-N({pc['FY2025']}{row_of(top, excl)}))" if excl else f"SUM({WR})"

    def cov(mask, excl):
        return f"SUMPRODUCT({mask},{WR})/{wtot(excl)}"

    def both9(m, excl=None):   # mask: a figure at both part-year dates
        return f"--ISNUMBER({rng(m, '9M2025')}),--ISNUMBER({rng(m, '9M2026')})" + (f",--(ROW({rng(m, '9M2025')})<>{row_of(m, excl)})" if excl else "")

    def totals_block(r, label, excl=None):
        # visible notes beside the main table (the 9M drivers and the bases behind a row), from the sector narrative
        tnotes = {} if excl else (narr.get("table_notes") or {})
        nc = 13 if M9 else 12   # first column of the notes
        r = section(ws, r, label, nc + 4 if tnotes else nc)
        header_row(ws, r, ["", "FY2022", "FY2023", "FY2024", "FY2025", "CAGR 2022–25", "", *y9h, "YTD change", "Companies (FY2025)"]
                   + ([f"Companies (both {yl})"] if M9 else []) + (["Notes: 9M drivers and bases"] if tnotes else []))
        if tnotes:
            for x in range(nc + 1, nc + 5):
                ws.column_dimensions[get_column_letter(x)].width = 12
                ws.cell(row=r, column=x).fill = HDR_FILL
            ws.merge_cells(start_row=r, start_column=nc, end_row=r, end_column=nc + 4)

        def n_in(m, p):
            return ds["sector"]["ex_largest" if excl else "all"][m]["totals"][p]["n"]

        def wrap_row(q):   # a label of more than one line: wrap it and centre the figures of the row
            n = str(ws.cell(row=q, column=1).value).count("\n") + 1
            ws.cell(row=q, column=1).alignment = Alignment(wrap_text=True, vertical="center")
            for x in range(2, 11):
                ws.cell(row=q, column=x).alignment = Alignment(vertical="center", horizontal=ws.cell(row=q, column=x).alignment.horizontal)
            ws.row_dimensions[q].height = max(ws.row_dimensions[q].height or 15, 12 * n + 3)

        def side_note(r1, r2, text):
            ws.merge_cells(start_row=r1, start_column=nc, end_row=r2, end_column=nc + 4)
            c = ws.cell(row=r1, column=nc, value=client_text(text))
            c.alignment = Alignment(wrap_text=True, vertical="top")
            c.font = f(size=9)
            # about 66 characters per line across L:P (width 60) at 9pt; 12pt per line, shared by the merged rows
            per = max(15, -(-(12 * -(-len(text) // 66) + 3) // (r2 - r1 + 1)))
            for rr in range(r1, r2 + 1):
                ws.row_dimensions[rr].height = max(ws.row_dimensions[rr].height or 15, per)
        r += 1
        cols = {"FY2022": "B", "FY2023": "C", "FY2024": "D", "FY2025": "E", "9M2025": "H", "9M2026": "I"}
        out = {}
        nblock = len(tickers) - (1 if excl else 0)
        for m, lab in TOT:
            ws.cell(row=r, column=1, value=lab).font = f(True, size=9)
            for p, col in cols.items():
                a, b = mat[m]
                # blank (not 0) when no company in the block reports the period
                cnt = f"SUMPRODUCT(--ISNUMBER({pc[p]}{a}:{pc[p]}{b}))"
                if M9 and p.startswith("9M"):   # the companies with the figure at both dates
                    k9 = both9(m, excl)
                    formula = f'=IF(SUMPRODUCT({k9})=0,"",IF({cov(k9, excl)}<0.75,"n.a.",SUMPRODUCT({k9},{rng(m, p)})))'
                elif excl:
                    i = row_of(m, excl)
                    cv = cov(f"--ISNUMBER({pc[p]}{a}:{pc[p]}{b}),--(ROW({pc[p]}{a}:{pc[p]}{b})<>{i})", excl)
                    formula = f'=IF({cnt}-ISNUMBER({pc[p]}{i})=0,"",IF({cv}<0.75,"n.a.",SUM({pc[p]}{a}:{pc[p]}{b})-N({pc[p]}{i})))'
                else:
                    cv = cov(f"--ISNUMBER({pc[p]}{a}:{pc[p]}{b})", None)
                    formula = f'=IF({cnt}=0,"",IF({cv}<0.75,"n.a.",SUM({pc[p]}{a}:{pc[p]}{b})))'
                ws[f"{col}{r}"] = formula
                ws[f"{col}{r}"].number_format = NUM
                tinfo = ds["sector"]["ex_largest" if excl else "all"][m]["totals"][p]
                if tinfo["missing"] and M9 and p.startswith("9M"):
                    ws[f"{col}{r}"].comment = Comment(f'The same {tinfo["n"]} companies in both {yl} columns. Not in them: ' + ", ".join(ds["companies"][x]["name"] for x in tinfo["missing"] if x in ds["companies"]) + f" (no figure for one of the two dates).", "analysis")
                elif tinfo["missing"]:
                    ws[f"{col}{r}"].comment = Comment(f'{tinfo["n"]} companies in this total; not in it (short year, period before listing, or not reported): ' + ", ".join(ds["companies"][x]["name"] for x in tinfo["missing"] if x in ds["companies"]), "analysis")
                if p.startswith("9M"):
                    ws[f"{col}{r}"].fill = YTD_FILL
            ws[f"K{r}"] = f'=SUMPRODUCT(--ISNUMBER({rng(m, "FY2025")}))' + (f"-ISNUMBER({pc['FY2025']}{row_of(m, excl)})" if excl else "")
            ws[f"K{r}"].alignment = Alignment(horizontal="right", indent=1)
            if M9:
                ws[f"L{r}"] = f"=SUMPRODUCT({both9(m, excl)})"
                ws[f"L{r}"].alignment = Alignment(horizontal="right", indent=1)
            vr = r
            out[m] = vr
            r += 1
            ws.cell(row=r, column=1, value="  growth (matched sample)").font = f(italic=True, size=9)
            for cur, pri in PAIRS:
                col = cols[cur]
                cr, prr = rng(m, cur), rng(m, pri)
                a, b = mat[m]
                if excl:
                    i = row_of(m, excl)
                    mask = f"--ISNUMBER({cr}),--ISNUMBER({prr}),--(ROW({cr})<>{i})"
                else:
                    mask = f"--ISNUMBER({cr}),--ISNUMBER({prr})"
                g0 = f'IF(AND(SUMPRODUCT({mask},{prr})>={MINB[0]},SUMPRODUCT({mask},{cr})>=0),SUMPRODUCT({mask},{cr})/SUMPRODUCT({mask},{prr})-1,"n.m.")'
                if FLOOR and not (n_in(m, cur) and n_in(m, pri)):   # nothing published for one of the periods: blank, not "n.m."
                    if cur.startswith("9M"):
                        ws[f"{col}{r}"].fill = YTD_FILL
                    continue
                ws[f"{col}{r}"] = f'=IFERROR(IF(SUMPRODUCT({mask},{WR})=0,{g0},IF({cov(mask, excl)}<0.75,"n.a.",{g0})),"n.m.")'
                ws[f"{col}{r}"].number_format = PCT
                if cur.startswith("9M"):
                    ws[f"{col}{r}"].fill = YTD_FILL
            # CAGR on matched FY2022/FY2025 sample
            c25, c22 = rng(m, "FY2025"), rng(m, "FY2022")
            # sample: companies with figures in every year FY2022-FY2025 (as analyze.py)
            mask = f"--ISNUMBER({c25}),--ISNUMBER({c22}),--ISNUMBER({rng(m, 'FY2023')}),--ISNUMBER({rng(m, 'FY2024')})" + (f",--(ROW({c25})<>{row_of(m, excl)})" if excl else "")
            c0 = f'IF(AND(SUMPRODUCT({mask},{c22})>={MINB[0]},SUMPRODUCT({mask},{c25})>0),(SUMPRODUCT({mask},{c25})/SUMPRODUCT({mask},{c22}))^(1/3)-1,"n.m.")'
            if not FLOOR or all(n_in(m, p) for p in FY):
                ws[f"F{vr}"] = f'=IFERROR(IF(SUMPRODUCT({mask},{WR})=0,{c0},IF({cov(mask, excl)}<0.75,"n.a.",{c0})),"n.m.")'
            ws[f"F{vr}"].number_format = PCT
            ginfo = ds["sector"]["ex_largest" if excl else "all"].get(m, {}).get("growth", {}).get("CAGR_2022_2025", {})
            samp = ginfo.get("sample", [])
            pool = [x for x in tickers if x != excl]
            if samp is not None and len(samp) < len(pool):
                left = [ds["companies"][x]["name"] for x in pool if x not in samp]
                ws[f"F{vr}"].comment = Comment(f"CAGR on the {len(samp)} of {len(pool)} companies with figures in every year 2022–2025; left out: " + ", ".join(left) + " (short year or missing year).", "analysis")
            if not FLOOR or (n_in(m, "9M2025") and n_in(m, "9M2026")):
                ws[f"J{vr}"] = f'=IF(ISNUMBER(I{r}),I{r},IF(I{r}="n.a.","n.a.","n.m."))'
            ws[f"J{vr}"].number_format = PCT
            tnote = (cfg.get("total_notes") or {}).get(f"{m}|YTD")
            if tnote and not excl:
                ws[f"J{vr}"].comment = Comment(tnote, "analysis")
            ws[f"J{vr}"].fill = YTD_FILL
            ws[f"I{r}"].fill = YTD_FILL
            if tnotes.get(m):
                side_note(vr, r, tnotes[m])
            r += 1
        # how many companies each top-line total covers (a short year or a missing filing leaves a company out)
        ws.cell(row=r, column=1, value=f"  companies in the {cfg['top_line_name'].lower()} total (of {nblock})").font = f(italic=True, size=9, color=GREY)
        for p, col in cols.items():
            cnt = f'SUMPRODUCT(--ISNUMBER({rng(top, p)}))' + (f"-ISNUMBER({pc[p]}{row_of(top, excl)})" if excl else "")
            if M9 and p.startswith("9M"):
                cnt = f"SUMPRODUCT({both9(top, excl)})"
            ws[f"{col}{r}"] = "=" + cnt
            ws[f"{col}{r}"].font = f(italic=True, size=9, color=GREY)
            tinfo = ds["sector"]["ex_largest" if excl else "all"][top]["totals"][p]
            if tinfo["missing"]:
                ws[f"{col}{r}"].comment = Comment("Not in this total: " + ", ".join(ds["companies"][x]["name"] for x in tinfo["missing"] if x in ds["companies"]) + ". A short financial year, a period before listing, or a figure the filings do not give.", "analysis")
        r += 1
        # ratios from totals
        snaps = []
        for rk, spec in cfg["ratios"].items():
            if rk in (cfg.get("ratios_company_only") or []):
                continue   # e.g. equity per share: no meaning for a group
            # config "matched_ytd_ratios": the part-year columns use only the companies that have the inputs at both dates, so the change is like with like
            mr = (cfg.get("matched_ytd_ratios") or {}).get(rk)
            rset = ds["sector"]["ratios_all" if not excl else "ratios_ex_largest"][rk]
            if not excl:
                ratio_rows[rk] = r
            ws.cell(row=r, column=1, value=(cfg.get("ratio_labels") or {}).get(rk, spec[2]).replace("{n}", str(rset["9M2026"]["n"]))).font = f(size=9)
            snap = None
            for p, col in cols.items():
                nparts = spec[0].split("-")
                dm = spec[1].replace("avg:", "").replace("ann:", "")
                avg = spec[1].startswith("avg:")
                annd = spec[1].startswith("ann:")
                masks = [f"--ISNUMBER({rng(nparts[0], p)})", f"--ISNUMBER({rng(dm, p)})"]
                if avg:
                    masks.append(f"--ISNUMBER({rng(dm, OPENING[p])})")
                if avg and f"POS_{dm}" in mat:
                    masks.append(f"--({rng(f'POS_{dm}', p)}=1)")   # companies with zero or negative average equity are left out
                if excl:
                    masks.append(f"--(ROW({rng(nparts[0], p)})<>{row_of(nparts[0], excl)})")
                own = list(masks)
                if (mr or M9) and p.startswith("9M"):
                    q = "9M2025" if p == "9M2026" else "9M2026"
                    masks += [f"--ISNUMBER({rng(nparts[0], q)})", f"--ISNUMBER({rng(dm, q)})"]
                    if M9 and avg:   # the opening balance of the other year too, so the sample is the same in both columns
                        masks.append(f"--ISNUMBER({rng(dm, OPENING[q])})")
                        if f"POS_{dm}" in mat:
                            masks.append(f"--({rng(f'POS_{dm}', q)}=1)")
                mk = ",".join(masks)
                if M9 and p == "9M2026":
                    ws[f"L{r}"] = f"=SUMPRODUCT({mk})"
                    ws[f"L{r}"].font, ws[f"L{r}"].alignment = f(size=9), Alignment(horizontal="right", indent=1)
                need = -(-nblock // 2)   # a group ratio needs at least half the companies; otherwise "n.a."
                used_n = f"SUMPRODUCT({mk})"
                # ROW() offsets differ per matrix: build masks on aligned matrices only (same ticker order)
                num = f"SUMPRODUCT({mk},{rng(nparts[0], p)})"
                if len(nparts) > 1:
                    num += f"-SUMPRODUCT({mk},{rng(nparts[1], p)})"
                if avg:
                    den = f"(SUMPRODUCT({mk},{rng(dm, p)})+SUMPRODUCT({mk},{rng(dm, OPENING[p])}))/2"
                    ann = f"*12/{ym}" if p.startswith("9M") else ""
                elif annd:
                    den, ann = f"SUMPRODUCT({mk},{rng(dm, p)})" + (f"*12/{ym}" if p.startswith("9M") else ""), ""
                else:
                    den, ann = f"SUMPRODUCT({mk},{rng(dm, p)})", ""
                fm = (cfg.get("group_ratio_fmt") or {}).get(rk) or (cfg.get("ratio_fmt") or {}).get(rk)
                if rk == "COR" and not fm:
                    ws[f"{col}{r}"] = f'=IFERROR(({num}){ann}/({den})*10000,"")'
                    ws[f"{col}{r}"].number_format = BP
                elif annd:
                    bk = "REV_M" if "REV_M" in mat else ("REV" if "REV" in mat else None)
                    # n.m. when group EBITDA (annualised) is below SAR 10m, or below 1% of the same companies' revenue
                    small = (f"OR(({den})<10,SUMPRODUCT({mk},{rng(dm, p)})<0.01*SUMPRODUCT({mk},{rng(bk, p)}))" if bk else f"({den})<10")
                    ws[f"{col}{r}"] = f'=IFERROR(IF({used_n}=0,"",IF({cov(mk, excl)}<0.75,"n.a.",IF({small},"n.m.",({num})/({den})))),"")'
                    ws[f"{col}{r}"].number_format = XF
                    if mr and p == "9M2026" and mr.get("snapshot"):   # the latest date alone, with every company that has the inputs at that date
                        snap = ws[f"{col}{r}"].value.replace(mk, ",".join(own))
                elif avg:
                    ws[f"{col}{r}"] = f'=IFERROR(IF({used_n}=0,"",IF({cov(mk, excl)}<0.75,"n.a.",IF(({den})<=0,"n.m.",({num}){ann}/({den}){"*10000" if fm == "bp" else ""}))),"")'
                    ws[f"{col}{r}"].number_format = RFMT.get(fm) or (PCT2 if rk in ("ROA", "NSCI_YLD") else PCT)
                else:
                    ws[f"{col}{r}"] = f'=IFERROR(IF({used_n}=0,"",IF({cov(mk, excl)}<0.75,"n.a.",({num}){ann}/({den}))),"")'
                    ws[f"{col}{r}"].number_format = RFMT.get(fm) or (XF if rk == "ND_EBITDA" else (PCT2 if rk in ("ROA", "NSCI_YLD") else PCT))
                rinfo = ds["sector"]["ratios_all" if not excl else "ratios_ex_largest"][rk][p]
                gnote = (cfg.get("cell_notes") or {}).get(f"{rk}|{p}")
                if gnote and not excl:
                    ws[f"{col}{r}"].comment = Comment(gnote, "analysis")
                if rinfo["excluded"]:
                    pre = (f"n.a.: the {rinfo['n']} of {nblock} companies with the inputs make up less than 75% of the group's FY2025 {cfg['top_line_name'].lower()}. "
                           if rinfo["v"] == "n.a." else f'{rinfo["n"]} of {nblock} companies. ')
                    ws[f"{col}{r}"].comment = Comment(((gnote + " ") if gnote and not excl else "") + pre + "Left out (missing inputs, short year" + (", or zero or negative average equity" if avg else "") + "): "
                                                      + ", ".join(ds["companies"][x]["name"] for x in rinfo["excluded"] if x in ds["companies"]), "analysis")
                if p.startswith("9M"):
                    ws[f"{col}{r}"].fill = YTD_FILL
            if mr:
                ws[f"J{r}"] = f'=IF(AND(ISNUMBER(H{r}),ISNUMBER(I{r})),I{r}-H{r},"")'
                ws[f"J{r}"].number_format, ws[f"J{r}"].font, ws[f"J{r}"].fill = '+0.00"x";-0.00"x";0.00"x"', f(size=9), YTD_FILL
            if mr:   # the change is small: two decimals; the label may run over two lines
                for col in cols.values():
                    ws[f"{col}{r}"].number_format = XF2
                wrap_row(r)
            if tnotes.get(rk) and not (mr and excl):
                side_note(r, r, tnotes[rk])
            r += 1
            if mr and mr.get("count"):   # companies behind the ratio in each column
                ws.cell(row=r, column=1, value=f"  companies in each column (of {nblock})").font = f(italic=True, size=9, color=GREY)
                for p, col in cols.items():
                    g_ = [f"--ISNUMBER({rng(m_, q)})" for q in (("9M2025", "9M2026") if p.startswith("9M") else (p,)) for m_ in (spec[0], spec[1].split(":")[-1])]
                    ws[f"{col}{r}"] = f"=SUMPRODUCT({','.join(g_ + ([f'--(ROW({rng(spec[0], p)})<>{row_of(spec[0], excl)})'] if excl else []))})"
                    ws[f"{col}{r}"].font = f(italic=True, size=9, color=GREY)
                r += 1
            if snap:
                snaps.append((mr["snapshot"], snap, ",".join(own)))
        for lab_, fx_, g_ in snaps:
            ws.cell(row=r, column=1, value=lab_).font = f(italic=True, size=9)
            ws[f"I{r}"] = fx_
            ws[f"I{r}"].number_format, ws[f"I{r}"].font, ws[f"I{r}"].fill = XF2, f(italic=True, size=9), YTD_FILL
            ws[f"J{r}"] = f'=SUMPRODUCT({g_})&" companies"'
            ws[f"J{r}"].font = f(italic=True, size=9, color=GREY)
            wrap_row(r)
            r += 1
        return r + 1, out

    def memo_block(r):
        """Under table 1: last year's part-year totals of every company that reported them, beside the matched totals. Not used in any change."""
        left = [t for t in tickers if t in ds["sector"]["all"][top]["totals"]["9M2025"]["missing"] and (FIDX.get((t, "9M2025", top)) or {}).get("value_sar_m") not in ("", None)]
        nm = ", ".join(ds["companies"][t]["name"] for t in left)
        r = para(ws, r, client_text(M9["why"]))
        header_row(ws, r, [f"Memo: {yl} 2025 with every company that reported it (not used in any change)", f"Matched, as above", f"{nm}", f"All that reported", "Companies"])
        ws.cell(row=r, column=1).alignment = Alignment(wrap_text=True, vertical="center")
        ws.row_dimensions[r].height = 28
        r += 1
        for m in M9["memo"]:
            if m in cfg["ratios"]:
                s0 = cfg["ratios"][m]
                nu, de = rng(s0[0], "9M2025"), rng(s0[1], "9M2025")
                own = lambda x: f"SUMPRODUCT(--ISNUMBER({nu}),--ISNUMBER({de}){x},{nu})/SUMPRODUCT(--ISNUMBER({nu}),--ISNUMBER({de}){x},{de})"
                lab = (cfg.get("ratio_labels") or {}).get(m, s0[2]).strip()
                fx = [f"=H{ratio_rows[m]}", "=" + "+".join(f"{pc['9M2025']}{row_of(s0[0], t)}" for t in left) + "/" + "+".join(f"{pc['9M2025']}{row_of(s0[1], t)}" for t in left) if len(left) == 1 else "", "=" + own("")]
                fm, cn = RFMT.get((cfg.get("group_ratio_fmt") or cfg.get("ratio_fmt") or {}).get(m)) or PCT, f"=SUMPRODUCT(--ISNUMBER({nu}),--ISNUMBER({de}))"
            else:
                lab = dict(TOT)[m]
                fx = [f"=H{sec_rows[m]}", "=" + "+".join(f"N({pc['9M2025']}{row_of(m, t)})" for t in left), f"=SUM({rng(m, '9M2025')})"]
                fm, cn = NUM, f"=SUMPRODUCT(--ISNUMBER({rng(m, '9M2025')}))"
            ws.cell(row=r, column=1, value=f"  {lab}").font = f(size=9, color=GREY)
            for col, v_, fmt in zip("BCDE", fx + [cn], [fm, fm, fm, "0"]):
                ws[f"{col}{r}"], ws[f"{col}{r}"].number_format = v_, fmt
                ws[f"{col}{r}"].font = f(size=9, color=GREY)
            r += 1
        return r + 1

    ratio_rows = {}
    r, sec_rows = totals_block(r, f"1. {UNIT[0].capitalize()} totals: " + (f"sum of the {len(tickers)} listed companies' reported results (not consolidated)"
                                                                            if len(tickers) > 1 else "one company"))
    TOTCELL.update({(sector, m, p): f"'{sname}'!${col}${rr}" for m, rr in sec_rows.items()
                    for p, col in (("FY2022", "B"), ("FY2023", "C"), ("FY2024", "D"), ("FY2025", "E"), ("9M2025", "H"), ("9M2026", "I"))})
    if M9:
        r = memo_block(r - 1) if M9.get("memo") else r
    if cfg.get("totals_notes"):   # notes on what the totals above leave out (shown under the table)
        r -= 1
        for n in cfg["totals_notes"]:
            r = para(ws, r, "Note: " + n, color=GREY)
        r += 1
    tcols = {"FY2022": "B", "FY2023": "C", "FY2024": "D", "FY2025": "E", "9M2025": "H", "9M2026": "I"}
    # what the totals cover: companies counted in each metric and period, and the dates the totals refer to
    if cfg.get("coverage_table") and len(tickers) > 1:
        r = section(ws, r, "1a. What the totals cover: companies included in each total, and the dates they refer to")
        header_row(ws, r, ["", "FY2022", "FY2023", "FY2024", "FY2025", "", "", f"{yl} 2025", f"{yl} 2026"])
        r += 1
        dates = cfg.get("coverage_dates") or {}
        ws.cell(row=r, column=1, value="Period covered / balance-sheet date").font = f(True, size=9)
        for p, col in tcols.items():
            c = ws[f"{col}{r}"]
            c.value = client_text(dates.get(p, ""))
            c.alignment = Alignment(wrap_text=True, vertical="top")
            c.font = f(size=8)
        ws.row_dimensions[r].height = 60 if dates else 15
        r += 1
        for m, lab in TOT:
            ws.cell(row=r, column=1, value=f"  {lab}: companies included (of {len(tickers)})").font = f(size=9)
            for p, col in tcols.items():
                ws[f"{col}{r}"] = f"=SUMPRODUCT(--ISNUMBER({rng(m, p)}))"
                ws[f"{col}{r}"].font = f(size=9)
                if p.startswith("9M"):
                    ws[f"{col}{r}"].fill = YTD_FILL
            r += 1
        for n in cfg.get("coverage_notes") or []:
            r = para(ws, r, n, color=GREY)
        r += 1
    # matched tables (config "matched_tables"): one fixed sample across the periods shown, so a change is not a change of coverage
    for mt in cfg.get("matched_tables") or []:
        pers = mt["periods"]
        req = mt["require"]
        out_ = set(mt.get("exclude") or [])
        sfy, y9 = ds["sector"].get("short_fy", {}), ds["sector"].get("ytd_not_9m", {})
        cmap = ds["sector"].get("calendar") or {}
        okp = lambda t, m, p: ((FIDX.get((t, cmap[t].get(p), m)) or {}).get("value_sar_m") not in ("", None) if t in cmap else
                               (FIDX.get((t, p, m)) or {}).get("value_sar_m") not in ("", None) and f"{t}|{p}" not in sfy and f"{t}|{p}" not in y9)
        # "sample": "period" = the companies with every input in that period (coverage printed); otherwise one sample for all periods shown
        per_p = mt.get("sample") == "period"
        smp = {p: [t for t in tickers if t not in out_ and all(okp(t, m, q) for m in req for q in ([p] if per_p else pers))] for p in pers}
        r = section(ws, r, mt["title"])
        heads = {p: (f"{yl} {p[2:]}" if p in YTD else p) for p in pers}
        cols_ = {p: tcols[p] for p in pers}
        hv = [""] * 10
        for p in pers:
            hv[ord(cols_[p]) - 65] = heads[p]
        if "9M2025" in pers and "9M2026" in pers:
            hv[9] = "Change"
        header_row(ws, r, hv)
        r += 1

        def mask(p):
            parts_ = [f"--ISNUMBER({rng(m, q)})" for m in req for q in ([p] if per_p else pers)]
            parts_ += [f"--(ROW({rng(req[0], p)})<>{row_of(req[0], x)})" for x in out_ if x in tickers]
            return ",".join(parts_)
        ws.cell(row=r, column=1, value=f"  {'funds' if TPL.get(sector) == 'reit' else 'companies'} in the sample (of {len(tickers)})").font = f(italic=True, size=9, color=GREY)
        for p in pers:
            ws[f"{cols_[p]}{r}"] = f"=SUMPRODUCT({mask(p)})"
            ws[f"{cols_[p]}{r}"].font = f(italic=True, size=9, color=GREY)
        cnt_row = r
        r += 1
        rr_of = {(x.get("metric") or x["label"]): r + i_ for i_, x in enumerate(mt["rows"])}   # known in advance, so a row can use a later one
        for i_, row in enumerate(mt["rows"]):
            ws.cell(row=r, column=1, value=row["label"]).font = f(row.get("bold", "num" in row), size=9)
            for p in pers:
                ann = f"*12/{ym}" if row.get("ann") and p in YTD else ""
                if "calc" in row:   # a formula over rows above, e.g. "{DEBT}-{CASH}"
                    fx = "=" + re.sub(r"\{([^}]+)\}", lambda k: f"{cols_[p]}{rr_of[k.group(1)]}", row["calc"]).replace("*ANN", f"*12/{ym}" if p in YTD else "")
                elif "num" in row:
                    fx = f'=IFERROR(SUMPRODUCT({mask(p)},{rng(row["num"], p)})/(SUMPRODUCT({mask(p)},{rng(row["den"], p)}){ann}),"")'
                else:
                    fx = f'=SUMPRODUCT({mask(p)},{rng(row["metric"], p)})'
                c = ws[f"{cols_[p]}{r}"]
                c.value = "n.a." if p in (row.get("na") or []) else fx   # "na": periods whose amount is not known for every company
                if p in (row.get("na") or []):
                    c.alignment = Alignment(horizontal="right")
                c.number_format = {"x": '0.00"x";(0.00"x");0.00"x"', "pct": PCT}.get(row.get("fmt"), NUM)
                c.font = f(row.get("bold", "num" in row), size=9)
                if p in YTD:
                    c.fill = YTD_FILL
            if "9M2025" in pers and "9M2026" in pers:
                c = ws[f"J{r}"]
                c.fill = YTD_FILL
                c.font = f(size=9)
                if row.get("fmt") == "x":
                    c.value, c.number_format = f"=I{r}-H{r}", '+0.00"x";-0.00"x";0.00"x"'
                elif row.get("fmt") == "pct":
                    c.value, c.number_format = f"=(I{r}-H{r})*100", PP
                else:
                    c.value, c.number_format = f'=IF(AND(H{r}>=5,I{r}>=0),I{r}/H{r}-1,"n.m.")', PCT
            rr_of[row.get("metric") or row["label"]] = r
            r += 1
        left = {p: [f"{ds['companies'][t]['name']}" for t in tickers if t not in smp[p]] for p in pers}
        if per_p:
            txt = "Not in the sample: " + "; ".join(f"{heads[p]}: {', '.join(left[p]) or 'none'}" for p in pers) + "."
        else:
            txt = f"Same {'funds' if TPL.get(sector) == 'reit' else 'companies'} in every period shown. Not in the sample: " + (", ".join(left[pers[0]]) or "none") + "."
        r = para(ws, r, txt + (" " + mt["note"] if mt.get("note") else ""), color=GREY)
        if mt.get("key"):
            MATCHED[(sector, mt["key"])] = dict(rows=rr_of, cols=cols_, count=cnt_row, sample=smp)
        r += 1
    for lt in cfg.get("linked_tables") or []:
        r = linked_table(ws, r, lt, rng=rng)
    # sensitivity beside the listed-company sum: the sum less one company another listed company consolidates
    for sv in cfg.get("sensitivities") or []:
        xt = sv["exclude"]
        if xt not in tickers:
            continue
        r = section(ws, r, sv["title"])
        header_row(ws, r, ["", "FY2022", "FY2023", "FY2024", "FY2025", "", "", f"{yl} 2025", f"{yl} 2026"])
        r += 1
        srow = {}
        for m in sv["metrics"]:
            if m not in sec_rows or m not in mat:
                continue
            lab = dict(TOT).get(m, m)
            ws.cell(row=r, column=1, value=f"{lab}: listed-company sum").font = f(size=9)
            ws.cell(row=r + 1, column=1, value=f"  excluding {ds['companies'][xt]['name']}").font = f(True, size=9)
            for p, col in tcols.items():
                ws[f"{col}{r}"] = f"={col}{sec_rows[m]}"
                ws[f"{col}{r + 1}"] = f'=IF(ISNUMBER({col}{sec_rows[m]}),{col}{sec_rows[m]}-N({pc[p]}{row_of(m, xt)}),"")'
                for rr in (r, r + 1):
                    ws[f"{col}{rr}"].number_format = NUM
                    ws[f"{col}{rr}"].font = f(size=9, bold=(rr == r + 1))
                    if p.startswith("9M"):
                        ws[f"{col}{rr}"].fill = YTD_FILL
            srow[m] = r + 1
            r += 2
        for dm, dlab in (("EBITDA_C", "EBITDA"), ("EBITDA_U", "EBITDA excl. identified one-offs")):
            if "NET_DEBT" not in srow or dm not in srow:
                continue
            # same matched basis as table 1's ratio: only companies with both net debt and EBITDA in the period
            ws.cell(row=r, column=1, value=f"  Net debt / {dlab}, excluding it (x; 9M annualised)").font = f(size=9)
            for p, col in tcols.items():
                ann = f"*12/{ym}" if p.startswith("9M") else ""
                mk = f"--ISNUMBER({rng('NET_DEBT', p)}),--ISNUMBER({rng(dm, p)}),--(ROW({rng('NET_DEBT', p)})<>{row_of('NET_DEBT', xt)})"
                ws[f"{col}{r}"] = f'=IFERROR(SUMPRODUCT({mk},{rng("NET_DEBT", p)})/(SUMPRODUCT({mk},{rng(dm, p)}){ann}),"")'
                ws[f"{col}{r}"].number_format = XF
                ws[f"{col}{r}"].font = f(size=9)
            r += 1
        if sv.get("note"):
            r = para(ws, r, sv["note"], color=GREY)
        r += 1
    lname = ds["companies"][largest]["name"]
    if len(tickers) > 1:   # a one-company group has no "excluding the largest" view
        r, _ = totals_block(r, f"2. Excluding the largest company ({lname}, largest by FY2025 {cfg['top_line_name'].lower()})", excl=largest)

    # 3. company contributions
    if len(tickers) > 1:
        r = section(ws, r, f"3. Company contribution: share of {UNIT[0]} and contribution to {UNIT[0]} growth")
    for m, lab in (((top, cfg["top_line_name"]), (prof, "Net profit attributable")) if len(tickers) > 1 else ()):
        header_row(ws, r, [f"{lab}: share of {UNIT[0]}" if m != prof else f"{lab}: share of the profits of companies in profit (loss = made a loss)",
                           "FY2022", "FY2023", "FY2024", "FY2025", "", "", *y9h])
        if m == prof:
            ws.cell(row=r, column=1).alignment = Alignment(wrap_text=True, vertical="center")
            ws.row_dimensions[r].height = 26
        r += 1
        for t in tickers:
            nm = ds["companies"][t]["name"]
            c = ws.cell(row=r, column=1, value=nm)
            c.hyperlink = f"#'{comp_sheets[t]}'!A1"
            c.font = f(color="0563C1", underline="single", size=9)
            for p, col in (("FY2022", "B"), ("FY2023", "C"), ("FY2024", "D"), ("FY2025", "E"), ("9M2025", "H"), ("9M2026", "I")):
                i = row_of(m, t)
                sh = f'IF(ISNUMBER({pc[p]}{i}),{pc[p]}{i}/SUM({rng(m, p)}),"")'
                if m == prof:   # a share of a total that nets losses against profits is not meaningful: shares of the profits of companies in profit
                    sh = f'IF(ISNUMBER({pc[p]}{i}),IF({pc[p]}{i}>0,{pc[p]}{i}/SUMIF({rng(m, p)},">0"),"loss"),"")'
                if M9 and p.startswith("9M"):   # shares of the matched total: blank for a company without both dates
                    k9, two = both9(m), f"AND(ISNUMBER({pc['9M2025']}{i}),ISNUMBER({pc['9M2026']}{i}))"
                    sh = (f'IF({two},IF({pc[p]}{i}>0,{pc[p]}{i}/SUMPRODUCT({k9},--({rng(m, p)}>0),{rng(m, p)}),"loss"),"")' if m == prof else
                          f'IF({two},{pc[p]}{i}/SUMPRODUCT({k9},{rng(m, p)}),"")')
                ws[f"{col}{r}"] = f'=IF({cov(f"--ISNUMBER({rng(m, p)})", None)}<0.75,"n.a.",{sh})'
                ws[f"{col}{r}"].number_format = PCT
            r += 1
        header_row(ws, r, [f"{lab}: contribution to {UNIT[0]} growth (pp; n.m. where {UNIT[0]} growth is n.m.)", "FY23 vs FY22", "FY24 vs FY23", "FY25 vs FY24", "", "", "", "", f"{yl}26 vs {yl}25"])
        ws.cell(row=r, column=1).alignment = Alignment(wrap_text=True, vertical="center")
        ws.row_dimensions[r].height = 26
        r += 1
        for t in tickers:
            ws.cell(row=r, column=1, value=ds["companies"][t]["name"]).font = f(size=9)
            for (cur, pri), col in zip(PAIRS, ("B", "C", "D", "I")):
                i = row_of(m, t)
                cr, prr = rng(m, cur), rng(m, pri)
                base = f"SUMPRODUCT(--ISNUMBER({cr}),--ISNUMBER({prr}),{prr})"
                now = f"SUMPRODUCT(--ISNUMBER({cr}),--ISNUMBER({prr}),{cr})"
                # a contribution is a share of the matched prior total: with a prior total below SAR 10m or negative (or a
                # negative current total) the sector growth is n.m. and the signs would reverse, so n.m. here too
                ws[f"{col}{r}"] = (f'=IF({cov(f"--ISNUMBER({cr}),--ISNUMBER({prr})", None)}<0.75,"n.a.",IF(AND(ISNUMBER({pc[cur]}{i}),ISNUMBER({pc[pri]}{i})),'
                                   f'IF(OR({base}<{MINB[0]},{now}<0),"n.m.",({pc[cur]}{i}-{pc[pri]}{i})/{base}),""))')
                ws[f"{col}{r}"].number_format = PCT
            r += 1
        if m == prof:   # the change in SAR m, which reads correctly whatever the sign of the base
            r += 1
            header_row(ws, r, [f"{lab}: change vs prior period (SAR m)", "FY23 vs FY22", "FY24 vs FY23", "FY25 vs FY24", "", "", "", "", f"{yl}26 vs {yl}25"])
            r += 1
            for t in tickers:
                ws.cell(row=r, column=1, value=ds["companies"][t]["name"]).font = f(size=9)
                for (cur, pri), col in zip(PAIRS, ("B", "C", "D", "I")):
                    i = row_of(m, t)
                    ws[f"{col}{r}"] = f'=IF(AND(ISNUMBER({pc[cur]}{i}),ISNUMBER({pc[pri]}{i})),{pc[cur]}{i}-{pc[pri]}{i},"")'
                    ws[f"{col}{r}"].number_format = NUM
                r += 1
            ws.cell(row=r, column=1, value=f"{UNIT[0].capitalize()} (companies with both periods)").font = f(True, size=9)
            for (cur, pri), col in zip(PAIRS, ("B", "C", "D", "I")):
                cr, prr = rng(m, cur), rng(m, pri)
                ws[f"{col}{r}"] = f"=SUMPRODUCT(--ISNUMBER({cr}),--ISNUMBER({prr}),{cr})-SUMPRODUCT(--ISNUMBER({cr}),--ISNUMBER({prr}),{prr})"
                ws[f"{col}{r}"].number_format = NUM
                ws[f"{col}{r}"].font = f(True, size=9)
            r += 1
        r += 1
    # HHI (not for a one-company group)
    hhi_row = r
    if len(tickers) > 1:
        ws.cell(row=r, column=1, value=f"Concentration (HHI, 0–10,000) of {cfg['top_line_name'].lower()}").font = f(size=9)
        for p, col in (("FY2022", "B"), ("FY2023", "C"), ("FY2024", "D"), ("FY2025", "E"), ("9M2025", "H"), ("9M2026", "I")):
            rg = rng(top, p)
            ws[f"{col}{r}"] = f'=IF({cov(f"--ISNUMBER({rg})", None)}<0.75,"n.a.",IFERROR(SUMSQ({rg})/SUM({rg})^2*10000,""))'
            if M9 and p.startswith("9M"):
                ws[f"{col}{r}"] = f'=IFERROR(SUMPRODUCT({both9(top)},{rg},{rg})/SUMPRODUCT({both9(top)},{rg})^2*10000,"")'
            ws[f"{col}{r}"].number_format = "#,##0"
        r += 2

    # 4. narrative
    r = section(ws, r, "4. Main changes since 2022 and their drivers")
    for d in narr.get("main_changes", []) or []:
        r = para(ws, r, f'• {d.get("change", "")} Driver: {d.get("driver", "")}  [{d.get("evidence", "")}]')
    r += 1
    r = section(ws, r, "5. Takeaways")
    tk = narr.get("takeaways", {}) or {}
    for lab in ("improved", "weakened", "why", "concentration", "ytd_2026", "uncertain"):
        if tk.get(lab):
            r = para(ws, r, f'{ {"ytd_2026": "2026 YTD"}.get(lab, lab.replace("_", " ").capitalize()) }: {tk[lab]}')
    r += 1
    r = section(ws, r, "5b. Data notes: series breaks, bases and classification")
    seen_n = set()
    for n in (narr.get("data_notes", []) or []) + [cfg.get("margin_base_note", ""), cfg.get("classification_note", "")]:
        if n and n.strip() not in seen_n:
            seen_n.add(n.strip())
            r = para(ws, r, "• " + n)
    r += 1
    r = section(ws, r, "6. Charts (full years and 9M shown in separate charts)")
    tt = ds["sector"]["all"][top]["totals"]
    andj = lambda xs: xs[0] if len(xs) == 1 else ", ".join(xs[:-1]) + " and " + xs[-1]
    gaps = [f'{p} leaves out {andj([ds["companies"][x]["name"] for x in tt[p]["missing"] if x in ds["companies"]])}' for p in FY if tt.get(p, {}).get("missing")]
    n9txt = (f"; it shows the same companies in both years and leaves out {andj([ds['companies'][x]['name'] for x in no9m])}, without {yl} 2026 results" if M9 and no9m else "")
    if SPLIT[0]:
        gtxt = "; ".join(gaps)
        ctext = (f"Coverage: each label on the {cfg['top_line_name'].lower()} chart prints the period and the number of {'funds' if TPL.get(sector) == 'reit' else 'companies'} with a full-year figure"
                 + (f" ({gtxt}), so its bars are not a matched sample. " if gaps else ". ")
                 + f"Growth in section 1 compares the same names in each pair of periods. The {yl} profit chart is part-year and labels by ticker (names in the Overview)"
                 + (n9txt or (f"; it leaves out {andj([ds['companies'][x]['name'] for x in no9m])}, without {yl} figures in the totals" if no9m else "")) + "."
                 + (" " + cfg["chart_note"] if cfg.get("chart_note") else ""))
    else:
        ctext = (f"Coverage: the {cfg['top_line_name'].lower()} chart shows every company with figures in each year"
             + (f" ({'; '.join(gaps)}), so its bars are not a matched sample; " if gaps else "; ")
             + f"the growth rates in section 1 compare the same companies in each pair of periods. The {yl} profit chart labels companies by ticker "
             + "(names in the Overview)" + (f" and leaves out {andj([ds['companies'][x]['name'] for x in no9m])}, " + ("which have" if len(no9m) > 1 else "which has") + f" no {yl} figures in the {UNIT[0]} totals" if no9m else "") + ".")
    r = para(ws, r, ctext, color=GREY)
    chart_row = r
    if SPLIT[0]:
        ws.row_breaks.append(Break(id=chart_row - 1))
        labelled_charts(ws, sector, cfg, ds, mat, pc, chart_row + 1, chart_src, (ch2_hdr, ch2_last), sec_rows, row_of, tickers, top, prof, yl)
        ws.freeze_panes = "B5"
        return ws, sname
    # charts from calc block
    a, b = mat[top]
    ch = BarChart(); ch.type = "col"; ch.grouping = "stacked"; ch.overlap = 100
    who = "fund" if TPL.get(sector) == "reit" and FLOOR else "company"
    ch.title = f"{cfg['top_line_name']} by {who}, FY2022–FY2025 (SAR m)"
    src = chart_src or [(row_of(top, t), ds["companies"][t]["name"]) for t in tickers]
    for i, _ in src:
        ref = Reference(ws, min_col=3, max_col=6, min_row=i, max_row=i)
        ch.add_data(ref, from_rows=True, titles_from_data=False)
        ch.series[-1].tx = None
    from openpyxl.chart.series import SeriesLabel
    from openpyxl.chart.data_source import StrRef
    for s, (i, _) in zip(ch.series, src):
        s.tx = SeriesLabel(strRef=StrRef(f"'{ws.title}'!$A${i}"))   # legend names read from column A
    if chart_src:
        ch.title = f"{cfg['top_line_name']} by {who} (top 5 + other), SAR m"
        ch.series[-1].graphicalProperties.solidFill = "A6A6A6"   # "Other" in grey
        ch.set_categories(Reference(ws, min_col=3, max_col=6, min_row=chart_hdr, max_row=chart_hdr))
    else:
        ch.set_categories(Reference(ws, min_col=3, max_col=6, min_row=a - 1, max_row=a - 1))
    _fix_chart(ch); ch.height, ch.width = (9.5 if chart_src else 8), 16
    ws.add_chart(ch, f"A{chart_row}")
    ch2 = BarChart(); ch2.type = "col"; ch2.grouping = "clustered"
    ch2.title = f"Net profit attributable by ticker: {yl} 2025 vs {yl} 2026 (partial year, SAR m)"
    for p, col in (("9M2025", 7), ("9M2026", 8)):
        ref = Reference(ws, min_col=col, max_col=col, min_row=ch2_hdr, max_row=ch2_last)
        ch2.add_data(ref, titles_from_data=True)
    ch2.set_categories(Reference(ws, min_col=1, max_col=1, min_row=ch2_hdr + 1, max_row=ch2_last))
    _fix_chart(ch2); ch2.height, ch2.width = 8, 16
    ch2.x_axis.tickLblPos = "low"   # labels along the bottom, clear of negative bars
    ws.add_chart(ch2, f"G{chart_row}")
    if TPL.get(sector) == "reit" and FLOOR and all(m in sec_rows for m in ("FFO", "DIST", "CFO_AF")):
        ch3 = BarChart(); ch3.type = "col"; ch3.grouping = "clustered"
        ch3.title = "FFO, cash flow after finance costs and distributions, SAR m"
        for m, lab in (("FFO", "FFO (calculated)"), ("CFO_AF", "Operating cash flow after finance costs paid"), ("DIST", "Distributions for the period")):
            ch3.add_data(Reference(ws, min_col=2, max_col=5, min_row=sec_rows[m], max_row=sec_rows[m]), from_rows=True, titles_from_data=False)
            ch3.series[-1].tx = SeriesLabel(strRef=StrRef(f"'{ws.title}'!$A${sec_rows[m]}"))
        ch3.set_categories(Reference(ws, min_col=2, max_col=5, min_row=sec_rows[top] - 1, max_row=sec_rows[top] - 1))
        _fix_chart(ch3); ch3.height, ch3.width = 9.5, 16
        ws.add_chart(ch3, f"A{chart_row + 21}")
    ws.freeze_panes = "B5"
    return ws, sname


def labelled_charts(ws, sector, cfg, ds, mat, pc, chart_row, chart_src, ch2_rows, sec_rows, row_of, tickers, top, prof, yl):
    """Charts whose labels print the period and the number of companies behind each bar."""
    from openpyxl.chart.data_source import StrRef
    from openpyxl.chart.series import SeriesLabel
    from openpyxl.chart.text import RichText
    from openpyxl.drawing.line import LineProperties
    from openpyxl.drawing.text import CharacterProperties, Paragraph, ParagraphProperties, RichTextProperties
    fund = TPL.get(sector) == "reit"
    who, whos = ("fund", "funds") if fund else ("company", "companies")
    n = len(tickers)
    small = lambda sz, rot=None: RichText(bodyPr=RichTextProperties(rot=rot) if rot is not None else RichTextProperties(),
                                          p=[Paragraph(pPr=ParagraphProperties(defRPr=CharacterProperties(sz=sz)), endParaRPr=CharacterProperties(sz=sz))])

    def ttl(ch, text):
        from openpyxl.chart.title import Title
        from openpyxl.chart.text import Text
        from openpyxl.drawing.text import RegularTextRun
        cp = CharacterProperties(sz=1100, b=True)
        ch.title = Title(tx=Text(rich=RichText(bodyPr=RichTextProperties(), p=[Paragraph(pPr=ParagraphProperties(defRPr=cp), r=[RegularTextRun(rPr=cp, t=x)]) for x in text.split("\n")])), overlay=False)

    def add(ch, rows, c1, c2, cats_row, colors=None):
        for i, rr in enumerate(rows):
            ch.add_data(Reference(ws, min_col=c1, max_col=c2, min_row=rr, max_row=rr), from_rows=True, titles_from_data=False)
            ch.series[-1].tx = SeriesLabel(strRef=StrRef(f"'{ws.title}'!$A${rr}"))
            if colors and i < len(colors) and colors[i]:
                ch.series[-1].graphicalProperties.solidFill = colors[i]
        ch.set_categories(Reference(ws, min_col=c1, max_col=c2, min_row=cats_row, max_row=cats_row))
        _fix_chart(ch)
        ch.x_axis.txPr, ch.y_axis.txPr = small(900), small(900)
        ch.x_axis.tickLblPos = "low"
        if ch.legend is not None:
            ch.legend.txPr = small(900)
    PAL = ["1F3864", "2E75B6", "F2A93B", "5B9A68", "8E6BB0", "A6A6A6", "C0504D"]
    # 1. top line by company, each year labelled with its coverage
    cr = ws.max_row + 2
    hide = f(color=GREY, size=8)
    ws.cell(row=cr, column=1, value="CHART LABELS: period and coverage").font = f(True, GREY, 8)
    a, b = mat[top]
    lab1 = cr + 1
    ws.cell(row=lab1, column=1, value=f"{cfg['top_line_name']}: year ({whos} with a full-year figure)").font = hide
    start = cfg.get("revenue_chart_from", "FY2022")
    yrs = FY[FY.index(start):]
    for p in FY:
        c = ws[f"{pc[p]}{lab1}"]
        c.value = f'="{p} ("&SUMPRODUCT(--ISNUMBER({pc[p]}{a}:{pc[p]}{b}))&" of {n}"&IF(SUMPRODUCT(--ISNUMBER({pc[p]}{a}:{pc[p]}{b}))<{n},", partial)",")")'
        c.font = hide
    src = [i for i, _ in (chart_src or [(row_of(top, t), 0) for t in tickers])]
    ch = BarChart(); ch.type = "col"; ch.grouping = "stacked"; ch.overlap = 100; ch.gapWidth = 60
    k0 = 3 + FY.index(start)
    whole = all((FIDX.get((t, p, top)) or {}).get("value_sar_m") not in ("", None) for t in tickers for p in yrs)
    ttl(ch, f"{cfg['top_line_name']} by {who}, {yrs[0]}–FY2025 (SAR m)\nlabels: {whos} included; " + ("the same in every year" if whole else "not a matched sample"))
    add(ch, src, k0, 6, lab1, PAL[:len(src) - 1] + ["A6A6A6"] if chart_src else PAL)
    ch.height, ch.width = 9.5, 17
    ws.add_chart(ch, f"A{chart_row}")
    # 2. cash and distributions / profit on a matched sample
    row2 = chart_row + 21
    # config "matched_chart": one chart, or a list (the first beside chart 1, the others under the year-to-date chart)
    mks = cfg.get("matched_chart") or []
    mks = [m for m in (mks if isinstance(mks, list) else [mks]) if (sector, m["key"]) in MATCHED]
    lab2 = lab1 + 2
    for nth, mk in enumerate(mks):
        M = MATCHED[(sector, mk["key"])]
        pers = list(M["cols"])
        ws.cell(row=lab2, column=1, value=f"{mk['title']}: period and matched {whos}").font = hide
        rows3 = []
        for i, p in enumerate(pers):
            c = ws.cell(row=lab2, column=3 + i, value=f'="{(yl + " " + p[2:]) if p in YTD else p} ("&{M["cols"][p]}{M["count"]}&" of {n})"')
            c.font = hide
        for j, m in enumerate(mk["metrics"]):
            rr = lab2 + 1 + j
            rows3.append(rr)
            ws.cell(row=rr, column=1, value=mk["labels"][j]).font = hide
            for i, p in enumerate(pers):
                c = ws.cell(row=rr, column=3 + i, value=f"={M['cols'][p]}{M['rows'][m]}")
                c.number_format, c.font = NUM, hide
        ch3 = BarChart(); ch3.type = "col"; ch3.grouping = "clustered"; ch3.gapWidth = 80
        ttl(ch3, mk["title"] + f"\nmatched sample: {mk['basis']}")
        add(ch3, rows3, 3, 2 + len(pers), lab2, mk.get("colors") or ["1F3864", "2E75B6", "F2A93B"])
        ch3.height, ch3.width = 9.5, 17
        ws.add_chart(ch3, f"H{chart_row}" if nth == 0 else f"{'AH'[(nth + 1) % 2]}{row2 + 21 * ((nth + 1) // 2)}")
        lab2 = rows3[-1] + 2
    # 3. year-to-date profit by ticker: one bar pair for each, wide enough for every ticker label
    h0, h1 = ch2_rows
    half = [t for t in tickers if sum((FIDX.get((t, p, prof)) or {}).get("value_sar_m") not in ("", None) for p in ("9M2025", "9M2026")) == 1]
    one_p = "; " + ", ".join(f'{ds["companies"][t]["name"]}: {yl} {"2025" if (FIDX.get((t, "9M2025", prof)) or {}).get("value_sar_m") not in ("", None) else "2026"} only' for t in half) if half else ""
    ch2 = BarChart(); ch2.type = "col"; ch2.grouping = "clustered"; ch2.gapWidth = 60
    if cfg.get("matched_ytd"):
        out9 = [ds["companies"][t]["name"] for t in ds["sector"]["all"][prof]["totals"]["9M2026"]["missing"]]
        one_p = f", the same in both years" + (f"; without {', '.join(out9)} (no {yl} 2026 results)" if out9 else "")
    ttl(ch2, f"Net profit attributable by ticker, {yl} 2025 and {yl} 2026 (part-year, SAR m)\n{h1 - h0} of {n} {whos}" + one_p)
    for col, colr in ((7, "9DB7D9"), (8, "1F3864")):
        ch2.add_data(Reference(ws, min_col=col, max_col=col, min_row=h0, max_row=h1), titles_from_data=True)
        ch2.series[-1].graphicalProperties.solidFill = colr
    ch2.set_categories(Reference(ws, min_col=1, max_col=1, min_row=h0 + 1, max_row=h1))
    _fix_chart(ch2)
    ch2.x_axis.tickLblPos = "low"
    ch2.x_axis.tickLblSkip = 1
    ch2.x_axis.txPr, ch2.y_axis.txPr = small(900, 0 if n <= 12 else -2700000), small(900)
    ch2.height, ch2.width = 9.5, (17 if n <= 8 else 30)
    ws.add_chart(ch2, f"A{row2}" if mks or n > 8 else f"H{chart_row}")


def _fix_chart(ch):
    ch.roundedCorners = False
    if ch.legend is not None:
        ch.legend.overlay = False
        ch.legend.position = "b"
    try:
        ch.x_axis.delete = False
        ch.y_axis.delete = False
        ch.y_axis.numFmt = "#,##0"
        ch.y_axis.majorGridlines = None
    except AttributeError:
        pass


TEXTCOLS = {"notes", "note", "method", "assumptions", "item", "reason", "flags", "status_reason", "read_note", "label", "definition", "relationship"}
NUMCOLS = {"amount_sar_m", "stake", "value_sar_m", "value used (SAR m)", "originally reported (SAR m)", "first reported (SAR m)", "original_value"}


def build_combined(wb, ds, cfg_all, spec, comp_sheets):
    """One sheet for a sector whose groups have different business models (narratives/sector_combined.yaml): only the lines that mean
    the same for every company (attributable profit, assets, equity, borrowings) are added up, by company, group and sector."""
    from openpyxl.chart.data_source import StrRef
    from openpyxl.chart.series import SeriesLabel
    ws = wb.create_sheet(spec["sheet"])
    title(ws, spec["heading"], spec.get("sub", ""))
    ws.column_dimensions["A"].width = 46
    for col in "BCDEFGHIJKLM":
        ws.column_dimensions[col].width = 12
    C = {"FY2021": "B", "FY2022": "C", "FY2023": "D", "FY2024": "E", "FY2025": "F", "9M2025": "I", "9M2026": "J"}
    r = section(ws, 5, "1. Main points", 13)
    for x in spec.get("main_points") or []:
        r = para(ws, r, "• " + x, 13)
    r += 1
    r = section(ws, r, "2. What is added up, and what is not", 13)
    for x in spec.get("basis") or []:
        r = para(ws, r, "• " + x, 13)
    r += 1
    rows, chart = {}, {}   # rows[metric][ticker], chart[metric] = (header row, {group: subtotal row})
    exc = str(spec.get("without") or "")

    def grow(cur, pri, parts, dest, pct):
        """Growth (pct) or change in SAR m on the companies with a figure at both dates; parts = [(first row, last row, row left out)]."""
        m = lambda col, a, b, x: f"SUMPRODUCT(--ISNUMBER({C[cur]}{a}:{C[cur]}{b}),--ISNUMBER({C[pri]}{a}:{C[pri]}{b})" + (f",--(ROW({C[cur]}{a}:{C[cur]}{b})<>{x})" if x else "") + f",{col}{a}:{col}{b})"
        n, o = ("+".join(m(C[q], *pt) for pt in parts) for q in (cur, pri))
        ws[dest] = f'=IF(({o})=0,"",IF(AND(({o})>={MINB[0]},({n})>=0),({n})/({o})-1,"n.m."))' if pct else f"=({n})-({o})"
        ws[dest].number_format = PCT if pct else NUM
        ws[dest].alignment = Alignment(horizontal="right")

    def line(r, label, parts, code, stock, bold=True, italic=False):
        ws.cell(row=r, column=1, value=label).font = f(bold, size=9, italic=italic)
        for p, col in C.items():
            if p == "FY2021" and not stock:
                continue
            cnt = "+".join(f"COUNT({col}{a}:{col}{b})" + (f"-ISNUMBER({col}{x})" if x else "") for a, b, x in parts)
            ws[f"{col}{r}"] = f'=IF({cnt}=0,"",' + "+".join(f"SUM({col}{a}:{col}{b})" + (f"-N({col}{x})" if x else "") for a, b, x in parts) + ")"
            ws[f"{col}{r}"].number_format = NUM
        grow("FY2025", "FY2024", parts, f"G{r}", True); grow("FY2025", "FY2024", parts, f"H{r}", False)
        grow("9M2026", "FY2025" if stock else "9M2025", parts, f"K{r}", True); grow("9M2026", "FY2025" if stock else "9M2025", parts, f"L{r}", False)
        for col in "BCDEFGHIJKLM":
            ws[f"{col}{r}"].font = f(bold, size=9, italic=italic)
            if col in "IJKL":
                ws[f"{col}{r}"].fill = YTD_FILL

    for i, m in enumerate(spec["metrics"], start=3):
        code, stock = m["code"], bool(m.get("stock"))
        r = section(ws, r, f"{i}. {m['label']} (SAR m)", 13)
        d_ = "31 Dec 2025" if stock else "9M 2025"
        header_row(ws, r, ["", "31 Dec 2021" if stock else "", *([f"31 Dec {y}" for y in (2022, 2023, 2024, 2025)] if stock else FY), "Change 2025, %", "Change 2025, SAR m",
                           "30 Sep 2025" if stock else "9M 2025", "30 Sep 2026" if stock else "9M 2026", f"Change from {d_}, %", f"Change from {d_}, SAR m", "Share of sector, " + ("end-2025" if stock else "FY2025")])
        ws.row_dimensions[r].height = 40
        hdr = r
        r += 1
        rows[code], blocks, subs = {}, {}, {}
        for g, S in ds.items():
            ws.cell(row=r, column=1, value=cfg_all[g].get("name", g)).font = f(True, "1F3864", 9)
            r += 1
            a = r
            for t in S["tickers"]:
                c = ws.cell(row=r, column=1, value="  " + S["companies"][t]["name"])
                c.hyperlink = f"#'{comp_sheets[t]}'!A1"
                c.font = f(color="0563C1", underline="single", size=9)
                for p, col in C.items():
                    if p == "FY2021" and not stock:
                        continue
                    ws[f"{col}{r}"] = lookup(f"{t}-{p}-{code}")
                    ws[f"{col}{r}"].number_format = NUM
                    ws[f"{col}{r}"].font = f(color=GREEN, size=9)
                b0 = "F" if stock else "I"
                for dest, cur, pri, pct in (("G", "F", "E", True), ("H", "F", "E", False), ("K", "J", b0, True), ("L", "J", b0, False)):
                    ws[f"{dest}{r}"] = growth_formula(f"{cur}{r}", f"{pri}{r}") if pct else f'=IF(AND(ISNUMBER({cur}{r}),ISNUMBER({pri}{r})),{cur}{r}-{pri}{r},"")'
                    ws[f"{dest}{r}"].number_format, ws[f"{dest}{r}"].font = (PCT if pct else NUM), f(size=9)
                    ws[f"{dest}{r}"].alignment = Alignment(horizontal="right")
                for col in "IJKL":
                    ws[f"{col}{r}"].fill = YTD_FILL
                rows[code][t] = r
                r += 1
            blocks[g] = (a, r - 1, None)
        for g, S in ds.items():
            line(r, f"{cfg_all[g].get('name', g)}: total", [blocks[g]], code, stock)
            subs[g] = r
            r += 1
        line(r, "Financial Services: total of the ten companies" if not spec.get("total_label") else spec["total_label"], list(blocks.values()), code, stock)
        tot = r
        r += 1
        if exc:
            line(r, spec["without_label"], [(a, b, rows[code][exc] if a <= rows[code][exc] <= b else None) for a, b, _ in blocks.values()], code, stock, False, True)
            r += 1
        ws.cell(row=r, column=1, value="  companies with a figure").font = f(size=9, italic=True, color=GREY)
        for p, col in C.items():
            if p == "FY2021" and not stock:
                continue
            ws[f"{col}{r}"] = "=" + "+".join(f"COUNT({col}{a}:{col}{b})" for a, b, _ in blocks.values())
            ws[f"{col}{r}"].font = f(size=9, italic=True, color=GREY)
        for q in [*rows[code].values(), *subs.values(), tot]:
            ws[f"M{q}"] = f'=IF(AND(ISNUMBER(F{q}),N(F{tot})>0),F{q}/F{tot},"")'
            ws[f"M{q}"].number_format, ws[f"M{q}"].font = PCT, f(q in subs.values() or q == tot, size=9)
        r += 1
        for x in m.get("notes") or []:
            r = para(ws, r, "Note: " + x, 13, color=GREY)
        rows[code]["_blocks"], chart[code] = blocks, (hdr, subs, tot)
        r += 1
    # return on equity from the two tables above
    ni, eq = rows["NI_ATTR"], rows["EQ_ATTR"]
    r = section(ws, r, f"{len(spec['metrics']) + 3}. Return on equity (attributable profit / average of opening and closing equity; nine months × 12/9)", 13)
    header_row(ws, r, ["", "", *FY, "", "", "9M 2025", "9M 2026"])
    r += 1
    OP = {"FY2022": "FY2021", "FY2023": "FY2022", "FY2024": "FY2023", "FY2025": "FY2024", "9M2025": "FY2024", "9M2026": "FY2025"}

    def roe(r, label, parts, bold):
        """parts = [(profit first row, last row, equity first row, last row, profit row left out)]"""
        ws.cell(row=r, column=1, value=label).font = f(bold, size=9)
        for p, op in OP.items():
            n_, o_ = C[p], C[op]
            mk = [f"--ISNUMBER({n_}{a}:{n_}{b}),--ISNUMBER({n_}{c}:{n_}{d}),--ISNUMBER({o_}{c}:{o_}{d})" + (f",--(ROW({n_}{a}:{n_}{b})<>{x})" if x else "") for a, b, c, d, x in parts]
            num = "+".join(f"SUMPRODUCT({k},{n_}{a}:{n_}{b})" for k, (a, b, c, d, x) in zip(mk, parts))
            den = "+".join(f"SUMPRODUCT({k},{n_}{c}:{n_}{d})+SUMPRODUCT({k},{o_}{c}:{o_}{d})" for k, (a, b, c, d, x) in zip(mk, parts))
            ws[f"{n_}{r}"] = f'=IF(({den})<=0,"",({num}){"*12/9" if p.startswith("9M") else ""}/(({den})/2))'
            ws[f"{n_}{r}"].number_format, ws[f"{n_}{r}"].font = PCT, f(bold, size=9)
            if p.startswith("9M"):
                ws[f"{n_}{r}"].fill = YTD_FILL
        return r + 1
    for g, S in ds.items():
        for t in S["tickers"]:
            r = roe(r, "  " + S["companies"][t]["name"], [(ni[t], ni[t], eq[t], eq[t], None)], False)
        r = roe(r, f"{cfg_all[g].get('name', g)}: total", [(*ni["_blocks"][g][:2], *eq["_blocks"][g][:2], None)], True)
    allp = [(*ni["_blocks"][g][:2], *eq["_blocks"][g][:2], None) for g in ds]
    r = roe(r, spec.get("total_label") or "Financial Services: total of the ten companies", allp, True)
    if exc:
        r = roe(r, spec["without_label"], [(a, b, c, d, ni[exc] if a <= ni[exc] <= b else None) for a, b, c, d, _ in allp], False)
    r += 1
    ws.row_breaks.append(Break(id=r - 1))   # charts start on a new printed page, so none is cut
    r = section(ws, r, f"{len(spec['metrics']) + 4}. Charts", 13)
    if spec.get("chart_note"):
        r = para(ws, r, spec["chart_note"], 13, color=GREY)
    COL = ["1F3864", "2E75B6", "F2A93B", "5B9A68"]
    for (code, ttl), at in zip(spec["charts"], ("A", "H")):
        hdr, subs, _ = chart[code]
        stock = bool(next(m.get("stock") for m in spec["metrics"] if m["code"] == code))
        ch = BarChart(); ch.type, ch.grouping, ch.overlap, ch.gapWidth = "col", "clustered", 0, 80
        ch.title = ttl
        for (g, q), colr in zip(subs.items(), COL):
            ch.add_data(Reference(ws, min_col=3, max_col=6, min_row=q, max_row=q), from_rows=True, titles_from_data=False)
            ch.series[-1].tx = SeriesLabel(strRef=StrRef(f"'{ws.title}'!$A${q}"))
            ch.series[-1].graphicalProperties.solidFill = colr
        ch.set_categories(Reference(ws, min_col=3, max_col=6, min_row=hdr, max_row=hdr))
        _fix_chart(ch)
        ch.x_axis.tickLblPos = "low"
        ch.height, ch.width = 9.5, 17
        ws.add_chart(ch, f"{at}{r}")
    ws.freeze_panes = "B5"
    return ws


def simple_table(wb, name, heading, sub, rows, cols, widths=None, index=None, blue_cols=()):
    ws = wb.create_sheet(name) if index is None else wb.create_sheet(name, index)
    title(ws, heading, sub)
    header_row(ws, 5, [UNIT[0] if c == "sector" else c for c in cols])
    r = 6
    for x in rows:
        for i, c in enumerate(cols, start=1):
            v = x.get(c, "")
            try:
                if c in blue_cols and v not in ("", None):
                    v = float(v)
            except ValueError:
                pass
            if c in TEXTCOLS and isinstance(v, str):
                v = client_text(v)
            if c in NUMCOLS and isinstance(v, str) and re.fullmatch(r"-?\d+(\.\d+)?", v.strip()):
                v = float(v)   # amounts are stored as numbers, not text
            cell = ws.cell(row=r, column=i, value=v)
            cell.font = f(color=BLUE if c in blue_cols else BLACK, size=9)
            cell.alignment = Alignment(wrap_text=True, vertical="top")
            if isinstance(v, float) and c in NUMCOLS:
                cell.number_format = NUM1
        r += 1
    for i, w in enumerate(widths or [], start=1):
        ws.column_dimensions[get_column_letter(i)].width = w
    ws.freeze_panes = "A6"
    if rows:
        ws.auto_filter.ref = f"A5:{get_column_letter(len(cols))}{r - 1}"
    return ws


def linked_table(ws, r, spec, first_col=2, ncols=12, max_cols=9, rng=None):
    """A small table made of links and sums (config "linked_tables"). A cell is a number (typed, blue), text, or a formula in which
    {4015-FY2025-REV} stands for the cell that holds this figure and {r2c1} for row 2, column 1 of the same table (from 0)."""
    r = section(ws, r, spec["title"], ncols)
    header_row(ws, r, [spec.get("first", "")] + spec["cols"] + (["Source or basis"] if any(x.get("src") for x in spec["rows"]) else []))
    ws.row_dimensions[r].height = 13 * max(1, max(-(-len(str(c)) // 13) for c in spec["cols"]))
    if any(x.get("src") for x in spec["rows"]):   # the source column runs over the merged cells to its right
        sc_ = 2 + len(spec["cols"])
        for x in range(sc_ + 1, max(ncols, sc_) + 1):
            ws.cell(row=r, column=x).fill = HDR_FILL
        ws.cell(row=r, column=sc_).alignment = Alignment(horizontal="left", vertical="center", wrap_text=False)
    r0 = r + 1
    sc = 2 + len(spec["cols"])
    kinds = {"num": NUM, "num3": '#,##0.000;(#,##0.000);0.000', "x": '0.00"x";(0.00"x");0.00"x"', "pct": PCT, "pct2": PCT2, "pu": "0.00", "int": "#,##0"}

    def ref(m):
        k = m.group(1)
        q = re.fullmatch(r"r(\d+)c(\d+)", k)
        if q:
            return f"${get_column_letter(2 + int(q.group(2)))}${r0 + int(q.group(1))}"
        if k.startswith("TOT-"):   # {TOT-REV-FY2025}: the sector total
            mc, pr = k[4:].rsplit("-", 1)
            cell = next((v for (s_, m_, p_), v in TOTCELL.items() if m_ == mc and p_ == pr), None)
            if not cell:
                raise SystemExit(f"linked table '{spec['title']}': no sector total {k}")
            return cell
        if k.startswith("SUM-"):   # {SUM-CASH-FY2025}: sum over the companies' table on the same sheet
            return "SUM(" + rng(*k[4:].rsplit("-", 1)) + ")"
        if k.startswith("MT:"):   # {MT:LEV:NET_DEBT:FY2025}: a row of the matched table with this key (rows named by metric or label)
            _, key, rn, pr = k.split(":")
            mt = next((v for (s_, k_), v in MATCHED.items() if k_ == key), None)
            if not mt or rn not in mt["rows"] or pr not in mt["cols"]:
                raise SystemExit(f"linked table '{spec['title']}': no matched figure {k}")
            return f"${mt['cols'][pr]}${mt['rows'][rn]}"
        kd = sdisp(k[:4], k)
        if kd not in LAYER:
            raise SystemExit(f"linked table '{spec['title']}': no figure {k}")
        return cell_of(kd)
    for i, row in enumerate(spec["rows"]):
        a = ws.cell(row=r0 + i, column=1, value=client_text(row["label"]))
        a.font = f(bool(row.get("bold")), size=9)
        a.alignment = Alignment(wrap_text=True, vertical="top")
        lines = -(-len(row["label"]) // 50)
        for j, v in enumerate(row["cells"]):
            c = ws.cell(row=r0 + i, column=2 + j)
            if isinstance(v, str) and v.startswith("="):
                c.value = re.sub(r"\{([^{}]+)\}", ref, v)
                c.font = f(bool(row.get("bold")), size=9)
                c.alignment = Alignment(vertical="top")
            else:
                c.value = v
                c.font = f(bool(row.get("bold")), BLUE if isinstance(v, (int, float)) else GREY, 9)
                c.alignment = Alignment(vertical="top")
                if isinstance(v, str):
                    c.alignment = Alignment(wrap_text=True, vertical="top", horizontal="right")
                    lines = max(lines, -(-len(v) // 12))
            c.number_format = kinds[(row.get("fmts") or {}).get(str(j), row.get("fmt", "num"))]   # "fmts": {column number: format}
        if row.get("src"):
            ws.merge_cells(start_row=r0 + i, start_column=sc, end_row=r0 + i, end_column=max(ncols, sc))
            c = ws.cell(row=r0 + i, column=sc, value=client_text(row["src"]))
            c.font, c.alignment = f(size=8, color=GREY), Alignment(wrap_text=True, vertical="top")
            wide = sum(ws.column_dimensions[get_column_letter(x)].width or 12 for x in range(sc, max(ncols, sc) + 1))
            lines = max(lines, -(-len(row["src"]) // max(20, int(wide * 1.15))))
        ws.row_dimensions[r0 + i].height = max(15, 12 * lines + 3)
    r = r0 + len(spec["rows"])
    if spec.get("note"):
        r = para(ws, r, spec["note"], color=GREY)
    return r + 1


RCAT = [("Restated", "restated: the change is above 0.5% (R)"), ("Smaller", "smaller change: 0.5% or less (stays D)"),
        ("Basis", "basis exception: no comparable first-reported figure"), ("Logged", "logged only: not a figure of the main tables")]


def restatement_log(wb, root, ds, rst):
    """Restatements and re-presentations with the first-reported and the revised figure, the page of each, the basis used
    and the effect on the sector total. A block at the top counts the entries by company and kind."""
    man = load_csv(os.path.join(root, "data", "restatement_log.csv"))
    why = {(r["ticker"], r["period"], r["metric_code"]): client_text(r["reason"]) for r in load_csv(os.path.join(root, "data", "restatement_reasons.csv"))}
    ws = wb.create_sheet("Restatements")
    title(ws, "Restatements and re-presentations: first-reported against revised figures", "One row per figure that differs from the amount first reported, or whose first report is on another basis. "
          "Figure used = the basis named in column M. The change and the effect on the sector total are formulas.")
    feeds = {}
    for x in FIDX.values():
        for term in (x.get("calc") or "").split():
            feeds.setdefault(term[1:], set()).add(x["fact_id"])

    def fed(fid):
        out, todo = set(), [fid]
        while todo:
            for y in feeds.get(todo.pop(), ()):
                if y not in out:
                    out.add(y)
                    todo.append(y)
        return "; ".join(sorted({ALL_NAMES.get(y.split("-", 2)[2], y.split("-", 2)[2]) for y in out if not y.endswith("-REV_M")}))
    raw = json.load(open(os.path.join(root, "config", "sectors.json"), encoding="utf-8"))
    ds_note = " ".join((raw.get(k) or {}).get("restatement_note") or "" for k in ds).strip()
    # config "standard_change": {"kind", "label", "period", "except": [metrics or fact ids]}: figures of that period first printed under a former
    # accounting standard get a kind of their own, apart from corrections and re-presentations
    std = {k: raw[k]["standard_change"] for k in ds if (raw.get(k) or {}).get("standard_change")}
    cats = RCAT[:2] + sorted({(v["kind"], v["label"]) for v in std.values()}) + RCAT[2:]
    names = {t: c["name"] for S in ds.values() for t, c in S["companies"].items()}
    sec_of = {t: k for k, S in ds.items() for t in S["companies"]}
    rows = []
    for a in rst:
        x = a["_fact"]
        rp = x.get("revision_pct")
        cat = RCAT[0][0] if rp not in ("", None) and x.get("provenance") == "R" else RCAT[1][0] if rp not in ("", None) else RCAT[2][0]
        sc_ = std.get(sec_of.get(x["ticker"])) or {}
        if sc_.get("period") == x["period"] and not {x["metric_code"], x["fact_id"]} & set(sc_.get("except", [])):
            cat = sc_["kind"]
        rows.append(dict(ticker=x["ticker"], period=x["period"], metric=x["metric_code"], fact=x["fact_id"], cat=cat,
                         first=x.get("original_value"), first_src=a["first reported in"] or client_text(x.get("original_status") or ""),
                         rev=x["value_sar_m"], rev_src=x.get("source_id", "") + (f", p.{x['pdf_pages']}" if x.get("pdf_pages") else f", {re.sub(r'^PDF p', 'p', x['location'])}" if x.get("location") else ""),
                         basis="", head=a["changes a headline growth rate"], reason=why.get((x["ticker"], x["period"], x["metric_code"])) or client_text(x.get("note", "")), line=""))
    for m in man:
        fid = f"{m['ticker']}-{m['period']}-{m['metric_code']}"
        old = next((y for y in rows if y["fact"] == fid and not m.get("line")), None)
        new = dict(ticker=m["ticker"], period=m["period"], metric=m["metric_code"], fact=fid if m.get("in_main") == "yes" else "", cat=m.get("category") or RCAT[3][0],
                   first=m["first_value"], first_src=m["first_source"] + (f", p.{m['first_page']}" if m.get("first_page") else ""),
                   rev=m["revised_value"], rev_src=m["revised_source"] + (f", p.{m['revised_page']}" if m.get("revised_page") else ""),
                   basis=m.get("basis", ""), head="", reason=client_text(m.get("reason", "")), line=m.get("line", ""), sector_period=m.get("sector_period", ""))
        if old:   # an entry read by hand completes the one found by comparison
            old.update({k: v for k, v in new.items() if v not in ("", None) and k not in ("cat",)})
            if m.get("category"):
                old["cat"] = m["category"]
        else:
            rows.append(new)
    rows.sort(key=lambda r: (r["ticker"], r["period"], r["metric"], r["line"]))
    tick = sorted({r["ticker"] for r in rows})
    # 1. entries by company and kind
    ws.cell(row=5, column=1, value="Entries by company and kind").font = f(True, "1F3864", 11)
    header_row(ws, 6, ["ticker", "company"] + [c for c, _ in cats] + ["Total"], fill=SUB_FILL, color=BLACK)
    h = 6 + len(tick) + 1 + len(cats) + 3   # header row of the log
    first, last = h + 1, h + len(rows)
    r = 7
    for t in tick:
        ws.cell(row=r, column=1, value=t).font = f(size=9)
        ws.cell(row=r, column=2, value=names.get(t, t)).font = f(size=9)
        for i, (c, _) in enumerate(cats):
            ws.cell(row=r, column=3 + i, value=f'=COUNTIFS($A${first}:$A${last},"{t}",$L${first}:$L${last},"{c}")').font = f(size=9)
        ws.cell(row=r, column=3 + len(cats), value=f"=SUM(C{r}:{get_column_letter(2 + len(cats))}{r})").font = f(True, size=9)
        r += 1
    ws.cell(row=r, column=1, value="Total").font = f(True, size=9)
    for i in range(len(cats) + 1):
        L = get_column_letter(3 + i)
        ws[f"{L}{r}"] = f"=SUM({L}7:{L}{r - 1})"
        ws[f"{L}{r}"].font = f(True, size=9)
    r += 1
    for c, txt in cats:
        ws.cell(row=r, column=1, value=c).font = f(True, size=8)
        ws.cell(row=r, column=2, value=txt).font = f(size=8, color=GREY)
        r += 1
    if ds_note:
        ws.cell(row=5, column=9, value=client_text(ds_note)).font = f(size=9)
        ws.merge_cells(start_row=5, start_column=9, end_row=r, end_column=19)
        ws["I5"].alignment = Alignment(wrap_text=True, vertical="top")
    header_row(ws, h, ["ticker", "company", "period", "metric_code", "line", "first reported (SAR m)", "first reported in (file, page)", "revised (SAR m)", "revised in (file, page)",
                       "change (SAR m)", "change %", "kind", "basis used in the tables", "sector total as shown (SAR m)", "effect on the sector total (SAR m)", "effect on the sector total %",
                       "also changes", "changes a headline growth rate", "what changed and why"])
    r = first
    for x in rows:
        t, p, m = x["ticker"], x["period"], x["metric"]
        k = sdisp(t, x["fact"]) if x["fact"] else ""
        inmain = bool(k) and k in LAYER
        nf = lambda v: float(v) if v not in ("", None) else None
        firstv = nf(x["first"])
        if inmain and LAYER[k] == "Data" and FIDX[(t, p, m)].get("original_value") not in ("", None):
            firstv = f"=Data!$O${ROWOF[k]}"
        has = firstv is not None
        shown = TOTCELL.get((sec_of.get(t), m, p))
        excl = f"{t}|{p}" in ds[sec_of[t]]["sector"].get("ytd_not_9m", {}) or f"{t}|{p}" in ds[sec_of[t]]["sector"].get("short_fy", {})
        if ds[sec_of[t]]["config"].get("matched_ytd") and p.startswith("9M") and t in ((ds[sec_of[t]]["sector"]["all"].get(m) or {}).get("totals", {}).get(p, {}).get("missing") or []):
            excl = True
        if t in (ds[sec_of[t]]["sector"].get("calendar") or {}):
            shown, excl = TOTCELL.get((sec_of.get(t), m, x.get("sector_period"))), not x.get("sector_period")
        basis = x["basis"] or ("latest comparative" if x["cat"] in ("Restated", "Smaller", *(v["kind"] for v in std.values())) else "figure in the later filing" if x["cat"] == "Basis" else "not used in the tables")
        vals = [t, names.get(t, t), pdisp(t, p), m, x["line"] or ALL_NAMES.get(m, m), firstv, x["first_src"], f"={cell_of(k)}" if inmain else nf(x["rev"]), x["rev_src"],
                f"=H{r}-F{r}" if has else "not available", f'=IF(F{r}=0,"n.m.",J{r}/ABS(F{r}))' if has else "not available", x["cat"], basis]
        if inmain and not excl:
            tot = shown or None
            vals.append(f"={tot}" if tot else f'=SUMIFS({LAYER[k]}!$G:$G,{LAYER[k]}!$F:$F,"{m}",{LAYER[k]}!$E:$E,"{pdisp(t, p)}")')
            vals += [f"=J{r}", f'=IFERROR(O{r}/ABS(N{r}-O{r}),"n.a.")'] if has else ["not available", "not available"]
        else:
            vals += ["not in a sector total", "none", "none"]
        vals += [fed(x["fact"]) if x["fact"] else "", x["head"], x["reason"]]
        for i, v in enumerate(vals, start=1):
            c = ws.cell(row=r, column=i, value=v)
            c.font = f(size=9, color=BLUE if i in (6, 8) and isinstance(v, float) else BLACK)
            c.alignment = Alignment(wrap_text=i in (2, 5, 7, 9, 13, 17, 18, 19), vertical="top", indent=1 if i in (7, 9, 12, 13, 17) else 0)
        for col in "FHJNO":
            ws[f"{col}{r}"].number_format = '#,##0.000;(#,##0.000);0.000'
        for col in "KP":
            ws[f"{col}{r}"].number_format = "+0.00%;-0.00%;0.00%"
        r += 1
    for i, w in enumerate([8, 24, 11, 12, 30, 13, 44, 13, 44, 12, 10, 11, 24, 14, 13, 12, 34, 34, 90], start=1):
        ws.column_dimensions[get_column_letter(i)].width = w
    ws.freeze_panes = f"D{first}"
    ws.auto_filter.ref = f"A{h}:S{max(last, first)}"
    return ws


def relabel_half_year(wb):
    """Sets whose year-to-date is the half-year: the internal slot names 9M2025 and 9M2026 are printed as H1 2025 and
    H1 2026 everywhere (keys in the Data sheet and in the lookup formulas change together)."""
    def fix(x):
        x = re.sub(r"\b9M ?(20\d\d)\b", r"H1 \1", x)
        return re.sub(r"\b9M\b", "H1", x)
    for ws in wb.worksheets:
        for row in ws.iter_rows():
            for c in row:
                if isinstance(c.value, str) and "9M" in c.value:
                    c.value = fix(c.value)
                if c.comment is not None and "9M" in c.comment.text:
                    c.comment = Comment(fix(c.comment.text), "analysis")


def relabel_funds(wb):
    """Workbooks that hold listed funds only: the standing labels of the builder say 'fund' instead of 'company'
    (commentary, names, tenants and formulas are not touched)."""
    PH = [("listed companies' reported", "listed funds' reported"), ("companies with data in both periods", "funds with data in both periods"), ("companies with both periods", "funds with both periods"),
          ("companies in profit", "funds in profit"), ("companies in the revenue", "funds in the revenue"), ("shows every company", "shows every fund"), ("compare the same companies", "compare the same funds"),
          ("labels companies by ticker", "labels funds by ticker"), ("Largest company", "Largest fund"), ("largest company", "largest fund"), ("Company contribution", "Fund contribution"),
          ("Companies (FY2025)", "Funds (FY2025)"), ("companies in the total", "funds in the total"), ("all companies side by side", "all funds side by side"), ("linked to the company sheet", "linked to the fund sheet"),
          ("by company and period", "by fund and period"), ("company x period", "fund x period"), ("as for every company", "as for every fund"), ("for this company", "for this fund"),
          ("the company's first financial period", "the fund's first financial period"), ("(company name, period", "(fund name, period"), ("company name and period-end", "fund name and period-end"),
          ("company name not found", "fund name not found"), ("company page", "fund page"), ("Company page", "Fund page"), ("company sheet", "fund sheet"), ("Company data notes", "Fund data notes"), ("company data notes", "fund data notes"),
          ("name of the company", "name of the fund"), ("each company's", "each fund's"), ("Each company's", "Each fund's"), ("each company", "each fund"), ("Each company", "Each fund"), ("company figures", "fund figures"),
          ("One row per company", "One row per fund"), ("one row per company", "one row per fund"), ("other companies", "other funds"),
          ("a short financial year after a year-end change", "a short first financial period after listing"), ("includes a short financial year", "includes a short first financial period"), ("the company's data notes", "the fund's data notes"),
          ("High: company-disclosed amount", "High: amount disclosed by the fund")]
    PH += [("location (XBRL row / PDF page / formula)", "location (PDF page / published results / formula)"),
           ("under SAR 1m: not searched; no XBRL amount in the first filing", "under SAR 1m: not looked up in the first filing")]
    def fix(x):
        x = re.sub(r"\b(\d+|Other \(\d+) (listed )?companies\b", lambda m: m.group(0).replace("companies", "funds"), x)
        for a, b in PH:
            x = x.replace(a, b)
        return x
    if "Overview" in wb.sheetnames:
        wb["Overview"].column_dimensions["A"].width = 30   # portfolio type
    for ws in wb.worksheets:
        if ws.title in ("Adjustments", "One_offs", "Properties", "Latest_quarter"):
            rows = ws.iter_rows(max_row=4)
        else:
            rows = ws.iter_rows()
        for row in rows:
            for c in row:
                if isinstance(c.value, str) and ("ompan" in c.value or "XBRL" in c.value) and not c.value.startswith("="):
                    c.value = fix(c.value)
                if c.comment is not None and "ompan" in c.comment.text:
                    c.comment = Comment(fix(c.comment.text), "analysis")


def tidy_pages(wb):
    """Reading pages: one font, cell text that fits its column, labels level with the first line of their text."""
    for ws in wb.worksheets:
        co = bool(re.match(r"[A-Z]+_\d{4}_", ws.title))
        if not (co or ws.title.endswith(("_Sector", "_Group")) or ws.title == "Overview"):
            continue
        merged = {m.min_row for m in ws.merged_cells.ranges if m.min_col == 1 and m.max_col > 1}
        beside = {m.min_row for m in ws.merged_cells.ranges if m.min_col == 2 and m.max_col > 2}   # label in A, text from B on
        for row in ws.iter_rows():
            for c in row:
                v = c.value
                if v is None:
                    continue
                if c.font.name == "Calibri":
                    k = c.font
                    c.font = Font(name=FONT, size=9, bold=k.bold, italic=k.italic, color=k.color, underline=k.underline)
                if not isinstance(v, str):
                    continue
                h = c.alignment.horizontal
                if ws.title == "Overview" and v[:1] == "=" and c.column > 3 and h is None:
                    c.alignment = Alignment(horizontal="right", vertical=c.alignment.vertical)
                elif ws.title == "Overview" and c.column == 2 and c.row > 5 and c.row not in merged:   # linked names: widen the column
                    ws.column_dimensions["B"].width = max(ws.column_dimensions["B"].width, min(70, len(v) * 0.9))
                elif co and c.column in range(2, 7) and '"not determinable"' in v:
                    c.alignment = Alignment(horizontal="right", vertical=c.alignment.vertical, shrink_to_fit=True)
                elif co and c.column == 1 and c.row not in merged and not c.alignment.wrap_text and c.font.sz <= 9:
                    nb = ws.cell(row=c.row, column=2)
                    if c.row in beside:
                        c.alignment = Alignment(vertical="top")
                    elif len(v) > 50 and (nb.value is not None or nb.fill.fill_type):
                        c.alignment = Alignment(vertical=c.alignment.vertical, shrink_to_fit=True)


def main(root, out):
    ds = json.load(open(os.path.join(root, "data", "dataset.json")))
    cfg_all = json.load(open(os.path.join(root, "config", "sectors.json")))
    import sectors
    SEC = [s for s in sectors.load(root) if s["key"] in ds]
    TPL.update({s["key"]: s["template"] for s in SEC})
    CUST.clear()
    CUST.update({k: c for k, c in cfg_all.items() if TPL.get(k) == "custom"})
    STOCKS.clear()
    STOCKS.update(m for c in cfg_all.values() if isinstance(c, dict) for m in c.get("stock") or [])
    ONEOFF_IN.clear()
    ONEOFF_IN.update({(k, x["code"]): x["oneoff"] for k, c in CUST.items() for x in c.get("derive") or [] if x.get("oneoff")})
    ORDER[:] = [s["key"] for s in SEC]
    facts = [x for _, fp in sectors.facts_paths(root) for x in load_csv(fp)]
    facts_idx = {(x["ticker"], x["period"], x["metric_code"]): x for x in facts}
    adj = load_csv(os.path.join(root, "data", "adjustments.csv"))
    guide0 = load_yaml(os.path.join(root, "data", "narratives", "guide.yaml"))
    MINB[0] = min((c.get("min_base", 10) for c in cfg_all.values() if isinstance(c, dict)), default=10)
    FLOOR.clear()
    for c in cfg_all.values():
        FLOOR.update((c.get("floor_bases") or []) if isinstance(c, dict) else [])
    SHORT_YTD.clear()
    YTD_END.clear()
    for sector, S in ds.items():
        ym0 = int(cfg_all.get(sector, {}).get("ytd_months", 9))
        for t0, c0 in (cfg_all.get(sector, {}).get("constituents") or {}).items():
            if str(c0.get("ytd_end") or "09") != "09":
                YTD_END[t0] = END_TXT.get(str(c0["ytd_end"]), (str(c0["ytd_end"]), str(c0["ytd_end"])))
        for k, v in ((S.get("sector") or {}).get("ytd_not_9m") or {}).items():
            if int(v) != ym0 or k.split("|")[0] in YTD_END:
                SHORT_YTD[k.split("|")[0]] = int(v)
    UNIT[0] = guide0.get("group_word", "sector")
    OVERVIEW_NOTE[0] = guide0.get("overview_note", "")
    HAS_REIT[0] = any(S["config"].get("template") == "reit" for S in ds.values())
    KEEP = {"ROE", "LTV", "FFO", "FCF", "EBITDA", "HHI", "CAGR", "GROWTH", "ORGANIC", "CONTRIB", "SHARE", "NAV", "TOI"}
    METRIC_NAMES.update({m["metric_code"]: m["name"] for m in load_csv(os.path.join(root, "config", "metrics.csv"))
                         if m["metric_code"] not in KEEP and m.get("category") != "Analysis"})
    ALL_NAMES.update({m["metric_code"]: m["name"] for m in load_csv(os.path.join(root, "config", "metrics.csv"))})
    wb = Workbook()
    wb.remove(wb.active)
    contents = wb.create_sheet("Contents")
    # one company name per ticker in the Data sheet, the same name as on the rest of the workbook (XBRL entity names
    # vary between filings; the legal name is on each company page)
    disp = {t: c["name"] for S in ds.values() for t, c in S["companies"].items()}
    for x in facts:
        x["company"] = disp.get(x["ticker"], x.get("company", ""))
    FIDX.clear()
    FIDX.update(facts_idx)
    TOTCELL.clear()
    SPLIT[0] = any(isinstance(c, dict) and c.get("split_data") for c in cfg_all.values())
    if SPLIT[0]:
        data_layers(facts)
        build_data(wb, facts, [x for s in SEC for x in load_csv(os.path.join(root, "data", s["slug"], "parts.csv"))])
        build_calculated(wb, facts, "Derived", "Derived metrics: calculated from the published figures",
                         "Each value is a formula linked to the published figures in Data (or to another row here). One definition for every company; see Definitions. "
                         "An input the filings do not give is named in column K and left out of the sum; it is not taken as zero.")
        build_calculated(wb, facts, "Analytical", "Analytical adjustments: figures that depart from the published basis",
                         "Each value starts from a published or derived figure and applies one stated adjustment (one-off items, restricted cash, borrowings shown in payables). "
                         "The published figure stays in Data, so the two can be compared line by line.")
    else:
        build_data(wb, facts)
    # Adjustments sheet: columns A..M fixed (B ticker, C comparison, D step, F amount, G basis)
    adj_cols = ["adj_id", "ticker", "comparison", "bridge_step", "metric_affected", "amount_sar_m", "basis", "method",
                "assumptions", "source", "page", "confidence", "notes"]
    simple_table(wb, "Adjustments", "Adjustments register: like-for-like bridge inputs",
                 "Each row moves reported growth towards like-for-like. amount_sar_m = contribution to the change in the top line "
                 "(positive = added growth). basis: disclosed | calculated | estimated | none identified (the filings show there was nothing) | not determinable. Blue = input.",
                 [dict(a, comparison=sdisp(a.get("ticker"), a.get("comparison"))) for a in adj], adj_cols, [9, 7, 14, 16, 10, 12, 14, 50, 40, 40, 8, 10, 40], blue_cols=("amount_sar_m",))
    # config "adjustment_links": the amount of an adjustment as a formula on the sourced figures, e.g. {"A-7203-11": "={7203-FY2025-X}+{7203-FY2025-Y}"}
    adj_row = {a["adj_id"]: 6 + i for i, a in enumerate(adj)}
    for c_ in cfg_all.values():
        for aid, fx in ((c_.get("adjustment_links") or {}) if isinstance(c_, dict) else {}).items():
            cell = wb["Adjustments"].cell(row=adj_row[aid], column=6)
            cell.value = re.sub(r"\{([^{}]+)\}", lambda m: cell_of(sdisp(m.group(1)[:4], m.group(1))), fx)
            cell.font = f(color=BLACK, size=9)
    comp_sheets = {}
    for sector in ORDER:
        for t in ds[sector]["tickers"]:
            short = ds[sector]["companies"][t]["name"].split(" (")[0].replace(" ", "").replace("'", "")[:14]   # an apostrophe would break the quoted sheet references
            comp_sheets[t] = f"{cfg_all[sector].get('code', sector[0])}_{t}_{short}"
    for s in SEC:
        sector = s["key"]
        cfg = cfg_all[sector]
        sec_narr = load_yaml(os.path.join(root, "data", "narratives", f"sector_{s['slug']}.yaml"))
        _, sname = build_sector(wb, sector, cfg, ds[sector], sec_narr, comp_sheets)
        for t in ds[sector]["tickers"]:
            narr = load_yaml(os.path.join(root, "data", "narratives", f"{t}.yaml"))
            build_company(wb, sector, t, cfg, ds[sector], narr, adj, facts_idx, comp_sheets[t], sname)
    comb = load_yaml(os.path.join(root, "data", "narratives", "sector_combined.yaml"))
    if comb:
        build_combined(wb, ds, cfg_all, comb, comp_sheets)
    build_overview(wb, ds, comp_sheets, cfg_all)
    # coverage, sources, policy, review, template changes, methodology, metrics
    cov = load_csv(os.path.join(root, "data", "coverage.csv"))

    if cov:
        simple_table(wb, "Coverage", "Coverage: available filings and gaps by company and period",
                     guide0.get("coverage_note", "File-level checks (company name, period, units, assurance) were done inside every file - see Sources. Individual values were matched to PDF text where it exists (Data: PDF match status); figures on scanned pages rest on the XBRL file, with a sample checked visually by the independent auditors."),
                     cov, list(cov[0].keys()), [10, 8, 28] + [16] * (len(cov[0]) - 3), index=2)
    src = [x for s in SEC if os.path.exists(os.path.join(root, "data", s["slug"], "sources.csv")) for x in load_csv(os.path.join(root, "data", s["slug"], "sources.csv"))]
    if src:
        simple_table(wb, "Sources", "Source register: every archive file reviewed",
                     "Checks were done inside the files, never from filenames alone. Status: used | used-with-flag | unreadable | excluded.",
                     src, list(src[0].keys()), [40, 8, 7, 30, 6, 30, 12, 11, 28, 16, 11, 11, 9, 14, 10, 6, 7, 7, 12, 40, 20, 40, 50, 6])
    for fn, name, heading, sub in (
        ("policy/items.csv", "Budget_Policy_Facts", "Budget and policy: verified facts and statements (forward-looking section, kept separate)",
         "Final budget vs preliminary statement vs ministerial statement vs regulatory measure. Dated official sources."),
        ("policy/impacts.csv", "Budget_Policy_Impact", "Budget and policy: impact assessment by sector and company (interpretation)",
         "Direction, timing, significance and confidence are our interpretation and do not feed historical or like-for-like figures."),
        ("one_offs.csv", "One_offs", "One-offs register: items inside FFO, listed for information",
         "Material items the filing calls non-recurring, or clearly outside normal operations, that sit inside funds from operations (FFO). " + ("FFO and net profit are shown as calculated, with the items in; the line 'FFO without identified one-off items' takes them out for full years. " if SPLIT[0] else "They are listed only: FFO and net profit are not adjusted for them. ") + 
         "Impairment and gains on property, fund units and derivatives are already outside the calculated FFO and are listed only where they matter for reading it. direction: gain | loss.")
        if FLOOR and not guide0.get("one_offs_title") else
        ("one_offs.csv", "One_offs", guide0.get("one_offs_title") or "One-offs register: items removed in EBITDA excluding one-offs",
         guide0.get("one_offs_note") or "Material items the filing calls non-recurring, or clearly outside normal operations, that sit inside our operating income (in_metric OPINC" + ("; for REITs, items inside FFO, listed only" if HAS_REIT[0] else "") + "). "
         "Impairments" + (" and fair-value gains on investment property" if HAS_REIT[0] else "") + " are already outside EBITDA and are not listed. Net profit is never adjusted unless the filing gives both the tax/zakat effect and the minority share; "
         "each company page states that status."),
        ("cross_holdings.csv", "Cross_holdings", "Cross-holdings: where one listed company owns another on the list",
         "Group totals are simple sums of listed companies, not consolidated. These holdings mean some revenue or profit appears twice (or in another group). Amounts from the holder's notes; derived figures are marked in the note."),
        ("review_log.csv", "Review_Log", "Independent review log", "Issues raised by independent reviewers, fixes and re-checks."),
        ("template_changes.csv", "Template_Changes", "Template improvements identified in the pilots", "Applied before roll-out to other sectors."),
    ):
        rows = load_csv(os.path.join(root, "data", fn))
        if name in (guide0.get("hide_sheets") or []):   # e.g. a pilot's technical review log, summarised in How_to_read instead
            continue
        if rows and "period" in rows[0] and "ticker" in rows[0]:
            rows = [dict(x, period=pdisp(x["ticker"], x["period"])) for x in rows]
        if rows:
            simple_table(wb, name, heading, sub, rows, list(rows[0].keys()), [12, 8, 9, 42, 13, 10, 10, 44, 12, 60] if FLOOR and name == "One_offs" else [12] + [28] * (len(rows[0]) - 1))
    # restatements register: every figure that differs from its first-reported amount, with the size of the change,
    # whether it passes the 0.5% threshold, and whether a smaller change alters a headline growth rate
    HEAD = {"REV": "revenue", "EBITDA_C": "EBITDA", "NI_ATTR": "net profit attributable", "CFO": "operating cash flow",
            "GP": "gross profit", "PBT": "profit before zakat and tax", "NI": "net profit", "CAPEX": "capex", "EQ_ATTR": "equity attributable"}
    NEXT = {"FY2022": "FY2023", "FY2023": "FY2024", "FY2024": "FY2025", "9M2025": "9M2026"}
    rst = []
    for x in facts:
        rp = x.get("revision_pct")
        if x.get("provenance") != "R" and rp in ("", None):
            continue
        cname = ds[x["sector"]]["companies"].get(x["ticker"], {}).get("name", x.get("company", ""))
        head = ""
        if rp not in ("", None) and abs(float(rp)) <= 0.005 and x["metric_code"] in HEAD and x["period"] in NEXT:
            nx = facts_idx.get((x["ticker"], NEXT[x["period"]], x["metric_code"]))
            if nx and nx.get("value_sar_m") not in ("", None):
                cur, used, first = float(nx["value_sar_m"]), float(x["value_sar_m"]), float(x["original_value"])
                if used > 0 and first > 0 and cur >= 0:
                    g1, g0 = cur / used - 1, cur / first - 1
                    if abs(g1 - g0) >= 0.002:
                        head = (f"Yes: {HEAD[x['metric_code']]} growth {pdisp(x['ticker'], x['period'])}–{pdisp(x['ticker'], NEXT[x['period']])} is "
                                f"{g1:+.1%} on the revised base and would be {g0:+.1%} on the first-reported base")
        rst.append({"ticker": x["ticker"], "company": cname, "period": pdisp(x["ticker"], x["period"]), "metric_code": x["metric_code"],
                    "value used (SAR m)": x["value_sar_m"],
                    "first reported (SAR m)": x.get("original_value", ""),
                    "change": float(rp) if rp not in ("", None) else "",
                    "above the 0.5% threshold": ("yes: restated (R)" if x.get("provenance") == "R" else "no: shown as disclosed (D)") if rp not in ("", None)
                                                else ("R from the later filing's restatement note; " + (
                                                    "the first filing is not in the archive (the amount previously reported, where the note prints it, is in the reason)"
                                                    if "not in the archive" in (x.get("original_status") or "") else
                                                    "the first filing does not print the line" if (x.get("original_status") or "").startswith("not printed") else
                                                    "the first filing is on a different basis")),
                    "changes a headline growth rate": head,
                    "first reported in": (x.get("original_source", "") + (f', p.{x["original_page"]}' if x.get("original_page") else "")) if x.get("original_value") not in ("", None) else "",
                    "figure used from": x.get("source_id", ""), "reason": client_text(x.get("note", ""))})
        if SPLIT[0]:
            rst[-1]["_fact"] = x
    if rst and SPLIT[0]:
        restatement_log(wb, root, ds, rst)
    elif rst:
        rst.sort(key=lambda r: (r["ticker"], r["period"], r["metric_code"]))
        nR = sum(1 for r in rst if r["above the 0.5% threshold"].startswith("yes"))
        nS = sum(1 for r in rst if r["above the 0.5% threshold"].startswith("no"))
        nH = sum(1 for r in rst if r["changes a headline growth rate"])
        simple_table(wb, "Restatements", "Restatements and re-presentations: every figure that differs from its first-reported amount",
                     f"{len(rst)} figures. The figure used is the comparative in the latest filing that shows the period; 'first reported' is the amount "
                     "in the filing where the period was first reported, read from its PDF. Threshold: a change of more than 0.5% marks the figure R "
                     f"(restated; {nR} figures); smaller changes ({nS}) usually reflect rounding or minor reclassifications and stay D, but are listed "
                     f"here, and flagged where they move a headline growth rate by 0.2 percentage points or more ({nH}). A figure taken from a later "
                     "filing because the XBRL file was wrong or missing is not a restatement and is not listed.",
                     rst, list(rst[0].keys()), [7, 24, 9, 11, 12, 12, 9, 26, 40, 40, 36, 90])
        ws_r = wb["Restatements"]
        hc = [c.column for c in ws_r[5] if c.value == "change"]
        for col in hc:
            for row in ws_r.iter_rows(min_row=6, min_col=col, max_col=col):
                for c in row:
                    if isinstance(c.value, (int, float)):
                        c.number_format = "+0.00%;-0.00%;0.00%"
    met = load_csv(os.path.join(root, "config", "metrics.csv"))
    simple_table(wb, "Definitions", "Metric definitions", f"All {UNIT[0]}s use these definitions; {UNIT[0]} ratios are ratios of totals.",
                 met, list(met[0].keys()), [14, 18, 36, 14, 9, 14, 90, 30], index=1)
    guide = load_yaml(os.path.join(root, "data", "narratives", "guide.yaml"))
    gs = wb.create_sheet("How_to_read", 1)
    title(gs, "How to read this workbook, and the methodology in brief")
    gs.column_dimensions["A"].width = 150
    gs.page_setup.orientation = "landscape"   # the 150-wide column prints within the page
    gs.page_setup.scale = 70
    r = 5
    for sec in guide.get("sections", []):
        gs.cell(row=r, column=1, value=sec["heading"]).font = f(True, "1F3864", 11)
        r += 1
        for line in sec.get("lines", []):
            c = gs.cell(row=r, column=1, value=line)
            c.alignment = Alignment(wrap_text=True, vertical="top")
            c.font = f(size=9)
            gs.row_dimensions[r].height = max(14, 13 * (len(line) // 170 + 1))
            r += 1
        r += 1
    # further registers of a set (guide "extra_sheets": file under data/, sheet name, heading, note, column widths)
    extra = []
    for x in guide.get("extra_sheets") or []:
        rows = load_csv(os.path.join(root, "data", x["file"]))
        if rows:
            wx = simple_table(wb, x["name"], x["heading"], x.get("sub", ""), rows, list(rows[0].keys()), x.get("widths"))
            for row in wx.iter_rows(min_row=6):
                for c in row:
                    if isinstance(c.value, str) and re.fullmatch(r"-?\d+(\.\d+)?", c.value.strip()) and str(wx.cell(row=5, column=c.column).value) not in ("ticker", "page"):
                        c.value = float(c.value)
                        c.number_format = "0.0%" if "%" in str(wx.cell(row=5, column=c.column).value) else ("0.00" if "per unit" in str(wx.cell(row=5, column=c.column).value) or "price" in str(wx.cell(row=5, column=c.column).value) else NUM1)
            extra.append(x["name"])
    # final sheet order: guidance first, then each sector followed by its companies, then registers
    order = ["Contents", "How_to_read", "Overview", "Definitions", "Coverage"] + ([comb["sheet"]] if comb else [])
    for sector in ORDER:   # each sector (or group) sheet followed by its companies, in configured order
        order += [f"{sector}_{UNIT[0].capitalize()}"] + [comp_sheets[t] for t in ds[sector]["tickers"]]
    order += ["Budget_Policy_Impact", "Budget_Policy_Facts", "Adjustments", "One_offs", "Restatements", "Cross_holdings"] + extra + ["Data", "Data_Parts", "Derived", "Analytical", "Sources", "Review_Log", "Template_Changes"]
    order = [n for n in order if n in wb.sheetnames] + [n for n in wb.sheetnames if n not in order]
    wb._sheets = [wb[n] for n in order]
    # contents
    title(contents, guide.get("workbook_title", "Saudi sector & company financial analysis 2022–2026: pilot sectors Energy and Banks"),
          f"Built from the 'Tadawul Financials' archive. Figures in SAR million unless stated. As of {guide.get('as_of', '')}.")
    contents["A3"].value = None
    contents["A3"].hyperlink = None
    r = 5
    for ws in wb.worksheets:
        if ws.title == "Contents":
            continue
        c = contents.cell(row=r, column=1, value=ws.title)
        c.hyperlink = f"#'{ws.title}'!A1"
        c.font = f(color="0563C1", underline="single", size=10)
        contents.cell(row=r, column=2, value=ws["A1"].value).font = f(size=9, color=GREY)
        r += 1
    contents.column_dimensions["A"].width = 30
    contents.column_dimensions["B"].width = 110
    if ds and all(S["config"].get("ytd_label") == "H1" for S in ds.values()):
        relabel_half_year(wb)
        if all(S["config"].get("template") == "reit" for S in ds.values()):
            relabel_funds(wb)
    for ws in WRAP2:
        wide = sum(ws.column_dimensions[get_column_letter(x)].width or 9 for x in range(1, 13))
        ws.row_dimensions[2].height = 12 * -(-len(ws["A2"].value) // int(wide * 1.12)) + 3
    if SPLIT[0]:   # "n.m." and "n.a." line up with the figures of their column
        for ws in wb.worksheets:
            if ws.title in ("Data", "Data_Parts", "How_to_read"):
                continue
            for row in ws.iter_rows():
                for c in row:
                    v = c.value
                    if isinstance(v, str) and c.alignment.horizontal is None and (v in ("n.a.", "n.m.") or (v[0:1] == "=" and ('"n.m."' in v or '"n.a."' in v))):
                        c.alignment = Alignment(horizontal="right", vertical=c.alignment.vertical, wrap_text=c.alignment.wrap_text)
        tidy_pages(wb)
    wb.save(out)
    print("workbook ->", out)


if __name__ == "__main__":
    main(*sys.argv[1:3])
