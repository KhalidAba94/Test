"""Printed parts of every figure that is a sum of printed lines, so that the workbook can add them up with a formula.

Usage: python parts.py <root_dir> <facts.csv> <archive_sector_dir> <out_parts.csv>

A figure in facts.csv can be one printed amount or the sum of several (e.g. borrowings = current + non-current part).
For the second kind the parts are found
  * in the line label, where the amounts are listed ("current 387,918 + non-current 2,208,087 less ..."), or
  * in the exchange's XBRL file, for figures taken from two or more of its rows.
Parts are kept only when they add up to the figure used (within the rounding of the printed unit); every other figure
stays a single input. Writes fact_id, part_no, line, amount (signed, as printed), unit, source, where.
"""
from __future__ import annotations

import csv
import itertools
import os
import re
import sys

import xlrd

from parse_xbrl_xls import open_book, to_num

AMT = re.compile(r"(?<![\w.,/])\(?-?(?:\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+\.\d+|\d{4,}|\d{1,3})\)?(?!\w|,\d|/|%|\.\d)")
NOTE = re.compile(r"\b(?:notes?|FY|H1|H2|Q[1-4]|p\.|page|SAR|SR|IFRS|IAS|year|row|in|of|December|September|June|March|January|to|for)\s*$", re.I)
SCALES = {"Actuals": 1e6, "Thousands": 1e3, "Millions": 1.0}


def amounts(seg):
    """[(position, value)] of the amounts in a text segment (years, dates, note numbers and percentages left out)."""
    out = []
    for m in AMT.finditer(seg):
        raw = m.group(0)
        v = to_num(raw)
        if v is None:
            continue
        before = seg[:m.start()]
        small = "," not in raw and "." not in raw
        if small and (NOTE.search(before) or (v == int(v) and 1990 <= abs(v) <= 2035)):
            continue
        if small and re.match(r"\s*(?:%|months?|days?|[A-Z][a-z]+ 20\d\d|December|September|June|per)", seg[m.end():]):
            continue
        out.append((m.start(), m.end(), v))
    return out


def split_terms(label):
    """Cut a label into signed terms at ' + ', ' less ', ' minus ', ' - ' and '; ' outside and inside parentheses."""
    toks = re.split(r"(\s\+\s|\s(?:(?<!or )less|minus|net of|plus|and)\s|\s[-\u2212\u2013]\s|;\s|,\s(?=[a-zA-Z]))", label)
    terms, sign = [], 1
    for i, t in enumerate(toks):
        if i % 2:
            w = t.strip().lower()
            if w in ("-", "\u2212", "\u2013"):   # a minus sign before an amount; before words it can also be a dash ("borrowings - current portion")
                sign = -1 if re.match(r"\s*\(?\d", toks[i + 1] if i + 1 < len(toks) else "") else 0
            else:
                sign = -1 if w in ("less", "minus", "net of") else (1 if w in ("+", "plus") else (sign or 1) if w == "and" else 1)
            continue
        terms.append((sign, t))
    return terms


def clean_line(txt):
    """Name of a printed line, from the words before its amount."""
    txt = re.sub(r"\bSAR\s*$", "", txt.strip())
    for _ in range(3):
        txt = re.sub(r"^\s*(?:[+)(;:,.=\u2212\u2013-]|(?:less|plus|minus|net of|and)\b)\s*", "", txt).strip()
        txt = re.sub(r"\s*[(:;,=\u2013-]\s*$", "", txt).strip()
    if txt.count("(") != txt.count(")"):
        txt = re.sub(r"[()]", " ", txt)
    txt = re.sub(r"\s{2,}", " ", txt).strip()
    return (txt[:1].upper() + txt[1:]) if txt else "Amount"


def fits(total, value, scale):
    tol = {1e6: 0.000051, 1e3: 0.00051, 1.0: 0.00051}[scale]   # figures taken from XBRL are kept to four decimals of a million
    return abs(total / scale - value) <= tol + 1e-9 * abs(value)


