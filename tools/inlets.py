"""Pack walks inland from Ttukseom and Jayang, using the same Seoul extract."""
import json
import math
import sys

import networkx as nx
from shapely import LineString, Point

from barriers import clear, decode
from forest import paths
from pack_seoul import OUTPUT, osm_credit, quantize


def build(graph, start, end, station):
    nodes = max(nx.connected_components(graph), key=len)
    a, b = [min(nodes, key=lambda p: math.dist(p, q)) for q in [start, end]]
    while True:
        path = nx.shortest_path(graph, a, b, weight='cost')
        blocked = [(u, v) for u, v in zip(path, path[1:])
                   if not clear(LineString([u, v]), .30)]
        if not blocked:
            break
        graph.remove_edges_from(blocked)
    coords = list(decode(quantize(LineString(path).simplify(.058).coords)))
    if station:
        # Meet Achasan-ro on the existing Yeonmujang route. The nearest
        # graph node to the exit itself lies on the opposite pavement.
        crossing = (14833.7, 5473.2)
        assert LineString(coords[-3:-1]).distance(Point(crossing)) < .07
        coords[-2:] = [crossing, end]
    assert math.dist(start, coords[0]) < .01 and math.dist(end, coords[-1]) < .01
    assert clear(LineString(coords), .28)
    return coords


if __name__ == '__main__':
    with open(sys.argv[1]) as raw:
        graph = paths(raw, (13100, 4720, 16950, 7320))
    out = ['// tools/inlets.py · '+osm_credit]
    for name, start, end in [
        ('ttukPath', (14574.9, 6692.7), (14864, 5486.3)),
        ('jayangPath', (15814, 7010.4), (16208.8, 5953.1)),
    ]:
        coords = build(graph.copy(), start, end, name == 'ttukPath')
        print(name, len(coords), round(LineString(coords).length, 2), 'm')
        out.append('export const '+name+'='+json.dumps(coords, separators=(',', ':'))+';')
    (OUTPUT.parent.parent/'districts/inlets-data.js').write_text('\n'.join(out)+'\n')
