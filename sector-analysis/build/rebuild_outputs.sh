#!/usr/bin/env bash
# Re-apply overrides and rebuild analytics, workbook and HTML (no re-parsing of the archive).
# Usage: build/rebuild_outputs.sh <work_dir>
set -euo pipefail
WB="${SA_WORKBOOK:-Saudi_Sector_Analysis_Energy_Banks.xlsx}"   # workbook file name
WORK="$1"; HERE="$(cd "$(dirname "$0")" && pwd)"; ROOT="${SA_ROOT:-$(dirname "$HERE")}"   # SA_ROOT: another project root, e.g. sets/seven
python3 "$HERE/merge_parts.py" "$ROOT"
(cd "$HERE" && python3 add_extra_sources.py "$ROOT")   # documents that are not in the archive manifest
FACTS=()
while read -r S s; do
  [ -f "$WORK/parsed/${s}_facts_located.csv" ] || { echo "skip $S (not built yet)"; continue; }
  python3 "$HERE/derive.py" "$S" "$WORK/parsed/${s}_facts_located.csv" "$ROOT/data/overrides.csv" "$ROOT/data/$s/facts.csv"
  # first-reported figure of every disclosed fact, read from the filing where the period was first reported
  A=$(python3 "$HERE/sectors.py" "$ROOT" archive | awk -v k="$S" '$1==k{print $2}')
  if [ -f "$WORK/parsed/${s}_candidates.csv" ] && [ -d "$WORK/archive/$A" ]; then
    python3 "$HERE/first_reported.py" "$ROOT" "$S" "$ROOT/data/$s/facts.csv" "$WORK/parsed/${s}_candidates.csv" "$WORK/archive/$A" "${SA_OCR:-$(dirname "$WORK")/ocr_cache}" | grep -v "^  UNRESOLVED" | tail -2
  fi
  # printed amounts behind summed figures (sets whose workbook keeps published, calculated and adjusted figures apart)
  if grep -q '"split_data": true' "$ROOT/config/sectors.json"; then
    (cd "$HERE" && python3 parts.py "$ROOT" "$ROOT/data/$s/facts.csv" "$WORK/archive/$A" "$ROOT/data/$s/parts.csv")
  fi
  FACTS+=("$ROOT/data/$s/facts.csv")
done < <(python3 "$HERE/sectors.py" "$ROOT" slug)
(cd "$HERE" && python3 analyze.py "$ROOT/config/sectors.json" "$ROOT/data/dataset.json" "${FACTS[@]}")
python3 "$HERE/coverage.py" "$ROOT"
(cd "$HERE" && python3 build_workbook.py "$ROOT" "$ROOT/output/$WB")
python3 "$RECALC" "$ROOT/output/$WB" 300 | sed -n 1,5p
python3 "$HERE/clean_props.py" "$ROOT/output/$WB"
python3 "$HERE/check_workbook.py" "$ROOT" "$ROOT/output/$WB" | tail -3
python3 "$HERE/review_log.py" "$ROOT" | tail -1
# every archive filename and page cited in the Data sheet must exist (and every cited file be registered in Sources)
ARCHS=""
while read -r S A; do
  if [ -d "$WORK/archive/$A" ]; then case ":$ARCHS:" in *":$WORK/archive/$A:"*) ;; *) ARCHS="${ARCHS:+$ARCHS:}$WORK/archive/$A";; esac; fi
done < <(python3 "$HERE/sectors.py" "$ROOT" archive)
if [ -n "$ARCHS" ]; then python3 "$HERE/validate_citations.py" "$ROOT/output/$WB" "$ARCHS" "$ROOT/output/citation_issues.csv"; fi
# every sheet named in the text must exist, be linked from Contents, and no sheet of the last committed version may be lost
python3 "$HERE/sheet_check.py" "$ROOT/output/$WB" --head || echo "SHEET CHECK: see the lines above"
if [ -z "${SA_SKIP_WEB:-}" ]; then python3 "$HERE/build_web.py" "$ROOT" "$ROOT/output/index.html" ${ARTIFACT_OUT:-}; fi
