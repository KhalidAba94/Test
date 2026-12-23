"""Register the documents of data/extra_sources.csv (not in the archive manifest) in each group's sources.csv.

Usage: python add_extra_sources.py <root_dir>
Rows are matched on source_id, so the script can run again after either file changes."""
import csv
import os
import sys

import sectors


def main(root):
    xs = os.path.join(root, "data", "extra_sources.csv")
    if not os.path.exists(xs):
        return
    extra = list(csv.DictReader(open(xs, encoding="utf-8")))
    known = {x["source_id"] for x in extra}
    for key, slug in ((k, c.get("slug")) for k, c in sectors.raw(root).items()):
        p = os.path.join(root, "data", slug or "", "sources.csv")
        if not slug or not os.path.exists(p):
            continue
        rows = list(csv.DictReader(open(p, encoding="utf-8")))
        fields = list(rows[0].keys())
        rows = [r for r in rows if r["source_id"] not in known] + [x for x in extra if x["sector"] == key]
        rows.sort(key=lambda r: r["ticker"])
        with open(p, "w", newline="", encoding="utf-8") as fh:
            w = csv.DictWriter(fh, fieldnames=fields, extrasaction="ignore")
            w.writeheader()
            w.writerows(rows)
        print(f"{key}: {sum(1 for x in extra if x['sector'] == key)} added documents registered")


if __name__ == "__main__":
    main(sys.argv[1])
