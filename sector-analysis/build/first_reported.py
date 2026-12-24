"""First-reported figure for every disclosed fact, read from the filing in which the period was first reported.

Usage: python first_reported.py <root_dir> <sector_key> <facts.csv> <candidates.csv> <archive_dir> <ocr_cache_dir>

For each disclosed fact (provenance D or R) the figure used may come from a later filing (the latest comparative).
The first-reported figure is the one in the filing where the period was the current period (the FY annual for FY
figures, the Q3 interim for nine-month figures). It is found as follows, and never taken from a later filing:
  * the fact comes from that filing                -> first reported = figure used
  * <root>/data/first_reported_manual.csv           -> figure read by hand from the first filing (fact_id, value_sar_m,
                                                       pdf, page, note)
  * the figure used is printed in the first filing  -> unchanged
  * the first filing's own XBRL figure is printed in its PDF -> that figure (a revision)
  * every component in the label is printed there  -> unchanged
  * the first filing's XBRL equals the figure used  -> unchanged
  * the first filing is not in the archive          -> no first-reported figure (said so)
Provenance is then set from the comparison: R when the figure used differs from the first-reported one by more than
0.5%, D otherwise; smaller revisions are kept (revision_pct) so they can be flagged where they matter.
Writes original_value, original_source (filing), original_page, original_status and revision_pct into facts.csv and
lists unresolved facts on stdout.
"""
from __future__ import annotations

import csv
import glob
import os
import re
import subprocess
import sys
from collections import Counter, defaultdict
from functools import lru_cache

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sectors  # noqa: E402

THRESHOLD = 0.005
STATEMENT_WORDS = re.compile(r"statement of (profit|income|financial position|cash flows|comprehensive|changes in equity)|balance sheet|income statement", re.I)
TXT_NUM = re.compile(r"(?<![\d.])\d{1,3}(?:,\d{3})+(?:\.\d+)?(?![\d,])|(?<![\d.,])\d{5,}(?:\.\d+)?(?![\d,])")
OCR_NUM = re.compile(r"\d{1,3}(?:[ ,.]{1,2}\d{3})+|\d{5,}")
STEM = re.compile(r"(\d{4})_(Annual|Q1|Q2|Q3|Q4)")


def stem(f):
    m = STEM.search((f or "").split("/")[-1])
    return m.group(0) if m else None


@lru_cache(maxsize=None)
def page_numbers(pdf, cache):
    """{page: (set of numbers in the text layer and OCR text, is_statement_page)}"""
    out = {}
    if os.path.exists(pdf):
        txt = subprocess.run(["pdftotext", "-layout", pdf, "-"], capture_output=True, text=True).stdout.split("\f")
        for i, pg in enumerate(txt, start=1):
            nums = {float(m.group(0).replace(",", "")) for m in TXT_NUM.finditer(pg)}
            out[i] = (nums, bool(STATEMENT_WORDS.search(pg[:2000])))
    rel = os.path.relpath(pdf, os.path.dirname(os.path.dirname(os.path.dirname(pdf))))
    d = os.path.join(cache, rel.replace("/", "__"))
    if os.path.isdir(d):
        for f in os.listdir(d):
            if f.endswith(".txt") and f[:-4].isdigit():
                t = open(os.path.join(d, f), encoding="utf-8", errors="ignore").read()
                nums = {float(re.sub(r"\D", "", m.group(0))) for m in OCR_NUM.finditer(t)}
                p = int(f[:-4])
                old = out.get(p, (set(), False))
                out[p] = (old[0] | nums, old[1] or bool(STATEMENT_WORDS.search(t[:2000])))
    return out


def find(pdf, cache, v):
    """Pages of the PDF on which the amount v (SAR m) is printed, in SAR, SAR thousands or SAR millions."""
    if v is None:
        return []
    a = abs(v)
    if a < 1.0:   # under SAR 1m: too small to search reliably
        return []
    hits_st, hits = [], []
    for p, (nums, is_st) in page_numbers(pdf, cache).items():
        ok = False
        for x in nums:
            if (abs(x / 1e6 - a) <= 0.0006 + 2e-7 * a or abs(x / 1e3 - a) <= 0.0011 + 2e-7 * a
                    or (a >= 100 and x >= 100 and abs(x - a) <= 0.051 and abs(x - round(x)) > 0)):
                ok = True
                break
        if ok:
            (hits_st if is_st else hits).append(p)
    return sorted(hits_st) + sorted(hits)


def components(label):
    return [float(x.replace(",", "")) for x in re.findall(r"(?<![\d.])\d{1,3}(?:,\d{3})+(?![\d])", label or "")]


