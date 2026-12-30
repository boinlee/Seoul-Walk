"""Place the three creative markets along already packed walking routes.
Retain only anonymous business categories from nearby OpenStreetMap nodes.
"""
from collections import Counter
import json
import sys
import osmium as osm
from shapely import LineString, Point
from barriers import decode
from extract_seoul import point
from songpa import places
from yongsan import categories, root, OUTPUT

# Tile ranges, starting chainage and number of bays to try along each path.
sections = [
    ((5, 8), range(9, 12), range(2, 4), 2630, 70),    # Sindang
    ((5, 8), range(11, 13), range(2, 4), 4440, 140),  # Haengdang
    ((8, 9), range(15, 17), range(5, 7), 2530, 122),  # Jayang
]


def trade(path):
    courses = json.loads((OUTPUT/'courses.json').read_text())['courses']
    lines = {(a,b): LineString(list(decode(flat))) for a,b,_,flat in courses
             if (a,b) in ((5,8),(8,9))}
    pins = {pair: [] for pair in lines}
    source = osm.FileProcessor(path, osm.osm.NODE).with_filter(osm.filter.KeyFilter('amenity','shop','craft'))
    for n in source:
        if not (127.012 < n.location.lon < 127.094 and 37.526 < n.location.lat < 37.57):
            continue
        name = next((categories[n.tags[k]] for k in ('amenity','shop','craft')
                     if n.tags.get(k) in categories), None)
        if not name:
            continue
        p = Point(*point(n.location))
        for key,line in lines.items():
            if line.distance(p) < 77:
                pins[key].append((p, name))
    return pins


def rows(pbf):
    pins = trade(pbf)
    for zone, section in enumerate(sections):
        for row in places(*section):
            p = Point(row[0]/10, row[1]/10)
            near = min(((p.distance(q), tag) for q, tag in pins[section[0]]), default=(100, ''))
            yield row + [zone, near[1] if near[0] < 44 else '']


if __name__ == '__main__':
    shops = list(rows(sys.argv[1]))
    text = '// tools/east_markets.py · game shops on © OpenStreetMap contributor data · ODbL 1.0\n'
    text += 'export const eastRows=[\n'+',\n'.join('  '+json.dumps(r,separators=(',',':')) for r in shops)+'\n];\n'
    (root/'east-data.js').write_text(text)
    print(len(shops), Counter(r[-2] for r in shops), Counter(r[-1] for r in shops))
