"""Detect room rectangles from real wall segments (v2: structural lines only)."""
import json

import pymupdf

doc = pymupdf.open("../docs/JIT_BUILDING_PLAN.pdf")
page = doc[0]

vlines, hlines = [], []
for d in page.get_drawings():
    for it in d["items"]:
        pts = []
        if it[0] == "l":
            pts = [it[1], it[2]]
        elif it[0] == "re":
            r = it[1]
            pts = [pymupdf.Point(r.x0, r.y0), pymupdf.Point(r.x1, r.y1)]
        elif it[0] == "qu":
            q = it[1]
            pts = [q.ul, q.ur, q.lr, q.ll]
        for i in range(len(pts) - 1):
            a, b = pts[i], pts[i + 1]
            if abs(a.x - b.x) < 0.25 and abs(a.y - b.y) >= 12:
                vlines.append((round((a.x + b.x) / 2, 1), round(min(a.y, b.y), 1), round(max(a.y, b.y), 1)))
            elif abs(a.y - b.y) < 0.25 and abs(a.x - b.x) >= 12:
                hlines.append((round((a.y + b.y) / 2, 1), round(min(a.x, b.x), 1), round(max(a.x, b.x), 1)))
vlines = sorted(set(vlines))
hlines = sorted(set(hlines))


def spans(segments, pos, lo, hi, tol=1.5):
    """Union length of segments at coordinate pos covering [lo, hi]."""
    total = 0.0
    cursor = lo
    for c, a, b in segments:
        if abs(c - pos) > tol:
            continue
        a2, b2 = max(a, lo), min(b, hi)
        if b2 <= a2:
            continue
        if a2 <= cursor + 0.6:
            total += max(0.0, min(b2, hi) - max(a2, cursor))
            cursor = max(cursor, b2)
    return total


def closed_rect(x0, y0, x1, y1):
    w, h = x1 - x0, y1 - y0
    return (
        spans(hlines, y0, x0, x1) >= w * 0.72
        and spans(hlines, y1, x0, x1) >= w * 0.72
        and spans(vlines, x0, y0, y1) >= h * 0.72
        and spans(vlines, x1, y0, y1) >= h * 0.72
    )


def candidates(lx, ly, reach=55):
    xs = sorted({x for x, _, _ in vlines if lx - reach < x < lx + reach})
    ys = sorted({y for y, _, _ in hlines if ly - reach < y < ly + reach})
    best = None
    for x0 in xs:
        for x1 in xs:
            if x1 - x0 < 7 or x1 - x0 > 75 or not (x0 < lx < x1):
                continue
            for y0 in ys:
                for y1 in ys:
                    if y1 - y0 < 7 or y1 - y0 > 70 or not (y0 < ly < y1):
                        continue
                    area = (x1 - x0) * (y1 - y0)
                    if area < 90:
                        continue
                    if not closed_rect(x0, y0, x1, y1):
                        continue
                    # prefer tightest valid room box
                    if best is None or area < best[4]:
                        best = (x0, y0, x1, y1, area)
    if not best:
        return None
    return {k: round(v, 1) for k, v in zip(("x0", "y0", "x1", "y1"), best[:4])}


labels = json.load(open("../scratch/labels.json"))
rooms = [
    ("PG LAB-1", "PG LAB-1"), ("UG LAB-8", "UG LAB-8"), ("UG CR-3", "UG CR-3"),
    ("DIPLOMA LAB 1", "DIPLOMA LAB-1"), ("DIP SEMINAR HALL-1", "DIP SEMINAR HALL-1"),
    ("UG SEMINAR HALL-2", "UG SEMINAR HALL-2"), ("LANGUAGE LAB", "LANGUAGE LAB"),
    ("GIRLS COMMON", "GIRLS COMMON ROOM"), ("LAB-7", "PHYSICS LAB-7"),
    ("LAB -6", "CHEMISTRY LAB-6"), ("UG LAB-5", "UG LAB-5"), ("UG LAB-4", "UG LAB-4"),
    ("UG LAB-3", "UG LAB-3"), ("UG LAB-2", "UG LAB-2"), ("UG CR-2", "UG CR-2"),
    ("UG CR-1", "UG CR-1"), ("UG CR-4", "UG CR-4"), ("UG CR-5", "UG CR-5"),
    ("UG LAB-1", "UG LAB-1"), ("UG LAB-9", "UG LAB-9"), ("DARK", "DARK ROOM"),
    ("UG TR1", "UG TR-1"), ("TRUST OFFICE", "TRUST OFFICE"), ("PRINCIPAL", "PRINCIPAL CABIN"),
    ("RECEPTION", "RECEPTION"), ("S.B.I. BANK", "S.B.I. BANK"), ("MAIN OFFICE", "MAIN OFFICE"),
    ("AUDI. HALL", "AUDI. HALL"), ("BOARD ROOM", "BOARD ROOM"), ("UG TR-3", "UG TR-3"),
    ("T.P.O", "T.P.O. OFFICE"), ("T.P.O.", "T.P.O. CABIN"), ("150 A", "ROOM 150 A"),
    ("151 A", "ROOM 151 A"), ("152", "ROOM 152"), ("154", "ROOM 154"),
    ("148", "ROOM 148"), ("149", "ROOM 149"), ("155", "ROOM 155"), ("156", "ROOM 156"),
    ("157", "ROOM 157"), ("158", "ROOM 158"), ("159", "ROOM 159"), ("160", "ROOM 160"),
    ("161", "ROOM 161"), ("162", "ROOM 162"), ("163", "ROOM 163"), ("164", "ROOM 164"),
    ("165", "ROOM 165"), ("165A", "ROOM 165A"), ("166", "ROOM 166"), ("145", "AUDI. HALL"),
]
used = set()
found = []
for needle, name in rooms:
    for l in labels:
        if l["text"] == needle and (l["x"], l["y"]) not in used:
            used.add((l["x"], l["y"]))
            found.append({"name": name, "anchor": [l["x"], l["y"]], "rect": candidates(l["x"], l["y"])})
            break

json.dump(found, open("../scratch/room-bounds.json", "w"), indent=1)
for f in found:
    print(f'{f["name"]:22s} ({f["anchor"][0]:6.1f},{f["anchor"][1]:6.1f}) -> {f["rect"]}')
