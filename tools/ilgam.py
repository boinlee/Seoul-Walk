"""Trace the Ilgam Lake path between the station and Jayang-ro from one OSM extract, in metres."""
import json
import math
import sys
import networkx as nx
from shapely import LineString, Point
from barriers import clear, decode
from forest import paths
from pack_seoul import OUTPUT, osm_credit, quantize


def build(raw):
    graph = paths(raw, (14500, 4700, 16600, 6250))
    nodes = max(nx.connected_components(graph), key=len)
    # Follow the west, north and east banks before returning to the city
    # course at the junction of Achasan-ro and Jayang-ro.
    via = [(14833.7, 5473.2), (15054.8, 5569.7), (15437.5, 5579.4),
           (15480, 5486.7), (15578.2, 5278.2), (15670, 5350.2),
           (15662.9, 5417.8), (15684.9, 5470), (15653.4, 5534.4),
           (15613.4, 5631.6), (15814.9, 5721.3), (16208.8, 5953.1)]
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
    assert coords[-1] == via[-1] and trunk.distance(Point(coords[-1])) < .02
    # The Seongsu workshop walk ends partway along our first edge.
    data = (OUTPUT.parent.parent/'districts/yeonmu-data.js').read_text()
    start = json.loads(data.split('export const craftTrail=')[1].split(';')[0])[-1]
    assert LineString(coords[:2]).distance(Point(start)) < .1
    coords[0] = tuple(start)
    assert LineString(coords).is_simple and clear(LineString(coords), .29)
    return coords


if __name__ == '__main__':
    with open(sys.argv[1], encoding='utf-8') as raw:
        coords = build(raw)
    print(len(coords), round(LineString(coords).length, 2), 'm')
    (OUTPUT.parent.parent/'districts/ilgam-data.js').write_text(
        '// tools/ilgam.py · '+osm_credit+'\nexport const lakeTrail='+
        json.dumps(coords,separators=(',',':'))+';\n')
