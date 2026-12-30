"""Trace the two Jungnangcheon bridges from one OSM extract, in metres."""
import json
import math
import sys
import networkx as nx
from shapely import LineString, Point
from barriers import clear, decode
from forest import paths
from pack_seoul import OUTPUT, osm_credit, quantize


def build(raw):
    graph = paths(raw, (12200, 3100, 13600, 4900))
    nodes = max(nx.connected_components(graph), key=len)
    # East entrance of Salgoji, its west bank, Seongdonggyo and Ttukseom.
    via = [(13009.3, 4157.8), (12868.8, 4004.7), (12709.5, 3997.9),
           (12736.7, 4252.6), (12956.6, 4703.6)]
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
    trunk = next(LineString(list(decode(p))) for a,b,_,p in routes if (a,b)==(5,8))
    assert all(trunk.distance(Point(v)) < .2 for v in via[2:])
    assert all(q in coords for q in via)
    return coords


if __name__ == '__main__':
    with open(sys.argv[1], encoding='utf-8') as raw:
        coords = build(raw)
    print(len(coords), round(LineString(coords).length, 2), 'm')
    (OUTPUT.parent.parent/'districts/jungnang-data.js').write_text(
        '// tools/jungnang.py · '+osm_credit+'\nexport const bankTrail='+
        json.dumps(coords,separators=(',',':'))+';\n')
