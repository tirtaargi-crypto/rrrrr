"""Unduh Al-Qur'an lengkap (114 surat, teks Arab Utsmani + terjemahan Indonesia) saat build -> assets/quran.json"""
import json
import pathlib
import re
import sys
import urllib.request

OUT = pathlib.Path(__file__).resolve().parent.parent / "app/src/main/assets/quran.json"


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    return json.loads(urllib.request.urlopen(req, timeout=60).read().decode("utf8"))


A = get("https://api.alquran.cloud/v1/quran/quran-uthmani")["data"]["surahs"]
T = get("https://api.alquran.cloud/v1/quran/id.indonesian")["data"]["surahs"]
strip = lambda w: re.sub(r"[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]", "", w)

out, total = [], 0
for sa, st in zip(A, T):
    num = sa["number"]
    ar = [x["text"] for x in sa["ayahs"]]
    tr = [x["text"] for x in st["ayahs"]]
    assert len(ar) == len(tr), num
    b = 0 if num in (1, 9) else 1
    if b:
        w = ar[0].split(" ")
        if strip(w[0]) == "بسم":
            ar[0] = " ".join(w[4:])
    total += len(ar)
    out.append({
        "n": sa["englishName"],
        "ar": sa["name"],
        "k": "Makkiyah" if sa["revelationType"] == "Meccan" else "Madaniyyah",
        "b": b,
        "a": ar,
        "t": tr,
    })

if len(out) != 114 or total != 6236:
    print("data tidak lengkap:", len(out), total)
    sys.exit(1)
OUT.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf8")
print("quran.json ok:", len(out), "surat,", total, "ayat")
