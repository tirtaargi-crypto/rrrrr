"""Unduh Google Fonts saat build lalu tanam ke assets, supaya huruf Arab (Amiri) dll tampil offline."""
import pathlib
import re
import sys
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
IDX = ROOT / "app/src/main/assets/index.html"
FD = ROOT / "app/src/main/assets/fonts"
UA = "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36"


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    return urllib.request.urlopen(req, timeout=30).read()


html = IDX.read_text(encoding="utf8")
m = re.search(r'<link[^>]+href="(https://fonts\.googleapis\.com/[^"]+)"[^>]*>', html)
if not m:
    print("tidak ada link font")
    sys.exit(0)

css = get(m.group(1).replace("&amp;", "&")).decode("utf8")
FD.mkdir(parents=True, exist_ok=True)
n = 0


def rep(mm):
    global n
    n += 1
    url = mm.group(1)
    name = "%d_%s" % (n, re.sub(r"[^A-Za-z0-9._-]", "_", url.split("/")[-1]))
    (FD / name).write_bytes(get(url))
    return "url(fonts/%s)" % name


css2 = re.sub(r"url\((https://fonts\.gstatic\.com/[^)]+)\)", rep, css)
html = html.replace(m.group(0), "<style>\n" + css2 + "\n</style>")
IDX.write_text(html, encoding="utf8")
print("font dibundel:", n, "file")
