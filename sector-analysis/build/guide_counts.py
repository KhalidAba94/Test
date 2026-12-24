"""Write the final check counts into a set's guide ('How the figures were checked' section).
Usage: python build/guide_counts.py <stage_dir> <root> [sample_line]
  <stage_dir> holds stageA/checks_<ticker>.csv; <root> is the set's project root (e.g. sets/telecom).
  sample_line, if given, replaces the independent-sample sentence at the end of the stage 3 line."""
import collections, csv, glob, os, sys
import yaml
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sectors  # noqa: E402

W, root = sys.argv[1], sys.argv[2]
sample = sys.argv[3] if len(sys.argv) > 3 else ""
chk = collections.Counter(r["status"] for f in glob.glob(f"{W}/stageA/checks_*.csv") for r in csv.DictReader(open(f)))
tot = sum(chk.values())
ncomp = sum(1 for f in glob.glob(f"{W}/stageA/checks_*.csv") if os.path.basename(f)[7:-4].isdigit())   # company files only (not checks_leasepay.csv)
facts = [r for s in sectors.load(root) for r in csv.DictReader(open(os.path.join(root, "data", s["slug"], "facts.csv")))]
facts = [r for r in facts if r.get("value_sar_m") not in ("", None)]   # as the Data sheet: a fact without a value is not a figure
disc = sum(1 for r in facts if r["provenance"] in ("D", "R"))
calc = sum(1 for r in facts if r["provenance"] == "C")
tr = list(csv.DictReader(open(f"{root}/data/trace/full_trace.csv")))
cok = sum(1 for r in tr if r["trace_status"] == "calculated_ok")
cdiff = sum(1 for r in tr if r["trace_status"] == "calculated_diff")
rv = list(csv.DictReader(open(f"{root}/data/trace/full_review.csv")))
exc = [r for r in rv if r["why_listed"] != "every core figure checked against the PDF statements (stage A)"]
oc = collections.Counter(r["outcome"] for r in exc)
p = f"{root}/data/narratives/guide.yaml"; g = yaml.safe_load(open(p))
sec = next(s for s in g["sections"] if s["heading"].startswith("How the figures were checked"))   # exact start: other headings also begin with "How the figures"
assert all(sec["lines"][i].startswith(f"Stage {i + 1}") for i in range(3)), "the first three lines of the section must be the Stage lines"
sec["lines"][0] = (f"Stage 1, by analysts: every core figure of every company and period was compared with the audited or reviewed PDF statements, page by page "
                   f"({tot:,} checks" + (f", about {round(tot / max(ncomp, 1), -1):.0f} per company" if ncomp > 1 else "") + "). Scanned pages were read by OCR and checked against printed subtotals or by eye. "
                   f"{chk['ok']:,} matched as they were, {chk['corrected']:,} were corrected and {chk['added']:,} added where the exchange's XBRL file was wrong or missing, "
                   f"and {chk['not applicable'] + chk['not printed']:,} were 'not applicable' or 'not printed' for that company (e.g. no gross profit line). Each correction cites its file and page (Data sheet).")
sec["lines"][1] = (f"Stage 2, automatic: every disclosed figure ({disc:,}) was searched for on its PDF page, including the OCR text of scanned pages, and the line it was found on was "
                   f"compared with the figure's label. Of the {calc:,} calculated figures, {cok:,} were recomputed from their inputs and all reproduce"
                   + (f" ({cdiff} differ)" if cdiff else "")
                   + ((f"; the other {calc - cok - cdiff:,} are sums of printed lines checked against the PDF page." if calc - cok - cdiff > 1
                      else "; the other one is a sum of printed lines checked against the PDF page.") if calc - cok - cdiff else "."))
sec["lines"][2] = (f"Stage 3, manual: the {len(exc):,} figures the search could not place, or found on a line with a different label, were matched to the stage 1 page checks: "
                   f"{oc['confirmed'] + oc['confirmed_components'] + oc['confirmed_nil']:,} confirmed"
                   + (f" and {oc['accepted_limitation']} accepted limitations, listed below" if oc["accepted_limitation"] else "") + "." + (" " + sample if sample else ""))
if all(x["template"] == "reit" for x in sectors.load(root)):   # listed funds: no XBRL files; half-year figures come from published results
    pub = sum(1 for r in facts if r["source_id"].startswith("Published") and r["provenance"] != "C")
    sec["lines"][0] = (f"Stage 1, by analysts: every core figure of every fund and year was compared with the audited PDF statements, page by page ({tot:,} checks, about "
                       f"{round(tot / max(ncomp, 1), -1):.0f} per fund). Scanned pages were read by OCR and checked against printed subtotals or by eye. {chk['ok']:,} agreed with a second source "
                       f"(the published results or another filing), {chk['added']:,} are printed only in the statements and were read from them, {chk['restated']:,} were changed by a later filing, and "
                       f"{chk['not applicable'] + chk['not printed']:,} were 'not applicable' or 'not printed' for that fund (e.g. no borrowings). Each figure cites its file and page (Data sheet).")
    sec["lines"][1] = (f"Stage 2, automatic: of the {disc:,} disclosed figures, {disc - pub:,} were searched for on their PDF page, including the OCR text of scanned pages, and {pub:,} were compared "
                       f"with the published results they come from. " + sec["lines"][1][sec["lines"][1].index("Of the "):])
yaml.safe_dump(g, open(p, "w"), allow_unicode=True, sort_keys=False, width=200)
print("\n".join(sec["lines"][:3]))
