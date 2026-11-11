import json
import os
import re
import pymupdf

BASE = r"c:\Users\falgu\Documents\InsideNav_pr\InsideNav"
PDF_PATH = os.path.join(BASE, "docs", "JIT_BUILDING_PLAN.pdf")
SVG_OUT = os.path.join(BASE, "frontend", "public", "map", "jit-first-floor-plan.svg")
LABELS_OUT = os.path.join(BASE, "scratch", "first_floor_labels.json")

doc = pymupdf.open(PDF_PATH)
page = doc[1]  # Page 2 (0-indexed 1) is First Floor
mat = page.rotation_matrix

print("Page 2 rect:", page.rect)
print("Page 2 rotation:", page.rotation)

def pt(p):
    q = p * mat
    return round(q.x, 1), round(q.y, 1)

def fmt(v):
    return "%g" % v

def color_of(c):
    if not c:
        return None
    return "#%02x%02x%02x" % tuple(int(round(v * 255)) for v in c)

def path_of(d):
    parts = []
    for it in d["items"]:
        op = it[0]
        if op == "l":
            (x1, y1), (x2, y2) = pt(it[1]), pt(it[2])
            parts.append("M%s %sL%s %s" % (fmt(x1), fmt(y1), fmt(x2), fmt(y2)))
        elif op == "c":
            p1, p2, p3, p4 = it[1], it[2], it[3], it[4]
            pts = [pt(p1), pt(p2), pt(p3), pt(p4)]
            parts.append(
                "M%s %sC%s %s %s %s %s %s"
                % tuple(fmt(v) for p in pts for v in p)
            )
        elif op == "re":
            r = it[1]
            p1 = pt(pymupdf.Point(r.x0, r.y0))
            p2 = pt(pymupdf.Point(r.x1, r.y1))
            x0, x1 = min(p1[0], p2[0]), max(p1[0], p2[0])
            y0, y1 = min(p1[1], p2[1]), max(p1[1], p2[1])
            parts.append(
                "M%s %sH%sV%sH%sZ" % (fmt(x0), fmt(y0), fmt(x1), fmt(y1), fmt(x0))
            )
        elif op == "qu":
            q = it[1]
            corners = [q.ul, q.ur, q.lr, q.ll]
            pts = [pt(c) for c in corners]
            parts.append(
                "M%s %sL%s %sL%s %sL%s %sZ" % tuple(fmt(v) for p in pts for v in p)
            )
    return "".join(parts)

body = []
for d in page.get_drawings():
    path = path_of(d)
    if not path:
        continue
    fill = color_of(d.get("fill"))
    stroke = color_of(d.get("color"))
    width = d.get("width") or 0.3
    if not fill and (d.get("type") or "").startswith("f"):
        fill = "#333333"
    attrs = ['d="%s"' % path]
    attrs.append('fill="%s"' % fill if fill else 'fill="none"')
    if stroke:
        attrs.append('stroke="%s"' % stroke)
        attrs.append('stroke-width="%s"' % fmt(round(width, 2)))
    else:
        attrs.append('stroke="none"')
    attrs.append('stroke-linecap="round" stroke-linejoin="round"')
    body.append("<path " + " ".join(attrs) + "/>")

svg = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 842 595" '
    'width="842" height="595" shape-rendering="geometricPrecision">\n'
    + "\n".join(body)
    + "\n</svg>\n"
)

with open(SVG_OUT, "w", encoding="utf-8") as f:
    f.write(svg)
print(f"Wrote {SVG_OUT}: {len(body)} paths, {len(svg)} bytes")

# Extract text items with rotated position
words = page.get_text("words")
print(f"Total words: {len(words)}")

# Also extract full text lines
blocks = page.get_text("blocks")
extracted_blocks = []
for b in blocks:
    # Rotate block rect to display coordinates
    r = pymupdf.Rect(b[0], b[1], b[2], b[3]) * mat
    x0, y0, x1, y1 = min(r.x0, r.x1), min(r.y0, r.y1), max(r.x0, r.x1), max(r.y0, r.y1)
    text = b[4].strip()
    extracted_blocks.append({
        "x": round((x0 + x1) / 2, 1),
        "y": round((y0 + y1) / 2, 1),
        "x0": round(x0, 1),
        "y0": round(y0, 1),
        "x1": round(x1, 1),
        "y1": round(y1, 1),
        "text": text
    })

extracted_blocks.sort(key=lambda item: (item["y"], item["x"]))
with open(LABELS_OUT, "w", encoding="utf-8") as f:
    json.dump(extracted_blocks, f, indent=2)

print(f"Wrote {LABELS_OUT} with {len(extracted_blocks)} text blocks")

