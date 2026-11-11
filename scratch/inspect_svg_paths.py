import xml.etree.ElementTree as ET

tree = ET.parse(r'InsideNav\frontend\public\map\jit-ground-floor-plan.svg')
root = tree.getroot()
print("SVG tag:", root.tag)
print("SVG attrib:", root.attrib)

paths = root.findall('.//{http://www.w3.org/2000/svg}path')
if not paths:
    paths = root.findall('.//path')

print(f"Total path elements: {len(paths)}")
sample_paths = paths[:5]
for p in sample_paths:
    print("Path stroke:", p.get('stroke'), "fill:", p.get('fill'), "d len:", len(p.get('d', '')))

