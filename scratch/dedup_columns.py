import pymupdf

doc = pymupdf.open(r'InsideNav\docs\building-plans\JIT_BUILDING_PLAN.pdf')
p1 = doc[0]
drawings = p1.get_drawings()

raw_columns = []
for d in drawings:
    rect = d['rect']
    w, h = rect.width, rect.height
    is_vertical_col = (0.65 <= w <= 0.95) and (1.8 <= h <= 2.6)
    is_horizontal_col = (1.8 <= w <= 2.6) and (0.65 <= h <= 0.95)
    if is_vertical_col or is_horizontal_col:
        x_disp = 842.0 - (rect.x0 + w/2.0)
        y_disp = 595.0 - (rect.y0 + h/2.0)
        if 80 <= y_disp <= 385 and 5 <= x_disp <= 838:
            raw_columns.append((x_disp, y_disp, w, h, 'V' if is_vertical_col else 'H'))

# Deduplicate points that are within 1.0 point of each other
unique_columns = []
for c in raw_columns:
    x, y, w, h, ori = c
    already_exists = False
    for uc in unique_columns:
        if abs(uc[0] - x) < 0.8 and abs(uc[1] - y) < 0.8:
            already_exists = True
            break
    if not already_exists:
        unique_columns.append(c)

print(f"Unique Deduplicated RCC Columns: {len(unique_columns)}")

