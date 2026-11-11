import xml.etree.ElementTree as ET
import re

tree = ET.parse(r'InsideNav\frontend\public\map\jit-ground-floor-plan.svg')
root = tree.getroot()

min_x, max_x = 9999, -9999
min_y, max_y = 9999, -9999

paths = root.findall('.//{http://www.w3.org/2000/svg}path') + root.findall('.//path')
for p in paths:
    d = p.get('d', '')
    coords = re.findall(r'[-+]?\d*\.\d+|\d+', d)
    for i in range(0, len(coords)-1, 2):
        try:
            x, y = float(coords[i]), float(coords[i+1])
            if 0 <= x <= 1000 and 0 <= y <= 1000:
                min_x = min(min_x, x)
                max_x = max(max_x, x)
                min_y = min(min_y, y)
                max_y = max(max_y, y)
        except:
            pass

print(f"SVG bounds: X ∈ [{min_x}, {max_x}], Y ∈ [{min_y}, {max_y}]")

