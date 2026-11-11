import json
import pymupdf

doc = pymupdf.open(r"c:\Users\falgu\Documents\InsideNav_pr\InsideNav\docs\JIT_BUILDING_PLAN.pdf")
page = doc[1]
mat = page.rotation_matrix

vlines, hlines = [], []
for d in page.get_drawings():
    for it in d["items"]:
        pts = []
        if it[0] == "l":
            pts = [it[1] * mat, it[2] * mat]
        elif it[0] == "re":
            r = it[1]
            pts = [pymupdf.Point(r.x0, r.y0) * mat, pymupdf.Point(r.x1, r.y1) * mat]
        elif it[0] == "qu":
            q = it[1]
            pts = [c * mat for c in [q.ul, q.ur, q.lr, q.ll]]
        for i in range(len(pts) - 1):
            a, b = pts[i], pts[i + 1]
            if abs(a.x - b.x) < 0.35 and abs(a.y - b.y) >= 8:
                vlines.append((round((a.x + b.x) / 2, 1), round(min(a.y, b.y), 1), round(max(a.y, b.y), 1)))
            elif abs(a.y - b.y) < 0.35 and abs(a.x - b.x) >= 8:
                hlines.append((round((a.y + b.y) / 2, 1), round(min(a.x, b.x), 1), round(max(a.x, b.x), 1)))

vlines = sorted(set(vlines))
hlines = sorted(set(hlines))
print(f"Detected {len(vlines)} vertical wall segments, {len(hlines)} horizontal wall segments")

def spans(segments, pos, lo, hi, tol=2.0):
    total = 0.0
    cursor = lo
    for c, a, b in segments:
        if abs(c - pos) > tol:
            continue
        a2, b2 = max(a, lo), min(b, hi)
        if b2 <= a2:
            continue
        if a2 <= cursor + 1.0:
            total += max(0.0, min(b2, hi) - max(a2, cursor))
            cursor = max(cursor, b2)
    return total

def closed_rect(x0, y0, x1, y1):
    w, h = x1 - x0, y1 - y0
    return (
        spans(hlines, y0, x0, x1) >= w * 0.60
        and spans(hlines, y1, x0, x1) >= w * 0.60
        and spans(vlines, x0, y0, y1) >= h * 0.60
        and spans(vlines, x1, y0, y1) >= h * 0.60
    )

def find_room_box(lx, ly, reach=50):
    xs = sorted({x for x, _, _ in vlines if lx - reach < x < lx + reach})
    ys = sorted({y for y, _, _ in hlines if ly - reach < y < ly + reach})
    best = None
    for x0 in xs:
        for x1 in xs:
            if x1 - x0 < 10 or x1 - x0 > 85 or not (x0 <= lx <= x1):
                continue
            for y0 in ys:
                for y1 in ys:
                    if y1 - y0 < 8 or y1 - y0 > 80 or not (y0 <= ly <= y1):
                        continue
                    area = (x1 - x0) * (y1 - y0)
                    if area < 80:
                        continue
                    if not closed_rect(x0, y0, x1, y1):
                        continue
                    if best is None or area < best[4]:
                        best = (x0, y0, x1, y1, area)
    if best:
        w = round(best[2] - best[0], 1)
        h = round(best[3] - best[1], 1)
        cx = round((best[0] + best[2]) / 2, 1)
        cy = round((best[1] + best[3]) / 2, 1)
        return cx, cy, w, h
    return None

# Test on a few prominent rooms
test_rooms = [
    ("UG CR-9", 56.6, 114.1),
    ("PG LAB-2", 131.8, 197.7),
    ("UG CR-14", 211.8, 269.2),
    ("DIPLOMA LAB-2", 271.2, 237.5),
    ("Computer Center-2", 468.6, 244.6),
    ("UG LAB-23", 595.5, 217.9),
    ("UG CR-16", 724.7, 264.0),
    ("UG LAB-26", 805.6, 215.8),
]

for name, x, y in test_rooms:
    box = find_room_box(x, y)
    print(f"Room {name} at ({x}, {y}) -> box: {box}")

