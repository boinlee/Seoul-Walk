"""Two approaches to Jongno and the riverside exit of Supyogyo."""
import json
import math
import networkx as nx
from shapely import LineString
from barriers import clear
from pack_seoul import OUTPUT, osm_credit

# Retain the point count so later stops and saved journey steps remain stable.
WEST = ([(7843.7,2143.6),(7844.4,2181.5),(7825.4,2183.4),(7788.8,2186),
         (7786.1,2186),(7786.8,2200.4),(7754.7,2200.1),(7742.1,2201),
         (7742,2208.7),(7676.4,2209.6)],
        [(7843.7,2143.6),(7844.2,2171.8),(7825.2,2173.5),(7804.2,2174.9),
         (7785.9,2176.2),(7787.2,2209.2),(7761.3,2210.2),(7736.4,2210.6),
         (7717.8,2209.5),(7676.4,2209.6)])
EAST = ([(7900,2148.2),(7902.8,2177.2),(7927.4,2175.4),(7928.5,2193.7),
         (7904.8,2195.3),(7905,2198.3),(7906.2,2235.2)],
        [(7900,2148.2),(7902,2168.4),(7926.9,2166.7),(7929,2202.5),
         (7910.4,2203.8),(7905.4,2208.1),(7906.2,2235.2)])
BANK = ([(8002.1,2378.5),(7969.4,2381.7),(7971.1,2401.6),(7964,2402.4),
         (7964,2437.6),(7966.1,2437.4),(8032.8,2433.3),(8025.1,2521)],
        [(8002.1,2378.5),(7969.2,2381.7),(7969.9,2396.3),(7964,2396.9),
         (7964,2432.6),(7968.4,2432.3),(8033.3,2428.3),(8025.1,2521)])


def align(points, graph, section):
    old, new = section
    first = points.index(old[0])
    if points[first:first+len(old)] != old or len(old) != len(new):
        raise ValueError('Jongno street geometry changed. Review old saves.')
    if section is not BANK:
        # West has a pavement-to-pavement crossing. The east footway stops
        # at the two traffic axes. Extend its line to the shopfront kerbs.
        a,b = new[4:6] if section is WEST else old[2:4]
        path = nx.shortest_path(graph, *(min(graph,key=lambda v:math.dist(p,v)) for p in (a,b)),weight='w')
        if not all(graph[u][v]['kind']=='footway' for u,v in zip(path,path[1:])):
            raise ValueError('Expected a footway across Jongno')
        if LineString(path).hausdorff_distance(LineString([a,b])) > .25:
            raise ValueError('Jongno crossing moved')
    # Wall outlines 144858 and 147319 leave only 1.5 m on the final
    # north-side approach. Recentre here before opening onto the bridge.
    if section is BANK and not clear(LineString(new[:3]),.75):
        raise ValueError('Supyogyo alley obstructed')
    if not clear(LineString(new[2:] if section is BANK else new),1.05):
        raise ValueError('Jongno footway obstructed')
    points[first:first+len(old)] = new
    return LineString(new).length-LineString(old).length


def write_paths():
    data = OUTPUT.parents[1]/'districts/jongno-data.js'
    with data.open('w',encoding='utf-8') as f:
        print('// tools/jongno.py · '+osm_credit,file=f)
        for name,pair in [('jongWest',WEST),('jongEast',EAST),('supyo',BANK)]:
            print('export const '+name+'='+json.dumps(pair,separators=(',',':'))+';',file=f)
