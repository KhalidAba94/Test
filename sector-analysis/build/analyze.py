"""Compute company and sector analytics from final facts -> JSON dataset.

Usage: python analyze.py <sectors.json> <out_json> <facts_final.csv> [<facts_final.csv> ...]

All formulas follow METHODOLOGY.md and use calc.py. Ratios are computed from
components (never averaged); balance-sheet denominators use the average of the
opening and closing balance and YTD ratios are annualised (x12/9).
"""
from __future__ import annotations

import csv
import json
import sys

import calc

FY = ["FY2022", "FY2023", "FY2024", "FY2025"]
YTD = ["9M2025", "9M2026"]
ALLP = FY + YTD
OPENING = {"FY2022": "FY2021", "FY2023": "FY2022", "FY2024": "FY2023", "FY2025": "FY2024",
           "9M2025": "FY2024", "9M2026": "FY2025"}
MONTHS = {p: (9 if p.startswith("9M") else 12) for p in ALLP}
PAIRS = [("FY2023", "FY2022"), ("FY2024", "FY2023"), ("FY2025", "FY2024"), ("9M2026", "9M2025")]


REVENUE_BASES = {"REV", "REV_M", "TOI"}


def _months(x):
    """Length of a period in months: a whole number, or one decimal for a period that is not a whole number of months
    (e.g. a transition period after a change from the Hijri to the Gregorian calendar)."""
    f = float(x)
    return int(f) if f == int(f) else round(f, 1)


def num(x):
    return None if x in ("", None) else float(x)