def from_label(label, value, unit):
    """Parts read from the label: first without the remarks in brackets, then with them."""
    label = re.sub(r"(\d)m\b", r"\1", label or "")
    m = re.search(r"quarter|each|\d x \d", label)
    if m:   # equal payments: "4 x 8,160,000", "Four quarterly distributions of 37,301,957", "9,180,000 each"
        eq = [(int(k), to_num(a)) for k, a in re.findall(r"(?<!\d)([2-4]) x ([\d,]+\d)", label)]
        if not eq:
            n = {"two": 2, "three": 3, "four": 4}.get((re.search(r"\b(two|three|four)\b", label, re.I) or [""])[0].lower() if re.search(r"\b(two|three|four)\b", label, re.I) else "", 0)
            a = re.search(r"\d{1,3}(?:,\d{3})+", label)
            eq = [(n or 2, to_num(a.group(0)))] if a else []
        tot = sum(k * a for k, a in eq)
        for sc, u in ((1e6, "Actuals"), (1e3, "Thousands")):
            if eq and fits(tot, value, sc):
                reps = [a for k, a in eq for _ in range(k)]
                return [(f"Payment {i} of {len(reps)}", a, u) for i, a in enumerate(reps, start=1)]
    named = re.sub(r"\s*/\s*\(([A-Za-z][A-Za-z -]*)\)", r" or \1", label or "")   # "gain / (loss)" reads "gain or loss"
    bare = re.sub(r"\((?!\s*[\d,.]+\s*\))[^()]*(?:\([^()]*\)[^()]*)*\)", " ", named)
    out = _from_label(bare, value, unit) if bare != (label or "") else None
    # an amount in brackets can be a remark ("(32,640,672)") or a negative figure: try the plain reading last
    plain = re.sub(r"\(([\d,.]+)\)", r"\1", label)
    return out or _from_label(label, value, unit) or (_from_label(plain, value, unit) if plain != label else None)


def _from_label(label, value, unit):
    terms, off, prev = [], 0, 0
    for sg, txt in split_terms(label or ""):
        off = label.index(txt, off)
        am = []
        for a, b, v in amounts(txt):
            am.append((clean_line(label[prev:off + a]), v))   # the words between the previous amount and this one name the line
            prev = off + b
        off += len(txt)
        if am:
            terms.append((sg, txt, am))
    if not terms:
        return None
    scales = [SCALES[unit]] if unit in SCALES else [1e6, 1e3, 1.0]
    if unit in SCALES:
        scales += [s for s in (1e6, 1e3, 1.0) if s != SCALES[unit]]
    single = {round(v, 6) for _, _, am in terms for _, v in am}
    for sc in scales:
        if any(fits(s, value, sc) or fits(-s, value, sc) for s in single):
            # the total itself is printed: a part list may still follow, but the figure is one printed amount
            if not re.search(r"\s\+\s|\sless\s", label):
                return None
        flat = [(sg, name, v) for sg, _, am in terms for name, v in am]
        if len(flat) > 14:
            continue
        # all terms, then every subset in reading order (shortest gaps first): the signs come from the text
        for n in range(len(flat), 1, -1):
            hit = None
            for c, dash in ((c, dict(zip([i for i in c if flat[i][0] == 0], d))) for c in itertools.combinations(range(len(flat)), n)
                            for d in itertools.product((1, -1), repeat=min(4, sum(flat[i][0] == 0 for i in c)))):
                s = sum((flat[i][0] or dash.get(i, 1)) * flat[i][2] for i in c)
                if fits(s, value, sc) or fits(-s, value, sc):
                    # a subset that holds the total itself plus parts that cancel out is not a breakdown
                    if any(fits(flat[i][2], value, sc) and abs(flat[i][2]) > 0 and n > 1 and all(abs(flat[j][2]) > 0 for j in c) for i in c):
                        continue
                    hit = (c, 1 if fits(s, value, sc) else -1, dash)
                    break
            if hit:
                c, f0, dash = hit
                u = {1e6: "Actuals", 1e3: "Thousands", 1.0: "Millions"}[sc]
                return [(flat[i][1], f0 * (flat[i][0] or dash.get(i, 1)) * flat[i][2], u) for i in c]
    return None


BOOKS = {}


