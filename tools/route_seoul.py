"""Choose starting points on the connected OSM street graph and bake walking courses.
Routes are for the game, not for physical navigation. Moving traffic is decorative.
"""
import sys, json, math
from collections import Counter
from pathlib import Path
import networkx as nx
from shapely.geometry import LineString
from barriers import clear, decode
from ddp import corner
from eulji import frontage, chungmuro, changgyeong, jangtong
from samil import samil
import jongno
import namyeong
import sangwon
from pack_seoul import WIDTH,DEPTH,OUTPUT,write,PATH,MAJOR,quantize

# Targets in metres relative to (126.9,37.59). Snap to a connected OSM vertex.
TARGETS=[
 (7493,795,'북촌로','북촌로',0),
 (6786,1594,'광화문 앞','',0),
 (7542,2401,'청계천 산책로','',-1.65),
 (7738,4246,'남산 봉수대','서울한양도성 3코스 남산구간',-2.45),
 (7908,1816,'수표로28길','수표로28길',0),
 (8027,2589,'을지로11길','을지로11길',0),
 (3029,6810,'여의도한강공원','',.67),
 (2100,3978,'와우산로23길','와우산로23길',.8),
 (13686,5072,'연무장7길','연무장7길',0),
 (17860,8866,'석촌호수','송파나루길',2.7)
]
PAIRS=[(0,4),(4,2),(2,5),(7,6),(8,9),(0,1),(1,2),(5,3),(7,1),(5,8),(3,6),(4,5)]

def plaza(line, graph):
    """Cross Wangsimni Square on four mapped crosswalks.

    The OSM graph has a break on the paved refuge between each pair of
    crossings. A shortest path via shared nodes turns into the traffic lanes
    midway. Keep the ten anchors so a saved step outside the plaza is stable.
    """
    walk = [(11953.9,3159.3),(11956.9,3162.8),(11959,3165.3),
            (11962.8,3167.9),(11965.6,3170.3),(11984.4,3183),
            (11988.1,3189),(11988,3210.4),(11991.4,3214),(12001.9,3214.4)]
    points = list(decode(line))
    first, last = points.index(walk[0]), points.index(walk[-1])
    if last-first+1 != len(walk):
        raise ValueError('Wangsimni route changed, review saved indices')
    original = LineString(points[first:last+1])
    nodes = [p for p in graph if 11952<p[0]<12003 and 3158<p[1]<3216]
    for i,j in [(0,2),(3,5),(6,7),(8,9)]:
        # Reject a future snapshot if the footway moves away from the pins.
        trace = LineString(walk[i:j+1])
        a,b = (min(nodes,key=lambda p:math.dist(p,q)) for q in (walk[i],walk[j]))
        actual = nx.shortest_path(graph,a,b,weight='w')
        if (not all(graph[u][v]['kind']=='footway' for u,v in zip(actual,actual[1:]))
                or LineString(actual).hausdorff_distance(trace)>.24):
            raise ValueError('Wangsimni crossing moved')
    if not clear(LineString(walk), .58):
        raise ValueError('Obstructed plaza')
    points[first:last+1] = walk
    return quantize(points), LineString(walk).length-original.length


def main(src):
    graph=nx.Graph()
    for line in open(src,encoding='utf-8'):
        d=json.loads(line)
        if d[0]!='r':continue
        _,kind,name,bridge,foot,lanes,pts=d
        if not foot or kind.startswith(('motorway','trunk')):continue
        if bridge and kind in MAJOR:continue
        penalty=1 if kind in PATH else 1.18 if kind not in MAJOR else 3
        pts=[tuple(v) for v in pts]
        for a,b in zip(pts,pts[1:]):
            if min(*a,*b)<5 or max(a[0],b[0])>WIDTH-5 or max(a[1],b[1])>DEPTH-5:continue
            if a!=b:graph.add_edge(a,b,w=math.dist(a,b)*penalty,name=name,kind=kind,bridge=bridge)
    connected=max(nx.connected_components(graph),key=len)
    print('vertices in shared component',len(connected))
    starts=[]
    for i,(x,z,label,street,angle) in enumerate(TARGETS):
        def distance(p):
            d=math.dist((x,z),p)
            if d>100:return d
            if street and not any(e['name']==street for e in graph[p].values()):d+=40
            if i==2 and not any(e['kind'] in PATH for e in graph[p].values()):d+=35
            return d
        p=min(sorted(connected),key=distance)
        if math.dist((x,z),p)>95:raise ValueError('No connected street near '+label)
        forward=[v for v,e in graph[p].items() if e['name']==street] or list(graph[p])
        def heading(v):return math.atan2(p[0]-v[0],p[1]-v[1])
        a=heading(max(forward,key=lambda v: math.cos(heading(v)-angle)))
        if i in (1,3,6,9):a=angle
        starts.append([*p,round(a,4),label])
        print(i,starts[-1],[(e['name'],e['kind']) for e in graph[p].values()])
    courses=[]
    for i,j in PAIRS:
        while True:
            path=nx.shortest_path(graph,tuple(starts[i][:2]),tuple(starts[j][:2]),weight='w')
            bad=[(a,b) for a,b in zip(path,path[1:]) if not clear(LineString((a,b)))]
            if not bad:break
            graph.remove_edges_from(bad)
        route=LineString(path)
        names=Counter(graph[a][b]['name'] for a,b in zip(path,path[1:]) if graph[a][b]['name'])
        line, change = quantize(route.simplify(.04).coords), 0
        if (i,j) in ((4,2),(4,5)):
            pts = list(decode(line))
            for section in ([jongno.WEST] if j==2 else [jongno.EAST,jongno.BANK]):
                change += jongno.align(pts,graph,section)
            line = quantize(pts)
        if (i,j)==(3,6):
            pts = list(decode(line))
            change = namyeong.adjust(pts)
            line = quantize(pts)
        if (i,j)==(2,5):
            pts = list(decode(line))
            change = samil(pts, graph)
            change += jangtong(pts)
            line = quantize(pts)
        if (i,j)==(5,8):
            line, change = plaza(line, graph)
            pts = list(decode(line))
            change += corner(pts)
            change += frontage(pts)
            change += changgyeong(pts)
            change += sangwon.align(pts, graph)
            line = quantize(pts)
        if (i,j) in ((5,8), (5,3)):
            pts = list(decode(line))
            change += chungmuro(pts)
            line = quantize(pts)
        length = round(route.length+change)
        courses.append([i,j,length,line])
        print(i,j,length,names.most_common(3))
    jongno.write_paths()
    namyeong.write_paths(graph)
    write(OUTPUT/'courses.json',dict(points=starts,courses=courses))
if __name__=='__main__':main(sys.argv[1])
