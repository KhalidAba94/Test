"""Confirm trace exceptions from the stage A hand checks (every core figure was compared with its PDF page by an analyst).
Usage: python build/review_from_checks.py <stage_dir> <root>
  <stage_dir> holds stageA/checks_<ticker>.csv; <root> is the project root of the set (e.g. sets/telecom).
Writes <root>/data/trace/full_review.csv (stage A confirmations; reviewer rows appended later) and
<stage_dir>/review/todo.csv (facts still needing a manual look).
Generalised from the SEVEN run; company-specific accepted limitations go in <root>/data/trace/limitations.csv
(fact_id, outcome, note, optional pdf = <company folder>/<file> and page)
(columns fact_id,outcome,note)."""
import csv, glob, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import sectors
W, root = sys.argv[1], sys.argv[2]
arch = {s["key"]: s["archive"] for s in sectors.load(root)}
SCALE = {"actuals": 1e-6, "thousands": 1e-3, "millions": 1.0, "sar m": 1.0, "sar millions": 1.0, "sar": 1e-6, "": None}
checks = {}
for f in glob.glob(os.path.join(W, "stageA", "checks_*.csv")):
    for r in csv.DictReader(open(f, encoding="utf-8")):
        checks.setdefault((r["ticker"], r["period"], r["metric_code"]), []).append(r)
facts = {}
for f in [os.path.join(root, "data", x["slug"], "facts.csv") for x in sectors.load(root)]:
    for r in csv.DictReader(open(f, encoding="utf-8")):
        facts[r["fact_id"]] = r
FOLDER = {}   # ticker -> archive folder of the company
for r in facts.values():
    c0 = r.get("source_id", "").split(" | ")[0]
    if "/" in c0 and c0.split("_")[0] == r["ticker"]:
        FOLDER.setdefault(r["ticker"], c0.split("/")[0])
trace = {r["fact_id"]: r for r in csv.DictReader(open(os.path.join(root, "data", "trace", "full_trace.csv"), encoding="utf-8"))}
unclear = {r["fact_id"] for r in csv.DictReader(open(os.path.join(root, "data", "trace", "label_check.csv"), encoding="utf-8")) if r["label_check"] != "label_ok"}
LIM = {}
_lp = os.path.join(root, "data", "trace", "limitations.csv")
if os.path.exists(_lp):
    LIM = {r["fact_id"]: r for r in csv.DictReader(open(_lp, encoding="utf-8"))}
NEED = {"not_found", "pdf_override_page", "later_filing", "too_small", "no_value"}
def num(x):
    try: return float(str(x).replace(",", "").replace("(", "-").replace(")", ""))
    except ValueError: return None
SCALE.update({"usd thousands": 1e-3 * 3.75, "usd": 1e-6 * 3.75})   # Americana reports in USD; our figures are SAR at the 3.75 peg
def checked_value(c):
    if c["status"] == "ok" and num(c["ours_sar_m"]) is not None:
        return num(c["ours_sar_m"])
    pv, sc = num(c["pdf_value"]), SCALE.get((c["unit"] or "").strip().lower())
    if pv is not None and sc:
        return pv * sc
    return num(c["ours_sar_m"]) if c["status"] in ("ok",) else None
rev, todo = [], []
def full_pdf(pdf, fr):
    """Archive-relative PDF path: <sector dir>/<company dir>/<file>. Some page checks recorded the bare file name;
    the company folder is then taken from the fact's own source (always <ticker>_<NAME>/...)."""
    if not pdf or pdf.count("/") >= 2:
        return pdf
    if "/" not in pdf:
        comp = fr.get("source_id", "").split(" | ")[0].split("/")[0]
        if comp.split("_")[0] != fr["ticker"]:   # the figure itself comes from published results: folder of the company's other figures
            comp = FOLDER.get(fr["ticker"], "")
        if comp:
            pdf = f"{comp}/{pdf}"
    return f'{arch[fr["sector"]]}/{pdf}'