def from_xbrl(path, rows, value):
    if path not in BOOKS:
        try:
            b = open_book(path)
            BOOKS[path] = (b[0] if isinstance(b, tuple) else b).sheet_by_index(0)
        except Exception:
            BOOKS[path] = None
    sh = BOOKS[path]
    if sh is None:
        return None
    best = None
    for base in (0, -1):   # row numbers are counted from 1 in the register
        for col in range(1, sh.ncols):
            vals = []
            for r in rows:
                i = r + base
                vals.append(to_num(sh.cell_value(i, col)) if 0 <= i < sh.nrows else None)
            if any(v is None for v in vals):
                continue
            for sc in (1e6, 1e3, 1.0):
                for signs in itertools.product((1, -1), repeat=len(vals)):
                    s = sum(a * b for a, b in zip(signs, vals))
                    if fits(s, value, sc):
                        labs = [str(sh.cell_value(r + base, 0)).strip() for r in rows]
                        if all(labs) and best is None:
                            u = {1e6: "Actuals", 1e3: "Thousands", 1.0: "Millions"}[sc]
                            best = [(lab, sg * v, u) for lab, sg, v in zip(labs, signs, vals)]
    return best


def main(root, facts_csv, arch, out_csv):
    out, n_sum, n_fail = [], 0, []
    man = {}   # parts read by hand: fact_id, line, amount, times (1 when blank), unit
    mp = os.path.join(root, "data", "parts_manual.csv")
    if os.path.exists(mp):
        for m in csv.DictReader(open(mp, encoding="utf-8")):
            man.setdefault(m["fact_id"], []).append(m)
    for r in csv.DictReader(open(facts_csv, encoding="utf-8")):
        if r.get("layer") or r["value_sar_m"] in ("", None):
            continue
        v, lab, loc = float(r["value_sar_m"]), r.get("line_item_label", ""), r.get("location", "")
        parts, where = None, ""
        if r["fact_id"] in man:
            n_sum += 1
            sc = {"Actuals": 1e6, "Thousands": 1e3, "Millions": 1.0}
            tot = sum(float(m["amount"]) * float(m["times"] or 1) / sc[m["unit"]] for m in man[r["fact_id"]])
            if abs(tot - v) > 0.00051:
                n_fail.append((r["fact_id"], v, "parts read by hand add up to %s" % tot, loc[:60]))
                continue
            for i, m in enumerate(man[r["fact_id"]], start=1):
                out.append({"fact_id": r["fact_id"], "part_no": i, "line": m["line"], "amount": m["amount"], "times": m["times"] or "1", "unit": m["unit"],
                            "source": m.get("source") or r["source_id"], "where": m.get("where") or loc})
            continue
        m = re.search(r"XBRL xls section (\d+), row\(s\) ([\d,]+)", loc)
        if m and "," in m.group(2):
            rows = [int(x) for x in m.group(2).split(",") if x]
            p = os.path.join(arch, r["source_id"])
            if os.path.exists(p):
                parts = from_xbrl(p, rows, v)
            where = f"XBRL section {m.group(1)}"
            n_sum += 1
        elif not loc.startswith("XBRL"):
            parts = from_label(lab, v, r.get("unit_original", ""))
            where = loc
            looks = bool(re.search(r"\d\s*\+|\+\s.*\d|\sless\s.*\d", lab)) or r["provenance"] == "C"
            n_sum += bool(parts) or looks
            if not parts and not looks:
                continue
        else:
            continue
        if not parts or len(parts) < 2:
            n_fail.append((r["fact_id"], v, lab[:200], loc[:60]))
            continue
        for i, (line, amt, unit) in enumerate(parts, start=1):
            out.append({"fact_id": r["fact_id"], "part_no": i, "line": line, "amount": repr(round(amt, 6)), "times": "1", "unit": unit, "source": r["source_id"], "where": where})
    with open(out_csv, "w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=["fact_id", "part_no", "line", "amount", "times", "unit", "source", "where"])
        w.writeheader()
        w.writerows(out)
    n = len({x["fact_id"] for x in out})
    print(f"parts: {n} of {n_sum} summed figures split into {len(out)} printed parts; {len(n_fail)} kept as one input -> {out_csv}")
    if os.environ.get("PARTS_VERBOSE"):
        for x in n_fail:
            print("  ONE INPUT", *x)


if __name__ == "__main__":
    main(*sys.argv[1:5])
