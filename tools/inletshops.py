"""Fit fictional streets between Ttukseom and Konkuk, and at Jayang's inlet."""
import json
import math

from shapely import LineString, Polygon

from songpa import fit
from yongsan import root, occupied


def footprint(row):
    a, b, angle, w, depth = row[:5]
    c, s = math.cos(angle/10000), math.sin(angle/10000)
    return Polygon([(a/10+c*u+s*v, b/10-s*u+c*v)
                    for u, v in [(-w/20, 2.4), (w/20, 2.4),
                                 (w/20, -depth/10), (-w/20, -depth/10)]]).buffer(.83)


def windows():
    raw = (root/'inlets-data.js').read_text().splitlines()[1:]
    lines = [LineString(json.loads(s.split('=')[1][:-1])) for s in raw]
    east = (root/'east-data.js').read_text().split('eastRows=')[1].strip()[:-1]
    saved = [footprint(r) for r in json.loads(east) if r[6] == 2]
    for zone, (line, start, count, step) in enumerate([
        (lines[0], 996, 96, 9.1), (lines[1], 1060, 31, 8.9)
    ]):
        fixed = occupied(line, range(13, 17), range(5, 7))
        for row in fit(line, fixed, start, count, step, saved if zone else ()):
            yield row+[zone]


if __name__ == '__main__':
    rows = list(windows())
    text = '// tools/inletshops.py · game shops on © OpenStreetMap contributors · ODbL 1.0\n'
    text += 'export const inletRows=[\n'+',\n'.join('  '+json.dumps(row, separators=(',', ':')) for row in rows)+'\n];\n'
    (root/'inletshops-data.js').write_text(text)
    for zone in (0, 1):
        part = [row[5] for row in rows if row[6] == zone]
        print(zone, len(part), part)
