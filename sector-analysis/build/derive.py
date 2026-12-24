"""Apply documented overrides, derive calculated metrics and build the analysis dataset.

Usage: python derive.py <sector> <facts_xbrl.csv> <overrides.csv> <out_facts_final.csv>

Order:
 1. Start from selected XBRL facts (provenance D/R, with source + location).
 2. Apply overrides from data/overrides.csv (figures taken from the PDF where the XBRL is
    missing, unreadable or mis-tagged). Each override names its PDF page and reason.
 3. Derive calculated metrics (provenance C) with the formula in `location`.
"""
from __future__ import annotations

import csv
from datetime import date, timedelta
import os
import re

import sectors
import sys

PERIODS = ["FY2021", "FY2022", "FY2023", "FY2024", "FY2025", "9M2025", "9M2026"]
OPENING = {"FY2022": "FY2021", "FY2023": "FY2022", "FY2024": "FY2023", "FY2025": "FY2024",
           "9M2025": "FY2024", "9M2026": "FY2025"}
MONTHS = {p: (9 if p.startswith("9M") else 12) for p in PERIODS}


def load(path):
    return list(csv.DictReader(open(path, encoding="utf-8")))


HOLDING = {"2030", "2250"}   # (config constituents[t]["holding"] adds to these) investment-holding companies (no operating revenue): SARCO; SIIG (income is its share of joint-venture results)


def seen_equals(v, value_sar_m, scale=None):
    """True when the reviewer's value_seen (e.g. "3,997,459", "(124,784)", "a + b = 141,681") equals value_sar_m.
    The amount after "=" (or the only amount) is read in unit_seen (SAR, SAR'000 or SAR m)."""
    txt = str(v.get("value_seen", "")).split("=")[-1].strip()
    m = re.fullmatch(r"\(?-?[\d,]+(?:\.\d+)?\)?", txt)
    if not m or value_sar_m in ("", None):
        return False
    x = float(txt.strip("()").replace(",", "")) * (-1 if txt.startswith("(") else 1)
    if scale is None:
        u = str(v.get("unit_seen", "")).lower()
        scale = 1e6 if u in ("sar", "actuals") else 1e3 if "000" in u or "thousand" in u else 1
    return abs(x / scale - float(value_sar_m)) <= 0.5 / scale + 1e-9


