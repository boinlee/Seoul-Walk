"""Build a street detail layer from the same Geofabrik snapshot as the roads.

Pedestrian crossing ways retain their geometry. Public stop coordinates can
lie on a road centre line, so place street furniture beside the mapped way,
within 6.5 metres of the node. Keep both coordinates for the audit and map.
"""
import json
import math
import re
import sys
from collections import Counter

import osmium as osm
from shapely import LineString, Point, Polygon, STRtree, box

from barriers import decode
from extract_seoul import point, WIDTH, DEPTH
from pack_seoul import OUTPUT, quantize, write, osm_credit


def read_nodes(path):
    source = (osm.FileProcessor(path).with_locations()
              .with_filter(osm.filter.EntityFilter(osm.osm.NODE | osm.osm.WAY))
              .with_filter(osm.filter.KeyFilter('railway', 'highway', 'footway')))
    for item in source:
        tag = item.tags.get
        if item.is_node():
            if tag('highway') == 'bus_stop':
                label = tag('name:ko') or tag('name', '')
                if not label:
                    continue
                kind = 'shelter' if tag('shelter') == 'yes' else 'bus'
            elif tag('railway') == 'subway_entrance':
                label = tag('ref', '')
                if not re.fullmatch(r'\d{1,2}(-\d)?', label):
                    continue
                kind = 'exit'
            else:
                continue
            x, z = point(item.location)
            if 0 < x < WIDTH and 0 < z < DEPTH:
                yield kind, (x, z, label)
        elif (tag('footway') == 'crossing' and tag('highway') == 'footway'
              and tag('crossing') not in ('unmarked', 'informal', 'no')
              and tag('crossing:markings') != 'no' and tag('tunnel', 'no') == 'no'
              and tag('bridge', 'no') == 'no' and tag('access') not in ('private', 'no')
              and len(item.nodes) >= 2):
            p = [point(n) for n in item.nodes if n.location.valid()]
            if len(p) < 2 or not all(0 < x < WIDTH and 0 < z < DEPTH for x, z in p):
                continue
            line = LineString(p).simplify(.22)
            if 2.2 <= line.length <= 90:
                yield 'walk', [int(tag('crossing') == 'traffic_signals'), quantize(line.coords)]


def street_index():
    lanes, widths, motor, blocks, seen = [], [], [], [], set()
    for path in sorted(OUTPUT.glob('[0-9]*-*.json')):
        for kind, key, *data in json.loads(path.read_text(encoding='utf-8')):
            if (kind, key) in seen:
                continue
            seen.add((kind, key))
            if kind == 'r':
                line = LineString(list(decode(data[-1])))
                lanes.append(line)
                widths.append(data[2]/20 if data[0] < 2 else .94)
                if data[0] <= 1 and not data[3]:
                    motor.append(line)
            elif kind in ('a', 'b') and len(data[-2]) >= 6:
                blocks.append(Polygon(list(decode(data[-2]))).buffer(0))
            elif kind == 'w':
                blocks.append(LineString(list(decode(data[-1]))).buffer(.68))
    first_course = len(lanes)
    courses = json.loads((OUTPUT/'courses.json').read_text())['courses']
    for row in courses:
        lanes.append(LineString(list(decode(row[3]))))
        widths.append(1.28)
    return STRtree(motor), STRtree(lanes), widths, STRtree(blocks), first_course


def place(nodes):
    motor, lanes, widths, blocks, first_course = street_index()
    near = {}
    for kind, (x, z, label) in nodes:
        pin = Point(x, z)
        road = motor.geometries[motor.nearest(pin)]
        along = road.project(pin)
        a, b = road.interpolate(max(0, along-1)), road.interpolate(min(road.length, along+1))
        angle = math.atan2(a.y-b.y, b.x-a.x)
        if (a.y-z)*math.cos(angle)+(a.x-x)*math.sin(angle) < 0:
            angle += math.pi
        angle = round(math.atan2(math.sin(angle), math.cos(angle)), 3)
        c, s = math.cos(angle), math.sin(angle)
        ids = lanes.query(pin, predicate='dwithin', distance=21)
        walls = blocks.query(pin, predicate='dwithin', distance=11)
        ix, iz = int(x//16), int(z//16)
        previous = [v for i in range(ix-1, ix+2) for j in range(iz-1, iz+2)
                    for v in near.get((i, j), [])]
        def locate(wide):
            for u in (0, 1.9, -1.9, 3.8, -3.8):
                for v in (0, -1.8, 1.8, -2.7, 2.7, -3.8, 3.8, -5.1, 5.1, -6.3, 6.3):
                    if math.hypot(u, v) > 6.45:
                        continue
                    xx, zz = round(x+c*u+s*v, 1), round(z-s*u+c*v, 1)
                    if not (1 < xx < WIDTH-1 and 1 < zz < DEPTH-1):
                        continue
                    if any(math.hypot(xx-p, zz-q) < (5 if wide or big else 2.1)
                           for p, q, big in previous):
                        continue
                    rx, rz = (2.34*abs(c)+.83*abs(s), .83*abs(c)+2.34*abs(s)) if wide else (.46, .46)
                    pad = box(xx-rx, zz-rz, xx+rx, zz+rz)
                    # Exit 3 at Euljiro 3-ga sits beside the new pavement.
                    # Check the narrow post against the course, keeping all
                    # road and building buffers on the full sign envelope.
                    slim=kind=='exit' and (round(x*10),round(z*10))==(81547,26151)
                    post=Point(xx,zz).buffer(.16) if slim else pad
                    if any(lanes.geometries[i].distance(post if i>=first_course else pad)
                           < widths[i]+.19 for i in ids):
                        continue
                    if any(blocks.geometries[i].distance(pad) < .49 for i in walls):
                        continue
                    near.setdefault((ix, iz), []).append((xx, zz, wide))
                    return [2 if kind == 'exit' else int(wide), round(x*10), round(z*10),
                            round(xx*10), round(zz*10), round(angle*1000), label]
        pick = (kind == 'shelter' and locate(True)) or locate(False)
        if pick:
            yield pick


if __name__ == '__main__':
    nodes, walks = [], []
    for typ, data in read_nodes(sys.argv[1]):
        if typ == 'walk':
            walks.append(data)
        else:
            nodes.append((typ, data))
    stops = list(place(nodes))
    write(OUTPUT/'transit.json', dict(attribution=osm_credit, walks=walks, stops=stops))
    print('walks', len(walks), 'signals', sum(row[0] for row in walks),
          'poles / shelters / subway exits', Counter(x[0] for x in stops))
