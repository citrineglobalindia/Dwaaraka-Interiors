#!/usr/bin/env python3
"""Turns the Google reviews export (.xlsx) into js/reviews.js for the site.
    python3 tools/build_reviews.py path/to/export.xlsx
Only reviews of 4 stars or more that have text are shown as cards; the rating summary uses all reviews."""
import sys, os, json, re, datetime, warnings
import openpyxl
warnings.simplefilter("ignore")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
wb = openpyxl.load_workbook(sys.argv[1])
rows = list(wb["Reviews"].iter_rows(values_only=True)); H = rows[0]
R = [dict(zip(H, r)) for r in rows[1:] if r[2]]
MON = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split()
def when(shown, approx):
    shown = (shown or "").replace("Edited ", "").strip()
    try: d = approx if hasattr(approx, "year") else datetime.date.fromisoformat(str(approx)[:10])
    except Exception: return shown
    if "year" in shown: return str(d.year)          # "3 years ago" is only accurate to the year
    return f"{MON[d.month-1]} {d.year}"
out = []
for r in R:
    text = (r["Review text"] or "").strip().strip('"“”').strip()
    stars = int(float(r["Stars"]))
    if not text or stars < 4: continue
    info = " · ".join(p for p in (r["Reviewer info"] or "").split(" · ") if "photo" not in p)
    out.append({"name": " ".join((r["Reviewer"] or "").split()), "info": info, "rating": stars, "when": when(r["Date (as shown)"], r["Approx. date"]),
                "text": text + ("…" if str(r["Text truncated"]).lower() == "yes" else ""), "url": r["Review link (reviewer page)"] or r["Reviewer URL"] or ""})
allstars = [int(float(r["Stars"])) for r in R]
meta = {"count": len(R), "rating": round(sum(allstars) / len(allstars), 1), "asOf": datetime.date.today().strftime("%-d %B %Y")}
open(os.path.join(ROOT, "js/reviews.js"), "w").write(
    "// Google reviews of Dwaaraka Interiors, from the owner's export. Regenerate with tools/build_reviews.py.\n"
    "window.DW_REVIEW_META = " + json.dumps(meta) + ";\nwindow.DW_REVIEWS = " + json.dumps(out, ensure_ascii=False, indent=1) + ";\n")
print(len(out), "review cards;", meta)
