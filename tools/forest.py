"""Build the Seoul Forest spur from the same OSM extract as the city tiles."""
import sys
import math
import json
import networkx as nx
from shapely import LineString, Point
from pack_seoul import OUTPUT, quantize, osm_credit
from barriers import clear, decode


def paths(raw, bounds=(11750, 4280, 13200, 5500)):
    left, top, right, bottom = bounds
    graph = nx.Graph()
    for line in raw:
        row = json.loads(line)
        if row[0] != 'r':
            continue
        _, kind, _, _, walk, _, points = row
        if not walk or kind.startswith(('motorway', 'trunk')):
            continue
        cost = 1 if kind in ('footway', 'steps', 'path', 'pedestrian', 'cycleway') else (
            1.14 if kind in ('residential', 'living_street', 'service') else 3.3)
        for a, b in zip(points, points[1:]):
            if a != b and left < a[0] < right and top < a[1] < bottom:
                graph.add_edge(tuple(a), tuple(b), cost=math.dist(a, b)*cost)
    return graph


def build(graph):
    nodes = max(nx.connected_components(graph), key=len)
    # Station, Seoul Forest 4-gil and 2-gil, Mirror Pond, lake footbridge.
    via = [(12956.6, 4703.6), (12632, 4766), (12438, 4816), (12432.8, 5062.2), (12207, 5001)]
    stops = [min(nodes, key=lambda p: math.dist(p, q)) for q in via]
    points = []
    for a, b in zip(stops, stops[1:]):
        while True:
            path = nx.shortest_path(graph, a, b, weight='cost')
            bad = [(u,v) for u,v in zip(path,path[1:]) if not clear(LineString([u,v]), .37)]
            if not bad:
                break
            graph.remove_edges_from(bad)
        points.extend(path[:-1])
    points.append(stops[-1])
    # Stop over the water, before the ramp on the opposite bank.
    from shapely.ops import substring
    line = LineString(points)
    trail = substring(line, 0, line.project(Point(12237, 5025))).simplify(.058)
    coords = list(decode(quantize(trail.coords)))
    assert clear(LineString(coords), .30)
    main = json.loads((OUTPUT/'courses.json').read_text())['courses']
    trunk = next(LineString(list(decode(p))) for a,b,_,p in main if (a,b)==(5,8))
    assert trunk.distance(Point(coords[0])) < .25
    return coords


if __name__ == '__main__':
    with open(sys.argv[1]) as raw:
        coords = build(paths(raw))
    print(len(coords), round(LineString(coords).length, 2), 'm')
    (OUTPUT.parent.parent/'districts/forest-data.js').write_text(
        '// tools/forest.py · '+osm_credit+'\nexport const forestPath='+
        json.dumps(coords,separators=(',',':'))+';\n')
