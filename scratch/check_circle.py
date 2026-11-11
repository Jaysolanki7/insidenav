import pymupdf

doc = pymupdf.open(r'InsideNav\docs\building-plans\JIT_BUILDING_PLAN.pdf')
p1 = doc[0]
drawings = p1.get_drawings()

# Search for circles or arcs with diameter ~37 points (11.2m * 3.3 = ~37)
circles = []
for d in drawings:
    rect = d['rect']
    if 30 <= rect.width <= 45 and 30 <= rect.height <= 45:
        circles.append(rect)

print(f"Candidate circles found: {len(circles)}")
for c in circles:
    print(f"Raw: ({c.x0:.1f}, {c.y0:.1f}, {c.x1:.1f}, {c.y1:.1f}), Center: ({(c.x0+c.x1)/2:.1f}, {(c.y0+c.y1)/2:.1f})")
    print(f"Rotated 180: Center: ({842 - (c.x0+c.x1)/2:.1f}, {595 - (c.y0+c.y1)/2:.1f})")

