"""Validate every archive citation in a sector workbook against the archive itself.

Usage: python validate_citations.py <workbook.xlsx> <archive_sector_dir>[:<archive_sector_dir>...] [issues.csv]

Checks, on the Data sheet:
  - every '<company dir>/<file>' and bare '<file>' named in any column exists in the archive
    (bare names are looked up in the row's own company folder);
  - file columns (source_id, PDF checked, original source) hold whole <company folder>/<file> paths;
  - no file is listed twice in the source column;
  - every cited page is within the PDF's page count: 'PDF checked' + 'PDF page(s)',
    'PDF p.N' locations, '(p.N of <file>)' manual checks and '[<dir>/<file> p.N]' notes;
and on the Sources sheet:
  - every file cited on the Data sheet is registered with status used / used-with-flag / flagged (used; the flag is explained in Sources);
  - registered PDFs that are used have a page count equal to the file's.
Prints a summary and writes the issues (sheet, row, column, kind, detail) to the CSV if given.
"""
import csv, os, re, subprocess, sys
from functools import lru_cache
import openpyxl

# archive names: <year>_<Annual|Qn>[_periodEnd<date>_FYE<dd-mm>]_filed<date>[_<suffix>, e.g. _XBRLperiodEnd2022-09-30_mislabelledByExchangeAs2025Q3].<ext>
FILE = r"\d{4}_(?:Annual|Q[1-4])(?:_periodEnd\d{4}-\d{2}-\d{2}_FYE\d{2}-\d{2})?_filed\d{4}-\d{2}-\d{2}(?:_[A-Za-z0-9-]+)*\.(?:pdf|xlsx?)|Published_[A-Za-z][A-Za-z0-9_-]*\.pdf|\d{4}-\d{2}-\d{2}_\d{4}_[A-Za-z0-9_-]+\.pdf"   # Published_…: documents added from the issuer's published filings; <period end>_<ticker>_<title>: documents added to the archive by hand
PATH_RE = re.compile(r"(\d{4}_[A-Za-z0-9_]+)/(" + FILE + r")")
BARE_RE = re.compile(r"(?<![/\w])(" + FILE + r")")
PAGES_RE = re.compile(r"\d+(?:\s*-\s*\d+)?")


USED = ("used", "used-with-flag", "flagged")   # flagged = read and used; the label/symbol/period flag is explained in Sources


@lru_cache(maxsize=None)
def n_pages(path):
    try:
        out = subprocess.run(["pdfinfo", path], capture_output=True, text=True, timeout=60).stdout
        m = re.search(r"^Pages:\s+(\d+)", out, re.M)
        return int(m.group(1)) if m else None
    except Exception:
        return None


def page_list(s):
    out = []
    for tok in PAGES_RE.findall(str(s or "")):
        if "-" in tok:
            a, b = [int(x) for x in tok.split("-")]
            out += [a, b]
        else:
            out.append(int(tok))
    return out


