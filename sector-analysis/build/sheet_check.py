"""Check that no sheet of a workbook was lost between two versions, and that every sheet named in the text exists.

Usage: python build/sheet_check.py <workbook.xlsx> [<previous version.xlsx> | --head]
  --head compares with the version of the same file in the last commit.
Reports: sheets named in a text cell that are not in the workbook; sheets without a link on the Contents page; Contents
links to a sheet that is not there; sheets of the previous version that are gone. Exit code 1 if anything is reported.
Reads the file's XML directly, so it takes a second or two even for a large workbook.
"""
from __future__ import annotations

import html
import io
import os
import re
import subprocess
import sys
import zipfile

# a sheet name in running text: Capitalised_words joined by underscores (not a file name, a path or a metric code)
NAME = re.compile(r"(?<![\w/.'-])([A-Z][a-z]+[A-Za-z]*(?:_[A-Za-z]+)+)(?![\w./-]*\.(?:pdf|xlsx?|csv|ya?ml))(?![\w/!'-])")
TEXT = re.compile(r"<t(?: [^>]*)?>([^<]*)</t>")


def read(z, name):
    return z.read(name).decode("utf-8") if name in z.namelist() else ""


def sheet_files(z):
    """{sheet name: path of its XML part} in workbook order"""
    rels = {}
    for tag in re.findall(r"<Relationship [^>]*>", read(z, "xl/_rels/workbook.xml.rels")):
        a = dict(re.findall(r'(\w+)="([^"]*)"', tag))
        rels[a["Id"]] = a["Target"].lstrip("/") if a["Target"].startswith("/") else "xl/" + a["Target"]
    out = {}
    for tag in re.findall(r"<sheet [^>]*>", read(z, "xl/workbook.xml")):
        out[html.unescape(re.search(r'\bname="([^"]*)"', tag).group(1))] = rels[re.search(r'r:id="([^"]*)"', tag).group(1)]
    return out


def check(src, prev=None):
    z = zipfile.ZipFile(src)
    files = sheet_files(z)
    shared = [html.unescape("".join(TEXT.findall(si))) for si in re.findall(r"<si>(.*?)</si>", read(z, "xl/sharedStrings.xml"), re.S)]
    bad = {i: {n for n in NAME.findall(t) if n not in files} for i, t in enumerate(shared)}
    bad = {i: v for i, v in bad.items() if v}
    where = {}
    for title, part in files.items():
        x = read(z, part)
        if bad:
            for ref, i in re.findall(r'<c r="([A-Z]+\d+)"[^>]*t="s"[^>]*>(?:<f>[^<]*</f>)?<v>(\d+)</v>', x):
                for n in bad.get(int(i), ()):
                    where.setdefault(n, []).append(f"{title}!{ref}")
        for t in TEXT.findall(x):   # text kept in the cell itself
            for n in NAME.findall(html.unescape(t)):
                if n not in files:
                    where.setdefault(n, []).append(title)
    out = [f"named in the text but not in the workbook: {n} ({', '.join(v[:4])})" for n, v in sorted(where.items())]
    if "Contents" in files:
        p = files["Contents"]
        x = read(z, p) + read(z, os.path.join(os.path.dirname(p), "_rels", os.path.basename(p) + ".rels"))
        links = {html.unescape(html.unescape(m)).lstrip("#").rsplit("!", 1)[0].strip("'") for m in re.findall(r'(?:Target|location)="([^"]*!A1)"', x)}
        out += [f"no link on the Contents page: {n}" for n in files if n != "Contents" and n not in links]
        out += [f"Contents link to a sheet that is not there: {n}" for n in sorted(links - set(files))]
    if prev is not None:
        out += [f"in the previous version but not in this one: {n}" for n in sheet_files(zipfile.ZipFile(prev)) if n not in files]
    return out


def head_version(path):
    d, f = os.path.split(os.path.abspath(path))
    r = subprocess.run(["git", "show", f"HEAD:./{f}"], cwd=d, capture_output=True)
    return io.BytesIO(r.stdout) if r.returncode == 0 else None


if __name__ == "__main__":
    prev = None
    if len(sys.argv) > 2:
        prev = head_version(sys.argv[1]) if sys.argv[2] == "--head" else sys.argv[2]
    res = check(sys.argv[1], prev)
    print("\n".join(res) or "sheets: every sheet named in the text exists, every sheet is linked from Contents, none was lost")
    sys.exit(1 if res else 0)
