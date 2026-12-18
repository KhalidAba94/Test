"""Clear the tool names from a workbook's file properties (run after recalculation, before the copy is sent).
Usage: python build/clean_props.py <workbook.xlsx>
Sets the author (dc:creator) and last-modified-by to empty and the application name to 'Microsoft Excel';
every other part of the file is copied unchanged."""
import os, re, shutil, sys, tempfile, zipfile

path = sys.argv[1]
fd, tmp = tempfile.mkstemp(suffix=".xlsx", dir=os.path.dirname(os.path.abspath(path)))
os.close(fd)
with zipfile.ZipFile(path) as zin, zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as zout:
    for item in zin.infolist():
        data = zin.read(item.filename)
        if item.filename == "docProps/core.xml":
            s = data.decode("utf-8")
            s = re.sub(r"<dc:creator([^>]*)>.*?</dc:creator>", r"<dc:creator\1></dc:creator>", s, flags=re.S)
            s = re.sub(r"<cp:lastModifiedBy([^>]*)>.*?</cp:lastModifiedBy>", r"<cp:lastModifiedBy\1></cp:lastModifiedBy>", s, flags=re.S)
            data = s.encode("utf-8")
        elif item.filename == "docProps/app.xml":
            s = data.decode("utf-8")
            s = re.sub(r"<Application>.*?</Application>", "<Application>Microsoft Excel</Application>", s, flags=re.S)
            data = s.encode("utf-8")
        zout.writestr(item, data)
shutil.move(tmp, path)
print("file properties cleared:", os.path.basename(path))
