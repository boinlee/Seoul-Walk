"""Kerb links for the Namyeong approaches, in the packed OSM grid."""
import json
import math
import networkx as nx
from shapely import LineString, Point
from barriers import clear
from pack_seoul import OUTPUT, osm_credit

# Keep each side of the railway independent. Both versions use the same
# number of waypoints, including the shared anchors at either end.
EAST = ([(6500.3,5256.7),(6428.9,5272.8),(6431,5289.9),(6415,5292.7),
         (6419.5,5326.2),(6401.5,5329.8),(6332.9,5344.3)],
        [(6500.3,5256.7),(6435.1,5271.4),(6437.3,5288.8),(6403.6,5294.7),
         (6408.7,5340),(6396,5335.4),(6332.9,5344.3)])
WEST = ([(6275,5362.2),(6255.7,5368.7),(6237.2,5383.9),(6213,5374)],
        [(6275,5362.2),(6247,5361.9),(6232,5369.3),(6213,5374)])


def adjust(points, reverse=False):
    """Keep market generation on its original centreline as the kerbs move."""
    change=0
    for old,new in (EAST,WEST):
        if reverse:
            old,new=new,old
        i=points.index(old[0])
        if points[i:i+len(old)] != old or len(new)!=len(old):
            raise ValueError('Namyeong street geometry changed. Review the market and saves.')
        if not reverse and not clear(LineString(new),1.05):
            raise ValueError('Obstructed Namyeong pavement')
        points[i:i+len(old)]=new
        change+=LineString(new).length-LineString(old).length
    return change


def write_paths(graph):
    # Validate against the original routing graph. The packed transit
    # overlay is made later, once the kerbs are known.
    nearby=[p for p in graph if 6398<p[0]<6434 and 5285<p[1]<5344]
    for a,b in [EAST[0][2:4],[(6405.3,5310),EAST[1][4]]]:
        ends=(min(nearby,key=lambda p:math.dist(p,q)) for q in (a,b))
        line=nx.shortest_path(graph,*ends,weight='w')
        if not all(graph[u][v]['kind']=='footway' for u,v in zip(line,line[1:])):
            raise ValueError('No footway at Namyeong crossing')
        if LineString(line).hausdorff_distance(LineString([a,b]))>.1:
            raise ValueError('Namyeong crossing moved')
        if any(LineString(EAST[1]).distance(Point(p))>.06 for p in (a,b)):
            raise ValueError('Missing crossing endpoint')
    with (OUTPUT.parents[1]/'districts/namyeong-data.js').open('w',encoding='utf-8') as f:
        print('// tools/namyeong.py · '+osm_credit,file=f)
        for name,pair in [('hangangRoad',EAST),('wonhyoRoad',WEST)]:
            print('export const '+name+'='+json.dumps(pair,separators=(',',':'))+';',file=f)
