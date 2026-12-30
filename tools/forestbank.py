"""Pack the Seoul Forest lake to north-bank trail from the city OSM extract."""
import json
import math
import sys

import networkx as nx
from shapely import LineString

from forest import paths
from barriers import clear, decode
from pack_seoul import OUTPUT, quantize, osm_credit


def build(graph):
    nodes = max(nx.connected_components(graph), key=len)
    a, b = [min(nodes, key=lambda p: math.dist(p, q))
            for q in [(12237, 5025), (12489.1, 5779.8)]]
    while True:
        path = nx.shortest_path(graph, a, b, weight='cost')
        blocked = [(u, v) for u, v in zip(path, path[1:])
                   if not clear(LineString([u, v]), .28)]
        if not blocked:
            break
        graph.remove_edges_from(blocked)
    coords = list(decode(quantize(LineString(path).simplify(.058).coords)))
    assert clear(LineString([(12237, 5025), *coords]), .28)
    return coords


if __name__ == '__main__':
    with open(sys.argv[1]) as raw:
        coords = build(paths(raw, (11200, 4420, 13400, 6150)))
    print(len(coords), round(LineString(coords).length, 2), 'm')
    (OUTPUT.parent.parent/'districts/forestbank-data.js').write_text(
        '// tools/forestbank.py · '+osm_credit+'\nexport const riverPath='+
        json.dumps(coords, separators=(',', ':'))+';\n')
