"""Merge stage B analyst outputs (one-offs and restatement reasons) into a set.

Usage: python build/merge_stageB.py <stage_dir> <root>
Reads <stage_dir>/stageB/oneoffs_*.csv and reasons_*.csv and writes
<root>/data/one_offs.csv and <root>/data/restatement_reasons.csv.
Amounts are stored positive; the sign is carried by `direction`."""
import csv, glob, os, sys

stage, root = sys.argv[1], sys.argv[2]
OO = ["oneoff_id", "ticker", "period", "item", "amount_sar_m", "in_metric", "direction", "source", "page", "notes"]
RR = ["ticker", "period", "metric_code", "reason", "source"]


def merge(pattern, cols, out, key):
    rows, seen, bad = [], set(), []
    for f in sorted(glob.glob(os.path.join(stage, "stageB", pattern))):
        for r in csv.DictReader(open(f, encoding="utf-8")):
            if not any((r.get(c) or "").strip() for c in cols):
                continue
            missing = [c for c in cols if c not in r]
            if missing:
                bad.append((os.path.basename(f), missing))
                break
            k = tuple(r[c] for c in key)
            if k in seen:
                bad.append((os.path.basename(f), "duplicate " + "|".join(k)))
                continue
            seen.add(k)
            row = {c: (r.get(c) or "").strip() for c in cols}
            if row.get("amount_sar_m"):
                try:
                    row["amount_sar_m"] = f"{abs(float(row['amount_sar_m'])):g}"
                except ValueError:
                    bad.append((os.path.basename(f), "amount " + row["amount_sar_m"]))
            rows.append(row)
    with open(out, "w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=cols)
        w.writeheader()
        w.writerows(rows)
    print(out, len(rows), "rows; problems:", bad)


merge("oneoffs_*.csv", OO, os.path.join(root, "data", "one_offs.csv"), ["oneoff_id"])
merge("reasons_*.csv", RR, os.path.join(root, "data", "restatement_reasons.csv"), ["ticker", "period", "metric_code"])