@lru_cache(maxsize=None)
def page_lines(pdf, cache):
    """[(page, line text, is_statement_page)] from the text layer and the OCR text."""
    out = []
    if os.path.exists(pdf):
        txt = subprocess.run(["pdftotext", "-layout", pdf, "-"], capture_output=True, text=True).stdout.split("\f")
        for i, pg in enumerate(txt, start=1):
            st = bool(STATEMENT_WORDS.search(pg[:2000]))
            out += [(i, ln, st) for ln in pg.splitlines()]
    rel = os.path.relpath(pdf, os.path.dirname(os.path.dirname(os.path.dirname(pdf))))
    d = os.path.join(cache, rel.replace("/", "__"))
    if os.path.isdir(d):
        for f in sorted(os.listdir(d)):
            if f.endswith(".txt") and f[:-4].isdigit():
                t = open(os.path.join(d, f), encoding="utf-8", errors="ignore").read()
                st = bool(STATEMENT_WORDS.search(t[:2000]))
                out += [(int(f[:-4]), ln, st) for ln in t.splitlines()]
    return out


LINE_NUM = re.compile(r"\(?\d{1,3}(?:,\d{3})+(?:\.\d+)?\)?|\(?\d+(?:\.\d+)?\)?|(?<!\w)-(?!\w)")


def norm(s):
    return re.sub(r"[^a-z]+", " ", (s or "").lower()).strip()


def label_read(pdf, cache, label, period, u):
    """Read the figure on the statement line whose text is the fact's label (current-period column).
    Returns (value in SAR m, page) or (None, None)."""
    lab = norm(re.split(r"[(:;]| - ", label or "")[0])
    if len(lab) < 5 or "+" in (label or ""):
        return None, None
    best = None
    for page, ln, st in page_lines(pdf, cache):
        m = re.match(r"\s*([A-Za-z][A-Za-z ,'&/\-]+?)\s{2,}(.*)$", ln)
        if not m or norm(m.group(1)) != lab:
            continue
        toks = [t for t in LINE_NUM.findall(m.group(2))]
        vals = []
        for t in toks:
            if t == "-":
                vals.append(0.0)
                continue
            v = float(t.strip("()").replace(",", ""))
            vals.append(v)
        # drop a leading note reference (a small integer followed by amounts)
        if len(vals) >= 3 and vals[0] < 100 and float(vals[0]).is_integer() and "," not in toks[0]:
            vals = vals[1:]
        if not vals:
            continue
        n = vals[2] if (period.startswith("9M") and len(vals) == 4) else vals[0]
        if n == 0:
            cand = 0.0
        else:
            cand = min((n * s for s in (1e-6, 1e-3, 1.0)), key=lambda x: abs(x - abs(u)) / max(abs(u), 1e-9))
            if abs(u) > 0 and abs(cand - abs(u)) / abs(u) > 0.3:
                continue
            cand = cand if u >= 0 else -cand
        key = (0 if st else 1, abs(cand - u))
        if best is None or key < best[0]:
            best = (key, cand, page)
    return (best[1], best[2]) if best else (None, None)


def find_raw(pdf, cache, n):
    """Pages on which the raw printed number n appears (any unit)."""
    return [p for p, (nums, _) in page_numbers(pdf, cache).items() if any(abs(x - n) < 0.5 for x in nums)]


