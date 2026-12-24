"""Patch cell values inside a delivered .xlsx without re-saving it through a spreadsheet library.

Only the <c> elements named in the edit list are rewritten (keeping each cell's style); every other
package part is copied byte for byte, so charts, comments, formulas and cached values stay exactly as
delivered. Text is written as an inline string; numbers as numbers; None clears the value (style kept).

    from xlsx_patch import patch
    patch("in.xlsx", "out.xlsx", [("Data", "K333", "1302_BAWAN/2026_Q3_filed2026-11-09.pdf"), ...])

Every edit must name an existing sheet; a cell that is absent is inserted in column order, taking the
style of the nearest cell in the same row. Returns a list of (sheet, cell, old_xml, new_xml).
"""
import re, zipfile
from xml.sax.saxutils import escape

NS_REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"


def col_index(ref):
    letters = re.match(r"[A-Z]+", ref).group(0)
    n = 0
    for ch in letters:
        n = n * 26 + ord(ch) - 64
    return n


def sheet_parts(z):
    wb = z.read("xl/workbook.xml").decode("utf-8")
    rels = z.read("xl/_rels/workbook.xml.rels").decode("utf-8")
    tgt = {m.group(2): m.group(1) for m in re.finditer(r'<Relationship [^>]*?Target="([^"]+)"[^>]*?Id="([^"]+)"', rels)}
    tgt.update({m.group(1): m.group(2) for m in re.finditer(r'<Relationship [^>]*?Id="([^"]+)"[^>]*?Target="([^"]+)"', rels)})
    out = {}
    for m in re.finditer(r'<sheet [^>]*?name="([^"]+)"[^>]*?r:id="([^"]+)"', wb):
        name = m.group(1).replace("&amp;", "&").replace("&apos;", "'").replace("&quot;", '"')
        t = tgt[m.group(2)].lstrip("/")
        out[name] = t if t.startswith("xl/") else "xl/" + t
    return out


def cell_xml(ref, style, value):
    s = f' s="{style}"' if style is not None else ""
    if value is None:
        return f'<c r="{ref}"{s}/>'
    if isinstance(value, (int, float)) and not isinstance(value, bool):
        return f'<c r="{ref}"{s} t="n"><v>{repr(float(value)) if isinstance(value, float) else value}</v></c>'
    txt = escape(str(value))
    sp = ' xml:space="preserve"' if txt != txt.strip() or "\n" in txt else ""
    return f'<c r="{ref}"{s} t="inlineStr"><is><t{sp}>{txt}</t></is></c>'


def apply_to_sheet(xml, edits):
    log = []
    for ref, value in edits:
        rown = re.match(r"[A-Z]+(\d+)", ref).group(1)
        pat = re.compile(r'<c r="' + ref + r'"(?=[ />])[^>]*?(?:/>|>.*?</c>)', re.S)
        m = pat.search(xml)
        if m:
            old = m.group(0)
            st = re.search(r'\ss="(\d+)"', old[:old.find(">") + 1])
            new = cell_xml(ref, st.group(1) if st else None, value)
            xml = xml[:m.start()] + new + xml[m.end():]
            log.append((ref, old, new))
            continue
        rm = re.search(r'<row r="' + rown + r'"[^>]*?(?:/>|>(.*?)</row>)', xml, re.S)
        if not rm:
            raise ValueError(f"row {rown} not found for {ref}")
        if rm.group(0).endswith("/>"):
            raise ValueError(f"row {rown} is empty; inserting a whole row is not supported ({ref})")
        body_start = rm.start(1)
        cells = list(re.finditer(r'<c r="([A-Z]+)\d+"[^>]*?(?:/>|>.*?</c>)', rm.group(1), re.S))
        ci = col_index(ref)
        pos = body_start + len(rm.group(1))
        near = None
        for c in cells:
            if col_index(c.group(1)) > ci:
                pos = body_start + c.start()
                near = near or c
                break
            near = c
        st = re.search(r'\ss="(\d+)"', near.group(0)[:near.group(0).find(">") + 1]) if near else None
        new = cell_xml(ref, st.group(1) if st else None, value)
        xml = xml[:pos] + new + xml[pos:]
        log.append((ref, "(absent)", new))
    return xml, log


def patch(src, dst, edits):
    zin = zipfile.ZipFile(src)
    parts = sheet_parts(zin)
    by_part = {}
    for sheet, ref, value in edits:
        if sheet not in parts:
            raise KeyError(f"no sheet {sheet!r}")
        by_part.setdefault(parts[sheet], []).append((ref, value))
    names = {v: k for k, v in parts.items()}
    changed, log = {}, []
    for part, ed in by_part.items():
        xml = zin.read(part).decode("utf-8")
        new, lg = apply_to_sheet(xml, ed)
        changed[part] = new.encode("utf-8")
        log += [(names[part],) + x for x in lg]
    with zipfile.ZipFile(dst, "w") as zout:
        for info in zin.infolist():
            data = changed.get(info.filename, zin.read(info.filename))
            zi = zipfile.ZipInfo(info.filename, date_time=info.date_time)
            zi.compress_type, zi.external_attr, zi.create_system = info.compress_type, info.external_attr, info.create_system
            zout.writestr(zi, data)
    return log