def main(sectors_json, out_json, *facts_csvs):
    cfg = json.load(open(sectors_json))
    rows = [r for f in facts_csvs for r in csv.DictReader(open(f, encoding="utf-8"))]
    out = {}
    for sector, sc in cfg.items():
        srows = [r for r in rows if r["sector"] == sector]
        facts = calc.Facts.from_rows(srows)
        meta = {(r["ticker"], r["period"], r["metric_code"]): r for r in srows}
        # non-December year-ends: the 9M slot holds the year-to-date to 30 Sep, which can be shorter than nine
        # months (e.g. six months for a March year-end). It is annualised on its true length for the company's
        # ratios and left out of the sector's 9M totals and growth (listed in ytd_not_9m).
        # A group can set ytd_months (e.g. 6 for REITs, which report half-yearly): its YTD slot then holds H1, and only
        # companies whose YTD has that length enter the group totals.
        target = int(sc.get("ytd_months", 9))
        calc.MIN_BASE = float(sc.get("min_base", 10))
        ytd_months, ytd_true = {}, {}
        for r in srows:
            if r["period"].startswith("9M") and str(r.get("period_months") or "").strip() not in ("", "0", "0.0"):
                mo = _months(r["period_months"])
                ytd_true[(r["ticker"], r["period"])] = mo
                if mo != target:
                    ytd_months[(r["ticker"], r["period"])] = mo
        # a year-to-date that ends on another date (config "ytd_end" = month, e.g. "06" for a September year-end whose
        # latest interim is the nine months to 30 June): full length but a different window, so also left out of totals
        for t0, c0 in sc["constituents"].items():
            if str(c0.get("ytd_end") or "09") != "09":
                for p0 in ("9M2025", "9M2026"):
                    if (t0, p0) in ytd_true:
                        ytd_months[(t0, p0)] = ytd_true[(t0, p0)]
        # short financial years after a year-end change (e.g. SADAFCO FY2023 = 9 months): kept on the company page,
        # left out of sector totals, and growth across them is not meaningful
        short_fy = {(r["ticker"], r["period"]): _months(r["period_months"]) for r in srows
                    if r["period"].startswith("FY") and str(r.get("period_months") or "").strip() not in ("", "0", "0.0", "12", "12.0")}
        # balance-sheet amounts at the end of a short year are ordinary point-in-time balances: they stay in sector totals
        # (and serve as opening balances); only the short year's flows are left out
        # periods a group config leaves out of totals although they are full length (e.g. a non-calendar year known only from XBRL)
        for t0, c0 in sc["constituents"].items():
            for p0 in (c0.get("exclude_from_totals") or {}):
                short_fy.setdefault((t0, p0), 12)
        STOCK = {"TA", "TE", "EQ_ATTR", "EQ_ORD", "CASH", "ST_DEP", "DEBT", "LEASE_LIAB", "NET_DEBT", "NAV_FV", "TA_FV", "UNITS", "LOANS", "DEPOSITS", "T1_SUKUK"} | set(sc.get("stock") or [])
        sfacts = calc.Facts.from_rows([r for r in srows if (r["ticker"], r["period"]) not in ytd_months
                                       and not ((r["ticker"], r["period"]) in short_fy and r["metric_code"] not in STOCK)])
        tickers = list(sc["constituents"].keys())

        def v(t, p, m):
            if "-" in m and m not in ("",):
                a, b = m.split("-")
                x, y = facts.get(t, p, a), facts.get(t, p, b)
                if x is None:
                    return None
                return x - (y or 0.0)
            return facts.get(t, p, m)

        def ratio(t, p, spec):
            n_m, d_m = spec[0], spec[1]
            n = v(t, p, n_m)
            if d_m.startswith("avg:"):
                dm = d_m[4:]
                c, o = v(t, p, dm), v(t, OPENING[p], dm)
                d = calc.avg2(c, o)
                n = calc.annualise(n, ytd_true.get((t, p)) or short_fy.get((t, p)) or MONTHS[p]) if n is not None else None
                if n is not None and d is not None and d <= 0:
                    return calc.NM   # a return on zero or negative average equity (or assets) is not meaningful
            elif d_m.startswith("ann:"):
                # stock over flow (e.g. net debt / EBITDA): the YTD flow is annualised
                d0 = v(t, p, d_m[4:])
                d = calc.annualise(d0, ytd_true.get((t, p)) or short_fy.get((t, p)) or MONTHS[p]) if d0 is not None else None
                if n is not None and d is not None and d < calc.MIN_BASE:
                    return calc.NM   # a multiple of negative, zero or immaterial (< SAR 10m a year) EBITDA is not meaningful
                base = v(t, p, "REV_M") if v(t, p, "REV_M") is not None else v(t, p, "REV")
                if n is not None and d0 is not None and base and base > 0 and d0 < calc.MIN_EBITDA_MARGIN * base:
                    return calc.NM   # EBITDA below 1% of revenue: close to zero for the company's size
            else:
                d = v(t, p, d_m)
            if n is None or d is None or d == 0:
                return None
            if (d_m in REVENUE_BASES or d_m in (sc.get("floor_bases") or [])) and d < calc.MIN_BASE:
                return calc.NM   # margin on an immaterial revenue base is not meaningful
            return n / d

        comp = {}
        for t in tickers:
            series = {}
            for m in set(sc["table_metrics"]) | {"T1_COST", "EQ_ORD", "NI", "OPINC_REP", "PBT", "DA_CF", "IMPAIR_CF"}:
                ser = {}
                for p in ["FY2021"] + ALLP:
                    key = (t, p, m)
                    if key in meta:
                        r = meta[key]
                        ser[p] = {"v": num(r["value_sar_m"]), "prov": r["provenance"], "src": r["source_id"],
                                  "loc": r["location"], "pdf": r.get("pdf_file", ""), "pages": r.get("pdf_pages", ""),
                                  "label": r.get("line_item_label", ""), "orig": num(r.get("original_value")),
                                  "note": r.get("note", ""), "trace": r.get("trace_status", ""), "review": r.get("review", "")}
                if ser:
                    series[m] = ser
            growth = {}
            for m in sc["table_metrics"]:
                g = {}
                for cur, pri in PAIRS:
                    g[f"{cur}/{pri}"] = (calc.NM if ((t, cur) in short_fy or (t, pri) in short_fy)
                                         else calc.growth(facts.get(t, cur, m), facts.get(t, pri, m)))
                g["CAGR_2022_2025"] = (calc.NM if any((t, y) in short_fy for y in FY)   # a short year inside the span: not three years
                                       else calc.cagr(facts.get(t, "FY2025", m), facts.get(t, "FY2022", m), 3))
                growth[m] = g
            ratios = {rk: {p: ratio(t, p, spec) for p in ALLP} for rk, spec in sc["ratios"].items()}
            comp[t] = {"name": sc["constituents"][t]["name"], "sub_industry": sc["constituents"][t]["sub_industry"],
                       "legal_name": sc["constituents"][t].get("legal_name") or next((r["company"] for r in srows if r["ticker"] == t and r["company"]), ""),
                       "series": series, "growth": growth, "ratios": ratios}

        # ------------------------------------------------------------- sector
        facts_all = facts
        # companies put on a calendar basis (config "calendar"): their calendar figures take the place of their own fiscal
        # years in every sector total, growth rate and ratio; the fiscal years stay on the company page
        calmap = {t0: {slot: x["code"] for slot, x in c0["calendar"]["periods"].items()} for t0, c0 in sc["constituents"].items() if c0.get("calendar")}
        if calmap:
            back = {(t0, cp): slot for t0, mp in calmap.items() for slot, cp in mp.items()}
            keep = [r for r in srows if r["ticker"] not in calmap and (r["ticker"], r["period"]) not in ytd_months
                    and not ((r["ticker"], r["period"]) in short_fy and r["metric_code"] not in STOCK)]
            keep += [dict(r, period=back[(r["ticker"], r["period"])]) for r in srows if (r["ticker"], r["period"]) in back]
            sfacts = calc.Facts.from_rows(keep)
            facts_all = calc.Facts.from_rows([r for r in srows if r["ticker"] not in calmap] + [r for r in keep if r["ticker"] in calmap])
            ytd_true = {k: x for k, x in ytd_true.items() if k[0] not in calmap}
            short_fy = {k: x for k, x in short_fy.items() if k[0] not in calmap}
        facts = sfacts   # sector totals, growth and ratios exclude year-to-date periods that are not nine months
        top, prof = sc["top_line"], sc["profit"]
        largest = calc.largest(facts, tickers, "FY2025", top)
        largest_profit = calc.largest(facts, tickers, "FY2025", prof)
        ex = [t for t in tickers if t != largest]

        # coverage rule: a group figure is shown only when the companies behind it make up at least 75% of the
        # group's FY2025 top line (weights from the full facts, so a short year does not drop a company's weight)
        COVER = 0.75
        wts = {t: max(calc.Facts.get(facts_all, t, "FY2025", top) or 0.0, 0.0) for t in tickers}

        def cover(tk, used):
            tw = sum(wts[t] for t in tk)
            return (sum(wts[t] for t in used) / tw) if tw else 0.0

        # config "matched_ytd": both part-year columns of the group's totals and ratios use the companies that have the figure
        # at both dates, so a company without this year's interim report is in neither column
        y2 = [q for q in ALLP if q.startswith("9M")] if sc.get("matched_ytd") else []

        def totals(tk, m):
            res = {}
            for p in ALLP:
                pool = [t for t in tk if all(facts.get(t, q, m) is not None for q in y2)] if p in y2 else tk
                tot, n, miss = calc.sector_total(facts, pool, p, m)
                miss = [t for t in tk if t in miss or t not in pool]
                used = [t for t in tk if t not in miss]
                if tot is not None and cover(tk, used) < COVER:
                    tot = "n.a."
                res[p] = {"v": tot, "n": n, "missing": miss}
            return res

        def growths(tk, m):
            res = {}
            for cur, pri in PAIRS:
                mg = calc.matched_growth(facts, tk, cur, pri, m)
                gv = mg["growth"]
                if gv is not None and cover(tk, mg["sample"]) < COVER:
                    gv = "n.a."
                res[f"{cur}/{pri}"] = {"growth": gv, "cur": mg["cur"], "prior": mg["prior"],
                                       "sample": mg["sample"], "excluded": mg["excluded"], "contrib": mg["contrib"]}
            # CAGR on matched sample with both FY2022 and FY2025
            # companies with the metric in every year FY2022-FY2025 (a short year is left out of sector facts, which drops
            # that company from the CAGR sample: its span is not three years)
            samp = [t for t in tk if all(facts.get(t, y, m) is not None for y in FY)]
            s22 = sum(facts.get(t, "FY2022", m) for t in samp) if samp else None
            s25 = sum(facts.get(t, "FY2025", m) for t in samp) if samp else None
            cg = calc.cagr(s25, s22, 3)
            if cg is not None and cover(tk, samp) < COVER:
                cg = "n.a."
            res["CAGR_2022_2025"] = {"cagr": cg, "sample": samp}
            return res

        def sector_ratios(tk):
            res = {}
            for rk, spec in sc["ratios"].items():
                res[rk] = {}
                same = None
                if rk in (sc.get("matched_ytd_ratios") or {}):   # part-year columns on the companies that have the inputs at both dates
                    dm0 = spec[1].split(":")[-1]
                    same = {t for t in tk if all(v(t, q, m) is not None for q in ALLP if q.startswith("9M") for m in (spec[0], dm0))}
                def has(t, p):   # every input of the ratio, the opening balance included
                    dm1 = spec[1].split(":")[-1]
                    d1 = [v(t, p, dm1)] + ([v(t, OPENING[p], dm1)] if spec[1].startswith("avg:") else [])
                    return v(t, p, spec[0]) is not None and all(x is not None for x in d1) and (len(d1) == 1 or sum(d1) > 0)
                if y2:
                    same = {t for t in tk if all(has(t, q) for q in y2)}
                for p in ALLP:
                    nsum = dsum = 0.0; bsum, esum = [0.0], [0.0]   # margin base and raw EBITDA of the companies used (net debt / EBITDA floor)
                    used = []
                    for t in tk:
                        if same is not None and p.startswith("9M") and t not in same:
                            continue
                        n_m, d_m = spec[0], spec[1]
                        n = v(t, p, n_m)
                        if d_m.startswith("avg:"):
                            dm = d_m[4:]
                            d = calc.avg2(v(t, p, dm), v(t, OPENING[p], dm))
                            n = calc.annualise(n, ytd_true.get((t, p)) or short_fy.get((t, p)) or MONTHS[p]) if n is not None else None
                            if d is not None and d <= 0:
                                continue   # zero or negative average equity: the company's own ROE is n.m. and it is left out of the group's
                        elif d_m.startswith("ann:"):
                            d = v(t, p, d_m[4:])
                            d = calc.annualise(d, ytd_true.get((t, p)) or short_fy.get((t, p)) or MONTHS[p]) if d is not None else None
                        else:
                            d = v(t, p, d_m)
                        if n is None or d is None:
                            continue
                        nsum += n; dsum += d; used.append(t)
                        if spec[1].startswith("ann:"):
                            b0 = v(t, p, "REV_M") if v(t, p, "REV_M") is not None else v(t, p, "REV")
                            e0 = v(t, p, spec[1][4:])
                            bsum[0] += b0 or 0.0; esum[0] += e0 or 0.0
                    val = (nsum / dsum) if used and dsum else None
                    if val is not None and spec[1] in REVENUE_BASES and dsum < calc.MIN_BASE:
                        val = calc.NM
                    if val is not None and spec[1].startswith("ann:") and (dsum < calc.MIN_BASE or (bsum[0] > 0 and esum[0] < calc.MIN_EBITDA_MARGIN * bsum[0])):
                        val = calc.NM   # multiple of negative or immaterial group EBITDA (or below 1% of group revenue)
                    if val is not None and spec[1].startswith("avg:") and dsum <= 0:
                        val = calc.NM   # return on zero or negative group equity
                    if used and cover(tk, used) < COVER:
                        val = "n.a."   # the companies with the inputs make up less than 75% of the group: no group ratio
                    res[rk][p] = {"v": val, "n": len(used),
                                  "excluded": [t for t in tk if t not in used]}
            return res

        both = lambda m: [t for t in tickers if all(facts.get(t, q, m) is not None for q in y2)]
        metrics_sector = [m for m in sc["table_metrics"] if m not in ("T1_SUKUK", "OIRS", "REV_OIRS")]
        sec = {
            "largest_by_top_line_FY2025": largest, "largest_by_profit_FY2025": largest_profit,
            "all": {m: {"totals": totals(tickers, m), "growth": growths(tickers, m)} for m in metrics_sector},
            "ex_largest": {m: {"totals": totals(ex, m), "growth": growths(ex, m)} for m in metrics_sector},
            "ratios_all": sector_ratios(tickers), "ratios_ex_largest": sector_ratios(ex),
            "shares": {m: {p: calc.shares(facts, both(m) if p in y2 else tickers, p, m) for p in ALLP} for m in (top, prof)},
            "hhi": {m: {p: calc.hhi(facts, both(m) if p in y2 else tickers, p, m) for p in ALLP} for m in (top, prof)},
            "profit_makers_total": {p: sum(x for x in (facts.get(t, p, prof) for t in (both(prof) if p in y2 else tickers)) if x is not None and x > 0) for p in ALLP},
            "ytd_not_9m": {f"{t}|{p}": mo for (t, p), mo in ytd_months.items()},
            "short_fy": {f"{t}|{p}": mo for (t, p), mo in short_fy.items()},
            **({"calendar": calmap} if calmap else {}),
        }
        out[sector] = {"config": sc, "tickers": tickers, "companies": comp, "sector": sec,
                       "periods": ALLP, "pairs": [f"{a}/{b}" for a, b in PAIRS]}
    json.dump(out, open(out_json, "w"), indent=1, default=lambda o: None)
    print("dataset ->", out_json)


if __name__ == "__main__":
    main(*sys.argv[1:])
