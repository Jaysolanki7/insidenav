import pymupdf
from collections import Counter

doc = pymupdf.open(r'InsideNav\docs\building-plans\JIT_BUILDING_PLAN.pdf')
p1 = doc[0]
drawings = p1.get_drawings()

# Page dimensions: 842 x 595, rotated 180
rect_sizes = []
for d in drawings:
    rect = d['rect']
    # If fill and stroke or fill
    if d['type'] in ('fs', 'f'):
        w = round(rect.width, 2)
        h = round(rect.height, 2)
        rect_sizes.append((w, h))

size_counts = Counter(rect_sizes)
print("Top 20 most frequent filled rectangle sizes in PDF Page 1:")
for size, count in size_counts.most_common(20):
    print(f"Size {size[0]} x {size[1]} pt : count = {count}")

