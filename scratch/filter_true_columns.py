import pymupdf

doc = pymupdf.open(r'InsideNav\docs\building-plans\JIT_BUILDING_PLAN.pdf')
p1 = doc[0]
drawings = p1.get_drawings()

true_columns = []
for d in drawings:
    rect = d['rect']
    w, h = rect.width, rect.height
    is_vertical_col = (0.65 <= w <= 0.95) and (1.8 <= h <= 2.6)
    is_horizontal_col = (1.8 <= w <= 2.6) and (0.65 <= h <= 0.95)
    if is_vertical_col or is_horizontal_col:
        # Rotated 180 display coordinate:
        x_disp = 842.0 - (rect.x0 + w/2.0)
        y_disp = 595.0 - (rect.y0 + h/2.0)
        # Inside active building bounds: Y in [80, 385]
        if 80 <= y_disp <= 385 and 5 <= x_disp <= 838:
            true_columns.append({
                'x_disp': round(x_disp, 2),
                'y_disp': round(y_disp, 2),
                'w': round(w, 2),
                'h': round(h, 2),
                'orientation': 'V' if is_vertical_col else 'H'
            })

print(f"Verified True RCC Structural Columns in Ground Floor: {len(true_columns)}")
# Sort by X then Y
true_columns.sort(key=lambda c: (c['x_disp'], c['y_disp']))
for c in true_columns[:10]:
    print(c)

