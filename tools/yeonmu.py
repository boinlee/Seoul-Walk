"""Trace the Yeonmujang-gil and Achasan-ro shoe walk from one OSM extract, in metres."""
import json
import math
import sys
import networkx as nx
from shapely import LineString, Point
from barriers import clear, decode
from forest import paths
from pack_seoul import OUTPUT, osm_credit, quantize


def build(raw):
    graph = paths(raw, (13200, 4850, 15100, 5800))
    nodes = max(nx.connected_components(graph), key=len)
    # Begin at the Seongsu start, walk south on 7-gil and north on 11-gil,
    # and return to the south footway along the elevated subway.
    via = [(13687.1, 5076.3), (13625.6, 5244.3), (13861.4, 5331.6),
           (13933, 5113.5), (14168, 5200.2), (14833.7, 5473.2)]
    pins = [min(nodes, key=lambda p: math.dist(p, q)) for q in via]
    assert all(math.dist(a, b) < .09 for a, b in zip(via, pins))
    points = []
    for a, b in zip(pins, pins[1:]):
        while True:
            path = nx.shortest_path(graph, a, b, weight='cost')
            bad = [(u, v) for u, v in zip(path, path[1:])
                   if not clear(LineString([u, v]), .31)]
            if not bad:
                break
            graph.remove_edges_from(bad)
        points.extend(path[:-1])
    points.append(pins[-1])
    coords = list(decode(quantize(LineString(points).simplify(.058).coords)))
    assert clear(LineString(coords), .29)
    routes = json.loads((OUTPUT/'courses.json').read_text())['courses']
    trunk = next(LineString(list(decode(p))) for a,b,_,p in routes if (a,b)==(8,9))
    assert all(trunk.distance(Point(v)) < .2 for v in via[3:])
    assert all(q in coords for q in via[:3])
    assert coords[0] == tuple(trunk.coords[0])
    # Finish at the exit on the existing city route.
    point = trunk.interpolate(trunk.project(Point(14864.05, 5486.29)))
    coords.append((round(point.x, 1), round(point.y, 1)))
    assert clear(LineString(coords), .29)
    return coords


if __name__ == '__main__':
    with open(sys.argv[1], encoding='utf-8') as raw:
        coords = build(raw)
    print(len(coords), round(LineString(coords).length, 2), 'm')
    (OUTPUT.parent.parent/'districts/yeonmu-data.js').write_text(
        '// tools/yeonmu.py · '+osm_credit+'\nexport const craftTrail='+
        json.dumps(coords,separators=(',',':'))+';\n')
