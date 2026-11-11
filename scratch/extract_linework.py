"""Extract clean, text-free architectural linework for JIT ground floor.

Source: docs/JIT_BUILDING_PLAN.pdf page 1 (Drawing JIT/P/2).
Writes:
  scratch/jit-linework.svg       raw 842x595 page-space linework
  frontend/public/_linework.svg  preview copy
"""
import math
import pymupdf

PDF = "../docs/JIT_BUILDING_PLAN.pdf"
OUT = "../scratch/jit-linework.svg"

doc = pymupdf.open(PDF)
page = doc[0]
mat = page.rotation_matrix


def pt(p):
    q = p * mat
    return round(q.x, 1), round(q.y, 1)


def fmt(v):
    return ("%g" % v)


def path_of(d):
    parts = []
    for it in d["items"]:
        op = it[0]
        if op == "l":
            (x1, y1), (x2, y2) = pt(it[1]), pt(it[2])
            parts.append(f"M{fmt(x1)} {fmt(y1)}L{fmt(x2)} {fmt(y2)}")
        elif op == "c":
            p1, p2, p3, p4 = it[1], it[2], it[3], it[4]
            pts = [pt(p1), pt(p2), pt(p3), pt(p4)]
            parts.append(
                "M%s %sC%s %s %s %s %s %s"
                % tuple(v for p in pts for v in p)
            )
        elif op == "re":
            r = it[1]
            p1 = pt(pymupdf.Point(r.x0, r.y0))
            p2 = pt(pymupdf.Point(r.x1, r.y1))
            x0, x1 = min(p1[0], p2[0]), max(p1[0], p2[0])
            y0, y1 = min(p1[1], p2[1]), max(p1[1], p2[1])
            parts.append(
                f"M{fmt(x0)} {fmt(y0)}H{fmt(x1)}V{fmt(y1)}H{fmt(x0)}Z"
            )
        elif op == "qu":
            q = it[1]
            corners = [q.ul, q.ur, q.lr, q.ll]
            pts = [pt(c) for c in corners]
            parts.append(
                "M%s %sL%s %sL%s %sL%s %sZ" % tuple(v for p in pts for v in p)
            )
    return "".join(parts)


def color_of(c):
    if not c:
        return None
    return "#%02x%02x%02x" % tuple(int(round(v * 255)) for v in c)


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
    attrs = [f'd="{path}"']
    attrs.append(f'fill="{fill}"' if fill else 'fill="none"')
    if stroke:
        attrs.append(f'stroke="{stroke}"')
        attrs.append(f'stroke-width="{fmt(round(width, 2))}"')
    else:
        attrs.append('stroke="none"')
    attrs.append('stroke-linecap="round" stroke-linejoin="round"')
    body.append("<path " + " ".join(attrs) + "/>")

svg = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 842 595" '
    'width="842" height="595">\n'
    + "\n".join(body)
    + "\n</svg>\n"
)
open(OUT, "w", encoding="utf-8").write(svg)
open("../frontend/public/_linework.svg", "w", encoding="utf-8").write(svg)
print("paths", len(body), "bytes", len(svg))
