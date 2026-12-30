"""Connect the three mapped crossings at Samil-daero in walking order."""
import math
import networkx as nx
from shapely import LineString
from barriers import clear

OLD = [(7715.5,2635.2),(7715.6,2640.5),(7730.6,2639.8),
       (7747.5,2639.5),(7745.2,2618.2),(7744.1,2590.2),(7809.6,2584.4)]
WALK = [OLD[0],(7716.1,2657.9),(7722.5,2657.9),(7724.3,2667.3),
        (7759,2666.2),(7763.8,2659.1),(7763.3,2636.3),(7750.4,2631.6),
        (7748.8,2589.8),OLD[-1]]


def samil(points, graph):
    first = points.index(OLD[0])
    if points[first:first+len(OLD)] != OLD:
        raise ValueError('Check former Samil junction and saved course indices')
    nodes = [p for p in graph if 7710 < p[0] < 7770 and 2630 < p[1] < 2672]
    for i in (0, 3, 5):
        # Footways 144243, 144242 and 144244 in the rounded game tiles.
        a,b = [min(nodes,key=lambda p: math.dist(p,q)) for q in WALK[i:i+2]]
        path = nx.shortest_path(graph,a,b,weight='w')
        if (not all(graph[u][v]['kind']=='footway' for u,v in zip(path,path[1:]))
                or LineString(path).hausdorff_distance(LineString(WALK[i:i+2])) > .25):
            raise ValueError('Samil crossing moved')
    if not clear(LineString(WALK), 1.05):
        raise ValueError('Obstruction on Samil crossing approach')
    points[first:first+len(OLD)] = WALK
    return LineString(WALK).length - LineString(OLD).length
