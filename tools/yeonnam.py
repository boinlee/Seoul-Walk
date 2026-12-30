"""Regenerate the Hongdae–Gyeongui Line Forest Park–Dongjin Market walk."""
import json
import math
import sys
import networkx as nx
from shapely import LineString
from barriers import clear, decode
from forest import paths
from pack_seoul import OUTPUT, quantize, osm_credit


def route(graph):
    # Shared Hongdae start, Exit 3 approach, west and east park paths, market door.
    via = [(2089.28,3967.45), (2238,3484), (2171,3360), (2116,3270), (2040,3137), (2354,3086)]
    nodes = max(nx.connected_components(graph), key=len)
    stops = [min(nodes, key=lambda p: math.dist(p, q)) for q in via]
    points = [stops[0]]
    for a, b in zip(stops, stops[1:]):
        while True:
            path = nx.shortest_path(graph, a, b, weight='cost')
            bad = [(u,v) for u,v in zip(path,path[1:]) if not clear(LineString([u,v]), .33)]
            if not bad:
                break
            graph.remove_edges_from(bad)
        points.extend(path[1:])
    coords = list(decode(quantize(LineString(points).simplify(.058).coords)))
    line = LineString(coords)
    assert line.is_simple and clear(line, .23)
    start = json.loads((OUTPUT/'courses.json').read_text())['points'][7]
    assert coords[0] == tuple(round(v,1) for v in start[:2])
    print(len(coords), round(line.length, 2), 'm')
    return coords


if __name__ == '__main__':
    with open(sys.argv[1]) as raw:
        coords = route(paths(raw, (1500, 2470, 2700, 4170)))
    (OUTPUT.parent.parent/'districts/yeonnam-data.js').write_text(
        '// tools/yeonnam.py · '+osm_credit+'\nexport const yeonPath='+
        json.dumps(coords,separators=(',',':'))+';\n')
