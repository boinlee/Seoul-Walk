"""A game crossing between the mapped cycleways at Ttukseom station."""
from shapely import Point, LineString
from barriers import clear

# OSM nodes 13906093856 and 13906093803 mark crossings of the side road.
# No mapped transverse way connects the cycleways across Achasan-ro here.
# Keep the anchor count and pass between (not through) the Line 2 piers.
OLD = [(13135.8,4776.5),(13138.9,4788.2),(13141.2,4803.5),(13143.5,4814.5),(13263.3,4862.2)]
PATH = [OLD[0],(13161.8,4787),(13155.9,4802),(13150,4817.1),OLD[-1]]


def align(points, graph):
    i = points.index(OLD[0])
    if points[i:i+len(OLD)] != OLD:
        raise ValueError('Review Ttukseom junction and saved steps')
    for corner, anchor in [(OLD[0],PATH[1]),(OLD[-2],PATH[-2])]:
        node = min(graph, key=lambda v: Point(v).distance(Point(corner)))
        if Point(node).distance(Point(corner)) > .12 or not any(
                edge['kind']=='cycleway' and LineString([node, q]).distance(Point(anchor)) < .12
                for q, edge in graph[node].items()):
            raise ValueError('Review Achasan-ro cycleway alignment')
    if not clear(LineString(PATH),.6):
        raise ValueError('Ttukseom crossing obstructed')
    points[i:i+len(OLD)] = PATH
    return LineString(PATH).length - LineString(OLD).length
