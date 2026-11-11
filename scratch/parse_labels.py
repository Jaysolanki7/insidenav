"""Parse <text> anchors out of the PyMuPDF SVG export and report each label's
display-space position. Display space matches the exported SVG viewBox
(0 0 842 595)."""
import json
import re

svg = open("../scratch/page1.svg", encoding="utf-8").read()

text_re = re.compile(r"<text\b([^>]*)>(.*?)</text>", re.S)
tspan_re = re.compile(r"<tspan\b([^>]*)>(.*?)</tspan>", re.S)


def parse_transform(attrs):
    m = re.search(r"matrix\(([-\d.eE,\s]+)\)", attrs)
    if not m:
        return (1, 0, 0, 1, 0, 0)
    vals = [float(v) for v in m.group(1).replace(",", " ").split()]
    return tuple(vals)


labels = []
for attrs, inner in text_re.findall(svg):
    text = re.sub(r"<[^>]+>", "", inner).strip()
    if not text:
        continue
    tattrs = tspan_re.search(inner)
    if not tattrs:
        continue
    ta = tattrs.group(1)
    xm = re.search(r'x="([-\d.eE\s]+)"', ta)
    ym = re.search(r'y="([-\d.eE\s]+)"', ta)
    if not xm or not ym:
        continue
    x = float(xm.group(1).split()[0])
    y = float(ym.group(1).split()[0])
    a, b, c, d, e, f = parse_transform(attrs)
    # SVG matrix(a b c d e f): x' = a*x + c*y + e ; y' = b*x + d*y + f
    dx = a * x + c * y + e
    dy = b * x + d * y + f
    size = 0.12 * float(re.search(r'font-size="([-\d.]+)"', attrs).group(1))
    labels.append({"text": text, "x": round(dx, 1), "y": round(dy, 1), "size": round(size, 2)})

labels.sort(key=lambda l: (round(l["y"]), l["x"]))
json.dump(labels, open("../scratch/labels.json", "w"), indent=1)
for l in labels:
    print(f'{l["y"]:7.1f} {l["x"]:7.1f}  {l["size"]:4.1f}  {l["text"]}')
