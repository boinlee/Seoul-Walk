"""Route from Euljiro via the Bangsan paper market to the DDP photo stop."""
import json
import math
import sys
import networkx as nx
from shapely import LineString, Point
from barriers import clear, decode
from ddp import corner
from eulji import frontage, chungmuro, changgyeong
from forest import paths
from pack_seoul import OUTPUT, osm_credit, quantize


def build(raw):
    graph = paths(raw, (7800, 2120, 9880, 2940))
    nodes = max(nx.connected_components(graph), key=len)
    # Follow 16/18-gil, cross Changgyeonggung-ro, turn into 27-gil
    # and circle the market before returning to Euljiro through 35-gil.
    via = [(8025.6, 2572.8), (8335.8, 2700.2), (8390.3, 2617.4),
           (8609.7, 2562.4), (8642.45, 2528.84), (8755.48, 2573.3),
           (8752.75, 2441.96), (8843.37, 2360.77), (8925.77, 2462.66),
           (8953.68, 2562.81), (9316.53, 2600.76), (9369.31, 2581.05),
           (9683.5, 2704.4)]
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
    corner(coords)
    frontage(coords)
    changgyeong(coords)
    chungmuro(coords)
    routes = json.loads((OUTPUT/'courses.json').read_text())['courses']
    main = next(LineString(list(decode(p))) for a,b,_,p in routes if (a,b)==(5,8))
    # Finish at the camera point on the last pavement segment.
    coords.append((9686.06, 2703.99))
    assert coords[0] == tuple(main.coords[0])
    assert main.distance(Point(coords[-1])) < .05 and main.distance(Point(via[7])) > 190
    route = LineString(coords)
    assert route.is_simple and clear(route, .285)
    return coords


if __name__ == '__main__':
    with open(sys.argv[1], encoding='utf-8') as raw:
        coords = build(raw)
    print(len(coords), round(LineString(coords).length, 2), 'm')
    (OUTPUT.parent.parent/'districts/bangsan-data.js').write_text(
        '// tools/bangsan.py · '+osm_credit+'\nexport const marketTrail='+
        json.dumps(coords,separators=(',',':'))+';\n')