def main(sector, facts_csv, overrides_csv, out_csv):
    root = os.path.dirname(os.path.dirname(os.path.abspath(overrides_csv)))
    tpl = sectors.template(root, sector)
    oneoffs = [o for o in load(os.path.join(root, "data", "one_offs.csv"))] if os.path.exists(os.path.join(root, "data", "one_offs.csv")) else []
    reasons = {(r["ticker"], r["period"], r["metric_code"]): r for r in load(os.path.join(root, "data", "restatement_reasons.csv"))} if os.path.exists(os.path.join(root, "data", "restatement_reasons.csv")) else {}
    rows = load(facts_csv)
    facts = {(r["ticker"], r["period"], r["metric_code"]): r for r in rows}
    companies = {r["ticker"]: r["company"] for r in rows}
    # 2. overrides
    try:
        ovs = [o for o in load(overrides_csv) if o["sector"] == sector]
    except FileNotFoundError:
        ovs = []
    for o in ovs:
        key = (o["ticker"], o["period"], o["metric_code"])
        prev = facts.get(key)
        facts[key] = {
            "fact_id": "-".join(key), "sector": sector, "ticker": o["ticker"],
            "company": companies.get(o["ticker"], ""), "period": o["period"],
            "period_end": prev["period_end"] if prev else "", "period_months": MONTHS.get(o["period"], ""),
            "metric_code": o["metric_code"], "value_sar_m": float(o["value_sar_m"]) if o["value_sar_m"] != "" else "",
            "value_original": o.get("value_original", ""), "unit_original": o.get("unit_original", ""),
            "currency_original": "SAR", "provenance": o.get("provenance", "D"),
            "source_id": o["source"], "location": f'PDF p.{o["page"]}' if o.get("page") else o.get("location", ""),
            "line_item_label": o.get("label", ""), "reported_in_filing": o["source"],
            "original_value": prev["value_sar_m"] if prev else "", "original_source": prev["source_id"] if prev else "",
            "assurance": o.get("assurance", ""), "n_documents": "",
            "note": f'OVERRIDE: {o["reason"]}' + (f' (XBRL value was {prev["value_sar_m"]})' if prev else ""),
        }
    # 2b. bank ECL on loans and financing from the credit-risk notes (comparable cost-of-risk numerator)
    ecl_path = os.path.join(os.path.dirname(os.path.abspath(out_csv)), "ecl_loans.csv")
    if tpl == "bank" and os.path.exists(ecl_path):
        for e in load(ecl_path):
            if e["value_sar_m"] in ("", None):
                continue
            key = (e["ticker"], e["period"], "ECL_LOANS")
            ref = facts.get((e["ticker"], e["period"], "IMPAIR_FIN")) or {}
            facts[key] = {
                "fact_id": "-".join(key), "sector": sector, "ticker": e["ticker"], "company": companies.get(e["ticker"], ""),
                "period": e["period"], "period_end": ref.get("period_end", ""), "period_months": MONTHS.get(e["period"], ""),
                "metric_code": "ECL_LOANS", "value_sar_m": float(e["value_sar_m"]), "value_original": "", "unit_original": "",
                "currency_original": "SAR", "provenance": e["provenance"], "source_id": e["source_pdf"],
                "location": f'PDF p.{e["page"]}', "line_item_label": e["basis_note"][:200], "reported_in_filing": e["source_pdf"],
                "original_value": "", "original_source": "", "assurance": ref.get("assurance", ""), "n_documents": "",
                "pdf_file": e["source_pdf"], "pdf_status": "manual_confirmed", "pdf_pages": e["page"],
                "note": f'Basis: {e["basis"].replace("_", " ")}' + (f'; {e["flags"]}' if e["flags"] else "") + ". Read from the credit-risk note by an independent analyst.",
            }
    val = lambda t, p, m: (float(facts[(t, p, m)]["value_sar_m"]) if (t, p, m) in facts and facts[(t, p, m)]["value_sar_m"] not in ("", None) else None)

    def add(t, p, m, v, formula, inputs, layer="derived"):
        """inputs: (period, metric, sign); an input without a value is left out of the formula (it is unknown, not zero)."""
        if v is None or (t, p, m) in leave_out:
            return
        terms = [(sg, m2 if p2 == "ONEOFF" else f"{t}-{p2}-{m2}") for p2, m2, sg in inputs if p2 == "ONEOFF" or val(t, p2, m2) is not None]
        gaps = [m2 for p2, m2, _ in inputs if p2 != "ONEOFF" and val(t, p2, m2) is None]
        inputs = [(p2, m2) for p2, m2, _ in inputs]
        # inputs that are themselves calculated carry "a | b" source lists: split them so no file is listed twice
        srcs = sorted({s for (p2, m2) in inputs if (t, p2, m2) in facts for s in str(facts[(t, p2, m2)]["source_id"]).split(" | ") if s})
        facts[(t, p, m)] = {"fact_id": f"{t}-{p}-{m}", "sector": sector, "ticker": t, "company": companies.get(t, ""),
                            "period": p, "period_end": "", "period_months": MONTHS.get(p, ""), "metric_code": m,
                            "value_sar_m": round(v, 6), "value_original": "", "unit_original": "", "currency_original": "SAR",
                            "provenance": "C", "source_id": " | ".join(srcs), "location": formula,
                            "line_item_label": "", "reported_in_filing": "", "original_value": "", "original_source": "",
                            "assurance": "", "n_documents": "", "note": "",
                            "layer": layer, "calc": " ".join(f"{'+' if sg > 0 else '-'}{k}" for sg, k in terms), "no_figure": " ".join(gaps)}

    # half-yearly reporters (config "ytd_months": 6, e.g. REITs): the 9M slots hold January to June
    cfg_ytd6 = int(sectors.raw(root).get(sector, {}).get("ytd_months", 9)) == 6
    split = bool(sectors.raw(root).get(sector, {}).get("split_data"))
    # companies whose year does not end in December and that are put on a calendar basis for the sector comparison
    # (config constituents[t]["calendar"]): "legs" = extra printed periods (half-years, first-reported years), "periods" =
    # calendar period behind each column: its flows as a sum of printed periods and the date of its balances
    calendar = {t: c["calendar"] for t, c in (sectors.raw(root).get(sector, {}).get("constituents", {}) or {}).items() if c.get("calendar")}
    # calculated figures left out on purpose because a printed input is incomplete (config constituents[t]["no_figure_for"]:
    # {period: [metric codes]}), e.g. net debt at a date for which the lease liabilities are not printed
    leave_out = {(t, p, m) for t, c in (sectors.raw(root).get(sector, {}).get("constituents", {}) or {}).items()
                 for p, ms in (c.get("no_figure_for") or {}).items() for m in ms}
    # the same setting blanks a printed figure that is not on the basis of the other dates (no filing prints it on that basis)
    facts = {k: r for k, r in facts.items() if k not in leave_out}
    holding = HOLDING | {t for t, c in (sectors.raw(root).get(sector, {}).get("constituents", {}) or {}).items() if c.get("holding")}
    rules = sectors.raw(root).get(sector, {}).get("derive") or [] if tpl == "custom" else []
    tickers = sorted({k[0] for k in facts})
    for t in tickers:
        for p in PERIODS + [x["code"] for x in (calendar.get(t) or {}).get("legs", [])]:
            if tpl == "corporate" and val(t, p, "CASH_REP") is not None:
                # available cash = cash as printed less off-plan escrow and other blocked balances printed inside that line
                esc = val(t, p, "ESC_IN_CASH")
                add(t, p, "CASH", val(t, p, "CASH_REP") - (esc or 0.0), "Cash and cash equivalents as printed" + (" - restricted project escrow and blocked balances included in that line" if esc else " (no restricted balance inside the line)"),
                    [(p, "CASH_REP", 1), (p, "ESC_IN_CASH", -1)], "analytical" if esc else "link")
            if tpl == "corporate" and val(t, p, "DEBT_BANK") is not None and val(t, p, "NHC_LOAN") is not None:
                add(t, p, "DEBT", val(t, p, "DEBT_BANK") + val(t, p, "NHC_LOAN"), "Bank borrowings as reported + interest-free National Housing Company loan (inside trade and other payables)",
                    [(p, "DEBT_BANK", 1), (p, "NHC_LOAN", 1)], "analytical")
            # attributable profit fallback: no NCI line and no attributable line -> NI
            if val(t, p, "NI_ATTR") is None and val(t, p, "NI") is not None and val(t, p, "NI_NCI") is None:
                add(t, p, "NI_ATTR", val(t, p, "NI"), "Profit for the period (no non-controlling interests reported, so all profit is attributable)", [(p, "NI", 1)], "link")
                facts[(t, p, "NI_ATTR")]["provenance"] = facts[(t, p, "NI")]["provenance"]
            if val(t, p, "EQ_ATTR") is None and val(t, p, "TE") is not None and val(t, p, "NI_NCI") is None:
                add(t, p, "EQ_ATTR", val(t, p, "TE"), "Total equity (no non-controlling interests reported)", [(p, "TE", 1)], "link")
            if tpl == "corporate":
                # One operating-income definition for every company (METHODOLOGY s.6):
                # PBT + finance costs - finance income - share of results of JVs/associates.
                # Investment-holding companies (no revenue) keep investment results inside operating income.
                if val(t, p, "PBT") is not None:
                    pbt, fc, fi, jv = (val(t, p, m) or 0.0 for m in ("PBT", "FIN_COST", "FIN_INC", "SHARE_JV"))
                    if t in holding:
                        add(t, p, "OPINC", pbt + fc - fi, "PBT + finance costs - finance income (investment holding: investment results kept in operating income)",
                            [(p, "PBT", 1), (p, "FIN_COST", 1), (p, "FIN_INC", -1)])
                    else:
                        add(t, p, "OPINC", pbt + fc - fi - jv, "PBT + finance costs - finance income - share of results of JVs/associates",
                            [(p, "PBT", 1), (p, "FIN_COST", 1), (p, "FIN_INC", -1), (p, "SHARE_JV", -1)])
                if val(t, p, "OPINC") is not None and val(t, p, "DA_CF") is not None:
                    fvip = val(t, p, "FV_IP")
                    ebitda = val(t, p, "OPINC") + val(t, p, "DA_CF") + (val(t, p, "IMPAIR_CF") or 0.0) - (fvip or 0.0)
                    add(t, p, "EBITDA_C", ebitda, "OPINC + D&A (cash-flow) + impairment add-backs (cash-flow)"
                        + (" - fair-value gains on investment properties" if fvip is not None else ""),
                        [(p, "OPINC", 1), (p, "DA_CF", 1), (p, "IMPAIR_CF", 1), (p, "FV_IP", -1)])
                    adj = sum(float(o["amount_sar_m"]) * (1 if o["direction"] == "gain" else -1)
                              for o in oneoffs if o["ticker"] == t and o["period"] == p and o["in_metric"] == "OPINC")
                    ids = ", ".join(o["oneoff_id"] for o in oneoffs if o["ticker"] == t and o["period"] == p)
                    add(t, p, "EBITDA_U", ebitda - adj, "EBITDA_C less identified one-off gains / plus one-off losses in operating income" + (f" ({ids})" if ids else " (none identified)"),
                        [(p, "EBITDA_C", 1)] + ([("ONEOFF", f"ONEOFF:{t}:{p}", -1)] if any(o["ticker"] == t and o["period"] == p and o["in_metric"] == "OPINC" for o in oneoffs) else []), "analytical")
                if val(t, p, "REV") is not None:
                    add(t, p, "REV_M", val(t, p, "REV") + (val(t, p, "OIRS") or 0.0),
                        "Revenue + other income related to sales (margin base; equals revenue where there is no such income)",
                        [(p, "REV", 1), (p, "OIRS", 1)])
                if val(t, p, "CFO") is not None and val(t, p, "CAPEX") is not None:
                    ipc = val(t, p, "IP_CAPEX")
                    add(t, p, "FCF", val(t, p, "CFO") - val(t, p, "CAPEX") - (ipc or 0.0),
                        "CFO - capex" + (" - investment-property spend" if ipc is not None else ""),
                        [(p, "CFO", 1), (p, "CAPEX", -1), (p, "IP_CAPEX", -1)])
                    lp = val(t, p, "LEASE_PAY")
                    if lp is not None:
                        # free cash flow after lease payments: only the lease payments in financing activities are
                        # deducted (lease interest already inside operating cash flow is not deducted a second time)
                        add(t, p, "FCF_AL", val(t, p, "CFO") - val(t, p, "CAPEX") - (ipc or 0.0) - lp,
                            "CFO - capex" + (" - investment-property spend" if ipc is not None else "") + " - lease cash flows classified in financing",
                            [(p, "CFO", 1), (p, "CAPEX", -1), (p, "IP_CAPEX", -1), (p, "LEASE_PAY", -1)])
                        if val(t, p, "INT_PAID_F") is not None:
                            # after interest and leases, each deducted once: interest paid that the company already shows in operating
                            # cash flow is inside CFO; only the part shown in financing (or on its own investing line) is deducted here
                            ii = val(t, p, "INT_PAID_I")
                            add(t, p, "FCF_AI", val(t, p, "CFO") - val(t, p, "CAPEX") - (ipc or 0.0) - lp - val(t, p, "INT_PAID_F") - (ii or 0.0),
                                "CFO - capex" + (" - investment-property spend" if ipc is not None else "") + " - lease cash flows classified in financing - finance cost paid that is shown in financing cash flow"
                                + (" - capitalised finance cost paid shown on its own investing line" if ii else ""),
                                [(p, "CFO", 1), (p, "CAPEX", -1), (p, "IP_CAPEX", -1), (p, "LEASE_PAY", -1), (p, "INT_PAID_F", -1), (p, "INT_PAID_I", -1)])
                    if ipc is not None:
                        # owners of let property (malls): capex including investment-property spend, for capex intensity
                        add(t, p, "CAPEX_TOT", val(t, p, "CAPEX") + ipc, "CAPEX + IP_CAPEX (capex including investment-property spend)",
                            [(p, "CAPEX", 1), (p, "IP_CAPEX", 1)])
                if val(t, p, "DEBT") is not None and val(t, p, "CASH") is not None:
                    lease = val(t, p, "LEASE_LIAB")
                    dep = val(t, p, "ST_DEP")   # short-term bank deposits outside cash equivalents (where the company holds them)
                    add(t, p, "NET_DEBT", val(t, p, "DEBT") + (lease or 0.0) - val(t, p, "CASH") - (dep or 0.0),
                        "DEBT + LEASE_LIAB - CASH" + (" - short-term deposits" if dep else "") + ("" if lease is not None else " (no lease liabilities tagged: borrowings only)"),
                        [(p, "DEBT", 1), (p, "LEASE_LIAB", 1), (p, "CASH", -1), (p, "ST_DEP", -1)])
            if tpl == "reit":
                # REITs: rental revenue is the margin base; FFO = net income + depreciation + impairment of investment
                # properties (non-cash), unless the fund reports FFO itself (then the reported figure is an override)
                if val(t, p, "REV") is not None:
                    add(t, p, "REV_M", val(t, p, "REV"), "Revenue (margin base)", [(p, "REV", 1)])
                if val(t, p, "FFO") is None and val(t, p, "NI") is not None and val(t, p, "DA_CF") is not None:
                    fv = val(t, p, "FV_INV")   # realised and unrealised results on financial investments, valuation of derivatives (sets that collect them)
                    add(t, p, "FFO", val(t, p, "NI") + val(t, p, "DA_CF") + (val(t, p, "IMPAIR_CF") or 0.0) - (val(t, p, "GAIN_DISP") or 0.0) - (fv or 0.0),
                        "NI + depreciation + impairment of investment properties - gains on property disposals"
                        + (" - fair-value gains on financial investments and derivatives" if fv is not None else "") + " (funds from operations, calculated)",
                        [(p, "NI", 1), (p, "DA_CF", 1), (p, "IMPAIR_CF", 1), (p, "GAIN_DISP", -1), (p, "FV_INV", -1)])
                if split and p.startswith("FY") and val(t, p, "FFO") is not None:   # the one-offs register covers full years
                    items = [o for o in oneoffs if o["ticker"] == t and o["period"] == p and o["in_metric"] == "FFO"]
                    add(t, p, "FFO_U", val(t, p, "FFO") - sum(float(o["amount_sar_m"]) * (1 if o["direction"] == "gain" else -1) for o in items),
                        "FFO less identified one-off gains, plus one-off losses" + (" (" + ", ".join(o["oneoff_id"] for o in items) + ")" if items else " (none identified)"),
                        [(p, "FFO", 1)] + ([("ONEOFF", f"ONEOFF:{t}:{p}", -1)] if items else []), "analytical")
                if val(t, p, "CFO") is not None and val(t, p, "FIN_PAID_F") is not None:
                    # funds classify finance costs paid in operating or in financing cash flow: one comparable line after them
                    add(t, p, "CFO_AF", val(t, p, "CFO") - val(t, p, "FIN_PAID_F"), "CFO - finance costs paid that are shown in financing cash flow",
                        [(p, "CFO", 1), (p, "FIN_PAID_F", -1)])
                    if val(t, p, "LEASE_PAY") is not None:
                        add(t, p, "CFO_AFL", val(t, p, "CFO") - val(t, p, "FIN_PAID_F") - val(t, p, "LEASE_PAY"),
                            "CFO - finance costs paid that are shown in financing cash flow - lease payments shown in financing cash flow",
                            [(p, "CFO", 1), (p, "FIN_PAID_F", -1), (p, "LEASE_PAY", -1)])
                if cfg_ytd6 and None not in (val(t, p, "TA"), val(t, p, "NAV_FV"), val(t, p, "EQ_ATTR")):
                    add(t, p, "TA_FV", val(t, p, "TA") + val(t, p, "NAV_FV") - val(t, p, "EQ_ATTR"),
                        "TA + NAV_FV - EQ_ATTR (total assets with property at fair value)", [(p, "TA", 1), (p, "NAV_FV", 1), (p, "EQ_ATTR", -1)])
                if val(t, p, "DEBT") is not None and val(t, p, "CASH") is not None:
                    dep = val(t, p, "ST_DEP")
                    add(t, p, "NET_DEBT", val(t, p, "DEBT") - val(t, p, "CASH") - (dep or 0.0), "DEBT - CASH" + (" - short-term deposits" if dep else ""),
                        [(p, "DEBT", 1), (p, "CASH", -1), (p, "ST_DEP", -1)])
            for ru in rules:
                # template "custom": calculated lines are listed in the config, in order: {"code", "terms": [[metric, sign, "opt"?], ...],
                # "formula": text, "layer": "derived" | "analytical", "oneoff": in_metric of the One_offs items taken out, "only": [tickers]}
                if (ru.get("only") and t not in ru["only"]) or (ru.get("unless_printed") and val(t, p, ru["code"]) is not None):
                    continue
                need = [x for x in ru["terms"] if len(x) < 3]
                if any(val(t, p, x[0]) is None for x in need) or all(val(t, p, x[0]) is None for x in ru["terms"]):
                    continue
                v0 = sum(x[1] * (val(t, p, x[0]) or 0.0) for x in ru["terms"])
                inp, txt = [(p, x[0], x[1]) for x in ru["terms"]], ru["formula"]
                if ru.get("oneoff"):
                    if not p.startswith("FY") and not ru.get("ytd"):
                        continue   # the one-offs register covers full years
                    items = [o for o in oneoffs if o["ticker"] == t and o["period"] == p and o["in_metric"] == ru["oneoff"]]
                    v0 -= sum(float(o["amount_sar_m"]) * (1 if o["direction"] == "gain" else -1) for o in items)
                    txt += " (" + ", ".join(o["oneoff_id"] for o in items) + ")" if items else " (none identified)"
                    inp += [("ONEOFF", f"ONEOFF:{t}:{p}", -1)] if items else []
                add(t, p, ru["code"], v0, txt, inp, ru.get("layer", "derived"))
            if tpl == "bank":
                if val(t, p, "TOI") is not None and val(t, p, "OPEX_PRE") is not None:
                    add(t, p, "PPOP", val(t, p, "TOI") - val(t, p, "OPEX_PRE"), "TOI - OPEX_PRE", [(p, "TOI", 1), (p, "OPEX_PRE", -1)])
                if val(t, p, "EQ_ATTR") is not None:
                    s = val(t, p, "T1_SUKUK") or 0.0
                    add(t, p, "EQ_ORD", val(t, p, "EQ_ATTR") - s, "EQ_ATTR - T1_SUKUK (0 if none)", [(p, "EQ_ATTR", 1), (p, "T1_SUKUK", -1)])
    for t, cal in calendar.items():
        words = {x["code"]: x["label"] for x in cal["legs"]}
        words.update(cal.get("labels") or {})
        for x in cal["legs"]:
            for k, r in facts.items():
                if k[0] == t and k[1] == x["code"]:
                    r["period_months"], r["period_end"] = x["months"], x["end"]
        BALS = {"TA", "TE", "EQ_ATTR", "CASH", "ST_DEP", "DEBT", "LEASE_LIAB", "NET_DEBT"}
        for slot, spec in cal["periods"].items():
            cp, bp = spec["code"], spec["balance"]
            for m in sorted({k[2] for k in facts if k[0] == t and k[1] == bp} & BALS):
                add(t, cp, m, val(t, bp, m), f"Balance at {spec['end']}", [(bp, m, 1)], "link")
            legs = []
            for term in spec.get("flows", "").split():
                legs.append((1 if term[0] == "+" else -1, term[1:].split("|")))
            for m in sorted({k[2] for k in facts if k[0] == t and legs and k[1] in legs[-1][1]} - BALS):
                use = [(next((q for q in alts if val(t, q, m) is not None), None), sg) for sg, alts in legs]
                if any(q is None for q, _ in use):
                    continue   # one of the printed periods has no figure: the calendar amount is unknown, not a partial sum
                txt = " ".join(f"{'+' if sg > 0 else '-'} {words.get(q, q)}" for q, sg in use).lstrip("+ ")
                add(t, cp, m, sum(sg * val(t, q, m) for q, sg in use), txt, [(q, m, sg) for q, sg in use], "analytical" if m == "EBITDA_U" else "derived")
            for k, r in facts.items():
                if k[0] == t and k[1] == cp:
                    r["period_months"], r["period_end"] = spec["months"], spec["end"]
    for k in [k for k in facts if k[2] == "OPINC_REP"]:
        del facts[k]   # superseded by the single operating-income definition (OPINC); not published
    ISLAMIC = {"1120", "1140", "1150", "1020"}
    for k, r in facts.items():
        if k[2] == "NSCI" and k[0] in ISLAMIC:
            r["note"] = (r.get("note", "") + " " if r.get("note") else "") + "Islamic bank: 'net income from financing and investments' mapped to net special commission income."
        if k[2] == "SHARE_JV" and k[0] == "2030":
            r["note"] = (r.get("note", "") + " " if r.get("note") else "") + "XBRL subtotal of investment results (dividends, associates, fair-value changes), not share of associates alone; kept inside operating income for this investment holding."
        elif k[2] == "SHARE_JV" and k[0] in HOLDING and tpl == "corporate":
            r["note"] = (r.get("note", "") + " " if r.get("note") else "") + "Share of results of joint ventures and associates: this holding company's only operating income, so it is kept inside operating income."
    for k, r in facts.items():
        # lines the bank parser computed (e.g. other operating income = TOI - NSCI - fees) are calculated, not disclosed
        if r.get("line_item_label", "").startswith("calc:") and r.get("provenance") in ("D", "R") and not r.get("note", "").startswith("OVERRIDE"):
            if r["provenance"] == "R":
                r["note"] = (r.get("note", "") + " " if r.get("note") else "") + "Inputs restated in a later filing."
            r["provenance"] = "C"
            r["location"] = "formula: " + r["line_item_label"][5:].strip()
    # full-trace results (data/trace/full_trace.csv): page and method for every fact, applied only when the value is unchanged
    tp = os.path.join(os.path.dirname(os.path.abspath(out_csv)), "..", "trace", "full_trace.csv")
    if os.path.exists(tp):
        for t in csv.DictReader(open(tp, encoding="utf-8")):
            r = facts.get((t["ticker"], t["period"], t["metric_code"]))
            if not r or str(r.get("value_sar_m")) != t["value_sar_m"]:
                continue
            r["trace_status"] = t["trace_status"]
            if t["pages"] and t["trace_status"] not in ("calculated_ok", "calculated_rule"):
                if not r.get("pdf_pages") or r.get("pdf_status") == "not_found":
                    r["pdf_pages"] = t["pages"]
                    if t["pdf_used"]:
                        r["pdf_file"] = t["pdf_used"].split("/", 1)[1]
                r["pdf_status"] = t["trace_status"]
    # independent manual review (data/trace/full_review.csv): reviewer outcome and the page they confirmed
    rp = os.path.join(os.path.dirname(os.path.abspath(out_csv)), "..", "trace", "full_review.csv")
    if os.path.exists(rp):
        for v in csv.DictReader(open(rp, encoding="utf-8")):
            r = facts.get((v["ticker"], v["period"], v["metric_code"]))
            if not r or str(r.get("value_sar_m")) != v["value_sar_m"]:
                continue
            r["review"] = v["outcome"] + (f" (p.{v['page']} of {v['pdf_checked'].split('/')[-1]})" if v.get("page") else "")
            # the reviewer judged an earlier value (value_reviewed) and the figure was then corrected to the exact PDF amount
            # they read (value_seen): the check now confirms the value shown, so say so rather than repeat the old finding
            if (v["outcome"] in ("different_value", "wrong_item_or_period") and v.get("page") and seen_equals(v, r["value_sar_m"])
                    and v.get("value_reviewed", "") != "" and abs(float(v["value_reviewed"]) - float(r["value_sar_m"])) > 1e-6):
                r["review"] = (f"confirmed (p.{v['page']} of {v['pdf_checked'].split('/')[-1]}); "
                               f"earlier value {float(v['value_reviewed']):g} corrected to the PDF after review")
            # the reviewer's page is the one checked by eye (often the primary statement where the search found a note), so it is cited
            if v["outcome"] in ("confirmed", "confirmed_components") and v.get("page") and v.get("pdf_checked"):
                r["pdf_pages"] = v["page"]
                r["pdf_file"] = v["pdf_checked"].split("/", 1)[1] if v["pdf_checked"].count("/") >= 2 else v["pdf_checked"]
                r["pdf_status"] = "manual_confirmed"
    # explanations for single figures that need one but have no override or restatement (e.g. a nil the filing tags itself):
    # data/fact_notes.csv (fact_id, note), appended to the Data note
    fn = os.path.join(root, "data", "fact_notes.csv")
    for n in (load(fn) if os.path.exists(fn) else []):
        r = facts.get(tuple(n["fact_id"].split("-", 2)))
        if r:
            r["note"] = (r.get("note", "") + " " if r.get("note") else "") + n["note"]
    for k, r in facts.items():
        rr = reasons.get(k)
        if rr:
            if rr["reason"].startswith("NOT A RESTATEMENT") and r.get("provenance") == "R":
                r["provenance"] = "D"
            r["note"] = (r.get("note", "") + " " if r.get("note") else "") + f'Restatement/reclassification note: {rr["reason"]} [{rr["source"]}]'
    # assurance labels the filing itself contradicts (config constituents[t]["assurance_override"] = {period: label}),
    # e.g. the comparative of a former half-yearly reporter that was neither audited nor reviewed
    for t, c in (sectors.raw(root).get(sector, {}).get("constituents", {}) or {}).items():
        for per, lab in (c.get("assurance_override") or {}).items():
            for k, r in facts.items():
                if k[0] == t and k[1] == per:
                    r["assurance"] = lab
    # Short financial years (config constituents[t]["short_periods"] = {period: months}): e.g. a transition period
    # after a year-end change or a first period after incorporation. Every fact of that company-period carries the
    # true length, so analyze.py keeps it out of sector totals and makes growth across it n.m.
    for t, c in (sectors.raw(root).get(sector, {}).get("constituents", {}) or {}).items():
        for per, mo in (c.get("short_periods") or {}).items():
            for k, r in facts.items():
                if k[0] == t and k[1] == per:
                    r["period_months"] = mo
        # true period ends where the XBRL file tagged another date (config "period_ends" = {period: "YYYY-MM-DD"}),
        # e.g. a year to 31 March that a later filing's comparative column tagged as a calendar year
        for per, pe in (c.get("period_ends") or {}).items():
            for k, r in facts.items():
                if k[0] == t and k[1] == per:
                    r["period_end"] = pe
        # a year-to-date that ends on another month (config "ytd_end"): override rows inherit the period end of the
        # XBRL value they replace (e.g. a six-month figure to 30 September), so set the true end of the 9M slots
        ye = str(c.get("ytd_end") or "09")
        if ye != "09":
            for k, r in facts.items():
                if k[0] == t and k[1] in ("9M2025", "9M2026") and r.get("period_end", "") not in ("",):
                    y, mth = int(k[1][2:]), int(ye)
                    r["period_end"] = (date(y + (mth == 12), mth % 12 + 1, 1) - timedelta(days=1)).isoformat()
    if cfg_ytd6:
        for k, r in facts.items():
            if k[1] in ("9M2025", "9M2026"):
                r["period_months"], r["period_end"] = 6, f"{k[1][2:]}-06-30"
    # Sets that use FY2021 as opening balances only (config "fy2021_balance_only") drop FY2021 flows, which are not
    # part of any published comparison and were not checked against the PDFs
    cfgs = sectors.raw(root).get(sector, {})
    if cfgs.get("fy2021_balance_only"):
        BAL = {"TA", "TE", "EQ_ATTR", "CASH", "ST_DEP", "DEBT", "LEASE_LIAB", "NET_DEBT", "NAV_FV", "TA_FV", "UNITS", "LOANS", "DEPOSITS", "T1_SUKUK", "EQ_ORD", "CASH_REP", "ESC_IN_CASH", "DEBT_BANK", "NHC_LOAN"}
        BAL |= set(cfgs.get("opening_extra") or [])  # further balances kept as opening figures in this sector
        facts = {k: r for k, r in facts.items() if not (k[1] == "FY2021" and k[2] not in BAL)}
    out = sorted(facts.values(), key=lambda r: (r["ticker"], r["period"], r["metric_code"]))
    fields = ["fact_id", "sector", "ticker", "company", "period", "period_end", "period_months", "metric_code",
              "value_sar_m", "value_original", "unit_original", "currency_original", "provenance", "source_id",
              "location", "line_item_label", "reported_in_filing", "original_value", "original_source",
              "assurance", "n_documents", "pdf_file", "pdf_status", "pdf_pages", "trace_status", "review", "note", "layer", "calc", "no_figure"]
    with open(out_csv, "w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=fields, extrasaction="ignore")
        w.writeheader(); w.writerows(out)
    print(f"{len(out)} facts ({sum(1 for r in out if r['provenance']=='C')} calculated, {len(ovs)} overrides) -> {out_csv}")


if __name__ == "__main__":
    main(*sys.argv[1:5])