for fid, t in trace.items():
    # every disclosed figure with a stage A page check is recorded, so the cited page is the primary statement page
    # the analyst checked (the automatic search often hits a note that repeats the figure); exceptions are flagged in why_listed
    why = t["trace_status"] if t["trace_status"] in NEED else ("label_unclear" if fid in unclear else "all")
    if t["provenance"] == "C":
        continue
    fr = facts.get(fid)
    if not fr or fr["value_sar_m"] in ("", None):
        continue
    v = float(fr["value_sar_m"])
    ok = None
    cands = list(checks.get((fr["ticker"], fr["period"], fr["metric_code"]), []))
    if fr["metric_code"] == "NI_ATTR" and fr["sector"] == "REITs":
        cands += checks.get((fr["ticker"], fr["period"], "NI"), [])   # funds have no minorities: attributable = profit for the period
    special = None
    for c in cands:
        if v == 0 and c["status"] in ("not printed", "not applicable", "added", "ok") and c.get("pdf") and c.get("page"):
            special = ("confirmed_nil", c, "nil: " + (c.get("note") or c["status"]))
            break
    lim = LIM.get(fid)
    if lim:   # optional pdf (company folder/file) and page columns name the page the outcome rests on
        special = (lim["outcome"], {"pdf": lim.get("pdf") or "", "page": lim.get("page") or ""}, lim["note"])
    if fr["metric_code"] == "ST_DEP" and not special and fr.get("source_id", "").endswith(".pdf"):
        # short-term deposits were read from each balance sheet (and its note) in a separate page check after stage A
        pg = re.sub(r"^PDF p\.?", "", fr.get("location", "")).strip()
        special = ("confirmed", {"pdf": fr["source_id"], "page": pg, "pdf_value": fr.get("value_original", ""), "unit": fr.get("unit_original", "")},
                   "short-term deposits read from the balance sheet and its note (deposit page check)")
    if why == "later_filing" and not special:
        special = ("confirmed", {"pdf": t.get("pdf_used", ""), "page": t.get("pages", ""), "pdf_value": "", "unit": ""}, "found by the full trace as a comparative in a later filing")
    if special and not any(c["status"] in ("ok", "corrected", "added") and checked_value(c) is not None and abs(checked_value(c) - v) <= max(0.0015, 1e-4 * abs(v)) for c in cands):
        oc, c, note = special
        pdf = full_pdf(c.get("pdf", ""), fr)
        rev.append({"fact_id": fid, "ticker": fr["ticker"], "period": fr["period"], "metric_code": fr["metric_code"],
                    "value_sar_m": fr["value_sar_m"], "value_reviewed": fr["value_sar_m"], "why_listed": why,
                    "outcome": oc, "pdf_checked": pdf, "page": c.get("page", ""), "value_seen": c.get("pdf_value", ""), "unit_seen": c.get("unit", ""),
                    "note": note[:400], "reviewer_group": "stageA"})
        continue
    for c in cands:
        if c["status"] not in ("ok", "corrected", "added"):
            continue
        cv = checked_value(c)
        if cv is not None and abs(cv - v) <= max(0.0015, 1e-4 * abs(v)):
            ok = c; break
    if ok:
        pdf = full_pdf(ok["pdf"], fr)
        rev.append({"fact_id": fid, "ticker": fr["ticker"], "period": fr["period"], "metric_code": fr["metric_code"],
                    "value_sar_m": fr["value_sar_m"], "value_reviewed": fr["value_sar_m"],
                    "why_listed": {"not_found": "not located automatically in the PDFs", "pdf_override_page": "override page recorded, value not re-found by search",
                                   "later_filing": "found only in a later filing", "too_small": "too small to search", "no_value": "no value",
                                   "label_unclear": "value found on a line whose label did not match", "all": "every core figure checked against the PDF statements (stage A)"}[why],
                    "outcome": "confirmed", "pdf_checked": pdf, "page": ok["page"], "value_seen": ok["pdf_value"], "unit_seen": ok["unit"],
                    "note": ("stage A hand check: " + ok["status"] + ("; " + ok["note"] if ok.get("note") else ""))[:400], "reviewer_group": "stageA"})
    elif why != "all":
        todo.append({"fact_id": fid, "sector": fr["sector"], "ticker": fr["ticker"], "period": fr["period"], "metric_code": fr["metric_code"],
                     "value_sar_m": fr["value_sar_m"], "why": why, "label": fr.get("line_item_label", ""), "source": fr.get("source_id", ""),
                     "pdf_file": fr.get("pdf_file", ""), "pdf_pages": fr.get("pdf_pages", ""), "trace_detail": t.get("detail", "")})
cols = ["fact_id","ticker","period","metric_code","value_sar_m","value_reviewed","why_listed","outcome","pdf_checked","page","value_seen","unit_seen","note","reviewer_group"]
with open(os.path.join(root, "data", "trace", "full_review.csv"), "w", newline="", encoding="utf-8") as fh:
    w = csv.DictWriter(fh, fieldnames=cols); w.writeheader(); w.writerows(rev)
os.makedirs(os.path.join(W, "review"), exist_ok=True)
with open(os.path.join(W, "review", "todo.csv"), "w", newline="", encoding="utf-8") as fh:
    w = csv.DictWriter(fh, fieldnames=list(todo[0].keys()) if todo else ["fact_id"]); w.writeheader(); w.writerows(todo)
from collections import Counter
print("confirmed from stage A:", len(rev), Counter(r["why_listed"][:20] for r in rev))
print("still to review:", len(todo), Counter((r["why"], r["sector"]) for r in todo).most_common(30))
print(Counter(r["metric_code"] for r in todo).most_common(25))
