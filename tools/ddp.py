"""Link Euljiro 43-gil to the three mapped crossings at DDP.

The road graph has no separate pavement edge for the 70 m frontage.
Use the open strip between the rounded footprint and the slip road.
"""
from shapely import LineString
from barriers import clear

def corner(points):
    start = points.index((9433.6, 2637.6))
    stop = points.index((9509.8, 2641.9))
    # The two route generators simplify the initial crossing differently.
    # Replace exactly the same number of vertices in each save format.
    walk = [(9435.3,2630.7),(9449,2633.3),(9460.6,2634.1),
            (9473.7,2639.5),(9488.5,2638.7),(9497.7,2634.2),
            (9504.6,2632.2),(9506.5,2636.4)]
    if stop-start == 7:
        del walk[5]
    if stop-start != len(walk) or points[start-1] != (9443.2,2597.9):
        raise ValueError('DDP frontage changed, check saved indices')
    before = LineString(points[start-1:stop+1])
    after = LineString([points[start-1],*walk,points[stop]])
    if not clear(after,.67):
        raise ValueError('DDP pavement blocked')
    points[start:stop] = walk
    return after.length-before.length
