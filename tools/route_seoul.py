"""Choose starting points on the connected OSM street graph and bake walking courses.
Routes are for the game, not for physical navigation. The game has no traffic.
"""
import sys, json, math
from collections import Counter
from pathlib import Path
import networkx as nx
from shapely.geometry import LineString
from barriers import clear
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
        courses.append([i,j,round(route.length),quantize(route.simplify(.04).coords)])
        print(i,j,round(route.length),names.most_common(3))
    write(OUTPUT/'courses.json',dict(points=starts,courses=courses))
if __name__=='__main__':main(sys.argv[1])