def main(xlsx, arch, out_csv=None):
    # a workbook that covers several groups has one archive folder for each: all of them are searched
    where = {d: os.path.join(a, d) for a in arch.split(":") for d in os.listdir(a) if os.path.isdir(os.path.join(a, d))}
    dirs = {d.split("_")[0]: d for d in where}
    full = lambda rel: os.path.join(where.get(rel.split("/")[0], arch.split(":")[0]), *rel.split("/")[1:])
    exists = lambda d, f: os.path.exists(os.path.join(where.get(d, ""), f)) if d in where else False
    wb = openpyxl.load_workbook(xlsx, read_only=True)
    issues = []
    add = lambda *a: issues.append(a)
    ws = wb["Data"]
    rows = list(ws.iter_rows(values_only=True))
    hdr_i = next(i for i, r in enumerate(rows) if r and r[0] == "fact_id")
    hdr = list(rows[hdr_i])
    col = {h: i for i, h in enumerate(hdr) if h}
    letter = lambda i: openpyxl.utils.get_column_letter(i + 1)
    c_src = next(i for h, i in col.items() if h.startswith("source_id"))
    c_loc = next(i for h, i in col.items() if h.startswith("location"))
    c_pdf, c_pg = col.get("PDF checked"), col.get("PDF page(s)")
    c_man = next((i for h, i in col.items() if h.startswith("manual check")), None)
    cited = set()
    n_cells = 0
    for rn, r in enumerate(rows[hdr_i + 1:], hdr_i + 2):
        if not r or not r[0]:
            continue
        tick = str(r[col["ticker"]])
        cdir = dirs.get(tick)
        for ci, v in enumerate(r):
            if not isinstance(v, str):
                continue
            for d, f in PATH_RE.findall(v):
                n_cells += 1
                cited.add(f"{d}/{f}")
                if not exists(d, f):
                    add("Data", rn, letter(ci), "missing_file", f"{d}/{f}")
            for f in BARE_RE.findall(v):
                if f"/{f}" in v:
                    continue
                if not cdir or not exists(cdir, f):
                    add("Data", rn, letter(ci), "missing_file", f"{cdir}/{f} (named without folder)")
                else:
                    cited.add(f"{cdir}/{f}")
        # file columns (source_id, PDF checked, original source) must hold whole "<company folder>/<file>" paths:
        # a sector-folder prefix or a missing folder ("CapitalGoods/<file>", "<file>") does not resolve in the archive
        for ci in [c for c in (c_src, c_pdf, col.get("original source")) if c is not None]:
            for item in str(r[ci] or "").split(" | "):
                item = item.strip()
                if re.search(r"\.(pdf|xlsx?)$", item) and not PATH_RE.fullmatch(item):
                    add("Data", rn, letter(ci), "unresolved_path", item)
        src = [s.strip() for s in str(r[c_src] or "").split(" | ") if s.strip()]
        if len(src) != len(set(src)):
            dup = sorted({s for s in src if src.count(s) > 1})
            add("Data", rn, letter(c_src), "duplicate_source", "; ".join(dup))
        checks = []
        if c_pdf is not None and r[c_pdf] and r[c_pg]:
            checks.append((letter(c_pg), str(r[c_pdf]), page_list(r[c_pg])))
        loc = str(r[c_loc] or "")
        if loc.startswith("PDF p.") and len(src) == 1 and src[0].endswith(".pdf"):
            checks.append((letter(c_loc), src[0], page_list(loc[6:])))
        if c_man is not None and isinstance(r[c_man], str):
            for pg, f in re.findall(r"\(p\.([\d,;\- ]+) of (" + FILE + r")\)", r[c_man]):
                checks.append((letter(c_man), f"{cdir}/{f}", page_list(pg)))
        for ci, v in enumerate(r):
            if isinstance(v, str):
                for d, f, pg in re.findall(r"\[(\d{4}_[A-Za-z0-9_]+)/(" + FILE + r") p\.([\d,\- ]+)\]", v):
                    checks.append((letter(ci), f"{d}/{f}", page_list(pg)))
        for cl, rel, pgs in checks:
            if not rel.endswith(".pdf") or not os.path.exists(full(rel)):
                continue
            n = n_pages(full(rel))
            bad = [p for p in pgs if n is not None and (p < 1 or p > n)]
            if bad:
                add("Data", rn, cl, "page_out_of_range", f"{rel}: page(s) {bad} but the PDF has {n} pages")
    if "Sources" in wb.sheetnames:
        ws = wb["Sources"]
        srows = list(ws.iter_rows(values_only=True))
        si = next(i for i, r in enumerate(srows) if r and r[0] == "source_id")
        sh = {h: i for i, h in enumerate(srows[si]) if h}
        reg = {}
        for rn, r in enumerate(srows[si + 1:], si + 2):
            if r and r[0]:
                reg[r[0]] = (rn, r)
        for rel in sorted(cited):
            if rel not in reg:
                add("Sources", "", "A", "cited_not_registered", rel)
                continue
            rn, r = reg[rel]
            st = r[sh["status"]]
            if st not in USED:
                add("Sources", rn, letter(sh["status"]), "cited_but_" + str(st), f"{rel} ({r[sh['status_reason']]})")
        for rel, (rn, r) in reg.items():
            if rel.endswith(".pdf") and r[sh["status"]] in USED and os.path.exists(full(rel)):
                n = n_pages(full(rel))
                if str(r[sh["pages"]] or "") != str(n):
                    add("Sources", rn, letter(sh["pages"]), "page_count", f"{rel}: register says {r[sh['pages']]!r}, file has {n}")
    kinds = {}
    for i in issues:
        kinds[i[3]] = kinds.get(i[3], 0) + 1
    print(f"{os.path.basename(xlsx)}: {n_cells} path citations, {len(cited)} distinct files cited; issues: {kinds or 'none'}")
    if out_csv:
        with open(out_csv, "w", newline="", encoding="utf-8") as fh:
            w = csv.writer(fh)
            w.writerow(["sheet", "row", "column", "kind", "detail"])
            w.writerows(issues)
    return issues


if __name__ == "__main__":
    main(*sys.argv[1:4])
