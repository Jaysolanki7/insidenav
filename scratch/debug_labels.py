"""Overlay candidate label anchor points on the extracted linework to check
whether PDF text coordinates share the linework coordinate space."""
import pymupdf

doc = pymupdf.open("../docs/JIT_BUILDING_PLAN.pdf")
page = doc[0]
linework = open("../scratch/jit-linework.svg", encoding="utf-8").read()
body = linework[linework.index(">") + 1 : linework.rindex("</svg>")]

marks = []
for b in page.get_text("dict")["blocks"]:
    for line in b.get("lines", []):
        for span in line["spans"]:
            t = span["text"].strip()
            if not t or len(t) < 4 or not any(c.isalpha() for c in t):
                continue
            x0, y0, x1, y1 = span["bbox"]
            cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
            # raw coordinates: blue dot
            marks.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="1.6" fill="#2563eb" opacity="0.9"/>')
            # 180-rotated coordinates: red dot
            marks.append(f'<circle cx="{842-cx:.1f}" cy="{595-cy:.1f}" r="1.6" fill="#dc2626" opacity="0.55"/>')

svg = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 842 400" width="842" height="400">'
    '<rect width="842" height="400" fill="#ffffff"/>'
    + body
    + "".join(marks)
    + "</svg>"
)
open("../frontend/public/_debug.svg", "w", encoding="utf-8").write(svg)
print("marks", len(marks))