def main(root, sector, facts_csv, cand_csv, arch, cache):
    rows = list(csv.DictReader(open(facts_csv, encoding="utf-8")))
    fields = list(rows[0].keys())
    global NOFILE
    NOFILE = {}
    LEGFIRST = {}   # extra printed periods of a company on a calendar basis: (ticker, period) -> filing that first reported it
    _sj = os.path.join(root, "config", "sectors.json")
    ytd_q = "Q3"   # interim filing of the year-to-date columns; sets with half-year columns (ytd_months 6): Q2
    if os.path.exists(_sj):
        import json
        for _sc in json.load(open(_sj, encoding="utf-8")).values():
            if isinstance(_sc, dict) and int(_sc.get("ytd_months") or 9) == 6:
                ytd_q = "Q2"
            for _t, _c in ((_sc.get("constituents") or {}).items() if isinstance(_sc, dict) else []):
                for _p, _txt in (_c.get("no_standalone_filing") or {}).items():
                    NOFILE[(_t, _p)] = _txt
                for _x in (_c.get("calendar") or {}).get("legs", []):
                    LEGFIRST[(_t, _x["code"])] = _x["first"]
    for c in ("original_page", "original_status", "revision_pct"):
        if c not in fields:
            fields.insert(fields.index("original_source") + 1 + ("original_page", "original_status", "revision_pct").index(c), c)
    cands = list(csv.DictReader(open(cand_csv, encoding="utf-8"))) if os.path.exists(cand_csv) else []
    fye = {}
    first_doc = defaultdict(set)   # (ticker, period) -> stems of filings where the period is current
    xcur = defaultdict(list)        # (ticker, period, metric) -> current-column XBRL candidates
    for c in cands:
        p, fm = c["period"], int(c.get("fye_month") or 12)
        fye[c["ticker"]] = fm
        if p.startswith("BS@"):
            y, mo, d = p[3:].split("-")
            if int(mo) == fm and d in ("30", "31"):
                p = f"FY{int(y) if fm > 6 else int(y) - 1}"
            elif mo == "09" and d == "30":
                p = f"9M{y}"
            else:
                continue
        if c["column_role"] != "current":
            continue
        s = stem(c["file"])
        if p.startswith("FY") and "_Annual" not in s:
            continue
        first_doc[(c["ticker"], p)].add((c["filed"], s))
        xcur[(c["ticker"], p, c["metric_code"])].append(c)
    man = {}
    mp = os.path.join(root, "data", "first_reported_manual.csv")
    if os.path.exists(mp):
        man = {r["fact_id"]: r for r in csv.DictReader(open(mp, encoding="utf-8"))}
    pdfs = defaultdict(list)   # (company_dir, stem) -> [pdf paths], earliest filing first
    for f in sorted(glob.glob(os.path.join(arch, "*", "*.pdf"))):
        pdfs[(os.path.basename(os.path.dirname(f)), stem(f))].append(f)
    for k in pdfs:
        pdfs[k].sort(key=lambda f: re.search(r"filed(\d{4}-\d{2}-\d{2})", f).group(1) if "filed" in f else f)

    def first_stem(t, p):
        if (t, p) in LEGFIRST:
            return LEGFIRST[(t, p)]
        docs = first_doc.get((t, p))
        if docs:
            return min(docs)[1]
        y = p[2:] if p.startswith("FY") else p[2:]
        return f"{y}_Annual" if p.startswith("FY") else f"{y}_{ytd_q}"

    cnt, unresolved = Counter(), []
    for r in rows:
        for c in ("original_value", "original_source", "original_page", "original_status", "revision_pct"):
            r.setdefault(c, "")
        if r["provenance"] == "C" or r["value_sar_m"] in ("", None):
            for c in ("original_value", "original_source", "original_page", "original_status", "revision_pct"):
                r[c] = ""
            continue
        t, p, m, u = r["ticker"], r["period"], r["metric_code"], float(r["value_sar_m"])
        cdir = r["source_id"].split("/")[0]
        fs = first_stem(t, p)
        src_stem = stem(r["source_id"])
        first_pdf = (pdfs.get((cdir, fs)) or [None])[0]
        rel = lambda f: os.path.relpath(f, os.path.dirname(arch)).split("/", 1)[1] if f else ""
        val, src, page, status = None, "", "", ""
        if r["source_id"].startswith("Published results") and r["fact_id"] not in man:
            status = "the first report of this figure is not available; it comes from the published results of a later period"
        elif src_stem == fs:
            val, src, status = u, r["source_id"], "figure used is from the first filing"
            page = (r.get("pdf_pages") or "") if r["source_id"].endswith(".pdf") else ""
        elif r["fact_id"] in man:
            mm = man[r["fact_id"]]
            dec = mm.get("decision", "first_value")
            src, page = mm["pdf"], mm["page"]
            if dec == "not_in_archive":
                status = "first filing not in the archive" + (f": {mm['note']}" if mm.get("note") else "")
            elif dec in ("not_printed", "not_comparable"):
                status = ("not printed in the first filing" if dec == "not_printed" else "first filing not comparable") + (f": {mm['note']}" if mm.get("note") else "")
            else:
                val = u if dec == "same_as_used" else float(mm["value_sar_m"])
                status = "read from the first filing" + (f": {mm['note']}" if mm.get("note") else "")
        elif not first_pdf and NOFILE.get((t, p)):
            status = NOFILE[(t, p)]   # the company filed nothing for this period: its figures are comparatives in a later filing
        elif not first_pdf:
            status = f"first filing ({fs.replace('_', ' ')}) not in the archive"
            # the first filing's own XBRL file may be in the archive without its PDF: that is still the first-reported figure
            xc0 = [c for c in (xcur.get((t, p, m)) or []) if c["file"].startswith(fs + "_")]
            mX0 = re.search(r"\(XBRL value was (-?[\d.]+)\)", r.get("note", ""))
            if xc0 and not (r.get("note", "").startswith("OVERRIDE") and mX0):
                c0 = min(xc0, key=lambda c: c["filed"])
                val, src, page = float(c0["value_sar_m"]), c0["company_dir"] + "/" + c0["file"], ""
                status = "first filing's XBRL file (its PDF is not in the archive)"
        else:
            src = rel(first_pdf)
            hit = find(first_pdf, cache, u)
            x0 = None
            xc = xcur.get((t, p, m))
            if xc:
                x0 = float(min(xc, key=lambda c: c["filed"])["value_sar_m"])
            ovr = r.get("note", "").startswith("OVERRIDE")
            mX = re.search(r"\(XBRL value was (-?[\d.]+)\)", r.get("note", ""))
            X = float(mX.group(1)) if mX else None
            # an override that changes the XBRL figure (our definition, or an XBRL error) is not comparable with the
            # first filing's XBRL line; only an override that repoints the citation or fills a missing figure is
            definitional = ovr and X is not None and abs(X - u) > max(0.0015, 0.005 * abs(u))
            # an XBRL file read in the wrong unit (x1000) is an error, not a different definition: compare with the first filing as usual
            if definitional and u and any(abs(X * k - u) <= 0.02 * abs(u) for k in (1000, 0.001)):
                definitional = False
            same = lambda a_, b_: a_ is not None and b_ is not None and abs(a_ - b_) <= max(0.0015, 1e-5 * abs(b_))
            x0hit = None
            if x0 is not None and not hit and not definitional and not same(x0, u):
                for xs in (x0, x0 * 1000, x0 / 1000):   # the first filing's XBRL sometimes declares the wrong unit
                    if xs != x0 and abs(xs - u) > 0.3 * abs(u):
                        continue
                    h = find(first_pdf, cache, xs)
                    if h:
                        x0hit = (xs, h[0])
                        break
            comps = components(r.get("line_item_label", ""))
            cp = [find_raw(first_pdf, cache, n) for n in comps] if comps and not hit else []
            lr = (None, None)
            if not hit and not x0hit and not (comps and all(cp)) and not definitional:
                lr = label_read(first_pdf, cache, r.get("line_item_label", ""), p, u)
            if hit:
                val, page, status = u, str(hit[0]), "unchanged: printed in the first filing"
            elif comps and all(cp):
                val, page, status = u, ",".join(sorted({str(x[0]) for x in cp}, key=int)), "unchanged: every component printed in the first filing"
            elif same(x0, u):
                val, status = u, "unchanged: the first filing's XBRL file holds the same figure"
            elif definitional and same(x0, X):
                val, status = u, "unchanged: the filed line behind our figure is the same in the first filing"
            elif x0hit:
                val, page, status = x0hit[0], str(x0hit[1]), "printed in the first filing"
            elif lr[0] is not None:
                val, page, status = lr[0], str(lr[1]), "read from the same statement line in the first filing"
            elif u == 0 and not x0:
                val, status = 0.0, "nil: no amount for this line in the first filing either"
            elif abs(u) < 1.0 and x0 is None:
                val, status = u, "under SAR 1m: not searched; no XBRL amount in the first filing"
            else:
                status = "not re-found in the first filing"
                unresolved.append((r["fact_id"], u, x0, X, os.path.basename(first_pdf), (r.get("line_item_label") or "")[:60]))
        r["original_value"] = "" if val is None else round(val, 6)
        r["original_source"] = src if val is not None or src else ""
        r["original_page"] = page
        r["original_status"] = status
        pct = ""
        if val is not None:
            diff = u - val
            if abs(diff) > max(0.0015, 2e-6 * abs(val)):
                pct = diff / abs(val) if val else 1.0
        r["revision_pct"] = "" if pct == "" else round(pct, 6)
        # provenance from the comparison with the first-reported figure (a PDF used because the XBRL was wrong or
        # missing is not a restatement); facts without a first-reported figure keep the provenance set upstream
        if val is not None:
            r["provenance"] = "R" if pct != "" and abs(pct) > THRESHOLD else "D"
        cnt[(status.split(":")[0], r["provenance"])] += 1
    with open(facts_csv, "w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=fields, extrasaction="ignore")
        w.writeheader(); w.writerows(rows)
    for k, v in sorted(cnt.items(), key=lambda x: -x[1]):
        print(f"  {v:5d}  {k[1]}  {k[0]}")
    small = sum(1 for r in rows if r.get("revision_pct") not in ("", None) and abs(float(r["revision_pct"])) <= THRESHOLD)
    print(f"first reported: {len(unresolved)} not re-found; {small} revisions at or below 0.5%")
    for u in unresolved:
        print("  UNRESOLVED", *u)


if __name__ == "__main__":
    main(*sys.argv[1:7])
